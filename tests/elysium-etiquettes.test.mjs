// Les étiquettes de noms ne se couvrent jamais, même quand toute la cantine est assise.
import test from 'node:test';
import assert from 'node:assert/strict';
import { settle } from '../src/ui/elysium/pins.js';

const clash = (a, b) => Math.abs(a.x - b.x) < (a.w + b.w) / 2 && a.y > b.y - b.h && a.y - a.h < b.y;
test('Une étiquette seule reste sur sa personne, une étiquette gênée monte', () => {
  assert.deepEqual(settle([{ x: 100, y: 100, w: 60, h: 24 }, { x: 300, y: 100, w: 60, h: 24 }]), [0, 0]);
  const [a, b] = settle([{ x: 100, y: 100, w: 60, h: 24 }, { x: 120, y: 104, w: 60, h: 24 }]); assert.equal(a, 0); assert.ok(b >= 28);
});
test('Trente personnes serrées : aucun nom n’en couvre un autre, aucun ne descend', () => {
  for (let seed = 1; seed < 40; seed++) {
    let s = seed; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, boxes = Array.from({ length: 30 }, () => ({ x: r() * 700, y: 300 + r() * 40, w: 50 + r() * 60, h: 24 })), up = settle(boxes), put = boxes.map((b, i) => ({ ...b, y: b.y - up[i] }));
    assert.ok(up.every(u => u >= 0)); put.forEach((p, i) => put.slice(i + 1).forEach(q => assert.ok(!clash(p, q), `essai ${seed}`)));
  }
});
