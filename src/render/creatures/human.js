// Corps humanoïde : squelette, chair, visage décharné, mains à doigts, vêtements en couches. Référence : 1,78 m, face vers +z.
import { Model, M, P, Q, mirror, seeded } from './build.js';

const DARK = 0x1d0706, TOOTH = 0xb9a878, BONE = 0xc9bc98;

// Repères utiles aux tenues et aux mutations.
export function frame(o) {
  const { shoulder: sh = 0.185, hip: hp = 0.095, hunch = 0.06, arm = 1, lean = 0 } = o, zc = hunch, ay = 1.435 - hunch * 0.25;
  const f = { zc, sh, hp, ay, cz: zc * 0.45, head: [0, 1.64 - hunch * 0.35, zc + 0.02], el: [sh + 0.055, ay - 0.285 * arm, zc * 0.35 - 0.015], wr: [sh + 0.085, ay - 0.535 * arm, zc * 0.45 + 0.035], kn: [hp * 1.12, 0.5, 0.02], an: [hp * 1.18, 0.09, -0.02], lean };
  f.H = (x, y, z) => [f.head[0] + x, f.head[1] + y, f.head[2] + z];
  f.side = (p, s, dx = 0, dy = 0, dz = 0) => [s * (p[0] + dx), p[1] + dy, p[2] + dz];
  return f;
}

function skeleton(m, f, o) {
  m.bone('hips', null, 0, 0.94, 0).bone('spine', 'hips', 0, 1.06, 0).bone('chest', 'spine', 0, 1.22, f.cz * 0.5).bone('head', 'chest', 0, f.head[1] - 0.14, f.head[2] - 0.045).bone('jaw', 'head', 0, f.head[1] - 0.04, f.head[2] - 0.005);
  for (const [n, s] of [['L', -1], ['R', 1]]) {
    m.bone('arm' + n, 'chest', s * f.sh, f.ay, f.cz).bone('fore' + n, 'arm' + n, ...f.side(f.el, s)).bone('hand' + n, 'fore' + n, ...f.side(f.wr, s));
    m.bone('leg' + n, 'hips', s * f.hp, 0.91, 0).bone('shin' + n, 'leg' + n, ...f.side(f.kn, s)).bone('foot' + n, 'shin' + n, ...f.side(f.an, s));
  }
}

// face : { jaw: 'normal'|'hang'|'scream'|'torn'|'split', nose, eye, fat, teeth, half, ears }
export function faceParts(m, f, o) {
  const { skin, face = {}, headScale: q = 1 } = o, { jaw = 'normal', nose = false, eye = 0xffa040, fat = 0, fangs = 0, half = false, ears = true, blind = false, eyes = 2 } = face, H = (x, y, z) => f.H(x * q, y * q, z * q), r = v => v * q;
  const open = { normal: 0.012, hang: 0.03, scream: 0.075, torn: 0.05, split: 0.05 }[jaw], S = skin, shade = o.skin2 ?? skin, parts = [
    P('head', S, H(0, 0.03, -0.03), H(0, 0.036, 0.012), r(0.086), r(0.082), 0.03, { w: 0.93 }), P('head', S, H(-0.042, 0.016, 0.066), H(0.042, 0.016, 0.066), r(0.017), r(0.017), 0.022),
    mirror(s => P('head', S, H(s * 0.05, -0.028, 0.056), H(s * 0.069, -0.016, 0.012), r(0.015 + fat * 0.02), r(0.014 + fat * 0.02), 0.022)),
    P('head', shade, H(0, -0.046, 0.044), H(0, -0.052, 0.062), r(0.034), r(0.028), 0.025), P('head', S, H(0, -0.06, -0.02), H(0, -0.03, 0.01), r(0.05), r(0.06), 0.04, { w: 0.95 })
  ];
  if (fat) parts.push(mirror(s => Q('jaw', S, H(s * 0.05, -0.085, 0.03), r(0.03 + fat * 0.03), 0.04)), P('head', S, H(-0.03, -0.13, 0.02), H(0.03, -0.13, 0.02), r(0.05), r(0.05), 0.05));
  if (nose) parts.push(P('head', S, H(0, 0.002, 0.082), H(0, -0.03, 0.1), r(0.008), r(0.013), 0.015)); else parts.push(Q('head', DARK, H(0, -0.024, 0.093), r(0.0125), 0.01, { cut: true, w: 0.75 }));
  if (ears) parts.push(mirror(s => Q('head', S, H(s * 0.085, -0.008, -0.008), r(0.02), 0.01, { w: 0.4 })));
  if (half) parts.push(Q('head', BONE, H(0.05, 0.01, 0.05), r(0.07), 0, { paint: true, m: M.BONE }));
  // Mâchoire : un arc d'os mobile, ou rien, ou quatre mandibules.
  const jz = 0.052 - open * 0.25, jy = -0.098 - open;
  if (jaw !== 'torn' && jaw !== 'split') parts.push(mirror(s => P('jaw', shade, H(s * 0.064, -0.05, 0.002), H(s * 0.032, jy, jz), r(0.014), r(0.015), 0.018)), P('jaw', shade, H(-0.022, jy - 0.006, jz + 0.016), H(0.022, jy - 0.006, jz + 0.016), r(0.0165), r(0.0165), 0.018), mirror(s => P('jaw', shade, H(s * 0.066, -0.035, -0.004), H(s * 0.05, -0.085 - open * 0.7, 0.03), r(0.009), r(0.008), 0.03)));
  parts.push(mirror(s => Q('head', undefined, H(s * 0.074, -0.056, 0.05), r(0.024 * (1 - fat)), 0.022, { cut: true })), mirror(s => Q('head', undefined, H(s * 0.108, 0.012, 0.045), r(0.03), 0.03, { cut: true })));
  parts.push(P('head', DARK, H(-0.022, -0.078 - open * 0.5, 0.072), H(0.022, -0.078 - open * 0.5, 0.072), r(0.012 + open * 0.42), r(0.012 + open * 0.42), 0.008, { cut: true, m: M.WET }));
  if (!blind) for (const s of eyes === 1 ? [1] : [-1, 1]) parts.push(Q('head', DARK, H(s * 0.034, -0.006, 0.087), r(0.0225), 0.012, { cut: true }));
  // Cou décharné : tendons et trachée.
  parts.push(P('chest', S, [f.nx ?? 0, f.ay - 0.02, f.cz - 0.01], H(0, -0.1, -0.035), 0.052 + fat * 0.02, r(0.045 + fat * 0.02), 0.03), P('head', S, H(0, -0.12, -0.035), H(0, -0.05, -0.03), r(0.043 + fat * 0.02), r(0.045), 0.03), mirror(s => P('head', S, H(s * 0.05, -0.07, -0.01), [(f.nx ?? 0) + s * 0.028, f.ay + 0.01, f.cz + 0.045], 0.0095, 0.0085, 0.018)));
  for (const e of o.headParts ?? []) parts.push(e(f, H, r));
  m.flesh(0.0088 * Math.max(1, q), parts, { soft: 85, noise: o.rough ? (x, y, z) => o.rough * 0.5 * Math.sin(x * 95 + 1) * Math.sin(y * 88) * Math.sin(z * 91) : undefined });
  if (!blind) for (const s of eyes === 1 ? [1] : [-1, 1]) m.hard('head', 'bead', eye, H(s * 0.034, -0.007, 0.07), 0, r(0.0108), M.GLOW);
  if (open > 0.04) m.hard('head', 'bead', 0x2a0708, H(0, -0.085, 0.02), 0, [r(0.032), r(0.045), r(0.03)], M.WET);
  const teeth = (bone, y, z, dir, n, big) => { for (let i = 0; i < n; i++) { const a = (i - (n - 1) / 2) / n * 2.5, l = big * (0.75 + 0.5 * Math.abs(Math.sin(i * 7.3 + n))); m.hard(bone, 'tooth', TOOTH, H(Math.sin(a) * 0.029, y - dir * l * 0.4, z - (1 - Math.cos(a)) * 0.03), [dir > 0 ? Math.PI : 0, a, 0], [r(0.0052), r(l), r(0.0052)], M.BONE, true); } };
  teeth('head', -0.064, 0.084, 1, 8, 0.015 + fangs); if (jaw !== 'torn' && jaw !== 'split') teeth('jaw', jy + 0.014, jz + 0.034, -1, 7, 0.013 + fangs * 0.7);
  if (jaw === 'torn') { m.tube('head', 0x7a2430, [H(0, -0.07, 0.045), H(0.006, -0.11, 0.075), H(-0.004, -0.17, 0.07), H(0.008, -0.205, 0.062)], u => 0.017 * (1 - u * 0.65), { sides: 6 }); }
  if (jaw === 'split') for (const [i, a] of [0.6, -0.6, 2.5, -2.5].entries()) { const sx = Math.sin(a), sy = Math.cos(a) * 0.6 - 0.25; m.tube(i % 2 ? 'jaw' : 'head', skin, [H(sx * 0.03, -0.06 + sy * 0.02, 0.05), H(sx * 0.085, -0.065 + sy * 0.07, 0.085), H(sx * 0.075, -0.07 + sy * 0.12, 0.135)], u => 0.021 * (1 - u * 0.75), { sides: 6, tip: 0x5b1418 }); m.hard(i % 2 ? 'jaw' : 'head', 'tooth', TOOTH, H(sx * 0.062, -0.07 + sy * 0.125, 0.152), [1.2, 0, sx], [0.007, 0.035, 0.007], M.BONE); }
}

// Une main : paume, quatre doigts à deux phalanges, pouce, articulations et ongles. s : côté, W : poignet.
export function handAt(m, bone, fore, [x, y, z], s, { color, mat = M.SKIN, q = 1, claws = 0, nail = 0x5a4a3a }) {
  const p = (dx, dy, dz) => [x + s * dx * q, y + dy * q, z + dz * q], C = color, mt = mat, parts = [P(fore, C, p(0, 0.05, -0.008), p(0, 0, 0), 0.023 * q, 0.02 * q, 0.02, { m: mt }), P(bone, C, p(0, -0.03, 0.004), p(0, -0.072, 0.012), 0.024 * q, 0.03 * q, 0.02, { w: 0.55, m: mt })];
  for (let i = 0; i < 4; i++) {
    const dz = (i - 1.5) * 0.0165, l = [0.075, 0.088, 0.083, 0.062][3 - i], k = 0.4 + 0.25 * i, A = p(0.002, -0.09, 0.012 + dz), B = p(-0.004, -0.09 - l * 0.52, 0.02 + dz * 1.35), E = p(-0.02 * k - 0.006, -0.09 - l, 0.026 + dz * 1.4);
    parts.push(P(bone, C, p(0.008, -0.045, 0.006 + dz * 0.8), A, 0.006 * q, 0.0098 * q, 0.008, { m: mt }), P(bone, C, A, B, 0.0092 * q, 0.0078 * q, 0.006, { m: mt }), Q(bone, C, B, 0.0092 * q, 0.004, { m: mt }), P(bone, C, B, E, 0.0082 * q, 0.006 * q, 0.004, { m: mt }));
    if (claws) m.hard(bone, 'cone', 0x2b241c, p(-0.02 * k - 0.012, -0.09 - l - claws * 0.45, 0.028 + dz * 1.4), [Math.PI, 0, s * 0.25], [0.0075 * q, claws * q, 0.0075 * q], M.BONE); else if (mat === M.SKIN) m.hard(bone, 'bead', nail, p(-0.02 * k + 0.0005, -0.092 - l, 0.026 + dz * 1.4), 0, [0.003 * q, 0.0085 * q, 0.005 * q], M.BONE, true);
  }
  parts.push(P(bone, C, p(-0.004, -0.045, 0.032), p(-0.012, -0.085, 0.062), 0.0125 * q, 0.0085 * q, 0.012, { m: mt }), P(bone, C, p(-0.012, -0.085, 0.062), p(-0.016, -0.115, 0.066), 0.0085 * q, 0.0062 * q, 0.004, { m: mt })); m.flesh(0.0088 * q, parts, { soft: 90 });
}
export function hands(m, f, o) { for (const [n, s] of [['L', -1], ['R', 1]]) if (!(o.noHand ?? '').includes(n)) handAt(m, 'hand' + n, 'fore' + n, f.side(f.wr, s), s, { color: o.gloves ?? o.skin, mat: o.gloves ? M.RUBBER : M.SKIN, q: o.hand ?? 1, claws: o.claws ?? 0 }); }

// Bras supplémentaire complet (os arm / fore / hand au choix), greffé à l'épaule A, coude E, poignet W.
export function limb(m, parent, [arm, fore, hand], A, E, W, { color, r = 0.05, claws = 0, q = 1, seam } = {}) {
  const s = Math.sign(A[0] || E[0]) || 1, mid = (p, w, t) => p.map((v, j) => v + (w[j] - v) * t); m.bone(arm, parent, ...A).bone(fore, arm, ...E).bone(hand, fore, ...W);
  m.flesh(0.019, [Q(arm, color, A, r * 1.35, 0.05), P(arm, color, A, E, r, r * 0.72, 0.03), P(arm, color, mid(A, E, 0.3), mid(A, E, 0.65), r * 1.12, r * 0.98, 0.03), P(fore, color, mid(E, W, 0.1), mid(E, W, 0.45), r * 0.88, r * 0.74, 0.03), P(fore, color, E, W, r * 0.7, r * 0.44, 0.03)], { soft: 50 }); handAt(m, hand, fore, W, s, { color, claws, q });
  if (seam) for (let i = 0; i < 6; i++) { const a = i * 1.047; m.hard(arm, [0.008, 0.05, 0.008, 0], seam, [A[0] + s * 0.035, A[1] - 0.01 + Math.sin(a) * r * 1.35, A[2] + Math.cos(a) * r * 1.35], [0, 0, 1.57], 1, M.METAL); }
}
// Tête entière posée ailleurs : même visage, autre os, autre orientation.
export function headAt(m, { bone = 'head', jaw = 'jaw', parent = 'chest', at, yaw = 0, pitch = 0, scale = 1, neck, skin, face, headParts, rough }) {
  const [sy, cy, sp, cp] = [Math.sin(yaw), Math.cos(yaw), Math.sin(pitch), Math.cos(pitch)], H = (x, y, z) => { const y1 = y * cp - z * sp, z1 = y * sp + z * cp; return [at[0] + x * cy + z1 * sy, at[1] + y1, at[2] - x * sy + z1 * cy]; }, map = b => (b === 'head' ? bone : b === 'jaw' ? jaw : b === 'chest' ? parent : b), n = neck ?? [at[0], at[1] - 0.2, at[2] - 0.04];
  if (!m.J[bone]) m.bone(bone, parent, ...H(0, -0.14 * scale, -0.045)); if (!m.J[jaw]) m.bone(jaw, bone, ...H(0, -0.04 * scale, -0.005));
  const proxy = { flesh: (c, parts, opts) => m.flesh(c, parts.flat(3).map(p => ({ ...p, bone: map(p.bone) })), opts), hard: (b, g, c, p, r, ...a) => m.hard(map(b), g, c, p, r ? [r[0] + pitch, r[1] + yaw, r[2]] : [pitch, yaw, 0], ...a), tube: (b, ...a) => m.tube([b].flat().map(map), ...a), sheet: (...a) => m.sheet(...a) };
  const f = { H, head: at, ay: n[1], cz: n[2], nx: n[0] }; faceParts(proxy, f, { skin, face, headScale: scale, headParts, rough }); return { f, m: Object.assign(proxy, { J: m.J, bone: (...a) => m.bone(...a) }) };
}

// Corps complet. Voir les fiches de roster*.js pour les options.
export function human(o) {
  const m = new Model(1.78), f = frame(o), { skin, top, legs, girth: g = 1, belly = 0, muscle: mu = 0, sleeve = 1, shoes = 0x17130f, bare = false, rags = 0, thin = 0, ribs = false, hump = 0 } = o; m.f = f; m.o = o; skeleton(m, f, o); o.setup?.(m, f);
  const T = top ?? skin, tm = top === undefined ? M.SKIN : o.topM ?? M.CLOTH, tk = top === undefined ? 0 : 0.012, L = legs ?? skin, lm = legs === undefined ? M.SKIN : o.legsM ?? M.CLOTH, lk = legs === undefined ? 0 : 0.012, z = f.cz, parts = [];
  // Tronc.
  parts.push(P('hips', L, [-f.hp * 0.6, 0.93, -0.012], [f.hp * 0.6, 0.93, -0.012], 0.1 * g + lk, 0.1 * g + lk, 0.06, { s: 0.9, m: lm }), P('spine', T, [0, 1.03, belly * 0.4], [0, 1.15, z * 0.4 + belly * 0.45], (0.098 - thin * 0.022 + belly) * g + tk, (0.102 - thin * 0.018 + belly * 0.8) * g + tk, 0.07, { s: 0.82, w: 1.12, m: tm }));
  parts.push(P('chest', T, [-0.035, 1.24, z * 0.7], [-0.045, 1.35, z], 0.112 * g + tk, 0.108 * g + tk, 0.06, { s: 0.85, m: tm }), P('chest', T, [0.035, 1.24, z * 0.7], [0.045, 1.35, z], 0.112 * g + tk, 0.108 * g + tk, 0.06, { s: 0.85, m: tm }), P('chest', T, [-f.sh * 0.85, f.ay, z - 0.012], [f.sh * 0.85, f.ay, z - 0.012], 0.05 * g + tk + mu * 0.03, 0.05 * g + tk + mu * 0.03, 0.05, { m: tm }), mirror(s => P('chest', T, [s * 0.04, f.ay + 0.075, z - 0.02], [s * f.sh * 0.8, f.ay + 0.018, z - 0.01], 0.034 * g + mu * 0.03, 0.04 * g + mu * 0.02, 0.05, { m: tm })));
  if (o.bust) parts.push(mirror(s => Q('chest', T, [s * 0.062, 1.315, z + 0.085], 0.056, 0.05, { m: tm })));
  if (mu) parts.push(mirror(s => [P('chest', T, [s * 0.05, 1.36, z + 0.075 * g], [s * f.sh * 0.72, 1.39, z + 0.055 * g], 0.05 * g * mu + 0.02, 0.04 * g * mu + 0.02, 0.04, { m: tm }), P('chest', T, [s * 0.09, 1.2, z - 0.06], [s * f.sh * 0.8, 1.37, z - 0.06], 0.05 * mu, 0.06 * mu, 0.06, { m: tm })]));
  if (hump) parts.push(P('chest', T, [0, 1.4, z - 0.1], [0, 1.28, z - 0.11], hump, hump * 0.8, 0.09, { m: tm }));
  if (top === undefined || ribs) for (let i = 0; i < 7; i++) parts.push(Q('chest', skin, [0, 1.06 + i * 0.055, z * (i / 7) - 0.095 * g - (i > 2 ? 0.012 : 0)], 0.016, 0.02));
  // Bras.
  const SL = sleeve, sl = i => (typeof SL === 'number' ? SL : SL[i]);
  for (const [i, [n, s]] of [['L', -1], ['R', 1]].entries()) {
    const E = f.side(f.el, s), W = f.side(f.wr, s), A = [s * f.sh, f.ay, z - 0.005], a = 'arm' + n, r = 'fore' + n, long = sl(i), up = long > 0, mix = (p, q, t) => p.map((v, j) => v + (q[j] - v) * t), hem = up && long < 1 ? mix(A, E, 0.35 + long * 0.6) : E;
    parts.push(P(a, skin, A, E, 0.04 * g + mu * 0.03 - thin * 0.008, 0.032 * g + mu * 0.012 - thin * 0.008, 0.03), Q(a, skin, E, 0.033 * g + mu * 0.01, 0.025), P(r, skin, mix(E, W, 0.15), mix(E, W, 0.4), 0.034 * g + mu * 0.022 - thin * 0.007, 0.032 * g + mu * 0.018 - thin * 0.007, 0.03), P(r, skin, E, W, 0.03 * g, 0.021 * g, 0.025));
    if (mu) parts.push(P(a, skin, mix(A, E, 0.3), mix(A, E, 0.65), 0.05 * g + mu * 0.025, 0.044 * g + mu * 0.02, 0.03));
    if (up) { parts.push(P(a, T, A, hem, 0.05 * g + mu * 0.035, 0.044 * g + mu * 0.028, 0.03, { m: tm }), Q(a, T, hem, 0.047 * g + mu * 0.028, 0.012, { m: tm })); if (long >= 1) parts.push(P(r, T, E, mix(E, W, 0.84), 0.043 * g + mu * 0.02, 0.034 * g + mu * 0.012, 0.03, { m: tm }), P(r, o.cuff ?? T, mix(E, W, 0.8), mix(E, W, 0.88), 0.037 * g + mu * 0.012, 0.039 * g + mu * 0.012, 0.01, { m: tm })); }
    // Jambes.
    const K = f.side(f.kn, s), N = f.side(f.an, s), l = 'leg' + n, h = 'shin' + n, leg = o.legLen ?? 1; if ((o.noLeg ?? '').includes(n)) { parts.push(P(l, L, [s * f.hp, 0.9, 0], mix([s * f.hp, 0.9, 0], K, 0.45), 0.075 * g + lk, 0.06 * g + lk, 0.03, { m: lm }), Q(l, 0x5a0f10, mix([s * f.hp, 0.9, 0], K, 0.5), 0.052 * g, 0.02, { m: M.WET })); continue; }
    parts.push(P(l, L, [s * f.hp, 0.89, 0], K, 0.074 * g + lk + mu * 0.02 - thin * 0.012, 0.045 * g + lk + mu * 0.01, 0.035, { m: lm }), Q(l, L, [K[0], K[1], K[2] + 0.012], 0.044 * g + lk, 0.03, { m: lm }));
    parts.push(P(h, skin, K, N, 0.04 * g, 0.027 * g, 0.025), P(h, skin, mix(K, N, 0.15), mix(K, N, 0.45), 0.044 * g + mu * 0.016, 0.034 * g + mu * 0.008, 0.03)); if (legs !== undefined) { const e = leg >= 1 ? 0.9 : leg; if (e > 0) parts.push(P(h, L, K, mix(K, N, e), 0.056 * g + mu * 0.012, 0.047 * g + mu * 0.008, 0.03, { m: lm }), Q(h, L, mix(K, N, e), 0.05 * g + mu * 0.008, 0.012, { m: lm })); }
    const F = 'foot' + n; if (bare) { parts.push(P(F, skin, [N[0], 0.05, -0.035], [N[0] + s * 0.012, 0.03, 0.1], 0.034, 0.026, 0.03)); for (let t = 0; t < 4; t++) m.hard(F, 'bead', skin, [N[0] + s * (t * 0.017 - 0.02), 0.022, 0.132 - t * 0.008], 0, [0.0105, 0.012, 0.02], M.SKIN, true); }
    else parts.push(P(F, shoes, [N[0], 0.05, -0.05], [N[0] + s * 0.008, 0.045, 0.03], 0.046, 0.044, 0.03, { m: M.LEATHER }), P(F, shoes, [N[0], 0.045, 0.02], [N[0] + s * 0.018, 0.036, 0.125], 0.043, 0.034, 0.03, { m: M.LEATHER }), P(o.boots ? h : F, shoes, [N[0], o.boots ? 0.26 : 0.1, N[2]], [N[0], 0.06, N[2]], o.boots ? 0.052 : 0.04, 0.045, 0.02, { m: M.LEATHER }));
  }
  for (const e of o.parts ?? []) parts.push(typeof e === 'function' ? e(f, m) : e);
  const R = o.rough ?? 0.004; m.flesh(o.cell ?? 0.0215, parts, { soft: 42, noise: (x, y, zz) => R * Math.sin(x * 21 + 1.3) * Math.sin(y * 27 + x * 9) * Math.sin(zz * 23 + 0.7) });
  if (!o.noFace) faceParts(m, f, o); hands(m, f, o);
  o.dress?.(m, f, o); return m;
}

// Cheveux : mèches sales qui pendent, ou calotte rase.
export function hair(m, f, { color = 0x1c1511, style = 'patchy', q = 1, seed = 7 } = {}) {
  const R = seeded(seed * 131 + 9), n = { patchy: 16, short: 34, long: 40, wild: 46 }[style], len = { patchy: 0.15, short: 0.075, long: 0.3, wild: 0.13 }[style];
  for (let i = 0; i < n; i++) {
    const a = (style === 'patchy' ? 0.9 + R() * 4.4 : 0.75 + i / n * 4.8), up = R(), e = style === 'short' || style === 'wild' ? up * 1.2 : up * 0.7, r = 0.088 * q, cx = Math.sin(a) * Math.cos(e), cz = Math.cos(a) * Math.cos(e), cy = Math.sin(e), l = len * (0.55 + R() * 0.7), wild = style === 'wild' ? 1 : 0, w = 0.02 + R() * 0.016, tx = Math.cos(a), tz = -Math.sin(a);
    m.sheet(color, 1, 3, (u, v) => { const o = r * (1.02 + v * (0.18 + wild * 0.9)), d = (u - 0.5) * w * (1 - v * 0.7); return f.H(cx * o + tx * d + Math.sin(v * 5 + i) * 0.007, 0.032 * q + cy * r + (wild ? cy * v * l : 0) - (wild ? 0.25 : 1) * l * v * v - v * 0.02, -0.016 + cz * o * 1.08 + tz * d); }, (u, v) => (style === 'long' ? ['head', 1 - v * 0.6, 'chest', v * 0.6] : ['head', 1, 'head', 0]), { m: [0, 0.7, 0, 0.15] });
  }
}
// Pan de tissu déchiré tournant autour du corps : blouse, manteau, jupe, chemise ouverte. a0..a1 : angles (0 = devant).
export function skirt(m, f, { color, hem, y0 = 1.02, y1 = 0.5, r0 = 0.135, r1 = 0.2, a0 = 0.35, a1 = 5.93, ragged = 0.08, seed = 3, n = 26, top = 'spine', flat = 0.85, mat } = {}) {
  const R = seeded(seed * 77 + 5), cut = Array.from({ length: n + 1 }, () => R() * ragged), z = f.cz * 0.3;
  m.sheet(color, n, 7, (u, v) => { const a = a0 + (a1 - a0) * u, r = r0 + (r1 - r0) * v + Math.sin(u * n * 0.85) * 0.012 * v, y = y0 + (y1 + cut[Math.round(u * n)] - y0) * v; return [Math.sin(a) * r * 1.12, y, z * (1 - v) + Math.cos(a) * r * flat]; }, (u, v) => { const a = a0 + (a1 - a0) * u, x = Math.sin(a), k = Math.max(0, v * 1.1 - 0.15) * 0.75 * Math.min(1, Math.abs(x) * 1.6 + 0.25); return v < 0.15 ? [top, 1 - v * 5, 'hips', v * 5] : ['hips', 1 - k, x < 0 ? 'legL' : 'legR', k]; }, { hem, m: mat });
}
// Col et bas de chemise.
export function collar(m, f, color, { r = 0.075, h = 0.045, open = 0.5, mat } = {}) {
  m.sheet(color, 18, 2, (u, v) => { const a = open + (6.283 - open * 2) * u; const k = r * (1 + v * 0.35 * Math.abs(1 - 2 * Math.abs(v - 0.5))) + v * 0.012; return [Math.sin(a) * k * 1.15, f.ay + 0.05 + (v < 0.5 ? v * 2 : 1 - (v - 0.5) * 1.5) * h - Math.cos(a) * 0.018, f.cz - 0.012 + Math.cos(a) * k]; }, 'chest', { m: mat });
}
export function hemline(m, f, color, { y0 = 1.0, y1 = 0.88, seed = 2, ragged = 0.05, r = 0.128, g = 1, a0 = 0, a1 = 6.283 } = {}) { skirt(m, f, { color, y0, y1, r0: r * g, r1: (r + 0.018) * g, a0, a1, ragged, seed, n: 30, flat: 0.8 }); }
