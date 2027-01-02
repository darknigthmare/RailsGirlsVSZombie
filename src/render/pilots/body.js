// Corps adulte de référence (1,70 m, 7,3 têtes), sculpté une seule fois par champ de distance puis adapté à chaque héroïne.
// Repère : pieds à y = 0, elle regarde vers +z ; L (gauche) est du côté x > 0, R du côté x < 0.
export const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export const mixn = (a, b, t) => a + (b - a) * t;
const smin = (a, b, k) => { const h = Math.max(0, k - Math.abs(a - b)) / k; return Math.min(a, b) - h * h * k * 0.25; };
const gauss = x => Math.exp(-x * x);

// Courbe lissée (cubique monotone par morceaux) tabulée une fois pour toutes.
export function curve(points, n = 256) {
  const x0 = points[0][0], x1 = points[points.length - 1][0], w = points[0].length - 1, out = new Float32Array((n + 1) * w), at = (i, c) => points[Math.max(0, Math.min(points.length - 1, i))][c];
  for (let i = 0; i <= n; i++) {
    const x = x0 + (x1 - x0) * i / n; let s = 0; while (s < points.length - 2 && points[s + 1][0] < x) s++;
    const a = at(s, 0), b = at(s + 1, 0), h = b - a, t = (x - a) / h, t2 = t * t, t3 = t2 * t;
    for (let c = 1; c <= w; c++) {
      const p = at(s, c), q = at(s + 1, c), d0 = (q - p) / h, dm = s > 0 ? (p - at(s - 1, c)) / (a - at(s - 1, 0)) : d0, dp = s < points.length - 2 ? (at(s + 2, c) - q) / (at(s + 2, 0) - b) : d0;
      const m0 = dm * d0 <= 0 ? 0 : 2 * dm * d0 / (dm + d0), m1 = dp * d0 <= 0 ? 0 : 2 * dp * d0 / (dp + d0);
      out[i * w + c - 1] = (2 * t3 - 3 * t2 + 1) * p + (t3 - 2 * t2 + t) * h * m0 + (3 * t2 - 2 * t3) * q + (t3 - t2) * h * m1;
    }
  }
  return (x, c = 0) => { const f = Math.min(1, Math.max(0, (x - x0) / (x1 - x0))) * n, i = Math.min(n - 1, f | 0), k = f - i; return out[i * w + c] * (1 - k) + out[(i + 1) * w + c] * k; };
}

// Profils : demi-largeur, avant, arrière, centre z. Ce sont eux qui dessinent la silhouette.
const TORSO = curve([
  [0.79, 0.055, 0.045, 0.055, -0.012], [0.82, 0.112, 0.068, 0.082, -0.012], [0.855, 0.15, 0.082, 0.094, -0.012], [0.9, 0.158, 0.086, 0.094, -0.01], [0.945, 0.151, 0.085, 0.087, -0.007], [1.0, 0.127, 0.08, 0.072, -0.002],
  [1.045, 0.1075, 0.075, 0.0615, 0.003], [1.08, 0.102, 0.073, 0.0605, 0.004], [1.12, 0.1065, 0.076, 0.067, 0.002], [1.17, 0.12, 0.082, 0.079, -0.002], [1.22, 0.129, 0.083, 0.088, -0.006], [1.27, 0.134, 0.078, 0.093, -0.01],
  [1.32, 0.134, 0.066, 0.089, -0.014], [1.355, 0.122, 0.054, 0.077, -0.017], [1.383, 0.088, 0.045, 0.061, -0.02], [1.403, 0.0525, 0.0375, 0.0485, -0.02], [1.425, 0.0392, 0.0355, 0.0418, -0.018], [1.45, 0.0365, 0.0355, 0.039, -0.013], [1.5, 0.0365, 0.0365, 0.0395, -0.007]]);
export const NECK = y => [TORSO(y, 0), TORSO(y, 1), TORSO(y, 2), TORSO(y, 3)];
// Jambe : x, z du centre, rayon extérieur/intérieur, avant, arrière.
const LEG = curve([
  [0.0, 0.07, -0.024, 0.026, 0.026, 0.03], [0.085, 0.07, -0.024, 0.0275, 0.0262, 0.0315], [0.125, 0.07, -0.0235, 0.0258, 0.0258, 0.0318], [0.2, 0.0715, -0.02, 0.0322, 0.03, 0.039], [0.28, 0.0738, -0.015, 0.0438, 0.0365, 0.0545], [0.345, 0.076, -0.01, 0.0497, 0.04, 0.0615],
  [0.41, 0.0772, -0.003, 0.0462, 0.0432, 0.0535], [0.455, 0.078, 0.003, 0.0438, 0.048, 0.0445], [0.49, 0.079, 0.005, 0.0452, 0.0505, 0.0428], [0.53, 0.0795, 0.006, 0.0495, 0.0518, 0.0462], [0.6, 0.081, 0.006, 0.0618, 0.062, 0.059], [0.68, 0.0825, 0.003, 0.0742, 0.0737, 0.072],
  [0.76, 0.084, -0.001, 0.083, 0.0812, 0.0825], [0.82, 0.0845, -0.004, 0.083, 0.082, 0.0865], [0.87, 0.084, -0.006, 0.0745, 0.074, 0.08], [0.92, 0.08, -0.008, 0.056, 0.055, 0.06], [0.97, 0.08, -0.008, 0.03, 0.03, 0.03]]);
export const legAxis = y => [LEG(y, 0), LEG(y, 1)];
// Bras : rayon dans le plan, avant, arrière, en fonction de la distance à l'épaule.
const ARM = curve([[-0.05, 0.02, 0.02, 0.02], [-0.02, 0.036, 0.038, 0.038], [0.015, 0.0432, 0.044, 0.0448], [0.05, 0.0448, 0.0432, 0.0452], [0.085, 0.041, 0.0402, 0.0416], [0.115, 0.0382, 0.0408, 0.0402], [0.15, 0.0378, 0.0424, 0.0408], [0.2, 0.0334, 0.0362, 0.0352], [0.24, 0.0288, 0.0294, 0.0304], [0.272, 0.0288, 0.0272, 0.0306], [0.305, 0.0352, 0.0334, 0.0346], [0.335, 0.0368, 0.036, 0.0352], [0.38, 0.0326, 0.0336, 0.0322], [0.43, 0.0248, 0.0274, 0.0264], [0.49, 0.0198, 0.0246, 0.0242], [0.525, 0.018, 0.0248, 0.0246], [0.57, 0.0176, 0.0254, 0.0252]]);
const TILT = 0.72, SA = Math.sin(TILT), CA = Math.cos(TILT);
export const SHOULDER = [0.152, 1.366, -0.016], ARMDIR = [SA, -CA, 0], ARMUP = [CA, SA, 0], UPPER = 0.272, FORE = 0.25, WRIST = UPPER + FORE;
export const armPoint = (u, up = 0, z = 0, side = 1) => [side * (SHOULDER[0] + SA * u + CA * up), SHOULDER[1] - CA * u + SA * up, SHOULDER[2] + z];
export const armCoord = (x, y, z) => { const a = Math.abs(x) - SHOULDER[0], b = y - SHOULDER[1]; return [a * SA - b * CA, a * CA + b * SA, z - SHOULDER[2]]; };

const oval = (x, z, a, b) => { const l = Math.sqrt(x * x + z * z), k = Math.sqrt((x / a) ** 2 + (z / b) ** 2); return l < 1e-5 ? -Math.min(a, b) : l * (1 - 1 / k); };
const ball = (x, y, z, a, b, c) => { const l = Math.sqrt(x * x + y * y + z * z), k = Math.sqrt((x / a) ** 2 + (y / b) ** 2 + (z / c) ** 2); return l < 1e-5 ? -Math.min(a, b, c) : l * (1 - 1 / k); };
const cone = (x, y, z, a, b, ra, rb) => { const bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2], qx = x - a[0], qy = y - a[1], qz = z - a[2], h = Math.min(1, Math.max(0, (qx * bx + qy * by + qz * bz) / (bx * bx + by * by + bz * bz))); return Math.hypot(qx - bx * h, qy - by * h, qz - bz * h) - (ra + (rb - ra) * h); };

function torso(x, y, z) {
  const cz = TORSO(y, 3), dz = z - cz; let d = oval(x, dz, TORSO(y, 0), dz > 0 ? TORSO(y, 1) : TORSO(y, 2));
  if (y < 0.86) d = Math.max(d, (0.806 - y) * 0.9);
  if (y > 1.1 && y < 1.41 && z > -0.02) { const up = 0.06 * smooth(1.325, 1.405, y); // le haut de la poitrine se fond dans la clavicule, sans marche // poitrine : base large, pente douce au-dessus, pli net dessous
    d = smin(d, ball(x - 0.064, y - 1.296, z - 0.026, 0.058, 0.064, 0.042) + up, 0.05); d = smin(d, ball((x - 0.067) - (y - 1.236) * 0.05, y - 1.236, z - 0.0600, 0.0600, 0.0610, 0.0555) + up, 0.028);
  }
  if (y < 1.02 && z < 0.03) d = smin(d, ball(x - 0.07, y - 0.876, z + 0.052, 0.074, 0.084, 0.07), 0.035);
  if (y > 1.3) {
    d = smin(d, cone(x, y, z, [0.010, 1.426, -0.032], [0.13, 1.374, -0.022], 0.0175, 0.0235), 0.046);
    if (z > -0.03) { d = smin(d, cone(x, y, z, [0.02, 1.386, 0.022], [0.135, 1.396, 0.004], 0.0075, 0.0065), 0.014); d += 0.0058 * gauss((x - 0.058) / 0.034) * gauss((y - 1.408) / 0.013) * smooth(-0.03, 0.01, z); d += 0.005 * gauss(x / 0.011) * gauss((y - 1.395) / 0.016) * smooth(0, 0.02, z); }
  }
  // Cou : les deux tendons qui descendent de l'oreille à la fourchette du sternum, et la gorge entre eux.
  if (y > 1.385 && z > -0.04) { d = smin(d, cone(x, y, z, [0.0330, 1.482, -0.014], [0.0125, 1.396, 0.0165], 0.0050, 0.0044), 0.011); d += 0.0014 * gauss(x / 0.007) * smooth(1.40, 1.425, y) * smooth(1.462, 1.445, y) * smooth(0, 0.015, z); }
  // Passage taille-hanches : l'oblique s'enroule sur la crête iliaque, avec un léger creux au-dessus ; à l'arrière, deux fossettes.
  if (y > 0.9 && y < 1.09) d += -0.0026 * gauss((x - 0.112) / 0.026) * gauss((y - 0.992) / 0.017) * smooth(-0.05, 0.0, z) + 0.0022 * gauss((y - 0.966 - (x - 0.06) * 0.55) / 0.010) * gauss((x - 0.09) / 0.032) * smooth(0.0, 0.03, z) + 0.0020 * gauss((x - 0.036) / 0.010) * gauss((y - 0.975) / 0.012) * smooth(0, -0.03, z);
  // Modelés fins : ligne du ventre, nombril, sillon du dos, omoplates, clavicules.
  if (z > 0) d += 0.0028 * gauss(x / 0.011) * smooth(0.98, 1.03, y) * smooth(1.19, 1.13, y) + 0.0014 * gauss((x - 0.058) / 0.012) * smooth(1.0, 1.05, y) * smooth(1.17, 1.12, y) + 0.008 * gauss(x / 0.0055) * gauss((y - 1.022) / 0.0085);
  else d += 0.0065 * gauss(x / 0.016) * smooth(0.93, 1.0, y) * smooth(1.37, 1.26, y) + 0.005 * gauss(x / 0.007) * smooth(0.95, 0.91, y) - 0.0042 * gauss((x - 0.078 - (1.3 - y) * 0.12) / 0.03) * gauss((y - 1.285) / 0.05) + 0.0022 * gauss((x - 0.05 - (y - 1.2) * 0.25) / 0.014) * gauss((y - 1.235) / 0.05);
  return d;
}
function leg(x, y, z) {
  const dz = z - LEG(y, 1), dx = x - LEG(y, 0); let d = oval(dx, dz, LEG(y, 2), dz > 0 ? LEG(y, 3) : LEG(y, 4));
  if (y > 0.4 && y < 0.58 && dz > 0) d -= 0.0045 * gauss(dx / 0.021) * gauss((y - 0.488) / 0.024) - 0.0022 * gauss((Math.abs(dx) - 0.03) / 0.01) * gauss((y - 0.49) / 0.03);
  if (y > 0.1 && y < 0.44 && dz > 0) d -= 0.0018 * gauss(dx / 0.012);
  return y > 0.93 ? Math.max(d, y - 0.96) : d;
}
// Bras asymétrique : biceps vers l'intérieur, long supinateur vers l'extérieur sous le coude. C'est ce décalage qui évite l'effet de tube.
function arm(x, y, z) { let [u, v, w] = armCoord(x, y, z); v += 0.0058 * gauss((u - 0.15) / 0.06) - 0.0078 * gauss((u - 0.33) / 0.055); w -= 0.0052 * gauss((u - 0.15) / 0.06) - 0.003 * gauss((u - 0.31) / 0.05); let d = oval(v, w, ARM(u, 0), w > 0 ? ARM(u, 1) : ARM(u, 2)); if (u < 0) d = Math.max(d, -u - 0.036); /* pointe du coude */ if (u > 0.235 && u < 0.31) d -= 0.0052 * gauss((u - 0.27) / 0.013) * gauss(v / 0.011) * smooth(-0.005, -0.02, w) - 0.0022 * gauss((u - 0.262) / 0.022) * gauss((Math.abs(v) - 0.017) / 0.007) * smooth(0, -0.018, w); return u > 0.245 && u < 0.3 && v > 0 ? d - 0.002 * gauss(w / 0.012) * gauss((u - 0.276) / 0.014) : d; }
const part = { t: 0, l: 0, a: 0 };
function body(x, y, z) {
  x = Math.abs(x); let d = 1; part.t = part.l = part.a = 1;
  if (y > 0.76) d = part.t = torso(x, y, z);
  if (y < 0.98) { part.l = leg(x, y, z); d = smin(d, part.l, y > 0.76 ? 0.03 : 0.001); if (y > 0.8 && y < 1) d += z > 0.02 ? 0.0035 * gauss((y - 0.835 - 0.62 * (x - 0.02)) / 0.009) * smooth(0.012, 0.05, x) * smooth(0.14, 0.09, x) : z < -0.05 ? 0.004 * gauss((y - 0.797) / 0.009) * smooth(0.13, 0.08, x) * smooth(0.01, 0.03, x) : 0; }
  if (y > 0.86 && x > 0.08) { part.a = arm(x, y, z); d = smin(d, part.a, 0.034); }
  return d;
}

// Surface nets avec élagage par blocs : seules les cellules proches de la peau sont calculées.
export function nets(field, lo, hi, cell, keep) {
  const n = lo.map((l, i) => Math.ceil((hi[i] - l) / cell) + 1), [nx, ny, nz] = n, grid = new Float32Array(nx * ny * nz).fill(1), id = (i, j, k) => i + nx * (j + ny * k), B = 4, far = cell * B * 1.35;
  for (let k = 0; k < nz; k += B) for (let j = 0; j < ny; j += B) for (let i = 0; i < nx; i += B) {
    const h = cell * (B - 1) / 2, c = field(lo[0] + i * cell + h, lo[1] + j * cell + h, lo[2] + k * cell + h), skip = Math.abs(c) > far;
    for (let c2 = k; c2 < Math.min(nz, k + B); c2++) for (let b = j; b < Math.min(ny, j + B); b++) for (let a = i; a < Math.min(nx, i + B); a++) grid[id(a, b, c2)] = skip ? c : field(lo[0] + a * cell, lo[1] + b * cell, lo[2] + c2 * cell);
  }
  const index = new Int32Array(nx * ny * nz).fill(-1), pos = [], tri = [];
  const E = []; for (let e = 0; e < 12; e++) { const ax = e >> 2, u = e & 1, v = (e >> 1) & 1, s = ax === 0 ? [0, u, v] : ax === 1 ? [u, 0, v] : [u, v, 0], t = [...s]; t[ax] = 1; E.push([s, t, s[0] + nx * (s[1] + ny * s[2]), t[0] + nx * (t[1] + ny * t[2])]); }
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const o = id(i, j, k), s0 = grid[o] < 0; if (s0 === grid[o + 1] < 0 && s0 === grid[o + nx] < 0 && s0 === grid[o + nx * ny] < 0 && s0 === grid[o + 1 + nx] < 0 && s0 === grid[o + 1 + nx * ny] < 0 && s0 === grid[o + nx + nx * ny] < 0 && s0 === grid[o + 1 + nx + nx * ny] < 0) continue;
    let x = 0, y = 0, z = 0, c = 0; for (const [s, t, p, q] of E) { const a = grid[o + p], b = grid[o + q]; if ((a < 0) === (b < 0)) continue; const f = a / (a - b); c++; x += s[0] + (t[0] - s[0]) * f; y += s[1] + (t[1] - s[1]) * f; z += s[2] + (t[2] - s[2]) * f; }
    index[o] = pos.length / 3; pos.push(lo[0] + (i + x / c) * cell, lo[1] + (j + y / c) * cell, lo[2] + (k + z / c) * cell);
  }
  const V = pos.length / 3, nor = new Float32Array(V * 3), e = 0.0022;
  for (let v = 0; v < V; v++) for (let r = 0; r < 3; r++) { // projection sur la vraie surface puis normale exacte
    const x = pos[v * 3], y = pos[v * 3 + 1], z = pos[v * 3 + 2], gx = field(x + e, y, z) - field(x - e, y, z), gy = field(x, y + e, z) - field(x, y - e, z), gz = field(x, y, z + e) - field(x, y, z - e), l = Math.hypot(gx, gy, gz) || 1;
    nor[v * 3] = gx / l; nor[v * 3 + 1] = gy / l; nor[v * 3 + 2] = gz / l; if (r === 2) break; const d = Math.max(-cell / 2, Math.min(cell / 2, field(x, y, z) / Math.max(0.5, l / (2 * e)))); pos[v * 3] -= gx / l * d; pos[v * 3 + 1] -= gy / l * d; pos[v * 3 + 2] -= gz / l * d;
  }
  const quad = (a, b, c, d, flip) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; if (keep && !keep((pos[a * 3] + pos[c * 3]) / 2, (pos[a * 3 + 1] + pos[c * 3 + 1]) / 2, (pos[a * 3 + 2] + pos[c * 3 + 2]) / 2)) return; if (flip) tri.push(a, c, b, a, d, c); else tri.push(a, b, c, a, c, d); };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const o = id(i, j, k), s = grid[o] < 0, I = (a, b, c) => index[id(a, b, c)];
    if (s !== grid[o + 1] < 0) quad(I(i, j - 1, k - 1), I(i, j, k - 1), I(i, j, k), I(i, j - 1, k), !s);
    if (s !== grid[o + nx] < 0) quad(I(i - 1, j, k - 1), I(i - 1, j, k), I(i, j, k), I(i, j, k - 1), !s);
    if (s !== grid[o + nx * ny] < 0) quad(I(i - 1, j - 1, k), I(i, j - 1, k), I(i, j, k), I(i - 1, j, k), !s);
  }
  return { pos: new Float32Array(pos), nor, idx: new Uint32Array(tri) };
}

// Main dans son propre repère : le long, vers le pouce (z), vers le dos de la main.
export const FINGERS = [ // base, longueur, rayons, flexion de repos
  { n: 'index', a: [0.09, 0.0275, 0.001], l: 0.07, r: 0.0084 }, { n: 'major', a: [0.094, 0.0095, 0.0025], l: 0.077, r: 0.0085 }, { n: 'annul', a: [0.091, -0.0085, 0.0018], l: 0.071, r: 0.0081 }, { n: 'petit', a: [0.084, -0.0255, -0.0015], l: 0.056, r: 0.0072 }];
const THUMB = [[0.028, 0.02, -0.006], [0.062, 0.045, -0.012], [0.095, 0.056, -0.015]];
const BEND = [0.10, 0.22, 0.34];
export const fingerPath = f => { const p = [f.a.slice()], spread = f.a[1] * 1.6; let ang = 0; [0.46, 0.3, 0.24].forEach((k, i) => { ang += BEND[i]; const q = p[p.length - 1]; p.push([q[0] + Math.cos(ang) * f.l * k, q[1] + spread * f.l * k * 0.35, q[2] - Math.sin(ang) * f.l * k]); }); return p; };
const PATHS = FINGERS.map(fingerPath);
const handField = (a, w, t) => {
  let d = 1; const thick = 0.0125;
  for (const f of FINGERS) d = smin(d, cone(a, w, t, [-0.005, f.a[1] * 0.55, -0.002], f.a, 0.0155, f.r + 0.003), 0.02);
  d = Math.max(d, Math.abs(t + 0.001) - thick - 0.004); d = smin(d, cone(a, w, t, [0.02, 0.012, -0.006], THUMB[1], 0.0165, 0.0105), 0.014); d = smin(d, cone(a, w, t, THUMB[1], THUMB[2], 0.0102, 0.0074), 0.006);
  let g = 1; PATHS.forEach((p, i) => { const r = FINGERS[i].r; let e = 1; for (let s = 0; s < 3; s++) e = smin(e, cone(a, w, t, p[s], p[s + 1], r * [1, 0.93, 0.87][s], r * [0.93, 0.87, 0.72][s]), 0.004); g = Math.min(g, e); });
  d = smin(d, g, 0.007); if (d > 0.012) return d;
  // Articulations saillantes, tendons du dos, coussinets de la paume.
  if (t > 0) PATHS.forEach((p, i) => { const f = FINGERS[i]; d -= 0.0013 * gauss((a - p[0][0] + 0.002) / 0.0075) * gauss((w - f.a[1]) / 0.0062) + 0.0007 * gauss((a - p[1][0]) / 0.0045) * gauss((w - p[1][1]) / 0.006) + 0.0006 * smooth(0.025, 0.045, a) * smooth(0.09, 0.075, a) * gauss((w - f.a[1] * (0.35 + 0.65 * a / 0.09)) / 0.0026); });
  else d -= 0.0022 * gauss((a - 0.042) / 0.022) * gauss((w - 0.024) / 0.013) + 0.0014 * gauss((a - 0.05) / 0.026) * gauss((w + 0.022) / 0.01) - 0.0008 * gauss((a - 0.066 - w * 0.25) / 0.0025) * smooth(0.03, 0.02, Math.abs(w));
  return d;
};
// Ongle : point de la plaque, u le long du doigt (-1 à 1), k en travers. i = 4 : pouce.
export const nailPoint = (i, u, k, lift = 0.0005) => {
  const P = i < 4 ? PATHS[i] : [0, 0, ...THUMB.slice(1)], A = P[2], B = P[3], r = i < 4 ? FINGERS[i].r * 0.8 : 0.0086, l = Math.hypot(B[0] - A[0], B[1] - A[1], B[2] - A[2]), d = [(B[0] - A[0]) / l, (B[1] - A[1]) / l, (B[2] - A[2]) / l], h = i < 4 ? 0.0058 : 0.0072, x = l + r * 0.1 + u * h * (1 - 0.18 * k * k * (u > 0 ? 1.6 : 0.6)), up0 = i < 4 ? [0, 0, 1] : [0, 0.45, 0.89], q = up0[0] * d[0] + up0[1] * d[1] + up0[2] * d[2], up = up0.map((v, c) => v - d[c] * q), n = Math.hypot(...up), U = up.map(v => v / n), S = [d[1] * U[2] - d[2] * U[1], d[2] * U[0] - d[0] * U[2], d[0] * U[1] - d[1] * U[0]], an = k * (0.92 - 0.1 * u), R = r * (x > l ? Math.sqrt(Math.max(0.35, 1 - ((x - l) / (r * 1.7)) ** 2)) : 1) + lift - 0.0007 * k * k;
  return [0, 1, 2].map(c => A[c] + d[c] * x + (U[c] * Math.cos(an) + S[c] * Math.sin(an)) * R);
};
// Où regarder si le bout du doigt est ganté.
export const TIPS = [...PATHS.map(p => p[3]), THUMB[2]];
const FOOT = { ankle: [0.07, 0.085, -0.022], toes: [[-0.026, 0.151, 0.0118], [-0.0055, 0.146, 0.0092], [0.0105, 0.138, 0.0085], [0.0245, 0.127, 0.008], [0.0365, 0.114, 0.0075]] };
const footField = (x, y, z) => {
  const fx = x - 0.07; let d = Math.max(oval(x - LEG(y, 0), z - LEG(y, 1), LEG(y, 2), LEG(y, z > LEG(y, 1) ? 3 : 4)), 0.045 - y);
  d = smin(d, cone(fx, y, z, [0, 0.034, -0.044], [0.002, 0.05, -0.02], 0.0275, 0.03), 0.03); d = smin(d, cone(fx, y, z, [0.0, 0.052, -0.012], [-0.006, 0.024, 0.085], 0.0325, 0.0215), 0.03); d = smin(d, cone(fx, y, z, [0.012, 0.026, -0.03], [0.02, 0.02, 0.08], 0.024, 0.019), 0.025); d = smin(d, cone(fx, y, z, [-0.018, 0.024, 0.082], [0.022, 0.019, 0.07], 0.022, 0.0165), 0.02);
  let g = 1; for (const [tx, tz, r] of FOOT.toes) g = Math.min(g, smin(cone(fx, y, z, [tx * 0.85, 0.019, 0.085], [tx, r + 0.004, tz - r * 1.6], r, r * 0.92), ball(fx - tx, y - r - 0.001, z - tz + r, r * 1.05, r * 1.02, r * 1.15), 0.006));
  d = smin(d, g, 0.008); return Math.max(d, 0.001 - y);
};

// Squelette de référence. Les doigts ont deux os chacun.
const joints = {
  hips: [null, 0, 0.93, -0.004], spine: ['hips', 0, 1.045, 0.0], chest: ['spine', 0, 1.19, -0.004], neck: ['chest', 0, 1.415, -0.018], head: ['neck', 0, 1.478, -0.004]
};
for (const [n, s] of [['R', -1], ['L', 1]]) {
  const P = (...a) => a.map((v, i) => (i ? v : v * s));
  joints['bust' + n] = ['chest', ...P(0.058, 1.25, 0.03)]; joints['clav' + n] = ['chest', ...P(0.025, 1.385, -0.005)]; joints['arm' + n] = ['clav' + n, ...armPoint(0, 0, 0, s)]; joints['fore' + n] = ['arm' + n, ...armPoint(UPPER, 0, -0.002, s)]; joints['hand' + n] = ['fore' + n, ...armPoint(WRIST, 0, 0, s)];
  const H = ([a, w, t]) => armPoint(WRIST + a, t, w, s);
  FINGERS.forEach((f, i) => { joints[f.n + 'A' + n] = ['hand' + n, ...H(PATHS[i][0])]; joints[f.n + 'B' + n] = [f.n + 'A' + n, ...H(PATHS[i][1])]; });
  joints['pouceA' + n] = ['hand' + n, ...H(THUMB[0])]; joints['pouceB' + n] = ['pouceA' + n, ...H(THUMB[1])];
  joints['leg' + n] = ['hips', ...P(0.084, 0.895, -0.006)]; joints['shin' + n] = ['leg' + n, ...P(0.079, 0.487, 0.0)]; joints['foot' + n] = ['shin' + n, ...P(...FOOT.ankle)]; joints['toe' + n] = ['foot' + n, ...P(0.07, 0.02, 0.085)];
}
// Demi-os : au même point que l'épaule, le coude, la hanche et le genou, ils ne tournent que de moitié. La peau du pli s'y accroche et garde son volume.
for (const n of ['R', 'L']) { for (const [h, k, p] of [['armH', 'arm', 'clav'], ['foreH', 'fore', 'arm'], ['legH', 'leg', 'hips'], ['shinH', 'shin', 'leg']]) joints[h + n] = [p === 'hips' ? p : p + n, ...joints[k + n].slice(1)]; FINGERS.forEach((f, i) => { const [a, w, t] = PATHS[i][2]; joints[f.n + 'C' + n] = [f.n + 'B' + n, ...armPoint(WRIST + a, t, w, n === 'L' ? 1 : -1)]; }); }
export const HALF = [['armH', 'arm'], ['foreH', 'fore'], ['legH', 'leg'], ['shinH', 'shin']];
export const JOINTS = joints, NAMES = Object.keys(joints), BONE = Object.fromEntries(NAMES.map((n, i) => [n, i]));

// Poids analytiques : plis propres au coude, au genou, à l'aine et à l'épaule.
export function weigh(x, y, z, out = []) {
  out.length = 0; const s = x < 0 ? 'R' : 'L', ax = Math.abs(x), add = (n, w) => { if (w > 0.004) out.push([BONE[n], w]); };
  body(x, y, z); const [u, up] = armCoord(x, y, z), wa = y > 0.8 && ax > 0.09 ? smooth(0.03, -0.024, part.a - part.t) * smooth(-0.045, 0.012 + 0.058 * smooth(-0.01, 0.035, up), u + (1.36 - y) * 0.12) : 0; // dessus de l'épaule : passage plus long, il ne se casse plus bras levé
  const line = 0.835 + 0.5 * Math.max(0, ax - 0.02), wl = y < 1 && ax < 0.2 ? smooth(line + 0.05, line - 0.045, y) : 0, body0 = Math.max(0, 1 - 2 * Math.max(wa, wl)), half = w => 1 - Math.abs(2 * w - 1), over = w => Math.max(0, 2 * w - 1);
  if (wa) { const wd = 0.036 + 0.02 * smooth(0.01, -0.03, z - SHOULDER[2]), f = smooth(UPPER - wd, UPPER + wd, u), h = smooth(WRIST - 0.022, WRIST + 0.018, u); const W = over(wa); add('armH' + s, half(wa)); add('arm' + s, W * over(1 - f)); add('foreH' + s, W * half(f)); add('fore' + s, W * over(f) * (1 - h)); add('hand' + s, W * over(f) * h); }
  if (wl) { const kd = 0.04 + 0.014 * smooth(0, 0.035, z), k = smooth(0.487 + kd, 0.487 - kd, y), f = smooth(0.115, 0.06, y), m = smooth(-0.02, 0.02, ax < 0.02 ? x : x * 9), o = s === 'L' ? 'R' : 'L', q = ax < 0.02 ? (s === 'L' ? m : 1 - m) : 1; const W = over(wl), H = half(wl); add('legH' + s, H * q); add('legH' + o, H * (1 - q)); add('leg' + s, W * over(1 - k) * q); add('leg' + o, W * over(1 - k) * (1 - q)); add('shinH' + s, W * half(k)); add('shin' + s, W * over(k) * (1 - f)); add('foot' + s, W * over(k) * f); }
  if (body0 > 0) {
    const a = smooth(0.985, 1.085, y), b = smooth(1.1, 1.22, y), c = smooth(1.39, 1.435, y), h = smooth(1.45, 1.49, y), cl = smooth(0.055, 0.15, ax) * smooth(1.25, 1.35, y) * (1 - c) * 0.75;
    const e = Math.sqrt(((ax - 0.067) / 0.066) ** 2 + ((y - 1.24) / 0.072) ** 2 + ((z - 0.07) / 0.066) ** 2), br = z > 0.01 ? smooth(1.12, 0.45, e) * 0.92 : 0, ch = a * b * (1 - c);
    add('hips', body0 * (1 - a)); add('spine', body0 * a * (1 - b)); add('chest', body0 * ch * (1 - br) * (1 - cl)); add('bust' + s, body0 * ch * br * (1 - cl)); add('clav' + s, body0 * ch * cl); add('neck', body0 * a * b * c * (1 - h)); add('head', body0 * a * b * c * h);
  }
  return out;
}
const handWeights = (a, w, t, s, out) => {
  out.length = 0; if (a < 0.02) { const h = smooth(-0.03, 0.012, a); if (h < 1) out.push([BONE['fore' + s], 1 - h]); out.push([BONE['hand' + s], h]); return out; }
  const td = Math.min(cone(a, w, t, THUMB[0], THUMB[1], 0.012, 0.0105), cone(a, w, t, THUMB[1], THUMB[2], 0.0102, 0.0074)); let best = 1, bi = 0; PATHS.forEach((p, i) => { const d = Math.min(...[0, 1, 2].map(k => cone(a, w, t, p[k], p[k + 1], FINGERS[i].r, FINGERS[i].r))); if (d < best) { best = d; bi = i; } });
  if (td < best && w > 0.018 && a < 0.115) { const m = smooth(0.03, 0.05, a + (w - 0.03) * 0.5), n = smooth(0.056, 0.07, a); out.push([BONE['hand' + s], 1 - m], [BONE['pouceA' + s], m * (1 - n)], [BONE['pouceB' + s], m * n]); return out; }
  const f = FINGERS[bi], p = PATHS[bi], m = smooth(p[0][0] - 0.008, p[0][0] + 0.01, a), n = smooth(p[1][0] - 0.006, p[1][0] + 0.006, a), c = smooth(p[2][0] - 0.005, p[2][0] + 0.005, a); out.push([BONE['hand' + s], 1 - m], [BONE[f.n + 'A' + s], m * (1 - n)], [BONE[f.n + 'B' + s], m * n * (1 - c)], [BONE[f.n + 'C' + s], m * n * c]); return out;
};
const footWeights = (y, z, s, out) => { out.length = 0; const t = smooth(0.07, 0.1, z), f = smooth(0.115, 0.06, y); out.push([BONE['shin' + s], 1 - f], [BONE['foot' + s], f * (1 - t)], [BONE['toe' + s], f * t]); return out; };

function pack(list, V, get) { const si = new Uint16Array(V * 4), sw = new Float32Array(V * 4), o = []; for (let v = 0; v < V; v++) { const w = get(v, o).filter(e => e[1] > 0).sort((a, b) => b[1] - a[1]).slice(0, 4); let t = 0; for (const e of w) t += e[1]; w.forEach((e, i) => { si[v * 4 + i] = e[0]; sw[v * 4 + i] = e[1] / t; }); } return { ...list, si, sw }; }
export const mirror = m => { const pos = m.pos.slice(), nor = m.nor.slice(), idx = m.idx.slice(); for (let i = 0; i < pos.length; i += 3) { pos[i] *= -1; nor[i] *= -1; } for (let i = 0; i < idx.length; i += 3) { const a = idx[i]; idx[i] = idx[i + 1]; idx[i + 1] = a; } return { pos, nor, idx }; };

let base;
// Quatre morceaux partagés par toutes : buste et membres, mains, pieds. part : 0 corps, 1 main, 2 pied.
export function baseBody() {
  if (base) return base; const C = 0.0088, N = Math.ceil(0.56 / C);
  const trunk = nets(body, [-N * C, 0.07, -0.135], [N * C, 1.475, 0.155], C, (x, y, z) => { if (y < 0.1 || y > 1.462) return false; return Math.abs(x) < 0.25 || armCoord(x, y, z)[0] < WRIST; });
  const hand0 = nets((a, w, t) => { const p = armPoint(WRIST + a, t, w); const d = arm(...p); return a < 0.03 ? smin(Math.max(d, a - 0.012), handField(a, w, t), 0.02) : handField(a, w, t); }, [-0.045, -0.055, -0.07], [0.185, 0.08, 0.035], 0.0031, a => a > -0.018);
  const hand = side => { const s = side > 0 ? 'L' : 'R', V = hand0.pos.length / 3, pos = new Float32Array(V * 3), nor = new Float32Array(V * 3), idx = hand0.idx.slice(); for (let v = 0; v < V; v++) { const [a, w, t] = hand0.pos.subarray(v * 3, v * 3 + 3), n = hand0.nor; pos.set(armPoint(WRIST + a, t, w, side), v * 3); nor.set([side * (SA * n[v * 3] + CA * n[v * 3 + 2]), -CA * n[v * 3] + SA * n[v * 3 + 2], n[v * 3 + 1]], v * 3); } if (side > 0) for (let i = 0; i < idx.length; i += 3) { const a = idx[i]; idx[i] = idx[i + 1]; idx[i + 1] = a; } return pack({ pos, nor, idx, part: 1 }, V, (v, o) => handWeights(hand0.pos[v * 3], hand0.pos[v * 3 + 1], hand0.pos[v * 3 + 2], s, o)); };
  const footL = nets(footField, [0.018, -0.008, -0.085], [0.122, 0.15, 0.162], 0.0045, (x, y) => y < 0.118), footR = mirror(footL);
  const foot = (m, s) => pack({ ...m, part: 2 }, m.pos.length / 3, (v, o) => footWeights(m.pos[v * 3 + 1], m.pos[v * 3 + 2], s, o));
  base = [pack({ ...trunk, part: 0 }, trunk.pos.length / 3, (v, o) => weigh(trunk.pos[v * 3], trunk.pos[v * 3 + 1], trunk.pos[v * 3 + 2], o)), hand(1), hand(-1), foot(footL, 'L'), foot(footR, 'R')];
  return base;
}
export const skinAt = (x, y, z) => body(x, y, z);
// Corps sans les bras, pour la garde des mains : tronc, et une cuisse (x vers l'extérieur).
export const trunkAt = (x, y, z) => { x = Math.abs(x); const t = torso(x, y, z); return y < 0.98 ? smin(t, leg(x, y, z), 0.03) : t; }, thighAt = leg;

// Les bras sont affinés par l'allure d'illustration (bench.js) : la main suit, sinon elle paraît gantée de trop grand.
export const HAND = 0.9;
// Cou allongé : le buste rend la différence, la taille et la proportion tête-corps ne bougent pas.
const LONG = 1.22;
// Adapte le corps de référence à une héroïne : une transformation affine par os, mélangée comme une peau.
export function morph({ height = 170, legs = 1, shoulders = 1, rib = 1, waist = 1, hips = 1, bust = 1, thigh = 1, calf = 1, arms = 1, neck = 1, head = 1 }) {
  const S = height / 170, hs = Math.pow(S, 0.6) * head, L = S * legs, Y = S * 1.7 - 0.222 * hs, tor = (Y - L * 0.93) / (0.485 + 0.063 * LONG), w = Math.pow(S, 0.7), J = {}, A = [];
  const diag = (a, b, c) => [a, 0, 0, 0, b, 0, 0, 0, c], along = (len, up, z) => [SA * SA * len + CA * CA * up, 0, 0, 0, 0, 0, 0, 0, z];
  const limb = (side, len, up, z) => { const m = along(len, up, z), o = side * SA * CA * (up - len); m[1] = o; m[3] = o; m[4] = CA * CA * len + SA * SA * up; return m; };
  for (const n of NAMES) {
    const side = n.endsWith('L') ? 1 : -1, k = n.replace(/H?[LR]$/, ''); let M;
    if (k === 'hips') M = diag(w * hips, tor, w * mixn(1, hips, 0.7)); else if (k === 'spine') M = diag(w * waist, tor, w * mixn(1, waist, 0.7)); else if (k === 'chest') M = diag(w * rib, tor, w * mixn(1, rib, 0.6)); else if (k === 'bust') M = diag(w * bust * 0.98, w * bust, w * bust * 1.03);
    else if (k === 'clav') M = diag(w * shoulders * rib, tor, w * rib); else if (k === 'neck') M = diag(hs * neck, tor * LONG, hs * neck); else if (k === 'head') M = diag(hs, hs, hs); else if (k === 'arm') M = limb(side, S, w * arms, w * arms); else if (k === 'fore') M = limb(side, S, w * arms, w * arms);
    else if (k === 'leg') M = diag(w * thigh, L, w * thigh); else if (k === 'shin') M = diag(w * calf, L, w * calf); else if (k === 'foot' || k === 'toe') M = diag(w * 0.98, L, w * 0.98); else M = diag(w * HAND, w * HAND, w * HAND);
    const [p, x, y, z] = joints[n]; let o;
    if (!p) o = [0, L * 0.93, z]; else { const b = joints[p], a = A[BONE[p]], q = [x - b[1], y - b[2], z - b[3]], c = J[p]; o = [c[0] + a[0] * q[0] + a[1] * q[1] + a[2] * q[2], c[1] + a[3] * q[0] + a[4] * q[1] + a[5] * q[2], c[2] + a[6] * q[0] + a[7] * q[1] + a[8] * q[2]]; }
    J[n] = o; A.push(M);
  }
  // Écrit positions et normales adaptées ; wi/ww peuvent différer des poids d'animation (jupes, capes).
  const flat = new Float32Array(NAMES.length * 12); NAMES.forEach((n, i) => { const M = A[i], j = joints[n], o = J[n]; for (let r = 0; r < 3; r++) { for (let c = 0; c < 3; c++) flat[i * 12 + r * 4 + c] = M[r * 3 + c]; flat[i * 12 + r * 4 + 3] = o[r] - (M[r * 3] * j[1] + M[r * 3 + 1] * j[2] + M[r * 3 + 2] * j[3]); } });
  const m = new Float32Array(12);
  return { S, head: hs, joints: J, matrix: Object.fromEntries(NAMES.map((n, i) => [n, A[i]])), apply(pos, nor, wi, ww, n = pos.length / 3) {
    for (let v = 0; v < n; v++) {
      m.fill(0); for (let k = 0; k < 4; k++) { const q = ww[v * 4 + k]; if (!q) continue; const o = wi[v * 4 + k] * 12; for (let i = 0; i < 12; i++) m[i] += flat[o + i] * q; }
      const x = pos[v * 3], y = pos[v * 3 + 1], z = pos[v * 3 + 2]; pos[v * 3] = m[0] * x + m[1] * y + m[2] * z + m[3]; pos[v * 3 + 1] = m[4] * x + m[5] * y + m[6] * z + m[7]; pos[v * 3 + 2] = m[8] * x + m[9] * y + m[10] * z + m[11];
      const a = nor[v * 3], b = nor[v * 3 + 1], c = nor[v * 3 + 2]; // cofacteurs = inverse transposée
      const X = (m[5] * m[10] - m[6] * m[9]) * a + (m[6] * m[8] - m[4] * m[10]) * b + (m[4] * m[9] - m[5] * m[8]) * c, Yy = (m[2] * m[9] - m[1] * m[10]) * a + (m[0] * m[10] - m[2] * m[8]) * b + (m[1] * m[8] - m[0] * m[9]) * c, Z = (m[1] * m[6] - m[2] * m[5]) * a + (m[2] * m[4] - m[0] * m[6]) * b + (m[0] * m[5] - m[1] * m[4]) * c, l = Math.hypot(X, Yy, Z) || 1;
      nor[v * 3] = X / l; nor[v * 3 + 1] = Yy / l; nor[v * 3 + 2] = Z / l;
    }
  } };
}
