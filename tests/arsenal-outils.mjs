// Scènes communes aux tests de l'arsenal.
import assert from 'node:assert/strict';
import { Siege, STEP } from '../src/sim/siege.js';
export { STEP };
const NUMBERS = ['hp', 'x', 'y', 'z', 'speed', 'slow', 'stun'];
export function sane(s, label) {
  for (const f of s.foes) for (const k of NUMBERS) assert.ok(Number.isFinite(f[k] ?? 0), `${label} : ${f.id}.${k} = ${f[k]}`);
  for (const g of s.gens) assert.ok(Number.isFinite(g.hp), `${label} : générateur ${g.hp}`);
  for (const [k, v] of Object.entries({ heat: s.gun.heat, ammo: s.gun.ammo, cooldown: s.gun.cooldown, hp: s.pilot.hp, x: s.pilot.x, credits: s.credits, damage: s.stats.damage,
    superCharge: s.superCharge })) assert.ok(Number.isFinite(v), `${label} : ${k} = ${v}`);
  for (const p of s.projectiles) assert.ok(Number.isFinite(p.x + p.y + p.z), `${label} : projectile`);
}
export const aimAt = (s, f, y = f.h * 0.65) => { const o = { x: s.pilot.x, y: 2.4, z: 3.8 }, v = { x: f.x - o.x, y: (f.y ?? 0) + (f.crawl ? 0.35 : y) - o.y, z: f.z - o.z }, l = Math.hypot(v.x, v.y,
  v.z); return { o, d: { x: v.x / l, y: v.y / l, z: v.z / l } }; };
// Horde variée : foule, brutes, mutants, plaques, élite, cracheurs, tirs ennemis, générateurs abîmés.
export function horde(config) {
  const s = new Siege({ seed: 7, ...config }); s.startDay(); s.queue = []; s.left = 999;
  for (let i = 0; i < 14; i++) s.spawn('Z001', -5 + (i % 7) * 1.7, -13 - Math.floor(i / 7) * 2);
  s.spawn('Z021', 0, -16, { hp: 2500 }); s.spawn('Z013', 2, -14, { plate: 150 }); s.spawn('Z013', -2, -15, { plate: 150 }); s.spawn('Z012', 1, -12, { plate: 90 });
  s.spawn('Z071', -1, -18); s.spawn('Z051', 3, -15); s.spawn('Z031', -3, -17); s.spawn('Z022', 4, -19); s.spawn('Z001', 1, -15, { mutation: 'MUT08' });
  // On mesure l'arme : le bouclier de l'anti-émeute a son propre test (foes-comportements).
  for (const f of s.foes) f.shield = 0;
  s.gens[0].hp = 20; s.drain(); return s;
}
export function run(s, seconds, control = () => ({}), each) {
  for (let i = 0, n = Math.round(seconds / STEP); i < n && s.fighting; i++) {
    const f = s.foes.filter(f => !f.untouchable).sort((a, b) => Math.hypot(a.x - s.pilot.x, a.z) - Math.hypot(b.x - s.pilot.x, b.z))[0], t = i * STEP; s.lastTarget = f;
    s.step(STEP, { fire: !!f, aim: f && aimAt(s, f), move: 0, ...control(t, f, s) }); for (const e of s.drain()) each?.(e);
  }
  return s;
}
