// Couleurs et matières d'une tenue, lues dans sa recette et ses six teintes, jamais dans son nom. Vaut pour les trois cents, les Legends et les tenues composées, teintes changées comprises.
import { FABRICS } from '../render/pilots/compose.js';
import { INKS } from './atelier.js';

export const HUES = ['rose', 'red', 'orange', 'gold', 'green', 'blue', 'violet', 'brown', 'black', 'steel', 'white'];
export function hueOf(c) {
  const [r, g, b] = [c >> 16 & 255, c >> 8 & 255, c & 255], M = Math.max(r, g, b), d = M - Math.min(r, g, b), v = M / 255, s = M ? d / M : 0;
  if (v < 0.22 || v < 0.32 && s < 0.4) return 'black'; if (s < 0.16 || s < 0.3 && v < 0.5 && b >= r) return v > 0.84 ? 'white' : 'steel'; const h = (60 * (M === r ? (g - b) / d + 6 : M === g ? (b - r) / d + 2 : (r - g) / d + 4)) % 360;
  if (h >= 14 && h < 66 && s < 0.26 && v > 0.82) return 'white'; if (h < 14 || h >= 342) return s < 0.52 && v > 0.62 ? 'rose' : 'red'; if (h >= 300) return 'rose'; if (h >= 252) return 'violet'; if (h >= 172) return s < 0.3 ? 'steel' : 'blue'; if (h >= 58) return 'green'; return v < 0.62 || h < 40 && s < 0.6 ? 'brown' : h < 36 ? 'orange' : 'gold';
}
// Surface approximative de chaque pièce : une ceinture dorée ne fait pas une tenue dorée.
const AREA = { combi: 6, manteau: 6, kimono: 6, peignoir: 5, sous: 4, pantalon: 5, jupe: 5, cape: 5, veste: 4, leggings: 4, traine: 4, robe: 6, body: 3, top: 3, chemise: 3, gilet: 3, plastron: 3, cuirasse: 3, corset: 2, short: 2, bas: 2, collants: 2, bottes: 2, tablier: 2, cuissards: 2, cuisses: 2, jambarts: 2, greves: 2, epaules: 1, ailes: 2, epaulieres: 1, gantelets: 1, gants: 1, soutif: 1, culotte: 1, etole: 2, gardes: 2 }, INK = { P: 0, S: 1, B: 2, M: 3, F: 4, E: 5 }, FIXED = { n: 0x1b191e, k: 0x24252e, w: 0xf6f2ee };
export function huesOf(recipe, colors, inks = null) {
  const own = colors.map((c, i) => (inks?.[INKS[i]] ? parseInt(inks[INKS[i]].slice(1), 16) : c)), sum = {}; let all = 0;
  for (const piece of recipe.split('+')) { const w = piece.trim().split(/\s+/), on = w.find(x => x[0] === '@'), size = AREA[w[0]] ?? 0; if (!size || on && !on.includes('1')) continue; const k = w.slice(1).find(x => x in INK || x in FIXED) ?? 'P', h = hueOf(FIXED[k] ?? own[INK[k]]); sum[h] = (sum[h] ?? 0) + size; all += size; }
  const top = Math.max(...Object.values(sum)); return HUES.filter(h => sum[h] && (sum[h] === top || sum[h] / all >= 0.22));
}
export const fabricsOf = recipe => { const w = new Set(recipe.split(/[\s+]+/)); return FABRICS.filter(f => w.has(f)); };
