// Reflet plan d'une salle : la scène vue de l'autre côté du sol ciré ou d'une glace. Une seconde vue, petite, floutée par la rugosité. Rien en Basse.
import * as T from 'three';
const SIZE = [0, 512, 768, 1024], BIAS = new T.Matrix4().set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1);
export const MIRROR = 'uniform sampler2D tMir;uniform mat4 uMir;uniform float uMirL,uMirK;';
// Fresnel : presque rien à la verticale, fort en rasant. Le grain de la matière casse le reflet, la rugosité l'étale.
export const FLOOR = '{vec4 mq=uMir*vec4(vW,1.);vec2 mu=mq.xy/mq.w+(normal-gSmooth).xy*vec2(.05,.12);float mv=saturate(dot(gSmooth,normalize(vViewPosition))),mr=clamp(roughnessFactor,0.,1.);vec3 mc=textureLod(tMir,mu,mr*uMirL).rgb*.5+textureLod(tMir,mu+vec2(0.,.006*mr),mr*uMirL+1.).rgb*.3+textureLod(tMir,mu-vec2(0.,.01*mr),mr*uMirL+2.).rgb*.2;float mf=(.045+.95*pow(1.-mv,4.))*uMirK*(1.-.75*mr);totalEmissiveRadiance+=min(mc,vec3(4.))*mf;}';
export class Mirror {
  constructor(plane, quality) {
    const s = SIZE[quality]; this.plane = plane; this.cam = new T.PerspectiveCamera(); this.matrix = new T.Matrix4(); this.target = new T.WebGLRenderTarget(s, Math.round(s * 0.5625), { type: T.HalfFloatType, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter }); this.uniforms = { tMir: { value: this.target.texture }, uMir: { value: this.matrix }, uMirL: { value: Math.log2(s) - 3.2 } };
  }
  render(r, scene, camera) {
    const c = this.cam, n = this.plane.normal, at = new T.Vector3().setFromMatrixPosition(camera.matrixWorld), side = this.plane.distanceToPoint(at); if (side <= 0.02 || !this.owner?.visible) return;
    const flip = v => v.addScaledVector(n, -2 * v.dot(n)), eye = at.clone().addScaledVector(n, -2 * side), to = flip(camera.getWorldDirection(new T.Vector3())).add(eye), up = flip(new T.Vector3(0, 1, 0).applyQuaternion(camera.quaternion)); c.position.copy(eye); c.up.copy(up); c.lookAt(to); c.updateMatrixWorld(); c.matrixWorldInverse.copy(c.matrixWorld).invert(); c.projectionMatrix.copy(camera.projectionMatrix); c.projectionMatrix.elements[8] *= -1; // la vue décalée à côté des panneaux se retourne avec l'image
    this.matrix.copy(BIAS).multiply(c.projectionMatrix).multiply(c.matrixWorldInverse);
    // Rien de ce qui passe derrière le plan n'apparaît.
    const p = this.plane.clone().applyMatrix4(c.matrixWorldInverse), v = new T.Vector4(p.normal.x, p.normal.y, p.normal.z, p.constant), e = c.projectionMatrix.elements, q = new T.Vector4((Math.sign(v.x) + e[8]) / e[0], (Math.sign(v.y) + e[9]) / e[5], -1, (1 + e[10]) / e[14]); v.multiplyScalar(2 / v.dot(q)); e[2] = v.x; e[6] = v.y; e[10] = v.z + 1; e[14] = v.w; c.projectionMatrixInverse.copy(c.projectionMatrix).invert();
    const old = r.getRenderTarget(), auto = r.shadowMap.autoUpdate, need = r.shadowMap.needsUpdate, clear = r.autoClear; r.shadowMap.autoUpdate = r.shadowMap.needsUpdate = false; r.autoClear = true; this.owner.visible = false; r.setRenderTarget(this.target); r.render(scene, c); r.setRenderTarget(old); this.owner.visible = true; r.shadowMap.autoUpdate = auto; r.shadowMap.needsUpdate = need; r.autoClear = clear;
  }
  dispose() { this.target.dispose(); }
}
