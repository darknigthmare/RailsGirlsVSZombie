// Sculpture pure (sans THREE, donc utilisable dans un Web Worker) : des volumes fondus ensemble deviennent un maillage unique, pesé sur des os.
//
// Une pièce = cône arrondi { a, b, ra, rb, bone, color, k, s, w, m, kind } ; k : rayon de fusion ; s, w : aplatissement en z et en x.
//   m    : [lueur, tissu, dureté, brillant] (attribut aMat) ; kind : 0 à 3, choix de la matière dans blend() (attribut aBlend).
//   box  : [demi-largeur, demi-hauteur, demi-profondeur], rot : [rx, ry, rz], ra : arrondi. Boîte orientée, centrée sur a.
//   fine : 1 ou 2, la peau autour de cette pièce est redécoupée deux ou quatre fois plus fin.
// Rôles : cut (creuse), paint (colore sans déformer), et les reliefs, qui déforment la peau dans leur rayon ra autour du segment a-b :
//   fold   : profondeur d'un pli (positif = creux, négatif = bourrelet) ; hard : true pour une arête vive.
//   ripple : hauteur d'une ondulation, freq (rad/m), dir [x, y, z], drape : true pour des plis de tissu, side : phase.
//   rough  : hauteur d'un grain irrégulier, freq (1/m), ridge : true pour des fibres et des crevasses.
const F = 24, SKIN = [0, 0, 0, 0], ADD = 0, CUT = 1, PAINT = 2, FOLD = 3, RIPPLE = 4, ROUGH = 5, linear = new Map(), lin = v => (v < 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
export function rgb(hex = 0xffffff) { if (typeof hex !== 'number') hex = parseInt(String(hex).replace('#', ''), 16); if (!linear.has(hex)) linear.set(hex, [lin((hex >> 16 & 255) / 255), lin((hex >> 8 & 255) / 255), lin((hex & 255) / 255)]); return linear.get(hex); }

// Bruit de valeur 3D, de -1 à 1.
const hash = (x, y, z) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 1440662683) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) & 0xffff) / 32767.5 - 1; };
export function noise3(x, y, z) {
  const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z); x -= i; y -= j; z -= k; const u = x * x * (3 - 2 * x), v = y * y * (3 - 2 * y), w = z * z * (3 - 2 * z);
  const a = hash(i, j, k), b = hash(i, j + 1, k), c = hash(i, j, k + 1), d = hash(i, j + 1, k + 1), e = a + (hash(i + 1, j, k) - a) * u, f = b + (hash(i + 1, j + 1, k) - b) * u, g = c + (hash(i + 1, j, k + 1) - c) * u, h = d + (hash(i + 1, j + 1, k + 1) - d) * u, p = e + (f - e) * v;
  return p + (g + (h - g) * v - p) * w;
}
export function fbm3(x, y, z, oct = 3, ridge = false) { let s = 0, a = 0.55; for (let i = 0; i < oct; i++) { const n = noise3(x, y, z); s += a * (ridge ? 1 - 2 * Math.abs(n) : n); x = x * 2.03 + 7.1; y = y * 2.03 + 3.7; z = z * 2.03 + 1.9; a *= 0.5; } return s; }
export function turn([rx = 0, ry = 0, rz = 0]) { // matrice de rotation XYZ, lignes = axes de la pièce dans le monde
  const a = Math.cos(rx), b = Math.sin(rx), c = Math.cos(ry), d = Math.sin(ry), e = Math.cos(rz), f = Math.sin(rz);
  return [c * e, a * f + b * e * d, b * f - a * e * d, -c * f, a * e - b * f * d, b * e + a * f * d, d, -b * c, a * c];
}

function pack(parts, grow) {
  const q = new Float64Array(parts.length * F), M = new Float64Array(parts.length * 9);
  parts.forEach((p, i) => {
    const o = i * F, b = p.b ?? p.a, rb = p.rb ?? p.ra, sx = p.w ?? 1, sz = p.s ?? 1, bx = b[0] - p.a[0], by = b[1] - p.a[1], bz = b[2] - p.a[2], l2 = bx * bx + by * by + bz * bz;
    const role = p.fold !== undefined ? FOLD : p.ripple !== undefined ? RIPPLE : p.rough !== undefined ? ROUGH : p.paint ? PAINT : p.cut ? CUT : ADD, g = role === ADD ? grow : 0;
    q.set([p.a[0], p.a[1], p.a[2], bx, by, bz, l2 ? 1 / l2 : 0, p.ra + g, rb - p.ra, 1 / sx, 1 / sz, Math.min(1, sx, sz), p.k ?? 0.05, role], o);
    if (p.box) { q[o + 14] = 1; q[o + 15] = p.box[0]; q[o + 16] = p.box[1]; q[o + 17] = p.box[2]; M.set(turn(p.rot ?? []), i * 9); }
    if (role >= FOLD) { q[o + 15] = p.fold ?? p.ripple ?? p.rough; q[o + 16] = p.freq ?? 60; const d = p.dir ?? [0, 1, 0], l = Math.hypot(...d) || 1; q[o + 17] = d[0] / l; q[o + 18] = d[1] / l; q[o + 19] = d[2] / l; q[o + 20] = p.hard || p.drape || p.ridge ? 1 : 0; q[o + 21] = p.side ?? 0; }
  });
  return { q, M };
}
function dist(S, i, x, y, z) {
  const q = S.q, o = i * F; let px = x - q[o], py = y - q[o + 1], pz = z - q[o + 2];
  if (q[o + 14] && q[o + 13] < FOLD) {
    const M = S.M, m = i * 9, r = q[o + 7], a = Math.abs(M[m] * px + M[m + 1] * py + M[m + 2] * pz) - q[o + 15] + r, b = Math.abs(M[m + 3] * px + M[m + 4] * py + M[m + 5] * pz) - q[o + 16] + r, c = Math.abs(M[m + 6] * px + M[m + 7] * py + M[m + 8] * pz) - q[o + 17] + r;
    const u = a > 0 ? a : 0, v = b > 0 ? b : 0, w = c > 0 ? c : 0, t = Math.max(a, b, c); return Math.sqrt(u * u + v * v + w * w) + (t < 0 ? t : 0) - r;
  }
  const bx = q[o + 3], by = q[o + 4], bz = q[o + 5]; let h = (px * bx + py * by + pz * bz) * q[o + 6]; h = h < 0 ? 0 : h > 1 ? 1 : h;
  px = (px - bx * h) * q[o + 9]; py -= by * h; pz = (pz - bz * h) * q[o + 10];
  return (Math.sqrt(px * px + py * py + pz * pz) - q[o + 7] - q[o + 8] * h) * q[o + 11];
}
// Relief d'une pièce de rôle fold, ripple ou rough à l'endroit donné.
function relief(q, o, d, x, y, z) {
  const r = q[o + 7]; let t = d / r + 1; if (t >= 1) return 0; if (t < 0) t = 0; // t : 0 sur l'axe, 1 au bord
  const role = q[o + 13], amp = q[o + 15]; if (role === FOLD) return q[o + 20] ? amp * (1 - t) : amp * (1 - t * t) * (1 - t * t);
  const w = (1 - t * t) * (1 - t * t), f = q[o + 16];
  if (role === ROUGH) return amp * w * fbm3(x * f, y * f, z * f, 3, q[o + 20] === 1);
  const u = (x * q[o + 17] + y * q[o + 18] + z * q[o + 19]) * f + q[o + 21]; if (!q[o + 20]) return amp * w * Math.sin(u);
  // Plis de tissu : ils serpentent, se rejoignent et meurent, au lieu de faire des anneaux réguliers.
  const m = noise3(x * 11 + 3, y * 11, z * 11), v = noise3(x * 7, y * 7 + 9, z * 7), s = 1 - Math.abs(Math.sin(u * 0.5 + 0.35 * Math.sin(u * 0.37 + x * 9) + (m - 0.5) * 2.6)); return amp * w * (s * s * 2 - 0.7) * (0.25 + 1.25 * v);
}
function field(S, list, n, x, y, z, noise) {
  const q = S.q; let d = 1e3, bump = 0;
  for (let i = 0; i < n; i++) {
    const id = list[i], o = id * F, role = q[o + 13]; if (role === PAINT) continue;
    const e = dist(S, id, x, y, z); if (role > PAINT) { bump += relief(q, o, e, x, y, z); continue; }
    const k = q[o + 12];
    if (role === ADD) { const h = d < e ? e - d : d - e; if (e < d) d = e; if (h < k) { const u = (k - h) / k; d -= u * u * k * 0.25; } }
    else { const h = d + e < 0 ? -d - e : d + e; if (-e > d) d = -e; if (h < k) { const u = (k - h) / k; d += u * u * k * 0.25; } }
  }
  d += bump; return noise ? d + noise(x, y, z) : d;
}
// Le même champ quand les distances de toutes les pièces sont déjà connues.
function gather(S, n, far, x, y, z, noise) {
  const q = S.q; let d = 1e3, bump = 0;
  for (let i = 0; i < n; i++) {
    const o = i * F, role = q[o + 13]; if (role === PAINT) continue; const e = far[i]; if (role > PAINT) { bump += relief(q, o, e, x, y, z); continue; } const k = q[o + 12];
    if (role === ADD) { const h = d < e ? e - d : d - e; if (e < d) d = e; if (h < k) { const u = (k - h) / k; d -= u * u * k * 0.25; } } else { const h = d + e < 0 ? -d - e : d + e; if (-e > d) d = -e; if (h < k) { const u = (k - h) / k; d += u * u * k * 0.25; } }
  }
  d += bump; return noise ? d + noise(x, y, z) : d;
}
// Les seules pièces de list qui peuvent encore déplacer la peau à moins de r du point : les autres coûtent sans rien changer.
// top : au-delà de cette distance, la valeur du champ n'intéresse plus personne.
function tight(S, list, x, y, z, r, top = 1e3) {
  const q = S.q, n = list.length, e = new Float64Array(n), out = new Uint16Array(n); let near = 1e3, soft = 0, c = 0;
  for (let i = 0; i < n; i++) { e[i] = dist(S, list[i], x, y, z); const o = list[i] * F; if (q[o + 13] === ADD && e[i] < near) near = e[i]; }
  for (let i = 0; i < n; i++) { const o = list[i] * F; if (q[o + 13] === ADD && e[i] < near + 2 * r && q[o + 12] > soft) soft = q[o + 12]; }
  for (let i = 0; i < n; i++) { const o = list[i] * F, role = q[o + 13]; const k = Math.max(soft, q[o + 12]) + soft * 0.25; if (role === ADD ? e[i] < near + 2 * r + k && e[i] < top + r + k : role === CUT ? e[i] < 2 * r + q[o + 12] + Math.max(0, -near) : role > PAINT && e[i] < r) out[c++] = list[i]; }
  return out.slice(0, c);
}
const waves = n => (!n || typeof n === 'function' ? n : (x, y, z) => n.amp * fbm3(x * n.freq, y * n.freq, z * n.freq, n.oct ?? 3, n.ridge));

// bones : noms des os, ou la définition donnée à rig() ({ nom: [parent, x, y, z] }) : dans ce cas les coudes et les genoux gardent leur volume.
// cell : finesse (m) ; noise : fonction ou { amp, freq, oct, ridge } ; soft : netteté du passage d'un os à l'autre ; grow : épaissit tout ;
// sharp : retrouve les arêtes vives ; ao : rayon de l'occlusion cuite (m), 0 pour l'éviter ; curve : rayon (m) sous lequel une bosse compte comme une arête.
// Renvoie des tableaux bruts : pos, normal, color, mat, blend, wear [courbure -1..1, occlusion 0..1, force d'articulation], joint, si, sw, index.
export function carve(parts, bones, { cell = 0.03, noise, soft = 38, grow = 0, sharp = false, ao = Math.min(0.3, Math.max(0.05, cell * 7)), curve = 0.022, refine = true } = {}) {
  const def = Array.isArray(bones) ? null : bones, names = def ? Object.keys(def) : bones; noise = waves(noise);
  const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9], S = pack(parts, grow), q = S.q, B = 6, N = parts.length; let swell = noise ? cell : 0;
  parts.forEach((p, n) => {
    const role = q[n * F + 13], b = p.b ?? p.a; if (role > PAINT) swell += Math.abs(q[n * F + 15]) * 0.6; if (role) return;
    for (let i = 0; i < 3; i++) {
      const r = (p.box ? Math.hypot(...p.box) : Math.max(p.ra, p.rb ?? p.ra) * (i === 2 ? Math.max(1, p.s ?? 1) : i === 0 ? Math.max(1, p.w ?? 1) : 1)) + grow + cell * 2.5;
      lo[i] = Math.min(lo[i], p.a[i] - r, b[i] - r); hi[i] = Math.max(hi[i], p.a[i] + r, b[i] + r);
    }
  });
  swell = Math.min(swell, cell * 3); for (let i = 0; i < 3; i++) { lo[i] -= swell; hi[i] += swell; }
  const [nx, ny, nz] = lo.map((l, i) => Math.ceil((hi[i] - l) / cell) + 1), sy = nx, sz = nx * ny, grid = new Float32Array(nx * ny * nz), mx = Math.ceil(nx / B), my = Math.ceil(ny / B), mz = Math.ceil(nz / B), R = B * cell * 0.87;
  const all = Uint16Array.from(parts.keys()), far = new Float64Array(N), lists = new Array(mx * my * mz), wide = new Array(mx * my * mz), sub = new Array(mx * my * mz * 8), H = B / 2, r8 = H * cell * 0.87 + cell * 1.2;
  for (let K = 0; K < mz; K++) for (let J = 0; J < my; J++) for (let I = 0; I < mx; I++) {
    const cx = lo[0] + (I + 0.5) * B * cell, cy = lo[1] + (J + 0.5) * B * cell, cz = lo[2] + (K + 0.5) * B * cell, dc = (() => { for (let i = 0; i < N; i++) far[i] = dist(S, i, cx, cy, cz); return gather(S, N, far, cx, cy, cz, noise); })(), i0 = I * B, j0 = J * B, k0 = K * B, i1 = Math.min(nx, i0 + B), j1 = Math.min(ny, j0 + B), k1 = Math.min(nz, k0 + B);
    // Seuls les reliefs qui touchent ce bloc peuvent en déplacer la peau.
    let lift = noise ? cell : 0; for (let i = 0; i < N; i++) if (q[i * F + 13] > PAINT && far[i] < R + cell) lift += Math.abs(q[i * F + 15]) * 0.6; if (lift > swell) lift = swell;
    if (Math.abs(dc) > R + cell * 1.6 + lift) { const v = dc > 0 ? 1 : -1; for (let k = k0; k < k1; k++) for (let j = j0; j < j1; j++) grid.fill(v, i0 + sy * j + sz * k, i1 + sy * j + sz * k); continue; }
    let near = 1e3; for (let i = 0; i < N; i++) if (q[i * F + 13] === ADD && far[i] < near) near = far[i];
    // Marge plus large que l'influence sur la forme : la peau pèse aussi sur les os voisins.
    const list = all.filter(i => (q[i * F + 13] === ADD ? far[i] < near + 2 * R + Math.max(q[i * F + 12], 2.2 / soft) + cell : far[i] < R + cell * 2 + (q[i * F + 13] === CUT ? R + q[i * F + 12] : 0))), at = I + mx * (J + my * K);
    lists[at] = list; wide[at] = ao ? all.filter(i => q[i * F + 13] < PAINT && far[i] < R + cell * 2 + ao * 2) : list;
    for (let o = 0; o < 8; o++) { // huit demi-blocs, chacun avec sa liste courte
      const a0 = i0 + (o & 1) * H, b0 = j0 + (o >> 1 & 1) * H, c0 = k0 + (o >> 2) * H, a1 = Math.min(i1, a0 + H), b1 = Math.min(j1, b0 + H), c1 = Math.min(k1, c0 + H), few = sub[at * 8 + o] = tight(S, list, lo[0] + (a0 + H / 2) * cell, lo[1] + (b0 + H / 2) * cell, lo[2] + (c0 + H / 2) * cell, r8), m = few.length;
      const dm = field(S, few, m, lo[0] + (a0 + H / 2) * cell, lo[1] + (b0 + H / 2) * cell, lo[2] + (c0 + H / 2) * cell, noise); if (Math.abs(dm) > (H * 0.87 + 1.6) * cell + lift) { const v = dm > 0 ? 1 : -1; for (let k = c0; k < c1; k++) for (let j = b0; j < b1; j++) if (a1 > a0) grid.fill(v, a0 + sy * j + sz * k, a1 + sy * j + sz * k); continue; }
      for (let k = c0; k < c1; k++) for (let j = b0; j < b1; j++) for (let i = a0, row = sy * j + sz * k; i < a1; i++) { // loin de la surface, un pas de plusieurs mailles suffit
        const d = grid[i + row] = field(S, few, m, lo[0] + i * cell, lo[1] + j * cell, lo[2] + k * cell, noise); let jump = ((d < 0 ? -d : d) - lift) / cell - 1.2; while (jump > 1 && i + 1 < a1) { grid[++i + row] = d; jump--; }
      }
    }
  }
  const net = new Int32Array(nx * ny * nz).fill(-1), P = [], own = [], tri = [];
  for (let K = 0; K < mz; K++) for (let J = 0; J < my; J++) for (let I = 0; I < mx; I++) {
    const block = I + mx * (J + my * K); if (!lists[block]) continue;
    for (let k = K * B, k1 = Math.min(nz - 1, k + B); k < k1; k++) for (let j = J * B, j1 = Math.min(ny - 1, j + B); j < j1; j++) for (let i = I * B, i1 = Math.min(nx - 1, i + B); i < i1; i++) {
      const g = i + sy * j + sz * k, g0 = grid[g] < 0;
      if (g0 === grid[g + 1] < 0 && g0 === grid[g + sy] < 0 && g0 === grid[g + sy + 1] < 0 && g0 === grid[g + sz] < 0 && g0 === grid[g + sz + 1] < 0 && g0 === grid[g + sz + sy] < 0 && g0 === grid[g + sz + sy + 1] < 0) continue;
      let x = 0, y = 0, z = 0, c = 0; const cross = sharp ? [] : null;
      for (let u = 0; u < 2; u++) for (let v = 0; v < 2; v++) {
        let a = grid[g + u * sy + v * sz], b = grid[g + u * sy + v * sz + 1], t; if (a < 0 !== b < 0) { t = a / (a - b); x += t; y += u; z += v; c++; cross?.push([t, u, v]); }
        a = grid[g + u + v * sz]; b = grid[g + u + v * sz + sy]; if (a < 0 !== b < 0) { t = a / (a - b); x += u; y += t; z += v; c++; cross?.push([u, t, v]); }
        a = grid[g + u + v * sy]; b = grid[g + u + v * sy + sz]; if (a < 0 !== b < 0) { t = a / (a - b); x += u; y += v; z += t; c++; cross?.push([u, v, t]); }
      }
      x /= c; y /= c; z /= c;
      if (sharp) { // le sommet glisse vers l'intersection des plans tangents : l'arête reste vive
        const list = lists[block], h = cell * 0.15, f = (a, b, d) => field(S, list, list.length, a, b, d, noise);
        const planes = cross.map(([a, b, d]) => { const X = lo[0] + (i + a) * cell, Y = lo[1] + (j + b) * cell, Z = lo[2] + (k + d) * cell, n = [f(X + h, Y, Z) - f(X - h, Y, Z), f(X, Y + h, Z) - f(X, Y - h, Z), f(X, Y, Z + h) - f(X, Y, Z - h)], l = Math.hypot(...n) || 1; return [n[0] / l, n[1] / l, n[2] / l, a, b, d]; });
        for (let s = 0; s < 14; s++) { let ax = 0, ay = 0, az = 0; for (const [a, b, d, u, v, w] of planes) { const e = a * (x - u) + b * (y - v) + d * (z - w); ax -= a * e; ay -= b * e; az -= d * e; } x += ax / c * 1.4; y += ay / c * 1.4; z += az / c * 1.4; }
        x = Math.min(1, Math.max(0, x)); y = Math.min(1, Math.max(0, y)); z = Math.min(1, Math.max(0, z));
      }
      net[g] = P.length / 3; own.push(block * 8 + (i % B >= H) + 2 * (j % B >= H) + 4 * (k % B >= H)); P.push(lo[0] + (i + x) * cell, lo[1] + (j + y) * cell, lo[2] + (k + z) * cell);
    }
  }
  const quad = (a, b, c, d, flip) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; if (flip) tri.push(a, c, b, a, d, c); else tri.push(a, b, c, a, c, d); };
  for (let g = sz + sy + 1; g < grid.length - sz - sy - 1; g++) {
    if (net[g] < 0 && net[g - 1] < 0 && net[g - sy] < 0 && net[g - sz] < 0 && net[g - sy - sz] < 0) continue; const s = grid[g] < 0;
    if (s !== grid[g + 1] < 0) quad(net[g - sy - sz], net[g - sz], net[g], net[g - sy], !s);
    if (s !== grid[g + sy] < 0) quad(net[g - 1 - sz], net[g - 1], net[g], net[g - sz], !s);
    if (s !== grid[g + sz] < 0) quad(net[g - 1 - sy], net[g - sy], net[g], net[g - 1], !s);
  }
  // Redécoupe des zones fines : arête par arête, donc sans fissure.
  const rank = new Array(P.length / 3).fill(0), thin = refine ? parts.map((p, i) => [p.fine ?? 0, i]).filter(t => t[0] > 0) : [];
  let index = tri; for (let pass = 1; pass <= 2 && thin.some(t => t[0] >= pass); pass++) index = split(P, own, rank, index, pass, (x, y, z) => thin.some(([n, i]) => n >= pass && dist(S, i, x, y, z) < cell));
  const count = own.length, pos = new Float32Array(P), normal = new Float32Array(count * 3), color = new Float32Array(count * 3), mat = new Float32Array(count * 4), blend = new Float32Array(count * 3), wear = new Float32Array(count * 3), joint = new Float32Array(count * 3), si = new Uint16Array(count * 4), sw = new Float32Array(count * 4);
  const id = parts.map(p => Math.max(0, names.indexOf(p.bone))), col = parts.map(p => rgb(p.color)), M = parts.map(p => p.m ?? SKIN), kinds = parts.map(p => p.kind ?? 0), kin = contact(S, parts, id, names, def), w = new Float64Array(names.length), touched = [];
  const A = [1, -1, -1, 1], Y = [-1, -1, 1, 1], Z = [-1, 1, -1, 1], share = [0.4, 0.34, 0.26], reach = [0.1, 0.38, 1], shade = new Map();
  const mine = new Uint16Array(N), away = new Float64Array(N); let some = 0;
  let gx, gy, gz, sum, l; const slope = (list, x, y, z, e) => { gx = gy = gz = sum = 0; for (let t = 0; t < 4; t++) { const f = field(S, list, some, x + A[t] * e, y + Y[t] * e, z + Z[t] * e, noise); gx += A[t] * f; gy += Y[t] * f; gz += Z[t] * f; sum += f; } l = Math.hypot(gx, gy, gz) || 1; };
  const keep = (I, W, o) => { let sum = 0; for (let i = 0; i < 4 && touched.length; i++) { let m = 0; for (let j = 1; j < touched.length; j++) if (w[touched[j]] > w[touched[m]]) m = j; const b = touched[m]; I[o + i] = b; W[o + i] = w[b]; sum += w[b]; w[b] = 0; touched[m] = touched[touched.length - 1]; touched.pop(); } for (const b of touched) w[b] = 0; touched.length = 0; if (sum) for (let i = 0; i < 4; i++) W[o + i] /= sum; return sum; };
  for (let v = 0; v < count; v++) {
    const v3 = v * 3, v4 = v * 4, list = lists[own[v] >> 3] ?? all, few = sub[own[v]] ?? list, n = list.length, h = cell / (1 << rank[v]); let x = pos[v3], y = pos[v3 + 1], z = pos[v3 + 2];
    // La normale vient du champ lui-même, et le sommet est ramené exactement sur la surface.
    const e = h * 0.55, r1 = e * 1.8; let close = 1e3, soft1 = 0; some = 0; // au plus près, il ne reste qu'une poignée de pièces à interroger
    for (let i = 0; i < few.length; i++) { const p = few[i], d = away[i] = dist(S, p, x, y, z); if (d < close && q[p * F + 13] === ADD) close = d; } for (let i = 0; i < few.length; i++) { const o = few[i] * F; if (q[o + 12] > soft1 && q[o + 13] === ADD) soft1 = q[o + 12]; }
    for (let i = 0; i < few.length; i++) { const p = few[i], o = p * F, role = q[o + 13], k = q[o + 12]; if (role === ADD ? away[i] < close + 2 * r1 + (k > soft1 ? k : soft1) + soft1 * 0.25 : role > PAINT ? away[i] < r1 : away[i] < 2 * r1 + k + (close < 0 ? -close : 0)) mine[some++] = p; }
    const f0 = field(S, mine, some, x, y, z, noise); slope(mine, x, y, z, e); const X = gx / l, V = gy / l, Q = gz / l;
    if (!sharp) { const step = Math.max(-h * 0.6, Math.min(h * 0.6, f0 * 4 * e / l)); x -= X * step; y -= V * step; z -= Q * step; pos[v3] = x; pos[v3 + 1] = y; pos[v3 + 2] = z; }
    normal[v3] = X; normal[v3 + 1] = V; normal[v3 + 2] = Q; wear[v3] = Math.max(-1, Math.min(1, (sum - 4 * f0) / (2 * e * e) * curve - 0.12));
    if (ao) { let near = shade.get(own[v]); if (!near) { const g = own[v] >> 3, from = wide[g] ?? all, o = own[v] & 7, at = (i, n) => lo[n] + (i + H / 2) * cell, bx = at(g % mx * B + (o & 1) * H, 0), by = at((g / mx | 0) % my * B + (o >> 1 & 1) * H, 1), bz = at((g / mx / my | 0) * B + (o >> 2) * H, 2); shade.set(own[v], near = reach.map(k => tight(S, from, bx, by, bz, r8 + ao * k, ao * k))); }
      let occ = 0; for (let t = 0; t < 3; t++) { const r = ao * reach[t], f = field(S, near[t], near[t].length, x + X * r, y + V * r, z + Q * r); occ += Math.max(0, r - Math.max(0, f)) / r * share[t]; } wear[v3 + 1] = Math.min(1, occ * 1.25); }
    // Couleur et matière de la pièce la plus proche, avec un fondu d'une maille sur la suivante.
    let b1 = -1, d1 = 1e9, b2 = -1, d2 = 1e9, over = -1, cover = 0;
    for (let i = 0; i < n; i++) {
      const p = list[i], role = q[p * F + 13]; if (role > PAINT) continue; const d = dist(S, p, x, y, z); far[p] = d;
      if (role === PAINT || (role === CUT && parts[p].color !== undefined)) { const c = Math.min(1, Math.max(0, 0.5 - (d - (role === CUT ? h * 0.5 : 0)) / h)); if (c > 0) { over = p; cover = Math.max(cover, c); } }
      if (role) continue; const same = b1 >= 0 && col[b1] === col[p] && M[b1] === M[p] && kinds[b1] === kinds[p];
      if (d < d1) { if (!same) { b2 = b1; d2 = d1; } b1 = p; d1 = d; } else if (d < d2 && !same) { b2 = p; d2 = d; }
    }
    if (b1 < 0) { b1 = list[0] ?? 0; d1 = 0; } const t = b2 < 0 ? 0 : Math.max(0, 0.5 - (d2 - d1) / (h * 1.6));
    for (let i = 0; i < 4; i++) {
      if (i < 3) { let c = col[b1][i]; if (t) c += (col[b2][i] - c) * t; if (cover) c += (col[over][i] - c) * cover; color[v3 + i] = c; let k = +(kinds[b1] === i + 1); if (t) k += (+(kinds[b2] === i + 1) - k) * t; if (cover && parts[over].kind !== undefined) k += (+(kinds[over] === i + 1) - k) * cover; blend[v3 + i] = k; }
      let m = M[b1][i]; if (t) m += (M[b2][i] - m) * t; if (cover) m += (M[over][i] - m) * cover; mat[v4 + i] = m;
    }
    // Poids : la pièce la plus proche commande, ses voisines réelles (celles qui la touchent) partagent.
    const home = id[b1], lead = d1 > 0 ? d1 : 0; for (let i = 0; i < n; i++) { const p = list[i], b = id[p]; if (q[p * F + 13] !== ADD || !kin[home][b]) continue; const s = (far[p] - lead) * soft; if (s > 4.606) continue; const g = s > 0 ? Math.exp(-s) : 1; if (g > 0.01) { if (!w[b]) touched.push(b); if (g > w[b]) w[b] = g; } }
    if (!keep(si, sw, v4)) { si[v4] = home; sw[v4] = 1; }
  }
  if (names.length > 1) relax(count, index, si, sw, Math.min(8, Math.round((1.25 / soft / cell) ** 2)), w, touched, keep);
  if (def) for (let v = 0; v < count; v++) { // articulation entre les deux os principaux
    const a = si[v * 4], b = si[v * 4 + 1], g = sw[v * 4 + 1]; if (g < 0.02) continue; const na = names[a], nb = names[b], child = def[nb][0] === na ? nb : def[na][0] === nb ? na : null; if (!child) continue;
    joint[v * 3] = def[child][1]; joint[v * 3 + 1] = def[child][2]; joint[v * 3 + 2] = def[child][3]; wear[v * 3 + 2] = Math.min(1, g * 5);
  }
  return { pos, normal, color, mat, blend, wear, joint, si, sw, index: count > 65535 ? new Uint32Array(index) : new Uint16Array(index) };
}

// Os voisins : parent et enfant quand le squelette est connu, sinon ceux dont les volumes se touchent.
function contact(S, parts, id, names, def) {
  const n = names.length, kin = Array.from({ length: n }, (_, i) => { const a = new Uint8Array(n); a[i] = 1; return a; });
  if (def) for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const a = def[names[i]], b = def[names[j]]; if (a[0] === names[j] || (i !== j && a[0] && a[0] === b[0] && Math.hypot(a[1] - b[1], a[2] - b[2], a[3] - b[3]) < 0.25)) kin[i][j] = kin[j][i] = 1; }
  else parts.forEach((p, i) => { if (S.q[i * F + 13]) return; const b = p.b ?? p.a, rb = p.rb ?? p.ra; parts.forEach((_, j) => { if (S.q[j * F + 13] || kin[id[i]][id[j]]) return; for (let t = 0; t <= 1; t += 0.25) if (dist(S, j, p.a[0] + (b[0] - p.a[0]) * t, p.a[1] + (b[1] - p.a[1]) * t, p.a[2] + (b[2] - p.a[2]) * t) < (p.ra + (rb - p.ra) * t) * 0.6) { kin[id[i]][id[j]] = kin[id[j]][id[i]] = 1; return; } }); });
  return kin;
}
// Adoucit les poids en suivant la peau, jamais à travers le vide : l'épaule se plie sans tirer le torse.
function relax(count, index, si, sw, rounds, w, touched, keep) {
  if (!rounds) return; const start = new Uint32Array(count + 1); for (const i of index) start[i + 1] += 2; for (let i = 0; i < count; i++) start[i + 1] += start[i];
  const next = new Uint32Array(start[count]), fill = start.slice(); for (let t = 0; t < index.length; t += 3) for (let c = 0; c < 3; c++) { const a = index[t + c]; next[fill[a]++] = index[t + (c + 1) % 3]; next[fill[a]++] = index[t + (c + 2) % 3]; }
  const live = new Uint8Array(count); for (let v = 0; v < count; v++) { live[v] = sw[v * 4] < 0.98 ? 1 : 0; for (let e = start[v]; e < start[v + 1] && !live[v]; e++) if (si[next[e] * 4] !== si[v * 4]) live[v] = 1; }
  const oi = si.slice(), ow = sw.slice(); const grown = live.slice();
  for (let r = 0; r < rounds; r++) {
    oi.set(si); ow.set(sw); const put = (u, g) => { for (let i = u * 4, e = i + 4; i < e; i++) { const x = ow[i] * g; if (x > 0) { const b = oi[i]; if (!w[b]) touched.push(b); w[b] += x; } } };
    for (let v = 0; v < count; v++) {
      if (!live[v]) continue; const n = start[v + 1] - start[v]; if (!n) continue; put(v, 0.45); for (let e = start[v]; e < start[v + 1]; e++) { put(next[e], 0.55 / n); grown[next[e]] = 1; }
      sw.fill(0, v * 4, v * 4 + 4); si.fill(0, v * 4, v * 4 + 4); keep(si, sw, v * 4);
    }
    live.set(grown);
  }
}
function split(P, own, rank, index, pass, inside) {
  const n = P.length / 3, zone = new Uint8Array(n); for (let i = 0; i < n; i++) if (inside(P[i * 3], P[i * 3 + 1], P[i * 3 + 2])) { zone[i] = 1; rank[i] = pass; }
  const mids = new Map(), out = [], mid = (a, b) => { if (!zone[a] || !zone[b]) return -1; const k = a < b ? a * 4194304 + b : b * 4194304 + a; let m = mids.get(k); if (m === undefined) { m = P.length / 3; P.push((P[a * 3] + P[b * 3]) / 2, (P[a * 3 + 1] + P[b * 3 + 1]) / 2, (P[a * 3 + 2] + P[b * 3 + 2]) / 2); own.push(own[a]); rank.push(pass); mids.set(k, m); } return m; };
  for (let t = 0; t < index.length; t += 3) {
    let a = index[t], b = index[t + 1], c = index[t + 2], x = mid(a, b), y = mid(b, c), z = mid(c, a); const k = (x >= 0) + (y >= 0) + (z >= 0);
    if (!k) out.push(a, b, c); else if (k === 3) out.push(a, x, z, x, b, y, z, y, c, x, y, z);
    else { while (k === 1 ? x < 0 : z >= 0) { [a, b, c] = [b, c, a]; [x, y, z] = [y, z, x]; } if (k === 1) out.push(a, x, c, x, b, c); else out.push(a, x, c, x, b, y, x, y, c); }
  }
  return out;
}

// Trois niveaux de détail : proche, moyen, lointain. Le lointain est un peu épaissi pour que doigts et tubes ne disparaissent pas.
export const LODS = [1, 1.75, 3.2];
export function carveLods(parts, bones, opts = {}, lods = LODS) {
  const cell = opts.cell ?? 0.03, minor = (p, k) => (p.fold !== undefined || p.ripple !== undefined || p.rough !== undefined) && p.ra < cell * k * 1.5;
  return lods.map((k, i) => carve(i ? parts.filter(p => !minor(p, k)) : parts, bones, { ...opts, cell: cell * k, grow: (opts.grow ?? 0) + (i ? cell * 0.12 * k : 0), refine: i === 0, ao: i > 1 ? 0 : opts.ao }));
}
// Réunit plusieurs sculptures (ou pièces brutes au même format) en un seul maillage.
export function fuse(list) {
  const size = { pos: 3, normal: 3, color: 3, mat: 4, blend: 3, wear: 3, joint: 3, si: 4, sw: 4 }; let nv = 0, ni = 0; for (const r of list) { nv += r.pos.length / 3; ni += r.index.length; }
  const out = { index: nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni) }; for (const k in size) if (list.some(r => r[k])) out[k] = new (k === 'si' ? Uint16Array : Float32Array)(nv * size[k]);
  let a = 0, b = 0; for (const r of list) { for (const k in size) if (r[k]) out[k].set(r[k], a * size[k]); for (let i = 0; i < r.index.length; i++) out.index[b + i] = r.index[i] + a; a += r.pos.length / 3; b += r.index.length; } return out;
}
