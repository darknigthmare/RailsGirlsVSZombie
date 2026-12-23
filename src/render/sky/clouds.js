// Nuages volumétriques. Un seul champ de densité, en mètres, sert à l'image, aux reflets et aux ombres au sol.
//   vue        petite image dans l'axe de la caméra : un pixel sur quatre est tracé par image, le reste vient des images précédentes, replacé selon la caméra et le vent.
//   panorama   demi-sphère complète en basse définition, retracée par bandes : reflets, lumière ambiante, et ciel entier en qualité légère.
//   ombre      transmittance vue de l'astre, posée sur le sol et les modèles par cloudShade() (env.js).
import * as T from 'three';
import { Pass, HASH } from './noise.js';
import { CODEC, SKY_UV } from './atmosphere.js';

export const BASE = 650, SHADOW_AREA = 6400, SHADOW_SCALE = 9;
export const FIELD = /* glsl */`
uniform highp sampler3D tShape,tDetail;uniform sampler2D tMap;uniform vec4 uSkyA,uSkyB,uFrontSky,uHoleC;uniform vec2 uDrift,uShear;uniform float uTop;
const float BASE=${BASE}.;
// Nuages, type, densité, pluie à cet endroit : le temps qu'il fait, ou celui qui arrive derrière la ligne du front.
vec4 climate(vec2 p){vec4 c=uSkyA;if(uFrontSky.w>.001){float s=dot(p,uFrontSky.xy)-uFrontSky.z,k=smoothstep(-2200.,2600.,s)*uFrontSky.w;c=mix(c,uSkyB,k);c.xy=mix(c.xy,vec2(max(c.x,.86),max(c.y,.5+.5*uSkyB.w)),exp(-pow((s-1800.)/2600.,2.))*uFrontSky.w*smoothstep(.4,.8,uSkyB.x));}return c;}
// x : part de ciel couverte ; y : type (0 stratus, 0,5 cumulus, 1 cumulonimbus) ; z : densité ; w : hauteur du nuage en mètres.
vec4 column(vec2 p,out vec2 bend){vec4 c=climate(p);vec2 u=(p+uDrift)*(1./26000.);vec4 m=textureLod(tMap,u,0.),n=textureLod(tMap,u.yx*2.63+.37,0.);bend=(vec2(m.b,n.b)-.5)*2300.;
  float cov=smoothstep(0.,.44,m.r*.7+n.r*.3-1.+c.x*1.18+.06),ty=clamp(c.y+(m.g-.5)*.55*smoothstep(1.02,.7,c.x),0.,1.);
  if(uHoleC.z>1.){float r=distance(p,uHoleC.xy);cov*=smoothstep(uHoleC.z,uHoleC.z*1.35+120.,r);}
  float top=mix(mix(430.,1150.+1250.*cov*(.55+.9*n.r),smoothstep(0.,.5,ty)),uTop-BASE,smoothstep(.62,.95,ty)*smoothstep(.35,.9,cov));return vec4(cov,ty,c.z,top);}
// −1 : colonne sans nuage, on peut allonger le pas. 0 : colonne nuageuse, mais rien à cette hauteur.
float density(vec3 p,float alt,float lod,float fine){
  vec2 bend;vec4 c=column(p.xz,bend);if(c.x<.012)return -1.;float h=(alt-BASE)/c.w;if(h<=0.||h>=1.)return 0.;
  float storm=smoothstep(.66,.95,c.y),anvil=smoothstep(.66,.84,h)*storm,cov=mix(c.x,min(1.,c.x*1.6+.12),anvil);
  float prof=smoothstep(0.,mix(.22,.07,smoothstep(0.,.45,c.y)),h)*(1.-smoothstep(mix(.5,.94,anvil),1.,h));
  vec3 q=vec3(p.x,alt,p.z);q.xz+=uDrift+bend+uShear*alt;
  vec4 s=textureLod(tShape,q.xzy*vec3(1./4700.,1./4700.,1./3300.),lod);float f=s.r*.74+s.g*.16+s.b*.10;
  // Les stratus sont lisses, les cumulus bourgeonnent.
  f=mix(f*.45+.5,f*1.28,smoothstep(.05,.4,c.y));float d=remap(f*prof,1.-cov*mix(.74,.92,storm),1.,0.,1.)*mix(.55,1.,cov);if(d<=0.)return 0.;
  if(fine>.0){vec3 e=q*(1./690.);e.y-=uDrift.x*.00006;vec3 a=textureLod(tDetail,e.xzy,lod*.6).rgb;float w=mix(a.g*.8+.1,a.r,smoothstep(.06,.3,h));w=mix(w,a.g,anvil*.7);
    if(fine>1.){vec3 b=textureLod(tDetail,(e.zxy+w*.12)*3.7,lod*.8).rgb;w=w*.72+b.r*.28;}
    d=remap(d,w*mix(.24,.40,smoothstep(.0,.45,c.y))*(1.-d*.45)*(1.-lod*.16),1.,0.,1.);}
  return d*c.z*mix(1.,.45,anvil)*smoothstep(0.,.18,d+.05);}
float shell(float dy,float H){float k=600000./max(1.-dy*dy,1e-4);return k*(-dy+sqrt(dy*dy+2.*H/k));}`;

const DIR_VIEW = 'uniform mat3 uView;uniform vec2 uTan,uGrid,uSub;vec3 ray(){vec2 px=(gl_FragCoord.xy-.5)*2.+uSub+.5;vec2 n=px/uGrid*2.-1.;return normalize(uView*vec3(n*uTan,-1.));}';
const DIR_PANO = 'vec3 ray(){float az=(vUv.x-.5)*6.2831853,el=vUv.y*vUv.y*1.5707963;return vec3(sin(az)*cos(el),sin(el),-cos(az)*cos(el));}';
const MARCH = /* glsl */`precision highp float;precision highp int;varying vec2 vUv;${CODEC}${HASH}${FIELD}${SKY_UV}
uniform sampler2D tSky;uniform vec3 uLightDir,uLightCol,uCirrusCol,uAmbUp,uAmbLow,uTintH,uTintZ,uCityColor,uBolt,uGenesisDir;uniform float uFlash,uCity,uGenesis,uGenesisSize,uVeil,uFar,uJit,uStride,uGainInv;
#ifdef PANO
${DIR_PANO}
#else
${DIR_VIEW}
#endif
float hg(float c,float g){float k=1.+g*g-2.*g*c;return (1.-g*g)/(k*sqrt(k));}
void main(){
  vec3 d=ray();if(d.y<-.004){gl_FragColor=vec4(0.,0.,0.,1.);return;}d.y=max(d.y,.0015);
  float mu=dot(d,uLightDir),ph=min(mix(hg(mu,.78),hg(mu,-.28),.42),5.),ph2=mix(1.,ph,.42),ph3=mix(1.,ph,.16);
  float t0=shell(d.y,BASE),t1=min(shell(d.y,uTop),34000.),jit=fract(h33(vec3(gl_FragCoord.xy,7.)).x*.55+52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))+uJit);
  vec3 L=vec3(0.);float Tr=1.,depth=0.,mass=0.,back=0.;
  if(t0<32000.){
#ifdef PANO
    // Aucune accumulation dans le temps ici : peu de hasard, sinon le ciel se couvre de grain.
    ivec2 g=ivec2(gl_FragCoord.xy)&1;jit=.32+.12*float(g.x*2+(g.x^g.y));
#endif
    float t=t0+jit*(46.+t0*.0125)*uStride,hop=0.;int calm=0;
    for(int i=0;i<STEPS;i++){
      if(t>t1||Tr<.012)break;
      vec3 p=d*t;float alt=t*d.y+t*t*(1.-d.y*d.y)/1200000.,ds=(46.+t*.0125)*uStride,lod=clamp(log2(t*.00022),0.,3.),n=density(p,alt,lod,t<9000.?2.:1.);
      if(n<=.001){calm=n<-.5?max(calm,4):min(calm+1,3);hop=ds*(calm>3?2.7:1.15);t+=hop;continue;}
      // En entrant dans un nuage après un grand pas, on revient en arrière et on reprend à petits pas : le bord reste net.
      if(calm>3){t-=hop-ds*.5;calm=1;continue;}calm=0;
      float od=0.,s=62.;vec3 q=p;float qa=alt;
      for(int k=0;k<CONE;k++){vec3 j=(h33(vec3(gl_FragCoord.xy,float(k)+uJit*31.))-.5)*s*.22;q+=uLightDir*s+j;qa+=(uLightDir.y*s+j.y);od+=max(0.,density(q,qa,lod+1.+float(k)*.35,k<2?1.:0.))*s;s*=1.85;}
      od*=.018;float h=clamp((alt-BASE)/max(uTop*.45-BASE,900.),0.,1.);
      // Trois ordres de diffusion : chaque ordre pénètre plus loin et oublie la direction. Effet poudre sur les bords éclairés de dos.
      float powder=mix(1.,1.-.72*exp(-n*7.),clamp(.55-mu*.5,0.,1.));
      vec3 c=uLightCol*(exp(-od)*ph+.52*exp(-od*.38)*ph2+.26*exp(-od*.12)*ph3)*powder;
      c+=mix(uAmbLow,uAmbUp,smoothstep(0.,1.,h))*(.42+.58*h)*(1.-.35*n);
      c+=uCityColor*uCity*(1.-h)*(1.-h)*exp(-t*.00008)*.5;
      float b=distance(p*vec3(1.,0.,1.)+vec3(0.,alt,0.),uBolt);c+=uFlash*vec3(.72,.84,1.35)*(5.2*exp(-b/650.)+.9*exp(-b/2600.))*(.45+.55*(1.-n));
      c+=vec3(.42,.16,.95)*uGenesis*(1.-h)*1.5*exp(-pow(length(d.xz-uGenesisDir.xz*.92)/max(uGenesisSize,.05),2.)*1.4)*.5;
      if(uHoleC.z>1.){float r=distance(p.xz,uHoleC.xy);c+=vec3(1.,.72,.92)*uHoleC.w*(1.4*exp(-max(r-uHoleC.z,0.)/330.)+1.1*exp(-pow((r-uHoleC.z*2.3)/260.,2.)));}
      float a=1.-exp(-n*ds*.017);L+=Tr*a*c;depth+=Tr*a*t;mass+=Tr*a;Tr*=1.-a;t+=ds;
    }}
  float th=shell(d.y,8800.);
  // Voile haut : cirrus étirés par le vent d'altitude et bancs pommelés.
  if(uVeil>.01&&Tr>.02){vec2 c=d.xz*th,u=(c+uDrift*1.7);vec2 w=normalize(uShear+vec2(1e-4,2e-4)),r=vec2(dot(u,w),dot(u,vec2(-w.y,w.x)));vec4 m=textureLod(tMap,u*(1./61000.),0.);
    vec2 k=(m.rg-.5)*.5;float s=textureLod(tShape,vec3(r.x*(1./26000.)+k.x,r.y*(1./6200.)+k.y,.31),0.).r*.62+textureLod(tShape,vec3(r.x*(1./7600.)+k.y,r.y*(1./1900.)-k.x,.67),0.).r*.38;
    float cir=smoothstep(.40,.86,s*(.55+.75*m.a))*uVeil;float mack=smoothstep(.35,.8,textureLod(tDetail,vec3(u*(1./3300.)+k*2.,.2),0.).r)*smoothstep(.58,.85,textureLod(tMap,u.yx*(1./47000.)+.2,0.).a)*uVeil;
    float a=clamp(cir*.62+mack*.5,0.,.78)*smoothstep(.0,.06,d.y);back=a;vec3 c2=uCirrusCol*(.5+.55*min(ph,3.))+uAmbUp*.75;float e=exp(-th*.6/uFar);c2*=e;L+=Tr*a*c2;Tr*=1.-a*e;}
  // Perspective aérienne : les nuages lointains se fondent dans la couleur du ciel, jamais dans du gris.
  if(mass>.001){vec3 sky=UNPACK(texture2D(tSky,skyUv(d)).rgb)*mix(uTintH,uTintZ,pow(d.y,.5));float e=exp(-pow(depth/mass/uFar,1.35));L=L*mix(1.,e,mass/(mass+back+.001))+sky*mass*(1.-e);}
  float low=smoothstep(.0,.03,d.y);L*=low;Tr=mix(1.,Tr,low);
  gl_FragColor=vec4(PACK(L),Tr);
}`;
const RESOLVE = /* glsl */`precision highp float;precision highp int;uniform sampler2D tFresh,tHist;uniform mat3 uView;uniform mat4 uPrev;uniform vec2 uTan,uGrid,uSub,uHalf;uniform vec3 uSlide;uniform float uKeep;
void main(){ivec2 px=ivec2(gl_FragCoord.xy),hf=ivec2(uHalf)-1;vec2 c=(gl_FragCoord.xy-.5-uSub)*.5;ivec2 b=ivec2(floor(c+.5));vec4 near=texelFetch(tFresh,clamp(b,ivec2(0),hf),0),lo=near,hi=near,av=vec4(0.);
  for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec4 s=texelFetch(tFresh,clamp(b+ivec2(x,y),ivec2(0),hf),0);lo=min(lo,s);hi=max(hi,s);av+=s;}av/=9.;near=min(near,av*1.45+.015);
  vec4 soft=texture2D(tFresh,(c+.5)/uHalf);bool mine=(px.x&1)==int(uSub.x)&&(px.y&1)==int(uSub.y);
  vec3 d=normalize(uView*vec3((gl_FragCoord.xy/uGrid*2.-1.)*uTan,-1.));vec4 q=uPrev*vec4(d*min(1500./max(d.y,.03),16000.)-uSlide,1.);vec2 uv=q.xy/q.w*.5+.5;
  bool ok=uKeep>.5&&q.w>0.&&all(greaterThan(uv,vec2(0.)))&&all(lessThan(uv,vec2(1.)));if(!ok){gl_FragColor=mine?near:soft;return;}
  vec4 h=texture2D(tHist,uv),m=(hi-lo)*.22+.004;h=clamp(h,lo-m,hi+m);gl_FragColor=mine?mix(h,near,uKeep>1.5?.5:.24):mix(h,soft,.04);}`;
const SHADOW = /* glsl */`precision highp float;varying vec2 vUv;${HASH}${FIELD}uniform vec3 uShadeDir;
void main(){vec2 g=(vUv-.5)*${SHADOW_AREA}.;float ds=(min(uTop,3200.)-BASE)/uShadeDir.y/9.,od=0.;for(int i=0;i<9;i++){float t=BASE/uShadeDir.y+(float(i)+.5)*ds;vec3 p=vec3(g.x,0.,g.y)+uShadeDir*t;od+=max(0.,density(p-vec3(uShadeDir.x,0.,uShadeDir.z)*BASE/uShadeDir.y,p.y,.5,1.))*ds;}gl_FragColor=vec4(vec3(exp(-od*.011)),1.);}`;

// Un niveau par qualité. view : taille de l'image des nuages par rapport à l'écran (0 : panorama seulement) ; stride : longueur des pas ; bands : images pour refaire le panorama.
export const LEVELS = [
  { view: 0, steps: 30, cone: 3, stride: 1.35, pano: [1152, 256], panoSteps: 46, bands: 64, shade: 96, shadeEvery: 24 },
  { view: 1 / 3, steps: 44, cone: 4, stride: 1.5, pano: [512, 144], panoSteps: 24, bands: 32, shade: 128, shadeEvery: 16 },
  { view: 1 / 2, steps: 68, cone: 5, stride: 1.05, pano: [640, 176], panoSteps: 28, bands: 32, shade: 192, shadeEvery: 10 },
  { view: 1 / 2, steps: 110, cone: 6, stride: 0.7, pano: [896, 240], panoSteps: 34, bands: 32, shade: 256, shadeEvery: 6 }
];
const SUB = [[0, 0], [1, 1], [1, 0], [0, 1]];

export class Clouds {
  constructor(renderer, type, uniforms, level) {
    this.renderer = renderer; this.type = type; this.u = uniforms; this.defines = type === T.UnsignedByteType ? { LDR: 1 } : {}; this.frame = 0; this.band = 0; this.keep = 0; this.traced = 0;
    this.own = { uView: { value: new T.Matrix3() }, uTan: { value: new T.Vector2(1, 1) }, uGrid: { value: new T.Vector2(2, 2) }, uHalf: { value: new T.Vector2(1, 1) }, uSub: { value: new T.Vector2() }, uPrev: { value: new T.Matrix4() }, uSlide: { value: new T.Vector3() }, uKeep: { value: 0 }, tFresh: { value: null }, tHist: { value: null } };
    this.shadeDir = { value: new T.Vector3(0, 1, 0) }; this.last = new T.Matrix4(); this.drift = new T.Vector2(); this.set(level);
  }
  target(w, h, wrap = T.ClampToEdgeWrapping) { return new T.WebGLRenderTarget(w, h, { type: this.type, depthBuffer: false, wrapS: wrap, minFilter: T.LinearFilter, magFilter: T.LinearFilter }); }
  set(level) {
    this.free(); const L = this.L = LEVELS[level], base = { ...this.u, uJit: { value: 0 }, uStride: { value: L.stride } };
    this.pano = this.target(...L.pano, T.RepeatWrapping); this.panoPass = new Pass(this.renderer, MARCH, { ...base, uStride: { value: L.stride * (level ? 1.6 : 1) }, uFlash: { value: 0 } }, { ...this.defines, PANO: 1, STEPS: L.panoSteps, CONE: 3 });
    this.shade = new T.WebGLRenderTarget(L.shade, L.shade, { depthBuffer: false, minFilter: T.LinearFilter, magFilter: T.LinearFilter }); this.shadePass = new Pass(this.renderer, SHADOW, { ...this.u, uShadeDir: this.shadeDir }); this.shadeAt = -1e9; this.baked = new T.Vector2();
    if (L.view) { this.jit = base.uJit; this.viewPass = new Pass(this.renderer, MARCH, { ...base, ...this.own }, { ...this.defines, STEPS: L.steps, CONE: L.cone }); this.resolve = new Pass(this.renderer, RESOLVE, this.own, this.defines); }
  }
  size(w, h) {
    const L = this.L, W = Math.max(2, Math.round(w * L.view / 2) * 2), H = Math.max(2, Math.round(h * L.view / 2) * 2); if (this.fresh?.width === W / 2 && this.fresh.height === H / 2) return;
    this.fresh?.dispose(); this.pair?.forEach(t => t.dispose()); this.fresh = this.target(W / 2, H / 2); this.pair = [this.target(W, H), this.target(W, H)]; this.own.uGrid.value.set(W, H); this.own.uHalf.value.set(W / 2, H / 2); this.keep = 0;
  }
  // Image des nuages dans l'axe de la caméra. passes : 1 par image en jeu ; 16 pour une image fixe déjà nette.
  view(camera, w, h, passes = 1) {
    if (!this.L.view) return null; this.size(w, h); const o = this.own, e = camera.matrixWorld.elements, tan = Math.tan(camera.fov * Math.PI / 360) / (camera.zoom || 1);
    o.uView.value.set(e[0], e[4], e[8], e[1], e[5], e[9], e[2], e[6], e[10]); o.uTan.value.set(tan * camera.aspect, tan); if (passes > 1) this.keep = 0;
    for (let i = 0; i < passes; i++) {
      this.frame++; o.uSub.value.set(...SUB[this.frame % 4]); this.jit.value = (this.frame * 0.61803399) % 1; this.viewPass.render(this.fresh); this.traced = this.fresh.width * this.fresh.height;
      // Le vent a déplacé les nuages depuis l'image précédente ; la caméra a tourné. La translation de la caméra est négligeable à cette distance.
      o.tFresh.value = this.fresh.texture; o.tHist.value = this.pair[1].texture; o.uKeep.value = this.keep; o.uPrev.value.copy(this.last); const d = this.u.uDrift.value; o.uSlide.value.set(-(d.x - this.drift.x), 0, -(d.y - this.drift.y)); if (o.uSlide.value.length() > 900) o.uKeep.value = 0; this.drift.copy(d);
      this.resolve.render(this.pair[0]); this.pair.reverse(); this.keep = passes > 1 && i < 11 ? (i < 3 ? 1 : 2) : 1;
      this.last.copy(camera.matrixWorldInverse).setPosition(0, 0, 0).premultiply(camera.projectionMatrix);
    }
    return this.pair[1].texture;
  }
  // Panorama : une bande verticale par image, ou tout d'un coup.
  panorama(all) {
    const t = this.pano, n = this.L.bands, w = t.width / n; t.scissorTest = !all; if (!all) t.scissor.set(Math.floor(this.band * w), 0, Math.ceil(w), t.height); this.panoPass.uniforms.uJit.value = 0.5; this.panoPass.render(t); t.scissorTest = false; this.band = (this.band + 1) % n; return this.band === 0;
  }
  // Ombre au sol, refaite de temps en temps ; entre deux, elle glisse avec le vent. xf : [échelle, décalage x, décalage y, part].
  shadow(dir, xf, strength, force) {
    const d = this.u.uDrift.value; if (force || this.frame - this.shadeAt > this.L.shadeEvery || !this.shadeAt) { this.shadeAt = this.frame; this.baked.copy(d); this.shadeDir.value.set(dir.x, Math.max(dir.y, 0.32), dir.z).normalize(); this.shadePass.render(this.shade); }
    xf.set(SHADOW_SCALE / SHADOW_AREA, 0.5 + (d.x - this.baked.x) / SHADOW_AREA, 0.5 + (d.y - this.baked.y) / SHADOW_AREA, strength); if (!this.L.view) this.frame++; return this.shade.texture;
  }
  free() { for (const k of ['pano', 'shade', 'fresh', 'panoPass', 'shadePass', 'viewPass', 'resolve']) { this[k]?.dispose(); this[k] = null; } this.pair?.forEach(t => t.dispose()); this.pair = null; }
}
