// Quatre écarts à la bible refermés : approche discrète de Hive Heart (D204), super-arme en assaut final (D205), pas du Behemoth (D206), galerie du Mine Crawler (D207).
import test from 'node:test';
import assert from 'node:assert/strict';
import { Siege, STEP } from '../src/sim/siege.js';
import * as camp from '../src/meta/campaign.js';
import { Journal, replay } from '../src/ui/journal.js';
import { propKind } from '../src/render/fx/props.js';

const run = (s, seconds, input = {}, each) => { for (let i = 0; i < seconds * 60; i++) { s.step(STEP, typeof input === 'function' ? input(s, i) : input); each?.(s); } return s; };
const hive = () => { const s = new Siege({ seed: 2, ...camp.missionConfig('MIS047') }); s.hurtPilot = () => {}; s.hurtGen = () => {}; s.startDay(); s.queue = []; return s; };

test('Hive Heart : approché en silence, le nœud s’ouvre entamé', () => {
  const s = hive(); run(s, 20); assert.equal(s.phase, 'combat'); assert.match(s.mission.line, /^Approche \d+ %, éveil du nœud 0 %$/); assert.ok(s.props.some(p => p.kind === 'noeud')); run(s, 11);
  assert.equal(s.phase, 'boss'); assert.equal(s.boss.id, 'B018'); assert.equal(s.mission.calm, true); assert.ok(Math.abs(s.boss.max / s.rules.crisis ** 0.5 - 12800) < 1); assert.ok(!s.props.some(p => p.kind === 'noeud'));
});
test('Hive Heart : un tir nourri le réveille, il arrive entier ; quelques rafales passent', () => {
  const aim = s => ({ o: { x: 0, y: 3, z: 6 }, d: { x: 0, y: 1, z: 0 } }), loud = hive(); let peak = 0; run(loud, 25, s => ({ fire: true, aim: aim(s) }), s => { peak = Math.max(peak, s.mission.noise); });
  assert.equal(loud.phase, 'boss'); assert.equal(loud.mission.calm, false); assert.ok(Math.abs(loud.boss.max / loud.rules.crisis ** 0.5 - 16000) < 1); assert.ok(peak >= 60);
  const wise = hive(); run(wise, 44, (s, i) => ({ fire: i % 180 < 60, aim: aim(s) })); assert.equal(wise.mission.calm, true);
});
test('assaut final : le réseau ne recharge plus la super-arme, les coups portés au boss si', () => {
  const s = new Siege({ seed: 1, mode: 'MODE002', chapter: 1 }); s.phase = 'shop'; s.startBoss('B001', { hp: 10000 }); s.hurtPilot = () => {}; s.superCharge = 0; run(s, 10); assert.equal(s.superCharge, 0);
  const part = s.boss.max * 0.3; s.boss.hp -= part; run(s, 0.05); assert.ok(Math.abs(s.superCharge - 50) < 0.01, String(s.superCharge)); s.boss.hp += part / 2; run(s, 0.05); s.boss.hp -= part / 2; run(s, 0.05); assert.ok(Math.abs(s.superCharge - 50) < 0.01, 'la vie regagnée ne paie pas deux fois');
  const day = new Siege({ seed: 1, mode: 'MODE002', chapter: 1 }); day.startDay(); day.queue = []; run(day, 5); assert.ok(day.superCharge > 0);
});
test('Behemoth : le pas rase son secteur et l’annonce compte juste', () => {
  const s = new Siege({ seed: 3 }); s.phase = 'shop'; s.startBoss('B026', { hp: 1e6 }); s.hurtPilot = () => {}; let last = s.gens.filter(g => g.hp > 0).length, steps = 0;
  run(s, 120, {}, o => { const now = o.gens.filter(g => g.hp > 0).length; for (const e of o.drain()) if (e.type === 'sectorDown') { steps++; assert.ok(e.lost > 0); assert.ok(last - now >= e.lost); } last = now; }); assert.ok(steps > 0);
});
test('Mine Crawler : tous sortent de la galerie ; refermée, elle écrase et les suivants viennent du fond', () => {
  const s = new Siege({ seed: 1, mode: 'MODE003' }); s.startDay(); s.queue = []; const a = s.spawn('Z065', 0, -40), p = s.props.find(o => o.kind === 'galerie'); assert.ok(p && p.z > -35); assert.ok(Math.abs(a.z - p.z) < 0.01);
  const b = s.spawn('Z065', 5, -40); assert.equal(s.props.filter(o => o.kind === 'galerie').length, 1); assert.ok(Math.abs(b.z - p.z) < 0.01); run(s, 1.8); assert.equal(a.dug, null); const z = a.z; run(s, 1); assert.ok(a.z !== z);
  const c = s.spawn('Z065', 5, -40); s.explode({ x: p.x, z: p.z, r: 2, damage: 150 }); assert.ok(!s.props.includes(p), 'une explosion de 150 suffit'); assert.ok(c.hp <= 0); const d = s.spawn('Z065', 5, -40); assert.equal(d.z, -40);
  s.endDay(); assert.ok(!s.props.some(o => o.kind === 'galerie'));
});
test('une partie enregistrée avant garde ses règles : boss direct, réseau qui charge, pas à 46, pas de galerie', async () => {
  const d = new Siege({ seed: 2, ...camp.missionConfig('MIS047'), gaps: false }); d.startDay(); assert.equal(d.mission.kind, 'boss'); assert.ok(!d.props.some(p => p.kind === 'noeud'));
  const b = new Siege({ seed: 1, mode: 'MODE002', chapter: 1, gaps: false }); b.phase = 'shop'; b.startBoss('B001', { hp: 10000 }); b.hurtPilot = () => {}; run(b, 2); assert.ok(b.superCharge > 0);
  const z = new Siege({ seed: 1, mode: 'MODE003', gaps: false }); z.startDay(); z.queue = []; assert.equal(z.spawn('Z065', 0, -40).z, -40); assert.ok(!z.props.some(p => p.kind === 'galerie'));
  const make = c => new Siege(structuredClone(c)), config = { seed: 3, mode: 'MODE002', chapter: 1 }, old = make({ ...config, gaps: false, walls: false }), j = new Journal(config); old.startDay(); j.act('startDay'); for (let i = 0; i < 300; i++) old.step(STEP, j.step({ fire: i % 40 < 20, aim: { o: { x: 0, y: 3, z: 6 }, d: { x: 0, y: -0.1, z: -1 } } }));
  const text = JSON.parse(j.text(old)); text.v = 4; const r = await replay(JSON.stringify(text), make, STEP); assert.equal(r.game.config.gaps, false); assert.equal(r.game.config.arms, undefined); assert.equal(r.game.stats.damage, old.stats.damage);
});
