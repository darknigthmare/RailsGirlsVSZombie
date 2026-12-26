// Bibliothèque de voix du chapitre 4 : 270 répliques par héroïne et par langue, comptées par catégorie.
import test from 'node:test';
import assert from 'node:assert/strict';
import { bible } from '../src/sim/core.js';
import { LINES, SITUATIONS, spoken } from '../src/audio/lines.js';
import { LINES_EN } from '../src/audio/lines-en.js';
import { HOME, COLLECTIONS, remark, wearing } from '../src/data/voices/index.js';
import { KINDS } from '../src/data/voices/home-fr.js';
import { HOME_EN } from '../src/data/voices/home-en.js';
import { LEGEND_SAID, LEGEND_SAID_EN } from '../src/data/voices/legendes.js';
import { ARMS_SAID, ARMS_SAID_EN } from '../src/data/voices/armes.js';
import { arming } from '../src/data/voices/index.js';
import { legendOf } from '../src/data/legends.js';
import { CAST, DUOS, EPILOGUES } from '../src/data/elysium/index.js';
import { AMBIENT } from '../src/data/elysium/ambiance.js';

const heroes = Object.values(bible.heroes), group = { combat: ['combat', 'kill', 'hurt', 'boss', 'combo', 'overheat', 'day'], recharge: ['reload'], competences: ['skill', 'signature'], alertes: ['alert'], victoire: ['victory'], defaite: ['defeat'] };
const WANT = { presentation: 10, combat: 40, recharge: 15, competences: 15, alertes: 20, victoire: 15, defaite: 10, qg: 40, flirt: 30, evenements: 30, costumes: 25, minijeux: 20 };
const walk = (steps, f, route) => { for (const s of steps ?? []) { const r = s.route ?? route; if (s.text) f(s, r); for (const o of s.options ?? []) walk(o.steps, f, r); walk(s.steps, f, r); } };
export function count(h) {
  const L = LINES[h.id], V = HOME[h.id], C = CAST[h.name], n = Object.fromEntries(Object.entries(group).map(([k, l]) => [k, l.reduce((s, q) => s + L[q].length, 0)])); let love = V.flirt.length, scenes = 0;
  for (const e of C.events) walk(e.steps, (s, r) => { if (s.who !== h.name) return; if (r === 'romance') love++; else scenes++; });
 walk(Object.values(EPILOGUES).find(e => e.hero === h.name).steps, (s, r) => { if (s.who === h.name && r === 'romance') love++; });
  return { ...n, presentation: V.hello.length, costumes: V.wear.length, minijeux: V.start.length + V.win.length + V.lose.length + V.record.length, flirt: love, evenements: scenes, qg: C.talks.reduce((s, t) => s + 1 + t.replies.length, 0) + Object.keys(C.thanks).length + AMBIENT.solo[h.name].length + AMBIENT.pairs.flatMap(p => p.lines.flat()).filter(l => l.who === h.name).length + DUOS.flatMap(d => d.steps).filter(s => s.who === h.name).length };
}
test('chaque héroïne a ses 270 répliques, catégorie par catégorie', () => { for (const h of heroes) { const n = count(h); for (const k in WANT) assert.ok(n[k] >= WANT[k], `${h.name} ${k} : ${n[k]} sur ${WANT[k]}`); assert.ok(Object.values(n).reduce((a, b) => a + b) >= 270); } });
test('aucune réplique en double, aucune partagée entre deux héroïnes en combat', () => {
  const who = new Map(); for (const h of heroes) { const all = [...Object.values(LINES[h.id]).flat(), ...Object.values(HOME[h.id]).flat()]; assert.equal(new Set(all).size, all.length, h.name); for (const s of all) if (s.length > 14) { assert.ok(!who.has(s) || who.get(s) === h.name, `« ${s} » : ${who.get(s)} et ${h.name}`); who.set(s, h.name); } }
});
test('l’anglais suit ligne à ligne, et se dit aussi vite en combat', () => {
  for (const h of heroes) { SITUATIONS.forEach((k, i) => { assert.equal(LINES_EN[h.id][i].length, LINES[h.id][k].length, h.name + k); for (const s of LINES_EN[h.id][i]) { assert.ok(s && !/[«»’]| [?!:;]/.test(s), s); assert.ok(spoken(s) < 2, s); } }); HOME_EN[h.id].split('\n').forEach((row, i) => { const l = row.split('|'); assert.equal(l.length, HOME[h.id][KINDS[i]].length, h.name + KINDS[i]); for (const s of l) assert.ok(s && !/[«»’]| [?!:;]/.test(s), s); }); }
});
test('une tenue appelle le mot de sa collection, sans se répéter aussitôt', () => {
  assert.deepEqual([...new Set(Object.values(bible.costumes).map(c => c.collection))].sort(), [...COLLECTIONS].sort());
  const c = Object.values(bible.costumes)[0], a = wearing('Freya', c.id), b = wearing('Freya', c.id); assert.equal(a, HOME.H014.wear[COLLECTIONS.indexOf(c.collection)]); assert.notEqual(a, b); const seen = new Set(Array.from({ length: 10 }, () => remark('Freya', 'hello'))); assert.equal(seen.size, 10); assert.equal(remark('Personne', 'hello'), '');
});
test('chaque arme alternative a le mot de sa pilote, en français et en anglais, et le dit quand on l’équipe', async () => {
  const alts = Object.values(bible.weapons).filter(w => w.alt); assert.equal(alts.length, 20); assert.deepEqual(Object.keys(ARMS_SAID).sort(), alts.map(w => w.id).sort()); assert.equal(new Set(Object.values(ARMS_SAID).map(l => l[0])).size, 20);
  for (const w of alts) { const a = arming(w.id); assert.equal(a.hero, w.hero); assert.ok(a.text.length < 90, a.text); assert.ok(ARMS_SAID_EN[w.id] && !/[«»’]| [?!:;]/.test(ARMS_SAID_EN[w.id]), w.id); }
  const { lend } = await import('../src/ui/said.js'), said = [], ui = { toast: s => said.push(s), app: null }; assert.equal(lend(ui, 'W102'), true); assert.ok(said[0].includes('Raven') && said[0].includes(ARMS_SAID.W102[0])); assert.equal(lend(ui, 'W001'), false); assert.equal(said.length, 1);
});
test('la tenue Legends a son mot à elle, en français et en anglais', () => {
  const all = heroes.map(h => { const s = wearing(h.name, legendOf(h.name).id); assert.equal(s, LEGEND_SAID[h.id][0]); assert.ok(LEGEND_SAID_EN[h.id] && !/[«»’]| [?!:;]/.test(LEGEND_SAID_EN[h.id])); return s; }); assert.equal(new Set(all).size, heroes.length);
  assert.notEqual(wearing('Ashley', legendOf('Raven').id), LEGEND_SAID.H002[0]);
});
