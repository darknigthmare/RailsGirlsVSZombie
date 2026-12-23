import test from 'node:test';
import assert from 'node:assert/strict';
import { Siege, STEP } from '../src/sim/siege.js';
import { FIRE } from '../src/sim/weapons/fire.js';
import { field, still } from './build-kit.mjs';
import { Robot } from '../tools/balance/robot.mjs';

const rush = (weapon, seed) => { const s = new Siege({ mode: 'MODE005', series: 5, seed, weapon, crisis: '0' }), r = new Robot(s, 'bon'), notes = []; for (let t = 0; t < 1500 && !['victory', 'defeat'].includes(s.phase); t += STEP) { if (['construction', 'shop'].includes(s.phase)) { r.spend(); s.startDay(); } s.step(STEP, r.input()); notes.push(...s.drain()); } return { s, notes }; };
test('Boss Rush : cinq boss à la suite avec les armes courantes, courtes ou longues', () => { for (const w of ['W001', 'W002', 'W005', 'W009', 'W013', 'W017', 'W020', 'W027', 'W041', 'W055']) { const { s } = rush(w, 1); assert.equal(s.phase, 'victory', `${w} : ${s.reason} au boss ${s.boss?.id}`); assert.equal(s.bossesDown, 5); } });
test('la portée d’assaut ne vaut que face à un boss', () => {
  const shot = phase => { const s = field({ weapon: 'W041' }), p = s.pilot, f = still(s, 'Z001', p.x, p.z - 22), hp = f.hp, o = { x: p.x, y: p.y + 1, z: p.z }; s.phase = phase; for (let i = 0; i < 30; i++) FIRE.cone(s, { o, d: { x: 0, y: 0, z: -1 } }, s.base, {}); return hp - f.hp; };
  assert.equal(shot('combat'), 0); assert.ok(shot('boss') > 0);
});
test('Patient Zero : tirer deux fois sur le déguisement affiche un conseil', async () => {
  const { BOSSES } = await import('../src/sim/bosses/index.js'); assert.ok(BOSSES.B005); const s = new Siege({ mode: 'MODE005', seed: 1, weapon: 'W001', crisis: '0', training: { boss: 'B005' } }), notes = []; s.startDay();
  for (let t = 0; t < 150 && s.phase === 'boss'; t += STEP) { const b = s.boss, p = s.pilot, o = { x: p.x, y: p.y + 2, z: p.z }, v = { x: b.x - o.x, y: (b.y ?? 0) + b.h * 0.6 - o.y, z: b.z - o.z }, l = Math.hypot(v.x, v.y, v.z); s.step(STEP, { fire: true, aim: { o, d: { x: v.x / l, y: v.y / l, z: v.z / l } } }); notes.push(...s.drain()); }
  assert.ok(notes.some(e => e.type === 'notice' && e.text === 'Ne tirez pas encore'));
});
