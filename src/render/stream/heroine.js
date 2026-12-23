// Héroïne : le corps complet de près, un maillage allégé dès que l'écart tient sous une fraction de pixel, et une doublure très légère pour les ombres et les flaques. Le contour n'y est pas redessiné.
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
    if (!this.list?.includes(body.geometry)) { this.base = body.geometry; this.level = 0; this.L = levelsOf(this.base, { steps: STEPS, rank: 1 }); this.list = [this.base]; }
    const ready = this.L.state === 'prêt' && this.L.list.length; if (ready && this.list.length === 1) this.list.push(...this.L.list); this.double(pilot, ready);
    let n = 0; if (ready) { const d = P.setFromMatrixPosition(pilot.root.matrixWorld).setY(P.y + 1).distanceTo(camera.position), px = height * camera.projectionMatrix.elements[5] / 2 / Math.max(0.3, d - 0.5); n = Math.min(2, pickLevel(this.L.errors, px, this.level, this.limit)); }
    this.level = n; const g = this.list[n]; if (body.geometry !== g) body.geometry = g; if (pilot.outline.geometry !== g) pilot.outline.geometry = g; pilot.outline.visible = body.visible;
  }
  double(pilot, ready) {
    const { body } = pilot; if (!ready) { this.ghost?.removeFromParent(); body.castShadow = true; body.layers.enable(REFLET); return; }
    const g = this.L.list.at(-1), o = this.ghost ??= new T.SkinnedMesh(g, body.material); if (o.geometry !== g) o.geometry = g; if (o.skeleton !== body.skeleton) o.bind(body.skeleton, body.bindMatrix); if (o.parent !== body.parent) { body.parent.add(o); o.frustumCulled = false; o.castShadow = true; o.name = 'doublure de l’héroïne'; o.layers.set(REFLET); o.layers.enable(OMBRE); }
    o.material = body.material; o.visible = body.visible; body.castShadow = false; body.layers.disable(REFLET);
    // Tête et coiffure ont déjà peu de triangles : elles restent vraies partout, sans leur contour dans le reflet.
    for (const k of [pilot.mHead, pilot.mHair]) if (k) k.layers.enable(REFLET);
  }
  free() { this.ghost?.removeFromParent(); this.ghost = null; if (this.of && this.base && this.list?.includes(this.of.geometry)) this.of.geometry = this.base; if (this.of) this.of.castShadow = true; this.of = this.list = null; }
}
