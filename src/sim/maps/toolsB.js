// Outils communs aux cartes M007 à M015 : voies obliques, passages obligés, annonces.
import { clamp } from '../core.js';

// Voie droite entre deux points. La plateforme regarde à gauche du sens de marche, comme sur une voie normale.
export function line([x0, z0], [x1, z1], y0 = 0, y1 = y0) {
  const l = Math.hypot(x1 - x0, z1 - z0), yaw = Math.atan2(-(z1 - z0), x1 - x0);
  return { min: -l / 2, max: l / 2, at: u => { const k = u / l + 0.5; return { x: x0 + (x1 - x0) * k, y: y0 + (y1 - y0) * k, z: z0 + (z1 - z0) * k, yaw }; } };
}
// Lien aller et retour. up : sens demandé pour aller de a vers b (1 = haut, −1 = bas).
export const both = (a, ua, b, ub, up = 1) => [{ track: a, u: ua, dir: up, to: b, toU: ub }, { track: b, u: ub, dir: -up, to: a, toU: ua }];
// Mur percé d'ouvertures : on ne le traverse que par une ouverture { x, half }.
export function gate(f, z, thick, openings) {
  if (f.boss || f.y > 2.5 || Math.abs(f.z - z) > thick + f.r) return;
  const o = openings.reduce((a, b) => (Math.abs(b.x - f.x) < Math.abs(a.x - f.x) ? b : a)), w = Math.max(0.1, o.half - f.r);
  f.x = clamp(f.x, o.x - w, o.x + w);
}
// Tout ce qu'une carte annonce passe par l'événement « map » : { map, what, text, x, z }.
export const say = (s, what, text, more = {}) => s.emit('map', { map: s.map.id, what, text, ...more });
export const pick = (random, list) => list[Math.floor(random() * list.length) % list.length];
// Points d'un cercle, angle 0 vers −z.
export const polar = (degrees, r) => { const a = degrees * Math.PI / 180; return { x: Math.sin(a) * r, z: -Math.cos(a) * r }; };
// Remet un objet interactif en place s'il a disparu.
export function restore(s, make) { const p = make(); if (!s.props.some(o => o.id === p.id)) s.addProp(p); }
// Rythme propre d'une carte (D294), sans tirage : fait passer chaque groupe de la journée par une autre de ses entrées. lanes : abscisses des entrées ; pick(groupe) → rang de l'entrée, ou undefined pour ne rien changer.
// groupe : { at, lane, n, list }, n : son rang dans la journée. Une formation reste entière et garde son dessin.
export function steer(s, lanes, pick) {
  const groups = []; let last = {}; for (const q of s.queue) { const k = q.formation; if (k && !q.lead && last[k]) last[k].list.push(q); else { const g = { at: q.at, list: [q], n: groups.length }; if (k) last[k] = g; groups.push(g); } }
  const near = x => lanes.reduce((a, l, i) => (Math.abs(l - x) < Math.abs(lanes[a] - x) ? i : a), 0), edge = s.map.bounds.x - 0.5;
  for (const g of groups) for (const q of g.list) { const lane = near(q.x), to = pick({ ...g, lane }); if (to !== undefined && to !== lane) q.x = clamp(q.x - lanes[lane] + lanes[to], -edge, edge); }
  return groups;
}
