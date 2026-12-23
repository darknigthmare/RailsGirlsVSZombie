// Chaque mode joué par le robot jusqu'à une fin, sans valeur folle ni blocage.
import test from 'node:test';
import assert from 'node:assert/strict';
import { play } from '../tools/balance/robot.mjs';
import { MODES } from '../src/sim/modes/index.js';

const sane = s => { for (const v of [s.charge, s.credits, s.pilot.x, s.pilot.v, s.pilot.hp, s.gun.heat, s.left]) assert.ok(Number.isFinite(v), `${s.mode.id} jour ${s.day}`); for (const f of s.foes) assert.ok(Number.isFinite(f.x + f.z + f.hp), f.id); for (const g of s.gens) assert.ok(Number.isFinite(g.hp)); };
const ended = s => { assert.ok(!s.stuck, `${s.mode.id} ne finit pas`); assert.ok(['victory', 'defeat'].includes(s.phase)); assert.ok(s.result.score >= 0 && s.result.score <= 100); assert.ok(s.result.text.length > 5, `${s.mode.id} ${s.reason}`); return s; };
const SHORT = { MODE008: { sandbox: { days: 2, seconds: 30, mutations: 40, weather: 'MET05', event: 'EVH03' } } };
for (const id of Object.keys(MODES).filter(id => !['MODE002', 'MODE003', 'MODE024'].includes(id))) test(`${id} joué jusqu’à une fin`, () => {
  const config = { seed: 3, crisis: 'I', mode: id, date: '2030-05-14', ...SHORT[id] }, s = ended(play(config, { check: sane })); assert.equal(s.mode.id, id);
});
