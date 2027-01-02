// Niveaux de détail : choix par taille à l'écran, hystérésis, cadence d'animation, simplification automatique des maillages à os.
import { pool } from '../workers/pool.js';
import { sibling } from './geometry.js';
import { pixelsPerMeter } from './batch.js';

// Diamètre à l'écran, en pixels, d'une sphère de rayon r à la distance d.
export function screenSize(camera, height, r, d) { const { flat, k } = pixelsPerMeter(camera, height); return flat ? 2 * r * k : 2 * r * k / Math.max(d, r * 0.5, 0.1); }
// Niveau le plus grossier dont l'écart (errors[i], en mètres) tient sous limit pixels. Il faut 20 % de marge pour remonter : pas de va-et-vient au seuil.
export function pickLevel(errors, pxPerMeter, current = 0, limit = 0.8) { for (let i = errors.length; i > 0; i--) if (errors[i - 1] * pxPerMeter < limit * (i <= current ? 1.2 : 1)) return i; return 0; }
// Seuil simple avec hystérésis, en pixels : sizes décroissants, [120, 60, 25] → niveau 0 à 3.
export function pickSize(sizes, px, current = 0) { let l = 0; for (let i = 0; i < sizes.length; i++) if (px < sizes[i] * (i < current ? 1.12 : 0.95)) l = i + 1; return l; }
// Une pose toutes les combien d'images : les silhouettes lointaines n'ont pas besoin de soixante poses par seconde.
export const rateFor = (px, bias = 1) => (px > 130 * bias ? 1 : px > 70 * bias ? 2 : px > 36 * bias ? 3 : 4);

// Niveaux d'une géométrie, calculés dans un Worker à la première demande. Les tampons de sommets restent communs ; seul l'index change.
const known = new WeakMap(), STEPS = [{ ratio: 0.42 }, { ratio: 0.16 }, { ratio: 0.055 }];
export function levelsOf(geometry, { steps = STEPS, rank = 1 } = {}) {
  let e = known.get(geometry); if (e) return e; e = { list: [], errors: [], state: 'calcul', ready: null }; known.set(geometry, e); const A = {}; for (const k of ['position', 'normal', 'color', 'skinIndex', 'skinWeight', 'aMat']) { const a = geometry.attributes[k]; if (a) A[k] = { array: a.array, size: a.itemSize }; }
  // Maillage nu (pièces de machine, trois sommets par triangle) : un index de un en un suffit, les sommets confondus sont reconnus à leur place.
  const count = geometry.attributes.position?.count ?? 0, index = geometry.index?.array ?? (count >= 1500 ? Uint32Array.from({ length: count }, (_, i) => i) : null); if (!index || index.length < 1500) { e.state = 'inutile'; e.ready = Promise.resolve(e); return e; }
  e.ready = pool.run('levels', { attributes: A, index, steps }, { rank }).then(list => { for (const l of list) { e.list.push(sibling(geometry, l.index)); e.errors.push(l.error); } e.state = 'prêt'; geometry.addEventListener('dispose', () => { for (const g of e.list) g.dispose(); }); return e; }, err => { console.warn('niveaux', err); e.state = 'échec'; return e; }); return e;
}
