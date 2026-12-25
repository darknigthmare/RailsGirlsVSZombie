// Vêtements en vraies couches : une seconde peau plus ample, percée de trous qui laissent voir le corps, avec plis, ourlets, boutons, poches et lambeaux.
import { M, P, Q, mirror } from './build.js';
import { skinPoint } from './relief.js';
const mix = (p, q, t) => p.map((v, j) => v + (q[j] - v) * t), add = (p, x, y, z) => [p[0] + x, p[1] + y, p[2] + z];
const drape = (bone, a, b, ra, h, freq, dir, side) => ({ bone, a, b, ra: ra * 1.12, ripple: h * 1.45, freq: freq * 0.86, dir, drape: true, side });
const dark = (c, k = 0.72) => ((c >> 16 & 255) * k << 16) | ((c >> 8 & 255) * k << 8) | ((c & 255) * k);
export { dark };

export function shirt(f, o, R) {
  const { top: T, girth: g = 1, belly = 0, muscle: mu = 0, thin = 0, hump = 0, topM: tm = M.CLOTH, sleeve = 1 } = o, z = f.cz, tk = 0.0125, { ay, sh } = f, stiff = tm === M.CLOTH ? 1 : 0.6, e = { m: tm }, out = [
    P('spine', T, [0, 1.0, belly * 0.4], [0, 1.15, z * 0.4 + belly * 0.45], (0.103 - thin * 0.015 + belly) * g + tk, (0.102 - thin * 0.014 + belly * 0.8) * g + tk, 0.07, { s: 0.84, w: 1.12, m: tm }),
    mirror(s => P('chest', T, [s * 0.035, 1.24, z * 0.7], [s * 0.045, 1.35, z], 0.112 * g + tk, 0.107 * g + tk, 0.06, { s: 0.86, m: tm })), P('chest', T, [-sh * 0.85, ay, z - 0.012], [sh * 0.85, ay, z - 0.012], 0.049 * g + tk + mu * 0.03, 0.049 * g + tk + mu * 0.03, 0.05, e),
    mirror(s => P('chest', T, [s * 0.044, ay + 0.066, z - 0.024], [s * sh * 0.8, ay + 0.018, z - 0.01], 0.031 * g + tk * 0.7 + mu * 0.03, 0.04 * g + tk * 0.6 + mu * 0.02, 0.05, e))
  ];
  out.push(mirror(s => P('chest', T, [s * 0.068, 1.405, z - 0.084 * g], [s * 0.088, 1.26, z - 0.078 * g], 0.037, 0.028, 0.035, e)));
  if (o.bust) out.push(mirror(s => Q('chest', T, [s * 0.062, 1.315, z + 0.085], 0.057, 0.05, e)));
  if (mu) out.push(mirror(s => [P('chest', T, [s * 0.05, 1.36, z + 0.075 * g], [s * sh * 0.72, 1.39, z + 0.055 * g], 0.05 * g * mu + 0.03, 0.04 * g * mu + 0.03, 0.04, e), P('chest', T, [s * 0.09, 1.2, z - 0.06], [s * sh * 0.8, 1.37, z - 0.06], 0.05 * mu + tk, 0.06 * mu + tk, 0.06, e)]));
  if (hump) out.push(P('chest', T, [0, 1.4, z - 0.1], [0, 1.28, z - 0.11], hump + tk, hump * 0.8 + tk, 0.09, e));
  // Plis : la taille se tasse, le tissu tire depuis les aisselles.
  const a = R() * 6; out.push(drape('spine', [-0.09, 1.04, 0.06 + belly], [0.09, 1.07, 0.06 + belly], 0.1, 0.0065 * stiff, 150, [R() * 0.5 - 0.25, 1, 0], a), drape('spine', [-0.07, 1.06, -0.07], [0.07, 1.04, -0.07], 0.09, 0.006 * stiff, 140, [0.2, 1, 0], a + 2), mirror(s => drape('chest', [s * sh * 0.78, 1.33, z + 0.05], [s * 0.05, 1.2, z + 0.09], 0.06, 0.0048 * stiff, 120, [s * 0.75, 1, 0], a + s)));
  for (const [i, [n, s]] of [['L', -1], ['R', 1]].entries()) {
    const long = typeof sleeve === 'number' ? sleeve : sleeve[i]; if (!(long > 0)) continue; const E = f.side(f.el, s), W = f.side(f.wr, s), A = [s * sh, ay, z - 0.005], a = 'arm' + n, r = 'fore' + n, hem = long < 1 ? mix(A, E, 0.35 + long * 0.6) : E, w = 0.044 * g + mu * 0.028 + 0.005;
    out.push(P(a, T, add(A, s * 0.004, 0.006, 0), hem, 0.0515 * g + mu * 0.037 + 0.0065, w, 0.03, e), Q(a, T, hem, w + 0.0025, 0.008, e));
    if (long < 1) out.push(P(a, undefined, hem, add(hem, s * 0.012, -0.06, 0), w * 0.86, w * 1.05, 0.004, { cut: true, m: tm }), drape(a, mix(A, hem, 0.5), hem, 0.06, 0.004 * stiff, 130, [0.3, 1, 0.2], a.length + R() * 5));
    else {
      const C = mix(E, W, 0.86); out.push(P(r, T, E, C, 0.042 * g + mu * 0.02, 0.034 * g + mu * 0.012, 0.03, e), P(r, o.cuff ?? dark(T, 0.85), mix(E, W, 0.8), C, 0.036 * g + mu * 0.012, 0.0385 * g + mu * 0.012, 0.006, e), P(r, undefined, C, mix(E, W, 1.1), 0.031 * g + mu * 0.01, 0.045 * g, 0.004, { cut: true, m: tm }));
      out.push(drape(r, mix(A, E, 0.72), mix(E, W, 0.35), 0.058 * g + mu * 0.02, 0.0072 * stiff, 165, [0.15, 1, 0.3], R() * 6), drape(r, mix(E, W, 0.55), C, 0.045 * g, 0.0045 * stiff, 190, [0.1, 1, 0], R() * 6));
    }
  }
  return out;
}
export function trousers(f, o, R) {
  const { legs: L, girth: g = 1, belly = 0, muscle: mu = 0, thin = 0, legsM: lm = M.CLOTH, legLen = 1 } = o, lk = 0.0125, e = { m: lm }, k = lm === M.CLOTH ? 1 : 0.6, out = [P('hips', L, [-f.hp * 0.6, 0.93, -0.012], [f.hp * 0.6, 0.93, -0.012], 0.1 * g + lk, 0.1 * g + lk, 0.06, { s: 0.9, m: lm }), P('hips', L, [0, 0.95, belly * 0.3], [0, 1.0, belly * 0.36], (0.1 - thin * 0.014 + belly * 0.72) * g + lk, (0.1 - thin * 0.016 + belly * 0.85) * g + lk, 0.05, { s: 0.85, w: 1.12, m: lm })];
  out.push(drape('hips', [-0.08, 0.89, 0.07], [0.08, 0.89, 0.07], 0.08, 0.006 * k, 130, [0.5, 1, 0], R() * 6));
  for (const [n, s] of [['L', -1], ['R', 1]]) {
    const K = f.side(f.kn, s), N = f.side(f.an, s), A = [s * f.hp, 0.9, 0], l = 'leg' + n, h = 'shin' + n; out.push(Q('hips', L, [s * 0.05, 0.915, -0.046 * Math.min(1.15, g)], 0.066 * Math.min(1.2, g) + lk * 0.8, 0.04, e));
    if ((o.noLeg ?? '').includes(n)) { out.push(P(l, L, A, mix(A, K, 0.42), 0.075 * g + lk, 0.066 * g + lk, 0.03, e)); continue; }
    out.push(P(l, L, [s * f.hp, 0.89, 0], K, 0.074 * g + lk + mu * 0.022 - thin * 0.01, 0.045 * g + lk + mu * 0.01, 0.035, e), P(l, L, add(mix(A, K, 0.2), s * 0.008, 0, 0.018), add(mix(A, K, 0.72), 0, 0, 0.014), 0.055 * g + mu * 0.028 + lk, 0.038 * g + mu * 0.014 + lk, 0.03, e), Q(l, L, add(K, 0, 0, 0.012), 0.046 * g + lk, 0.03, e));
    const u = legLen >= 1 ? 0.9 : legLen; if (u > 0) { const B = mix(K, N, u), w = 0.047 * g + mu * 0.008; out.push(P(h, L, K, B, 0.055 * g + mu * 0.014, w, 0.03, e), Q(h, L, B, w + 0.003, 0.008, e), P(h, undefined, B, add(B, 0, -0.07, 0), w * 0.86, w * 1.1, 0.004, { cut: true, m: lm }), drape(h, mix(K, N, u * 0.72), B, 0.06 * g, 0.0065 * k, 150, [0.2, 1, 0.15], R() * 6)); }
    out.push(drape(h, mix(A, K, 0.8), mix(K, N, 0.2), 0.068 * g, 0.0068 * k, 140, [0.25 * s, 1, 0.25], R() * 6));
  }
  return out;
}
// Déchirures : trois entailles qui se croisent, et deux lambeaux qui pendent au bord.
export function tears(m, f, o, cloth, R, n) {
  const sites = []; for (const [k, s] of [['L', -1], ['R', 1]]) {
    const E = f.side(f.el, s), W = f.side(f.wr, s), K = f.side(f.kn, s), N = f.side(f.an, s), A = [s * f.sh, f.ay, f.cz], H = [s * f.hp, 0.88, 0]; sites.push(['arm' + k, mix(A, E, 0.45), [s, 0, 0.5]], ['fore' + k, mix(E, W, 0.3), [s * 0.6, 0, 0.8]], ['leg' + k, mix(H, K, 0.55), [s * 0.4, 0, 1]], ['shin' + k, add(K, 0, -0.01, 0), [s * 0.2, 0, 1]], ['shin' + k, mix(K, N, 0.55), [s, 0, 0.4]], ...(s > 0 ? [['chest', [s * 0.05, 1.3, f.cz], [s * 0.7, 0, 1]]] : []), ['spine', [s * 0.03, 1.08, 0], [s, 0, 0.7]], ['chest', [s * 0.05, 1.28, f.cz], [s * 0.4, 0, -1]]);
  }
  const cuts = []; for (let i = 0; i < n && sites.length; i++) {
    const [bone, from, dir] = sites.splice(Math.floor(R() * sites.length), 1)[0], parts = cloth.filter(p => p.bone === bone || p.bone === { chest: 'spine', spine: 'chest' }[bone]); if (!parts.length) continue; const c = parts.find(p => p.color !== undefined && !p.cut); if (!c) continue;
    const l = Math.hypot(...dir), d = dir.map(v => v / l), p = skinPoint(parts, from, dir), side = [d[2], 0, -d[0]], r = 0.017 + R() * 0.009, tilt = (R() - 0.5) * 1.6; if (Math.hypot(p[0] - from[0], p[2] - from[2]) < 0.012) continue;
    const spot = (u, v) => [p[0] + side[0] * u + d[0] * 0.003, p[1] + v, p[2] + side[2] * u + d[2] * 0.003], L = 0.022 + R() * 0.03;
    cuts.push(P(bone, dark(c.color, 0.4), spot(-L, -L * tilt), spot(L, L * tilt), r * 0.75, r, 0.004, { cut: true, m: c.m, fine: 1 }), P(bone, dark(c.color, 0.4), spot(L * 0.2, -L * 0.9), spot(L * 0.5, L * 0.6), r * 0.8, r * 0.7, 0.004, { cut: true, m: c.m }), Q(bone, dark(c.color, 0.4), spot(-L * 0.7, L * 0.4), r * 0.75, 0.004, { cut: true, m: c.m }));
    for (const q of [-0.5, 0.45]) { const w = 0.016 + R() * 0.014, h = 0.035 + R() * 0.05, T = spot(L * q, -r * 0.7 - Math.abs(L * tilt) * 0.5); m.sheet(dark(c.color, 0.9), 1, 3, (u, v) => { const x = (u - 0.5) * w * (1 - v * 0.8), b = 0.006 + Math.sin(v * 2.6) * 0.016; return [T[0] + side[0] * x + d[0] * b, T[1] - v * h, T[2] + side[2] * x + d[2] * b]; }, bone, { hem: 0x3a1512, m: c.m, fine: true }); }
  }
  return cuts;
}
// Pièce cousue qui suit la surface : poche, écusson, rabat.
export function sew(m, cloth, bone, color, from, dir, w, h, out = 0.0035, mat = M.CLOTH) {
  const l = Math.hypot(dir[0], dir[2]), side = [dir[2] / l, 0, -dir[0] / l]; m.sheet(color, 4, 4, (u, v) => { const x = (u - 0.5) * w * (1 - 0.12 * v), p = skinPoint(cloth, [from[0] + side[0] * x, from[1] + (0.5 - v) * h, from[2] + side[2] * x], dir, bone === 'hips' ? ['hips', 'legL', 'legR'] : ['chest', 'spine']), e = u === 0 || u === 1 || v === 0 || v === 1 ? 0 : out; return [p[0] + dir[0] / l * e, p[1], p[2] + dir[2] / l * e]; }, bone, { m: mat, hem: color });
}
// Boutonnière, boutons, poches, braguette : posés sur la surface réelle du vêtement.
export function trims(m, f, o, cloth) {
  const soft = p => p === undefined || p === M.CLOTH, at = (from, dir, bones) => skinPoint(cloth, from, dir, bones);
  if (o.top !== undefined && soft(o.topM) && o.trim !== false) {
    const long = (Array.isArray(o.sleeve) ? Math.max(...o.sleeve) : o.sleeve ?? 1) >= 1, c = o.top, b = [0, 1, 2, 3, 4, 5].map(i => { const y = 1.0 + i * 0.07; return at([0, y, f.cz * i / 6], [0, 0, 1], ['spine', 'chest']); });
    if (long) { m.sheet(dark(c, 0.86), 2, 10, (u, v) => { const k = (1 - v) * 5, i = Math.min(4, Math.floor(k)), p = mix(b[i], b[i + 1], k - i); return [p[0] + (u - 0.5) * 0.03, p[1], p[2] + 0.0035 + (u > 0.4 && u < 0.6 ? 0.0015 : 0)]; }, (u, v) => ['chest', 1 - v, 'spine', v]); b.forEach((p, i) => i !== 2 && m.hard(i > 2 ? 'chest' : 'spine', 'bead', 0xb8b0a0, [p[0], p[1], p[2] + 0.006], 0, [0.0055, 0.0055, 0.0025], M.PLASTIC, true)); }
    if (long && !o.bust) { sew(m, cloth, 'chest', dark(c, 0.9), [-0.07, 1.33, f.cz], [-0.35, 0, 1], 0.052, 0.062); sew(m, cloth, 'chest', dark(c, 0.8), [-0.07, 1.362, f.cz], [-0.35, 0, 1], 0.056, 0.018, 0.006); }
  }
  if (o.legs !== undefined && soft(o.legsM) && o.trim !== false && (o.legLen ?? 1) > 0) {
    const c = o.legs; for (const s of [-1, 1]) { sew(m, cloth, 'hips', dark(c, 0.86), [s * 0.056, 0.915, -0.03], [s * 0.15, 0, -1], 0.066, 0.074); const q = at([s * 0.05, 0.955, 0.02], [s * 0.7, 0, 1], ['hips']), e = at([s * 0.06, 0.9, 0.02], [s, 0, 0.75], ['hips', 'leg' + (s < 0 ? 'L' : 'R')]); m.tube('hips', dark(c, 0.6), [q, mix(q, e, 0.5).map((v, i) => v + [s, 0, 1][i] * 0.004), e], 0.0032, { m: M.CLOTH, sides: 4, fine: true }); }
    const p = at([0, 0.965, 0.02], [0, 0, 1], ['hips']), q = at([0, 0.895, 0.02], [0, 0, 1], ['hips']); m.tube('hips', dark(c, 0.62), [[p[0] + 0.012, p[1], p[2]], [q[0] + 0.01, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2 + 0.002], q], 0.003, { m: M.CLOTH, sides: 4, fine: true });
  }
}
// Chaussure : semelle, tige, languette, lacets.
export function shoe(m, f, o, n, s) {
  const c = o.shoes ?? 0x17130f, F = 'foot' + n, x = f.an[0] * s, y = o.boots ? 0.27 : 0.105, e = { m: M.LEATHER };
  const parts = [P(F, c, [x, 0.048, -0.048], [x + s * 0.006, 0.046, 0.03], 0.042, 0.041, 0.03, e), P(F, c, [x + s * 0.004, 0.042, 0.03], [x + s * 0.014, 0.034, 0.112], 0.042, 0.034, 0.03, e), P(o.boots ? 'shin' + n : F, c, [x, y, f.an[2]], [x, 0.07, f.an[2]], o.boots ? 0.054 : 0.042, 0.043, 0.02, e), Q(o.boots ? 'shin' + n : F, c, [x, y, f.an[2]], o.boots ? 0.057 : 0.045, 0.006, e), P(o.boots ? 'shin' + n : F, undefined, [x, y + 0.004, f.an[2]], [x, y + 0.08, f.an[2]], o.boots ? 0.049 : 0.037, 0.06, 0.004, { cut: true, m: M.LEATHER }), { bone: F, a: [x - 0.04, 0.055, 0.075], b: [x + 0.04, 0.055, 0.075], ra: 0.013, fold: 0.005 }, { bone: F, a: [x - 0.04, 0.062, 0.052], b: [x + 0.04, 0.062, 0.052], ra: 0.012, fold: 0.004 }];
  m.flesh(0.0165, parts, { soft: 60 }); const K = 0x0c0b0a; m.hard(F, 'cyl', K, [x + s * 0.013, 0.011, 0.088], 0, [0.0405, 0.02, 0.058], M.RUBBER); m.hard(F, [0.066, 0.018, 0.12, 0.006], K, [x + s * 0.006, 0.011, 0.02], [0, s * 0.06, 0], 1, M.RUBBER); m.hard(F, 'cyl', K, [x, 0.017, -0.05], 0, [0.0385, 0.032, 0.0405], M.RUBBER);
  for (let i = 0; i < 4; i++) m.tube(F, 0x6a6458, [[x - 0.022, 0.081 - i * 0.004 + (i > 1 ? 0 : 0.008), 0.012 + i * 0.017], [x + 0.022, 0.081 - i * 0.004 + (i > 1 ? 0 : 0.008), 0.018 + i * 0.017]], 0.0028, { m: M.CLOTH, sides: 4, fine: true });
}
