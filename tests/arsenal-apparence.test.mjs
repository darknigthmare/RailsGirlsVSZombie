// Apparence de l'arsenal : chaque choix du joueur (évolution, peinture, livrée, support, poste, drone) a une forme à lui.
import test from 'node:test';
import assert from 'node:assert/strict';
import { WEAPON_MODELS, weaponPlan, EVOLUTION_LOOKS } from '../src/render/machines/weapons.js';
import { PLATFORM_MODELS, platformPlan, liveryOf } from '../src/render/machines/platforms.js';
import { paintOf, patternIndex, PATTERNS } from '../src/render/machines/mats.js';
import { SUPPORT_MODELS, supportPlan } from '../src/render/machines/supports.js';
import { POSTS, POST_OF, postPlan } from '../src/render/machines/posts.js';
import { DRONE_MODELS, droneKind } from '../src/render/machines/drones.js';
import { bodyOf } from '../src/render/fx/impacts.js';
import { Fx } from '../src/render/fx.js';
import { PAINTS, LIVERIES } from '../src/meta/paints.js';

const triangles = plan => { let n = 0; const seen = new Set(), walk = o => { if (!o || typeof o !== 'object' || seen.has(o)) return; seen.add(o); if (o.isBufferGeometry) { n += (o.index?.count ?? o.attributes.position.count) / 3; for (const v of o.attributes.position.array) if (!Number.isFinite(v)) throw new Error('sommet invalide'); return; } if (ArrayBuffer.isView(o)) return; for (const v of o instanceof Map ? o.values() : Object.values(o)) walk(v); }; walk(plan); return n; };
const violet = c => { const n = parseInt(c, 16), r = n >> 16, g = n >> 8 & 255, b = n & 255; return b > 140 && r > 90 && g < Math.min(r, b) * 0.75 && r < b * 1.05; };

test('les 84 armes et leurs 240 évolutions se construisent, chacune avec sa silhouette', () => {
  assert.equal(Object.keys(WEAPON_MODELS).length, 84); assert.equal(Object.keys(EVOLUTION_LOOKS).length, 240);
  for (const id of Object.keys(WEAPON_MODELS)) {
    const bare = triangles(weaponPlan(id)); assert.ok(bare > 1500 && bare < 60000, `${id} : ${bare} triangles`);
    if (id[0] !== 'W') continue; const seen = new Set();
    for (const e of [1, 2, 3]) { const key = `${id}-E0${e}`, look = EVOLUTION_LOOKS[key], n = triangles(weaponPlan(id, key)); assert.ok(n > bare + 100, `${key} n'ajoute rien`); assert.ok(!violet(look.glow), `${key} brille en violet`); seen.add(JSON.stringify(look.parts)); }
    assert.equal(seen.size, 3, `${id} : trois évolutions de même forme`);
  }
});
test('les 340 peintures ont un motif et une finition que le moteur sait dessiner', () => {
  assert.equal(PAINTS.length, 340);
  for (const p of PAINTS) { const q = paintOf({ base: 1, accent: 2 }, p.id); assert.equal(q.base, p.colors[0], p.id); assert.ok(p.pattern === 'uni' || patternIndex(p.pattern) > 0, `${p.id} : motif ${p.pattern} inconnu`); assert.ok(['mat', 'satin', 'brillant', 'chrome', 'nacre'].includes(p.finish), `${p.id} : ${p.finish}`); assert.ok(patternIndex(p.pattern) < PATTERNS.length); }
});
test('les onze livrées du catalogue posent leurs ornements', () => {
  assert.equal(LIVERIES.length, 11); const plain = triangles(platformPlan('T001').plan);
  for (const l of LIVERIES) { assert.equal(typeof liveryOf(l.id)?.add, 'function', l.id); assert.ok(triangles(platformPlan('T001', l.id).plan) > plain + 100, l.id); }
});
test('chaque plateforme a un poste de pilotage et une place libre pour son module', () => {
  assert.equal(Object.keys(POSTS).length, 10); for (const id of Object.keys(POSTS)) { const n = triangles(postPlan(id)); assert.ok(n > 300 && n < 9000, `${id} : ${n}`); }
  assert.deepEqual(Object.keys(POST_OF), Object.keys(PLATFORM_MODELS)); assert.equal(new Set(Object.values(POST_OF)).size, 10);
  for (const id of Object.keys(PLATFORM_MODELS)) { const { plan } = platformPlan(id), [x, y, z] = plan.rear, n = triangles(plan); assert.ok(n > 6000 && n < 90000, `${id} : ${n} triangles`); assert.ok(y > 0.6 && y < 1.4, `${id} : module à ${y}`); assert.ok(Math.hypot(x, z + 0.1) > 1.2, `${id} : module dans les jambes de la pilote`); }
  assert.deepEqual(Object.keys(SUPPORT_MODELS), ['repair', 'cooling', 'shield']); for (const id in SUPPORT_MODELS) assert.ok(triangles(supportPlan(id)) > 300, id);
});
test('un drone de la partie n’emprunte jamais la forme d’un autre métier', () => {
  const kinds = ['gun', 'repair', 'medical', 'harvest', 'neon', 'falcon', 'guard']; for (const k of kinds) assert.ok(DRONE_MODELS[droneKind(k)], k); assert.equal(new Set(kinds.map(droneKind)).size, kinds.length, kinds.map(droneKind).join());
});
test('un seul Clone saigne : ses copies fument', () => { assert.equal(bodyOf({ name: 'Clone' }), 'flesh'); assert.equal(bodyOf({ name: 'Clone', decoy: true }), 'spectre'); });
test('gore à 0 : aucune tache de sang au sol, quel que soit l’appel ; la suie et l’acide restent', () => {
  const seen = [], fx = { level: 0, floor: () => 0, decals: { add: k => seen.push(k) } }, stain = (...a) => Fx.prototype.stain.call(fx, ...a);
  stain(0, 0, 1); assert.deepEqual(seen, []); stain(0, 0, 1, [0.02, 0.02, 0.02]); stain(0, 0, 1, [0.1, 0.3, 0.02]); fx.level = 1; stain(0, 0, 1); assert.deepEqual(seen, ['soot', 'acid', 'blood']);
});
