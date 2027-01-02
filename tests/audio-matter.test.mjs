// Matières, douilles, grésillement : mesurés en rendu hors ligne. Personne ne les a écoutés.
import test from 'node:test';
import assert from 'node:assert/strict';
import { bible } from '../src/sim/core.js';
import { cook } from '../src/audio/bank.js';
import { measure, distance } from '../tools/qa/measure.mjs';
import { MATTERS, GROUND, CALIBRE, bodyOf, propMatter, floorOf, calibreOf } from '../src/audio/matter.js';
import { familyOf } from '../src/audio/weapons.js';
import * as SEEN from '../src/render/fx/impacts.js';

const take = key => { const { rate, channels } = cook(key), m = measure(channels, rate); m.first = Math.max(...channels.map(c => Math.abs(c[0]))); m.tail = Math.max(...channels.map(c => Math.abs(c.at(-1)))); return m; };
const sound = (key, m, longest) => { assert.equal(m.bad, 0, key); assert.equal(m.clip, 0, key); assert.ok(m.peak > 0.01 && m.peak < 0.95, `${key} crête ${m.peak}`); assert.ok(Math.abs(m.dc) < 0.01, `${key} continu ${m.dc}`); assert.ok(m.first < 0.05 && m.tail < 0.01, `${key} clic ${m.first} ${m.tail}`); assert.ok(m.seconds < longest, `${key} dure ${m.seconds}`); };

test('l’oreille et l’œil voient la même matière : sols, décors, corps', () => {
  assert.deepEqual(GROUND, SEEN.GROUND); for (const k of ['crate', 'vitre', 'tomb', 'sandbag', 'ice', 'barrel', 'bus', 'chest', 'grille', undefined]) assert.equal(propMatter({ kind: k }), SEEN.propMatter({ kind: k }), k);
  for (const f of [...Object.values(bible.infected), ...Object.values(bible.bosses)]) assert.equal(bodyOf(f), SEEN.bodyOf(f), f.id); for (const m of [...new Set([...Object.values(GROUND), ...Object.values(bible.infected).map(bodyOf)])]) if (m !== 'flesh') assert.ok(MATTERS[m], m); assert.equal(bodyOf(bible.infected.Z011), 'flesh', 'un policier n’est pas en glace');
});
test('quinze matières sans saturation ni clic, deux à deux différentes', () => {
  const list = Object.keys(MATTERS).map(k => [k, take(`imp:${k}:0`)]); for (const [k, m] of list) sound(k, m, 0.9); for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) { const d = distance(list[i][1], list[j][1]); assert.ok(d > 2.5, `${list[i][0]} et ${list[j][0]} : ${d.toFixed(1)} dB`); }
});
test('seize douilles : quatre calibres, quatre sols ; énergie et flammes n’en rejettent pas', () => {
  const list = []; for (const c of Object.keys(CALIBRE)) for (const f of ['dur', 'metal', 'mou', 'eau']) { const m = take(`case:${c}:${f}:0`); sound(c + ' ' + f, m, 1.6); list.push([c, f, m]); } const of = (c, f) => list.find(l => l[0] === c && l[1] === f)[2];
  for (const f of ['dur', 'metal']) for (const [a, b] of [['leger', 'long'], ['long', 'cartouche'], ['cartouche', 'lourd']]) assert.ok(distance(of(a, f), of(b, f)) > 2.5, a + b + f); for (const c of Object.keys(CALIBRE)) assert.ok(of(c, 'mou').centre < of(c, 'dur').centre, c + ' plus sourd sur la terre');
  const none = Object.keys(bible.weapons).filter(id => !calibreOf(id, familyOf(id))); assert.ok(['W005', 'W018', 'W034', 'W041', 'W054'].every(id => none.includes(id))); assert.equal(calibreOf('W001', familyOf('W001')), 'leger'); assert.equal(floorOf('M009'), 'eau'); assert.equal(floorOf('M018'), 'mou'); assert.equal(floorOf('M001'), 'dur');
});
test('le grésillement de chaleur boucle sans clic', () => { const { channels } = cook('bed:sizzle'), m = measure(channels); assert.equal(m.clip, 0); assert.ok(m.centre > 2000); for (const c of channels) { let top = 0; for (let i = 1; i < c.length; i++) top = Math.max(top, Math.abs(c[i] - c[i - 1])); assert.ok(Math.abs(c[0] - c.at(-1)) <= top * 1.01); } });
