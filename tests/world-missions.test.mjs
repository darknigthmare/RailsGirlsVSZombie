// Les six types de missions secondaires de MODE002, joués, réglés par goal, et perdus quand on ne fait rien.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Siege, bible } from '../src/sim/siege.js';
import { play } from '../tools/balance/robot.mjs';
import { MISSION_TYPES } from '../src/sim/modes/index.js';

const mission = (type, goal = {}, more = {}) => ({ mode: 'MODE002', crisis: 'I', mission: { id: 'essai', type, map: 'M004', goal, ...more } });
test('les six types de la page 08, et eux seuls', () => assert.deepEqual(Object.keys(MISSION_TYPES).sort(), ['Défense', 'Personnelles', 'Recherche', 'Reconnaissance', 'Récupération', 'Sauvetage']));
for (const type of Object.keys(MISSION_TYPES)) test(`${type} : jouée sur plusieurs cartes, gagnée par un bon tireur`, () => {
  let wins = 0; for (const [i, map] of ['M001', 'M006', 'M012', 'M019'].entries()) { const s = play({ seed: i + 1, ...mission(type, {}, { map }) }); assert.ok(!s.stuck, map); assert.ok(s.result.score >= 0 && s.result.text); wins += s.phase === 'victory'; } assert.ok(wins >= 3, `${wins} sur 4`);
});
test('sans rien faire, chaque mission est perdue', () => { for (const type of Object.keys(MISSION_TYPES)) assert.equal(play({ seed: 1, ...mission(type) }, { skill: 'passif' }).phase, 'defeat', type); });
test('goal règle nombre, durée, jours, réseau et boss ; hero impose la pilote', () => {
  const s = new Siege(mission('Récupération', { count: 7, days: 2, seconds: 100 }, { hero: 'Raven' })); assert.equal(s.task.goal, 7); assert.equal(s.lastDay, 2); assert.deepEqual(s.rules.days, [50, 50]); assert.equal(s.hero, 'Raven'); assert.equal(new Siege(mission('Défense', { gens: 3 })).gens.length, 3); assert.equal(new Siege(mission('Défense')).gens.length, 1);
  const b = play({ seed: 1, ...mission('Récupération', { boss: 'B003', count: 2, days: 2 }) }); assert.deepEqual(b.slain ?? [b.boss?.id], ['B003']); assert.ok(bible.bosses.B003);
});
