// Corps des 80 infectés : chaque fiche se construit, bouge dans tous les états, meurt, se démembre, sans NaN ni erreur.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import { ROSTER } from '../src/render/creatures/roster.js';
import { SHAPES } from '../src/sim/shapes.js';

const ids = Array.from({ length: 80 }, (_, i) => 'Z' + String(i + 1).padStart(3, '0'));
// Le niveau lointain suffit ici : mêmes os, mêmes pièces, dix fois moins de points.
for (const S of Object.values(ROSTER)) for (const k of ['make', 'plain']) if (S[k]) { const make = S[k], done = new Map(); S[k] = v => { if (!done.has(v)) { const m = make.call(S, v), own = m.geometry.bind(m), kept = {}; m.fine = () => own(0); m.geometry = (l = 0) => (kept[l > 0] ??= own(l ? 1 : 2)); done.set(v, m); } return done.get(v); }; }
const { Horde, species } = await import('../src/render/infected.js');
const fx = new Proxy({ hot: {}, soft: {} }, { get: (o, k) => o[k] ?? (() => {}) }), finite = a => a.every(Number.isFinite);
const foe = (id, more = {}) => ({ ...SHAPES[id], id, uid: Math.random(), x: 0, y: 0, z: 0, hp: 1, max: 1, side: 1, heading: 0.3, state: 'walk', t: 0.5, stage: 0, slow: 0, spit: 0, stun: 0, marks: {}, tags: [], age: 0, seed: 0.4, ...more });
const sound = e => { for (const b of e.list) assert.ok(finite([...b.quaternion.toArray(), ...b.position.toArray(), ...b.scale.toArray()]), `${e.id} ${b.name} ${e.foe.state}`); };

test('les 80 fiches existent, avec une fiche de taille', () => { for (const id of ids) { assert.ok(ROSTER[id], id); assert.ok(SHAPES[id]?.h > 0, id); } });
test('chaque variante donne un corps complet, à la bonne taille et sans violet', () => {
  for (const id of ids) for (let v = 0; v < ROSTER[id].n; v++) {
    const m = ROSTER[id].make(v), g = m.geometry(2), a = g.attributes; assert.ok(g.index.count > 900, `${id}.${v} trop simple`); for (const k in a) assert.ok(finite([...a[k].array]), `${id}.${v} ${k}`); assert.ok(Math.max(...a.skinIndex.array) < Object.keys(m.J).length, id);
    g.computeBoundingBox(); const h = g.boundingBox.max.y / m.h; assert.ok(h > 0.35 && h < 1.75, `${id}.${v} hauteur ${h.toFixed(2)}`);
  }
});
test('les silhouettes diffèrent : aucune espèce ne partage ses points avec une autre', () => { const seen = new Map(); for (const id of ids) { const g = ROSTER[id].make(0).geometry(2), key = g.attributes.position.count + ':' + g.boundingBox.max.toArray().map(v => v.toFixed(3)); assert.ok(!seen.has(key), `${id} = ${seen.get(key)}`); seen.set(key, id); } });
test('quelques corps au niveau le plus fin', () => { for (const id of ['Z001', 'Z027', 'Z034', 'Z045', 'Z063', 'Z080']) { const m = ROSTER[id].make(0), g = m.fine(); assert.ok(g.index.count / 3 < 90000, id); assert.ok(finite([...g.attributes.position.array]), id); assert.ok(g.attributes.aWear, id); } });

const STATES = ['walk', 'windup', 'leap', 'burrow', 'fly', 'dive', 'climb', 'cling', 'perch', 'descend', 'sleep', 'rise', 'disguise', 'swim', 'charge', 'gallop', 'stuck', 'brace', 'eat', 'drink', 'bind', 'still', 'blink', 'sand', 'spin', 'husk', 'fallen', 'sway'];
const ACTS = ['mount', 'scream', 'wake', 'radio', 'baton', 'dash', 'axe', 'vial', 'revive', 'yank', 'leap', 'bind', 'erupt', 'reveal', 'pounce', 'bite', 'dive', 'latch', 'charge', 'maul', 'gallop', 'surge', 'web', 'discharge', 'spray', 'fuse', 'jam', 'stomp', 'absorb', 'adapt', 'crush', 'emerge', 'rustle', 'rocks', 'mutate', 'claw', 'grab', 'howl', 'smash', 'order', 'bash', 'rend', 'ambush', 'uproot', 'spawnlings', 'command', 'spores', 'spit'];
test('tous les états, signaux, mutations et réglages bougent chaque espèce sans erreur', () => {
  const h = new Horde(new T.Scene(), fx, 1); for (const id of ids) {
    const f = foe(id), e = h.spawn(f); h.update(0.016, 0.1); let t = 0.2; const run = o => { Object.assign(f, o); f.x += 0.02; h.update(0.033, t += 0.033); sound(e); };
    for (const state of STATES) run({ state, act: undefined, y: ['burrow', 'swim'].includes(state) ? -1 : 0 }); for (const kind of ACTS) run({ state: 'windup', y: 0, act: { kind, seconds: 0.8, left: 0.2 } });
    run({ state: 'walk', act: undefined, attack: true }); run({ crawl: true }); run({ crawl: false, lostArm: true, attack: false }); run({ stun: 1, slow: 1 }); run({ stun: 0, slow: 0, burn: 1 }); run({ burn: 0, hidden: true }); run({ hidden: false, fade: 0.5 });
    for (let i = 1; i <= 8; i++) run({ mutation: 'MUT0' + i }); h.flinch(f, { x: 1, z: -0.4 }, 'head', { x: 0.1, y: 1.6, z: 0.1 }); for (let i = 0; i < 6; i++) run({}); h.sever(f, 'arm', { x: 1, z: 0 }); h.clear();
  } h.dispose();
});
test('chaque espèce tombe dans toutes ses morts, gore normal ou réduit', async () => {
  const { DEATHS } = await import('../src/render/creatures/anim.js'); for (const id of ids) { const S = ROSTER[id]; assert.ok((S.deaths ?? DEATHS[S.kind] ?? DEATHS.human).length >= 3 || S.death, `${id} : moins de trois morts`); }
  for (const gore of [true, false]) { const h = new Horde(new T.Scene(), fx, 1); h.gore = gore; for (const id of ids) for (let i = 0; i < 3; i++) { const f = foe(id, { seed: i / 3 }); h.spawn(f); h.update(0.016, 0.1); const e = h.live.get(f.uid); h.die(f, { x: 0.4, z: -1 }, ['torso', 'head', 'leg'][i], i === 2); for (let k = 0; k < 10; k++) h.update(0.15, k); sound(e); h.clear(); } h.dispose(); }
});
test('formes simplifiées pour les phobies, et trois niveaux de détail', () => {
  const h = new Horde(new T.Scene(), fx, 1); Object.assign(h.phobia, { insects: true, rats: true }); const kinds = new Set(); for (const id of ids) if (ROSTER[id].phobia) { kinds.add(ROSTER[id].phobia); assert.ok(ROSTER[id].plain, id); const f = foe(id); h.spawn(f); h.update(0.016, 0.1); assert.ok(h.live.get(f.uid).plain, id); } assert.deepEqual([...kinds].sort(), ['insects', 'rats']); h.dispose();
  for (const id of ['Z001', 'Z031']) for (const l of [0, 1, 2]) assert.ok(species(id, 0, l).geometry.index.count > 0);
});
