import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import { RESIDENTS } from '../src/data/elysium/residents.js';
import { ROOMS } from '../src/data/elysium/index.js';
import { mould } from '../src/ui/elysium/baker.js';
import { DOING, POSE, HOLDS, Figure, ARCHETYPES, lookOf } from '../src/ui/elysium/figures.js';
import { ACTS } from '../src/ui/elysium/plans.js';
import { lightSet } from '../src/ui/elysium/matter.js';
import { Contact } from '../src/ui/elysium/shade.js';

const moulds = Object.fromEntries(ROOMS.map(r => [r.id, mould({ kind: 'room', id: r.id, open: true, rays: 1, seed: 3 })]));
test('chaque activité existe, et chaque place dit une attitude connue', () => {
  for (const [id, kinds] of Object.entries(DOING)) { assert.ok(moulds[id], id); for (const list of Object.values(kinds)) for (const p of list) assert.ok(POSE[p], `${id} ${p}`); } for (const p of Object.keys(HOLDS)) assert.ok(POSE[p], p);
  for (const [id, d] of Object.entries(moulds)) for (const s of d.spots) assert.ok(POSE[s.act ?? s.pose], `${id} ${s.act ?? s.pose}`);
});
test('les 36 salles ont chacune leur activité, et la place qui dit le métier se remplit d’abord', () => {
  assert.equal(Object.keys(DOING).length, 36); for (const [id, list] of Object.entries(ACTS)) { const s = moulds[id].spots; assert.equal(s.filter(q => q.act).length, list.length, id); assert.ok(s.some(q => q.star), id); s.forEach((q, i) => assert.equal(q.act.startsWith('sit'), q.pose === 'sit', `${id} ${i} ${q.act}`)); }
});
test('de près, quinze coupes cousues, aucune plus lourde que 70 000 triangles, manches et mains à la même place', () => {
  const cuts = new Set(); for (const r of RESIDENTS) { const l = lookOf(r), f = new Figure(r.name, l, lightSet(), true), g = f.mesh.geometry, P = g.attributes.position, S = g.attributes.skinIndex, W = g.attributes.skinWeight; cuts.add(l.cut); assert.ok(P.array.every(Number.isFinite), r.name); assert.ok(g.index.count / 3 < 70000, `${r.name} ${g.index.count / 3}`); for (let i = 0; i < P.count; i += 97) assert.ok(Math.abs(W.getX(i) + W.getY(i) + W.getZ(i) + W.getW(i) - 1) < 0.02, `${r.name} ${i}`); assert.equal(S.count, P.count); f.dispose(); } assert.ok(cuts.size >= 14, [...cuts].join());
});
test('budget : trois lampes au plus par salle, et 45 000 triangles', () => { for (const [id, d] of Object.entries(moulds)) { assert.ok(d.lamps.filter(l => l.power).length <= 3, `${id} lampes`); assert.ok(d.I.length / 3 < 45000, `${id} ${d.I.length / 3}`); } });
test('un pied touche le sol debout, l’objet de l’activité vient en main et repart', () => {
  const f = new Figure('civil3', ARCHETYPES[3], lightSet()), foot = new T.Vector3(), bare = f.mesh.geometry, spot = { x: 0, y: 0, z: 0, ry: 0, pose: 'stand' };
  for (const act of ['shift', 'pocket', 'drink', 'serve', 'wipe', 'repair', 'bend', 'type', 'aim', 'elbows', 'read', 'knock', 'carry', 'sweep', 'preen', 'browse', 'tryon', 'sell', 'cut', 'dab', 'model', 'shoot', 'panel', 'spike', 'fold', 'breathe', 'towel', 'dip', 'squat', 'punch', 'lift', 'clap', 'cheer', 'sing', 'mix', 'party', 'sway', 'admire', 'point']) {
    f.place({ x: 0, y: 0 }, { ...spot, act }, f.mat.uniforms, 'Q01'); f.update(0.1, 0, 0); f.mesh.updateMatrixWorld(true); const low = Math.min(...[f.b.footL, f.b.footR].map(b => foot.setFromMatrixPosition(b.matrixWorld).y)) / f.scale;
    assert.ok(low > 0.02 && low < 0.14, `${act} : cheville à ${low.toFixed(3)} m`); assert.equal(f.mesh.geometry !== bare, act in HOLDS, act);
  } f.dispose();
});
test('ombre de contact : une seule maille, remise à zéro à chaque image', () => { const s = new T.Scene(), c = new Contact(s); for (let i = 0; i < 2; i++) { c.begin(); for (let j = 0; j < 90; j++) c.add(j, 0, 0, { x: 0, y: 3, z: 0 }, j % 2); c.end(); } assert.equal(s.children.length, 1); assert.equal(c.mesh.count, 72); c.dispose(); assert.equal(s.children.length, 0); });
