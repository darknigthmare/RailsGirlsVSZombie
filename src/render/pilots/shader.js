// Peinture anime : deux tons francs et une pénombre colorée, contour teinté, douze matières, usure, pluie. Un seul programme par famille.
import * as T from 'three';
import { G, FOG } from '../env.js';
import { NOISE } from '../glsl.js';
import { FACE } from './head.js';
import { JOINTS } from './body.js';
import { DRAPE } from './drape.js';
import { SKIN_LIGHT, SKIN_TONE } from '../skinlight.js';

// Emplacements de couleur : six modifiables, puis peau, noir, blanc, cheveux, vernis, verre.
export const SLOT = { P: 0, S: 1, B: 2, M: 3, F: 4, E: 5, skin: 6, noir: 7, blanc: 8, hair: 9, ongle: 10, verre: 11 };
export const MAT = { peau: 0, coton: 1, denim: 2, cuir: 3, latex: 4, vinyle: 5, satin: 6, dentelle: 7, maille: 8, tactique: 9, composite: 10, metal: 11, holo: 12, lumiere: 13, velours: 14, fourrure: 15 };
export const PAT = { uni: 0, tartan: 1, rayures: 2, pois: 3, camo: 4, resille: 5, etoiles: 6, damier: 7, circuit: 8, fleurs: 9, ecailles: 10, chevrons: 11, matelasse: 12, coeurs: 13, vagues: 14, flammes: 15, losanges: 16, rayuresH: 17, degrade: 18, hexa: 19, plumes: 20, petales: 21, arcenciel: 22, leopard: 23, eclairs: 24, notes: 25, neige: 26, croix: 27, os: 28, braises: 29, veines: 30, constellation: 31, courant: 32, givre: 33, brasier: 34, nacre: 35, gravure: 36 };

// Le dessin de l'ombre (gHit / gFull) est séparé de la quantité de lumière : beaucoup de lampes n'effacent plus le modelé.
const LIT = /* glsl */`${SKIN_LIGHT}
struct ToonMaterial{vec3 diffuseColor;vec3 shade;float edge;};
float gSoft=.028;vec3 gFull=vec3(0.),gHit=vec3(0.),gAmb=vec3(0.),gSun=vec3(0.),gSunDir=vec3(0.,1.,0.);float gTop=0.,gCel=1.,gThin=-1.;vec3 gUnder=vec3(0.);
void RE_Direct_Cel(const in IncidentLight d,const in vec3 gp,const in vec3 n,const in vec3 v,const in vec3 cc,const in ToonMaterial m,inout ReflectedLight r){
  float k=dot(n,d.direction)*.5+.5,a=smoothstep(m.edge-gSoft,m.edge+gSoft,k),s=a*.72+.28*smoothstep(.25,.98,k);vec3 c=d.color;float L=dot(c,vec3(.3,.55,.15));
  if(L>gTop){gTop=L;gSun=c;gSunDir=d.direction;gCel=s;}
  gFull+=c;gHit+=c*s;if(gThin>=0.)gUnder+=c*giSkin(n,d.direction,v,vec3(${SKIN_TONE}),gThin);
}
void RE_Indirect_Cel(const in vec3 i,const in vec3 gp,const in vec3 n,const in vec3 v,const in vec3 cc,const in ToonMaterial m,inout ReflectedLight r){gAmb+=i;}
#define RE_Direct RE_Direct_Cel
#define RE_IndirectDiffuse RE_Indirect_Cel
// Lumière reçue, bornée : la teinte des lampes reste, l'excès se tasse, l'ombre garde sa couleur.
vec3 celLight(vec3 shade,float ao,vec3 n,float edge){
  vec3 full=gFull*.33+gAmb*.32;float F=max(dot(full,vec3(.3,.55,.15)),1e-3),level=.74*(1.-exp(-F*1.4));vec3 t=(gHit*.33+gAmb*.32)/max(full,vec3(1e-3));
  float tone=clamp(dot(t,vec3(.3,.55,.15)),0.,1.);float fk=dot(n,normalize(vec3(-.62,.58,.52)))*.5+.5,form=.62*smoothstep(edge+.02,edge+.09,fk)+.38*smoothstep(.3,.95,fk);
  tone=mix(tone,gCel,.62);tone=mix(tone,min(tone,form),.8)*mix(.35,1.,ao);vec3 hue=mix(vec3(1.),clamp(full/F,vec3(.55),vec3(1.6)),.6);
  gSun=hue*level;return hue*level*mix(shade*.72,vec3(1.08),tone)*mix(vec3(.55,.57,.64),vec3(1.),ao);
}
`;
const RIM = /* glsl */`
outgoingLight=diffuseColor.rgb*celLight(material.shade,gAo,normal,material.edge);
vec3 V=normalize(vViewPosition);float ndv=max(dot(normal,V),0.);vec3 sunV=normalize((viewMatrix*vec4(uSunDir,0.)).xyz);
float rim=smoothstep(.60,.78,1.-ndv)*(.35+.65*smoothstep(-.35,.35,dot(normal,sunV)))*rimK*(.08+.92*gAo);
outgoingLight+=rim*(uFogSun*.6+uFogTint*.8+gSun*.35)*(.22+diffuseColor.rgb);
// Fresnel : la tranche des formes prend la couleur du ciel, plus fort vers le haut et à contre-jour.
vec3 wN=normalize((vec4(normal,0.)*viewMatrix).xyz);float fre=pow(1.-ndv,4.)*(.35+.65*smoothstep(-.4,.7,wN.y))*(.25+.75*gAo);
outgoingLight+=fre*rimK*(uFogTint*1.1+uFogSun*.5+gSun*.30)*(.35+.9*diffuseColor.rgb);`;
// Peau : la lumière qui déborde de l'ombre et traverse les parties fines vient de skinlight.js, la même que pour les infectés. Elle est rapportée à la lumière déjà bornée : dix lampes ne font pas une peau rouge.
const SKIN = /* glsl */`{outgoingLight+=diffuseColor.rgb*dot(gSun,vec3(.3,.55,.15))*gUnder*mix(.55,.85,gThin)/max(dot(gFull,vec3(.3,.55,.15)),1e-3)*(.35+.65*gAo);
float wh=max(dot(normal,normalize(V+gSunDir)),0.);outgoingLight+=vec3(.085,.070,.062)*gSun*pow(wh,14.)*gAo*(1.+1.6*uWet);}`;
// Doigts dans la posture de référence : 0 à la paume, 1 après la première phalange.
const at = n => new T.Vector3(...JOINTS[n].slice(1)), palm = at('handL'), along = at('indexBL').sub(palm), FINGER = `smoothstep(.75,1.1,dot(vec3(abs(vR.x),vR.yz)-vec3(${palm.toArray().map(x => x.toFixed(5))}),vec3(${along.clone().divideScalar(along.lengthSq()).toArray().map(x => x.toFixed(5))})))`;
// Reflet d'environnement dessiné : sol sombre, horizon clair et net, ciel teinté par l'heure.
const ENV = /* glsl */`
vec3 envTint(){vec3 c=uFogTint+uFogSun*.55+.04;return mix(vec3(1.),c/max(max(c.r,c.g),c.b),.42);}
// Métal : trois bandes franches, comme un ciel, une ligne d'horizon et un sol vus dans une cuirasse polie.
float envSteel(float y){return .10+1.25*smoothstep(-.10,.02,y)*(1.-.80*smoothstep(.13,.24,y))+.75*smoothstep(.40,.56,y)*(1.-.45*smoothstep(.75,.95,y))+.24*smoothstep(-.30,-.75,y);}
float envLum(vec3 r,float rough){float y=r.y,h=mix(.05,.35,rough);return .10+.95*smoothstep(-h,h*.6,y)*(1.-.58*smoothstep(.10,.85,y))+.20*smoothstep(-.35,-.9,y);}
`;
const OUT = `#include <opaque_fragment>\ngl_FragColor.rgb=airFog(min(gl_FragColor.rgb,vec3(7.)),vW,cameraPosition);`;

const PATTERN = /* glsl */`
float ln(float x,float w){float f=abs(fract(x)-.5);return smoothstep(w+fwidth(x),w,.5-f);}
float star(vec2 p){float a=atan(p.y,p.x),r=length(p);return r*(1.+.38*cos(a*5.));}
vec2 pattern(int k,vec3 o,vec2 u){ // x : motif, y : relief clair
  if(k==1){vec2 q=u*22.;float a=step(.5,fract(q.x)),b=step(.5,fract(q.y));return vec2((a+b)*.42+max(ln(q.x*1.+.25,.04),ln(q.y+.25,.04))*.6,0.);}
  if(k==2)return vec2(smoothstep(.46,.5,abs(fract(u.x*38.)-.5)*2.-.0),0.);
  if(k==17)return vec2(step(.5,fract(u.y*34.)),0.);
  if(k==3){vec2 q=u*36.;q.x+=.5*mod(floor(q.y),2.);return vec2(1.-smoothstep(.26,.30,length(fract(q)-.5)),0.);}
  if(k==4){float n=fbm3(o*17.),m=fbm3(o*17.+9.);return vec2(step(.5,n)*.55+step(.56,m)*.45,-step(.6,fbm3(o*17.+21.))*.5);}
  if(k==5){vec2 q=mat2(.707,.707,-.707,.707)*u*62.;return vec2(max(ln(q.x,.11),ln(q.y,.11)),0.);}
  if(k==6){vec2 q=u*24.;q.x+=.5*mod(floor(q.y),2.);return vec2(1.-smoothstep(.26,.30,star(fract(q)-.5)),0.);}
  if(k==7){vec2 q=floor(u*26.);return vec2(mod(q.x+q.y,2.),0.);}
  if(k==8){vec2 q=u*30.,i=floor(q),f=fract(q);float h=h21(i);float l=h<.5?abs(f.x-.5):abs(f.y-.5);return vec2(max(1.-smoothstep(.05,.09,l),(h>.8)?1.-smoothstep(.16,.20,length(f-.5)):0.),0.);}
  if(k==9){vec2 q=u*17.,i=floor(q),f=fract(q)-.5+(vec2(h21(i),h21(i+3.))-.5)*.3;float a=atan(f.y,f.x)+h21(i+8.)*6.,r=length(f);return vec2(step(r,.24+.11*cos(a*5.)),step(r,.075));}
  if(k==10){vec2 q=u*vec2(46.,38.);q.x+=.5*mod(floor(q.y),2.);vec2 f=fract(q)-vec2(.5,.9);float r=length(f*vec2(1.,.9));return vec2(smoothstep(.72,.9,r),smoothstep(.5,.2,r)*.4);}
  if(k==11)return vec2(step(.5,fract(u.y*20.+abs(fract(u.x*10.)-.5)*1.6)),0.);
  if(k==12){vec2 q=mat2(.707,.707,-.707,.707)*u*26.;vec2 f=abs(fract(q)-.5);return vec2(smoothstep(.43,.48,max(f.x,f.y))*.55,.25*(1.-length(f)*1.7));}
  if(k==13){vec2 q=u*24.;q.x+=.5*mod(floor(q.y),2.);vec2 f=(fract(q)-.5)*2.6;f.y-=sqrt(abs(f.x))*.62;return vec2(1.-smoothstep(.62,.68,length(f)),0.);}
  if(k==14)return vec2(smoothstep(.42,.5,abs(fract(u.y*15.+.22*sin(u.x*62.))-.5)*2.-.1),0.);
  if(k==15){float h=fbm2(vec2(u.x*30.,u.y*9.));return vec2(step(u.y*3.1+.0,h*1.15+.02),step(u.y*3.1+.16,h*1.15));}
  if(k==16){vec2 q=u*vec2(15.,9.);vec2 f=abs(fract(q)-.5);return vec2(step(f.x+f.y,.5),0.);}
  if(k==19){vec2 q=u*34.;vec2 r=vec2(1.,1.732),a=mod(q,r)-r*.5,b=mod(q-r*.5,r)-r*.5,g=dot(a,a)<dot(b,b)?a:b;g=abs(g);return vec2(smoothstep(.42,.47,max(g.x,dot(g,vec2(.5,.866)))),0.);}
  if(k==20){vec2 q=u*vec2(20.,30.);q.x+=.5*mod(floor(q.y),2.);vec2 f=fract(q)-vec2(.5,1.);return vec2(smoothstep(.65,.85,length(f*vec2(1.3,.8))),step(abs(f.x),.03)*.5);}
  if(k==21){vec2 q=u*15.,i=floor(q),f=fract(q)-.5+(vec2(h21(i),h21(i+5.))-.5)*.5;float a=h21(i+2.)*6.28;f=mat2(cos(a),sin(a),-sin(a),cos(a))*f;return vec2(step(length(f*vec2(2.1,1.)+vec2(0.,.05*cos(f.x*40.))),.24)*step(.3,h21(i+9.)),0.);}
  if(k==23){vec2 q=u*30.,i=floor(q);vec2 f=fract(q)-.5+(vec2(h21(i),h21(i+3.))-.5)*.4;float r=length(f)+.10*(n2(q*3.)-.5);return vec2(step(.2,r)*step(r,.38)*step(.25,n2(q*2.+3.)),step(r,.2)*-.35);}
  if(k==24){vec2 q=u*vec2(13.,7.),i=floor(q);vec2 f=fract(q)-.5;f.x+=(f.y>0.?.16:-.16)-f.y*.6;return vec2(step(abs(f.x),.15*(1.-abs(f.y)*1.5))*step(.25,h21(i)),0.);}
  if(k==25){vec2 q=u*17.,i=floor(q);vec2 f=fract(q)-.5;float n=min(length((f-vec2(-.1,-.2))*vec2(.8,1.1))-.11,max(abs(f.x+.0)-.025,abs(f.y-.02)-.24));n=min(n,max(abs(f.x-.09)-.1,abs(f.y-.22+f.x*.3)-.045));return vec2(step(n,0.)*step(.35,h21(i)),0.);}
  if(k==26){vec2 q=u*18.,i=floor(q);vec2 f=fract(q)-.5;float a=mod(atan(f.y,f.x),1.0472)-.5236,r=length(f);vec2 g=r*vec2(cos(a),sin(a));return vec2(step(r,.36)*max(step(abs(g.y),.028),step(abs(abs(g.y)-(.26-g.x)*.6),.025)*step(.14,g.x))*step(.3,h21(i)),0.);}
  if(k==27){vec2 q=u*20.;q.x+=.5*mod(floor(q.y),2.);vec2 f=abs(fract(q)-.5);return vec2(step(min(f.x,f.y),.07)*step(max(f.x,f.y),.23),0.);}
  if(k==28){float s=abs(fract(o.y*26.)-.5);return vec2(step(s,.2+.1*smoothstep(.0,.08,abs(o.x)))*step(abs(o.x),.09)*step(1.05,o.y)*step(o.y,1.36)*step(.012,abs(o.x))+step(abs(o.x),.009)*step(1.0,o.y),0.);}
  if(k==29){float n=fbm3(o*20.);return vec2(smoothstep(.055,.02,abs(n-.5)),0.);}
  // Motifs animés de la collection Legends : cycles de plusieurs secondes, jamais de clignotement.
  if(k==30){float n=fbm3(o*vec3(13.,9.,13.)+vec3(0.,1.7,0.)),w=abs(n-.5),f=.5+.5*sin(o.y*9.-uTime*1.1+n*6.);return vec2(smoothstep(.030,.008,w)*(.30+.70*f),0.);}
  if(k==31){vec2 q=u*vec2(46.,46.),i=floor(q),f=fract(q)-.5;float h=h21(i),r=length(f-(vec2(h21(i+3.),h21(i+7.))-.5)*.6),t=.6+.4*sin(uTime*(.7+h)+h*40.);float d=step(.62,h)*smoothstep(.05+.13*fract(h*17.),.02,r)*t;vec2 g=u*17.;vec2 gi=floor(g),gf=fract(g)-.5;float big=step(.70,h21(gi+11.))*max(smoothstep(.022,.0,abs(gf.x)*(1.+abs(gf.y)*0.)+abs(gf.x*gf.y)*6.)*smoothstep(.34,.05,abs(gf.y)),smoothstep(.022,.0,abs(gf.y)+abs(gf.x*gf.y)*6.)*smoothstep(.34,.05,abs(gf.x)));return vec2(max(d,big*(.65+.35*sin(uTime*.9+h21(gi)*20.))),0.);}
  if(k==32){vec2 q=u*vec2(26.,11.);float i=floor(q.x),h=h11(i*1.7),x=abs(fract(q.x)-.5+.16*sign(sin(q.y*3.+h*20.)));float l=smoothstep(.085,.045,x)*step(.45,h),p=smoothstep(.72,1.,fract(q.y*.22+uTime*.16+h*7.));return vec2(l*(.16+.84*p),0.);}
  if(k==33){vec2 q=u*30.,i=floor(q),f=fract(q);float a=9.,b=9.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 c=vec2(float(x),float(y));float d=length(c+vec2(h21(i+c),h21(i+c+19.))-f);if(d<a){b=a;a=d;}else b=min(b,d);}float e=smoothstep(.10,.02,b-a);return vec2(e*.55,.35*(b-a)-.1);}
  if(k==34){float n=fbm3(o*vec3(10.,7.5,10.)-vec3(0.,uTime*.035,0.)),w=abs(n-.5),f=smoothstep(.42,.60,n3(o*5.+3.))*(.62+.30*sin(uTime*.8+o.y*7.+o.x*5.));return vec2(smoothstep(.030,.007,w)*f,-.25*smoothstep(.10,.03,w));}
  // Gravure : rinceaux en miroir, tige ondulée et volutes, coupés dans la plaque. x : trait creusé.
  if(k==36){vec2 q=vec2(abs(mod(u.x+.050,.100)-.050)-.021,u.y);float H=.040,i=floor(q.y/H),s=mod(i,2.)*2.-1.;vec2 p=vec2((q.x-s*.0045)*s,q.y-(i+.5)*H);float r=length(p),th=atan(p.y,p.x)/6.2832,w=.00060+.00035*smoothstep(.002,.012,r),fw=fwidth(q.x)+fwidth(q.y);float sp=(abs(fract(r/.0062-th)-.5)*.0062);float g=smoothstep(w+fw,w-fw*.3,.0031-sp)*step(r,.0145);float st=abs(q.x+.0145*cos(3.1416*q.y/H));g=max(g,smoothstep(.0008+fw,.0008-fw*.3,st)*step(.0125,r));float b=abs(q.x+.021);g=max(g,smoothstep(.0007+fw,.0007-fw*.3,abs(b-.0030)));float far=1.-smoothstep(.0009,.0030,fw);return vec2(g*far*mix(.62,1.,far),smoothstep(.018,.010,r)*far);}
  return vec2(0.);
}`;

// Matière : reflet dur, reflet large, liseré, dureté de l'ombre, teinte d'ombre.
const CLOTH = /* glsl */`
const vec4 MK[16]=vec4[16](vec4(.10,.90,.55,.5),vec4(.02,.80,.5,.48),vec4(.03,.8,.5,.48),vec4(.42,.90,.8,.5),vec4(.5,.93,1.3,.52),vec4(.62,.955,1.4,.52),vec4(.42,.78,1.,.5),vec4(.05,.85,.6,.48),vec4(.02,.8,.6,.47),vec4(.05,.85,.5,.48),vec4(.36,.92,.9,.5),vec4(1.3,.88,1.5,.52),vec4(.8,.85,1.6,.5),vec4(0.),vec4(.0,.8,1.9,.5),vec4(.0,.8,1.5,.46));
`;
// Au poste de tir (uFold.x = 1), capes et pièces dorsales se replient : elles ne passent plus sous le réticule. uFold.y : taille.
// uFold.zw : cuisse droite et gauche levées (0 debout, 1 assise). Une jupe se serre alors sur les cuisses au lieu de s'ouvrir en corolle ; -aEdge.w dit de quelle part de son tour. Assise, l'étoffe tombe aussi entre les genoux et ferme l'ouverture.
const FOLD = `if(aEdge.w<0.){float S=uFold.y;vec2 c=vec2(0.,-.008*S);transformed.xz=c+(transformed.xz-c)*(1.+aEdge.w*mix(uFold.z,uFold.w,smoothstep(-.075,.075,transformed.x/S)));vec3 p=transformed/S;transformed.z-=.13*S*exp(-p.x*p.x/.0036)*smoothstep(0.,.05,p.z)*smoothstep(.93,.75,p.y)*smoothstep(.3,.5,p.y)*min(uFold.z,uFold.w);}{float fr=fract(aMat.w+.01),fc=floor(fr*4.),k=uFold.x,s=uFold.y;if(fr>.09&&fr<.2){float d=max(0.,.99*s-transformed.y)/s;transformed.xz*=1.-k*(.08*smoothstep(0.,.10,d)+.24*d);transformed.y+=d*s*.20*k;}else if(fc>2.5){float d=max(0.,1.30*s-transformed.y);transformed.y+=d*.58*k;transformed.x*=1.-.26*k*smoothstep(0.,.35,d);}else if(fc>1.5){vec3 c=vec3(0.,1.40,-.16)*s;transformed=(transformed-c)*(1.-.52*k)+c;transformed.y-=.17*k*s;}}`;
// Plis d'une étoffe portée : ils partent d'un point qui tire ou qui se plie. x : 0 au creux, 1 sur la crête ; y : force. uFlex : coudes et genoux pliés, droite puis gauche.
const PLIS = /* glsl */`uniform vec4 uFlex;float pli(float x){float s=sin(x);return sqrt(s*s+.02);}
vec2 plis(vec3 p,float U,bool arm,float n){
  float s=p.x<0.?0.:1.,y=p.y,ax=abs(p.x);vec4 c,r;
  if(arm){float f=p.z+.016,K=(ax-.152)*.752+(y-1.366)*.659,d=U-.272,b=mix(uFlex.x,uFlex.y,s),q=atan(f,K),w=exp(-pow((U-.385)/.062,2.))+.55*exp(-pow((U-.165)/.05,2.));
    c=vec4(exp(-d*d/.0062)*(.22+.95*b)*smoothstep(-.035,.02,f),.9*exp(-pow((U-.475)/.04,2.)),.2+.5*w+.25*b*smoothstep(.0,-.03,f)*exp(-d*d/.02),.75*exp(-pow((U-.04)/.05,2.))*smoothstep(.015,-.03,K));
    r=vec4(pli(atan(d,.055-f)*5.+n*1.6),pli(U*125.+f*22.+n*3.),mix(pli(U*31.+f*36.+K*22.+n*2.6),pli(q*2.+U*52.*(s*2.-1.)+n*1.8),min(1.,w*1.4)),pli(f*70.-U*45.+n*1.5));
  }else if(y<.95){float d=y-.49,b=mix(uFlex.z,uFlex.w,s),dx=ax-.079;
    c=vec4(exp(-d*d/.0075)*(.25+.9*b)*smoothstep(.035,-.02,p.z),.62*exp(-pow((y-.155)/.055,2.)),.15+.2*b,.55*exp(-pow((y-.845)/.05,2.))*smoothstep(.022,.065,ax)*smoothstep(.15,.10,ax));
    r=vec4(pli(atan(d,.065+p.z)*5.+n*1.6),pli(y*88.+p.z*42.+dx*26.+n*5.),pli(y*19.+dx*30.*(p.z>0.?1.:-1.)+n*5.),pli(y*70.-ax*(p.z>0.?62.:-34.)+n*2.2));
  }else{vec2 v=vec2(.145-ax,y-1.315);float sg=p.z>0.?1.:-1.;
    c=vec4(.9*exp(-pow((y-1.05)/.055,2.)),.5*exp(-dot(v,v)/.0085)*smoothstep(.0004,.0035,dot(v,v)),.17,.28*smoothstep(0.,-.03,p.z)*exp(-pow((y-1.2)/.09,2.)));
    r=vec4(pli(y*92.+ax*34.*sg+n*2.6),pli(atan(v.y,v.x+.015)*6.+n*1.5),pli(ax*44.+y*15.+n*2.6),pli(y*40.-ax*46.+n*2.));
  }
  float e=c.x+c.y+c.z+c.w;return vec2(dot(c,r)/e,e);
}`;
export function clothMaterial(colors, state) {
  const m = new T.MeshToonMaterial({ side: T.DoubleSide });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, G, { uCol: { value: colors }, uSway: { value: state.cloth }, uWear: state.wear, uGlow: state.glow, uFold: state.fold, uFlex: state.flex, uSkin2: state.skinShade });
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nattribute vec3 aRest;attribute vec4 aMat,aEdge;attribute vec2 aSway,aUv;uniform vec4 uSway;uniform vec4 uFold;uniform float uTime;varying vec3 vR,vW;varying vec4 vM,vE;varying vec2 vT;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\nvR=aRest;vM=aMat;vE=aEdge;vT=aUv;${FOLD}`)
      .replace('#include <skinning_vertex>', `#include <skinning_vertex>\n{float q=aSway.x;transformed.x+=uSway.x*q+sin(uTime*2.1+aSway.y)*.02*q*uSway.w;transformed.z+=uSway.z*q+cos(uTime*1.7+aSway.y*1.33333)*.02*q*uSway.w;transformed.y+=(abs(uSway.x)*.25+uSway.y)*q;}`)
      .replace('#include <project_vertex>', '#include <project_vertex>\nvW=(modelMatrix*vec4(transformed,1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vR,vW;varying vec4 vM,vE;varying vec2 vT;uniform vec3 uCol[12];uniform vec3 uSkin2;uniform float uTime,uWet,uWear,uGlow;uniform vec4 uFold;float gGrav=0.;${NOISE}${FOG}${ENV}${CLOTH}${PATTERN}${PLIS}int gM;bool gLoose=false;float gNeck=0.;/* raccord au visage : en haut du cou, la peau du corps s'éclaire exactement comme celle de la tête */vec4 gK;float gSheen,gEmit,gAo=1.;`)
      .replace('#include <lights_toon_pars_fragment>', 'varying vec3 vViewPosition;' + LIT)
      .replace('#include <color_fragment>', `#include <color_fragment>
        int slot=int(vM.x+.5);gLoose=fract(vM.w+.01)>.1;gM=int(vM.y+.5);int pat=int(vM.z+.5);gK=MK[gM];gSheen=1.;gEmit=0.;
        vec3 col=uCol[slot];float ed=vE.x,sc2=step(1.5,vE.w);gAo=clamp(vE.w-2.*sc2,0.,1.);gAo=1.-gAo*gAo*(3.-2.*gAo)*(gM==0?.5:.9);
        vec2 pu=vT.x>-50.?vT:vec2(abs(vR.z)>.0?atan(vR.x,vR.z+.02)*.105:vR.x,vR.y);
        if(pat==22){float h=vR.y*9.+vR.x*2.;col=mix(col,.55+.45*cos(6.283*(h+vec3(0.,.33,.67))),.8);}
        else if(pat==35){float h=dot(normalize(vViewPosition),normalize(vNormal))*.9+vR.y*1.3+.25*n3(vR*9.)+uTime*.02;col=mix(col,col*.55+.52*(.62+.38*cos(6.283*(h+vec3(0.,.22,.45)))),.55);col.g=max(col.g,min(col.r,col.b)*.97);}
        else if(pat==36){vec2 pt=pattern(pat,vR,pu);gGrav=pt.x;col*=1.-.10*pt.y;col=mix(col,uCol[2]*.62,pt.x*.80);}
        else if(pat>=30){vec2 pt=pattern(pat,vR,pu);pt.x*=1.-.45*uFold.x;col*=1.+pt.y*.5;if(pat==33){col=mix(col,uCol[4],pt.x);gSheen=1.+pt.x;}else{col=mix(col,uCol[5],clamp(pt.x,0.,1.));gEmit=clamp(pt.x,0.,1.)*.85*(1.-.45*uFold.x);}}
        else if(pat==18)col=mix(uCol[4],col,smoothstep(-.02,.0,vT.x>-50.?.45-vT.y:vR.y-1.02));
        else if(pat>0){vec2 pt=pattern(pat,vR,pu);col=mix(col,uCol[pat==5||pat==12?(pat==5?7:4):4],clamp(pt.x,0.,1.));col*=1.+pt.y*.5;}
        // Grain propre à chaque matière, visible de près seulement.
        float near=1.-smoothstep(.6,2.6,vViewPosition.z);
        if(gM==2){/* délavé : la chaîne chinée, les cuisses et les genoux plus clairs, l'indigo gardé dans les creux */float sl=n3(vec3((vT.x>-50.?vT.x:atan(vR.x,vR.z+.02)*.105)*620.,vR.y*26.,3.))-.5,wo=smoothstep(.035,.09,vR.z)*(exp(-pow((vR.y-.68)/.13,2.))+.8*exp(-pow((vR.y-.49)/.05,2.)))*step(abs(vR.x),.17);col*=(.93+.14*fbm3(vR*14.))*(1.+.16*sl*(1.-smoothstep(1.2,3.4,vViewPosition.z)));col=mix(col,col*1.35+.02,wo*(.30+.25*fbm3(vR*9.)));}
        else if(gM==3)col*=.90+.17*n3(vR*vec3(38.,30.,38.));
        else if(gM==7){vec2 q=pu*52.;vec2 f=fract(q)-.5;float r=length(f),a=atan(f.y,f.x);float l=step(abs(r-.33-.07*cos(a*6.)),.055)+step(r,.12)+ln(q.x,.05)*.6+ln(q.y,.05)*.6;col=mix(col*.66,col*1.18+.03,clamp(l,0.,1.));}
        else if(gM==15)col*=.78+.44*n3(vR*vec3(150.,60.,150.));
        else if(gM==12){float h=dot(normalize(vViewPosition),normalize(vNormal))*.35+vR.y*1.9+vR.x*.9+vR.z*.5;col=mix(col,.6+.4*cos(6.283*(h+vec3(0.,.33,.67))),.55);}
        // Bordure, couture, ourlet.
        if(vE.y>0.&&ed<vE.y){col=uCol[int(vM.w+.01)];if(gM==7||sc2>.5){float sc=.5+.5*cos(pu.x*420.);col*=ed<vE.y*.45*sc?.62:1.;}col*=mix(.62,1.,smoothstep(0.,.0011,vE.y-ed));}
        if(vE.z>0.&&ed>0.){float st=vE.y+.0042;float dash=step(.35,fract((abs(dFdx(ed))>abs(dFdy(ed))?vR.y:abs(vR.x)<.19&&vR.y<1.36?atan(vR.x,vR.z+.02)*.14:vR.x+vR.z)*190.));float l=1.-smoothstep(.0,.0008,abs(ed-st)-.0004);col*=1.-l*dash*.42*vE.z*(1.-smoothstep(1.2,3.6,vViewPosition.z));}
        if(ed>0.&&ed<.0016&&gM!=0)col*=.72;
        if(uWear>.01&&gM!=0&&gM!=13){float d=fbm3(vR*7.+3.),sc=smoothstep(.985,.995,n3(vec3(vR.x*30.+vR.y*160.,vR.y*22.-vR.x*70.,vR.z*28.))+.25*n3(vR*9.)-.06*(4.-uWear));
          col=mix(col,col*.42+vec3(.085,.074,.062),smoothstep(.62-.09*uWear,.85-.07*uWear,d+max(0.,.35-vR.y)*.5)*min(.62,uWear*.18));col=mix(col,col*1.5+.08,sc*step(1.5,uWear)*.6);
          if(gM==10||gM==11){vec3 q=vR*13.;float c1=abs(n3(q)-.5),c2=abs(n3(q*1.9+4.)-.5);col*=1.-.72*step(2.5,uWear)*smoothstep(.022,.006,c1)*step(.5,n3(vR*5.+2.));if(uWear>3.5)col*=1.-.72*smoothstep(.02,.004,c2);}gSheen*=1.-.13*uWear;}
        if(gM==13)gEmit=1.;
        // Cuir et métal : l'arête se patine, plus claire, le creux s'encrasse.
        if(gM==3&&ed>0.)col=mix(col,col*1.45+.035,smoothstep(.0055,.0018,ed)*(.35+.65*n3(vR*90.)));
        if((gM==11||gM==10)&&ed>0.){float nk=n3(vR*62.)*.65+n3(vR*170.)*.35;col*=1.-.30*smoothstep(.030,.007,ed)*smoothstep(.30,.72,n3(vR*26.));col=mix(col,col*1.9+vec3(.10,.095,.085),smoothstep(.0072,.0010,ed+.0085*(nk-.42))*.75);}
        if(gM==11){col*=.80+.32*n3(vR*vec3(34.,6.,34.));col=mix(col,col*1.5+.05,smoothstep(.985,.998,n3(vec3(vR.x*26.+vR.y*140.,vR.y*20.-vR.x*60.,vR.z*26.))+.12*n3(vR*8.))*near*.6);}
        
        float w=uWet;if(gM==1||gM==2||gM==6||gM==7||gM==8||gM==9||gM==14)col*=1.-.30*w;else if(gM!=0&&gM!=13)gSheen*=1.+.5*w;
        if(gM==0){gNeck=step(abs(vR.x),.1)*smoothstep(1.405,1.44,vR.y);gAo=mix(gAo,1.,gNeck);gSheen=(.4+w*2.2)*(1.-gNeck);if(vR.y>1.36&&abs(vR.x)<.1)col*=mix(vec3(1.),uSkin2,.85*mix(.72,1.,smoothstep(-.05,-.01,vR.z))*smoothstep(1.408,1.428,vR.y-.16*abs(vR.x)+.22*(vR.z-.02)));}col+=vec3(.013,.012,.016)*(1.-smoothstep(.0,.06,dot(col,vec3(.3,.6,.1))));diffuseColor.rgb=max(vec3(0.),mix(vec3(dot(col,vec3(.3,.6,.1))),col,.97));`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        if(gM!=0&&gM!=13){
          float U=(abs(vR.x)-.152)*.659-(vR.y-1.366)*.752,arm=step(.17,abs(vR.x))*step(.9,vR.y),far=1.-smoothstep(7.,18.,vViewPosition.z),px=length(fwidth(vR))*.62,h=0.;bool soft0=gM!=10&&gM!=11;float w=1.,e=0.,soft=0.;
          if(soft0&&!gLoose){vec2 pk=plis(vR,U,arm>.5,n3(vR*vec3(8.,6.,8.)+vec3(3.,0.,step(0.,vR.x)*5.))-.5);w=pk.x;e=pk.y;soft=gM==1||gM==9||gM==14?1.:gM==2?.9:gM==3?(vR.y<.45&&arm<.5?.5:.8):gM==6?.75:gM==8||gM==15?.4:.28;h=w*e*soft*.0068*far;}
          else if(soft0){e=arm>.5?.30+1.1*exp(-pow((U-.27)/.085,2.))+.55*exp(-pow((U-.47)/.05,2.))+.22*exp(-pow((U-.02)/.06,2.)):vR.y<.95?.22+exp(-pow((vR.y-.49)/.08,2.))+.7*exp(-pow((vR.y-.17)/.07,2.))+.75*exp(-pow((vR.y-.83)/.07,2.)):.16+.8*exp(-pow((vR.y-1.05)/.075,2.));
          if(gLoose&&arm<.5)e*=.45;vec3 q=gLoose&&arm<.5?vec3(atan(vR.x,vR.z+.02)*5.5,vR.y*1.6,1.):arm>.5?vec3(U*21.,vR.z*7.+vR.x*2.,vR.y*3.):vec3(vR.y*19.+abs(vR.x)*8.,vR.x*7.,vR.z*7.);w=n3(q)*.65+n3(q*vec3(2.1,1.6,1.6)+7.)*.35;w=max(0.,1.06-sqrt((w*2.-1.)*(w*2.-1.)+.02));w*=w;/* crête arrondie : l'arête vive dessinait une fausse couture */
          soft=gM==1||gM==9||gM==14?1.:gM==2||gM==3?.85:gM==6?.8:gM==8||gM==15?.45:.3;h=w*e*soft*.0125*far;}
          // Ourlet rabattu : une marche à un centimètre du bord, l'étoffe montre son épaisseur.
          if((gM==1||gM==2||gM==3||gM==9||gM==6||gM==14)&&ed>.0005&&ed<.03)h+=.0011*(1.-smoothstep(max(.0105,vE.y+.002),max(.0125,vE.y+.004),ed))*(1.-smoothstep(.0015,.004,px));
          // Relief propre à la matière : il s'efface avant de devenir plus fin que le point d'écran.
          vec2 s2=vT.x>-50.?vT:vec2(atan(vR.x,vR.z+.02)*.105,vR.y);float ink=0.;
          #define VU(f) (1.-smoothstep(.16,.42,px*(f)))
          if(gM==1||gM==14)ink=.5-.5*sin(s2.x*3100.)*sin(s2.y*3100.),h+=ink*.00012*VU(500.);
          else if(gM==2){/* sergé d'un millimètre et demi, fil irrégulier : de loin il ne reste que le chiné de la chaîne */float n=n3(vR*70.);ink=(.5+.5*sin((s2.x+s2.y)*4200.+n*2.6))*(.55+.6*n);h+=ink*.00012*VU(670.);ink*=VU(670.);}
          else if(gM==3){float a1=n3(vR*175.),a2=n3(vR*330.+5.);h+=a1*.00042*VU(140.)+a2*.00020*VU(260.);ink=.55*smoothstep(.36,.22,a1)*VU(140.);}
          else if(gM==8){float r=abs(sin(s2.x*330.)),v=.5+.5*sin(s2.y*620.+abs(fract(s2.x*105.)-.5)*5.);h+=(r*.0010+v*.0004)*VU(105.);ink=(1.-r)*VU(105.);}
          else if(gM==9){vec2 g=abs(fract(s2*150.)-.5);ink=smoothstep(.34,.48,max(g.x,g.y))*VU(150.)*.42;h+=ink*.00016;}
          else if(gM==15){h+=n3(vR*vec3(120.,34.,120.))*.0050*VU(60.)+n3(vR*vec3(34.,16.,34.))*.007;}
          else if(gM==6)h+=n3(vec3(s2.x*24.,s2.y*3.2,2.))*.0032*far;
          if(gM==11)h+=n3(vR*19.)*.0011*VU(20.)+n3(vR*47.)*.00030*VU(50.);if(gGrav>0.)h-=gGrav*.00075*VU(170.);
          diffuseColor.rgb*=1.-.26*ink*(gM==1||gM==14?0.:1.);
          // Coutures d'assemblage : côtés, découpes du buste, dessous de manche, jambe. Un sillon et, sur l'épais, deux rangs de points.
          if((soft0&&gM!=4&&gM!=7&&gM!=8&&gM!=15||gM==10)&&vT.x<-50.&&ed>.0005&&vR.y<1.385||arm>.5&&ed>.0005&&(gM==1||gM==2||gM==3||gM==5||gM==9||gM==14)){
            float x=abs(vR.x),d=gLoose&&arm<.5?abs(vR.z+.008)+step(x,.085):arm>.5?abs(vR.z+.016+.010*sin(U*9.))+step(-.02,(x-.152)*.752+(vR.y-1.366)*.659)*.2:vR.y>.96?min(abs(x-.066-.020*cos((vR.y-1.08)*11.)),abs(vR.z+.008)+step(x,.085)):abs(vR.z+.004)+step(x,.10);
            if(arm<.5&&gM!=10&&vR.y>1.2&&vR.z<-.01)d=min(d,abs(vR.y-1.322-.10*vR.x*vR.x*8.));/* empiècement du dos */float sv=1.-smoothstep(.0045,.0095,px),gr=exp(-pow(d/max(.0016,px*.62),2.))*sv;h-=gr*.0011;diffuseColor.rgb*=1.-.42*gr;
            if(gM==2||gM==3||gM==9||gM==1){float row=exp(-pow((d-.0046)/.0007,2.))*step(.38,fract((arm>.5?U:vR.y)*150.))*VU(210.);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*1.55+.05,row*.55);h+=row*.0004;}
          }
          vec3 p=-vViewPosition,a=dFdx(p),b=dFdy(p),r1=cross(b,normal),r2=cross(normal,a);float det=dot(a,r1);vec3 g=sign(det)*(dFdx(h)*r1+dFdy(h)*r2);normal=normalize(abs(det)*normal-clamp(g,-abs(det)*.55,abs(det)*.55));
          diffuseColor.rgb*=1.-.40*smoothstep(.60,.12,w)*min(1.,e*1.15)*soft*far+.12*smoothstep(.7,1.,w)*min(1.,e)*soft;
          // Modelé peint : au poste, la lumière vient de face et le dos reste à plat. Dessous de bras, flancs, gouttière du dos, creux du genou et entre-jambes gardent leur ombre, le haut des formes prend la clarté.
          if(!gLoose&&soft0){float ax=abs(vR.x),y=vR.y,o;
            if(arm>.5){float K=(ax-.152)*.752+(y-1.366)*.659;o=.30*smoothstep(.012,-.032,K)-.13*smoothstep(.008,.034,K)+.10*smoothstep(.20,.27,U)*smoothstep(.36,.28,U);}
            else if(y>.95)o=.30*smoothstep(.085,.135,ax)*smoothstep(1.36,1.26,y)+.20*exp(-ax*ax/.00042)*step(vR.z,0.)*smoothstep(1.37,1.28,y)+.16*exp(-pow((y-1.205-ax*.25)/.022,2.))*smoothstep(.025,.05,ax)*step(vR.z,0.)-.15*smoothstep(1.27,1.37,y);
            else o=.26*smoothstep(.055,.02,ax)*smoothstep(.84,.76,y)+.22*exp(-pow((y-.485)/.04,2.))*smoothstep(.01,-.03,vR.z)+.16*smoothstep(.10,.14,ax)*smoothstep(.95,.85,y)*smoothstep(.55,.70,y)+.14*exp(-pow((y-.792)/.02,2.))*step(vR.z,-.01)-.08*smoothstep(.55,.66,y)*smoothstep(.80,.70,y);
            diffuseColor.rgb*=1.-o*.85;}}`)
      .replace('#include <lights_toon_fragment>', `ToonMaterial material;material.diffuseColor=diffuseColor.rgb;material.edge=gK.w;if(gM==0){gSoft=mix(.075,.060,gNeck);material.edge=mix(material.edge,.44,gNeck);gThin=${FINGER}*(1.-gNeck);}else if(gM==14||gM==15||gM==6)gSoft=.055;if(gM==1||gM==14||gM==9)gSoft=max(gSoft,.050+.10*smoothstep(.10,.015,dot(diffuseColor.rgb,vec3(.3,.6,.1))));/* maille sombre : le grain hachait la limite de l'ombre en marches */material.shade=gM==0?uSkin2*mix(vec3(1.06,1.2,1.2),vec3(1.),gNeck):gM==11?vec3(.34,.36,.46):gM==5||gM==4?vec3(.40,.38,.50):vec3(.52,.53,.63);`)
      .replace('#include <opaque_fragment>', `
        float rimK=mix(gK.z*.55,.32,gNeck)*(gl_FrontFacing?1.:.25)*(1.-.85*smoothstep(.22,.75,length(fwidth(normal))));{float fr=fract(vM.w+.01);if(fr>.09&&fr<.2||fr>.7)rimK*=1.-.92*uFold.x;}/* pli plus fin qu'un point d'écran : pas de liseré en pointillés */${RIM}
        vec3 Hv=normalize(V+mix(sunV,vec3(0.,.8,.6),.55)),H2=normalize(V+vec3(.45,.5,.3));float hs=max(dot(normal,Hv),0.),h2=max(dot(normal,H2),0.);
        vec3 sl=gSun*.8+.08;if(gM==0)${SKIN}float hard=gM==11?smoothstep(.80,.84,hs)+.22*smoothstep(.62,.64,hs)*smoothstep(.72,.70,hs):gM==6?smoothstep(.60,.95,hs)*.9:smoothstep(gK.y,gK.y+.025,hs)+.45*smoothstep(gK.y+.02,gK.y+.04,h2);
        if(gM==3||gM==4)hard=.55*smoothstep(gK.y-.16,1.,hs)+.45*smoothstep(gK.y+.055,gK.y+.075,hs);
        if(gM==4||gM==5)hard+=.5*smoothstep(.30,.34,1.-ndv)*smoothstep(.52,.48,1.-ndv)*smoothstep(-.1,.3,normal.y);
        outgoingLight+=hard*gK.x*gSheen*sl*(gM==11?diffuseColor.rgb*1.5+.1:gM==0?vec3(.35,.30,.28):gM==6?diffuseColor.rgb*1.1+.06:diffuseColor.rgb*.5+.33);
        // Métal poli, laque et vernis : ils renvoient le décor. Le cuir garde un lustre large, le satin un éclat étiré dans le fil.
        {vec3 Rw=normalize((vec4(reflect(-V,normal),0.)*viewMatrix).xyz);float F=pow(1.-ndv,4.);vec3 et=envTint();float ex=gK.x>0.?gSheen/(1.+.0*gK.x):1.;
        if(gM==11){float br=.10*(n2(vec2(vR.y*150.,abs(vR.x)*9.))-.5);Rw.y+=br*.55;float en=envSteel(Rw.y*.85+.16*wN.y+.05*(n3(vR*8.)-.5));vec3 mt=(diffuseColor.rgb*1.05+.035)*et*en*sl*1.85*mix(.45,1.,gAo);outgoingLight=mix(outgoingLight,mt,.86)+F*et*sl*.55*gAo;}
        else if(gM==10){float en=envLum(Rw,.10);outgoingLight+=et*sl*en*(.075+.62*F)*gAo*ex;}
        else if(gM==4||gM==5){float en=envLum(Rw,.05);outgoingLight+=et*sl*en*(.085+.80*F)*gAo*ex;}
        else if(gM==3){float en=envLum(Rw,.55);outgoingLight+=(et*.6+diffuseColor.rgb)*sl*en*(.05+.34*F)*gAo*ex;}
        else if(gM==6){vec3 wT=normalize(vec3(-wN.z,0.,wN.x)+1e-4),Hw=normalize((vec4(normalize(V+gSunDir),0.)*viewMatrix).xyz);float th=dot(wT,Hw),an=pow(max(0.,1.-th*th),26.)*smoothstep(-.1,.6,dot(wN,Hw));outgoingLight+=(diffuseColor.rgb*.75+.05)*sl*an*.50*gAo;}
        else if(gM==1||gM==9||gM==2)outgoingLight+=diffuseColor.rgb*sl*F*.55*gAo;}
        if(gM==14)outgoingLight+=diffuseColor.rgb*pow(1.-ndv,2.2)*.7*(sl+.2);
        outgoingLight=mix(outgoingLight,diffuseColor.rgb*mix(1.1+uGlow,.85,uFold.x),gEmit);if(uFold.x>0.){float l=dot(outgoingLight,vec3(.3,.59,.11)),x=max(0.,l-.10);outgoingLight*=mix(1.,(min(l,.10)+x/(1.+7.*x))/max(l,1e-3),uFold.x);}/* aucune plaque polie ne brille plus fort que les menaces */
        ${OUT}`)
      .replace('#include <fog_fragment>', '');
  };
  m.customProgramCacheKey = () => 'pilote-tissu'; return m;
}
// Épaisseur du trait : fine de près, au moins un point plein à l'écran de loin, sinon il se casse en petites dents. e : taille d'un point à cette distance.
const LINE = 'float e=d*uPx,far=smoothstep(.0012,.0035,e),lw=clamp(e*mix(.55,1.05,far),.0005,.014);';
export function clothLine(colors, state) {
  const m = new T.MeshBasicMaterial({ side: T.BackSide });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, G, { uCol: { value: colors }, uSway: { value: state.cloth }, uFold: state.fold, uPx: state.px });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aMat,aEdge;attribute vec2 aSway;uniform float uPx;uniform vec4 uFold;uniform vec4 uSway;uniform float uTime;varying vec2 vM;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>\n${FOLD}`).replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nvM=aMat.xy;').replace('#include <project_vertex>', '#include <project_vertex>\nmvPosition.xyz*=1.-.008/mvPosition.z;gl_Position=projectionMatrix*mvPosition;') /* recul de 8 mm : le trait allégé ne perce jamais la tenue */.replace('#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )', '#if 1')
      .replace('#include <skinning_vertex>', `#include <skinning_vertex>\n{float q=aSway.x;transformed.x+=uSway.x*q+sin(uTime*2.1+aSway.y)*.02*q*uSway.w;transformed.z+=uSway.z*q+cos(uTime*1.7+aSway.y*1.33333)*.02*q*uSway.w;transformed.y+=(abs(uSway.x)*.25+uSway.y)*q;}
        {float d=-(modelViewMatrix*vec4(transformed,1.)).z;${LINE}transformed+=normalize(objectNormal)*lw*mix(.7+.6*abs(sin(dot(position,vec3(9.,7.,11.)))),1.,far)*(vM.y>12.5&&vM.y<13.5?0.:vM.y>10.5&&vM.y<11.5?mix(1.,.55,far):1.);}`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vM;uniform vec3 uCol[12];').replace('#include <color_fragment>', '#include <color_fragment>\n{vec3 c=uCol[int(vM.x+.5)];diffuseColor.rgb=vM.y<.5?c*vec3(.27,.14,.13):c*(.09+.15*c)+vec3(.006,.004,.008);}');
  };
  m.customProgramCacheKey = () => 'pilote-trait'; return m;
}
// Ombre portée : même repli que l'image.
export function clothDepth(state) {
  const m = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking });
  m.onBeforeCompile = s => { s.uniforms.uFold = state.fold; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aMat,aEdge;uniform vec4 uFold;').replace('#include <begin_vertex>', `#include <begin_vertex>\n${FOLD}`); };
  m.customProgramCacheKey = () => 'pilote-ombre'; return m;
}
export function faceMaterial(u, state) {
  const m = new T.MeshToonMaterial();
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, G, u, { uSkin2: state.skinShade });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aRef;varying vec3 vR,vW,vNo;varying vec4 vF;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvR=vec3(position.x,aRef.x,position.z);vF=aRef;vNo=normal;').replace('#include <project_vertex>', '#include <project_vertex>\nvW=(modelMatrix*vec4(transformed,1.)).xyz;')
      // Éclairage du visage : normales adoucies, pour une ombre nette sans taches.
      .replace('#include <defaultnormal_vertex>', '{float nb=smoothstep(1.475,1.455,aRef.x);objectNormal=normalize(vec3(objectNormal.x,mix(objectNormal.y,.08,nb),objectNormal.z)+vec3(0.,0.,1e-5));/* bas du cou : la tête rentre sous le buste, sa normale garde la verticale pour que la teinte se raccorde */}{vec3 r=normalize(vec3(position.x*1.05,(position.y-1.565)*.42,position.z+.02));float f=smoothstep(.0,.05,position.z)*smoothstep(1.462,1.475,position.y);objectNormal=normalize(mix(objectNormal,r,f*.93));}\n#include <defaultnormal_vertex>');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nuniform mat3 normalMatrix;varying vec3 vR,vNo;varying vec4 vF;uniform float uTime,uWet;uniform vec3 uSkin,uSkin2,uTint;uniform vec4 uBang,uMark;${NOISE}${FOG}${FACE}float gLit,gAo=1.;`)
      .replace('#include <lights_toon_pars_fragment>', 'varying vec3 vViewPosition;' + LIT)
      .replace('#include <color_fragment>', `#include <color_fragment>
        gLit=0.;vec3 col=uSkin;if(vF.z<.001&&vR.z>.012&&vF.y>.15)col=mix(uSkin,face(vR,uSkin,gLit),smoothstep(.012,.03,vR.z));
        // Pavillon : conque et gouttière de l'hélix dans l'ombre, lobe plus chaud.
        if(vF.z>.001){float r=vF.z,a=vF.w*6.2832,sa=sin(a),ca=cos(a);vec2 e=vec2(ca,sa)*r;col*=vec3(.99,.90,.88);
          float hx=exp(-pow((r-.73)/.075,2.))*smoothstep(-.62,.15,sa+.25*ca),an=exp(-pow((length((e-vec2(.02,-.02))*vec2(1.15,.86))-.50)/.07,2.))*smoothstep(-.5,.3,sa-.3*ca);
          float cq=smoothstep(.40,.16,length((e-vec2(.12,-.16))*vec2(1.2,.95))),tr=smoothstep(.17,.10,length(e-vec2(.47,-.12)));
          col=mix(col,col*uSkin2*.90,clamp(hx*.85+cq*.95*(1.-tr),0.,1.));col+=an*vec3(.055,.045,.04)+smoothstep(.80,.93,r)*vec3(.03,.02,.018);col*=mix(vec3(1.),vec3(1.05,.93,.92),smoothstep(-.35,-.8,e.y));}
        if(uMark.x>.5&&uMark.x<1.5&&vR.z>.02){vec2 mp=vec2(vR.x,vR.y-1.5)*1000.-uMark.yz;col=mix(col,vec3(.16,.07,.06),aa(length(mp)-uMark.w));}
        if(uMark.x>1.5&&uMark.x<2.5&&vR.z>.02){vec2 mp=vec2(vR.x,vR.y-1.5)*1000.;float f=0.;for(int i=0;i<16;i++){vec2 c=vec2(h11(float(i)*3.1)*56.-28.,34.+h11(float(i)*7.7)*13.);f=max(f,aa(length(mp-c)-.42-h11(float(i))*.3));}col=mix(col,col*vec3(.72,.50,.42),f*.8);}
        if(uMark.x>2.5&&vR.z>-.03){vec2 mp=vec2(abs(vR.x),vR.y-1.5)*1000.;float l=min(seg(mp,vec2(62.,60.),vec2(56.,34.),.35,.35),seg(mp,vec2(56.,34.),vec2(40.,16.),.35,.35));l=min(l,seg(mp,vec2(0.,8.-24.),vec2(0.,-34.),.3,.3));col=mix(col,vec3(.42,.55,.66),aa(l));float dt=length(mp-vec2(56.,34.))-1.5;if(dt<0.){col=vec3(.25,.75,1.)*1.4;gLit=1.;}}
        // Naissance des cheveux : sous la lisière, la peau prend peu à peu la teinte des racines, brin par brin.
        if(vF.z<.001&&uBang.y<89.){vec3 hd=vec3(vR.x/.0795,(vR.y-1.584)/.1165,(vR.z+.004)/(vR.z>0.?.0935:.1025));float az=atan(hd.x,hd.z)*57.3,aa1=abs(az),lo=aa1<38.?uBang.y:aa1<62.?mix(uBang.y,11.,smoothstep(38.,62.,aa1)):aa1<76.?mix(11.,-10.,smoothstep(62.,76.,aa1)):90.,q=atan(hd.y,length(hd.xz))*57.3-lo,st=n2(vec2(az*3.1,1.))*.6+n2(vec2(az*7.3,5.))*.4;
          col=mix(col,uTint*uTint*.55+uTint*.25,.62*smoothstep(-2.6+3.4*st,2.6+1.6*st,q));col=mix(col,col*mix(vec3(1.),uSkin2,.55),smoothstep(-7.,0.,q)*step(aa1,76.));}
        // Ombre portée de la frange et du menton.
        vec3 sh=normalize(uSunDir*mat3(modelMatrix));float bx=vR.x+clamp(sh.x,-.6,.6)*.010,bt=.5+.5*sin(bx*uBang.w+1.6*sin(bx*71.)),bl=uBang.x+uBang.z*(.55*bt*bt-.45+.7*(n2(vec2(bx*95.,3.))-.5))-clamp(sh.y,0.,.8)*.004;float bs=(.72*smoothstep(bl-.0068,bl+.0030,vR.y)+.28*smoothstep(bl-.0010,bl+.0016,vR.y))*step(0.,vR.z);/* pénombre large : l'ombre de la chevelure se fond dans le front */bs*=step(vF.z,.001);bs=max(bs,.22*smoothstep(.062,.078,abs(vR.x))*smoothstep(1.50,1.53,vR.y)*smoothstep(-.03,.0,vR.z)*step(vF.z,.001));
        {float z=vR.z,jw=1.4665+.40*max(0.,.058-z)+2.4*max(0.,.0-z);if(vF.z<.001)bs=max(bs,smoothstep(.0045,-.0050,vF.x-jw)*mix(.72,1.,smoothstep(-.05,-.01,z))*smoothstep(1.408,1.428,vR.y-.16*abs(vR.x)+.22*(z-.02)));}col=mix(col,col*mix(uSkin2,vec3(1.),.28*smoothstep(1.5,1.56,vR.y)),bs*.85*(1.-gLit));
        diffuseColor.rgb=max(vec3(0.),mix(vec3(dot(col,vec3(.3,.6,.1))),col,mix(.97,1.09,smoothstep(1.46,1.488,vF.x)))*mix(vec3(1.),vec3(1.04,1.,.995),smoothstep(1.46,1.488,vF.x)*(1.-gLit)));`)
      .replace('#include <lights_toon_fragment>', 'ToonMaterial material;material.diffuseColor=diffuseColor.rgb;gSoft=.060;gThin=step(.001,vF.z);material.edge=.44;material.shade=mix(mix(uSkin2,vec3(1.),.24*smoothstep(1.455,1.475,vF.x)),vec3(1.),gLit*.8);')
      .replace('#include <opaque_fragment>', `float rimK=.32*(1.-gLit);${RIM}
        // Modelé : les vraies normales du relief contre la normale adoucie. Pommettes, arête, ailes, lèvres et menton prennent la lumière et l'ombre sans salir l'aplat.
        if(vF.z<.001){vec3 no=normalize(vNo),so=normalize(vec3(vR.x*1.05,(vR.y-1.565)*.42,vR.z+.02)),L=normalize(gSunDir*normalMatrix),S=normalize(vec3(.45*sign(L.x+.001),.62,.62));float on=smoothstep(.02,.05,vR.z)*(1.-gLit)*step(.0,vR.z)*smoothstep(1.455,1.47,vF.x),soften=1.-.5*exp(-pow(vR.x/.016,2.))*smoothstep(1.585,1.565,vF.x);/* nez et lèvres : relief moitié moins marqué, leur dessin suffit */on*=soften;
          float a=dot(no,L)-dot(so,L),b=dot(no,S)-dot(so,S),rel=a*.62*smoothstep(-.35,.25,dot(so,L))+b*.55;
          vec3 dk=mix(vec3(1.),uSkin2*.60+vec3(.42,.37,.38),smoothstep(.08,.62,-rel)*.70*on);outgoingLight*=dk;outgoingLight+=diffuseColor.rgb*gSun*vec3(.26,.22,.20)*smoothstep(.04,.42,rel)*on*(1.-.8*exp(-pow(vR.x/.024,2.)-pow((vF.x-1.5-.001*uTrait[2].x-.004)/.009,2.)));
          // Ombre portée du nez : une tache courte et fondue, poussée à l'opposé de la lumière.
          vec2 p=vec2(vR.x,vF.x-1.5)*1000.,K=clamp(-L.xy/max(L.z,.35),vec2(-1.,-.8),vec2(1.,.2))*vec2(6.5,5.);K.x+=sign(K.x)*uTrait[1].y*2.5;vec2 e=(p-vec2(0.,uTrait[1].x-1.)-K)/vec2(4.2,5.4);
          outgoingLight*=mix(vec3(1.),uSkin2*.8+.2,exp(-dot(e,e))*.42*on*smoothstep(-.1,.25,dot(so,L))*smoothstep(.06,.32,abs(L.x)));
          // Éclat du teint : le visage reste le point le plus clair de l'image, et rejoint le ton du cou par en dessous.
          outgoingLight*=mix(1.,1.30,smoothstep(1.460,1.488,vF.x)*(1.-gLit));}
        else outgoingLight*=1.24;
        {{vec3 keep=outgoingLight;${SKIN}outgoingLight=mix(outgoingLight,keep,gLit);}outgoingLight=mix(outgoingLight,diffuseColor.rgb*gSun*1.05,gLit*.55);}
        ${OUT}`).replace('#include <fog_fragment>', '');
  };
  m.customProgramCacheKey = () => 'pilote-visage'; return m;
}
// Chaîne porteuse : courbe douce entre les maillons (Catmull-Rom), sans cassure. Les mèches sans chaîne frémissent un peu au vent, à la pointe seulement.
const SWAY = /* glsl */`vec3 hp=position;{int c=int(aHair.x+.5);if(c>0){float t=clamp(aHair.y,0.,1.)*3.999;int k=int(t),h=(c-1)*4-1;vec3 z=k>1?uHang[h+k-1]:vec3(0.),a=k>0?uHang[h+k]:vec3(0.),b=uHang[h+k+1],e=k<3?uHang[h+k+2]:b*2.-a;float f=t-float(k);hp+=.5*(2.*a+(b-z)*f+(2.*z-5.*a+4.*b-e)*f*f+(3.*a-z-3.*b+e)*f*f*f)+vec3(sin(uTime*2.3+aHair.w*9.),0.,cos(uTime*1.9+aHair.w*7.))*.006*aHair.y*uBlow;}
  else if(aTone.w<.5){float q=smoothstep(.12,.6,aTone.x)*.0028*(uBlow-.25);hp+=vec3(sin(uTime*3.1+aHair.w*23.),.15*sin(uTime*2.2+aHair.w*31.),.6*cos(uTime*2.7+aHair.w*17.))*q;}}
  if(aHair.y>-.5)hp=drape(hp,aHair.w-DRP*(aSide>0.?.25:1.),objectNormal);`;
// Pointes : la mèche s'ouvre en brins de longueurs inégales, chacun fini en aiguille. vH.z compte de la racine (0) à la pointe (1) ; négatif : pas d'effilage.
const FRAY = /* glsl */`void fray(vec4 h,vec4 q){if(h.z<.45||q.w>.5)return;float px=length(fwidth(vR));float s=q.z*2.6+h.w*31.,fs=fwidth(s);if(px>.0016||fs>.30)return;float c=floor(s),k=fract(sin(c*12.9898+floor(h.w*997.))*43758.5453),e=1.02-.24*k*k,w=clamp((e-h.z)*5.5,0.,1.)+smoothstep(.0005,.0015,px)*1.2+smoothstep(.05,.24,fs)*1.2;if(abs(fract(s)-.5)*2.>w+.02*step(h.z,e-.18))discard;}`;
// Lisière de la calotte (vH.y : -1 au bord, -2 au premier rang) : les cheveux y naissent un à un, fins puis serrés ; le tondu s'y éclaircit.
const LISIERE = /* glsl */`void lisiere(vec4 h,vec4 q){float t=-h.y-1.;if(t<-.05||t>1.||h.x>.5)return;t=clamp(t,0.,1.);float px=length(fwidth(vR));if(q.w>4.5){vec3 g=floor(vR*2100.);if(fract(sin(dot(g,vec3(12.9898,78.233,37.719)))*43758.5453)>smoothstep(-.02,.95,t))discard;return;}
  float s=atan(vR.x,vR.z+.012)*230.,c=floor(s),k=fract(sin(c*12.9898)*43758.5453);if(abs(fract(s)-.5)*2.>clamp((t-.62*k)*3.2,0.,1.)+smoothstep(.0004,.0011,px))discard;}`;
export function hairMaterial(u, state) {
  const m = new T.MeshToonMaterial({ side: T.DoubleSide });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, G, u, { uHang: state.hang, uBlow: state.blow, uDrape: state.drape, uBuste: state.buste, uFold: state.fold });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aHair,aTone;attribute vec3 aTan;uniform vec3 uHang[64];uniform float uTime,uBlow;varying vec4 vH,vQ;varying vec3 vW,vTg,vR;\n#define DRP 0.\n' + DRAPE)
      .replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\n' + SWAY)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\nvH=aHair;vQ=aTone;vR=position;vTg=normalMatrix*aTan;transformed=hp;`).replace('#include <project_vertex>', '#include <project_vertex>\nvW=(modelMatrix*vec4(transformed,1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nuniform mat4 modelMatrix;varying vec4 vH,vQ;varying vec3 vW,vTg,vR;${FRAY}${LISIERE}float gHd,gPh,gNr;uniform vec3 uHair,uHair2,uHair3,uScalp;uniform vec4 uHairK;uniform float uTime,uWet;${NOISE}${FOG}float gGl,gAo=1.;`)
      .replace('#include <lights_toon_pars_fragment>', 'varying vec3 vViewPosition;' + LIT)
      // aTone : bout, mèche de couleur, travers -1..1, type (0 cheveu, 1 lien, 2 lumière, 3 métal, 4 noir).
      .replace('#include <color_fragment>', `#include <color_fragment>
        fray(vH,vQ);lisiere(vH,vQ);gGl=0.;gPh=vQ.z*(2.3+1.4*fract(vH.w*7.7))+vH.w*17.;gNr=1.-smoothstep(.0007,.0024,length(fwidth(vR)));gHd=(1.-smoothstep(.12,.55,fwidth(gPh)))*gNr*step(vQ.w,.5);vec3 col=mix(uHair,uHair2,smoothstep(uHairK.x,uHairK.y,vQ.x));col=mix(col,uHair3,step(.5,vQ.y));
        float fib=sin(vQ.z*13.+vH.w*40.)*.5+.5*sin(vQ.z*29.+vH.w*11.),lk=fract(vH.w*37.17);vec3 sat=col*col/max(max(col.r,max(col.g,col.b)),.02);float vif=max(col.r,max(col.g,col.b))-min(col.r,min(col.g,col.b));col=mix(col,vec3(dot(col,vec3(.3,.6,.1))),.24*smoothstep(.35,.8,vif));col=mix(col,sat,.24*(1.-lk));col*=.80+.26*lk;float hn=gHd,fine=n2(vec2(vQ.z*17.+vH.w*91.,vH.y*2.+vR.y*5.))*.6+n2(vec2(vQ.z*43.+vH.w*37.,vR.y*8.))*.4;col*=1.+.10*fib+hn*.20*(fine-.5)-.24*smoothstep(.45,1.,abs(vQ.z))-.10*smoothstep(1.50,1.56,1.56-vR.y+1.5);if(vQ.w<.5){float rt=vH.z<0.?.30:vH.z;col*=mix(vec3(.50,.47,.53),vec3(1.),smoothstep(-.05,.42,rt));col*=1.+.16*smoothstep(.55,1.,rt); // racines sombres, pointes éclaircies par le jour
          float cr=abs(fract(gPh)-.5)*2.;col*=1.-gHd*.34*smoothstep(.74,.99,cr)*smoothstep(.0,.18,vH.z<0.?.1:vH.z);} // sillons entre les brins
        if(uHairK.z>.5&&uHairK.z<1.5)col=mix(col,.62+.38*cos(6.283*(vR.y*3.+vQ.z*.15+uTime*.08+vec3(0.,.33,.67))),.62);
        if(vQ.w>.5)col=vQ.w<1.5?uHair3:vQ.w<2.5?uHair2*2.6:vQ.w<3.5?vec3(.78,.72,.62):vQ.w<4.5?vec3(.03,.028,.035):mix(uHair,uScalp,.34+.2*step(.5,h31(floor(vR*900.))));if(vQ.w>1.5&&vQ.w<2.5)gGl=1.;
        if(uHairK.z>1.5&&vQ.w<.5){float p=smoothstep(.86,1.,sin(vH.y*16.-uTime*5.+vH.w*5.));col+=uHair2*p*1.6;gGl=max(gGl,p*.7+uHairK.w);}
        col*=1.-.22*uWet;diffuseColor.rgb=col;`)
      .replace('#include <lights_toon_fragment>', '{vec3 sd=cross(normal,normalize(vTg));normal=normalize(normal+sd*(sin(gPh*6.2832)*.26+.10*sin(gPh*20.+vH.w*31.))*gHd);}ToonMaterial material;material.diffuseColor=diffuseColor.rgb;material.edge=.47;material.shade=mix(vec3(.56,.48,.60),vec3(1.),gGl);')
      .replace('#include <opaque_fragment>', `float rimK=.62*(.22+.78*gNr);${RIM}
        {vec3 t=normalize(vTg);vec3 H=normalize(V+vec3(0.,1.05,.15));float sf=n2(vec2(vQ.z*15.+vH.w*71.,vH.w*13.)),j=.035*sin(vH.w*57.)+.10*(sf-.5);float th=dot(t,H)+j;float sp=sqrt(max(0.,1.-th*th)),nv=smoothstep(.12,.45,ndv);float b=smoothstep(.965,.992,sp)*nv*(.62+.5*sf);float b2=smoothstep(.86,.95,sp)*.24*nv;
        // Deux reflets anisotropes le long de la fibre, suivant la vraie lumière : un net et clair près de la racine, un large et teinté plus bas ; puis la lumière qui traverse les mèches à contre-jour.
        vec3 Ha=normalize(V+gSunDir),nT=normalize(t+normal*(.10+.16*(sf-.5))),nU=normalize(t-normal*(.16+.22*(sf-.5)));float t1=dot(nT,Ha),t2=dot(nU,Ha),fg=.55+.9*n2(vec2(vQ.z*31.+vH.w*53.,vR.y*7.)),s1=pow(max(0.,1.-t1*t1),90.)*.42,s2=pow(max(0.,1.-t2*t2),16.)*.30,vis=smoothstep(-.15,.35,dot(normal,gSunDir))*nv*step(vQ.w,.5);
        vec3 tint=diffuseColor.rgb/max(max(diffuseColor.r,max(diffuseColor.g,diffuseColor.b)),.05);outgoingLight+=vis*gSun*(s1*(.25+.75*gNr)*fg*(.35+.65*tint)*(.25+diffuseColor.rgb)+s2*fg*tint*(.05+diffuseColor.rgb*.9));
        outgoingLight+=pow(1.-ndv,2.2)*pow(max(dot(-V,sunV),0.),2.)*tint*(.10+diffuseColor.rgb)*(uFogSun*.9+gSun*.5)*.8;
        float w=1.+uWet*.8;outgoingLight+=(b+b2)*w*(diffuseColor.rgb*1.05+.10)*(gSun*.95+.05)*(vQ.w>.5?.3:1.);
        // Reflet en anneau : un arc souple et continu, qui ondule avec la forme du crâne ; ses bords se fondent dans les fibres au lieu de se découper mèche par mèche.
        float az=atan(vR.x,vR.z+.012),wv=n2(vec2(az*2.6+4.,1.7))-.5,fb=n2(vec2(az*46.,vR.y*3.))-.5,sH=clamp((uSunDir*mat3(modelMatrix)).y,-.2,1.),saz=dot(normalize(vec2(vR.x,vR.z+.012)),normalize((uSunDir*mat3(modelMatrix)).xz+1e-4)),br=smoothstep(.30,.72,n2(vec2(gPh*.9+vH.w*5.,vH.w*13.))),rt=vR.y-1.640-.020*sH+.05*(vR.z-.05)*step(0.,vR.z)-.022*wv-.010*(fract(vH.w*23.7)-.5),rh=.0068*(.62+.9*n2(vec2(az*3.7,9.)))*(1.-.35*vQ.z*vQ.z);
        float up=smoothstep(rh+.0016+.005*fb,rh*.55,rt),dn=smoothstep(-rh*1.5-.007-.016*fb,-rh*.4,rt),ring=up*dn*smoothstep(.22,.62,ndv)*step(vQ.w,.5)*step(vH.x,.5)*smoothstep(4.,2.2,vViewPosition.z*.35)*(.25+.75*smoothstep(-.35,.75,saz))*(.22+.78*br);outgoingLight+=ring*(diffuseColor.rgb*.72+.11)*(gSun*.9+.05)*.82;}
        // Tranche des mèches : les flancs vus de biais ne font qu'un pixel et scintillaient en pointillés ; ils se fondent dans la teinte sombre de la mèche. Envers de la chevelure : dans l'ombre.
        if(vQ.w<.5){vec3 deep=diffuseColor.rgb*(.10+.62*diffuseColor.rgb)*(.35+.65*gSun);outgoingLight=mix(deep,outgoingLight,gl_FrontFacing?.35+.65*smoothstep(.03,.30,ndv):0.);}
        outgoingLight=mix(outgoingLight,diffuseColor.rgb*1.3,gGl*.85);
        ${OUT}`).replace('#include <fog_fragment>', '');
  };
  m.customProgramCacheKey = () => 'pilote-cheveux'; return m;
}
// Contour de tête (sans attribut) et de cheveux.
export function plainLine(u, state, hair) {
  const m = new T.MeshBasicMaterial({ side: T.BackSide });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, G, u, { uHang: state.hang, uBlow: state.blow, uPx: state.px, uDrape: state.drape, uBuste: state.buste, uFold: state.fold });
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nuniform float uPx;${hair ? 'attribute vec4 aHair,aTone;uniform vec3 uHang[64];uniform float uTime,uBlow;varying vec4 vQ,vH;varying vec3 vR;\n#define DRP 1. /* le trait, aux triangles plus larges, reste dessous */\n' + DRAPE : ''}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\n${hair ? 'vQ=aTone;vH=aHair;vR=position;vec3 objectNormal=normal;' + SWAY + 'transformed=hp;' : ''}{float d=-(modelViewMatrix*vec4(transformed,1.)).z;${LINE}transformed+=${hair ? 'objectNormal' : 'normal'}*lw${hair ? '*(aTone.w>.1&&aTone.w<.4?0.:.85)' : '*.75*(1.-.8*smoothstep(.04,.09,position.z)*smoothstep(1.47,1.49,position.y))'};}`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nuniform vec3 ${hair ? 'uHair,uHair2;uniform vec4 uHairK;varying vec4 vQ,vH;varying vec3 vR;' + FRAY : 'uSkin;'}`)
      .replace('#include <color_fragment>', hair ? '#include <color_fragment>\nfray(vH,vQ);if((vH.y<-.95&&vH.y>-2.2&&vH.x<.5)||(vQ.w>.02&&vQ.w<.4))discard;{vec3 c=mix(uHair,uHair2,smoothstep(uHairK.x,uHairK.y,vQ.x));diffuseColor.rgb=c*(.06+.24*c)+vec3(.007,.004,.008);}' : '#include <color_fragment>\ndiffuseColor.rgb=uSkin*vec3(.27,.14,.13);');
  };
  m.customProgramCacheKey = () => (hair ? 'pilote-trait-cheveux' : 'pilote-trait-tete'); return m;
}
