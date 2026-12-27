// Les 24 modes : contrat et règles propres. Les parties entières sont dans world-play et world-passif.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Siege, STEP, bible } from '../src/sim/siege.js';
import { play } from '../tools/balance/robot.mjs';
import { MODES, TRIALS, OBJECTIVES, TWISTS, SANDBOX_OPTIONS, dailySeed, weeklySeed, exportLab, prepareConfig, rankOf, scoreRun } from '../src/sim/modes/index.js';

const start = more => { const s = new Siege({ seed: 4, ...more }); s.startDay(); return s; };

test('24 modes complets : textes de la bible, options, objectif lisible', () => {
  assert.equal(Object.keys(MODES).length, 24); for (const m of Object.values(MODES)) { assert.equal(m.name, bible.modes[m.id].name); const s = start({ mode: m.id }), o = m.objective(s); assert.ok(o.text && Number.isFinite(o.value) && Number.isFinite(o.goal), m.id); for (const x of m.options) assert.ok(x.key && x.label, m.id); }
});
test('MODE001 reste la référence ; full l’ouvre à tout', () => { const a = new Siege(), b = new Siege({ full: true, superweapon: 'SW03' }); assert.deepEqual([a.rules.weather, a.rules.events, a.rules.calendar, !!a.rules.fullRoster], [false, true, [5, 8], false]); assert.deepEqual([b.rules.weather, b.rules.events, b.rules.fullRoster, b.superweapon], [true, true, true, 'SW03']); });
test('MODE005 : 5, 10, 20 ou 30 boss, boutique tous les trois', () => { for (const series of [5, 10, 20, 30]) assert.equal(start({ mode: 'MODE005', series }).mode.objective(start({ mode: 'MODE005', series })).goal, series); const s = start({ mode: 'MODE005', series: 10 }); const seen = []; for (let i = 0; i < 7; i++) { assert.equal(s.phase, 'boss'); seen.push(s.boss.id); s.kill(s.boss, 'torso', s.boss, { x: 0, y: 0, z: 1 }); if (i % 3 === 2) { assert.equal(s.phase, 'shop', `boss ${i + 1}`); s.startDay(); } for (let k = 0; k < 60 * 30 && !s.boss; k++) s.step(STEP, {}); } assert.equal(new Set(seen).size, 7); });
test('MODE008 : chaque réglage compte', () => {
  assert.equal(new Set(SANDBOX_OPTIONS.map(o => o.key)).size, SANDBOX_OPTIONS.length); const s = start({ mode: 'MODE008', sandbox: { foes: ['Z021'], foeHp: 200, foeSpeed: 50, credits: 9000, sight: 15, invincible: true, noHeat: true, superEvery: 5, boss: 'B003', bossDay: 1, seconds: 20, damage: 300 } });
  assert.ok(s.queue.length && s.queue.every(q => q.id === 'Z021')); assert.equal(s.credits, 9000); assert.equal(s.visibility, 15); assert.equal(s.sum('damage', { source: 'main' }), 2); const f = s.spawn('Z021', 0, -20); assert.equal(f.hp, f.max); const plain = new Siege({ seed: 4 }).spawn('Z021', 0, -20); assert.ok(Math.abs(f.hp / plain.hp - 2) < 0.01); s.hurtPilot(50); assert.equal(s.pilot.hp, 100);
  for (let i = 0; i < 60 * 6; i++) s.step(STEP, {}); assert.equal(s.superCharge, 100); while (s.phase === 'combat') s.step(STEP, {}); assert.equal(s.phase, 'boss'); assert.equal(s.boss.id, 'B003'); s.kill(s.boss, 'torso', s.boss, { x: 0, y: 0, z: 1 }); assert.equal(s.phase, 'shop');
});
test('MODE009 et MODE010 : même date, même défi ; la semaine commence le lundi', () => {
  const a = prepareConfig({ mode: 'MODE009', date: '2030-05-14' }), b = prepareConfig({ mode: 'MODE009', date: '2030-05-14', seed: 9 }), c = prepareConfig({ mode: 'MODE009', date: '2030-05-15' }); assert.deepEqual([a.seed, a.hero, a.weapon, a.twists], [b.seed, b.hero, b.weapon, b.twists]); assert.notEqual(a.seed, c.seed); assert.notEqual(dailySeed('2030-05-14'), dailySeed('2031-05-14'));
  assert.equal(weeklySeed('2026-12-21'), weeklySeed('2026-12-27')); assert.notEqual(weeklySeed('2026-12-20'), weeklySeed('2026-12-21')); const w = new Siege({ mode: 'MODE010', date: '2030-05-14' }); assert.equal(w.config.objectives.length, 3); assert.equal(w.mode.objective(w).list.length, 3); assert.equal(TWISTS.length, 8); assert.equal(OBJECTIVES.length, 10);
});
test('MODE011 : une seconde tourelle réelle, pilotée par la machine ou par le second jeu de commandes', () => {
  const s = start({ mode: 'MODE011', partner: 'Raven' }); assert.ok(s.wings.length >= 1); assert.match(s.mode.note ?? s.mode.text, /même machine|local/i); const w = s.wings[0], u = w.u; s.queue = []; s.spawn('Z001', 2, -14); for (let i = 0; i < 180; i++) s.step(STEP, { input2: { move: 1 } }); assert.ok(w.u !== u); for (let i = 0; i < 600 && s.stats.kills < 1; i++) s.step(STEP, {}); assert.ok(s.stats.kills >= 1, 'l’équipière tire seule');
});
test('MODE019 : mesures exportées en JSON', () => { const s = play({ seed: 1, mode: 'MODE019', weapon: 'W009', lab: { foes: ['Z001', 'Z021'], count: 8, seconds: 20 } }), m = JSON.parse(exportLab(s)); assert.equal(m.weapon, 'W009'); assert.ok(m.shots > 0 && m.dps > 0 && m.timeToKill.mean > 0 && m.timeline.length >= 19); assert.deepEqual(s.result.measures.kills, m.kills); });
test('MODE020 : 80 épreuves, médailles croissantes, équipement imposé', () => { assert.equal(Object.keys(TRIALS).length, 80); for (const t of Object.values(TRIALS)) assert.ok(t.medals[0] > 0 && t.medals[0] < t.medals[1] && t.medals[1] < t.medals[2] && t.text, t.id); const s = new Siege({ mode: 'MODE020', trial: 'T008' }); assert.equal(s.platform, 'T008'); });
test('rangs et score', () => { assert.deepEqual([0, 39.9, 40, 55, 70, 85, 95, 100].map(rankOf), ['D', 'D', 'C', 'B', 'A', 'S', 'SS', 'SSS']); const s = new Siege(); s.phase = 'victory'; s.day = 7; s.bossTime = 50; s.stats.shots = 100; s.stats.hits = 90; assert.deepEqual([scoreRun(s).value, scoreRun(s).rank], [100, 'SSS']); });
