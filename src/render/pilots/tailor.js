// Atelier de couture : chaque vêtement est une coque taillée dans le corps (bords nets, épaisseur, ourlet) ou une pièce montée dessus.
// Tout est dessiné sur le corps de référence, puis adapté à la morphologie : une tenue va donc à toutes.
import * as T from 'three';
import { baseBody, smooth, skinAt, armCoord, armPoint, BONE, WRIST, NECK, NAMES } from './body.js';
import { normals } from './head.js';

const HX = y => 0.128 + 0.026 * smooth(1.30, 1.262, y) + 0.06 * smooth(1.27, 1.235, y); // emmanchure
export const armhole = HX;
let parts;
function prepared() {
  if (parts) return parts;
  parts = baseBody().map(p => {
    const V = p.pos.length / 3, q = new Array(V), nb = Array.from({ length: V }, () => []);
    for (let v = 0; v < V; v++) { const x = p.pos[v * 3], y = p.pos[v * 3 + 1], z = p.pos[v * 3 + 2], [u, k, w] = armCoord(x, y, z); q[v] = { x, ax: Math.abs(x), y, z, u, k, w, s: x < 0 ? -1 : 1, arm: p.part === 1 ? 1 : Math.abs(x) - HX(y), nz: p.nor[v * 3 + 2], ny: p.nor[v * 3 + 1], nx: Math.abs(p.nor[v * 3]), part: p.part }; }
    for (let i = 0; i < p.idx.length; i += 3) for (let k = 0; k < 3; k++) nb[p.idx[i + k]].push(p.idx[i + (k + 1) % 3]);
    return { ...p, V, q, nb };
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
export function hull(y, a) {
  if (!hullTable) {
    hullTable = new Float32Array((HY + 1) * HN);
    for (let j = 0; j <= HY; j++) { const yy = HY0 + (HY1 - HY0) * j / HY, r = []; for (let i = 0; i < HN; i++) { const t = i / HN * 6.28319, s = Math.sin(t), c = Math.cos(t); let lo = 0.002, hi = 0.215; for (let q = 0.215; q > 0.004; q -= 0.012) if (Math.abs(s * q) < HX(yy) + (yy < 1.24 ? 0.05 : 0) && skinAt(s * q, yy, c * q - 0.008) < 0) { lo = q; hi = q + 0.012; break; } for (let k = 0; k < 7; k++) { const m = (lo + hi) / 2; if (skinAt(s * m, yy, c * m - 0.008) < 0) lo = m; else hi = m; } r.push(lo); }
      // Enveloppe convexe en polaire, puis léger lissage.
      const h = r.slice(); for (let i = 0; i < HN; i++) for (let d = 1; d < HN / 3; d++) for (let e = 1; e < HN / 3 && d + e < HN / 2; e++) { const A = r[(i - d + HN) % HN], B = r[(i + e) % HN], ta = d / HN * 6.28319, tb = e / HN * 6.28319, v = A * B * Math.sin(ta + tb) / (A * Math.sin(ta) + B * Math.sin(tb)); if (v > h[i]) h[i] = v; }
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
export const crease = (q, k = 1) => { const at = (c, w, v) => Math.exp(-(((v - c) / w) ** 2)); const e = q.arm > 0.01 ? at(0.27, 0.07, q.u) + 0.6 * at(0.47, 0.05, q.u) + 0.35 : q.y < 0.95 ? at(0.49, 0.075, q.y) + 0.8 * at(0.16, 0.07, q.y) + 0.55 * at(0.84, 0.05, q.y) + 0.3 : at(1.05, 0.07, q.y) + 0.3; const t = q.arm > 0.01 ? q.u * 170 + q.w * 60 : q.y * 175 + q.x * 55 * q.s + q.z * 40; return k * (0.0024 * e * Math.sin(t + 2.2 * noise(q.x * 0.5, q.y * 0.5, q.z * 0.5)) + 0.0012 * noise(q.x, q.y * 0.6, q.z)); };

// Coupes franches du tronc au cou, au poignet et à la cheville, sous la tête, les mains et les pieds.
let cutBody; const seam = p => cutBody ??= Float32Array.from(p.q, q => Math.max(q.y - 1.451, 0.107 - q.y, q.ax > 0.3 ? q.u - WRIST + 0.01 : -1));

export class Tailor {
  constructor() { this.shells = []; this.free = []; this.flags = {}; }

  // mask(q) < 0 dans l'étoffe, en mètres. off : écart à la peau (nombre ou fonction). relax : tension du tissu.
  shell(mask, { off = 0.004, slot = 0, mat = 1, pat = 0, trim = -1, tw = 0.006, stitch = 0, fold = 0, relax = 0, layer = off, hem = true, on = [0, 1, 2], cover = true, sway = 0, scallop = 0, minimum } = {}) {
    const P = prepared(), o = typeof off === 'function' ? off : () => off, lay = typeof layer === 'function' ? 0.004 : layer;
    P.forEach((p, i) => { if (!on.includes(p.part)) return; const m = new Float32Array(p.V); let any = false; for (let v = 0; v < p.V; v++) { m[v] = mask(p.q[v]); if (m[v] < 0) any = true; } if (any) this.shells.push({ p, i, m, off: o, slot, mat, pat, trim: trim < 0 ? slot : trim, tw: trim < 0 ? 0 : tw, stitch, fold, relax, layer: lay, hem, cover, sway, scallop, minimum }); });
    return this;
  }
  // Pièce libre. bind : os, 'auto' (peau la plus proche) ou fonction(x, y, z) → [[os, poids]…].
  add(geo, { slot = 0, mat = 1, pat = 0, trim = -1, tw = 0, bind = 'auto', edge, sway, warp, stitch = 0, at, rot, scale, both = false } = {}) {
    let g = geo.isBufferGeometry ? { pos: geo.attributes.position.array, nor: geo.attributes.normal?.array, idx: geo.index ? geo.index.array : Array.from({ length: geo.attributes.position.count }, (_, i) => i), uv: geo.attributes.uv?.array, own: true } : geo;
    g = { ...g, pos: Float32Array.from(g.pos), nor: g.nor ? Float32Array.from(g.nor) : normals(g.pos, g.idx) };
    if (at || rot || scale) { const M = new T.Matrix4().compose(new T.Vector3(...(at ?? [0, 0, 0])), rot?.isQuaternion ? rot : new T.Quaternion().setFromEuler(new T.Euler(...(rot ?? [0, 0, 0]))), scale === undefined ? new T.Vector3(1, 1, 1) : typeof scale === 'number' ? new T.Vector3(scale, scale, scale) : new T.Vector3(...scale)), N = new T.Matrix3().getNormalMatrix(M), a = new T.Vector3(); for (let i = 0; i < g.pos.length; i += 3) { a.set(g.pos[i], g.pos[i + 1], g.pos[i + 2]).applyMatrix4(M); g.pos[i] = a.x; g.pos[i + 1] = a.y; g.pos[i + 2] = a.z; a.set(g.nor[i], g.nor[i + 1], g.nor[i + 2]).applyMatrix3(N).normalize(); g.nor[i] = a.x; g.nor[i + 1] = a.y; g.nor[i + 2] = a.z; } }
    const put = (m, side) => this.free.push({ ...m, slot, mat, pat, trim: trim < 0 ? slot : trim, tw: trim < 0 ? 0 : tw, stitch, bind: typeof bind === 'string' && bind !== 'auto' && BONE[bind] === undefined ? bind + (side < 0 ? 'R' : 'L') : bind, warp, edge, sway });
    put(g, 1); if (both) { const pos = g.pos.slice(), nor = g.nor.slice(), idx = Array.from(g.idx); for (let i = 0; i < pos.length; i += 3) { pos[i] *= -1; nor[i] *= -1; } for (let i = 0; i < idx.length; i += 3) { const a = idx[i]; idx[i] = idx[i + 1]; idx[i + 1] = a; } put({ ...g, pos, nor, idx }, -1); }
    return this;
  }

  // Assemble tout en une seule géométrie habillée, adaptée à la morphologie.
  build(fit, { skin = true } = {}) {
    const P = prepared(), out = { pos: [], nor: [], rest: [], mat: [], edge: [], sway: [], uv: [], si: [], sw: [], wi: [], ww: [], idx: [] }, chunks = [];
    const sorted = this.shells.slice().sort((a, b) => a.layer - b.layer);
    if (skin) P.forEach((p, i) => chunks.push(this.carve({ p, i, m: i ? null : seam(p), off: () => 0, slot: 6, mat: 0, pat: 0, trim: 6, tw: 0, stitch: 0, fold: 0, relax: 0, layer: -1, hem: false }, sorted)));
    for (const s of sorted) chunks.push(this.carve(s, sorted)); for (const f of this.free) chunks.push(this.loose(f));
    let V = 0, I = 0; for (const c of chunks) { V += c.n; I += c.idx.length; }
    const A = { pos: new Float32Array(V * 3), nor: new Float32Array(V * 3), rest: new Float32Array(V * 3), mat: new Float32Array(V * 4), edge: new Float32Array(V * 4), sway: new Float32Array(V * 2), uv: new Float32Array(V * 2), si: new Uint16Array(V * 4), sw: new Float32Array(V * 4) }, idx = new Uint32Array(I); let v0 = 0, i0 = 0;
    for (const c of chunks) { fit.apply(c.pos, c.nor, c.wi ?? c.si, c.ww ?? c.sw, c.n); for (const k of Object.keys(A)) { const w = A[k].length / V; A[k].set(c[k].length > c.n * w ? c[k].subarray(0, c.n * w) : c[k], v0 * w); } for (let i = 0; i < c.idx.length; i++) idx[i0 + i] = c.idx[i] + v0; v0 += c.n; i0 += c.idx.length; }
    const g = new T.BufferGeometry(); for (const [n, k, w] of [['position', 'pos', 3], ['normal', 'nor', 3], ['aRest', 'rest', 3], ['aMat', 'mat', 4], ['aEdge', 'edge', 4], ['aSway', 'sway', 2], ['aUv', 'uv', 2], ['skinIndex', 'si', 4], ['skinWeight', 'sw', 4]]) g.setAttribute(n, new T.BufferAttribute(A[k], w)); g.setIndex(new T.BufferAttribute(idx, 1)); return g;
  }

  carve(s, all) {
    const { p, m } = s, V = p.V, over = all.filter(o => o !== s && o.p === p && o.cover && o.layer > s.layer + 0.0005), hidden = new Uint8Array(V);
    for (const o of over) for (let v = 0; v < V; v++) if (o.m[v] < -0.011) hidden[v] = 1;
    const cap = Math.ceil(V * 1.3) + 400, C = { pos: new Float32Array(cap * 3), nor: new Float32Array(cap * 3), rest: new Float32Array(cap * 3), edge: new Float32Array(cap * 4), si: new Uint16Array(cap * 4), sw: new Float32Array(cap * 4), sway: new Float32Array(cap * 2), idx: [], n: 0 };
    const map = new Int32Array(V).fill(-1), cuts = new Map(), hems = [], src = [];
    const push = (a, b, t) => {
      const n = C.n++, i = n * 3, j = n * 4, A = a * 3, B = b * 3; for (let k = 0; k < 3; k++) { C.pos[i + k] = C.rest[i + k] = p.pos[A + k] + (p.pos[B + k] - p.pos[A + k]) * t; C.nor[i + k] = p.nor[A + k] + (p.nor[B + k] - p.nor[A + k]) * t; }
      const l = Math.hypot(C.nor[i], C.nor[i + 1], C.nor[i + 2]) || 1; C.nor[i] /= l; C.nor[i + 1] /= l; C.nor[i + 2] /= l; C.edge[j] = m ? -(m[a] + (m[b] - m[a]) * t) : 0; C.edge[j + 1] = s.tw; C.edge[j + 2] = s.stitch; C.edge[j + 3] = s.scallop;
      if (t < 0.001) for (let k = 0; k < 4; k++) { C.si[j + k] = p.si[a * 4 + k]; C.sw[j + k] = p.sw[a * 4 + k]; } else { const w = []; for (const [v, q] of [[a, 1 - t], [b, t]]) for (let k = 0; k < 4; k++) { const e = p.sw[v * 4 + k] * q; if (!e) continue; const h = w.find(r => r[0] === p.si[v * 4 + k]); if (h) h[1] += e; else w.push([p.si[v * 4 + k], e]); } w.sort((x, y) => y[1] - x[1]); let sum = 0; for (let k = 0; k < 4 && k < w.length; k++) sum += w[k][1]; for (let k = 0; k < 4 && k < w.length; k++) { C.si[j + k] = w[k][0]; C.sw[j + k] = w[k][1] / sum; } }
      src.push(t > 0.5 ? b : a); return n;
    };
    const at = v => (map[v] >= 0 ? map[v] : (map[v] = push(v, v, 0)));
    const cut = (a, b) => { const k = a < b ? a * V + b : b * V + a; let c = cuts.get(k); if (c === undefined) { const [x, y] = a < b ? [a, b] : [b, a]; c = push(x, y, Math.min(0.999, Math.max(0.0011, m[x] / (m[x] - m[y])))); cuts.set(k, c); } return c; };
    for (let i = 0; i < p.idx.length; i += 3) {
      const a = p.idx[i], b = p.idx[i + 1], c = p.idx[i + 2]; if (hidden[a] && hidden[b] && hidden[c]) continue;
      if (!m) { C.idx.push(at(a), at(b), at(c)); continue; } const A = m[a] < 0, B = m[b] < 0, D = m[c] < 0, n = A + B + D; if (!n) continue; if (n === 3) { C.idx.push(at(a), at(b), at(c)); continue; }
      const [x, y, z] = n === 1 ? (A ? [a, b, c] : B ? [b, c, a] : [c, a, b]) : (!A ? [a, b, c] : !B ? [b, c, a] : [c, a, b]);
      if (n === 1) { const q = cut(x, y), r = cut(x, z); C.idx.push(at(x), q, r); hems.push(q, r); } else { const q = cut(x, y), r = cut(x, z); C.idx.push(q, at(y), at(z), q, at(z), r); hems.push(r, q); }
    }
    // Écart à la peau, plis, puis tension : le tissu ponte les creux sans jamais rentrer dans le corps.
    const n = C.n, base = n; if (m) {
      const h = new Float32Array(n); for (let v = 0; v < n; v++) { const q = p.q[src[v]]; h[v] = s.off(q, C.edge[v * 4]); }
      if (s.relax) {
        const I = C.idx, L = I.length, st = new Int32Array(n + 1); for (let i = 0; i < L; i++) st[I[i] + 1]++; for (let v = 0; v < n; v++) st[v + 1] += st[v]; const fill = st.slice(0, n), adj = new Int32Array(L); for (let i = 0; i < L; i += 3) { const a = I[i], b = I[i + 1], c = I[i + 2]; adj[fill[a]++] = b; adj[fill[b]++] = c; adj[fill[c]++] = a; }
        const X = C.pos.subarray(0, n * 3), R = C.rest, N = C.nor; for (let v = 0; v < n; v++) for (let k = 0; k < 3; k++) X[v * 3 + k] = R[v * 3 + k] + N[v * 3 + k] * h[v];
        for (let r = 0; r < s.relax; r++) for (let v = 0; v < n; v++) {
          const f = st[v], e = st[v + 1], m1 = e - f; if (m1 < 4 || C.edge[v * 4] < 0.004) continue; const i = v * 3; let x = 0, y = 0, z = 0; for (let k = f; k < e; k++) { const w = adj[k] * 3; x += X[w]; y += X[w + 1]; z += X[w + 2]; }
          x = x / m1 - X[i]; y = y / m1 - X[i + 1]; z = z / m1 - X[i + 2]; const nx = N[i], ny = N[i + 1], nz = N[i + 2], d = x * nx + y * ny + z * nz, cur = (X[i] - R[i]) * nx + (X[i + 1] - R[i + 1]) * ny + (X[i + 2] - R[i + 2]) * nz, g = Math.max(h[v] - cur, Math.min(d, 0.0035)); X[i] += nx * g; X[i + 1] += ny * g; X[i + 2] += nz * g;
        }
        if (s.fold) for (let v = 0; v < n; v++) { const f = crease(p.q[src[v]], s.fold) * smooth(0, 0.012, C.edge[v * 4]); for (let k = 0; k < 3; k++) X[v * 3 + k] += N[v * 3 + k] * f; }
      } else for (let v = 0; v < n; v++) { const f = h[v] + (s.fold ? crease(p.q[src[v]], s.fold) * smooth(0, 0.012, C.edge[v * 4]) : 0); for (let k = 0; k < 3; k++) C.pos[v * 3 + k] += C.nor[v * 3 + k] * f; }
      if (s.relax || s.fold || s.off.length) { const N = normals(C.pos.subarray(0, n * 3), C.idx), k0 = s.fold || s.relax ? 1 : 0.8; for (let i = 0; i < n * 3; i++) C.nor[i] = N[i] * k0 + C.nor[i] * (1 - k0); }
      if (s.sway) for (let v = 0; v < n; v++) { C.sway[v * 2] = s.sway * smooth(0.02, 0.0, C.edge[v * 4]) * 0.2; }
      if (s.hem) for (let i = 0; i < hems.length; i += 2) { // ourlet : petit mur jusqu'à la peau
        const q = hems[i], r = hems[i + 1], dup = [q, r].map((v, e) => { const t = e ? q : r, ex = C.pos[t * 3] - C.pos[v * 3], ey = C.pos[t * 3 + 1] - C.pos[v * 3 + 1], ez = C.pos[t * 3 + 2] - C.pos[v * 3 + 2], sg = e ? -1 : 1, nx = C.nor[v * 3], ny = C.nor[v * 3 + 1], nz = C.nor[v * 3 + 2], wx = sg * (ey * nz - ez * ny), wy = sg * (ez * nx - ex * nz), wz = sg * (ex * ny - ey * nx), L = Math.hypot(wx, wy, wz) || 1, res = []; for (const inn of [0, 1]) { const c = C.n++; if (c >= cap - 4) return null; for (let k = 0; k < 3; k++) { C.pos[c * 3 + k] = inn ? C.rest[v * 3 + k] - C.nor[v * 3 + k] * 0.0015 + (0) : C.pos[v * 3 + k]; C.rest[c * 3 + k] = C.rest[v * 3 + k]; } C.nor[c * 3] = wx / L; C.nor[c * 3 + 1] = wy / L; C.nor[c * 3 + 2] = wz / L; for (let k = 0; k < 4; k++) { C.edge[c * 4 + k] = C.edge[v * 4 + k]; C.si[c * 4 + k] = C.si[v * 4 + k]; C.sw[c * 4 + k] = C.sw[v * 4 + k]; } C.edge[c * 4] = 0.0004; C.sway[c * 2] = C.sway[v * 2]; res.push(c); } return res; });
        if (!dup[0] || !dup[1]) break; const [a, a2] = dup[0], [b, b2] = dup[1]; C.idx.push(a, a2, b, b, a2, b2);
      }
    }
    const N = C.n; C.mat = new Float32Array(N * 4); C.uv = new Float32Array(N * 2).fill(-99); for (let v = 0; v < N; v++) { C.mat[v * 4] = s.slot; C.mat[v * 4 + 1] = s.mat; C.mat[v * 4 + 2] = s.pat; C.mat[v * 4 + 3] = s.trim; if (p.part !== 0 || C.rest[v * 3 + 1] < 0.8 || Math.abs(C.rest[v * 3]) > 0.2) { const q = p.q[src[v] ?? 0] ?? p.q[0], x = C.rest[v * 3], y = C.rest[v * 3 + 1], z = C.rest[v * 3 + 2]; if (Math.abs(x) > 0.2) { const [u, k, w] = armCoord(x, y, z); C.uv[v * 2] = Math.atan2(w, k) * 0.036; C.uv[v * 2 + 1] = u; } else { C.uv[v * 2] = Math.atan2(Math.abs(x) - 0.08, z) * 0.06; C.uv[v * 2 + 1] = y; } } }
    return C;
  }

  loose(f) {
    const n = f.pos.length / 3, si = new Uint16Array(n * 4), sw = new Float32Array(n * 4), mat = new Float32Array(n * 4), edge = new Float32Array(n * 4), sway = new Float32Array(n * 2), uv = f.uv ? Float32Array.from(f.uv) : new Float32Array(n * 2).fill(-99); let wi, ww;
    const write = (I, W, v, list) => { let s = 0; const l = list.filter(e => e[1] > 0).sort((a, b) => b[1] - a[1]).slice(0, 4); for (const e of l) s += e[1]; l.forEach((e, k) => { I[v * 4 + k] = typeof e[0] === 'string' ? BONE[e[0]] : e[0]; W[v * 4 + k] = e[1] / s; }); };
    if (f.warp) { wi = new Uint16Array(n * 4); ww = new Float32Array(n * 4); }
    for (let v = 0; v < n; v++) {
      const x = f.pos[v * 3], y = f.pos[v * 3 + 1], z = f.pos[v * 3 + 2];
      if (f.bind === 'auto') { const [p, k] = nearest(x, y, z); for (let c = 0; c < 4; c++) { si[v * 4 + c] = p.si[k * 4 + c]; sw[v * 4 + c] = p.sw[k * 4 + c]; } } else if (typeof f.bind === 'function') write(si, sw, v, f.bind(x, y, z)); else { si[v * 4] = BONE[f.bind]; sw[v * 4] = 1; }
      if (f.warp) write(wi, ww, v, f.warp(x, y, z)); mat[v * 4] = f.slot; mat[v * 4 + 1] = f.mat; mat[v * 4 + 2] = f.pat; mat[v * 4 + 3] = f.trim; edge[v * 4] = f.edge ? f.edge[v] : 0; edge[v * 4 + 1] = f.edge ? f.tw : 0; edge[v * 4 + 2] = f.edge ? f.stitch : 0;
      if (f.sway) { sway[v * 2] = f.sway[v * 2]; sway[v * 2 + 1] = f.sway[v * 2 + 1]; }
    }
    return { pos: f.pos, nor: f.nor, rest: Float32Array.from(f.pos), mat, edge, sway, uv, si, sw, wi, ww, idx: f.idx, n };
  }
}
export { WRIST, NECK, NAMES };
