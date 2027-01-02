// Scènes et contrôle communs aux trois fichiers arsenal-evolutions-*.test.mjs (découpés pour tourner en parallèle).
import test from 'node:test';
import assert from 'node:assert/strict';
import { Siege, bible } from '../src/sim/siege.js';
import { aimAt, horde, run, sane } from './arsenal-outils.mjs';

const picture = s => JSON.stringify([s.stats, s.credits, s.gens.map(g => +g.hp.toFixed(3)), s.foes.map(f => [f.id, +f.hp.toFixed(2), +f.x.toFixed(3), +f.z.toFixed(3)]), +s.gun.heat.toFixed(3),
  s.gun.ammo, +s.pilot.hp.toFixed(2), +s.pilot.x.toFixed(3), +s.active.cooldown.toFixed(3), +s.pilot.u.toFixed(3), +s.superCharge.toFixed(2), +s.comboTime.toFixed(2), s.zones.length]);
// Deux scènes : combat ordinaire (rafales, tête, zoom, mouvement, tirs ennemis), puis boss blessé, arme brûlante et plaques.
function scene(weapon, evolution, second) {
  const s = horde({ weapon, evolution, map: 'M001' }); s.weather = 'MET01'; s.active.cooldown = 20; const shots = [];
  if (second) { s.rules.superCharge = 0.1; s.map = { ...s.map, id: 'M019' }; s.gun.ammo = 3; s.gun.heat = 88; s.gens[1].hp = 10; const f = s.foes.find(f => f.id === 'Z021'); f.hp = 900; f.plate = 100; }
  run(s, 7, (t, f) => {
    if (Math.round(t * 60) % 50 === 0) s.shoot(s.foes.find(f => f.id === 'Z022') ?? { x: 2, z: -18, hp: 0 }, s.pilot, { damage: 1, speed: 9 });
    if (second && s.gun.locked === false && t > 2 && t < 2.1) s.gun.heat = 97;
    const phase = Math.floor(t) % 3, y = f && (phase === 1 ? f.h - f.head : phase === 2 ? 0.3 : f.h * 0.65);
    return { fire: second || t % 1.6 < 1.3, precise: t > 3, move: !second && t > 4 ? (t % 1 < 0.5 ? 1 : -1) : 0, aim: f && aimAt(s, f, y) };
  }, e => shots.push(e.type));
  return s;
}
// Cibles solides : élite, brute au contact, cracheur, blindé loin, rampant, soins ennemis, décor, gâchette brève, une seule cible à la fin.
function siege(weapon, evolution) {
  const s = new Siege({ seed: 3, weapon, evolution }); s.startDay(); s.queue = []; s.left = 999; const mk = (id, x, z, more) => s.spawn(id, x, z, more);
  const list = [mk('Z021', 0, -11, { hp: 3000 }), mk('Z021', 1.5, -12, { hp: 3000 }), mk('Z001', 0.5, -28, { hp: 900, plate: 80 }), mk('Z071', -1, -13, { hp: 350 }), mk('Z071', -2, -14, {
    hp: 2500 }), mk('Z022', 3, -16, { hp: 900 }), mk('Z001', -3, -5, { hp: 1500 }), mk('Z001', -4, -10, { hp: 500 })];
  // Immobile à six mètres du canon : ce qui tourne autour de la plateforme doit l'atteindre.
  Object.assign(mk('Z001', -4.2, -4.3, { hp: 3000 }), { speed: 0, dps: 0 }); list[7].crawl = true; s.addProp({ id: 'caisse', kind: 'crate', x: 0.45, y: 1.2, z: -23, r: 0.6, hp: 1e6 }); s.drain();
  run(s, 14, t => { const f = list.filter(f => f.hp > 0 && !f.untouchable); for (const q of f) if (q.hp < q.max) q.hp += 0.4; if (t > 11) { for (const q of f.slice(1)) q.z = -36;
    if (t < 11.1) s.gun.heat = 85; } const q = t > 11 ? f[0] : f[Math.floor(t) % (f.length || 1)]; if (!q) return { fire: false }; const k = Math.floor(t * 2) % 3;
    return { fire: t > 5 ? true : t % 0.9 < 0.3 || t % 3 > 1.5, aim: aimAt(s, q, k === 1 ? q.h - q.head : k === 2 ? 0.3 : q.h * 0.65) }; });
  return s;
}
function boss(weapon, evolution) { const s = new Siege({ seed: 3, weapon, evolution }); const b = s.startBoss(); b.hp = b.max * 0.45; b.stage = 1;
  run(s, 8, t => ({ aim: aimAt(s, b, t % 2 < 1 ? 0.7 : b.h * 0.65) })); return s; }
// Une cible blindée entre des voisins immobiles, hors du tir : ce que sa mort ou sa plaque brisée leur fait doit se voir.
function neighbours(weapon, evolution) {
  const s = new Siege({ seed: 3, weapon, evolution }); s.startDay(); s.queue = []; s.left = 999; const f = s.spawn('Z013', 0, -5.5, { hp: 700, plate: 90 }); f.shield = 0; f.speed = 0;
  for (const x of [-2.9, 2.9]) Object.assign(s.spawn('Z001', x, -5.5, { hp: 3000 }), { speed: 0, dps: 0 }); s.drain();
  run(s, 5, t => (t > 0.3 && f.hp > 0 ? { aim: aimAt(s, f) } : { fire: false })); return s;
}
// Un tir au sol, loin de tout : ce qui attend un ennemi et n'en voit pas finit par expirer (la ligne de mines rappelée de W113-E03).
function unseen(weapon, evolution) {
  const s = new Siege({ seed: 3, weapon, evolution }); s.startDay(); s.queue = []; s.left = 999; Object.assign(s.spawn('Z001', -5, -26, { hp: 3000 }), { speed: 0, dps: 0 }); s.drain();
  run(s, 9, t => ({ fire: t < 0.4, aim: aimAt(s, { x: 4, z: -10 }, 0.05) })); return s;
}
const SCENES = [(w, e) => scene(w, e, false), (w, e) => scene(w, e, true), siege, boss, neighbours, unseen];
export const check = part => test(`chaque évolution change vraiment le combat, sans NaN (${part + 1}/3)`, () => {
  const idle = [];
  for (const w of Object.values(bible.weapons).filter((_, i) => i % 3 === part)) {
    const base = []; for (const e of w.evolutions) {
      let moved = 0; SCENES.forEach((play, k) => { if (moved) return; const s = play(w.id, e.id); sane(s, e.id); if (k < 2) assert.ok(s.stats.damage > 100, e.id);
        if (picture(s) !== (base[k] ??= picture(play(w.id, null)))) moved++; }); if (!moved) idle.push(e.id);
    }
  }
  assert.deepEqual(idle, []);
});
