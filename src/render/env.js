// Uniformes partagés par tout le décor et fabrique de matériaux : grain, usure, humidité, brume en hauteur.
import * as T from 'three';
import { NOISE } from './glsl.js';

// Tout ce qui dépend du temps qu'il fait passe par ici. Seul src/game/atmosphere.js écrit ces valeurs ; les décors et les effets les lisent.
//   uWet uSnow uAsh uSand   mémoire des surfaces, de 0 (sec, propre) à 1 (détrempé, enseveli). pbr() les applique à toutes les matières.
//   uRain uSnowFall uAshFall uSandFall   ce qui tombe en ce moment, de 0 à 1.
//   uWind   x et y : vent commun le long des axes x et z du monde (force 0,5 par temps calme, 3 en blizzard). z : rafale du moment, 0 à 1.
//   uFront  mur de sable, de neige ou de pluie : xy direction d'où il vient, z distance à l'origine du monde, w densité. uFrontTint sa couleur.
//   uRoof / uRoofY   trois abris au plus : rectangle [x0, z0, x1, z1] et hauteur. Dessous, ni pluie, ni neige, ni cendre.
//   uDamage   usure du décor, 0 intact, 0,5 fissuré, 1 détruit : utilisée par les matières qui demandent `crack`.
//   uGlowPos / uGlowCol   tir ou explosion la plus vive : elle éclaire la brume autour d'elle.
//   uSunCol uSunTrue uMoonDir uHour uNight uLamps uCover uExposure uCloudMap uCloudXf uSH uAirRing uAirMix   lumière, heure et ciel : voir l'en-tête de src/render/sky/index.js.
export const G = {
  uTime: { value: 0 }, uWet: { value: 0.35 }, uRain: { value: 0 }, uFogTint: { value: new T.Color(0.2, 0.12, 0.16) }, uFogSun: { value: new T.Color(1, 0.5, 0.4) },
  uSunDir: { value: new T.Vector3(0, 0.2, -1) }, uFog: { value: 0.012 }, uFogTop: { value: 16 }, uFlashLight: { value: 0 }, uScorch: { value: new T.Vector4(0, 0, 0, 0) },
  uSnow: { value: 0 }, uAsh: { value: 0 }, uSand: { value: 0 }, uSnowFall: { value: 0 }, uAshFall: { value: 0 }, uSandFall: { value: 0 }, uEmber: { value: 0 },
  uWind: { value: new T.Vector3(0.5, 0.15, 0) }, uCloud: { value: 0 }, uCloudOff: { value: new T.Vector2() }, uBank: { value: 0 }, uDamage: { value: 0 },
  uFront: { value: new T.Vector4(0, -1, 900, 0) }, uFrontTint: { value: new T.Color(0.4, 0.25, 0.12) }, uGlowPos: { value: new T.Vector4(0, 0, 0, 1) }, uGlowCol: { value: new T.Color(0, 0, 0) },
  uRoof: { value: [new T.Vector4(1e4, 1e4, 1e4, 1e4), new T.Vector4(1e4, 1e4, 1e4, 1e4), new T.Vector4(1e4, 1e4, 1e4, 1e4)] }, uRoofY: { value: new T.Vector3() },
  uSunCol: { value: new T.Color(1, 1, 1) }, uSunTrue: { value: new T.Vector3(0, 0.2, -1) }, uMoonDir: { value: new T.Vector3(0, 0.4, -1) }, uHour: { value: 18 }, uNight: { value: 0.5 }, uLamps: { value: 1 }, uCover: { value: 0.4 }, uExposure: { value: 1.12 },
  uCloudMap: { value: null }, uCloudXf: { value: new T.Vector4(0, 0.5, 0.5, 0) }, uSH: { value: Array.from({ length: 9 }, () => new T.Vector3()) }, uAirRing: { value: Array.from({ length: 5 }, () => new T.Vector3()) }, uAirMix: { value: 0 }
};

// Brume : hauteur, nappes qui dérivent, front qui avance, lueur des tirs. Un éclair l'éclaire tout entière.
export const FOG = /* glsl */`
uniform vec3 uFogTint,uFogSun,uSunDir,uFrontTint,uGlowCol;uniform vec4 uFront,uGlowPos;uniform vec2 uCloudOff;uniform float uFog,uFogTop,uFlashLight,uBank,uAirMix,uLamps,uNight;uniform vec3 uAirRing[5];
// Couleur de l'air vers l'horizon, dans une direction : c'est celle du ciel derrière. Les lointains s'y fondent.
vec3 airColor(vec3 d){vec2 h=normalize(vec2(-d.z,d.x)+1e-5);return max(vec3(0.),uAirRing[0]+uAirRing[1]*h.x+uAirRing[2]*h.y+uAirRing[3]*(h.x*h.x-h.y*h.y)+uAirRing[4]*2.*h.x*h.y);}
float fogH(vec2 p){vec3 q=fract(p.xyx*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float fogN(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(fogH(i),fogH(i+vec2(1.,0.)),f.x),mix(fogH(i+vec2(0.,1.)),fogH(i+1.),f.x),f.y);}
vec3 airFog(vec3 col,vec3 w,vec3 cam){
  vec3 r=w-cam;float l=length(r);vec3 d=r/max(l,1e-3);
  float hA=max(cam.y,0.)/uFogTop,hB=max(w.y,0.)/uFogTop,dh=hB-hA;
  float avg=abs(dh)<1e-3?exp(-hA):(exp(-hA)-exp(-hB))/dh,dens=uFog;
  if(uBank>.01){vec2 a=cam.xz+r.xz*.45,o=uCloudOff*22.;dens*=max(.1,1.+uBank*(fogN(a*.07+o)+fogN(w.xz*.11+o*1.6)-1.)*2.2*exp(-max(w.y,0.)*.16));}
  float f=1.-exp(-l*dens*avg);
  float s=pow(max(dot(d,uSunDir),0.),5.);
  vec3 air=mix(uFogTint,airColor(d),uAirMix*smoothstep(20.,170.,l))*(1.+uFlashLight*2.)+uFogSun*s*.55;
  if(dot(uGlowCol,vec3(1.))>.001){vec3 q=cam-uGlowPos.xyz;float b=dot(d,q),k=1./sqrt(max(dot(q,q)-b*b,.12));col+=uGlowCol*k*(atan((l+b)*k)-atan(b*k))*min(dens,.08);}
  col=mix(col,air,clamp(f,0.,1.));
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
const LIGHTS = T.ShaderChunk.lights_fragment_begin.replace(DIR, `${DIR}\n#if ( UNROLLED_LOOP_INDEX == 0 )\ndirectLight.color*=gShade;\n#endif`);

// opts : paramètres de MeshStandardMaterial. detail : { space, scale, bump, vary, grime, wet, pars, color, rough, metal, emissive, uniforms, patch, key }.
// cover (0 à 1) : ce que la surface garde de neige, de cendre et de sable. crack (0 à 1) : fissures et éclats qui viennent avec uDamage.
export function pbr(opts = {}, detail = {}) {
  const { space = 'world', scale = 1.4, bump = 0.012, vary = 0.35, grime = 0.4, wet = 1, pars = '', color = '', emissive = '', rough = '', cover = space === 'world' ? 1 : 0.3, crack = 0 } = detail;
  const m = new T.MeshStandardMaterial({ roughness: 0.75, metalness: 0, ...opts });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, G, detail.uniforms);
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vW,vO,vWN;')
      .replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nvO=position;')
      .replace('#include <project_vertex>', `#include <project_vertex>
        vec4 wp=vec4(transformed,1.);vec3 wn=objectNormal;
        #ifdef USE_INSTANCING
        wp=instanceMatrix*wp;wn=mat3(instanceMatrix)*wn;vO+=instanceMatrix[3].xyz*.37;
        #endif
        vW=(modelMatrix*wp).xyz;vWN=mat3(modelMatrix)*wn;`);
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>\nvarying vec3 vW,vO,vWN;uniform float uTime,uWet,uRain;${NOISE}${FOG}${COVER}
        vec3 bumpN(vec3 n,vec3 p,float h){vec3 a=dFdx(p),b=dFdy(p);float f=gl_FrontFacing?1.:-1.;vec3 r1=cross(b,n),r2=cross(n,a);float det=dot(a,r1)*f;vec3 g=sign(det)*(dFdx(h)*r1+dFdy(h)*r2);return normalize(abs(det)*n-g);}
        float gDetail,gWet,gShade=1.,gCov=0.,gOut=1.;${pars}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        {vec3 q=${space === 'world' ? 'vW' : 'vO'}*${scale.toFixed(3)};
        float a=fbm3(q),b=n3(q*9.);gDetail=a*.7+b*.3;
        diffuseColor.rgb*=mix(1.,.45+a*1.15,${vary.toFixed(3)});
        float dirt=smoothstep(.42,.75,fbm3(q*.45+3.))*${grime.toFixed(3)};
        diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.34,.28,.24),dirt);
        vec3 wn=normalize(vWN);float upN=clamp(wn.y,0.,1.);gOut=1.-shelter(vW);gShade=mix(1.,cloudShade(vW),step(.01,uCloud));
        gWet=mix(min(uWet,.14),uWet,gOut)*${wet.toFixed(2)}*(.45+.55*upN);
        ${color}
        ${crack ? `if(uDamage>.01){float ck=abs(fbm3(vW*.62+fbm3(vW*1.7)*.8)-.47),zone=smoothstep(.82-uDamage*.5,.9-uDamage*.42,n3(vW*.33+5.));float line=smoothstep(.02,.004,ck)*zone*${crack.toFixed(2)};float chip=smoothstep(.97-uDamage*.3,1.-uDamage*.28,n3(vW*1.15+2.)*.7+n3(vW*4.7)*.3)*${crack.toFixed(2)};
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.2,.17,.15)*(.5+b),chip);diffuseColor.rgb*=1.-.85*line;gDetail-=line*1.6+chip*1.2;diffuseColor.rgb*=1.-.45*uDamage*smoothstep(.45,.8,fbm3(vW*.21+11.))*${crack.toFixed(2)};}` : ''}
        diffuseColor.rgb*=1.-.42*gWet;
        ${cover ? `float load=max(uSnow,max(uAsh,uSand));if(load>.005){float lie=${cover.toFixed(2)}*gOut,rag=(gDetail-.5)*.5+(n3(vW*.8)-.5)*.5;
          float sn=smoothstep(.62,.9,upN*.8+uSnow*.55+rag*.7)*smoothstep(0.,.25,uSnow)*lie;sn=max(sn,uSnow*lie*.35*smoothstep(.55,.75,n3(vW*2.2)+uSnow*.12)*step(.02,1.-upN));
          float as=smoothstep(.55,1.,upN*.75+uAsh*.5+rag)*smoothstep(0.,.3,uAsh)*.85*lie;float sa=smoothstep(.45,1.,upN*.7+uSand*.55+rag)*smoothstep(0.,.3,uSand)*.8*lie;
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.15,.142,.138)*(.75+.5*b),as);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.46,.31,.165)*(.8+.4*b),sa);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.74,.8,.9)*(.86+.2*a),sn);
          gCov=max(sn,max(as,sa));gWet*=1.-gCov;gDetail=mix(gDetail,.5+(b-.5)*.35,gCov);}` : ''}}`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
        roughnessFactor=clamp(roughnessFactor+(gDetail-.5)*.45,.06,1.);${rough}
        roughnessFactor=mix(roughnessFactor,min(roughnessFactor,.2),gWet*.85);roughnessFactor=mix(roughnessFactor,.92,gCov);`)
      .replace('#include <metalnessmap_fragment>', `#include <metalnessmap_fragment>\n${detail.metal ?? ''}metalnessFactor*=1.-gCov;`)
      .replace('#include <lights_fragment_begin>', LIGHTS)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        normal=bumpN(normal,-vViewPosition,gDetail*${bump.toFixed(4)}/(1.+vViewPosition.z*.07));`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\n${emissive}`)
      .replace('#include <fog_fragment>', '')
      .replace('#include <opaque_fragment>', '#include <opaque_fragment>\ngl_FragColor.rgb=airFog(min(gl_FragColor.rgb,vec3(6.)),vW,cameraPosition);');
    detail.patch?.(s);
  };
  m.customProgramCacheKey = () => JSON.stringify([space, scale, bump, vary, grime, wet, pars, color, emissive, rough, detail.metal, detail.key, cover, crack]);
  return m;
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
      float dust=.7+.6*n3(vWp*.55+vec3(uTime*.12,-uTime*.1,uTime*.07)),fall=uRain*.09*(.5+n2(vec2(dot(vWp.xz,vec2(9.,7.)),vWp.y*.8+uTime*17.)))+uSnowFall*.1+uSandFall*.12;
      gl_FragColor=vec4(uC*uOn*f*h*h*(.045+min(uFog,.07)*2.2+fall)*dust*smoothstep(0.,2.5,length(vV)),1.);}`
  });
  const mesh = new T.Mesh(g, m); mesh.renderOrder = 5; mesh.userData.on = m.uniforms.uOn; return mesh;
}
