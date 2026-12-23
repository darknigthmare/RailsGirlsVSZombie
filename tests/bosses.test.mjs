import test from 'node:test';
import assert from 'node:assert/strict';
import { Siege, STEP, SHAPES } from '../src/sim/siege.js';
import { BOSSES, bossHp } from '../src/sim/bosses/index.js';
import { BOSS_SHAPES, ANNEXES, PROP_KINDS } from '../src/sim/bosses/shapes.js';
import { MAPS } from '../src/sim/maps/index.js';
import { ring, straight } from '../src/sim/maps/common.js';
import { bible } from '../src/sim/core.js';
import { duel, start, sound } from './robot.mjs';

const IDS = Object.keys(BOSSES), WRITTEN = IDS.filter(id => id !== 'B001');
test('trente boss et Stalker Prime, chacun avec sa forme, son nom et ses phases', () => {
  assert.equal(IDS.length, 31); assert.ok(BOSSES.Z076P);
  for (const id of Object.keys(bible.bosses)) assert.equal(BOSSES[id].name, bible.bosses[id].name);
  for (const id of IDS) { assert.ok(BOSS_SHAPES[id], id); assert.equal(BOSSES[id].limits.length, id === 'B030' ? 4 : 3); assert.equal(BOSSES[id].limits.at(-1), 0);
    assert.equal(typeof BOSSES[id].aim, 'function'); }
  assert.equal(new Set(WRITTEN.map(id => BOSSES[id].step.toString() && JSON.stringify(BOSSES[id].cycle))).size, 30, 'aucun cycle recopié');
});
test('points de vie de la page 07', () => {
  assert.deepEqual([bossHp('B001'), bossHp('B019', { chapter: 19 }), bossHp('B030', { chapter: 20 }), bossHp('Z076P', { chapter: 8 }), bossHp('B002', { players: 3 })], [30000, 84000, 100000,
    12000, 54000]);
  for (const id of IDS) { const s = start(id, { crisis: 'I' }); assert.equal(s.boss.max, bossHp(id)); }
});
test('formes : sphères valides, identifiants uniques, états déclarés et écrits', () => {
  for (const [id, b] of [...Object.entries(BOSS_SHAPES), ...Object.entries(ANNEXES)]) {
    assert.ok(b.h > 0 && b.r > 0 && b.head > 0, id); if (b.parts) { assert.equal(new Set(b.parts.map(p => p.id)).size, b.parts.length, id);
      for (const p of b.parts) assert.ok([p.x, p.y, p.z, p.r].every(Number.isFinite) && p.r > 0 && ['head', 'torso', 'arm', 'leg', 'weak', 'plate'].includes(p.zone), `${id} ${p.id}`); }
  }
  for (const id of WRITTEN) { assert.deepEqual(Object.keys(BOSS_SHAPES[id].states).sort(), Object.keys(BOSSES[id].def?.states ?? BOSSES[id].states).sort(), id);
    for (const a of BOSS_SHAPES[id].annexes) assert.ok(ANNEXES[a]); for (const k of BOSS_SHAPES[id].props) assert.ok(PROP_KINDS[k]); }
  assert.ok(SHAPES.X_noeud.parts);
});
test('le corps partagé n’est jamais modifié par un combat', () => { const before = JSON.stringify(BOSS_SHAPES); for (const id of ['B006', 'B010', 'B019']) duel(id, { seconds: 40 });
  assert.equal(JSON.stringify(BOSS_SHAPES), before); });
test('chaque phase peut être travaillée seule', () => {
  for (const id of IDS) for (let phase = 2; phase <= BOSSES[id].limits.length; phase++) {
    const { s, stages } = duel(id, { bossPhase: phase, seconds: 9 }); assert.equal(stages.length >= 1, true, `${id} ${phase}`); assert.ok(s.boss.stage >= phase - 1, `${id} phase ${phase}`);
      assert.ok(s.boss.hp <= s.boss.max * BOSSES[id].limits[phase - 2] + 1); sound(s);
  }
});
test('voies circulaire, longue, double et courbe : chaque boss s’y bat', () => {
  const around = Array.from({ length: 8 }, (_, i) => ({ x: Math.sin(i * 0.785) * 18, z: -Math.cos(i * 0.785) * 18 }));
  const maps = { ESSAI1: { tracks: [ring(11)], slots: around }, ESSAI2: { tracks: [straight(30)] }, ESSAI3: { tracks: [straight(14), straight(10, 0, 4, 2)] }, ESSAI4: {
    tracks: [ring(20, -0.8, 0.8, { z: 20 })] } };
  for (const [k, m] of Object.entries(maps)) MAPS[k] = { ...MAPS.M001, ...m };
  IDS.forEach((id, i) => { for (const map of ['ESSAI1', ['ESSAI2', 'ESSAI3', 'ESSAI4'][i % 3]]) { const { s } = duel(id, { map, seconds: 32 }); sound(s);
    assert.ok(s.boss.hp < s.boss.max * 0.97, `${id} ${map} : ${s.boss.hp / s.boss.max}`); } });
  for (const k of Object.keys(maps)) delete MAPS[k];
});
test('enrage : annoncé à 150 s, l’arène se referme, fini à 180 s', () => {
  const s = start('B001', { crisis: '0' }), told = []; s.pilot.hp = s.pilot.max = 1e6;
  for (let t = 0; t < 185 && s.fighting; t += STEP) { s.step(STEP, {}); for (const e of s.drain()) if (e.type === 'bossEnrage') told.push([s.bossTime, e.seconds]);
    if (s.bossTime > 178) assert.ok(s.zones.some(z => z.kind === 'enrage')); }
  assert.equal(told.length, 1); assert.ok(Math.abs(told[0][0] - 150) < 0.1); assert.equal(s.reason, 'enrage');
});
test('Omega rejoue les boss que ce joueur a mis le plus de temps à battre, et rappelle vingt pilotes', () => {
  const seen = new Set(), radio = []; const { s } = duel('B030', { bossMemory: ['B019', 'B003'], watch: (_, e) => { if (e.type === 'memory') seen.add(e.id);
    if (e.type === 'radio') radio.push(e.hero); } });
  assert.equal(s.phase, 'victory'); assert.deepEqual([...seen].sort(), ['B003', 'B019']); assert.equal(new Set(radio).size, 20); assert.equal(s.gens.length, 8);
});
test('Omega, phase IV : sans tirer, le réseau tombe', () => { const { s } = duel('B030', { bossPhase: 4, brain: 'oisif', watch: s => { s.pilot.hp = 100; } }); assert.equal(s.phase,
  'defeat'); assert.equal(s.reason, 'reseau'); });
test('deux boss à la suite dans la même partie', () => {
  const s = new Siege({ boss: 'B023' }); s.mode = { ...s.mode, bossDead: () => true }; s.startBoss('B023'); for (let i = 0; i < 300; i++) s.step(STEP, {}); s.boss.stage = 2;
    s.boss.open = true; s.hurt(s.boss, 1e9);
  assert.equal(s.phase, 'boss'); assert.ok(!s.props.some(p => p.boss) && !s.foes.length && !s.telegraphs.length); s.startBoss('B014'); for (let i = 0; i < 300; i++) s.step(STEP, {});
    sound(s); assert.equal(s.boss.id, 'B014');
});
