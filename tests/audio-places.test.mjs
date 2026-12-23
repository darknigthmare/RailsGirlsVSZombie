// Lieux, météo et voix : rendus en entier et comparés.
import test from 'node:test';
import assert from 'node:assert/strict';
import { bible } from '../src/sim/core.js';
import { cook } from '../src/audio/bank.js';
import { PLACES, LOOP_BEDS } from '../src/audio/ambience.js';
import { TIMBRE, VOICES } from '../src/audio/voice.js';
import { measure, closest } from '../tools/qa/measure.mjs';

const ids = o => Object.keys(o), hear = key => { const m = measure(cook(key).channels); assert.equal(m.bad, 0, key + ' : valeur invalide'); assert.ok(m.peak > 0.05 && m.peak <= 0.97, `${key} : crête ${m.peak}`); assert.ok(m.rms > 0.004, `${key} : trop faible ${m.rms}`); assert.ok(Math.abs(m.dc) < 0.02, `${key} : décalage ${m.dc}`); return { key, m }; };
const distinct = (list, least) => { const [d, a, b] = closest(list, 1)[0]; assert.ok(d >= least, `${a} et ${b} se ressemblent trop : ${d.toFixed(2)} dB`); };

test('20 lieux, Elysium, météo', () => { assert.equal(ids(PLACES).length, 21); distinct(ids(PLACES).map(p => hear('bed:' + p)), 2); distinct(LOOP_BEDS.map(p => hear('bed:' + p)), 2); for (const p of ids(PLACES)) { hear(`bed:rain:${PLACES[p].rain}`); PLACES[p].on.forEach((_, i) => hear(`ev:${p}:${i}`)); const ir = cook(`ir:${p}:44100:0`).channels; assert.equal(ir.length, 2); assert.ok(measure(ir).bad === 0 && ir[0].length > 4000); } });
test('vocalises des 20 héroïnes : courtes et toutes rendues', () => { assert.deepEqual(ids(TIMBRE), ids(bible.heroes)); for (const id of ids(TIMBRE)) for (const k of [...VOICES, 'talk2', 'talk12']) assert.ok(hear(`voc:${id}:${k}:0`).m.seconds < (k === 'talk12' ? 3.4 : 1.6), id + k); });
