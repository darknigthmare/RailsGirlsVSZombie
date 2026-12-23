// Les 80 infectés dans toutes leurs morts, gore normal ou réduit.
import test from 'node:test';
import { ids, Horde, species, fx, finite, foe, sound, ROSTER, SHAPES, T, assert } from './creatures-outils.mjs';

test('chaque espèce tombe dans toutes ses morts, gore normal ou réduit', async () => {
  const { DEATHS } = await import('../src/render/creatures/anim.js'); for (const id of ids) { const S = ROSTER[id]; assert.ok((S.deaths ?? DEATHS[S.kind] ?? DEATHS.human).length >= 3 || S.death, `${id} : moins de trois morts`); }
  for (const gore of [true, false]) { const h = new Horde(new T.Scene(), fx, 1); h.gore = gore; for (const id of ids) for (let i = 0; i < (gore ? 3 : 1); i++) { const f = foe(id, { seed: i / 3 }); h.spawn(f); h.update(0.016, 0.1); const e = h.live.get(f.uid); h.die(f, { x: 0.4, z: -1 }, ['torso', 'head', 'leg'][i], i === 2); for (let k = 0; k < 7; k++) h.update(0.2, k); sound(e); h.clear(); } h.dispose(); }
});
