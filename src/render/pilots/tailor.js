// Atelier de couture : chaque vêtement est une coque taillée dans le corps (bords nets, épaisseur, ourlet) ou une pièce montée dessus.
// Tout est dessiné sur le corps de référence, puis adapté à la morphologie : une tenue va donc à toutes.
import * as T from 'three';
import { baseBody, smooth, skinAt, armCoord, armPoint, BONE, WRIST, NECK, NAMES, TIPS, FINGERS, nailPoint } from './body.js';
import { normals } from './head.js';
import { footAt } from './foot.js';

const HX = y => 0.128 + 0.026 * smooth(1.30, 1.262, y) + 0.06 * smooth(1.27, 1.235, y); // emmanchure
export const armhole = HX; const TILE = 0.03, FAR = 0.2, REACH = 0.0245; // REACH : portée de l'ombre d'une couture
let parts;
function prepared() {
  if (parts) return parts;
  parts = baseBody().map(p => {
    const V = p.pos.length / 3, q = new Array(V);
    for (let v = 0; v < V; v++) { const x = p.pos[v * 3], y = p.pos[v * 3 + 1], z = p.pos[v * 3 + 2], [u, k, w] = armCoord(x, y, z); q[v] = { x, ax: Math.abs(x), y, z, u, k, w, s: x < 0 ? -1 : 1, arm: p.part === 1 ? 1 : Math.abs(x) - HX(y), nz: p.nor[v * 3 + 2], ny: p.nor[v * 3 + 1], nx: Math.abs(p.nor[v * 3]), part: p.part }; }
    // Occlusion du corps : distance libre au-dessus de la peau.
    const ao = new Float32Array(V); for (let v = 0; v < V; v++) { let o = 0; for (const [d, w] of [[0.03, 0.55], [0.075, 0.45]]) { const f = skinAt(p.pos[v * 3] + p.nor[v * 3] * d, p.pos[v * 3 + 1] + p.nor[v * 3 + 1] * d, p.pos[v * 3 + 2] + p.nor[v * 3 + 2] * d) / d; o += w * Math.min(1, Math.max(0, 0.92 - f) * 1.25); } ao[v] = o; }
    // Pavés de trois centimètres : un masque loin d'un pavé n'a pas à être calculé sur tous ses sommets.
    const tiles = new Map(); for (let v = 0; v < V; v++) { const k = (((Math.floor(q[v].x / TILE) + 64) * 256 + Math.floor(q[v].y / TILE)) * 256 + Math.floor(q[v].z / TILE) + 64) * 4 + (q[v].arm < 0 ? 1 : 0) + (q[v].ax < 0.2 ? 2 : 0); let l = tiles.get(k); if (!l) tiles.set(k, l = []); l.push(v); }
    return { ...p, V, q, ao, tiles: [...tiles.values()].map(l => Int32Array.from(l)) };
  });
  return parts;
}
// Grille des sommets pour accrocher une pièce libre au point de peau le plus proche.
let grid; const cellOf = v => Math.floor(v / 0.03), keyOf = (a, b, c) => ((a + 64) * 256 + b + 64) * 256 + c + 64;
export function nearest(x, y, z) {
  if (!grid) { grid = new Map(); prepared().forEach((p, i) => { for (let v = 0; v < p.V; v += 2) { const k = keyOf(cellOf(p.pos[v * 3]), cellOf(p.pos[v * 3 + 1]), cellOf(p.pos[v * 3 + 2])); let l = grid.get(k); if (!l) grid.set(k, l = []); l.push(i, v); } }); }
  let best = 1e9, hit = null; const a = cellOf(x), b = cellOf(y), c = cellOf(z);
  for (let r = 1; r < 9 && !hit; r += 2) for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) for (let k = -r; k <= r; k++) { if (r > 1 && Math.abs(i) < r - 1 && Math.abs(j) < r - 1 && Math.abs(k) < r - 1) continue; const l = grid.get(keyOf(a + i, b + j, c + k)); if (l) for (let n = 0; n < l.length; n += 2) { const p = parts[l[n]].pos, v = l[n + 1] * 3, d = (p[v] - x) ** 2 + (p[v + 1] - y) ** 2 + (p[v + 2] - z) ** 2; if (d < best) { best = d; hit = [parts[l[n]], l[n + 1]]; } } }
  return hit ?? [parts[0], 0];
}

// Contour extérieur du corps, lissé comme un tissu tendu : hull(y, angle) avec angle 0 devant.
const HN = 72, HY = 72, HY0 = 0.02, HY1 = 1.46; let hullTable;
// Le haut du buste se resserre jusqu'au tour du cou de la tête et glisse dessous : plus de marche entre les deux.
function collet(c, S) { for (let v = 0; v < c.n; v++) { const y = c.rest[v * 3 + 1]; if (y < 1.39 || Math.abs(c.rest[v * 3]) > 0.1) continue; const x = c.pos[v * 3], z = c.pos[v * 3 + 2] + 0.0138 * S, r = Math.hypot(x, z), R = 0.0372 * S, k = smooth(1.392, 1.449, y); if (r > R) { const f = 1 + (R / r - 1) * k; c.pos[v * 3] = x * f; c.pos[v * 3 + 2] = z * f - 0.0138 * S; const n = c.nor, i = v * 3; n[i + 1] *= 1 - 0.6 * k; const l = Math.hypot(n[i], n[i + 1], n[i + 2]) || 1; for (let j = 0; j < 3; j++) n[i + j] /= l; } } }
export function hull(y, a) {
  if (!hullTable) {
    hullTable = new Float32Array((HY + 1) * HN);
    for (let j = 0; j <= HY; j++) { const yy = HY0 + (HY1 - HY0) * j / HY, r = []; for (let i = 0; i < HN; i++) { const t = i / HN * 6.28319, s = Math.sin(t), c = Math.cos(t); let lo = 0.002, hi = 0.215; for (let q = 0.215; q > 0.004; q -= 0.012) if (Math.abs(s * q) < HX(yy) + (yy < 1.24 ? 0.05 : 0) && skinAt(s * q, yy, c * q - 0.008) < 0) { lo = q; hi = q + 0.012; break; } for (let k = 0; k < 7; k++) { const m = (lo + hi) / 2; if (skinAt(s * m, yy, c * m - 0.008) < 0) lo = m; else hi = m; } r.push(lo); }
      // Enveloppe convexe en polaire, puis léger lissage.
      const h = r.slice(); for (let i = 0; i < HN; i++) for (let d = 1; d < HN / 2; d++) for (let e = 1; d + e < HN / 2; e++) { const A = r[(i - d + HN) % HN], B = r[(i + e) % HN], ta = d / HN * 6.28319, tb = e / HN * 6.28319, v = A * B * Math.sin(ta + tb) / (A * Math.sin(ta) + B * Math.sin(tb)); if (v > h[i]) h[i] = v; }
      hullTable.set(h, j * HN); }
  }
  const f = Math.min(1, Math.max(0, (y - HY0) / (HY1 - HY0))) * HY, j = Math.min(HY - 1, f | 0), g = ((a / 6.28319 % 1 + 1) % 1) * HN, i = g | 0, k = g - i, l = f - j, A = (n, m) => hullTable[n * HN + m % HN];
  return (A(j, i) * (1 - k) + A(j, i + 1) * k) * (1 - l) + (A(j + 1, i) * (1 - k) + A(j + 1, i + 1) * k) * l;
}
export const around = (y, a, off = 0) => { const r = hull(y, a) + off; return [Math.sin(a) * r, y, Math.cos(a) * r - 0.008]; };
// Point réel de la peau dans une direction horizontale depuis un axe donné.
export function skinPoint(cx, y, cz, a, off = 0) { const s = Math.sin(a), c = Math.cos(a); let lo = 0, hi = 0.2; for (let q = 0.004; q < 0.2; q += 0.008) if (skinAt(cx + s * q, y, cz + c * q) > 0) { hi = q; lo = q - 0.008; break; } for (let k = 0; k < 8; k++) { const m = (lo + hi) / 2; if (skinAt(cx + s * m, y, cz + c * m) < 0) lo = m; else hi = m; } return [cx + s * (lo + off), y, cz + c * (lo + off)]; }
export { armPoint };

const noise = (x, y, z) => Math.sin(x * 61 + 1.3 * Math.sin(y * 47 + z * 23)) * Math.sin(y * 71 + 1.7 * Math.sin(x * 39 - z * 51)) * Math.sin(z * 57 + x * 31);
// Plis : diagonales aux articulations, plus calmes ailleurs.
// Même dessin que « plis » dans shader.js, réduit à ce que la maille peut porter : éventail au creux du coude et du genou, tassement au poignet et à la cheville.
const ridge = x => { const s = Math.sin(x); return Math.sqrt(s * s + 0.03) - 0.62; }, hump = (x, w) => Math.exp(-((x / w) ** 2));
export const crease = (q, k = 1) => {
  const n = noise(q.x * 0.35, q.y * 0.35, q.z * 0.35); let h;
  if (q.arm > 0.01) { const d = q.u - 0.272; h = 0.0046 * hump(d, 0.07) * smooth(-0.03, 0.02, q.w) * ridge(Math.atan2(d, 0.055 - q.w) * 4 + 0.7 * n) + 0.0034 * hump(q.u - 0.475, 0.035) * ridge(q.u * 105 + q.w * 20 + 1.2 * n) + 0.0012 * ridge(q.u * 32 + q.w * 36 + q.k * 20 + n) + 0.0026 * (hump(q.u - 0.385, 0.062) + 0.55 * hump(q.u - 0.165, 0.05)) * ridge(Math.atan2(q.w, q.k) * 2 + q.u * 52 * Math.sign(q.x) + 1.1 * n) - 0.0012 * hump(d, 0.05) * smooth(0.01, -0.03, q.w); }
  else if (q.y < 0.95) { const d = q.y - 0.49; h = 0.0046 * hump(d, 0.075) * smooth(0.03, -0.02, q.z) * ridge(Math.atan2(d, 0.065 + q.z) * 4 + 0.7 * n) + 0.003 * hump(q.y - 0.155, 0.055) * ridge(q.y * 88 + q.z * 42 + 2 * n) + 0.0016 * hump(q.y - 0.845, 0.05) * smooth(0.022, 0.065, q.ax) * ridge(q.y * 70 - q.ax * (q.z > 0 ? 62 : -34) + n) + 0.0012 * ridge(q.y * 24 + q.z * 30 + n); }
  else h = 0.0034 * hump(q.y - 1.05, 0.05) * ridge(q.y * 84 + q.ax * 30 * (q.z > 0 ? 1 : -1) + 1.2 * n) + 0.0009 * ridge(q.ax * 42 + q.y * 14 + n);
  return k * h;
};

// Coupes franches du tronc au cou, au poignet et à la cheville, sous la tête, les mains et les pieds.
let cutBody; const seam = p => cutBody ??= Float32Array.from(p.q, q => Math.max(q.y - 1.451, 0.107 - q.y, q.ax > 0.3 ? q.u - WRIST + 0.01 : -1));

// Bout de chaussure : les orteils disparaissent sous une forme lisse. th : tour du dessus, de 0 (extérieur) à π (intérieur).
const toeTop = z => { const e = Math.max(0, (z - 0.092) / 0.065); return (0.0505 - 0.17 * Math.max(0, Math.min(z, 0.15) - 0.05)) * Math.sqrt(Math.max(0.0004, 1 - Math.min(1, e) ** 2.6)); };
export function toePoint(z, th, off, s) { const [w, c] = footAt(z), a = Math.cos(th), b = Math.sin(th), e = 1 / 1.25; return [s * (c + Math.sign(a) * Math.abs(a) ** e * (w + off)), Math.max(-0.002, Math.abs(b) ** e * (toeTop(z) + off * 0.8)), z]; }
function toeBlend(C, n, off, from) {
  for (let v = 0; v < n; v++) { const i = v * 3, z = C.rest[i + 2], k = smooth(from - 0.03, from, z); if (k <= 0) continue; const s = C.rest[i] < 0 ? -1 : 1, [w, c] = footAt(z), X = (C.rest[i] * s - c) / w, Y = Math.max(0, C.rest[i + 1]) / toeTop(z), q = toePoint(z, Math.atan2(Math.sign(Y) * Math.abs(Y) ** 1.25, Math.sign(X) * Math.abs(X) ** 1.25), off, s); for (let a = 0; a < 3; a++) C.pos[i + a] += (q[a] - C.pos[i + a]) * k; }
}
export function toeCap(t, off, from, o) {
  for (const s of [-1, 1]) { const M = 13, N = 20, pos = [], idx = [], edge = []; for (let i = 0; i <= M; i++) for (let j = 0; j <= N; j++) { const z = from - 0.0015 + (0.1565 + off - from) * Math.sin(i / M * 1.5708), k = Math.min(z, 0.1565); const p = toePoint(k, j / N * Math.PI, off * (1 - 0.7 * smooth(0.13, 0.158, z)), s); pos.push(p[0], p[1], z); edge.push(0.05); }
    for (let i = 0; i < M; i++) for (let j = 0; j < N; j++) { const a = i * (N + 1) + j, b = a + N + 1; if (s > 0) idx.push(a, a + 1, b, a + 1, b + 1, b); else idx.push(a, b, a + 1, a + 1, b, b + 1); }
    const S = s > 0 ? 'L' : 'R'; t.add({ pos: new Float32Array(pos), idx }, { ...o, bind: (x, y, z) => { const k = smooth(0.07, 0.1, z); return [['foot' + S, 1 - k], ['toe' + S, k]]; } }); }
}
// Bande fine : la zone est redécoupée plus finement, sinon une couture de deux millimètres se perd entre deux sommets.
function refine(p, mask, m, levels) {
  const near = 0.0095, ids = new Map(), V = [], tri = [], T3 = p.idx; const take = v => { let k = ids.get(v); if (k === undefined) { ids.set(v, k = V.length); V.push({ q: p.q[v], m: m[v], ao: p.ao[v], n: [p.nor[v * 3], p.nor[v * 3 + 1], p.nor[v * 3 + 2]], w: [0, 1, 2, 3].filter(c => p.sw[v * 4 + c] > 0).map(c => [p.si[v * 4 + c], p.sw[v * 4 + c]]) }); } return k; };
  for (let i = 0; i < T3.length; i += 3) if (Math.min(m[T3[i]], m[T3[i + 1]], m[T3[i + 2]]) < near) tri.push(take(T3[i]), take(T3[i + 1]), take(T3[i + 2])); if (!tri.length) return null; let cur = tri;
  for (let l = 0; l < levels; l++) {
    const mids = new Map(), next = [], lim = near * 0.55 ** (l + 1), mid = (a, b) => { const k = a < b ? a * 1e6 + b : b * 1e6 + a; let c = mids.get(k); if (c !== undefined) return c; const A = V[a], B = V[b], n = [0, 1, 2].map(i => A.n[i] + B.n[i]), L = Math.hypot(...n) || 1, x = (A.q.x + B.q.x) / 2, y = (A.q.y + B.q.y) / 2, z = (A.q.z + B.q.z) / 2, w = A.w.map(e => [e[0], e[1] / 2]); for (const e of B.w) { const h = w.find(r => r[0] === e[0]); if (h) h[1] += e[1] / 2; else w.push([e[0], e[1] / 2]); } const [u, kk, ww] = armCoord(x, y, z), q = { x, ax: Math.abs(x), y, z, u, k: kk, w: ww, s: x < 0 ? -1 : 1, arm: p.part === 1 ? 1 : Math.abs(x) - HX(y), nz: n[2] / L, ny: n[1] / L, nx: Math.abs(n[0] / L), part: p.part }; c = V.length; V.push({ q, m: mask(q), ao: (A.ao + B.ao) / 2, n: n.map(e => e / L), w }); mids.set(k, c); return c; };
    for (let i = 0; i < cur.length; i += 3) { const a = cur[i], b = cur[i + 1], c = cur[i + 2], d = mid(a, b), e = mid(b, c), f = mid(c, a); for (const [x, y, z] of [[a, d, f], [d, b, e], [f, e, c], [d, e, f]]) if (Math.min(V[x].m, V[y].m, V[z].m) < lim) next.push(x, y, z); } cur = next;
  }
  const n = V.length, o = { part: p.part, V: n, q: V.map(v => v.q), idx: cur, pos: new Float32Array(n * 3), nor: new Float32Array(n * 3), si: new Uint16Array(n * 4), sw: new Float32Array(n * 4), ao: Float32Array.from(V, v => v.ao) }, mm = new Float32Array(n);
  V.forEach((v, i) => { mm[i] = v.m; o.pos[i * 3] = v.q.x; o.pos[i * 3 + 1] = v.q.y; o.pos[i * 3 + 2] = v.q.z; for (let k = 0; k < 3; k++) o.nor[i * 3 + k] = v.n[k]; const w = v.w.sort((a, b) => b[1] - a[1]).slice(0, 4), s = w.reduce((a, e) => a + e[1], 0); w.forEach((e, k) => { o.si[i * 4 + k] = e[0]; o.sw[i * 4 + k] = e[1] / s; }); });
  return cur.length ? { p: o, m: mm } : null;
}

// Devant du vêtement déjà cousu, en grille de 4 mm : glissières, boutons et jabots s'y posent, même là où l'étoffe est tendue au-dessus d'un creux.
class Front {
  constructor() { this.wait = []; this.h = new Float32Array(90 * 150).fill(-9); }
  flush() {
    const H = this.h; for (const c of this.wait) for (let t = 0; t < c.idx.length; t += 3) {
      const P = c.pos, a = c.idx[t] * 3, b = c.idx[t + 1] * 3, d = c.idx[t + 2] * 3; if (P[a + 2] < 0 || P[b + 2] < 0 || P[d + 2] < 0) continue; const ax = P[a] / 0.004 + 45, ay = (P[a + 1] - 0.88) / 0.004, bx = P[b] / 0.004 + 45, by = (P[b + 1] - 0.88) / 0.004, dx = P[d] / 0.004 + 45, dy = (P[d + 1] - 0.88) / 0.004, D = (bx - ax) * (dy - ay) - (dx - ax) * (by - ay); if (Math.abs(D) < 1e-6) continue;
      for (let j = Math.max(0, Math.ceil(Math.min(ay, by, dy))); j <= Math.min(149, Math.floor(Math.max(ay, by, dy))); j++) for (let i = Math.max(0, Math.ceil(Math.min(ax, bx, dx))); i <= Math.min(89, Math.floor(Math.max(ax, bx, dx))); i++) { const u = ((i - ax) * (dy - ay) - (dx - ax) * (j - ay)) / D, v = ((bx - ax) * (j - ay) - (i - ax) * (by - ay)) / D; if (u < -0.01 || v < -0.01 || u + v > 1.01) continue; const z = P[a + 2] + (P[b + 2] - P[a + 2]) * u + (P[d + 2] - P[a + 2]) * v; if (z > H[j * 90 + i]) H[j * 90 + i] = z; }
    } this.wait = [];
  }
  at(x, y) { if (this.wait.length) this.flush(); const a = x / 0.004 + 45, b = (y - 0.88) / 0.004, i = Math.floor(a), j = Math.floor(b); if (i < 0 || j < 0 || i > 88 || j > 148) return -9; let s = 0, w = 0; for (const [k, l, q] of [[0, 0, (1 - a + i) * (1 - b + j)], [1, 0, (a - i) * (1 - b + j)], [0, 1, (1 - a + i) * (b - j)], [1, 1, (a - i) * (b - j)]]) { const z = this.h[(j + l) * 90 + i + k]; if (z > -1) { s += z * q; w += q; } } return w > 1e-4 ? s / w : -9; }
}

export class Tailor {
  constructor() { this.shells = []; this.free = []; this.flags = {}; this.veils = []; }
  veil(f) { this.veils.push(f); return this; }

  // mask(q) < 0 dans l'étoffe, en mètres. off : écart à la peau (nombre ou fonction). relax : tension du tissu. drape : la pièce se pose sur ce qui est déjà cousu devant, à cette hauteur. fine : redécoupe la pièce, pour un bord net sur un petit dessin (revers, col).
  shell(mask, { off = 0.004, slot = 0, mat = 1, pat = 0, trim = -1, tw = 0.006, stitch = 0, fold = 0, relax = 0, layer = off, hem = true, on = [0, 1, 2], cover = true, sway = 0, scallop = 0, toe = 0, toeFrom = 0.07, minimum, fine = 0, drape = 0 } = {}) {
    const P = prepared(), o = typeof off === 'function' ? off : () => off, lay = typeof layer === 'function' ? 0.004 : layer;
    P.forEach((p, i) => { if (!on.includes(p.part)) return; const m = new Float32Array(p.V).fill(9), near = []; let low = 9; for (const l of p.tiles) { if (mask(p.q[l[0]]) > FAR && mask(p.q[l[l.length - 1]]) > FAR && mask(p.q[l[l.length >> 1]]) > FAR) continue; for (let k = 0; k < l.length; k++) { const v = l[k], d = m[v] = mask(p.q[v]); if (d < low) low = d; if (d < REACH) near.push(v); } } if (low > 0.0095) return; let use = { p, m, near }; if (low > -0.0075 || fine) use = refine(p, mask, m, Math.max(fine, low > -0.0019 ? 2 : 1)); if (use) this.shells.push({ ...use, i, mask, off: o, slot, mat, pat, trim: trim < 0 ? slot : trim, tw: trim < 0 ? 0 : tw, stitch, fold, relax, layer: lay, hem, cover, sway, scallop, toe, from: toeFrom, minimum, drape }); });
    if (toe) toeCap(this, toe, toeFrom, { slot, mat, pat }); return this;
  }
  // Pièce libre. bind : os, 'auto' (peau la plus proche) ou fonction(x, y, z) → [[os, poids]…].
  add(geo, { slot = 0, mat = 1, pat = 0, trim = -1, tw = 0, bind = 'auto', edge, sway, warp, stitch = 0, at, rot, scale, both = false, drape, repli = 0 } = {}) {
    let g = geo.isBufferGeometry ? { pos: geo.attributes.position.array, nor: geo.attributes.normal?.array, idx: geo.index ? geo.index.array : Array.from({ length: geo.attributes.position.count }, (_, i) => i), uv: geo.attributes.uv?.array, own: true } : geo;
    g = { ...g, pos: Float32Array.from(g.pos), nor: g.nor ? Float32Array.from(g.nor) : normals(g.pos, g.idx) };
    if (at || rot || scale) { const M = new T.Matrix4().compose(new T.Vector3(...(at ?? [0, 0, 0])), rot?.isQuaternion ? rot : new T.Quaternion().setFromEuler(new T.Euler(...(rot ?? [0, 0, 0]))), scale === undefined ? new T.Vector3(1, 1, 1) : typeof scale === 'number' ? new T.Vector3(scale, scale, scale) : new T.Vector3(...scale)), N = new T.Matrix3().getNormalMatrix(M), a = new T.Vector3(); for (let i = 0; i < g.pos.length; i += 3) { a.set(g.pos[i], g.pos[i + 1], g.pos[i + 2]).applyMatrix4(M); g.pos[i] = a.x; g.pos[i + 1] = a.y; g.pos[i + 2] = a.z; a.set(g.nor[i], g.nor[i + 1], g.nor[i + 2]).applyMatrix3(N).normalize(); g.nor[i] = a.x; g.nor[i + 1] = a.y; g.nor[i + 2] = a.z; } }
    const put = (m, side) => this.free.push({ ...m, slot, mat, pat, trim: trim < 0 ? slot : trim, tw: trim < 0 ? 0 : tw, stitch, bind: typeof bind === 'string' && bind !== 'auto' && BONE[bind] === undefined ? bind + (side < 0 ? 'R' : 'L') : bind, warp, edge, sway, drape, repli });
    put(g, 1); if (both) { const pos = g.pos.slice(), nor = g.nor.slice(), idx = Array.from(g.idx); for (let i = 0; i < pos.length; i += 3) { pos[i] *= -1; nor[i] *= -1; } for (let i = 0; i < idx.length; i += 3) { const a = idx[i]; idx[i] = idx[i + 1]; idx[i + 1] = a; } put({ ...g, pos, nor, idx }, -1); }
    return this;
  }

  // Assemble tout en une seule géométrie habillée, adaptée à la morphologie.
  build(fit, { skin = true } = {}) {
    const P = prepared(), out = { pos: [], nor: [], rest: [], mat: [], edge: [], sway: [], uv: [], si: [], sw: [], wi: [], ww: [], idx: [] }, chunks = [];
    if (skin) this.nails(); const sorted = this.shells.slice().sort((a, b) => a.layer - b.layer);
    if (skin) P.forEach((p, i) => chunks.push(this.carve({ p, i, m: i ? null : seam(p), off: () => 0, slot: 6, mat: 0, pat: 0, trim: 6, tw: 0, stitch: 0, fold: 0, relax: 0, layer: -1, hem: false }, sorted)));
    const front = new Front(); this.front = front; for (const s of sorted) { const c = this.carve(s, sorted); chunks.push(c); if (s.cover && s.p.part !== 1) front.wait.push(c); } for (const f of this.free) chunks.push(this.loose(f));
    let V = 0, I = 0; for (const c of chunks) { V += c.n; I += c.idx.length; }
    const A = { pos: new Float32Array(V * 3), nor: new Float32Array(V * 3), rest: new Float32Array(V * 3), mat: new Float32Array(V * 4), edge: new Float32Array(V * 4), sway: new Float32Array(V * 2), uv: new Float32Array(V * 2), si: new Uint16Array(V * 4), sw: new Float32Array(V * 4) }, idx = new Uint32Array(I); let v0 = 0, i0 = 0;
    for (const c of chunks) { fit.apply(c.pos, c.nor, c.wi ?? c.si, c.ww ?? c.sw, c.n); if (skin && c === chunks[0] && fit.head) collet(c, fit.head); for (const k of Object.keys(A)) { const w = A[k].length / V; A[k].set(c[k].length > c.n * w ? c[k].subarray(0, c.n * w) : c[k], v0 * w); } for (let i = 0; i < c.idx.length; i++) idx[i0 + i] = c.idx[i] + v0; v0 += c.n; i0 += c.idx.length; }
    const g = new T.BufferGeometry(); for (const [n, k, w] of [['position', 'pos', 3], ['normal', 'nor', 3], ['aRest', 'rest', 3], ['aMat', 'mat', 4], ['aEdge', 'edge', 4], ['aSway', 'sway', 2], ['aUv', 'uv', 2], ['skinIndex', 'si', 4], ['skinWeight', 'sw', 4]]) g.setAttribute(n, new T.BufferAttribute(A[k], w)); g.setIndex(new T.BufferAttribute(idx, 1)); return g;
  }

  // Ongles vernis des mains nues : une plaque bombée par doigt.
  nails() {
    const at = ([a, w, t]) => { const [x, y, z] = armPoint(WRIST + a, t, w), [u, k, d] = armCoord(x, y, z); return { x, ax: x, y, z, u, k, w: d, s: 1, arm: 1, nx: 0, ny: 0, nz: 0, part: 1 }; }, tips = TIPS.map(at);
    for (const sd of [1, -1]) for (let i = 0; i < 5; i++) {
      const q = { ...tips[i], x: tips[i].x * sd, s: sd }; if (this.shells.some(o => o.p.part === 1 && o.mask(q) < 0)) continue; const pos = [], idx = [], U = 7, K = 10;
      for (let a = 0; a <= U; a++) for (let b = 0; b <= K; b++) { const [x, w, t] = nailPoint(i, a / U * 2 - 1, b / K * 2 - 1, 0.0011 - 0.0022 * Math.max(Math.abs(b / K * 2 - 1) ** 6, Math.max(0, 1 - a / U * 2) ** 6)); /* les bords plongent sous la peau : contour net */ pos.push(...armPoint(WRIST + x, t, w, sd)); if (a < U && b < K) { const c = a * (K + 1) + b, d = c + K + 1; if (sd > 0) idx.push(c, d, c + 1, c + 1, d, d + 1); else idx.push(c, c + 1, d, c + 1, d + 1, d); } }
      this.add({ pos: new Float32Array(pos), idx }, { slot: 10, mat: 5, bind: (i < 4 ? FINGERS[i].n + 'C' : 'pouceB') + (sd > 0 ? 'L' : 'R') });
    }
  }

  carve(s, all) {
    const { p, m } = s, V = p.V, over = all.filter(o => o !== s && o.p === p && o.cover && o.layer > s.layer + 0.0005), hidden = new Uint8Array(V);
    const shade = p.ao.slice(); if (p.part !== 1) for (let v = 0; v < V; v++) { const q = p.q[v]; if (q.ax < 0.035 && q.y > 0.74 && q.y < 0.83 && Math.abs(q.z) < 0.06) shade[v] = Math.max(shade[v], 0.6 * (1 - q.ax / 0.035) + 0.3); } for (const o of over) { const deep = 0.012 + Math.min(0.012, o.layer - Math.max(0, s.layer)); const L = o.near; for (let e = 0; e < L.length; e++) { const v = L[e], k = o.m[v]; if (k < -0.011) hidden[v] = 1; else if (k < deep) { const a = 0.85 * (1 - Math.max(0, k) / deep); if (a > shade[v]) shade[v] = a; } } }
    if (p.part !== 1 && s.layer < 0.0135) for (const f of this.veils) for (let v = 0; v < V; v++) if (!hidden[v] && f(p.q[v])) hidden[v] = 1;
    let inside = V; if (m) { inside = 0; for (let v = 0; v < V; v++) if (m[v] < 0.002) inside++; } const cap = Math.min(Math.ceil(V * (V < 3000 ? 3 : 1.3)), inside * 3 + 1500) + 600, C = { pos: new Float32Array(cap * 3), nor: new Float32Array(cap * 3), rest: new Float32Array(cap * 3), edge: new Float32Array(cap * 4), si: new Uint16Array(cap * 4), sw: new Float32Array(cap * 4), sway: new Float32Array(cap * 2), idx: null, n: 0 }; let I = new Uint32Array(m ? 6144 : p.idx.length), ni = 0; const tri = (a, b, c) => { if (ni + 3 > I.length) { const J = new Uint32Array(I.length * 2); J.set(I); I = J; } I[ni++] = a; I[ni++] = b; I[ni++] = c; };
    const map = new Int32Array(V).fill(-1), cuts = new Map(), hems = [], src = [];
    const push = (a, b, t) => {
      if (C.n >= cap - 2) throw new Error('Atelier : réserve de sommets dépassée'); const n = C.n++, i = n * 3, j = n * 4, A = a * 3, B = b * 3; for (let k = 0; k < 3; k++) { C.pos[i + k] = C.rest[i + k] = p.pos[A + k] + (p.pos[B + k] - p.pos[A + k]) * t; C.nor[i + k] = p.nor[A + k] + (p.nor[B + k] - p.nor[A + k]) * t; }
      const l = Math.hypot(C.nor[i], C.nor[i + 1], C.nor[i + 2]) || 1; C.nor[i] /= l; C.nor[i + 1] /= l; C.nor[i + 2] /= l; C.edge[j] = m ? -(m[a] + (m[b] - m[a]) * t) : 0; C.edge[j + 1] = s.tw; C.edge[j + 2] = s.stitch; C.edge[j + 3] = (s.scallop ? 2 : 0) + 0.98 * (shade[a] + (shade[b] - shade[a]) * t);
      if (t < 0.001) for (let k = 0; k < 4; k++) { C.si[j + k] = p.si[a * 4 + k]; C.sw[j + k] = p.sw[a * 4 + k]; } else { const w = []; for (const [v, q] of [[a, 1 - t], [b, t]]) for (let k = 0; k < 4; k++) { const e = p.sw[v * 4 + k] * q; if (!e) continue; const h = w.find(r => r[0] === p.si[v * 4 + k]); if (h) h[1] += e; else w.push([p.si[v * 4 + k], e]); } w.sort((x, y) => y[1] - x[1]); let sum = 0; for (let k = 0; k < 4 && k < w.length; k++) sum += w[k][1]; for (let k = 0; k < 4 && k < w.length; k++) { C.si[j + k] = w[k][0]; C.sw[j + k] = w[k][1] / sum; } }
      src.push(t > 0.5 ? b : a); return n;
    };
    const at = v => (map[v] >= 0 ? map[v] : (map[v] = push(v, v, 0)));
    const cut = (a, b) => { const k = a < b ? a * V + b : b * V + a; let c = cuts.get(k); if (c === undefined) { const [x, y] = a < b ? [a, b] : [b, a]; c = push(x, y, Math.min(0.999, Math.max(0.0011, m[x] / (m[x] - m[y])))); cuts.set(k, c); } return c; };
    for (let i = 0; i < p.idx.length; i += 3) {
      const a = p.idx[i], b = p.idx[i + 1], c = p.idx[i + 2]; if (hidden[a] && hidden[b] && hidden[c]) continue; if (s.toe && p.part === 2 && Math.min(p.pos[a * 3 + 2], p.pos[b * 3 + 2], p.pos[c * 3 + 2]) > s.from) continue;
      if (!m) { tri(at(a), at(b), at(c)); continue; } const A = m[a] < 0, B = m[b] < 0, D = m[c] < 0, n = A + B + D; if (!n) continue; if (n === 3) { tri(at(a), at(b), at(c)); continue; }
      const [x, y, z] = n === 1 ? (A ? [a, b, c] : B ? [b, c, a] : [c, a, b]) : (!A ? [a, b, c] : !B ? [b, c, a] : [c, a, b]);
      if (n === 1) { const q = cut(x, y), r = cut(x, z); tri(at(x), q, r); hems.push(q, r); } else { const q = cut(x, y), r = cut(x, z); tri(q, at(y), at(z)); tri(q, at(z), r); hems.push(r, q); }
    }
    C.idx = I.subarray(0, ni);
    // Écart à la peau, plis, puis tension : le tissu ponte les creux sans jamais rentrer dans le corps.
    const n = C.n, base = n; if (m) {
      const h = new Float32Array(n); for (let v = 0; v < n; v++) { const q = p.q[src[v]]; h[v] = s.off(q, C.edge[v * 4]); }
      if (s.relax) {
        const I = C.idx, L = I.length, st = new Int32Array(n + 1); for (let i = 0; i < L; i++) st[I[i] + 1]++; for (let v = 0; v < n; v++) st[v + 1] += st[v]; const fill = st.slice(0, n), adj = new Int32Array(L); for (let i = 0; i < L; i += 3) { const a = I[i], b = I[i + 1], c = I[i + 2]; adj[fill[a]++] = b; adj[fill[b]++] = c; adj[fill[c]++] = a; }
        const X = C.pos.subarray(0, n * 3), R = C.rest, N = C.nor; for (let v = 0; v < n; v++) for (let k = 0; k < 3; k++) X[v * 3 + k] = R[v * 3 + k] + N[v * 3 + k] * h[v];
        // Sur l'épaule, l'étoffe repose : elle suit la pente du trapèze au lieu de la ponter en équerre.
        const lim = new Float32Array(n); for (let v = 0; v < n; v++) { const q = p.q[src[v]]; lim[v] = h[v] + 0.0025 + 0.2 * (1 - smooth(1.32, 1.36, q.y) * smooth(0.1, 0.45, q.ny)); }
        for (let r = 0; r < s.relax; r++) for (let v = 0; v < n; v++) {
          const f = st[v], e = st[v + 1], m1 = e - f; if (m1 < 4 || C.edge[v * 4] < 0.004) continue; const i = v * 3; let x = 0, y = 0, z = 0; for (let k = f; k < e; k++) { const w = adj[k] * 3; x += X[w]; y += X[w + 1]; z += X[w + 2]; }
          x = x / m1 - X[i]; y = y / m1 - X[i + 1]; z = z / m1 - X[i + 2]; const nx = N[i], ny = N[i + 1], nz = N[i + 2], d = x * nx + y * ny + z * nz, cur = (X[i] - R[i]) * nx + (X[i + 1] - R[i + 1]) * ny + (X[i + 2] - R[i + 2]) * nz, g = Math.max(h[v] - cur, Math.min(d, 0.0035, lim[v] - cur)); X[i] += nx * g; X[i + 1] += ny * g; X[i + 2] += nz * g;
        }
        if (s.fold) for (let v = 0; v < n; v++) { const f = crease(p.q[src[v]], s.fold) * smooth(0, 0.012, C.edge[v * 4]); for (let k = 0; k < 3; k++) X[v * 3 + k] += N[v * 3 + k] * f; }
      } else for (let v = 0; v < n; v++) { const f = h[v] + (s.fold ? crease(p.q[src[v]], s.fold) * smooth(0, 0.012, C.edge[v * 4]) : 0); for (let k = 0; k < 3; k++) C.pos[v * 3 + k] += C.nor[v * 3 + k] * f; }
      if (s.relax || s.fold || s.off.length) { const N = normals(C.pos.subarray(0, n * 3), C.idx), k0 = s.fold || s.relax ? 1 : 0.8; for (let i = 0; i < n * 3; i++) C.nor[i] = N[i] * k0 + C.nor[i] * (1 - k0); }
      if (s.drape) for (let v = 0; v < n; v++) { const i = v * 3, z = C.pos[i + 2] > 0 ? this.front.at(C.pos[i], C.pos[i + 1]) : -9; if (z > -1) C.pos[i + 2] = z + s.drape; }
      if (s.toe && p.part === 2) toeBlend(C, n, s.toe, s.from);
      if (s.sway) for (let v = 0; v < n; v++) { C.sway[v * 2] = s.sway * smooth(0.02, 0.0, C.edge[v * 4]) * 0.2; }
      if (s.hem) for (let i = 0; i < hems.length; i += 2) { // ourlet : petit mur jusqu'à la peau
        const q = hems[i], r = hems[i + 1], dup = [q, r].map((v, e) => { const t = e ? q : r, ex = C.pos[t * 3] - C.pos[v * 3], ey = C.pos[t * 3 + 1] - C.pos[v * 3 + 1], ez = C.pos[t * 3 + 2] - C.pos[v * 3 + 2], sg = e ? -1 : 1, nx = C.nor[v * 3], ny = C.nor[v * 3 + 1], nz = C.nor[v * 3 + 2], wx = sg * (ey * nz - ez * ny), wy = sg * (ez * nx - ex * nz), wz = sg * (ex * ny - ey * nx), L = Math.hypot(wx, wy, wz) || 1, res = []; for (const inn of [0, 1]) { const c = C.n++; if (c >= cap - 4) return null; for (let k = 0; k < 3; k++) { C.pos[c * 3 + k] = inn ? C.rest[v * 3 + k] - C.nor[v * 3 + k] * 0.0015 + (0) : C.pos[v * 3 + k]; C.rest[c * 3 + k] = C.rest[v * 3 + k]; } C.nor[c * 3] = wx / L; C.nor[c * 3 + 1] = wy / L; C.nor[c * 3 + 2] = wz / L; for (let k = 0; k < 4; k++) { C.edge[c * 4 + k] = C.edge[v * 4 + k]; C.si[c * 4 + k] = C.si[v * 4 + k]; C.sw[c * 4 + k] = C.sw[v * 4 + k]; } C.edge[c * 4] = 0.0004; C.sway[c * 2] = C.sway[v * 2]; res.push(c); } return res; });
        if (!dup[0] || !dup[1]) break; const [a, a2] = dup[0], [b, b2] = dup[1]; tri(a, a2, b); tri(b, a2, b2);
      }
      C.idx = I.subarray(0, ni);
    }
    const N = C.n; C.mat = new Float32Array(N * 4); C.uv = new Float32Array(N * 2).fill(-99); for (let v = 0; v < N; v++) { C.mat[v * 4] = s.slot; C.mat[v * 4 + 1] = s.mat; C.mat[v * 4 + 2] = s.pat; C.mat[v * 4 + 3] = s.trim; if (p.part !== 0 || C.rest[v * 3 + 1] < 0.8 || Math.abs(C.rest[v * 3]) > 0.2) { const q = p.q[src[v] ?? 0] ?? p.q[0], x = C.rest[v * 3], y = C.rest[v * 3 + 1], z = C.rest[v * 3 + 2]; if (Math.abs(x) > 0.2) { const [u, k, w] = armCoord(x, y, z); C.uv[v * 2] = Math.atan2(w, k) * 0.036; C.uv[v * 2 + 1] = u; } else { C.uv[v * 2] = Math.atan2(Math.abs(x) - 0.08, z) * 0.06; C.uv[v * 2 + 1] = y; } } }
    return C;
  }

  loose(f) {
    const n = f.pos.length / 3, si = new Uint16Array(n * 4), sw = new Float32Array(n * 4), mat = new Float32Array(n * 4), edge = new Float32Array(n * 4), sway = new Float32Array(n * 2), uv = f.uv ? Float32Array.from(f.uv) : new Float32Array(n * 2).fill(-99); let wi, ww;
    const write = (I, W, v, list) => { let s = 0; const l = list.filter(e => e[1] > 0).sort((a, b) => b[1] - a[1]).slice(0, 4); for (const e of l) s += e[1]; l.forEach((e, k) => { I[v * 4 + k] = typeof e[0] === 'string' ? BONE[e[0]] : e[0]; W[v * 4 + k] = e[1] / s; }); };
    if (f.drape) for (let v = 0; v < n; v++) { const i = v * 3; if (f.pos[i + 2] < 0.01) continue; const z = this.front.at(f.pos[i], f.pos[i + 1]); if (z > -1) f.pos[i + 2] += Math.min(0.024, Math.max(0, z - f.drape.z(f.pos[i], f.pos[i + 1]) - f.drape.off)) * smooth(1.408, 1.38, f.pos[i + 1]) * smooth(0.12, 0.085, Math.abs(f.pos[i])); }
    if (f.warp) { wi = new Uint16Array(n * 4); ww = new Float32Array(n * 4); }
    for (let v = 0; v < n; v++) {
      const x = f.pos[v * 3], y = f.pos[v * 3 + 1], z = f.pos[v * 3 + 2];
      if (f.bind === 'auto') { const [p, k] = nearest(x, y, z); for (let c = 0; c < 4; c++) { si[v * 4 + c] = p.si[k * 4 + c]; sw[v * 4 + c] = p.sw[k * 4 + c]; } } else if (typeof f.bind === 'function') write(si, sw, v, f.bind(x, y, z)); else { si[v * 4] = BONE[f.bind]; sw[v * 4] = 1; }
      if (f.warp) write(wi, ww, v, f.warp(x, y, z)); mat[v * 4] = f.slot; mat[v * 4 + 1] = f.mat; mat[v * 4 + 2] = f.pat; mat[v * 4 + 3] = f.trim + 0.25 * (1 + f.repli); // quart : pièce libre ; demi : pièce dorsale ; trois quarts : cape. Les deux dernières se replient au poste de tir.
      edge[v * 4] = f.edge ? f.edge[v] : 0; edge[v * 4 + 1] = f.edge ? f.tw : 0; edge[v * 4 + 2] = f.edge ? f.stitch : 0;
      if (f.lap) edge[v * 4 + 3] = -f.lap[v]; // jupes : part du tour rendue quand la cuisse se lève
      if (f.sway) { sway[v * 2] = f.sway[v * 2]; sway[v * 2 + 1] = f.sway[v * 2 + 1]; }
    }
    return { pos: f.pos, nor: f.nor, rest: Float32Array.from(f.pos), mat, edge, sway, uv, si, sw, wi, ww, idx: f.idx, n };
  }
}
export { WRIST, NECK, NAMES };
