// Les voix des 30 boss, pour chaque intention, rendues et comparées deux à deux.
import test from 'node:test';
import assert from 'node:assert/strict';
import { bible } from '../src/sim/core.js';
import { cook } from '../src/audio/bank.js';
import { BOSS_ACTS, intent } from '../src/audio/bosses.js';
import { measure, closest } from '../tools/qa/measure.mjs';

const ids = o => Object.keys(o), hear = key => { const m = measure(cook(key).channels); assert.equal(m.bad, 0, key + ' : valeur invalide'); assert.ok(m.peak > 0.05 && m.peak <= 0.97, `${key} : crête ${m.peak}`); assert.ok(m.rms > 0.004, `${key} : trop faible ${m.rms}`); assert.ok(Math.abs(m.dc) < 0.02, `${key} : décalage ${m.dc}`); return { key, m }; };
const distinct = (list, least) => { const [d, a, b] = closest(list, 1)[0]; assert.ok(d >= least, `${a} et ${b} se ressemblent trop : ${d.toFixed(2)} dB`); };

test('30 boss : premières intentions, et un signal qui dure', () => { assert.equal(ids(bible.bosses).length, 30); for (const a of BOSS_ACTS.slice(0, 7)) distinct(ids(bible.bosses).map(id => hear(`boss:${id}:${a}`)), 1.5); for (const id of ids(bible.bosses)) assert.ok(measure(cook(`boss:${id}:signal`).channels).seconds >= 0.9, id); assert.equal(intent('jamaisVu'), 'signal'); });
