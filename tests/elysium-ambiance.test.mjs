// Vie d'ambiance : les bavardages sont complets, dits par des gens présents, et changent avec la campagne.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Profile } from '../src/meta/profile.js';
import { NAMES, RESIDENTS, ROOMS } from '../src/data/elysium/index.js';
import { AMBIENT, read } from '../src/data/elysium/ambiance.js';
import { AMBIENT_EN } from '../src/ui/text/en/elysium-ambiance.js';
import { mould } from '../src/ui/elysium/baker.js';
import { GROW, ageOf } from '../src/ui/elysium/growth.js';
import * as L from '../src/ui/elysium/life.js';
const at = c => { const p = new Profile(); for (const n of NAMES) p.unlock('heroes', n); p.data.campaign.chapter = c; return p; };

test('chacune a sa voix, chaque pilote parle à au moins une autre personne, les salles communes ont leurs gens', () => {
  const seen = new Set(), once = t => { assert.ok(t && (t.length < 8 || !seen.has(t)), t); assert.ok(t.length <= 95, t); seen.add(t); }; const who = new Set([...NAMES, ...RESIDENTS.map(r => r.name)]);
  for (const n of NAMES) { assert.equal(AMBIENT.solo[n].length, 4, n); AMBIENT.solo[n].forEach(once); assert.ok(AMBIENT.pairs.some(q => q.pair.includes(n)), n); }
  for (const q of AMBIENT.pairs) { assert.ok(q.pair.every(x => who.has(x)), q.pair.join()); assert.ok(q.lines.length >= 2); for (const l of q.lines) { assert.ok(q.pair.includes(l.who), l.text); once(l.text); } }
  for (const q of AMBIENT.place) { assert.ok(ROOMS.some(r => r.id === q.room)); q.lines.forEach(once); }
});
test('l’anglais suit ligne à ligne', () => {
  const en = read(AMBIENT_EN); assert.deepEqual(Object.entries(en.solo).map(([n, l]) => [n, l.length]), Object.entries(AMBIENT.solo).map(([n, l]) => [n, l.length]));
  assert.deepEqual(en.pairs.map(q => [q.pair, q.lines.map(l => l.who)]), AMBIENT.pairs.map(q => [q.pair, q.lines.map(l => l.who)])); assert.deepEqual(en.place.map(q => [q.room, q.from, q.to, q.lines.length]), AMBIENT.place.map(q => [q.room, q.from, q.to, q.lines.length]));
});
test('on n’entend que des gens présents ; les rendez-vous réunissent vraiment les deux', () => {
  let duos = 0; for (const c of [1, 5, 9, 14, 20]) for (let e = 0; e < 6; e++) for (let s = 0; s < 4; s++) { const p = at(c); p.data.evening.count = e; p.data.evening.moments = 3 - s; const m = L.meetings(p), all = L.people(p);
    for (const [b, a] of Object.entries(m)) { assert.ok(!m[a], 'pas de chaîne'); assert.equal(NAMES.includes(b) ? L.whereIs(p, b) : all.find(r => r.name === b).at, L.whereIs(p, a)); }
    for (const r of ROOMS.filter(q => L.isOpen(p, q.id))) { const here = L.present(p, r.id), names = new Set([...here.heroes, ...here.people.map(q => q.name)]); for (let n = 0; n < 4; n++) { const l = L.chatter(p, r.id, n); if (l.length > 1) duos++; for (const x of l) assert.ok(x.who === null || names.has(x.who), `${r.id} ${x.who}`); } } }
  assert.ok(duos > 100, String(duos));
});
test('les gens du quai ne disent pas la même chose au chapitre 2 et au chapitre 19', () => {
  const heard = c => { const p = at(c), out = new Set(); for (let n = 0; n < 40; n++) for (const l of L.chatter(p, 'Q01', n)) if (l.who === null) out.add(l.text); return out; }, a = heard(2), b = heard(19); assert.ok(a.size > 2 && b.size > 2); for (const t of a) assert.ok(!b.has(t), t);
});
test('les salles communes changent à chaque âge du dépôt, sans valeur absente ni place perdue', () => {
  assert.deepEqual([1, 5, 6, 10, 11, 15, 16, 20].map(ageOf), [0, 0, 1, 1, 2, 2, 3, 3]);
  for (const id of Object.keys(GROW)) { const bare = mould({ kind: 'room', id, open: true, rays: 1, seed: 3 }), sizes = new Set(); for (let age = 0; age < 4; age++) { const d = mould({ kind: 'room', id, open: true, age, rays: 1, seed: 3 }); for (let i = 0; i < d.P.length; i++) assert.ok(Number.isFinite(d.P[i]), id); assert.ok(d.spots.length >= bare.spots.length); assert.ok(d.P.length < bare.P.length * 1.6, `${id} ${age} : trop lourd (${d.P.length} / ${bare.P.length})`); sizes.add(d.P.length); } assert.ok(sizes.size >= 2, id); }
});
