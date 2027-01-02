// Ce qui se voit comme un mur plein arrête les tirs (D245), sans cacher ni bloquer personne.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Siege, STEP } from '../src/sim/siege.js';
import { MAPS } from '../src/sim/maps/index.js';
import { BUS } from '../src/sim/maps/M001.js';
import { LEAK } from '../src/sim/maps/murs.js';
import { hitBox, inBox } from '../src/sim/core.js';
import { Journal, VERSION, replay } from '../src/ui/journal.js';
import { Robot } from '../tools/balance/robot.mjs';

const ready = (map, more = {}) => { const s = new Siege({ seed: 5, map, ...more }); s.startDay(); s.queue = []; s.foes = []; return s; };
const shot = (a, b) => { const x = b.x - a.x, y = b.y - a.y, z = b.z - a.z, l = Math.hypot(x, y, z); return { o: a, d: { x: x / l, y: y / l, z: z / l }, l }; };
test('une boîte tournée arrête un rayon sur sa face, et le laisse passer au-dessus et à côté', () => {
  const b = { x: 2, z: -10, w: 6, d: 2, h: 2, yaw: 0 }, d = { x: 0, y: 0, z: -1 };
  assert.equal(hitBox({ x: 2, y: 1, z: 0 }, d, b), 9); assert.equal(hitBox({ x: 2, y: 2.1, z: 0 }, d, b), null); assert.equal(hitBox({ x: 5.2, y: 1, z: 0 }, d, b), null);
  const q = { ...b, yaw: Math.PI / 2 }; assert.ok(Math.abs(hitBox({ x: 2, y: 1, z: 0 }, d, q) - 7) < 1e-9); assert.equal(hitBox({ x: 4, y: 1, z: 0 }, d, q), null); assert.ok(inBox({ x: 2, z: -7.5 }, q)); assert.ok(!inBox({ x: 4.5, z: -10 }, q));
});
test('M020 : les murs en T arrêtent une balle à hauteur de tête, pas au-dessus', () => {
  const s = ready('M020'); s.map = { ...s.map, walls: [] }; assert.equal(s.map.obstacles.length, 8);
  for (const w of s.map.obstacles) { const k = 1 / Math.hypot(w.x, w.z), far = { x: w.x * (1 + 3 * k), z: w.z * (1 + 3 * k) }, from = y => ({ x: w.x * 14 * k, y, z: w.z * 14 * k }); const f = s.spawn('Z001', far.x, far.z), low = shot(from(1.6), { ...far, y: 1.6 }), r = s.trace(low.o, low.d); assert.ok(r?.foe.wall && r.t < low.l); assert.ok(s.covered(low.o, { ...far, y: 1.6 })); const high = shot(from(3), { ...far, y: 3 }); assert.ok(!s.trace(high.o, high.d)?.foe.wall); s.foes = s.foes.filter(o => o !== f); }
});
test('chaque appareil du décor reste touchable depuis le rail', () => {
  for (const id of Object.keys(MAPS)) { const s = ready(id); for (const p of s.props) { const eyes = s.map.tracks.flatMap(t => Array.from({ length: 24 }, (_, i) => t.at(t.min + (t.max - t.min) * (i + 0.5) / 24))); assert.ok(eyes.some(e => { const a = shot({ x: e.x, y: (e.y ?? 0) + 2.4, z: e.z ?? 0 }, p); return s.trace(a.o, a.d)?.foe === p; }), `${id} ${p.id}`); } }
});
test('qui traverse un mur du décor reste touchable', () => {
  for (const [id, m] of Object.entries(MAPS)) { const s = ready(id), w = s.map.walls?.find(o => !o.when); if (!w) continue; s.props = []; const f = s.spawn('Z001', w.x, w.z), a = shot({ x: w.x, y: 1.4, z: w.z + 12 }, { x: w.x, y: 1.1, z: w.z }); s.map = { ...s.map, obstacles: [], walls: [w] }; assert.equal(s.trace(a.o, a.d)?.foe, f, `${id} ${m.name}`); assert.equal(s.covered(a.o, { x: w.x, y: 1.1, z: w.z }), false); }
});
test('M014 : le mur suit le conteneur ; levé par la grue, il ne couvre plus rien', () => {
  const s = ready('M014'), o = s.map.obstacles[0], a = shot({ x: o.x, y: 1.5, z: o.z + 10 }, { x: o.x, y: 1.5, z: o.z }); s.props = []; assert.ok(s.trace(a.o, a.d)?.foe.wall); const { x, z } = o; o.r = 0; o.z = 999; assert.equal(s.trace(a.o, a.d), null); o.r = 2.5; o.z = z; o.x = x + 7; s.map.obstacles.splice(1); assert.equal(s.trace(a.o, a.d), null);
});
test('M012 : la porte du sas n’arrête les tirs que fermée', () => {
  const s = ready('M012'), a = shot({ x: 0, y: 1.5, z: -12 }, { x: 0, y: 1.5, z: -30 }); s.props = []; for (const d of s.site.doors) d.closed = 0; assert.equal(s.trace(a.o, a.d), null); s.site.doors[1].closed = 5; assert.ok(s.trace(a.o, a.d)?.foe.wall);
});
test('aucun mur sur un générateur, ni entre le rail et lui', () => {
  for (const id of Object.keys(MAPS)) { const s = ready(id); for (const g of s.map.slots) { assert.ok(!s.inWall(g), `${id} ${g.x} ${g.z}`); const t = s.map.tracks[0], from = Array.from({ length: 40 }, (_, i) => t.at(t.min + (t.max - t.min) * i / 39)).sort((a, b) => Math.hypot(a.x - g.x, a.z - g.z) - Math.hypot(b.x - g.x, b.z - g.z))[0], a = { x: from.x, y: (from.y ?? 0) + 2.4, z: from.z ?? 0 }; assert.equal(s.covered(a, { x: g.x, y: (g.y ?? 0) + 1.6, z: g.z }), false, `${id} ${g.x} ${g.z}`); } }
});
test('une partie enregistrée avant les murs se reprend à l’identique et les ignore jusqu’à sa fin', async () => {
  const config = { seed: 9, map: 'M020', mode: 'MODE001', crisis: 'I' }, make = c => new Siege(structuredClone(c)), old = make({ ...config, walls: false, threat0: 0.7, arms: 3, rhythm: false }), j = new Journal(config), robot = new Robot(old, 'bon');
  while (old.day < 2 || old.dayTime < 20) { if (old.phase !== 'combat') { assert.notEqual(old.phase, 'defeat'); old.startDay(); j.act('startDay'); } old.step(STEP, j.step(robot.input())); old.events.length = 0; }
  const d = JSON.parse(j.text(old)); d.v = 3; const r = await replay(JSON.stringify(d), make, STEP); assert.equal(r.game.map.walls, undefined); assert.equal(r.game.stats.kills, old.stats.kills); assert.equal(r.game.stats.hits, old.stats.hits);
  const again = JSON.parse(r.journal.text(r.game)); assert.equal(again.v, VERSION); assert.equal(again.config.walls, false); assert.equal((await replay(JSON.stringify(again), make, STEP)).game.stats.hits, old.stats.hits);
  // Une partie neuve a les murs ; le Grand Siège, qui a ses propres remparts, ne change pas.
  assert.ok(make(config).map.obstacles[0].box); assert.equal(make({ ...config, map: 'M001', scale: 'grand' }).map.walls, undefined);
});
test('barbelés de M020 et purge de M012 : ils blessent qui s’abrite, jamais un boss, ni sas ouvert', () => {
  const hurt = (id, at, set = () => {}, boss = false) => { const s = ready(id), f = s.spawn('Z001', at.x, at.z); set(s); f.boss = boss; f.speed = 0; const hp = f.hp; for (let t = 0; t < 1.2; t += STEP) { set(s); s.fx.run('step', { dt: STEP, input: {} }); } return hp - f.hp; };
  const o = MAPS.M020.obstacles[0], near = { x: o.x + 2.5, z: o.z }; assert.ok(hurt('M020', near) > 0); assert.equal(hurt('M020', near, undefined, true), 0); assert.equal(hurt('M020', { x: o.x + 6, z: o.z }), 0);
  const door = n => s => { for (const d of s.site.doors) d.closed = n; }; assert.ok(hurt('M012', { x: 0, z: -26 }, door(5)) > 0); assert.equal(hurt('M012', { x: 0, z: -26 }, door(0)), 0); assert.equal(hurt('M012', { x: 0, z: -20 }, door(5)), 0);
});
test('M001 : on tire par les fenêtres du bus ; sa caisse basse, ses montants et son toit arrêtent', () => {
  const s = ready('M001'), { x, z, yaw, posts } = BUS; s.props = [];
  const at = (u, v, y) => ({ x: x + u * Math.cos(yaw) + v * Math.sin(yaw), y, z: z - u * Math.sin(yaw) + v * Math.cos(yaw) }), hit = (u, y) => { const a = shot(at(u, 8, y), at(u, -8, y)); return !!s.trace(a.o, a.d)?.foe.wall; };
  const window = (posts[1] + posts[2]) / 2; assert.equal(hit(window, 1.5), false); assert.equal(hit(window, 0.6), true); assert.equal(hit(window, 2.9), true); assert.equal(hit(posts[2], 1.5), true);
});
test('M010 : la citerne percée brûle derrière elle, annoncée, pas au premier jour', () => {
  const play = day => { const s = new Siege({ seed: 5, map: 'M010' }); s.day = day; s.startDay(); s.queue = []; s.foes = []; s.events.length = 0; const f = s.spawn('Z001', LEAK.x, LEAK.z), hp = f.hp; for (let t = 0; t < 1.2; t += STEP) s.fx.run('step', { dt: STEP, input: {} }); return { lost: hp - f.hp, told: s.events.filter(e => e.type === 'map' && e.what === 'leak').length }; };
  const first = play(1), later = play(4); assert.equal(first.lost, 0); assert.equal(first.told, 0); assert.ok(later.lost > 0); assert.equal(later.told, 1);
});
