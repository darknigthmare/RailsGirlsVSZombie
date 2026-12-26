// Moulage du dépôt : chaque pièce de décor est une forme simple, teintée et rangée dans un seul maillage par salle.
// Les ombres douces des lampes et l'occlusion des recoins sont calculées ici, une fois, par lancer de rayons sur les boîtes englobantes.
import * as T from 'three';

// Matières : [motif du shader, rugosité, métal, lueur].
export const M = {
  paint: [0, 0.82, 0, 0], wood: [1, 0.55, 0, 0], metal: [2, 0.34, 1, 0], iron: [2, 0.6, 0.8, 0], brass: [2, 0.25, 1, 0], cloth: [3, 0.95, 0, 0], velvet: [3, 0.7, 0, 0], tile: [4, 0.18, 0, 0], concrete: [5, 0.9, 0, 0], screen: [6, 0.2, 0, 1.5],
  glow: [7, 0.4, 0, 3.2], soft: [7, 0.5, 0, 1.1], water: [8, 0.04, 0, 0.25], leaf: [9, 0.6, 0, 0], dance: [10, 0.12, 0, 1.5], brick: [11, 0.9, 0, 0], rug: [12, 1, 0, 0], gloss: [0, 0.16, 0, 0], glass: [13, 0.05, 0, 0.12], flame: [14, 1, 0, 3], rock: [15, 1, 0, 0],
  plank: [16, 0.42, 0, 0], skin: [17, 0.55, 0, 0], hair: [18, 0.4, 0, 0], mirror: [19, 0.03, 1, 0], earth: [20, 1, 0, 0], plasma: [21, 0.2, 0, 2.6], snow: [20, 0.7, 0, 0], panel: [22, 0.46, 0, 0]
};
const tint = new Map();
export function rgb(c) { let v = tint.get(c); if (!v) { const k = new T.Color(c); v = [k.r, k.g, k.b]; tint.set(c, v); } return v; }
const hash = n => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };

// Boîte à arêtes cassées : 26 facettes, normales franches sur les faces.
function chamfer(w, h, d, b) {
  const p = [], n = [], X = w / 2, Y = h / 2, Z = d / 2, x = X - b, y = Y - b, z = Z - b;
  const quad = (a, c, e, g, m) => { for (const v of [a, c, e, a, e, g]) { p.push(...v); n.push(...m); } }, r = Math.SQRT1_2, q = 1 / Math.sqrt(3);
  // Une grande face est redécoupée, sinon l'ombre cuite à ses quatre coins la noircit en entier.
  const cut = (l, m) => {
    const len = (u, t) => Math.hypot(l[t][0] - l[u][0], l[t][1] - l[u][1], l[t][2] - l[u][2]), q = Math.max(len(0, 1), len(0, 3)) > 0.85 && Math.min(len(0, 1), len(0, 3)) > 0.24, i1 = q ? Math.min(14, Math.ceil(len(0, 1) / 0.5)) : 1, j1 = q ? Math.min(14, Math.ceil(len(0, 3) / 0.5)) : 1;
    const at = (i, j) => [0, 1, 2].map(k => { const u = i / i1, t = j / j1; return (l[0][k] * (1 - u) + l[1][k] * u) * (1 - t) + (l[3][k] * (1 - u) + l[2][k] * u) * t; });
    for (let i = 0; i < i1; i++) for (let j = 0; j < j1; j++) quad(at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1), m);
  };
  for (const s of [1, -1]) {
    const f = (l, m) => (s > 0 ? cut(l, m) : cut(l.slice().reverse(), m));
    f([[-x, -y, s * Z], [x, -y, s * Z], [x, y, s * Z], [-x, y, s * Z]], [0, 0, s]); f([[s * X, -y, z], [s * X, -y, -z], [s * X, y, -z], [s * X, y, z]], [s, 0, 0]); f([[-x, s * Y, z], [x, s * Y, z], [x, s * Y, -z], [-x, s * Y, -z]], [0, s, 0]);
  }
  if (b > 0.001) for (const s of [1, -1]) for (const t of [1, -1]) {
    const o = s * t > 0, f = (l, m, flip) => (flip ? quad(...l.slice().reverse(), m) : quad(...l, m));
    f([[-x, s * Y, t * z], [-x, s * y, t * Z], [x, s * y, t * Z], [x, s * Y, t * z]], [0, s * r, t * r], !o); f([[s * X, -y, t * z], [s * x, -y, t * Z], [s * x, y, t * Z], [s * X, y, t * z]], [s * r, 0, t * r], o); f([[s * X, t * y, -z], [s * x, t * Y, -z], [s * x, t * Y, z], [s * X, t * y, z]], [s * r, t * r, 0], !o);
    for (const u of [1, -1]) { const l = [[s * X, t * y, u * z], [s * x, t * Y, u * z], [s * x, t * y, u * Z]]; if (s * t * u < 0) l.reverse(); for (const v of l) { p.push(...v); n.push(s * q, t * q, u * q); } }
  }
  return { p, n };
}
export { weld };
function grid(w, h, step) { return shape(`g${w.toFixed(3)},${h.toFixed(3)},${step}`, () => new T.PlaneGeometry(w, h, Math.max(1, Math.round(w / step)), Math.max(1, Math.round(h / step)))); }
const shapes = new Map();
// Fusionne les sommets identiques : trois fois moins de points à cuire et à envoyer à la carte.
function weld({ p, n }) { const at = new Map(), P = [], N = [], I = []; for (let i = 0; i < p.length; i += 3) { const k = [p[i], p[i + 1], p[i + 2], n[i] * 9, n[i + 1] * 9, n[i + 2] * 9].map(q => Math.round(q * 1000)).join(); let j = at.get(k); if (j === undefined) { j = P.length / 3; at.set(k, j); P.push(p[i], p[i + 1], p[i + 2]); N.push(n[i], n[i + 1], n[i + 2]); } I.push(j); } return { p: P, n: N, i: I }; }
function shape(key, make) { let s = shapes.get(key); if (!s) { let g = make(); if (g.index) { const f = g.toNonIndexed(); g.dispose(); g = f; } s = weld({ p: g.attributes.position.array, n: g.attributes.normal.array }); g.dispose(); shapes.set(key, s); } return s; }

const mat = new T.Matrix4(), nor = new T.Matrix3(), eul = new T.Euler(), quat = new T.Quaternion(), pos = new T.Vector3(), one = new T.Vector3(), v = new T.Vector3();
export class Mold {
  constructor(seed = 1) { this.P = []; this.I = []; this.N = []; this.C = []; this.A = []; this.parts = []; this.boxes = []; this.lamps = []; this.base = null; this.seed = seed; this.spots = []; this.spins = []; this.puffs = []; this.tiny = []; }
  rnd() { return hash(++this.seed); }
  // Pose une forme. o : { rx, ry, rz, sx, sy, sz, shade (0 : ne projette pas d'ombre) }.
  put(s, x, y, z, color, m = M.paint, o = {}) {
    eul.set(o.rx ?? 0, o.ry ?? 0, o.rz ?? 0); mat.compose(pos.set(x, y, z), quat.setFromEuler(eul), one.set(o.sx ?? 1, o.sy ?? 1, o.sz ?? 1)); if (this.base) mat.premultiply(this.base); nor.getNormalMatrix(mat);
    const c = rgb(color), b = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9], jit = o.flat ? 1 : 0.93 + 0.14 * this.rnd(), first = this.P.length / 3, from = this.I.length; for (const i of s.i) this.I.push(first + i);
    for (let i = 0; i < s.p.length; i += 3) {
      v.set(s.p[i], s.p[i + 1], s.p[i + 2]).applyMatrix4(mat); this.P.push(v.x, v.y, v.z); b[0] = Math.min(b[0], v.x); b[1] = Math.min(b[1], v.y); b[2] = Math.min(b[2], v.z); b[3] = Math.max(b[3], v.x); b[4] = Math.max(b[4], v.y); b[5] = Math.max(b[5], v.z);
      v.set(s.n[i], s.n[i + 1], s.n[i + 2]).applyMatrix3(nor).normalize(); this.N.push(v.x, v.y, v.z); this.C.push(c[0] * jit, c[1] * jit, c[2] * jit); this.A.push(m[0], m[1], m[2], o.glow ?? m[3]);
    }
    const e = [b[3] - b[0], b[4] - b[1], b[5] - b[2]].sort((a, c) => a - c), thin = this.light || e[2] < 0.14 || e[1] < 0.05 || o.shade === 0 || m[0] === 7 || m[0] === 13 || m[0] === 14 || m[0] === 8; this.boxes.push(thin ? null : b.map((q, i) => (i < 3 ? q + 0.004 : q - 0.004))); this.parts.push([first, this.P.length / 3, e[2], (b[0] + b[3]) / 2, (b[1] + b[4]) / 2, (b[2] + b[5]) / 2, b[3] - b[0], b[4] - b[1], b[5] - b[2]]); if (e[2] < 0.085 && m[0] !== 7) this.tiny.push([from, this.I.length]); return this;
  }
  // Un groupe tourné ou déplacé : tout ce que pose fn est exprimé dans ce repère.
  at(x, y, z, ry, fn, s = 1) { const old = this.base, m = new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(0, ry, 0)), new T.Vector3(s, s, s)); this.base = old ? old.clone().multiply(m) : m; fn(this); this.base = old; return this; }
  box(w, h, d, x, y, z, color, m, o = {}) { const b = Math.min(o.bevel ?? 0.018, w / 3, h / 3, d / 3), k = `b${w.toFixed(3)},${h.toFixed(3)},${d.toFixed(3)},${b.toFixed(3)}`; let s = shapes.get(k); if (!s) { s = weld(chamfer(w, h, d, b)); shapes.set(k, s); } return this.put(s, x, y, z, color, m, o); }
  // Grande surface finement découpée : elle reçoit les ombres. dir : 'floor', 'ceil', 'back', 'left', 'right'.
  sheet(w, h, dir, x, y, z, color, m, step = 0.3) { const r = { floor: { rx: -Math.PI / 2 }, ceil: { rx: Math.PI / 2 }, back: {}, left: { ry: Math.PI / 2 }, right: { ry: -Math.PI / 2 } }[dir]; return this.put(grid(w, h, step), x, y, z, color, m, { ...r, shade: 0, flat: true }); }
  rod(r, l, x, y, z, color, m, o = {}) { const t = o.top ?? r, n = o.seg ?? (r < 0.04 ? 7 : r > 0.4 ? 28 : 14); return this.put(shape(`c${r},${t},${l},${n},${o.open ? 1 : 0}`, () => new T.CylinderGeometry(t, r, l, n, 1, !!o.open)), x, y, z, color, m, o); }
  ball(r, x, y, z, color, m, o = {}) { const n = o.seg ?? (this.lean ? (r < 0.07 ? 5 : r < 0.16 ? 8 : 10) : r < 0.07 ? 7 : 14); return this.put(shape(`s${n}`, () => new T.SphereGeometry(1, n, Math.ceil(n * 0.7))), x, y, z, color, m, { ...o, sx: r * (o.sx ?? 1), sy: r * (o.sy ?? 1), sz: r * (o.sz ?? 1) }); }
  // lean : formes allégées, pour les petits objets nombreux des salles de passage.
  // Un anneau est creux : sa boîte englobante ne doit rien assombrir.
  ring(r, t, x, y, z, color, m, o = {}) { const a = this.lean ? 5 : 7, b = this.lean ? 16 : 28; return this.put(shape(`t${r},${t},${o.arc ?? 7},${b}`, () => new T.TorusGeometry(r, t, a, b, o.arc ?? Math.PI * 2)), x, y, z, color, m, { shade: 0, ...o }); }
  lathe(pts, x, y, z, color, m, o = {}) { return this.put(shape('l' + pts.join(), () => new T.LatheGeometry(pts.map(q => new T.Vector2(q[0], q[1])), o.seg ?? 16)), x, y, z, color, m, o); }
  tube(pts, r, color, m, o = {}) { return this.put(shape(`u${r}${this.lean ? 'l' : ''}` + pts.join(), () => new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(q => new T.Vector3(...q)), !!o.closed), o.seg ?? Math.max(this.lean ? 4 : 6, pts.length * (this.lean ? 3 : 5)), r, o.sides ?? 6)), 0, 0, 0, color, m, r < 0.05 ? { ...o, shade: 0 } : o); }
  // Profil découpé (x, y) puis épaissi le long de z, arêtes rondes : carrosserie, accoudoir, dossier.
  slab(pts, d, x, y, z, color, m, o = {}) { const b = o.bevel ?? 0.03, k = `e${d},${b},` + pts.flat().map(q => q.toFixed(3)).join(); return this.put(shape(k, () => { const g = new T.ExtrudeGeometry(new T.Shape(pts.map(q => new T.Vector2(q[0], q[1]))), { depth: Math.max(0.002, d - b * 2), bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 2, bevelOffset: -b, curveSegments: 1 }); g.translate(0, 0, b - d / 2); return g; }), x, y, z, color, m, o); }
  fold(w, h, x, y, z, color, m, o = {}) { // tissu plissé
    const n = o.folds ?? Math.max(3, Math.round(w * 4)), a = o.deep ?? 0.05; return this.put(shape(`f${w.toFixed(2)},${h.toFixed(2)},${n},${a}`, () => { const g = new T.PlaneGeometry(w, h, n * 6, 4), q = g.attributes.position; for (let i = 0; i < q.count; i++) q.setZ(i, Math.sin((q.getX(i) / w) * n * Math.PI * 2) * a * (1 + 0.25 * (0.5 - q.getY(i) / h))); g.computeVertexNormals(); return g; }), x, y, z, color, m, o);
  }
  // Une source de lumière cuite. À la salle d'en choisir au plus trois.
  lamp(x, y, z, color, power = 1, size = 0.3) { v.set(x, y, z); if (this.base) v.applyMatrix4(this.base); this.lamps.push({ x: v.x, y: v.y, z: v.z, color: rgb(color), power, size }); return this; }
  // Place où une personne peut se tenir. pose : 'stand', 'sit', 'lean', 'work', 'dance', 'lie'.
  spot(x, z, ry = 0, pose = 'stand', y = 0, act = undefined) { v.set(x, y, z); if (this.base) v.applyMatrix4(this.base); let r = ry; if (this.base) r += Math.atan2(this.base.elements[8], this.base.elements[10]); this.spots.push({ x: v.x, y: v.y, z: v.z, ry: r, pose, act }); return this; }
  spin(x, y, z, axis, speed, fn) { const m = new Mold(this.seed); fn(m); v.set(x, y, z); if (this.base) v.applyMatrix4(this.base); this.spins.push({ x: v.x, y: v.y, z: v.z, axis, speed, mold: m }); return this; }
  puff(x, y, z, n = 6, color = '#ffffff', rise = 0.5, size = 0.5) { v.set(x, y, z); if (this.base) v.applyMatrix4(this.base); this.puffs.push({ x: v.x, y: v.y, z: v.z, n, color, rise, size }); return this; }

  // Cuit la lumière : visibilité de chaque lampe et occlusion. Les petites pièces ne sont mesurées que sur six directions.
  bake(rays = 8) {
    const n = this.P.length / 3, lit = new Uint8Array(n * 4), P = this.P, N = this.N, list = this.boxes.map((b, i) => b && [...b, i]).filter(Boolean), B = new Float32Array(list.flat()), all = Int32Array.from(list, (_, i) => i * 7), near = new Int32Array(list.length), out = [0, 0, 0, 0], close = new Int32Array(list.length), way = [0, 1, 2].map(() => new Int32Array(list.length)), ways = [0, 0, 0]; let around = 0;
    while (this.lamps.length < 3) this.lamps.push({ x: 0, y: 2, z: 0, color: [0, 0, 0], power: 0, size: 0 }); this.lamps.length = 3;
    const dirs = Array.from({ length: rays }, (_, i) => { const u = (i + 0.5) / rays, a = i * 2.399963, r = Math.sqrt(u); return [r * Math.cos(a), r * Math.sin(a), Math.sqrt(1 - u)]; });
    const hit = (set, count, ox, oy, oz, dx, dy, dz, max, self) => { const ix = 1 / (dx || 1e-9), iy = 1 / (dy || 1e-9), iz = 1 / (dz || 1e-9); let best = -1;
      for (let q = 0; q < count; q++) { const o = set[q]; if (B[o + 6] === self) continue; let p = (B[o] - ox) * ix, r = (B[o + 3] - ox) * ix, a = p < r ? p : r, c = p < r ? r : p; p = (B[o + 1] - oy) * iy; r = (B[o + 4] - oy) * iy; if (p < r) { if (p > a) a = p; if (r < c) c = r; } else { if (r > a) a = r; if (p < c) c = p; } if (a > c) continue; p = (B[o + 2] - oz) * iz; r = (B[o + 5] - oz) * iz; if (p < r) { if (p > a) a = p; if (r < c) c = r; } else { if (r > a) a = r; if (p < c) c = p; } if (a > c || c < 1e-4 || a > max) continue; a = a > 0 ? a : 0; if (max > 1.6) { set[q] = set[0]; set[0] = o; return a; } if (best < 0 || a < best) best = a; } return best; };
    const measure = (x, y, z, nx, ny, nz, self) => {
      const ox = x + nx * 0.015, oy = y + ny * 0.015, oz = z + nz * 0.015; let c = 0; for (let q = 0; q < around; q++) { const o = close[q], ax = B[o] - ox, bx = B[o + 3] - ox, ay = B[o + 1] - oy, by = B[o + 4] - oy, az = B[o + 2] - oz, bz = B[o + 5] - oz, u = ax > 0 ? ax : bx < 0 ? bx : 0, v = ay > 0 ? ay : by < 0 ? by : 0, w = az > 0 ? az : bz < 0 ? bz : 0; if (u * u + v * v + w * w < 2 && (nx > 0 ? bx : ax) * nx + (ny > 0 ? by : ay) * ny + (nz > 0 ? bz : az) * nz > 0) near[c++] = o; }
      const tx = Math.abs(ny) > 0.9 ? 1 : 0, ty = tx ? 0 : 1; let ax = ty * nz, ay = -tx * nz, az = tx * ny - ty * nx; const al = Math.hypot(ax, ay, az) || 1; ax /= al; ay /= al; az /= al; const bx = ny * az - nz * ay, by = nz * ax - nx * az, bz = nx * ay - ny * ax; let ao = 0;
      for (const d of dirs) { const t = hit(near, c, ox, oy, oz, ax * d[0] + bx * d[1] + nx * d[2], ay * d[0] + by * d[1] + ny * d[2], az * d[0] + bz * d[1] + nz * d[2], 1.4, self); ao += t < 0 ? 1 : 0.12 + 0.55 * (t / 1.4); } out[3] = ao / rays;
      for (let k = 0; k < 3; k++) { const l = this.lamps[k]; out[k] = 0; if (!l.power) continue; const m = k ? 3 : 5; let s = 0; for (let q = 0; q < m; q++) { const a = q * 2.4 + 0.3, r = l.size * Math.sqrt((q + 0.5) / m), dx = l.x + Math.cos(a) * r - ox, dy = l.y - oy, dz = l.z + Math.sin(a) * r - oz, len = Math.hypot(dx, dy, dz); if (dx * nx + dy * ny + dz * nz < -0.05 * len) continue; if (hit(way[k], ways[k], ox, oy, oz, dx / len, dy / len, dz / len, Math.max(1.61, len - 0.12), self) < 0 || len < 0.5) s++; } out[k] = s / m; }
    };
    // Tri par paquet de sommets voisins : seules les boîtes à moins de 1,5 m comptent pour l'occlusion, et celles entre le paquet et la lampe pour l'ombre. Le résultat est le même qu'en les essayant toutes.
    const sift = (x0, y0, z0, x1, y1, z1) => {
      const pick = (to, a, b, c, d, e, f) => { let n = 0; for (const o of all) if (B[o] <= d && B[o + 3] >= a && B[o + 1] <= e && B[o + 4] >= b && B[o + 2] <= f && B[o + 5] >= c) to[n++] = o; return n; }; around = pick(close, x0 - 1.52, y0 - 1.52, z0 - 1.52, x1 + 1.52, y1 + 1.52, z1 + 1.52);
      for (let k = 0; k < 3; k++) { const l = this.lamps[k]; if (!l.power) continue; const s = l.size, dx = Math.max(x0 - l.x, l.x - x1, 0), dy = Math.max(y0 - l.y, l.y - y1, 0), dz = Math.max(z0 - l.z, l.z - z1, 0), p = Math.hypot(dx, dy, dz) < 1.8 + s ? 1.7 : 0.02; ways[k] = pick(way[k], Math.min(x0, l.x - s) - p, Math.min(y0, l.y) - p, Math.min(z0, l.z - s) - p, Math.max(x1, l.x + s) + p, Math.max(y1, l.y) + p, Math.max(z1, l.z + s) + p); }
    };
    const six = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
    for (let id = 0; id < this.parts.length; id++) {
      const [a, z, size, cx, cy, cz, w, h, d] = this.parts[id];
      if (size < 0.32 && z - a > 12) { sift(cx - w / 2, cy - h / 2, cz - d / 2, cx + w / 2, cy + h / 2, cz + d / 2); const s = six.map(q => { measure(cx + q[0] * w * 0.5, cy + q[1] * h * 0.5, cz + q[2] * d * 0.5, q[0], q[1], q[2], id); return [...out]; }); for (let i = a; i < z; i++) { const x = N[i * 3], y = N[i * 3 + 1], q = N[i * 3 + 2], A = s[x > 0 ? 0 : 1], C = s[y > 0 ? 2 : 3], E = s[q > 0 ? 4 : 5]; for (let k = 0; k < 4; k++) lit[i * 4 + k] = 255 * Math.min(1, A[k] * x * x + C[k] * y * y + E[k] * q * q); } }
      else for (let i = a; i < z; i++) { const j = i * 3; if (!((i - a) & 31)) { const b = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]; for (let q = j, e = Math.min(z, i + 32) * 3; q < e; q++) { const u = (q - j) % 3; if (P[q] < b[u]) b[u] = P[q]; if (P[q] > b[u + 3]) b[u + 3] = P[q]; } sift(...b); } measure(P[j], P[j + 1], P[j + 2], N[j], N[j + 1], N[j + 2], id); for (let k = 0; k < 4; k++) lit[i * 4 + k] = 255 * out[k]; }
    }
    this.lit = lit; return this;
  }
  // Tableaux prêts à passer d'un Worker à la page.
  // Les pièces de moins de 8 cm passent en fin d'index : vue d'ensemble, elles font moins d'un pixel et ne sont pas tirées.
  order() { const I = new Uint32Array(this.I.length); let n = 0, at = 0; for (const [a, z] of this.tiny) { for (let i = at; i < a; i++) I[n++] = this.I[i]; at = z; } for (let i = at; i < this.I.length; i++) I[n++] = this.I[i]; const core = n; for (const [a, z] of this.tiny) for (let i = a; i < z; i++) I[n++] = this.I[i]; return [I, core]; }
  pack() {
    const [I, core] = this.order();
    const n = this.P.length / 3, spins = this.spins.map(s => { const q = s.mold; q.lit ??= new Uint8Array(q.P.length / 3 * 4).fill(235); return { ...s, mold: undefined, data: q.pack() }; });
    return { P: Float32Array.from(this.P), N: Int8Array.from(this.N, q => Math.round(q * 127)), C: Uint16Array.from(this.C, q => Math.min(65535, q * 32768)), A: Float32Array.from(this.A), L: this.lit ?? new Uint8Array(n * 4).fill(255), I, core, lamps: this.lamps, spots: this.spots, puffs: this.puffs, spins };
  }
}
export function geometryOf(d) {
  const g = new T.BufferGeometry(), at = (n, a, s, u) => g.setAttribute(n, new T.BufferAttribute(a, s, u)); at('position', d.P, 3); at('normal', d.N, 3, true); at('aCol', d.C, 3, true); at('aMat', d.A, 4); at('aLit', d.L, 4, true); g.setIndex(new T.BufferAttribute(d.I, 1)); g.computeBoundingSphere(); g.computeBoundingBox(); g.userData.core = d.core; return g;
}
