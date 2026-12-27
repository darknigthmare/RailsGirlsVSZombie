// Où une balle perdue rencontre le décor : façades, parois et piliers de chaque carte, réduits à des boîtes, des cylindres et des tubes. Que de l'image : les règles (src/sim) n'en savent rien.
// facade(carte, départ, direction, portée, contexte) → { x, y, z, n: { x, z }, matter, t } ou null. Le contrôle : node tools/qa/facades.mjs compare ces formes au décor dessiné.
import { pane } from '../../sim/maps/murs.js';
import { PILLARS as NAVE } from '../../sim/maps/M008.js';
import { PILLARS as VAULT } from '../../sim/maps/M009.js';

const both = make => [-1, 1].flatMap(make), RAD = Math.PI / 180;
// B : boîte pleine, y = pied. R : enceinte ronde vue de l'intérieur ; hole : une ouverture toutes les n degrés, [n, première, demi-largeur]. P : pilier rond. U : voûte en tube dans l'axe z. when : partie en cours → la forme compte-t-elle ?
const B = (x, z, w, d, h, m, y = 0, yaw = 0) => ({ k: 'B', x, z, w, d, h, m, y, yaw }), R = (r, h, m, y = 0, hole = null) => ({ k: 'R', x: 0, z: 0, r, h, m, y, hole }), P = (x, z, r, h, m, y = 0) => ({ k: 'P', x, z, r, h, m, y }), U = (r, y, m, when) => ({ k: 'U', r, y, m, when });

const rue = () => both(s => { let z = 12; return [[15, 17, 0], [12, 24, 0], [13, 14, 10], [15, 29, 0], [12, 20, 0], [16, 34, 0], [16, 25, 0]].map(([d, h, gap]) => { const b = B(s * 26, z - d / 2, 16, d - 0.15, h, pane); z -= d + gap; return b; }); });
const croisement = () => both(e => { const out = []; let z = -11.5; for (const [d, h, w] of [[13, 19, 15], [11, 26, 16], [12, 17, 13]]) { out.push(B(e * (12.6 + w / 2), z - d / 2, w, d, h, pane)); z -= d + 0.3; } let x = 25.5; for (const [w, h, d] of [[15, 22, 13], [16, 15, 14], [18, 27, 14]]) { out.push(B(e * (x + w / 2 + 3), -5.6 - d / 2, w, d, h, pane)); x += w + 0.4; } return out; });
// Vitrines du quartier nord de M020 : rideau de fer, vitre, rideau de fer.
const boutique = m => (b, p) => p.y < 2.6 && b.h < 28 ? (Math.abs(p.x - b.x) < 1.6 ? 'glass' : 'metal') : m;

export const FACADES = {
  M001: rue(),
  M002: [...both(e => [B(e * 6, -45, 2, 26, 4.6, 'tile'), B(e * 11.5, -32.1, 13, 0.6, 9, 'concrete')]), B(0, -32.1, 10, 0.6, 4.4, 'concrete', 4.6), B(0, -58.5, 12, 1, 4.6, 'tile'), B(18.7, -10, 1, 44, 9, 'tile'), B(-18.7, -29.7, 1, 4.6, 9, 'concrete'), B(-18.7, -4, 1, 29, 1.1, 'tile'), B(-18.5, -4, 0.6, 29, 7, 'glass', 1.1), B(-18.7, -4, 1, 29, 1, 'concrete', 8.1)],
  M003: [R(31, 3.4, (b, p) => (Math.abs(((Math.atan2(p.x, -p.z) / RAD + 369) % 18) - 9) > 7 ? 'concrete' : 'glass'), 0, [72, 0, 7]), R(31, 11, 'concrete', 3.4)],
  M004: [...croisement(), B(0, -57, 34, 10, 15, 'concrete'), B(0, -55, 8, 8, 30, 'concrete')],
  M005: [...both(e => [B(e * 33.6, -26, 1.4, 33, 9, 'concrete'), B(e * 8.4, -43, 3.4, 4.4, 13, 'concrete'), B(e * 35.7, 6.5, 0.8, 30, 13, 'concrete'), B(e * 25, 34, 17, 1.4, 9, 'concrete'), B(e * 21.4, -51, 27.6, 9, 20.6, 'concrete'), B(e * 33.6, 27, 1.4, 12, 9, 'concrete')]), B(0, 35.7, 30, 0.8, 13, 'concrete'), P(0, 6.5, 2, 17, 'concrete')],
  M006: [B(-6, -56.4, 30, 3.4, 3.8, 'metal', 2.2, 0.32), B(41, -63.5, 7, 7, 30, 'concrete')],
  M007: [U(11.2, -2.5, 'brick', g => g?.site?.region === 'tunnel')],
  M008: [...NAVE.map(p => P(p.x, p.z, 0.62, 5, 'tile')), ...both(e => [B(e * 22.4, -21.5, 1, 39, 6.5, 'tile'), B(e * 9.3, -41, 4.4, 0.6, 6.6, 'tile'), B(e * 22, -2.4, 1, 0.8, 9, 'concrete')]), B(0, 11.2, 60, 0.8, 10, 'brick')],
  M009: [...VAULT.map(p => P(p.x, p.z, 0.88, 12, 'concrete')), ...both(e => [B(e * 18.2, -19, 1.4, 52, 5.6, 'brick'), B(e * 16.6, -19, 1.2, 52, 2, 'brick', 5.6), B(e * 11.2, -44.6, 12.6, 1.4, 8, 'concrete')])],
  M010: [...[[-24.5, -23, 1.9, 23], [-29, -31, 2.5, 30], [-23.5, -40, 1.5, 19], [31, -30, 2.1, 26], [25.5, -52, 1.7, 21]].map(([x, z, r, h]) => P(x, z, r, h, 'metal')), B(-24.6, -6, 9, 7.4, 7.5, 'brick'), ...both(e => B(e * 18, -34.5, 2.2, 2.2, 0.7, 'concrete'))],
  M011: [R(43.6, 8, 'concrete', 0, [60, 0, 4]), R(43.6, 8, 'concrete', 8)],
  M012: [...both(e => [B(e * 20.9, -7, 0.8, 34, 4.4, 'tile'), B(e * 20.9, -7, 0.7, 34, 3.8, 'glass', 4.4), B(e * 20.9, -7, 0.8, 34, 4.3, 'tile', 8.2)]), B(0, -24, 41, 0.4, 6.9, 'glass', 5.6)],
  M013: [...both(e => [B(e * 22.4, -22, 2, 60, 10, 'concrete'), B(e * 19, -54, 9, 5, 13, 'concrete'), P(e * 12.6, -53.4, 3.2, 15, 'concrete'), B(e * 8.4, -51 + e * 1.6, 5.6, 0.6, 9.6, 'metal', 0, e * 0.9), ...Array.from({ length: 7 }, (_, i) => B(e * 21.4, 3 - i * 8, 2.4, 1.6, 9.6, 'concrete'))]), ],
  M014: [...both(s => [B(s * 19.5, -4.2, 6.1, 2.44, 5.2, 'metal'), B(s * 26.2, -4.2, 6.1, 2.44, 10.4, 'metal'), B(s * 33, -4, 6.1, 2.44, 7.8, 'metal')]), B(29, -66, 80, 14, 9.4, 'metal', 0, 0.42)],
  M015: [...both(e => B(e * 17, e < 0 ? -9.4 : -8, 6, 7, 5.4, 'wood')), B(-18.4, -0.6, 6, 7, 3.4, 'wood'), B(18.6, 1, 6, 7, 5.6, 'wood'), ...both(e => [B(e * 23, -32.5, 6, 7, 3.7, 'wood'), B(e * 24, -20.5, 6, 7, 6.3, 'wood'), B(e * 22, -49, 7, 8, 6.3, 'wood', 0, e * 0.5)])],
  M016: [],
  M017: [...Array.from({ length: 28 }, (_, i) => i * 360 / 28).filter(a => { const m = a + 180 / 28; return Math.min(m % 90, 90 - m % 90) >= 5; }).map(a => { const q = (a + 180 / 28) * RAD, r = 43 * Math.cos(Math.PI / 28); return B(Math.sin(q) * r, -Math.cos(q) * r, 9.7, 0.8, 1.9, 'concrete', 0, -q); }), ...both(e => B(e * 10, -54, 5, 5, e < 0 ? 25 : 16, 'concrete'))],
  M018: [B(0, -45.6, 9, 8, 8, 'ice'), P(0, -61, 17, 5.2, 'ice'), P(0, -61, 14.4, 6, 'ice', 5.2), ...both(e => [0, 1, 2].map(i => P(e * (12.5 + i * 4.4), -46 + i * 1.2, 1.7, 9.4, 'ice')))],
  M019: [B(-4, -66, 34, 14, 7.3, 'concrete'), B(9, -70, 9, 9, 24, 'concrete')],
  M020: [[-18, 41, 11, 22, 9], [-29, 38, 10, 15, 9], [18.5, 42, 11, 27, 10], [30, 38, 11, 17, 9], [-8.5, 52, 9, 33, 9], [8, 54, 9, 25, 9], [-38, 46, 12, 28, 10], [40, 47, 12, 30, 10]].map(([u, d, w, h, t], i) => B(u, -d, w, t, h, i < 4 ? boutique('brick') : 'brick')).concat(B(36, -12, 2.2, 11.8, 7, 'concrete'), B(38, 2.5, 2.2, 10.2, 6.2, 'concrete'))
};
const local = (b, x, z) => { const c = Math.cos(b.yaw ?? 0), s = Math.sin(b.yaw ?? 0), u = x - b.x, v = z - b.z; return [u * c - v * s, u * s + v * c]; }, world = (b, u, v) => { const c = Math.cos(b.yaw ?? 0), s = Math.sin(b.yaw ?? 0); return { x: u * c + v * s, z: -u * s + v * c }; };
// Entrée d'un rayon dans une boîte : [distance, normale], ou null.
function box(b, o, d) {
  const [ou, ov] = local(b, o.x, o.z), c = Math.cos(b.yaw), s = Math.sin(b.yaw), D = [d.x * c - d.z * s, d.y, d.x * s + d.z * c], O = [ou, o.y - b.y - b.h / 2, ov], H = [b.w / 2, b.h / 2, b.d / 2]; let near = -Infinity, far = Infinity, axis = 0;
  for (let i = 0; i < 3; i++) { if (Math.abs(D[i]) < 1e-9) { if (Math.abs(O[i]) > H[i]) return null; continue; } const p = (-H[i] - O[i]) / D[i], q = (H[i] - O[i]) / D[i]; if (Math.min(p, q) > near) { near = Math.min(p, q); axis = i; } far = Math.min(far, Math.max(p, q)); }
  if (near > far || near <= 0) return null; return [near, axis === 1 ? { x: 0, z: 0 } : axis ? world(b, 0, -Math.sign(D[2])) : world(b, -Math.sign(D[0]), 0)];
}
// Cercle au sol (inside : vu de l'intérieur) ; pour un tube, même calcul dans le plan x, y.
function round(b, ox, oz, dx, dz, inside) { const A = dx * dx + dz * dz; if (A < 1e-9) return null; const q = ox * dx + oz * dz, e = q * q - A * (ox * ox + oz * oz - b.r * b.r); if (e < 0) return null; const t = (-q + (inside ? 1 : -1) * Math.sqrt(e)) / A; return t > 0 ? t : null; }
const gate = ([n, first, half], x, z) => Math.abs((((Math.atan2(x, -z) / RAD - first + n / 2) % n) + n) % n - n / 2) < half;
export function facade(map, o, d, reach = 70, ctx = {}) {
  let best = null, t = reach;
  for (const b of FACADES[map] ?? []) {
    if (b.when && !b.when(ctx.game)) continue; let h = null, n = null;
    if (b.k === 'B') { const r = box(b, o, d); if (r) [h, n] = r; }
    else if (b.k === 'U') { h = round(b, o.x, o.y - b.y, d.x, d.y, true); if (h !== null) n = { x: -(o.x + d.x * h) / b.r, z: 0 }; }
    else { const ox = o.x - b.x, oz = o.z - b.z; if (b.k === 'P' && ox * ox + oz * oz < b.r * b.r) continue; h = round(b, ox, oz, d.x, d.z, b.k === 'R'); if (h !== null) { const k = (b.k === 'R' ? -1 : 1) / b.r, y = o.y + d.y * h - b.y; if (y < 0 || y > b.h || (b.hole && gate(b.hole, ox + d.x * h, oz + d.z * h))) h = null; else n = { x: (ox + d.x * h) * k, z: (oz + d.z * h) * k }; } }
    if (h !== null && h > 0.5 && h < t) { t = h; best = { b, n }; }
  }
  if (!best) return null; const p = { x: o.x + d.x * t, y: o.y + d.y * t, z: o.z + d.z * t }; if (p.y < 0) return null; const { b, n } = best, matter = shop(ctx.bays, b, p) ?? (typeof b.m === 'function' ? b.m(b, p, n) : b.m); return { x: p.x + n.x * 0.04, y: p.y, z: p.z + n.z * 0.04, n, matter, t };
}
// Devantures de Dead Downtown : rideau de fer, planches ou vitrine nue, relevés par world.js au moment de les dessiner.
function shop(bays, b, p) { if (!bays || p.y > 3.3 || p.y < 0.2 || Math.abs(Math.abs(p.x) - 18) > 0.3) return null; const v = bays.find(v => v[0] === Math.sign(p.x) && Math.abs(v[1] - p.z) < v[2] / 2 - 0.25); return !v ? null : v[3] < 0.45 ? 'metal' : v[3] < 0.75 && Math.abs(((p.y - 0.78) % 0.8) - 0.12) < 0.12 ? 'wood' : 'glass'; }
