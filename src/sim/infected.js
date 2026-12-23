// Fiches des infectés et comportements. INFECTED[id] = { hp, speed, cost, dps, range, tags, ... } ; BEHAVIOURS[id] = { spawn, step, hit, death }.
// step(s, f, dt) renvoie true s'il remplace entièrement le comportement commun (marcher vers la cible, frapper).
import { bible, data } from './core.js';
export const INFECTED = Object.fromEntries(Object.values(bible.infected).map(z => [z.id, { range: 1.3, dps: 1.5 + z.cost * 0.9, ...z, tags: [z.family], ...data.infected[z.id] }]));
export const BEHAVIOURS = {
  Z021: { preferGen: g => (g.id === 'GEN02' ? 0.4 : 1) },
  Z022: { step(s, f, dt) { if (!f.attack || !f.target) return false; if ((f.spit = (f.spit ?? 1) - dt) <= 0) { f.spit = 2; s.shoot(f, f.target, { kind: 'acid', damage: f.dps * 2, y: f.h * 0.85 }); s.emit('spit', { foe: f }); } return true; } }
};
