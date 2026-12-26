// Le sol qui réagit, les lampes mortes, les traces, le souffle et l'interpolation : tout ce qui se vérifie sans carte graphique.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import { G } from '../src/render/env.js';
import { Soil, SOIL, Tread, TREAD, Dark, DARK, dark, lit, blast, blow, PUSH, hush, puddleAt, WAVE, SHOCK, CRYO, BLOOD, ROOTS } from '../src/render/soil.js';
import { Smooth } from '../src/game/smooth.js';
import { feel, earth, pop, soak } from '../src/game/earth.js';
import { breakAt } from '../src/render/infected.js';
import { Siege, STEP } from '../src/sim/siege.js';
import { POOL } from '../src/sim/maps/M011.js';

const wetSpot = () => { for (let x = -12; x < 12; x += 0.5) for (let z = -30; z < 0; z += 0.5) if (puddleAt(x, z, 1) > 0.95) return [x, z]; };
const fakeFx = () => { const calls = [], f = n => (...a) => { calls.push([n, ...a]); }; return { calls, scale: 1, level: 1, calm: false, surface: 'asphalt', soft: { list: [] }, floor: () => 0, after: (t, run) => run(), ...Object.fromEntries(['add', 'light', 'flash', 'sparks', 'mist', 'bolt', 'ring'].map(n => [n, f(n)])), debris: { burst: f('burst') } }; };
const app = more => ({ mode: 'fight', mapId: 'M001', time: 10, quality: 2, fx: fakeFx(), game: { day: 1, gens: [], foes: [], props: [], pilot: { x: 0, y: 0, z: 0 } }, world: { root: new T.Group(), ground: { mesh: { position: { y: 0 } }, room: 1 } }, ...more });

test('les marques se disputent douze places : une onde ne chasse jamais une décharge', () => {
  const s = new Soil(3); s.add(SHOCK, 0, 0, 3); s.add(SHOCK, 20, 0, 3); s.add(WAVE, 5, 5, 1); assert.ok(s.add(SHOCK, 40, 0, 3)); assert.equal(s.list.filter(o => o.kind === WAVE).length, 0); assert.equal(s.add(WAVE, 9, 9, 1), null);
  s.update(0.1); assert.equal(SOIL.uSpots.value, 3); s.update(5); assert.equal(SOIL.uSpots.value, 0);
});
test('le sang s’étale au même endroit au lieu de s’empiler ; les racines du dernier acte restent', () => {
  const s = new Soil(); const b = s.add(BLOOD, 1, 1, 1.5), r = b.r; assert.equal(s.add(BLOOD, 1.1, 1, 1.5), b); assert.ok(b.r > r); const root = s.add(ROOTS, 0, 0, 4, 1, Infinity); s.update(500); assert.deepEqual(s.list, [root]); s.remove(root); assert.equal(s.list.length, 0);
});
test('une flaque : rien à sec, rien sous un abri, partout plus grande sous la pluie', () => {
  const area = w => { let n = 0; for (let x = -13; x < 13; x++) for (let z = -40; z < 0; z++) n += puddleAt(x, z, w) > 0.5; return n; }; assert.equal(area(0), 0); assert.ok(area(0.5) < area(1)); const [x, z] = wetSpot(), roof = G.uRoof.value[0], old = roof.clone(); roof.set(x - 1, z - 1, x + 1, z + 1); assert.equal(puddleAt(x, z, 1), 0); roof.copy(old);
});
test('l’électricité court, le froid gèle, le feu fume, et seulement là où il y a de l’eau', () => {
  const old = G.uWet.value, [x, z] = wetSpot(), a = app(); G.uWet.value = 1; assert.equal(soak(a, x, z, 'Électricité'), true); assert.equal(soak(a, x + 0.1, z, 'Glace'), true); assert.deepEqual(a.earth.soil.list.map(o => o.kind), [SHOCK, CRYO]); a.fx.calls.length = 0; soak(a, x, z, 'Feu'); assert.ok(a.fx.calls.some(c => c[0] === 'add' && c[1] === 'smoke')); G.uWet.value = 0; const b = app(); assert.equal(soak(b, x, z, 'Électricité'), false); assert.equal(b.earth.soil.list.length, 0); G.uWet.value = old;
});
test('les pas s’impriment dans la neige et la neige les recouvre', () => {
  const t = new Tread(); t.press(2, -12, 0.2); t.update(0.2, 0.8, 0); assert.equal(TREAD.uTread.value.w, 1); assert.ok(t.at(2, -12) > 100); assert.equal(t.at(6, -12), 0); for (let i = 0; i < 60; i++) t.update(1, 0.8, 1); assert.equal(t.at(2, -12), 0); t.press(2, -12); t.update(0.1, 0, 0); assert.equal(TREAD.uTread.value.w, 0); t.press(900, 900);
});
test('un infecté qui marche laisse des pas alternés ; à sec, aucun', () => {
  const a = app(), old = [G.uSnow.value, G.uWet.value]; G.uWet.value = 0; a.game.foes.push({ uid: 1, x: 0, z: -20, y: 0, r: 0.4, hp: 1 }); G.uSnow.value = 0.8; for (let i = 0; i < 60; i++) { a.game.foes[0].z += 0.1; a.time += 0.03; earth(a, a.game, a.fx, 0.03); } const near = (x, z) => Math.max(...[-1, 0, 1].flatMap(i => [-1, 0, 1].map(j => a.earth.tread.at(x + i * 0.2, z + j * 0.2)))); assert.ok(near(0, -17) > 50); assert.equal(near(4, -17), 0); [G.uSnow.value, G.uWet.value] = old; a.earth.tread.clear();
});
test('une décharge fait éclater deux lampes au plus, le lendemain elles sont changées', () => {
  dark.clear(); const a = app(); for (const [x, z] of [[1, -10], [4, -10], [-3, -10], [30, -10]]) { const l = new T.PointLight(0xffffff, 5, 9); l.position.set(x, 5, z); a.world.root.add(l); } a.world.root.updateMatrixWorld(true); assert.equal(pop(a, 0, 1, -10, 6), 2); for (let i = 0; i < 40; i++) dark.update(0.05, i * 0.05); assert.equal(lit(1, 5, -10), 0); assert.equal(lit(30, 5, -10), 1); assert.equal(DARK.uDarks.value, 2); feel(a, { type: 'day' }); assert.equal(lit(1, 5, -10), 1); assert.equal(DARK.uDarks.value, 0);
});
test('un générateur mort éteint son coin de rue, un générateur relevé le rallume', () => {
  dark.clear(); const a = app(), gen = { uid: 5, x: 8, z: -8, hp: 0, max: 100 }; a.game.gens.push(gen); const run = () => { for (let i = 0; i < 40; i++) earth(a, a.game, a.fx, 0.05); }; run(); assert.equal(lit(10, 6, -8), 0); assert.equal(lit(-10, 6, -8), 1); gen.hp = 50; run(); assert.equal(lit(10, 6, -8), 1); assert.equal(dark.list.length, 0);
});
test('le souffle s’élargit puis s’efface', () => { hush(); blast(0, 1, 0, 4); blow(0.05); const r = PUSH.uPushK.value[0].x; blow(0.3); assert.ok(PUSH.uPushK.value[0].x > r); assert.ok(PUSH.uPushK.value[0].y > 0); blow(1); assert.equal(PUSH.uPushK.value[0].y, 0); });
test('les racines Genesis n’affleurent qu’au dernier acte', () => { const a = app(); earth(a, a.game, a.fx, 0.03); assert.equal(a.earth.soil.list.length, 0); a.game.day = 7; earth(a, a.game, a.fx, 0.03); assert.equal(a.earth.soil.list.filter(o => o.kind === ROOTS).length, 3); a.game.day = 2; earth(a, a.game, a.fx, 0.03); assert.equal(a.earth.soil.list.length, 0); });
test('la statue éclate depuis le point d’impact : petits éclats rapides devant, gros blocs lents au loin', () => {
  const f = { x: 0, z: 0 }, hit = { x: 0, y: 1.6, z: 0, dx: 0, dz: -1 }, mean = y => { let v = 0, s = 0; for (let i = 0; i < 40; i++) { const m = new T.Object3D(), q = new T.Vector3(); m.position.set(0.05, y, 0.05); breakAt(m, q, hit, f, 1.8); v += q.length(); s += m.scale.x; } return [v / 40, s / 40]; }; const a = mean(1.55), b = mean(0.2); assert.ok(a[0] > b[0] * 1.5); assert.ok(a[1] < b[1]);
});
test('interpolation : position intermédiaire à l’image, partie intacte au bit près', () => {
  const s = new Smooth(), g = new Siege({ seed: 4 }); g.startDay(); const plain = new Siege({ seed: 4 }); plain.startDay(); const input = { move: 1, fire: true, aim: { o: { x: 0, y: 1.6, z: 0 }, d: { x: 0, y: -0.05, z: -1 } } };
  let moved = 0; for (let i = 0; i < 400; i++) { s.before(g); g.step(STEP, { ...input }); plain.step(STEP, { ...input }); const x = g.pilot.x, was = s.past.get(g.pilot).x; moved += s.enter(g, 0.25); if (x !== was) assert.ok(Math.abs(g.pilot.x - (was + (x - was) * 0.25)) < 1e-9); s.leave(); assert.equal(g.pilot.x, x); g.drain(); plain.drain(); }
  assert.ok(moved > 100); assert.deepEqual(g.foes.map(f => [f.x, f.z, f.hp]), plain.foes.map(f => [f.x, f.z, f.hp]));
});
test('interpolation : un saut n’est jamais une glissade, un angle prend le chemin court', () => {
  const s = new Smooth(), b = { x: 0, y: 0, z: 0, yaw: 3.1 }, g = { pilot: b }; s.before(g); b.x = 9; s.enter(g, 0.5); assert.equal(b.x, 9); s.leave(); s.before(g); b.yaw = -3.1; s.enter(g, 0.5); assert.ok(Math.abs(Math.abs(b.yaw) - Math.PI) < 0.05); s.leave(); assert.equal(b.yaw, -3.1);
});
test('l’étang de M008 et la piscine de M011 répondent à chaque arme, et seulement dans l’eau', async () => {
  const { default: M008 } = await import('../src/render/maps/M008.js'), { default: M011 } = await import('../src/render/maps/M011.js');
  for (const [Map, basin, wet, dry] of [[M008, 'pond', [18, -19], [0, -19]], [M011, 'pool', null, [0, -1]]]) {
    const seen = [], place = Object.create(Map.prototype); place[basin] = { splash: (x, z, k, kind) => seen.push(kind) }; place.gore = true;
    const [x, z] = wet ?? [0, -(POOL.inner + POOL.outer) / 2], end = { x, z, miss: true, ground: true };
    place.event({ type: 'explosion', x, z, r: 3, element: 'Électricité' }); place.event({ type: 'explosion', x, z, r: 3, element: 'Glace' }); place.event({ type: 'fire', end }); place.event({ type: 'death', foe: { x, z } });
    for (const kind of ['shock', 'cryo', 'bullet', 'body', 'blood']) assert.ok(seen.includes(kind), `${basin} ${kind}`);
    seen.length = 0; place.event({ type: 'explosion', x: dry[0], z: dry[1], r: 3, element: 'Électricité' }); place.event({ type: 'death', foe: { x: dry[0], z: dry[1] } }); assert.equal(seen.length, 0, `${basin} au sec`);
  }
});
