// Place libre à l'écran pendant le combat, en pixels. Fonctions pures : hud.js mesure, ce fichier décide. Rectangles { x, y, w, h }, coin haut gauche.
export const touching = (a, b, gap = 0) => a.x < b.x + b.w + gap && a.x + a.w + gap > b.x && a.y < b.y + b.h + gap && a.y + a.h + gap > b.y;
// Cercle libre autour du viseur : 15 % de la hauteur de l'écran, au moins le réticule et ses munitions. Rendu comme un carré, plus simple à éviter.
export const halo = (x, y, height) => { const r = Math.max(74, height * 0.15); return { x: x - r, y: y - r, w: r * 2, h: r * 2 }; };
// Alertes de même sens qui se toucheraient : une seule reste, avec leur nombre. pack : une seule quoi qu'il arrive (abordages d'un même côté). Rend [{ i, n }], i étant l'étiquette gardée.
export function merge(labels, gap = 6) {
  const kept = []; labels.forEach((l, i) => { const same = kept.find(k => labels[k.i].key === l.key && (l.pack || k.all.some(j => touching(labels[j], l, gap)))); if (same) { same.n++; same.all.push(i); } else kept.push({ i, n: 1, all: [i] }); }); return kept.map(({ i, n }) => ({ i, n }));
}
// Boîte de l'aide et des sous-titres : sous le viseur, au centre, entre les panneaux du bas. top : bord bas du cercle libre. Rend { x, w, top, bottom }.
export function lowBox(width, height, top, obstacles, { want = 640, margin = 12, gap = 8, need = 44 } = {}) {
  let best = null; const mid = width / 2;
  for (const bottom of [height - margin, ...obstacles.map(o => o.y - gap)]) {
    if (bottom > height - margin || bottom - top < need) continue; const band = { x: 0, y: top, w: width, h: bottom - top }; let a = margin, b = width - margin;
    for (const o of obstacles) if (touching(band, o, 0)) { if (o.x + o.w / 2 <= mid) a = Math.max(a, o.x + o.w + gap); else b = Math.min(b, o.x - gap); }
    const w = Math.min(want, b - a); if (w < 120) continue; const x = Math.min(b - w, Math.max(a, mid - w / 2)), score = w * Math.min(bottom - top, 150) - Math.abs(x + w / 2 - mid) * 60; if (!best || score > best.score) best = { x, w, top, bottom, score };
  }
  return best && { x: best.x, w: best.w, top: best.top, bottom: best.bottom };
}
// Qui reste dans la boîte quand tout n'y tient pas. L'annonce passe d'abord, puis le dernier sous-titre, l'aide, et les sous-titres plus anciens. parts : { say, hint, subs: [hauteurs] } ; rend la même forme, en vrai ou faux.
export function fit(room, { say = 0, hint = 0, subs = [] }, gap = 5) {
  let left = room; const take = v => { if (!v) return false; if (v > left) return false; left -= v + gap; return true; }, out = { subs: subs.map(() => false) }; out.say = take(say); if (subs.length) out.subs[subs.length - 1] = take(subs.at(-1)); out.hint = take(hint);
  for (let i = subs.length - 2; i >= 0; i--) if (!(out.subs[i] = take(subs[i]))) break; return out;
}
