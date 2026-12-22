// Sculpteur : des volumes simples fondus ensemble deviennent un maillage organique unique, pesé sur des os.
// Entrée : liste de cônes arrondis { a, b, ra, rb, bone, color, k }. Méthode : surface nets sur un champ de distance.
import * as T from 'three';

function capsule(px, py, pz, p) {
  const [ax, ay, az] = p.a, bx = p.b[0] - ax, by = p.b[1] - ay, bz = p.b[2] - az;
  const qx = px - ax, qy = py - ay, qz = pz - az, l2 = bx * bx + by * by + bz * bz;
  const h = l2 ? Math.min(1, Math.max(0, (qx * bx + qy * by + qz * bz) / l2)) : 0;
  let dx = qx - bx * h, dy = qy - by * h, dz = qz - bz * h;
  const s = p.s ?? 1; // aplatissement d'avant en arrière
  if (s !== 1) dz /= s;
  return (Math.sqrt(dx * dx + dy * dy + dz * dz) - (p.ra + (p.rb - p.ra) * h)) * Math.min(1, s);
}

export function sculpt(parts, bones, { cell = 0.03, noise } = {}) {
  const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
  for (const p of parts) for (let i = 0; i < 3; i++) {
    const r = Math.max(p.ra, p.rb) * (i === 2 ? Math.max(1, p.s ?? 1) : 1) + cell * 2.5;
    lo[i] = Math.min(lo[i], p.a[i] - r, p.b[i] - r); hi[i] = Math.max(hi[i], p.a[i] + r, p.b[i] + r);
  }
  const n = lo.map((l, i) => Math.ceil((hi[i] - l) / cell) + 1), [nx, ny, nz] = n;
  const field = (x, y, z) => {
    let d = 1e9;
    for (const p of parts) {
      const e = capsule(x, y, z, p), k = p.k ?? 0.05;
      const h = Math.max(0, k - Math.abs(d - e)) / k;
      d = Math.min(d, e) - h * h * k * 0.25;
    }
    return noise ? d + noise(x, y, z) : d;
  };
  const grid = new Float32Array(nx * ny * nz), at = (i, j, k) => i + nx * (j + ny * k);
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++)
    grid[at(i, j, k)] = field(lo[0] + i * cell, lo[1] + j * cell, lo[2] + k * cell);
  const index = new Int32Array(nx * ny * nz).fill(-1), pos = [], tri = [];
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    let x = 0, y = 0, z = 0, c = 0;
    for (let e = 0; e < 12; e++) {
      const ax = e >> 2, u = e & 1, v = (e >> 1) & 1;
      const s = ax === 0 ? [0, u, v] : ax === 1 ? [u, 0, v] : [u, v, 0], t = [...s]; t[ax] = 1;
      const a = grid[at(i + s[0], j + s[1], k + s[2])], b = grid[at(i + t[0], j + t[1], k + t[2])];
      if ((a < 0) === (b < 0)) continue;
      const f = a / (a - b); c++;
      x += s[0] + (t[0] - s[0]) * f; y += s[1] + (t[1] - s[1]) * f; z += s[2] + (t[2] - s[2]) * f;
    }
    if (!c) continue;
    index[at(i, j, k)] = pos.length / 3;
    pos.push(lo[0] + (i + x / c) * cell, lo[1] + (j + y / c) * cell, lo[2] + (k + z / c) * cell);
  }
  const quad = (a, b, c, d, flip) => flip ? tri.push(a, c, b, a, d, c) : tri.push(a, b, c, a, c, d);
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const s = grid[at(i, j, k)] < 0, I = (a, b, c) => index[at(a, b, c)];
    if (s !== grid[at(i + 1, j, k)] < 0) quad(I(i, j - 1, k - 1), I(i, j, k - 1), I(i, j, k), I(i, j - 1, k), !s);
    if (s !== grid[at(i, j + 1, k)] < 0) quad(I(i - 1, j, k - 1), I(i - 1, j, k), I(i, j, k), I(i, j, k - 1), !s);
    if (s !== grid[at(i, j, k + 1)] < 0) quad(I(i - 1, j - 1, k), I(i, j - 1, k), I(i, j, k), I(i - 1, j, k), !s);
  }
  const count = pos.length / 3, normal = new Float32Array(count * 3), color = new Float32Array(count * 3);
  const si = new Uint16Array(count * 4), sw = new Float32Array(count * 4), c = new T.Color(), mix = new T.Color();
  const e = cell * 0.7;
  for (let v = 0; v < count; v++) {
    const x = pos[v * 3], y = pos[v * 3 + 1], z = pos[v * 3 + 2];
    const gx = field(x + e, y, z) - field(x - e, y, z), gy = field(x, y + e, z) - field(x, y - e, z), gz = field(x, y, z + e) - field(x, y, z - e);
    const l = Math.hypot(gx, gy, gz) || 1;
    normal.set([gx / l, gy / l, gz / l], v * 3);
    const byBone = new Map(); let best = 1e9;
    for (const p of parts) {
      const d = capsule(x, y, z, p);
      if (d < best) { best = d; c.set(p.color ?? 0xffffff); }
      const w = Math.exp(-Math.max(0, d) * 38), b = bones.indexOf(p.bone);
      byBone.set(b, Math.max(byBone.get(b) ?? 0, w));
    }
    mix.copy(c); color.set([mix.r, mix.g, mix.b], v * 3);
    const top = [...byBone].sort((a, b) => b[1] - a[1]).slice(0, 4), sum = top.reduce((s, t) => s + t[1], 0) || 1;
    top.forEach(([b, w], i) => { si[v * 4 + i] = Math.max(0, b); sw[v * 4 + i] = w / sum; });
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new T.BufferAttribute(normal, 3));
  g.setAttribute('color', new T.BufferAttribute(color, 3));
  g.setAttribute('skinIndex', new T.BufferAttribute(si, 4));
  g.setAttribute('skinWeight', new T.BufferAttribute(sw, 4));
  g.setIndex(tri);
  return g;
}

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
