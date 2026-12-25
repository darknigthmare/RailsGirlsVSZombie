// Réparation de l'armure : payante le soir, impossible quand le mode interdit toute réparation.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Siege } from '../src/sim/siege.js';
import { armorRepairCost, repairArmor } from '../src/sim/armors.js';

test('l’armure se répare au prix annoncé en Classic Siege, jamais en Hardcore', () => {
  const run = mode => { const s = new Siege({ seed: 8, armor: 'ARM02', mode }); s.armorHp = 40; s.credits = 5000; return s; }, a = run('MODE001'), b = run('MODE007'), cost = armorRepairCost(a);
  assert.ok(cost > 0); assert.equal(repairArmor(a), true); assert.equal(a.armorHp, 100); assert.equal(a.credits, 5000 - cost);
  assert.equal(b.rules.repair, false); assert.equal(repairArmor(b), false); assert.equal(b.armorHp, 40); assert.equal(b.credits, 5000);
});
