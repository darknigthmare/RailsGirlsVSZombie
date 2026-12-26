// Les 200 cartes : chacune est prise au rang maximal et son effet propre est mesuré.
import test from 'node:test';
import assert from 'node:assert/strict';
import { bible } from '../src/sim/core.js';
import { CARDS, cardById } from '../src/sim/cards.js';
import { STEP, aim, endDay, field, finite, give, run } from './build-kit.mjs';
import { CHECKS } from './build-cards-mesures.mjs';

test('chaque carte du catalogue a un effet réel, mesuré', () => {
  assert.equal(CARDS.length, 200); const wrong = [];
  for (const c of CARDS) { assert.ok(CHECKS[c.id], `${c.id} sans vérification`); let ok; try { ok = CHECKS[c.id](c.id); } catch (e) { ok = false; wrong.push(`${c.id} ${c.name} : ${e.message}`); continue; } if (!ok) wrong.push(`${c.id} ${c.name} : ${c.text}`); }
  assert.deepEqual(wrong, []); assert.deepEqual(Object.keys(bible.cards), CARDS.map(c => c.id));
});
test('chaque carte traverse un combat agité et une boutique sans valeur absurde', () => {
  for (const c of CARDS) {
    const s = field({ partner: 'Raven', weapon: 'W017' }, c.id); s.energy = s.duo = 100; s.gens[1].hp = 20;
    ['Z001', 'Z002', 'Z021', 'Z022', 'Z071', 'Z041', 'Z013'].forEach((id, i) => s.spawn(id, i * 3 - 9, -14 - i, { mutation: i === 2 ? 'MUT04' : undefined }));
    run(s, 6, (g, t) => { const f = g.foes[0]; return { move: Math.sin(t * 2) > 0 ? 1 : -1, fire: true, aim: f && aim(g, f), skill: true, ultimate: true, duo: true, dash: t % 2 < STEP, defend: t % 1 < STEP, reload: t % 3 < STEP, ground: { x: 0, z: -14 } }; });
    s.disableGen(s.gens[0], 1); endDay(s); assert.ok(finite(s), c.id); assert.equal(s.phase, 'shop', c.id);
  }
});
