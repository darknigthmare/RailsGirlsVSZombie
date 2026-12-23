// Gabarits de touche partagés avec le rendu. parts (facultatif) : sphères locales { zone, x, y, z, r, id } pour les corps non humanoïdes ; z local = vers l'avant.
import { bible } from './core.js';
import { BOSS_SHAPES, ANNEXES } from './bosses/shapes.js';
const S = { Z001: { h: 1.78, r: 0.27, head: 0.15 }, Z002: { h: 1.66, r: 0.23, head: 0.145 }, Z021: { h: 2.65, r: 0.62, head: 0.2 }, Z022: { h: 1.86, r: 0.36, head: 0.16 }, B001: { h: 3.6, r: 0.8, head: 0.3 } };
for (const [id, b] of Object.entries(BOSS_SHAPES)) if (id !== 'B001') S[id] = b; for (const [id, a] of Object.entries(ANNEXES)) S['X_' + id] = a;
export const SHAPES = new Proxy(S, { get: (o, id) => o[id] ?? (id[0] === 'B' ? { h: 3.4, r: 0.8, head: 0.3 } : { h: 1.78, r: 0.27, head: 0.15 }), has: () => true });
export const FOE_IDS = Object.keys(bible.infected);
