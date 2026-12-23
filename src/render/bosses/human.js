// Corps humanoïdes des boss : anatomie complète en unités « 1,80 m », puis jeu d'acteur commun à toutes les familles de gestes.
import { p } from './body.js';
import { cone, sphere, teeth, cloth, box, dome, ring, cyl } from './geo.js';
import { clamp, ease, mix } from './actor.js';

const DARK = p(0x0a0606, 'gland', { r: 0.3 }), MOUTH = p(0x3a0a0a, 'gland'), TOOTH = p(0xb9a67c, 'bone');

// o : m masse, sh épaules, hip, arm longueur, hunch, belly, head rayon ; peintures skin, top, arms, fore, legs, boots, hands ; face(b, H) remplace la tête.
export function human(b, o = {}) {
  const { m = 1, sh = 0.2, hip = 0.1, arm = 1, hunch = 0, belly = 0, head = 0.1, cell = 0.0125, skin = p(0x77694f), waist = 1, leg = 1, claws = 0, fist = true, noise, hand = 1, ribs = false, headless = false } = o;
  const top = o.top ?? skin, arms = o.arms ?? top, fore = o.fore ?? skin, hands = o.hands ?? skin, legs = o.legs ?? p(0x24262c, 'cloth'), boots = o.boots ?? p(0x121113, 'leather'), z = hunch, s = b.s = b.h / 1.8;
  const A = 1.43 - hunch * 0.12, H = { y: 1.62 - hunch * 0.28, z: z * 1.15, r: head }; b.H = H; b.A = A;
  const el = [sh + 0.085 * arm, A - 0.29 * arm, z * 0.45 - 0.01], wr = [sh + 0.13 * arm, A - 0.56 * arm, z * 0.45 + 0.04]; b.arm = { el, wr };
  b.bone('root', null, 0, 0, 0).bone('hips', 'root', 0, 0.94, 0).bone('spine', 'hips', 0, 1.07, 0).bone('chest', 'spine', 0, 1.24, z * 0.3).bone('neck', 'chest', 0, A + 0.05, z * 0.7).bone('head', 'neck', 0, H.y - 0.06, H.z - 0.02).bone('jaw', 'head', 0, H.y - 0.01, H.z + 0.005);
  b.sym((k, n) => {
    b.bone('arm' + n, 'chest', k * sh, A, z * 0.45).bone('fore' + n, 'arm' + n, k * el[0], el[1], el[2]).bone('hand' + n, 'fore' + n, k * wr[0], wr[1], wr[2]);
    b.bone('leg' + n, 'hips', k * hip, 0.92, 0).bone('shin' + n, 'leg' + n, k * (hip + 0.012), 0.5, 0.02).bone('foot' + n, 'shin' + n, k * (hip + 0.018), 0.09, -0.02);
  });
  b.layer(cell, { k: 0.045, noise });
  // Tronc.
  b.f('hips', legs, [-hip * 0.6, 0.94, 0], [hip * 0.6, 0.94, 0], 0.105 * m * waist, undefined, { e: [1, 0.95, 0.85] }).f('spine', top, [0, 0.98, belly * 0.35], [0, 1.14, z * 0.15 + belly * 0.3], (0.1 * waist + belly * 0.75) * m, (0.105 * waist + belly * 0.55) * m, { e: [1.08, 1, 0.86], k: 0.08 });
  b.ball('chest', top, [0, 1.29, z * 0.32], 0.155 * m, { e: [1.12 * Math.sqrt(sh / 0.2), 1.05, 0.8], k: 0.07 });
  b.sym((k, n) => {
    b.f('chest', top, [k * 0.035, 1.345, z * 0.4 + 0.085 * m], [k * sh * 0.62, 1.36, z * 0.4 + 0.07 * m], 0.056 * m, 0.05 * m, { e: [1, 1.1, 0.72], k: 0.03 });
    b.f('chest', top, [k * sh * 0.72, 1.36, z * 0.3 - 0.03], [k * 0.085 * m, 1.1, z * 0.15 - 0.03], 0.064 * m, 0.035 * m, { k: 0.05 }).f('chest', top, [k * 0.03, A + 0.08, z * 0.65 - 0.02], [k * sh * 0.86, A + 0.02, z * 0.45 - 0.02], 0.047 * m, 0.05 * m, { k: 0.05 }).f('chest', top, [k * 0.05, 1.42, z * 0.3 - 0.09 * m], [k * 0.05, 1.2, z * 0.1 - 0.08 * m], 0.06 * m, 0.045 * m);
    for (let i = 0; i < 3; i++) { if (belly < 0.05) b.ball(i ? 'spine' : 'chest', top, [k * 0.034 * m, 1.2 - i * 0.068, z * 0.25 + (0.105 - i * 0.004) * m * (waist * 0.5 + 0.5)], 0.034 * m, { e: [1, 0.85, 0.6], k: 0.022 }); b.f('chest', top, [k * 0.1 * m, 1.2 - i * 0.04 + 0.05, z * 0.25 + 0.05], [k * 0.13 * m, 1.24 - i * 0.04 + 0.05, z * 0.25 - 0.01], 0.022 * m, 0.02 * m, { k: 0.02 }); }
    if (ribs) for (let i = 0; i < 4; i++) b.f('chest', top, [k * 0.03, 1.22 + i * 0.045, z * 0.35 + 0.115 * m], [k * 0.13 * m, 1.25 + i * 0.045, z * 0.3 + 0.03], 0.015, 0.013, { k: 0.012 });
    b.f('chest', top, [k * 0.03, A + 0.005, z * 0.5 + 0.075 * m], [k * sh * 0.85, A + 0.02, z * 0.45 + 0.03], 0.014 * m, 0.016 * m, { k: 0.022 }).f('spine', top, [k * 0.115 * m * waist, 1.15, z * 0.2 + 0.01], [k * 0.105 * m * waist, 1.0, 0.02], 0.036 * m, 0.045 * m, { k: 0.03 });
    b.f('arm' + n, arms, [k * (el[0] - 0.012), el[1] + 0.075, el[2] + 0.026], [k * el[0], el[1] - 0.02, el[2] + 0.028], 0.017 * m, 0.012 * m, { k: 0.018 }).ball('fore' + n, fore, [k * (el[0] + 0.004), el[1] + 0.004, el[2] - 0.03 * m], 0.02 * m, { k: 0.018 }).f('fore' + n, fore, [k * mix(el[0], wr[0], 0.55), mix(el[1], wr[1], 0.55), mix(el[2], wr[2], 0.55) + 0.026 * m], [k * wr[0], wr[1] + 0.01, wr[2] + 0.02 * m], 0.012 * m, 0.008 * m, { k: 0.014 });
    // Bras.
    b.ball('arm' + n, arms, [k * (sh + 0.012), A - 0.005, z * 0.45], 0.072 * m, { e: [1, 1.12, 1], k: 0.04 }).f('arm' + n, arms, [k * (sh + 0.012), A - 0.05, z * 0.45 + 0.014], [k * el[0] * 0.985, el[1] + 0.05, el[2] + 0.014], 0.05 * m, 0.044 * m).f('arm' + n, arms, [k * (sh + 0.022), A - 0.06, z * 0.45 - 0.025], [k * el[0], el[1] + 0.03, el[2] - 0.016], 0.047 * m, 0.034 * m);
    b.f('fore' + n, fore, [k * el[0], el[1], el[2]], [k * mix(el[0], wr[0], 0.35), mix(el[1], wr[1], 0.35), mix(el[2], wr[2], 0.35)], 0.04 * m, 0.047 * m).f('fore' + n, fore, [k * mix(el[0], wr[0], 0.3), mix(el[1], wr[1], 0.3), mix(el[2], wr[2], 0.3)], [k * wr[0], wr[1], wr[2]], 0.044 * m, 0.027 * m);
    // Jambes.
    const q = legs, L = Math.sqrt(m); b.f('leg' + n, q, [k * (hip + 0.006), 0.88, 0.012], [k * (hip + 0.02), 0.56, 0.03], 0.083 * L * leg, 0.055 * L, { k: 0.04 }).f('leg' + n, q, [k * (hip - 0.012), 0.86, -0.03], [k * hip, 0.56, -0.018], 0.075 * L * leg, 0.045 * L).f('leg' + n, q, [k * (hip * 0.72), 0.95, -0.05], [k * hip * 0.85, 0.86, -0.06], 0.085 * L, 0.07 * L);
    b.ball('shin' + n, q, [k * (hip + 0.012), 0.5, 0.042], 0.047 * L).f('shin' + n, q, [k * (hip + 0.012), 0.46, 0.012], [k * (hip + 0.018), 0.13, -0.012], 0.05 * L, 0.036 * L).f('shin' + n, q, [k * (hip + 0.018), 0.42, -0.03], [k * (hip + 0.016), 0.27, -0.032], 0.05 * L, 0.036 * L);
    b.f('shin' + n, boots, [k * (hip + 0.018), 0.22, -0.018], [k * (hip + 0.018), 0.1, -0.018], 0.056 * L, 0.05 * L, { k: 0.02 }).f('foot' + n, boots, [k * (hip + 0.018), 0.055, -0.045], [k * (hip + 0.032), 0.045, 0.145], 0.052 * L, 0.044 * L, { e: [1, 0.95, 1], k: 0.03 }).f('foot' + n, boots, [k * (hip + 0.018), 0.09, -0.02], [k * (hip + 0.025), 0.07, 0.07], 0.05 * L, 0.04 * L);
  });
  // Bottes : semelle crantée, bout renforcé, talon, laçage.
  if (o.sole !== false) { const L = Math.sqrt(m), sole = o.solePaint ?? p(0x0a0a0b, 'leather', { r: 0.9 }), x0 = hip + 0.026; b.sym((k, n) => { b.add(box(0.1 * L, 0.028, 0.3 * L, 0.012), 'foot' + n, sole, k * x0, 0.014, 0.052).add(box(0.086 * L, 0.045, 0.085, 0.012), 'foot' + n, sole, k * (hip + 0.019), 0.028, -0.062).add(dome(0.054 * L, 1.45, { dent: 0, n: 16 }), 'foot' + n, o.toe ?? boots, k * (hip + 0.031), 0.036, 0.152, 0.25, 0, 0, 1, 0.8, 1.05).add(ring(0.056 * L, 0.009, 18), 'shin' + n, sole, k * (hip + 0.018), 0.225, -0.018, 1.57); for (let i = 0; i < 6; i++) b.add(cyl(0.0045, 0.0045, 0.062 * L, 6), i > 2 ? 'shin' + n : 'foot' + n, sole, k * (hip + 0.021), 0.108 + i * 0.019, i > 2 ? 0.032 * L + 0.004 : 0.065 * L - i * 0.012, 0, 0, 1.57 + (i % 2 ? 0.35 : -0.35)); }); }
  // Mains.
  b.layer(cell * 0.62, { k: 0.012 });
  b.sym((k, n) => {
    const r = 0.034 * Math.sqrt(m) * hand, X = wr[0], Y = wr[1], Z = wr[2], bn = 'hand' + n; b.f(bn, hands, [k * X, Y + 0.03, Z - 0.004], [k * X, Y - 0.05 * hand, Z + 0.012], r * 0.8, r * 1.05, { e: [0.72, 1, 1.15] });
    for (let i = 0; i < 4; i++) { const zz = Z - 0.03 * hand + i * 0.022 * hand, y0 = Y - 0.075 * hand, l = (i === 0 ? 0.8 : i === 3 ? 0.9 : 1.05) * hand; const a = [k * X, y0, zz + 0.012], c = fist ? [k * (X - 0.028 * hand), y0 - 0.032 * l, zz + 0.016] : [k * (X - 0.006), y0 - 0.055 * l, zz * 1 + 0.018 + (i - 1.5) * 0.008], d = fist ? [k * (X - 0.05 * hand), y0 - 0.002, zz + 0.016] : [k * (X - 0.024 * hand), y0 - 0.1 * l, zz + 0.024 + (i - 1.5) * 0.014]; b.f(bn, hands, a, c, r * 0.42, r * 0.36).f(bn, hands, c, d, r * 0.36, r * 0.26); if (claws) b.add(cone(0.011 * claws, 0.06 * claws, 6), bn, TOOTH, d[0], d[1] - (fist ? 0 : 0.025 * claws), d[2] + 0.008, Math.PI - 0.2, 0, k * (fist ? 1.2 : 0.3)); }
    b.f(bn, hands, [k * (X - 0.01), Y - 0.02, Z + 0.035 * hand], [k * (X - 0.045 * hand), Y - 0.065 * hand, Z + 0.05 * hand], r * 0.45, r * 0.34);
  });
  if (!headless) { b.layer(cell * 0.6, { k: 0.02 }); b.f('neck', skin, [0, A - 0.01, z * 0.6], [0, H.y - 0.06, H.z - 0.02], 0.062 * m ** 0.7, 0.05 * m ** 0.6, { k: 0.03 }); b.sym(k => b.f('neck', skin, [k * 0.045, A + 0.0, z * 0.6 + 0.04], [k * 0.05, H.y - 0.02, H.z - 0.02], 0.018 * m, 0.016 * m, { k: 0.02 })); (o.face ?? skull)(b, H, { skin, ...o.skull }); }
  return b;
}

// Manteau, tablier ou jupe en n pans pendus aux hanches (ou à un autre os) ; Actor.drape() les anime.
export function skirt(b, name, paint, { parent = 'hips', y = 0.99, z = 0, r = 0.15, len = 0.7, n = 6, seg = 6, rag = 0.2, fold = 0.014, seed = 3, flare = 0.25, wide = 1.12, skip = [] } = {}) {
  for (let i = 0; i < n; i++) { b.bone(name + 'Y' + i, parent, 0, y, z).chain(name + i, name + 'Y' + i, seg, [0, y, z + r], [0, -len, 0]); if (!skip.includes(i)) b.add(cloth(6.2832 * r / n * wide, len, { rag, fold, folds: 2, wrap: r, seed: seed + i, nx: 9, ny: 16, flare }), '@' + name + i, paint, 0, y, z + r); }
}

// Tête décharnée : orbites creuses, pommettes, nez rongé, mâchoire articulée, dents.
export function skull(b, H, { skin, eye = 0xff5a20, eyes = 1, gape = 1, brow = 1, teethPaint = TOOTH, nose = true, fangs = 1, ears = true, lips = true } = {}) {
  const { y, z, r } = H; b.ball('head', skin, [0, y + r * 0.25, z - r * 0.1], r * 0.98, { e: [0.86, 0.98, 1.08] }).f('head', skin, [-r * 0.4, y + r * 0.16, z + r * 0.78], [r * 0.4, y + r * 0.16, z + r * 0.78], r * 0.2 * brow, undefined, { k: 0.02 }).f('head', skin, [0, y - r * 0.35, z + r * 0.55], [0, y - r * 0.1, z + r * 0.5], r * 0.42, r * 0.5);
  b.sym(k => { b.f('head', skin, [k * r * 0.62, y - r * 0.2, z + r * 0.45], [k * r * 0.35, y - r * 0.3, z + r * 0.78], r * 0.19, r * 0.14, { k: 0.018 }).cut(DARK, [k * r * 0.36, y - r * 0.02, z + r * 0.98], [k * r * 0.36, y - r * 0.02, z + r * 0.7], r * 0.2, r * 0.16, { k: 0.012 }); if (ears) b.ball('head', skin, [k * r * 0.86, y - r * 0.05, z - r * 0.05], r * 0.2, { e: [0.4, 1.2, 0.8] }); });
  if (nose) b.cut(DARK, [0, y - r * 0.3, z + r * 1.05], [0, y - r * 0.12, z + r * 0.98], r * 0.1, r * 0.05, { k: 0.008 }); else b.f('head', skin, [0, y + r * 0.02, z + r * 0.92], [0, y - r * 0.26, z + r * 1.06], r * 0.09, r * 0.13);
  b.cut(MOUTH, [0, y - r * 0.68, z + r * 0.85], [0, y - r * 0.62, z + r * 0.3], r * 0.36, r * 0.26, { k: 0.012 });
  b.layer(r * 0.055, { k: 0.014 }); b.sym(k => b.f('jaw', skin, [k * r * 0.62, y - r * 0.18, z - r * 0.02], [k * r * 0.5, y - r * 0.72, z + r * 0.2], r * 0.17, r * 0.16).f('jaw', skin, [k * r * 0.5, y - r * 0.72, z + r * 0.2], [k * r * 0.16, y - r * 0.95, z + r * 0.72], r * 0.16, r * 0.17)); b.f('jaw', skin, [-r * 0.12, y - r * 0.96, z + r * 0.74], [r * 0.12, y - r * 0.96, z + r * 0.74], r * 0.17); b.ball('jaw', MOUTH, [0, y - r * 0.8, z + r * 0.36], r * 0.26, { e: [1, 0.4, 1.2] });
  b.add(teeth(11, r * 0.5, r * 0.27 * fangs, { arc: 2.6, dir: -1, seed: 3, depth: 1 }), 'head', teethPaint, 0, y - r * 0.46, z + r * 0.36).add(teeth(10, r * 0.44, r * 0.25 * fangs, { arc: 2.5, dir: 1, seed: 8 }), 'jaw', teethPaint, 0, y - r * 0.84, z + r * 0.36);
  if (eyes) b.sym(k => b.add(sphere(r * 0.105, 10), 'head', p(eye, 'eye', { g: eyes }), k * r * 0.36, y - r * 0.02, z + r * 0.79));
}

// Jeu d'acteur, écrit comme vu par le personnage : x > 0 = sa droite (solve() inverse vers le repère du modèle). style : { w masse ressentie, stride, lean, run, arms : 'low' | 'wide' | 'claw' | 'front', idle(…) }. post(T, c) ajuste avant la résolution.
export function act(e, dt, t, style = {}, post) {
  const f = e.foe, G = e.G, u = e.u, { w = 1, stride = 0.85, lean = 0.08, width = 0.14, arms = 'low', spread = 0.36 } = style, g = e.g, q = e.q, fast = clamp(Math.abs(e.speed) / 0.5), run = clamp((Math.abs(e.speed) - 3.4) / 3), R = e.def.seed * 9;
  const step = stride * mix(1, 1.55, run), before = e.walk; e.walk += (e.moved / u) / step; const c = e.walk, A = e.body.A ?? 1.43;
  // Pas : un pied reste planté pendant que l'autre passe.
  const foot = off => { let k = (c + off) % 1; if (k < 0) k += 1; const s = 0.58; return k < s ? [mix(step * 0.5, -step * 0.5, k / s), 0, 0] : (k = (k - s) / (1 - s), [mix(-step * 0.5, step * 0.5, ease(k)), Math.sin(k * 3.1416) * mix(0.1, 0.24, run), Math.sin(k * 3.1416) * 0.5]); };
  const a = foot(0), b = foot(0.5), sw = Math.sin(c * 6.283), bob = Math.cos(c * 12.566), breathe = Math.sin(t * 1.6 + R), k = fast; e.sw = sw * k;
  if (Math.floor(c * 2) !== Math.floor(before * 2) && fast > 0.4 && e.def.h > 2.8 && !e.dead) { e.step = 1; e.fx?.dust?.(f.x + (Math.random() - 0.5) * 0.4, f.z, Math.round(2 + e.def.h), 0.35 * e.def.h / 3); } else e.step = Math.max(0, (e.step ?? 0) - dt * 5);
  G.hips = [sw * -0.02 * k * w, 0.9 - 0.022 * w + bob * 0.014 * k - run * 0.05, 0]; G.hipsR = [lean * 0.5 + run * 0.12, sw * 0.12 * k, -sw * 0.05 * k * w]; G.spineR = [lean + breathe * 0.015 + run * 0.14, -sw * 0.1 * k, sw * 0.05 * k * w]; G.chestR = [lean * 0.6 + breathe * 0.02, -sw * 0.12 * k, sw * 0.03 * k]; G.headR = [-lean * 1.3 - run * 0.2 + Math.sin(t * 0.9 + R) * 0.04, Math.sin(t * 0.55 + R) * 0.2, Math.sin(t * 0.7 + R * 2) * 0.06]; G.jaw = [0.1 + 0.05 * breathe];
  G.footR = [width, a[1] * k, a[0] * k + 0.09 * (1 - k)]; G.footL = [-width, b[1] * k, b[0] * k - 0.1 * (1 - k)]; G.toeR = [a[2] * k, 0.16]; G.toeL = [b[2] * k, -0.16];
  const wide = { low: [spread, A - 0.52, 0.12], wide: [spread + 0.16, A - 0.44, 0.1], claw: [spread + 0.06, A - 0.32, 0.36], front: [0.2, A - 0.3, 0.42] }[arms]; G.handR = [wide[0], wide[1], wide[2] - sw * 0.2 * k * (1 + run)]; G.handL = [-wide[0], wide[1], wide[2] + sw * 0.2 * k * (1 + run)]; G.elbow = [0.5, -0.15, -1]; G.shaft = [0.1, 1, 0.25]; G.edge = [0, -0.2, 1];
  let rate = 8; const tr = Math.sin(t * 34) * 0.02, slow = Math.sin(t * 2.4);
  if (g === 'raise') { G.hips[1] -= 0.03; G.spineR = [-0.22 * q, 0.3 * q, 0]; G.chestR = [-0.22 * q, 0.2 * q, 0]; G.headR = [0.25, -0.35 * q, 0]; G.handR = [0.24, A + 0.42 * q, -0.12]; G.handL = [-0.08, A + 0.32 * q, 0.06]; G.shaft = [-0.2, 0.55, -0.9]; G.edge = [0, 1, 0.4]; G.footR = [width + 0.04, 0, -0.16]; G.footL = [-width - 0.02, 0, 0.18]; rate = 6; }
  if (g === 'slam') { G.hips = [0, 0.74, 0.06]; G.spineR = [0.55, -0.15, 0]; G.chestR = [0.45, -0.1, 0]; G.headR = [-0.6, 0, 0]; G.handR = [0.12, 0.42, 0.72]; G.handL = [-0.12, 0.45, 0.66]; G.shaft = [0, -0.35, 1]; G.edge = [0, -1, -0.3]; G.footR = [width + 0.06, 0, -0.26]; G.footL = [-width - 0.05, 0, 0.3]; rate = 24; }
  if (g === 'stuck') { G.hips = [0, 0.72 + tr * 0.4, 0]; G.hipsR = [0.2, 0, 0]; G.spineR = [0.6 + tr, slow * 0.05, 0]; G.chestR = [0.35, 0, slow * 0.05]; G.headR = [-0.3 + tr * 2, slow * 0.2, 0]; G.handR = [0.1, 0.5 + tr, 0.66]; G.handL = [-0.1, 0.56 + tr, 0.58]; G.shaft = [0, -0.45, 1]; G.edge = [0, -1, -0.4]; G.footR = [width + 0.06, 0, -0.22]; G.footL = [-width - 0.06, 0, 0.26]; G.jaw = [0.45]; rate = 20; }
  if (g === 'drag') { G.spineR = [0.3, 0.35, 0]; G.chestR = [0.2, 0.2, 0]; G.headR = [-0.4, -0.5, 0]; G.handR = [0.36, 0.62, -0.42]; G.handL = [-0.32, 0.75, 0.25]; G.shaft = [0.3, -0.5, -1]; G.edge = [0, -1, 0.4]; G.hips[1] -= 0.08; G.footR = [width, 0, -0.2]; G.footL = [-width, 0, 0.22]; }
  if (g === 'charge') { G.hips[1] -= 0.06; G.spineR[0] = 0.42; G.chestR[0] = 0.25; G.headR = [-0.6, 0, 0]; G.jaw = [0.5]; G.handR = [0.44, A - 0.12, -0.28 - sw * 0.12]; G.handL = [-0.34, A - 0.3, 0.42 + sw * 0.15]; G.shaft = [0.25, 0.5, -1]; G.edge = [0, -1, -0.5]; rate = 11; }
  if (g === 'roar') { const z = Math.min(1, e.stateK * 4); G.hips[1] -= 0.05; G.spineR = [-0.2 * z, 0, 0]; G.chestR = [-0.34 * z + tr * 0.6, 0, tr]; G.headR = [-0.42 * z + tr * 2, tr * 3, 0]; G.jaw = [0.75 * z + Math.abs(tr) * 3]; G.handR = [0.66, A - 0.2, 0.16]; G.handL = [-0.66, A - 0.2, 0.16]; G.elbow = [0.7, -0.6, -0.5]; G.footR = [width + 0.12, 0, 0.02]; G.footL = [-width - 0.12, 0, 0.05]; G.shaft = [0.6, 0.8, 0]; rate = 9; }
  if (g === 'kneel') { G.hips = [0, 0.48, -0.02]; G.hipsR = [0.1, 0, 0.05]; G.spineR = [0.3 + slow * 0.03, 0, 0.08]; G.chestR = [0.3 + slow * 0.03, 0, 0]; G.headR = [0.1 + slow * 0.05, 0.15, 0.12]; G.jaw = [0.4]; G.footR = [width + 0.04, 0.03, -0.42]; G.toeR = [1.1, 0.1]; G.footL = [-width - 0.05, 0, 0.26]; G.handR = [0.34, 0.12, 0.34]; G.handL = [-0.26, 0.5, 0.36]; G.shaft = [0.5, -0.1, 1]; rate = 6; }
  if (g === 'down') { G.hips = [0.02, 0.42, -0.2]; G.hipsR = [0.75, 0, 0.06]; G.spineR = [0.35 + slow * 0.04, 0, 0]; G.chestR = [0.1, 0, slow * 0.04]; G.headR = [-0.7 + slow * 0.08, slow * 0.15, 0.15]; G.jaw = [0.55]; G.footR = [width + 0.06, 0.03, -0.62]; G.footL = [-width - 0.06, 0.03, -0.55]; G.toeR = G.toeL = [1.3, 0.1]; G.handR = [0.4, 0.1, 0.42]; G.handL = [-0.36, 0.08, 0.6]; G.elbow = [1, 0.2, -0.4]; G.shaft = [0.6, -0.05, 1]; rate = 7; }
  if (g === 'stagger') { G.hips = [0.03, 0.78, -0.02]; G.spineR = [-0.16 + slow * 0.07, slow * 0.1, 0.1]; G.chestR = [-0.26, 0.12, 0.1 + slow * 0.05]; G.headR = [-0.35 + slow * 0.12, 0.3, 0.3]; G.jaw = [0.5]; G.handR = [0.52, A - 0.58, -0.08]; G.handL = [-0.5, A - 0.5, 0]; G.footR = [width + 0.1, 0, -0.2]; G.footL = [-width - 0.08, 0, 0.2]; G.shaft = [0.6, -0.7, 0.5]; rate = 6; }
  if (g === 'throw') { const z = e.stateK < 0.5 ? 0 : 1; G.spineR = [z ? 0.35 : -0.15, z ? -0.5 : 0.6, 0]; G.chestR = [0.1, z ? -0.4 : 0.4, 0]; G.headR = [0, z ? 0.6 : -0.7, 0]; G.handR = z ? [0.05, A - 0.12, 0.85] : [0.5, A + 0.24, -0.4]; G.handL = z ? [-0.45, A - 0.45, -0.2] : [-0.2, A - 0.05, 0.6]; G.footL = [-width, 0, 0.26]; G.footR = [width, 0, -0.24]; G.shaft = z ? [0, 0, 1] : [0, 1, -0.6]; rate = z ? 20 : 8; }
  if (g === 'shoot') { G.spineR = [0.08, 0.2, 0]; G.chestR = [0.02 + tr, 0.25, 0]; G.headR = [-0.02, -0.4, 0.05]; G.handR = [0.22, A - 0.2 + tr, 0.42]; G.handL = [-0.06, A - 0.16 + tr, 0.7]; G.shaft = [0, 0.05, 1]; G.edge = [0, 1, 0]; G.footL = [-width, 0, 0.24]; G.footR = [width, 0, -0.2]; rate = 12; }
  if (g === 'cast') { G.spineR = [-0.05, -0.15, 0]; G.chestR = [-0.08, -0.2, 0]; G.headR = [-0.05, 0.1, 0]; G.handL = [-0.24, A + 0.12 + slow * 0.02, 0.62]; G.handR = [0.46, A - 0.22 + slow * 0.03, 0.2]; G.jaw = [0.3 + Math.abs(slow) * 0.25]; G.footL = [-width, 0, 0.14]; G.footR = [width, 0, -0.14]; }
  if (g === 'drink') { G.hips[1] -= 0.1; G.spineR = [0.3 + slow * 0.05, 0, 0]; G.chestR = [0.2, 0, 0]; G.headR = [-0.15 + slow * 0.08, 0, 0]; G.jaw = [0.3 + 0.3 * Math.abs(Math.sin(t * 6))]; G.handR = [0.16, A - 0.08, 0.36]; G.handL = [-0.16, A - 0.14, 0.38]; }
  if (g === 'dive' || g === 'emerge') { const z = g === 'dive' ? 1 : 1 - q; G.hips = [0, mix(0.86, 0.5, z), 0]; G.spineR = [0.6 * z, 0, 0]; G.chestR = [0.5 * z, 0, 0]; G.headR = [z > 0.5 ? 0.3 : -0.4, 0, 0]; G.handR = [mix(0.5, 0.2, z), mix(A + 0.2, 0.3, z), 0.3]; G.handL = [-mix(0.5, 0.2, z), mix(A + 0.2, 0.3, z), 0.3]; rate = 10; }
  if (g === 'fly' || g === 'swoop') { const z = g === 'swoop' ? 1 : 0.4; G.hipsR = [z * 0.9, 0, 0]; G.spineR = [-0.1, 0, 0]; G.headR = [-0.7 * z, 0, 0]; G.footR = [0.12, 0.2, -0.55 * z]; G.footL = [-0.1, 0.12, -0.65 * z]; G.toeL = G.toeR = [0.9, 0]; }
  if (g === 'dead') { const T1 = style.kneelTime ?? 0.9, z = ease(clamp((e.dt - T1) / 0.8)), y = ease(clamp(e.dt / T1)); G.hips = [0, mix(0.8, 0.46, y) * (1 - z) + 0.16 * z, 0.35 * z]; G.hipsR = [0.15 + z * 1.3, 0.1 * z, 0.06]; G.spineR = [0.3 * y - z * 0.2, 0, 0.1]; G.chestR = [0.3 * y - z * 0.25, 0, 0]; G.headR = [0.35 * y - z * 0.1, 0.7 * z, 0]; G.jaw = [0.5]; G.footR = [width + 0.05, 0.05, -0.4 - z * 0.25]; G.footL = [-width - 0.08, 0.05, mix(0.2, -0.34, y) - z * 0.3]; G.toeR = G.toeL = [1.3 * y, 0]; G.handR = [0.36, mix(0.2, 0.06, z), 0.3 + z * 0.75]; G.handL = [-0.42, mix(0.35, 0.06, z), 0.2 + z * 0.5]; G.shaft = [0.4, -0.05, 1]; rate = 9; if (z >= 1 && !e.fell) { e.fell = true; e.fx?.dust?.(f.x, f.z, 22, 0.5 * e.def.h); e.fx?.ring?.(f.x, f.z, e.def.h * 1.6, [1.1, 0.9, 0.8], 0.6); } }
  G.chestR[0] -= e.flinch * 0.2; G.headR[0] -= e.flinch * 0.25; G.chestR[1] += e.flinch * e.flinchSide * 0.12;
  // Blessé, il boite : le bassin plonge d'un côté et le buste compense.
  const hurt = f.max > 1 && !e.dead ? clamp(0.4 - f.hp / f.max, 0, 0.3) * 3 * fast : 0; if (hurt) { const l = Math.max(0, sw) * hurt; G.hips[1] -= l * 0.05; G.hipsR[2] -= l * 0.12; G.spineR[2] += l * 0.16; G.spineR[0] += hurt * 0.07; }
  post?.(G, { g, q, t, sw, k: fast, run, A, tr, slow }); const C = e.damp(dt, style.rate?.[g] ?? rate);
  // Le poids arrive après le pas : le tronc s'écrase puis remonte sur un ressort amorti, les reins suivent les arrêts brusques.
  const S = e.sag ??= [0, 0, 0, 0], h = Math.min(dt, 0.033), hit = e.step === 1 || (C.hips[1] - (e.oldHips ?? C.hips[1])) < -0.03 ? 1 : 0; e.oldHips = C.hips[1]; S[1] += (-S[0] * 150 - S[1] * 11) * h - hit * 0.16 * Math.min(2, w); S[0] = clamp(S[0] + S[1] * h, -0.05, 0.04); S[3] += ((clamp(-e.vz * 0.012, -0.12, 0.12) - S[2]) * 60 - S[3] * 9) * h; S[2] += S[3] * h;
  solve(e, C, u); return C;
}

export function solve(e, C, u) {
  const b = e.b, r = (n, v) => b[n].rotation.set(v[0], -v[1], -v[2]), F = e.fix, up = 1 - F.up, bend = (n, v) => b[n].rotation.set(v[0] * up, -v[1], -v[2] * up), S = e.sag ?? [0, 0, 0]; b.spine.position.y = b.spine.userData.rest.y + S[0] * u; b.hips.position.set(-C.hips[0] * u + F.x, Math.min(C.hips[1] * u + F.y, Math.max(C.hips[1], 0.93) * u), C.hips[2] * u + F.z); bend('hips', C.hipsR); bend('spine', C.spineR); b.spine.rotation.x += S[2]; bend('chest', C.chestR); b.neck.rotation.set(C.headR[0] * 0.45, -C.headR[1] * 0.4, -C.headR[2] * 0.4); b.head.rotation.set(C.headR[0] * 0.55, -C.headR[1] * 0.6, -C.headR[2] * 0.6); b.jaw.rotation.x = C.jaw[0];
  const E = C.elbow;
  for (const [n, k] of [['R', -1], ['L', 1]]) { const h = C['hand' + n], f = C['foot' + n], o = C['toe' + n], up = Math.max(0, o[0]) * 0.1; e.ik('arm' + n, 'fore' + n, 'hand' + n, -h[0] * u, h[1] * u, h[2] * u, k * E[0], E[1], E[2], 0, 0, -1); e.ik('leg' + n, 'shin' + n, 'foot' + n, -f[0] * u, (f[1] + 0.09 + up) * u, f[2] * u, k * 0.25, 0, 1); const s = -Math.sin(o[1]), c = Math.cos(o[1]), a = o[0]; e.face('foot' + n, s * Math.sin(a), Math.cos(a), c * Math.sin(a), s * Math.cos(a), -Math.sin(a), c * Math.cos(a)); }
}
// Oriente une arme tenue : son manche (axe y) suit G.shaft, son tranchant (axe z) suit G.edge.
export const wield = (e, C, bone = 'weapon') => e.face(bone, -C.shaft[0], C.shaft[1], C.shaft[2], -C.edge[0], C.edge[1], C.edge[2]);
export { DARK, MOUTH, TOOTH };

// Visage pris dans la chair, bouche ouverte. ry, rx : orientation ; open : ouverture de la bouche ; eye = 0 : orbites vides.
export function visage(b, bone, x, y, z, r, { ry = 0, rx = 0, rz = 0, skin, eye = 0, open = 1, teethed = true, g = 0.9 } = {}) {
  const cy = Math.cos(ry), sy = Math.sin(ry), cx = Math.cos(rx), sx = Math.sin(rx), cz = Math.cos(rz), sz = Math.sin(rz), P = (a, c, d) => { const X = a * cz - c * sz, Y0 = a * sz + c * cz, Y = Y0 * cx - d * sx, Z = Y0 * sx + d * cx; return [x + (X * cy + Z * sy) * r, y + Y * r, z + (-X * sy + Z * cy) * r]; }, k = r * 0.25, o = { k };
  b.ball(bone, skin, P(0, 0.15, 0), r * 0.95, o).f(bone, skin, P(-0.4, 0.28, 0.72), P(0.4, 0.28, 0.72), r * 0.2, r * 0.2, o).f(bone, skin, P(0, 0.05, 0.9), P(0, -0.12, 1.0), r * 0.1, r * 0.14, o).f(bone, skin, P(-0.25, -0.75 - open * 0.25, 0.5), P(0.25, -0.75 - open * 0.25, 0.5), r * 0.26, r * 0.26, o);
  for (const s of [-1, 1]) { b.f(bone, skin, P(s * 0.6, -0.1, 0.5), P(s * 0.45, -0.7, 0.45), r * 0.2, r * 0.18, o).cut(DARK, P(s * 0.36, 0.06, 1.05), P(s * 0.36, 0.06, 0.65), r * 0.2, r * 0.15, { k: r * 0.08 }); if (eye) b.add(sphere(r * 0.12, 10), bone, p(eye, 'eye', { g }), ...P(s * 0.36, 0.06, 0.72)); }
  b.cut(MOUTH, P(0, -0.42 - open * 0.12, 1.1), P(0, -0.42 - open * 0.12, 0.45), r * (0.2 + open * 0.13), r * (0.16 + open * 0.1), { k: r * 0.06 }); if (teethed) b.add(teeth(9, r * 0.34, r * 0.2, { arc: 2.2 }), bone, TOOTH, ...P(0, -0.24, 0.42), rx, ry, rz, 1);
}
