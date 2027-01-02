// Écarte les étiquettes d'alerte des messages et les unes des autres. Rectangles en pixels : { x, y, w, h } (coin haut gauche).
// Les dangers sont placés d'abord et restent toujours visibles. Une autre étiquette monte ou descend un peu ; si la place manque, elle se cache et sa flèche contre le réticule prend le relais.
// clear : cercle libre autour du viseur. Personne n'y entre, pas même un danger : il se range à côté, vers sa menace (side : -1 gauche, 1 droite).
import { touching as hit } from './room.js';
export function place(labels, blocks, { top, bottom, reach = 90, gap = 6, clear = null, width = Infinity }) {
  const taken = clear ? [...blocks, clear] : [...blocks], out = labels.map(() => null), order = labels.map((l, i) => i).sort((a, b) => !!labels[b].danger - !!labels[a].danger || a - b);
  for (const i of order) {
    const l = labels[i], free = p => p.y >= top && p.y + l.h <= bottom && !taken.some(b => hit({ ...l, ...p }, b, gap)), beside = clear && [clear.x - l.w - gap - 1, clear.x + clear.w + gap + 1].filter(x => x >= 0 && x + l.w <= width), aim = beside && (l.side > 0 ? beside.at(-1) : beside[0]);
    // Seules positions utiles : la sienne, puis juste au-dessus ou juste au-dessous de chaque obstacle ; et, près du viseur, les mêmes hauteurs de part et d'autre du cercle. La plus proche gagne.
    const near = clear && hit(l, clear, gap), xs = near && beside.length ? [aim, ...beside.filter(x => x !== aim)] : [l.x], ys = [l.y, ...taken.flatMap(b => [b.y - l.h - gap - 0.5, b.y + b.h + gap + 0.5])], cost = p => Math.abs(p.y - l.y) + (near && p.x !== aim ? 200 : 0);
    const spots = xs.flatMap(x => ys.map(y => ({ x, y }))).filter(free).sort((a, b) => cost(a) - cost(b)), p = spots.find(v => l.danger || Math.abs(v.y - l.y) <= reach);
    out[i] = p ?? (l.danger ? { x: near ? aim ?? l.x : l.x, y: l.y } : null); if (out[i]) taken.push({ ...l, ...out[i] });
  }
  return out;
}
export const spread = (labels, blocks, box) => place(labels, blocks, box).map(p => (p ? p.y : null));
