// Modelage dur : pièces d'usine aux arêtes biseautées. Les grandes faces gardent leur normale (normales pondérées), seul le biseau est arrondi à la lumière.
// Toutes les géométries sont en mètres, avec uv en mètres et aWear [1 sur une arête, -1 dans un creux, occlusion, 0], à donner à matter() ou à un Kit.
import * as T from 'three';
import { carve } from './carve.js';
import { toGeometry } from '../sculpt.js';

export const dice = (seed = 1) => { let s = (Math.abs(seed * 7919) | 0) % 2147483646 + 1; return () => { s = s * 16807 % 2147483647; return s / 2147483647; }; };
class Weave { // tampon de sommets
  constructor() { this.p = []; this.n = []; this.u = []; this.w = []; this.i = []; }
  v(x, y, z, nx, ny, nz, u = 0, v = 0, edge = 0, occ = 0) { this.p.push(x, y, z); this.n.push(nx, ny, nz); this.u.push(u, v); this.w.push(edge, occ, 0); return this.p.length / 3 - 1; }
  tri(a, b, c) { this.i.push(a, b, c); } quad(a, b, c, d) { this.i.push(a, b, c, a, c, d); }
  geometry() { const g = new T.BufferGeometry(), f = (k, a, s) => g.setAttribute(k, new T.Float32BufferAttribute(a, s)); f('position', this.p, 3); f('normal', this.n, 3); f('uv', this.u, 2); f('aWear', this.w, 3); g.setIndex(this.i); return g; }
}
// Réunit des géométries (avec ou sans aWear) en une seule, indexée.
export function join(list) {
  const out = { position: [], normal: [], uv: [], aWear: [] }, index = []; let base = 0;
  for (const g of list) { const n = g.attributes.position.count; if (!g.attributes.normal) g.computeVertexNormals(); for (const [k, s] of [['position', 3], ['normal', 3], ['uv', 2], ['aWear', 3]]) { const a = g.attributes[k]; for (let i = 0; i < n * s; i++) out[k].push(a ? a.array[i] : 0); } if (g.index) for (const i of g.index.array) index.push(i + base); else for (let i = 0; i < n; i++) index.push(i + base); base += n; }
  const g = new T.BufferGeometry(); for (const [k, s] of [['position', 3], ['normal', 3], ['uv', 2], ['aWear', 3]]) g.setAttribute(k, new T.Float32BufferAttribute(out[k], s)); g.setIndex(index); return g;
}
const place = (g, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = 1) => g.applyMatrix4(new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), typeof s === 'number' ? new T.Vector3(s, s, s) : new T.Vector3(...s)));
export { place };

// Boîte biseautée : 92 triangles, contre 108 pour une boîte arrondie, avec de vraies faces planes.
export function bevelBox(w, h, d, bevel = 0.01, spread = 0.9) {
  const W = new Weave(), H = [w / 2, h / 2, d / 2], m = Math.min(...H), b = Math.min(bevel, m * 0.66), r = Math.min(b * spread, 0.014, (m - b) * 0.8), at = {};
  for (let a = 0; a < 3; a++) for (const s of [-1, 1]) {
    const u = (a + 1) % 3, v = (a + 2) % 3, ring = []; for (const inset of [b, b + r]) for (const [su, sv] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const p = [0, 0, 0], n = [0, 0, 0]; p[a] = s * H[a]; p[u] = su * (H[u] - inset); p[v] = sv * (H[v] - inset); n[a] = s; const i = W.v(...p, ...n, p[u], p[v], inset === b ? 1 : 0); ring.push(i); if (inset === b) { const c = [0, 0, 0]; c[a] = s; c[u] = su; c[v] = sv; at[a + ':' + c] = i; } }
    const q = (i, j, k, l) => (s > 0 ? W.quad(i, j, k, l) : W.quad(l, k, j, i)); q(ring[4], ring[5], ring[6], ring[7]); for (let i = 0; i < 4; i++) q(ring[i], ring[(i + 1) % 4], ring[4 + (i + 1) % 4], ring[4 + i]);
  }
  for (let a = 0; a < 3; a++) { const u = (a + 1) % 3, v = (a + 2) % 3; for (const s of [-1, 1]) for (const t of [-1, 1]) { const c = k => { const e = [0, 0, 0]; e[a] = k; e[u] = s; e[v] = t; return e; }, i = [at[u + ':' + c(-1)], at[v + ':' + c(-1)], at[v + ':' + c(1)], at[u + ':' + c(1)]]; if (s * t > 0) W.quad(i[3], i[2], i[1], i[0]); else W.quad(...i); } }
  for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) { const c = [x, y, z], i = [0, 1, 2].map(a => at[a + ':' + c]); if (x * y * z > 0) W.tri(...i); else W.tri(i[0], i[2], i[1]); }
  const g = fix(W.geometry()); g.type = 'BevelBoxGeometry'; g.parameters = { width: w, height: h, depth: d }; return g;
}
// Remet chaque triangle dans le sens de ses normales : plus sûr que de compter les cas.
function fix(g) { const p = g.attributes.position.array, n = g.attributes.normal.array, I = g.index.array; for (let t = 0; t < I.length; t += 3) { const [a, b, c] = [I[t] * 3, I[t + 1] * 3, I[t + 2] * 3], ux = p[b] - p[a], uy = p[b + 1] - p[a + 1], uz = p[b + 2] - p[a + 2], vx = p[c] - p[a], vy = p[c + 1] - p[a + 1], vz = p[c + 2] - p[a + 2]; const d = (uy * vz - uz * vy) * (n[a] + n[b] + n[c]) + (uz * vx - ux * vz) * (n[a + 1] + n[b + 1] + n[c + 1]) + (ux * vy - uy * vx) * (n[a + 2] + n[b + 2] + n[c + 2]); if (d < 0) { const k = I[t + 1]; I[t + 1] = I[t + 2]; I[t + 2] = k; } } return g; }

// Profil 2D dont chaque angle vif devient un biseau. points : [[x, y], ...] ; closed : boucle. Rend { p, n, edge } dans l'ordre. L'extérieur est à droite du sens de marche.
export function bevelProfile(points, bevel = 0.005, closed = true, limit = 0.42) {
  const out = [], N = points.length, side = i => { const a = points[i], b = points[(i + 1) % N], x = b[0] - a[0], y = b[1] - a[1], l = Math.hypot(x, y) || 1; return { x: x / l, y: y / l, l }; };
  const put = (x, y, n, edge) => out.push({ p: [x, y], n: [n.y, -n.x], edge });
  for (let i = 0; i < N; i++) {
    const P = points[i], a = closed || i > 0 ? side((i + N - 1) % N) : null, b = closed || i < N - 1 ? side(i) : null; if (!a || !b) { put(P[0], P[1], a ?? b, 0); continue; }
    const turn = a.x * b.y - a.y * b.x, dot = a.x * b.x + a.y * b.y, ang = Math.atan2(turn, dot);
    if (Math.abs(ang) < limit) { const n = { x: a.x + b.x, y: a.y + b.y }, l = Math.hypot(n.x, n.y) || 1; put(P[0], P[1], { x: n.x / l, y: n.y / l }, 0); continue; }
    const c = Math.min(bevel, a.l * 0.3, b.l * 0.3), f = Math.min(c * 0.9, 0.014, a.l * 0.19, b.l * 0.19), e = ang > 0 ? 1 : -0.8;
    put(P[0] - a.x * (c + f), P[1] - a.y * (c + f), a, 0); put(P[0] - a.x * c, P[1] - a.y * c, a, e); put(P[0] + b.x * c, P[1] + b.y * c, b, e); put(P[0] + b.x * (c + f), P[1] + b.y * (c + f), b, 0);
  }
  return out;
}
// Révolution autour de y. points : [[rayon, hauteur], ...] de bas en haut pour une surface tournée vers l'extérieur. arc : angle total.
export function lathe(points, { seg = 24, bevel = 0.004, arc = 6.283185, start = 0 } = {}) {
  const W = new Weave(), pr = bevelProfile(points, bevel, false); let run = 0;
  pr.forEach((q, j) => { if (j) run += Math.hypot(q.p[0] - pr[j - 1].p[0], q.p[1] - pr[j - 1].p[1]); for (let i = 0; i <= seg; i++) { const a = start + arc * i / seg, c = Math.cos(a), s = Math.sin(a); W.v(q.p[0] * c, q.p[1], q.p[0] * s, q.n[0] * c, q.n[1], q.n[0] * s, a * Math.max(q.p[0], 0.01), run, q.edge); } });
  const k = seg + 1; for (let j = 0; j + 1 < pr.length; j++) for (let i = 0; i < seg; i++) { const a = j * k + i; if (pr[j].p[0] > 1e-6) W.tri(a, a + k, a + 1); if (pr[j + 1].p[0] > 1e-6) W.tri(a + 1, a + k, a + k + 1); }
  return fix(W.geometry());
}
// Cylindre (ou cône tronqué) à bords cassés : r en bas, r2 en haut, axe y, comme CylinderGeometry(r2, r, longueur).
export const bevelRod = (r, length, { r2 = r, seg = 16, bevel = Math.min(r, r2 || r, length / 2) * 0.16 } = {}) => lathe([[0, -length / 2], [r, -length / 2], [r2, length / 2], [0, length / 2]], { seg, bevel });
// Tuyau creux.
export const pipe = (r, wall, length, { seg = 20, bevel = wall * 0.3 } = {}) => lathe([[r - wall, length / 2], [r - wall, -length / 2], [r, -length / 2], [r, length / 2], [r - wall, length / 2]], { seg, bevel });

const curveOf = (points, closed) => { const v = points.map(p => (p.isVector3 ? p : new T.Vector3(...p))); return v.length > 2 ? new T.CatmullRomCurve3(v, closed, 'centripetal') : new T.LineCurve3(v[0], v[1]); };
// Profil fermé tiré le long d'une courbe. scale(u), twist(u) facultatifs ; caps bouche les bouts, avec leur propre biseau.
export function sweep(profile, path, { seg = 24, bevel = 0.004, closed = false, caps = !closed, scale, twist, smooth = false } = {}) {
  const W = new Weave(), curve = path.getPoint ? path : curveOf(path, closed), area = profile.reduce((s, p, i) => { const q = profile[(i + 1) % profile.length]; return s + p[0] * q[1] - p[1] * q[0]; }, 0), pts = area > 0 ? profile : [...profile].reverse();
  const pr = smooth ? pts.map((p, i) => { const a = pts[(i + pts.length - 1) % pts.length], b = pts[(i + 1) % pts.length], x = b[0] - a[0], y = b[1] - a[1], l = Math.hypot(x, y) || 1; return { p, n: [y / l, -x / l], edge: 0 }; }) : bevelProfile(pts, bevel, true), fr = curve.computeFrenetFrames(seg, closed), L = curve.getLength(), K = pr.length;
  const ring = (P, t, u, inset, edge, face) => { const N = fr.normals[t], B = fr.binormals[t], Z = fr.tangents[t], s = scale ? scale(u) : 1, a = twist ? twist(u) : 0, c = Math.cos(a), d = Math.sin(a); let run = 0, first = W.p.length / 3; pr.forEach((q, i) => { let [x, y] = q.p, [m, n] = q.n; x = (x - m * inset) * s; y = (y - n * inset) * s; const X = x * c - y * d, Y = x * d + y * c, M = m * c - n * d, Q = m * d + n * c; if (i) run += Math.hypot(q.p[0] - pr[i - 1].p[0], q.p[1] - pr[i - 1].p[1]); const nn = face ? [Z.x * face, Z.y * face, Z.z * face] : [N.x * M + B.x * Q, N.y * M + B.y * Q, N.z * M + B.z * Q]; W.v(P.x + N.x * X + B.x * Y, P.y + N.y * X + B.y * Y, P.z + N.z * X + B.z * Y, ...nn, run, u * L, edge ?? q.edge); }); return first; };
  const strip = (a, b) => { for (let i = 0; i < K; i++) { const j = (i + 1) % K; W.quad(a + i, a + j, b + j, b + i); } }, P = new T.Vector3(), Z = new T.Vector3(), rings = [], b = Math.min(bevel, L * 0.2);
  for (let t = 0; t <= seg; t++) { const u = t / seg; curve.getPointAt(Math.min(1, u), P); if (caps && (t === 0 || t === seg) && !smooth) { Z.copy(fr.tangents[t]).multiplyScalar(t ? -b : b); rings.push(ring(P.add(Z), t, u, 0, 1)); } else rings.push(ring(P, t, u, 0)); }
  for (let t = 0; t < seg; t++) strip(rings[t], rings[t + 1]);
  if (caps) for (const t of [0, seg]) { curve.getPointAt(t / seg, P); const e = smooth ? 0 : b, r = ring(P, t, t / seg, e, smooth ? 0.4 : 1, t ? 1 : -1); if (!smooth) strip(rings[t], r); const tris = T.ShapeUtils.triangulateShape(pr.map(q => new T.Vector2(...q.p)), []); for (const [i, j, k] of tris) W.tri(r + i, r + j, r + k); }
  return fix(W.geometry());
}
export const circle = (r, n = 10) => Array.from({ length: n }, (_, i) => [Math.cos(i / n * 6.283185) * r, Math.sin(i / n * 6.283185) * r]);
export const tube = (points, r = 0.02, { seg = points.length * 6, sides = 10, ...more } = {}) => sweep(circle(r, sides), points, { seg, smooth: true, ...more });
// Pièce extrudée droite selon z, centrée : cornières, plaques découpées. holes : liste de contours.
export function extrude(points, depth, bevel = 0.006, holes = []) {
  const s = new T.Shape(points.map(p => new T.Vector2(...p))); for (const h of holes) s.holes.push(new T.Path(h.map(p => new T.Vector2(...p)))); const b = Math.min(bevel, depth * 0.3);
  if (!holes.length) return sweep(points.map(([x, y]) => [x, y]), { getPoint: (u, t = new T.Vector3()) => t.set(0, 0, (u - 0.5) * depth), getPointAt: (u, t = new T.Vector3()) => t.set(0, 0, (u - 0.5) * depth), getLength: () => depth, computeFrenetFrames: n => ({ normals: Array.from({ length: n + 1 }, () => new T.Vector3(1, 0, 0)), binormals: Array.from({ length: n + 1 }, () => new T.Vector3(0, 1, 0)), tangents: Array.from({ length: n + 1 }, () => new T.Vector3(0, 0, 1)) }) }, { seg: 1, bevel: b });
  return bakeWear(new T.ExtrudeGeometry(s, { depth: depth - b * 2, bevelSize: b, bevelThickness: b, bevelOffset: -b, bevelSegments: 1 }).translate(0, 0, -depth / 2 + b));
}

// Tôlerie en panneaux : un fond et des plaques séparées par des joints. bolts reçoit les positions de vis aux coins. Centré, face vers +z.
export function panel(w, h, { nx = 2, ny = 2, gap = 0.012, thick = 0.02, bevel = 0.004, jitter = 0.25, seed = 1, bolt = 0.03, back = true } = {}) {
  const R = dice(seed), cuts = (n, l) => { const c = [0]; for (let i = 1; i < n; i++) c.push((i + (R() - 0.5) * jitter) / n * l); c.push(l); return c; }, X = cuts(nx, w), list = [], bolts = [];
  if (back) { const g = bevelBox(w, h, thick * 0.6, bevel); const a = g.attributes.aWear; for (let i = 0; i < a.count; i++) a.setXY(i, -0.7, 0.75); list.push(place(g, 0, 0, -thick * 0.45)); }
  for (let i = 0; i < nx; i++) { const Y = cuts(ny, h); for (let j = 0; j < ny; j++) { const a = X[i + 1] - X[i] - gap, b = Y[j + 1] - Y[j] - gap, x = (X[i] + X[i + 1] - w) / 2, y = (Y[j] + Y[j + 1] - h) / 2, z = (R() - 0.5) * thick * 0.18; list.push(place(bevelBox(a, b, thick, bevel), x, y, z)); for (const s of [-1, 1]) for (const t of [-1, 1]) bolts.push([x + s * (a / 2 - bolt), y + t * (b / 2 - bolt), z + thick / 2]); } }
  const g = join(list); g.userData.bolts = bolts; return g;
}
// Têtes de fixation, axe +z, posées sur z = 0. kind : hex, rivet, screw (fente), cross.
export function fastener(kind = 'hex', r = 0.012) {
  const h = r * (kind === 'hex' ? 0.75 : 0.5), seg = kind === 'hex' ? 6 : 12; let g;
  if (kind === 'rivet') g = lathe([[0, r * 0.55], [r * 0.45, r * 0.5], [r * 0.8, r * 0.3], [r, 0]].reverse(), { seg, bevel: 0 }); else g = lathe([[r, 0], [r, h], [0, h]], { seg, bevel: r * 0.18 });
  g.rotateX(Math.PI / 2); const list = [g]; if (kind === 'hex') list.push(place(lathe([[r * 1.45, 0], [r * 1.45, h * 0.25], [0, h * 0.25]], { seg: 12, bevel: r * 0.08 }), 0, 0, 0, Math.PI / 2)); if (kind === 'screw' || kind === 'cross') for (let i = 0; i < (kind === 'cross' ? 2 : 1); i++) { const s = new T.PlaneGeometry(r * 1.4, r * 0.28).rotateZ(i * 1.5708 + 0.5).translate(0, 0, h + 0.0004), n = s.attributes.position.count; s.setAttribute('aWear', new T.Float32BufferAttribute(Array.from({ length: n }, () => [-1, 1, 0]).flat(), 3)); list.push(s); }
  return join(list);
}
// Positions régulières le long d'une ligne brisée : rivets d'une tôle, boulons d'une bride. normal oriente la tête.
export function along(points, step, normal = [0, 0, 1], jitter = 0, seed = 3) { const R = dice(seed), out = []; for (let i = 0; i + 1 < points.length; i++) { const a = points[i], b = points[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), n = Math.max(1, Math.round(l / step)); for (let k = i ? 1 : 0; k <= n; k++) { const t = k / n; out.push({ p: a.map((v, q) => v + (b[q] - v) * t + (R() - 0.5) * jitter), n: normal, spin: R() * 6.28 }); } } return out; }
const Z1 = new T.Vector3(0, 0, 1);
// Beaucoup de copies en un seul appel de dessin. places : [x, y, z, rx, ry, rz, échelle] ou { p, n, spin, s } (n : direction du haut de la pièce).
export function scatter(geometry, material, places, { cast = true, receive = true } = {}) {
  const m = new T.InstancedMesh(geometry, material, places.length); matrices(places).forEach((o, i) => m.setMatrixAt(i, o)); m.castShadow = cast; m.receiveShadow = receive; m.computeBoundingSphere(); return m;
}
export function matrices(places) { const q = new T.Quaternion(), t = new T.Quaternion(), v = new T.Vector3(), k = new T.Vector3(); return places.map(a => { if (Array.isArray(a)) { const s = a[6] ?? 1; return new T.Matrix4().compose(v.set(a[0], a[1], a[2]), q.setFromEuler(new T.Euler(a[3] ?? 0, a[4] ?? 0, a[5] ?? 0)), k.set(s, s, s)); } const s = a.s ?? 1; q.setFromUnitVectors(Z1, k.set(...(a.n ?? [0, 0, 1])).normalize()); q.multiply(t.setFromAxisAngle(Z1, a.spin ?? 0)); return new T.Matrix4().compose(v.set(...a.p), q, k.set(s, s, s)); }); }
// Même chose, mais fondu dans une seule géométrie (à mettre dans un Kit).
export const stick = (geometry, places) => join(matrices(places).map(m => geometry.clone().applyMatrix4(m)));
export const bolts = (places, r = 0.012, kind = 'hex') => stick(fastener(kind, r), places);
export const rivets = (places, r = 0.009) => stick(fastener('rivet', r), places);
// Cordon de soudure : écailles régulières, un peu tordues.
export function weld(points, r = 0.007, { step = r * 0.9, seed = 5 } = {}) { const c = curveOf(points), L = c.getLength(), R = dice(seed), seg = Math.max(6, Math.min(240, Math.round(L / step) * 2)), n = Array.from({ length: seg + 1 }, (_, i) => (i % 2 ? 1.05 : 0.74) * (0.9 + 0.2 * R())), g = tube(points, r, { seg, sides: 6, scale: u => n[Math.round(u * seg)] }), a = g.attributes.aWear; for (let i = 0; i < a.count; i++) { const k = Math.floor(i / 6) % 2; a.setXY(i, k ? 0.35 : -0.8, k ? 0 : 0.4); } return g; }
// Grille : barreaux croisés, ou lames inclinées (louver: true). Centrée, face +z.
export function grille(w, h, { step = 0.05, r = 0.004, frame = 0.02, louver = false } = {}) {
  const list = [], F = frame; if (F) for (const s of [-1, 1]) list.push(place(bevelBox(w, F, F, F * 0.15), 0, s * (h - F) / 2), place(bevelBox(F, h - F * 2, F, F * 0.15), s * (w - F) / 2, 0));
  const iw = w - F * 2, ih = h - F * 2; if (louver) for (let i = 0, n = Math.max(1, Math.round(ih / step)); i < n; i++) list.push(place(bevelBox(iw, step * 0.95, r, r * 0.3), 0, -ih / 2 + (i + 0.5) * ih / n, 0, 0.65));
  else { for (let i = 1, n = Math.round(iw / step); i < n; i++) list.push(place(new T.CylinderGeometry(r, r, ih, 6, 1, true), -iw / 2 + i * iw / n, 0, r)); for (let i = 1, n = Math.round(ih / step); i < n; i++) list.push(place(new T.CylinderGeometry(r, r, iw, 6, 1, true), 0, -ih / 2 + i * ih / n, -r * 0.4, 0, 0, Math.PI / 2)); }
  return join(list);
}
// Câble pendu : vraie chaînette de longueur distance × (1 + slack), même entre deux hauteurs différentes.
export function cablePoints(a, b, slack = 0.08, n = 16) {
  const dx = Math.hypot(b[0] - a[0], b[2] - a[2]), dy = b[1] - a[1], L = Math.hypot(dx, dy) * (1 + Math.max(1e-4, slack)); if (dx < 1e-3) return [a, [a[0], Math.min(a[1], b[1]) - (L - Math.abs(dy)) / 2, a[2] + 0.01], b];
  const k = Math.sqrt(L * L - dy * dy) / dx; let z = k < 3 ? Math.sqrt(6 * (k - 1)) : Math.log(2 * k) + Math.log(Math.log(2 * k)); for (let i = 0; i < 20; i++) z -= (Math.sinh(z) / z - k) / ((z * Math.cosh(z) - Math.sinh(z)) / (z * z)); const A = dx / (2 * z), m = dx / 2 - A * Math.asinh(dy / (2 * A * Math.sinh(z))), y0 = a[1] - A * Math.cosh(m / A);
  return Array.from({ length: n + 1 }, (_, i) => { const t = i / n, x = t * dx; return [a[0] + (b[0] - a[0]) * t, y0 + A * Math.cosh((x - m) / A), a[2] + (b[2] - a[2]) * t]; });
}
export const cable = (a, b, { slack = 0.08, r = 0.012, sides = 7, n = 16 } = {}) => tube(cablePoints(a, b, slack, n), r, { seg: n * 2, sides });

// Nappe avec épaisseur : at(u, v) → [x, y, z] pour u, v de 0 à 1.
export function skinSheet(at, nx, ny, thick = 0.004) {
  const W = new Weave(), P = [], e = 1e-3, sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; let U = 0, V = 0; { const a = at(0, 0.5), b = at(1, 0.5), c = at(0.5, 0), d = at(0.5, 1); U = Math.hypot(...sub(a, b)); V = Math.hypot(...sub(c, d)); }
  for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const u = i / nx, v = j / ny, n = cross(sub(at(Math.min(1, u + e), v), at(Math.max(0, u - e), v)), sub(at(u, Math.min(1, v + e)), at(u, Math.max(0, v - e)))), l = Math.hypot(...n) || 1; P.push({ p: at(u, v), n: n.map(x => x / l), u: u * U, v: v * V, rim: i === 0 || j === 0 || i === nx || j === ny }); }
  const t = thick / 2; for (const s of [1, -1]) P.forEach(q => W.v(q.p[0] + q.n[0] * t * s, q.p[1] + q.n[1] * t * s, q.p[2] + q.n[2] * t * s, q.n[0] * s, q.n[1] * s, q.n[2] * s, q.u, q.v, q.rim ? 1 : 0)); const k = nx + 1, n = P.length;
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = j * k + i; W.quad(a, a + 1, a + k + 1, a + k); W.quad(n + a + k, n + a + k + 1, n + a + 1, n + a); }
  const rim = []; for (let i = 0; i < nx; i++) rim.push(i); for (let j = 0; j < ny; j++) rim.push(j * k + nx); for (let i = nx; i > 0; i--) rim.push(ny * k + i); for (let j = ny; j > 0; j--) rim.push(j * k); rim.forEach((a, i) => { const b = rim[(i + 1) % rim.length]; W.quad(b, a, n + a, n + b); });
  return fix(W.geometry());
}
const wob = (seed) => { const R = dice(seed), k = Array.from({ length: 5 }, () => [R() * 6.28, R() * 6.28, 1.5 + R() * 5, 1.5 + R() * 5]); return (u, v) => k.reduce((s, [a, b, f, g], i) => s + Math.sin(u * f * (1 + i * 0.6) + a) * Math.sin(v * g * (1 + i * 0.6) + b) / (1 + i * 0.7), 0) / 2; };
// Tôle froissée et arrachée d'un coin. bend : enroulement du coin (rad) ; crumple : hauteur des bosses (m). Dans le plan xy, face +z.
export function bentSheet(w, h, { bend = 1.2, crumple = 0.03, corner = [1, 1], thick = 0.004, seed = 1, nx = 22, ny = 22 } = {}) {
  const f = wob(seed), g = skinSheet((u, v) => { const x = (u - 0.5) * w, y = (v - 0.5) * h, d = Math.max(0, ((u - 0.5) * corner[0] + (v - 0.5) * corner[1]) - 0.28) * Math.hypot(w, h) * 0.75, a = Math.min(d / (0.18 * Math.hypot(w, h)), 1) * bend, c = Math.abs(f(u, v)), z = d ? Math.sin(a) * d * 0.9 : 0, back = d ? (1 - Math.cos(a)) * d * 0.7 : 0; return [x - corner[0] * back, y - corner[1] * back, z + crumple * (c * 2 - 0.6) * (0.4 + 0.6 * Math.min(1, d * 6))]; }, nx, ny, thick); return bakeWear(g, { keep: true });
}
// Vitre brisée autour d'un impact : fêlures en étoile et en anneaux. Rend { standing, fallen } : ce qui tient encore dans le cadre, et des éclats posés au sol.
export function brokenGlass(w, h, { hit = [0, 0], rays = 13, rings = 4, missing = 0.45, thick = 0.006, seed = 1 } = {}) {
  const R = dice(seed), A = Array.from({ length: rays }, (_, i) => (i + (R() - 0.5) * 0.7) / rays * 6.283), stay = [], fall = [], edge = a => { const c = Math.cos(a), s = Math.sin(a); return Math.min(c > 0 ? (w / 2 - hit[0]) / c : c < 0 ? (-w / 2 - hit[0]) / c : 9e9, s > 0 ? (h / 2 - hit[1]) / s : s < 0 ? (-h / 2 - hit[1]) / s : 9e9); };
  const rad = A.map(a => Array.from({ length: rings }, (_, j) => (0.12 + 0.88 * ((j + (R() - 0.5) * 0.6) / rings)) * edge(a) * 0.98)), pt = (i, j) => { const a = A[i % rays], r = j >= rings ? edge(a) : j < 0 ? 0 : rad[i % rays][j]; return [hit[0] + Math.cos(a) * r, hit[1] + Math.sin(a) * r]; };
  for (let i = 0; i < rays; i++) for (let j = -1; j < rings; j++) {
    const poly = j < 0 ? [pt(i, 0), pt(i + 1, 0), [...hit]] : [pt(i, j), pt(i, j + 1), pt(i + 1, j + 1), pt(i + 1, j)]; if (j === rings - 1) for (const [x, y] of [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]]) { let a = Math.atan2(y - hit[1], x - hit[0]); const lo = A[i], hi = A[(i + 1) % rays] + (i === rays - 1 ? 6.283 : 0); while (a < lo) a += 6.283; if (a < hi) poly.splice(2, 0, [x, y]); }
    const c = poly.reduce((s, p) => [s[0] + p[0] / poly.length, s[1] + p[1] / poly.length], [0, 0]), gap = 0.0015, small = poly.map(p => { const d = Math.hypot(p[0] - c[0], p[1] - c[1]) || 1; return [p[0] - c[0] - (p[0] - c[0]) / d * gap, p[1] - c[1] - (p[1] - c[1]) / d * gap]; }), out = R() < missing * (1.5 - (j + 1) / rings * 1.1);
    const g = shard(small, thick); if (!out) stay.push(place(g, c[0], c[1], (R() - 0.5) * 0.004, (R() - 0.5) * 0.05, (R() - 0.5) * 0.05)); else if (R() < 0.7) fall.push(place(g, c[0] + (R() - 0.5) * 0.7, -h / 2 + thick, 0.15 + R() * 0.7, -Math.PI / 2 + (R() - 0.5) * 0.12, 0, R() * 6.28, 0.8));
  }
  return { standing: join(stay), fallen: join(fall.length ? fall : [shard([[0, 0], [0.05, 0], [0, 0.05]], thick)]) };
}
function shard(poly, thick) { const W = new Weave(), n = poly.length, area = poly.reduce((s, p, i) => { const q = poly[(i + 1) % n]; return s + p[0] * q[1] - p[1] * q[0]; }, 0), P = area > 0 ? poly : [...poly].reverse(), t = T.ShapeUtils.triangulateShape(P.map(p => new T.Vector2(...p)), []); for (const s of [1, -1]) { const f = W.p.length / 3; P.forEach(p => W.v(p[0], p[1], s * thick / 2, 0, 0, s, p[0], p[1], 0.2)); for (const [a, b, c] of t) W.tri(f + a, f + b, f + c); } P.forEach((p, i) => { const q = P[(i + 1) % n], x = q[1] - p[1], y = p[0] - q[0], l = Math.hypot(x, y) || 1, a = W.v(p[0], p[1], thick / 2, x / l, y / l, 0, 0, 0, 1), b = W.v(q[0], q[1], thick / 2, x / l, y / l, 0, 0, 0, 1), c = W.v(q[0], q[1], -thick / 2, x / l, y / l, 0, 0, 0, 1), d = W.v(p[0], p[1], -thick / 2, x / l, y / l, 0, 0, 0, 1); W.quad(a, b, c, d); }); return fix(W.geometry()); }

// Bloc de béton éclaté, fers tordus qui dépassent. bite : faces arrachées parmi '+x', '-x', '+y', '-y', '+z', '-z'. Rend { concrete, rebar }.
export function brokenConcrete(w, h, d, { bite = ['+y'], cell = Math.max(w, h, d) / 34, bars = 4, seed = 1, depth = 0.22, r = 0.009 } = {}) {
  const R = dice(seed), H = [w / 2, h / 2, d / 2], parts = [{ a: [0, 0, 0], b: [0, 0, 0], box: H, ra: cell * 0.5, rb: cell * 0.5 }], list = [];
  for (const f of bite) {
    const a = 'xyz'.indexOf(f[1]), s = f[0] === '+' ? 1 : -1, u = (a + 1) % 3, v = (a + 2) % 3, L = H[a] * 2 * depth, n = 7 + Math.round(Math.max(H[u], H[v]) / Math.min(H[u], H[v]) * 2);
    for (let i = 0; i < n; i++) { const p = [0, 0, 0], q = Math.min(H[u], H[v]) * (0.35 + 0.5 * R()); p[a] = s * (H[a] - L * R() * 0.6 + q * 0.35); p[u] = (R() * 2 - 1) * H[u]; p[v] = (R() * 2 - 1) * H[v]; parts.push({ a: p, b: p, box: [q, q * (0.6 + R() * 0.6), q * (0.6 + R() * 0.6)], rot: [R() * 6, R() * 6, R() * 6], ra: cell * 0.3, rb: cell * 0.3, cut: true, k: cell * 0.5 }); }
    const c = [0, 0, 0]; c[a] = s * H[a]; parts.push({ a: c, b: c, ra: Math.max(H[u], H[v]) * 1.6, rb: Math.max(H[u], H[v]) * 1.6, rough: cell * 0.75, freq: 0.5 / cell, ridge: true });
    for (let i = 0; i < bars; i++) { const x = ((i + 0.5) / bars * 2 - 1) * H[u] * 0.8, z = (i % 2 ? 1 : -1) * H[v] * 0.55, l = L * (0.8 + 1.3 * R()), k = (R() - 0.5) * 1.6, m = (R() - 0.5) * 1.6, pt = (t, bend) => { const p = [0, 0, 0]; p[a] = s * (H[a] - L * 1.3 + t * (L * 1.3 + l)) * (1 - 0.12 * bend * Math.abs(k)); p[u] = x + k * l * bend; p[v] = z + m * l * bend; return p; }; list.push(tube([pt(0, 0), pt(0.4, 0), pt(0.7, 0.22), pt(1, 0.8)], r, { seg: 14, sides: 7, scale: t => (Math.round(t * 14) % 2 ? 1.12 : 0.92) })); }
  }
  const raw = carve(parts, ['bloc'], { cell, sharp: true, curve: cell * 0.8, ao: cell * 5 }), g = toGeometry(raw), uv = new Float32Array(raw.pos.length / 3 * 2); for (const k of ['color', 'aMat', 'aBlend', 'aJoint', 'skinIndex', 'skinWeight']) g.deleteAttribute(k); g.setAttribute('uv', new T.BufferAttribute(uv, 2)); return { concrete: g, rebar: list.length ? join(list) : null };
}

// Tissu posé ou pendu : petite simulation faite une fois, puis figée. pin(u, v) → [x, y, z] pour un point tenu, sinon null ; at(u, v) : position de départ.
// solids : { ball: [x, y, z, r] }, { cap: [a, b, r] }, { box: [centre, demi-côtés] } ; floor : hauteur du sol. Normales et plis cuits.
export function drape({ w = 1, h = 1, nx = 26, ny = 26, at, pin = () => null, solids = [], floor = -1e9, steps = 160, gravity = 9.8, wind = [0, 0, 0], stiff = 5, seed = 1, slack = 1.0, thick = 0.006 } = {}) {
  const R = dice(seed), n = (nx + 1) * (ny + 1), P = new Float64Array(n * 3), O = new Float64Array(n * 3), held = new Uint8Array(n), links = []; at ??= (u, v) => [(u - 0.5) * w, 0, (v - 0.5) * h];
  for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const k = j * (nx + 1) + i, u = i / nx, v = j / ny, p = pin(u, v), q = p ?? at(u, v); held[k] = p ? 1 : 0; for (let c = 0; c < 3; c++) P[k * 3 + c] = O[k * 3 + c] = q[c] + (p ? 0 : (R() - 0.5) * 0.004); }
  const dx = w / nx * slack, dy = h / ny * slack, add = (i, j, a, b, s) => { if (i + a > nx || j + b > ny || i + a < 0) return; links.push([j * (nx + 1) + i, (j + b) * (nx + 1) + i + a, Math.hypot(a * dx, b * dy), s]); }; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { add(i, j, 1, 0, 1); add(i, j, 0, 1, 1); add(i, j, 1, 1, 0.5); add(i, j, -1, 1, 0.5); add(i, j, 2, 0, 0.12); add(i, j, 0, 2, 0.12); }
  const dt = 1 / 60, m = thick, A = Int32Array.from(links, l => l[0] * 3), B = Int32Array.from(links, l => l[1] * 3), LL = Float64Array.from(links, l => l[2]), KA = Float64Array.from(links, l => (held[l[0]] ? 0 : held[l[1]] ? 1 : 0.5) * l[3]), KB = Float64Array.from(links, l => (held[l[1]] ? 0 : held[l[0]] ? 1 : 0.5) * l[3]);
  for (let s = 0; s < steps; s++) {
    for (let k = 0; k < n; k++) { if (held[k]) continue; for (let c = 0; c < 3; c++) { const i = k * 3 + c, v = (P[i] - O[i]) * 0.975; O[i] = P[i]; P[i] += v + ((c === 1 ? -gravity : 0) + wind[c] * (0.7 + 0.6 * R())) * dt * dt; } }
    for (let q = 0; q < stiff; q++) for (let k = 0; k < A.length; k++) { const i = A[k], j = B[k], x = P[j] - P[i], y = P[j + 1] - P[i + 1], z = P[j + 2] - P[i + 2], d = Math.sqrt(x * x + y * y + z * z) || 1e-6, e = (d - LL[k]) / d, a = e * KA[k], b = e * KB[k]; P[i] += x * a; P[i + 1] += y * a; P[i + 2] += z * a; P[j] -= x * b; P[j + 1] -= y * b; P[j + 2] -= z * b; }
    for (const o of solids) if (o.box) for (let k = 0; k < A.length; k++) { // le milieu des fils aussi reste dehors : une arête de caisse ne perce plus la toile
      if (links[k][3] < 1) continue; const i = A[k], j = B[k], [c, hs] = o.box, e = [0, 1, 2].map(a => hs[a] + m - Math.abs((P[i + a] + P[j + a]) / 2 - c[a])); if (e[0] <= 0 || e[1] <= 0 || e[2] <= 0) continue; const a = e[0] < e[1] && e[0] < e[2] ? 0 : e[1] < e[2] ? 1 : 2, v = ((P[i + a] + P[j + a]) / 2 > c[a] ? 1 : -1) * e[a]; if (KA[k]) P[i + a] += v; if (KB[k]) P[j + a] += v;
    }
    for (let k = 0; k < n; k++) {
      if (held[k]) continue; const i = k * 3; let hit = 0;
      for (const o of solids) {
        if (o.box) { const [c, hs] = o.box, e = [0, 1, 2].map(a => hs[a] + m + w / nx * 0.3 - Math.abs(P[i + a] - c[a])); if (e[0] > 0 && e[1] > 0 && e[2] > 0) { const a = e[0] < e[1] && e[0] < e[2] ? 0 : e[1] < e[2] ? 1 : 2; P[i + a] += (P[i + a] > c[a] ? 1 : -1) * e[a]; hit = 1; } continue; }
        let c = o.ball, r = o.ball?.[3]; if (o.cap) { const [a, b, q] = o.cap; const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], t = Math.min(1, Math.max(0, ((P[i] - a[0]) * d[0] + (P[i + 1] - a[1]) * d[1] + (P[i + 2] - a[2]) * d[2]) / (d[0] ** 2 + d[1] ** 2 + d[2] ** 2))); c = [a[0] + d[0] * t, a[1] + d[1] * t, a[2] + d[2] * t]; r = q; }
        const x = P[i] - c[0], y = P[i + 1] - c[1], z = P[i + 2] - c[2], d = Math.sqrt(x * x + y * y + z * z) || 1e-6; if (d < r + m) { const f = (r + m) / d; P[i] = c[0] + x * f; P[i + 1] = c[1] + y * f; P[i + 2] = c[2] + z * f; hit = 1; }
      }
      if (P[i + 1] < floor + m) { P[i + 1] = floor + m; hit = 1; } if (hit) for (let c = 0; c < 3; c++) O[i + c] += (P[i + c] - O[i + c]) * 0.55;
    }
  }
  const get = (i, j) => { const k = (Math.min(ny, Math.max(0, j)) * (nx + 1) + Math.min(nx, Math.max(0, i))) * 3; return [P[k], P[k + 1], P[k + 2]]; };
  const g = skinSheet((u, v) => { const x = u * nx, y = v * ny, i = Math.min(nx - 1, Math.floor(x)), j = Math.min(ny - 1, Math.floor(y)), f = x - i, t = y - j, a = get(i, j), b = get(i + 1, j), c = get(i, j + 1), d = get(i + 1, j + 1); return [0, 1, 2].map(k => (a[k] * (1 - f) + b[k] * f) * (1 - t) + (c[k] * (1 - f) + d[k] * f) * t); }, nx, ny, thick * 0.5); smoothNormals(g, (nx + 1) * (ny + 1)); return bakeWear(g, { keep: true, scale: 0.06 });
}
// Normales lissées sur les deux faces d'une nappe (les ny × nx premiers sommets, puis leur envers).
function smoothNormals(g, n) { const p = g.attributes.position.array, N = g.attributes.normal.array, I = g.index.array; N.fill(0); for (let t = 0; t < I.length; t += 3) { const a = I[t] * 3, b = I[t + 1] * 3, c = I[t + 2] * 3; if ((a < n * 3) !== (b < n * 3) || (a < n * 3) !== (c < n * 3)) continue; const ux = p[b] - p[a], uy = p[b + 1] - p[a + 1], uz = p[b + 2] - p[a + 2], vx = p[c] - p[a], vy = p[c + 1] - p[a + 1], vz = p[c + 2] - p[a + 2], x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; for (const i of [a, b, c]) { N[i] += x; N[i + 1] += y; N[i + 2] += z; } } for (let i = 0; i < N.length; i += 3) { const l = Math.hypot(N[i], N[i + 1], N[i + 2]) || 1; N[i] /= l; N[i + 1] /= l; N[i + 2] /= l; } }

// Ajoute aWear à une géométrie quelconque : courbure lue sur les arêtes, soudées par position. keep : ne pas effacer une usure déjà posée. scale : rayon (m) sous lequel une courbure lisse compte.
export function bakeWear(g, { keep = false, scale = 0.02 } = {}) {
  if (!g.index) g.setIndex(Array.from({ length: g.attributes.position.count }, (_, i) => i)); const p = g.attributes.position, idx = g.index.array, weldOf = new Uint32Array(p.count), map = new Map(), P = [], sum = [], cnt = [];
  for (let i = 0; i < p.count; i++) { const k = `${Math.round(p.getX(i) * 2e4)},${Math.round(p.getY(i) * 2e4)},${Math.round(p.getZ(i) * 2e4)}`; if (!map.has(k)) { map.set(k, P.length); P.push([p.getX(i), p.getY(i), p.getZ(i)]); sum.push(0); cnt.push(0); } weldOf[i] = map.get(k); }
  const face = t => { const a = P[weldOf[idx[t]]], b = P[weldOf[idx[t + 1]]], c = P[weldOf[idx[t + 2]]], u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], m = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...m) || 1; return { n: m.map(x => x / l), c: [0, 1, 2].map(k => (a[k] + b[k] + c[k]) / 3), l }; }, edges = new Map();
  for (let t = 0; t < idx.length; t += 3) { const f = face(t); if (f.l < 1e-12) continue; for (let e = 0; e < 3; e++) { const a = weldOf[idx[t + e]], b = weldOf[idx[t + (e + 1) % 3]]; if (a === b) continue; const k = a < b ? a * 1e7 + b : b * 1e7 + a, o = edges.get(k); if (!o) { edges.set(k, f); continue; } edges.delete(k); const d = o.n[0] * f.n[0] + o.n[1] * f.n[1] + o.n[2] * f.n[2], s = (f.c[0] - o.c[0]) * o.n[0] + (f.c[1] - o.c[1]) * o.n[1] + (f.c[2] - o.c[2]) * o.n[2], dist = Math.hypot(f.c[0] - o.c[0], f.c[1] - o.c[1], f.c[2] - o.c[2]) || 1e-6, bend = Math.acos(Math.max(-1, Math.min(1, d))), c = (s < 0 ? 1 : -1) * Math.min(1, bend > 0.6 ? bend : bend / dist * scale); for (const i of [a, b]) if (Math.abs(c) > Math.abs(sum[i])) sum[i] = c; } }
  const old = g.attributes.aWear, out = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { const c = sum[weldOf[i]], k = keep && old ? old.getX(i) : 0; out[i * 3] = Math.abs(k) > Math.abs(c) ? k : c; out[i * 3 + 1] = Math.max(old ? old.getY(i) : 0, Math.max(0, -c) * 0.4); } g.setAttribute('aWear', new T.BufferAttribute(out, 3)); return g;
}
// Occlusion cuite pour un assemblage : les pièces d'une machine s'ombrent entre elles. list : géométries déjà placées ; reach : portée (m).
export function bakeOcclusion(list, { reach = 0.18, max = 72, rays = 14, ground = null } = {}) {
  const box = new T.Box3(), b = new T.Box3(); for (const g of list) { g.computeBoundingBox(); box.union(b.copy(g.boundingBox)); } const size = box.getSize(new T.Vector3()), cell = Math.max(reach / 7, Math.max(size.x, size.y, size.z) / max), N = [size.x, size.y, size.z].map(s => Math.ceil(s / cell) + 3), full = new Uint8Array(N[0] * N[1] * N[2]), o = box.min, at = (x, y, z) => Math.floor((x - o.x) / cell + 1) + N[0] * (Math.floor((y - o.y) / cell + 1) + N[1] * Math.floor((z - o.z) / cell + 1));
  for (const g of list) { const p = g.attributes.position.array, I = g.index?.array, n = I ? I.length : p.length / 3; for (let t = 0; t < n; t += 3) { const [a, c, d] = I ? [I[t] * 3, I[t + 1] * 3, I[t + 2] * 3] : [t * 3, t * 3 + 3, t * 3 + 6], L = Math.max(Math.hypot(p[c] - p[a], p[c + 1] - p[a + 1], p[c + 2] - p[a + 2]), Math.hypot(p[d] - p[a], p[d + 1] - p[a + 1], p[d + 2] - p[a + 2]), Math.hypot(p[d] - p[c], p[d + 1] - p[c + 1], p[d + 2] - p[c + 2])), s = Math.min(90, Math.ceil(L / cell / 0.8)); for (let i = 0; i <= s; i++) for (let j = 0; j <= s - i; j++) { const u = i / s, v = j / s, w = 1 - u - v; full[at(p[a] * w + p[c] * u + p[d] * v, p[a + 1] * w + p[c + 1] * u + p[d + 1] * v, p[a + 2] * w + p[c + 2] * u + p[d + 2] * v)] = 1; } } }
  const D = Array.from({ length: rays }, (_, i) => { const y = 1 - (i + 0.5) / rays * 2, r = Math.sqrt(1 - y * y), a = i * 2.39996; return [Math.cos(a) * r, y, Math.sin(a) * r]; }), S = Math.max(3, Math.round(reach / cell)), memo = new Map();
  for (const g of list) { const p = g.attributes.position.array, n = g.attributes.normal.array, w = g.attributes.aWear ?? g.setAttribute('aWear', new T.BufferAttribute(new Float32Array(p.length), 3)).attributes.aWear; for (let i = 0; i < p.length; i += 3) {
    const key = `${p[i] / cell * 2 | 0},${p[i + 1] / cell * 2 | 0},${p[i + 2] / cell * 2 | 0},${Math.round(n[i] * 2)},${Math.round(n[i + 1] * 2)},${Math.round(n[i + 2] * 2)}`; let occ = memo.get(key);
    if (occ === undefined) { let s = 0, k = 0; for (const [x, y, z] of D) { const c = x * n[i] + y * n[i + 1] + z * n[i + 2]; if (c < 0.12) continue; k += c; for (let q = 0; q < S; q++) { const t = (1.6 + q) * cell, X = p[i] + n[i] * cell * 0.6 + x * t, Y = p[i + 1] + n[i + 1] * cell * 0.6 + y * t, Z = p[i + 2] + n[i + 2] * cell * 0.6 + z * t; if (ground !== null && Y < ground) { s += c * (1 - q / S); break; } if (X < o.x || Y < o.y || Z < o.z || X > box.max.x || Y > box.max.y || Z > box.max.z) break; if (full[at(X, Y, Z)]) { s += c * (1 - q / S * 0.8); break; } } } occ = k ? Math.min(1, s / k * 1.15) : 0; memo.set(key, occ); }
    w.array[i + 1] = Math.max(w.array[i + 1], occ);
  } w.needsUpdate = true; } return list;
}
