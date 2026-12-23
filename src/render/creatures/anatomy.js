// Anatomie du corps nu : os, muscles et tendons sous la peau. Chaque fonction rend des pièces à sculpter.
import { M, P, Q, mirror } from './build.js';
const mix = (p, q, t) => p.map((v, j) => v + (q[j] - v) * t), add = (p, x, y, z) => [p[0] + x, p[1] + y, p[2] + z];

export function trunk(f, o, R) {
  const { skin: S, girth: g = 1, belly = 0, muscle: mu = 0, thin = 0, hump = 0 } = o, z = f.cz, { ay, sh } = f, dry = Math.max(0, 1 - belly * 9 - mu * 0.5), out = [
    P('hips', S, [-f.hp * 0.6, 0.93, -0.012], [f.hp * 0.6, 0.93, -0.012], 0.1 * g, 0.1 * g, 0.06, { s: 0.9 }), P('spine', S, [0, 1.03, belly * 0.4], [0, 1.15, z * 0.4 + belly * 0.45], (0.094 - thin * 0.024 + belly) * g, (0.1 - thin * 0.018 + belly * 0.8) * g, 0.07, { s: 0.82, w: 1.12 }),
    mirror(s => P('chest', S, [s * 0.035, 1.24, z * 0.7], [s * 0.045, 1.35, z], 0.112 * g, 0.106 * g, 0.06, { s: 0.85 })), P('chest', S, [-sh * 0.85, ay, z - 0.012], [sh * 0.85, ay, z - 0.012], 0.046 * g + mu * 0.03, 0.046 * g + mu * 0.03, 0.05)
  ];
  // Trapèzes, clavicules, creux du cou, omoplates et leur arête.
  out.push(mirror(s => [
    P('chest', S, [s * 0.036, ay + 0.078, z - 0.028], [s * sh * 0.8, ay + 0.012, z - 0.014], 0.031 * g + mu * 0.03, 0.036 * g + mu * 0.02, 0.045),
    P('chest', S, [s * 0.02, ay + 0.004, z + 0.066 * g], [s * sh * 0.5, ay + 0.028, z + 0.045 * g], 0.0088, 0.0098, 0.013, { fine: 1 }), P('chest', S, [s * sh * 0.5, ay + 0.028, z + 0.045 * g], [s * sh * 0.93, ay + 0.036, z + 0.004], 0.0098, 0.0112, 0.014),
    Q('chest', undefined, [s * sh * 0.42, ay + 0.052, z + 0.048], 0.02, 0.024, { cut: true }),
    P('chest', S, [s * 0.066, 1.405, z - 0.088 * g], [s * 0.088, 1.27, z - 0.082 * g], 0.024, 0.013, 0.026), P('chest', S, [s * 0.056, 1.4, z - 0.096 * g], [s * sh * 0.9, ay + 0.02, z - 0.05], 0.011, 0.012, 0.018)
  ]), Q('chest', undefined, [0, ay + 0.022, z + 0.075 * g], 0.013, 0.02, { cut: true }));
  if (belly < 0.06) out.push(mirror(s => ({ bone: 'chest', a: [s * 0.075, 1.15, z * 0.5 + 0.055], b: [s * 0.085, 1.3, z + 0.04], ra: 0.082 * g, ripple: 0.0026 + dry * 0.0022 + thin * 0.0022, freq: 178, dir: [s * 0.45, 1, -0.35], side: R() * 3, fine: 1 })), { bone: 'spine', a: [0, 1.0, 0.09], b: [0, 1.17, z * 0.5 + 0.085], ra: 0.03, fold: 0.005 });
  out.push(mirror(s => P('hips', S, [s * 0.062, 1.0, 0.052], [s * 0.112 * Math.min(1.2, g), 1.035, 0.012], 0.016, 0.014, 0.03)), Q('spine', undefined, [0, 1.055, 0.093 * g + belly * 1.05 - thin * 0.018], 0.0085, 0.012, { cut: true }));
  if (thin < 0.9 && !o.bust) out.push(mirror(s => [P('chest', S, [s * 0.046, 1.345, z + 0.068 * g], [s * sh * 0.7, 1.385, z + 0.043 * g], 0.036 * g, 0.026 * g, 0.03), P('chest', S, [s * 0.1, 1.2, z - 0.045], [s * sh * 0.78, 1.36, z - 0.045], 0.03 * g, 0.034 * g, 0.05)]));
  if (o.bust) out.push(mirror(s => Q('chest', S, [s * 0.062, 1.315, z + 0.082], 0.052, 0.05)));
  if (mu) out.push(mirror(s => [P('chest', S, [s * 0.05, 1.36, z + 0.075 * g], [s * sh * 0.72, 1.39, z + 0.055 * g], 0.05 * g * mu + 0.02, 0.04 * g * mu + 0.02, 0.035), P('chest', S, [s * 0.09, 1.2, z - 0.06], [s * sh * 0.8, 1.37, z - 0.06], 0.05 * mu, 0.06 * mu, 0.06), ...[0, 1, 2].map(i => Q('spine', S, [s * 0.034 * g, 1.04 + i * 0.056, 0.074 * g + belly + z * 0.12 * i], 0.026 * g, 0.012))]));
  if (hump) out.push(P('chest', S, [0, 1.4, z - 0.1], [0, 1.28, z - 0.11], hump, hump * 0.8, 0.09));
  out.push({ bone: 'chest', a: [0, 1.0, -0.075 * g], b: [0, 1.38, z - 0.09 * g], ra: 0.03, fold: 0.006 }); if (o.top === undefined || o.ribs) for (let i = 0; i < 8; i++) out.push(Q('chest', S, [0, 1.02 + i * 0.05, z * (i / 8) - 0.088 * g - (i > 2 ? 0.012 : 0)], 0.0135, 0.012));
  return out;
}
export function arm(f, o, n, s) {
  const { skin: S, girth: g = 1, muscle: mu = 0, thin = 0 } = o, E = f.side(f.el, s), W = f.side(f.wr, s), A = [s * f.sh, f.ay, f.cz - 0.005], a = 'arm' + n, r = 'fore' + n, t = 1 - thin * 0.22;
  return [
    P(a, S, A, E, (0.035 * g + mu * 0.026) * t, (0.026 * g + mu * 0.01) * t, 0.03), P(a, S, add(A, s * 0.008, 0.012, 0), mix(A, E, 0.42), (0.045 * g + mu * 0.036) * t, 0.022 * g, 0.03),
    P(a, S, add(mix(A, E, 0.36), 0, 0, 0.013), add(mix(A, E, 0.74), 0, 0, 0.01), (0.031 * g + mu * 0.034) * t, (0.024 * g + mu * 0.022) * t, 0.022), P(a, S, add(mix(A, E, 0.3), 0, 0, -0.015), add(mix(A, E, 0.72), 0, 0, -0.012), (0.03 * g + mu * 0.034) * t, (0.022 * g + mu * 0.018) * t, 0.022),
    Q(a, S, E, (0.029 * g + mu * 0.01) * t, 0.02), Q(r, S, add(E, 0, 0, -0.024 * g), 0.0125, 0.013), Q(r, S, add(E, s * 0.023 * g, 0, 0), 0.011, 0.014), Q(r, S, add(E, -s * 0.024 * g, 0, 0), 0.0105, 0.014),
    P(r, S, add(mix(E, W, 0.05), s * 0.01, 0, 0.008), add(mix(E, W, 0.42), s * 0.006, 0, 0.004), (0.031 * g + mu * 0.022) * t, (0.025 * g + mu * 0.014) * t, 0.022), P(r, S, add(mix(E, W, 0.1), -s * 0.01, 0, 0), add(mix(E, W, 0.5), -s * 0.004, 0, 0), (0.028 * g + mu * 0.018) * t, (0.022 * g + mu * 0.01) * t, 0.022),
    P(r, S, mix(E, W, 0.3), W, 0.022 * g * t, 0.0175 * g, 0.02, { w: 0.95 }), Q(r, S, add(mix(E, W, 0.94), s * 0.013 * g, 0, -0.013), 0.0098, 0.01), { bone: r, a: add(mix(E, W, 0.62), 0, 0, 0.018), b: add(W, 0, 0, 0.018), ra: 0.012, fold: 0.0035 }
  ];
}
export function leg(f, o, n, s, stump) {
  const { skin: S, girth: g = 1, muscle: mu = 0, thin = 0 } = o, K = f.side(f.kn, s), N = f.side(f.an, s), A = [s * f.hp, 0.9, 0], l = 'leg' + n, h = 'shin' + n, t = 1 - thin * 0.14;
  if (stump) return [P(l, S, A, mix(A, K, 0.45), 0.075 * g, 0.06 * g, 0.03), Q(l, 0x5a0f10, mix(A, K, 0.5), 0.052 * g, 0.02, { m: M.WET }), P(l, 0xc4b48c, mix(A, K, 0.45), mix(A, K, 0.62), 0.016, 0.019, 0.004, { m: M.BONE, gore: true })];
  return [
    P(l, S, A, K, (0.068 * g + mu * 0.016) * t, 0.034 * g + mu * 0.008, 0.035), P(l, S, add(mix(A, K, 0.2), s * 0.008, 0, 0.018), add(mix(A, K, 0.72), 0, 0, 0.014), (0.055 * g + mu * 0.026) * t, (0.036 * g + mu * 0.014) * t, 0.03), P(l, S, add(mix(A, K, 0.18), 0, 0, -0.022), add(mix(A, K, 0.75), 0, 0, -0.014), (0.05 * g + mu * 0.022) * t, (0.03 * g + mu * 0.01) * t, 0.03),
    Q('hips', S, [s * 0.05, 0.915, -0.044 * Math.min(1.15, g)], 0.064 * Math.min(1.2, g) * t, 0.04), P(l, S, add(mix(A, K, 0.72), -s * 0.016, 0, 0.018), add(mix(A, K, 0.88), -s * 0.014, 0, 0.02), 0.024 * g, 0.018 * g, 0.018),
    Q(l, S, K, 0.037 * g + mu * 0.006, 0.022), Q(h, S, add(K, 0, 0.006, 0.032 * g), 0.021 * g, 0.011, { s: 0.8 }), Q(h, S, add(K, 0, -0.05, 0.026 * g), 0.013, 0.014), P(h, S, add(K, 0, -0.03, 0.006), N, 0.031 * g * t, 0.0215 * g, 0.025),
    P(h, S, add(mix(K, N, 0.1), -s * 0.012, 0, -0.018), add(mix(K, N, 0.42), -s * 0.006, 0, -0.018), (0.034 * g + mu * 0.018) * t, (0.028 * g + mu * 0.01) * t, 0.022), P(h, S, add(mix(K, N, 0.1), s * 0.013, 0, -0.016), add(mix(K, N, 0.34), s * 0.01, 0, -0.016), (0.031 * g + mu * 0.018) * t, (0.024 * g + mu * 0.008) * t, 0.022),
    P(h, S, add(mix(K, N, 0.16), 0, 0, 0.017), add(mix(K, N, 0.85), 0, 0, 0.008), 0.0165, 0.0135, 0.016), P(h, S, add(mix(K, N, 0.55), 0, 0, -0.024), add(N, 0, -0.03, -0.034), 0.0105, 0.0105, 0.014), Q(h, S, add(N, s * 0.021, 0.008, 0), 0.0115, 0.01), Q(h, S, add(N, -s * 0.021, 0.014, 0.004), 0.0125, 0.01)
  ];
}
// Pied nu : talon, voûte, cou-de-pied, cinq orteils et leurs ongles.
export function foot(f, o, m, n, s) {
  const S = o.skin, F = 'foot' + n, x = f.an[0] * s, q = o.foot ?? 1, parts = [Q(F, S, [x, 0.034, -0.05], 0.029 * q, 0.02), P(F, S, [x, 0.066, -0.018], [x + s * 0.006, 0.034, 0.07], 0.028 * q, 0.02 * q, 0.03, { w: 1.1 }), P(F, S, [x - s * 0.014, 0.026, 0.03], [x - s * 0.016, 0.022, 0.088], 0.019 * q, 0.02 * q, 0.022), P(F, S, [x + s * 0.02, 0.02, -0.01], [x + s * 0.03, 0.018, 0.074], 0.017 * q, 0.0165 * q, 0.022)];
  for (let i = 0; i < 5; i++) { const a = -0.024 + i * 0.0145, r = i ? 0.0082 - i * 0.0004 : 0.0118, z = 0.1 - i * 0.0075; parts.push(P(F, S, [x + s * a * q, 0.02, z - 0.01], [x + s * a * 1.12 * q, 0.0125, z + (i ? 0.024 : 0.03)], r * q, r * 0.92 * q, 0.006)); m.hard(F, 'bead', 0x4a3c2c, [x + s * a * 1.12 * q, 0.02, z + (i ? 0.027 : 0.034)], [0.4, 0, 0], [r * 0.62 * q, 0.003, r * 0.6 * q], M.BONE, true); }
  m.flesh(0.0125 * q, parts, { soft: 70 });
}
