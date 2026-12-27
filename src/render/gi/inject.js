// Branche la lumière globale sur toutes les matières de three.js, sans que personne ait à y penser :
//   - chaque matière éclairée (Standard, Physical, Toon, Lambert, Phong) reçoit les lampes en grille, les cascades, les sondes, le rebond et les reflets écran ;
//   - toute matière écrit aussi normale, rugosité et vitesse quand l'image en a besoin ;
//   - PointLight et SpotLight sont retirées du calcul de three.js et rangées dans la grille : leur nombre ne recompile plus rien.
// Une matière peut s'en passer avec material.userData.giOff = true.
import * as T from 'three';
import { LIGHTS, PROBES, NOISE1, SHADOWS, PACK } from './glsl.js';

const m4 = n => Array.from({ length: n }, () => new T.Matrix4()), v4 = n => Array.from({ length: n }, () => new T.Vector4());
// Uniformes communs. Les objets { value } sont partagés par référence : une seule écriture par image.
export const U = {
  tGiLights: { value: null }, uGiGrid: { value: new T.Vector4(0, 0, 2.5, 48) }, uGiLevels: { value: new T.Vector4(3, 7, 14, 0) },
  tGiSH: { value: null }, uGiVol: { value: new T.Vector3() }, uGiStep: { value: new T.Vector3(1, 1, 1) }, uGiNum: { value: new T.Vector3(1, 1, 1) },
  tGiShadow: { value: null }, uGiCsm: { value: m4(4) }, uGiCsmRect: { value: v4(4) }, uGiCsmInfo: { value: v4(4) }, uGiSpot: { value: m4(3) }, uGiSpotRect: { value: v4(3) }, uGiSpotInfo: { value: v4(3) }, uGiShadows: { value: new T.Vector4(0, 0, 5, 0) }, uGiSoft: { value: 0.02 },
  tGiScreen: { value: null }, uGiPrev: { value: new T.Matrix4() }, uGiReproj: { value: new T.Matrix4() }, uGiInv: { value: new T.Matrix4() }, uGiView: { value: new T.Vector4(1, 1, 0, 0) }, uGiFrame: { value: 0 },
  uGiOn: { value: new T.Vector4(0, 0, 0, 0) }, uGiKeep: { value: new T.Vector4(1, 1, 1, 0) }, uGiEnvPos: { value: new T.Vector4(0, 0, 0, 0) }, uGiEnvBox: { value: new T.Vector4(1, 1, 1, 1) },
  // Ombre d'ambiance de ce qui roule et de l'héroïne, que les sondes ne voient pas : [centre x, z, cosinus, sinus], [demi-largeur, demi-longueur, dessous, force], [pieds x, y, z, force].
  uGiUnder: { value: v4(3) }
};
// uGiOn : force des sondes, rebond et occlusion écran, reflets écran, ombre de contact. uGiKeep : part gardée de l'ambiance uniforme et de la lumière d'appoint quand les sondes prennent le relais, force des ombres (le ciel les efface quand le soleil cède la place à la lune).
export const state = { mrt: false, main: false, frame: 0, gl: null, lamps: new Set() };

const PARS = /* glsl */`
#define GI 1
varying vec3 vGiW;varying vec4 vGiP;
uniform highp sampler2DArray tGiScreen;uniform vec4 uGiOn,uGiKeep,uGiView,uGiEnvPos,uGiEnvBox;
${NOISE1}${LIGHTS}${PROBES}${SHADOWS}
uniform vec4 uGiUnder[3];
float giUnder(vec3 w,vec3 n){float u=1.;vec4 a=uGiUnder[0],b=uGiUnder[1],c=uGiUnder[2];float gap=b.z-w.y;
  if(b.w>0.&&gap>0.){vec2 d=w.xz-a.xy;d=abs(vec2(d.x*a.z-d.y*a.w,d.x*a.w+d.y*a.z))-b.xy;float e=length(max(d,0.))+min(max(d.x,d.y),0.);u-=b.w*(1.-smoothstep(-.5,.3+gap*1.5,e))*smoothstep(0.,.12,gap)*(.55+.45*n.y);}
  if(c.w>0.){vec2 d=w.xz-c.xz;u*=1.-c.w*exp(-dot(d,d)*7.)*smoothstep(.12,.03,abs(w.y-c.y))*smoothstep(.3,.8,n.y);}return u;}
vec3 giN=vec3(0.,1.,0.);vec2 giRM=vec2(1.,0.);float giContact=1.,giDark=0.;
// Image précédente, au même endroit de la surface : rebond, reflets et ombres de contact n'ont qu'une image de retard.
vec4 giScreen(float layer,vec4 off){if(vGiP.w<=0.)return off;vec2 q=vGiP.xy/vGiP.w*.5+.5;vec2 e=min(q,1.-q);return e.x<.002||e.y<.002?off:texture(tGiScreen,vec3(q,layer));}
// Reflet de l'environnement corrigé par la boîte de la rue : une vitrine reflète la façade d'en face, pas l'infini.
vec3 giBox(vec3 r){if(uGiEnvPos.w<.5)return r;vec3 lo=uGiEnvPos.xyz-vec3(uGiEnvBox.x,uGiEnvBox.y,uGiEnvBox.z),hi=uGiEnvPos.xyz+vec3(uGiEnvBox.x,uGiEnvBox.w,uGiEnvBox.z);vec3 p=clamp(vGiW,lo+.05,hi-.05),t=max((hi-p)/r,(lo-p)/r);float k=min(t.x,min(t.y,t.z));return normalize(p+r*k-uGiEnvPos.xyz);}
`;
const OUT = /* glsl */`
layout(location=1) out highp vec4 giG0;layout(location=2) out highp vec4 giG1;
${PACK}`;

// Remplace le reflet IBL de three.js par sa version corrigée et ajoute lampes, sondes, rebond et reflets.
const LOCAL = /* glsl */`
#if defined( RE_Direct )
{uvec4 giIds=giCell(vGiW);vec3 giNg=inverseTransformDirection(geometryNormal,viewMatrix);
for(int giK=0;giK<16;giK++){uint id=giId(giIds,giK);if(id==0u)break;vec3 gd;float gl;int gs;directLight.color=giLamp(id,vGiW,gd,gl,gs);if(directLight.color==vec3(0.))continue;
  directLight.direction=normalize((viewMatrix*vec4(gd,0.)).xyz);directLight.visible=true;
  #ifdef USE_SHADOWMAP
  if(gs>=0&&gs<uGiShadows.y&&receiveShadow)directLight.color*=giNear(gs,vGiW,giNg,gl_FragCoord.xy);
  #endif
  RE_Direct(directLight,geometryPosition,geometryNormal,geometryViewDir,geometryClearcoatNormal,material,reflectedLight);}}
#endif
`;
const INDIRECT = /* glsl */`
{vec3 nw=inverseTransformDirection(geometryNormal,viewMatrix),e=vec3(0.);giN=nw;float f=0.;if(uGiOn.x>0.)f=giProbe(vGiW,nw,e)*uGiOn.x;
vec4 s=uGiOn.y>0.?giScreen(0.,vec4(0.,0.,0.,1.)):vec4(0.,0.,0.,1.);s=mix(vec4(0.,0.,0.,1.),s,uGiOn.y);float under=giUnder(vGiW,nw);
// Occlusion : une surface dégagée reste intacte ; un angle, un pied de mur ou un dessous de corniche se creuse nettement (uGiKeep.z = contraste).
s.a=pow(clamp(s.a*1.07,0.,1.),uGiKeep.z)*under;s.rgb*=mix(1.,s.a,.5);reflectedLight.directDiffuse*=mix(1.,s.a,.85);reflectedLight.directSpecular*=mix(1.,s.a,.6);
// À l'ombre du soleil, le ciel proche du soleil manque aussi : l'ambiance baisse, d'autant plus que le soleil est fort.
if(giDark>0.)s.a*=1.-.5*giDark/(giDark+dot(irradiance,vec3(.27))+1e-4);
#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )
iblIrradiance=mix(iblIrradiance,e,f)*s.a;irradiance=irradiance*mix(1.,uGiKeep.x,f)*s.a+s.rgb;
#elif defined( RE_IndirectDiffuse )
irradiance=(irradiance*mix(1.,uGiKeep.x,f)+e*f)*s.a+s.rgb;
#endif
#if defined( STANDARD ) && defined( RE_IndirectSpecular )
giRM=vec2(material.roughness,metalnessFactor);radiance*=mix(1.,computeSpecularOcclusion(saturate(dot(geometryNormal,geometryViewDir)),s.a,material.roughness),uGiOn.y)*mix(1.,under,.75);
if(uGiOn.z>0.&&material.roughness<.6){vec4 r=giScreen(1.,vec4(0.))*uGiOn.z;radiance=radiance*(1.-r.a)+r.rgb;}
#endif
}
`;
const LIT = /#include <lights_fragment_begin>|IncidentLight directLight;/, MAIN = /void\s+main\s*\(\s*(?:void)?\s*\)\s*\{/;

function patchVertex(v) {
  if (!v.includes('#include <project_vertex>')) return null;
  v = v.replace(MAIN, `varying vec3 vGiW;varying vec4 vGiP;uniform mat4 uGiPrev;
    #if GI_MRT
    layout(location=13) in vec4 giRow0;layout(location=14) in vec4 giRow1;layout(location=15) in vec4 giRow2;
    #endif
    #if GI_MRT && defined( USE_SKINNING )
    mat4 giBone(float i){ivec2 s=textureSize(boneTexture,0);int j=int(i)*4,x=j%s.x,y=j/s.x;if(s.y>=s.x*2)y+=s.x;return mat4(texelFetch(boneTexture,ivec2(x,y),0),texelFetch(boneTexture,ivec2(x+1,y),0),texelFetch(boneTexture,ivec2(x+2,y),0),texelFetch(boneTexture,ivec2(x+3,y),0));}
    #endif
    void main(){`);
  return v.replace('#include <project_vertex>', `#include <project_vertex>
    {vec4 g=vec4(transformed,1.);
    #ifdef USE_BATCHING
    g=batchingMatrix*g;
    #endif
    #ifdef USE_INSTANCING
    g=instanceMatrix*g;
    #endif
    vec4 q=modelMatrix*g;vGiW=q.xyz;
    #if GI_MRT
      #ifdef USE_SKINNING
      q=giBone(skinIndex.x)*skinVertex*skinWeight.x+giBone(skinIndex.y)*skinVertex*skinWeight.y+giBone(skinIndex.z)*skinVertex*skinWeight.z+giBone(skinIndex.w)*skinVertex*skinWeight.w;q/=max(q.w,1e-4);
      if(dot(giRow0.xyz,giRow0.xyz)>1e-9)q=vec4(dot(giRow0,q),dot(giRow1,q),dot(giRow2,q),1.); // corps qui avance sans changer de pose
      #else
      if(dot(giRow0.xyz,giRow0.xyz)>1e-9)q=vec4(dot(giRow0,g),dot(giRow1,g),dot(giRow2,g),1.);
      #endif
      #if defined( RIG ) && defined( USE_BATCHING )
      q=modelMatrix*getBatchingMatrix(getIndirectIndex(gl_DrawID)+1.)*vec4(transformed,1.); // équipages : la place d'avant suit celle d'aujourd'hui
      #endif
    #endif
    vGiP=uGiPrev*q;}`);
}
// Lumières de three.js : la première reçoit nos cascades et l'ombre de contact, les suivantes (appoint) s'effacent quand les sondes éclairent.
function patchLights(f) {
  f = f.replace('#include <lights_fragment_begin>', T.ShaderChunk.lights_fragment_begin);
  const at = f.indexOf('getShadow( directionalShadowMap'); if (at > 0) { const a = f.lastIndexOf('\n', at), b = f.indexOf('\n', at); f = f.slice(0, a) + '\n\t\t{ float giS = receiveShadow ? mix( 1.0, giSun( vGiW, inverseTransformDirection( geometryNormal, viewMatrix ), gl_FragCoord.xy ) * giContact, uGiKeep.w ) : 1.0; giDark += ( 1.0 - giS ) * dot( directLight.color, vec3( .3333 ) ); directLight.color *= giS; }' + f.slice(b); }
  f = f.replace('getDirectionalLightInfo( directionalLight, directLight );', 'getDirectionalLightInfo( directionalLight, directLight );\n#if ( UNROLLED_LOOP_INDEX > 0 )\ndirectLight.color*=uGiKeep.y;\n#endif');
  f = f.replace('IncidentLight directLight;', 'IncidentLight directLight;\nif(uGiOn.w>0.)giContact=mix(1.,giScreen(2.,vec4(1.)).r,uGiOn.w);');
  return f.replace('#include <lights_fragment_maps>', `${LOCAL}\n#include <lights_fragment_maps>\n${INDIRECT}`);
}

export function patch(s, material) {
  if (material.userData.giOff || material.isRawShaderMaterial || PMREM.test(material.name) || material.isMeshDepthMaterial || material.isMeshDistanceMaterial) return;
  const v = material.isShaderMaterial ? null : patchVertex(s.vertexShader), clear = material.transparent === true, own = !v;
  let f = s.fragmentShader; const defs = `#define GI_MRT ${state.mrt ? 1 : 0}\n`;
  if (!MAIN.test(f)) return;
  if (own) {
    // Matière écrite à la main : on n'y ajoute que les tampons. La vitesse vient de la caméra, la normale de la profondeur.
    if (!state.mrt || /\bgiG0\b/.test(f)) return; Object.assign(s.uniforms, { uGiReproj: U.uGiReproj, uGiInv: U.uGiInv, uGiView: U.uGiView });
    s.fragmentShader = f.replace(MAIN, `${OUT}uniform mat4 uGiReproj,uGiInv;uniform vec4 uGiView;void giMain(){`) + (clear ? '\nvoid main(){giMain();giG0=vec4(0.);giG1=vec4(0.);}' : `
      void main(){vec3 q=vec3(gl_FragCoord.xy/uGiView.xy,gl_FragCoord.z)*2.-1.;vec4 w=uGiInv*vec4(q,1.),p=uGiReproj*vec4(q,1.);w.xyz/=w.w;vec3 n=cross(dFdx(w.xyz),dFdy(w.xyz));giMain();
        giG0=giPack(dot(n,n)>0.?normalize(n):vec3(0.,1.,0.),1.,0.);giG1=vec4(gl_FragCoord.xy/uGiView.xy-uGiView.zw-(p.xy/p.w*.5+.5),0.,0.);}`);
    return;
  }
  const lit = f.includes('#include <lights_pars_begin>') && LIT.test(f);
  // La lueur propre d'une surface opaque (néon, œil, cellule, écran) passe dans l'alpha, au-dessus de 1 : le halo part d'elle, pas d'un mur clair ni de la neige.
  if (!clear) f = f.replace('#include <opaque_fragment>', `#include <opaque_fragment>\n${f.includes('totalEmissiveRadiance') ? 'gl_FragColor.a=1.+smoothstep(.3,1.3,max(totalEmissiveRadiance.r,max(totalEmissiveRadiance.g,totalEmissiveRadiance.b)));' : material.isMeshBasicMaterial ? 'gl_FragColor.a=1.+smoothstep(1.,1.6,max(outgoingLight.r,max(outgoingLight.g,outgoingLight.b)));' : ''}`);
  s.vertexShader = defs + v; Object.assign(s.uniforms, U);
  if (lit) f = patchLights(f);
  f = f.replace(MAIN, `${lit ? PARS : 'varying vec3 vGiW;varying vec4 vGiP;uniform vec4 uGiView;vec3 giN=vec3(0.,1.,0.);vec2 giRM=vec2(1.,0.);'}${state.mrt ? OUT : ''}\nvoid giMain(){`);
  s.fragmentShader = defs + f + (!state.mrt ? '\nvoid main(){giMain();}' : clear ? '\nvoid main(){giMain();giG0=vec4(0.);giG1=vec4(0.);}' : `
    void main(){vec3 gn=cross(dFdx(vGiW),dFdy(vGiW));giN=dot(gn,gn)>0.?normalize(gn):giN;giMain();giG0=giPack(giN,giRM.x,giRM.y);giG1=vec4(gl_FragCoord.xy/uGiView.xy-uGiView.zw-(vGiP.xy/vGiP.w*.5+.5),0.,0.);}`);
}

// --- Accroches, posées une seule fois ------------------------------------------------------------------------------------------------------------------
// deep : une retouche peut en appeler une autre (matière dérivée) ; seule la plus extérieure ajoute la lumière.
let deep = 0; const PMREM = /^(SphericalGaussianBlur|PMREM|CubemapToCubeUV|EquirectangularToCubeUV)/;
const NONE = new T.Layers(); NONE.set(31);
function install() {
  const M = T.Material.prototype, baseKey = M.customProgramCacheKey;
  if (Object.getOwnPropertyDescriptor(M, 'onBeforeCompile')?.get) return;
  Object.defineProperty(M, 'onBeforeCompile', { configurable: true, get() { return this._giHook ??= hook(this, null); }, set(fn) { this._giHook = hook(this, fn?.giOf ?? fn); } });
  function hook(m, fn) { const h = (s, r) => { deep++; try { fn?.call(m, s, r); } finally { deep--; } if (!deep) patch(s, m); }; h.giOf = fn; h.toString = () => String(fn ?? ''); return h; }
  Object.defineProperty(M, 'customProgramCacheKey', { configurable: true, get() { return () => `${this._giKey ? this._giKey() : baseKey.call(this)}|gi${state.mrt ? 1 : 0}${this.transparent ? 't' : ''}${this.userData.giOff ? 'x' : ''}`; }, set(fn) { this._giKey = fn; } });
  // Les lampes ponctuelles sortent des calques visibles : three.js ne les compte plus, la grille les prend.
  for (const L of [T.PointLight, T.SpotLight]) Object.defineProperty(L.prototype, 'layers', { configurable: true, get() { return NONE; }, set() { state.lamps.add(new WeakRef(this)); } });
  // Squelettes : la texture d'os garde aussi la pose précédente, dans sa moitié basse.
  const S = T.Skeleton.prototype, update = S.update;
  S.computeBoneTexture = function () {
    const size = Math.max(4, Math.ceil(Math.sqrt(this.bones.length * 4) / 4) * 4), data = new Float32Array(size * size * 8); data.set(this.boneMatrices.subarray(0, this.bones.length * 16)); data.set(this.boneMatrices.subarray(0, this.bones.length * 16), size * size * 4);
    const t = new T.DataTexture(data, size, size * 2, T.RGBAFormat, T.FloatType); t.needsUpdate = true; this.boneMatrices = data; this.boneTexture = t; return this;
  };
  S.update = function () {
    this._giStill = false; const half = this.boneTexture ? this.boneMatrices.length / 2 : 0, n = this.bones.length * 16, fresh = half && this._giFrame !== state.frame, first = this._giFrame === undefined || state.frame - this._giFrame > 3;
    if (fresh) this.boneMatrices.copyWithin(half, 0, n); update.call(this); if (fresh) { if (first) this.boneMatrices.copyWithin(half, 0, n); this._giFrame = state.frame; }
  };
  // Pose sautée pour économiser (stream/foes.js) : rien n'a bougé depuis l'image d'avant, la pose précédente devient celle-ci. Sans cela le corps gardait la vitesse de sa dernière pose et bavait dans le lissage temporel.
  S.settle = function () {
    if (!this.boneTexture || this._giFrame === state.frame) return; this._giFrame = state.frame; if (this._giStill) return; this._giStill = true; this.boneMatrices.copyWithin(this.boneMatrices.length / 2, 0, this.bones.length * 16); this.boneTexture.needsUpdate = true;
  };
  // Objets rigides : la matrice de l'image précédente passe par trois attributs constants.
  T.Object3D.prototype.onBeforeRender = before;
}
const rec = new WeakMap(), DRIFT = new T.Matrix4();
export function before() {
  if (!state.main || this.geometry?.attributes.giRow0) return; const e = (this.isSkinnedMesh ? DRIFT.multiplyMatrices(this.matrixWorld, this.bindMatrixInverse) : this.matrixWorld).elements; // squelette : écart entre le support et la pose, nul quand la pose est fraîche
  let r = rec.get(this);
  if (!r) rec.set(this, r = { f: -9, a: new Float32Array(12), b: new Float32Array(12) });
  if (r.f !== state.frame) { const t = r.a; r.a = r.b; r.b = t; for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) t[i * 4 + j] = e[i + j * 4]; if (state.frame - r.f > 3) r.a.set(t); r.f = state.frame; }
  const { gl } = state, a = r.a; gl.vertexAttrib4f(13, a[0], a[1], a[2], a[3]); gl.vertexAttrib4f(14, a[4], a[5], a[6], a[7]); gl.vertexAttrib4f(15, a[8], a[9], a[10], a[11]);
}
// Un objet qui a déjà son propre onBeforeRender garde le sien ; on ajoute seulement le suivi de sa matrice.
export function adopt(o) { if (o.isMesh && Object.hasOwn(o, 'onBeforeRender') && !o.onBeforeRender.gi) { const own = o.onBeforeRender; o.onBeforeRender = function (...a) { before.call(this); own.apply(this, a); }; o.onBeforeRender.gi = true; } }

// Instances qui bougent vraiment : mesh.userData.velocity = true, puis track(mesh) après chaque mise à jour des matrices. L'ordre des instances ne doit pas changer d'une image à l'autre.
const A = new T.Matrix4(), B = new T.Matrix4();
export function track(mesh) {
  const n = mesh.instanceMatrix.count, g = mesh.geometry; let d = mesh.userData.giTrack;
  if (!d) { d = mesh.userData.giTrack = { old: mesh.instanceMatrix.array.slice(), world: mesh.matrixWorld.clone(), rows: [0, 1, 2].map(i => { const a = new T.InstancedBufferAttribute(new Float32Array(n * 4), 4); a.setUsage(T.DynamicDrawUsage); g.setAttribute('giRow' + i, a); return a; }) }; }
  for (let i = 0; i < mesh.count; i++) { B.fromArray(mesh.instanceMatrix.array, i * 16).invert(); A.fromArray(d.old, i * 16).premultiply(d.world).multiply(B); const e = A.elements; for (let r = 0; r < 3; r++) d.rows[r].setXYZW(i, e[r], e[r + 4], e[r + 8], e[r + 12]); }
  for (const a of d.rows) a.needsUpdate = true; d.old.set(mesh.instanceMatrix.array); d.world.copy(mesh.matrixWorld);
}
install();
