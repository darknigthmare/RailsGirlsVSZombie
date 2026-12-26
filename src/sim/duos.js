// Attaques de duo : jauge s.duo, une fois par partie (input.duo). { seconds, effect, start(s, input), step(s, dt, input) }. effect dure tout le duo.
// Événements : voir cards/tools.js ('burst', 'line', 'mark', 'slowmo', 'rain', 'shield', 'drone').
import { bible } from './core.js';
import { K, aimPoint, alive, burst, chill, every, frozen, heal, ignite, interrupt, isMain, nearest, onBeat, reveal, shield, strike, targetable, threat } from './cards/tools.js';
import { addDrone } from './drones.js';
const beam = (s, side, f, damage, kind) => { s.emit('line', { a: { x: s.pilot.x + side * 6, y: 1.8, z: s.pilot.z }, b: { x: f.x, y: (f.y ?? 0) + f.h * 0.6, z: f.z }, width: 0.12, element: null, kind }); strike(s, f, damage, { source: 'duo', from: { x: s.pilot.x + side * 6, z: s.pilot.z } }); };
const DUO = {
  // Tir croisé depuis les deux ailes. Chaque mort prolonge le duo de 0,2 s.
  DU01: { seconds: 6, effect: { on: { kill: s => { if (s.duoLeft > 0) { s.duoLeft += 0.2; const b = s.timed.find(o => o.id === 'DU01'); if (b) b.left += 0.2; } } } }, step: (s, dt) => { if (!every(s, 'DU01', 0.1, dt)) return; const k = K(s), side = k.cross = -(k.cross ?? 1), f = nearest(targetable(s), { x: s.pilot.x + side * 8, z: s.pilot.z - 10 }); if (f) beam(s, side, f, side < 0 ? 38 : 60, side < 0 ? 'pink' : 'black'); } },
  DU02: { seconds: 8, effect: { stats: { noHeat: 1, fireRate: 0.35, secondaryPower: 3 } }, start: s => { s.gun.heat = 0; s.gun.locked = false; for (let i = 0; i < 2; i++) addDrone(s, 'neon', { life: 8 }); } },
  DU03: { seconds: 5, start: s => { K(s).royal = { left: 3, wait: 0 }; }, step: (s, dt, input) => { const k = K(s).royal; if (!k?.left || (k.wait -= dt) > 0) return; k.left--; k.wait = 1.4; const p = aimPoint(s, input); s.telegraph({ kind: 'royal', friendly: true, x: p.x, z: p.z, r: 6, seconds: 0.8, run: (g, t) => burst(g, t, 6, 650, { source: 'duo', push: 3, kind: 'royal' }) }); } },
  DU04: { seconds: 15, start: s => { for (let i = 0; i < 5; i++) addDrone(s, i % 2 ? 'medical' : 'repair', { life: 15, power: 4 }); }, step: (s, dt) => { if (every(s, 'DU04', 1, dt)) for (const g of alive(s)) heal(s, g, 2); } },
  DU05: { seconds: 5, effect: { stats: { foeTime: -0.6 } }, start: s => {
    const list = targetable(s).sort((a, b) => b.hp - a.hp).slice(0, 5); K(s).silent = { list, wait: 0.6 }; s.emit('slowmo', { seconds: 5, scale: 0.4 }); for (const f of list) s.emit('mark', { foe: f, kind: 'silent', seconds: 5 });
  }, step: (s, dt) => { const k = K(s).silent; if (!k?.list.length || (k.wait -= dt) > 0) return; k.wait = 0.8; const f = k.list.shift(); if (f.hp <= 0) return; beam(s, k.list.length % 2 ? 1 : -1, f, 1, 'silent'); if (f.hp > 0) f.boss ? strike(s, f, 900, { source: 'duo', zone: 'weak' }) : s.hurt(f, Math.min(f.hp + 1, 1500), { source: 'duo' }); } },
  // La brume poursuit le cœur de la horde.
  DU06: { seconds: 10, start: s => { const f = threat(s) ?? { x: s.pilot.x, z: s.pilot.z - 15 }; K(s).mist = s.zone({ kind: 'mist', x: f.x, z: f.z, r: 6, life: 10, dps: 60, slow: 0.25, element: 'Corrosion', source: 'duo' }); }, step: (s, dt) => { const o = K(s).mist, list = targetable(s); if (!o || !list.length) return; const x = list.reduce((n, f) => n + f.x, 0) / list.length, z = list.reduce((n, f) => n + f.z, 0) / list.length, l = Math.hypot(x - o.x, z - o.z); if (l > 0.2) { o.x += (x - o.x) / l * Math.min(l, 6 * dt); o.z += (z - o.z) / l * Math.min(l, 6 * dt); } } },
  // Le froid d'abord, le feu une seconde après : le choc thermique frappe toute la ligne.
  DU07: { seconds: 4, start: s => { K(s).clash = 1.2; s.emit('rain', { seconds: 1.2, element: 'Glace' }); for (const f of targetable(s)) { chill(s, f, 0.6, 2.5); if (!f.boss) interrupt(s, f, 1.2); } }, step: (s, dt) => { const k = K(s); if (!(k.clash > 0) || (k.clash -= dt) > 0) return; s.emit('burst', { x: s.pilot.x, z: s.pilot.z, r: 40, element: 'Feu', kind: 'thermal' }); for (const f of targetable(s)) { strike(s, f, frozen(s, f) ? 320 : 240, { source: 'duo' }); ignite(s, f, 40, 4); } } },
  DU08: { seconds: 10, effect: { on: { genHit: (s, c) => { c.value = 0; } } }, start: s => { for (const g of alive(s)) { shield(s, g, 40, 25); g.off = 0; } } },
  DU09: { seconds: 9, effect: { stats: { damage: s => (onBeat(s) ? 0.5 : 0.2) } }, step: (s, dt) => { if (!every(s, 'DU09', 120 / 112, dt)) return; for (const f of targetable(s)) { strike(s, f, 35, { element: 'Sonique', source: 'duo' }); if (f.hp > 0) interrupt(s, f, 0.45); } s.emit('burst', { x: s.pilot.x, z: s.pilot.z, r: 36, element: 'Sonique', kind: 'concert' }); } },
  DU10: { seconds: 12, effect: { stats: { credits: 0.5, critDamage: 0.3, damage: (s, c) => (isMain(c) ? 0.25 : 0) } }, start: s => reveal(s, 12) }
};
export const DUOS = Object.fromEntries(Object.values(bible.duos).map(d => [d.id, { ...d, ...DUO[d.id] }]));
// Duo utilisable dans cette partie. config.duoLocked : figé au départ quand la paire ne l'a pas encore ouvert (meta/duos.js).
export const duoOf = s => (s.partner && !s.config?.duoLocked ? duoFor(s.hero, s.partner) : undefined);
export const duoFor = (a, b) => Object.values(DUOS).find(d => d.pair.includes(a) && d.pair.includes(b));
