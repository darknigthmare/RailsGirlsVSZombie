// Uniformes partagés par tout le décor et fabrique de matériaux : grain, usure, humidité, brume en hauteur.
import * as T from 'three';
import { NOISE, CAUSTIC } from './glsl.js';
import { TEX, bakery, bakePending, layerOf } from './matter/bake.js';
import { PATTERNS } from './matter/patterns.js';
import { MARK } from './matter/decals.js';
import { LEAF } from './skinlight.js';
import { READ, PARAMS, COLOR, MICRO, LOBES, LIGHT, AFTER, DECALS, keepVolume } from './matter/shade.js';

// Tout ce qui dépend du temps qu'il fait passe par ici. Seul src/game/atmosphere.js écrit ces valeurs ; les décors et les effets les lisent.
//   uWet uSnow uAsh uSand   mémoire des surfaces, de 0 (sec, propre) à 1 (détrempé, enseveli). pbr() les applique à toutes les matières.
//   uRain uSnowFall uAshFall uSandFall   ce qui tombe en ce moment, de 0 à 1.
//   uWind   x et y : vent commun le long des axes x et z du monde (force 0,5 par temps calme, 3 en blizzard). z : rafale du moment, 0 à 1.
//   uFront  mur de sable, de neige ou de pluie : xy direction d'où il vient, z distance à l'origine du monde, w densité. uFrontTint sa couleur.
//   uRoof / uRoofY   trois abris au plus : rectangle [x0, z0, x1, z1] et hauteur. Dessous, ni pluie, ni neige, ni cendre.
//   uDamage   usure du décor, 0 intact, 0,5 fissuré, 1 détruit : utilisée par les matières qui demandent `crack`.
//   uFrost  givre, 0 à 1.   uGore  réglage de gore, de 0 (aucun sang) à 1 : seul matterGore() l'écrit.
//   uRayA uRayB uRayC uRays  faisceaux du lieu (sky.shafts, voir game/atmosphere.js) : départ et rayon, arrivée et rayon, couleur et largeur du flou, nombre.
//   uAirFar  voile bleuté du lointain, par mètre d'air (atmosphere.js). uAlbedo : garde des couleurs de base, variation à grande échelle (0 à 1).
//   uGlowPos / uGlowCol   tir ou explosion la plus vive : elle éclaire la brume autour d'elle.
//   uSunCol uSunTrue uMoonDir uHour uNight uLamps uCover uExposure uCloudMap uCloudXf uSH uAirRing uAirMix   lumière, heure et ciel : voir l'en-tête de src/render/sky/index.js.
export const G = {
  uTime: { value: 0 }, uWet: { value: 0.35 }, uRain: { value: 0 }, uFogTint: { value: new T.Color(0.2, 0.12, 0.16) }, uFogSun: { value: new T.Color(1, 0.5, 0.4) },
  uSunDir: { value: new T.Vector3(0, 0.2, -1) }, uFog: { value: 0.012 }, uFogTop: { value: 16 }, uFlashLight: { value: 0 }, uScorch: { value: new T.Vector4(0, 0, 0, 0) },
  uSnow: { value: 0 }, uAsh: { value: 0 }, uSand: { value: 0 }, uSnowFall: { value: 0 }, uAshFall: { value: 0 }, uSandFall: { value: 0 }, uEmber: { value: 0 }, uFrost: { value: 0 }, uGore: { value: 1 },
  uWind: { value: new T.Vector3(0.5, 0.15, 0) }, uCloud: { value: 0 }, uCloudOff: { value: new T.Vector2() }, uBank: { value: 0 }, uDamage: { value: 0 },
  uFront: { value: new T.Vector4(0, -1, 900, 0) }, uFrontTint: { value: new T.Color(0.4, 0.25, 0.12) }, uGlowPos: { value: new T.Vector4(0, 0, 0, 1) }, uGlowCol: { value: new T.Color(0, 0, 0) },
  uRoof: { value: [new T.Vector4(1e4, 1e4, 1e4, 1e4), new T.Vector4(1e4, 1e4, 1e4, 1e4), new T.Vector4(1e4, 1e4, 1e4, 1e4)] }, uRoofY: { value: new T.Vector3() },
  uSunCol: { value: new T.Color(1, 1, 1) }, uSunTrue: { value: new T.Vector3(0, 0.2, -1) }, uMoonDir: { value: new T.Vector3(0, 0.4, -1) }, uHour: { value: 18 }, uNight: { value: 0.5 }, uLamps: { value: 1 }, uCover: { value: 0.4 }, uExposure: { value: 1.12 },
  uCloudMap: { value: null }, uCloudXf: { value: new T.Vector4(0, 0.5, 0.5, 0) }, uSH: { value: Array.from({ length: 9 }, () => new T.Vector3()) }, uAirRing: { value: Array.from({ length: 5 }, () => new T.Vector3()) }, uAirMix: { value: 0 }, uAirFar: { value: 0 }, uAlbedo: { value: new T.Vector2(1, 1) },
  uRayA: { value: Array.from({ length: 8 }, () => new T.Vector4()) }, uRayB: { value: Array.from({ length: 8 }, () => new T.Vector4()) }, uRayC: { value: Array.from({ length: 8 }, () => new T.Vector4()) }, uRays: { value: 0 },
  // uBeat : temps de la musique (x, en temps) et force du battement (y) : racines Genesis et veines des infectés.
  uBeat: { value: new T.Vector2(0, 0.7) },
  // uLook : force du relief des matières, de l'occlusion cuite, du liseré Fresnel, de la diffusion sous la surface (réglés par gi/quality.js).
  // uCausAt, uCausK : bassin qui éclaire les murs (centre x z, demi-largeur, demi-longueur), hauteur de l'eau, vivacité (0 : pas d'eau), force réglée par gi/quality.js.
  uLook: { value: new T.Vector4(1, 1, 1, 1) }, uCausAt: { value: new T.Vector4(0, 0, 1, 1) }, uCausK: { value: new T.Vector3(0, 0, 1) },
  // uAirCut : part de la lueur du soleil déjà rendue par les volumes, mètres d'air limpide devant la caméra, part du lointain qui perce toujours. Réglé par post.js.
  uAirCut: { value: new T.Vector3(0, 0, 0) }
};

// Brume : hauteur, nappes qui dérivent, front qui avance, lueur des tirs. Un éclair l'éclaire tout entière.
export const FOG = /* glsl */`
uniform vec3 uFogTint,uFogSun,uSunDir,uFrontTint,uGlowCol;uniform vec4 uFront,uGlowPos;uniform vec2 uCloudOff;uniform float uFog,uFogTop,uFlashLight,uBank,uAirMix,uAirFar,uLamps,uNight;uniform vec3 uAirRing[5],uAirCut;
// Couleur de l'air vers l'horizon, dans une direction : c'est celle du ciel derrière. Les lointains s'y fondent.
vec3 airColor(vec3 d){vec2 h=normalize(vec2(-d.z,d.x)+1e-5);return max(vec3(0.),uAirRing[0]+uAirRing[1]*h.x+uAirRing[2]*h.y+uAirRing[3]*(h.x*h.x-h.y*h.y)+uAirRing[4]*2.*h.x*h.y);}
float fogH(vec2 p){vec3 q=fract(p.xyx*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float fogN(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(fogH(i),fogH(i+vec2(1.,0.)),f.x),mix(fogH(i+vec2(0.,1.)),fogH(i+1.),f.x),f.y);}
vec3 airFog(vec3 col,vec3 w,vec3 cam){
  vec3 r=w-cam;float l=length(r);vec3 d=r/max(l,1e-3);
  float hA=max(cam.y,0.)/uFogTop,hB=max(w.y,0.)/uFogTop,dh=hB-hA;
  float avg=abs(dh)<1e-3?exp(-hA):(exp(-hA)-exp(-hB))/dh,dens=uFog;
  if(uBank>.01){vec2 a=cam.xz+r.xz*.45,o=uCloudOff*22.;dens*=max(.1,1.+uBank*(fogN(a*.07+o)+fogN(w.xz*.11+o*1.6)-1.)*2.2*exp(-max(w.y,0.)*.16));}
  float f=(1.-exp(-max(l-uAirCut.y,0.)*dens*avg))*(1.-uAirCut.z);
  float s=pow(max(dot(d,uSunDir),0.),5.);
  vec3 air=mix(uFogTint,airColor(d),uAirMix*smoothstep(20.,170.,l))*(1.+uFlashLight*2.)+uFogSun*s*.55*(1.-uAirCut.x);
  if(dot(uGlowCol,vec3(1.))>.001){vec3 q=cam-uGlowPos.xyz;float b=dot(d,q),k=1./sqrt(max(dot(q,q)-b*b,.12));col+=uGlowCol*k*(atan((l+b)*k)-atan(b*k))*min(dens,.08);}
  col=mix(col,air,clamp(f,0.,1.));
  // Perspective aérienne : au-delà de trente mètres, l'air prend d'abord le bleu de ce qui vient de loin, et rend à sa place la couleur du ciel derrière.
  if(uAirFar>1e-5){float k=max(l-30.,0.)*uAirFar*(1.-uAirCut.z*.5);vec3 T=exp(-k*vec3(.72,1.,1.38));col=col*T+airColor(d)*(1.-dot(T,vec3(.34,.33,.33)));}
  if(uFront.w>1e-4){float b=dot(w.xz,uFront.xy)-uFront.z;b=min(max(b,0.),l);float vol=fogN(vec2(dot(w.xz,vec2(-uFront.y,uFront.x))*.05+uCloudOff.x*9.,w.y*.07-uCloudOff.x*4.));col=mix(col,uFrontTint*(.55+.7*vol+uFlashLight*1.5+s*.4),1.-exp(-b*uFront.w*exp(-max(w.y-45.,0.)*.03)));}
  return col;
}`;

// Lumière du ciel, à placer après FOG : ombre des nuages (0 à l'ombre, 1 au soleil) et irradiance / π dans la direction n, en harmoniques sphériques d'ordre 2.
export const SKYLIGHT = /* glsl */`uniform sampler2D uCloudMap;uniform vec4 uCloudXf;uniform vec3 uSH[9];
float cloudShade(vec3 w){vec2 p=w.xz-uSunDir.xz/max(uSunDir.y,.3)*w.y;return mix(1.,smoothstep(.05,.8,texture2D(uCloudMap,p*uCloudXf.x+uCloudXf.yz).r),uCloudXf.w);}
vec3 skyIrradiance(vec3 n){return max(vec3(0.),uSH[0]*.282095+(uSH[1]*n.y+uSH[2]*n.z+uSH[3]*n.x)*.325735+(uSH[4]*n.x*n.y+uSH[5]*n.y*n.z+uSH[7]*n.x*n.z)*.273137+uSH[6]*.078848*(3.*n.z*n.z-1.)+uSH[8]*.136569*(n.x*n.x-n.y*n.y));}`;

// Ce qui couvre une surface : abri, eau, neige, cendre, sable, ombre des nuages, fissures.
const COVER = /* glsl */`
uniform float uSnow,uAsh,uSand,uCloud,uDamage;uniform vec4 uRoof[3];uniform vec3 uRoofY;
float shelter(vec3 w){float s=0.;for(int i=0;i<3;i++){vec4 r=uRoof[i];s=max(s,step(r.x,w.x)*step(w.x,r.z)*step(r.y,w.z)*step(w.z,r.w)*step(w.y,uRoofY[i]));}return s;}
${SKYLIGHT}`;
const DIR = 'getDirectionalLightInfo( directionalLight, directLight );';
const lights = () => T.ShaderChunk.lights_fragment_begin.replace(DIR, `${DIR}\n#if ( UNROLLED_LOOP_INDEX == 0 )\ndirectLight.color*=gShade;\n#endif`);
const f4 = (...v) => new T.Vector4(...v);

// Reflet mouvant de l'eau sur ce qui la borde : murs, piliers, voûte. Compté dans la lumière reçue, jamais dans la lueur propre : le halo l'ignore.
const CAUSED = /* glsl */`
{float gc=uCausK.y*uCausK.z;if(gc>.01&&vW.y>uCausK.x-.1){vec2 cd=max(abs(vW.xz-uCausAt.xy)-uCausAt.zw,0.);vec3 cn=normalize(vWN);float cf=exp(-length(cd)*.32-max(vW.y-uCausK.x,0.)*.09)*(1.-smoothstep(.25,.6,cn.y))*(1.-smoothstep(28.,48.,distance(cameraPosition,vW)));
if(cf>.02){vec3 an=abs(cn);vec2 cp=an.y>.6?vW.xz:an.x>an.z?vW.zy:vW.xy;gLitBy+=(diffuseColor.rgb+.03)*causticNet(cp*.75,uTime*.7)*cf*gc*(uFogTint*6.+uFogSun*1.6+vec3(.06,.11,.12));}}}`;
// Liseré Fresnel : au ras du regard, un objet renvoie l'air éclairé qui se trouve derrière lui. Il détache infectés, machines et objets du décor sans les repeindre.
const RIM = /* glsl */`
if(uLook.z>.01){vec3 rd=normalize(vW-cameraPosition);float rv=1.-saturate(abs(dot(normal,geometryViewDir)));rv*=rv;vec3 rn=normalize(vWN);
reflectedLight.indirectSpecular+=(mix(uFogTint,airColor(rd),uAirMix)*1.3+uFogSun*(.25+.75*saturate(dot(rn,uSunDir))))*rv*uLook.z*(.4+.6*saturate(rn.y*.7+.5))*gOcc*(.35+diffuseColor.rgb);}`;

// opts : paramètres de MeshStandardMaterial. detail : { space, scale, bump, vary, grime, wet, pars, color, rough, metal, emissive, uniforms, patch, key }.
// cover (0 à 1) : ce que la surface garde de neige, de cendre et de sable. crack (0 à 1) : fissures et éclats qui viennent avec uDamage.
// micro : motif de grain fin, à toutes les qualités (false pour l'éviter) ; wear : arêtes éclaircies ou mises à nu (0 à 1), si la géométrie porte aWear.
// Tous les nombres passent par des uniformes : deux matières qui ne diffèrent que par eux partagent le même programme.
// Une matière du catalogue (matter/surface.js) passe ses paramètres par `matter` ; lobes et relief n'activent que ce dont elle se sert.
export function pbr(opts = {}, detail = {}) {
  const { space = 'world', scale = 1.4, bump = 0.012, vary = 0.35, grime = 0.4, wet = 1, pars = '', color = '', emissive = '', rough = '', cover = space === 'world' ? 1 : 0.3, crack = 0, matter = null, lobes = false, relief = false, count = 1, decals = space === 'world', caustics = space === 'world', meso = space === 'world', rim = space !== 'world' } = detail;
  const leaf = detail.leaf ?? 0;
  const m = new T.MeshStandardMaterial({ roughness: 0.75, metalness: 0, ...opts }), world = space === 'world', metal = m.metalness > 0.4, own = { uP: { value: f4(scale, bump, vary, grime) }, uP2: { value: f4(wet, cover, crack, 0) }, uUvS: { value: new T.Vector2(1, 1) } };
  const micro = matter ? null : detail.micro ?? (metal ? 'scratch' : 'grain'), wear = detail.wear ?? (metal ? 0.75 : 0.25);
  if (matter) layerOf('grime'); else if (micro) { const p = PATTERNS[micro]; own.uTx = { value: [f4(layerOf(micro), 1 / p.size, p.amp, p.g)] }; own.uTy = { value: [f4(micro === 'grain' ? 0.3 : 0.16, wear, metal ? 1 : 0, Math.min(1, grime + 0.15))] }; }
  if (cover || wet) layerOf('drops');
  const plan = () => { const Q = bakery.quality, fine = matter || !!micro; return { Q, fine, stamps: decals && Q > 0, relief: relief && Q > 1, rain: Q > 0 && wet > 0 }; };
  const hook = m.onBeforeCompile = (s, renderer) => {
    const { Q, fine, stamps, relief, rain } = plan(); if (fine || rain) bakePending(bakery.renderer ?? renderer); m.userData.program = m.customProgramCacheKey();
    Object.assign(s.uniforms, G, TEX, MARK, own, matter, detail.uniforms);
    const def = `#define MQ ${Q}\n#define MN ${count}\n#define LGRIME ${matter ? layerOf('grime').toFixed(1) : '0.'}\n${lobes ? '#define MLOBES\n' : ''}${relief ? '#define RELIEF\n' : ''}`;
    keepVolume(s); s.vertexShader = s.vertexShader
      .replace('#include <common>', `#include <common>\nvarying vec3 vW,vO,vWN,vON;varying vec2 vWear,vUvM;${count > 1 ? 'attribute vec3 aBlend;varying vec3 vBlend;' : ''}`)
      .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>\nvO=position;vON=normal;vWear=aWear.xy;vUvM=uv;${count > 1 ? 'vBlend=aBlend;' : ''}`)
      .replace('#include <project_vertex>', `#include <project_vertex>
        vec4 wp=vec4(transformed,1.);vec3 wn=objectNormal;
        #ifdef USE_BATCHING
        wp=batchingMatrix*wp;wn=mat3(batchingMatrix)*wn;
        #ifndef RIG
        vO+=batchingMatrix[3].xyz*.37; // pièce d'un équipage : son motif ne doit pas glisser quand elle avance
        #endif
        #endif
        #ifdef USE_INSTANCING
        wp=instanceMatrix*wp;wn=mat3(instanceMatrix)*wn;vO+=instanceMatrix[3].xyz*.37;
        #endif
        vW=(modelMatrix*wp).xyz;vWN=mat3(modelMatrix)*wn;`);
    s.fragmentShader = def + s.fragmentShader
      .replace('#include <common>', `#include <common>\nvarying vec3 vW,vO,vWN;varying vec2 vWear;uniform float uTime,uWet,uRain,uGore,uFrost;uniform vec4 uP,uP2,uLook,uCausAt;uniform vec3 uCausK;uniform vec2 uAlbedo;${NOISE}${FOG}${COVER}${caustics ? CAUSTIC : ''}
        #define vSN ${world ? 'vWN' : 'vON'}
        vec3 bumpN(vec3 n,vec3 p,float h){vec3 a=dFdx(p),b=dFdy(p);float f=gl_FrontFacing?1.:-1.;vec3 r1=cross(b,n),r2=cross(n,a);float det=dot(a,r1)*f;vec3 g=sign(det)*(dFdx(h)*r1+dFdy(h)*r2);return normalize(abs(det)*n-g);}
        vec3 gLitBy=vec3(0.);float gMeso=0.;float gDetail,gWet,gShade=1.,gCov=0.,gOut=1.,gOcc=1.,gMicro=0.;${fine || rain ? READ : 'vec2 gD=vec2(0.),gUx=vec2(1.,0.),gUy=vec2(0.,1.);float gV=0.;'}${matter ? PARAMS : fine ? 'uniform vec4 uTx[1],uTy[1];float gEdge=0.;' : 'float gEdge=0.;'}${LOBES}${stamps ? DECALS : ''}${pars}`)
      .replace('#include <lights_physical_pars_fragment>', `#include <lights_physical_pars_fragment>\n${lobes ? LIGHT : leaf ? LEAF.replaceAll('LEAFK', leaf.toFixed(2)) : ''}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        {vec3 q0=${world ? 'vW' : 'vO'},qx=dFdx(q0),qy=dFdy(q0),wn=normalize(vWN);float a,b;
        ${matter ? `vec3 q=q0;${COLOR}` : `vec3 q=q0*uP.x;a=fbm3(q);b=n3(q*9.);gDetail=a*.7+b*.3;
        diffuseColor.rgb*=mix(1.,.45+a*1.15,min(uP.z*1.5,1.35));
        float dirt=smoothstep(.42,.75,fbm3(q*.45+3.))*min(uP.w*1.5,1.);
        diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.34,.28,.24),dirt);`}
        float upN=clamp(wn.y,0.,1.);gOut=1.-shelter(vW);gShade=mix(1.,cloudShade(vW),step(.01,uCloud));
        ${meso ? `// Ce que l'œil voit à quinze mètres : ondulation de la pose, auréoles et coulures qui descendent des appuis. Le grain fin, lui, ne se lit que de près.
        {float side=1.-smoothstep(.35,.7,abs(wn.y)),m0=n3(vW*vec3(1.05,.8,1.05)),m1=n3(vW*2.6+4.);float raw=smoothstep(.3,.75,roughness);gMeso=(m0*.62+m1*.38-.5)*mix(.45,1.,side)*raw;float along=abs(wn.x)>abs(wn.z)?vW.z:vW.x,run=n2(vec2(along*2.3,vW.y*.16+7.))*.6+n2(vec2(along*6.1,vW.y*.22))*.4;
        float stain=smoothstep(.5,.78,run+(m0-.5)*.25)*side*mix(.35,1.,raw);diffuseColor.rgb*=1.+uLook.x*(gMeso*.75*uP.z*2.2-.42*stain*uP.w*2.);gDetail-=stain*.12;}` : ''}
        gWet=mix(min(uWet,.14),uWet,gOut)*uP2.x*(.45+.55*upN);
        ${color}
        ${world ? `// Grain à moyenne distance, posé après la couleur du décor : plaques de 50, 22 et 9 cm, assez larges pour se lire à quinze mètres et au-delà. Chaque échelle s'efface avant de devenir plus fine qu'un point.
        {float fp=length(fwidth(vW)),gr=(n3(vW*1.9+7.)-.5)*.7*(1.-smoothstep(.16,.42,fp))+(n3(vW*4.5+2.)-.5)*1.1*(1.-smoothstep(.07,.18,fp))+(n3(vW*11.)-.5)*.9*(1.-smoothstep(.03,.08,fp));gr*=mix(.35,1.,smoothstep(.3,.75,roughness))*min(uP.z*2.5,1.);diffuseColor.rgb*=max(.2,1.+uLook.x*.32*gr);gDetail+=gr*.3;
        // Et à grande échelle : des plages de sept et vingt mètres, plus chaudes ou plus froides, pour que la répétition ne se lise plus.
        float mg=smoothstep(.36,.64,n3(vW*.14+vec3(3.,9.,5.))*.62+n3(vW*.05+11.)*.38)-.5;diffuseColor.rgb*=1.+uAlbedo.y*mg*min(.6+uP.z*.7,1.)*vec3(1.2,1.,.68);}` : ''}
        ${fine && !matter ? MICRO : ''}
        ${crack ? `if(uDamage>.01){float ck=abs(fbm3(vW*.62+fbm3(vW*1.7)*.8)-.47),zone=smoothstep(.82-uDamage*.5,.9-uDamage*.42,n3(vW*.33+5.));float line=smoothstep(.02,.004,ck)*zone*uP2.z;float chip=smoothstep(.97-uDamage*.3,1.-uDamage*.28,n3(vW*1.15+2.)*.7+n3(vW*4.7)*.3)*uP2.z;
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.2,.17,.15)*(.5+b),chip);diffuseColor.rgb*=1.-.85*line;gDetail-=line*1.6+chip*1.2;diffuseColor.rgb*=1.-.45*uDamage*smoothstep(.45,.8,fbm3(vW*.21+11.))*uP2.z;}` : ''}
        ${stamps ? `{float dr=gMicro,dm=0.,dw=gWet;${matter ? 'stamps(vW,wn,diffuseColor.rgb,gRough,gMetal,dw);' : 'float r0=.5,r1=.5;stamps(vW,wn,diffuseColor.rgb,r1,dm,dw);gMicro+=(r1-r0)*1.1;gEdge=max(gEdge,dm);'}}` : ''}
        ${fine && world ? `{float ft=vW.y-uP2.w;gOcc*=mix(1.,.5+.5*smoothstep(-.02,1.1,ft),(1.-smoothstep(.2,.6,abs(wn.y)))*step(-.05,ft));}` : ''}
        ${rain ? `{float run=smoothstep(.08,.6,max(uRain,uWet*.7-.25))*gOut*uP2.x*(1.-smoothstep(16.,34.,distance(cameraPosition,vW)));if(run>.01){int i=axis(wn);vec2 uv=axUv(vW,i,-1.)*3.1,ux=axUv(dFdx(vW),i,-1.)*3.1,uy=axUv(dFdy(vW),i,-1.)*3.1;float side=1.-smoothstep(.3,.75,upN);vec4 h=textureGrad(tHgt,vec3(uv,LDROPS),ux,uy);float rv=textureGrad(tMsk,vec3(uv+vec2(0.,uTime*.11),LDROPS),ux,uy).z*side;
          float dp=h.z*(1.-.6*side)*(1.-smoothstep(4.,12.,distance(cameraPosition,vW)));vec2 g=(h.xy*2.-1.)*60.*.0011*run;gD=gD*(1.-.5*run*step(.05,h.z))+vec2(dot(g,ux),dot(g,uy));gWet=max(gWet,run*max(rv,.3*smoothstep(.03,.12,dp)));}
          float mud=smoothstep(.62,.0,vW.y-uP2.w)*(1.-upN)*smoothstep(.1,.7,uWet)*gOut;mud*=smoothstep(.35,.7,n3(vW*vec3(9.,6.,9.))+mud*.35);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.055,.042,.03),mud*.55*uP2.x);}` : ''}
        diffuseColor.rgb*=1.-.42*gWet${matter ? '*(1.-gMetal)' : ''};
        if(uFrost>.01){float fr=uFrost*gOut*smoothstep(.62,.3,n3(vW*7.)*.6+n3(vW*31.)*.4-uFrost*.3-.15*upN)*uP2.y;fr*=.55+.45*n3(vW*90.);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.62,.72,.82),fr*.75);gCov=fr*.6;}
        ${cover ? `float load=max(uSnow,max(uAsh,uSand));if(load>.005){float lie=uP2.y*gOut,rag=(gDetail-.5)*.5+(n3(vW*.8)-.5)*.5;
          float sn=smoothstep(.62,.9,upN*.8+uSnow*.55+rag*.7)*smoothstep(0.,.25,uSnow)*lie;
          // Neige plaquée par le vent sur les murs : un givre fin pris dans les creux, plus dense par endroits, jamais de taches.
          {float near=smoothstep(30.,7.,distance(cameraPosition,vW)),c=n3(vW*vec3(.7,.45,.7))*.5+mix(.5,n3(vW*vec3(8.,3.5,8.)),near)*.3+mix(.5,n3(vW*34.),near)*.2-(gDetail-.5)*.35;sn=max(sn,uSnow*lie*.34*smoothstep(.36,.86,c+uSnow*.05)*step(.02,1.-upN));}
          float as=smoothstep(.55,1.,upN*.75+uAsh*.5+rag)*smoothstep(0.,.3,uAsh)*.85*lie;float sa=smoothstep(.45,1.,upN*.7+uSand*.55+rag)*smoothstep(0.,.3,uSand)*.8*lie;
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.15,.142,.138)*(.75+.5*b),as);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.46,.31,.165)*(.8+.4*b),sa);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.58,.635,.73)*(.80+.3*a),sn) /* sous le seuil de blanc en plein jour : la neige garde son relief */;
          gCov=max(gCov,max(sn,max(as,sa)));gWet*=1.-gCov;gDetail=mix(gDetail,.5+(b-.5)*.35,gCov);gD*=1.-.85*gCov;gOcc=mix(gOcc,1.,gCov*.6);}` : ''}}`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
        ${matter ? 'roughnessFactor*=1.4286*gRough;' : 'roughnessFactor=roughnessFactor+(gDetail-.5)*.45+gMicro;'}roughnessFactor=clamp(roughnessFactor,.045,1.);${rough}
        roughnessFactor=mix(roughnessFactor,min(roughnessFactor,.2),gWet*.85);roughnessFactor=mix(roughnessFactor,.92,gCov);
        roughnessFactor=pow(pow(roughnessFactor,4.)+min(gV*(1.-gCov),.35),.25);`)
      .replace('#include <metalnessmap_fragment>', `#include <metalnessmap_fragment>\n${matter ? 'metalnessFactor=gMetal;' : 'metalnessFactor=max(metalnessFactor,gEdge);'}${detail.metal ?? ''}metalnessFactor*=1.-gCov;gGloss=1.-gCov;`)
      .replace('#include <lights_fragment_begin>', lights())
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        gSmooth=normal;
        ${matter ? '' : 'normal=bumpN(normal,-vViewPosition,gDetail*uP.y/(1.+vViewPosition.z*.07));'}
        ${meso ? 'normal=bumpN(normal,-vViewPosition,gMeso*.13*uLook.x*(1.-gCov)*(1.-smoothstep(40.,75.,vViewPosition.z)));' : ''}
        ${fine || rain ? 'normal=tiltN(normal,-vViewPosition,gD*uLook.x);' : ''}
        vec3 nx=dFdx(normal),ny=dFdy(normal);float nv=dot(nx,nx)+dot(ny,ny);
        // Le relief se lit même sans lampe : ce qui regarde le ciel est plus clair, ce qui regarde le sol plus sombre.
        {float lift=dot(normal-gSmooth,normalize((viewMatrix*vec4(.35,1.,.25,0.)).xyz));diffuseColor.rgb*=clamp(1.+lift*uLook.x*.85/(1.+nv*6.),.45,1.7);}
        // Relief plus fin que le pixel (fissure, gravier) : il élargit le reflet au lieu de semer des points brillants colorés.
        roughnessFactor=sqrt(sqrt(pow(roughnessFactor,4.)+min(.45*nv,.45)));
        // Garde des couleurs de base : aucune matière mate plus noire que le charbon ni plus blanche que la neige fraîche. Les métaux gardent leur teinte.
        {float hi=max(diffuseColor.r,max(diffuseColor.g,diffuseColor.b)),lo=dot(diffuseColor.rgb,vec3(.2126,.7152,.0722)),mt=(1.-metalnessFactor)*uAlbedo.x;diffuseColor.rgb*=mix(1.,min(1.,.82/max(hi,1e-3)),mt);diffuseColor.rgb+=max(0.,.016-lo)*mt;}
        ${lobes && matter ? 'if(gL0.y>.01){vec3 pa=dFdx(-vViewPosition),pb=dFdy(-vViewPosition);gTan=pb*gUx.x-pa*gUy.x;gTan=normalize(gTan-gSmooth*dot(gTan,gSmooth)+vec3(1e-5));}' : ''}${lobes ? 'gSmooth=normalize(mix(gSmooth,normal,.22));gL0*=1.-gCov;' : ''}`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\n${emissive}${caustics ? CAUSED : ''}`)
      .replace('#include <aomap_fragment>', `#include <aomap_fragment>\n${fine ? AFTER : ''}${rim ? RIM : ''}`)
      .replace('#include <fog_fragment>', '')
      .replace('#include <opaque_fragment>', 'outgoingLight+=gLitBy;\n#include <opaque_fragment>\ngl_FragColor.rgb=airFog(min(gl_FragColor.rgb,vec3(6.)),vW,cameraPosition);')
      .replaceAll('LDROPS', rain ? layerOf('drops').toFixed(1) : '0.');
    detail.patch?.(s);
  };
  m.customProgramCacheKey = () => { const { Q, fine, stamps, relief, rain } = plan(); return JSON.stringify([space, Q, caustics, meso, rim, !!matter, count, lobes, relief, !!fine, stamps, rain, !!cover, !!crack, rain && layerOf('drops'), matter && layerOf('grime'), pars, color, emissive, rough, detail.metal, detail.key, leaf]); };
  m.userData.own = own; if (detail.patch?.rigid || !/vertexShader/.test(String(detail.patch ?? ''))) m.userData.hook = hook; return m; // hook : aucun sommet retouché, la matière peut être réunie (stream/rigs.js)
}

export function glow(color, power = 4) {
  return new T.MeshBasicMaterial({ color: new T.Color(color).multiplyScalar(power), fog: false });
}

// Volume de lumière d'un projecteur : cône additif, plus dense dans la brume, la pluie et la neige. La pointe est à l'origine, le cône descend vers −y.
export function lightCone(color, length = 7, radius = 3, { top = 0.2, power = 1, seg = 32 } = {}) {
  const g = new T.CylinderGeometry(top, radius, length, seg, 1, true).translate(0, -length / 2, 0);
  const m = new T.ShaderMaterial({
    transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide,
    uniforms: { ...G, uC: { value: new T.Color(color).multiplyScalar(power) }, uLen: { value: length }, uOn: { value: 1 } },
    vertexShader: 'varying vec3 vP,vN2,vV,vWp;void main(){vP=position;vec4 m=modelViewMatrix*vec4(position,1.);vV=-m.xyz;vN2=normalMatrix*normal;vWp=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*m;}',
    fragmentShader: `varying vec3 vP,vN2,vV,vWp;uniform vec3 uC;uniform float uTime,uLen,uOn,uRain,uSnowFall,uSandFall;${NOISE}${FOG}
      void main(){float f=pow(abs(dot(normalize(vN2),normalize(vV))),2.2),h=clamp(1.+vP.y/uLen,0.,1.);
      float sx=dot(vWp.xz,vec2(9.,7.));float dust=.7+.6*n3(vWp*.55+vec3(uTime*.12,-uTime*.1,uTime*.07)),fall=uRain*.09*(.5+mix(.5,n2(vec2(sx,vWp.y*.8+uTime*17.)),smoothstep(.9,.25,fwidth(sx))))+uSnowFall*.1+uSandFall*.12;
      gl_FragColor=vec4(uC*uOn*f*h*h*(.045+min(uFog,.07)*2.2+fall)*dust*smoothstep(0.,2.5,length(vV)),1.);}`
  });
  const mesh = new T.Mesh(g, m); mesh.renderOrder = 5; mesh.userData.on = m.uniforms.uOn; return mesh;
}
