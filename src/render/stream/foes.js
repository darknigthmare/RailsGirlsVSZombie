// Horde : niveaux de détail, imposteurs, cadence d'animation, élagage et préparation des espèces. S'accroche à Horde sans en changer le code :
// plug(horde) entoure pose() ; update() passe derrière horde.update(). Un corps sans maillage à os standard (boss à plusieurs pièces) est laissé tel quel.
import * as T from 'three';
import { levelsOf, pickLevel, rateFor } from './lod.js';
import { Fades } from './fade.js';
import { Impostors } from './impostor.js';
import { until } from './schedule.js';
import { forging } from './foundry.js';
import { REFLET } from './layers.js';

const sphere = new T.Sphere(), at = new T.Vector3(), FAR = [40, 30, 22, 15]; // pixels de haut sous lesquels un imposteur suffit, par niveau de foule
const MASS = [50, 46, 34, 26], RAW = 95, SHADE = 70, LAID = 34, BITS = 30; // Grand Siège : sous MASS pixels un vrai infecté rejoint la foule simplifiée ; sous RAW si ses niveaux ne sont pas prêts ; sous SHADE il ne porte ni ombre ni reflet ; sous LAID un mort tombé devient un corps simple couché ; les morceaux ne se voient plus à BITS mètres
// Sauter une pose garde l'image d'avant : le squelette n'est ni recalculé ni renvoyé, mais le corps continue d'avancer avec son support.
const still = mesh => {
  if (mesh.userData.still !== undefined) return; mesh.userData.still = false; const move = mesh.updateMatrixWorld, sk = mesh.skeleton, up = sk.update;
  mesh.updateMatrixWorld = function (force) { if (!this.userData.still) { move.call(this, force); return; } if (this.matrixAutoUpdate) this.updateMatrix(); this.matrixWorld.multiplyMatrices(this.parent.matrixWorld, this.matrix); }; sk.update = function () { if (!mesh.userData.still) up.call(this); else this.settle?.(); };
};
export class Foes {
  constructor(stream) { this.stream = stream; this.fades = new Fades(16); this.levels = true; this.tier = 2; this.stats = { full: 0, simple: 0, far: 0, hidden: 0, posed: 0, saved: 0 }; this.ghosts = new Map(); this.frame = 0; }
  plug(horde) {
    if (this.horde === horde) return; this.horde = horde; const pose = horde.pose, me = this; horde.distance = Infinity; // notre simplification remplace celle à distance fixe
    horde.pose = function (e, dt, t, ...more) {
      const s = e.st; if (!s || !me.on || s.rate <= 1 || !e.mesh?.isSkinnedMesh) { if (s) s.owed = 0; if (e.mesh?.userData.still) e.mesh.userData.still = false; me.stats.posed++; return pose.call(this, e, dt, t, ...more); }
      s.owed += dt; if ((me.frame + s.phase) % s.rate === 0) { const q = s.owed; s.owed = 0; e.mesh.userData.still = false; me.stats.posed++; return pose.call(this, e, q, t, ...more); }
      const f = e.foe; e.mesh.userData.still = true; me.stats.saved++; e.holder.position.set(f.x, f.y ?? 0, f.z);
    };
    // Un corps que les Workers sont en train de faire n'est pas sculpté une seconde fois ici.
    const step = horde.step; if (step) horde.step = function () { if (!this.job && this.queue.length && forging(`${this.queue[0][0]}.${this.queue[0][1]}`)) { this.queue.push(this.queue.shift()); return; } step.call(this); };
    const release = horde.release; horde.release = function (e) { me.reset(e); return release.call(this, e); };
  }
  get on() { return this.levels; }
  reset(e) { this.whole(e); const s = e.st; if (!s) return; if (e.rats) { e.rats.geometry = e.s.geometry; e.rats.castShadow = e.rats.visible = true; } if (e.mesh) { e.mesh.layers.mask = 1; e.mesh.castShadow = true; e.mesh.userData.still = false; if (s.base && e.mesh.geometry !== s.base && s.level) e.mesh.geometry = s.base; } e.st = null; }
  // Une fois par image, après horde.update et avant le rendu.
  update(camera, dt, view) {
    const { horde, stats } = this; if (!horde) return; const { height, occlusion, frustum } = view, imp = this.impostors, S = { full: 0, simple: 0, far: 0, hidden: 0 }, k = camera.projectionMatrix.elements[5] * height / 2, eye = at.setFromMatrixPosition(camera.matrixWorld), ex = eye.x, ey = eye.y, ez = eye.z; this.fades.step(dt); this.frame++; imp?.begin(); this.doubled ??= []; for (const m of this.doubled) m.castShadow = true; this.doubled.length = 0; const casters = this.casters ??= []; casters.length = 0; const high = this.high, mass = this.mass ??= []; mass.length = 0;
    const visit = (e, dead) => {
      const m = e.mesh; if (!m?.isSkinnedMesh || e.own?.make) { if (this.levels && m) this.lighten(e, casters, k / Math.max(0.5, Math.hypot(e.holder.position.x - ex, e.holder.position.z - ez) - 2)); S.full++; return; } const f = e.foe, size = e.s?.h ?? (e.s?.u ?? 1) * 1.78, scale = e.holder.scale.y || 1, h = scale * size, p = e.holder.position, s = e.st ??= { level: 0, rate: 1, phase: (f?.uid ?? 0) % 12, owed: 0, far: 0, base: null };
      // Un exemplaire en réserve depuis la version provisoire prend enfin la bonne chair.
      if (s.base === null && e.s?.m && !e.s.draft && e.s.geometry) { m.geometry = e.s.geometry; e.lodOn = 0; }
      // Sphère large et fixe : trois.js élague alors le corps dans chaque passe, ombres et reflet compris, sans relire un seul sommet.
      if (!m.boundingSphere || s.base === null) { still(m); m.boundingSphere = new T.Sphere(new T.Vector3(0, size * 0.5, 0), size * 1.05); m.frustumCulled = true; } if (!s.base || (m.geometry !== s.base && !s.list?.includes(m.geometry))) { s.base = m.geometry; s.level = 0; s.list = null; }
      const y = p.y + h * 0.5, d = Math.hypot(p.x - ex, y - ey, p.z - ez), px = h * k / Math.max(0.5, d), boss = f?.boss; s.px = px; sphere.center.set(p.x, y, p.z); sphere.radius = h * 0.8; const seen = frustum.intersectsSphere(sphere), covered = seen && !boss && occlusion.hides(p.x, y, p.z, h * 0.62);
      if (covered || !seen) S.hidden++; s.rate = boss ? 1 : !seen || covered ? 4 : f?.attack && px > 60 ? 1 : rateFor(px, this.bias ?? 1);
      if (dead) { const calm = e.t > 3 && !e.burn; m.userData.still = calm && s.calm; s.calm = calm; }
      const double = imp && !boss && !f?.crawl && !dead && !(e.s?.J && !e.s.J.hips && !e.s.J.legL) ? imp.get(e.key) : null, near = 1 | 1 << REFLET;
      const slot = imp && !boss && !dead && !f?.hidden && !f?.crawl && !f?.attack && !(e.s?.J && !e.s.J.hips && !e.s.J.legL) ? imp.get(e.key) : null, want = slot && px < FAR[this.tier] * (s.far ? 1.12 : 0.95); s.far += ((want ? 1 : 0) - s.far) * Math.min(1, dt * 60) * 0.12; if (Math.abs((want ? 1 : 0) - s.far) < 0.03) s.far = want ? 1 : 0;
      if (s.far > 0 && slot && seen && !covered) imp.put(slot, p.x, p.y, p.z, scale, e.holder.rotation.y, e.walk ?? 0, Math.min(1, s.far * 2), e.state?.x ?? 0, e.state?.y ?? 1, 0);
      // Cachée par un immeuble, ou remplacée par son image : le maillage ne passe plus dans aucune passe.
      // Sa doublure prend sa place dans les flaques, et pour les ombres au-delà de la première cascade.
      if (double && d < 90) { if (!f?.hidden) imp.put(double, p.x, p.y, p.z, scale, e.holder.rotation.y, e.walk ?? 0, 1, e.state?.x ?? 0, e.state?.y ?? 1, 0, 1); this.doubled.push(m); } m.layers.mask = covered || s.far > 0.5 ? 0 : double ? 1 : near; if (s.far > 0.5) { S.far++; return; }
      // Vu du rempart, un infecté debout fait quelques dizaines de pixels : la foule simplifiée le dessine en série, sans attendre ni photo ni niveaux.
      if (high && !boss && f && !f.hidden) {
        if (px < SHADE) { if (m.castShadow) { m.castShadow = false; this.doubled.push(m); } m.layers.mask &= 1; }
        if (dead && !e.rats) { if (px < LAID && e.t > 1.1 && !e.burn && !e.own?.die) { m.layers.mask = 0; if (seen && !covered && p.y > -0.3) mass.push([f, 0, p.y]); return; } }
        if (e.rats) { const L = levelsOf(e.s.geometry), n = L.state === 'prêt' ? pickLevel(L.errors, px / h * scale, 0, 1.6) : 0; e.rats.geometry = n ? L.list[n - 1] : e.s.geometry; e.rats.castShadow = px >= SHADE; e.rats.visible = seen && !covered && !(dead && e.t > 4); S.simple++; return; }
        const raw = m.geometry.index?.count > 24000 || e.s?.draft, limit = raw ? RAW : MASS[this.tier]; s.mass = !dead && e.s?.J?.legL && !f.crawl && px < limit * (s.mass ? 1.12 : 1);
        if (s.mass) { m.layers.mask = 0; if (seen && !covered) mass.push([f, e.walk ?? 0]); S.far++; if (this.levels && !e.s?.draft) levelsOf(s.base); return; }
      }
      if (this.levels && (boss || px < 420) && !e.s?.draft) { const L = levelsOf(s.base); s.list = L.list; if (L.state === 'prêt' && L.list.length) { const n = px >= 420 ? 0 : boss ? Math.min(1, pickLevel(L.errors, px / h * scale, s.level, 0.5)) : pickLevel(L.errors, px / h * scale, s.level, this.sharp ?? 0.9); if (n !== s.level) { s.level = n; this.swap(m, n ? L.list[n - 1] : s.base, px); }
        // Porter ombre demande moins de finesse que se montrer : un centimètre d'écart de près, quatre au loin.
        const at = cm => Math.max(n, pickLevel(L.errors, 100 * scale / cm, 0, 1)), a = at(1), b = at(4); if (b > n) casters.push({ m, now: m.geometry, near: a ? L.list[a - 1] : s.base, far: L.list[b - 1] }); } }
      if (seen && !covered) S[s.level ? 'simple' : 'full']++;
    };
    for (const e of horde.live.values()) visit(e, false); for (const e of horde.corpses) visit(e, true); imp?.end(); if (high) { high.join(mass); for (const q of horde.pieces ?? []) { const o = q.m.position; q.m.visible = Math.hypot(o.x - ex, o.y - ey, o.z - ez) < BITS; } } Object.assign(stats, S);
  }
  // Corps bâti sur mesure (boss, cent mille triangles et plus) : niveau simplifié seulement si l'écart tient sous un demi-point d'image ; son ombre se contente d'un maillage plus simple encore.
  lighten(e, casters, pixels) {
    if (e.heavy?.root !== e.mesh) {
      this.whole(e); e.heavy = { root: e.mesh, list: [] };
      e.holder?.traverse(o => { if ((o.isSkinnedMesh || o.isMesh) && !o.isBatchedMesh && !o.isInstancedMesh && o.castShadow && (o.geometry?.index?.count ?? 0) > 18000) e.heavy.list.push({ m: o, base: o.geometry, level: 0 }); });
    }
    const scale = e.holder?.scale.y || 1;
    for (const h of e.heavy.list) {
      const { m } = h; let L = levelsOf(h.base); if (m.geometry !== h.base && !L.list.includes(m.geometry)) { h.base = m.geometry; h.level = 0; L = levelsOf(h.base); } if (L.state !== 'prêt' || !L.list.length) continue;
      const pick = n => (n ? L.list[n - 1] : h.base), at = cm => Math.max(h.level, pickLevel(L.errors, 100 * scale / cm, 0, 1));
      h.level = Math.min(2, pickLevel(L.errors, pixels * scale, h.level, 0.5)); m.geometry = pick(h.level); const b = at(5); if (b > h.level) casters.push({ m, now: m.geometry, near: pick(at(1.5)), far: pick(b) });
    }
  }
  // Rend au corps son maillage entier, avant de le ranger ou de le détruire.
  whole(e) { for (const h of e.heavy?.list ?? []) if (levelsOf(h.base).list.includes(h.m.geometry)) h.m.geometry = h.base; e.heavy = null; }
  // Appelé avant chaque tuile d'ombre : les vrais corps n'entrent que dans la première cascade, les cartes dans les autres ; ceux qui portent ombre prêtent un maillage plus simple. i négatif : c'est fini.
  tile(i, sun) { const real = i < 0 || (sun && i === 0 && !this.high); for (const m of this.doubled ?? []) m.castShadow = real; for (const c of this.casters ?? []) c.m.geometry = i < 0 ? c.now : sun && i === 0 ? c.near : c.far; if (this.impostors) this.impostors.shade.castShadow = !real; }
  setImpostors(renderer, scene, tier) { this.impostors?.dispose(); this.impostors = null; if (renderer) this.impostors = new Impostors(renderer, scene, { tile: [48, 64, 80, 96][tier], rows: [10, 14, 16, 18][tier] }); }
  // Photographie une espèce, à raison d'une vignette par image.
  photograph(id, variant = 0) {
    const { horde, impostors: imp, stream } = this; if (!imp || !horde || id[0] === 'B') return null; const e = horde.make(id, variant), me = this; if (!e.mesh?.isSkinnedMesh || e.own?.make || !e.s?.J?.legL) { horde.release(e); return null; } if (imp.slots.has(e.key)) { horde.release(e); return null; }
    const h = e.s.h ?? e.s.u * 1.78, foe = { id, uid: -1, x: 0, y: 0, z: 0, seed: 0.5, heading: 0, state: 'walk', t: 0, tags: [], marks: {}, side: 1, hp: 1, max: 1 }; e.foe = foe; e.lx = e.lz = 0; e.vx = e.vz = e.speed = 0; e.size = 1; e.holder.scale.setScalar(1);
    const pose = q => { e.walk = q * Math.PI * 2; e.vz = e.speed = 1.2; e.lx = foe.x; e.lz = foe.z; e.st = null; horde.pose(e, 0, 3); e.holder.position.set(0, 0, 0); e.holder.rotation.set(0, 0, 0); e.holder.visible = e.mesh.visible = true; e.mesh.layers.mask = 1; };
    return stream.work.add(function* () { try { yield* imp.bake(e.key, e.holder, pose, h); } finally { me.reset(e); horde.release(e); } }, { key: 'photo:' + e.key, rank: 2 });
  }
  // Passage d'un niveau à l'autre : l'ancien maillage, tenu par le même squelette, s'efface par trame pendant que le nouveau se forme. Loin des yeux, le changement est net (il tient sous un pixel).
  swap(mesh, geometry, px) {
    const old = mesh.geometry; mesh.geometry = geometry; if (px < 70 || !this.fades.room(2) || !mesh.parent) return; const g = this.spare?.pop() ?? new T.SkinnedMesh(old, mesh.material); g.geometry = old; g.material = mesh.material; g.bindMode = mesh.bindMode; g.bind(mesh.skeleton, mesh.bindMatrix); g.castShadow = false; g.receiveShadow = true; g.boundingSphere = mesh.boundingSphere;
    g.position.copy(mesh.position); g.quaternion.copy(mesh.quaternion); g.scale.copy(mesh.scale); mesh.parent.add(g); this.fades.run(g, -1, 0.25, () => { g.removeFromParent(); (this.spare ??= []).push(g); }); this.fades.run(mesh, 1, 0.25);
  }
  *prepareLevels(geometry) { yield* until(levelsOf(geometry).ready); }
  clear() { this.fades.clear(); }
}
