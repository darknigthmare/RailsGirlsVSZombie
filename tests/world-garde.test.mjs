// Garde : maintenir V protège la pilote, au prix de son tir (page 03).
import test from 'node:test';
import assert from 'node:assert/strict';
import { Siege, STEP } from '../src/sim/siege.js';
const day = () => { const s = new Siege({ seed: 3 }); s.startDay(); s.queue = []; return s; }, go = (s, t, input = {}) => { for (let i = 0; i < t; i += STEP) s.step(STEP, { ...input }); };

test('la garde divise les dégâts par deux et fait taire l’arme', () => {
  const a = day(), b = day(), aim = { o: { x: 0, y: 2.4, z: 3.8 }, d: { x: 0, y: -0.02, z: -1 } }; go(a, 0.5); go(b, 0.5, { guard: true }); assert.ok(b.guarding && !a.guarding); assert.ok(b.drain().some(e => e.type === 'guard'));
  a.hurtPilot(20); b.hurtPilot(20); assert.ok(Math.abs((100 - b.pilot.hp / b.pilot.max * 100) * 2 - (100 - a.pilot.hp / a.pilot.max * 100)) < 1e-6);
  go(b, 0.5, { guard: true, fire: true, aim }); assert.equal(b.stats.shots, 0); go(b, 0.2, { fire: true, aim }); assert.ok(b.stats.shots > 0, 'le tir revient aussitôt'); assert.ok(!b.guarding);
});
test('un simple appui n’est pas une garde, et le réseau n’est pas protégé', () => {
  const s = day(); go(s, 0.15, { guard: true }); assert.ok(!s.guarding); go(s, 0.3, { guard: true }); const g = s.gens[0], before = g.hp; s.hurtGen(g, 10); assert.equal(before - g.hp, 10);
});
test('une agrippe arrivée à son terme est repoussée par la garde, sinon elle coûte 15 % du blindage', () => {
  const grip = guard => { const s = day(), f = s.spawn('Z001', 0, -3, { hp: 9999 }); s.board(f); go(s, 1.4, { guard }); return s; }, a = grip(false), b = grip(true);
  assert.ok(a.pilot.hp < a.pilot.max * 0.9 && a.jam > 0); assert.equal(b.pilot.hp, b.pilot.max); assert.ok(!b.jam); assert.equal(b.invaders.length, 0);
});
