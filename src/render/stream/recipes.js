// Recettes de textures calculées, en nombres purs : utilisables dans un Worker. Chaque recette rend size × size × 4 octets, raccordables bord à bord.
// Canaux communs du relief : r et v = pente de la surface (normale), b = creux et saleté, a = usure brillante.
const hash = (x, y, s) => { let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(s, 1274126177); h = Math.imul(h ^ (h >>> 13), 1103515245); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
// Bruit périodique de période p cases : la tuile se répète sans couture.
const noise = (x, y, p, s) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g), m = n => ((n % p) + p) % p, a = hash(m(i), m(j), s), b = hash(m(i + 1), m(j), s), c = hash(m(i), m(j + 1), s), d = hash(m(i + 1), m(j + 1), s); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; };
const fbm = (x, y, p, s, o = 5) => { let a = 0.5, n = 0; for (let i = 0; i < o; i++) { n += a * noise(x * p, y * p, p, s + i * 17); p *= 2; a *= 0.5; } return n; };
// Cellules de Voronoï périodiques : [distance au centre, distance au bord].
const cells = (x, y, p, s) => { const i = Math.floor(x * p), j = Math.floor(y * p); let a = 9, b = 9; for (let q = -1; q < 2; q++) for (let r = -1; r < 2; r++) { const m = n => ((n % p) + p) % p, cx = i + r + 0.15 + 0.7 * hash(m(i + r), m(j + q), s), cy = j + q + 0.15 + 0.7 * hash(m(i + r), m(j + q), s + 5), d = Math.hypot(x * p - cx, y * p - cy); if (d < a) { b = a; a = d; } else if (d < b) b = d; } return [a, b - a]; };
const ridge = v => 1 - Math.abs(v * 2 - 1);
// Hauteur, creux, usure de chaque matière en un point (u, v) de 0 à 1.
const SURFACES = {
  beton: (u, v, s) => { const g = fbm(u, v, 6, s), p = cells(u, v, 22, s + 3)[0], hole = p < 0.16 && hash(Math.floor(u * 22), Math.floor(v * 22), s) > 0.55 ? 1 : 0, crack = Math.max(0, ridge(fbm(u, v, 4, s + 9)) - 0.965) * 22; return [g * 0.6 - hole * 0.35 - crack * 0.5, Math.min(1, hole + crack + (0.5 - g)), 0]; },
  metal: (u, v, s) => { const brush = noise(u * 4, v * 160, 160, s) * 0.3 + noise(u * 9, v * 320, 320, s + 1) * 0.2, scratch = Math.max(0, ridge(noise(u * 7 + v * 3, v * 7, 7, s + 4)) - 0.985) * 55, spot = Math.max(0, fbm(u, v, 5, s + 8) - 0.52) * 3; return [brush * 0.12 - scratch * 0.2 - spot * 0.15, Math.min(1, spot), Math.min(1, scratch)]; },
  rouille: (u, v, s) => { const g = fbm(u, v, 7, s, 6), f = fbm(u, v, 14, s + 21, 4), scale = Math.max(0, f - 0.42) * 2.4; return [g * 0.5 + scale * 0.5, Math.min(1, 1.2 - g * 1.6), Math.max(0, 0.42 - f)]; },
  bois: (u, v, s) => { const warp = fbm(u, v, 3, s) * 0.12, line = noise((u + warp) * 34, v * 3, 34, s + 2), fine = noise((u + warp) * 140, v * 8, 140, s + 6), knot = cells(u, v, 3, s + 7)[0], k = Math.max(0, 0.22 - knot) * 3; return [line * 0.5 + fine * 0.18 + Math.sin(knot * 60) * k * 0.2, Math.min(1, (1 - line) * 0.6 + k), 0]; },
  tissu: (u, v, s) => { const a = Math.sin(u * 2 * Math.PI * 96), b = Math.sin(v * 2 * Math.PI * 96), over = (Math.floor(u * 96) + Math.floor(v * 96)) % 2 ? a : b; return [Math.abs(over) * 0.35 + fbm(u, v, 5, s) * 0.4, 0.5 - Math.abs(over) * 0.4, 0]; },
  cuir: (u, v, s) => { const [a, b] = cells(u, v, 34, s); return [Math.min(1, b * 2.2) * 0.45 - a * 0.1 + fbm(u, v, 5, s + 3) * 0.2, 1 - Math.min(1, b * 3), Math.max(0, 0.5 - a) * 0.6]; },
  chair: (u, v, s) => { const [, b] = cells(u, v, 40, s), vein = Math.max(0, ridge(fbm(u, v, 5, s + 13)) - 0.93) * 12, pore = noise(u * 180, v * 180, 180, s + 5); return [Math.min(1, b * 2) * 0.2 + vein * 0.25 - pore * 0.12 + fbm(u, v, 6, s) * 0.3, 1 - Math.min(1, b * 3) * 0.6, vein * 0.5]; },
  bitume: (u, v, s) => { const [a, b] = cells(u, v, 60, s), tone = hash(Math.floor(u * 60), Math.floor(v * 60), s + 2), crack = Math.max(0, ridge(fbm(u, v, 3, s + 6)) - 0.972) * 30; return [(0.55 - a) * (0.4 + tone * 0.6) - crack * 0.6, Math.min(1, 1 - b * 1.6 + crack), tone > 0.86 ? 0.8 : 0]; }
};
export const SURFACE_NAMES = Object.keys(SURFACES);
function surface(name) {
  return (size, seed = 1, { strength = 2.2 } = {}) => {
    const h = new Float32Array(size * size), out = new Uint8ClampedArray(size * size * 4), f = SURFACES[name];
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) { const i = y * size + x, [a, b, c] = f((x + 0.5) / size, (y + 0.5) / size, seed); h[i] = a; out[i * 4 + 2] = b * 255; out[i * 4 + 3] = c * 255; }
    // Pente à l'échelle du niveau : la version fine garde le même relief que la floue, avec plus de détail.
    const k = strength * size / 256; for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) { const w = (a, b) => h[((b + size) % size) * size + (a + size) % size]; out[(y * size + x) * 4] = 127.5 + (w(x - 1, y) - w(x + 1, y)) * k * 127.5; out[(y * size + x) * 4 + 1] = 127.5 + (w(x, y - 1) - w(x, y + 1)) * k * 127.5; } return out;
  };
}
export const RECIPES = Object.fromEntries(SURFACE_NAMES.map(n => [n, surface(n)]));
