// Une partie sans un seul tir doit être perdue.
import test from 'node:test';
import assert from 'node:assert/strict';
import { play } from '../tools/balance/robot.mjs';
import { MODES, REASONS } from '../src/sim/modes/index.js';

const ended = s => { assert.ok(!s.stuck, `${s.mode.id} ne finit pas`); assert.ok(['victory', 'defeat'].includes(s.phase)); assert.ok(s.result.score >= 0 && s.result.score <= 100); assert.ok(s.result.text.length > 5, `${s.mode.id} ${s.reason}`); return s; };
test('ne pas tirer fait perdre partout où il y a quelque chose à perdre', () => { for (const id of Object.keys(MODES)) { if (['MODE002', 'MODE008', 'MODE019'].includes(id)) continue; const s = ended(play({ seed: 2, crisis: 'I', mode: id }, { skill: 'passif' })); assert.equal(s.phase, 'defeat', id); assert.ok(REASONS[s.reason], `${id} ${s.reason}`); } });
