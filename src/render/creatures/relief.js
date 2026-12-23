// Petits outils de surface : distance à un groupe de pièces, point de la peau le long d'un rayon, tri des triangles cachés sous un vêtement.
const far = 1e3;
export function away(p, x, y, z) {
  const b = p.b ?? p.a, bx = b[0] - p.a[0], by = b[1] - p.a[1], bz = b[2] - p.a[2], l = bx * bx + by * by + bz * bz, sx = p.w ?? 1, sz = p.s ?? 1; let px = x - p.a[0], py = y - p.a[1], pz = z - p.a[2], h = l ? (px * bx + py * by + pz * bz) / l : 0; h = h < 0 ? 0 : h > 1 ? 1 : h;
  px = (px - bx * h) / sx; py -= by * h; pz = (pz - bz * h) / sz; return (Math.sqrt(px * px + py * py + pz * pz) - p.ra - ((p.rb ?? p.ra) - p.ra) * h) * Math.min(1, sx, sz);
}
export const solid = p => !p.cut && !p.paint && p.fold === undefined && p.ripple === undefined && p.rough === undefined && !p.box;
// Point de la surface en partant de l'intérieur vers dir. bones : ne regarder que ces os.
export function skinPoint(parts, from, dir, bones) {
  const list = parts.filter(p => solid(p) && (!bones || bones.includes(p.bone))), n = Math.hypot(...dir) || 1, d = dir.map(v => v / n); let t = 0;
  for (let i = 0; i < 24; i++) { const x = from[0] + d[0] * t, y = from[1] + d[1] * t, z = from[2] + d[2] * t; let m = far; for (const p of list) { const e = away(p, x, y, z), k = p.k ?? 0.05, h = Math.abs(m - e); m = Math.min(m, e); if (h < k) { const u = (k - h) / k; m -= u * u * k * 0.25; } } if (m >= -5e-4) break; t += Math.max(1e-3, -m * 0.9); }
  return [from[0] + d[0] * t, from[1] + d[1] * t, from[2] + d[2] * t];
}
// Retire du corps ce que le vêtement cache tout à fait, sauf sous les trous.
const pack = l => { const q = new Float64Array(l.length * 12); l.forEach((p, i) => { const b = p.b ?? p.a, x = b[0] - p.a[0], y = b[1] - p.a[1], z = b[2] - p.a[2], n = x * x + y * y + z * z, w = p.w ?? 1, s = p.s ?? 1; q.set([...p.a, x, y, z, n ? 1 / n : 0, p.ra, (p.rb ?? p.ra) - p.ra, 1 / w, 1 / s, Math.min(1, w, s)], i * 12); }); return q; };
function least(q, x, y, z, enough) {
  let m = far; for (let o = 0; o < q.length; o += 12) { let a = x - q[o], b = y - q[o + 1], c = z - q[o + 2], h = (a * q[o + 3] + b * q[o + 4] + c * q[o + 5]) * q[o + 6]; h = h < 0 ? 0 : h > 1 ? 1 : h; a = (a - q[o + 3] * h) * q[o + 9]; b -= q[o + 4] * h; c = (c - q[o + 5] * h) * q[o + 10]; const d = (Math.sqrt(a * a + b * b + c * c) - q[o + 7] - q[o + 8] * h) * q[o + 11]; if (d < m) { m = d; if (m < enough) return m; } }
  return m;
}
export function hide(r, cover) {
  const add = pack(cover.filter(solid)), cut = pack(cover.filter(p => p.cut)), n = r.pos.length / 3, gone = new Uint8Array(n);
  for (let i = 0; i < n; i++) { const x = r.pos[i * 3], y = r.pos[i * 3 + 1], z = r.pos[i * 3 + 2]; const d = least(add, x, y, z, -0.013); if (d > 0.005) continue; const c = least(cut, x, y, z, 0); if (c <= 0) continue; if (d < -0.012 && c > 0.012) gone[i] = 1; else if (d > -0.012) for (let c = 0; c < 3; c++) r.pos[i * 3 + c] -= r.normal[i * 3 + c] * (d + 0.012) * Math.min(1, c / 0.004); } // la peau qui affleure rentre sous le tissu
  const out = []; for (let i = 0; i < r.index.length; i += 3) if (!(gone[r.index[i]] && gone[r.index[i + 1]] && gone[r.index[i + 2]])) out.push(r.index[i], r.index[i + 1], r.index[i + 2]);
  return compact(r, out);
}
const SIZE = { pos: 3, normal: 3, color: 3, mat: 4, blend: 3, wear: 3, joint: 3, si: 4, sw: 4 };
function compact(r, index) {
  const map = new Int32Array(r.pos.length / 3).fill(-1); let n = 0; for (const i of index) if (map[i] < 0) map[i] = n++; const out = { index: index.map(i => map[i]) };
  for (const k in SIZE) if (r[k]) { const s = SIZE[k], a = out[k] = new r[k].constructor(n * s); for (let i = 0; i < map.length; i++) if (map[i] >= 0) for (let c = 0; c < s; c++) a[map[i] * s + c] = r[k][i * s + c]; }
  return out;
}
