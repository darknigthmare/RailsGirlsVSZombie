// Le robot qui mesure la difficulté doit jouer comme une personne : dépenser, et tenir l'ordre des mains du chapitre 02 (D242, D243).
import test from 'node:test';
import assert from 'node:assert/strict';
import { Siege } from '../src/sim/siege.js';
import { Robot, SKILLS, play } from '../tools/balance/robot.mjs';
import { profiles } from '../tools/bible/simulate.mjs';

test('grille pleine et prévision trop basse : le robot achète des modules au lieu de garder ses crédits', () => {
  const s = new Siege({ seed: 1, crisis: '0' }), r = new Robot(s, 'regulier'); s.phase = 'shop'; s.day = 5; s.charge = 40; s.credits = 1e5; for (const slot of s.freeSlots()) assert.ok(s.build('GEN01', slot)); s.credits = 1500; assert.equal(s.freeSlots().length, 0); assert.ok(s.forecast() < 104);
  r.spend(); assert.ok(s.modules.power + s.modules.cooling >= 3, JSON.stringify(s.modules)); for (const kind of ['power', 'cooling']) { const price = s.modulePrice(kind); assert.ok(price === null || price > s.credits, `${s.credits} crédits gardés, ${kind} à ${price}`); }
});
test('un générateur perdu passe avant les modules', () => {
  const s = new Siege({ seed: 1, crisis: '0' }), r = new Robot(s, 'regulier'); s.phase = 'shop'; s.day = 6; s.charge = 40; for (const g of s.gens) g.hp = g === s.gens[0] ? g.max : 0; s.credits = 390;
  r.spend(); assert.equal(s.modules.power + s.modules.cooling, 0); assert.ok(s.credits > 300);
});
test('les mains du robot suivent l’ordre du modèle de la bible', () => {
  const { debutant: d, regulier: r, bon: b } = SKILLS; assert.ok(d.error > r.error && r.error > b.error); assert.ok(d.wait > r.wait && r.wait > b.wait); assert.ok(d.head < r.head && r.head < b.head);
  for (const id of ['debutant', 'regulier']) { assert.equal(SKILLS[id].wait, profiles[id].acquire); assert.equal(SKILLS[id].head, profiles[id].head); }
});
test('seule en Crise 0, une joueuse régulière gagne', () => { for (const seed of [1, 2, 3]) { const s = play({ seed, crisis: '0' }, { skill: 'regulier' }); assert.equal(s.phase, 'victory', `graine ${seed} : ${s.reason}, jour ${s.day}`); } });
