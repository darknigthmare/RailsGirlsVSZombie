// Effets : particules, traçantes, douilles, sang au sol, pluie, éclairs, onde de choc et rayon de Judgment.
import * as T from 'three';
import { G, FOG, pbr } from './env.js';
import { NOISE } from './glsl.js';

const KIND = { spark: 0, smoke: 1, blood: 2, fire: 3, ice: 4, goo: 5, flash: 6 };
const V = `attribute vec4 aPos,aVel,aCol;attribute vec3 aData;varying vec2 q;varying vec4 c;varying vec3 d;varying vec3 w;
void main(){q=position.xy*2.;c=aCol;d=aData;float s=aPos.w;vec3 r=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]),u=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]);
if(aVel.w>.001){vec3 vv=normalize(aVel.xyz+1e-5),toC=normalize(cameraPosition-aPos.xyz);r=normalize(cross(vv,toC));u=vv*(1.+length(aVel.xyz)*aVel.w);}
else{float a=aData.z;vec3 r0=r;r=cos(a)*r+sin(a)*u;u=cos(a)*u-sin(a)*r0;}
w=aPos.xyz+(r*position.x+u*position.y)*s;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`;
const F = `varying vec2 q;varying vec4 c;varying vec3 d,w;${NOISE}${FOG}
void main(){float r=length(q),k=d.x,l=d.y;vec3 col=c.rgb;float a=c.a;
if(k<.5){a*=smoothstep(1.,.0,r);col*=1.+3.*smoothstep(.4,.0,r);}
else if(k<1.5){float n=fbm2(q*1.7+d.z*9.+l*.8);a*=smoothstep(1.,.15,r+n*.75-.3);col*=.65+.7*n;}
else if(k<2.5){float n=n2(q*3.+d.z*20.);a*=smoothstep(.8,.55,r+n*.5);col*=.6+.8*n;}
else if(k<3.5){float n=fbm2(vec2(q.x*1.8,q.y*1.4-l*3.)+d.z*7.);float f=smoothstep(1.,.2,r+n*.9-.25);a*=f;col=mix(vec3(2.6,.35,.05),vec3(5.,2.6,.7),f*n*1.7)*c.rgb;}
else if(k<4.5){float s=smoothstep(.9,.4,abs(q.x)+abs(q.y)*.6);a*=s;}
else if(k<5.5){a*=smoothstep(1.,.7,r);col*=.6+1.1*smoothstep(.5,.1,length(q-vec2(-.25,.3)));}
else{float an=atan(q.y,q.x);float st=pow(abs(cos(an*2.5+d.z)),7.)*.6+.35;a*=smoothstep(st,.0,r);col*=2.;}
if(a<.004)discard;gl_FragColor=vec4(ADD==1?col*a:airFog(col,w,cameraPosition),ADD==1?1.:a);}`;

class Particles {
  constructor(scene, max, additive) {
    this.max = max; this.list = []; const g = new T.InstancedBufferGeometry().copy(new T.PlaneGeometry(1, 1)); this.arr = {};
    for (const [n, s] of [['aPos', 4], ['aVel', 4], ['aCol', 4], ['aData', 3]]) { const a = new T.InstancedBufferAttribute(new Float32Array(max * s), s); a.setUsage(T.DynamicDrawUsage); g.setAttribute(n, a); this.arr[n] = a; }
    this.mesh = new T.Mesh(g, new T.ShaderMaterial({ uniforms: G, defines: { ADD: additive ? 1 : 0 }, vertexShader: V, fragmentShader: F, transparent: true, depthWrite: false, blending: additive ? T.AdditiveBlending : T.NormalBlending })); this.mesh.frustumCulled = false; this.mesh.renderOrder = additive ? 9 : 8; this.g = g; scene.add(this.mesh);
  }
  add(p) { if (this.list.length >= this.max) this.list.shift(); p.t = 0; p.rot ??= Math.random() * 6.28; this.list.push(p); }
  update(dt, wind) {
    let n = 0; const { aPos, aVel, aCol, aData } = this.arr;
    for (const p of this.list) {
      p.t += dt; if (p.t >= p.life) continue; p.vy -= (p.g ?? 0) * dt; const dr = Math.exp(-(p.drag ?? 0) * dt); p.vx *= dr; p.vy *= dr; p.vz *= dr; p.x += (p.vx + wind * (p.w ?? 0)) * dt; p.y += p.vy * dt; p.z += p.vz * dt;
      if (p.y < 0.02 && p.g) { p.y = 0.02; if (p.stain) { p.stain(p); p.t = p.life; continue; } p.vy = -p.vy * 0.35; p.vx *= 0.6; p.vz *= 0.6; }
      const q = p.t / p.life, s = p.s0 + (p.s1 - p.s0) * (1 - (1 - q) * (1 - q)), fade = Math.min(1, q * (p.in ?? 20)) * (1 - q * q);
      aPos.setXYZW(n, p.x, p.y, p.z, s); aVel.setXYZW(n, p.vx, p.vy, p.vz, p.stretch ?? 0); aCol.setXYZW(n, p.r, p.gr, p.b, p.a * fade); aData.setXYZ(n, p.k, q, p.rot); n++;
    }
    this.list = this.list.filter(p => p.t < p.life); this.g.instanceCount = n; for (const a of Object.values(this.arr)) { a.clearUpdateRanges(); a.addUpdateRange(0, n * a.itemSize); a.needsUpdate = true; } this.mesh.visible = n > 0;
  }
}
const rnd = a => (Math.random() - 0.5) * 2 * a;

export class Fx {
  constructor(scene, quality) {
    this.scene = scene; this.gore = true; this.scale = [0.5, 1, 1.5][quality]; this.wind = 0.6;
    this.soft = new Particles(scene, [500, 1100, 1800][quality], false); this.hot = new Particles(scene, [500, 1100, 1800][quality], true);
    this.light = new T.PointLight(0xffb060, 0, 26, 1.6); this.boom = new T.PointLight(0xff8040, 0, 40, 1.5); scene.add(this.light, this.boom);
    // Traçantes.
    this.tracers = []; this.tracerMesh = new T.InstancedMesh(new T.CylinderGeometry(0.5, 0.5, 1, 6, 1).rotateX(Math.PI / 2), new T.MeshBasicMaterial({ color: 0xffffff, blending: T.AdditiveBlending, transparent: true, depthWrite: false, fog: false }), 40); this.tracerMesh.frustumCulled = false; this.tracerMesh.count = 0; this.tracerMesh.setColorAt(0, new T.Color()); scene.add(this.tracerMesh);
    // Douilles.
    this.shells = []; this.shellMesh = new T.InstancedMesh(new T.CylinderGeometry(0.014, 0.016, 0.09, 8), pbr({ color: 0xc08c3c, roughness: 0.25, metalness: 1 }, { vary: 0.1, grime: 0.1 }), 160); this.shellMesh.frustumCulled = false; this.shellMesh.count = 0; this.shellMesh.castShadow = true; scene.add(this.shellMesh);
    // Sang et suie au sol.
    const dm = [90, 180, 300][quality], dg = new T.InstancedBufferGeometry().copy(new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2)); this.dMax = dm; this.dN = 0; this.dPos = new T.InstancedBufferAttribute(new Float32Array(dm * 4), 4); this.dCol = new T.InstancedBufferAttribute(new Float32Array(dm * 4), 4); dg.setAttribute('aPos', this.dPos); dg.setAttribute('aCol', this.dCol); dg.instanceCount = 0;
    this.decals = new T.Mesh(dg, new T.ShaderMaterial({ uniforms: G, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, vertexShader: 'attribute vec4 aPos,aCol;varying vec2 q;varying vec4 c;varying vec3 w;void main(){q=position.xz*2.;c=aCol;float a=aPos.x*31.+aPos.z*17.;mat2 m=mat2(cos(a),sin(a),-sin(a),cos(a));vec2 p=m*position.xz*aPos.w;w=vec3(aPos.x+p.x,aPos.y,aPos.z+p.y);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}', fragmentShader: `varying vec2 q;varying vec4 c;varying vec3 w;${NOISE}${FOG}void main(){float n=fbm2(q*2.6+w.xz*1.7),r=length(q)+n*.95-.42;float a=smoothstep(.62,.5,r);float dr=step(.93,h21(floor(q*13.+w.xz)))*smoothstep(1.,.7,length(q));a=max(a,dr*.8)*c.a;if(a<.01)discard;vec3 v=normalize(cameraPosition-w);float f=pow(1.-v.y,4.);gl_FragColor=vec4(airFog(c.rgb*(.7+.5*n)+uFogSun*f*.22*step(.05,c.r)*smoothstep(.6,.2,r),w,cameraPosition),a);}` })); this.decals.frustumCulled = false; this.decals.renderOrder = 2; scene.add(this.decals);
    // Pluie : rideaux de gouttes autour de la caméra, entièrement sur GPU.
    const n = [900, 2200, 4200][quality], rg = new T.InstancedBufferGeometry().copy(new T.PlaneGeometry(1, 1)), seed = new Float32Array(n * 4); for (let i = 0; i < n * 4; i++) seed[i] = Math.random(); rg.setAttribute('aSeed', new T.InstancedBufferAttribute(seed, 4)); rg.instanceCount = n;
    this.rain = new T.Mesh(rg, new T.ShaderMaterial({ uniforms: { ...G, uWind: { value: 0.6 } }, transparent: true, depthWrite: false, blending: T.AdditiveBlending, vertexShader: 'attribute vec4 aSeed;uniform float uTime,uWind;varying float a;varying vec2 q;void main(){vec3 box=vec3(34.,17.,34.);vec3 b=aSeed.xyz*box;b.y-=uTime*(17.+aSeed.w*7.);b.x+=uTime*uWind*2.;vec3 o=cameraPosition-vec3(box.x*.5,5.,box.z*.88);vec3 p=o+mod(b-o,box);vec3 dir=normalize(vec3(uWind*.11,-1.,0.));vec3 r=normalize(cross(dir,cameraPosition-p));p+=r*position.x*.011+dir*position.y*(.5+aSeed.w*.45);q=uv;a=smoothstep(.4,3.,distance(p,cameraPosition))*smoothstep(26.,8.,distance(p,cameraPosition));gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}', fragmentShader: 'varying float a;varying vec2 q;uniform float uRain,uFlashLight;uniform vec3 uFogTint,uFogSun;void main(){float e=sin(q.y*3.14)*sin(q.x*3.14);gl_FragColor=vec4((uFogTint*1.1+uFogSun*.22+.05+uFlashLight*.5)*e*a*uRain*.5,1.);}' })); this.rain.frustumCulled = false; this.rain.renderOrder = 10; scene.add(this.rain);
    // Avertissement au sol, onde de choc, rayon.
    const warnU = this.warnU = { uTime: G.uTime, uA: { value: 0 } };
    this.warn = new T.Mesh(new T.PlaneGeometry(14, 2.7).rotateX(-Math.PI / 2), new T.ShaderMaterial({ uniforms: warnU, transparent: true, depthWrite: false, blending: T.AdditiveBlending, vertexShader: 'varying vec2 q;void main(){q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 q;uniform float uTime,uA;void main(){float s=step(.5,fract(q.x*9.+q.y*1.5-uTime*1.6));float e=max(step(.96,abs(q.y-.5)*2.),step(.985,abs(q.x-.5)*2.));gl_FragColor=vec4(vec3(2.4,.16,.08)*(s*.45+e)*uA,1.);}' })); this.warn.position.y = 0.32; this.warn.visible = false; this.warn.renderOrder = 7; scene.add(this.warn);
    this.rings = []; this.ringGeo = new T.CylinderGeometry(1, 1, 1, 64, 1, true); this.ringMat = u => new T.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, vertexShader: 'varying vec2 q;void main(){q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 q;uniform float uA;uniform vec3 uC;void main(){gl_FragColor=vec4(uC*pow(1.-q.y,2.2)*uA,1.);}' });
    this.beamU = { uTime: G.uTime, uA: { value: 0 } }; this.beam = new T.Mesh(new T.CylinderGeometry(1, 1, 260, 48, 1, true), new T.ShaderMaterial({ uniforms: this.beamU, transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, vertexShader: 'varying vec3 n,v,p;void main(){p=position;n=normalMatrix*normal;vec4 m=modelViewMatrix*vec4(position,1.);v=-m.xyz;gl_Position=projectionMatrix*m;}', fragmentShader: `varying vec3 n,v,p;uniform float uTime,uA;${NOISE}void main(){float f=pow(abs(dot(normalize(n.xz),normalize(v.xz))),2.6);float a=atan(p.z,p.x);float s=n2(vec2(a*5.+uTime*3.,p.y*.12-uTime*16.));gl_FragColor=vec4((vec3(1.,.5,.78)*(f*2.4+s*f*2.2)+vec3(1.)*pow(f,5.)*5.)*uA,1.);}` })); this.beam.position.y = 130; this.beam.visible = false; this.beam.renderOrder = 11; scene.add(this.beam);
    this.hidden = [this.rain, this.decals, this.soft.mesh, this.warn]; this.tmp = new T.Object3D(); this.goo = [];
  }
  p(list, k, x, y, z, o) { list.add({ k: KIND[k], x, y, z, vx: 0, vy: 0, vz: 0, r: 1, gr: 1, b: 1, a: 1, ...o }); }
  sparks(x, y, z, n = 8, v = 6, dir, color = [3, 1.7, 0.6]) { for (let i = 0; i < n * this.scale; i++) this.p(this.hot, 'spark', x, y, z, { vx: rnd(v) - (dir?.x ?? 0) * v * 0.6, vy: Math.random() * v * 0.9, vz: rnd(v) - (dir?.z ?? 0) * v * 0.6, g: 13, drag: 0.8, life: 0.25 + Math.random() * 0.5, s0: 0.05, s1: 0.02, stretch: 0.55, r: color[0], gr: color[1], b: color[2] }); }
  smoke(x, y, z, a = 0.4, size = 1, tone = 0.09) { this.p(this.soft, 'smoke', x, y, z, { vx: rnd(0.3), vy: 0.9 + Math.random() * 0.7, vz: rnd(0.3), w: 0.9, drag: 0.5, life: 2 + Math.random() * 1.6, s0: 0.5 * size, s1: 2.6 * size, a: a * 0.75, r: tone, gr: tone, b: tone * 1.1, in: 5 }); }
  dust(x, z, n = 10, size = 1) { for (let i = 0; i < n * this.scale; i++) { const a = Math.random() * 6.28, v = 1.5 + Math.random() * 3.5; this.p(this.soft, 'smoke', x, 0.25, z, { vx: Math.cos(a) * v, vy: 0.4 + Math.random(), vz: Math.sin(a) * v, w: 0.4, drag: 2.2, life: 1.4 + Math.random(), s0: 0.6 * size, s1: 2.8 * size, a: 0.42, r: 0.24, gr: 0.2, b: 0.18, in: 9 }); } }
  fire(x, y, z, s = 1) { this.p(this.hot, 'fire', x + rnd(0.4), y, z + rnd(0.3), { vy: 1.4 + Math.random(), w: 0.4, life: 0.6 + Math.random() * 0.4, s0: 0.75 * s, s1: 0.35 * s, a: 0.55, in: 6, r: 0.6, gr: 0.6, b: 0.6 }); }
  drip(p) { if (this.gore) this.p(this.soft, 'blood', p.x, p.y, p.z, { g: 9, life: 0.8, s0: 0.1, s1: 0.06, r: 0.13, gr: 0.004, b: 0.006, stain: q => Math.random() < 0.4 && this.stain(q.x, q.z, 0.3 + Math.random() * 0.4) }); }
  blood(p, d, n = 10, force = 1) {
    if (!this.gore) { this.sparks(p.x, p.y, p.z, 5, 3, d, [2.2, 0.9, 1.6]); return; }
    for (let i = 0; i < n * this.scale; i++) { const back = Math.random() < 0.7 ? 1 : -0.6, v = (2 + Math.random() * 4.5) * force; this.p(this.soft, 'blood', p.x, p.y, p.z, { vx: d.x * v * back + rnd(1.3 * force), vy: Math.random() * 2.8 * force, vz: d.z * v * back + rnd(1.3 * force), g: 11, drag: 0.5, life: 1.3, s0: 0.05 + Math.random() * 0.11, s1: 0.05, stretch: 0.13, r: 0.17, gr: 0.005, b: 0.008, stain: q => Math.random() < 0.3 && this.stain(q.x, q.z, 0.25 + Math.random() * 0.6) }); }
    for (let i = 0; i < 2; i++) this.p(this.soft, 'smoke', p.x, p.y, p.z, { vx: d.x * 1.6 + rnd(0.5), vy: rnd(0.4), vz: d.z * 1.6, drag: 2, life: 0.4 + Math.random() * 0.25, s0: 0.15, s1: 0.75 * force, a: 0.55, r: 0.16, gr: 0.006, b: 0.01 });
  }
  stain(x, z, s, color = [0.055, 0.0025, 0.0035], a = 0.93) { const i = this.dN++ % this.dMax; this.dPos.setXYZW(i, x, (Math.abs(x) > 13.6 ? 0.2 : 0.015) + (i % 40) * 0.0003, z, s); this.dCol.setXYZW(i, ...color, a); this.dPos.needsUpdate = this.dCol.needsUpdate = true; this.decals.geometry.instanceCount = Math.min(this.dN, this.dMax); }
  ice(p, n = 10) { for (let i = 0; i < n * this.scale; i++) this.p(this.hot, 'ice', p.x, p.y, p.z, { vx: rnd(3.5), vy: Math.random() * 3.4, vz: rnd(3.5), g: 8, life: 0.5 + Math.random() * 0.5, s0: 0.09 + Math.random() * 0.07, s1: 0.04, r: 0.5, gr: 1.1, b: 1.7 }); this.p(this.soft, 'smoke', p.x, p.y, p.z, { vy: -0.3, vz: 0.2, drag: 1, life: 1.2, s0: 0.4, s1: 1.9, a: 0.4, r: 0.4, gr: 0.6, b: 0.75 }); }
  muzzle(at, end, weapon, signature) {
    const cryo = weapon === 'W017', c = signature ? [4.5, 1, 2.6] : cryo ? [0.8, 2.4, 4.5] : [4.4, 2.2, 0.75];
    this.p(this.hot, 'flash', at.x, at.y, at.z, { life: 0.055, s0: cryo ? 0.75 : 0.95, s1: 0.55, r: c[0], gr: c[1], b: c[2], in: 99 }); this.p(this.soft, 'smoke', at.x, at.y, at.z, { vx: rnd(0.4), vy: 0.6, vz: -2.2, drag: 2.6, w: 0.6, life: 0.7, s0: 0.16, s1: 0.95, a: 0.17, r: cryo ? 0.5 : 0.35, gr: cryo ? 0.7 : 0.32, b: cryo ? 0.85 : 0.3 });
    this.light.position.set(at.x, at.y + 0.3, at.z - 0.6); this.light.color.setRGB(c[0] / 4.5, c[1] / 4.5, c[2] / 4.5); this.light.intensity = 130;
    this.tracers.push({ a: at.clone(), b: new T.Vector3(end.x, end.y, end.z), t: 0, c, w: cryo ? 0.075 : 0.032 }); if (this.tracers.length > 40) this.tracers.shift();
    if (!cryo) { this.shells.push({ x: at.x + 0.14, y: 1.65, z: -0.15, vx: 1.7 + Math.random(), vy: 1.9 + Math.random(), vz: 0.5 + rnd(0.5), r: Math.random() * 6, s: rnd(20), life: 7 }); if (this.shells.length > 160) this.shells.shift(); }
  }
  ground(p, d, cryo) { if (cryo) { this.ice(p, 6); this.stain(p.x, p.z, 0.9, [0.4, 0.56, 0.66], 0.45); return; } this.sparks(p.x, p.y + 0.03, p.z, 5, 4.5, d); this.p(this.soft, 'smoke', p.x, 0.12, p.z, { vy: 1.7, drag: 2.4, life: 0.65, s0: 0.16, s1: 0.95, a: 0.4, r: 0.22, gr: 0.2, b: 0.19 }); if (G.uWet.value > 0.4) for (let i = 0; i < 4; i++) this.p(this.soft, 'ice', p.x, 0.05, p.z, { vx: rnd(1), vy: 2 + Math.random() * 2, vz: rnd(1), g: 10, life: 0.5, s0: 0.06, s1: 0.03, stretch: 0.2, a: 0.5, r: 0.5, gr: 0.5, b: 0.6 }); }
  explosion(x, y, z, s = 1) { this.boom.position.set(x, y + 1, z); this.boom.intensity = 700 * s; this.p(this.hot, 'flash', x, y, z, { life: 0.1, s0: 4 * s, s1: 5 * s, r: 5, gr: 3, b: 1.4, in: 99 }); for (let i = 0; i < 16 * this.scale; i++) this.p(this.hot, 'fire', x, y, z, { vx: rnd(4 * s), vy: Math.random() * 4.5 * s, vz: rnd(4 * s), drag: 2, life: 0.45 + Math.random() * 0.5, s0: 0.9 * s, s1: 2.2 * s, a: 0.8, r: 0.8, gr: 0.8, b: 0.8 }); for (let i = 0; i < 12 * this.scale; i++) this.smoke(x + rnd(s), y + rnd(0.6), z + rnd(s), 0.85, 1.5 * s, 0.05); this.sparks(x, y, z, 30, 11 * s); this.dust(x, z, 12, 1.3); this.ring(x, z, 9 * s, [2.4, 1, 0.4], 0.5); this.stain(x, z, 4.5 * s, [0.008, 0.007, 0.007], 0.85); }
  ring(x, z, radius, color, life = 0.7, h = 1.4) { const u = { uA: { value: 1 }, uC: { value: new T.Color(...color) } }, m = new T.Mesh(this.ringGeo, this.ringMat(u)); m.position.set(x, h / 2, z); m.scale.set(0.1, h, 0.1); m.renderOrder = 9; this.scene.add(m); this.rings.push({ m, u, radius, life, t: 0 }); }
  spit(s) { this.p(this.soft, 'goo', s.x + rnd(0.05), s.y + rnd(0.05), s.z, { life: 0.35, s0: 0.24, s1: 0.05, r: 0.34, gr: 0.6, b: 0.03 }); this.p(this.hot, 'spark', s.x, s.y, s.z, { life: 0.12, s0: 0.6, s1: 0.4, r: 0.25, gr: 0.6, b: 0.05 }); }
  splash(p) { for (let i = 0; i < 14 * this.scale; i++) this.p(this.soft, 'goo', p.x, p.y, p.z, { vx: rnd(3), vy: 1 + Math.random() * 3, vz: rnd(3), g: 10, life: 0.8, s0: 0.17, s1: 0.06, r: 0.32, gr: 0.55, b: 0.03 }); this.stain(p.x, p.z + 0.7, 1.4, [0.09, 0.17, 0.012], 0.8); }

  update(dt, t, storm) {
    this.wind = 0.5 + 0.35 * Math.sin(t * 0.37) + storm * (1.5 + Math.sin(t * 0.9)); this.rain.material.uniforms.uWind.value += (this.wind - this.rain.material.uniforms.uWind.value) * Math.min(1, dt); this.rain.visible = G.uRain.value > 0.01;
    this.soft.update(dt, this.wind); this.hot.update(dt, this.wind); this.light.intensity *= Math.exp(-dt * 26); this.boom.intensity *= Math.exp(-dt * 6);
    let n = 0; const o = this.tmp, c = new T.Color(); for (const s of this.tracers) { s.t += dt; const l = s.a.distanceTo(s.b), v = 190, head = Math.min(l, s.t * v + 3), tail = Math.max(0, head - 9); if (s.t * v > l + 4) { s.dead = true; continue; } const d = s.b.clone().sub(s.a).normalize(); o.position.copy(s.a).addScaledVector(d, (head + tail) / 2); o.lookAt(s.b); o.scale.set(s.w, s.w, Math.max(0.1, head - tail)); o.updateMatrix(); this.tracerMesh.setMatrixAt(n, o.matrix); this.tracerMesh.setColorAt(n++, c.setRGB(s.c[0] * 1.5, s.c[1] * 1.5, s.c[2] * 1.5)); } this.tracers = this.tracers.filter(s => !s.dead); this.tracerMesh.count = n; this.tracerMesh.instanceMatrix.needsUpdate = true; if (this.tracerMesh.instanceColor) this.tracerMesh.instanceColor.needsUpdate = true; o.scale.setScalar(1);
    n = 0; for (const s of this.shells) { s.life -= dt; if (s.y > 0.03 || s.vy > 0) { s.vy -= 11 * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.z += s.vz * dt; s.r += s.s * dt; if (s.y < 0.03) { s.y = 0.03; s.vy = Math.abs(s.vy) > 1 ? -s.vy * 0.35 : 0; s.vx *= 0.5; s.vz *= 0.5; s.s *= 0.4; } } o.position.set(s.x, s.y, s.z); o.rotation.set(1.57, s.r * 0.3, s.r); o.updateMatrix(); this.shellMesh.setMatrixAt(n++, o.matrix); } this.shells = this.shells.filter(s => s.life > 0); this.shellMesh.count = n; this.shellMesh.instanceMatrix.needsUpdate = true;
    for (const r of this.rings) { r.t += dt / r.life; const q = 1 - Math.pow(1 - Math.min(1, r.t), 3); r.m.scale.x = r.m.scale.z = 0.1 + q * r.radius; r.u.uA.value = 1 - r.t; if (r.t >= 1) { this.scene.remove(r.m); r.m.material.dispose(); } } this.rings = this.rings.filter(r => r.t < 1);
  }
  clear() { this.dN = 0; this.decals.geometry.instanceCount = 0; this.shells = []; G.uScorch.value.set(0, 0, 0, 0); }
}
