// Passes d'image finale : rayons du ciel, assemblage, anticrénelage et mise à l'échelle temporels, exposition, flou de mouvement, profondeur de champ, halo, étalonnage.
import * as T from 'three';
import { NOISE } from '../glsl.js';
import { NOISE1 } from './glsl.js';
import { pass } from './pass.js';

const LIN = 'uniform vec2 uClip;float linZ(float d){return 2.*uClip.x*uClip.y/(uClip.y+uClip.x-(d*2.-1.)*(uClip.y-uClip.x));}';

// Courbe : AgX, pour que le rose et l'ambre restent roses et ambre en brûlant, avec du contraste et de la saturation rendus ensuite. Écrite aussi en JavaScript (toneCurve) : le test vérifie la palette.
export const TONE = /* glsl */`
vec3 agx(vec3 v){v=mat3(.842479062253094,.0423282422610123,.0423756549057051,.0784335999999992,.878468636469772,.0784336,.0792237451477643,.0791661274605434,.879142973793104)*v;
  v=clamp((log2(max(v,1e-10))+12.47393)/(4.026069+12.47393),0.,1.);vec3 a=v*v,b=a*a;v=15.5*b*a-40.14*b*v+31.96*b-6.868*a*v+.4298*a+.1191*v-.00232;
  float l=dot(v,vec3(.2126,.7152,.0722));v=pow(max(v,0.),vec3(1.42));v=max(dot(v,vec3(.2126,.7152,.0722))+(v-dot(v,vec3(.2126,.7152,.0722)))*1.32,0.);
  v=mat3(1.19687900512017,-.0528968517574562,-.0529716355144438,-.0980208811401368,1.15190312990417,-.0980434501171241,-.0990297440797205,-.0989611768448433,1.15107367264116)*v;return pow(clamp(v,0.,1.),vec3(2.2));}`;
// Courbe filmique ACES (ajustement RRT + ODT) : plus contrastée, blancs plus chauds. Au choix dans les réglages.
export const ACES = /* glsl */`
vec3 aces(vec3 v){v=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777)*v;v=(v*(v+.0245786)-.000090537)/(v*(.983729*v+.4329510)+.238081);
  return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*v,0.,1.);}`;
export function acesCurve(rgb) {
  const mul = (m, v) => [0, 1, 2].map(i => m[i] * v[0] + m[i + 3] * v[1] + m[i + 6] * v[2]);
  const v = mul([0.59719, 0.076, 0.0284, 0.35458, 0.90834, 0.13383, 0.04823, 0.01566, 0.83777], rgb).map(x => (x * (x + 0.0245786) - 0.000090537) / (x * (0.983729 * x + 0.432951) + 0.238081));
  return mul([1.60475, -0.10208, -0.00327, -0.53108, 1.10813, -0.07276, -0.07367, -0.00605, 1.07602], v).map(x => Math.min(1, Math.max(0, x)));
}
export function toneCurve(rgb) {
  const mul = (m, v) => [0, 1, 2].map(i => m[i] * v[0] + m[i + 3] * v[1] + m[i + 6] * v[2]), lum = v => v[0] * 0.2126 + v[1] * 0.7152 + v[2] * 0.0722;
  let v = mul([0.842479062253094, 0.0423282422610123, 0.0423756549057051, 0.0784335999999992, 0.878468636469772, 0.0784336, 0.0792237451477643, 0.0791661274605434, 0.879142973793104], rgb).map(x => Math.min(1, Math.max(0, (Math.log2(Math.max(x, 1e-10)) + 12.47393) / 16.499999)));
  v = v.map(x => 15.5 * x ** 6 - 40.14 * x ** 5 + 31.96 * x ** 4 - 6.868 * x ** 3 + 0.4298 * x * x + 0.1191 * x - 0.00232).map(x => Math.max(x, 0) ** 1.42); const l = lum(v); v = v.map(x => Math.max(0, l + (x - l) * 1.32));
  return mul([1.19687900512017, -0.0528968517574562, -0.0529716355144438, -0.0980208811401368, 1.15190312990417, -0.0980434501171241, -0.0990297440797205, -0.0989611768448433, 1.15107367264116], v).map(x => Math.min(1, Math.max(0, x)) ** 2.2);
}

// Le départ de chaque rayon varie sur une trame de 4 × 4 dont les quatre sous-trames ont la même somme : relue en quatre prises (halo), elle disparaît exactement.
// Un bruit quelconque laissait un tissage visible sur tout l'écran là où rien ne s'accumule dans le temps.
const HALO = 'vec3 halo(sampler2D t,vec2 u){vec2 e=1./vec2(textureSize(t,0));return .25*(textureLod(t,u+e,0.).rgb+textureLod(t,u-e,0.).rgb+textureLod(t,u+vec2(e.x,-e.y),0.).rgb+textureLod(t,u+vec2(-e.x,e.y),0.).rgb);}';
export const raysPass = n => pass({ tColor: null, uSun: new T.Vector2(0.5, 0.7), uGiFrame: 0 }, `uniform float uGiFrame;uniform sampler2D tColor;uniform vec2 uSun;
  float stagger(ivec2 q){int p=((q.x>>1)&1)+2*((q.y>>1)&1),c=(q.x&1)+2*(q.y&1);return fract((float(4*p+((c+p)&3))+.5)/16.+.618034*uGiFrame);}
  // Seul le ciel proche de l'astre envoie des rayons : les silhouettes y découpent des traits nets, et le reste du ciel ne voile rien.
  void main(){vec2 z=vec2(textureSize(tColor,0)),A=vec2(z.x/z.y,1.),S=clamp(uSun,-.05,1.05),d=(uSun-vUv)/${n}.*.86,p=vUv+d*stagger(ivec2(gl_FragCoord.xy));vec3 s=vec3(0.);float w=1.;for(int i=0;i<${n};i++){vec4 t=textureLod(tColor,p,0.);s+=min(t.rgb,vec3(3.))*clamp(1.-t.a,0.,1.)*w*(.14+2.1*exp(-dot((p-S)*A,(p-S)*A)*9.));w*=${Math.exp(-1.6 / n).toFixed(4)};p+=d;}o=vec4(s/${n}.*1.5,1.);}`);

// Assemblage avant l'anticrénelage : image, brume éclairée (agrandie sans déborder des silhouettes), rayons du ciel.
export const composePass = () => pass({ tColor: null, tBeam: null, tRays: null, tDepth: null, uClip: new T.Vector2(), uBeam: 0, uRays: 0 }, `${LIN}${HALO}uniform sampler2D tColor,tBeam,tRays,tDepth;uniform float uBeam,uRays;
  void main(){vec4 c=texelFetch(tColor,ivec2(gl_FragCoord.xy),0);if(any(isnan(c)))c=vec4(0.,0.,0.,1.);if(uBeam>0.){vec2 s=vec2(textureSize(tBeam,0)),q=vUv*s-.5,f=fract(q);ivec2 i=ivec2(floor(q)),m=ivec2(s)-1;float z=min(linZ(texelFetch(tDepth,ivec2(gl_FragCoord.xy),0).r),72.),w=0.;vec3 b=vec3(0.);
    for(int k=0;k<4;k++){ivec2 e=ivec2(k&1,k>>1);vec4 t=texelFetch(tBeam,clamp(i+e,ivec2(0),m),0);float g=(e.x==0?1.-f.x:f.x)*(e.y==0?1.-f.y:f.y)*exp(-abs(t.a-z)/(.06*z+.1))+1e-4;b+=t.rgb*g;w+=g;}c.rgb+=b/w*uBeam;}
    if(uRays>0.)c.rgb+=halo(tRays,vUv)*uRays*mix(.35,1.,min(c.a,1.));o=vec4(min(c.rgb,vec3(64.)),c.a);}`);

// Anticrénelage temporel et agrandissement : neuf points de l'image interne pesés selon leur vraie position, passé relu en Catmull-Rom et borné par le voisinage (YCoCg).
// Deux bornes contre les franges : la relecture ne dépasse jamais les points qu'elle lit (sans quoi un bord rose laisse un liseré vert qui s'entretient d'image en image), et le passé ne sort pas des couleurs vraiment présentes.
export const taaPass = () => pass({ tColor: null, tPast: null, tG1: null, tDepth: null, uJit: new T.Vector2(), uKeep: 0.9, uScale: 1 }, `uniform sampler2D tColor,tPast,tG1,tDepth;uniform vec2 uJit;uniform float uKeep,uScale;
  vec3 yc(vec3 c){c/=1.+max(c.r,max(c.g,c.b));return vec3(dot(c,vec3(.25,.5,.25)),c.r*.5-c.b*.5,-c.r*.25+c.g*.5-c.b*.25);}
  vec3 rg(vec3 c){float t=c.x-c.z;c=max(vec3(t+c.y,c.x+c.z,t-c.y),0.);return c/max(1.-max(c.r,max(c.g,c.b)),.004);}
  vec3 past(vec2 uv){vec2 s=vec2(textureSize(tPast,0)),p=uv*s,a=floor(p-.5)+.5,f=p-a,w0=f*(-.5+f*(1.-.5*f)),w1=1.+f*f*(-2.5+1.5*f),w2=f*(.5+f*(2.-1.5*f)),w3=f*f*(-.5+.5*f),w=w1+w2,b=w2/w;vec2 t0=(a-1.)/s,t3=(a+2.)/s,t1=(a+b)/s;
    vec3 n=yc(textureLod(tPast,vec2(t1.x,t0.y),0.).rgb),o=yc(textureLod(tPast,vec2(t0.x,t1.y),0.).rgb),c=yc(textureLod(tPast,t1,0.).rgb),e=yc(textureLod(tPast,vec2(t3.x,t1.y),0.).rgb),u=yc(textureLod(tPast,vec2(t1.x,t3.y),0.).rgb);
    vec4 r=vec4(n,1.)*w.x*w0.y+vec4(o,1.)*w0.x*w.y+vec4(c,1.)*w.x*w.y+vec4(e,1.)*w3.x*w.y+vec4(u,1.)*w.x*w3.y;return clamp(r.rgb/r.a,min(c,min(min(n,o),min(e,u))),max(c,max(max(n,o),max(e,u))));}
  void main(){vec2 s=vec2(textureSize(tColor,0)),p=(vUv+uJit)*s;ivec2 c=ivec2(floor(p)),m=ivec2(s)-1;float glow=0.;vec3 sum=vec3(0.),a=sum,b=sum,mn=vec3(9.),mx=vec3(-9.);float w=0.,best=0.,z=1.;ivec2 front=c;
    for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){ivec2 q=clamp(c+ivec2(i,j),ivec2(0),m);vec4 raw=texelFetch(tColor,q,0);vec3 t=yc(raw.rgb);vec2 d=vec2(q)+.5-p;float k=exp(-dot(d,d)*2.6);sum+=t*k;glow+=clamp(raw.a-1.,0.,1.)*k;w+=k;best=max(best,k);a+=t;b+=t*t;mn=min(mn,t);mx=max(mx,t);float e=texelFetch(tDepth,q,0).r;if(e<z){z=e;front=q;}}
    glow=1.+glow/w;vec3 now=sum/w;a/=9.;b=sqrt(max(b/9.-a*a,0.));vec2 v=texelFetch(tG1,front,0).xy,q=vUv-v;float speed=length(v*vec2(textureSize(tPast,0)));
    if(uKeep<=0.||any(lessThan(q,vec2(0.)))||any(greaterThan(q,vec2(1.)))){o=vec4(rg(now),glow);return;}
    vec3 h=past(q);float g=mix(1.35,.85,smoothstep(1.,14.,speed));vec3 lo=max(a-b*g,mn),hi=min(a+b*g,mx),k=clamp(h,min(lo,now),max(hi,now));float off=length(h-k)/max(length(b),.02);
    float keep=uKeep*mix(1.,.78,smoothstep(1.,9.,speed))*mix(1.,.84,clamp(off*.25,0.,1.));keep=1.-(1.-keep)*mix(uKeep<.9?1.:mix(.55,1.,smoothstep(1.,6.,speed)),1.,smoothstep(.2,.9,best));o=vec4(rg(mix(now,k,keep)),mix(glow,clamp(textureLod(tPast,q,0.).a,1.,2.),keep));if(any(isnan(o)))o=vec4(0.,0.,0.,1.);}`);

// Exposition : moyenne logarithmique bornée d'une image réduite, lissée sur une à trois secondes. L'écart permis est étroit : jamais d'éblouissement ni de nuit illisible.
export const exposurePass = () => pass({ tHalf: null, tPast: null, uStep: 1, uGiFrame: 0, uRange: new T.Vector3(0.7, 1.08, 0.08) }, `${NOISE1}uniform sampler2D tHalf,tPast;uniform float uStep;uniform vec3 uRange;void main(){float s=0.,w=0.;for(int j=0;j<8;j++)for(int i=0;i<12;i++){vec2 p=(vec2(i,j)+vec2(fract(uGiFrame*.618),fract(uGiFrame*.755)))/vec2(12.,8.);vec3 c=textureLod(tHalf,p,0.).rgb;float l=clamp(log2(dot(c,vec3(.2126,.7152,.0722))+1e-4),-7.,1.),k=1.-.6*length(p-.5);s+=l*k;w+=k;}
  float e=clamp(pow(uRange.z/exp2(s/w),.45),uRange.x,uRange.y);o=vec4(mix(texelFetch(tPast,ivec2(0),0).r,e,uStep));}`);

export const blurPass = n => pass({ tColor: null, tG1: null, uAmt: 0.5, uGiFrame: 0 }, `${NOISE1}uniform sampler2D tColor,tG1;uniform float uAmt;void main(){vec2 v=textureLod(tG1,vUv,0.).xy*uAmt,s=vec2(textureSize(tColor,0));float l=length(v*s);vec4 c=textureLod(tColor,vUv,0.);if(l<1.5){o=c;return;}v*=min(1.,s.y*.018/l);float r=giIgn(gl_FragCoord.xy);vec3 a=c.rgb;float w=1.;for(int i=0;i<${n};i++){vec2 q=vUv+v*((float(i)+r)/${n}.-.5);float k=step(length(v)*.3,dot(textureLod(tG1,q,0.).xy*uAmt,v)/max(length(v),1e-7));a+=textureLod(tColor,q,0.).rgb*k;w+=k;}o=vec4(a/w,c.a);}`);

export const dofPass = () => pass({ tColor: null, tDepth: null, uClip: new T.Vector2(), uAt: 4, uAmt: 1, uAspect: 1.7 }, `${LIN}uniform sampler2D tColor,tDepth;uniform float uAt,uAmt,uAspect;float zAt(vec2 p){return linZ(textureLod(tDepth,p,0.).r);}float coc(float z){return clamp((abs(z-uAt)-.7)/max(z,.3),0.,1.)*uAmt;}
  void main(){float z=zAt(vUv),c=coc(z);vec4 base=textureLod(tColor,vUv,0.);vec3 s=base.rgb;float n=1.,a=6.28*fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))));
    for(int i=0;i<22;i++){float r=sqrt((float(i)+.5)/22.);a+=2.3999;vec2 p=vUv+vec2(cos(a)/uAspect,sin(a))*r*.0085;float q=zAt(p),k=coc(q),w=q<z?k:c;w=smoothstep(r-.12,r+.12,w);s+=min(textureLod(tColor,p,0.).rgb,vec3(5.))*w;n+=w;}o=vec4(s/n,base.a);}`);

// Halo : il part d'abord des surfaces qui luisent d'elles-mêmes (alpha au-dessus de 1, voir inject.js), et un peu de ce qui dépasse. uGlow : part des lueurs, part du reste.
// On ne garde que ce qui dépasse, puis descente à treize prises et remontée en tente. Large, mais sans voiler les noirs.
export const downPass = () => pass({ tColor: null, uFirst: 0, uGlow: new T.Vector2(1, 0.25) }, `uniform sampler2D tColor;uniform float uFirst;uniform vec2 uGlow;vec3 g(vec2 q){vec4 t=textureLod(tColor,q,0.);vec3 c=t.rgb;if(uFirst>.5){c=min(c,vec3(24.));float l=max(c.r,max(c.g,c.b));c*=max(smoothstep(.75,1.7,l)*(1.-.75/max(l,.75))*uGlow.y,smoothstep(.12,.9,l)*clamp(t.a-1.,0.,1.)*uGlow.x)/(1.+l*.06);}return c;}
  void main(){vec2 t=1./vec2(textureSize(tColor,0));vec3 a=g(vUv)*.125;a+=(g(vUv+t*vec2(-1.,-1.))+g(vUv+t*vec2(1.,-1.))+g(vUv+t*vec2(-1.,1.))+g(vUv+t))*.125;a+=(g(vUv+t*vec2(-2.,0.))+g(vUv+t*vec2(2.,0.))+g(vUv+t*vec2(0.,-2.))+g(vUv+t*vec2(0.,2.)))*.0625;a+=(g(vUv+t*vec2(-2.,-2.))+g(vUv+t*vec2(2.,-2.))+g(vUv+t*vec2(-2.,2.))+g(vUv+t*2.))*.03125;o=vec4(a,1.);}`);
export const upPass = () => pass({ tColor: null, tBase: null, uMix: 1 }, `uniform sampler2D tColor,tBase;uniform float uMix;void main(){vec2 t=1.1/vec2(textureSize(tColor,0));vec3 a=textureLod(tColor,vUv,0.).rgb*4.;for(int i=0;i<4;i++){vec2 d=vec2(i<2?float(i)*2.-1.:0.,i<2?0.:float(i-2)*2.-1.);a+=textureLod(tColor,vUv+t*d,0.).rgb*2.;vec2 e=vec2(i&1,i>>1)*2.-1.;a+=textureLod(tColor,vUv+t*e,0.).rgb;}o=vec4(textureLod(tBase,vUv,0.).rgb+a/16.*uMix,1.);}`);

// Étalonnage : gouttes et givre sur l'objectif, air chaud, blessure, arêtes, netteté, exposition, courbe, teintes, vignette, grain.
// Arêtes et netteté travaillent sur une image comprimée (c / (1 + c)) : un bord entre un néon et une ombre s'y mélange comme l'œil le voit, sans escalier ni liseré.
// uFxHeat (x, y, rayon, force) et uFxTint (teinte, saturation) appartiennent aux effets : fx/screen.js les remplit.
export const HEATS = 4;
export const gradePass = () => pass({
  tColor: null, tBloom: null, tRays: null, tExposure: null, uAuto: 0, uBloom: 0, uRays: 0, uEdge: 1, uTone: 0, uSharp: 1, uGrain: 1, uVignette: 1,
  uTime: 0, uExposure: 1.12, uLens: 0, uHurt: 0, uWhite: 0, uAspect: 1.7, uTexel: new T.Vector2(), uFocus: 0, uHeat: 0, uFrost: 0, uShadowTint: new T.Vector3(0.93, 0.98, 1.1), uLightTint: new T.Vector3(1.05, 1, 0.95), uSat: 1.12,
  uFxTint: new T.Vector4(1, 1, 1, 1), uFxHeat: Array.from({ length: HEATS }, () => new T.Vector4(0, 0, 0, 0))
}, `${HALO}uniform sampler2D tColor,tBloom,tRays,tExposure;uniform float uAuto,uBloom,uRays,uEdge,uTone,uSharp,uGrain,uVignette,uTime,uExposure,uLens,uHurt,uWhite,uAspect,uFocus,uHeat,uFrost,uSat;uniform vec2 uTexel;uniform vec3 uShadowTint,uLightTint;uniform vec4 uFxTint,uFxHeat[${HEATS}];${NOISE}${TONE}${ACES}
  float lum(vec3 v){return dot(v,vec3(.2126,.7152,.0722));}
  vec3 at(vec2 p){vec3 c=max(textureLod(tColor,p,0.).rgb,0.);return c/(1.+max(c.r,max(c.g,c.b)));}
  vec3 open(vec3 c){return c/max(1.-max(c.r,max(c.g,c.b)),.004);}
  vec2 drops(vec2 uv,float s,float sp){vec2 g=uv*vec2(uAspect,1.)*s;float col=floor(g.x);g.y+=uTime*sp*(.4+h11(col)*.8);vec2 id=floor(g),f=fract(g)-.5;float r=h21(id);if(r<.80)return vec2(0.);vec2 e=(vec2(h21(id+3.),h21(id+7.))-.5)*.5;vec2 d=f-e;float R=.08+.20*h21(id+11.);float l=length(d*vec2(1.,.8));return l<R?-d*(1.-l/R)*.55/s*3.:vec2(0.);}
  // Arêtes sans anticrénelage temporel : on suit le trait dans ses deux sens, sa longueur dit combien du voisin d'en face entre dans ce point. x : part, yz : sens du voisin.
  vec3 edge(vec2 uv,float M,float N,float S,float E,float O,float range){
    float NE=lum(at(uv+uTexel)),SO=lum(at(uv-uTexel)),NO=lum(at(uv+uTexel*vec2(-1.,1.))),SE=lum(at(uv+uTexel*vec2(1.,-1.)));
    bool h=abs(NO+NE-2.*N)+2.*abs(O+E-2.*M)+abs(SO+SE-2.*S)<=abs(NO+SO-2.*O)+2.*abs(N+S-2.*M)+abs(NE+SE-2.*E);
    float a=h?S:O,b=h?N:E,ga=abs(a-M),gb=abs(b-M),side=ga>=gb?-1.:1.,mid=.5*(M+(side<0.?a:b)),g=.25*max(ga,gb);vec2 ac=h?vec2(0.,1.):vec2(1.,0.),al=h?vec2(uTexel.x,0.):vec2(0.,uTexel.y),p=uv+ac*uTexel*side*.5;
    float d0=0.,d1=0.,e0=0.,e1=0.,q=0.;bool f0=false,f1=false;
    for(int i=0;i<7;i++){q+=i<2?1.:i<5?1.5:4.;if(!f0){d0=q;e0=lum(at(p-al*q))-mid;f0=abs(e0)>=g;}if(!f1){d1=q;e1=lum(at(p+al*q))-mid;f1=abs(e1)>=g;}if(f0&&f1)break;}
    float near=min(d0,d1),en=d0<d1?e0:e1,k=((en<0.)!=(M-mid<0.))?.5-near/(d0+d1):0.;float sub=clamp(abs((2.*(N+S+E+O)+NE+NO+SE+SO)/12.-M)/range,0.,1.);sub=sub*sub*(3.-2.*sub);return vec3(max(k,sub*sub*.6),ac*side);}
  // Pied de courbe : les noirs du capteur s'ouvrent un peu, sans gris. Et ACES garde la teinte des lampes : un néon rose ou une flamme ambre n'y virent pas au blanc.
  vec3 toe(vec3 v){return v*(1.+1.1*exp(-lum(v)*30.));}
  vec3 film(vec3 v){float m=max(v.r,max(v.g,v.b));return mix(aces(v),v/max(m,1e-4)*aces(vec3(m)),.45);}
  void main(){vec2 uv=vUv,c=uv-.5;
    for(int i=0;i<${HEATS};i++){vec4 h=uFxHeat[i];if(h.w>.001){vec2 d=(uv-h.xy)*vec2(uAspect,.72);float k=smoothstep(1.,.15,length(d)/max(h.z,1e-4))*h.w;uv+=(vec2(n2(uv*vec2(38.,24.)+vec2(0.,-uTime*3.4)),n2(uv*vec2(30.,20.)+vec2(7.,-uTime*2.9)))-.5)*.011*k;}}
    if(uLens>.01)uv+=(drops(uv,9.,.05)+drops(uv+3.7,17.,.02))*uLens;
    if(uHeat>.01){vec2 h=uv-vec2(.5,.36);uv+=vec2(n2(uv*42.+uTime*vec2(1.,-6.))-.5,0.)*.006*uHeat*smoothstep(.2,.0,length(h*vec2(uAspect,.8)));}
    float ice=0.;if(uFrost>.01){float e=length(c*vec2(1.,.9))*1.42;float fe=fbm2(uv*vec2(uAspect,1.)*7.)*.6+abs(fbm2(uv*vec2(uAspect,1.)*19.)-.5)*1.5;ice=smoothstep(1.5-uFrost*.42,1.85-uFrost*.38,e+fe*.62);uv+=(vec2(n2(uv*60.),n2(uv*60.+9.))-.5)*.03*ice;}
    vec3 v=at(uv),E=at(uv+vec2(uTexel.x,0.)),O=at(uv-vec2(uTexel.x,0.)),N=at(uv+vec2(0.,uTexel.y)),S=at(uv-vec2(0.,uTexel.y));
    float M=lum(v),n=lum(N),s=lum(S),e=lum(E),w=lum(O),lo=min(min(n,s),min(e,w)),hi=max(max(n,s),max(e,w)),calm=1.;
    if(uEdge>.5){
      // Points isolés trop vifs, de clarté ou de couleur : ils rentrent dans le rang.
      v=min(v,max(max(E,O),max(N,S))*1.18+.02);M=lum(v);float range=max(hi,M)-min(lo,M);
      if(range>max(.018,max(hi,M)*.11)){vec3 k=edge(uv,M,n,s,e,w,range);v=mix(v,k.y+k.z>0.?(k.y>0.?E:N):(k.y<0.?O:S),k.x);calm=1.-smoothstep(.0,.2,k.x);M=lum(v);}}
    // Netteté sur la clarté seule, bornée par le voisinage : elle creuse le détail sans liseré clair ni frange de couleur.
    float m2=clamp(M+clamp(M-(n+s+e+w)*.25,-.08,.08)*(uEdge>.5?.5:.8)*uSharp*calm,min(M,lo),max(M,hi));v*=clamp(m2/max(M,1e-4),.6,1.5);v=open(min(v,.992));
    // Blessure : les couleurs se décalent vers les bords. Jamais en temps normal, où cela ne ferait que franger les silhouettes.
    if(uHurt>.02){vec2 o=c*uHurt*.005;v=vec3(open(at(uv-o)).r,v.g,open(at(uv+o)).b);}
    if(uRays>0.)v+=halo(tRays,uv)*uRays;if(uBloom>0.)v+=textureLod(tBloom,uv,0.).rgb*uBloom;
    v*=uExposure*(uAuto>.5?texelFetch(tExposure,ivec2(0),0).r:1.);v=max(v,0.);v=toe(v);v=uTone>.5?film(v*1.25):agx(v*1.6);float l=lum(v);v=max(mix(vec3(l),v,uSat),0.);v=mix(v,v*uShadowTint,smoothstep(.45,.0,l)*.6);v=mix(v,v*uLightTint,smoothstep(.4,1.,l)*.6);
    float vg=1.-smoothstep(.34,1.,length(c*vec2(1.,.86))*1.25)*.5*uVignette;v*=vg;v=mix(v,vec3(.66,.76,.88)*(.45+.4*l+.25*fbm2(uv*40.)),ice*.8);v=mix(v,vec3(.42,.02,.03),uHurt*smoothstep(.22,.75,length(c)));
    v=max(mix(vec3(lum(v)),v,uFxTint.w)*uFxTint.rgb,0.);v=mix(v,vec3(1.,.95,.98),uWhite);
    v=mix(v*12.92,1.055*pow(max(v,1e-5),vec3(1./2.4))-.055,step(.0031308,v));v+=(h21(gl_FragCoord.xy+fract(uTime)*917.)-.5)*(.004+.014*uGrain*(1.-l));o=vec4(v,1.);}`);
