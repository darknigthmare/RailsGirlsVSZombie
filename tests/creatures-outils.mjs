// Outils communs des tests de corps : maillages légers, faux effets, faux infectés.
import * as T from 'three';
import assert from 'node:assert/strict';
import { ROSTER } from '../src/render/creatures/roster.js';
import { SHAPES } from '../src/sim/shapes.js';

export const ids = Array.from({ length: 80 }, (_, i) => 'Z' + String(i + 1).padStart(3, '0'));
// Le niveau lointain suffit ici : mêmes os, mêmes pièces, dix fois moins de points.
for (const S of Object.values(ROSTER)) for (const k of ['make', 'plain']) if (S[k]) { const make = S[k], done = new Map(); S[k] = v => { if (!done.has(v)) { const m = make.call(S, v), slices = m.slices.bind(m), own = l => { const g = slices(l); let r = g.next(); while (!r.done) r = g.next(); return r.value; }, kept = {}; m.fine = () => own(0); m.geometry = (l = 0) => (kept[l > 0] ??= own(l ? 1 : 2)); m.slices = function* (l) { return m.geometry(l); }; done.set(v, m); } return done.get(v); }; }
export const { Horde, species } = await import('../src/render/infected.js');
export const fx = new Proxy({ hot: {}, soft: {} }, { get: (o, k) => o[k] ?? (() => {}) }); export const finite = a => a.every(Number.isFinite);
export const foe = (id, more = {}) => ({ ...SHAPES[id], id, uid: Math.random(), x: 0, y: 0, z: 0, hp: 1, max: 1, side: 1, heading: 0.3, state: 'walk', t: 0.5, stage: 0, slow: 0, spit: 0, stun: 0, marks: {}, tags: [], age: 0, seed: 0.4, ...more });
export const sound = e => { for (const b of e.list) assert.ok(finite([...b.quaternion.toArray(), ...b.position.toArray(), ...b.scale.toArray()]), `${e.id} ${b.name} ${e.foe.state}`); };

export { ROSTER, SHAPES, T, assert };
