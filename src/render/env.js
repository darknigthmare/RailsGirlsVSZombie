// Uniformes partagés par tout le décor et fabrique de matériaux : grain, usure, humidité, brume en hauteur.
import * as T from 'three';
import { NOISE } from './glsl.js';

export const G = {
  uTime: { value: 0 }, uWet: { value: 0.35 }, uRain: { value: 0 }, uFogTint: { value: new T.Color(0.2, 0.12, 0.16) }, uFogSun: { value: new T.Color(1, 0.5, 0.4) },
  uSunDir: { value: new T.Vector3(0, 0.2, -1) }, uFog: { value: 0.012 }, uFogTop: { value: 16 }, uFlashLight: { value: 0 }, uScorch: { value: new T.Vector4(0, 0, 0, 0) }
};

export const FOG = /* glsl */`
uniform vec3 uFogTint,uFogSun,uSunDir;uniform float uFog,uFogTop,uFlashLight;
vec3 airFog(vec3 col,vec3 w,vec3 cam){
  vec3 r=w-cam;float l=length(r);vec3 d=r/max(l,1e-3);
  float hA=max(cam.y,0.)/uFogTop,hB=max(w.y,0.)/uFogTop,dh=hB-hA;
  float avg=abs(dh)<1e-3?exp(-hA):(exp(-hA)-exp(-hB))/dh;
  float f=1.-exp(-l*uFog*avg);
  float s=pow(max(dot(d,uSunDir),0.),5.);
  return mix(col,uFogTint*(1.+uFlashLight*2.)+uFogSun*s*.55,clamp(f,0.,1.));
}`;

// opts : paramètres de MeshStandardMaterial. detail : { space, scale, bump, vary, grime, extraPars, extraColor, extraEmissive }.
export function pbr(opts = {}, detail = {}) {
  const { space = 'world', scale = 1.4, bump = 0.012, vary = 0.35, grime = 0.4, wet = 1, pars = '', color = '', emissive = '', rough = '' } = detail;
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
      .replace('#include <common>', `#include <common>\nvarying vec3 vW,vO,vWN;uniform float uTime,uWet,uRain;${NOISE}${FOG}
        vec3 bumpN(vec3 n,vec3 p,float h){vec3 a=dFdx(p),b=dFdy(p);float f=gl_FrontFacing?1.:-1.;vec3 r1=cross(b,n),r2=cross(n,a);float det=dot(a,r1)*f;vec3 g=sign(det)*(dFdx(h)*r1+dFdy(h)*r2);return normalize(abs(det)*n-g);}
        float gDetail,gWet;${pars}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        {vec3 q=${space === 'world' ? 'vW' : 'vO'}*${scale.toFixed(3)};
        float a=fbm3(q),b=n3(q*9.);gDetail=a*.7+b*.3;
        diffuseColor.rgb*=mix(1.,.45+a*1.15,${vary.toFixed(3)});
        float dirt=smoothstep(.42,.75,fbm3(q*.45+3.))*${grime.toFixed(3)};
        diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.34,.28,.24),dirt);
        vec3 wn=normalize(vWN);gWet=uWet*${wet.toFixed(2)}*(.45+.55*clamp(wn.y,0.,1.));
        ${color}
        diffuseColor.rgb*=1.-.42*gWet;}`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
        roughnessFactor=clamp(roughnessFactor+(gDetail-.5)*.45,.06,1.);${rough}
        roughnessFactor=mix(roughnessFactor,min(roughnessFactor,.2),gWet*.85);`)
      .replace('#include <metalnessmap_fragment>', `#include <metalnessmap_fragment>\n${detail.metal ?? ''}`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        normal=bumpN(normal,-vViewPosition,gDetail*${bump.toFixed(4)}/(1.+vViewPosition.z*.07));`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\n${emissive}`)
      .replace('#include <fog_fragment>', '')
      .replace('#include <opaque_fragment>', '#include <opaque_fragment>\ngl_FragColor.rgb=airFog(min(gl_FragColor.rgb,vec3(6.)),vW,cameraPosition);');
    detail.patch?.(s);
  };
  m.customProgramCacheKey = () => JSON.stringify([space, scale, bump, vary, grime, wet, pars, color, emissive, rough, detail.metal, detail.key]);
  return m;
}

export function glow(color, power = 4) {
  return new T.MeshBasicMaterial({ color: new T.Color(color).multiplyScalar(power), fog: false });
}
