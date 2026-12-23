// Matières et sculpture : tout le catalogue se construit, aucune géométrie n'a de trou de calcul, les budgets tiennent. Aucun GPU ici : les shaders se vérifient à l'atelier (kind=matter).
import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import * as M from '../src/render/matter/index.js';
import { MARK, count, flush } from '../src/render/matter/decals.js';
import { bakery } from '../src/render/matter/bake.js';
import { G, pbr } from '../src/render/env.js';
import { Kit } from '../src/render/kit.js';

const finite = (a, what) => { for (let i = 0; i < a.length; i++) if (!Number.isFinite(a[i])) assert.fail(`${what} : valeur ${a[i]} au rang ${i}`); };
function sound(name, g, flips = 0.02) {
  for (const [k, a] of Object.entries(g.attributes)) finite(a.array, `${name}.${k}`); const p = g.attributes.position.array, n = g.attributes.normal.array, I = g.index.array; assert.ok(I.length >= 3, `${name} est vide`); let bad = 0;
  for (let i = 0; i < n.length; i += 3) assert.ok(Math.abs(Math.hypot(n[i], n[i + 1], n[i + 2]) - 1) < 0.02, `${name} : normale non unitaire`);
  for (let t = 0; t < I.length; t += 3) { const [a, b, c] = [I[t] * 3, I[t + 1] * 3, I[t + 2] * 3], u = [0, 1, 2].map(k => p[b + k] - p[a + k]), v = [0, 1, 2].map(k => p[c + k] - p[a + k]), m = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; if (m[0] * (n[a] + n[b] + n[c]) + m[1] * (n[a + 1] + n[b + 1] + n[c + 1]) + m[2] * (n[a + 2] + n[b + 2] + n[c + 2]) < -1e-9) bad++; }
  assert.ok(bad <= I.length / 3 * flips, `${name} : ${bad} triangles à l'envers`); assert.ok(g.attributes.aWear, `${name} sans aWear`);
}
const J = { haut: [null, 0, 1.5, 0], bas: ['haut', 0, 1, 0] }, arm = [M.cap('haut', 0xaa8866, [0, 1.5, 0], [0, 1, 0], 0.13, 0.1), M.cap('bas', 0xaa8866, [0, 1, 0], [0, 0.5, 0], 0.1, 0.07)];

test('Sculpture : chaque rôle de pièce agit et rien ne casse', () => {
  const plain = M.carve(arm, J, { cell: 0.03 }), key = r => r.pos.reduce((s, v) => s + v * v, 0);
  const roles = { cut: M.dig('haut', [0.12, 1.3, 0], [0.12, 1.3, 0], 0.05, 0.05, 0.01, 0xff0000), crease: M.crease('haut', [-0.1, 1.3, 0.11], [0.1, 1.3, 0.11], 0.04, 0.02), bulge: M.bulge('haut', [-0.1, 1.2, 0.11], [0.1, 1.2, 0.11], 0.04, 0.02), folds: M.folds('haut', [0, 1.4, 0], [0, 1.1, 0], 0.2, 0.02), grain: M.grain('haut', [0, 1.4, 0], [0, 1.1, 0], 0.2, 0.01), slab: M.slab('haut', 0x445566, [0, 1.3, 0.1], [0.2, 0.05, 0.08], [0.2, 0.3, 0]) };
  for (const [k, p] of Object.entries(roles)) { const r = M.carve([...arm, p], J, { cell: 0.03 }); for (const a of ['pos', 'normal', 'color', 'mat', 'blend', 'wear', 'joint', 'sw']) finite(r[a], `${k}.${a}`); assert.notEqual(key(r), key(plain), `${k} ne change rien`); }
  const painted = M.carve([...arm, M.paintOn('haut', 0x00ff00, [0, 1.3, 0.1], [0, 1.3, 0.1], 0.1)], J, { cell: 0.03 }); assert.equal(painted.pos.length, plain.pos.length); assert.notDeepEqual([...painted.color], [...plain.color]);
});
test('Sculpture : poids des os, articulations, courbure et occlusion', () => {
  const r = M.carve([...arm, M.dig('haut', [0.12, 1.3, 0], [0.12, 1.3, 0], 0.06, 0.05, 0.01)], J, { cell: 0.03 }), n = r.pos.length / 3; let joints = 0, edge = -9, hollow = 9, occ = 0;
  for (let i = 0; i < n; i++) { const s = r.sw[i * 4] + r.sw[i * 4 + 1] + r.sw[i * 4 + 2] + r.sw[i * 4 + 3]; assert.ok(Math.abs(s - 1) < 1e-3); for (let k = 0; k < 4; k++) assert.ok(r.si[i * 4 + k] < 2); if (r.wear[i * 3 + 2] > 0) joints++; edge = Math.max(edge, r.wear[i * 3]); hollow = Math.min(hollow, r.wear[i * 3]); occ = Math.max(occ, r.wear[i * 3 + 1]); }
  assert.ok(joints > 10, 'aucun sommet d’articulation'); assert.ok(edge > 0.2 && hollow < -0.2, `courbure ${hollow} à ${edge}`); assert.ok(occ > 0.1 && occ <= 1, `occlusion ${occ}`);
  assert.equal(M.carve(arm, ['haut', 'bas'], { cell: 0.03 }).wear.filter((v, i) => i % 3 === 2 && v).length, 0, 'sans définition d’os, pas de correction');
});
test('Sculpture : trois niveaux de détail, réunion, et résultat répétable', () => {
  const l = M.carveLods(arm, J, { cell: 0.025 }).map(r => r.index.length); assert.equal(l.length, 3); assert.ok(l[0] > l[1] * 1.6 && l[1] > l[2] * 1.6, l.join()); const a = M.carve(arm, J, { cell: 0.03 }), b = M.carve(arm, J, { cell: 0.03 }); assert.deepEqual(a.pos, b.pos);
  const f = M.fuse([a, b]), g = M.toGeometry(f); assert.equal(f.pos.length, a.pos.length * 2); assert.ok(Math.max(...f.index) < f.pos.length / 3); for (const k of ['aMat', 'aBlend', 'aWear', 'aJoint', 'skinIndex', 'skinWeight']) assert.ok(g.attributes[k], k);
});
test('Matières : le catalogue entier se construit, en peu de programmes', () => {
  assert.ok(M.MATTER_NAMES.length >= 50); const keys = new Set(), used = new Set();
  for (const n of M.MATTER_NAMES) { const m = M.matter(n); assert.equal(m, M.matter(n), `${n} n’est pas partagée`); for (const k of Object.keys(m.userData.matter)) { const v = m.userData.matter[k].value; for (const u of Array.isArray(v) ? v : [v]) finite(u.toArray(), `${n}.${k}`); } finite(m.userData.albedo, n); keys.add(m.customProgramCacheKey()); used.add(M.MATTERS[n].tex); }
  assert.ok(keys.size <= 9, `${keys.size} variantes`); for (const n of used) assert.ok(M.PATTERNS[n], `motif ${n} absent`); assert.ok(keys.size > 1); for (const n of M.MATTER_NAMES) assert.ok(M.MATTERS[n].glass !== undefined || !M.matter(n).transparent, `${n} est transparente`);
  assert.equal(M.matter('lace').transparent, false); assert.equal(M.matter('lace', { wet: 1 }).transparent, false); assert.throws(() => M.matter('adamantium'));
});
test('Matières : mélange, réglage à chaud, yeux et gore', () => {
  const b = M.blend(['infectedSkin', 'cotton', 'leather', 'steel']); assert.equal(b.userData.matter.uC0.value.length, 4); assert.ok(b.vertexColors); assert.throws(() => M.blend(['skin', 'skin', 'skin', 'skin', 'skin']));
  const three = M.blend(['skin', 'cotton', 'steel']); assert.equal(three.customProgramCacheKey(), b.customProgramCacheKey(), 'trois et quatre matières partagent un programme');
  const m = M.matter('steel', { own: true }); assert.notEqual(m, M.matter('steel')); M.tune(m, { rough: 0.11 }); assert.equal(m.userData.matter.uC0.value[0].w, 0.11); assert.ok(M.eye().customProgramCacheKey() !== M.eye({ iris: 0xff0000 }).customProgramCacheKey());
  for (const [v, e] of [[true, 1], [false, 0], [0, 0], [3, 1], [1, 1 / 3]]) { M.matterGore(v); assert.ok(Math.abs(G.uGore.value - e) < 1e-6); } M.matterGore(true);
});
test('pbr() reste compatible et ne multiplie pas les programmes', () => {
  const a = pbr({ color: 0xff0000 }, { scale: 2, bump: 0.01 }), b = pbr({ color: 0x00ff00, roughness: 0.2 }, { scale: 5, bump: 0.04, grime: 0.1 }); assert.equal(a.customProgramCacheKey(), b.customProgramCacheKey()); assert.notEqual(a.customProgramCacheKey(), pbr({}, { space: 'object' }).customProgramCacheKey());
});
test('Formes dures : toutes saines', () => {
  const g = { bevelBox: M.bevelBox(1, 0.5, 0.3, 0.02), rod: M.bevelRod(0.1, 1), cone: M.bevelRod(0.2, 1, { r2: 0.05 }), pipe: M.pipe(0.1, 0.01, 1), tube: M.tube([[0, 0, 0], [1, 0, 0], [1, 1, 0]], 0.05), cable: M.cable([0, 2, 0], [4, 3, 1]), sweep: M.sweep([[0, 0], [0.1, 0], [0.1, 0.02], [0.02, 0.02], [0.02, 0.1], [0, 0.1]], [[0, 0, 0], [0, 0, 1], [1, 0, 1.4]]), extrude: M.extrude([[0, 0], [1, 0], [1, 1], [0, 1]], 0.1), hole: M.extrude([[0, 0], [1, 0], [1, 1], [0, 1]], 0.1, 0.01, [[[0.3, 0.3], [0.3, 0.6], [0.6, 0.6], [0.6, 0.3]]]), panel: M.panel(2, 1), weld: M.weld([[0, 0, 0], [0.4, 0, 0]]), grille: M.grille(1, 0.5), louver: M.grille(1, 0.5, { louver: true }), bent: M.bentSheet(1, 1), hex: M.fastener('hex'), rivet: M.fastener('rivet'), screw: M.fastener('screw'), cross: M.fastener('cross'), bolts: M.bolts(M.along([[0, 0, 0], [1, 0, 0]], 0.2)) };
  for (const [k, v] of Object.entries(g)) sound(k, v); const b = g.bevelBox; b.computeBoundingBox(); assert.ok(b.boundingBox.max.distanceTo(new T.Vector3(0.5, 0.25, 0.15)) < 1e-6); assert.ok(b.index.count / 3 < 108);
  const s = M.scatter(g.hex, M.matter('steel'), [[0, 0, 0], { p: [1, 0, 0], n: [0, 1, 0] }]); assert.equal(s.count, 2);
});
test('Câble : longueur demandée, bouts exacts', () => { for (const slack of [0.02, 0.1, 0.6]) { const a = [0, 2, 0], b = [4, 3, 1], p = M.cablePoints(a, b, slack, 200); let l = 0; for (let i = 1; i < p.length; i++) l += Math.hypot(...p[i].map((v, k) => v - p[i - 1][k])); assert.ok(Math.abs(l / Math.hypot(4, 1, 1) - 1 - slack) < 0.004, `${l}`); assert.ok(Math.abs(p[0][1] - 2) < 1e-6 && Math.abs(p.at(-1)[1] - 3) < 1e-6); } });
test('Ruines et tissus', () => {
  const g = M.brokenGlass(1.2, 1.6), c = M.brokenConcrete(0.8, 0.8, 0.3, { cell: 0.05 }); sound('vitre', g.standing); sound('éclats', g.fallen); sound('béton', c.concrete, 0.06); sound('fers', c.rebar);
  const d = M.drape({ w: 1, h: 1, nx: 14, ny: 14, at: (u, v) => [(u - 0.5), 0.9, (v - 0.5)], solids: [{ box: [[0, 0.3, 0], [0.25, 0.3, 0.25]] }], floor: 0, steps: 120 }); sound('drapé', d, 0.05); d.computeBoundingBox(); assert.ok(d.boundingBox.min.y > -0.01 && d.boundingBox.max.y < 0.7 && d.boundingBox.min.y < 0.4, 'le tissu repose sur la caisse');
});
test('Corps coulés, lames, bas-côtés', () => {
  const S = (z, w, h, square, more) => ({ z, w, h, square, ...more }), g = M.hull([S(-0.5, 0.1, 0.1, 2), S(0, 0.2, 0.15, 6, { hard: true }), S(0.5, 0.15, 0.12, 8)]); sound('hull', g); sound('hull inversé', M.hull([S(0.5, 0.1, 0.1, 2), S(-0.5, 0.2, 0.15, 6)])); g.computeBoundingBox(); assert.ok(Math.abs(g.boundingBox.max.x - 0.2) < 0.01);
  sound('lame', M.blade([[-0.4, -0.02], [0.3, -0.05], [0.5, 0.03], [-0.4, 0.02]], { dull: i => i === 3 })); for (const side of [1, -1]) sound('bas-côté', M.verge([[0, 0, 0], [4, 0, 0], [4, 0, 4]], { side }), 0.06); assert.ok(M.matter('soil', { fade: true }).transparent);
});
test('Nature : formes saines, vent, semis', () => {
  for (const k of ['tuft', 'fern', 'bush', 'ivy', 'litter', 'boulder']) { const g = M[k](); for (const [n, a] of Object.entries(g.attributes)) finite(a.array, `${k}.${n}`); assert.ok(g.index.count / 3 < 6000, `${k} trop lourd`); if (k !== 'boulder') assert.ok(g.attributes.aTip); }
  const a = M.foliage(0x445522), b = M.foliage(0x998833); assert.equal(a.customProgramCacheKey(), b.customProgramCacheKey()); assert.equal(M.sow(M.tuft(), a, 20, (i, r) => (i % 2 ? null : [r(), 0, r()])).count, 10); assert.equal(M.muscle('haut', 0xaa8866, [0, 1.4, 0], [0, 1.1, 0], 0.05).length, 2);
});
test('Usure et occlusion cuites sur des géométries ordinaires', () => {
  const g = M.bakeWear(new T.BoxGeometry(1, 1, 1)); assert.ok(g.attributes.aWear.getX(0) > 0.5, 'un coin de boîte est une arête'); const a = M.bevelBox(1, 0.1, 1), b = M.bevelBox(0.3, 0.3, 0.3).translate(0, 0.21, 0); M.bakeOcclusion([a, b]); let max = 0; for (let i = 0; i < b.attributes.aWear.count; i++) max = Math.max(max, b.attributes.aWear.getY(i)); assert.ok(max > 0.15);
});
test('Kit : garde aWear, plus léger en Basse', () => {
  const m = M.matter('steel'), make = q => { bakery.quality = q; const g = new Kit().box(m, 1, 1, 1, 0, 0, 0).rod(m, 0.1, 1, 0, 1, 0).add(new T.SphereGeometry(0.1, 8, 6), m).build(undefined, { ao: 0.2 }); return g.children[0].geometry; }, old = bakery.quality; const fine = make(2), low = make(0); bakery.quality = old;
  assert.ok(fine.attributes.aWear.array.some(v => v > 0.9)); assert.ok(low.attributes.aWear.array.every(v => v === 0)); finite(fine.attributes.aWear.array, 'kit');
});
test('Marques : budget, recyclage, marques gardées, rien en Basse', () => {
  const old = bakery.quality, up = { x: 0, y: 1, z: 0 }; bakery.quality = 0; assert.equal(M.stamp('bullet', { x: 0, y: 0, z: 0 }, up), 0); bakery.quality = 1; const poster = M.stamp('poster', { x: 1, y: 1, z: 1 }, { x: 0, y: 0, z: 1 }, { keep: true });
  for (let i = 0; i < 300; i++) for (const k of i < 20 ? Object.keys(M.STAMPS) : ['bullet']) assert.ok(M.stamp(k, { x: Math.sin(i) * 40, y: 0, z: i }, up) > 0); assert.equal(count(), 96); flush(1); assert.equal(MARK.uDecOn.value, 1); finite(MARK.tDec.value.image.data, 'marques'); M.wipe(true); assert.equal(count(), 1); M.remove(poster); assert.equal(count(), 0); M.wipe(); assert.equal(MARK.uDecOn.value, 0); bakery.quality = old; assert.throws(() => M.stamp('chat', up, up));
});
