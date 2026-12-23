// Le lieu : les 36 salles, les 20 appartements et les 20 décors se construisent, ont leurs places, et ne contiennent aucune valeur absente.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mould } from '../src/ui/elysium/baker.js';
import { PLAN } from '../src/ui/elysium/plans.js';
import { FLAT } from '../src/ui/elysium/flats.js';
import { SETS, SET_W } from '../src/ui/elysium/sets.js';
import { ROOMS, CAST, NAMES, RESIDENTS } from '../src/data/elysium/index.js';
const sound = (d, id) => { assert.ok(d.P.length > 900, `${id} : trop vide`); for (const k of ['P', 'N', 'C', 'A']) if (d[k]) for (let i = 0; i < d[k].length; i += 7) assert.ok(Number.isFinite(d[k][i]), `${id} ${k}`); };
test('les 36 salles se construisent, ouvertes ou en travaux, sans se chevaucher', () => {
  assert.equal(Object.keys(PLAN).length, 36); const size = new Set(); for (const r of ROOMS) { const d = mould({ kind: 'room', id: r.id, open: true, rays: 1, seed: 3 }), w = mould({ kind: 'room', id: r.id, open: false, rays: 1, seed: 3 }); sound(d, r.id); sound(w, r.id); assert.ok(d.spots.length >= 2, `${r.id} : ${d.spots.length} places`); size.add(d.P.length); }
  assert.ok(size.size > 33, 'deux salles se ressemblent trop'); const l = Object.values(PLAN); for (const a of l) for (const b of l) if (a !== b && Math.abs(a.y - b.y) < 0.5) assert.ok(Math.abs(a.x - b.x) >= (a.w + b.w) / 2 - 0.01, `${a.id} et ${b.id}`);
});
test('les 20 appartements ont un décor propre, et la décoration achetée se voit', () => {
  const seen = new Set(); for (const n of NAMES) { const data = { name: n, home: CAST[n].home, decor: CAST[n].decor.map(() => false), objects: [] }, a = mould({ kind: 'flat', id: n, open: true, data, rays: 1, seed: 5 }), b = mould({ kind: 'flat', id: n, open: true, data: { ...data, decor: data.decor.map(() => true) }, rays: 1, seed: 5 }); sound(a, n); assert.ok(b.P.length > a.P.length, n); seen.add(a.P.length); } assert.ok(seen.size > 17); assert.ok(FLAT.w > 6);
});
test('les 20 cartes ont leur décor de scène', () => { assert.equal(Object.keys(SETS).length, 20); assert.ok(SET_W > 8); for (const id of Object.keys(SETS)) { const d = mould({ kind: 'set', id, open: true, rays: 1, seed: 5 }); sound(d, id); assert.ok(d.spots.length >= 1, id); } });
test('chaque habitant a une salle existante à chaque moment', () => { assert.equal(RESIDENTS.length, 40); for (const r of RESIDENTS) { assert.equal(r.where.length, 4); for (const q of r.where) assert.ok(PLAN[q], r.name); } });
