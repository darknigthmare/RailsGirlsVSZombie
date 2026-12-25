// Partitions, rythme des mini-jeux et répliques : vérifiés sur les notes, pas à l'oreille.
import test from 'node:test';
import assert from 'node:assert/strict';
import { bible } from '../src/sim/core.js';
import { cook } from '../src/audio/bank.js';
import { TRACKS, BOSS_THEME, trackFor } from '../src/audio/tracks.js';
import { bar, barTime, keysOf, PHRASE, RHYTHM_TRACKS, arrangement } from '../src/audio/compose.js';
import { LINES, SITUATIONS, spoken, Speaker } from '../src/audio/lines.js';

const all = Object.values(TRACKS), kinds = k => all.filter(t => t.id.startsWith(k));
test('80 pistes : 20 cartes, 15 boss, 10 Elysium, 5 menus, 30 rythmes', () => { assert.deepEqual([kinds('M').length, kinds('B').length, kinds('E').length, kinds('N').length, kinds('R').length], [20, 15, 10, 5, 30]); assert.equal(new Set(all.map(t => t.title)).size, 80); for (const b of Object.keys(bible.bosses)) assert.ok(TRACKS[BOSS_THEME[b]], b); for (const m of Object.keys(bible.maps)) assert.equal(trackFor(m), m); });
test('chaque piste est distincte : jamais le même tempo, ton, motif et rythme', () => {
  const mark = t => [t.bpm, t.key, t.scale, JSON.stringify(t.motif), t.groove, t.bass.join(), t.kit]; for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) { const a = mark(all[i]), b = mark(all[j]), same = a.filter((v, k) => v === b[k]).length; assert.ok(same <= 4, `${all[i].id} et ${all[j].id} partagent ${same} traits sur 7`); assert.notEqual(a[3] + a[4], b[3] + b[4], `${all[i].id} et ${all[j].id} : même mélodie`); }
});
test('cinq couches sur les cartes et les boss, mesures bien rangées', () => { for (const t of all) { const seen = new Set(), len = barTime(t); for (let i = 0; i < PHRASE; i++) for (const n of bar(t, i, { ending: false })) { seen.add(n.layer); assert.ok(n.at >= 0 && n.at < len + 1e-6, t.id); } assert.ok(seen.size >= (/^[MB]/.test(t.id) ? 5 : 3), `${t.id} : ${seen.size} couches`); } });
test('le thème perd toujours sa dernière note, jusqu’à la fin', () => { const lead = e => { let n = 0; for (const t of kinds('M')) for (let i = 0; i < PHRASE; i++) n += bar(t, i, { ending: e, quote: true }).length; return n; }; assert.ok(lead(true) > lead(false)); });
test('toutes les prises musicales se rendent', () => { const keys = new Set(all.flatMap(t => keysOf(t, PHRASE, { ending: true }))); for (const k of keys) { let peak = 0; for (const c of cook(k).channels) for (const v of c) { if (!(Math.abs(v) <= 0.97)) assert.fail(k + ' ' + v); peak = Math.max(peak, Math.abs(v)); } assert.ok(peak > 0.05, k); } });
test('30 pistes de rythme jouables', () => { assert.equal(RHYTHM_TRACKS.length, 30); for (const r of RHYTHM_TRACKS) { assert.ok(r.titre && r.bpm && arrangement(TRACKS[r.id]).length > 8); for (const [level, lanes] of [['easy', 4], ['normal', 4], ['hard', 6]]) { const n = r.charts[level], last = {}; assert.ok(n.length > 40, r.id + level); for (const o of n) { assert.ok(o.t >= 0 && o.t < r.seconds && o.lane >= 0 && o.lane < lanes && o.length >= 0); assert.ok(o.t >= (last[o.lane] ?? -1), `${r.id} ${level} : notes superposées`); last[o.lane] = o.t + o.length; } } } });
test('répliques : 40 par héroïne, moins de 1,8 s, pas de répétition avant 90 s, jamais sur une alerte', () => {
  for (const id of Object.keys(bible.heroes)) { const l = Object.values(LINES[id]).flat(); assert.ok(l.length >= 40, id); assert.equal(new Set(l).size, l.length, id + ' : doublon'); for (const s of l) assert.ok(spoken(s, id) < 1.8, `${id} « ${s} »`); }
  const s = new Speaker(), last = new Map(); let said = 0; for (let t = 0; t < 600; t += 1.5) for (const k of SITUATIONS) { const o = s.say('H001', k, t, 0); if (!o) continue; said++; assert.ok(t - (last.get(o.text) ?? -999) >= 90, o.text); last.set(o.text, t); } assert.ok(said > 20); assert.equal(new Speaker().say('H001', SITUATIONS[0], 10, 11), null);
});
