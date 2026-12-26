// Corps humanoïde : squelette, chair, visage décharné, mains à doigts, vêtements en couches. Référence : 1,78 m, face vers +z.
import { Model, M, P, Q, mirror, seeded } from './build.js';
import { trunk, arm, leg, foot } from './anatomy.js';
import { skinPoint } from './relief.js';
const SCALP = new WeakMap();
import { WORN } from './worn.js';
import { shirt, trousers, tears, trims, shoe } from './clothes.js';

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

// face : { jaw: 'normal'|'hang'|'scream'|'torn'|'split', nose, eye, fat, teeth, half, ears, look } ; look : graine des traits, propre à chacun.
export function faceParts(m, f, o) {
  const { skin: S, face = {}, headScale: q = 1 } = o, trait = i => ((face.look ?? o.look ?? 5) * [7919, 104729, 1299709, 15485863][i] % 997) / 997, { jaw = 'normal', nose = !face.half && trait(0) > 0.4, eye = 0xffa040, fat = 0, fangs = 0, half = false, ears = true, blind = false, eyes = 2, look = o.look ?? 5 } = face, H = (x, y, z) => f.H(x * q, y * q, z * q), r = v => v * q, R = seeded(look * 53 + 11); for (let i = 0; i < 3; i++) R();
  const open = { normal: 0.012, hang: 0.03, scream: 0.075, torn: 0.05, split: 0.05 }[jaw], shade = o.skin2 ?? S, wide = 0.9 + R() * 0.07, brow = R() * 0.006, frown = 0.003 + R() * 0.006, bony = 0.8 + R() * 0.5, drop = R() * 0.004, long = (trait(1) - 0.5) * 0.016, chin = 0.85 + trait(2) * 0.4, vault = (trait(3) - 0.5) * 0.012, lips = nose && jaw !== 'torn' && jaw !== 'split', side = R() > 0.5 ? 1 : -1, GUM = 0x5e211f, parts = [
    P('head', S, H(0, 0.03 + vault, -0.03), H(0, 0.034 + brow + vault * 0.6, 0.012), r(0.084), r(0.079), 0.03, { w: wide }), P('head', S, H(0, -0.01, -0.052), H(0, 0.01, -0.03), r(0.068), r(0.07), 0.04, { w: 0.95 }),
    // Arcade froncée, tempes creuses, pommettes et leur arche.
    mirror(s => P('head', S, H(s * 0.012, 0.011 - frown * 0.5, 0.079), H(s * 0.052, 0.017 + frown, 0.06), r(0.0125 * bony), r(0.0115 * bony), 0.012, { fine: 1 })), Q('head', S, H(0, 0.012, 0.076), r(0.0125), 0.014),
    mirror(s => [P('head', S, H(s * 0.041, -0.029 - drop, 0.068), H(s * 0.064, -0.02, 0.04), r(0.0118 * bony + fat * 0.02), r(0.0105 * bony + fat * 0.02), 0.016), P('head', S, H(s * 0.064, -0.02, 0.04), H(s * 0.076, -0.012, 0.0), r(0.0092 + fat * 0.02), r(0.0095 + fat * 0.02), 0.016)]),
    P('head', shade, H(0, -0.045, 0.046), H(0, -0.052, 0.062), r(0.034), r(0.0275), 0.025), P('head', S, H(0, -0.06, -0.02), H(0, -0.03, 0.01), r(0.05), r(0.06), 0.04, { w: 0.95 })
  ];
  if (fat) parts.push(mirror(s => Q('jaw', S, H(s * 0.05, -0.085, 0.03), r(0.03 + fat * 0.03), 0.04)), P('head', S, H(-0.03, -0.13, 0.02), H(0.03, -0.13, 0.02), r(0.05), r(0.05), 0.05));
  if (nose) parts.push(P('head', S, H(0, 0.004, 0.082), H(0, -0.028, 0.102), r(0.0075), r(0.0115), 0.012, { fine: 1 }), mirror(s => Q('head', S, H(s * 0.011, -0.031, 0.093), r(0.0082), 0.006)), mirror(s => Q('head', DARK, H(s * 0.0065, -0.0395, 0.1), r(0.0042), 0.003, { cut: true })));
  else parts.push(P('head', S, H(0, 0.006, 0.083), H(0, -0.007, 0.09), r(0.0085), r(0.0075), 0.012), mirror(s => P('head', DARK, H(s * 0.0035, -0.014, 0.094), H(s * 0.008, -0.031, 0.09), r(0.0052), r(0.0085), 0.004, { cut: true, m: M.WET, fine: 1 })));
  if (ears) for (const s of [-1, 1]) if (s !== side || R() > 0.4) parts.push(P('head', S, H(s * 0.084, 0.006, -0.012), H(s * 0.081, -0.022, -0.004), r(0.0155), r(0.0095), 0.008, { w: 0.42 }), Q('head', undefined, H(s * 0.093, -0.004, -0.004), r(0.0095), 0.004, { cut: true })); else parts.push(Q('head', 0x6a1c1a, H(s * 0.084, -0.006, -0.008), r(0.012), 0.006, { cut: true, m: M.WET }));
  if (half && !m.clean) parts.push(Q('head', BONE, H(0.05, 0.01, 0.05), r(0.07), 0, { paint: true, m: M.BONE }), P('head', 0x6a1c1a, H(-0.012, 0.075, 0.05), H(-0.006, -0.06, 0.09), r(0.0095), r(0.0085), 0, { paint: true, m: M.WET }));
  // Mâchoire : un arc d'os mobile et ses muscles, ou rien, ou quatre mandibules.
  const jz = 0.052 - open * 0.25, jy = -0.098 - open - long * 0.6;
  if (jaw !== 'torn' && jaw !== 'split') parts.push(mirror(s => P('jaw', shade, H(s * 0.063, -0.05, 0.002), H(s * 0.032 * chin, jy, jz), r(0.0125), r(0.014), 0.018)), P('jaw', shade, H(-0.02 * chin, jy - 0.006, jz + 0.016), H(0.02 * chin, jy - 0.006, jz + 0.016), r(0.0155), r(0.0155), 0.018), mirror(s => Q('jaw', shade, H(s * 0.01, jy - 0.012, jz + 0.024), r(0.0105), 0.008)), mirror(s => P('jaw', S, H(s * 0.066, -0.03, -0.002), H(s * 0.05, -0.085 - open * 0.7, 0.03), r(0.0095), r(0.0078), 0.022)));
  parts.push(mirror(s => Q('head', undefined, H(s * 0.074, -0.056, 0.05), r(0.0245 * (1 - fat)), 0.022, { cut: true })), mirror(s => Q('head', undefined, H(s * 0.108, 0.012, 0.045), r(0.031), 0.03, { cut: true })));
  // Bouche : gencives à vif, lèvres rétractées, rides du nez au menton.
  const my = -0.078 - open * 0.5, mr = 0.0115 + open * 0.42; parts.push(P('head', GUM, H(-0.021, my, 0.072), H(0.021, my, 0.072), r(mr + 0.0065), r(mr + 0.0065), 0, { paint: true, m: M.WET }), P('head', DARK, H(-0.022, my, 0.073), H(0.022, my, 0.073), r(mr), r(mr), 0.006, { cut: true, m: M.WET, fine: 1 }));
  // Encore frais : lèvres gercées, joues pleines, ailes du nez.
  if (lips) { const top = my + mr + 0.0045, low = jy + 0.017; parts.push(mirror(s => [P('head', 0x7d4a42, H(0, top + 0.002, 0.0905), H(s * 0.029, top - 0.003, 0.074), r(0.0062), r(0.0036), 0.004, { fine: 1 }), P('jaw', 0x7d4a42, H(0, low, jz + 0.043), H(s * 0.026, low + 0.004, jz + 0.03), r(0.0066), r(0.0036), 0.004, { fine: 1 }), P('head', S, H(s * 0.052, -0.03, 0.05), H(s * 0.05, -0.062, 0.036), r(0.0165), r(0.0135), 0.022)])); }
  if (fat < 0.4) parts.push(mirror(s => ({ bone: 'head', a: H(s * 0.017, -0.026, 0.088), b: H(s * 0.036, -0.066, 0.074), ra: r(0.0115), fold: r(0.0042) })), [0.034, 0.048, 0.062].map((y, i) => ({ bone: 'head', a: H(-0.038 + i * 0.004, y + brow, 0.079 - i * 0.006), b: H(0.036, y + brow + 0.003, 0.079 - i * 0.006), ra: r(0.0105), fold: r(0.0024) })));
  // Joue arrachée : les molaires se voient de côté.
  const torn = !fat && jaw !== 'split' && R() > 0.45; if (torn && !m.clean) { parts.push(P('head', 0x5a1a18, H(side * 0.045, -0.062, 0.064), H(side * 0.058, -0.056, 0.036), r(0.0125), r(0.0095), 0.005, { cut: true, m: M.WET, fine: 1 })); for (let i = 0; i < 4; i++) for (const d of [1, -1]) m.hard(d > 0 ? 'head' : 'jaw', [0.0068, 0.0105, 0.0075, 0.002], TOOTH, H(side * (0.034 + i * 0.0042), -0.061 - d * 0.006 - (d < 0 ? open * 0.6 : 0), 0.066 - i * 0.0085), [0, side * 0.9, 0], q, M.BONE, true); }
  // Plaie du crâne : la peau s'ouvre sur l'os.
  if (R() > 0.55) { const a = side * (0.5 + R()), x = Math.sin(a) * 0.066, z = Math.cos(a) * 0.06 - 0.015; parts.push(P('head', BONE, H(x, 0.085, z), H(x * 1.15, 0.062, z * 1.2), r(0.0165), r(0.012), 0.003, { cut: true, gore: true, m: M.BONE, fine: 1 })); }
  // Orbites profondes, paupières tombantes.
  const list = eyes === 1 ? [1] : [-1, 1]; if (!blind) for (const s of list) parts.push(Q('head', lips ? 0x32140f : DARK, H(s * 0.034, -0.006, 0.088), r(lips ? 0.0185 : 0.0215), 0.009, { cut: true, m: [0, 0, 0, 0.3], fine: 1 }), P('head', S, H(s * 0.017, -0.001 - frown * 0.55, 0.0838), H(s * 0.051, 0.0028, 0.0715), r(0.0062), r(0.0056), 0.004), P('head', shade, H(s * 0.02, -0.0165, 0.081), H(s * 0.048, -0.0175 - drop, 0.07), r(0.0042), r(0.0048), 0.005));
  // Cou décharné : tendons, trachée, veine.
  const nx = f.nx ?? 0; parts.push(P('chest', S, [nx, f.ay - 0.02, f.cz - 0.01], H(0, -0.1, -0.035), 0.05 + fat * 0.02, r(0.042 + fat * 0.02), 0.03), P('head', S, H(0, -0.12, -0.035), H(0, -0.05, -0.03), r(0.041 + fat * 0.02), r(0.044), 0.03), mirror(s => P('head', S, H(s * 0.052, -0.062, -0.018), [nx + s * 0.018, f.ay + 0.012, f.cz + 0.05], 0.0095, 0.0078, 0.014)), P('head', S, H(0, -0.1, 0.004), [nx, f.ay + 0.02, f.cz + 0.036], r(0.0115), 0.0095, 0.012), Q('head', S, H(0, -0.115, 0.006), r(0.0125), 0.008));
  for (const e of o.headParts ?? []) parts.push(e(f, H, r));
  m.flesh(0.0094 * Math.max(1, q), parts, { soft: 85, noise: o.rough ? (x, y, z) => { const a = Math.sin(x * 61 + y * 37 + 2), b = Math.sin(y * 71 - z * 43 + a * 1.7), c = Math.sin(z * 83 + x * 29 + b * 1.4); return o.rough * 0.42 * (a * b + 0.6 * b * c) * (0.55 + 0.45 * Math.sin(y * 23 + x * 17 + 1)); } : undefined }); SCALP.set(f, m.patches.at(-1).parts);
  if (!blind) for (const s of list) { m.hard('head', 'ball', s === side ? 0x7d745c : 0x958a6c, H(s * 0.034, -0.0065, 0.0685), 0, r(0.0148), M.WET); m.hard('head', 'bead', eye, H(s * 0.0345, -0.0062, 0.0792), 0, [r(0.0066), r(0.0066), r(0.0052)], M.GLOW, 'eye'); }
  // De loin seulement : une rangée de dents pâles, pour que la bouche se lise encore.
  if (jaw !== 'torn' && jaw !== 'split') { m.hard('head', [0.046, 0.013, 0.02, 0], TOOTH, H(0, -0.07, 0.083), 0, q, M.BONE, 'far'); m.hard('jaw', [0.04, 0.011, 0.02, 0], 0x8a7440, H(0, jy + 0.02, jz + 0.03), 0, q, M.BONE, 'far'); }
  if (open > 0.04) m.hard('head', 'bead', 0x2a0708, H(0, -0.085, 0.02), 0, [r(0.032), r(0.045), r(0.03)], M.WET);
  if (jaw === 'hang' || jaw === 'scream') m.tube('jaw', 0x7a2c34, [H(0, jy + 0.02, 0.02), H(0.002, jy + 0.026, 0.05), H(0.006, jy + 0.016, jz + 0.034)], u => r(0.0125 * (1 - u * 0.45)), { sides: 6 });
  const teeth = (bone, y, z, dir, n, big) => { for (let i = 0; i < n; i++) { const lost = R() < 0.14, a = (i - (n - 1) / 2) / n * 2.5, l = big * (0.7 + R() * 0.6); if (lost && !fangs) continue; m.hard(bone, 'tooth', R() > 0.7 ? 0x8a7440 : TOOTH, H(Math.sin(a) * 0.029, y - dir * l * 0.4, z - (1 - Math.cos(a)) * 0.03), [dir > 0 ? Math.PI : 0, a, (R() - 0.5) * 0.4], [r(0.0054), r(l), r(0.005)], M.BONE, true); } };
  teeth('head', -0.064, 0.084, 1, 9, 0.015 + fangs); if (jaw !== 'torn' && jaw !== 'split') teeth('jaw', jy + 0.014, jz + 0.034, -1, 8, 0.013 + fangs * 0.7);
  if (jaw === 'torn') { m.tube('head', 0x7a2430, [H(0, -0.07, 0.045), H(0.006, -0.11, 0.075), H(-0.004, -0.17, 0.07), H(0.008, -0.205, 0.062)], u => r(0.017 * (1 - u * 0.65)), { sides: 6 }); for (const s of [-1, 1]) m.tube('head', 0x6a1c1a, [H(s * 0.05, -0.06, 0.04), H(s * 0.052, -0.09, 0.045), H(s * 0.046, -0.12 - R() * 0.03, 0.04)], u => r(0.007 * (1 - u * 0.8)), { sides: 5 }); }
  if (jaw === 'split') for (const [i, a] of [0.6, -0.6, 2.5, -2.5].entries()) { const sx = Math.sin(a), sy = Math.cos(a) * 0.6 - 0.25; m.tube(i % 2 ? 'jaw' : 'head', S, [H(sx * 0.03, -0.06 + sy * 0.02, 0.05), H(sx * 0.085, -0.065 + sy * 0.07, 0.085), H(sx * 0.075, -0.07 + sy * 0.12, 0.135)], u => r(0.021 * (1 - u * 0.75)), { sides: 7, tip: 0x5b1418 }); m.hard(i % 2 ? 'jaw' : 'head', 'tooth', TOOTH, H(sx * 0.062, -0.07 + sy * 0.125, 0.152), [1.2, 0, sx], [r(0.007), r(0.035), r(0.007)], M.BONE); for (let k = 0; k < 3; k++) m.hard(i % 2 ? 'jaw' : 'head', 'tooth', TOOTH, H(sx * (0.05 + k * 0.012), -0.066 + sy * (0.05 + k * 0.022), 0.082 + k * 0.018), [1.4, 0, sx * 0.8], [r(0.0045), r(0.018), r(0.0045)], M.BONE, true); }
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
  const proxy = { clean: m.clean, patches: m.patches, flesh: (c, parts, opts) => m.flesh(c, parts.flat(3).map(p => ({ ...p, bone: map(p.bone) })), opts), hard: (b, g, c, p, r, ...a) => m.hard(map(b), g, c, p, r ? [r[0] + pitch, r[1] + yaw, r[2]] : [pitch, yaw, 0], ...a), tube: (b, ...a) => m.tube([b].flat().map(map), ...a), sheet: (...a) => m.sheet(...a) };
  const f = { H, head: at, ay: n[1], cz: n[2], nx: n[0] }; faceParts(proxy, f, { skin, face, headScale: scale, headParts, rough }); return { f, m: Object.assign(proxy, { J: m.J, bone: (...a) => m.bone(...a) }) };
}

// Au loin, les petites pièces d'une fiche d'usure ne comptent plus : seuls les grands pans de tissu et de métal restent.
function spare(raw, from) { for (const r of raw.slice(from)) { if (r.fine) continue; const lo = [9, 9, 9], hi = [-9, -9, -9]; for (let i = 0; i < r.pos.length; i++) { const c = i % 3; if (r.pos[i] < lo[c]) lo[c] = r.pos[i]; if (r.pos[i] > hi[c]) hi[c] = r.pos[i]; } if (Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) < 0.075) r.fine = true; } }

// Corps complet. Voir les fiches de roster*.js pour les options.
export function human(o) {
  const m = new Model(1.78), f = frame(o), { skin, top, legs, girth: g = 1, belly = 0, muscle: mu = 0, sleeve = 1, shoes = 0x17130f, bare = false, rags = 0, thin = 0, ribs = false, hump = 0 } = o; m.f = f; m.o = o; skeleton(m, f, o); o.setup?.(m, f);
  const key = JSON.stringify([skin, top, legs, g, f.zc, o.sleeve, o.arm, o.face, belly]); let hash = o.look ?? 7; for (let i = 0; i < key.length; i++) hash = (hash * 31 + key.charCodeAt(i)) % 99991; o.look ??= hash; const R = seeded(hash + 1); R();
  const body = [trunk(f, o, R)], cloth = []; if (top !== undefined) cloth.push(shirt(f, o, R)); if (legs !== undefined) cloth.push(trousers(f, o, R));
  for (const [n, s] of [['L', -1], ['R', 1]]) { const off = (o.noLeg ?? '').includes(n); body.push(arm(f, o, n, s), leg(f, o, n, s, off)); if (!off) { if (bare) foot(f, o, m, n, s); else shoe(m, f, o, n, s); } }
  // Les creux percent le vêtement un peu plus large que la chair ; la couleur touche les deux.
  for (const p of (o.parts ?? []).map(e => (typeof e === 'function' ? e(f, m) : e)).flat(3)) { const fabric = p.m?.[1] > 0.5; if (!fabric || p.cut) body.push(p); if (cloth.length && (fabric || p.cut || p.paint)) cloth.push(p.cut ? { ...p, ra: p.ra * 1.16, rb: (p.rb ?? p.ra) * 1.16, color: 0x2a0c0a } : p); }
  const C = cloth.flat(4), B = body.flat(4), N = o.rough ?? 0.004, cell = o.cell ?? 0.0205; if (C.length) C.push(...tears(m, f, o, C, R, o.tears ?? 3 + Math.floor(R() * 3)));
  const all = [...C, ...B]; m.skinAt = (from, dir, bones = ['hips', 'spine', 'chest']) => skinPoint(all, from, dir, bones);
  // Plaies et teintes de sa fiche d'usure, placées sur la surface exacte ; un creux perce aussi le vêtement, une tache de tissu ne va qu'au tissu.
  const w = WORN[o.worn]; for (const p of (w?.wounds?.(m, f, o.v) ?? []).flat(3)) { const fabric = p.m?.[1] > 0.5; if (!(fabric && C.length)) B.push(p); if (C.length && p.cut) C.push({ ...p, ra: p.ra * 1.16, rb: p.rb * 1.16, color: 0x2a0c0a }); else if (C.length && p.paint && !p.gore && p.m !== M.SKIN) C.push(p); }
  m.flesh(cell, B, { soft: 42, under: C, noise: (x, y, zz) => N * Math.sin(x * 21 + 1.3) * Math.sin(y * 27 + x * 9) * Math.sin(zz * 23 + 0.7) }); if (C.length) { m.flesh(cell, C, { soft: 42 }); trims(m, f, o, C); }
  if (!o.noFace) faceParts(m, f, o); hands(m, f, o);
  o.dress?.(m, f, o); if (w?.dress) { const n = m.raw.length; w.dress(m, f, o.v); spare(m.raw, n); } return m;
}

// Cheveux : mèches sales qui pendent, ou calotte rase. Une mèche = trois brins effilés, de longueurs inégales.
export function hair(m, f, { color = 0x1c1511, style = 'patchy', q = 1, seed = 7 } = {}) {
  const R = seeded(seed * 131 + 9), n = { patchy: 26, short: 60, long: 52, wild: 56 }[style], len = { patchy: 0.14, short: 0.05, long: 0.29, wild: 0.11 }[style], wild = style === 'wild' ? 1 : 0, list = SCALP.get(f), root = list?.[0].bone, core = f.H(0, 0.032 * q, -0.016);
  // Le cuir chevelu : une calotte de cheveux collés par la crasse, creusée de raies, pelée par plaques.
  if (list) { const c = color, k = { m: [0, 0.3, 0, 0.22] }, H = (x, y, z) => f.H(x * q, y * q, z * q), bald = style === 'patchy' ? 0.62 : 1, w = 0.94, up = style === 'short' ? 0 : 0.0025; list.push(P(root, c, H(0, 0.03 + 0.012 * bald, -0.038), H(0, 0.05 * bald + 0.004, -0.006 - (1 - bald) * 0.09), (0.0875 + up) * q, (0.0815 + up) * q, 0.004, { w, ...k }), P(root, c, H(0, 0.0, -0.05), H(0, -0.045, -0.052), 0.0745 * q, (style === 'long' ? 0.064 : 0.052) * q, 0.008, { w, ...k }), { bone: root, a: H(0, -0.02, -0.11), b: H(0, 0.1, -0.055), ra: 0.075 * q, ripple: 0.003 * q, freq: 330, dir: [1, 0.15 * Math.sin(seed), 0.25], side: seed });
    for (let i = 0; i < (style === 'patchy' ? 4 : 1); i++) { const a = 1 + R() * 4.2, y = 0.03 + R() * 0.07, z = Math.cos(a) * 0.085 - 0.02; list.push(Q(root, 0x8a5a4c, H(Math.sin(a) * 0.085, y, z), (0.014 + R() * 0.018) * q, 0, { paint: true, m: [0, 0, 0, 0.35] })); } }
  const skull = list?.filter(p => p.bone === root);
  // Un point du brin ne passe jamais sous la peau du crâne.
  const over = (p, h) => { const d = [p[0] - core[0], p[1] - core[1], p[2] - core[2]], l = Math.hypot(...d); if (!skull || d[1] < -0.09 * q) return p; const s = skinPoint(skull, core, d), n = Math.hypot(s[0] - core[0], s[1] - core[1], s[2] - core[2]) + h; return l >= n ? p : p.map((v, i) => core[i] + d[i] / l * n); };
  for (let i = 0; i < n; i++) {
    const a = (style === 'patchy' ? 1.1 + R() * 4.1 : 0.7 + (i * 0.618 % 1) * 4.9), e = (style === 'short' || wild ? R() * 1.35 : style === 'long' ? 0.15 + R() * 1.1 : R() * 0.65), r = 0.0865 * q, cx = Math.sin(a) * Math.cos(e), cz = Math.cos(a) * Math.cos(e), cy = Math.sin(e), tx = Math.cos(a), tz = -Math.sin(a), l0 = len * (0.6 + R() * 0.65);
    for (let k = 0; k < 3; k++) {
      const l = l0 * (0.7 + R() * 0.5), w = (style === 'short' ? 0.011 : 0.0085) + R() * 0.004, off = (k - 1) * 0.0085 + (R() - 0.5) * 0.004, bend = (R() - 0.5) * 0.03, ph = R() * 6;
      const w0 = w * 0.35, base = []; for (let j = 0; j <= 4; j++) base.push(null); m.sheet(color, 1, 4, (u, v) => { const lift = wild ? 0.95 * l / r : 0.05 + 0.12 * Math.sin(v * 1.6), o = r * (1.015 + v * lift), fall = wild ? 0.25 * l * v * v : Math.max(0, l * v - 0.03 * (1 - v) * cy), d = off + (u - 0.5) * (w0 + (w - w0) * Math.min(1, v * 2.5)) * (1 - v * v * 0.95) + bend * v * v + Math.sin(v * 5 + ph) * 0.003 * v; const p = f.H(cx * o + tx * d, 0.032 * q + cy * r * (1 - (wild ? 0 : v * 0.25)) + (wild ? cy * v * l : 0) - fall, -0.016 + cz * o * 1.06 + tz * d); if (u > 0.5) return base[Math.round(v * 4)] ? p.map((c, i) => c + base[Math.round(v * 4)][i]) : p; const g = over(p, 0.0015 + k * 0.0012 + (1 - Math.abs(v - 0.4)) * 0.002); base[Math.round(v * 4)] = g.map((c, i) => c - p[i]); return g; }, (u, v) => (style === 'long' ? ['head', 1 - v * 0.6, 'chest', v * 0.6] : ['head', 1, 'head', 0]), { m: [0, 0.35, 0, 0.3], fine: k > 0 });
    }
  }
}
// Pan de tissu déchiré tournant autour du corps : blouse, manteau, jupe, chemise ouverte. a0..a1 : angles (0 = devant).
export function skirt(m, f, { color, hem, y0 = 1.02, y1 = 0.5, r0 = 0.135, r1 = 0.2, a0 = 0.35, a1 = 5.93, ragged = 0.08, seed = 3, n = 26, top = 'spine', flat = 0.85, mat } = {}) {
  const R = seeded(seed * 77 + 5), cut = Array.from({ length: n + 1 }, () => R() * ragged), z = f.cz * 0.3, base = m.skinAt ? Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n, d = [Math.sin(a) * 1.12, 0, Math.cos(a) * flat], l = Math.hypot(d[0], d[2]); return [y0, y0 + (y1 - y0) * 0.3, y0 + (y1 - y0) * 0.65].map(y => { if (y < 0.86 || y > 1.5) return 0; const o = z * Math.max(0, (y - 1) / 0.43) * 3.3, p = m.skinAt([0, y, o], d); return Math.hypot(p[0], p[2] - o) / l + 0.007; }); }) : null;
  m.sheet(color, n, 7, (u, v) => { const a = a0 + (a1 - a0) * u, b = base?.[Math.round(u * n)], k3 = v * 3, fit = b ? (v < 0.33 ? b[0] + (b[1] - b[0]) * k3 : v < 0.66 && b[2] ? b[1] + (b[2] - b[1]) * (k3 - 1) : b[1] * 0.98) : 0, r = Math.max(fit, r0 + (r1 - r0) * v) + (Math.sin(u * n * 0.85) * 0.013 + Math.sin(u * n * 0.41 + seed) * 0.018 * v) * v, y = y0 + (y1 + cut[Math.round(u * n)] - y0) * v; return [Math.sin(a) * r * 1.12, y, z * (1 - v) + Math.cos(a) * r * flat]; }, (u, v) => { const a = a0 + (a1 - a0) * u, x = Math.sin(a), k = Math.max(0, v * 1.1 - 0.15) * 0.75 * Math.min(1, Math.abs(x) * 1.6 + 0.25); return v < 0.15 ? [top, 1 - v * 5, 'hips', v * 5] : ['hips', 1 - k, x < 0 ? 'legL' : 'legR', k]; }, { hem, m: mat });
}
// Col et bas de chemise.
export function collar(m, f, color, { r = 0.075, h = 0.045, open = 0.5, mat } = {}) {
  m.sheet(color, 18, 2, (u, v) => { const a = open + (6.283 - open * 2) * u; const k = r * (1 + v * 0.35 * Math.abs(1 - 2 * Math.abs(v - 0.5))) + v * 0.012; return [Math.sin(a) * k * 1.15, f.ay + 0.05 + (v < 0.5 ? v * 2 : 1 - (v - 0.5) * 1.5) * h - Math.cos(a) * 0.018, f.cz - 0.012 + Math.cos(a) * k]; }, 'chest', { m: mat });
}
export function hemline(m, f, color, { y0 = 1.0, y1 = 0.88, seed = 2, ragged = 0.05, r = 0.128, g = 1, a0 = 0, a1 = 6.283 } = {}) { skirt(m, f, { color, y0, y1, r0: r * g, r1: (r + 0.018) * g, a0, a1, ragged, seed, n: 30, flat: 0.8 }); }
