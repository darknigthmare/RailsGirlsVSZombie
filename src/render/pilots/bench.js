// Établi : coud une tenue, une coiffure ou une tête et rend des tableaux simples. Appelé sur place par pilot.js, ou dans un Worker par la tâche « pilot » de workers/jobs.js.
import { bible } from '../../sim/core.js';
import { morph } from './body.js';
import { headGeometry } from './head.js';
import { buildHair } from './hair.js';
import { tailorFor } from './outfit.js';
import { HEROES, MORPHS } from './heroes.js';

const HEIGHT = Object.fromEntries(Object.values(bible.heroes).map(h => [h.name, h.height]));
// Allure d'illustration : membres un peu plus fins, jambes un peu plus longues que le modèle anatomique.
const slim = m => ({ ...m, rib: m.rib * 0.975, waist: m.waist * 0.97, thigh: m.thigh * 0.93, calf: m.calf * 0.95, arms: (1 + (m.arms - 1) * 0.6) * 0.84, shoulders: (1 + (m.shoulders - 1) * 0.6) * 0.925, neck: (m.neck ?? 1) * 0.9, legs: m.legs * 1.025 });
const figure = h => { const m = slim(MORPHS[h.morph]); for (const [k, x] of Object.entries(h.fig ?? {})) m[k] = (m[k] ?? 1) * x; return m; };
let last = null;
export function fitOf(hero) { if (last?.hero !== hero) last = { hero, fit: morph({ ...figure(HEROES[hero]), height: HEIGHT[hero] ?? 170 }) }; return last.fit; }

const pack = list => Object.fromEntries(list.map(([n, array, size]) => [n, { array, size }]));
export function outfit({ hero, id, level }) {
  const t = tailorFor(id, level, hero), g = t.build(fitOf(hero)), attributes = {}; for (const [n, a] of Object.entries(g.attributes)) attributes[n] = { array: a.array, size: a.itemSize };
  return { geo: { attributes, index: g.index.array }, heel: t.heel ?? { h: 0, th: 0 }, hat: t.flags.hat, skirt: t.flags.skirt };
}
export function hair({ cut, hat }) {
  const H = buildHair(cut, { hat }), p = H.pos, low = new Array(9).fill(9), f = a => (ArrayBuffer.isView(a) ? a : Float32Array.from(a));
  // Bas de la frange : place l'ombre portée sur le front.
  for (let i = 0; i < p.length; i += 3) if (p[i + 2] > 0.07 && Math.abs(p[i]) < 0.045 && p[i + 1] > 1.565) { const b = Math.floor((p[i] + 0.045) / 0.01001); if (p[i + 1] < low[b]) low[b] = p[i + 1]; }
  const seen = low.filter(y => y < 9), line = seen.length > 4 ? seen.reduce((a, b) => a + b, 0) / seen.length - 0.004 : 1.72;
  return { geo: { attributes: pack([['position', f(H.pos), 3], ['normal', f(H.nor), 3], ['aTan', f(H.tan), 3], ['aHair', f(H.hair), 4], ['aTone', f(H.tone), 4]]), index: Uint32Array.from(H.idx) }, chains: H.chains, holo: H.holo, energy: H.energy, line };
}
export function head({ hero }) { const h = headGeometry(HEROES[hero].f); return { geo: { attributes: pack([['position', h.pos, 3], ['normal', h.nor, 3], ['aRef', h.ref, 4]]), index: h.idx } }; }
// Tout ce qui manque pour une tenue, en un seul voyage. need : { outfit, hair, head }. warm : met seulement l'établi en route (corps de base, patrons), pour que le premier changement ne l'attende pas.
export function kit({ hero, id, level, cut, need, hat, warm }) { if (warm) { outfit({ hero: 'Ashley', id: 'C001', level: 0 }); return null; } const o = need.outfit ? outfit({ hero, id, level }) : null; return { outfit: o, hair: need.hair ? hair({ cut, hat: o ? o.hat : hat }) : null, head: need.head ? head({ hero }) : null }; }
