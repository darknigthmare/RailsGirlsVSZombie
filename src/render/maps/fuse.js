// Réunit les matières ordinaires d'un Kit en une seule, teinte par sommet : autant de couleurs, un seul appel de dessin.
import * as T from 'three';
import { pbr } from '../env.js';

export const tinted = (more = {}) => pbr({ color: 0xffffff, roughness: 0.62, metalness: 0.12, vertexColors: true, ...more }, { scale: 2.2, bump: 0.008, vary: 0.45, grime: 0.5 });
export function fuse(kit, list, M) {
  const all = [...kit.sets.keys()].filter(m => list?.has(m)); if (all.length < 2) return kit; const out = kit.sets.get(M) ?? [];
  for (const m of all) { for (const g of kit.sets.get(m)) { const n = g.attributes.position.count, a = new Float32Array(n * 3), c = m.userData.albedo ?? m.color.toArray(); for (let i = 0; i < n; i++) a.set(c, i * 3); g.setAttribute('color', new T.BufferAttribute(a, 3)); out.push(g); } kit.sets.delete(m); const o = kit.solids.get(m); if (o) { kit.solids.set(M, [...(kit.solids.get(M) ?? []), ...o]); kit.solids.delete(m); } }
  kit.sets.set(M, out); return kit;
}
