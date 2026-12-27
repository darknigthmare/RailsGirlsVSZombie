// Ce que toutes les particules partagent : la profondeur du décor déjà dessiné (contact doux), la brume éclairée de l'image d'avant (lampes et rayons), la zone de visée à garder nette.
import * as T from 'three';

export const near = {
  tDeep: { value: null }, uDeep: { value: new T.Vector3(0.1, 500, 0) }, // proche, lointain, 1 si la profondeur est lisible
  tAir: { value: null }, uAirN: { value: new T.Vector4(1, 1, 1, 0) }, uAirVP: { value: new T.Matrix4() }, // tranches de la grille de brume et 1 si elle existe
  uAim: { value: new T.Vector4(0, 0, 0, 1) }, uPix: { value: 0.002 } // x, y écran de −1 à 1, rayon, rapport largeur / hauteur ; taille d'un point à un mètre
};
const FAR = 72, COLS = 8; // mêmes bornes que src/render/gi/volume.js
// Lumière portée par l'air en w : lampes proches et rayons ombrés, lus dans la grille de brume. Sans grille, zéro.
export const AIR = /* glsl */`uniform sampler2D tAir;uniform vec4 uAirN,uAim;uniform mat4 uAirVP;
vec3 airLight(vec3 w){if(uAirN.w<.5)return vec3(0.);vec4 q=uAirVP*vec4(w,1.);if(q.w<.35||q.w>${FAR}.)return vec3(0.);vec2 uv=q.xy/q.w*.5+.5;if(min(uv.x,uv.y)<0.||max(uv.x,uv.y)>1.)return vec3(0.);
float s=clamp(floor(log(q.w/.35)/log(${FAR}./.35)*uAirN.z),0.,uAirN.z-1.);vec2 grid=vec2(${COLS}.,ceil(uAirN.z/${COLS}.));vec4 f=textureLod(tAir,(clamp(uv*uAirN.xy,vec2(.5),uAirN.xy-.5)/uAirN.xy+vec2(mod(s,${COLS}.),floor(s/${COLS}.)))/grid,0.);return min(f.rgb/max(f.a,.0008)*5.,vec3(2.5));}
// Autour du viseur, ce qui flotte s'efface : presque tout devant l'objectif, un peu plus loin.
float clearAim(vec4 clip,float far){if(uAim.z<=0.||clip.w<=0.)return 1.;vec2 d=clip.xy/clip.w-uAim.xy;d.x*=uAim.w;return mix(mix(.12,far,smoothstep(1.2,3.6,clip.w)),1.,smoothstep(uAim.z*.4,uAim.z,length(d)));}`;
// Fondu au contact du décor, sur « thick » mètres.
export const SOFT = /* glsl */`uniform highp sampler2D tDeep;uniform vec3 uDeep;
float contact(float thick){if(uDeep.z<.5)return 1.;float d=texelFetch(tDeep,ivec2(gl_FragCoord.xy),0).r,z=uDeep.x*uDeep.y/(uDeep.y-d*(uDeep.y-uDeep.x));return clamp((z-1./gl_FragCoord.w)/thick,0.,1.);}`;

let copy = null, stamp = -1, from = null, refused = false;
const drop = () => { copy?.depthTexture.dispose(); copy?.dispose(); copy = null; };
// Copie de la profondeur, une fois par image, juste avant la première nappe. En Basse la cible est lissée par la carte graphique et n'est pas lisible : le contact doux reste éteint.
export function deep(r, scene, camera, material) {
  const src = r.getRenderTarget(), u = near.uDeep.value, h = src?.height ?? r.domElement?.height ?? 720; near.uPix.value = 2 / (camera.projectionMatrix.elements[5] * h); material.uniformsNeedUpdate = true;
  if (near.off || !src?.depthTexture || src.samples || src.width < 200 || src.stencilBuffer || refused) { u.z = 0; return; }
  if (r.info.render.frame === stamp && from === src && copy) return; stamp = r.info.render.frame; from = src; u.z = 0;
  const type = src.depthTexture.type; if (copy && (copy.width !== src.width || copy.height !== src.height || copy.depthTexture.type !== type)) drop(); let fresh = false;
  if (!copy) { copy = new T.WebGLRenderTarget(src.width, src.height, { type: T.UnsignedByteType, depthTexture: new T.DepthTexture(src.width, src.height, type) }); r.initRenderTarget(copy); fresh = true; }
  const gl = r.getContext(), a = r.properties.get(src).__webglFramebuffer, b = r.properties.get(copy).__webglFramebuffer; if (!(a instanceof WebGLFramebuffer) || !(b instanceof WebGLFramebuffer)) return; if (fresh) while (gl.getError());
  gl.bindFramebuffer(gl.READ_FRAMEBUFFER, a); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, b); gl.blitFramebuffer(0, 0, src.width, src.height, 0, 0, src.width, src.height, gl.DEPTH_BUFFER_BIT, gl.NEAREST); gl.bindFramebuffer(gl.READ_FRAMEBUFFER, a); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, a);
  if (fresh && gl.getError()) { refused = true; drop(); return; } near.tDeep.value = copy.depthTexture; u.set(camera.near, camera.far, 1);
}
// Branche la grille de brume de l'image précédente (post.volume), en lecture seule.
export function lightFrom(volume) {
  const on = !near.off && !!(volume?.atlas?.[0]?.texture && volume.n && !volume.fresh); near.uAirN.value.w = on ? 1 : 0; near.tAir.value = on ? volume.atlas[0].texture : null; if (!on) return; const [x, y, z] = volume.n; near.uAirN.value.set(x, y, z, 1); near.uAirVP.value.copy(volume.old);
}
export function free() { drop(); near.tDeep.value = near.tAir.value = null; near.uDeep.value.z = near.uAirN.value.w = 0; stamp = -1; }
