// Atmosphère physique : Rayleigh, Mie et ozone. Trois tables sur la carte graphique, d'après la méthode publiée par Hillaire (2020) :
//   transmittance (256 × 64)     ce que l'air laisse passer, selon l'altitude et l'angle ; recalculée quand la brume change
//   diffusion multiple (32 × 32) lumière renvoyée plusieurs fois ; idem
//   vue du ciel (256 × 96)       luminance dans chaque direction, soleil et lune ensemble ; recalculée quand l'heure avance
// La bande sombre de l'ombre de la Terre, le rose au-dessus et le bleu de l'heure bleue (ozone) sortent du calcul, rien n'est peint.
import * as T from 'three';
import { Pass } from './noise.js';
import { AIR } from './model.js';

const v3 = a => `vec3(${a.map(v => v.toFixed(7)).join(',')})`;
// Sans cible flottante, les couleurs sont rangées en racine sur 8 bits, entre 0 et RANGE.
export const CODEC = /* glsl */`
#ifdef LDR
#define PACK(c) sqrt(clamp((c)/12.,0.,1.))
#define UNPACK(c) ((c)*(c)*12.)
#else
#define PACK(c) (c)
#define UNPACK(c) (c)
#endif
`;
const COMMON = /* glsl */`precision highp float;precision highp int;varying vec2 vUv;uniform float uMie;${CODEC}
const float RG=${AIR.ground.toFixed(1)},RT=${AIR.top.toFixed(1)},PI=3.14159265;const vec3 RAY=${v3(AIR.rayleigh)},OZ=${v3(AIR.ozone)};
vec3 medium(float h){return vec3(exp(-h/${AIR.rayleighH.toFixed(1)}),exp(-h/${AIR.mieH.toFixed(1)})*uMie,max(0.,1.-abs(h-25.)/15.));}
vec3 extinction(vec3 m){return RAY*m.x+vec3(${(AIR.mie + AIR.mieAbs).toFixed(7)})*m.y+OZ*m.z;}
float hit(float r,float mu,float R){float q=r*r*(mu*mu-1.)+R*R;return q<0.?-1.:-r*mu+sqrt(q);}
float ground(float r,float mu){float q=r*r*(mu*mu-1.)+RG*RG;return q<0.||mu>0.?-1.:-r*mu-sqrt(q);}
vec2 transUv(float r,float mu){float H=sqrt(RT*RT-RG*RG),p=sqrt(max(0.,r*r-RG*RG)),d=max(0.,hit(r,mu,RT)),a=RT-r,b=p+H;return vec2((d-a)/(b-a),p/H);}`;
const TRANS = /* glsl */`${COMMON}void main(){float H=sqrt(RT*RT-RG*RG),p=H*vUv.y,r=sqrt(p*p+RG*RG),a=RT-r,b=p+H,d=a+vUv.x*(b-a),mu=d<=0.?1.:clamp((H*H-p*p-d*d)/(2.*r*d),-1.,1.);
  vec3 od=vec3(0.);float ds=d/40.;for(int i=0;i<40;i++){float s=(float(i)+.5)*ds;od+=extinction(medium(sqrt(r*r+s*s+2.*r*mu*s)-RG))*ds;}gl_FragColor=vec4(exp(-od),1.);}`;
const SUNLIT = /* glsl */`uniform sampler2D tTrans;vec3 sunlit(float r,float mu){float h=ground(r,mu);vec3 t=texture2D(tTrans,transUv(r,mu)).rgb;float edge=-sqrt(max(0.,1.-RG*RG/(r*r)));return t*smoothstep(edge-.006,edge+.006,mu);}`;
const MULTI = /* glsl */`${COMMON}${SUNLIT}void main(){float muS=vUv.x*2.-1.,r=RG+.01+vUv.y*(RT-RG-.02);vec3 sun=vec3(sqrt(1.-muS*muS),muS,0.),L=vec3(0.),F=vec3(0.);
  for(int i=0;i<8;i++)for(int j=0;j<8;j++){float th=PI*(float(i)+.5)/8.,ph=2.*PI*(float(j)+.5)/8.;vec3 d=vec3(sin(th)*cos(ph),cos(th),sin(th)*sin(ph));float g=ground(r,d.y),len=g>0.?g:hit(r,d.y,RT),ds=len/20.,w=sin(th)*PI/8.*2.*PI/8./(4.*PI);vec3 T=vec3(1.),l=vec3(0.),f=vec3(0.);
    for(int k=0;k<20;k++){float s=(float(k)+.4)*ds;vec3 p=vec3(0.,r,0.)+d*s;float y=length(p);vec3 m=medium(y-RG),e=extinction(m),sc=RAY*m.x+vec3(${AIR.mie.toFixed(7)})*m.y,t=exp(-e*ds),k2=(1.-t)/max(e,vec3(1e-7));l+=T*sc*sunlit(y,dot(p,sun)/y)*k2/(4.*PI);f+=T*sc*k2;T*=t;}
    if(g>0.){vec3 p=vec3(0.,r,0.)+d*g;float mu=dot(p,sun)/RG;l+=T*sunlit(RG+.01,mu)*max(mu,0.)*.18/PI;}L+=l*w;F+=f*w;}
  gl_FragColor=vec4(PACK(L/(1.-F)*8.),1.);}`;
export const SKY_UV = 'vec2 skyUv(vec3 d){return vec2(atan(d.x,-d.z)/6.2831853+.5,sqrt(asin(clamp(d.y,0.,1.))/1.5707963));}';
const VIEW = /* glsl */`${COMMON}${SUNLIT}uniform sampler2D tMulti;uniform vec3 uSunTrue,uNightDir;uniform float uMoonE;
  vec3 light(vec3 d,vec3 L,vec3 p,float y,vec3 m){float muS=dot(p,L)/y,c=dot(d,L),g=.8,pr=3./(16.*PI)*(1.+c*c),pm=3./(8.*PI)*(1.-g*g)*(1.+c*c)/((2.+g*g)*pow(1.+g*g-2.*g*c,1.5));vec3 ms=UNPACK(texture2D(tMulti,vec2(muS*.5+.5,clamp((y-RG)/(RT-RG),0.,1.))).rgb)/8.;
    vec3 sr=RAY*m.x;float sm=${AIR.mie.toFixed(7)}*m.y;return sunlit(y,muS)*(sr*pr+sm*pm)+ms*(sr+sm);}
  void main(){float az=(vUv.x-.5)*2.*PI,el=vUv.y*vUv.y*PI*.5;vec3 d=vec3(sin(az)*cos(el),max(sin(el),.0015),-cos(az)*cos(el));float r=RG+.2,len=hit(r,d.y,RT);vec3 T=vec3(1.),L=vec3(0.);
    for(int i=0;i<36;i++){float a=float(i)/36.,b=float(i+1)/36.;a*=a*len;b*=b*len;float ds=b-a;vec3 p=vec3(0.,r,0.)+d*(a+ds*.35);float y=length(p);vec3 m=medium(y-RG),e=extinction(m),t=exp(-e*ds),l=light(d,uSunTrue,p,y,m);if(uMoonE>1e-4)l+=light(d,uNightDir,p,y,m)*uMoonE*vec3(.72,.86,1.25);L+=T*l*(1.-t)/max(e,vec3(1e-7));T*=t;}
    // Rangé avant réglage de l'exposition : la nuit, les valeurs sont minuscules.
    gl_FragColor=vec4(PACK(L*uGain),1.);}`;

export class Atmosphere {
  constructor(renderer, type, uniforms) {
    const rt = (w, h, wrap = T.ClampToEdgeWrapping) => new T.WebGLRenderTarget(w, h, { type, depthBuffer: false, wrapS: wrap, minFilter: T.LinearFilter, magFilter: T.LinearFilter }), defines = type === T.UnsignedByteType ? { LDR: 1 } : {};
    this.trans = rt(256, 64); this.multi = rt(32, 32); this.view = rt(256, 96, T.RepeatWrapping); this.mie = { value: 1 }; this.key = null; this.baked = 0;
    const tTrans = { value: this.trans.texture }, tMulti = { value: this.multi.texture }; this.passes = [new Pass(renderer, TRANS, { uMie: this.mie }, defines), new Pass(renderer, MULTI, { uMie: this.mie, tTrans }, defines), new Pass(renderer, VIEW.replace('uniform float uMoonE;', 'uniform float uMoonE,uGain;'), { uMie: this.mie, tTrans, tMulti, uSunTrue: uniforms.uSunTrue, uNightDir: uniforms.uNightDir, uMoonE: uniforms.uMoonE, uGain: uniforms.uGain }, defines)];
  }
  // haze : quantité d'aérosols. Les tables ne sont refaites que si quelque chose a bougé.
  update(haze, key, force) {
    if (!this.baked || Math.abs(this.mie.value - haze) > 0.04 * this.mie.value) { this.mie.value = haze; this.passes[0].render(this.trans); this.passes[1].render(this.multi); this.baked++; force = true; }
    if (!force && this.key && key.every((v, i) => Math.abs(v - this.key[i]) < 0.0012 + Math.abs(v) * 0.004)) return false; this.key = key; this.passes[2].render(this.view); return true;
  }
  dispose() { this.trans.dispose(); this.multi.dispose(); this.view.dispose(); this.passes.forEach(p => p.dispose()); }
}
