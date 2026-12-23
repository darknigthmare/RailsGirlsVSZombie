// Rejeu à l’identique, et les deux modes longs joués jusqu’à une fin.
import test from 'node:test';
import assert from 'node:assert/strict';
import { play } from '../tools/balance/robot.mjs';

const sane = s => { for (const v of [s.charge, s.credits, s.pilot.x, s.pilot.v, s.pilot.hp, s.gun.heat, s.left]) assert.ok(Number.isFinite(v), `${s.mode.id} jour ${s.day}`); for (const f of s.foes) assert.ok(Number.isFinite(f.x + f.z + f.hp), f.id); for (const g of s.gens) assert.ok(Number.isFinite(g.hp)); };
const ended = s => { assert.ok(!s.stuck, `${s.mode.id} ne finit pas`); assert.ok(['victory', 'defeat'].includes(s.phase)); assert.ok(s.result.score >= 0 && s.result.score <= 100); assert.ok(s.result.text.length > 5, `${s.mode.id} ${s.reason}`); return s; };
test('même graine, même partie', () => { for (const mode of ['MODE004', 'MODE013', 'MODE018', 'MODE020', 'MODE021']) { const [a, b] = [0, 1].map(() => play({ seed: 6, crisis: 'I', mode })); assert.deepEqual([a.phase, a.time, a.stats, a.result], [b.phase, b.time, b.stats, b.result], mode); } });
test('MODE003 et MODE024 finissent aussi, victoire ou défaite', () => { for (const mode of ['MODE003', 'MODE024']) ended(play({ seed: 1, crisis: 'III', mode }, { skill: 'regulier', check: sane, seconds: 9000 })); });
