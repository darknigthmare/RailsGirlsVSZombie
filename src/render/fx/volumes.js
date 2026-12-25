// Volumes lumineux : coques, colonnes, anneaux de choc. Deux usages : show() pour un effet qui vit seul, keep() pour un effet entretenu à chaque image.
import * as T from 'three';
import { G } from '../env.js';
import { NOISE } from '../glsl.js';
import { shell, SHELLS } from './shells.js';

// Colonnes : 0 onde de choc, 1 lumière, 2 tornade de feu, 3 rayon orbital, 4 rideau d'aurore, 5 foudre, 6 trou noir (disque), 7 spirale, 8 projecteur, 9 mur de froid.
export const COLUMN = { shock: 0, light: 1, tornado: 2, orbital: 3, aurora: 4, bolt: 5, disk: 6, spiral: 7, spot: 8, cold: 9 };
const column = () => new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, uniforms: { uTime: G.uTime, uC: { value: new T.Color() }, uA: { value: 1 }, uK: { value: 0 }, uQ: { value: 0 } },
  vertexShader: 'varying vec2 q;varying vec3 n,v,p;void main(){q=uv;p=position;n=normalMatrix*normal;vec4 m=modelViewMatrix*vec4(position,1.);v=-m.xyz;gl_Position=projectionMatrix*m;}',
  fragmentShader: `varying vec2 q;varying vec3 n,v,p;uniform float uTime,uA,uK,uQ;uniform vec3 uC;${NOISE}
  void main(){float f=abs(dot(normalize(n),normalize(v))),an=atan(p.z,p.x),a=0.;vec3 col=uC;vec2 c=vec2(cos(an),sin(an))*2.;
  if(uK<.5){float s=n2(vec2(an*9.,q.y*2.-uQ*4.));a=pow(1.-q.y,2.2)*(.6+.7*s)*smoothstep(0.,.16,q.y)*1.25;}
  else if(uK<1.5){a=pow(f,1.6)*(.35+.65*n2(c*2.+q.y*3.-uTime))*(1.-q.y)*1.3*smoothstep(0.,.03,q.y);}
  else if(uK<2.5){float s=fbm2(vec2(an*1.6+q.y*7.-uTime*6.,q.y*5.-uTime*4.));s=mix(s,fbm2(c+vec2(q.y*4.-uTime*5.)),.5);a=smoothstep(.36,.72,s)*(1.-q.y*.7)*smoothstep(0.,.08,q.y)*1.4;col=mix(vec3(1.6,.2,.02),vec3(3.6,1.9,.5),smoothstep(.45,.8,s));}
  else if(uK<3.5){float s=n2(vec2(an*5.,q.y*30.+uTime*16.));float g=pow(f,2.4);a=g*2.+s*g*1.6;col=mix(uC,vec3(3.4),pow(f,6.));}
  else if(uK<4.5){float s=n2(vec2(an*4.+sin(q.y*3.+uTime)*.6,uTime*.4)),k=n2(vec2(an*17.,q.y*2.+uTime*.7));a=smoothstep(.35,.8,s)*(1.-q.y)*(.5+k)*smoothstep(0.,.1,q.y);col=mix(uC,uC.gbr*.8+uC*.4,q.y);}
  else if(uK<5.5){float s=fbm2(vec2(an*2.,q.y*7.+floor(uTime*16.)*3.));a=smoothstep(.05,.0,abs(s-.47))*2.+pow(f,3.)*.25;}
  else if(uK<6.5){float r=length(p.xz)/1.;float s=fbm2(vec2(an*2.+log(r+.08)*4.+uTime*3.,r*4.));s=mix(s,fbm2(c*2.+log(r+.08)*3.+uTime*2.),.4);a=smoothstep(.25,.34,r)*smoothstep(1.,.45,r)*(.25+smoothstep(.35,.75,s)*1.8);col=mix(vec3(3.4,2.,.8),uC,smoothstep(.3,.8,r));}
  else if(uK<7.5){a=pow(abs(sin(an*1.5+q.y*12.-uTime*7.)),10.)*(1.-q.y)*1.6+pow(1.-f,3.)*.2;}
  else if(uK<8.5){a=pow(f,1.8)*pow(q.y,1.4)*.8;}
  else{float s=fbm2(vec2(an*7.,q.y*2.+uTime*.6));a=pow(1.-q.y,1.5)*(.25+smoothstep(.4,.7,s)*1.1);}
  gl_FragColor=vec4(min(col*a*uA,vec3(5.)),1.);}` });
const OPEN = new T.CylinderGeometry(1, 1, 1, 64, 1, true).translate(0, 0.5, 0), CONE = new T.CylinderGeometry(0.12, 1, 1, 48, 1, true).translate(0, 0.5, 0), TWIST = new T.CylinderGeometry(1, 0.35, 1, 48, 12, true).translate(0, 0.5, 0), DISK = new T.RingGeometry(0.01, 1, 72, 6).rotateX(-Math.PI / 2), BALL = new T.SphereGeometry(1, 40, 22), HOLE = new T.MeshBasicMaterial({ color: 0x000000, fog: false });
const SHAPE = { tornado: TWIST, spot: CONE, disk: DISK };
export class Volumes {
  constructor(scene) { this.scene = scene; this.live = []; this.kept = new Map(); this.pool = { shell: [], column: [], hole: [] }; }
  take(type, kind) {
    const m = this.pool[type].pop() ?? new T.Mesh(BALL, type === 'column' ? column() : type === 'hole' ? HOLE : shell()); m.renderOrder = type === 'hole' ? 4 : 7; m.frustumCulled = false; m.visible = true; m.rotation.set(0, 0, 0);
    if (type === 'column') { m.geometry = SHAPE[kind] ?? OPEN; m.material.uniforms.uK.value = COLUMN[kind] ?? 0; } else if (type === 'shell') { m.geometry = BALL; const [c, k] = SHELLS[kind] ?? SHELLS.shield; m.material.uniforms.uC.value.setRGB(...c); m.material.uniforms.uK.value = k; m.material.uniforms.uHit.value.w = 0; } this.scene.add(m); return m;
  }
  free(o) { o.m.removeFromParent(); this.pool[o.type].push(o.m); }
  // o : { type: 'shell' | 'column' | 'hole', kind, x, y, z, r, r1 rayon final, h, h1, color, a, life, ease, tilt }.
  show(o) { if (this.live.length > 60) this.free(this.live.shift()); const v = { type: 'column', kind: 'shock', y: 0, r: 1, h: 1.4, a: 1, life: 0.6, t: 0, ...o }; v.r1 ??= v.r; v.h1 ??= v.h; v.m = this.take(v.type, v.kind); this.set(v, 0); this.live.push(v); return v; }
  set(v, q, alpha = 1) { const e = 1 - Math.pow(1 - q, 3), r = Math.max(0.01, v.r + (v.r1 - v.r) * e), h = v.h + (v.h1 - v.h) * e, u = v.m.material.uniforms; v.m.position.set(v.x, v.y, v.z); if (v.type === 'column') v.m.scale.set(r, h, r); else v.m.scale.set(r, r * (v.flat ?? 1), r); if (v.tilt) v.m.rotation.set(v.tilt[0], v.tilt[1], v.tilt[2]); if (u) { u.uA.value = v.a * alpha; if (v.color && u.uC) u.uC.value.setRGB(...v.color); if (u.uQ) u.uQ.value = q; } }
  keep(key, o) { let v = this.kept.get(key); if (v && (v.type !== (o.type ?? 'column') || v.kind !== (o.kind ?? 'light'))) { this.free(v); v = null; } if (!v) { v = { type: 'column', kind: 'light', y: 0, r: 1, h: 1, a: 1, on: 0, ...o }; v.m = this.take(v.type, v.kind); this.kept.set(key, v); } Object.assign(v, o); v.r1 = v.r; v.h1 = v.h; v.seen = true; return v; }
  update(dt) {
    let n = 0; for (const v of this.live) { v.t += dt; const q = v.t / v.life; if (q >= 1) { this.free(v); continue; } this.set(v, q, v.hold ? Math.min(1, (1 - q) * 4) * Math.min(1, q * 8) : 1 - q); this.live[n++] = v; } this.live.length = n;
    for (const [k, v] of this.kept) { v.on += ((v.seen ? 1 : 0) - v.on) * Math.min(1, dt * 7); if (dt) { if (!v.seen && v.on < 0.03) { this.free(v); this.kept.delete(k); continue; } v.seen = false; } this.set(v, 1, v.on); }
  }
  clear() { for (const v of this.live) this.free(v); for (const v of this.kept.values()) this.free(v); this.live.length = 0; this.kept.clear(); }
  dispose() { this.clear(); for (const l of Object.values(this.pool)) for (const m of l) if (m.material !== HOLE) m.material.dispose(); }
}
