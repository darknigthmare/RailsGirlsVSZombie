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
export function toneCurve(rgb) {
  const mul = (m, v) => [0, 1, 2].map(i => m[i] * v[0] + m[i + 3] * v[1] + m[i + 6] * v[2]), lum = v => v[0] * 0.2126 + v[1] * 0.7152 + v[2] * 0.0722;
  let v = mul([0.842479062253094, 0.0423282422610123, 0.0423756549057051, 0.0784335999999992, 0.878468636469772, 0.0784336, 0.0792237451477643, 0.0791661274605434, 0.879142973793104], rgb).map(x => Math.min(1, Math.max(0, (Math.log2(Math.max(x, 1e-10)) + 12.47393) / 16.499999)));
  v = v.map(x => 15.5 * x ** 6 - 40.14 * x ** 5 + 31.96 * x ** 4 - 6.868 * x ** 3 + 0.4298 * x * x + 0.1191 * x - 0.00232).map(x => Math.max(x, 0) ** 1.42); const l = lum(v); v = v.map(x => Math.max(0, l + (x - l) * 1.32));
  return mul([1.19687900512017, -0.0528968517574562, -0.0529716355144438, -0.0980208811401368, 1.15190312990417, -0.0980434501171241, -0.0990297440797205, -0.0989611768448433, 1.15107367264116], v).map(x => Math.min(1, Math.max(0, x)) ** 2.2);
}

export const raysPass = n => pass({ tColor: null, uSun: new T.Vector2(0.5, 0.7), uGiFrame: 0 }, `${NOISE1}uniform sampler2D tColor;uniform vec2 uSun;void main(){vec2 d=(uSun-vUv)/${n}.*.86,p=vUv+d*giIgn(gl_FragCoord.xy);vec3 s=vec3(0.);float w=1.;for(int i=0;i<${n};i++){vec4 t=textureLod(tColor,p,0.);s+=min(t.rgb,vec3(3.))*clamp(1.-t.a,0.,1.)*w;w*=${Math.exp(-1.6 / n).toFixed(4)};p+=d;}o=vec4(s/${n}.*1.5,1.);}`);

// Assemblage avant l'anticrénelage : image, brume éclairée (agrandie sans déborder des silhouettes), rayons du ciel.
export const composePass = () => pass({ tColor: null, tBeam: null, tRays: null, tDepth: null, uClip: new T.Vector2(), uBeam: 0, uRays: 0 }, `${LIN}uniform sampler2D tColor,tBeam,tRays,tDepth;uniform float uBeam,uRays;
  void main(){vec4 c=texelFetch(tColor,ivec2(gl_FragCoord.xy),0);if(any(isnan(c)))c=vec4(0.,0.,0.,1.);if(uBeam>0.){vec2 s=vec2(textureSize(tBeam,0)),q=vUv*s-.5,f=fract(q);ivec2 i=ivec2(floor(q)),m=ivec2(s)-1;float z=min(linZ(texelFetch(tDepth,ivec2(gl_FragCoord.xy),0).r),72.),w=0.;vec3 b=vec3(0.);
    for(int k=0;k<4;k++){ivec2 e=ivec2(k&1,k>>1);vec4 t=texelFetch(tBeam,clamp(i+e,ivec2(0),m),0);float g=(e.x==0?1.-f.x:f.x)*(e.y==0?1.-f.y:f.y)*exp(-abs(t.a-z)/(.06*z+.1))+1e-4;b+=t.rgb*g;w+=g;}c.rgb+=b/w*uBeam;}
    if(uRays>0.)c.rgb+=textureLod(tRays,vUv,0.).rgb*uRays;o=vec4(min(c.rgb,vec3(64.)),c.a);}`);

// Anticrénelage temporel et agrandissement : neuf points de l'image interne pesés selon leur vraie position, passé relu en Catmull-Rom et borné par le voisinage (YCoCg).
export const taaPass = () => pass({ tColor: null, tPast: null, tG1: null, tDepth: null, uJit: new T.Vector2(), uKeep: 0.9, uScale: 1 }, `uniform sampler2D tColor,tPast,tG1,tDepth;uniform vec2 uJit;uniform float uKeep,uScale;
  vec3 yc(vec3 c){c/=1.+max(c.r,max(c.g,c.b));return vec3(dot(c,vec3(.25,.5,.25)),c.r*.5-c.b*.5,-c.r*.25+c.g*.5-c.b*.25);}
  vec3 rg(vec3 c){float t=c.x-c.z;c=max(vec3(t+c.y,c.x+c.z,t-c.y),0.);return c/max(1.-max(c.r,max(c.g,c.b)),.004);}
  vec3 past(vec2 uv){vec2 s=vec2(textureSize(tPast,0)),p=uv*s,a=floor(p-.5)+.5,f=p-a,w0=f*(-.5+f*(1.-.5*f)),w1=1.+f*f*(-2.5+1.5*f),w2=f*(.5+f*(2.-1.5*f)),w3=f*f*(-.5+.5*f),w=w1+w2,b=w2/w;vec2 t0=(a-1.)/s,t3=(a+2.)/s,t1=(a+b)/s;
    vec4 r=vec4(yc(textureLod(tPast,vec2(t1.x,t0.y),0.).rgb),1.)*w.x*w0.y+vec4(yc(textureLod(tPast,vec2(t0.x,t1.y),0.).rgb),1.)*w0.x*w.y+vec4(yc(textureLod(tPast,t1,0.).rgb),1.)*w.x*w.y+vec4(yc(textureLod(tPast,vec2(t3.x,t1.y),0.).rgb),1.)*w3.x*w.y+vec4(yc(textureLod(tPast,vec2(t1.x,t3.y),0.).rgb),1.)*w.x*w3.y;return r.rgb/r.a;}
  void main(){vec2 s=vec2(textureSize(tColor,0)),p=(vUv+uJit)*s;ivec2 c=ivec2(floor(p)),m=ivec2(s)-1;vec3 sum=vec3(0.),a=sum,b=sum;float w=0.,best=0.,z=1.;ivec2 front=c;
    for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){ivec2 q=clamp(c+ivec2(i,j),ivec2(0),m);vec3 t=yc(texelFetch(tColor,q,0).rgb);vec2 d=vec2(q)+.5-p;float k=exp(-dot(d,d)*2.6);sum+=t*k;w+=k;best=max(best,k);a+=t;b+=t*t;float e=texelFetch(tDepth,q,0).r;if(e<z){z=e;front=q;}}
    vec3 now=sum/w;a/=9.;b=sqrt(max(b/9.-a*a,0.));vec2 v=texelFetch(tG1,front,0).xy,q=vUv-v;float speed=length(v*vec2(textureSize(tPast,0)));
    if(uKeep<=0.||any(lessThan(q,vec2(0.)))||any(greaterThan(q,vec2(1.)))){o=vec4(rg(now),1.);return;}
    vec3 h=past(q);float g=mix(1.35,.85,smoothstep(1.,14.,speed));vec3 lo=a-b*g,hi=a+b*g,k=clamp(h,min(lo,now),max(hi,now));float off=length(h-k)/max(length(b),.02);
    float keep=uKeep*mix(1.,.92,smoothstep(2.,20.,speed))*mix(1.,.9,clamp(off*.25,0.,1.));keep=1.-(1.-keep)*mix(uKeep<.9?1.:.55,1.,smoothstep(.2,.9,best));o=vec4(rg(mix(now,k,keep)),1.);if(any(isnan(o)))o=vec4(0.,0.,0.,1.);}`);

// Exposition : moyenne logarithmique bornée d'une image réduite, lissée sur une à trois secondes. L'écart permis est étroit : jamais d'éblouissement ni de nuit illisible.
export const exposurePass = () => pass({ tHalf: null, tPast: null, uStep: 1, uGiFrame: 0, uRange: new T.Vector3(0.7, 1.08, 0.08) }, `${NOISE1}uniform sampler2D tHalf,tPast;uniform float uStep;uniform vec3 uRange;void main(){float s=0.,w=0.;for(int j=0;j<8;j++)for(int i=0;i<12;i++){vec2 p=(vec2(i,j)+vec2(fract(uGiFrame*.618),fract(uGiFrame*.755)))/vec2(12.,8.);vec3 c=textureLod(tHalf,p,0.).rgb;float l=clamp(log2(dot(c,vec3(.2126,.7152,.0722))+1e-4),-7.,1.),k=1.-.6*length(p-.5);s+=l*k;w+=k;}
  float e=clamp(pow(uRange.z/exp2(s/w),.45),uRange.x,uRange.y);o=vec4(mix(texelFetch(tPast,ivec2(0),0).r,e,uStep));}`);

export const blurPass = n => pass({ tColor: null, tG1: null, uAmt: 0.5, uGiFrame: 0 }, `${NOISE1}uniform sampler2D tColor,tG1;uniform float uAmt;void main(){vec2 v=textureLod(tG1,vUv,0.).xy*uAmt,s=vec2(textureSize(tColor,0));float l=length(v*s);vec4 c=textureLod(tColor,vUv,0.);if(l<1.5){o=c;return;}v*=min(1.,s.y*.018/l);float r=giIgn(gl_FragCoord.xy);vec3 a=c.rgb;float w=1.;for(int i=0;i<${n};i++){vec2 q=vUv+v*((float(i)+r)/${n}.-.5);float k=step(.2,dot(normalize(textureLod(tG1,q,0.).xy+1e-7),normalize(v)));a+=textureLod(tColor,q,0.).rgb*k;w+=k;}o=vec4(a/w,c.a);}`);

export const dofPass = () => pass({ tColor: null, tDepth: null, uClip: new T.Vector2(), uAt: 4, uAmt: 1, uAspect: 1.7 }, `${LIN}uniform sampler2D tColor,tDepth;uniform float uAt,uAmt,uAspect;float zAt(vec2 p){return linZ(textureLod(tDepth,p,0.).r);}float coc(float z){return clamp((abs(z-uAt)-.7)/max(z,.3),0.,1.)*uAmt;}
  void main(){float z=zAt(vUv),c=coc(z);vec4 base=textureLod(tColor,vUv,0.);vec3 s=base.rgb;float n=1.,a=6.28*fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))));
    for(int i=0;i<22;i++){float r=sqrt((float(i)+.5)/22.);a+=2.3999;vec2 p=vUv+vec2(cos(a)/uAspect,sin(a))*r*.0085;float q=zAt(p),k=coc(q),w=q<z?k:c;w=smoothstep(r-.12,r+.12,w);s+=min(textureLod(tColor,p,0.).rgb,vec3(5.))*w;n+=w;}o=vec4(s/n,base.a);}`);

// Halo : on ne garde que ce qui dépasse, puis descente à treize prises et remontée en tente. Large, mais sans voiler les noirs.
export const downPass = () => pass({ tColor: null, uFirst: 0 }, `uniform sampler2D tColor;uniform float uFirst;vec3 g(vec2 q){vec3 c=textureLod(tColor,q,0.).rgb;if(uFirst>.5){c=min(c,vec3(24.));float l=max(c.r,max(c.g,c.b));c*=smoothstep(.75,1.7,l)*(1.-.75/max(l,.75))/(1.+l*.06);}return c;}
  void main(){vec2 t=1./vec2(textureSize(tColor,0));vec3 a=g(vUv)*.125;a+=(g(vUv+t*vec2(-1.,-1.))+g(vUv+t*vec2(1.,-1.))+g(vUv+t*vec2(-1.,1.))+g(vUv+t))*.125;a+=(g(vUv+t*vec2(-2.,0.))+g(vUv+t*vec2(2.,0.))+g(vUv+t*vec2(0.,-2.))+g(vUv+t*vec2(0.,2.)))*.0625;a+=(g(vUv+t*vec2(-2.,-2.))+g(vUv+t*vec2(2.,-2.))+g(vUv+t*vec2(-2.,2.))+g(vUv+t*2.))*.03125;o=vec4(a,1.);}`);
export const upPass = () => pass({ tColor: null, tBase: null, uMix: 1 }, `uniform sampler2D tColor,tBase;uniform float uMix;void main(){vec2 t=1.1/vec2(textureSize(tColor,0));vec3 a=textureLod(tColor,vUv,0.).rgb*4.;for(int i=0;i<4;i++){vec2 d=vec2(i<2?float(i)*2.-1.:0.,i<2?0.:float(i-2)*2.-1.);a+=textureLod(tColor,vUv+t*d,0.).rgb*2.;vec2 e=vec2(i&1,i>>1)*2.-1.;a+=textureLod(tColor,vUv+t*e,0.).rgb;}o=vec4(textureLod(tBase,vUv,0.).rgb+a/16.*uMix,1.);}`);

// Étalonnage : gouttes et givre sur l'objectif, air chaud, blessure, netteté, exposition, courbe, teintes, vignette, grain.
export const gradePass = () => pass({
  tColor: null, tBloom: null, tRays: null, tExposure: null, uAuto: 0, uBloom: 0, uRays: 0, uEdge: 1, uSharp: 1, uGrain: 1, uVignette: 1,
  uTime: 0, uExposure: 1.12, uLens: 0, uHurt: 0, uWhite: 0, uAspect: 1.7, uTexel: new T.Vector2(), uFocus: 0, uHeat: 0, uFrost: 0, uShadowTint: new T.Vector3(0.93, 0.98, 1.1), uLightTint: new T.Vector3(1.05, 1, 0.95), uSat: 1.12
}, `uniform sampler2D tColor,tBloom,tRays,tExposure;uniform float uAuto,uBloom,uRays,uEdge,uSharp,uGrain,uVignette,uTime,uExposure,uLens,uHurt,uWhite,uAspect,uFocus,uHeat,uFrost,uSat;uniform vec2 uTexel;uniform vec3 uShadowTint,uLightTint;${NOISE}${TONE}
  float lum(vec3 v){float l=dot(v,vec3(.2126,.7152,.0722));return l/(1.+l);}vec3 at(vec2 p){return textureLod(tColor,p,0.).rgb;}
  vec2 drops(vec2 uv,float s,float sp){vec2 g=uv*vec2(uAspect,1.)*s;float col=floor(g.x);g.y+=uTime*sp*(.4+h11(col)*.8);vec2 id=floor(g),f=fract(g)-.5;float r=h21(id);if(r<.80)return vec2(0.);vec2 e=(vec2(h21(id+3.),h21(id+7.))-.5)*.5;vec2 d=f-e;float R=.08+.20*h21(id+11.);float l=length(d*vec2(1.,.8));return l<R?-d*(1.-l/R)*.55/s*3.:vec2(0.);}
  void main(){vec2 uv=vUv,c=uv-.5;if(uLens>.01)uv+=(drops(uv,9.,.05)+drops(uv+3.7,17.,.02))*uLens;
    if(uHeat>.01){vec2 h=uv-vec2(.5,.36);uv+=vec2(n2(uv*42.+uTime*vec2(1.,-6.))-.5,0.)*.006*uHeat*smoothstep(.2,.0,length(h*vec2(uAspect,.8)));}
    float ice=0.;if(uFrost>.01){float e=length(c*vec2(1.,.9))*1.42;float fe=fbm2(uv*vec2(uAspect,1.)*7.)*.6+abs(fbm2(uv*vec2(uAspect,1.)*19.)-.5)*1.5;ice=smoothstep(1.5-uFrost*.42,1.85-uFrost*.38,e+fe*.62);uv+=(vec2(n2(uv*60.),n2(uv*60.+9.))-.5)*.03*ice;}
    vec3 v=at(uv);float ca=.0016*dot(c,c)*4.+uHurt*.005;if(ca>.0006)v=vec3(at(uv-c*ca).r,v.g,at(uv+c*ca).b);
    vec3 E=at(uv+vec2(uTexel.x,0.)),O=at(uv-vec2(uTexel.x,0.)),N=at(uv+vec2(0.,uTexel.y)),S=at(uv-vec2(0.,uTexel.y)),bl=(E+O+N+S)*.25;
    // Sans anticrénelage temporel : les points isolés trop vifs rentrent dans le rang, les arêtes se fondent dans le sens du trait.
    if(uEdge>.5){v=min(v,max(max(E,O),max(N,S))*1.6+.06);vec4 L=vec4(lum(E),lum(O),lum(N),lum(S));float m=lum(v),lo=min(m,min(min(L.x,L.y),min(L.z,L.w))),hi=max(m,max(max(L.x,L.y),max(L.z,L.w)));
      if(hi-lo>max(.04,hi*.14)){vec2 g=vec2(L.z-L.w,L.y-L.x);g=normalize(g+1e-5)*uTexel;vec3 sm=(at(uv+g*.8)+at(uv-g*.8))*.5;float k=smoothstep(.05,.35,(hi-lo)/max(hi,.05))*.6;v=mix(v,sm,k);bl=mix(bl,v,k);}}
    // Netteté bornée par le voisinage : elle creuse le détail sans liseré clair.
    vec3 mn=min(min(E,O),min(N,S)),mx=max(max(E,O),max(N,S));v=clamp(v+clamp(v-bl,-.12,.12)*(uEdge>.5?.45:.8)*uSharp,min(v,mn)*.97,max(v,mx)*1.01);
    if(uRays>0.)v+=textureLod(tRays,uv,0.).rgb*uRays;if(uBloom>0.)v+=textureLod(tBloom,uv,0.).rgb*uBloom;
    v*=uExposure*(uAuto>.5?texelFetch(tExposure,ivec2(0),0).r:1.);v=agx(max(v,0.)*1.6);float l=dot(v,vec3(.2126,.7152,.0722));v=max(mix(vec3(l),v,uSat),0.);v=mix(v,v*uShadowTint,smoothstep(.45,.0,l)*.6);v=mix(v,v*uLightTint,smoothstep(.4,1.,l)*.6);
    float vg=1.-smoothstep(.34,1.,length(c*vec2(1.,.86))*1.25)*.5*uVignette;v*=vg;v=mix(v,vec3(.66,.76,.88)*(.45+.4*l+.25*fbm2(uv*40.)),ice*.8);v=mix(v,vec3(.42,.02,.03),uHurt*smoothstep(.22,.75,length(c)));v=mix(v,vec3(1.,.95,.98),uWhite);
    v=mix(v*12.92,1.055*pow(max(v,1e-5),vec3(1./2.4))-.055,step(.0031308,v));v+=(h21(gl_FragCoord.xy+fract(uTime)*917.)-.5)*(.004+.014*uGrain*(1.-l));o=vec4(v,1.);}`);
