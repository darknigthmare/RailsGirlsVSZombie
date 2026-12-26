// Armures de la collection Legends : vraies plaques posées à distance du corps. Un plastron est une seule pièce rigide à arête centrale, jamais un moulage ; chaque plaque a son filet, ses rivets, et du cuir dessous.
import { MAT } from './shader.js';
import { armPoint, skinAt, UPPER, WRIST } from './body.js';
import { nearest, toePoint } from './tailor.js';
import * as F from './forms.js';

const { band, grid: raw, sph, torus, tube, onArm, onSide, hull, around, footBind, smooth, face, box, merge, move } = F, PI = Math.PI, S2 = [-1, 1];
// Plaque toujours tournée vers l'extérieur : out(p) donne le dehors.
const grid = (r, c, f, { out = p => [p[0], 0, p[2]], flip, ...k } = {}) => { let g = raw(r, c, f, k), d = 0; for (let i = 0; i < g.pos.length; i += 3) { const n = out([g.pos[i], g.pos[i + 1], g.pos[i + 2]]); d += g.nor[i] * n[0] + g.nor[i + 1] * n[1] + g.nor[i + 2] * n[2]; } return d < 0 ? raw(r, c, f, { ...k, flip: true }) : g; };
const glow = { slot: 5, mat: MAT.lumiere }, noir = { slot: 7, mat: MAT.cuir };
const o = (a, slot = 3) => ({ slot: a.slot ?? slot, mat: a.mat ?? MAT.metal, pat: a.pat, trim: a.trim ?? 3, tw: 0.0045 }), edge = a => ({ slot: a.trim ?? 3, mat: MAT.metal });
const keel = (a, w) => Math.exp(-Math.abs(a) / w), bend = a => Math.abs(Math.atan2(Math.sin(a), Math.cos(a)));
// Une plaque rigide s'élargit avec la morphologie de la peau qu'elle couvre, mais ne bouge qu'avec l'os qui la porte.
const warp = (x, y, z) => { const [p, k] = nearest(x, y, z); return [0, 1, 2, 3].map(c => [p.si[k * 4 + c], p.sw[k * 4 + c]]); };
const RIVET = sph(1, 6, 4), rivet = (p, n, r = 0.0044) => move(RIVET, p, face(n), [r, r, r * 0.6]);
const rivets = (t, list, op) => t.add(merge(list), op);
// Filet roulé sur le bord d'une plaque : il cache la tranche et accroche la lumière.
const rim = (t, pts, op, { w = 0.0038, h = 0.0032, closed = false, seg = 24, out } = {}) => t.add(band(pts, w, h, { closed, seg, sides: 5, ...(out ? { out } : {}) }), op);
const strap = (t, pts, op, seg = 20) => t.add(band(pts, 0.0085, 0.0024, { closed: true, seg, sides: 4 }), { ...noir, ...op });
const arc = (t, pts, op) => t.add(band(pts, 0.0085, 0.0026, { seg: 16, sides: 4 }), { ...noir, ...op }); // sangle ouverte : elle tient la plaque par ses deux bords
const boucle = (p, n, up) => move(torus(0.0088, 0.002, 4, 4), p, face(n, up).multiply(face([0, 0, 1], [1, 1, 0])), [1, 1, 1]);

// Rayon d'une cuirasse : l'enveloppe du torse, tendue aussi dans la hauteur, sans creux ni bosse.
const HULLS = new Map();
function tight(a, lo, hi) {
  const key = `${a.toFixed(3)}|${lo}|${hi}`; let f = HULLS.get(key); if (f) return f; const N = 16, Y = [], R = []; for (let i = 0; i <= N; i++) { Y.push(lo + (hi - lo) * i / N); R.push(hull(Y[i], a)); }
  const c = [0]; for (let i = 1; i <= N; i++) { while (c.length > 1) { const p = c[c.length - 2], q = c[c.length - 1]; if ((R[q] - R[p]) * (Y[i] - Y[p]) <= (R[i] - R[p]) * (Y[q] - Y[p])) c.pop(); else break; } c.push(i); }
  f = y => { let i = 0; while (i < c.length - 2 && Y[c[i + 1]] < y) i++; const p = c[i], q = c[i + 1], k = Math.min(1, Math.max(0, (y - Y[p]) / (Y[q] - Y[p]))); return R[p] + (R[q] - R[p]) * k; }; HULLS.set(key, f); return f;
}
const topY = (x, z) => { let y = 1.46; while (y > 1.3 && skinAt(x, y, z) > 0) y -= 0.002; return y; };
const trunk = (x, y) => { const k = smooth(1.06, 1.16, y); return [['chest', k], ['spine', 1 - k]]; }, waist = (x, y) => { const k = smooth(1.0, 1.13, y); return [['spine', k], ['hips', 1 - k]]; };

export const ARMURE = {
  // Plastron d'une pièce, dossière, placard riveté à la taille, bretelles et sangles de cuir. lames : tassette articulée ; gorget : col d'acier ; noyau, neon.
  cuirasse(t, a) {
    const op = o(a), ed = edge(a), off = a.k.off ?? 0.013, low = a.k.low ?? 1.135, KE = a.k.arete ?? 0.013, Yt = b => 1.352 + 0.017 * smooth(0, 0.9, b), Yl = b => low - 0.022 * keel(b, 0.25);
    const plate = (c, more, lo, hi, amax) => (u, v) => { const w = v * 2 - 1, am = amax(u), d = w * am, b = Math.abs(d), y = lo(b) + (hi(b) - lo(b)) * u, an = c + d, r = tight(an, low - 0.03, 1.372)(y) + off + more + (c ? -0.004 * keel(d, 0.3) : KE * keel(d, 0.16) * smooth(1.05, 0.72, u)); return [Math.sin(an) * r, y, Math.cos(an) * r - 0.008]; };
    const wide = lo => u => 1.5 - 0.5 * smooth(0.28, 0.72, (low + (1.37 - low) * u - lo) / (1.37 - lo)), full = wide(low), low2 = () => 1.5, opt = { ...op, bind: trunk, warp }, E = (w, h) => (u, v) => Math.min(Math.min(u, 1 - u) * h, Math.min(v, 1 - v) * w) + 0.0006;
    for (const c of [0, PI]) {
      const f = plate(c, 0, Yl, Yt, full), R = 12, C = c ? 14 : 24; t.add(grid(R, C, f, { edge: E(0.34, 0.22), uv: (u, v) => [(v - 0.5) * 0.34, 1.1 + u * 0.22] }), opt);
      const P = []; for (let i = 0; i <= 10; i++) P.push(f(i / 10, 0)); for (let i = 1; i <= 10; i++) P.push(f(1, i / 10)); for (let i = 9; i >= 0; i--) P.push(f(i / 10, 1)); for (let i = 9; i > 0; i--) P.push(f(0, i / 10)); rim(t, P, { ...ed, bind: trunk, warp }, { closed: true, seg: 56, w: 0.0044 });
      if (!c) { // Placard : seconde plaque en pointe, par-dessus.
        const g = plate(0, 0.0055, Yl, b => low + 0.052 + 0.062 * Math.max(0, 1 - b / 1.25), low2); t.add(grid(5, 24, g, { edge: E(0.34, 0.08), uv: (u, v) => [(v - 0.5) * 0.34, 1.3 + u * 0.07] }), { ...opt, slot: a.k.p2 ?? op.slot }); const Q = Array.from({ length: 21 }, (_, i) => g(1, i / 20)); rim(t, Q, { ...ed, bind: trunk, warp }, { seg: 28 }); rivets(t, [0.09, 0.2, 0.31, 0.42, 0.58, 0.69, 0.8, 0.91].map(v => { const p = g(0.8, v); return rivet(p, [p[0], 0, p[2] + 0.008]); }), { ...ed, bind: trunk, warp });
        if (a.f.has('noyau')) { const p = f(0.72, 0.5), n = [0, 0.16, 1]; t.add(merge([move(torus(0.027, 0.0065, 6, 20), p, face(n)), move(torus(0.037, 0.0022, 4, 20), p, face(n))]), { ...ed, bind: 'chest', warp }); t.add(sph(0.023, 14, 8), { at: p, rot: face(n), scale: [1, 1, 0.45], ...glow, bind: 'chest', warp }); }
        if (a.f.has('neon')) for (const s of S2) t.add(tube([0.62, 0.7, 0.8, 0.9].map((v, i) => { const p = f([0.86, 0.72, 0.62, 0.66][i], s > 0 ? v : 1 - v); return [p[0] * 1.02, p[1], p[2] * 1.02 + 0.002]; }), 0.0026, { seg: 12 }), { ...glow, bind: 'chest', warp });
        rivets(t, [0.3, 0.5, 0.94].flatMap(u => [0.035, 0.965].map(v => { const p = f(u, v); return rivet(p, [p[0], 0, p[2]]); })), { ...ed, bind: trunk, warp });
      }
      for (const s of S2) { const v = s > 0 ? 0.86 : 0.14; if (!c) { const p = f(0.995, v), q = plate(PI, 0, Yl, Yt, full)(0.995, 1 - v), m = z => { const x = s * 0.092; return [x, topY(0.092, z) + 0.0135, z]; }; t.add(band([p, m(0.012), m(-0.028), q], 0.0125, 0.0032, { seg: 14, sides: 5, out: x => [x[0] * 0.2, 1, x[2] * 2] }), { ...noir, bind: 'clav' + (s > 0 ? 'L' : 'R') }); } }
    }
    // Corps et combinaison disparaissent sous la plaque : rien ne la traverse, quelle que soit la morphologie.
    t.veil(q => q.y > low + 0.012 && q.y < 1.325 && q.arm < -0.02 && (() => { const b = bend(Math.atan2(q.x, q.z + 0.008)), am = 1.5 - 0.5 * smooth(1.2, 1.3, q.y) - 0.1; return Math.min(b, PI - b) < am; })());
    if (a.f.has('lames')) for (let i = 0; i < 3; i++) { const y0 = low + 0.012 - i * 0.047, f = (u, v) => { const an = v * 2 * PI, y = y0 - u * 0.062 - 0.012 * keel(bend(an), 0.35), p = around(Math.max(0.96, y), an, 0.0115 + i * 0.0014 + 0.007 * u + 0.005 * keel(bend(an), 0.12)); return [p[0], y, p[2]]; }; t.add(grid(3, 36, f, { closed: true, edge: u => (1 - u) * 0.06 + 0.0006, uv: (u, v) => [(v - 0.5) * 0.7, u * 0.062] }), { ...op, bind: waist, layer: 1, tw: 0.0055 }); rivets(t, [0.13, 0.25, 0.75, 0.87].map(v => { const p = f(0.72, v); return rivet(p, [p[0], 0, p[2]], 0.0036); }), { ...ed, bind: waist }); }
    if (a.f.has('gorget')) for (let i = 0; i < 2; i++) { const f = (u, v) => { const an = v * 2 * PI, c = Math.cos(an), s = Math.sin(an), k = 0.054 + 0.03 * (1 - u) + (1 - i) * 0.007, y = 1.375 + i * 0.022 + u * 0.03 + 0.03 * s * s * (1 - u) * (1 - i * 0.5) - 0.02 * Math.max(0, c) * (1 - u * 0.4); return [s * k * 1.1, y, c * k - 0.014]; }; t.add(grid(3, 28, f, { closed: true, edge: u => u * 0 + Math.min(u, 1 - u) * 0.03 + 0.0006, uv: (u, v) => [(v - 0.5) * 0.4, u * 0.03] }), { ...op, bind: (x, y) => [['neck', smooth(1.385, 1.44, y) * 0.55], ['chest', 1 - smooth(1.385, 1.44, y) * 0.55]] }); if (i) rim(t, Array.from({ length: 16 }, (_, j) => f(1, j / 16)), { ...ed, bind: 'neck' }, { closed: true, seg: 28 }); }
  },
  // Épaulières à lames : chaque lame a son filet et ses rivets. garde : lame dressée qui protège le cou.
  epaules(t, a) {
    t.flags.epaules = 0.042; const op = o(a), ed = edge(a), n = a.k.n ?? 3, k = a.k.r ?? 1, sides = a.f.has('gauche') ? [1] : a.f.has('droite') ? [-1] : S2;
    for (const s of sides) { const L = s > 0 ? 'L' : 'R', bind = i => [['arm' + L, i ? 0.7 : 0.4], ['clav' + L, i ? 0.3 : 0.6]], riv = [];
      for (let i = 0; i < n; i++) {
        const f = (u, v) => { const an = (v - 0.5) * 3.4, e = (i ? 0.62 : 0.08) + u * (i ? 0.74 : 1.24 - n * 0.02), R = (0.074 - i * 0.0045) * k, cu = -0.022 + i * 0.036 * k, r = Math.sin(e) * R + 0.004 * keel(an, 0.2) * u, p = armPoint(cu + 0.028 - Math.cos(e) * 0.054 * k + (i ? 0.012 : 0), r * Math.cos(an) + 0.005, r * Math.sin(an) * 1.02, 1); return [p[0] * s, p[1] + 0.004, p[2]]; };
        t.add(grid(i ? 3 : 6, 14, f, { edge: (u, v) => Math.min(1 - u, v + 0.01, 1.01 - v) * 0.09 + 0.0006, out: p => [p[0] - armPoint(0.03, 0, 0, s)[0], p[1] - armPoint(0.03, 0, 0, s)[1], p[2]], uv: (u, v) => [(v - 0.5) * 0.2, u * 0.09] }), { ...op, slot: i % 2 && a.k.p2 !== undefined ? a.k.p2 : op.slot, bind: () => bind(i) }); const c = armPoint(0.02, 0, 0, s);
        rim(t, Array.from({ length: 13 }, (_, j) => f(1, j / 12)), { ...ed, bind: () => bind(i) }, { seg: 16, out: p => [p[0] - c[0], p[1] - c[1], p[2] - c[2]] }); for (const v of [0.16, 0.84]) { const p = f(0.8, v); riv.push([i, rivet(p, [p[0] - c[0], p[1] - c[1], p[2] - c[2]])]); }
      }
      for (const [i, g] of riv) t.add(g, { ...ed, bind: () => bind(i) });
      if (a.f.has('garde')) { const f = (u, v) => { const w = (v - 0.5) * 2, b = armPoint(-0.028, 0.052 * k, w * 0.052, 1); return [(b[0] - 0.012 * u) * s, b[1] + u * 0.05 * (1 - 0.45 * w * w), b[2]]; }; t.add(grid(4, 10, f, { edge: (u, v) => Math.min(1 - u, v, 1 - v) * 0.05 + 0.0006, out: () => [s, 0, 0] }), { ...op, bind: 'clav' + L }); rim(t, Array.from({ length: 11 }, (_, j) => f(1, j / 10)), { ...ed, bind: 'clav' + L }, { seg: 14, out: [s, 0, 0] }); }
    }
  },
  // Gantelets articulés : canon évasé à arête, cubitière, sangles, lames du dos de la main et phalanges.
  canons(t, a) {
    const op = o(a), ed = edge(a), u0 = UPPER + 0.05, u1 = WRIST - 0.004, f = (u, v) => { const an = v * 2 * PI, U = u0 + (u1 - u0) * u, b = bend(an); return onArm(U, an, 0.0105 + 0.014 * (1 - u) ** 3 + 0.004 * smooth(0.85, 1, u) + 0.006 * keel(b, 0.2), 1).p; }, opt = { both: true, bind: 'fore' };
    t.add(grid(8, 18, f, { closed: true, edge: u => Math.min(u, 1 - u) * 0.2 + 0.0006, uv: (u, v) => [((v + 0.5) % 1 - 0.5) * 0.24, u * 0.2], out: p => [p[0] - armPoint(0.4)[0], p[1] - armPoint(0.4)[1], p[2] - armPoint(0.4)[2]] }), { ...op, ...opt });
    const axis = U => { const p = armPoint(U); return q => [q[0] - p[0], q[1] - p[1], q[2] - p[2]]; }; for (const u of [0, 1]) rim(t, Array.from({ length: 14 }, (_, j) => f(u, j / 14)), { ...ed, ...opt }, { closed: true, seg: 22, w: 0.0042, h: 0.0036, out: axis(u0 + (u1 - u0) * u) });
    const bk = []; for (const u of [0.42, 0.72]) { strap(t, Array.from({ length: 12 }, (_, j) => { const p = f(u, j / 12), c = armPoint(u0 + (u1 - u0) * u); return p.map((q, k) => q + (q - c[k]) * 0.05); }), { ...opt }, 18); const p = f(u, 0.3), c = armPoint(u0 + (u1 - u0) * u), n = p.map((q, k) => q - c[k]); bk.push(boucle(p.map((q, k) => q + n[k] * 0.12), n, [0.66, -0.75, 0])); } t.add(merge(bk), { ...ed, ...opt });
    const g = (u, v) => { const x = u * 2 - 1, w = v * 2 - 1; return onArm(UPPER + 0.004 + x * 0.05 * (1 - 0.25 * w * w), w * 1.35, 0.0125 + 0.013 * Math.max(0, 1 - x * x - w * w * 0.6), 1).p; }, el = { both: true, bind: 'foreH' }; t.add(grid(6, 10, g, { edge: (u, v) => Math.min(u, 1 - u, v, 1 - v) * 0.09 + 0.0006, out: () => [0.75, 0.66, 0], uv: (u, v) => [(v - 0.5) * 0.1, u * 0.09] }), { ...op, ...el }); { const p = g(0.5, 0.5), c = armPoint(UPPER), n = p.map((q, k) => q - c[k]); t.add(merge([rivet(p, n, 0.009), move(torus(0.013, 0.0024, 4, 14), p, face(n))]), { ...ed, ...el }); }
    for (let i = 0; i < 3; i++) t.add(grid(2, 8, (u, v) => { const w = (v - 0.5) * 2; return armPoint(WRIST + 0.004 + i * 0.023 + u * 0.028, 0.0232 + 0.0062 * (1 - w * w) - i * 0.0006 + u * 0.002 + 0.002 * keel(w, 0.25), w * (0.0285 + i * 0.0018), 1); }, { edge: (u, v) => Math.min(1 - u, v, 1 - v) * 0.03 + 0.0006, out: () => [0.75, 0.66, 0] }), { ...op, tw: 0.003, both: true, bind: 'hand' }); rivets(t, [-0.75, -0.25, 0.25, 0.75].map(w => rivet(armPoint(WRIST + 0.079, 0.0235, w * 0.032), [0.75, 0.66, 0], 0.0062)), { ...ed, both: true, bind: 'hand' });
    if (a.f.has('neon')) t.add(tube([0.12, 0.4, 0.65, 0.92].map(u => { const p = f(u, 0), c = armPoint(u0 + (u1 - u0) * u); return p.map((q, k) => q + (q - c[k]) * 0.035); }), 0.0026, { seg: 8 }), { ...glow, ...opt });
  },
  // Jambières : grève à arête, genouillère, sangles, et solerets à lames sur le pied. nu : sans soleret ; pied : solerets seuls, sous une jupe étroite.
  greves(t, a) {
    if (!a.f.has('pied')) ARMURE.greve(t, a); const op = o(a);
    if (!a.f.has('nu')) for (const s of S2) { const b = footBind(s > 0 ? 'L' : 'R'); for (let i = 0; i < 4; i++) t.add(grid(2, 10, (u, v) => toePoint(0.066 + i * 0.021 + u * 0.027, (0.06 + v * 0.88) * PI, 0.0155 - i * 0.0006 + u * 0.003, s), { edge: (u, v) => Math.min(1 - u, v, 1 - v) * 0.03 + 0.0006, out: () => [0, 1, 0] }), { ...op, tw: 0.003, bind: b }); }
  },
  greve(t, a) {
    const op = o(a), ed = edge(a), y0 = 0.128, top = b => 0.418 + 0.034 * keel(b, 0.45), f = (u, v) => { const an = (v - 0.5) * 4.3, b = Math.abs(an), y = y0 + 0.014 * smooth(0.4, 0, b) + (top(b) - y0) * u; return onSide(Math.min(y, 0.46), an, 0.0195 + 0.006 * (u ** 4) + 0.008 * keel(b, 0.17), 1).p; }, opt = { both: true, bind: 'shin' };
    t.add(grid(12, 18, f, { edge: (u, v) => Math.min(Math.min(u, 1 - u) * 0.3, Math.min(v, 1 - v) * 0.22) + 0.0006, out: p => [p[0] - 0.08, 0, p[2]], uv: (u, v) => [(v - 0.5) * 0.24, u * 0.3] }), { ...op, ...opt });
    const leg = p => [p[0] - 0.08, 0, p[2]], P = []; for (let i = 0; i <= 8; i++) P.push(f(i / 8, 0)); for (let i = 1; i <= 12; i++) P.push(f(1, i / 12)); for (let i = 7; i >= 0; i--) P.push(f(i / 8, 1)); for (let i = 11; i > 0; i--) P.push(f(0, i / 12)); rim(t, P, { ...ed, ...opt }, { closed: true, seg: 52, out: leg }); const bk = [];
    for (const y of [0.2, 0.34]) { arc(t, Array.from({ length: 9 }, (_, j) => onSide(y, 1.98 + j / 8 * 2.32, 0.0215, 1).p), opt); const q = onSide(y, 2.02, 0.027, 1); bk.push(boucle(q.p, q.n)); } t.add(merge(bk), { ...ed, ...opt }); rivets(t, [0.3, 0.55, 0.8].flatMap(u => [0.1, 0.9].map(v => { const p = f(u, v); return rivet(p, leg(p)); })), { ...ed, ...opt });
    const g = (u, v) => { const x = u * 2 - 1, w = v * 2 - 1; return onSide(0.492 + x * 0.052 * (1 - 0.3 * w * w), w * 1.25, 0.0165 + 0.013 * Math.max(0, 1 - x * x - w * w * 0.5) + 0.005 * keel(w, 0.14) * (1 - x * x), 1).p; }; t.add(grid(6, 12, g, { edge: (u, v) => Math.min(u, 1 - u, v, 1 - v) * 0.1 + 0.0006, uv: (u, v) => [(v - 0.5) * 0.12, u * 0.1] }), { ...op, both: true, bind: 'shinH' }); { const q = onSide(0.492, 1.45, 0.018, 1); t.add(merge([rivet(q.p, q.n, 0.012), move(torus(0.0165, 0.0026, 4, 14), q.p, face(q.n))]), { ...ed, both: true, bind: 'shinH' }); }
    if (a.f.has('neon')) t.add(tube([0.12, 0.4, 0.65, 0.92].map(u => { const p = f(u, 0.5); return [p[0], p[1], p[2] + 0.002]; }), 0.0026, { seg: 8 }), { ...glow, ...opt });
  },
  // Cuissards : plaque avant en pointe et deux sangles.
  cuisses(t, a) {
    const op = o(a), ed = edge(a), f = (u, v) => { const an = 0.28 + (v - 0.5) * 2.7, b = Math.abs(v - 0.5) * 2; return onSide(0.572 + 0.018 * b + u * (0.165 + 0.035 * (1 - b)), an, 0.0165 + 0.006 * u ** 3 + 0.006 * keel(an - 0.28, 0.16), 1).p; }, opt = { both: true, bind: 'leg' }, leg = p => [p[0] - 0.08, 0, p[2]];
    t.add(grid(7, 16, f, { edge: (u, v) => Math.min(Math.min(u, 1 - u) * 0.18, Math.min(v, 1 - v) * 0.2) + 0.0006, out: p => [p[0] - 0.08, 0, p[2]], uv: (u, v) => [(v - 0.5) * 0.2, u * 0.18] }), { ...op, ...opt }); const P = []; for (let i = 0; i <= 5; i++) P.push(f(i / 5, 0)); for (let i = 1; i <= 10; i++) P.push(f(1, i / 10)); for (let i = 4; i >= 0; i--) P.push(f(i / 5, 1)); for (let i = 9; i > 0; i--) P.push(f(0, i / 10)); rim(t, P, { ...ed, ...opt }, { closed: true, seg: 40, out: leg });
    for (const y of [0.625, 0.69]) arc(t, Array.from({ length: 9 }, (_, j) => onSide(y, 1.45 + j / 8 * 3.93, 0.0195, 1).p), opt); rivets(t, [0.2, 0.75].flatMap(u => [0.08, 0.92].map(v => { const p = f(u, v); return rivet(p, leg(p)); })), { ...ed, ...opt });
  }
};
