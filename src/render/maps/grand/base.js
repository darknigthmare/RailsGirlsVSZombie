// Socle des décors du Grand Siège : rail en hauteur, mur et son fruit, bastions, porte, échelles, piles, citernes, plaine immense et lointains.
// Une carte hérite de GrandDecor et remplit skin() (matières), wall() (ce qui habille le mur), field() (la plaine) et far() (l'horizon).
// Repère : z = this.m.line(x) - depth ; la plaine est à y = 0, le chemin de ronde à y = H. Voir docs/architecture.md, « Ajouter une carte en grand ».
import * as T from 'three';
import { glow, pbr } from '../../env.js';
import { Decor, placed } from '../base.js';
import { Kit } from '../../kit.js';
import { railKit } from '../rail.js';
import { Crowd } from './crowd.js';
import { FUELS, GUARDS, LEDGES, WALLS, formOf, row, turn } from './forms.js';
import { Vista } from './vista.js';
import { grandMap, BASTION, CREST } from '../../../sim/grand/place.js';

const O = new T.Object3D(), RED = new T.Color(4.5, 0.35, 0.12), AMBER = new T.Color(3.2, 1.5, 0.25), OFF = new T.Color(0.012, 0.011, 0.012);
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
// Corps à terre ou pris dans une pile : silhouette simple, lue de loin.
function lump() {
  const g = [[0.2, 0.62, 0, 0.17, 0, 0, 0], [0.13, 0.2, 0, 0.14, 0.62, 0, 0], [0.085, 0.72, 0.13, 0.1, -0.68, 0.16, 0], [0.085, 0.7, -0.12, 0.1, -0.66, -0.2, 0], [0.065, 0.55, 0.36, 0.09, 0.22, 0.9, 0], [0.065, 0.55, -0.34, 0.12, 0.3, -1.3, 0]], pos = [];
  for (const [r, l, x, y, z, ry] of g) { const c = new T.CapsuleGeometry(r, l * 0.7, 1, 5).toNonIndexed(); c.rotateX(Math.PI / 2); c.rotateY(ry); c.translate(x, y, z); pos.push(...c.attributes.position.array); }
  const out = new T.BufferGeometry(); out.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); out.computeVertexNormals(); out.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); out.setAttribute('aWear', new T.BufferAttribute(new Float32Array(pos.length), 3)); return out;
}

export class GrandDecor extends Decor {
  constructor(ctx, id, { seed = 5, ground = {}, sky = {} } = {}) {
    super(ctx, { seed, ground: { size: 860, puddles: 0.7, ...ground } }); const m = this.m = grandMap(id); this.H = m.H; this.B = m.B; this.id = id; this.form = formOf(id);
    this.sky = { fog: 0.34, fogTop: 30, shadow: 54, eaves: [], ...sky }; this.view = { shop: { pos: [-7.5, 5.4, 7.5], look: [5, -1.5, -15], sway: 1.4 } };
    this.skin(); this.rampart(); this.wall(); this.field(); this.far(); this.form.flank?.(this); this.vista = new Vista(this); this.moving(); this.crowd = new Crowd(this.root, { rim: this.sky.rim }); this.contact = null; this.finish();
  }
  // Pièces répétées, version de loin : hors du garde-corps et des consoles, tout se voit à plus de quinze mètres. Ni arêtes usées ni chanfreins ; trois copies ou moins se fondent dans leur zone au lieu de coûter un appel chacune.
  many(fill, places, o) {
    if (!places.length || !places.every(([x, y, z]) => y < this.H - 4 || this.m.depth(x, z) > this.m.foot)) return super.many(fill, places, o);
    const plain = q => { q.box = (m, w, h, d, x, y, z, rx, ry, rz, b = 0.02) => (b > 0.12 ? Kit.prototype.box.call(q, m, w, h, d, x, y, z, rx, ry, rz, b) : q.add(new T.BoxGeometry(w, h, d), m, x, y, z, rx, ry, rz)); q.rod = (m, r, l, x, y, z, rx = 0, ry = 0, rz = 0, r2 = r, seg = 12) => q.add(new T.CylinderGeometry(r2, r, l, r < 0.3 ? Math.min(seg, 6) : seg), m, x, y, z, rx, ry, rz); fill(q); };
    // À cette distance, les petites matières se fondent aussi : une seule matière teintée, un seul appel.
    if (places.length > 3 || places.some(p => p[5] || p[6]) || o?.cast === false) { const M = this.M; this.small = this.fades ??= new Set([M.steel, M.dark, M.rust, M.red, M.blue, M.yellow, M.cream, M.olive, M.burnt, M.plastic, M.rubber, M.lampOff, M.wood].filter(Boolean)); const out = super.many(plain, places, o); this.small = null; return out; }
    const k = new Kit(); plain(k); for (const [x, y, z, ry = 0, s = 1] of places) for (const [m, list] of k.sets) for (const g of list) this.k.add(g.clone(), m, x, y, z, 0, ry, 0, s, s, s); return [];
  }
  // Tout un groupe d'objets différents, dessiné une fois à sa place définitive : les petites matières se fondent, il reste un à trois appels.
  batch(fill, { cast = false } = {}) { this.fades ?? this.many(() => {}, [[0, 0, -90], [0, 0, -90], [0, 0, -90], [0, 0, -90]]); this.small = this.fades; const out = super.many(fill, [[0, 0, 0]], { cast }); this.small = null; return out; }
  // Le sol ne reflète le mur que derrière la joueuse : tout le mur sort du reflet. Le plancher, posé à plat sur le mur, et les fonds de niche (this.shade) ne portent aucune ombre qu'on verrait.
  lighten() {
    super.lighten(); const { face, trim, deck } = this.mats, flat = new Set(this.flat), mute = new Set([...(this.shade ?? []), ...(deck !== face && deck !== trim ? [deck] : [])]);
    for (const [name, g] of this.zones ?? []) if (name.startsWith('mur')) g.traverse(o => { if (!o.isMesh) return; if (!flat.has(o)) this.flat.push(o); if (mute.has(o.material)) o.castShadow = false; });
  }
  // Une enseigne tournée vers l'ennemi reçoit un panneau plein dans le dos : depuis le mur, on ne la lit jamais à l'envers.
  sign(text, color, w, h, x, y, z, ry = 0, opt = {}) { if (Math.cos(ry) < -0.3 && z < 6) this.k.box(this.M.dark, w + 0.5, h + 0.4, 0.2, x - Math.sin(ry) * 0.2, y, z - Math.cos(ry) * 0.2, 0, ry, 0, 0); return super.sign(text, color, w, h, x, y, z, ry, opt); }
  // Le nom du lieu, sur un portique de la plaine, face au rempart : c'est la joueuse qui le lit.
  board(text, color, { w = 15, h = 2.8, side = 1, deep = 58, y = 12, opt = {} } = {}) {
    const { m, k, M } = this, roads = m.grand.roads; let x = side * m.grand.width * (this.sky.indoor ? 0.3 : 0.42); for (let i = 0; i < 9 && roads.some(r => Math.abs(r - x) < w / 2 + 5); i++) x += side * 2.5; const z = m.line(x) - m.foot - deep, ry = -Math.atan2(x, -z) * 0.8, q = placed(k, x, 0, z, ry);
    for (const e of [-1, 1]) { q.box(M.steel, 0.5, y + h / 2, 0.5, e * w * 0.42, (y + h / 2) / 2, -0.5, 0, 0, 0, 0.03); q.box(M.steel, 0.24, 7, 0.24, e * w * 0.42, 3, -2.2, 0.5); } q.box(M.dark, w + 1, h + 0.9, 0.4, 0, y, -0.3, 0, 0, 0, 0.05); q.box(M.rust, w + 1.4, 0.22, 0.7, 0, y - h / 2 - 0.5, -0.1);
    return super.sign(text, color, w, h, x + Math.sin(ry) * 0.05, y, z + 0.06, ry, { font: '900 170px Arial', power: 4, frame: false, rate: 0.12, ...opt });
  }
  // Point du monde à l'abscisse x, à d mètres devant le rail, à la hauteur y.
  at(x, d, y = 0) { return [x, y, this.m.line(x) - d]; }
  zoneOf(x, z) { const d = this.m.depth(x, z); return d < this.m.foot + 6 ? (x < 0 ? 'mur ouest' : 'mur est') : d < 110 ? 'plaine' : 'fond'; }
  // Bande qui suit le mur : profil [[profondeur, hauteur], ...] de l'arrière vers l'ennemi.
  strip(mat, profile, x0, x1, { step = 3, kit = this.k, rough = 0 } = {}) {
    const n = Math.max(1, Math.round((x1 - x0) / step)), pos = [], R = this.R, bump = Array.from({ length: n + 1 }, () => profile.map(() => (rough ? (R() - 0.5) * rough : 0))), P = (i, j) => { const x = x0 + (x1 - x0) * i / n, [d, y] = profile[j], b = bump[i][j]; return [x, y + b * 0.4, this.m.line(x) - d - b]; };
    for (let i = 0; i < n; i++) for (let j = 0; j < profile.length - 1; j++) { const a = P(i, j), b = P(i + 1, j), c = P(i, j + 1), e = P(i + 1, j + 1); pos.push(...a, ...b, ...c, ...b, ...e, ...c); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); kit.add(g, mat); return g;
  }
  // Tronçons du mur entre les bastions.
  gaps(from, to) { const xs = this.m.slots.map(o => o.x).sort((a, b) => a - b), out = []; let a = from; for (const x of xs) { out.push([a, x - BASTION.half]); a = x + BASTION.half; } out.push([a, to]); return out; }

  // --- Matières : { face, trim, deck, rail… }, à remplacer par la carte ---
  skin() { const { M } = this; this.mats = { face: M.concrete, trim: M.concrete, deck: M.concrete, tower: M.concrete }; }
  get reachX() { return this.m.half + 70; }

  // --- Mur, chemin de ronde, bastions ---------------------------------------------------
  rampart() {
    const { M, s, m, H, mats: Q, R, form } = this, W = this.reachX; this.back ??= 9;
    this.strip(Q.deck, [[-this.back, H], [CREST, H]], -W, W); WALLS[form.wall](this);
    this.strip(Q.deck, [[-this.back, -0.2], [-this.back + 0.01, H]].reverse(), -W, W, { step: 8 }); railKit(s, m.tracks[0], { rail: M.steel, rust: M.rust, wood: M.wood, hazard: M.hazard }, { random: R });
    // Garde-corps, puis consoles des générateurs en contrebas : on voit par-dessus les deux.
    const [step, rail] = GUARDS[form.guard]; this.many(q => rail(q, this), row(this, step, CREST - 0.22, H), { cast: false });
    const ledge = LEDGES[form.ledge]; if (ledge) this.many(q => ledge(q, this), m.slots.map(o => [o.x, this.B, m.line(o.x), 0])); else for (const o of m.slots) this.bastion(o.x);
    this.many(q => q.add(new T.CylinderGeometry(1.5, 1.6, 0.12, 20), M.dark, 0, 0.06, 0), m.slots.map(o => [o.x, this.B, o.z]), { cast: false }); this.many(q => q.tube(M.rubber, [[0.9, 0.08, -3.7], [1.6, 0.06, -2.8], [0.9, 0.3, -2], [0.8, BASTION.drop * 0.6, -1.85], [0.8, BASTION.drop + 0.06, -1.3], [0.7, BASTION.drop + 0.06, -0.6]], 0.05, 14), m.slots.map(o => [o.x, this.B, m.line(o.x)]), { cast: false });
    this.portal();
  }
  // Console « bastion » : une tour pleine à pans coupés, du plancher jusqu'au sol.
  bastion(x) {
    const { k, m, B, mats: Q, M } = this, h = BASTION.half, F = BASTION.front, top = [[-h, CREST - 0.2], [-h, F - 1.3], [-h + 1.1, F], [h - 1.1, F], [h, F - 1.3], [h, CREST - 0.2]], low = m.foot + 1.1, z = m.line(x), pos = [], cap = [], V = ([a, d], y, e = 0) => [x + a * (e ? 1.3 : 1), y, z - (e && d > CREST ? low - (F - d) * 1.1 : d)];
    for (let i = 0; i < top.length - 1; i++) { const a = V(top[i], B), b = V(top[i + 1], B), c = V(top[i], 0, 1), e = V(top[i + 1], 0, 1); pos.push(...a, ...b, ...c, ...b, ...e, ...c); if (i && i < top.length - 1) cap.push(...V(top[0], B + 0.02), ...V(top[i + 1], B + 0.02), ...V(top[i], B + 0.02)); }
    const g = p => { const q = new T.BufferGeometry(); q.setAttribute('position', new T.Float32BufferAttribute(p, 3)); q.computeVertexNormals(); return q; }; k.add(g(pos), Q.tower ?? Q.face); k.add(g(cap), Q.deck);
    for (let i = 0; i < top.length - 1; i++) { const [a, d] = top[i], [b, e] = top[i + 1], l = Math.hypot(b - a, e - d); k.box(Q.trim, l + 0.3, 0.5, 0.34, x + (a + b) / 2, B + 0.25, z - (d + e) / 2, 0, Math.atan2(e - d, b - a), 0, 0.04); }
    for (const e of [-0.28, 0.28]) k.box(M.steel, 0.06, BASTION.drop + 0.7, 0.06, x + 1.5 + e, B + BASTION.drop / 2 + 0.3, z - 1.8); for (let y = 0.3; y < BASTION.drop; y += 0.36) k.box(M.steel, 0.56, 0.04, 0.05, x + 1.5, B + y, z - 1.8);
  }
  // La porte, au pied du mur, et la trappe de l'escalier en haut.
  portal() {
    const { k, s, m, H, M, mats: Q } = this, x = m.grand.gate, F = m.foot, z = m.line(x); for (const e of [-1, 1]) { k.box(Q.trim, 1.5, 6.2, 4.6, x + e * 3.35, 3.1, z - F + 1.1, 0, 0, 0, 0.05); k.box(M.hazard, 0.3, 3.2, 0.1, x + e * 2.75, 1.6, z - F - 1.22, 0, 0, 0, 0.01); }
    k.box(Q.trim, 8.4, 1.5, 4.8, x, 6.1, z - F + 1.1, 0, 0, 0, 0.05); k.box(M.dark, 5.4, 5.3, 0.3, x, 2.65, z - F + 1.8, 0, 0, 0, 0); this.gateLamp = glow(0xffb02e, 5); k.box(this.gateLamp, 2.4, 0.22, 0.16, x, 5.2, z - F - 1.36, 0, 0, 0, 0); this.glowAt(0xffb02e, 6, 9, x, 5, z - F - 2);
    this.leaves = [-1, 1].map(e => this.item(q => { q.box(M.steel, 2.6, 5, 0.24, -e * 1.3, 2.5, 0, 0, 0, 0, 0.03); for (const y of [0.7, 2.5, 4.3]) q.box(M.dark, 2.5, 0.3, 0.34, -e * 1.3, y, 0); q.box(M.hazard, 2.4, 0.5, 0.28, -e * 1.3, 1.6, -0.02, 0, 0, 0, 0.01); q.box(M.dark, 0.26, 5, 0.36, -e * 2.4, 2.5, 0); }, { at: [x + e * 2.62, 0, z - F - 0.75] }));
    k.box(M.dark, 3, 0.08, 1.9, x, H + 0.05, z + 2.6, 0, 0, 0, 0.01); for (let i = 0; i < 4; i++) k.box(M.hazard, 0.7, 0.03, 0.12, x - 1.1 + i * 0.73, H + 0.1, z + 1.7, 0, 0, 0, 0); s.rod(M.steel, 0.035, 3, x, H + 0.9, z + 3.6, 0, 0, Math.PI / 2, 0.035, 6); for (const e of [-1.5, 0, 1.5]) s.rod(M.steel, 0.035, 0.9, x + e, H + 0.45, z + 3.6, 0, 0, 0, 0.035, 6);
  }

  // --- À remplir par chaque carte ---
  wall() {} field() {} far() {}

  // --- Pièces mobiles : balises, échelles, piles, corps de la plaine -------------------------
  moving() {
    const { m, M, H, R } = this, F = m.foot, n = m.slots.length, basic = new T.MeshBasicMaterial({ color: 0xffffff });
    this.lights = new T.InstancedMesh(new T.SphereGeometry(0.11, 8, 6), basic, n * 2); m.slots.forEach((o, i) => [-1, 1].forEach((e, j) => { O.position.set(o.x + e * (BASTION.half - 0.1), this.B + 1.05, m.line(o.x) - BASTION.front + 0.15); O.rotation.set(0, 0, 0); O.scale.setScalar(1); O.updateMatrix(); this.lights.setMatrixAt(i * 2 + j, O.matrix); this.lights.setColorAt(i * 2 + j, OFF); })); this.lights.frustumCulled = false; this.add(this.lights);
    // Échelle ou monte-charge, couché puis dressé. Sa longueur suit le fruit du mur.
    const L = Math.hypot(F - CREST, H) + 0.7, hoist = m.grand.lifts !== 'echelle'; this.lean = Math.atan2(F - CREST, H); this.climbs = Array.from({ length: 3 }, () => this.item(q => {
      if (!hoist) { for (const e of [-0.62, 0.62]) q.box(M.wood, 0.17, L, 0.14, e, L / 2, 0, 0, 0, 0, 0.02); for (let y = 0.5; y < L; y += 0.52) q.rod(M.wood, 0.05, 1.3, 0, y, 0, 0, 0, Math.PI / 2, 0.05, 6); for (const e of [-0.62, 0.62]) { q.box(M.steel, 0.24, 0.5, 0.3, e, L - 0.2, 0.08); q.box(M.hazard, 0.2, 0.7, 0.18, e, L * 0.62, 0, 0, 0, 0, 0.01); } }
      else { for (const e of [-0.95, 0.95]) { q.box(M.yellow, 0.2, L, 0.2, e, L / 2, 0, 0, 0, 0, 0.02); for (let y = 0.6; y < L - 1; y += 1.4) q.box(M.yellow, 0.07, 1.65, 0.07, e, y + 0.4, 0.14, 0, 0, 0.5); } for (let y = 0.6; y < L; y += 1.4) q.box(M.steel, 1.9, 0.09, 0.09, 0, y, 0); q.box(M.dark, 2.1, 0.2, 1.5, 0, L * 0.6, -0.7, 0, 0, 0, 0.02); q.box(M.hazard, 2.1, 0.5, 0.1, 0, L * 0.6 + 0.3, -1.4, 0, 0, 0, 0.01); q.rod(M.steel, 0.35, 0.5, 0, L, 0, 0, 0, Math.PI / 2, 0.35, 12); }
    }, { at: [0, -100, 0] })); for (const g of this.climbs) { g.rotation.order = 'YXZ'; g.visible = false; }
    const body = pbr({ color: 0x3b322c, roughness: 0.95 }, { space: 'object', scale: 3, bump: 0.02, vary: 0.8, grime: 0.6 }), geo = lump(); this.heapN = 46; this.heaps = new T.InstancedMesh(geo, body, n * this.heapN); this.down = new T.InstancedMesh(geo, body, 220);
    for (const q of [this.heaps, this.down]) { q.count = 0; q.frustumCulled = false; q.castShadow = false; q.receiveShadow = true; this.add(q); } this.seeds = Array.from({ length: this.heapN }, () => [R(), R(), R(), R()]); this.levels = m.slots.map(() => 0);
    m.grand.fuel.forEach(([x, d], i) => { const ry = (R() - 0.5) * 1.6; this.fuelLamp ??= glow(0xff5a1c, 5); this.prop('citerne' + i, q => { FUELS[this.form.fuel](q, this); q.box(this.fuelLamp, 0.26, 0.26, 0.26, 0, 5.4, 0, 0, 0, 0, 0); q.rod(M.dark, 0.05, 5.3, 0, 2.65, 1.3, 0, 0, 0, 0.05, 5); }, this.at(x, F + d), ry); });
  }
  // Phare qui balaie la plaine : cône visible et tache de lumière réelle. À appeler dans wall().
  searchlight(x, d, y, { color = 0xffe2a8, reach = 120, swing = 0.5, speed = 0.12, aim = 0, power = 1 } = {}) {
    const { M } = this, p = this.at(x, d, y), g = this.item(q => { q.rod(M.dark, 0.5, 0.9, 0, 0, 0, Math.PI / 2, 0, 0, 0.62, 18); q.rod(glow(color, 9), 0.48, 0.06, 0, 0, -0.47, Math.PI / 2, 0, 0, 0.48, 18); }, { at: p }), c = this.cone(color, 0, 0, -0.5, reach, reach * 0.085, { top: 0.45, power: 0.55 * power }); c.rotation.x = Math.PI / 2; g.add(c); g.rotation.order = 'YXZ';
    let l = null; if (this.quality > 0 && (this.beams?.length ?? 0) < 2) { l = new T.SpotLight(color, 0, reach * 1.3, 0.1, 0.7, 1.1); l.userData.light = { color, power: 30, radius: 12 }; l.position.set(...p); this.add(l); this.add(l.target); } (this.beams ??= []).push({ g, c, l, x, y, p, reach, swing, speed, aim, power });
  }
  night(game) { return Math.min(1, Math.max(0.15, ((this.dark ?? 0.5)))); }

  tick(t, calm, dt, game) {
    const o = game.grand, m = this.m, H = this.H, F = m.foot; this.live?.(t, calm, dt, game); this.vista.update(t, calm, dt, game); if (!o) { this.crowd.update(t); return; } this.crowd.update(t, o.crowd);
    // Balises : ambre quand la marée vise ce bastion, rouge quand la pile monte.
    m.slots.forEach((s, i) => { const p = o.piles[i], hot = p.level > 0.35, on = hot || o.aim?.slot === i, beat = 0.5 + 0.5 * Math.sin(t * (hot ? 9 : 5)), c = on ? (hot ? RED : AMBER) : OFF, k = on ? (calm ? 0.8 : 0.25 + beat * 0.75) : 1; for (const j of [0, 1]) this.lights.setColorAt(i * 2 + j, C.copy(c).multiplyScalar(k)); }); this.lights.instanceColor.needsUpdate = true;
    // La porte bat sous les coups, puis tombe.
    const g = o.gate, hit = g.hit !== undefined && game.time - g.hit < 0.3, bad = 1 - g.hp / g.max; this.leaves.forEach((l, i) => { const e = i ? 1 : -1, want = g.open ? 1.9 : bad * 0.16 + (hit && !calm ? Math.sin(t * 40) * 0.03 : 0); l.rotation.y += (e * want - l.rotation.y) * Math.min(1, dt * 7); }); this.gateLamp.color.setRGB(...(g.open ? [6, 0.3, 0.1] : hit ? [6, 1.6, 0.2] : [4, 2, 0.4]));
    // Échelles : elles se dressent pendant l'annonce, s'abattent quand on les coupe.
    this.climbs.forEach((l, i) => { const a = o.ladders[i]; l.visible = !!a; if (!a) return; const up = a.done ? 0 : smooth(-2.4, -0.1, a.t), fall = a.broken ? smooth(0, 1.4, a.done) : a.done ? smooth(0, 1.6, a.done) : 0; l.position.set(a.x, 0.05, m.line(a.x) - F - 0.25); l.rotation.set(a.done ? this.lean - fall * (this.lean + 1.5) : -1.5 + up * (1.5 + this.lean), 0, a.broken ? fall * 0.5 : 0); });
    // Piles : des corps écrasés montent sous les vivants.
    let dirty = this.heaps.count === 0; o.piles.forEach((p, i) => { const v = this.levels[i], w = v + (p.level - v) * Math.min(1, dt * 1.6); if (Math.abs(w - v) > 0.0005) { this.levels[i] = w; dirty = true; } });
    if (dirty) { let n = 0; m.slots.forEach((s, i) => { const v = this.levels[i]; if (v < 0.02) return; for (let j = 0; j < this.heapN; j++) { const [a, b, c, e] = this.seeds[j], y = this.B * v * 0.9 * Math.pow(j / this.heapN, 1.3), k = y / this.B, wide = 4.2 * (1 - k * 0.8); O.position.set(s.x + (a - 0.5) * 2 * wide, y, m.line(s.x) - (F + 1.1 - (F - BASTION.front) * k) - b * 1.2 * (1 - k)); O.rotation.set(-0.5 - c * 0.7, e * 6.3, (a - 0.5) * 1.2); O.scale.setScalar(1.05); O.updateMatrix(); this.heaps.setMatrixAt(n++, O.matrix); } }); this.heaps.count = Math.max(n, 0); this.heaps.visible = n > 0; this.heaps.instanceMatrix.needsUpdate = true; if (!n) this.heaps.count = 1; }
    // Morts de la plaine, laissés sur place jusqu'au soir.
    const f = o.fallen; if (f.mark !== this.mark) { this.mark = f.mark; f.list.forEach((q, i) => { O.position.set(q.x, 0.02, q.z); O.rotation.set(0, q.a, 0); O.scale.setScalar(q.k); O.updateMatrix(); this.down.setMatrixAt(i, O.matrix); }); this.down.count = f.list.length; this.down.instanceMatrix.needsUpdate = true; } this.down.visible = f.list.length > 0;
    for (const [i, b] of (this.beams ?? []).entries()) { const a = b.aim + (calm ? 0 : Math.sin(t * b.speed + i * 2.1)) * b.swing, far = b.reach * (0.62 + 0.18 * Math.sin(t * b.speed * 1.7 + i)), tilt = Math.atan2(b.y, far), n = (this.app?.night ?? 1); b.g.rotation.set(-tilt, -a, 0); if (b.l) { b.l.target.position.set(b.p[0] + Math.sin(a) * far, 0, b.p[2] - Math.cos(a) * far); b.l.intensity = 900 * b.power * n; } }
  }
}
const C = new T.Color();
export { placed, smooth, T, turn };
