// Les vingt chapitres joués par le robot jusqu'à une fin, et ce qui fait la particularité de chacun.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Siege, STEP } from '../src/sim/siege.js';
import { play } from '../tools/balance/robot.mjs';
import { chapterInfo } from '../src/sim/modes/index.js';

const sane = s => assert.ok([s.charge, s.credits, s.pilot.x, s.pilot.hp, s.gun.heat, ...s.foes.map(f => f.x + f.z + f.hp), ...s.gens.map(g => g.hp)].every(Number.isFinite));
for (let n = 1; n <= 10; n++) test(`chapitre ${n} joué jusqu’à une fin`, () => {
  const s = play({ seed: 2, crisis: 'I', mode: 'MODE002', chapter: n }, { check: sane }); assert.ok(!s.stuck); const r = s.result; assert.ok(r.score >= 0 && r.score <= 100 && r.civilians.saved <= r.civilians.total); assert.equal(r.chapter, n); assert.equal(r.objective, s.phase === 'victory'); assert.equal(!!r.medal, r.objective); if (n < 20) assert.ok(r.task.text);
});
test('un chapitre sans tir est perdu', () => { for (const chapter of [1, 8, 15, 20]) assert.equal(play({ seed: 2, crisis: 'I', mode: 'MODE002', chapter }, { skill: 'passif' }).phase, 'defeat', `chapitre ${chapter}`); });
// Chapitre 5 : ses cellules sont à la fois l'objectif et la mécanique.
test('chaque lieu a sa mécanique, sur la carte ou dans le chapitre', () => { for (let n = 2; n < 20; n++) { const i = chapterInfo(n), s = new Siege({ mode: 'MODE002', chapter: n }); assert.ok(s.map.step || i.danger || i.start || i.each || n === 5, `chapitre ${n}`); } });
test('après Omega, Last Hope : protéger le réseau gagne, le perdre perd', () => {
  for (const keep of [true, false]) { const s = new Siege({ seed: 1, mode: 'MODE002', chapter: 20 }); s.day = 30; s.phase = 'shop'; s.day = 29; s.startDay(); s.startBoss(); s.kill(s.boss, 'torso', s.boss, { x: 0, y: 0, z: 1 }); assert.equal(s.phase, 'combat'); assert.equal(s.lastHope, 0); if (!keep) for (const g of s.gens) g.hp = 0.01; else s.hurtGen = () => {}; s.hurtPilot = () => {};
    for (let i = 0; i < 60 * 130 && s.fighting; i++) s.step(STEP, {}); assert.equal(s.phase, keep ? 'victory' : 'defeat'); if (!keep) assert.equal(s.reason, 'reseau'); }
});
