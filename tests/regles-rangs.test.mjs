// Les 200 cartes, une par une, à chaque rang : l'effet annoncé contre l'effet mesuré. Puis les chances, durées et rayons annoncés.
import test from 'node:test';
import assert from 'node:assert/strict';
import { CARDS, cardById } from '../src/sim/cards.js';
import { freeze } from '../src/sim/cards/tools.js';
import { STEP, aim, ctx, field, give, hit, level, near, run, still } from './build-kit.mjs';
import { CHECKS } from './build-cards-mesures.mjs';

test('chaque carte fait ce qu’elle annonce, à chaque rang', () => {
  const wrong = []; let n = 0;
  try { for (const { id, ranks } of Object.values(CARDS)) for (level.rank = 1; level.rank <= ranks; level.rank++, n++) { let ok; try { ok = CHECKS[id](id); } catch (e) { ok = e.message; } if (ok !== true && typeof ok !== 'object') wrong.push(`${id} rang ${level.rank} : ${cardById[id].text} (${ok})`); } } finally { level.rank = Infinity; }
  assert.deepEqual(wrong, []); assert.equal(n, 417);
});
const big = (s, x = 0, z = -14) => still(s, 'Z021', x, z, { hp: 5000 }), shot = s => s.fx.run('shot', { ammo: 1, heat: 1, last: false, extra: 0, power: 1 }), kill = (s, f) => s.kill(f, 'torso', { x: f.x, y: 1, z: f.z }, { x: 0, y: 0, z: -1 });
// Une chance annoncée : l'effet se produit juste en dessous du seuil, jamais juste au-dessus.
test('chances annoncées, à chaque rang', () => {
  const lit = { U046: [0.05, s => shot(s).power === 3], U033: [0.1, s => shot(s).ammo === 0], U051: [0.12, (s, f) => { hit(s, f); return !!f.burn; }], U054: [0.12, (s, f) => { hit(s, f); return f.slow > 0; }], U057: [0.12, (s, f) => { const o = big(s, 3); hit(s, f); return o.hp < o.max; }], U060: [0.12, (s, f) => { f.plate = 500; hit(s, f); return f.plate < 500 - 40; }],
    U007: [0.15, (s, f) => { const o = big(s, 2.5); s.hitscan(aim(s, f)); return o.hp < o.max; }], U114: [0.2, s => !s.board(still(s, 'Z001', 0, -2))], U178: [0.2, s => { run(s, STEP, { skill: true }); return s.active.cooldown < 3; }], U153: [0.05, s => s.sum('credits', ctx(s)) === 2] };
  for (const [id, [k, happens]] of Object.entries(lit)) for (let r = 1; r <= cardById[id].ranks; r++) for (const [d, want] of [[-0.004, true], [0.004, false]]) { const s = field({}, [[id, r]]), f = big(s), v = k * r + d; s.combatRandom = s.lootRandom = () => v; assert.equal(happens(s, f), want, `${id} rang ${r}, tirage ${v.toFixed(3)}`); }
});
// Combien de temps un effet dure, à un pas près.
const lasts = (s, on, input) => { let t = 0; while (on() && t < 60) { run(s, STEP, input); t += STEP; } return t; };
test('durées et recharges annoncées', () => {
  const near2 = (got, want, id) => assert.ok(near(got, want, 0.06), `${id} : ${got.toFixed(2)} s au lieu de ${want}`), buff = (id, act, key, want) => { const s = field({}, id), b = s.sum(key, ctx(s)); act(s); assert.ok(s.sum(key, ctx(s)) > b, id); near2(lasts(s, () => s.sum(key, ctx(s)) > b), want, id); };
  buff('U016', s => { for (let i = 0; i < 3; i++) kill(s, still(s, 'Z001', i * 3, -20)); }, 'damage', 4); buff('U042', s => s.fx.run('swap'), 'fireRate', 4); buff('U045', s => s.fx.run('cooled'), 'fireRate', 3); buff('U188', s => s.fx.run('dash'), 'damage', 3);
  { const s = field({}, 'U016'); for (let i = 0; i < 3; i++) { kill(s, still(s, 'Z001', i * 3, -20)); s.time += 0.8; } assert.equal(s.sum('damage', ctx(s)), 0, 'U016 : trois morts en 1,6 s'); }
  { const s = field({}, 'U032'); s.fx.run('reloaded', { perfect: true }); near2(lasts(s, () => shot(s).ammo === 0), 2, 'U032'); } { const s = field({}, 'U125'); run(s, STEP, { dash: true }); near2(lasts(s, () => s.heatPerShot === 0), 6, 'U125'); }
  { const s = field({}, 'U055'), f = big(s); for (let i = 0; i < 3; i++) hit(s, f, { element: 'Glace' }); near2(lasts(s, () => f.frozenUntil > s.time), 1, 'U055'); } { const s = field({}, 'U093'), g = s.gens[2]; still(s, 'Z001', g.x, g.z - 1.5); g.hp = 40; assert.equal(run(s, STEP).find(e => e.type === 'wall').seconds, 8); near2(lasts(s, () => s.k.wall.left > 0), 8, 'U093'); }
  { const s = field({}, 'U068'), f = big(s); s.k.well = 0; hit(s, f); assert.ok(!s.zones.length); run(s, 19.8); hit(s, f); assert.ok(!s.zones.length); run(s, 0.3); hit(s, f); assert.ok(s.zones.length); near2(lasts(s, () => s.zones.some(z => z.kind === 'well')), 2, 'U068'); }
  { const s = field({}, 'U059'); big(s); const at = []; for (let t = 0; t < 32; t += STEP) if (run(s, STEP).some(e => e.type === 'lightning')) at.push(t); assert.equal(at.length, 3); near2(at[2] - at[1], 10, 'U059'); }
  for (const r of [1, 2]) { const s = field({}, [['U106', r]]); run(s, STEP, { dash: true, move: 1 }); let t = 0; for (; t < 20; t += STEP) if (run(s, STEP, { dash: true, move: Math.sin(t) }).some(e => e.type === 'dash')) break; near2(t, 16 - 4 * r, `U106 rang ${r}`); const o = field({}, [['U079', r]]); const seen = () => { const f = still(o, 'Z001', 0, -2, { hp: 500 }); o.hurtPilot(0.1); const moved = f.z < -4; o.foes = []; return moved; }; assert.ok(seen()); near2(lasts(o, () => !seen()), 6 / r, `U079 rang ${r}`); }
});
test('rayons et bornes annoncés', () => {
  { const s = field({}, 'U064'), a = big(s), b = big(s, 1.9), c = big(s, 4); s.buff('t', 9, { id: 't', stats: { crit: 1 } }); s.combatRandom = () => 0.5; hit(s, a); assert.ok(b.hp < b.max && c.hp === c.max, 'U064 à 2 m'); }
  { const s = field({}, 'U092'), a = still(s, 'Z001', 0, -5.5), b = still(s, 'Z001', 0, -7.5); s.fx.run('defend', { foe: a, damage: 0 }); assert.ok(a.stun > 0 && !(b.stun > 0), 'U092 à 6 m'); } { const s = field({}, 'U113'); s.k.run = 5; s.pilot.v = 5; assert.ok(near(s.sum('damage', ctx(s)), 0.1)); s.k.run = 50; assert.ok(near(s.sum('damage', ctx(s)), 0.2), 'U113 plafonne à 20 %'); }
  { const s = field({}, 'U067'); const f = big(s); for (let i = 0; i < 9; i++) big(s, Math.cos(i), -14 + Math.sin(i)); assert.ok(near(s.sum('damage', ctx(s, { foe: f })), 0.24 * cardById.U067.ranks), 'U067 plafonne à 24 % par rang'); } { const s = field({}, 'U019'); assert.equal(s.sum('damage', ctx(s, { distance: 8.1 })), 0); const t = field({}, 'U020'); assert.equal(t.sum('damage', ctx(t, { distance: 19.9 })), 0); }
});
test('une cible gelée par une carte est gelée pour toutes les armes', () => { for (const [w, k] of [['W030-E01', 0.6], ['W051-E01', 0.4]]) { const s = field({ weapon: w.slice(0, 4), evolution: w }), f = still(s, 'Z001', 0, -12); const a = s.sum('damage', ctx(s, { foe: f })); freeze(s, f, 2); assert.ok(near(s.sum('damage', ctx(s, { foe: f })) - a, k), w); } });
