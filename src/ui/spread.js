// Écarte les étiquettes d'alerte des messages et les unes des autres. Rectangles en pixels : { x, y, w, h } (coin haut gauche).
// Les dangers sont placés d'abord et restent toujours visibles. Une autre étiquette monte ou descend un peu ; si la place manque, elle se cache et sa flèche contre le réticule prend le relais.
const hit = (a, b, gap) => a.x < b.x + b.w + gap && a.x + a.w + gap > b.x && a.y < b.y + b.h + gap && a.y + a.h + gap > b.y;
export function spread(labels, blocks, { top, bottom, reach = 90, gap = 6 }) {
  const taken = [...blocks], out = labels.map(() => null), order = labels.map((l, i) => i).sort((a, b) => !!labels[b].danger - !!labels[a].danger || a - b);
  for (const i of order) {
    const l = labels[i], free = y => y >= top && y + l.h <= bottom && !taken.some(b => hit({ ...l, y }, b, gap));
    // Seules positions utiles : la sienne, puis juste au-dessus ou juste au-dessous de chaque obstacle. La plus proche gagne.
    const spots = [l.y, ...taken.flatMap(b => [b.y - l.h - gap, b.y + b.h + gap])].filter(free).sort((a, b) => Math.abs(a - l.y) - Math.abs(b - l.y)), y = spots.find(v => l.danger || Math.abs(v - l.y) <= reach);
    out[i] = y ?? (l.danger ? l.y : null); if (out[i] !== null) taken.push({ ...l, y: out[i] });
  }
  return out;
}
