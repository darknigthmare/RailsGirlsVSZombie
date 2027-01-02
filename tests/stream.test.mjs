// Streaming, niveaux de détail, mémoire et qualité adaptative : tout ce qui se vérifie sans carte graphique.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import { weld, cut, simplify } from '../src/render/stream/mesh.js';
import { Work, until, budgetFor } from '../src/render/stream/schedule.js';
import { linePlan, gridPlan, ringPlan, evictable, ringOf, ChunkStream } from '../src/render/stream/chunks.js';
import { Shelf, Scope } from '../src/render/stream/cache.js';
import { Occlusion, occludersOf } from '../src/render/stream/occlusion.js';
import { decide, start, guessTier, MIN_SCALE, floorOf } from '../src/render/stream/quality.js';
import { pickLevel, pickSize, rateFor, levelsOf, screenSize } from '../src/render/stream/lod.js';
import { Quad, levelFor } from '../src/render/stream/textures.js';
import { RECIPES } from '../src/render/stream/recipes.js';
import { shadeOf, Scenery } from '../src/render/stream/batch.js';
import { Rigs, keyOf } from '../src/render/stream/rigs.js';
import { LENS, OMBRE, REFLET, due, reflects, sort, unsort } from '../src/render/stream/layers.js';
import { dueTiles } from '../src/render/lights/shadows.js';
import { judge, percentile } from '../src/render/stream/limits.js';
import { Foes } from '../src/render/stream/foes.js';
import { Pool } from '../src/render/workers/pool.js';
import { Kit } from '../src/render/kit.js';

const data = g => ({ attributes: Object.fromEntries(Object.entries(g.attributes).map(([k, a]) => [k, { array: a.array, size: a.itemSize }])), index: g.index?.array ?? null });
const pool = new Pool(0), wait = ms => new Promise(r => setTimeout(r, ms));

test('la simplification garde la forme et ses sommets', () => {
  const w = weld(data(new T.SphereGeometry(1, 40, 24).toNonIndexed())), n = w.attributes.position.array.length / 3, levels = simplify(w, [{ ratio: 0.4 }, { ratio: 0.12 }]); let last = w.index.length;
  for (const l of levels) { assert.ok(l.index.length < last * 0.7); last = l.index.length; assert.ok(l.index.every(i => i < n)); assert.ok(l.error > 0 && l.error < 0.12, `écart ${l.error}`); }
  // Écart réel : le centre de chaque triangle reste près de la sphère.
  const P = w.attributes.position.array; let worst = 0; for (let i = 0; i < levels[0].index.length; i += 3) { const c = [0, 0, 0]; for (let k = 0; k < 3; k++) for (let a = 0; a < 3; a++) c[a] += P[levels[0].index[i + k] * 3 + a] / 3; worst = Math.max(worst, 1 - Math.hypot(...c)); } assert.ok(worst < 0.03, `creux ${worst}`);
});
test('le découpage en cellules ne perd aucun triangle', () => {
  const g = new T.PlaneGeometry(60, 60, 20, 20).rotateX(-Math.PI / 2), w = weld(data(g)), c = cut(w.attributes.position.array, w.index, 12); assert.equal(c.index.length, w.index.length); assert.ok(c.parts.length > 10); assert.equal(c.parts.reduce((n, p) => n + p.count, 0), w.index.length); for (const p of c.parts) assert.ok(p.r < 14);
});
test('la file respecte rangs, clés uniques, attente et annulation', async () => {
  const w = new Work(), seen = []; const a = w.add(function* () { yield; seen.push('tard'); return 1; }, { key: 'a', rank: 2 }), b = w.add(() => { seen.push('tôt'); return 2; }, { rank: 0 }); assert.equal(w.add(() => 0, { key: 'a' }), a); while (w.size) w.run(1); assert.deepEqual([await a, await b, seen], [1, 2, ['tôt', 'tard']]);
  const c = w.add(function* () { return (yield* until(wait(15).then(() => 7))) + 1; }); const n = w.run(50); assert.ok(n < 4, 'une attente ne tourne pas à vide'); while (w.size) { w.run(1); await wait(3); } assert.equal(await c, 8);
  const d = w.add(function* () { for (;;) yield; }, { key: 'd' }); w.run(1); w.cancel('d'); assert.equal(await d, undefined); await assert.rejects(async () => { const e = w.add(() => { throw new Error('non'); }); w.run(1); await e; }); assert.ok(budgetFor(30) === 0.5 && budgetFor(2) <= 6);
});
test('plans : le préchargement part dans le sens de la marche', () => {
  const l = linePlan({ length: 40, ahead: 3, behind: 1, spare: 2 }); assert.deepEqual(l({ z: 10 }, { z: 5 }), { visible: [-1, 0, 1, 2, 3], prefetch: [4, 5] }); const back = l({ z: 10 }, { z: -5 }); assert.deepEqual([...back.visible].sort((a, b) => a - b), [-3, -2, -1, 0, 1]); assert.deepEqual(back.prefetch, [-4, -5]);
  const g = gridPlan({ size: 32, range: 40 })({ x: 0, z: 0 }, { x: 1, z: 0 }); assert.ok(g.visible.includes('0,0')); assert.ok(+g.prefetch[0].split(',')[0] > 0); assert.ok(!g.prefetch.some(k => g.visible.includes(k)));
  const r = ringPlan({ count: 12, span: 2, spare: 1 })({ x: 0, z: -10 }, { x: 1, z: 0 }); assert.equal(r.visible.length, 5); assert.equal(new Set([...r.visible, ...r.prefetch]).size, 7);
});
test('l’éviction ne prend que les plus anciens, jamais un bloc utile', () => {
  const E = [1, 2, 3, 4, 5].map(k => ({ key: k, seen: k, w: k * 10 })); assert.deepEqual(evictable(E, 3, new Set([1])), [2, 3]); assert.deepEqual(evictable(E, 9, new Set()), []); assert.deepEqual(evictable(E, 100, new Set([5]), e => e.w), [1, 2, 3]);
});
test('rail : jamais un trou visible, mémoire bornée et rendue', async () => {
  const root = new T.Group(), work = new Work(), made = new Set(); let freed = 0;
  const s = new ChunkStream(root, { work, capacity: 2, plan: linePlan({ length: 40, ahead: 2, behind: 1, spare: 1 }), describe: k => ({ x: 0, y: 0, z: k * 40 + 20, r: 25, boxes: [[0, 4, k * 40 + 20, 8, 8, 40]] }), build: function* (k) { made.add(k); yield; const g = new T.Group(), b = new T.BoxGeometry(8, 8, 40); b.addEventListener('dispose', () => freed++); yield; g.add(new T.Mesh(b, new T.MeshBasicMaterial())); g.position.z = k * 40 + 20; return g; } });
  let holes = 0; for (let i = 0; i < 400; i++) { s.update({ x: 0, y: 0, z: i * 2 }, { x: 0, y: 0, z: 20 }, 0.1); const at = Math.floor(i * 2 / 40), node = [...s.live.values()].find(e => e.key === at); if (!node.node && !s.stand.mesh.visible) holes++; assert.ok(s.live.size <= 8, `${s.live.size} blocs`); if (i % 2) work.run(0); await null; }
  assert.equal(holes, 0); assert.equal(ChunkStream.missing, 0); assert.ok(made.size > 18); assert.ok(freed > 10, `${freed} rendus`); s.dispose(); assert.equal(root.children.length, 0); while (work.size) work.run(1); await null;
});
test('blocs de même nature : une construction, plusieurs places', async () => {
  const root = new T.Group(), work = new Work(); let n = 0; const s = new ChunkStream(root, { work, plan: linePlan({ length: 10, ahead: 3, behind: 0, spare: 0 }), kind: k => (k % 2 ? 'a' : 'b'), describe: k => ({ x: 0, z: k * 10, r: 6 }), build: () => { n++; return new T.Group().add(new T.Mesh(new T.BoxGeometry(), new T.MeshBasicMaterial())); } });
  await s.ready({ z: 1 }, { z: 1 }); assert.equal(n, 2); assert.equal([...s.live.values()].filter(e => e.node?.visible).length, 4); assert.ok(!s.stand.mesh.visible || s.waits === 0); s.dispose();
});
test('anneaux de détail : hystérésis, le plus proche d’abord, l’ancien reste en attendant', async () => {
  assert.equal(ringOf(59, [60, 120]), 0); assert.equal(ringOf(61, [60, 120]), 1); assert.equal(ringOf(61, [60, 120], 0), 0); assert.equal(ringOf(70, [60, 120], 0), 1); assert.equal(ringOf(55, [60, 120], 1), 1); assert.equal(ringOf(500, [60, 120], 0), 2);
  const root = new T.Group(), work = new Work(), order = []; const s = new ChunkStream(root, { work, rings: [15], plan: linePlan({ length: 10, ahead: 3, behind: 3, spare: 0 }), describe: k => ({ x: 0, z: k * 10 + 5, r: 5 }), build: (k, l) => { order.push(`${k}:${l}`); const g = new T.Group(); g.userData.level = l; return g; } });
  await s.ready({ z: 5 }); assert.equal(order[0], '0:0'); const away = order.map(o => Math.abs(parseInt(o))); assert.deepEqual(away, [...away].sort((a, b) => a - b)); const far = s.live.get(3); assert.equal(far.node.userData.level, 1);
  s.update({ z: 31 }); assert.equal(far.node.userData.level, 1, 'l’ancien niveau reste affiché'); assert.ok(far.node.visible); while (work.size) work.run(1); await wait(1); s.update({ z: 31 }); assert.equal(far.node.userData.level, 0); s.dispose(); assert.equal(root.children.length, 0);
});
test('portées : une ressource partagée part avec la dernière', () => {
  let n = 0; const g = new T.BoxGeometry(), m = new T.MeshBasicMaterial(); g.addEventListener('dispose', () => n++); m.addEventListener('dispose', () => n += 10); const a = new Scope(), b = new Scope(); a.tree(new T.Mesh(g, m)); b.tree(new T.Mesh(g, m), false); a.close(); assert.equal(n, 10); b.close(); b.close(); assert.equal(n, 11); const late = new T.BoxGeometry(); let gone = 0; late.addEventListener('dispose', () => gone++); a.own(late); assert.equal(gone, 1);
});
test('étagère : bornée, compte ses utilisateurs, libère', () => {
  let freed = []; const s = new Shelf('essai', { bytes: 100, free: (v, k) => freed.push(k) }); s.set('a', 1, 60); s.take('a'); s.set('b', 2, 60); assert.ok(s.has('a') && s.has('b'), 'une valeur prise reste'); s.give('a'); assert.deepEqual(freed, ['a']); s.set('c', 3, 10); s.keepOnly(['c']); assert.deepEqual([...s.keys()], ['c']); assert.equal(s.used, 10);
  const g = new T.BoxGeometry(), real = new Shelf('vrai'); let gone = 0; g.addEventListener('dispose', () => gone++); real.set('k', { geometry: g }); assert.ok(real.used > 500); real.clear(); assert.equal(gone, 1); assert.equal(real.used, 0);
});
test('occlusion : prudente derrière un mur', () => {
  const o = new Occlusion(), c = new T.PerspectiveCamera(55, 16 / 9, 0.1, 200); c.position.set(0, 2, 10); c.lookAt(0, 2, 0); c.updateMatrixWorld(); o.set([{ matrix: new T.Matrix4().makeTranslation(0, 5, 0), size: [12, 10, 1] }]); o.draw(c);
  assert.ok(o.hides(0, 2, -20, 1)); assert.ok(!o.hides(0, 2, 4, 1), 'devant'); assert.ok(!o.hides(30, 2, -20, 1), 'à côté'); assert.ok(!o.hides(12.5, 2, -10, 1.5), 'au bord'); assert.ok(!o.hides(0, 2, 0, 1), 'dedans');
  const k = new Kit(), m = new T.MeshStandardMaterial(); k.box(m, 10, 12, 8, 3, 6, -20); k.box(m, 1, 1, 1, 0, 0, 0); k.box(new T.MeshStandardMaterial({ transparent: true }), 10, 12, 8, 3, 6, -20); assert.equal(occludersOf(k.build()).length, 1); const twin = new T.Group(); twin.add(k.build().clone()); twin.updateMatrixWorld(true); assert.doesNotThrow(() => o.set(occludersOf(twin)), 'décor cloné'); assert.equal(o.boxes.length, 1);
});
test('qualité : la définition d’abord, puis les systèmes, jamais en boucle', () => {
  const run = (s, m, sec, o) => { const out = []; for (let i = 0; i < sec * 60; i++) { const r = decide(s, m, 1 / 60, o); if (r) out.push(r); } return out; };
  let s = start(2), r = run(s, { cpu: 4, gpu: 30, frame: 30 }, 30); assert.ok(r[0].scale < 1); assert.equal(s.scale, MIN_SCALE); assert.deepEqual(r.filter(x => x.system).slice(0, 2).map(x => x.system), ['crowd', 'clouds']); assert.ok(Object.values(s.cut).every(n => n <= 2));
  s = start(2); r = run(s, { cpu: 26, gpu: 5, frame: 26 }, 4); assert.ok(r[0].system, 'processeur saturé : la définition n’y change rien'); assert.ok(!['clouds', 'volumes'].includes(r[0].system));
  s = start(3); assert.deepEqual(run(s, { cpu: 15.5, gpu: 14, frame: 16.6 }, 60), [], 'à l’objectif : rien ne bouge'); s = start(3); r = run(s, { cpu: 4, gpu: 26, frame: 26 }, 20, { boss: true }); assert.ok(r.length && r.every(x => x.scale && !x.system)); for (let i = 1; i < r.length; i++) assert.ok(r[i - 1].scale - r[i].scale < 0.04); assert.deepEqual(run(s, { cpu: 3, gpu: 3, frame: 16 }, 40, { boss: true }), []);
  s = start(2); r = run(s, { cpu: 26, gpu: 5, frame: 26 }, 40, { fixed: { crowd: true, shadows: true } }); assert.ok(!r.some(x => ['crowd', 'shadows'].includes(x.system))); s = start(2); s.scale = 0.7; assert.ok(run(s, { cpu: 4, gpu: 5, frame: 16.6 }, 30).some(x => x.scale > 0.7));
  s = start(2); r = run(s, { cpu: 4, gpu: null, frame: 30 }, 5); assert.ok(r[0].scale < 1, 'sans chronomètre, la cadence suffit');
});
test('niveau de départ d’une machine inconnue', () => {
  assert.equal(guessTier({ renderer: 'ANGLE (SwiftShader)' }), 0); assert.equal(guessTier({ cores: 12, bench: 0.6 }), 3); assert.equal(guessTier({ cores: 8, bench: 2 }), 2); assert.ok(guessTier({ touch: true, cores: 8, bench: 0.6 }) <= 1); assert.equal(guessTier({ cores: 2, bench: 1 }), 0);
});
test('niveaux de détail : hystérésis et cadence', async () => {
  const E = [0.004, 0.012, 0.05]; assert.equal(pickLevel(E, 1000), 0); assert.equal(pickLevel(E, 100), 1); assert.equal(pickLevel(E, 10), 3); assert.equal(pickLevel([0.01], 85, 0), 0); assert.equal(pickLevel([0.01], 85, 1), 1); assert.equal(pickSize([120, 60], 100), 1); assert.equal(pickSize([120, 60], 125, 1), 1); assert.deepEqual([200, 100, 50, 10].map(p => rateFor(p)), [1, 2, 3, 4]);
  const c = new T.PerspectiveCamera(60, 1, 0.1, 100); assert.ok(Math.abs(screenSize(c, 720, 1, 10) - 124.7) < 1); const g = new T.TorusKnotGeometry(1, 0.3, 90, 12), L = await levelsOf(g).ready; assert.equal(L.state, 'prêt'); assert.ok(L.list.length >= 2); assert.equal(L.list[0].attributes.position, g.attributes.position); assert.equal(levelsOf(g), L);
});
test('atlas de textures : place rendue, niveaux du flou au fin', () => {
  const q = new Quad(256, 64), a = [...Array(16)].map(() => q.take(64)); assert.ok(a.every(Boolean)); assert.equal(new Set(a.map(p => `${p.x},${p.y}`)).size, 16); assert.equal(q.take(64), null); a.forEach(p => q.give(p)); assert.equal(q.used, 0); assert.ok(q.take(256)); assert.equal(levelFor(20), 0); assert.equal(levelFor(500), 4); assert.equal(levelFor(66, 1), 1, 'un rien au-dessus ne change pas de niveau'); assert.ok(levelFor(20, 4) < 4);
  for (const [n, f] of Object.entries(RECIPES)) { const p = f(32, 2); assert.equal(p.length, 4096); let lo = 255, hi = 0; for (let i = 0; i < p.length; i += 4) { lo = Math.min(lo, p[i]); hi = Math.max(hi, p[i]); } assert.ok(hi - lo > 4, `${n} est plat`); }
  // Raccord : la dernière colonne ressemble à la première autant que deux colonnes voisines.
  const p = RECIPES.beton(64, 1), at = (x, y) => p[(y * 64 + x) * 4 + 2]; let seam = 0, near = 0; for (let y = 0; y < 64; y++) { seam += Math.abs(at(63, y) - at(0, y)); near += Math.abs(at(30, y) - at(31, y)); } assert.ok(seam < near * 2.5 + 200);
});
test('décor réuni : suit les états et les déplacements, tout est rendu', async () => {
  const root = new T.Group(), m = new T.MeshStandardMaterial(), box = (x, n = 4) => new T.Mesh(new T.BoxGeometry(2, 2, 2, n, n, n).translate(x, 0, 0), m), a = box(0), b = box(30), state = new T.Group(), c = box(-30), moving = box(0); moving.position.y = 5; state.add(c); state.visible = false; root.add(a, b, state, moving); const s = await new Scenery(root, pool, { camera: new T.PerspectiveCamera() }).build(); assert.equal(s.batches.length, 1); const on = () => s.batches[0].parts.filter(p => !p.off).reduce((n, p) => n + p.count, 0) / 3; s.sync(); assert.equal(on(), 2 * 192); assert.equal(a.layers.mask, 0); assert.equal(moving.layers.mask, 1);
  state.visible = true; s.sync(); assert.equal(on(), 3 * 192); b.visible = false; s.sync(); assert.equal(on(), 2 * 192); a.position.x = 1; s.sync(); assert.equal(on(), 192); assert.equal(a.layers.mask, 1, 'l’objet déplacé reprend la main'); root.remove(state); s.sync(); assert.equal(on(), 0); const cam = new T.PerspectiveCamera(50, 1, 0.1, 100); cam.position.z = 20; cam.updateMatrixWorld(); s.batches[0].select(cam, true, 720); assert.equal(s.batches[0]._multiDrawCount, 0); s.dispose(); assert.equal(b.layers.mask, 1); assert.equal(root.children.filter(o => o.isBatchedMesh).length, 0);
});
test('ombre du décor : une doublure pour toutes les matières, qui suit chaque morceau', async () => {
  const root = new T.Group(), all = [0, 1].flatMap(k => { const m = new T.MeshStandardMaterial(); return [0, 40].map(x => { const o = new T.Mesh(new T.BoxGeometry(2, 2, 2).translate(x, k * 5, 0), m); o.castShadow = true; root.add(o); return o; }); }), s = await new Scenery(root, pool, { camera: new T.PerspectiveCamera() }).build(); assert.equal(s.batches.length, 2);
  const [d, ...more] = shadeOf(s.batches), sun = new T.OrthographicCamera(-60, 60, 60, -60, 0.1, 200); assert.equal(more.length, 0); assert.ok(s.batches.every(b => !b.castShadow)); assert.equal(d.layers.mask, 1 << OMBRE); assert.deepEqual(Object.keys(d.geometry.attributes), ['position']); sun.position.z = 100; sun.updateMatrixWorld(); d.select(sun, false, 1024); assert.equal(d.tris, 48); all[1].visible = false; s.sync(); d.select(sun, false, 1024); assert.equal(d.tris, 36); d.dispose(); s.dispose();
});
test('équipages : un appel par matière, un seul pour l’ombre, places et âges suivis', () => {
  const scene = new T.Scene(), root = new T.Group(), a = new T.MeshStandardMaterial(), b = new T.MeshStandardMaterial(), box = (m, x) => { const o = new T.Mesh(new T.BoxGeometry(1, 1, 1), m); o.position.x = x; o.castShadow = true; root.add(o); return o; }, l = [box(a, 0), box(a, 2), box(b, 4), box(b, 6)], glow = [0xff0000, 0x00ff00].map((c, i) => { const o = box(new T.MeshBasicMaterial({ color: c }), 8 + i); o.castShadow = false; return o; }), alone = box(new T.MeshStandardMaterial(), 20); alone.userData.solo = true;
  scene.add(root); scene.updateMatrixWorld(true); const cam = new T.PerspectiveCamera(60, 1, 0.1, 200); cam.position.set(4, 0, 30); cam.updateMatrixWorld(); assert.notEqual(keyOf(l[0]), keyOf(l[2])); assert.equal(keyOf(glow[0]), keyOf(glow[1]), 'les lueurs se réunissent malgré leur couleur');
  const r = new Rigs(scene, cam, () => [root]); assert.equal(r.scan(), true); assert.equal(r.scan(), false, 'rien de neuf : rien à refaire'); const shade = r.lots.filter(x => x.shade); assert.equal(r.lots.length - shade.length, 3); assert.equal(shade.length, 1); assert.equal(shade[0].parts.length, 4); assert.equal(shade[0].layers.mask, 1 << OMBRE); assert.equal(l[0].layers.mask, 0); assert.equal(l[0].castShadow, false); assert.equal(alone.layers.mask, 1);
  const lot = r.lots[0]; lot.select(cam, 720, 1, true); assert.equal(lot._multiDrawCount, 2); assert.equal(lot._multiDrawCounts[0], 36); l[0].position.x = 5; r.sync(); const at = r.parts[0].id * 32; assert.equal(r.data[at + 12], 5); assert.equal(r.data[at + 28], 0, 'place de l’image d’avant'); r.sync(); assert.equal(r.data[at + 28], 5); l[1].visible = false; r.sync(); lot.select(cam, 720, 1, true); assert.equal(lot._multiDrawCounts[1], 0); assert.equal(r.scan(), false, 'cacher une pièce ne reconstruit rien'); assert.equal(r.tint[4 * 2 * r.parts.find(p => p.o === glow[1]).id + 1], 1);
  const more = box(b, 12); scene.updateMatrixWorld(true); assert.equal(r.scan(), true); const lot2 = r.lots.find(x => x.base === b); lot2.select(cam, 720, 1, true); assert.deepEqual([...lot2._multiDrawCounts], [36, 36, 36], 'une pièce immobile reste dessinée après une reconstruction'); root.remove(more); r.scan();
  l[2].material = a; r.sync(); assert.equal(r.lots.filter(x => !x.shade).length, 2, 'matière changée : la composition est refaite'); r.dispose(); assert.equal(l[0].layers.mask, 1); assert.equal(l[0].castShadow, true); assert.ok(!scene.children.includes(r.group));
});
test('reflets : calque à part, petits objets laissés de côté, une image sur deux', () => {
  const scene = new T.Scene(), m = new T.MeshStandardMaterial(), big = new T.Mesh(new T.BoxGeometry(4, 4, 4), m), small = new T.Mesh(new T.BoxGeometry(0.2, 0.2, 0.2), m), lamp = new T.Mesh(new T.SphereGeometry(0.4), new T.MeshBasicMaterial()), sun = new T.DirectionalLight(); scene.add(big, small, lamp, sun); assert.equal(LENS.mirror, 1, 'sans classement, le miroir voit tout'); const owner = {}; assert.ok(due(owner, 1) && due(owner, 2));
  sort(scene); assert.ok(reflects(lamp) && !reflects(small)); assert.deepEqual([big, small, lamp, sun].map(o => !!(o.layers.mask & 1 << REFLET)), [true, false, true, true]); assert.ok(small.layers.mask & 1); assert.equal(LENS.mirror, 1 << REFLET); const other = {}, n = [owner, other].map(o => Array.from({ length: 20 }, (_, i) => due(o, 100 + i)).filter(Boolean).length); assert.ok(n.every(x => x >= 10 && x <= 11)); unsort(); assert.equal(LENS.mirror, 1);
});
test('ombres : cadence des tuiles', () => {
  const n = (c, s, frames = 48) => { let k = 0; for (let f = 0; f < frames; f++) k += dueTiles(c, s, f).length; return k / frames; }; for (let f = 0; f < 8; f++) assert.ok(dueTiles(4, 0, f).includes(0) && dueTiles(4, 0, f).length <= 2, 'la première à chaque image, une autre au plus'); assert.ok(n(3, 1) < 2.2); assert.deepEqual(dueTiles(3, 1, 5, [true, true, true, true]), [0, 1, 2, 3]); assert.deepEqual(dueTiles(0, 1, 7), [0], 'scène à part : toujours à jour');
  const seen = new Set(); for (let f = 0; f < 4; f++) for (const i of dueTiles(4, 3, f)) seen.add(i); assert.equal(seen.size, 7, 'tout est refait en quatre images');
});
test('boss sur mesure : entier de près, allégé au loin, ombre simplifiée, maillage rendu au départ', async () => {
  const g = new T.SphereGeometry(2, 160, 80), m = new T.Mesh(g, new T.MeshStandardMaterial()), holder = new T.Group(), e = { mesh: m, holder }, foes = Object.create(Foes.prototype), L = levelsOf(g); m.castShadow = true; holder.add(m); await L.ready; assert.equal(L.state, 'prêt');
  let c = []; foes.lighten(e, c, 1e6); assert.equal(m.geometry, g, 'de près : entier'); assert.equal(c.length, 1); assert.ok(L.list.includes(c[0].far)); foes.casters = c; foes.tile(1, true); assert.equal(m.geometry, c[0].far); foes.tile(-1, false); assert.equal(m.geometry, g);
  foes.lighten(e, c = [], 5); assert.ok(L.list.slice(0, 2).includes(m.geometry), 'au loin : allégé'); foes.reset(e); assert.equal(m.geometry, g); assert.equal(e.heavy, null);
});
test('tâches : repli sur le fil principal, seuils du rapport', async () => {
  const g = new T.SphereGeometry(1, 20, 12), r = await pool.run('cut', { ...data(g), cell: 5 }); assert.ok(r.parts.length > 0 && pool.local > 0); await assert.rejects(pool.run('inconnue', {}));
  assert.deepEqual(judge({ calls: 10, triangles: 1e5, bytes: 1e6, leakGeometries: 0 }), []); assert.deepEqual(judge({ calls: 1e5, cpu: 99 }).map(b => b.key), ['calls']); assert.ok(judge({ cpu: 99 }, true).length === 1); assert.equal(percentile([3, 1, 2], 0.5), 2);
});

test('définition : une seule réduction à la fois, relative au palier de la chaîne d’image', async () => {
  const { Stream } = await import('../src/render/stream/index.js'), make = post => { const app = { top: 1.5, ratio: 1.5, resized: 0, resize() { this.resized++; }, post }, s = Object.create(Stream.prototype); s.app = app; s.quality = start(1); return s; };
  const got = [], taa = make({ cfg: { taa: true, scale: 0.77 }, setScale: v => (got.push(v), true) }); taa.rescale(); assert.equal(got.length, 0, 'rien à faire au départ'); taa.quality.scale = 0.9; taa.rescale(); assert.ok(Math.abs(got[0] - 0.693) < 1e-6, 'jamais au-dessus du palier'); assert.equal(taa.app.ratio, 1.5); assert.equal(taa.app.resized, 0);
  // Anticrénelage coupé dans les réglages : la réduction passe sur l'affichage, puis revient.
  taa.app.post.cfg.taa = false; taa.rescale(); assert.ok(Math.abs(taa.app.ratio - 1.35) < 1e-9); assert.equal(taa.app.resized, 1); taa.app.post.cfg.taa = true; taa.rescale(); assert.equal(taa.app.ratio, 1.5); assert.equal(taa.app.resized, 2); taa.quality.scale = 1; taa.rescale(); assert.equal(got.at(-1), 0.77);
  assert.equal(floorOf(0.77), 0.65); assert.equal(floorOf(1), MIN_SCALE); const s = start(2); for (let i = 0; i < 1800; i++) decide(s, { cpu: 4, gpu: 40, frame: 40 }, 1 / 60, { min: 0.78 }); assert.equal(s.scale, 0.78); assert.ok(Object.values(s.cut).some(c => c > 0), 'au plancher, les systèmes prennent le relais');
});

test('héroïne : niveaux prêts avant le rideau, doublure légère pour ses ombres et son reflet', async () => {
  const { Stream } = await import('../src/render/stream/index.js'), { Heroine } = await import('../src/render/stream/heroine.js'), g = new T.SphereGeometry(0.5, 200, 120), n = g.attributes.position.count, tris = o => o.geometry.index.count / 3;
  g.setAttribute('skinIndex', new T.BufferAttribute(new Uint16Array(n * 4), 4)); g.setAttribute('skinWeight', new T.BufferAttribute(new Float32Array(n * 4).map((_, i) => (i % 4 ? 0 : 1)), 4));
  const root = new T.Group(), body = new T.SkinnedMesh(g, new T.MeshToonMaterial()), outline = new T.SkinnedMesh(g, new T.MeshBasicMaterial()), bone = new T.Bone(); root.add(bone, body, outline); body.bind(new T.Skeleton([bone])); body.castShadow = true; const camera = new T.PerspectiveCamera(55, 16 / 9, 0.1, 500); camera.position.set(0, 1.5, 3.4); camera.updateMatrixWorld(true);
  // Une arme dont les niveaux arrivent aussi, et une composition relue une fois qu'ils sont là.
  const gun = new T.Mesh(new T.SphereGeometry(0.3, 120, 80), new T.MeshStandardMaterial()); let seen = null; const s = Object.assign(Object.create(Stream.prototype), { app: { pilot: { body, outline, root, shown: 'Tourelle' }, camera }, heroine: new Heroine(), view: { height: 540 }, gear: { parts: [{ o: gun }] }, props: null, arrange() { seen = levelsOf(gun.geometry).state; } });
  await s.dressed(60000); assert.equal(seen, 'prêt', 'équipage relu avec ses niveaux'); const ghost = root.children.find(o => o.name === 'doublure de l’héroïne'); assert.ok(ghost, 'doublure posée'); assert.ok(tris(ghost) < tris({ geometry: g }) * 0.12, 'doublure légère'); assert.equal(body.castShadow, false, 'le corps entier ne repasse plus dans les ombres'); assert.ok(!(body.layers.mask & 1 << REFLET), 'ni dans le reflet'); assert.ok(tris(body) < tris({ geometry: g }) * 0.5, 'corps allégé au poste de tir');
  // Un Worker en panne ou très lent ne bloque pas le départ.
  const stuck = Object.assign(Object.create(Stream.prototype), { app: s.app, heroine: { L: { ready: new Promise(() => {}) }, update() {} }, view: { height: 540 }, arrange() {} }), t0 = Date.now(); await stuck.dressed(30); assert.ok(Date.now() - t0 < 5000); await Object.assign(Object.create(Stream.prototype), { app: {} }).dressed();
});
test('équipages : une pièce nue a aussi ses niveaux, pour l’ombre et le reflet seulement', async () => {
  const g = new T.SphereGeometry(0.5, 60, 40).toNonIndexed(), m = new T.MeshStandardMaterial(), root = new T.Group(), scene = new T.Scene(), L = levelsOf(g); await L.ready; assert.equal(L.state, 'prêt'); assert.ok(L.list.length && L.list[0].index.count < g.attributes.position.count * 0.6); assert.ok(L.errors.at(-1) < 0.1);
  for (const x of [-1, 1]) { const o = new T.Mesh(g, m); o.position.x = x; o.castShadow = true; root.add(o); } scene.add(root); const cam = new T.PerspectiveCamera(55, 1, 0.1, 100); cam.position.z = 9; scene.updateMatrixWorld(true); cam.updateMatrixWorld(true); const r = new Rigs(scene, cam, () => [root]); r.scan(); r.sync(); const sum = l => l._multiDrawCounts.reduce((a, b) => a + b, 0), full = g.attributes.position.count * 2, image = r.lots.find(l => !l.shade), shade = r.lots.find(l => l.shade);
  image.select(cam, 720, 1, true); assert.equal(sum(image), full, 'image : pièce entière'); shade.select(cam, 720, 3, false); assert.ok(sum(shade) < full * 0.6, 'ombre : allégée'); r.dispose();
});
