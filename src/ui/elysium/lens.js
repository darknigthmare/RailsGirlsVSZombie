// Image d'Elysium : une chaîne courte, à part de celle du siège pour ne pas toucher à ses réglages ni à ses sondes. Rendu, halo, étalonnage.
import * as T from 'three';
import { gi } from '../../render/gi/index.js';
import { U } from '../../render/gi/inject.js';
import { LightGrid } from '../../render/lights/grid.js';
import { downPass, upPass, gradePass } from '../../render/gi/image.js';
import { draw, rt } from '../../render/gi/pass.js';
const focus = new T.Vector3(), keep = new T.Vector4();
export class Lens {
  constructor(renderer, scene, camera, quality) { Object.assign(this, { renderer, scene, camera, samples: quality ? 4 : 0, levels: quality ? 5 : 3, down: downPass(), up: upPass(), grade: gradePass(), chain: [] }); const u = this.grade.uniforms; u.uExposure.value = 1.4; u.uEdge.value = 1; u.uGrain.value = 0.6; u.uBloom.value = 0.2; }
  resize(w, h) { this.drop(); this.target = new T.WebGLRenderTarget(w, h, { type: T.HalfFloatType, samples: this.samples }); for (let i = 0, a = w / 2, b = h / 2; i < this.levels && b > 4; i++, a /= 2, b /= 2) this.chain.push([rt(a, b), rt(a, b)]); const u = this.grade.uniforms; u.uAspect.value = w / h; u.uTexel.value.set(1 / w, 1 / h); }
  // lamps : vrai quand des lampes ordinaires éclairent une vraie pilote ; la grille de lumière du jeu les prend en charge.
  render(t, lamps, at) {
    const r = this.renderer, on = U.uGiOn.value, x = on.x, shadow = r.shadowMap.autoUpdate; keep.copy(U.uGiKeep.value); this.scene.updateMatrixWorld(); this.camera.updateMatrixWorld();
    if (lamps) { const g = gi.grid ??= new LightGrid(); g.base = at.y; g.update(this.scene, focus.set(at.x, at.y + 1, at.z), t); g.flush(); } on.x = on.y = on.z = on.w = 0; U.uGiKeep.value.set(1, 1, 1, 0); r.shadowMap.autoUpdate = false;
    r.setRenderTarget(this.target); r.render(this.scene, this.camera); on.x = x; U.uGiKeep.value.copy(keep);
    const n = this.chain.length, c = this.chain, d = this.down.uniforms, u = this.up.uniforms, g = this.grade.uniforms; let from = this.target.texture; for (let i = 0; i < n; i++) { d.tColor.value = from; d.uFirst.value = i ? 0 : 1; draw(r, this.down, c[i][0]); from = c[i][0].texture; }
    for (let i = n - 2; i >= 0; i--) { u.tColor.value = i === n - 2 ? c[i + 1][0].texture : c[i + 1][1].texture; u.tBase.value = c[i][0].texture; u.uMix.value = 0.85; draw(r, this.up, c[i][1]); }
    g.tBloom.value = c[0][n > 1 ? 1 : 0].texture; g.tColor.value = this.target.texture; g.uTime.value = t % 1000; draw(r, this.grade, null); r.shadowMap.autoUpdate = shadow;
  }
  drop() { this.target?.dispose(); for (const p of this.chain) for (const o of p) o.dispose(); this.chain = []; }
  dispose() { this.drop(); this.down.dispose(); this.up.dispose(); this.grade.dispose(); }
}
