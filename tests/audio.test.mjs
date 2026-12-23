// Le catalogue sonore, rendu en entier dans Node : rien de vide, rien de saturé, rien d'identique. Personne n'écoute ici : on mesure.
import test from 'node:test';
import assert from 'node:assert/strict';
import { bible } from '../src/sim/core.js';
import { cook } from '../src/audio/bank.js';
import { loops, SECRET } from '../src/audio/weapons.js';
import { fxNames, SAME, fxSpec } from '../src/audio/effects.js';
import { PLACES, LOOP_BEDS } from '../src/audio/ambience.js';
import { TIMBRE, VOICES } from '../src/audio/voice.js';
import { measure, closest } from '../tools/qa/measure.mjs';

const ids = o => Object.keys(o), hear = key => { const m = measure(cook(key).channels); assert.equal(m.bad, 0, key + ' : valeur invalide'); assert.ok(m.peak > 0.05 && m.peak <= 0.97, `${key} : crête ${m.peak}`); assert.ok(m.rms > 0.004, `${key} : trop faible ${m.rms}`); assert.ok(Math.abs(m.dc) < 0.02, `${key} : décalage ${m.dc}`); return { key, m }; };
const distinct = (list, least) => { const [d, a, b] = closest(list, 1)[0]; assert.ok(d >= least, `${a} et ${b} se ressemblent trop : ${d.toFixed(2)} dB`); };

test('60 armes : chacune sa signature', () => { assert.equal(ids(bible.weapons).length, 60); distinct(ids(bible.weapons).map(id => hear(`w:${id}:${loops(id) ? 'loop' : 'shot'}`)), 1.7); for (const id of ids(bible.weapons)) if (loops(id)) { hear(`w:${id}:start`); hear(`w:${id}:end`); } distinct([...ids(SECRET).map(id => `w:${id}:shot`), 'w:W053:charge', 'w:W060:mark'].map(hear), 2); });
test('manipulation : recharge, recharge parfaite, surchauffe, par famille', () => { const f = [...new Set(Object.values(bible.weapons).map(w => w.family))]; assert.equal(f.length, 9); // La recharge parfaite sonne presque pareil partout : c'est une récompense que l'on doit reconnaître.
  for (const a of ['reload', 'reloaded', 'perfect', 'cooled', 'overheat']) { const l = f.map(n => hear(`h:${a}:${n}`)); if (a !== 'perfect') distinct(l, 1); } });
test('effets, éléments, réactions, super-armes, générateurs, héroïnes, duos', () => {
  for (const l of [fxNames().map(n => 'fx:' + n), ids(bible.supers).map(i => 'super:' + i), ids(bible.synergies).map(i => 'syn:' + i), ids(bible.duos).map(i => 'duo:' + i), ids(bible.generators).map(i => `gen:${i}:ok`), ids(bible.generators).map(i => `gen:${i}:critical`), ids(bible.heroes).map(i => `hero:${i}:skill`), ids(bible.heroes).map(i => `hero:${i}:signature`)]) distinct(l.map(hear), 1.5);
  for (const [name, to] of Object.entries(SAME)) assert.ok(/:/.test(to) || fxSpec(to) || ['blackout', 'reload'].includes(to), `${name} → ${to}`);
});
test('20 lieux, Elysium, météo', () => { assert.equal(ids(PLACES).length, 21); distinct(ids(PLACES).map(p => hear('bed:' + p)), 2); distinct(LOOP_BEDS.map(p => hear('bed:' + p)), 2); for (const p of ids(PLACES)) { hear(`bed:rain:${PLACES[p].rain}`); PLACES[p].on.forEach((_, i) => hear(`ev:${p}:${i}`)); const ir = cook(`ir:${p}:44100:0`).channels; assert.equal(ir.length, 2); assert.ok(measure(ir).bad === 0 && ir[0].length > 4000); } });
test('vocalises des 20 héroïnes : courtes et toutes rendues', () => { assert.deepEqual(ids(TIMBRE), ids(bible.heroes)); for (const id of ids(TIMBRE)) for (const k of [...VOICES, 'talk2', 'talk12']) assert.ok(hear(`voc:${id}:${k}:0`).m.seconds < (k === 'talk12' ? 3.4 : 1.6), id + k); });
test('un nom inconnu donne un son neutre, jamais une erreur', () => { hear('?:nimporteQuoi'); hear('zzz'); });
