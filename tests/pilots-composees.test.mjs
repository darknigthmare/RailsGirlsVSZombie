// Tenue composée : ce que chaque combinaison acceptée garantit. Les poses d'une pièce sont toutes passées en revue, puis des compositions longues tirées au sort.
import test from 'node:test';
import assert from 'node:assert/strict';
import { bible } from '../src/sim/core.js';
import { SLOTS, SOURCES, TORN, FABRICS, COVERING, check, composed, coverage, dye, fabricAt, fabricsFor, fabricsShown, gather, goes, grown, adult, held, idOf, isComposed, kinds, open, piecesAt, refusals, sourceAt, swap } from '../src/render/pilots/compose.js';
import { LEGENDS, piecesOf, resolve, palette, tailorFor } from '../src/render/pilots/outfit.js';
import { PIECES } from '../src/render/pilots/pieces.js';
import { baseBody } from '../src/render/pilots/body.js';
import { HEROES } from '../src/render/pilots/heroes.js';

const ids = Object.keys(SOURCES), heroes = Object.keys(HEROES); let seed = Number(process.env.GRAINE ?? 7); const roll = n => { seed = (seed * 1103515245 + 12345) % 2147483648; return Math.floor(seed / 2147483648 * n); };
const distinct = Object.fromEntries(SLOTS.map(s => { const m = new Map(); for (const id of ids) { const l = piecesAt(id, s); if (l.length) { const k = l.map(a => a.cut + a.on).join() + adult(id); if (!m.has(k)) m.set(k, id); } } return [s, [...m.values()]]; }));
const whole = Object.fromEntries([false, true].map(m => [m, [1, 2, 3].map(l => ids.filter(id => m || !adult(id)).map(id => coverage(SOURCES[id].pieces, l)))]));
// Relecture indépendante de check() : une tenue existante, de même classe, est au plus aussi couvrante sur les six zones ; aucune paire interdite ; pièces entières.
function proven(c, label) {
  const all = gather(c), m = COVERING.some(s => { const from = sourceAt(c, s); return from && adult(from) && piecesAt(from, s).length > 0; }); assert.equal(grown(c), m);
  for (const l of [1, 2, 3]) { const v = coverage(all, l); assert.ok(whole[m][l - 1].some(e => e.every((n, z) => n <= v[z])), `${label} niveau ${l} : moins couvrante que toutes les tenues existantes ${v}`); }
  for (const a of all) for (const b of all) if (a.from !== b.from && [...a.on].some(x => b.on.includes(x))) assert.ok(goes(a.kind, b.kind), `${label} : ${a.kind} et ${b.kind}`);
}
const TORSO = ['veste', 'manteau', 'combi', 'gilet', 'kimono', 'chemise', 'sous', 'peignoir', 'plastron', 'corset', 'body'], LEGS = ['pantalon', 'jupe', 'short', 'leggings', 'combi', 'manteau', 'kimono', 'sous', 'peignoir', 'tablier'];
// Les pièces vraiment cousues, aux quatre niveaux : sous-couche toujours là, version Tactical toujours couverte.
function sewn(id, label) {
  const hero = heroes[roll(heroes.length)]; for (let level = 0; level < 4; level++) {
    const l = piecesOf(id, level, hero), has = (...n) => l.some(a => n.includes(a.name)); assert.ok(has('soutif', 'body') && has('culotte', 'body', 'short'), `${label} niveau ${level} : sous-couche absente`); assert.ok(l.every(a => PIECES[a.name] && !(a.mat === 0)), label); assert.ok(has('bottes', 'escarpins', 'sandales', 'baskets', 'geta'), label);
    if (level === 0) { assert.ok(has('sous', 'combi'), `${label} : version Tactical sans combinaison`); assert.ok(!l.some(a => a.name === 'soutif' && !a.f.has('cache')), `${label} : dessous visibles en Tactical`); }
    if (level === 1 && !composed(id).adult) assert.ok((has(...TORSO) || l.some(a => a.name === 'top' && !(a.f.has('court') && a.k.low >= 1.1))) && has(...LEGS), `${label} : coupe de maillot hors contenu adulte`);
  }
}

test('emplacements : chaque pièce des 300 tenues a sa place parmi les 24, et chaque genre existe chez les couturières', () => {
  assert.equal(SLOTS.length, 24); assert.equal(FABRICS.length, 14); for (const s of Object.values(SOURCES)) for (const a of s.pieces) assert.ok(a.at?.length && a.at.every(k => SLOTS.includes(k)), `${s.id} ${a.text}`); for (const k of kinds) assert.ok(PIECES[k], k); for (const s of SLOTS) assert.ok(distinct[s].length > 0, s);
  for (const id of ids) { assert.equal(check(open(id)), null, id); assert.equal(idOf(open(id)), id); assert.equal(gather(open(id)).map(a => a.text).join(), SOURCES[id].pieces.map(a => a.text).join()); }
});

test('une pièce changée : toutes les poses, sur les 300 tenues, tiennent leurs garanties', () => {
  let ok = 0, no = 0; for (const base of ids) for (const s of COVERING) for (const from of [null, ...distinct[s]]) {
    if (from === base) continue; const r = swap(open(base), s, from); if (r.no) { no++; assert.ok(['clash', 'bare', 'split'].includes(r.no.why), r.no.why); continue; } ok++; proven(r.c, `${base} ${s} ${from}`); if (ok % 23 === 0) { const id = idOf(r.c); if (isComposed(id)) sewn(id, `${base} ${s} ${from}`); }
  } assert.ok(ok > 30000 && no > 1000, `${ok} acceptées, ${no} refusées`);
});

test('compositions longues : 3 000 suites de poses au hasard, matières comprises', () => {
  const lengths = new Set(); for (let i = 0; i < 3000; i++) {
    let c = open(ids[roll(300)]); for (let k = 0; k < 3 + roll(14); k++) { const s = SLOTS[roll(24)], r = roll(9) === 0 ? swap(c, s, null) : swap(c, s, distinct[s][roll(distinct[s].length)]); if (!r.no) c = r.c; const f = fabricsFor(c, s); if (f.length && roll(3) === 0) { const d = dye(c, s, f[roll(f.length)]); assert.equal(d.no, null); c = d.c; } }
    proven(c, `suite ${i}`); const id = idOf(c); assert.ok(id.length < 184, id); if (!isComposed(id)) continue; assert.deepEqual(open(id), c); lengths.add(Object.keys(c.swaps).length); sewn(id, `suite ${i} ${id}`); assert.deepEqual(resolve('Raven', id, 1), { id, level: 1 }); assert.equal(palette(id, 'Raven').length, palette(c.base, 'Raven').length);
  } assert.ok(lengths.size > 8);
});

test('sur les vrais patrons : 40 tenues composées (TENUES=200 et GRAINE=n pour un essai plus long), quatre niveaux, buste et entrejambe toujours sous une étoffe opaque', () => {
  const trunk = baseBody()[0], N = trunk.pos.length / 3, zones = [], torso = []; let apex = [0, 0, -1]; for (let v = 0; v < N; v++) { const [x, y, z] = trunk.pos.slice(v * 3, v * 3 + 3); if (x > 0.03 && x < 0.11 && y > 1.18 && y < 1.29 && z > apex[2]) apex = [x, y, z]; }
  for (let v = 0; v < N; v++) { const [x, y, z] = trunk.pos.slice(v * 3, v * 3 + 3), ax = Math.abs(x); if (z > 0 && Math.hypot(ax - apex[0], y - apex[1]) < 0.026 || ax < (z > -0.04 ? 0.022 : 0.009) && y > 0.797 && y < 0.872) zones.push(v); if (ax < 0.12 && y > 0.86 && y < 1.33) torso.push(v); }
  const total = Number(process.env.TENUES ?? 40); for (let i = 0; i < total; i++) { let c = open(ids[roll(300)]); for (let k = 0; k < 10; k++) { const s = SLOTS[roll(24)], r = swap(c, s, distinct[s][roll(distinct[s].length)]); if (!r.no) c = r.c; } const id = idOf(c); if (!isComposed(id)) continue;
    for (let level = 0; level < 4; level++) { const t = tailorFor(id, level, heroes[i % 20]), cover = new Uint8Array(N); assert.equal(t.shells.filter(s => s.mat === 0 && s.layer > 0).length, 0, id); for (const s of t.shells) if (s.i === 0 && s.m.length === N) for (let v = 0; v < N; v++) if (s.m[v] < 0) cover[v] = 1; for (const v of zones) assert.ok(cover[v], `${id} niveau ${level}`); if (level === 0) assert.ok(torso.filter(v => !cover[v]).length < torso.length * 0.02, `${id} : Tactical découvre le buste`); } }
});

test('encolure plongeante sans la veste qui la complétait : refusée, le buste resterait moins couvert que sur toute tenue d’origine', () => {
  const id = 'T1.AO4IBQCPBwAmCgA6DABKDQBKEAAmEf__EwAf'; assert.deepEqual(check(open(id)), { why: 'bare', zone: 0, level: 1 }); assert.equal(composed(id), null); for (const s of ids) assert.equal(check({ base: s, swaps: { gants: ids.find(o => o !== s && piecesAt(o, 'gants').length) }, mats: {} })?.why === 'bare', false, s);
});

test('matière : celle que l’on porte est toujours marquée, écrite ou donnée d’office, et l’on peut y revenir', () => {
  for (const id of ids) for (const s of SLOTS) { const c = open(id), l = fabricsShown(c, s); if (!l.length) continue; const own = fabricAt(c, s); assert.ok(l.includes(own), `${id} ${s} : ${own}`); assert.equal(new Set(l).size, l.length); const other = fabricsFor(c, s).find(f => f !== own); if (!other) continue; const r = dye(c, s, other); if (r.no) continue; assert.equal(fabricAt(r.c, s), other, `${id} ${s}`); assert.ok(fabricsShown(r.c, s).includes(own)); assert.equal(idOf(dye(r.c, s, null).c), id); }
});

test('refus : une identité trafiquée, coupée en deux ou trop découverte n’habille personne', () => {
  const T = c => idOf(c), bad = [T({ base: 'C001', swaps: { haut: null, veste: null }, mats: {} }), T({ base: 'C001', swaps: { haut: 'C006' }, mats: {} }), T({ base: 'C001', swaps: {}, mats: { sousHaut: 'dentelle' } }), T({ base: 'C001', swaps: {}, mats: { haut: 'dentelle' } }), 'T1.', 'T1.AAAA', 'T1.AAEA', 'T1.__________', 'T1.<b>', 'T1.' + 'A'.repeat(400)];
  for (const id of bad) { assert.equal(composed(id), null, id); assert.notEqual(resolve('Raven', id, 1).id, id); } assert.equal(check(open(bad[0])).why, 'bare'); assert.equal(check({ base: 'C001', swaps: { haut: 'C006' }, mats: {} }).why, 'split');
  for (const v of [null, undefined, 4, {}, [], '__proto__', 'constructor']) { assert.equal(open(v), null); assert.equal(composed(v), null); }
  for (const l of Object.values(LEGENDS)) { assert.equal(open(l.id), null); assert.equal(check({ base: 'C001', swaps: { haut: l.id }, mats: {} }).why, 'base'); } // une Legends reste entière
  const r = refusals(); for (const [a, l] of Object.entries(r)) for (const b of l) assert.ok(r[b].includes(a), `${a} et ${b}`); assert.ok(r.plastron.includes('veste') && r.jupe.includes('short')); assert.ok(!r.jupe.includes('jambarts')); for (const p of TORN) { const [a, b] = p.split('+'); assert.ok(r[a].includes(b), p); }
});
