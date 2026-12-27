// Ce qui se porte sur une jupe reste sur la jupe : mesuré sur les vrais patrons, dans trois poses et sur une tenue sur trois (la mesure complète : node tools/qa/traversees.mjs jupes 1).
import test from 'node:test';
import assert from 'node:assert/strict';
import { skirts, layers, heroes } from '../tools/qa/traversees.mjs';
import { SOURCES } from '../src/render/pilots/compose.js';

const wearing = kind => Object.keys(SOURCES).filter(id => SOURCES[id].pieces.some(a => a.kind === kind)), share = r => r.cm / r.seen;
const show = (id, r) => `${id} : ${r.kind}, « ${r.pose} », ${r.cm} cm² sur ${r.seen}`;

test('jupes : tabliers, traînes, pans, capes et manteaux restent dessus, debout, en marche et assise', () => {
  const bad = [], met = new Set();
  // Assise, une étoffe très courte ou une traîne passe encore un peu sous le pli : la limite est plus large, et dite.
  wearing('jupe').forEach((id, i) => { if (i % 3 && !SOURCES[id].pieces.some(a => a.kind === 'peignoir')) return; /* le peignoir ne se porte qu'une fois sur une jupe */ for (const [poses, limit] of [[['Pieds larges', 'Défilé'], 0.02], [['Assise simple'], 0.09]]) for (const r of skirts(id, 0, heroes[(i * 7) % 20], poses)) { met.add(r.kind); if (share(r) > limit) bad.push(show(id, r)); } });
  assert.deepEqual(bad, []); for (const kind of ['tablier', 'traine', 'pans', 'cape', 'manteau', 'peignoir']) assert.ok(met.has(kind), `${kind} jamais mesuré`);
});
test('tabliers de C211, C214 et C215 : une jambe écartée ne les déchire plus', () => {
  for (const id of ['C211', 'C214', 'C215']) for (const level of [0, 2]) { const l = skirts(id, level, 'Freya', ['Hanche basse', 'Pieds larges', 'Fente latérale']).filter(r => r.kind === 'tablier'); assert.equal(l.length, 1, `${id} : pas de tablier mesuré`); assert.ok(share(l[0]) < 0.05, show(id, l[0])); }
});
test('poses extrêmes : le peignoir de C275, la traîne de C215 et le tablier de C207 ne sont plus percés', () => {
  for (const [id, kind] of [['C275', 'peignoir'], ['C215', 'traine'], ['C207', 'tablier']]) { const r = skirts(id, 0, 'Roxanne', ['Coup de pied', 'Coup de pied haut', 'Sprint', 'Au sol, de côté']).find(x => x.kind === kind); assert.ok(r, id); assert.ok(share(r) < 0.07, show(id, r)); }
});
test('pèlerines : la veste ne perce plus', () => {
  const bad = []; for (const id of wearing('capelet')) for (const r of layers(id, 0, 'Sasha', ['Repos', 'Pieds larges', 'Défilé'], ['veste', 'combi', 'kimono', 'robe', 'chemise', 'top'], ['capelet'])) if (share(r) > 0.08) bad.push(show(id, r));
  assert.deepEqual(bad, []);
});
