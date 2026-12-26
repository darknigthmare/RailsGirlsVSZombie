// Fiches d'usure (D175) : les quinze infectés repris, le gore réduit, la version lointaine et le corps des foules.
import test from 'node:test';
import assert from 'node:assert/strict';
import { ROSTER } from '../src/render/creatures/roster.js';
import { WORN } from '../src/render/creatures/worn.js';
import { distant } from '../src/render/creatures/far.js';
import { taste } from '../src/render/creatures/taste.js';

test('chaque fiche d\'usure habille un vrai infecté, et le gore réduit retire les plaies sans déshabiller', () => {
  for (const [id, w] of Object.entries(WORN)) {
    const full = ROSTER[id].make(0); assert.equal(full.o.worn, id, id); let clean; try { taste.clean = true; clean = ROSTER[id].make(0); } finally { taste.clean = false; }
    const cuts = m => m.patches.flatMap(p => p.parts).filter(p => p.gore).length; if (w.wounds?.(full, full.f, 0).flat(3).some(p => p.gore)) assert.ok(cuts(full) > 0, id); assert.equal(cuts(clean), 0, id);
    const sheets = m => { const n = m.raw.length; w.dress(m, m.f, 0); return m.raw.length - n; }; assert.equal(sheets(clean), sheets(full), id + ' : mêmes vêtements');
  }
});
test('au loin, les yeux grossissent et les dents restent ; de près, rien ne change', () => {
  const m = ROSTER.Z001.make(0), eyes = m.raw.filter(r => r.fine === 'eye'), far = m.raw.filter(r => r.fine === 'far'); assert.equal(eyes.length, 2); assert.equal(far.length, 2);
  const keep = m.patches; m.patches = []; m.raw = eyes; const size = l => { const g = m.geometry(l); g.computeBoundingBox(); return g.boundingBox.max.y - g.boundingBox.min.y; }; assert.ok(size(2) > size(0) * 1.8 && size(1) > size(0) * 1.3);
  m.raw = [...eyes, ...far]; const near = m.geometry(0).index.count; m.raw = eyes; assert.equal(m.geometry(0).index.count, near); m.patches = keep;
});
test('corps des foules : trois silhouettes debout, peu de triangles, attributs attendus', () => {
  for (const kind of [0, 1, 2]) for (const near of [false, true]) {
    const g = distant({ kind, near }), n = g.attributes.position.count / 3; assert.ok(n <= (near ? 200 : 100), `${n} triangles`); assert.equal(g.attributes.aLimb.count, n * 3); assert.ok(!g.attributes.position.array.some(Number.isNaN)); g.computeBoundingBox(); assert.ok(g.boundingBox.min.y >= 0 && g.boundingBox.max.y > 1.55 && g.boundingBox.max.y < 1.85);
    assert.deepEqual([...new Set(Array.from({ length: n * 3 }, (_, i) => g.attributes.aLimb.getZ(i)))].sort(), [0, 1, 2]);
  }
});
