// Zones au sol et dangers annoncés. Chaque genre a une couleur ET un motif : on le lit aussi sans les couleurs. Un appel de rendu pour tout.
import * as T from 'three';
import { G, FOG } from '../env.js';
import { NOISE } from '../glsl.js';

// Motif de zone : 0 feu, 1 acide, 2 givre, 3 électricité, 4 gravité, 5 poison, 6 eau, 7 fumée, 8 toile, 9 spores, 10 soin, 11 sable, 12 fissures, 13 lumière, 14 neutre, 15 pétales, 16 sceau, 17 mine, 18 obscurité, 19 rail en feu.
export const ZONES = {
  fire: [0, [2.6, 0.7, 0.12]], acid: [1, [0.75, 1.9, 0.2]], frost: [2, [0.6, 1.4, 2]], electric: [3, [0.9, 1.7, 3.2]], gravity: [4, [0.55, 0.8, 1.4]], toxic: [5, [0.55, 1.1, 0.16]], water: [6, [0.3, 0.6, 0.85]], smoke: [7, [0.3, 0.32, 0.36]], web: [8, [1.1, 1.1, 1]], spores: [9, [1.2, 0.95, 0.3]], heal: [10, [0.5, 2.1, 1]], sand: [11, [1.1, 0.75, 0.35]],
  crack: [12, [1.7, 0.7, 0.3]], light: [13, [2.4, 1.9, 1.1]], plain: [14, [1.3, 1.3, 1.4]], petal: [15, [2, 0.8, 1.3]], royal: [16, [2.1, 1.5, 0.4]], mine: [17, [2.2, 0.9, 0.2]], dark: [18, [0.5, 0.6, 1.1]], rail: [19, [2.6, 0.7, 0.12]], crimson: [5, [1.9, 0.12, 0.25]], genesis: [9, [1.1, 0.5, 2.3]], plasma: [13, [2.4, 0.8, 1.9]], kiss: [16, [1.1, 1.7, 0.3]]
};
// Genres de la simulation → apparence. Un genre inconnu prend l'apparence de son élément.
const ALIAS = { feu: 'fire', napalm: 'fire', fireWall: 'fire', fireBreak: 'fire', solar: 'light', railFire: 'rail', acidPool: 'acid', slime: 'acid', leak: 'acid', ice: 'frost', iceWall: 'frost', gravityWell: 'gravity', well: 'gravity', singularity: 'dark', blacksun: 'dark', darkPlasma: 'dark', deadZone: 'dark', gravityStorm: 'electric', tesla: 'electric', jolt: 'electric', surge: 'electric', lightWell: 'light', column: 'light', afterimage: 'plain', nullZone: 'gravity', eau: 'water', flood: 'water', crater: 'crack', quake: 'crack', rods: 'crack', mist: 'crimson', sable: 'sand', quicksand: 'sand', sandstorm: 'sand', gas: 'toxic', kiss: 'kiss', mine: 'mine', spores: 'spores', royal: 'royal', royalMark: 'royal', embers: 'fire', water: 'water', smoke: 'smoke', web: 'web', toile: 'web', cinder: 'fire', nest: 'spores', sinkhole: 'sand', flesh: 'crimson', gnaw: 'crack', enrage: 'fire' };
export const BY_ELEMENT = { Feu: 'fire', Glace: 'frost', Électricité: 'electric', Corrosion: 'acid', Plasma: 'plasma', Gravité: 'gravity', Sonique: 'plain', Genesis: 'genesis' };
export const zoneStyle = (kind, element) => { const k = ALIAS[kind] ?? (ZONES[kind] ? kind : BY_ELEMENT[element] ?? 'plain'); return { name: k, pattern: ZONES[k][0], color: ZONES[k][1] }; };
// Symbole gravé au centre d'un danger : 0 triangle, 1 chute, 2 griffes, 3 onde, 4 goutte, 5 éclair, 6 flamme, 7 flocon, 8 flèche, 9 œil.
export const GLYPH = { slam: 1, fall: 1, rocks: 1, debris: 1, mortar: 1, artillery: 1, shell: 1, crate: 1, crane: 1, container: 1, claw: 2, bite: 2, lash: 2, cleaver: 2, tail: 2, gnaw: 2, spike: 2, limb: 2, wave: 3, pulse: 3, roar: 3, quake: 3, song: 3, sonic: 3, acid: 4, leak: 4, water: 4, flood: 4, spores: 4, spit: 4, vial: 4, lightning: 5, surge: 5, jolt: 5, laser: 5, beam: 5, fire: 6, burst: 6, cinder: 6, rocket: 6, frost: 7, ice: 7, charge: 8, stampede: 8, ram: 8, pounce: 8, train: 8, wagon: 8, mark: 9, judge: 9, gun: 9, shadow: 1, fist: 1, hand: 1, step: 1, meat: 1, plate: 1, rock: 1, crush: 1, baton: 2, bash: 1, hook: 2, jaws: 2, coil: 2, grip: 2, root: 2, web: 2, nest: 2, burrow: 1, swarm: 9, signature: 9, feathers: 1, crack: 1, flesh: 4, sinkhole: 1, quicksand: 1, sand: 1, drain: 3, embers: 6 };

const V = `attribute vec4 aPos,aShape,aCol,aInfo;varying vec2 q,m;varying vec4 c,s,i;varying vec3 w;
void main(){q=position.xz*2.;s=aShape;c=aCol;i=aInfo;vec2 p=position.xz*2.*aShape.xy;m=p;float a=aShape.z,cs=cos(a),sn=sin(a);p=vec2(cs*p.x+sn*p.y,-sn*p.x+cs*p.y);w=vec3(aPos.x+p.x,aPos.y,aPos.z+p.y);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`;
const F = `varying vec2 q,m;varying vec4 c,s,i;varying vec3 w;uniform float uTime;${NOISE}${FOG}
float seg(vec2 p,vec2 a,vec2 b){vec2 e=b-a,d=p-a;return length(d-e*clamp(dot(d,e)/dot(e,e),0.,1.));}
float glyph(vec2 p,float k){float d=9.;p*=1.15;if(length(p)>1.4)return 0.;
if(k<.5){d=min(seg(p,vec2(0.,-.9),vec2(.85,.6)),min(seg(p,vec2(.85,.6),vec2(-.85,.6)),seg(p,vec2(-.85,.6),vec2(0.,-.9))));d=min(d,seg(p,vec2(0.,-.3),vec2(0.,.12)));d=min(d,length(p-vec2(0.,.38)));}
else if(k<1.5){d=min(seg(p,vec2(0.,-.9),vec2(0.,.5)),min(seg(p,vec2(-.5,.05),vec2(0.,.6)),seg(p,vec2(.5,.05),vec2(0.,.6))));d=min(d,seg(p,vec2(-.7,.85),vec2(.7,.85)));}
else if(k<2.5){for(int j=-1;j<2;j++)d=min(d,seg(p,vec2(float(j)*.5+.3,-.8),vec2(float(j)*.5-.25,.8)));}
else if(k<3.5){for(int j=0;j<3;j++)d=min(d,max(abs(length(p-vec2(0.,.8))-.45-float(j)*.45),(p.y-.8)*1.+abs(p.x)*.7));}
else if(k<4.5){float r=length(p-vec2(0.,.25))-.5;d=p.y<.05?min(seg(p,vec2(0.,-.85),vec2(.45,.05)),seg(p,vec2(0.,-.85),vec2(-.45,.05))):abs(r);}
else if(k<5.5){d=min(seg(p,vec2(.25,-.9),vec2(-.3,.08)),min(seg(p,vec2(-.3,.08),vec2(.3,-.05)),seg(p,vec2(.3,-.05),vec2(-.25,.9))));}
else if(k<6.5){d=min(seg(p,vec2(-.55,.5),vec2(-.35,-.15)),min(seg(p,vec2(-.35,-.15),vec2(-.1,.1)),min(seg(p,vec2(-.1,.1),vec2(.1,-.85)),min(seg(p,vec2(.1,-.85),vec2(.55,.3)),seg(p,vec2(.55,.3),vec2(0.,.85))))));d=min(d,seg(p,vec2(-.55,.5),vec2(0.,.85)));}
else if(k<7.5){float a=mod(atan(p.y,p.x)+.5236,1.0472)-.5236,r=length(p);vec2 g=vec2(cos(a),abs(sin(a)))*r;d=min(seg(g,vec2(0.),vec2(.9,0.)),seg(g,vec2(.5,0.),vec2(.72,.22)));}
else if(k<8.5){for(int j=0;j<2;j++){vec2 h=p+vec2(0.,float(j)*.6-.3);d=min(d,min(seg(h,vec2(-.6,-.35),vec2(0.,.3)),seg(h,vec2(.6,-.35),vec2(0.,.3))));}}
else{d=min(abs(length(p*vec2(.62,1.1))-.55),length(p)-.18);}
return smoothstep(.13,.06,d);}
void main(){float k=s.w,t=i.x,a=0.,r=length(q),al=0.;vec3 col=c.rgb;vec2 p=w.xz;
if(k<99.5){ // zones
float e=smoothstep(1.,.86,r+(n2(p*2.3)-.5)*.16),rim=smoothstep(.10,.0,abs(r-.94+(n2(p*3.)-.5)*.05)),n=fbm2(p*1.5+vec2(0.,uTime*.25)),pul=.8+.2*sin(uTime*4.+i.w);
if(k<.5){float f=fbm2(p*2.2+vec2(sin(uTime)*.1,-uTime*1.1));a=smoothstep(.36,.72,f)*1.3+rim*.6;col=mix(vec3(1.5,.16,.01),vec3(3.2,1.7,.4),smoothstep(.45,.75,f));al=.55;}
else if(k<1.5){vec2 g=p*3.2,id=floor(g);float b=smoothstep(.42,.3,length(fract(g)-.5))*step(.55,h21(id+floor(uTime*1.3+h21(id))));a=.28+n*.45+b*.9+rim;al=.7;}
else if(k<2.5){float cr=smoothstep(.05,.0,abs(fbm2(p*1.9)-.46));a=.18+cr*.9+rim*.8+step(.93,n2(p*19.))*.9;al=.5;}
else if(k<3.5){float z=fbm2(p*1.3+floor(uTime*13.)*3.1);a=smoothstep(.03,.0,abs(z-.47))*2.+rim*(.5+step(.5,n2(p*6.+uTime*9.)))+.08;}
else if(k<4.5){float an=atan(q.y,q.x);a=pow(abs(sin(an*2.5+log(r+.05)*5.+uTime*5.)),9.)*(1.2-r)+rim*.8+smoothstep(.25,.0,r)*.4;al=.35*smoothstep(1.,.1,r);}
else if(k<5.5){float f=fbm2(p*.9+vec2(uTime*.2,-uTime*.13));a=.15+smoothstep(.35,.75,f)*.8+rim*.6;vec2 g=q*2.;a+=step(abs(abs(g.x)-abs(g.y)),.0)*.0;al=.55;}
else if(k<6.5){float f=abs(sin(length(p-floor(p*.7)/.7-.7)*9.-uTime*3.))*.3+n*.5;a=.1+smoothstep(.62,.75,f)*.9+rim*.35;al=.45;}
else if(k<7.5){a=.12+n*.3;al=.65*n+.2;}
else if(k<8.5){float an=atan(q.y,q.x);a=smoothstep(.06/max(r,.12),.0,abs(fract(an*1.91)-.5)*2.*.4)*.5+smoothstep(.03,.0,abs(fract(r*5.+.06*cos(an*12.))-.5)*.3)*.8;al=.35;}
else if(k<9.5){vec2 g=p*2.1,id=floor(g);vec2 o=.5+.3*sin(uTime*.8+vec2(h21(id),h21(id+4.))*6.28);a=.14+n*.3+smoothstep(.16,.05,length(fract(g)-o))*1.4+rim*.7;al=.45;}
else if(k<10.5){vec2 g=fract(p*.9)-.5;float pl=max(step(abs(g.x),.05)*step(abs(g.y),.17),step(abs(g.y),.05)*step(abs(g.x),.17));a=.12+pl*1.3+rim+smoothstep(.06,.0,abs(r-fract(uTime*.5)))*.8;}
else if(k<11.5){float an=atan(q.y,q.x);a=.25+.5*smoothstep(.4,.7,fbm2(vec2(an*2.+r*5.-uTime*1.2,r*4.)))+rim*.5;col*=.45;al=.75;}
else if(k<12.5){float cr=abs(fbm2(p*1.15)-.47);a=smoothstep(.022,.0,cr)*1.6*pul+rim*.25;al=smoothstep(.07,.02,cr)*.7;}
else if(k<13.5){float an=atan(q.y,q.x);a=.35+pow(abs(cos(an*8.+uTime*.4)),12.)*.8*(1.-r)+rim*1.3+smoothstep(.6,.0,r)*.7;}
else if(k<14.5){a=.05+rim*.9+smoothstep(.05,.0,abs(r-fract(uTime*.7)))*.6;}
else if(k<15.5){vec2 g=p*1.7,id=floor(g);vec2 f=fract(g)-.5;float an=h21(id)*6.28+uTime*.4;f=mat2(cos(an),sin(an),-sin(an),cos(an))*f;a=.1+smoothstep(.22,.17,length(f*vec2(1.8,1.)))*step(.35,h21(id+2.))+rim*.7;}
else if(k<16.5){float an=atan(q.y,q.x)+uTime*.25;a=rim*1.2+smoothstep(.03,.0,abs(r-.72))+smoothstep(.025,.0,abs(r-.5-.13*cos(an*8.)))+step(.72,r)*step(r,.94)*step(.6,fract(an*3.82))*.6+.05;}
else if(k<17.5){a=smoothstep(.06,.0,abs(r-.3-.08*step(.5,fract(uTime*1.6))))*1.6+smoothstep(.2,.1,r)*step(.5,fract(uTime*1.6))*2.+rim*.35*step(.5,fract(atan(q.y,q.x)*2.55));}
else if(k<18.5){float an=atan(q.y,q.x);a=smoothstep(.10,.0,abs(r-.4))*1.4+pow(abs(sin(an*1.5+r*7.+uTime*4.)),8.)*smoothstep(1.,.45,r)*.7;al=smoothstep(.9,.25,r);}
else{float f=fbm2(p*3.+vec2(0.,-uTime*1.7));a=smoothstep(.4,.7,f)*smoothstep(1.,.4,abs(q.y));e=smoothstep(1.,.95,abs(q.x));col=mix(vec3(1.5,.16,.01),vec3(3.2,1.7,.4),f);al=.5;}
a*=e;al*=e;}
else{ // dangers : 100 cercle, 101 bande, 102 cône
float mn=min(s.x,s.y),edge,fill,stripe=step(.5,fract((p.x+p.y)*.9-uTime*.9)),fl=.65+.35*step(.35,fract(uTime*(2.2+t*4.)));vec2 gp=m/min(mn*.42,1.5);
if(k<100.5){edge=smoothstep(.12/s.x+.02,.0,abs(r-.96));fill=step(r,t)*step(r,.96);float an=atan(q.y,q.x);edge=max(edge,step(.8,r)*step(r,.93)*step(.82,cos(an*4.+uTime*1.4))*.9);a=edge*1.5+fill*(.1+.22*stripe)+smoothstep(.05,.0,abs(r-t))*step(r,1.)*.9;a+=glyph(gp,i.y)*1.5*step(r,.98);}
else if(k<101.5){vec2 d=abs(m)-s.xy;float dd=max(d.x,d.y);edge=smoothstep(.12,.0,abs(dd+.08));fill=step(q.x*.5+.5,t);a=edge*1.5+fill*(.1+.24*stripe)+.12*stripe;vec2 h=m;h.x=mod(m.x+2.6,5.2)-2.6;a+=glyph(h/min(mn*.62,1.3),i.y)*1.3*step(dd,0.);}
else{float an=abs(atan(q.x,-q.y)),in1=step(an,i.z)*step(r,1.);edge=(smoothstep(.05,.0,abs(an-i.z)*r)+smoothstep(.04,.0,abs(r-.97)))*step(an,i.z+.05)*step(r,1.);fill=step(r,t);a=edge*1.6+in1*(fill*(.12+.24*step(.5,fract(r*s.x*.8-uTime*1.4)))+.08);}
a*=fl;al=a*.35;}
a*=c.a;al*=c.a;if(a+al<.01)discard;float fg=exp(-distance(w,cameraPosition)*uFog*.6);gl_FragColor=vec4(min(col*a,vec3(4.))*fg+airFog(c.rgb*.06,w,cameraPosition)*al,min(al,.85));}`;

export class Areas {
  constructor(scene, quality) {
    this.max = [48, 80, 120][quality]; const g = this.g = new T.InstancedBufferGeometry().copy(new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2)); this.arr = ['aPos', 'aShape', 'aCol', 'aInfo'].map(n => { const a = new T.InstancedBufferAttribute(new Float32Array(this.max * 4), 4); a.setUsage(T.DynamicDrawUsage); g.setAttribute(n, a); return a; }); g.instanceCount = 0; this.n = 0; this.own = [];
    this.mesh = new T.Mesh(g, new T.ShaderMaterial({ uniforms: G, vertexShader: V, fragmentShader: F, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor })); this.mesh.frustumCulled = false; this.mesh.renderOrder = 3; scene.add(this.mesh);
  }
  put(x, y, z, sx, sz, yaw, kind, color, alpha, t = 0, glyph = 0, angle = 0, seed = 0) { if (this.n >= this.max) return; const o = this.n++ * 4, [P, S, C, I] = this.arr.map(a => a.array); P[o] = x; P[o + 1] = y; P[o + 2] = z; P[o + 3] = 0; S[o] = sx; S[o + 1] = sz; S[o + 2] = yaw; S[o + 3] = kind; C[o] = color[0]; C[o + 1] = color[1]; C[o + 2] = color[2]; C[o + 3] = alpha; I[o] = t; I[o + 1] = glyph; I[o + 2] = angle; I[o + 3] = seed; }
  // Zone éphémère propre aux effets : { style, x, y, z, r, life }.
  add(o) { this.own.push({ t: 0, life: 1, y: 0, alpha: 1, ...o }); }
  begin() { this.n = 0; }
  end(dt) { let k = 0; for (const o of this.own) { o.t += dt; if (o.t >= o.life) continue; const q = o.t / o.life, s = zoneStyle(o.style); this.put(o.x, o.y + 0.05, o.z, o.r * Math.min(1, 0.4 + q * 5), o.r * Math.min(1, 0.4 + q * 5), 0, s.pattern, o.color ?? s.color, o.alpha * Math.min(1, (1 - q) * 3)); this.own[k++] = o; } this.own.length = k; this.g.instanceCount = this.n; this.mesh.visible = this.n > 0; if (this.n) for (const a of this.arr) { a.clearUpdateRanges(); a.addUpdateRange(0, this.n * 4); a.needsUpdate = true; } }
  clear() { this.own.length = 0; this.n = 0; this.g.instanceCount = 0; }
  dispose() { this.mesh.removeFromParent(); this.g.dispose(); this.mesh.material.dispose(); }
}
