// Formes coulées : corps d'une seule pièce par sections (du rond au presque carré), lames affûtées, gaines annelées, écailles et moyeux dentés.
import * as T from 'three';

const TAU = Math.PI * 2, { abs, sign, cos, sin, min, max } = Math, mix = (a, b, t) => a + (b - a) * t;
const crossings = (pts, z) => { const c = []; pts.forEach(([a, b], i) => { const [e, f] = pts[(i + 1) % pts.length]; if ((a <= z) !== (e <= z)) c.push(b + (f - b) * (z - a) / (e - a)); }); return c.sort((p, q) => p - q); };

// Marque les peaux coulées pour edgeField : seules leurs coupes nettes comptent comme des arêtes.
export const CAST = -7;
// Corps par sections [z, y, demi-largeur, demi-hauteur], d'arrière en avant ou l'inverse. square : 2 = rond, 6 = presque carré.
export function hull(rows, { square = 4, n = 28, x = 0 } = {}) {
  const line = [...rows].sort((a, b) => a[0] - b[0]), at = [], index = [], k = 2 / square;
  const spot = ([z, y, w, h], i) => { const a = (i + 0.5) / n * TAU, c = cos(a), s = sin(a); return [x + sign(c) * abs(c) ** k * w, y + sign(s) * abs(s) ** k * h, z]; };
  line.forEach((row, r) => { for (let i = 0; i < n; i++) { at.push(...spot(row, i)); if (r) { const p = (r - 1) * n + i, q = (r - 1) * n + (i + 1) % n; index.push(p, q, q + n, p, q + n, p + n); } } });
  // Bouts plats, sommets séparés pour garder l'arête nette.
  for (const [row, front] of [[line[0], true], [line.at(-1), false]]) { const s = at.length / 3; for (let i = 0; i < n; i++) at.push(...spot(row, i)); for (let i = 1; i < n - 1; i++) index.push(s, s + (front ? i + 1 : i), s + (front ? i : i + 1)); }
  const g = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(at, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(at.length / 3 * 2).fill(CAST), 2)); g.setIndex(index); g.computeVertexNormals(); return g;
}
// Sections tirées d'une silhouette de côté [[z, y], …] : rend null si elle se replie sur elle-même (crosse, crochet), auquel cas on garde l'extrusion.
export function castRows(points, w, { taper = 0.16, round = 0.022, crown = 0.05, steps = 12 } = {}) {
  const zs = points.map(p => p[0]), z0 = min(...zs), z1 = max(...zs), l = z1 - z0, cuts = new Set(); if (l < 0.12) return null;
  for (const z of zs) for (const d of [-0.012, 0.012]) if (z + d > z0 + 0.003 && z + d < z1 - 0.003) cuts.add(z + d);
  for (let i = 1; i < steps; i++) cuts.add(z0 + l * i / steps); cuts.add(z0 + 0.0025); cuts.add(z1 - 0.0025); cuts.add(z0 + round); cuts.add(z1 - round);
  const rows = [];
  for (const z of [...cuts].sort((a, b) => a - b)) {
    const c = crossings(points, z); if (c.length !== 2) return null; const t = (z - z0) / l, end = min(1, min(z - z0, z1 - z) / round), soft = 1 - (1 - end) ** 2 * 0.2, belly = 1 - taper * max(0, 1 - min(t, 1 - t) / 0.2) ** 2;
    if (rows.length && z - rows.at(-1)[0] < 0.004) continue; rows.push([z, (c[0] + c[1]) / 2, w / 2 * belly * soft * (1 + crown * sin(t * Math.PI)), max(0.003, (c[1] - c[0]) / 2 * (0.9 + 0.1 * soft))]);
  }
  return rows.length > 3 ? rows : null;
}
// Distance de l'axe à la peau du corps au point (z, y), pour y poser vis et appareils ; -1 hors du corps.
export function skin(rows, z, y, square = 5) {
  const i = rows.findIndex(r => r[0] >= z); if (i < 1) return -1; const a = rows[i - 1], b = rows[i], t = (z - a[0]) / (b[0] - a[0]), v = abs(y - mix(a[1], b[1], t)) / mix(a[3], b[3], t); return v >= 1 ? -1 : mix(a[2], b[2], t) * (1 - v ** square) ** (1 / square);
}
// Lame découpée puis affûtée sur tout son bord : le biseau est large, le plat étroit.
export function blade(points, w) {
  let a = 0; points.forEach(([x, y], i) => { const [e, f] = points[(i + 1) % points.length]; a += (x * f - e * y) / 2; });
  const long = max(...points.map(p => max(...points.map(q => Math.hypot(p[0] - q[0], p[1] - q[1]))))), size = min(w * 0.8, abs(a) / long * 0.3), t = w * 0.42;
  const g = new T.ExtrudeGeometry(new T.Shape(points.map(p => new T.Vector2(p[0], p[1]))), { depth: w - 2 * t, bevelEnabled: true, bevelSize: size, bevelOffset: -size, bevelThickness: t, bevelSegments: 1, curveSegments: 6 });
  return g.translate(0, 0, -(w - 2 * t) / 2).rotateY(-Math.PI / 2);
}
// Gaine annelée le long d'une courbe : tuyau souple, ses anneaux et ses deux embouts.
export function hose(k, role, path, r, turns, tip = 'brass') {
  const curve = new T.CatmullRomCurve3(path.map(p => new T.Vector3(...p))), up = new T.Vector3(0, 0, 1), q = new T.Quaternion(); k.add(new T.TubeGeometry(curve, turns * 2, r * 0.86, 7), role);
  for (let i = 0; i < turns; i++) { const t = (i + 0.5) / turns, p = curve.getPointAt(t); k.add(new T.TorusGeometry(r * 0.86, r * 0.26, 4, 8).applyQuaternion(q.setFromUnitVectors(up, curve.getTangentAt(t))), role, p.x, p.y, p.z); }
  for (const t of [0.02, 0.98]) { const p = curve.getPointAt(t); k.add(new T.CylinderGeometry(r * 1.45, r * 1.45, r * 2.4, 6).rotateX(Math.PI / 2).applyQuaternion(q.setFromUnitVectors(up, curve.getTangentAt(t))), tip, p.x, p.y, p.z); }
}
// Écailles de blindage couchées vers l'arrière, chacune un peu relevée sur la suivante. top(z) : hauteur du dos ; half(z) : demi-largeur.
export function scales(k, roles, z0, z1, n, half, top) {
  for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, z = mix(z1, z0, t), l = (z1 - z0) / n * 0.95, w = half * (1 - 0.3 * abs(t - 0.45)); k.add(new T.SphereGeometry(1, 14, 5, 0, TAU, 0, Math.PI / 2).scale(w, 0.02, l).rotateX(0.16), roles[i % roles.length], 0, top(z) - 0.004, z); }
}
// Moyeu rond, denté et boulonné, sur les deux flancs.
export function hub(k, z, y, r, half, role = 'steel', face = 'dark', teeth = 14) {
  const R = Math.PI / 2; k.rod(role, r, half * 2, 0, y, z, 0, 0, R, r, 28); k.rod(face, r * 0.76, half * 2 + 0.008, 0, y, z, 0, 0, R, r * 0.76, 24); k.rod(role, r * 0.32, half * 2 + 0.022, 0, y, z, 0, 0, R, r * 0.26, 6);
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; k.rod(role, r * 0.09, half * 2 + 0.014, 0, y + sin(a) * r * 0.54, z + cos(a) * r * 0.54, 0, 0, R, r * 0.09, 6); }
  for (let i = 0; i < teeth; i++) { const a = i / teeth * TAU; k.box(role, half * 1.7, r * 0.15, r * 0.15, 0, y + sin(a) * r, z + cos(a) * r, -a, 0, 0, 0); }
}
