// Une personne vue de près : visage modelé d'un seul tenant, paupières et lèvres qui bougent, mains à phalanges, mèches fines.
// Rien d'ici ne sert dans la vue d'ensemble : le tête-à-tête et les portraits seulement.
import * as T from 'three';
import { M } from './mold.js';

const { skin: SKIN, hair: HAIR, gloss, glow, paint } = M;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, bell = (x, s) => Math.exp(-x * x / (2 * s * s));
const rnd = seed => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
export const EYE = { x: 0.0318, y: 1.579, z: 0.0705, r: 0.0178 };

// Normales lissées d'un maillage indexé.
function smoothed(p, I) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(I); g.computeVertexNormals(); return Array.from(g.attributes.normal.array); }
// Pose un maillage dont chaque sommet a sa teinte : paint(k) rend un facteur [r, g, b].
function raw(b, p, I, color, m, tone, o = {}) { const at = b.P.length / 3; b.put({ p, n: o.n ?? smoothed(p, I), i: I }, 0, 0, 0, color, m, { flat: true, ...o }); if (tone) for (let k = 0; k < p.length / 3; k++) { const f = tone(k); for (let q = 0; q < 3; q++) b.C[(at + k) * 3 + q] = Math.min(1.99, b.C[(at + k) * 3 + q] * f[q]); } return at; }
// Mèche, doigt ou cil : un fil dont l'épaisseur change le long du trajet.
export function sweep(b, pts, radii, color, m, o = {}) {
  const c = new T.CatmullRomCurve3(pts.map(q => new T.Vector3(...q))), n = o.seg ?? pts.length * 3, s = o.sides ?? 5, p = [], I = [], a = new T.Vector3(), d = new T.Vector3(), u = new T.Vector3(0.31, 0.2, 0.93), v = new T.Vector3();
  for (let k = 0; k <= n; k++) { const t = k / n, f = t * (radii.length - 1), i = Math.min(radii.length - 2, Math.floor(f)), r = radii[i] + (radii[i + 1] - radii[i]) * (f - i); c.getPoint(t, a); c.getTangent(t, d); v.crossVectors(d, u).normalize(); u.crossVectors(v, d).normalize(); for (let j = 0; j < s; j++) { const w = j / s * Math.PI * 2; p.push(a.x + (u.x * Math.cos(w) + v.x * Math.sin(w) * (o.flat ?? 1)) * r, a.y + (u.y * Math.cos(w) + v.y * Math.sin(w) * (o.flat ?? 1)) * r, a.z + (u.z * Math.cos(w) + v.z * Math.sin(w) * (o.flat ?? 1)) * r); } }
  for (let k = 0; k < n; k++) for (let j = 0; j < s; j++) { const q = k * s + j, e = k * s + (j + 1) % s; I.push(q, e, q + s, e, e + s, q + s); } for (const [k, w] of [[0, 1], [n, -1]]) for (let j = 1; j < s - 1; j++) I.push(...(w > 0 ? [k * s, k * s + j + 1, k * s + j] : [k * s, k * s + j, k * s + j + 1])); return raw(b, p, I, color, m, o.tone && (k => o.tone(Math.floor(k / s) / n)), {});
}

// --- Tête --------------------------------------------------------------------------------------------------------
const RINGS = fem => [[1.462, 0.036, 0.022, 0.024], [1.474, 0.032, 0.036, 0.04], [1.488, 0.026, 0.05, 0.056], [1.505, 0.018, fem ? 0.06 : 0.067, 0.072], [1.54, 0.006, 0.0725, 0.089], [1.58, 0, 0.0785, 0.096], [1.62, -0.004, 0.08, 0.099], [1.66, -0.008, 0.072, 0.09], [1.69, -0.01, 0.05, 0.063], [1.703, -0.01, 0.022, 0.028]];
export function skull(L) {
  const R = RINGS(L.fem), old = clamp(((L.age ?? 30) - 42) / 28, 0, 1), man = L.fem ? 0 : 1, wide = 0.94 + 0.12 * ((L.height * 137) % 1), nose = 0.88 + 0.3 * ((L.height * 71 + L.build * 13) % 1), lipY = 1.5205;
  const ring = y => { let k = 0; while (k < R.length - 2 && y > R[k + 1][0]) k++; const a = R[Math.max(0, k - 1)], b = R[k], c = R[k + 1], d = R[Math.min(R.length - 1, k + 2)], t = clamp((y - b[0]) / (c[0] - b[0]), 0, 1); return [1, 2, 3].map(i => 0.5 * (2 * b[i] + (c[i] - a[i]) * t + (2 * a[i] - 5 * b[i] + 4 * c[i] - d[i]) * t * t + (3 * b[i] - a[i] - 3 * c[i] + d[i]) * t * t * t)); };
  // Relief du visage, en mètres vers l'avant.
  const relief = (x, y) => { const u = Math.abs(x), ey = y - EYE.y, along = clamp((1.596 - y) / 0.044, 0, 1);
    let d = -0.0085 * bell(u - 0.031, 0.0155) * bell(ey + 0.001, 0.0115) + (0.0024 + 0.0034 * man) * bell(u - 0.027, 0.022) * bell(y - 1.6055, 0.0065) - 0.002 * bell(u, 0.008) * bell(y - 1.598, 0.008);
    d += nose * (0.004 + 0.0155 * along ** 1.35) * bell(u, 0.0068 + 0.0032 * along * wide) * smooth(1.5395, 1.5475, y) * smooth(1.606, 1.588, y); d += nose * 0.0066 * bell(u - 0.0108 * wide, 0.0046) * bell(y - 1.5475, 0.0052); d -= 0.004 * bell(u - 0.0055, 0.003) * bell(y - 1.5415, 0.0022);
    d += 0.0042 * bell(u - 0.05, 0.015) * bell(y - 1.556, 0.013) - (0.0022 + 0.002 * man) * bell(u - 0.052, 0.012) * bell(y - 1.526, 0.013); d += 0.0046 * bell(u, 0.022) * bell(y - lipY, 0.0125) - 0.0012 * bell(u, 0.0028) * bell(y - 1.534, 0.004) - 0.0026 * bell(u, 0.02) * bell(y - 1.5045, 0.0042); d += (0.005 + 0.0022 * man) * bell(u, 0.0155 + 0.004 * man) * bell(y - 1.4895, 0.0095);
    d -= (0.0006 + 0.0026 * old) * bell(u - (0.0205 + (1.549 - y) * 0.42), 0.0028) * smooth(1.519, 1.527, y) * smooth(1.553, 1.545, y); d -= old * (0.0014 * bell(u - 0.03, 0.017) * bell(y - 1.5615, 0.0022) + 0.0009 * Math.max(0, Math.sin((y - 1.62) * 900)) * bell(u, 0.032) * smooth(1.617, 1.622, y) * smooth(1.652, 1.646, y)); return d; };
  const front = (x, y) => { const [cz, rx, rz] = ring(y), u = Math.min(0.999, Math.abs(x) / rx); return cz + rz * (1 - u ** 2.05) ** (1 / 2.05) + relief(x, y); };
  return { ring, relief, front, lipY, old, man, wide };
}
export function nearFace(b, L, IX) {
  const S = skull(L), s = L.skin, fem = L.fem, iris = L.hero ? L.trim : ['#5a3a22', '#4a5a3a', '#41607a', '#3a2a20', '#6a5230'][Math.round(L.height * 100) % 5], stubble = !fem && !['crane', 'barbe'].includes(L.hair) && (L.age ?? 30) < 70 ? 1 : 0, N = 60, Q = 78, p = [], I = [], hue = [];
  b.loft([[1.425, 0, -0.012, 0.045, 0.047, 'chest', 'head', 0.4], [1.455, 0, -0.011, 0.0405, 0.043, 'chest', 'head', 0.7], [1.5, 0, -0.01, 0.042, 0.045, 'head']], s, SKIN, { cap: 0 });
  // Colonnes serrées devant, larges derrière.
  for (let j = 0; j <= Q; j++) { const y = 1.462 + 0.241 * j / Q, [cz, rx, rz] = S.ring(y); for (let i = 0; i < N; i++) { const t = i / N * 2 - 1, a = Math.PI * (0.42 * t + 0.58 * t ** 3), c = Math.sin(a), k = Math.cos(a), q = (Math.abs(c) ** 2.05 + Math.abs(k) ** 2.05) ** (-1 / 2.05), x = c * q * rx, f = smooth(-0.05, 0.35, k); p.push(x, y, cz + k * q * rz + f * S.relief(x, y)); const u = Math.abs(x);
    const cheek = f * bell(u - 0.047, 0.014) * bell(y - 1.547, 0.012), tip = f * bell(u, 0.009) * bell(y - 1.55, 0.007), hol = f * bell(u - 0.0315, 0.017) * bell(y - 1.571, 0.009), chin = stubble * f * smooth(1.532, 1.516, y + 0.35 * Math.max(0, 0.03 - u) * bell(y - 1.53, 0.006)) , jaw = stubble * smooth(-0.3, 0.1, k) * smooth(1.55 - 0.02 * smooth(0.02, 0.05, u), 1.525, y) * 0.8, dot = f * bell(u - 0.0058, 0.0026) * bell(y - 1.5425, 0.0016), nl = f * S.old * bell(u - (0.0205 + (1.549 - y) * 0.42), 0.0018) * smooth(1.519, 1.527, y) * smooth(1.553, 1.545, y);
    const st = Math.max(chin, jaw) * 0.24, dark = 1 - 0.14 * hol * (1 + S.old) - 0.62 * dot - 0.22 * nl; hue.push([dark * (1 + 0.05 * cheek + 0.04 * tip) * (1 - st), dark * (1 - 0.13 * cheek - 0.10 * tip - 0.03 * hol) * (1 - st * 0.95), dark * (1 - 0.13 * cheek - 0.10 * tip) * (1 - st * 0.82)]); } }
  for (let j = 0; j < Q; j++) for (let i = 0; i < N; i++) { const a = j * N + i, e = j * N + (i + 1) % N; I.push(a, e, a + N, e, e + N, a + N); } p.push(0, 1.459, 0.036, 0, 1.7065, -0.01); hue.push([1, 1, 1], [1, 1, 1]); const lo = p.length / 3 - 2; for (let i = 0; i < N; i++) I.push(lo, (i + 1) % N, i, Q * N + i, Q * N + (i + 1) % N, lo + 1);
  // Le menton suit la mâchoire, tout le reste suit la tête.
  raw(b, p, I, s, SKIN, k => hue[k]); for (let k = 0; k < p.length / 3; k++) { const j = smooth(1.5195, 1.508, p[k * 3 + 1]) * smooth(-0.01, 0.05, p[k * 3 + 2]); b.S.push(IX.head, IX.jaw, 0, 0); b.W.push(1 - j, j, 0, 0); }
  const surf = (bone, u0, u1, n, m, at, color, mat, tone, o) => b.on(bone, () => { const q = [], T_ = [], J = []; for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) { const u = u0 + (u1 - u0) * i / n, v = j / m; q.push(...at(u, v)); T_.push(tone ? tone(u, v) : [1, 1, 1]); } for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = i * (m + 1) + j, c = a + m + 1; J.push(a, c, a + 1, a + 1, c, c + 1); } raw(b, q, J, color, mat, k => T_[k], o); });
  // Lèvres : deux coussins qui se touchent sur la ligne de bouche, un fond sombre derrière.
  const Lw = (fem ? 0.0232 : 0.0252) * S.wide, line = u => S.lipY + 0.0016 * u * u - 0.0007 * bell(u, 0.16), up = u => (fem ? 0.0062 : 0.0042) * (1 - Math.abs(u) ** 2.3) * (1 - 0.24 * bell(u, 0.12)), low = u => (fem ? 0.0078 : 0.0058) * (1 - u * u) ** 0.8, puff = (u, v, k) => k * Math.sin(Math.PI * (0.12 + 0.86 * v)) * Math.sqrt(Math.max(0, 1 - u * u)), lip = L.hero ? '#c25a66' : fem ? '#b2505a' : new T.Color(s).lerp(new T.Color('#9a4a44'), 0.5).getHex();
  surf('head', -1, 1, 20, 6, (u, v) => { const x = u * Lw, y = line(u) + v * up(u); return [x, y, S.front(x, y) + 0.0002 + puff(u, 1 - v, 0.0036)]; }, lip, SKIN, (u, v) => { const f = 0.78 + 0.2 * v; return [f, f * 0.94, f * 0.94]; }); surf('jaw', -1, 1, 20, 6, (u, v) => { const x = u * Lw, y = line(u) - (1 - v) * low(u); return [x, y, S.front(x, y) + 0.0002 + puff(u, v, 0.0046)]; }, lip, SKIN, (u, v) => { const f = 1.06 - 0.24 * v ** 3; return [f, f, f]; });
  surf('head', -1, 1, 14, 3, (u, v) => { const x = u * Lw * 0.93, y = line(u) - v * 0.0075 * (1 - u * u) + 0.0004; return [x, y, S.front(x, y) + 0.0006]; }, '#3a1216', paint, null); surf('head', -0.72, 0.72, 10, 2, (u, v) => { const x = u * Lw, y = line(u) - v * 0.0026; return [x, y, S.front(x, y) + 0.0011]; }, '#f0e8dc', gloss, null);
  for (const k of [-1, 1]) {
    const cx = k * EYE.x, R = EYE.r;
    // Globe : pupille, iris rayé, cerne, blanc.
    b.on('head', () => { const q = [], J = [], t_ = [], C = 26, A = 20, ir = new T.Color(iris), W = [0.93, 0.9, 0.87]; for (let i = 0; i <= A; i++) for (let j = 0; j < C; j++) { const a = (i / A) ** 1.25 * 1.75, w = j / C * Math.PI * 2; q.push(cx + R * Math.sin(a) * Math.cos(w), EYE.y - 0.0004 + R * 0.96 * Math.sin(a) * Math.sin(w), EYE.z + R * Math.cos(a)); const ray = 0.82 + 0.3 * Math.sin(j * 2.4 + i), o = a < 0.2 ? [0.02, 0.018, 0.02] : a < 0.47 ? [ir.r, ir.g, ir.b].map(v => (v * 1.35 + 0.03) * ray * (0.72 + 0.5 * smooth(0.2, 0.42, a)) * (1 - 0.35 * Math.sin(w))) : a < 0.55 ? [ir.r * 0.2, ir.g * 0.2, ir.b * 0.2] : W.map((v, z) => v * (1 - 0.2 * smooth(0.7, 1.4, a) * (z ? 1.5 : 1))); t_.push(o); }
      for (let i = 0; i < A; i++) for (let j = 0; j < C; j++) { const a = i * C + j, e = i * C + (j + 1) % C; J.push(a, a + C, e, e, a + C, e + C); } raw(b, q, J, '#ffffff', gloss, z => t_[z]); b.ball(0.0019, cx - 0.0036, EYE.y + 0.0042, EYE.z + R * 0.965, '#ffffff', glow, { seg: 7, glow: 1, sz: 0.4 }); b.ball(0.0009, cx + 0.0036, EYE.y - 0.0035, EYE.z + R * 0.965, '#ffffff', glow, { seg: 5, glow: 0.6, sz: 0.4 }); });
    // Paupières : deux calottes ; celle du haut tourne avec l'os « lids ».
    const wide = 1.2, dir = (u, e, r) => { const a = u * wide; return [cx + r * 1.05 * Math.sin(a), EYE.y + r * Math.cos(a) * Math.sin(e) + 0.0011 * k * u, EYE.z + r * Math.cos(a) * Math.cos(e)]; }, brim = u => Math.max(0, 1 - Math.abs(u) ** 2.2) ** 0.75, top = u => 0.06 + (fem ? 0.56 : 0.44) * brim(u - 0.08 * k), bot = u => 0.04 - (fem ? 0.44 : 0.4) * brim(u);
    surf('lids', -1, 1, 18, 7, (u, v) => dir(u, top(u) + v * (1.5 - top(u)), R * (1.075 + 0.02 * Math.sin(v * Math.PI))), s, SKIN, (u, v) => { const f = 0.84 - 0.16 * bell(v - 0.42, 0.1) + 0.1 * v, w = L.hero || fem ? 0.92 : 1; return [f, f * w, f * w]; }); surf('head', -1, 1, 18, 5, (u, v) => dir(u, -1.4 + v * (bot(u) + 1.4), R * 1.06), s, SKIN, (u, v) => [0.95, 0.85 + 0.03 * v, 0.84]);
    b.on('lids', () => { const edge = Array.from({ length: 9 }, (_, i) => { const u = -0.96 + i * 0.24; return dir(u, top(u) - 0.02, R * 1.095); }); if (k < 0) edge.reverse(); sweep(b, edge, fem ? [0.0005, 0.0011, 0.0016, 0.0017, 0.0007] : [0.0004, 0.0008, 0.001, 0.0009, 0.0004], '#170f12', paint, { seg: 22, sides: 5 }); if (fem) for (let i = 0; i < 6; i++) { const u = k * (0.18 + i * 0.15), a = dir(u, top(u), R * 1.09), l = 0.0032 + 0.0007 * i; sweep(b, [a, [a[0] + k * l * (0.25 + 0.1 * i), a[1] + l * 0.55, a[2] + l * 0.8], [a[0] + k * l * (0.45 + 0.16 * i), a[1] + l * 1.15, a[2] + l]], [0.0006, 0.0004, 0.0001], '#170f12', paint, { seg: 5, sides: 4 }); } });
    // Sourcil : une rangée de poils couchés vers la tempe.
    b.on('head', () => { const tone = L.hair === 'crane' ? new T.Color(s).multiplyScalar(0.35).getHex() : new T.Color(L.tint).multiplyScalar(0.72).getHex(), n = fem ? 15 : 19; for (let i = 0; i < n; i++) { const t = i / (n - 1), x0 = 0.0135 + 0.0365 * t, y0 = 1.6055 + 0.0068 * Math.sin(t * 2.35) - (fem ? 0 : 0.001), h = (fem ? 0.0024 : 0.0036) * (1 - 0.55 * t), at = (x, y) => [k * x, y, S.front(k * x, y) + 0.0008]; sweep(b, [at(x0, y0 - h), at(x0 + 0.003 + 0.002 * t, y0 + h * 0.5 * (1 - t)), at(x0 + 0.0085, y0 + h * (0.7 - 1.3 * t))], fem ? [0.0008, 0.001, 0.0002] : [0.0011, 0.0014, 0.0003], tone, HAIR, { seg: 5, sides: 4 }); } });
    // Oreille : conque creuse, ourlet, lobe.
    b.on('head', () => { const E = (a, r, o = 0) => [k * (0.0795 + o + 0.004 * Math.sin(a)), 1.572 + 0.0235 * r * Math.sin(a), -0.004 - 0.0135 * r * Math.cos(a)]; b.ball(0.02, k * 0.0795, 1.572, -0.005, new T.Color(s).multiplyScalar(0.7).getHex(), SKIN, { sx: 0.22, sy: 1.08, sz: 0.62, seg: 12 }); sweep(b, [-2.2, -1.3, -0.5, 0.4, 1.3, 2.1, 2.8].map(a => E(a, 1, 0.004)), [0.0042, 0.0034, 0.003, 0.0033, 0.0036, 0.003, 0.0016], s, SKIN, { seg: 26, sides: 7 }); sweep(b, [-1.2, -0.2, 0.8, 1.5].map(a => E(a, 0.58, 0.003)), [0.001, 0.0028, 0.0028, 0.001], s, SKIN, { seg: 14, sides: 6 }); b.ball(0.0062, k * 0.083, 1.5515, 0.0005, s, SKIN, { sx: 0.6, seg: 9 }); });
  }
  if (!fem) b.on('head', () => b.ball(0.0085, 0, 1.452, 0.0305, s, SKIN, { sy: 1.4, seg: 9 }));
}

// --- Mains --------------------------------------------------------------------------------------------------------
// Bras le long du corps : la paume regarde la cuisse, le dos de la main regarde dehors.
export function nearHand(b, F, k, x, color, glove, fem) {
  const thin = fem ? 0.88 : 1, g = new T.Color(color), nail = g.clone().lerp(new T.Color(fem ? '#e79aa2' : '#f2d8cc'), 0.55).getHex(), warm = t => [1 + 0.03 * t, 1 - 0.09 * t, 1 - 0.09 * t];
  b.loft([[0.945, x, 0.012, 0.0235 * thin, 0.0275 * thin, F], [0.915, x, 0.014, 0.019 * thin, 0.029 * thin, F], [0.89, x, 0.018, 0.0195 * thin, 0.0365 * thin, F], [0.862, x - k * 0.001, 0.021, 0.0175 * thin, 0.0395 * thin, F], [0.84, x - k * 0.002, 0.022, 0.013 * thin, 0.0385 * thin, F]], color, SKIN, { seg: 11, cap: 0.6, cold: true });
  b.on(F, () => {
    [[-0.0085, 0.786, -0.004, 0.0074], [0.0125, 0.769, 0, 0.0083], [0.0325, 0.765, 0.001, 0.0086], [0.0525, 0.775, 0.003, 0.0084]].forEach(([z, tip, lean, r0], i) => {
      const r = r0 * thin, y0 = 0.851 - Math.abs(i - 1.6) * 0.0025, len = y0 - tip, at = t => [x - k * (0.002 + 0.017 * t * t + 0.004 * t), y0 - len * t, z + lean * t]; const pts = [0, 0.22, 0.42, 0.56, 0.74, 0.86, 1].map(at);
      sweep(b, pts, [r * 1.05, r * 1.0, r * 1.08, r * 0.92, r * 0.98, r * 0.85, r * 0.42], color, SKIN, { seg: 20, sides: 9, tone: t => warm(bell(t - 0.42, 0.07) + bell(t - 0.76, 0.06) + smooth(0.85, 1, t)) }); b.ball(r * 1.14, x + k * 0.0045, y0 + 0.002, z, color, SKIN, { sx: 0.75, seg: 8 });
      if (!glove) { const n = at(0.93); b.ball(r * 0.72, n[0] + k * r * 0.5, n[1], n[2], nail, gloss, { sx: 0.42, sy: 1.15, seg: 8 }); }
    });
    const t0 = [[x - k * 0.004, 0.9, 0.036], [x - k * 0.009, 0.878, 0.053], [x - k * 0.014, 0.856, 0.0635], [x - k * 0.018, 0.833, 0.067]], r = 0.0105 * thin; sweep(b, t0, [r * 1.35, r * 1.25, r, r * 1.05, r * 0.9, r * 0.45], color, SKIN, { seg: 18, sides: 9, tone: t => warm(bell(t - 0.55, 0.08) + smooth(0.85, 1, t)) }); if (!glove) b.ball(r * 0.7, x - k * 0.0145, 0.8395, 0.0745, nail, gloss, { sz: 0.42, sy: 1.15, seg: 8 });
  });
}

// --- Mèches -------------------------------------------------------------------------------------------------------
// grow : la même fonction que la calotte. Chaque mèche suit le crâne depuis le sommet et finit en pointe là où la chevelure s'arrête.
export function strands(b, color, tip, grow, o = {}) {
  const rand = rnd(Math.round(color.length * 7919 + (o.seed ?? 1) * 131) + 11), C = new T.Color(color), K = new T.Color(tip), n = o.n ?? 120;
  for (let i = 0; i < n; i++) { const a0 = (i + rand() * 0.8) / n * Math.PI * 2, wob = rand() * 6, bend = (rand() - 0.5) * 0.5, pos = (t, out) => { const a = a0 + bend * t + 0.05 * Math.sin(t * 6 + wob), y = Math.cos(t), x = Math.sin(t) * Math.sin(a), z = Math.sin(t) * Math.cos(a), g = grow(x, y, z, a, t), r = 1 + Math.max(0.012, g) + out; return [[x * 0.088 * r, 1.585 + y * 0.123 * r, -0.004 + z * 0.1 * r], g]; };
    let end = 0.3; while (end < 2.3 && pos(end, 0)[1] > 0) end += 0.05; if (end < 0.55) continue; end += 0.04 + rand() * 0.1; const from = o.under ? 1.3 : 0.12 + rand() * Math.min(0.9, end * 0.45); if (from > end - 0.15) continue; const m = 6, pts = Array.from({ length: m }, (_, q) => pos(from + (end - from) * q / (m - 1), 0.02 + 0.03 * rand() * (q === m - 1 ? -1 : 1))[0]), v = 0.84 + rand() * 0.34, r = (o.r ?? 0.0052) * (0.7 + rand() * 0.6);
    sweep(b, pts, [r * 0.3, r, r * 1.1, r * 0.8, r * 0.12], '#ffffff', HAIR, { seg: 11, sides: 4, flat: 0.6, tone: t => { const y = clamp((1.6 - (pts[0][1] + (pts[m - 1][1] - pts[0][1]) * t)) * 3.4, 0, 1); return [C.r + (K.r - C.r) * y, C.g + (K.g - C.g) * y, C.b + (K.b - C.b) * y].map(q => q * v); } });
  }
}
// Une grosse mèche se défait en cinq fines, un peu désaccordées.
export function split(b, pts, r, color) { const C = new T.Color(color); for (let i = 0; i < 6; i++) { const a = i * 1.047 + pts[0][0] * 30, d = i ? r * 0.62 : 0, v = 0.78 + 0.09 * ((i * 5) % 6), n = pts.length - 1; sweep(b, pts.map((q, k) => { const w = d * (0.55 + 0.45 * Math.sin(k * 1.3 + i * 2)) * (k === n ? 1.5 : 1); return [q[0] + Math.cos(a + k * 0.35) * w, q[1] - (k === n ? 0.012 * ((i * 3) % 4) : 0), q[2] + Math.sin(a + k * 0.35) * w]; }), [r * 0.55, r * 0.66, r * 0.6, r * 0.5, r * 0.06], C.clone().multiplyScalar(v).getHex(), HAIR, { sides: 6, seg: pts.length * 4 }); } }
