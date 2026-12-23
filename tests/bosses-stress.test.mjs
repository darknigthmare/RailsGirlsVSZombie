import test from 'node:test';
import assert from 'node:assert/strict';
import { STEP } from '../src/sim/siege.js';
import { BOSSES } from '../src/sim/bosses/index.js';
import { duel, start, sound } from './robot.mjs';
const IDS = Object.keys(BOSSES);
test('réseau déjà perdu : le boss se tourne vers la pilote, toutes phases', () => {
  for (const id of IDS.filter(o => o !== 'B001')) for (let bossPhase = 1; bossPhase <= Math.min(3, BOSSES[id].limits.length); bossPhase++) {
    let first = true, hurt = 0; const { s } = duel(id, { bossPhase, seconds: 22, brain: 'oisif', watch(s, e) {
      if (first) { first = false; for (const g of s.gens) g.hp = 0; } if (e.type === 'pilotHit') hurt++; s.pilot.hp = 100; } }); sound(s); assert.ok(hurt > 0, `${id} phase ${bossPhase}`);
  }
});
test('explosions, feu, froid et recul sur chaque boss, dans chaque phase', () => {
  for (const id of IDS) for (let bossPhase = 1; bossPhase <= BOSSES[id].limits.length; bossPhase++) {
    const s = start(id, { bossPhase }); s.pilot.hp = s.pilot.max = 1e6; for (let i = 0; i < 60 * 14 && s.fighting; i++) {
      s.step(STEP, { fire: false }); const b = s.boss; if (i % 20 === 0) s.explode({ x: b.x, y: (b.y ?? 0) + 1.5, z: b.z, r: 4, damage: 260, element: ['Feu', 'Glace', null][i / 20 % 3] });
        if (i % 90 === 0) { s.slow(b, 0.5, 2); b.burn = { dps: 30, left: 2 }; } s.drain();
    } sound(s); assert.ok(s.boss.hp <= s.boss.max * (BOSSES[id].limits[bossPhase - 2] ?? 1) || s.boss.untouchable, `${id} phase ${bossPhase} : ${s.boss.hp / s.boss.max}`);
  }
});
test('le souvenir de chaque boss est rejouable par Omega', () => {
  for (const id of IDS.filter(o => o !== 'B030')) { assert.equal(typeof BOSSES[id].memory, 'function', id); const s = start('B030', { bossPhase: 2, bossMemory: [id] }), n = [];
    s.pilot.hp = s.pilot.max = 1e6; for (let i = 0; i < 60 * 9; i++) { s.step(STEP, {}); for (const e of s.drain()) if (e.type === 'memory') n.push(e.id); } sound(s);
    assert.ok(n.length && n.every(o => o === id), id); }
});
test('un combat se rejoue à l’identique avec la même graine', () => { for (const id of ['B011', 'B023', 'B029']) { const pick = () => { const { s } = duel(id, { seed: 4 });
  return JSON.stringify([s.phase, s.bossTime, s.stats, s.gens.map(g => g.hp)]); }; assert.equal(pick(), pick()); } });
