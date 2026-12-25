// Étiquettes de noms : quand deux se gênent, la seconde monte juste au-dessus de la première. L'ordre est celui de la liste, jamais celui de l'écran :
// deux personnes qui se croisent n'échangent pas leurs places d'une image à l'autre.
const GAP = 3;
// boxes : { x, y, w, h }, centrées en x et posées sur y (bord bas). Renvoie de combien chacune doit monter.
export function settle(boxes) {
  const done = [];
  return boxes.map(({ x, y, w, h }) => {
    let b = y, hit; const over = q => Math.abs(q.x - x) < (q.w + w) / 2 + GAP && b > q.y - q.h - GAP && b - h < q.y + GAP;
    while ((hit = done.find(over))) b = hit.y - hit.h - GAP;
    done.push({ x, y: b, w, h }); return y - b;
  });
}
