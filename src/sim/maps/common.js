// Outils et valeurs par défaut des cartes. Une carte exporte seulement ce qui la distingue.
import { RAIL, SLOTS, SPAWN_Z } from '../core.js';
export const straight = (half = RAIL.half, x0 = 0, y = 0, z = 0) => ({ min: -half, max: half, at: u => ({ x: x0 + u, y, z, yaw: 0 }) });
// Arc de cercle vu de l'intérieur vers l'extérieur : la plateforme tourne autour du réseau et tire vers le dehors. a = angle, 0 regarde vers −z.
export const ring = (radius, from = -Math.PI, to = Math.PI, { x = 0, y = 0, z = 0 } = {}) => ({ min: from * radius, max: to * radius, loop: to - from > 6.28, at: u => { const a = u / radius; return { x: x + Math.sin(a) * radius, y, z: z - Math.cos(a) * radius, yaw: -a }; } });
// Voie qui passe par des points [x, z] ou [x, y, z], à longueur d'arc constante : 1 en u vaut 1 m. La plateforme regarde à gauche du sens de marche
// (de l'ouest vers l'est : elle regarde le nord, −z). origin : place de u = 0, de 0 (premier point) à 1 (dernier).
export function path(points, { loop = false, origin = 0, step = 0.25 } = {}) {
  const P = points.map(p => (p.length === 2 ? [p[0], 0, p[1]] : p)), n = P.length, get = i => (loop ? P[(i + n * 4) % n] : P[Math.min(n - 1, Math.max(0, i))]), spans = loop ? n : n - 1, lut = [];
  const cat = (a, b, c, d, t) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
  const at = q => { const i = Math.min(spans - 1, Math.floor(q)), t = q - i, [a, b, c, d] = [get(i - 1), get(i), get(i + 1), get(i + 2)]; return [0, 1, 2].map(k => cat(a[k], b[k], c[k], d[k], t)); };
  let length = 0, last = at(0); lut.push([0, ...last]); const fine = Math.ceil(spans * 60);
  for (let j = 1; j <= fine; j++) { const p = at(j / fine * spans * (1 - 1e-9)); length += Math.hypot(p[0] - last[0], p[1] - last[1], p[2] - last[2]); lut.push([length, ...p]); last = p; }
  const where = d => { let lo = 0, hi = lut.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (lut[m][0] <= d) lo = m; else hi = m; } const [a, b] = [lut[lo], lut[hi]], k = (d - a[0]) / Math.max(1e-6, b[0] - a[0]); return [1, 2, 3].map(i => a[i] + (b[i] - a[i]) * k); };
  const wrap = d => (loop ? ((d % length) + length) % length : Math.min(length, Math.max(0, d))), min = -length * origin;
  return { min, max: min + length, loop, at: u => { const d = wrap(u - min), p = where(d), a = where(wrap(d - step)), b = where(wrap(d + step)); return { x: p[0], y: p[1], z: p[2], yaw: Math.atan2(-(b[2] - a[2]), b[0] - a[0]) }; } };
}
// u de la voie le plus proche d'un point : sert à poser les aiguillages.
export function nearest(track, x, z) { let best = Infinity, at = 0; for (let u = track.min; u <= track.max; u += 0.1) { const p = track.at(u), d = Math.hypot(p.x - x, p.z - z); if (d < best) { best = d; at = u; } } return at; }
// Aiguillage à double sens : dir est la touche qui fait passer de a à b, l'autre ramène.
export const link = (a, u, b, v, dir = 1, more = {}) => [{ track: a, u, dir, to: b, toU: v, ...more }, { track: b, u: v, dir: -dir, to: a, toU: u, ...more }];
// Annonce d'une carte, lue par l'interface et le son : { title, text, kind, x, z, sound }.
export const say = (s, kind, title, text = '', more = {}) => s.emit('map', { map: s.map.id, kind, title, text, ...more });
export const dropProp = (s, id) => { s.props = s.props.filter(p => p.id !== id); };
export const pickBy = (random, weights) => { let r = random() * weights.reduce((a, b) => a + b, 0); return Math.max(0, weights.findIndex(w => (r -= w) < 0)); };
export const defaults = {
  tracks: [straight()], links: [], slots: SLOTS, bounds: { x: 15, near: -10, far: -40 }, obstacles: [], effects: [],
  // Trois bouches : l'avenue seule avant le jour 3, puis les rues est et ouest.
  mouth(random, day) { const m = day < 3 ? 0 : Math.floor(random() * 3) - 1; return { x: m * 9 + (random() - 0.5) * (day < 3 ? 18 : 8), z: SPAWN_Z }; },
  props: () => []
};
