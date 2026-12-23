// Les tâches lourdes. Chacune prend et rend des données simples (nombres, tableaux typés) ; elles tournent dans un Worker ou, à défaut, sur le fil principal.
import { weld, cut, simplify, prune, bounds } from '../stream/mesh.js';

// Tous les tampons d'un résultat, une seule fois chacun, pour les céder sans copie.
export function buffers(v, out = new Set()) { if (ArrayBuffer.isView(v)) { if (v.buffer instanceof ArrayBuffer) out.add(v.buffer); } else if (v && typeof v === 'object') for (const k in v) buffers(v[k], out); return [...out]; }
// BufferGeometry → données transportables, et le retour est dans geometry.js.
export function plain(g) { const attributes = {}; for (const [k, a] of Object.entries(g.attributes)) attributes[k] = { array: a.array, size: a.itemSize, normalized: a.normalized }; return { attributes, index: g.index?.array ?? null, groups: g.groups?.length ? g.groups : undefined }; }

// Vite remplace cet appel par la liste des fichiers présents ; sous Node il n'existe pas.
let builders = {}; try { builders = import.meta.glob(['../creatures/roster.js', '../creatures/taste.js', '../bosses.js', '../bosses/body.js', '../sculpt.js']); } catch { /* tests */ }
const load = name => builders[`../${name}.js`]?.() ?? Promise.resolve(null);
export const JOBS = {
  // Corps d'infecté : l'atelier des espèces (creatures/roster.js) est relancé ici et seule sa géométrie revient. far : version lointaine.
  async foe({ id, variant, plain: simple, level = 0, clean = false }) { const [m, k] = await Promise.all([load('creatures/roster'), load('creatures/taste')]), S = m?.ROSTER?.[id]; if (!S) return null; const old = k?.taste.clean; if (k) k.taste.clean = clean; try { return plain((simple && S.plain ? S.plain(variant) : S.make(variant)).geometry(level)); } finally { if (k) k.taste.clean = old; } },
  // Corps de boss : la fiche est relancée ici, seule la géométrie finie revient.
  async boss({ id }) { const [m, b] = await Promise.all([load('bosses'), load('bosses/body')]), S = m?.BOSS_SPECIES?.[id]; if (!S?.def?.build || !b?.Body) return null; const w = new b.Body(); w.h = S.def.h; S.def.build(w); const r = w.build(); return plain(r.geometry ?? r); },
  // Pilote : tenue, coiffure et tête cousues ici (pilots/bench.js), prêtes à poser.
  async pilot(d) { return (await import('../pilots/bench.js')).kit(d); },
  // Volumes fondus : mêmes arguments que sculpt(), le bruit sous forme { amp, f } car une fonction ne voyage pas.
  async sculpt({ parts, bones, opts = {}, noise }) { const { sculpt } = await load('sculpt') ?? await import('../sculpt.js'), n = noise && ((x, y, z) => noise.amp * Math.sin(x * noise.f + 1.3) * Math.sin(y * noise.f * 1.1) * Math.sin(z * noise.f + 0.7)); return plain(sculpt(parts, bones, { ...opts, noise: n })); },
  // Décor : soude et range un maillage par cellules.
  cut({ attributes, index, cell }) { const w = weld({ attributes, index }), c = cut(w.attributes.position.array, w.index, cell); return { attributes: w.attributes, index: c.index, parts: c.parts }; },
  // Niveaux d'un maillage complet (infecté, arme, générateur).
  levels({ attributes, index, steps }) { return simplify({ attributes, index }, steps).map(l => ({ index: l.index, error: l.error })); },
  // Niveaux des morceaux d'un décor : un tableau de listes d'index dans les sommets d'origine.
  partLevels({ attributes, index, parts, steps }) {
    return parts.map(({ start, count }) => {
      // Sommets du morceau seulement : le reste du décor n'a pas à être parcouru.
      const map = new Map(), back = [], ix = new Uint32Array(count); for (let i = 0; i < count; i++) { const v = index[start + i]; let k = map.get(v); if (k === undefined) { map.set(v, k = back.length); back.push(v); } ix[i] = k; }
      const local = {}; for (const [n, { array, size }] of Object.entries(attributes)) { const a = new Float32Array(back.length * size); back.forEach((v, k) => { for (let c = 0; c < size; c++) a[k * size + c] = array[v * size + c]; }); local[n] = { array: a, size }; }
      let last = count; const out = []; for (const l of simplify({ attributes: local, index: ix }, steps)) { const p = prune(local.position.array, l.index, l.error * 1.5); if (p.length > last * 0.85) continue; last = p.length; out.push({ index: p.map(v => back[v]), error: Math.max(l.error, 1e-4) }); } return out;
    });
  },
  // Pixels d'une texture calculée : fn est le nom d'une recette de textures.js (RECIPES).
  async pixels({ recipe, size, seed, opts }) { const { RECIPES } = await import('../stream/recipes.js'); return { data: RECIPES[recipe](size, seed, opts), size }; },
  bounds: ({ position, index }) => bounds(position, index)
};
