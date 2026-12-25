// Tout ce qui relie deux points : traçantes, lasers, arcs électriques, rayons, liens, traînées. Un seul appel de rendu.
import * as T from 'three';
import { G } from '../env.js';
import { NOISE } from '../glsl.js';

// genre : 0 traçante, 1 laser, 2 arc, 3 rayon de feu, 4 rayon de givre, 5 traînée, 6 hélice, 7 lien pointillé, 8 rail, 9 rayon Omega, 10 onde, 11 fil.
export const LINE = { tracer: 0, laser: 1, arc: 2, fire: 3, frost: 4, trail: 5, helix: 6, link: 7, rail: 8, omega: 9, wave: 10, thread: 11 };
const SEG = 20;
const V = `attribute vec4 aA,aB,aCol,aInfo;varying vec2 q;varying vec4 c,i;varying float len;uniform float uTime;${NOISE}
void main(){vec3 a=aA.xyz,b=aB.xyz,d=b-a;len=max(length(d),.001);d/=len;float u=position.x+.5,k=aB.w;q=vec2(u,position.y*2.);c=aCol;i=aInfo;vec3 p=mix(a,b,u);vec3 toC=normalize(cameraPosition-p),s=normalize(cross(d,toC)+1e-5),up=cross(s,d);float w=aA.w;
if(abs(k-2.)<.5){float j=min(1.,sin(u*3.1416)*2.2),t=floor(uTime*24.)+i.x*13.,f=u*len*1.3;p+=(s*(n2(vec2(f*1.7,t))-.5)+up*(n2(vec2(f*1.7+40.,t))-.5))*j*min(1.8,len*.22);p+=(s*(n2(vec2(f*6.,t+3.))-.5))*j*.22;}
if(abs(k-6.)<.5)p+=(s*sin(u*len*3.-uTime*22.+i.x*6.28)+up*cos(u*len*3.-uTime*22.+i.x*6.28))*w*1.3;
if(abs(k-11.)<.5)p.y-=sin(u*3.1416)*len*.06;
if(abs(k-5.)<.5)w*=mix(i.z,i.w,u);
p+=s*position.y*w;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`;
const F = `varying vec2 q;varying vec4 c,i;varying float len;uniform float uTime;${NOISE}
void main(){float k=i.y,y=abs(q.y),m=q.x*len,a=c.a;vec3 col=c.rgb;
// Un rayon tenu naît en pointe à la bouche du canon et s'éteint avant sa fin : jamais de bord coupé net.
if((k>.5&&k<1.5)||(k>2.5&&k<4.5)||(k>8.5&&k<9.5)){float r=k>8.5?2.6:1.3;y/=mix(.22,1.,smoothstep(0.,r,m));if(y>=1.)discard;a*=smoothstep(0.,r*.3,m)*smoothstep(0.,min(.7,len*.2),len-m);}
float e=1.-y;
if(k<.5){float t=(q.x-i.z)/max(i.w-i.z,.001);if(t<0.||t>1.)discard;a*=pow(e,1.5)*pow(t,1.6);col*=1.+2.5*pow(e,6.)*t;}
else if(k<1.5){a*=pow(e,3.)+smoothstep(.72,1.,e)*2.;col=mix(col,vec3(3.),smoothstep(.8,1.,e)*.6);a*=.85+.15*sin(m*3.-uTime*50.);}
else if(k<2.5){a*=pow(e,5.)*.6+smoothstep(.8,1.,e)*2.4;col=mix(col,vec3(3.4),smoothstep(.86,1.,e)*.8);}
else if(k<3.5){float n=fbm2(vec2(m*.7-uTime*13.,q.y*1.4+i.x*9.));a*=smoothstep(.1,.9,e*(.6+n));col=mix(vec3(2.2,.3,.03),vec3(4.,2.4,.8),e*n*1.5)*max(c.rgb,.3);}
else if(k<4.5){float n=n2(vec2(m*2.4-uTime*9.,q.y*3.+i.x*9.));a*=pow(e,2.)*(.5+n)+step(.82,n)*e*.9;col=mix(col,vec3(2.6),pow(e,5.));}
else if(k<5.5){a*=pow(e,1.6);}
else if(k<6.5){a*=pow(e,2.);col=mix(col,vec3(3.),pow(e,6.)*.6);}
else if(k<7.5){a*=pow(e,1.5)*(.25+.75*step(.5,fract(m*1.4-uTime*2.2)));}
else if(k<8.5){float n=n2(vec2(m*3.,uTime*30.+i.x));a*=pow(e,4.)*(.5+n)+smoothstep(.75,1.,e)*3.*(1.-i.z);col=mix(col,vec3(4.),smoothstep(.85,1.,e));}
else if(k<9.5){float n=n2(vec2(m*.9-uTime*18.,q.y*4.));a*=pow(e,1.7)*(.45+.6*n)+smoothstep(.7,.98,e)*.8;col=mix(c.rgb*.55,vec3(3.,2.7,3.),smoothstep(.72,1.,e));}
else if(k<10.5){a*=e*pow(abs(sin(m*3.-uTime*26.)),6.);}
else{a*=e;}
gl_FragColor=vec4(min(col,vec3(6.))*a,1.);}`;
export class Lines {
  constructor(scene, quality) {
    this.max = [90, 180, 300][quality]; this.list = []; const g = this.g = new T.InstancedBufferGeometry().copy(new T.PlaneGeometry(1, 1, SEG, 1)); this.arr = [];
    for (const n of ['aA', 'aB', 'aCol', 'aInfo']) { const a = new T.InstancedBufferAttribute(new Float32Array(this.max * 4), 4); a.setUsage(T.DynamicDrawUsage); g.setAttribute(n, a); this.arr.push(a); }
    this.mesh = new T.Mesh(g, new T.ShaderMaterial({ uniforms: { uTime: G.uTime }, vertexShader: V, fragmentShader: F, transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending })); this.mesh.frustumCulled = false; this.mesh.renderOrder = 10; this.mesh.visible = false; scene.add(this.mesh);
  }
  // o : { kind, a, b, color, w largeur, life, speed (traçante), length, alpha, w0, w1 (traînée), pr }.
  add(o) { if (this.list.length >= this.max) { const i = this.list.findIndex(l => l.kind === 'trail'); if (i < 0 && (o.pr ?? 2) > 1) return null; this.list.splice(Math.max(0, i), 1); } const l = { kind: 'tracer', w: 0.05, life: 0.12, alpha: 1, seed: Math.random(), t: 0, ax: o.a.x, ay: o.a.y, az: o.a.z, bx: o.b.x, by: o.b.y, bz: o.b.z, ...o, a: null, b: null }; l.len = Math.hypot(l.bx - l.ax, l.by - l.ay, l.bz - l.az); if (l.kind === 'tracer') { l.speed ??= 210; l.length ??= 9; l.life = (l.len + l.length) / l.speed; } this.list.push(l); return l; }
  update(dt) {
    let n = 0; const { list } = this, [A, B, C, D] = this.arr.map(a => a.array);
    for (let i = 0; i < list.length; i++) {
      const l = list[i]; l.t += dt; if (l.t >= l.life && !l.hold) continue; const k = LINE[l.kind] ?? 0, q = l.hold ? 0 : l.t / l.life, o = n * 4; let z = l.w0 ?? 1, w = l.w1 ?? 1, a = l.alpha;
      if (k === 0) { const head = Math.min(l.len, l.t * l.speed + 2.5); z = Math.max(0, head - l.length) / l.len; w = head / l.len; } else if (k === 5) a *= 1 - q; else if (k === 2) a *= (1 - q) * (0.7 + 0.3 * Math.sin(l.t * 90)); else if (k === 8) { z = q; a *= (1 - q) * (1 - q); } else a *= 1 - q * q; l.hold = false;
      A[o] = l.ax; A[o + 1] = l.ay; A[o + 2] = l.az; A[o + 3] = l.w * (k === 8 ? 1 + q * 2 : 1); B[o] = l.bx; B[o + 1] = l.by; B[o + 2] = l.bz; B[o + 3] = k; C[o] = l.color[0]; C[o + 1] = l.color[1]; C[o + 2] = l.color[2]; C[o + 3] = a; D[o] = l.seed; D[o + 1] = k; D[o + 2] = z; D[o + 3] = w; list[n++] = l;
    }
    list.length = n; this.g.instanceCount = n; this.mesh.visible = n > 0; if (n) for (const a of this.arr) { a.clearUpdateRanges(); a.addUpdateRange(0, n * 4); a.needsUpdate = true; }
  }
  clear() { this.list.length = 0; }
  dispose() { this.mesh.removeFromParent(); this.g.dispose(); this.mesh.material.dispose(); }
}
