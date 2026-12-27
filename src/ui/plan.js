// Plan de la boutique : positions des emplacements en pour cent, écartées juste assez pour que deux cases ne se recouvrent jamais, même sur téléphone.
// CELL : taille d'une case (2,9 rem) dans le plus petit plan affiché ; le haut reste au message « La horde arrive par ici ».
export const CELL = { w: 10.9, h: 24 }, AREA = { left: 6, right: 94, top: 21, bottom: 88 };
export function spread(points, cell = CELL, area = AREA) {
  const list = points.map(p => ({ ...p })), hold = p => { p.x = Math.min(area.right, Math.max(area.left, p.x)); p.y = Math.min(area.bottom, Math.max(area.top, p.y)); }; list.forEach(hold);
  for (let turn = 0; turn < 600; turn++) {
    let moved = false;
    for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) {
      const a = list[i], b = list[j], dx = b.x - a.x, dy = b.y - a.y, px = cell.w - Math.abs(dx), py = cell.h - Math.abs(dy); if (px <= 0.01 || py <= 0.01) continue;
      // Le plus court chemin, compté en largeurs de case ; coincées contre un bord, elles glissent de côté.
      const side = px / cell.w < py / cell.h + (turn > 120 ? 0.5 : 0) + (turn > 300 ? 9 : 0), way = side ? (dx < 0 || (dx === 0 && i % 2) ? -1 : 1) : dy < 0 ? -1 : 1, d = (side ? px : py) / 2 + 0.01, k = side ? 'x' : 'y';
      a[k] -= way * d; b[k] += way * d; hold(a); hold(b); moved = true;
    }
    if (!moved) break;
  }
  return list;
}
