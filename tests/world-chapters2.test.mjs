// Seconde moitié des chapitres, à part pour que chaque fichier reste sous la minute.
import test from 'node:test';
import assert from 'node:assert/strict';
import { play } from '../tools/balance/robot.mjs';

const sane = s => assert.ok([s.charge, s.credits, s.pilot.x, s.pilot.hp, s.gun.heat, ...s.foes.map(f => f.x + f.z + f.hp), ...s.gens.map(g => g.hp)].every(Number.isFinite));
for (let n = 11; n <= 20; n++) test(`chapitre ${n} joué jusqu’à une fin`, () => {
  const s = play({ seed: 2, crisis: 'I', mode: 'MODE002', chapter: n }, { check: sane }); assert.ok(!s.stuck); const r = s.result; assert.ok(r.score >= 0 && r.score <= 100 && r.civilians.saved <= r.civilians.total); assert.equal(r.chapter, n); assert.equal(r.objective, s.phase === 'victory'); assert.equal(!!r.medal, r.objective); if (n < 20) assert.ok(r.task.text);
});
