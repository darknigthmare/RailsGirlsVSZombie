// Armes courtes en siège (D144), drones face à un boss déguisé, conseils de jeu.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Siege, STEP, bible } from '../src/sim/siege.js';
import { carry } from '../src/sim/weapons/fire.js';
import { AdaptedRobot, Robot, play } from '../tools/balance/robot.mjs';
import { start } from './robot.mjs';

const SHORT = Object.values(bible.weapons).filter(w => /^Arme courte/.test(w.tip)).map(w => w.id);
const aimAt = (s, f) => { const o = { x: s.pilot.x, y: 2.4, z: 3.8 }, x = f.x - o.x, y = f.h * 0.6 - o.y, z = f.z - o.z, l = Math.hypot(x, y, z); return { o, d: { x: x / l, y: y / l, z: z / l } }; };
// Un corps immobile à d mètres ; renvoie les dégâts reçus en trois secondes et le recul.
function bench(weapon, d, more = {}) {
  const s = new Siege({ seed: 1, weapon, ...more }); s.startDay(); s.queue = []; const f = s.spawn('Z022', 0, -d, { hp: 1e6, free: true }); f.silenced = 99; let far = 0;
  for (let t = 0; t < 3; t += STEP) { f.stun = 1; f.slow = 0; s.step(STEP, { fire: s.gun.heat < 85, aim: aimAt(s, f) }); far = Math.max(far, -f.z - d); }
  return { s, damage: f.max - f.hp, far };
}

test('dix armes courtes atteignent un Cracheur à 23,5 m, plus faiblement que de près et sans le repousser', () => {
  assert.equal(SHORT.length, 10);
  for (const id of SHORT) { const near = bench(id, 8).damage, { damage, far } = bench(id, 23.5); assert.ok(damage > 0, `${id} n'atteint rien`); assert.ok(damage < near * 0.85, `${id} : ${damage} de loin, ${near} de près`); if (id !== 'W110') assert.ok(far < 0.3, `${id} repousse de ${far}`); }
});
test('au-delà de 25 m, rien ; Grand Siège, assaut et secondaires gardent leurs propres portées', () => {
  for (const id of ['W041', 'W108', 'W115']) assert.equal(bench(id, 29).damage, 0, id);
  const s = new Siege({ seed: 1, weapon: 'W041' }); s.startDay(); assert.equal(carry(s, 13), 25); assert.equal(carry(s, 32), 32); s.phase = 'boss'; assert.equal(carry(s, 13), 13); s.phase = 'combat'; s.grand = {}; assert.equal(carry(s, 13), 13);
  const t = new Siege({ seed: 1, weapon: 'W001', secondaries: ['W041'] }); t.startDay(); t.queue = []; const f = t.spawn('Z022', 0, -20, { hp: 1e6, free: true }); for (let i = 0; i < 120; i++) { f.stun = 1; t.step(STEP, { aim: aimAt(t, f) }); } assert.equal(f.hp, f.max);
});
test('Classic Siege : les armes courtes les plus faibles gagnent, tireur ordinaire ou tireur qui se place', { timeout: 600000 }, () => {
  for (const weapon of ['W041', 'W108', 'W029']) assert.equal(play({ seed: 1, weapon, crisis: '0' }).phase, 'victory', weapon);
  const s = new Siege({ seed: 1, weapon: 'W110', crisis: '0' }), r = new AdaptedRobot(s); for (let t = 0; t < 3000 && !['victory', 'defeat'].includes(s.phase); t += STEP) { if (['construction', 'shop'].includes(s.phase)) { r.spend(); if (s.phase !== 'judgment') s.startDay(); } s.step(STEP, r.input()); s.drain(); } assert.equal(s.phase, 'victory');
});
test('W103 : gâchette relâchée, aucun drone ne pique Patient Zero déguisé ni un survivant', () => {
  for (const seed of [1, 3, 4]) { const s = start('B005', { seed, weapon: 'W103' }), r = new Robot(s); let wrong = 0; for (let t = 0; t < 120 && s.fighting; t += STEP) { s.step(STEP, r.input()); for (const e of s.drain()) if (e.type === 'civilianHit' || e.type === 'bossState' && e.state === 'fooled') wrong++; } assert.equal(s.phase, 'victory', `graine ${seed}`); assert.ok(wrong <= 1, `graine ${seed} : ${wrong} erreurs`); }
});
test('les conseils visent les bonnes armes : portée sous 25 m, ou tir lent qui perce', () => {
  for (const id of SHORT) assert.ok(new Siege({ weapon: id }).base.range < 25, id); const slow = Object.values(bible.weapons).filter(w => /^Un coup/.test(w.tip)); assert.equal(slow.length, 4); for (const w of slow) assert.ok(new Siege({ weapon: w.id }).base.interval > 0.4, w.id);
});
