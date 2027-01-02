// Détails partagés par plusieurs armes : poignées, rails, lunettes, bandes, chambres, évents. k = Pieces, b = Blueprint.
import { around, circle } from './blueprint.js';
const R = Math.PI / 2;

export const GRIP = [0.215, 0.04, 0.5];
export function cradle(k, style = 'spade', w = 0.17) {
  k.box('dark', w * 1.75, 0.12, 0.32, 0, -0.14, -0.02); for (const s of [-1, 1]) { k.slab('steel', [[-0.14, -0.16], [0.1, -0.16], [0.06, 0.06], [0, 0.1], [-0.08, 0.06]], 0.028, s * w); k.rod('dark', 0.045, 0.03, s * (w + 0.02), 0.03, -0.04, 0, 0, R); }
  // Poignées : au même endroit sur toutes les armes, car les mains de la pilote y sont posées (GRIP, lu par pilot.js). À hauteur de coude, de part et d'autre de la culasse.
  const [gx, gy, gz] = GRIP; if (style !== 'loop') for (const s of [-1, 1]) { k.rod('rubber', 0.02, 0.2, s * gx, gy, gz, 0.25, 0, 0, 0.022); k.tube('steel', [[s * 0.07, -0.06, 0], [s * 0.07, -0.08, gz - 0.16], [s * 0.18, gy - 0.12, gz - 0.07], [s * gx, gy - 0.095, gz - 0.025]], 0.014, 10); }
  if (style === 'stock') { k.slab('rubber', [[0.18, -0.06], [0.25, -0.3], [0.34, -0.3], [0.31, -0.06]], 0.05); k.ring('steel', 0.055, 0.007, 0.13, { y: -0.13, ry: R, seg: 16 }); }
  if (style === 'loop') { k.ring('rubber', gx, 0.018, gz, { y: gy, seg: 24, arc: Math.PI, rz: Math.PI }); for (const s of [-1, 1]) k.tube('steel', [[s * 0.15, -0.06, 0.04], [s * 0.19, gy - 0.05, gz - 0.2], [s * gx, gy, gz]], 0.014, 8); }
}
export function rail(k, z0, z1, y, x = 0, w = 0.05) { k.box('dark', w * 0.7, 0.018, z1 - z0, x, y, (z0 + z1) / 2, 0, 0, 0, 0.003); for (let z = z0 + 0.015; z < z1; z += 0.032) k.box('dark', w, 0.014, 0.017, x, y + 0.014, z, 0, 0, 0, 0); }
export function scope(k, z, y, { l = 0.4, r = 0.036, lens = 'g:ff3350:1.4', x = 0, role = 'black' } = {}) {
  k.turn(role, [[0.001, z - l / 2], [r * 1.35, z - l / 2], [r * 1.4, z - l * 0.28], [r * 0.85, z - l * 0.18], [r * 0.85, z + l * 0.2], [r * 1.12, z + l * 0.28], [r * 1.12, z + l / 2], [0.001, z + l / 2]], { x, y, seg: 20 }); k.bar(lens, r * 1.05, 0.004, z - l / 2 - 0.002, { x, y }); k.bar(lens, r * 0.85, 0.004, z + l / 2 + 0.002, { x, y });
  k.rod(role, r * 0.42, r * 1.1, x, y + r * 1.1, z); k.rod(role, r * 0.42, r * 1.1, x + r * 1.1, y, z, 0, 0, R); for (const s of [-1, 1]) { k.ring('steel', r * 0.92, 0.008, z + s * l * 0.13, { x, y, seg: 16 }); k.box('steel', 0.024, 0.05, 0.026, x, y - r - 0.018, z + s * l * 0.13); }
}
export function holo(k, z, y, c = 'g:ff3c6a:2') { k.box('black', 0.075, 0.022, 0.1, 0, y, z); k.plate('black', [[-0.04, 0], [0.04, 0], [0.04, 0.07], [0.028, 0.082], [-0.028, 0.082], [-0.04, 0.07]], 0.014, z - 0.03, { y: y + 0.01, holes: [[[-0.03, 0.008], [0.03, 0.008], [0.03, 0.06], [0.022, 0.072], [-0.022, 0.072], [-0.03, 0.06]]] }); k.ring(c, 0.012, 0.0018, z - 0.03, { y: y + 0.052, seg: 14 }); }
export function belt(k, x, y, z, { n = 13, side = -1, box = 'paint', size = 1 } = {}) {
  k.box(box, 0.24 * size, 0.26 * size, 0.34 * size, x, y, z, 0, 0, 0, 0.02); k.box('dark', 0.25 * size, 0.03, 0.35 * size, x, y + 0.12 * size, z); k.box('steel', 0.1, 0.02, 0.36 * size, x, y - 0.02, z);
  for (let i = 0; i < n; i++) { const q = i / (n - 1), a = q * 2.1; k.bar('brass', 0.008, 0.13, z, { x: x - side * 0.18 * q, y: y + 0.15 + Math.sin(a) * 0.07, r2: 0.012, seg: 8 }); k.box('dark', 0.012, 0.022, 0.03, x - side * 0.18 * q, y + 0.15 + Math.sin(a) * 0.07, z + 0.03); }
}
export function drum(k, x, y, z, r, l, role = 'paint') { k.bar(role, r, l, z, { x, y, seg: 26 }); for (const s of [-1, 1]) { k.ring('dark', r * 0.98, 0.012, z + s * l * 0.42, { x, y }); k.bar('steel', r * 0.4, 0.02, z + s * (l / 2 + 0.005), { x, y }); } around(8, r * 0.7, (a, c) => k.ball('steel', 0.012, x + a, y + c, z - l / 2, 1, 1, 1, 6)); }
export function brake(k, z, r, n = 4, { role = 'dark', y = 0.04, x = 0 } = {}) { k.bar(role, r * 0.92, 0.05 * n, z, { x, y, r2: r }); for (let i = 0; i < n; i++) { const p = z - 0.02 * n + i * 0.045; k.box('steel', r * 2.25, r * 0.34, 0.013, x, y, p, 0, 0, 0, 0); k.bar(role, r * 1.12, 0.012, p + 0.02, { x, y }); } }
export function shroud(k, z0, z1, r, { bars = 6, rings = 4, role = 'dark', y = 0.04, x = 0, t = 0.012 } = {}) { const l = z1 - z0; around(bars, r, (a, c, g) => k.box(role, t, t * 1.6, l, x + a, y + c, (z0 + z1) / 2, 0, 0, g, 0)); for (let i = 0; i < rings; i++) k.ring(role, r, t * 0.8, z0 + l * i / (rings - 1), { x, y }); }
export function fins(k, z0, z1, r, n, role = 'steel', { y = 0.04, x = 0, t = 0.011 } = {}) { for (let i = 0; i < n; i++) k.bar(role, r, t, z0 + (z1 - z0) * i / (n - 1), { x, y, seg: 20 }); }
export function tank(k, x, y, z, r, l, role = 'accent', band = 'steel') { k.bar(role, r, l, z, { x, y, seg: 22 }); for (const s of [-1, 1]) k.ball(role, r, x, y, z + s * l / 2, 1, 1, 0.55); for (const s of [-0.3, 0.3]) k.ring(band, r * 1.01, r * 0.09, z + s * l, { x, y }); k.bar('brass', r * 0.22, 0.05, z - l / 2 - r * 0.62, { x, y, seg: 10 }); }
export function vents(k, x, y, z, n, l, w = 0.05) { for (let i = 0; i < n; i++) k.box('black', 0.008, w, 0.014, x, y, z + (i - (n - 1) / 2) * l / n, 0.5, 0, 0, 0); }
export const spike = (k, role, x, y, z, r, l, rx = 0, rz = 0) => k.cone(role, r, l, x, y, z, rx, 0, rz, 8);
export { circle };
