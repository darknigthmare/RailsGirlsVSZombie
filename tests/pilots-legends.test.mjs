import test from 'node:test';
import assert from 'node:assert/strict';
import { bible } from '../src/sim/core.js';
import { LEGENDS, legendOf } from '../src/data/legends.js';
import { COSTUMES, resolve, piecesOf, palette } from '../src/render/pilots/outfit.js';
import { outfit } from '../src/render/pilots/bench.js';
import { MAT, PAT } from '../src/render/pilots/shader.js';

const all = Object.values(LEGENDS), heroes = Object.values(bible.heroes).map(h => h.name);

test('Legends : vingt tenues, une par héroïne, hors des 300 et sans bonus', () => {
  assert.deepEqual(all.map(l => l.id), Array.from({ length: 20 }, (_, i) => `C${301 + i}`)); assert.deepEqual(all.map(l => l.hero).sort(), heroes.slice().sort()); const names = new Set(Object.values(bible.costumes).map(c => c.name));
  for (const l of all) { assert.ok(!COSTUMES[l.id] && !names.has(l.name), l.id); assert.equal(l.collection, 'Legends'); assert.equal(l.colors.length, 6); assert.ok(l.colors.every(Number.isFinite) && l.text.length > 30 && l.materials.length, l.id); assert.deepEqual(Object.keys(l).sort(), ['collection', 'colors', 'hero', 'id', 'materials', 'name', 'recipe', 'text']); assert.equal(legendOf(l.hero), l); }
  assert.equal(new Set(all.map(l => l.name)).size, 20); assert.equal(new Set(all.map(l => l.recipe)).size, 20);
});

test('Legends : une seule version, réservée à son héroïne, accessible par identifiant ou par nom', () => {
  for (const l of all) { for (const level of [0, 1, 2, 3, 'Ecchi', undefined]) assert.deepEqual(resolve(l.hero, l.id, level), { id: l.id, level: 0 }); assert.equal(resolve(l.hero, l.name).id, l.id); const other = heroes.find(h => h !== l.hero); assert.notEqual(resolve(other, l.id, 1).id, l.id); assert.deepEqual(piecesOf(l.id, 0, l.hero), piecesOf(l.id, 3, l.hero)); }
});

test('Legends : couverte de la tête aux pieds, sans violet sauf Nyx', () => {
  for (const l of all) {
    const list = piecesOf(l.id, 0, l.hero), has = n => list.some(a => a.name === n); assert.ok(has('sous') || has('combi'), `${l.id} sans combinaison`); assert.ok(has('bottes'), l.id); for (const n of ['soutif', 'culotte']) assert.ok(list.filter(a => a.name === n).every(a => a.f.has('cache') || a.f.has('dessous')), l.id);
    // Peau réellement visible : la surface d'emplacement « peau » au tronc, aux bras et aux jambes reste nulle.
    const { geo } = outfit({ hero: l.hero, id: l.id, level: 0 }), A = geo.attributes, M = A.aMat.array, R = A.aRest.array, P = A.position.array, I = geo.index; let bare = 0; for (const x of P) if (!Number.isFinite(x)) assert.fail(l.id); for (let i = 0; i < I.length; i += 3) { const v = I[i]; if (M[v * 4] === 6 && R[v * 3 + 1] < 1.38 && R[v * 3 + 1] > 0.12 && Math.abs(R[v * 3]) < 0.44) bare++; }
    assert.ok(bare < 40, `${l.id} : ${bare} triangles de peau`); assert.ok(I.length / 3 < 145000, `${l.id} : ${I.length / 3} triangles`);
    if (l.hero !== 'Nyx') for (const c of palette(l.id, l.hero).slice(0, 6)) { const [r, g, b] = [c >> 16 & 255, c >> 8 & 255, c & 255], M2 = Math.max(r, g, b), d = M2 - Math.min(r, g, b), h = d ? (M2 === r ? ((g - b) / d + 6) % 6 : M2 === g ? (b - r) / d + 2 : (r - g) / d + 4) * 60 : 0; assert.ok(!(h > 255 && h < 318 && d / M2 > 0.25 && M2 > 60), `${l.id} : violet ${c.toString(16)}`); }
  }
});

test('Legends : matières animées sobres, connues du nuanceur', () => {
  const live = new Set([PAT.veines, PAT.constellation, PAT.courant, PAT.brasier, PAT.nacre, PAT.givre]); assert.equal(live.size, 6); assert.ok(!Object.keys(PAT).some(k => MAT[k] !== undefined));
  assert.ok(all.filter(l => piecesOf(l.id, 0, l.hero).some(a => live.has(a.pat))).length >= 14);
  for (const c of Object.values(COSTUMES)) assert.ok(!/\b(veines|constellation|courant|givre|brasier|nacre)\b/.test(c.recipe), c.id);
});

test('au poste de tir, capes et pièces dorsales sont marquées pour se replier ; trait et ombres sont allégés', () => {
  for (const [hero, id, kinds] of [['Raven', 'C302', [3]], ['Victoria', 'C304', [2, 3]], ['Ashley', 'C301', [2]]]) {
    const { geo } = outfit({ hero, id, level: 0 }), M = geo.attributes.aMat.array, seen = new Set(); for (let i = 3; i < M.length; i += 4) seen.add(Math.floor((M[i] + 0.01) % 1 * 4));
    for (const k of kinds) assert.ok(seen.has(k), `${id} : repli ${k}`);
    assert.ok(geo.low.length < geo.index.length * 0.6, `${id} : trait trop lourd`); const n = geo.attributes.position.array.length / 3; assert.ok(geo.low.every(v => v < n));
  }
});

test('un plastron Legends est une plaque : sa face avant ne se creuse pas entre les seins ni dessous', () => {
  const { geo } = outfit({ hero: 'Ashley', id: 'C301', level: 0 }), R = geo.attributes.aRest.array, front = y => { let z = -1; for (let i = 0; i < R.length; i += 3) if (Math.abs(R[i]) < 0.03 && Math.abs(R[i + 1] - y) < 0.012) z = Math.max(z, R[i + 2]); return z; };
  const a = front(1.17), b = front(1.25), c = front(1.33); assert.ok(b >= (a + c) / 2 - 0.004, `${a} ${b} ${c}`);
});
