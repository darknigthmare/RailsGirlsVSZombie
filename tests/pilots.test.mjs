import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import { bible } from '../src/sim/core.js';
import { Pilot, COSTUMES, HAIR, EXPRESSIONS, POSES, LOOKS, LEVELS, OUTFITS, cacheSize } from '../src/render/pilot.js';
import { STUDIO } from '../src/render/pilots/poses.js';
import { MANNERS, HEROES } from '../src/render/pilots/heroes.js';
import { buildHair } from '../src/render/pilots/hair.js';
import { headGeometry } from '../src/render/pilots/head.js';
import { palette } from '../src/render/pilots/outfit.js';

const heroes = Object.values(bible.heroes), finite = (a, what) => { for (const x of a) if (!Number.isFinite(x)) assert.fail(`${what} : valeur non finie`); };

test('vingt héroïnes adultes, toutes différentes', () => {
  assert.equal(heroes.length, 20); assert.deepEqual(Object.keys(LOOKS).sort(), heroes.map(h => h.name).sort()); const seen = new Set();
  for (const h of heroes) { const l = LOOKS[h.name]; assert.ok(h.age >= 21, h.name); seen.add(JSON.stringify([l.hair, l.iris, l.cut, l.sig])); assert.ok(HAIR[l.cut], h.name); assert.ok(POSES[MANNERS[h.name][0]] && EXPRESSIONS[MANNERS[h.name][1]] && POSES[MANNERS[h.name][2]] && EXPRESSIONS[MANNERS[h.name][3]], h.name); const g = headGeometry(HEROES[h.name].f); finite(g.pos, h.name); finite(g.nor, h.name); }
  assert.equal(seen.size, 20); assert.equal(new Set(heroes.map(h => LOOKS[h.name].sig)).size, 20); assert.equal(new Set(heroes.map(h => MANNERS[h.name][0])).size, 20);
});

test('quatre-vingts coiffures construites et distinctes', () => {
  const ids = Object.keys(bible.hair), seen = new Map(); assert.equal(ids.length, 80);
  for (const id of ids) { assert.ok(HAIR[id], id); for (const hat of [undefined, 1.65]) { const h = buildHair(id, { hat }); for (const k of ['pos', 'nor', 'tan', 'hair', 'tone']) finite(h[k], id); const n = h.pos.length / 3; assert.ok(n > 1500 && h.idx.every(i => i < n), id); assert.ok(h.chains.length <= 16, id); if (!hat) { let y = 0, z = 0, x = 0; for (let i = 0; i < h.pos.length; i += 3) { x += h.pos[i] ** 2; y += h.pos[i + 1]; z += h.pos[i + 2]; } const key = [n, x / n * 1e5, y / n * 1e3, z / n * 1e3].map(Math.round).join(); assert.ok(!seen.has(key), `${id} = ${seen.get(key)}`); seen.set(key, id); } } }
});

test('trois cents recettes propres à chaque costume', () => {
  const ids = Object.keys(bible.costumes); assert.equal(ids.length, 300); assert.deepEqual(Object.keys(COSTUMES), ids); const recipes = new Set(), shapes = new Map();
  for (const id of ids) { const c = COSTUMES[id]; assert.equal(c.name, bible.costumes[id].name); assert.equal(c.colors.length, 6, id); finite(c.colors, id); assert.ok(c.materials.length, id); recipes.add(c.recipe); const shape = c.recipe.replace(/(^|\s)[PSBMFEknwhg](?=\s|$)/g, ''); assert.ok(!shapes.has(shape), `${id} n'est qu'une recoloration de ${shapes.get(shape)}`); shapes.set(shape, id); }
  assert.equal(recipes.size, 300); assert.equal(LEVELS.length, 4);
  const p = palette('C001', 'Ashley', { primary: '#102030', secondary: 0x203040, border: '#304050', metal: '#405060', pattern: '#506070', glow: '#607080' }); assert.deepEqual(p.slice(0, 6), [0x102030, 0x203040, 0x304050, 0x405060, 0x506070, 0x607080]);
});

test('vingt-quatre expressions et cent soixante-dix poses distinctes', () => {
  assert.equal(Object.keys(EXPRESSIONS).length, 24); assert.equal(STUDIO, 170); const seen = new Map();
  for (const [n, { name, group, ...p }] of Object.entries(POSES)) { const k = JSON.stringify(p); assert.ok(!seen.has(k), `${n} = ${seen.get(k)}`); seen.set(k, n); }
});

test('un pilote joue toutes ses poses, puis se libère ; plusieurs coexistent', () => {
  const scene = new T.Scene(), p = new Pilot(scene), q = new Pilot(scene); q.dress('Raven', 'C101', { level: 1, hair: 'HA050' });
  for (const [i, hero] of ['Ashley', 'Freya', 'Bianca'].entries()) { p.dress(hero, Object.keys(OUTFITS)[i], { level: i + 1 }); for (const n of Object.keys(POSES)) { p.pose(n); for (let k = 0; k < 3; k++) p.update(0.2, k * 0.2, { wind: 0.3, idle: true }); for (const b of p.rig.list) { finite(b.quaternion.toArray(), `${hero} ${n} ${b.name}`); finite(b.position.toArray(), `${hero} ${n} ${b.name}`); } } }
  p.pose(null); p.look({ x: 1, y: 2, z: 5 }); p.talk(1); for (const e of [...Object.keys(EXPRESSIONS), null]) { p.expression(e); for (let k = 0; k < 4; k++) p.update(0.05, k * 0.05, { velocity: 4, accel: -9, aimX: 1, aimY: 0.3, firing: true, wind: 1 }); for (const v of p.face.uE.value) finite(v.toArray(), e); }
  for (let w = 0; w <= 4; w++) { p.wear(w); assert.equal(p.st.wear.value, w); } p.wear(); p.damage = 0.5; p.update(0.016, 1, {}); assert.equal(p.st.wear.value, 2);
  p.dress('Ashley', 'C121', { level: 3 }); p.defeat(); assert.equal(p.level, 0); assert.equal(p.posed, 'Défaite'); p.update(0.016, 1, {}); q.update(0.016, 1, { idle: true });
  assert.ok(cacheSize() < 45); p.dispose(); q.dispose(); assert.equal(scene.children.length, 0);
});
