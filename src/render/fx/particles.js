// Particules : deux nappes instanciées (matière qui masque, lumière qui s'ajoute). Fumées et boules de feu reçoivent le soleil et les lumières brèves.
import * as T from 'three';
import { G, FOG } from '../env.js';
import { NOISE } from '../glsl.js';
import { near, deep, AIR, SOFT } from './near.js';

// Priorité d'affichage (page 12) : 0 signal, 1 impact, 2 tir, 3 ambiance, 4 décor. Quand le budget est plein, on supprime par la fin.
export const KIND = { spark: 0, smoke: 1, blood: 2, fire: 3, ice: 4, goo: 5, flash: 6, bubble: 7, heart: 8, note: 9, petal: 10, star: 11, halo: 12, plus: 13, ball: 14, snow: 15, pixel: 16, feather: 17, cell: 18, glow: 19, sand: 20 };
const SOLID = new Set(['smoke', 'blood', 'goo', 'ball', 'petal', 'feather', 'snow', 'sand']);
export const LIGHTS = 4; // lumières brèves transmises aux fumées
export const lit = { uLp: { value: Array.from({ length: LIGHTS }, () => new T.Vector4(0, -99, 0, 1)) }, uLc: { value: Array.from({ length: LIGHTS }, () => new T.Vector3()) } };
const V = `attribute vec4 aPos,aVel,aCol,aData;varying vec2 q;varying vec4 c,d;varying vec3 w,vL,vD,vS;varying float vF;uniform vec4 uLp[${LIGHTS}];uniform vec3 uLc[${LIGHTS}];uniform vec3 uSunDir;${AIR}
void main(){q=position.xy*2.;c=aCol;d=aData;float s=aPos.w;vec3 r=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]),u=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]);
if(aVel.w>.001){vec3 vv=normalize(aVel.xyz+1e-5),toC=normalize(cameraPosition-aPos.xyz);r=normalize(cross(vv,toC));u=vv*(1.+length(aVel.xyz)*aVel.w);}
else{float a=aData.z;vec3 r0=r;r=cos(a)*r+sin(a)*u;u=cos(a)*u-sin(a)*r0;if(abs(d.x-10.)<.5||abs(d.x-17.)<.5)r*=cos(d.y*9.+d.z);}
w=aPos.xyz+(r*position.x+u*position.y)*s;vL=vec3(0.);vD=vec3(0.,.001,0.);
if(d.x<1.5||abs(d.x-14.)<.5||abs(d.x-20.)<.5)for(int i=0;i<${LIGHTS};i++){vec3 t=uLp[i].xyz-aPos.xyz;float l=length(t),k=1./(1.+l*l*.35)*smoothstep(uLp[i].w,uLp[i].w*.3,l);vL+=uLc[i]*k;vD+=t/max(l,.01)*dot(uLc[i],vec3(.33))*k;}
if(d.x>.5&&d.x<1.5||d.x>19.5)vL+=airLight(aPos.xyz)*.35;
vec3 a1=normalize(r),b1=normalize(u),n1=normalize(cross(a1,b1)),vd=normalize(vD);vD=vec3(dot(vd,a1),dot(vd,b1),dot(vd,n1));vS=vec3(dot(uSunDir,a1),dot(uSunDir,b1),dot(uSunDir,n1));
float dc=distance(w,cameraPosition);vF=smoothstep(.25,1.1+s*.3,dc);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`;
const F = `varying vec2 q;varying vec4 c,d;varying vec3 w,vL,vD,vS;varying float vF;${NOISE}${FOG}${SOFT}
vec3 heat(float t){return t<.33?mix(vec3(.02,.004,.002),vec3(1.5,.2,.02),t*3.):t<.66?mix(vec3(1.5,.2,.02),vec3(3.,1.1,.18),t*3.-1.):mix(vec3(3.,1.1,.18),vec3(3.8,2.7,1.3),min(1.,t*3.-2.));}
float heart(vec2 p){p.x=abs(p.x);p.y+=.55;p*=1.05;return p.x+p.y>1.?length(p-vec2(.25,.75))-.354:min(length(p-vec2(0.,1.)),length(p-.5*max(p.x+p.y,0.)))*sign(p.x-p.y);}
void main(){float r=length(q),k=d.x,l=d.y,m=0.;vec3 col=c.rgb;float a=c.a,sd=d.z*9.;
if(k<.5){a*=smoothstep(1.,.0,r);col*=1.+2.*smoothstep(.4,.0,r);}
else if(k<1.5||k>19.5){float n=fbm2(q*1.5+sd+l*.8),nn=fbm2(q*3.1-sd-l*.5);a*=smoothstep(1.,.1,r+n*.8-.3)*(.7+.5*nn);float h=n*.7+nn*.3-.45;vec3 N=normalize(vec3(q*.9+(nn-.5)*.9,sqrt(max(.05,1.-r*r))));
float sun=.5+.5*dot(N,normalize(vS+1e-4)),pt=.45+.55*dot(N,normalize(vD));col=col*(.5+.75*sun+h*.9)+c.rgb*uFogSun*sun*sun*.7+(.12+c.rgb*1.4)*vL*pt*(.6+n*.7);m=1.;}
else if(k<2.5){float n=n2(q*3.+sd*2.);a*=smoothstep(.8,.55,r+n*.5);float sp=smoothstep(.35,.1,length(q-vec2(-.2,.25)));col=col*(.6+.8*n)+sp*.12*(uFogSun+vL+.2);m=1.;}
else if(k<3.5){float n=fbm2(vec2(q.x*1.8,q.y*1.4-l*3.)+sd);float f=smoothstep(1.,.2,r+n*.9-.25);a*=f;col=heat(clamp(.42+f*.75*n+(1.-l)*.22,0.,1.))*c.rgb;}
else if(k<4.5){float s=smoothstep(.9,.4,abs(q.x)+abs(q.y)*.6);a*=s;col*=.7+.8*step(0.,q.x+q.y*.3);}
else if(k<5.5){a*=smoothstep(1.,.7,r);col=col*(.6+1.1*smoothstep(.5,.1,length(q-vec2(-.25,.3))))+smoothstep(.3,.05,length(q-vec2(-.3,.35)))*.25;m=1.;}
else if(k<6.5){float an=atan(q.y,q.x);float st=pow(abs(cos(an*2.5+d.z)),7.)*.6+.35;a*=smoothstep(st,.0,r);col*=2.;}
else if(k<7.5){float e=smoothstep(.98,.9,r);float f=pow(r,4.);col*=(.5+.5*cos(vec3(0.,2.1,4.2)+r*5.+q.y*3.+sd))*f*1.4+smoothstep(.18,.05,length(q-vec2(-.4,.45)))*2.;a*=e;}
else if(k<8.5){float h=heart(q*1.25);a*=smoothstep(.06,-.04,h);col*=.7+.9*smoothstep(-.3,.1,h);}
else if(k<9.5){vec2 p=q*1.15;float hd=length((p-vec2(-.25,-.55))*vec2(1.,1.35))-.28,st=max(abs(p.x-.0)-.05,abs(p.y-.05)-.62),fl=max(abs(p.y-.55+(p.x-.2)*.5)-.12,abs(p.x-.22)-.24);a*=smoothstep(.05,-.03,min(hd,min(st,fl)));}
else if(k<10.5){vec2 p=q;p.y+=.2;float e=length(vec2(p.x*(1.5+p.y*.5),p.y*.95))-.75+.25*smoothstep(.12,.0,abs(p.x))*step(.3,p.y);a*=smoothstep(.06,-.05,e);col*=.75+.5*(p.y+.5);m=1.;}
else if(k<11.5){float an=atan(q.x,q.y);float s=r-(.42+.3*cos(an*5.));a*=smoothstep(.08,-.08,s);col*=1.+smoothstep(.5,.0,r);}
else if(k<12.5){a*=smoothstep(.12,.0,abs(r-.86));}
else if(k<13.5){a*=max(step(abs(q.x),.24)*step(abs(q.y),.72),step(abs(q.y),.24)*step(abs(q.x),.72));}
else if(k<14.5){float n=fbm2(q*1.5+sd+vec2(0.,-l*1.1)),nn=fbm2(q*3.6-sd+l);float e=r+n*.85-.36,dens=smoothstep(1.,.45,e);float t=clamp(1.28-l*1.75-r*.42+(nn-.45)*1.1,0.,1.);vec3 soot=vec3(.05,.043,.04)*(.6+n)+(.1+uFogTint*.25)*vL*.6+uFogTint*.12;
col=mix(soot,heat(t),smoothstep(.08,.4,t))*c.rgb;a*=dens*mix(.75,1.,smoothstep(.1,.4,t));m=1.;}
else if(k<15.5){float an=atan(q.y,q.x);a*=smoothstep(.95,.2,r)*(.55+.45*pow(abs(cos(an*3.)),4.));m=1.;}
else if(k<16.5){a*=step(max(abs(q.x),abs(q.y)),.8);col*=.6+.8*step(.5,h21(floor(q*2.)+sd));}
else if(k<17.5){float e=abs(q.x+q.y*q.y*.2)-.28*sqrt(max(0.,1.-q.y*q.y));a*=smoothstep(.05,-.03,e);col*=.7+.4*step(.05,abs(q.x))+.2*sin(q.y*30.);m=1.;}
else if(k<18.5){vec2 g=q*2.6;vec2 f=fract(g)-.5;float h=smoothstep(.36,.44,max(abs(f.x)*.87+abs(f.y)*.5,abs(f.y)));a*=smoothstep(1.,.55,r)*(.18+h+smoothstep(.16,.08,length(f)));}
else{a*=exp(-r*r*4.);}
if(k<1.5||abs(k-14.)<.5||k>19.5)a*=k<.5?1.:smoothstep(-.05,.45,w.y-d.w);if(k>.5&&k<1.5||abs(k-3.)<.5||abs(k-14.)<.5||k>19.5)a*=contact(.7);a*=vF;
if(a<.004)discard;col=min(col,vec3(6.));
if(m>.5){col=airFog(col,w,cameraPosition);gl_FragColor=vec4(col*a,a);}else{float cl=exp(-distance(w,cameraPosition)*uFog*.7);gl_FragColor=vec4(col*a*cl,0.);}}`;

const material = () => new T.ShaderMaterial({ uniforms: { ...G, ...lit, ...near }, vertexShader: V, fragmentShader: F, transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor });
class Layer {
  constructor(scene, max, order) {
    this.max = max; this.list = []; this.cursor = 0; const g = this.g = new T.InstancedBufferGeometry().copy(new T.PlaneGeometry(1, 1)); this.arr = [];
    for (const n of ['aPos', 'aVel', 'aCol', 'aData']) { const a = new T.InstancedBufferAttribute(new Float32Array(max * 4), 4); a.setUsage(T.DynamicDrawUsage); g.setAttribute(n, a); this.arr.push(a); }
    this.mesh = new T.Mesh(g, material()); this.mesh.frustumCulled = false; this.mesh.renderOrder = order; this.mesh.visible = false; this.mesh.onBeforeRender = (r, s, camera) => { deep(r, s, camera, this.mesh.material); }; scene.add(this.mesh);
  }
  // Place disponible selon la priorité : le décor s'arrête à 65 %, l'ambiance à 85 %, un signal passe toujours.
  add(p) {
    const n = this.list.length, pr = p.pr ?? 3, share = n / this.max; if (share > 0.65 && pr > 3) return null; if (share > 0.85 && pr > 2) return null; p.t = 0; p.rot ??= Math.random() * 6.28;
    if (n < this.max) { this.list.push(p); return p; } if (pr > 2) return null; for (let i = 0; i < 24; i++) { this.cursor = (this.cursor + 7) % this.max; if ((this.list[this.cursor].pr ?? 3) > pr) { this.list[this.cursor] = p; return p; } } if (pr < 1) this.list[this.cursor] = p; return pr < 1 ? p : null;
  }
  update(dt, wind) {
    let n = 0; const { list } = this, [A, B, C, D] = this.arr.map(a => a.array);
    for (let i = 0; i < list.length; i++) {
      const p = list[i]; p.t += dt; if (p.t >= p.life) continue; p.vy -= (p.g ?? 0) * dt; if (p.drag) { const dr = Math.exp(-p.drag * dt); p.vx *= dr; p.vy *= dr; p.vz *= dr; }
      if (p.pull) { const q = p.pull, dx = q.x - p.x, dy = q.y - p.y, dz = q.z - p.z, l = Math.hypot(dx, dy, dz) || 1, f = (q.f ?? 6) * dt, s = (q.spin ?? 0) * dt; p.vx += dx / l * f - dz / l * s; p.vy += dy / l * f; p.vz += dz / l * f + dx / l * s; if (l < (q.end ?? 0.1)) { p.t = p.life; continue; } }
      p.x += (p.vx + wind * (p.w ?? 0)) * dt; p.y += p.vy * dt; p.z += p.vz * dt; const floor = p.y0 ?? 0;
      if (p.y < floor + 0.02 && p.g) { p.y = floor + 0.02; if (p.stain) { p.stain(p); p.t = p.life; continue; } p.vy = -p.vy * 0.35; p.vx *= 0.6; p.vz *= 0.6; }
      const q = p.t / p.life, s = p.s0 + (p.s1 - p.s0) * (1 - (1 - q) * (1 - q)), fade = Math.min(1, q * (p.in ?? 20)) * (1 - q * q), o = n * 4, flick = p.flick ? 0.6 + 0.4 * Math.sin(p.t * 40 + p.rot * 9) : 1; if (p.turn) p.rot += p.turn * dt;
      A[o] = p.x; A[o + 1] = p.y; A[o + 2] = p.z; A[o + 3] = s; B[o] = p.vx; B[o + 1] = p.vy; B[o + 2] = p.vz; B[o + 3] = p.stretch ?? 0; C[o] = p.r; C[o + 1] = p.gr; C[o + 2] = p.b; C[o + 3] = p.a * fade * flick; D[o] = p.k; D[o + 1] = q; D[o + 2] = p.rot; D[o + 3] = floor; list[n++] = p;
    }
    list.length = n; this.g.instanceCount = n; this.mesh.visible = n > 0; if (n) for (const a of this.arr) { a.clearUpdateRanges(); a.addUpdateRange(0, n * 4); a.needsUpdate = true; }
  }
  clear() { this.list.length = 0; this.g.instanceCount = 0; }
  dispose() { this.mesh.removeFromParent(); this.g.dispose(); this.mesh.material.dispose(); }
}
export class Particles {
  constructor(scene, quality) { const max = [520, 1200, 2200][quality]; this.soft = new Layer(scene, max, 8); this.hot = new Layer(scene, max, 9); }
  // Range la particule dans la bonne nappe. o : { vx, vy, vz, g gravité, drag, life, s0, s1 tailles, r, gr, b, a, in, stretch, w prise au vent, pr priorité, pull aimant, y0 sol }.
  add(kind, x, y, z, o) { const p = { k: KIND[kind] ?? 0, x, y, z, vx: 0, vy: 0, vz: 0, r: 1, gr: 1, b: 1, a: 1, life: 1, s0: 0.1, s1: 0.1, ...o }; return (SOLID.has(kind) ? this.soft : this.hot).add(p); }
  get count() { return this.soft.list.length + this.hot.list.length; }
  update(dt, wind) { this.soft.update(dt, wind); this.hot.update(dt, wind); }
  clear() { this.soft.clear(); this.hot.clear(); }
  dispose() { this.soft.dispose(); this.hot.dispose(); }
}
