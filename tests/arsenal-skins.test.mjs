// Skins d'arme et armes alternatives : données complètes, pièces posées partout, aucune couleur réservée, effets appelables.
import test from 'node:test';
import assert from 'node:assert/strict';
import { SKINS, SKIN_FAMILIES, skinFits } from '../src/meta/skins.js';
import { PAINTS, LIVERIES } from '../src/meta/paints.js';
import { MATTER } from '../src/render/machines/skinmats.js';
import { SKIN_SHAPES } from '../src/render/machines/skins.js';
import { WEAPON_MODELS, weaponPlan, weaponPaint } from '../src/render/machines/weapons.js';
import { AFTER, FLIES, FLIGHT, SHOTS, TONE, alternate } from '../src/render/fx/alternates.js';
import { WEAPON } from '../src/render/fx/styles.js';
import { SHOT, FLYING, flyingKind } from '../src/render/fx/shots.js';

const ALT = Array.from({ length: 20 }, (_, i) => 'W' + (101 + i)), rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255), violet = ([r, g, b]) => b > 0.5 && r > 0.35 && g < Math.min(r, b) * 0.75 && r < b * 1.05;
const triangles = plan => { let n = 0; const seen = new Set(), walk = o => { if (!o || typeof o !== 'object' || seen.has(o)) return; seen.add(o); if (o.isBufferGeometry) { n += (o.index?.count ?? o.attributes.position.count) / 3; for (const v of o.attributes.position.array) assert.ok(Number.isFinite(v)); return; } for (const v of o instanceof Map ? o.values() : Object.values(o)) walk(v); }; walk(plan); return n; };

test('quarante skins, dix familles de quatre formes, données complètes et sans violet', () => {
  assert.equal(SKINS.length, 40); assert.equal(new Set(SKINS.map(s => s.name)).size, 40); assert.deepEqual(Object.keys(SKIN_FAMILIES), Object.keys(MATTER)); assert.deepEqual(SKIN_SHAPES, Object.keys(MATTER));
  const taken = new Set([...PAINTS, ...LIVERIES].map(p => p.id)); for (const s of SKINS) { assert.ok(!taken.has(s.id), s.id); assert.ok(MATTER[s.matter], s.id); assert.equal(s.colors.length, 4); assert.equal(s.metals.length, 2); for (const c of [...s.colors, ...s.metals]) { assert.match(c, /^#[0-9a-f]{6}$/); assert.ok(!violet(rgb(c)), `${s.id} : ${c}`); } assert.ok(!violet(s.tracer.map(v => v / 4)), `${s.id} : traceur`); assert.ok(Math.max(...s.tracer) > 2.5, `${s.id} : traceur terne`); assert.ok(s.text && Number.isInteger(s.casing) && s.spark, s.id); }
  for (const f of Object.keys(MATTER)) assert.deepEqual(SKINS.filter(s => s.matter === f).map(s => s.shape), [0, 1, 2, 3], f);
});
test('chaque skin se pose sur chaque arme compatible, évoluée ou non, dans un budget borné', () => {
  const guns = Object.keys(WEAPON_MODELS), fit = guns.filter(skinFits); assert.equal(fit.length, 79); assert.deepEqual(guns.filter(id => !skinFits(id)), ['W060', 'S001', 'S002', 'S003', 'S004']);
  fit.forEach((id, i) => { const bare = triangles(weaponPlan(id)); for (let k = 0; k < 4; k++) { const s = SKINS[(i * 4 + k * 11) % 40], n = triangles(weaponPlan(id, null, s.id)); assert.ok(n > bare + 200 && n < bare + 16000, `${id} ${s.id} : ${n - bare}`); } });
  for (const s of SKINS) { const evo = triangles(weaponPlan('W001', 'W001-E01')); assert.ok(triangles(weaponPlan('W001', 'W001-E01', s.id)) > evo + 200, s.id); }
  assert.equal(weaponPlan('W060', null, 'SK01'), weaponPlan('W060')); assert.equal(weaponPaint('W060', 'SK01').skin, undefined); assert.equal(weaponPaint('W001', 'SK01').skin, 'dragon');
});
test('les vingt alternatives ont chacune une nature de tir à elles, connue du moteur', () => {
  const shapes = ALT.map(id => WEAPON[id].shape); assert.equal(new Set(shapes).size, 20); for (const id of ALT) { assert.ok(WEAPON_MODELS[id], id); assert.ok(SHOT[WEAPON[id].shape], id); assert.ok(!violet(TONE[id].map(v => v / 4)), id); } assert.equal(Object.keys(SHOTS).length, 20);
  for (const [id, kind] of Object.entries(FLIES)) { assert.ok(FLYING[kind], kind); assert.equal(flyingKind({ weapon: id, kind: 'x' }), kind); assert.ok(FLYING[kind].make().children.length > 0); } assert.equal(flyingKind({ kind: 'prismCrystal' }), 'prismCrystal'); assert.equal(Object.keys(FLIGHT).length, 12);
});
test('toutes les suites d’alternatives s’exécutent avec le minimum, et un genre inconnu ne fait rien', () => {
  const calls = [], any = name => (...a) => { for (const v of a) if (typeof v === 'number') assert.ok(Number.isFinite(v), name); calls.push(name); return {}; }; const fx = new Proxy({ scale: 1, floor: () => 0, after: (s, f) => f(), lines: { add: o => { for (const k of ['a', 'b']) for (const v of ['x', 'y', 'z']) assert.ok(Number.isFinite(o[k][v]), `ligne ${k}.${v}`); calls.push('line'); } }, volumes: { show: any('volume') }, areas: { add: any('zone') }, debris: { burst: any('débris') } }, { get: (o, k) => o[k] ?? (k === 'home' ? undefined : any(String(k))) });
  for (const kind of Object.keys(AFTER)) { calls.length = 0; assert.ok(alternate(fx, { kind, x: 1, y: 1, z: -5, to: { x: 2, y: 1, z: -8 }, list: [{ x: 3, y: 1, z: -8 }] }), kind); assert.ok(calls.length, `${kind} ne montre rien`); assert.ok(alternate(fx, { kind, foe: { x: 0, y: 0, z: -4, h: 1.7 } }), kind); }
  calls.length = 0; assert.equal(alternate(fx, { kind: 'rien', x: 0, y: 0, z: 0 }), false); assert.equal(calls.length, 0);
});
