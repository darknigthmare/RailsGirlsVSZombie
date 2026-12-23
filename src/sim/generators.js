// Générateurs : chiffres (classic-siege.json d'abord, bible ensuite) et effets.
import { bible, data, dist } from './core.js';
export const GENERATORS = Object.fromEntries(Object.values(bible.generators).map(g => [g.id, { ...g, ...data.generators[g.id] }]));
export const near = (s, g, id, range) => s.gens.some(o => o.id === id && o.hp > 0 && dist(o, g) <= range);
export const GENERATOR_EFFECTS = [
  { id: 'GEN05', on: { genHit: (s, c) => { if (near(s, c.gen, 'GEN05', 9)) c.value *= 0.8; } } },
  { id: 'GEN06', on: { dayEnd: s => { for (const g of s.gens) if (g.hp > 0 && s.gens.some(o => o !== g && o.id === 'GEN06' && o.hp > 0 && dist(o, g) <= 6)) g.hp = Math.min(g.max, g.hp + g.max * 0.1); } } }
];
