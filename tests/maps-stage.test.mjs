// Indices, traces des jours, arènes de boss et objets de mode : places libres, budget, et chaque chose suit la vraie partie.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import { BOSSES } from '../src/sim/bosses/index.js';
import { Siege } from '../src/sim/siege.js';
import { MAPS } from '../src/sim/maps/index.js';
import { MODES } from '../src/sim/modes/index.js';
import { rng } from '../src/sim/core.js';
import { attach } from '../src/render/maps/stage/index.js';
import { ARENAS, coreOf } from '../src/render/maps/stage/arena.js';
import { CLUES } from '../src/render/maps/stage/clues.js';
import { DAYS, THINGS } from '../src/render/maps/stage/days.js';
import { MODE_DECOR } from '../src/render/maps/stage/modes.js';
import { PLACES } from '../src/render/maps/stage/places.js';

const stage = id => { const root = new T.Group(), decor = attach({ root, update() {}, dispose() {} }, id); return { root, decor, s: decor.stageSet }; };
const glowing = s => [...s.fight.colors.array].reduce((n, v) => n + v, 0);
const segment = (x, z, a, b, c, d) => { const dx = c - a, dz = d - b, t = Math.max(0, Math.min(1, ((x - a) * dx + (z - b) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(x - a - dx * t, z - b - dz * t); };

test('chaque carte a son indice, ses six jours et son arène ; chaque mode a son objet', () => {
  for (const id of Object.keys(MAPS)) { const p = PLACES[id]; assert.ok(p && CLUES[id] && ARENAS[id], id); assert.equal(DAYS[id].length, 6); for (const t of DAYS[id]) assert.ok(THINGS[t], `${id} ${t}`); assert.deepEqual(['mode', 'arena', 'clue', 'days', 'stakes'].map(k => p[k].length), [1, 1, 1, 6, 10], id); }
  for (const id of Object.keys(MODES)) assert.equal(!!MODE_DECOR[id], id !== 'MODE001', id);
});
test('les places laissent libres le rail, les générateurs et le chemin de la horde', () => {
  for (const [id, map] of Object.entries(MAPS)) for (const [kind, list] of Object.entries(PLACES[id])) for (const [x, z, , r] of list) {
    for (const s of map.slots) assert.ok(Math.hypot(s.x - x, s.z - z) >= r + 1.9, `${id} ${kind} sur un générateur`);
    for (const t of map.tracks) for (let u = t.min; u <= t.max; u += 1) { const p = t.at(u); assert.ok(Math.hypot(p.x - x, (p.z ?? 0) - z) >= r + 1.7, `${id} ${kind} sur le rail`); }
    if (kind !== 'mode' && kind !== 'arena') continue; const roll = rng(3);
    for (let i = 0; i < 80; i++) { const m = map.mouth(roll, 1 + i % 10), g = map.slots.reduce((a, b) => (Math.hypot(b.x - m.x, b.z - m.z) < Math.hypot(a.x - m.x, a.z - m.z) ? b : a)); assert.ok(segment(x, z, m.x, m.z ?? -38, g.x, g.z) > r, `${id} ${kind} sur une voie`); }
  }
});
for (const id of Object.keys(MAPS)) test(`${id} : jours, arène et fin`, () => {
  const { root, decor, s } = stage(id), game = new Siege({ map: id, seed: 4 }); decor.update(0, false, 0.016, null); assert.equal(root.children[0].children.length, 0, 'rien sans partie'); decor.update(0, false, 0.016, game);
  const shown = () => s.days.group.children.reduce((n, m) => n + (m.visible ? m.geometry.drawRange.count : 0), 0), seen = []; for (const day of [1, 2, 3, 4, 6, 7, 9, 10]) { game.day = day; decor.update(day, false, 0.016, game); seen.push(shown()); }
  assert.equal(seen[0], 0, 'le premier matin est propre'); for (let i = 1; i < 7; i++) assert.ok(seen[i] > seen[i - 1], `jour ${i}`); assert.equal(seen[7], seen[6]);
  assert.ok(s.fight.group.visible); const dark = glowing(s), boss = game.startBoss(), at = stage => { boss.stage = stage; decor.update(20.3, true, 0.016, game); return glowing(s); }, a = at(0), b = at(1), c = at(2); assert.ok(a > dark && b > a && c >= b, `feux ${dark} ${a} ${b} ${c}`);
  boss.enrage = 1; decor.update(20.4, true, 0.016, game); const v = s.stakes[0]; assert.equal(v.lamps[0].now, 0xff2a18, 'rouge quand le boss s’enrage');
  let calls = 0, tris = 0, bad = false; root.traverse(o => { if (!o.isMesh) return; calls++; const p = o.geometry.attributes.position; tris += p.count / 3; bad ||= p.array.some(n => !Number.isFinite(n)) || o.geometry.attributes.color.array.some(n => !Number.isFinite(n)); }); assert.ok(!bad); assert.ok(calls <= 6, `${calls} dessins`); assert.ok(tris < 45000, `${tris} triangles`);
  let freed = 0; const all = []; root.traverse(o => o.geometry && all.push(o.geometry)); for (const g of all) g.addEventListener('dispose', () => freed++); decor.dispose(); assert.equal(freed, all.length); assert.equal(root.children.length, 0);
});
test('chaque boss a sa pièce, et rien ne l’annonce dans un mode sans boss', () => {
  const pieces = new Set(); for (const id of Object.keys(BOSSES)) { const { s, decor } = stage('M001'), game = new Siege({ map: 'M001', seed: 2 }); if (/^B0/.test(id)) pieces.add(coreOf(id, 'M001')); game.startBoss(id); decor.update(3, false, 0.016, game); assert.ok(s.core?.lamps.length && s.foe === id, id); } assert.equal(pieces.size, 30);
  const { s, decor } = stage('M001'), game = new Siege({ map: 'M001', mode: 'MODE012', seed: 2 }); game.day = game.lastDay; decor.update(1, false, 0.016, game); assert.equal(s.fight, undefined);
});
for (const mode of Object.keys(MODE_DECOR)) test(`${mode} : l'objet suit la partie`, () => {
  const { decor, s } = stage('M001'), game = new Siege({ map: 'M001', mode, seed: 8 }); decor.update(0, false, 0.016, game); assert.ok(s.show && s.piece.lamps.length > 0, 'des voyants');
  game.startDay(); for (let i = 0; i < 1200; i++) { game.step(1 / 60, {}); game.drain(); if (i % 30 === 0) decor.update(i / 60, false, 0.5, game); } assert.ok(s.piece.lamps.every(l => Number.isFinite(l.k)));
});
test('les voyants disent l’état du mode', () => {
  const level = (mode, change) => { const { decor, s } = stage('M001'), game = new Siege({ map: 'M001', mode, seed: 8 }); decor.update(1, true, 0.016, game); const seen = () => s.piece.lamps.map(l => (l.off ? 0 : l.k)), a = seen(); change(game); decor.update(1, true, 0.016, game); return [a, seen()]; };
  const more = (mode, change) => { const [a, b] = level(mode, change), n = l => l.filter(k => k > 1).length; assert.ok(n(b) > n(a), `${mode} ${n(a)} ${n(b)}`); };
  more('MODE003', g => { g.day = 9; g.phase = 'shop'; }); more('MODE005', g => { g.bossesDown = 3; }); more('MODE014', g => { g.day = 5; }); more('MODE015', g => { g.gens[0].lit = true; }); more('MODE017', g => { g.superCharge = 90; }); more('MODE024', g => { g.day = 12; g.phase = 'shop'; }); more('MODE016', g => { g.travel.distance = g.travel.goal * 0.8; });
  const [a, b] = level('MODE021', g => { g.hunt[0].dead = true; }); assert.ok(b[0] < a[0] && b[1] > a[1], 'avis barré'); const [c, d] = level('MODE006', g => { g.day = 4; g.phase = 'shop'; }); assert.ok(d.filter(k => k > 1).length < c.filter(k => k > 1).length, 'les bougies fondent');
});
