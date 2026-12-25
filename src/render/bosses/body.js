// Atelier des corps de boss : des volumes fondus (chair), des pièces rigides (métal, os, tissu) et des os, réunis en une seule géométrie pesée.
// Tout le corps tient en un appel de dessin : chaque sommet porte sa couleur, son occlusion et sa matière.
import * as T from 'three';

// Matières : même numéro que dans skin.js.
export const KIND = { flesh: 0, cloth: 1, metal: 2, bone: 3, glow: 4, scale: 5, bark: 6, fur: 7, weak: 8, eye: 9, leather: 10, smooth: 11, gland: 12, stone: 13, living: 14 };
const cache = new Map();
// Peinture : p(couleur, matière, { m: métal, r: rugosité, g: lueur }).
export function p(color, kind = 'flesh', o = {}) {
  const key = color + kind + (o.m ?? '') + '/' + (o.r ?? '') + '/' + (o.g ?? ''); if (cache.has(key)) return cache.get(key);
  const c = new T.Color(color), metal = o.m ?? (kind === 'metal' ? 0.9 : 0), rough = o.r ?? ({ metal: 0.42, bone: 0.55, scale: 0.42, gland: 0.18, smooth: 0.3, eye: 0.15, leather: 0.5, flesh: 0.6, living: 0.52, stone: 0.92 }[kind] ?? 0.82);
  const v = { c: [c.r, c.g, c.b], k: KIND[kind], m: metal, r: rough, g: o.g ?? (kind === 'glow' || kind === 'weak' || kind === 'eye' ? 1 : 0) }; cache.set(key, v); return v;
}

const B = 8, SMOOTH = (d, e, k) => { const h = Math.max(0, k - Math.abs(d - e)) / k; return Math.min(d, e) - h * h * k * 0.25; };
function dist(q, x, y, z) {
  const qx = (x - q.ox) * q.ix - q.ax, qy = (y - q.oy) * q.iy - q.ay, qz = (z - q.oz) * q.iz - q.az;
  let h = q.l2 ? (qx * q.bx + qy * q.by + qz * q.bz) / q.l2 : 0; h = h < 0 ? 0 : h > 1 ? 1 : h;
  const dx = qx - q.bx * h, dy = qy - q.by * h, dz = qz - q.bz * h;
  return (Math.sqrt(dx * dx + dy * dy + dz * dz) - q.ra - (q.rb - q.ra) * h) * q.min;
}
function field(list, x, y, z, noise) {
  let d = 1e3;
  for (let i = 0; i < list.length; i++) { const q = list[i], e = dist(q, x, y, z); if (q.cut) { if (-e > d - q.k) { const h = Math.max(0, q.k - Math.abs(d + e)) / q.k; d = Math.max(d, -e) + h * h * q.k * 0.25; } } else if (e < d + q.k) d = SMOOTH(d, e, q.k); }
  return noise ? d + noise(x, y, z) : d;
}

// Courbure de la chair : 1 sur une arête, -1 dans un pli ; mesurée sur le maillage puis lissée. Elle guide l'usure, le sang et la crasse.
function bend(pos, nor, tri, cell) {
  const n = pos.length / 3, near = new Float32Array(n); let c = new Float32Array(n), t = new Float32Array(n);
  for (let i = 0; i < tri.length; i++) { const a = tri[i] * 3, b = tri[i % 3 === 2 ? i - 2 : i + 1] * 3, x = pos[a] - pos[b], y = pos[a + 1] - pos[b + 1], z = pos[a + 2] - pos[b + 2], l = x * x + y * y + z * z || 1; for (const [v, k] of [[a, 1], [b, -1]]) { c[v / 3] += 2 * k * (nor[v] * x + nor[v + 1] * y + nor[v + 2] * z) / l; near[v / 3]++; } }
  for (let v = 0; v < n; v++) c[v] = c[v] / (near[v] || 1) * cell * 1.5;
  for (let q = 0; q < 2; q++) { t.fill(0); for (let i = 0; i < tri.length; i++) { const a = tri[i], b = tri[i % 3 === 2 ? i - 2 : i + 1]; t[a] += c[b]; t[b] += c[a]; } for (let v = 0; v < n; v++) c[v] = c[v] * 0.4 + 0.6 * t[v] / (near[v] || 1); }
  for (let v = 0; v < n; v++) c[v] = Math.max(-1, Math.min(1, c[v])); return c;
}
function surface(parts, cell, noise, weigh) {
  const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9], far = cell * 9;
  for (const q of parts) if (!q.cut) for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], q.lo[i] - cell * 3); hi[i] = Math.max(hi[i], q.hi[i] + cell * 3); }
  const n = lo.map((l, i) => Math.ceil((hi[i] - l) / cell / B) + 1), [nx, ny, nz] = n, size = cell * B, lists = new Map();
  for (const q of parts) {
    const m = far + q.k, a = lo.map((l, i) => Math.max(0, Math.floor((q.lo[i] - m - l) / size))), b = lo.map((l, i) => Math.min(n[i] - 1, Math.floor((q.hi[i] + m - l) / size)));
    for (let k = a[2]; k <= b[2]; k++) for (let j = a[1]; j <= b[1]; j++) for (let i = a[0]; i <= b[0]; i++) { const id = i + nx * (j + ny * k), l = lists.get(id); if (l) l.push(q); else lists.set(id, [q]); }
  }
  const data = new Array(nx * ny * nz), sign = new Int8Array(nx * ny * nz).fill(1), half = size * 0.87 + cell, active = [];
  for (const [id, list] of lists) {
    const bi = id % nx, bj = Math.floor(id / nx) % ny, bk = Math.floor(id / nx / ny), x0 = lo[0] + bi * size, y0 = lo[1] + bj * size, z0 = lo[2] + bk * size, d = field(list, x0 + size / 2, y0 + size / 2, z0 + size / 2, noise);
    if (d < 0) sign[id] = -1; if (Math.abs(d) > half * 1.15) continue;
    const g = new Float32Array(B * B * B); for (let k = 0, o = 0; k < B; k++) for (let j = 0; j < B; j++) for (let i = 0; i < B; i++) g[o++] = field(list, x0 + i * cell, y0 + j * cell, z0 + k * cell, noise);
    data[id] = g; active.push([id, bi, bj, bk, list]);
  }
  const at = (i, j, k) => { const id = (i >> 3) + nx * ((j >> 3) + ny * (k >> 3)), g = data[id]; return g ? g[(i & 7) + B * ((j & 7) + B * (k & 7))] : sign[id] ?? 1; };
  const verts = new Array(data.length), pos = [], owner = [], tri = [], c = new Float64Array(8);
  for (const [id, bi, bj, bk, list] of active) {
    const ix = new Int32Array(B * B * B).fill(-1); verts[id] = ix;
    for (let k = 0, o = 0; k < B; k++) for (let j = 0; j < B; j++) for (let i = 0; i < B; i++, o++) {
      const X = bi * B + i, Y = bj * B + j, Z = bk * B + k; let neg = 0;
      if (i < 7 && j < 7 && k < 7) { const g = data[id]; c[0] = g[o]; c[1] = g[o + 1]; c[2] = g[o + 8]; c[3] = g[o + 9]; c[4] = g[o + 64]; c[5] = g[o + 65]; c[6] = g[o + 72]; c[7] = g[o + 73]; }
      else for (let q = 0; q < 8; q++) c[q] = at(X + (q & 1), Y + (q >> 1 & 1), Z + (q >> 2));
      for (let q = 0; q < 8; q++) if (c[q] < 0) neg++; if (!neg || neg === 8) continue;
      let x = 0, y = 0, z = 0, m = 0;
      for (let a = 0; a < 8; a++) for (let s = 1; s < 8; s <<= 1) { if (a & s) continue; const b = a | s, u = c[a], v = c[b]; if ((u < 0) === (v < 0)) continue; const f = u / (u - v); m++; x += (a & 1) + (s === 1 ? f : 0); y += (a >> 1 & 1) + (s === 2 ? f : 0); z += (a >> 2) + (s === 4 ? f : 0); }
      ix[o] = pos.length / 3; pos.push(lo[0] + (X + x / m) * cell, lo[1] + (Y + y / m) * cell, lo[2] + (Z + z / m) * cell); owner.push(list);
    }
  }
  const V = (i, j, k) => { const ix = verts[(i >> 3) + nx * ((j >> 3) + ny * (k >> 3))]; return ix ? ix[(i & 7) + B * ((j & 7) + B * (k & 7))] : -1; };
  const quad = (a, b, c2, d, flip) => { if (a < 0 || b < 0 || c2 < 0 || d < 0) return; if (flip) tri.push(a, c2, b, a, d, c2); else tri.push(a, b, c2, a, c2, d); };
  for (const [, bi, bj, bk] of active) for (let k = 0; k < B; k++) for (let j = 0; j < B; j++) for (let i = 0; i < B; i++) {
    const X = bi * B + i, Y = bj * B + j, Z = bk * B + k; if (!X || !Y || !Z) continue; const s = at(X, Y, Z) < 0;
    if (s !== at(X + 1, Y, Z) < 0) quad(V(X, Y - 1, Z - 1), V(X, Y, Z - 1), V(X, Y, Z), V(X, Y - 1, Z), !s);
    if (s !== at(X, Y + 1, Z) < 0) quad(V(X - 1, Y, Z - 1), V(X - 1, Y, Z), V(X, Y, Z), V(X, Y, Z - 1), !s);
    if (s !== at(X, Y, Z + 1) < 0) quad(V(X - 1, Y - 1, Z), V(X, Y - 1, Z), V(X, Y, Z), V(X - 1, Y, Z), !s);
  }
  const count = pos.length / 3, nor = new Float32Array(count * 3), col = new Float32Array(count * 4), mat = new Float32Array(count * 4), si = new Uint16Array(count * 4), sw = new Float32Array(count * 4), e = cell * 0.8;
  for (let v = 0; v < count; v++) {
    const x = pos[v * 3], y = pos[v * 3 + 1], z = pos[v * 3 + 2], list = owner[v];
    let gx = field(list, x + e, y, z, noise) - field(list, x - e, y, z, noise), gy = field(list, x, y + e, z, noise) - field(list, x, y - e, z, noise), gz = field(list, x, y, z + e, noise) - field(list, x, y, z - e, noise);
    const l = Math.hypot(gx, gy, gz) || 1; gx /= l; gy /= l; gz /= l; nor[v * 3] = gx; nor[v * 3 + 1] = gy; nor[v * 3 + 2] = gz;
    // Occlusion : à quelle vitesse s'éloigne-t-on de la surface ?
    const r1 = cell * 2.2, r2 = cell * 6, o1 = field(list, x + gx * r1, y + gy * r1, z + gz * r1) / r1, o2 = field(list, x + gx * r2, y + gy * r2, z + gz * r2) / r2, ao = Math.max(0, Math.min(1, o1)) * 0.45 + Math.max(0, Math.min(1, o2)) * 0.55;
    let best = 1e9, top = null; const w = [];
    for (const q of list) { const d = Math.abs(dist(q, x, y, z)); if (q.cut) { if (q.paint && d < cell * 1.2 && d < best) { best = d - cell; top = q; } continue; } w.push(d); if (d < best) { best = d; top = q; } }
    let r = 0, g = 0, b = 0, s = 0, wi = 0; const P = top.paint;
    for (const q of list) { if (q.cut) continue; const d = w[wi++]; if (q.paint.k !== P.k) continue; const f = Math.exp(-(d - best) / (cell * 1.1)); r += q.paint.c[0] * f; g += q.paint.c[1] * f; b += q.paint.c[2] * f; s += f; }
    if (top.cut) { [r, g, b] = P.c; s = 1; }
    col.set([r / s, g / s, b / s, ao], v * 4); mat.set([P.m, P.r, P.g, P.k], v * 4); weigh(list, x, y, z, v, si, sw);
  }
  return { pos: new Float32Array(pos), nor, col, mat, si, sw, tri, bend: bend(pos, nor, tri, cell) };
}

export class Body {
  constructor() { this.def = {}; this.names = []; this.chains = {}; this.layers = []; this.pieces = []; this.tris = 0; this.s = 1; this.coarse = 1; }
  // coarse > 1 : même corps en plus léger (fantômes, lointains).
  // s : échelle appliquée à tout ce qui suit. Os en repère du modèle ; le premier est la racine.
  bone(name, parent, x, y, z) { const s = this.s; this.def[name] = [parent, x * s, y * s, z * s]; this.names.push(name); return this; }
  // Suite d'os à plat sous un même parent, droite au repos ; actor.curve() la courbe. Les copies partagent la même chair.
  chain(names, parent, n, o, v) {
    const len = Math.hypot(...v), dir = v.map(c => c / len), list = [names].flat(), base = list[0];
    list.forEach((name, c) => { const bones = []; for (let i = 0; i < n; i++) { const f = i / (n - 1); this.bone(name + '_' + i, [parent].flat()[c] ?? [parent].flat()[0], o[0] + v[0] * f, o[1] + v[1] * f, o[2] + v[2] * f); bones.push(name + '_' + i); } this.chains[name] = { bones, o: o.map(c => c * this.s), dir, len: len * this.s, n, copies: name === base ? list : [name] }; });
    return this;
  }
  // Nouvelle couche de chair : elle ne se fond pas avec les précédentes. soft : souplesse des articulations.
  layer(cell, o = {}) { cell *= this.coarse; this.cur = { cell: cell * this.s, parts: [], k: o.k ?? cell / this.coarse * 3, soft: (o.soft ?? 0.55 / cell * this.coarse) / this.s, noise: o.noise }; this.layers.push(this.cur); return this; }
  // Cône arrondi de a à b. o.e : étirement [x, y, z] ; o.k : fondu ; o.cut : creuse.
  f(bone, paint, a, b, ra, rb = ra, o = {}) {
    const S = this.s, e = o.e ?? [1, 1, 1]; if (S !== 1) { a = a.map(c => c * S); b = b.map(c => c * S); ra *= S; rb *= S; }
    const q = { bone, paint, cut: !!o.cut, k: (o.k ?? this.cur.k) * S, ox: (a[0] + b[0]) / 2, oy: (a[1] + b[1]) / 2, oz: (a[2] + b[2]) / 2, ix: 1 / e[0], iy: 1 / e[1], iz: 1 / e[2], min: Math.min(...e), ra, rb };
    // L'étirement ne touche que l'épaisseur, pas la longueur : on compense les extrémités.
    q.ax = (a[0] - q.ox) * q.ix; q.ay = (a[1] - q.oy) * q.iy; q.az = (a[2] - q.oz) * q.iz; q.bx = (b[0] - a[0]) * q.ix; q.by = (b[1] - a[1]) * q.iy; q.bz = (b[2] - a[2]) * q.iz; q.l2 = q.bx * q.bx + q.by * q.by + q.bz * q.bz;
    const r = Math.max(ra, rb); q.lo = [0, 1, 2].map(i => Math.min(a[i], b[i]) - r * e[i] - q.k * 0.3); q.hi = [0, 1, 2].map(i => Math.max(a[i], b[i]) + r * e[i] + q.k * 0.3); this.cur.parts.push(q); return this;
  }
  ball(bone, paint, c, r, o = {}) { return this.f(bone, paint, c, c, r, r, o); }
  cut(paint, a, b, ra, rb = ra, o = {}) { return this.f(null, paint, a, b, ra, rb, { ...o, cut: true }); }
  // Côtés : x > 0 = gauche anatomique (L), comme dans src/sim/bosses/shapes.js.
  sym(fn) { fn(1, 'L'); fn(-1, 'R'); return this; }
  // Pièce rigide, ou courbée si l'os est une chaîne « @nom ». Position en repère du modèle.
  add(geo, bone, paint, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) {
    const S = this.s; x *= S; y *= S; z *= S; sx *= S; sy *= S; sz *= S;
    this.pieces.push({ geo, bone, paint, m: new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), new T.Vector3(sx, sy, sz)) }); return this;
  }
  put(geo, bone, paint, matrix) { this.pieces.push({ geo, bone, paint, m: matrix.clone() }); return this; }
  // Point de la peau atteint depuis l'intérieur du corps, dans la direction d (repère du modèle).
  skin(from, d, far = 3) { // far : distance de départ ; courte, elle évite d'accrocher un membre voisin
    const S = this.s, l = Math.hypot(...d), L = this.layers.flatMap(q => q.parts).filter(q => String(q.bone)[0] !== '@' && !q.cut); let t = far * S; const at = q => from.map((c, i) => c * S + d[i] / l * q);
    for (let i = 0; i < 90 && t > 0; i++) { const e = field(L, ...at(t)); if (e < 0.002 * S) break; t -= Math.max(0.003 * S, e * 0.8); } return at(t).map(c => c / S);
  }
  chainWeight(chain, x, y, z, v, si, sw) {
    const { o, dir, len, n, bones } = chain, s = Math.max(0, Math.min(1, ((x - o[0]) * dir[0] + (y - o[1]) * dir[1] + (z - o[2]) * dir[2]) / len)) * (n - 1), i = Math.min(n - 2, Math.floor(s)), f = s - i, k = f * f * (3 - 2 * f);
    si[v * 4] = this.names.indexOf(bones[i]); si[v * 4 + 1] = this.names.indexOf(bones[i + 1]); sw[v * 4] = 1 - k; sw[v * 4 + 1] = k;
  }
  build() {
    const sets = [], id = new Map(this.names.map((n, i) => [n, i])), indexOf = this.names.indexOf; this.names.indexOf = n => id.get(n) ?? 0;
    const remap = (s, from, to) => { const a = this.chains[from].bones.map(n => id.get(n)), b = this.chains[to].bones.map(n => id.get(n)), m = new Map(a.map((v, i) => [v, b[i]])), si = s.si.slice(); for (let i = 0; i < si.length; i++) si[i] = m.get(si[i]) ?? si[i]; return { ...s, si }; };
    const spread = (s, bone) => { sets.push(s); if (String(bone)[0] === '@') { const base = bone.slice(1); for (const c of this.chains[base].copies) if (c !== base) sets.push(remap(s, base, c)); } };
    for (const L of this.layers) {
      if (!L.parts.length) continue; const chained = L.parts.find(q => String(q.bone)[0] === '@')?.bone;
      const weigh = chained ? (list, x, y, z, v, si, sw) => this.chainWeight(this.chains[chained.slice(1)], x, y, z, v, si, sw) : (list, x, y, z, v, si, sw) => {
        const by = new Map(); let near = 1e9; for (const q of list) if (!q.cut) { const d = Math.max(0, dist(q, x, y, z)); near = Math.min(near, d); const b = id.get(q.bone) ?? 0; if (!(by.get(b) < d)) by.set(b, d); }
        const t = [...by].map(([b, d]) => [b, Math.exp(-(d - near) * L.soft)]).sort((a, b) => b[1] - a[1]).slice(0, 4), sum = t.reduce((a, q) => a + q[1], 0) || 1; t.forEach(([b, w], i) => { si[v * 4 + i] = b; sw[v * 4 + i] = w / sum; });
      };
      spread(surface(L.parts, L.cell, L.noise, weigh), chained);
    }
    const N = new T.Matrix3(), S = this.s, solid = this.layers.flatMap(L => L.parts.some(q => String(q.bone)[0] === '@') ? [] : L.parts), R1 = 0.03 * S, R2 = 0.1 * S;
    // Ombre de contact : une pièce rigide s'assombrit là où elle touche la chair.
    const contact = s => { const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (let i = 0; i < s.pos.length; i++) { lo[i % 3] = Math.min(lo[i % 3], s.pos[i]); hi[i % 3] = Math.max(hi[i % 3], s.pos[i]); } const near = solid.filter(q => !q.cut && [0, 1, 2].every(i => q.lo[i] < hi[i] + R2 * 1.5 && q.hi[i] > lo[i] - R2 * 1.5)); if (!near.length) return;
      for (let v = 0; v < s.pos.length; v += 3) { const [x, y, z, a, b, c] = [s.pos[v], s.pos[v + 1], s.pos[v + 2], s.nor[v], s.nor[v + 1], s.nor[v + 2]], k = q => Math.max(0, Math.min(1, field(near, x + a * q, y + b * q, z + c * q) / q)); s.col[v / 3 * 4 + 3] = 0.25 + 0.3 * k(R1) + 0.45 * k(R2); } };
    for (const { geo, bone, paint, m } of this.pieces) {
      const g = geo, n = g.attributes.position.count, s = { pos: new Float32Array(g.attributes.position.array), nor: new Float32Array(g.attributes.normal.array), col: new Float32Array(n * 4), mat: new Float32Array(n * 4), si: new Uint16Array(n * 4), sw: new Float32Array(n * 4) };
      const vp = new T.BufferAttribute(s.pos, 3), vn = new T.BufferAttribute(s.nor, 3); vp.applyMatrix4(m); N.getNormalMatrix(m); vn.applyNormalMatrix(N); const flip = m.determinant() < 0, chain = String(bone)[0] === '@' ? this.chains[bone.slice(1)] : null, bi = id.get(bone) ?? 0;
      for (let v = 0; v < n; v++) { s.col.set(paint.c, v * 4); s.col[v * 4 + 3] = 1; s.mat.set([paint.m, paint.r, paint.g, paint.k], v * 4); if (chain) this.chainWeight(chain, s.pos[v * 3], s.pos[v * 3 + 1], s.pos[v * 3 + 2], v, s.si, s.sw); else { s.si[v * 4] = bi; s.sw[v * 4] = 1; } }
      const ix = g.index ? Array.from(g.index.array) : Array.from({ length: n }, (_, i) => i); if (flip) for (let i = 0; i < ix.length; i += 3) { const t = ix[i]; ix[i] = ix[i + 1]; ix[i + 1] = t; } s.tri = ix; if (!chain) contact(s); spread(s, bone);
    }
    let nv = 0, nt = 0; for (const s of sets) { nv += s.pos.length / 3; nt += s.tri.length; }
    const out = { position: new Float32Array(nv * 3), normal: new Float32Array(nv * 3), color: new Float32Array(nv * 4), aMat: new Float32Array(nv * 4), aWear: new Float32Array(nv * 3), skinIndex: new Uint16Array(nv * 4), skinWeight: new Float32Array(nv * 4) }, index = new Uint32Array(nt); let v = 0, t = 0;
    for (const s of sets) { out.position.set(s.pos, v * 3); out.normal.set(s.nor, v * 3); out.color.set(s.col, v * 4); out.aMat.set(s.mat, v * 4); for (let i = 0; i < s.pos.length / 3; i++) { out.aWear[(v + i) * 3] = s.bend?.[i] ?? 0; out.aWear[(v + i) * 3 + 1] = 1 - s.col[i * 4 + 3]; } out.skinIndex.set(s.si, v * 4); out.skinWeight.set(s.sw, v * 4); for (let i = 0; i < s.tri.length; i++) index[t++] = s.tri[i] + v; v += s.pos.length / 3; }
    this.names.indexOf = indexOf; const g = new T.BufferGeometry(); for (const [k, a] of Object.entries(out)) g.setAttribute(k, new T.BufferAttribute(a, a.length / nv)); g.setIndex(new T.BufferAttribute(index, 1)); g.boundingSphere = new T.Sphere(new T.Vector3(), 1e4); this.tris = nt / 3; this.geometry = g; this.layers = this.pieces = null; return this;
  }
}

export const lumps = (amp, f) => (x, y, z) => amp * (Math.sin(x * f + 1.3) * Math.sin(y * f * 1.1 + z * f * 0.3) * Math.sin(z * f + 0.7) + 0.4 * Math.sin(x * f * 2.3 + y * f * 1.7) * Math.sin(z * f * 2.1 - y * f));
