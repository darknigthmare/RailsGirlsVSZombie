// Volumes : une grille alignée à la caméra (froxels) reçoit la lumière du soleil ombré et des lampes proches, puis un court trajet l'additionne le long du regard.
// La brume elle-même reste celle des matières (airFog) : ici on n'ajoute que la lumière qui s'y accroche, donc aucun voile gris.
import * as T from 'three';
import { U } from './inject.js';
import { LIGHTS, PROBES, SHADOWS, NOISE1 } from './glsl.js';
import { pass, draw, rt } from './pass.js';

export const REACH = 72;
const COLS = 8;
export class Volume {
  constructor(renderer, cfg, G) {
    this.renderer = renderer; const [x, y, z] = this.n = cfg.volume, rows = Math.ceil(z / COLS); this.old = new T.Matrix4(); this.fresh = true;
    this.atlas = [0, 1].map(() => rt(x * COLS, y * rows)); this.beam = null;
    const v = this.view = { uTan: { value: new T.Vector2(1, 1) }, uWorld: { value: new T.Matrix4() }, uOld: { value: new T.Matrix4() }, uEye: { value: new T.Vector3() }, uKeep: { value: 0 }, uSunE: { value: new T.Color() }, uSunDir: G.uSunDir, uFog: G.uFog, uFogTop: G.uFogTop, uFogTint: G.uFogTint, uRain: G.uRain, uCloudMap: G.uCloudMap, uCloudXf: G.uCloudXf, uShade: { value: 1 }, uTime: G.uTime, uGain: { value: 1 }, uShaft: { value: 1 }, uRayA: G.uRayA, uRayB: G.uRayB, uRayC: G.uRayC, uRays: G.uRays, uGiFrame: U.uGiFrame, tPast: { value: null } };
    const C = `const vec3 N=vec3(${x}.,${y}.,${z}.);const float COLS=${COLS}.,ROWS=${rows}.,REACH=${REACH}.;float zOf(float k){return .35*pow(REACH/.35,k);}float kOf(float z){return log(max(z,.35)/.35)/log(REACH/.35);}
      vec4 froxel(sampler2D t,vec2 uv,float k){vec2 q=clamp(uv*N.xy,vec2(.5),N.xy-.5)/N.xy/vec2(COLS,ROWS);float s=clamp(k*N.z-.5,0.,N.z-1.),a=floor(s),b=min(a+1.,N.z-1.);return mix(textureLod(t,q+vec2(mod(a,COLS)/COLS,floor(a/COLS)/ROWS),0.),textureLod(t,q+vec2(mod(b,COLS)/COLS,floor(b/COLS)/ROWS),0.),s-a);}`;
    const take = k => Object.fromEntries(k.map(n => [n, U[n]]));
    this.light = pass({ ...take(['tGiLights', 'uGiGrid', 'uGiLevels', 'tGiSH', 'uGiVol', 'uGiStep', 'uGiNum', 'uGiOn', 'tGiShadow', 'uGiCsm', 'uGiCsmRect', 'uGiCsmInfo', 'uGiSpot', 'uGiSpotRect', 'uGiSpotInfo', 'uGiShadows', 'uGiSoft']), ...v }, `${C}${NOISE1}${LIGHTS}${PROBES}${SHADOWS}
      uniform sampler2D tPast,uCloudMap;uniform vec4 uCloudXf;uniform float uShade;uniform vec2 uTan;uniform mat4 uWorld,uOld;uniform vec3 uEye,uSunE,uSunDir,uFogTint;uniform vec4 uGiOn;uniform float uKeep,uFog,uFogTop,uRain,uTime,uShaft;
      float h3(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+1.),f.x),f.y),f.z);}
      float hg(float c,float g){float q=1.+g*g-2.*g*c;return (1.-g*g)/(12.566*q*sqrt(q));}
      void main(){vec2 a=gl_FragCoord.xy/N.xy,t=floor(a);float sl=t.x+t.y*COLS;if(sl>=N.z){o=vec4(0.);return;}float j=giIgn(gl_FragCoord.xy+sl*7.);vec2 uv=fract(a);float k=(sl+j)/N.z,z=zOf(k);
        vec3 w=(uWorld*vec4((uv*2.-1.)*uTan*z,-z,1.)).xyz,d=normalize(w-uEye);float dens=min(uFog,.07)*exp(-max(w.y,0.)/uFogTop)*(.55+.9*n3(w*.22+vec3(uTime*.11,-uTime*.03,uTime*.07)))+uRain*.004*exp(-max(w.y,0.)*.05)+.0012;
        // Soleil ou lune : la brume des matières porte déjà la lueur moyenne ; on n'ajoute que le relief des rayons.
        vec3 s=uSunE*hg(dot(d,uSunDir),.62)*mix(1.,giSun(w,vec3(0.),gl_FragCoord.xy),uShade)*.13*uShaft;
        // Même ombre de nuages que le sol : les rayons passent par les trouées du ciel.
        if(uCloudXf.w>.01){vec2 cp=w.xz-uSunDir.xz/max(uSunDir.y,.3)*w.y;s*=mix(1.,smoothstep(.05,.8,textureLod(uCloudMap,cp*uCloudXf.x+uCloudXf.yz,0.).r),uCloudXf.w);}
        uvec4 ids=giCell(w);for(int i=0;i<12;i++){uint id=giId(ids,i);if(id==0u)break;vec3 q;float l;int sh;vec3 c=giLamp(id,w,q,l,sh);if(c==vec3(0.))continue;c*=smoothstep(.0,.6,l);if(sh>=0&&sh<uGiShadows.y)c*=giNear(sh,w,vec3(0.),gl_FragCoord.xy);s+=min(c,vec3(14.))*(.008+.22*hg(dot(d,q),.35));}
        vec4 now=vec4(s*dens,dens);
        // Passé de la même portion d'air.
        vec3 cw=(uWorld*vec4((uv*2.-1.)*uTan*zOf((sl+.5)/N.z),-zOf((sl+.5)/N.z),1.)).xyz;vec4 q=uOld*vec4(cw,1.);vec2 p=q.xy/q.w*.5+.5;float keep=uKeep;if(q.w<=0.||any(lessThan(p,vec2(0.)))||any(greaterThan(p,vec2(1.))))keep=0.;if(keep>0.){vec4 h=froxel(tPast,p,kOf(q.w));now=mix(now,h,keep);}o=max(now,vec4(0.));}`);
    this.sum = pass({ tAtlas: { value: null }, tDepth: { value: null }, uClip: { value: new T.Vector2(0.1, 500) }, ...v }, `${C}${NOISE1}uniform sampler2D tAtlas,tDepth;uniform vec2 uClip,uTan;uniform float uGain,uTime;uniform mat4 uWorld;uniform vec3 uEye;uniform vec4 uRayA[8],uRayB[8],uRayC[8];uniform int uRays;
      float h3(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+1.),f.x),f.y),f.z);}
      // Faisceaux du lieu, sans pas ni trame : ce qu'un regard traverse d'un cône de lumière a une formule. La profondeur de l'image les coupe, donc la horde et le décor s'y découpent.
      // Un faisceau n'est pas un tube plein : des traits fins et inégaux le partagent en long, plus serrés au départ. x : écart à l'axe, en rayons.
      float n1(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(fract(sin(i*91.7+3.1)*4375.5),fract(sin(i*91.7+94.8)*4375.5),f);}
      // fp : largeur d'un point de l'image, en rayons ; un trait plus fin que lui s'efface au lieu de se hacher.
      float traits(float x,float id,float fp){return .12+1.75*smoothstep(.34,.8,mix(.5,n1(x*3.4+id*17.),1.-smoothstep(.25,.7,fp*3.4))*.62+mix(.5,n1(x*9.3+id*31.),1.-smoothstep(.15,.45,fp*9.3))*.38);}
      vec3 shafts(vec3 d,float far){vec3 c=vec3(0.);for(int i=0;i<8;i++){if(i>=uRays)break;vec3 a=uRayA[i].xyz,v=uRayB[i].xyz-a;float L=length(v);v/=L;vec3 w=uEye-a;float b=dot(d,v),q=max(1.-b*b,.02),dw=dot(d,w),vw=dot(v,w),s=(b*vw-dw)/q,t=clamp(vw+b*s,0.,L),k=t/L,r=mix(uRayA[i].w,uRayB[i].w,k);
        s=dot(a+v*t-uEye,d);float D=dot(uEye+d*s-a-v*t,normalize(cross(d,v)+1e-5))/r,e=exp(-D*D*2.2)*step(length(uEye+d*s-a-v*t),r*3.)*traits(D,float(i),2.*uTan.y*dFdy(vUv.y)*s/r),wide=r*.9/sqrt(q),cut=smoothstep(-wide,wide,far-s)*smoothstep(1.,6.,s+wide);
        float dust=.55+.9*n3((a+v*t)*vec3(.5,.35,.5)+vec3(uTime*.12,-uTime*.05,0.)+float(i)*7.);c+=uRayC[i].rgb*e*cut*dust*min(wide,6.)*(1.-.6*k)*smoothstep(0.,uRayC[i].w,k);
        // Là où le faisceau touche le sol ou un corps, il y pose sa couleur.
        if(far<200.){vec3 p=uEye+d*far-a;float h=clamp(dot(p,v),0.,L),g=length(p-v*h)/mix(uRayA[i].w,uRayB[i].w,h/L);c+=uRayC[i].rgb*exp(-g*g*1.6)*smoothstep(.35,.95,h/L)*2.2;}}return c;}
      void main(){float d=textureLod(tDepth,vUv,0.).r,z=min(2.*uClip.x*uClip.y/(uClip.y+uClip.x-(d*2.-1.)*(uClip.y-uClip.x)),REACH),k1=kOf(z),ray=length(vec3((vUv*2.-1.)*uTan,1.)),r=giIgn(gl_FragCoord.xy),t=1.,was=.35;vec3 s=vec3(0.);
        for(int i=0;i<${cfg.march};i++){float k=k1*(float(i)+r)/${cfg.march}.,at=zOf(k1*float(i+1)/${cfg.march}.),dz=(at-was)*ray;was=at;vec4 f=froxel(tAtlas,vUv,k);float e=exp(-f.a*dz);s+=t*f.rgb*dz*mix(1.,e,.5)*mix(.3,1.,smoothstep(1.2,7.,at));t*=e;}vec3 dir=normalize((uWorld*vec4((vUv*2.-1.)*uTan,-1.,0.)).xyz);if(uRays>0)s+=shafts(dir,(d>=1.?400.:2.*uClip.x*uClip.y/(uClip.y+uClip.x-(d*2.-1.)*(uClip.y-uClip.x)))*ray);
        // Plafond doux : un rayon éclaire l'air, il n'efface jamais ce qui est derrière.
        s/=1.+.55*max(s.r,max(s.g,s.b));o=vec4(s*uGain,z);}`);
  }
  resize(w, h) { this.beam?.dispose(); this.beam = rt(w / 4, h / 4, { minFilter: T.NearestFilter, magFilter: T.NearestFilter }); this.fresh = true; }
  // rays : force des rayons du moment, 0 à 1 (heure, météo, lieu).
  render(depth, camera, sunE, rays = 0) {
    const v = this.view, tan = Math.tan(camera.fov * Math.PI / 360) / camera.zoom; v.uTan.value.set(tan * camera.aspect, tan); v.uWorld.value.copy(camera.matrixWorld); v.uEye.value.setFromMatrixPosition(camera.matrixWorld); v.uOld.value.copy(this.old); v.uKeep.value = this.fresh ? 0 : 0.88; v.uSunE.value.copy(sunE); v.uShade.value = U.uGiKeep.value.w; v.uShaft.value = 1 + 0.9 * rays; v.tPast.value = this.atlas[0].texture;
    draw(this.renderer, this.light, this.atlas[1]); this.atlas.reverse(); this.sum.uniforms.tAtlas.value = this.atlas[0].texture; this.sum.uniforms.tDepth.value = depth; this.sum.uniforms.uClip.value.set(camera.near, camera.far); draw(this.renderer, this.sum, this.beam); this.old.multiplyMatrices(camera.userData.flat ?? camera.projectionMatrix, camera.matrixWorldInverse); this.fresh = false;
  }
  dispose() { for (const o of [...this.atlas, this.beam, this.light, this.sum]) o?.dispose(); }
}
