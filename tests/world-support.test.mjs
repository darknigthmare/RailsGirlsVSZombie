import test from 'node:test';
import assert from 'node:assert/strict';
import { Siege, STEP } from '../src/sim/siege.js';
import { damageModule } from '../src/sim/platforms.js';
import { SUPPORTS, SUPPORT_TUNING, energyBudget } from '../src/sim/secondaries.js';
import { powerLoad } from '../src/sim/cards/base.js';

const day = config => { const s = new Siege({ seed: 2, ...config }); s.startDay(); s.queue = []; s.left = 999; s.drain(); return s; };
const go = (s, seconds, input = {}) => { const e = []; for (let t = 0; t < seconds - 1e-9; t += STEP) { s.step(STEP, { ...input }); e.push(...s.drain()); } return e; };

test('table des supports : trois, 15 énergie, nom et texte', () => {
  assert.deepEqual(Object.keys(SUPPORTS), ['repair', 'cooling', 'shield']);
  for (const [id, x] of Object.entries(SUPPORTS)) { assert.equal(x.id, id); assert.equal(x.energy, 15); assert.ok(x.name && x.text); }
  assert.equal(powerLoad(day({ support: 'repair' })).used - powerLoad(day()).used, 15);
});
test('réparation : le générateur le plus abîmé, lentement, jamais un générateur détruit', () => {
  const s = day({ support: 'repair' }); s.gens[0].hp = 50; s.gens[1].hp = 40; s.gens[2].hp = 0; const e = go(s, 10);
  assert.ok(Math.abs(s.gens[1].hp - (40 + 10 * SUPPORT_TUNING.repair)) < 0.02); assert.equal(s.gens[0].hp, 50); assert.equal(s.gens[2].hp, 0);
  assert.ok(e.filter(x => x.type === 'heal' && x.support).length >= 9); const n = day({ support: 'repair' }); go(n, 1); assert.ok(n.gens.every(g => g.hp === g.max));
  const h = day({ support: 'repair', mode: 'MODE005' }); h.rules.repair = false; h.gens[0].hp = 50; go(h, 5); assert.equal(h.gens[0].hp, 50);
});
test('refroidissement et bouclier', () => {
  assert.ok(Math.abs(day({ support: 'cooling' }).cooling / day().cooling - 1 - SUPPORT_TUNING.cooling) < 1e-9);
  const s = day({ support: 'shield' }), { points, every } = SUPPORT_TUNING.shield; let e = go(s, 4); assert.equal(e.filter(x => x.type === 'shield').length, 1); assert.equal(s.pilot.shield, points);
  s.hurtPilot(5); assert.equal(s.pilot.hp, 100); s.hurtPilot(5); assert.equal(s.pilot.hp, 100 - (10 - points)); e = go(s, every); assert.equal(s.pilot.shield, points); assert.equal(e.filter(x => x.type === 'shield').length, 1);
});
test('support refusé sur Cerberus, inconnu, ou avec une alimentation hors service ; il prend la place d’une secondaire quand l’énergie manque', () => {
  assert.equal(day({ platform: 'T018', support: 'cooling' }).support, null); assert.equal(day({ platform: 'T018', support: 'cooling' }).cooling, day({ platform: 'T018' }).cooling); assert.equal(day({ support: 'laser' }).support, null);
  const s = day({ support: 'shield' }); damageModule(s, 'alimentation', 200); go(s, 8); assert.ok(!s.pilot.shield);
  const two = [{ weapon: 'W001' }, { weapon: 'W009' }]; assert.equal(energyBudget({ platform: 'T015', support: 'repair', secondaries: two }).ok, false); assert.equal(day({ platform: 'T015', support: 'repair', secondaries: two }).secondaries.length, 1);
});
test('changer de support entre deux journées, et parties rejouables', () => {
  const s = day({ support: 'repair', secondaries: [{ weapon: 'W009' }] }); s.endDay(); s.setLoadout(null, null, { support: 'cooling' }); assert.equal(s.support, 'cooling'); assert.equal(s.secondaries.length, 1); s.setLoadout(null, null, { support: null }); assert.equal(s.support, null);
  const run = () => { const g = new Siege({ seed: 9, support: 'shield' }); g.startDay(); go(g, 20); return [g.gens.map(x => x.hp), g.pilot.hp, g.pilot.shield, g.time]; }; assert.deepEqual(run(), run());
});
