// Héroïne : le corps complet de près, un maillage allégé dès que l'écart tient sous une fraction de pixel, et une doublure très légère pour les ombres et les flaques. Le contour n'y est pas redessiné ; ailleurs il prend toujours un maillage plus léger que le corps.
// Rien à changer dans Pilot : on ne remplace que la géométrie de ses maillages, et on la rend dès qu'elle change de tenue.
import * as T from 'three';
import { levelsOf, pickLevel } from './lod.js';
import { OMBRE, REFLET } from './layers.js';

const P = new T.Vector3(), STEPS = [{ ratio: 0.45 }, { ratio: 0.22 }, { ratio: 0.07 }];
export class Heroine {
  constructor() { this.level = 0; this.limit = 0.45; }
  // Une fois par image, avant le rendu. height : hauteur de l'image en points.
  update(pilot, camera, height) {
    const body = pilot?.body; if (!body) return; if (this.of !== body) { this.free(); this.of = body; }
    if (!this.list?.includes(body.geometry)) { this.base = body.geometry; this.level = 0; this.L = levelsOf(this.base, { steps: STEPS, rank: 0 }); this.list = [this.base]; }
    const ready = this.L.state === 'prêt' && this.L.list.length; if (ready && this.list.length === 1) this.list.push(...this.L.list); this.double(pilot, ready);
    const seat = pilot.shown === 'Tourelle'; let n = 0; if (ready) // Au poste de tir, on la voit de dos et de loin : moins d'un point d'écart suffit, et son visage se passe de détail.
      { const d = P.setFromMatrixPosition(pilot.root.matrixWorld).setY(P.y + 1).distanceTo(camera.position), px = height * camera.projectionMatrix.elements[5] / 2 / Math.max(0.3, d - 0.5); n = Math.min(2, pickLevel(this.L.errors, px, this.level, this.limit * (seat ? 2 : 1))); }
    this.level = n; const g = this.list[n]; if (body.geometry !== g) body.geometry = g; const thin = n ? this.list[Math.min(2, n + 1)] : this.base.userData.low ?? g; if (pilot.outline.geometry !== thin) pilot.outline.geometry = thin; pilot.outline.visible = body.visible; this.tops(pilot, n > 0, seat);
  }
  // De loin, trait et ombre de la tête et des cheveux se contentent de versions à grands triangles. Le trait des cheveux garde les anneaux de la chevelure qu'il borde : plus large, il la percerait.
  tops(pilot, far, seat) {
    for (const k of ['mHead', 'mHair']) {
      const m = pilot[k], l = pilot[k + 'Line']; if (!l) continue;
      const full = m.geometry.userData.full ?? m.geometry, { low, mid, trait } = full.userData, thin = far ? trait ?? low ?? full : full, ghost = k === 'mHair' && this.wisp; if (mid) mid.userData.full = full;
      m.geometry = far && seat && mid ? mid : full; l.geometry = thin; const own = ghost && ghost.parent && far; if (ghost?.parent) { ghost.geometry = low ?? full; ghost.material = m.material; ghost.visible = m.visible; ghost.layers.set(REFLET); if (far) ghost.layers.enable(OMBRE); } m.castShadow = !own && thin === full; l.castShadow = !own && thin !== full;
    }
  }
  double(pilot, ready) {
    const { body, mHair } = pilot; if (!ready) { this.ghost?.removeFromParent(); this.wisp?.removeFromParent(); mHair?.layers.enable(REFLET); body.castShadow = true; body.layers.enable(REFLET); return; }
    const g = this.L.list.at(-1), o = this.ghost ??= new T.SkinnedMesh(g, body.material); if (o.geometry !== g) o.geometry = g; if (o.skeleton !== body.skeleton) o.bind(body.skeleton, body.bindMatrix); if (o.parent !== body.parent) { body.parent.add(o); o.frustumCulled = false; o.castShadow = true; o.name = 'doublure de l’héroïne'; o.layers.set(REFLET); o.layers.enable(OMBRE); }
    o.material = body.material; o.customDepthMaterial = body.customDepthMaterial; o.visible = body.visible; body.castShadow = false; body.layers.disable(REFLET);
    // La tête a déjà peu de triangles : elle reste vraie partout, sans son contour dans le reflet. La coiffure y envoie sa version la plus légère.
    pilot.mHead?.layers.enable(REFLET); if (!mHair?.parent) return; const w = this.wisp ??= new T.Mesh(mHair.geometry, mHair.material); if (w.parent !== mHair.parent) { mHair.parent.add(w); w.frustumCulled = false; w.castShadow = true; w.name = 'doublure de la chevelure'; } mHair.layers.disable(REFLET);
  }
  free() { this.ghost?.removeFromParent(); this.wisp?.removeFromParent(); this.ghost = this.wisp = null; if (this.of && this.base && this.list?.includes(this.of.geometry)) this.of.geometry = this.base; if (this.of) this.of.castShadow = true; this.of = this.list = null; }
}
