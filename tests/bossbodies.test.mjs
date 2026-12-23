// Annexes et objets de boss : tout ce que les règles peuvent poser a un corps.
import test from 'node:test';
import assert from 'node:assert/strict';
import { BOSS_SPECIES, ANNEX_SPECIES, annexMesh, disposeBosses } from '../src/render/bosses.js';
import { BOSSES } from '../src/sim/bosses/index.js';
import { ANNEXES, PROP_KINDS } from '../src/sim/bosses/shapes.js';
import { ENTRANCES } from '../src/render/bosses/entrances.js';
import { perform, world, dummy, sane } from './bossbodies-kit.mjs';
test('chaque boss et chaque annexe a un corps, une entrée et une mort', () => {
  for (const id of Object.keys(BOSSES)) { assert.ok(BOSS_SPECIES[id], id); assert.ok(ENTRANCES[id], id + ' entrée'); }
  for (const key of Object.keys(ANNEXES)) assert.ok(ANNEX_SPECIES[key] ?? BOSS_SPECIES['X_' + key] ?? BOSS_SPECIES[key], key);
});
for (const id of Object.keys(ANNEX_SPECIES)) test(id, () => { const e = perform(ANNEX_SPECIES[id], id); assert.ok(e.body.tris <= 130000, `${id} ${e.body.tris}`); });
test('champs propres aux annexes', () => {
  const try1 = (id, set) => { const w = world(), s = ANNEX_SPECIES[id], e = s.make(w, dummy(id, set)); for (let i = 0; i < 12; i++) s.pose(e, 0.1, i * 0.1, w); sane(e, id + JSON.stringify(set)); e.free(); };
  for (const [id, sets] of Object.entries({ X_officier: [{ plate: 1 }, { spotter: true }, { attack: { t: 1 } }], X_survivant: [{ flee: true }, { dive: 1 }], X_hote: [{ freed: true }, { attack: 1 }], X_cocon: [{ freed: true }], X_tourelle: [{ freed: true }], X_drone: [0, 1, 2].map(code => ({ code, lit: true })), X_oeuf: [{ ripe: 1 }], X_morceau: [1, 2, 3].map(quarter => ({ quarter, lag: true })), X_chien: [{ fallen: 1 }], X_essaim: [{ hp: 0.1 }] })) for (const s of sets) try1(id, s);
});
test('les douze objets de boss', () => {
  for (const kind of Object.keys(PROP_KINDS)) { const m = annexMesh(kind); assert.ok(m, kind); for (let i = 0; i < 6; i++) m.update({ x: i, z: 1, hp: 5 - i, max: 5, code: i % 3, falling: i / 5, module: ['modGun', 'modRocket', 'modMortar'][i % 3] }, 0.1, i); m.object.updateMatrixWorld(true); m.object.traverse(o => { for (const v of o.matrixWorld.elements) assert.ok(Number.isFinite(v), kind); }); m.dispose(); }
  assert.equal(annexMesh('inconnu'), null);
});
test('libération complète', () => { disposeBosses(); for (const s of Object.values(BOSS_SPECIES)) assert.equal(s.def.body, null); });
