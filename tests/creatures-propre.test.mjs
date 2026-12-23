// Gore à 0 : corps propres. Mêmes os, même taille, aucune pièce de plaie ; le réglage s'applique aussi aux corps déjà en scène.
import test from 'node:test';
import * as T from 'three';
import assert from 'node:assert/strict';
import { ROSTER } from '../src/render/creatures/roster.js';
import { Horde } from '../src/render/infected.js';
import { SHAPES } from '../src/sim/shapes.js';
import { taste } from '../src/render/creatures/taste.js';

const ids = Object.keys(ROSTER), finite = a => a.every(Number.isFinite), fx = new Proxy({ hot: {}, soft: {} }, { get: (o, k) => o[k] ?? (() => {}) });
const foe = id => ({ ...SHAPES[id], id, uid: 1, x: 0, y: 0, z: 0, hp: 1, max: 1, side: 1, heading: 0.3, state: 'walk', t: 0.5, stage: 0, slow: 0, spit: 0, stun: 0, marks: {}, tags: [], age: 0, seed: 0.4 });
const make = (id, v, clean) => { taste.clean = clean; try { return ROSTER[id].make(v); } finally { taste.clean = false; } };
const wet = m => m.patches.flatMap(p => p.parts).filter(p => p.gore || ((p.cut || p.paint) && p.m?.[3] === 1 && p.m[0] === 0 && p.bone !== 'head' && (p.color >> 16 & 255) > 1.25 * Math.max(p.color >> 8 & 255, p.color & 255)));

test('gore à 0 : aucune plaie taillée ni peinte, mêmes os, même taille', () => {
  let removed = 0;
  for (const id of ids) for (let v = 0; v < ROSTER[id].n; v++) {
    const full = make(id, v, false), clean = make(id, v, true); assert.equal(wet(clean).length, 0, `${id}.${v}`); removed += wet(full).length; assert.deepEqual(clean.J, full.J, `${id}.${v} os`);
    const a = full.geometry(2), b = clean.geometry(2); a.computeBoundingBox(); b.computeBoundingBox(); assert.ok(finite([...b.attributes.position.array]), id); assert.ok(Math.abs(a.boundingBox.max.y - b.boundingBox.max.y) < full.h * 0.06, `${id}.${v} hauteur`);
  }
  assert.ok(removed > 50, `plaies retirées : ${removed}`);
});
test('changer le gore en partie échange les corps présents, sans les perdre', () => {
  const h = new Horde(new T.Scene(), fx, 1), f = foe('Z027'); h.spawn(f); h.update(0.016, 0.1); const e = h.live.get(f.uid); assert.equal(e.s.m.clean, false);
  h.gore = false; h.update(0.016, 0.2); assert.equal(h.live.get(f.uid), e); assert.equal(e.s.m.clean, true); assert.equal(e.mesh.geometry, e.s.geometry);
  h.gore = true; h.update(0.016, 0.3); assert.equal(e.s.m.clean, false); h.dispose(); taste.clean = false;
});
