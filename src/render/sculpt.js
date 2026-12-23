// Sculpteur : des volumes simples fondus ensemble deviennent un maillage organique unique, pesé sur des os.
// Entrée : liste de cônes arrondis { a, b, ra, rb, bone, color, k, s, w, m, cut, paint }.
//   s, w : aplatissement en z et en x ; m : matière [lueur, tissu, dur, brillant] ; cut : creuse au lieu d'ajouter ; paint : colore sans déformer.
// Méthode : surface nets sur un champ de distance, calculé seulement dans les blocs qui touchent la surface.
import * as T from 'three';

const F = 15, SKIN = [0, 0, 0, 0], tint = new T.Color(), linear = new Map();
export function rgb(hex) { if (!linear.has(hex)) { tint.set(hex ?? 0xffffff); linear.set(hex, [tint.r, tint.g, tint.b]); } return linear.get(hex); }

// Chaque pièce tient en quinze nombres : a, ba, 1/|ba|², ra, rb-ra, échelles inverses, facteur, k, rôle.
function pack(parts, grow) {
  const q = new Float64Array(parts.length * F);
  parts.forEach((p, i) => {
    const o = i * F, sx = p.w ?? 1, sz = p.s ?? 1, bx = p.b[0] - p.a[0], by = p.b[1] - p.a[1], bz = p.b[2] - p.a[2], l2 = bx * bx + by * by + bz * bz, g = p.cut ? 0 : grow;
    q.set([p.a[0], p.a[1], p.a[2], bx, by, bz, l2 ? 1 / l2 : 0, p.ra + g, p.rb - p.ra, 1 / sx, 1 / sz, Math.min(1, sx, sz), p.k ?? 0.05, p.paint ? 2 : p.cut ? 1 : 0, 0], o);
  });
  return q;
}
function capsule(q, o, x, y, z) {
  const px = x - q[o], py = y - q[o + 1], pz = z - q[o + 2], bx = q[o + 3], by = q[o + 4], bz = q[o + 5];
  let h = (px * bx + py * by + pz * bz) * q[o + 6]; h = h < 0 ? 0 : h > 1 ? 1 : h;
  const dx = (px - bx * h) * q[o + 9], dy = py - by * h, dz = (pz - bz * h) * q[o + 10];
  return (Math.sqrt(dx * dx + dy * dy + dz * dz) - q[o + 7] - q[o + 8] * h) * q[o + 11];
}
function field(q, list, n, x, y, z, noise) {
  let d = 1e3;
  for (let i = 0; i < n; i++) {
    const o = list[i] * F, role = q[o + 13]; if (role === 2) continue;
    const e = capsule(q, o, x, y, z), k = q[o + 12];
    if (role === 0) { const h = Math.max(0, k - Math.abs(d - e)) / k; d = Math.min(d, e) - h * h * k * 0.25; }
    else { const h = Math.max(0, k - Math.abs(d + e)) / k; d = Math.max(d, -e) + h * h * k * 0.25; }
  }
  return noise ? d + noise(x, y, z) : d;
}

// Renvoie des tableaux bruts, à fondre avec d'autres (voir creatures/build.js).
export function carve(parts, bones, { cell = 0.03, noise, soft = 38, grow = 0 } = {}) {
  const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9], q = pack(parts, grow), B = 6;
  for (const p of parts) if (!p.cut && !p.paint) for (let i = 0; i < 3; i++) {
    const r = Math.max(p.ra, p.rb) * (i === 2 ? Math.max(1, p.s ?? 1) : i === 0 ? Math.max(1, p.w ?? 1) : 1) + grow + cell * 2.5;
    lo[i] = Math.min(lo[i], p.a[i] - r, p.b[i] - r); hi[i] = Math.max(hi[i], p.a[i] + r, p.b[i] + r);
  }
  const n = lo.map((l, i) => Math.ceil((hi[i] - l) / cell) + 1), [nx, ny, nz] = n, sy = nx, sz = nx * ny, grid = new Float32Array(nx * ny * nz);
  const mx = Math.ceil(nx / B), my = Math.ceil(ny / B), mz = Math.ceil(nz / B), R = B * cell * 0.87, all = Uint16Array.from(parts.keys()), dist = new Float64Array(parts.length), lists = new Array(mx * my * mz), noisy = noise ? cell : 0;
  for (let K = 0; K < mz; K++) for (let J = 0; J < my; J++) for (let I = 0; I < mx; I++) {
    const cx = lo[0] + (I + 0.5) * B * cell, cy = lo[1] + (J + 0.5) * B * cell, cz = lo[2] + (K + 0.5) * B * cell, dc = field(q, all, all.length, cx, cy, cz);
    const i0 = I * B, j0 = J * B, k0 = K * B, i1 = Math.min(nx, i0 + B), j1 = Math.min(ny, j0 + B), k1 = Math.min(nz, k0 + B);
    if (Math.abs(dc) > R + cell * 1.6 + noisy) { const v = dc > 0 ? 1 : -1; for (let k = k0; k < k1; k++) for (let j = j0; j < j1; j++) grid.fill(v, i0 + sy * j + sz * k, i1 + sy * j + sz * k); continue; }
    let near = 1e3; for (let i = 0; i < all.length; i++) { dist[i] = capsule(q, i * F, cx, cy, cz); if (q[i * F + 13] === 0 && dist[i] < near) near = dist[i]; }
    // Marge plus large que l'influence sur la forme : la peau pèse aussi sur les os voisins.
    const list = all.filter(i => { const o = i * F, role = q[o + 13]; return role === 0 ? dist[i] < near + 2 * R + Math.max(q[o + 12], 2.2 / soft) + cell : dist[i] < 2 * R + q[o + 12] + cell; }); lists[I + mx * (J + my * K)] = list;
    for (let k = k0; k < k1; k++) for (let j = j0; j < j1; j++) for (let i = i0; i < i1; i++) grid[i + sy * j + sz * k] = field(q, list, list.length, lo[0] + i * cell, lo[1] + j * cell, lo[2] + k * cell, noise);
  }
  const index = new Int32Array(nx * ny * nz).fill(-1), pos = [], own = [], tri = [];
  for (let K = 0; K < mz; K++) for (let J = 0; J < my; J++) for (let I = 0; I < mx; I++) {
    const list = lists[I + mx * (J + my * K)]; if (!list) continue;
    for (let k = K * B, k1 = Math.min(nz - 1, k + B); k < k1; k++) for (let j = J * B, j1 = Math.min(ny - 1, j + B); j < j1; j++) for (let i = I * B, i1 = Math.min(nx - 1, i + B); i < i1; i++) {
      const g = i + sy * j + sz * k, g0 = grid[g] < 0;
      if (g0 === grid[g + 1] < 0 && g0 === grid[g + sy] < 0 && g0 === grid[g + sy + 1] < 0 && g0 === grid[g + sz] < 0 && g0 === grid[g + sz + 1] < 0 && g0 === grid[g + sz + sy] < 0 && g0 === grid[g + sz + sy + 1] < 0) continue;
      let x = 0, y = 0, z = 0, c = 0;
      for (let u = 0; u < 2; u++) for (let v = 0; v < 2; v++) {
        let a = grid[g + u * sy + v * sz], b = grid[g + u * sy + v * sz + 1]; if (a < 0 !== b < 0) { x += a / (a - b); y += u; z += v; c++; }
        a = grid[g + u + v * sz]; b = grid[g + u + v * sz + sy]; if (a < 0 !== b < 0) { x += u; y += a / (a - b); z += v; c++; }
        a = grid[g + u + v * sy]; b = grid[g + u + v * sy + sz]; if (a < 0 !== b < 0) { x += u; y += v; z += a / (a - b); c++; }
      }
      index[g] = pos.length / 3; own.push(list); pos.push(lo[0] + (i + x / c) * cell, lo[1] + (j + y / c) * cell, lo[2] + (k + z / c) * cell);
    }
  }
  const quad = (a, b, c, d, flip) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; if (flip) tri.push(a, c, b, a, d, c); else tri.push(a, b, c, a, c, d); };
  for (let g = sz + sy + 1; g < grid.length - sz - sy - 1; g++) {
    if (index[g] < 0 && index[g - 1] < 0 && index[g - sy] < 0 && index[g - sz] < 0 && index[g - sy - sz] < 0) continue;
    const s = grid[g] < 0;
    if (s !== grid[g + 1] < 0) quad(index[g - sy - sz], index[g - sz], index[g], index[g - sy], !s);
    if (s !== grid[g + sy] < 0) quad(index[g - 1 - sz], index[g - 1], index[g], index[g - sz], !s);
    if (s !== grid[g + sz] < 0) quad(index[g - 1 - sy], index[g - sy], index[g], index[g - 1], !s);
  }
  const count = own.length, normal = new Float32Array(count * 3), color = new Float32Array(count * 3), mat = new Float32Array(count * 4), si = new Uint16Array(count * 4), sw = new Float32Array(count * 4);
  const e = cell * 0.7, w = new Float64Array(bones.length), touched = [], id = parts.map(p => Math.max(0, bones.indexOf(p.bone))), col = parts.map(p => rgb(p.color)), M = parts.map(p => p.m ?? SKIN), A = [1, -1, -1, 1], Y = [-1, -1, 1, 1], Z = [-1, 1, -1, 1];
  for (let v = 0; v < count; v++) {
    const x = pos[v * 3], y = pos[v * 3 + 1], z = pos[v * 3 + 2], list = own[v]; let gx = 0, gy = 0, gz = 0;
    for (let t = 0; t < 4; t++) { const f = field(q, list, list.length, x + A[t] * e, y + Y[t] * e, z + Z[t] * e, noise); gx += A[t] * f; gy += Y[t] * f; gz += Z[t] * f; }
    const l = Math.hypot(gx, gy, gz) || 1; normal[v * 3] = gx / l; normal[v * 3 + 1] = gy / l; normal[v * 3 + 2] = gz / l;
    // Couleur de la pièce la plus proche, avec un fondu d'une maille sur la suivante.
    let b1 = -1, d1 = 1e9, b2 = -1, d2 = 1e9, over = -1, cover = 0;
    for (const i of list) {
      const o = i * F, role = q[o + 13], d = capsule(q, o, x, y, z);
      if (role === 2 || (role === 1 && parts[i].color !== undefined)) { const h = Math.min(1, Math.max(0, 0.5 - (d - (role === 1 ? cell * 0.5 : 0)) / cell)); if (h > 0) { over = i; cover = Math.max(cover, h); } }
      if (role) continue;
      if (d < d1) { if (b1 < 0 || col[b1] !== col[i] || M[b1] !== M[i]) { b2 = b1; d2 = d1; } b1 = i; d1 = d; } else if (d < d2 && (col[b1] !== col[i] || M[b1] !== M[i])) { b2 = i; d2 = d; }
      const g = Math.exp(-(d < 0 ? 0 : d) * soft), b = id[i]; if (g > 0.004) { if (!w[b]) touched.push(b); if (g > w[b]) w[b] = g; }
    }
    if (b1 < 0) b1 = b2 = list[0] ?? 0;
    const t = b2 < 0 ? 0 : Math.max(0, 0.5 - (d2 - d1) / (cell * 1.6));
    for (let i = 0; i < 4; i++) {
      if (i < 3) { let c = col[b1][i]; if (t) c += (col[b2][i] - c) * t; if (cover) c += (col[over][i] - c) * cover; color[v * 3 + i] = c; }
      let m = M[b1][i]; if (t) m += (M[b2][i] - m) * t; if (cover) m += (M[over][i] - m) * cover; mat[v * 4 + i] = m;
    }
    let sum = 0; for (let i = 0; i < 4 && touched.length; i++) { let m = 0; for (let j = 1; j < touched.length; j++) if (w[touched[j]] > w[touched[m]]) m = j; const b = touched[m]; si[v * 4 + i] = b; sw[v * 4 + i] = w[b]; sum += w[b]; w[b] = 0; touched[m] = touched[touched.length - 1]; touched.pop(); }
    for (const b of touched) w[b] = 0; touched.length = 0;
    if (sum) for (let i = 0; i < 4; i++) sw[v * 4 + i] /= sum; else { si[v * 4] = id[b1]; sw[v * 4] = 1; }
  }
  return { pos, normal, color, mat, si, sw, index: tri };
}

export function toGeometry(r) {
  const g = new T.BufferGeometry(), f = (n, a, s) => g.setAttribute(n, new T.BufferAttribute(a instanceof Float32Array || a instanceof Uint16Array ? a : new Float32Array(a), s));
  f('position', r.pos, 3); f('normal', r.normal, 3); f('color', r.color, 3); f('aMat', r.mat, 4); f('skinIndex', r.si, 4); f('skinWeight', r.sw, 4);
  g.setIndex(new T.BufferAttribute(r.pos.length / 3 > 65535 ? new Uint32Array(r.index) : new Uint16Array(r.index), 1)); return g;
}
export const sculpt = (parts, bones, opts) => toGeometry(carve(parts, bones, opts));

// Construit la hiérarchie d'os à partir de { nom: [parent, x, y, z] } en repère du modèle.
export function rig(def) {
  const bones = {}, names = Object.keys(def);
  for (const name of names) {
    const [parent, x, y, z] = def[name], b = bones[name] = new T.Bone();
    b.name = name;
    const p = parent ? def[parent] : [null, 0, 0, 0];
    b.position.set(x - p[1], y - p[2], z - p[3]);
    if (parent) bones[parent].add(b);
  }
  return { bones, names, root: bones[names[0]], list: names.map(n => bones[n]) };
}
