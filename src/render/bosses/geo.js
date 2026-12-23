// Pièces rigides communes : plaques cabossées, chaînes, draps déchirés, dents, tuyaux, plumes.
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { seeded } from '../kit.js';

const memo = new Map(), keep = (key, fn) => { if (!memo.has(key)) memo.set(key, fn()); return memo.get(key); };
const noisy = (x, y, z, s) => Math.sin(x * 5.1 + s) * Math.sin(y * 4.3 + s * 2) * Math.sin(z * 6.7 + s * 3) + 0.5 * Math.sin(x * 11 + y * 9 + s);
export const box = (w, h, d, r = 0.02) => keep(`b${w},${h},${d},${r}`, () => { r = Math.min(r, w / 2.2, h / 2.2, d / 2.2); return new RoundedBoxGeometry(w, h, d, 2, r); });
export const cyl = (r1, r2, h, n = 16, open = false) => keep(`c${r1},${r2},${h},${n},${open}`, () => new T.CylinderGeometry(r1, r2, h, n, 1, open));
export const cone = (r, h, n = 7) => keep(`k${r},${h},${n}`, () => new T.ConeGeometry(r, h, n, 2));
export const sphere = (r, n = 14) => keep(`s${r},${n}`, () => new T.SphereGeometry(r, n, Math.ceil(n * 0.7)));
// Calotte : épaulière, casque, coque. a : ouverture en radians ; dent : cabossage.
export const dome = (r, a = 1.4, { dent = 0.03, seed = 1, n = 22, thick = 0.08 } = {}) => { const out = new T.SphereGeometry(r, n, Math.ceil(n * 0.6), 0, 6.2832, 0, a), p = out.attributes.position; for (let i = 0; i < p.count; i++) { const k = 1 + dent * noisy(p.getX(i) / r, p.getY(i) / r, p.getZ(i) / r, seed); p.setXYZ(i, p.getX(i) * k, p.getY(i) * k, p.getZ(i) * k); } out.computeVertexNormals(); return join([[out], [new T.TorusGeometry(r * Math.sin(a), r * thick, 6, n * 2), 0, r * Math.cos(a), 0, 1.5708]]); };
export const ring = (R, r, n = 20, arc = 6.2832) => keep(`t${R},${r},${n},${arc}`, () => new T.TorusGeometry(R, r, 7, n, arc));
export const rock = (r, s = 1) => keep(`r${r},${s}`, () => { const g = new T.IcosahedronGeometry(r, 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const k = 1 + 0.22 * noisy(p.getX(i) / r, p.getY(i) / r, p.getZ(i) / r, s); p.setXYZ(i, p.getX(i) * k, p.getY(i) * k, p.getZ(i) * k); } g.computeVertexNormals(); return g; });
// Contour extrudé : pts [[x, y]…], trous facultatifs.
export function plate(pts, depth = 0.03, bevel = 0.012, holes = []) { const s = new T.Shape(pts.map(q => new T.Vector2(...q))); for (const h of holes) s.holes.push(new T.Path(h.map(q => new T.Vector2(...q)))); const g = new T.ExtrudeGeometry(s, { depth, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2, curveSegments: 8 }); g.translate(0, 0, -depth / 2); return g; }
export const rect = (x, y, w, h) => [[x - w / 2, y - h / 2], [x - w / 2, y + h / 2], [x + w / 2, y + h / 2], [x + w / 2, y - h / 2]];
// Tôle bombée et cabossée ; bend : rayon de courbure autour de y.
export function dented(w, h, d = 0.03, { bend = 0, dent = 0.03, seed = 1, n = 12 } = {}) {
  const g = new T.BoxGeometry(w, h, d, n, n, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); let z = p.getZ(i); z += dent * noisy(x / w * 2.2, y / h * 2.2, 0.4, seed); if (bend) { const a = x / bend; p.setX(i, Math.sin(a) * (bend + z)); z = Math.cos(a) * (bend + z) - bend; } p.setZ(i, z); } g.computeVertexNormals(); return g;
}
export const tube = (pts, r = 0.02, n = 24, sides = 7) => new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(q => new T.Vector3(...q))), n, r, sides);
// Drap pendu : de y = 0 à −h, bord déchiré, trous ; fold : plis ; wrap : enroulé sur un rayon.
export function cloth(w, h, { nx = 14, ny = 18, rag = 0.18, fold = 0.03, folds = 5, wrap = 0, seed = 3, flare = 0 } = {}) {
  const R = seeded(seed * 977 + 13), g = new T.PlaneGeometry(w, h, nx, ny), p = g.attributes.position, cut = Array.from({ length: nx + 1 }, () => 1 - R() * rag); g.translate(0, -h / 2, 0);
  for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const k = j * (nx + 1) + i, v = j / ny; let x = p.getX(k) * (1 + flare * v), y = -v * h * cut[i], z = Math.sin(i / nx * folds * 6.283 + seed) * fold * (0.35 + v); if (wrap) { const a = x / wrap; x = Math.sin(a) * (wrap + z + flare * v * wrap * 0.5); z = Math.cos(a) * (wrap + z + flare * v * wrap * 0.5) - wrap; } p.setXYZ(k, x, y, z); }
  const ix = []; for (let q = 0; q < g.index.count; q += 6) { const j = Math.floor(q / 6 / nx) / ny; if (R() < 0.05 * j * 2) continue; for (let a = 0; a < 6; a++) ix.push(g.index.getX(q + a)); } g.setIndex(ix); g.computeVertexNormals(); return g;
}
// Assemble plusieurs pièces : [géométrie, x, y, z, rx, ry, rz, sx, sy, sz].
export function join(list) {
  const pos = [], nor = [], ix = []; const m = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), N = new T.Matrix3(), v = new T.Vector3();
  for (const [g, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx] of list) { m.compose(new T.Vector3(x, y, z), q.setFromEuler(e.set(rx, ry, rz)), new T.Vector3(sx, sy, sz)); N.getNormalMatrix(m); const o = pos.length / 3, p = g.attributes.position, n = g.attributes.normal; for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(m); pos.push(v.x, v.y, v.z); v.fromBufferAttribute(n, i).applyMatrix3(N).normalize(); nor.push(v.x, v.y, v.z); } const c = g.index ? g.index.count : p.count, f = m.determinant() < 0; for (let i = 0; i < c; i += 3) { const a = g.index ? [g.index.getX(i), g.index.getX(i + 1), g.index.getX(i + 2)] : [i, i + 1, i + 2]; if (f) a.reverse(); ix.push(...a.map(k => k + o)); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setIndex(ix); return g;
}
// Chaîne de maillons le long de −y.
export const links = (len, r = 0.035) => keep(`l${len},${r}`, () => { const n = Math.max(2, Math.round(len / (r * 2.6))), t = new T.TorusGeometry(r, r * 0.3, 6, 10); return join(Array.from({ length: n }, (_, i) => [t, 0, -(i + 0.5) * len / n, 0, 0, i % 2 ? 1.57 : 0, 0, 0.75, 1.35, 1])); });
// Rangée de dents sur un arc : pointes vers −y (dir = −1) ou +y.
export function teeth(n, R, size, { arc = 2.4, dir = -1, seed = 5, depth = 1, thick = 0.33, lean = 0.1 } = {}) { const r = seeded(seed * 131 + 7), g = cone(size * thick, size, 6); return join(Array.from({ length: n }, (_, i) => { const a = (i / (n - 1) - 0.5) * arc, s = 0.6 + r() * 0.75 + (Math.abs(Math.abs(i / (n - 1) - 0.5) - 0.28) < 0.06 ? 0.45 : 0); return [g, Math.sin(a) * R, dir * size * s * 0.4, Math.cos(a) * R * depth, dir < 0 ? Math.PI - lean : lean, 0, (r() - 0.5) * 0.3, 1, s, 1]; })); }
export function gear(R, r, d, n = 14) { const pts = []; for (let i = 0; i < n; i++) for (const [a, q] of [[0, r], [0.25, r], [0.35, R], [0.75, R], [0.88, r]]) { const t = (i + a) / n * 6.2832; pts.push([Math.cos(t) * q, Math.sin(t) * q]); } return plate(pts, d, 0.008); }
// Plume : tige et barbes, à plat dans xy, pointe vers −y.
export const feather = (len, w) => keep(`f${len},${w}`, () => { const n = 7, pos = [], ix = []; for (let i = 0; i <= n; i++) { const v = i / n, a = w * Math.pow(Math.sin(Math.min(1, v * 1.12 + 0.06) * 2.9), 0.6) * (1 - v * 0.35), y = -len * v, z = -0.12 * len * v * v; pos.push(-a * (i % 2 ? 0.9 : 1), y - (i % 2) * len * 0.02, z - a * 0.2, 0, y, z + 0.02 * len * (1 - v), a * (i % 2 ? 1 : 0.88), y - (1 - i % 2) * len * 0.02, z - a * 0.2); if (i) { const o = i * 3; ix.push(o - 3, o, o - 2, o - 2, o, o + 1, o - 2, o + 1, o - 1, o - 1, o + 1, o + 2); } } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(ix); g.computeVertexNormals(); return g; });
export { seeded, T };
