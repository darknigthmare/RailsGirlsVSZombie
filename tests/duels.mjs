// Corps commun des fichiers tests/bosses-*.test.mjs : le même examen pour chaque boss, sur M001 en Crise 0.
import test from 'node:test';
import assert from 'node:assert/strict';
import { BOSSES } from '../src/sim/bosses/index.js';
import { BOSS_SHAPES, TELEGRAPH_KINDS } from '../src/sim/bosses/shapes.js';
import { duel, fairDuel } from './robot.mjs';
// Boss dont la mécanique est l'esquive ou la horde : viser le corps suffit, il n'y a pas de cible à comprendre.
const PLAIN = ['B001', 'B003', 'B022', 'B029'];
export function examine(ids) {
  for (const id of ids) test(`${id} ${BOSSES[id].name}`, () => {
    const last = BOSSES[id].limits.length - 1, times = [];
    for (const seed of [1, 7]) {
      const r = fairDuel(id, { seed }), { s } = r; assert.equal(s.phase, 'victory',
        `gagnable, graine ${seed} : ${s.reason} à ${s.bossTime.toFixed(0)} s, ${(s.boss.hp / s.boss.max * 100).toFixed(0)} %`);
      times.push(s.time); assert.equal(r.stages.length, last, 'toutes les phases'); assert.deepEqual(r.faults, []);
      for (const st of r.states) assert.ok(BOSS_SHAPES[id].states[st], `état non déclaré : ${st}`); for (const k of r.kinds) assert.ok(TELEGRAPH_KINDS[k], `danger non décrit : ${k}`);
      if (id !== 'B001') assert.ok(s.boss.openings >= 3, `ouvertures : ${s.boss.openings}`);
    }
    for (const t of times) assert.ok(t >= (id === 'Z076P' ? 40 : 50) && t <= 175, `durée ${t.toFixed(0)} s`);
    const idle = duel(id, { brain: 'oisif' }).s; assert.equal(idle.phase, 'defeat', 'ne rien faire fait perdre'); assert.ok(idle.boss.hp > idle.boss.max * 0.8);
    if (!PLAIN.includes(id)) { const n = duel(id, { brain: 'naif' }).s; assert.ok(n.phase === 'defeat' || n.time > times[0] * 1.25,
      `sa demande est le moyen de gagner : ${n.time.toFixed(0)} s contre ${times[0].toFixed(0)} s`); }
  });
}
