// Équipement des métiers et excroissances des mutants. Chaque fonction ajoute des pièces à un Model humanoïde.
import * as T from 'three';
import { M, Q, seeded } from './build.js';
import { skinPoint } from './relief.js';

const shell = new Map();
// Coque cylindrique partielle : plaques, visières. t0 et t1 en radians, 0 = devant.
export function plate(t0, t1, taper = 1, seg = 12) { const k = [t0, t1, taper, seg].join(); if (!shell.has(k)) shell.set(k, new T.CylinderGeometry(taper, 1, 1, seg, 1, true, t0, t1 - t0)); return shell.get(k); }
const S2 = Math.PI / 2;

// --- Têtes -----------------------------------------------------------------------
export function helmet(m, f, kind, color, { bone = 'helm', visor = 0x0c1014, q = 1 } = {}) {
  if (!m.J[bone]) m.bone(bone, 'head', ...f.H(0, 0.04, 0)); const H = (x, y, z) => f.H(x * q, y * q, z * q), h = (g, c, p, r, s, k, fine) => m.hard(bone, g, c, p, r, Array.isArray(s) ? s.map(v => v * q) : s * q, k, fine);
  if (kind === 'hard') { h('dome', color, H(0, 0.03, -0.012), 0, [0.104, 0.1, 0.118], M.PLASTIC); h('ball', color, H(0, 0.032, 0.03), [0.12, 0, 0], [0.108, 0.008, 0.125], M.PLASTIC); for (const x of [-0.035, 0, 0.035]) h([0.014, 0.02, 0.19, 0.006], color, H(x, 0.125 - Math.abs(x) * 0.25, -0.012), 0, 1, M.PLASTIC); }
  if (kind === 'fire') { h('dome', color, H(0, 0.03, -0.012), 0, [0.108, 0.115, 0.125], M.PLASTIC); h('ball', color, H(0, 0.028, -0.035), [-0.2, 0, 0], [0.128, 0.01, 0.185], M.PLASTIC); for (let i = -2; i <= 2; i++) h([0.012, 0.018, 0.2, 0.005], color, H(i * 0.03, 0.14 - Math.abs(i) * 0.012, -0.012), [0, 0, i * -0.25], 1, M.PLASTIC); h([0.07, 0.075, 0.012], 0xc7a24a, H(0, 0.085, 0.118), [-0.3, 0, 0], 1, M.METAL); h(plate(-1.1, 1.1, 1), visor, H(0, -0.02, 0.0), 0, [0.112, 0.09, 0.125], M.GLASS); }
  if (kind === 'army') { h('dome', color, H(0, 0.022, -0.012), 0, [0.108, 0.106, 0.122], [0, 0, 0.45, 0.05]); for (const s of [-1, 1]) h([0.03, 0.075, 0.08], color, H(s * 0.099, -0.015, -0.015), 0, 1, [0, 0, 0.45, 0.05]); h([0.04, 0.034, 0.024], 0x15171a, H(0, 0.086, 0.098), [-0.4, 0, 0], 1, M.METAL); }
  if (kind === 'riot') { h('dome', color, H(0, 0.02, -0.014), 0, [0.115, 0.115, 0.13], M.PLASTIC); h('ball', color, H(0, -0.03, -0.05), 0, [0.112, 0.085, 0.09], M.PLASTIC); h(plate(-1.25, 1.25, 1.02), visor, H(0, -0.035, 0.012), 0, [0.122, 0.17, 0.132], M.GLASS); h([0.2, 0.022, 0.02], 0x2b2f36, H(0, 0.05, 0.128), 0, 1, M.PLASTIC); }
  if (kind === 'cap') { h('dome', color, H(0, 0.04, -0.012), [-0.08, 0, 0], [0.1, 0.075, 0.115], M.CLOTH); h('ball', color, H(0, 0.092, 0.0), [0.12, 0, 0], [0.135, 0.022, 0.14], M.CLOTH); h('ball', 0x0b0c0f, H(0, 0.045, 0.092), [0.35, 0, 0], [0.078, 0.007, 0.06], [0, 0, 0.45, 0.9]); h([0.036, 0.04, 0.01], 0xd0b050, H(0, 0.082, 0.118), [-0.2, 0, 0], 1, M.METAL); }
  if (kind === 'ball') { h('dome', color, H(0, 0.035, -0.012), [-0.1, 0, 0], [0.097, 0.085, 0.112], M.CLOTH); h('ball', color, H(0, 0.05, 0.115), [0.15, 0, 0], [0.065, 0.007, 0.062], M.CLOTH); }
  if (kind === 'hood') m.flesh(0.0125, [[[0, 0.03, -0.035], 0.112], [[0, -0.05, -0.05], 0.1]].map(([p, r]) => Q(bone, color, H(...p), r * q, 0.05, { m: M.CLOTH })).concat([Q(bone, 0x0a0a0c, H(0, -0.015, 0.085), 0.088 * q, 0.015, { cut: true, m: M.CLOTH })]));
}
export function mask(m, f, kind, color, { glass = 0x20262a, glow } = {}) {
  const H = f.H; if (kind === 'gas') { m.flesh(0.011, [Q('head', color, H(0, -0.03, 0.055), 0.066, 0.03, { m: M.RUBBER, s: 0.8 }), Q('head', color, H(0, -0.072, 0.095), 0.03, 0.025, { m: M.RUBBER })]); for (const s of [-1, 1]) { m.hard('head', 'cyl', glow ?? glass, H(s * 0.036, -0.005, 0.105), [S2, 0, -s * 0.3], [0.025, 0.014, 0.025], glow ? M.GLOW : M.GLASS); m.hard('head', 'pipe', 0x17181a, H(s * 0.036, -0.005, 0.107), [S2, 0, -s * 0.3], [0.028, 0.02, 0.028], M.METAL); m.hard('head', 'cyl', 0x3f4442, H(s * 0.052, -0.095, 0.1), [S2, 0, -s * 0.8], [0.026, 0.045, 0.026], M.METAL); } }
  if (kind === 'surgical') m.hard('head', plate(-1, 1, 0.86), color, H(0, -0.064, 0.012), 0, [0.075, 0.072, 0.096], M.CLOTH);
  if (kind === 'goggles') { m.hard('head', plate(-1.2, 1.2), color, H(0, 0.0, 0), 0, [0.093, 0.045, 0.108], M.RUBBER); for (const s of [-1, 1]) m.hard('head', 'cyl', glow ?? glass, H(s * 0.036, 0, 0.1), [S2, 0, -s * 0.25], [0.026, 0.016, 0.022], glow ? M.GLOW : M.GLASS); }
  if (kind === 'night') { m.hard('head', [0.13, 0.05, 0.04], 0x121416, H(0, 0.0, 0.092), 0, 1, M.PLASTIC); for (const x of [-0.05, -0.017, 0.017, 0.05]) { m.hard('head', 'cyl', 0x0d0e10, H(x, 0, 0.125), [S2, 0, x * -5], [0.016, 0.05, 0.016], M.METAL); m.hard('head', 'cyl', glow, H(x * 1.12, 0, 0.152), [S2, 0, x * -5], [0.0125, 0.006, 0.0125], M.GLOW); } }
  if (kind === 'glasses') { for (const s of [-1, 1]) { m.hard('head', new T.TorusGeometry(0.021, 0.0028, 5, 14), 0x15120f, H(s * 0.034, -0.006, 0.097), 0, 1, M.METAL); m.hard('head', [0.003, 0.004, 0.09, 0], 0x15120f, H(s * 0.066, 0.0, 0.05), [0, s * 0.12, 0], 1, M.METAL, true); } m.hard('head', 'cyl', 0x9fc0c4, H(0.034, -0.006, 0.096), [S2, 0, 0], [0.019, 0.002, 0.019], M.GLASS, true); }
}

// --- Torse -----------------------------------------------------------------------------
export function vest(m, f, color, { bone = 'chest', pouches = 3, back = true, pc = color, y = 1.29, h = 0.29, w = 0.27, d = 0.05, mat = [0, 0, 0.4, 0.05], z = 0 } = {}) {
  if (!m.J[bone]) m.bone(bone, 'chest', 0, y, f.cz + 0.08); const zf = f.cz + 0.104 + z;
  m.hard(bone, [w * 0.62, h, d, 0.018], color, [0, y, zf], [-0.06, 0, 0], 1, mat); for (const s of [-1, 1]) { m.hard(bone, [w * 0.3, h * 0.86, d, 0.015], color, [s * w * 0.43, y - 0.01, zf - 0.028], [-0.06, s * 0.55, 0], 1, mat); m.hard(bone, [0.05, 0.03, 0.2, 0.01], color, [s * 0.1, f.ay + 0.05, f.cz + 0.01], [0.1, 0, s * -0.2], 1, mat); m.hard(bone, [0.035, h * 0.6, 0.17, 0.01], color, [s * (w * 0.56), y - 0.04, f.cz + 0.005], 0, 1, mat); }
  if (back) m.hard(bone, [w * 0.95, h, d * 0.9, 0.018], color, [0, y, f.cz - 0.125], [0.05, 0, 0], 1, mat);
  for (let i = 0; i < pouches; i++) m.hard(bone, [0.062, 0.085, 0.04, 0.012], pc, [(i - (pouches - 1) / 2) * 0.072, y - h * 0.3, zf + d * 0.55], 0, 1, mat);
}
export function belt(m, f, color = 0x16130f, { y = 0.995, r = 0.125, buckle = 0x9a9486, pouches = 0, holster = false, tools } = {}) {
  m.hard('hips', plate(0, 6.283, 1, 20), color, [0, y, 0], 0, [r * 1.18, 0.042, r * 0.98], M.LEATHER); m.hard('hips', [0.05, 0.042, 0.015], buckle, [0, y, r], 0, 1, M.METAL);
  for (let i = 0; i < pouches; i++) { const a = 1 + i * 0.75; m.hard('hips', [0.055, 0.065, 0.04, 0.01], color, [Math.sin(a) * r * 1.25 * (i % 2 ? -1 : 1), y - 0.015, Math.cos(a) * r * 1.05], [0, a * (i % 2 ? -1 : 1), 0], 1, M.LEATHER); }
  if (holster) { m.hard('legR', [0.045, 0.15, 0.08, 0.015], color, [f.hp + 0.095, 0.9, 0.01], [0, 0, 0.08], 1, M.LEATHER); m.hard('legR', [0.03, 0.09, 0.035, 0.008], 0x101113, [f.hp + 0.1, 0.995, -0.01], [-0.35, 0, 0], 1, M.METAL); }
  if (tools) for (const [i, a] of [1.4, -1.3, 2.2].entries()) m.hard('hips', [0.022, 0.16, 0.022, 0.006], [0x8d3a22, 0x8b8f94, 0x5a4a2c][i], [Math.sin(a) * r * 1.3, y - 0.07, Math.cos(a) * r], [0.1, 0, 0.12], 1, M.IRON);
}
export function pads(m, f, color, { shoulder = true, knee = true, elbow = false, q = 1, mat = M.PLASTIC } = {}) {
  for (const [n, s] of [['L', -1], ['R', 1]]) {
    if (shoulder) for (let i = 0; i < 3; i++) m.hard('arm' + n, 'cap', color, [s * (f.sh + 0.008 + i * 0.02), f.ay + 0.022 - i * 0.05, f.cz - 0.005], [0, 0, s * -(0.45 + i * 0.32)], [0.078 * q, 0.05 * q, 0.082 * q], mat);
    if (elbow) m.hard('fore' + n, 'cap', color, f.side(f.el, s, 0.005, 0, -0.02), [-S2, 0, 0], [0.052 * q, 0.045, 0.06 * q], mat);
    if (knee) { m.hard('shin' + n, 'cap', color, f.side(f.kn, s, 0, 0.01, 0.028), [S2, 0, 0], [0.056 * q, 0.045 * q, 0.068 * q], mat); m.hard('shin' + n, plate(-1.1, 1.1, 1.15), color, f.side(f.kn, s, 0.004, -0.19, 0.0), 0, [0.06 * q, 0.24, 0.068 * q], mat); }
  }
}
export function tank(m, f, color, { bone = 'tank', n = 1, r = 0.062, h = 0.36, y = 1.24, glow, z = -0.19, x: x0 = 0 } = {}) {
  if (!m.J[bone]) m.bone(bone, 'chest', x0, y, f.cz + z); for (let i = 0; i < n; i++) { const x = x0 + (i - (n - 1) / 2) * r * 2.3; m.hard(bone, 'cyl', color, [x, y, f.cz + z], 0, [r, h, r], glow ? M.PULSE : M.METAL); m.hard(bone, 'cap', color, [x, y + h / 2, f.cz + z], 0, [r, r * 0.6, r], M.METAL); m.hard(bone, 'cyl', 0x34363a, [x, y + h / 2 + 0.05, f.cz + z], 0, [0.014, 0.05, 0.014], M.METAL); m.hard(bone, 'pipe', 0x1b1c1f, [x, y + h * 0.22, f.cz + z], 0, [r * 1.06, 0.025, r * 1.06], M.METAL); m.hard(bone, 'pipe', 0x1b1c1f, [x, y - h * 0.24, f.cz + z], 0, [r * 1.06, 0.025, r * 1.06], M.METAL); }
  m.hard('chest', [0.16, h * 0.8, 0.03], 0x222326, [x0 * 0.6, y, f.cz + z + r + 0.01], 0, 1, M.PLASTIC);
}
export function pack(m, f, color, { h = 0.38, w = 0.27, d = 0.15, roll } = {}) { const z = f.cz - 0.12 - d / 2; m.hard('chest', [w, h, d, 0.045], color, [0, 1.27, z], [0.06, 0, 0], 1, M.CLOTH); m.hard('chest', [w * 0.75, h * 0.4, d * 0.5, 0.03], color, [0, 1.19, z - d * 0.62], 0, 1, M.CLOTH); if (roll) m.hard('chest', 'cyl', roll, [0, 1.27 + h / 2 + 0.045, z], [0, 0, S2], [0.06, w * 1.25, 0.06], M.CLOTH); for (const s of [-1, 1]) { const on = (y, dx, dz) => { const c = [s * 0.05, y, f.cz * Math.max(0, (y - 1) / 0.43)], p = m.skinAt?.(c, [dx * s, 0, dz]) ?? [s * 0.115, y, f.cz + 0.1], l = Math.hypot(dx, dz); return [p[0] + s * dx / l * 0.006, y, p[2] + dz / l * 0.006]; }; m.tube('chest', color, [[s * 0.1, 1.44, f.cz - 0.12], [s * 0.11, f.ay + 0.078, f.cz], on(1.4, 0.5, 1), on(1.3, 0.6, 1), on(1.2, 1, 0.5), on(1.13, 1, -0.4)], 0.0165, { m: M.CLOTH, sides: 6 }); m.hard('chest', [0.036, 0.03, 0.012, 0.004], 0x16171a, on(1.27, 0.65, 1), [0, s * 0.5, 0], 1, M.PLASTIC, true); } }
export function strap(m, f, color, y = 1.3, r = 0.13) { m.hard('chest', plate(0, 6.283, 1, 18), color, [0, y, f.cz * 0.8], [0, 0, 0.02], [r * 1.2, 0.05, r * 0.98], [0, 0.6, 0.02, 0.4]); }
export function stripes(m, f, color, { ys = [1.18, 1.33], legs = true, arms = true, g = 1, glow = false } = {}) {
  const k = glow ? M.DIM : [0, 0, 0.45, 0.9]; for (const y of ys) m.hard(y < 1.12 ? 'spine' : 'chest', plate(0, 6.283, 1, 20), color, [0, y, f.cz * 0.8], 0, [0.158 * g, 0.03, 0.124 * g], k);
  for (const [n, s] of [['L', -1], ['R', 1]]) { if (arms) m.hard('fore' + n, plate(0, 6.283, 1, 10), color, f.side(f.el, s, 0.012, -0.12, 0.012), [0, 0, s * 0.1], [0.048 * g, 0.03, 0.05 * g], k); if (legs) m.hard('shin' + n, plate(0, 6.283, 1, 12), color, f.side(f.kn, s, 0.004, -0.14, -0.01), 0, [0.066 * g, 0.032, 0.068 * g], k); }
}

// --- Objets tenus : la poignée est dans la main, la pièce pointe vers l'avant (z) ou le bas ------------
const grip = (f, s = 1) => f.side(f.wr, s, 0, -0.075, 0.016);
export function axe(m, f, { s = 1, long = 0.85, head = 0xa8251c } = {}) { const b = s > 0 ? 'handR' : 'handL', [x, y, z] = grip(f, s); m.hard(b, 'cyl', 0x7a5a2e, [x, y, z + long * 0.22], [S2, 0, 0], [0.016, long, 0.02], [0, 0, 0.4, 0.1]); const e = z + long * 0.6; m.hard(b, [0.03, 0.09, 0.075, 0.008], head, [x, y, e], 0, 1, M.METAL); m.hard(b, 'shard', 0xc3c6c8, [x, y - 0.1, e], 0, [0.012, 0.13, 0.085], M.METAL); m.hard(b, 'cone', head, [x, y + 0.1, e], 0, [0.02, 0.13, 0.022], M.METAL); }
export function baton(m, f, { s = 1, color = 0x101113, long = 0.6 } = {}) { const b = s > 0 ? 'handR' : 'handL', [x, y, z] = grip(f, s); m.hard(b, 'cyl', color, [x, y, z + long * 0.3], [S2, 0, 0], [0.017, long, 0.017], M.PLASTIC); m.hard(b, 'cyl', color, [x, y - 0.07, z + 0.06], 0, [0.014, 0.13, 0.014], M.PLASTIC); }
export function wrench(m, f, { s = 1, color = 0x9a3a1e, long = 0.55 } = {}) { const b = s > 0 ? 'handR' : 'handL', [x, y, z] = grip(f, s); m.hard(b, [0.025, 0.042, long, 0.008], color, [x, y, z + long * 0.32], 0, 1, M.METAL); m.hard(b, [0.032, 0.12, 0.055, 0.008], 0x8d9096, [x, y + 0.02, z + long * 0.82], 0, 1, M.METAL); m.hard(b, [0.032, 0.045, 0.12, 0.008], 0x8d9096, [x, y + 0.065, z + long * 0.92], [0.2, 0, 0], 1, M.METAL); m.hard(b, [0.032, 0.04, 0.09, 0.008], 0x8d9096, [x, y - 0.02, z + long * 0.93], 0, 1, M.METAL); }
export function pickaxe(m, f, { s = 1, long = 0.8 } = {}) { const b = s > 0 ? 'handR' : 'handL', [x, y, z] = grip(f, s), e = z + long * 0.62; m.hard(b, 'cyl', 0x5f4426, [x, y, z + long * 0.24], [S2, 0, 0], [0.018, long, 0.02], [0, 0, 0.4, 0.1]); m.tube(b, 0x6d7075, [[x, y - 0.3, e - 0.09], [x, y - 0.14, e], [x, y + 0.14, e], [x, y + 0.3, e - 0.09]], u => 0.026 * (1 - Math.abs(u - 0.5) * 1.7), { m: M.IRON, sides: 5 }); }
// Panneau courbe porté devant le corps, sur son propre os : il tombe quand la plaque cède.
export function shield(m, f, { bone = 'shield', color = 0x1b2027, w = 0.62, h = 1.12, label = 0xcfd4d8, glass = 0x46606e, x = -0.12, y = 0.98, z = 0.42, bolts = false } = {}) {
  m.bone(bone, 'chest', x, y, f.cz + z); const c = plate(-0.52, 0.52, 1, 10), Z = f.cz + z - 0.6, k = (g, col, dy, dz, sx, sy, mat) => m.hard(bone, g, col, [x, y + dy, Z + dz], 0, [w * sx, h * sy, 0.6], mat);
  k(c, color, 0, 0, 1, 1, M.PLASTIC); k(c, glass, h * 0.27, 0.014, 0.86, 0.26, M.GLASS); k(c, label, -0.02, 0.014, 0.7, 0.1, [0, 0, 0.45, 0.3]); k(c, 0x0c0e11, h * 0.49, 0.016, 1.01, 0.04, M.RUBBER); k(c, 0x0c0e11, -h * 0.49, 0.016, 1.01, 0.04, M.RUBBER);
  for (const s of [-1, 1]) { m.hard(bone, [0.035, h, 0.035, 0.01], 0x0c0e11, [x + s * w * 0.497, y, Z + 0.52], 0, 1, M.RUBBER); if (bolts) for (let i = 0; i < 6; i++) m.hard(bone, 'bead', 0x77797c, [x + s * w * 0.42, y + (i / 5 - 0.5) * h * 0.86, Z + 0.555], 0, 0.02, M.METAL); }
}
export function chain(m, bones, pts, { r = 0.016, color = 0x6e6a64, n = 9 } = {}) { const c = new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p))), g = shell.get('link') ?? new T.TorusGeometry(1, 0.32, 5, 9); shell.set('link', g); const list = [bones].flat(); n = Math.max(n, Math.ceil(c.getLength() / (r * 2.05))); for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, p = c.getPoint(u), d = c.getTangent(u); m.hard(list[Math.min(list.length - 1, Math.floor(u * list.length))], g, color, [p.x, p.y, p.z], [Math.asin(-d.y), Math.atan2(d.x, d.z), i % 2 * S2], [r * 0.75, r * 0.75, r * 1.4], M.IRON); } }
export function cuff(m, f, part, color = 0x55524e, only = 'LR') { for (const [n, s] of [['L', -1], ['R', 1]]) { if (!only.includes(n)) continue; if (part === 'wrist') m.hard('fore' + n, 'pipe', color, f.side(f.wr, s, 0, 0.03, 0), [0, 0, s * 0.1], [0.036, 0.045, 0.036], M.METAL); else m.hard('shin' + n, 'pipe', color, f.side(f.an, s, 0, 0.08, 0), 0, [0.056, 0.05, 0.056], M.METAL); } }

// --- Excroissances -----------------------------------------------------------------------------
export function crystals(m, bone, [x, y, z], { n = 6, size = 0.16, color = 0x9fe8ff, dir = [0, 1, 0], spread = 0.7, seed = 4, mat = M.ICE, base = 0.05 } = {}) {
  const R = seeded(seed * 91 + 3), up = new T.Vector3(0, 1, 0), d = new T.Vector3(), q = new T.Quaternion(), e = new T.Euler();
  for (let i = 0; i < n; i++) { d.set(dir[0] + (R() - 0.5) * 2 * spread, dir[1] + (R() - 0.5) * 2 * spread, dir[2] + (R() - 0.5) * 2 * spread).normalize(); const l = size * (0.45 + R() * 0.85) * (i ? 1 : 1.35), w = l * (0.13 + R() * 0.07); e.setFromQuaternion(q.setFromUnitVectors(up, d)); const o = l * 0.4; m.hard(bone, 'shard', color, [x + d.x * o + (R() - 0.5) * base, y + d.y * o + (R() - 0.5) * base, z + d.z * o + (R() - 0.5) * base], [e.x, e.y, e.z], [w, l, w], mat); }
}
export function spikes(m, bone, list, color = 0xb7a986, w = 0.17) { const up = new T.Vector3(0, 1, 0), q = new T.Quaternion(), e = new T.Euler(); for (const [x, y, z, dx, dy, dz, l] of list) { const d = new T.Vector3(dx, dy, dz).normalize(); e.setFromQuaternion(q.setFromUnitVectors(up, d)); m.hard(bone, 'cone', color, [x + d.x * l * 0.42, y + d.y * l * 0.42, z + d.z * l * 0.42], [e.x, e.y, e.z], [l * w, l, l * w], M.BONE); } }
export function boils(m, bone, list, color, { mat = M.PULSE, base } = {}) { for (const [x, y, z, r] of list) { if (base !== undefined) { const l = Math.hypot(x, z - (list.z ?? 0)) || 1, d = [x / l, 0.15, z / l]; m.hard(bone, 'ball', base, [x, y, z], 0, r * 1.1, M.WET); m.hard(bone, 'ball', color, [x + d[0] * r * 0.42, y + d[1] * r * 0.42, z + d[2] * r * 0.42], 0, r * 0.8, mat); } else m.hard(bone, 'ball', color, [x, y, z], [x * 9, y * 7, 0], [r, r * 0.92, r], mat); } }
export function mushrooms(m, bone, list, { cap = 0xb0633a, stem = 0xcfc1a0, spot = 0xf0d890, glow = false } = {}) { for (const [x, y, z, r, tx = 0, tz = 0] of list) { const h = r * 1.3, ox = -Math.sin(tz) * h, oz = Math.sin(tx) * h, oy = Math.cos(tx) * Math.cos(tz) * h; m.hard(bone, 'cyl', stem, [x + ox * 0.4, y + oy * 0.4, z + oz * 0.4], [tx, 0, tz], [r * 0.24, h, r * 0.24], M.SKIN); m.hard(bone, 'dome', cap, [x + ox, y + oy * 0.85, z + oz], [tx, 0, tz], [r, r * 0.62, r], [0, 0, 0.12, 0.7]); for (let i = 0; i < 4; i++) { const a = i * 1.7 + x * 40, k = 0.62; m.hard(bone, 'bead', spot, [x + ox + Math.sin(a) * r * k, y + oy * 0.85 + r * 0.46, z + oz + Math.cos(a) * r * k], 0, r * 0.12, glow ? M.GLOW : M.SKIN, true); } } }
// Tentacule sur ses propres os (w<n>_<j>), animés par anim.js.
export function tentacle(m, id, parent, pts, r, color, { bones = 4, tip, m: mat = M.WET, claw = 0, suck = false, sides = 7 } = {}) {
  const c = new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p))), names = []; for (let j = 0; j < bones; j++) { const p = c.getPoint(j / bones), n = `w${id}_${j}`; m.bone(n, j ? names[j - 1] : parent, p.x, p.y, p.z); names.push(n); }
  m.tube(names, color, pts, u => r * (1 - u * 0.78), { m: mat, seg: bones * 4, sides, tip }); if (claw) { const p = c.getPoint(1), d = c.getTangent(1), e = new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d)); m.hard(names.at(-1), 'cone', 0xb7a986, [p.x + d.x * claw * 0.4, p.y + d.y * claw * 0.4, p.z + d.z * claw * 0.4], [e.x, e.y, e.z], [claw * 0.2, claw, claw * 0.2], M.BONE); }
  if (suck) for (let i = 2; i < bones * 3; i++) { const p = c.getPoint(i / bones / 3.2); m.hard(names[Math.min(bones - 1, Math.floor(i / 3.2))], 'bead', 0xc98f84, [p.x, p.y - r * 0.75 * (1 - i / bones / 4), p.z + r * 0.3], 0, r * 0.3, M.WET, true); }
  return names;
}
// Cage thoracique ouverte : la chair est creusée, les côtes traversent le vide.
export const cavity = (f, { y = 1.24, r = 0.085, color = 0x3a0a0a, x = 0 } = {}) => [Q('chest', color, [x, y, f.cz + 0.1], r, 0.015, { cut: true, gore: true, m: M.WET, w: 1.15 })];
export function ribcage(m, f, { n = 6, y0 = 1.12, dy = 0.045, w = 0.118, d = 0.112, color = 0xc4b48c, open = 0.16, only } = {}) { if (m.clean) return; for (let i = 0; i < n; i++) for (const s of only ? [only] : [-1, 1]) { const y = y0 + i * dy, k = Math.sin((i + 1.2) / (n + 1) * 2.6) * 0.25 + 0.8, z = f.cz * (0.4 + i / n * 0.6); m.tube('chest', color, [[s * 0.02, y + 0.035, z - d * 0.9], [s * w * k, y + 0.02, z - 0.02], [s * w * k * 0.9, y - 0.005, z + d * 0.55], [s * w * open * 1.6, y - 0.02, z + d * k * 1.02]], u => 0.0088 * (1.1 - u * 0.35), { m: M.BONE, sides: 5, seg: 8 }); } }
export function spine(m, f, { n = 8, y0 = 1.02, r = 0.02, color = 0xc4b48c, out = 0.05 } = {}) { for (let i = 0; i < n; i++) { const y = y0 + i * 0.052; m.hard(y < 1.15 ? 'spine' : 'chest', 'cone', color, [0, y, f.cz * (i / n) - 0.115 - out * 0.3], [-2.1, 0, 0], [r, out + 0.03, r * 0.8], M.BONE); } }
export function guts(m, bone, pts, { r = 0.02, color = 0x8a3238 } = {}) { if (m.clean) return; m.tube(bone, color, pts, u => r * (1 + 0.18 * Math.sin(u * 60)), { sides: 6, seg: pts.length * 7 }); }
export function cable(m, bones, pts, { r = 0.009, color = 0x141518, glow } = {}) { m.tube(bones, color, pts, r, { m: glow ? M.GLOW : M.RUBBER, sides: 5 }); }
export function rock(m, bone, list, color = 0x5d5850) { list.forEach(([x, y, z, r], i) => m.hard(bone, 'rock', color, [x, y, z], [i * 2.1, i * 1.3, i], [r, r * 0.8, r * 0.95], [0, 0, 0.3, 0])); }

// --- Posé sur la peau sculptée -------------------------------------------------------------------
// surf(from, dir, bones) rend le point de peau (m.skinAt chez l'humanoïde, hide chez les bêtes).
export const hide = m => { const all = m.patches.flatMap(p => p.parts); return (from, dir, bones) => skinPoint(all, from, dir, bones); };
const unit = a => { const l = Math.hypot(...a) || 1; return a.map(v => v / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
// Poils et plumes : chaque brin part de la peau, se couche vers lay et s'effile. list : { from, dir, bone, bones, lay, l, w, lift, c, fine }.
export function pelt(m, surf, list, { m: mat = [0, 0.6, 0, 0.12], blunt = 1, nv = 2, keel = 0, off = 0, tip } = {}) {
  for (const { from, dir, bone, bones, lay, l, w, lift = 0.2, c, fine } of list) {
    const p = surf(from, dir, bones ?? [bone]), N = unit(dir), k = lay[0] * N[0] + lay[1] * N[1] + lay[2] * N[2], L = unit(lay.map((v, i) => v - N[i] * k)), S = cross(N, L);
    m.sheet(c, keel ? 2 : 1, nv, (u, v) => { const x = (u - 0.5) * w * (1 - v ** blunt * 0.9), y = off - 0.003 + l * lift * v * (1.2 - v * 0.5) + (keel ? (0.5 - Math.abs(u - 0.5)) * w * keel : 0); return p.map((q, i) => q + L[i] * l * v + S[i] * x + N[i] * y); }, bone, { m: mat, fine, hem: tip });
  }
}
// Sangle ou bande qui épouse le corps : elle tourne autour de from, dans le plan de u et v, large de wide le long de across.
export function band(m, surf, { from, u, v, across, wide = 0.04, off = 0.005, bone, bones, color, a0 = 0, a1 = 6.283, n = 24, mat = M.LEATHER, tilt = 0, hem, fine }) {
  m.sheet(color, n, 1, (s, t) => { const a = a0 + (a1 - a0) * s, c = Math.cos(a), d = Math.sin(a), o = (t - 0.5) * wide + tilt * d, dir = u.map((q, i) => q * c + v[i] * d), p = surf(from.map((q, i) => q + across[i] * o), dir, bones ?? [bone]), N = unit(dir); return p.map((q, i) => q + N[i] * off); }, bone, { m: mat, hem, fine });
}
// Trait qui court sur la peau : couture, veine, racine, câble. pts : [from, dir] ; off peut varier.
export function vein(m, surf, bone, color, pts, r, { bones, off = 0.002, mat = M.WET, sides = 5, fine } = {}) { m.tube(bone, color, pts.map(([from, dir]) => { const p = surf(from, dir, bones ?? [bone].flat()), N = unit(dir); return p.map((q, i) => q + N[i] * off); }), r, { m: mat, sides, fine }); }
// Cloque posée sur la peau : dôme aplati, pointe claire, collet enflammé. Tailles et places irrégulières à la charge de la fiche.
export function blister(m, surf, list, { skin, pus, mat = [0.05, 0, 0, 0.85], cell = 0.0125 } = {}) {
  m.flesh(cell, list.flatMap(([bone, from, dir, r, bones]) => { const p = surf(from, dir, bones ?? [bone]), N = unit(dir), at = k => p.map((q, i) => q + N[i] * r * k); return [Q(bone, skin, at(-0.35), r * 1.25, r * 0.5), Q(bone, pus, at(0.05), r * 0.86, r * 0.22, { m: mat })]; }), { soft: 70 });
}
// Lambeaux qui pendent de la peau : list = [from, dir, longueur, largeur, couleur].
export function rags(m, surf, bone, list, { bones, hem, seed = 3, mat = M.CLOTH } = {}) {
  const R = seeded(seed * 83 + 7); for (const [from, dir, l, w, c] of list) { const p = surf(from, dir, bones ?? [bone].flat()), N = unit([dir[0], 0, dir[2] || 1e-3]), ph = R() * 6, tw = (R() - 0.5) * 0.06; m.sheet(c, 2, 5, (u, t) => { const x = (u - 0.5) * w * (1 - t * (0.35 + 0.3 * Math.sin(u * 9 + ph) ** 2)), o = 0.008 + t * 0.03 + Math.sin(t * 5 + ph) * 0.01 * t; return [p[0] + N[0] * o + x * N[2] + tw * t, p[1] - l * t * (0.86 + 0.14 * Math.sin(u * 7 + ph)), p[2] + N[2] * o - x * N[0]]; }, [bone].flat()[0], { m: mat, hem }); }
}
// Usure d'un bouclier : griffures, vitre étoilée, grille soudée, chocs, coulures. at(u, v) rend un point de la face, u et v de -1 à 1.
export function battered(m, f, { bone = 'shield', w = 0.62, h = 1.12, x = -0.12, y = 0.98, z = 0.42, seed = 5, grid = true } = {}) {
  const R = seeded(seed * 59 + 3), Z = f.cz + z - 0.6, at = (u, v, o = 0) => { const a = Math.asin(Math.max(-0.99, Math.min(0.99, u * 0.497))); return [x + Math.sin(a) * w * (1 + o), y + v * h / 2, Z + 0.605 * Math.cos(a) + o + 0.012]; };
  for (let k = 0; k < 4; k++) { const u = -0.7 + R() * 1.1, v = -0.65 + R() * 0.9, l = 0.3 + R() * 0.35, q = 0.25 + R() * 0.5; for (let i = 0; i < 4; i++) m.tube(bone, i % 2 ? 0x8b9198 : 0xa8adb2, [0, 0.5, 1].map(t => at(u + i * 0.075 + t * q * 0.5, v - t * l + i * 0.03 * (i % 2), 0.002)), t => 0.0036 * Math.sin(0.25 + t * 2.7), { m: M.METAL, sides: 4, fine: i > 1 }); }
  const cu = -0.25 + R() * 0.5, cv = 0.5; for (let i = 0; i < 9; i++) { const a = i * 0.7 + R() * 0.4, l = 0.12 + R() * 0.2, b = a + (R() - 0.5) * 0.6; m.tube(bone, 0xc8d4da, [at(cu, cv, 0.006), at(cu + Math.cos(a) * l * 0.55, cv + Math.sin(a) * l * 0.32, 0.006), at(cu + Math.cos(b) * l * 1.25, cv + Math.sin(b) * l * 0.6, 0.006)], t => 0.0026 * (1.15 - t), { m: M.GLASS, sides: 3, fine: i > 4 }); }
  if (grid) { for (let i = 0; i < 6; i++) { const u = -0.75 + i * 0.3; m.tube(bone, 0x3d4247, [at(u, 0.3, 0.02), at(u, 0.52, 0.03), at(u, 0.78, 0.02)], 0.0075, { m: M.IRON, sides: 5 }); } for (const v of [0.4, 0.66]) m.tube(bone, 0x3d4247, [-0.84, -0.4, 0, 0.4, 0.84].map(u => at(u, v, 0.034)), 0.0065, { m: M.IRON, sides: 5 }); }
  for (let i = 0; i < 7; i++) { const u = -0.8 + R() * 1.6, v = -0.85 + R() * 1.05, r = 0.012 + R() * 0.02; m.hard(bone, 'ball', 0x0e1013, at(u, v, 0), 0, [r, r, 0.006], M.RUBBER, true); m.hard(bone, new T.TorusGeometry(1, 0.2, 5, 12), 0x7f868c, at(u, v, 0.003), 0, r * 1.05, M.METAL, true); }
  for (let i = 0; i < 9; i++) { const u = -0.9 + R() * 1.8, v = -0.95 + R() * 0.12, l = 0.12 + R() * 0.3; m.sheet([0x3a3228, 0x4a4032][i % 2], 1, 4, (p, t) => at(u + (p - 0.5) * 0.1 * (1 - t * 0.8), v + l * t, 0.003), bone, { m: [0, 0.5, 0.1, 0.05], fine: i > 5 }); }
}
