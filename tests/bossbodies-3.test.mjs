// Corps des boss, partie 3 sur 3 : chaque corps joue tous ses états, ses phases, son entrée et sa mort, sans valeur invalide, sous 250 000 triangles.
import test from 'node:test';
import assert from 'node:assert/strict';
import { BOSS_SPECIES } from '../src/render/bosses.js';
import { perform } from './bossbodies-kit.mjs';
const ids = Object.keys(BOSS_SPECIES).filter(id => !id.startsWith('X_')).filter((_, i) => i % 3 === 2);
for (const id of ids) test(id, () => {
  const s = BOSS_SPECIES[id], e = perform(s, id); assert.ok(e.body.tris > 40000 && e.body.tris <= 250000, `${id} : ${e.body.tris} triangles`); let draws = 0; e.holder.traverse(o => { if (o.isMesh) draws++; }); assert.ok(draws <= 25, `${id} : ${draws} appels`);
  s.dispose(); assert.equal(s.def.body, null);
});
