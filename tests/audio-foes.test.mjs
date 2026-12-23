// Les signaux des 80 infectés, rendus et comparés deux à deux.
import test from 'node:test';
import assert from 'node:assert/strict';
import { bible } from '../src/sim/core.js';
import { cook } from '../src/audio/bank.js';
import { FOE_ACTS } from '../src/audio/foes.js';
import { measure, closest } from '../tools/qa/measure.mjs';

const ids = o => Object.keys(o), hear = key => { const m = measure(cook(key).channels); assert.equal(m.bad, 0, key + ' : valeur invalide'); assert.ok(m.peak > 0.05 && m.peak <= 0.97, `${key} : crête ${m.peak}`); assert.ok(m.rms > 0.004, `${key} : trop faible ${m.rms}`); assert.ok(Math.abs(m.dc) < 0.02, `${key} : décalage ${m.dc}`); return { key, m }; };
const distinct = (list, least) => { const [d, a, b] = closest(list, 1)[0]; assert.ok(d >= least, `${a} et ${b} se ressemblent trop : ${d.toFixed(2)} dB`); };

test('80 infectés : approche, préparation, attaque, mort', () => { assert.equal(ids(bible.infected).length, 80); for (const a of FOE_ACTS) distinct(ids(bible.infected).map(id => hear(`foe:${id}:${a}`)), a === 'death' ? 1.5 : 2); });
