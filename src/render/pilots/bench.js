// Établi : coud une tenue, une coiffure ou une tête et rend des tableaux simples. Appelé sur place par pilot.js, ou dans un Worker par la tâche « pilot » de workers/jobs.js.
import { morph, NAMES } from './body.js';
import { padding } from './garde.js';
import { headGeometry } from './head.js';
import { buildHair } from './hair.js';
import { tailorFor } from './outfit.js';
import { drapeMap } from './drape.js';
import { formOf, shapeKey } from './creator.js';

// Allure d'illustration : membres un peu plus fins, jambes un peu plus longues que le modèle anatomique.
const slim = m => ({ ...m, rib: m.rib * 0.975, waist: m.waist * 0.97, thigh: m.thigh * 0.93, calf: m.calf * 0.95, arms: (1 + (m.arms - 1) * 0.6) * 0.81, shoulders: (1 + (m.shoulders - 1) * 0.6) * 0.89, neck: (1 + ((m.neck ?? 1) - 1) * 1.2) * 0.9, legs: m.legs * 1.025 });
const figure = h => { const m = slim(h.body); for (const [k, x] of Object.entries(h.fig ?? {})) m[k] = (m[k] ?? 1) * x; return m; };
let last = null;
export function fitOf(hero, look) { const key = hero + shapeKey(look, 'body'); if (last?.key !== key) { const h = formOf(hero, look); last = { key, fit: morph({ ...figure(h), height: h.height }) }; } return last.fit; }

const pack = list => Object.fromEntries(list.map(([n, array, size]) => [n, { array, size }]));
// Regroupe les sommets proches et de même orientation : un tiers des triangles, même silhouette. Sert au trait et aux ombres.
export function coarse(A, index, cell = 0.0105) {
  const P = A.position.array, N = A.normal.array, M = A.aMat?.array, B = A.skinIndex?.array, n = P.length / 3, map = new Uint32Array(n), cells = new Map(); for (let v = 0; v < n; v++) { const c = i => Math.floor(P[v * 3 + i] / cell) + 200, k = ((c(0) * 512 + c(1)) * 512 + c(2)) * 8 + (N[v * 3] > 0 ? 1 : 0) + (N[v * 3 + 1] > 0 ? 2 : 0) + (N[v * 3 + 2] > 0 ? 4 : 0), id = M ? `${k}|${M[v * 4]}|${M[v * 4 + 3]}|${B[v * 4]}` : k, e = cells.get(id); if (e === undefined) { cells.set(id, v); map[v] = v; } else map[v] = e; }
  const turned = (a, b, c) => { a *= 3; b *= 3; c *= 3; const ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2]; return (uy * vz - uz * vy) * (N[a] + N[b] + N[c]) + (uz * vx - ux * vz) * (N[a + 1] + N[b + 1] + N[c + 1]) + (ux * vy - uy * vx) * (N[a + 2] + N[b + 2] + N[c + 2]) <= 0; };
  const out = [], seen = new Set(); for (let i = 0; i < index.length; i += 3) { const a = map[index[i]], b = map[index[i + 1]], c = map[index[i + 2]]; if (a === b || b === c || a === c || turned(a, b, c)) continue; const m = Math.min(a, b, c), k = m === a ? `${a}|${b}|${c}` : m === b ? `${b}|${c}|${a}` : `${c}|${a}|${b}`; if (seen.has(k)) continue; seen.add(k); out.push(a, b, c); }
  return Uint32Array.from(out);
}
export function outfit({ hero, id, level, look }) {
  const t = tailorFor(id, level, hero), fit = fitOf(hero, look), g = t.build(fit), attributes = {}; for (const [n, a] of Object.entries(g.attributes)) attributes[n] = { array: a.array, size: a.itemSize };
  return { geo: { attributes, index: g.index.array, low: coarse(attributes, g.index.array) }, heel: t.heel ?? { h: 0, th: 0 }, hat: t.flags.hat, skirt: t.flags.skirt, pad: padding(attributes.aRest.array, attributes.skinIndex.array, attributes.skinWeight.array, NAMES), drape: drapeMap(attributes.position.array, attributes.aMat.array, attributes.skinIndex.array, attributes.skinWeight.array, fit.joints.chest, fit.S, g.index.array) };
}
export function hair({ cut, hat }) {
  const H = buildHair(cut, { hat }), p = H.pos, low = new Array(9).fill(9), f = a => (ArrayBuffer.isView(a) ? a : Float32Array.from(a));
  // Bas de la frange : place l'ombre portée sur le front.
  for (let i = 0; i < p.length; i += 3) if (p[i + 2] > 0.07 && Math.abs(p[i]) < 0.045 && p[i + 1] > 1.565) { const b = Math.floor((p[i] + 0.045) / 0.01001); if (p[i + 1] < low[b]) low[b] = p[i + 1]; }
  // Au-dessus de 1,62 m, ce n'est plus une frange mais la lisière du front : pas d'ombre portée.
  const seen = low.filter(y => y < 9), mid = seen.reduce((a, b) => a + b, 0) / (seen.length || 1), line = seen.length > 4 && mid < 1.624 ? mid - 0.004 : 1.72;
  const attributes = pack([['position', f(H.pos), 3], ['normal', f(H.nor), 3], ['aTan', f(H.tan), 3], ['aHair', f(H.hair), 4], ['aTone', f(H.tone), 4], ['aSide', f(H.side), 1]]), index = Uint32Array.from(H.idx);
  // Vus de loin, les brins détachés ne portent ni trait ni ombre ; au poste de tir ils restent, réduits à une face, pour que la masse et le dégradé ne changent pas. hair.js donne ces versions avec la chevelure.
  return { geo: { attributes, index, mid: Uint32Array.from(H.mid), trait: Uint32Array.from(H.trait), low: Uint32Array.from(H.low) }, chains: H.chains, holo: H.holo, energy: H.energy, line, root: H.root };
}
export function head({ hero, look }) { const h = headGeometry(formOf(hero, look).f), attributes = pack([['position', h.pos, 3], ['normal', h.nor, 3], ['aRef', h.ref, 4]]); return { geo: { attributes, index: h.idx, low: coarse(attributes, h.idx, 0.014), mid: coarse(attributes, h.idx, 0.006) } }; }
// Tout ce qui manque pour une tenue, en un seul voyage. need : { outfit, hair, head }. warm : met seulement l'établi en route (corps de base, patrons), pour que le premier changement ne l'attende pas.
export function kit({ hero, id, level, cut, need, hat, warm, look }) { if (warm) { outfit({ hero: 'Ashley', id: 'C001', level: 0 }); return null; } const o = need.outfit ? outfit({ hero, id, level, look }) : null; return { outfit: o, hair: need.hair ? hair({ cut, hat: o ? o.hat : hat }) : null, head: need.head ? head({ hero, look }) : null }; }
