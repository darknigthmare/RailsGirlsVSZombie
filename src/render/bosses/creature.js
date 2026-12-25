// Corps à quatre pattes et pattes d'insecte : gabarit musclé en mètres, puis jeu d'acteur (pas, galop, bond, ruade, chute). x > 0 = gauche.
import { p } from './body.js';
import { cone, feather, seeded, T } from './geo.js';
import { clamp, ease, mix } from './actor.js';

const CLAW = p(0x2a2320, 'bone', { r: 0.3 });
// o : h garrot total, w demi-largeur, l longueur, head rayon ; skin, under, leg, paw peintures ; thick jambes ; hump bosse ; claws taille ; face(b, H).
export function beast(b, o) {
  const { h, w, l, head, skin, under = skin, leg = skin, paw = skin, thick = 1, hump = 0, claws = 1, cell = h * 0.0095, noise, tail = 0, tuck = 0.8, neck = 1 } = o; b.s = 1; b.B = { h, w, l };
  const H = b.H = { y: h * 0.82, z: l * 0.5 + head, r: head }, C = { y: h * 0.62, z: l * 0.26 }, R = { y: h * 0.6, z: -l * 0.3 };
  b.bone('root', null, 0, 0, 0).bone('hips', 'root', 0, R.y, R.z).bone('spine', 'hips', 0, h * 0.6, -l * 0.05).bone('chest', 'spine', 0, C.y, C.z * 0.8).bone('neck', 'chest', 0, h * 0.68, l * 0.4).bone('head', 'neck', 0, H.y, H.z - head * 0.8).bone('jaw', 'head', 0, H.y - head * 0.25, H.z - head * 0.35);
  if (tail) b.chain('tail', 'hips', 12, [0, h * 0.68, -l * 0.42], [0, 0, -tail]);
  const J = b.J = { sh: [w * 0.66, h * 0.62, l * 0.3], el: [w * 0.78, h * 0.37, l * 0.2], wr: [w * 0.74, h * 0.115, l * 0.27], hp: [w * 0.6, h * 0.6, -l * 0.32], kn: [w * 0.82, h * 0.38, -l * 0.21], hk: [w * 0.76, h * 0.2, -l * 0.42] };
  b.sym((k, n) => { const q = (nm, par, v) => b.bone(nm + n, par, k * v[0], v[1], v[2]); q('arm', 'chest', J.sh); q('fore', 'arm' + n, J.el); q('hand', 'fore' + n, J.wr); q('leg', 'hips', J.hp); q('shin', 'leg' + n, J.kn); q('foot', 'shin' + n, J.hk); });
  b.layer(cell, { k: w * 0.3, noise }); const X = (k, v, dy = 0, dz = 0) => [k * v[0], v[1] + dy, v[2] + dz], W = w * thick;
  b.f('chest', skin, [0, C.y, C.z], [0, C.y + h * 0.02, C.z - l * 0.16], w * 0.92, w * 0.86, { e: [0.92, 1.1, 1] }).f('spine', under, [0, C.y - h * 0.02, l * 0.05], [0, h * 0.62, -l * 0.18], w * 0.84, w * 0.8 * tuck, { e: [0.92, 1, 1] }).ball('hips', skin, [0, R.y + h * 0.01, R.z], w * 0.86, { e: [0.92, 1, 1.1] });
  if (hump) b.f('chest', skin, [0, C.y + w * 0.7, C.z - l * 0.02], [0, C.y + w * 0.5, -l * 0.05], w * 0.62 * hump, w * 0.45 * hump);
  b.f('neck', skin, [0, C.y + w * 0.25, C.z + w * 0.35], [0, H.y - head * 0.1, H.z - head * 0.9], w * 0.62 * neck, head * 0.92, { k: w * 0.35 }).f('neck', skin, [0, C.y - w * 0.2, C.z + w * 0.6], [0, H.y - head * 0.5, H.z - head * 0.7], w * 0.42 * neck, head * 0.55);
  for (let i = 0; i < 9; i++) b.ball(i < 4 ? 'chest' : i < 7 ? 'spine' : 'hips', skin, [0, h * 0.62 + w * (0.86 + (i < 4 ? hump * 0.3 : 0)), C.z - i * l * 0.068], w * 0.12, { k: w * 0.14 });
  b.sym((k, n) => {
    // Épaule, triceps, avant-bras ; cuisse, jarret, tendon ; côtes.
    const m = v => [k * mix(J.el[0], J.wr[0], v), mix(J.el[1], J.wr[1], v), mix(J.el[2], J.wr[2], v)];
    b.f('arm' + n, leg, X(k, J.sh, h * 0.07, -l * 0.02), X(k, J.sh, -h * 0.08), W * 0.4, W * 0.36, { e: [0.7, 1, 1.15] }).f('arm' + n, leg, X(k, J.sh, -h * 0.06, -l * 0.04), X(k, J.el, h * 0.02), W * 0.32, W * 0.23).f('arm' + n, leg, X(k, J.sh, -h * 0.05, l * 0.02), X(k, J.el, h * 0.02, w * 0.1), W * 0.24, W * 0.17).f('fore' + n, leg, X(k, J.el), m(0.4), W * 0.21, W * 0.19).f('fore' + n, leg, m(0.35), X(k, J.wr), W * 0.18, W * 0.125);
    b.f('leg' + n, leg, X(k, J.hp, h * 0.03, 0), X(k, J.kn, h * 0.05, -w * 0.05), W * 0.52, W * 0.3, { e: [0.72, 1, 1.15] }).f('leg' + n, leg, X(k, J.hp, -h * 0.04, -w * 0.3), X(k, J.kn, h * 0.02, -w * 0.15), W * 0.36, W * 0.22, { e: [0.8, 1, 1] }).ball('shin' + n, leg, X(k, J.kn, 0, w * 0.04), W * 0.22).f('shin' + n, leg, X(k, J.kn), X(k, J.hk), W * 0.21, W * 0.115).f('shin' + n, leg, X(k, J.kn, -h * 0.03, -w * 0.2), X(k, J.hk, h * 0.015, -w * 0.06), W * 0.13, W * 0.07);
    for (let i = 0; i < 5; i++) b.f('chest', skin, [k * w * 0.55, C.y + w * 0.5, C.z - w * 0.2 - i * l * 0.055], [k * w * 0.72, C.y - w * 0.45, C.z - w * 0.05 - i * l * 0.055], w * 0.085, w * 0.07, { k: w * 0.08 });
  });
  // Pattes et griffes.
  b.layer(cell * 0.75, { k: w * 0.1 }); b.sym((k, n) => {
    b.f('hand' + n, paw, X(k, J.wr), [k * J.wr[0], h * 0.05, J.wr[2] + w * 0.22], W * 0.15, W * 0.21, { e: [1.1, 0.9, 1] }).f('foot' + n, paw, X(k, J.hk), [k * J.hk[0], h * 0.055, J.hk[2] + w * 0.14], W * 0.125, W * 0.14).f('foot' + n, paw, [k * J.hk[0], h * 0.05, J.hk[2] + w * 0.14], [k * J.hk[0], h * 0.045, J.hk[2] + w * 0.34], W * 0.15, W * 0.19, { e: [1.1, 0.85, 1] });
    for (let i = 0; i < 4; i++) { const a = (i - 1.5) * 0.26; for (const [bn, v, dz] of [['hand' + n, J.wr, w * 0.3], ['foot' + n, J.hk, w * 0.42]]) { const x = k * v[0] + Math.sin(a) * W * 0.32, z = v[2] + dz + Math.cos(a) * W * 0.18; b.f(bn, paw, [k * v[0] + Math.sin(a) * W * 0.12, h * 0.05, v[2] + dz], [x, h * 0.035, z], W * 0.085, W * 0.075); if (claws) b.add(cone(W * 0.045 * claws, W * 0.26 * claws, 7), bn, CLAW, x + Math.sin(a) * W * 0.1, h * 0.028, z + W * 0.12, 1.85, a, 0); } }
  });
  b.layer(head * 0.055, { k: head * 0.16 }); o.face?.(b, H); return b;
}

// Pelage : mèches couchées vers l'arrière, plantées sur la peau. rows : [os, centre, angle min, angle max, nombre, longueur] ; angle 0 = dessus.
export function pelt(b, paints, rows, { seed = 3, lift = 0.32, wide = 0.2, flow = [0, -0.25, -1] } = {}) {
  const R = seeded(seed), X = new T.Vector3(), Y = new T.Vector3(), Z = new T.Vector3(), m = new T.Matrix4(), S = b.s;
  for (const [bone, c, a0, a1, n, len] of rows) for (let i = 0; i < n; i++) {
    const a = a0 + (a1 - a0) * (i + R() * 0.8) / n, o = [Math.sin(a), Math.cos(a), 0], q = b.skin([c[0], c[1], c[2] + (R() - 0.5) * len * 0.6], o), l = len * (0.65 + R() * 0.7);
    Y.set(o[0] * lift - flow[0] + (R() - 0.5) * 0.3, o[1] * lift + flow[1] * Math.abs(o[0]), flow[2]).normalize().negate(); Z.set(o[0], o[1], 0).addScaledVector(Y, -Y.dot(Z.set(o[0], o[1], 0))).normalize(); X.crossVectors(Y, Z);
    m.makeBasis(X, Y, Z).scale(new T.Vector3(S * l, S * l, S * l)).setPosition((q[0] - o[0] * l * 0.05) * S, (q[1] - o[1] * l * 0.05) * S, q[2] * S); b.put(feather(1, wide), bone, paints[Math.floor(R() * paints.length)], m);
  }
}

// Jeu d'acteur des quadrupèdes. style : { step longueur de foulée, w lourdeur }. post(G, c) ajuste avant la résolution.
export function prowl(e, dt, t, style = {}, post) {
  const { h, w, l } = e.body.B, J = e.body.J, G = e.G, g = e.g, q = e.q, f = e.foe, sp = Math.abs(e.speed) / e.holder.scale.x, k = clamp(sp / 0.5), run = clamp((sp - 2.6) / 3), step = (style.step ?? l * 0.42) * mix(1, 2.1, run), W = style.w ?? 1, slow = Math.sin(t * 2.2 + e.def.seed * 7), tr = Math.sin(t * 33) * 0.012 * h, before = e.walk;
  e.walk += e.moved / step; const c = e.walk; if (Math.floor(c * 2) !== Math.floor(before * 2) && k > 0.4 && !e.dead) { e.step = 1; e.fx?.dust?.(f.x, f.z, Math.round(2 + h), 0.25 * h); } else e.step = Math.max(0, (e.step ?? 0) - dt * 5);
  const leg = off => { let a = (c + off) % 1; if (a < 0) a += 1; const s = mix(0.64, 0.42, run); return a < s ? [mix(step * 0.5, -step * 0.5, a / s), 0, 0] : (a = (a - s) / (1 - s), [mix(-step * 0.5, step * 0.5, ease(a)), Math.sin(a * 3.1416) * h * mix(0.09, 0.2, run), Math.sin(a * 3.1416)]); };
  const F = [leg(mix(0, 0.05, run)), leg(mix(0.5, 0.17, run)), leg(mix(0.75, 0.62, run)), leg(mix(0.25, 0.72, run))], gal = Math.sin(c * 6.283) * run * k, sw = Math.sin(c * 6.283) * k * (1 - run), bob = Math.cos(c * 12.566) * (1 - run) * k;
  G.hips = [sw * 0.02 * w * W, bob * 0.012 * h + gal * 0.04 * h - k * 0.01 * h, 0]; G.hipsR = [-gal * 0.13, 0, sw * 0.05]; G.spineR = [gal * 0.16 + slow * 0.01, sw * 0.07, 0]; G.chestR = [gal * 0.12 + slow * 0.012, sw * 0.06, -sw * 0.05];
  G.neckR = [0.12 + run * 0.12 - gal * 0.12 + bob * 0.03, Math.sin(t * 0.6 + e.def.seed * 5) * 0.16 * (1 - run), 0]; G.headR = [0.05 - run * 0.1, Math.sin(t * 0.9 + 2) * 0.16 * (1 - run), Math.sin(t * 0.7) * 0.08]; G.jaw = [0.14 + 0.07 * Math.abs(Math.sin(t * (3 + run * 5)))];
  const foot = (v, a) => [v[0], a[1] * k, v[2] + a[0] * k, a[2] * k * 0.7]; G.handL = foot(J.wr, F[0]); G.handR = foot(J.wr, F[1]); G.footL = foot(J.hk, F[2]); G.footR = foot(J.hk, F[3]); G.lie = [0]; let rate = 13;
  const plant = (x, z1, z2) => { G.handL = [J.wr[0] + x, 0, J.wr[2] + z1, 0]; G.handR = [J.wr[0] + x, 0, J.wr[2] + z1 * 0.8, 0]; G.footL = [J.hk[0] + x, 0, J.hk[2] + z2, 0]; G.footR = [J.hk[0] + x, 0, J.hk[2] + z2 * 0.8, 0]; };
  if (g === 'raise') { plant(w * 0.12, l * 0.1, l * 0.06); G.hips = [0, -h * 0.13, -l * 0.08]; G.hipsR = [0.02, 0, 0]; G.spineR = [0.08, 0, 0]; G.chestR = [0.1, 0, 0]; G.neckR = [0.1, 0, 0]; G.headR = [-0.35, tr * 2, 0]; G.jaw = [0.35 + Math.abs(tr) * 4]; rate = 7; }
  if (g === 'rear') { plant(w * 0.15, 0, l * 0.12); G.hips = [0, h * 0.02, -l * 0.05]; G.hipsR = [-0.8, 0, 0]; G.spineR = [-0.2, 0, tr]; G.chestR = [-0.1, 0, 0]; G.neckR = [0.5, 0, 0]; G.headR = [0.2 + tr * 3, 0, 0]; G.jaw = [0.75]; const y = h * 0.78; G.handL = [w * 1.2, y, l * 0.12, 0.9]; G.handR = [w * 1.2, y * 1.1, l * 0.18, 0.9]; rate = 6; }
  if (g === 'slam' || g === 'swoop') { G.hips = [0, h * 0.04, 0]; G.hipsR = [-0.12, 0, 0]; G.spineR = [-0.12, 0, 0]; G.chestR = [-0.08, 0, 0]; G.neckR = [0, 0, 0]; G.headR = [-0.2, 0, 0]; G.jaw = [0.85]; G.handL = [w * 0.8, h * 0.3, l * 0.66, 1]; G.handR = [w * 0.8, h * 0.24, l * 0.7, 1]; G.footL = [w * 0.6, h * 0.12, -l * 0.66, 1.3]; G.footR = [w * 0.6, h * 0.08, -l * 0.7, 1.3]; rate = 12; }
  if (g === 'charge' && k < 0.3) { G.neckR = [0.3, 0, 0]; G.hips[1] = -h * 0.05; }
  if (g === 'stuck') { plant(w * 0.2, l * 0.02, l * 0.08); G.hips = [0, 0, l * 0.05]; G.hipsR = [0.16, tr * 3, 0]; G.spineR = [0.14, tr * 4, 0]; G.chestR = [0.1, 0, 0]; G.neckR = [0.55 + tr * 4, slow * 0.1, 0]; G.headR = [0.2, tr * 8, 0.12]; G.jaw = [0.4]; rate = 16; }
  if (g === 'kneel' || g === 'stagger') { plant(w * 0.12, l * 0.08, 0); G.hips = [0, -h * 0.14, 0]; G.hipsR = [0.24, 0, 0.05]; G.spineR = [0.06 + slow * 0.03, 0, 0]; G.chestR = [slow * 0.03, 0, 0]; G.neckR = [0.4 + slow * 0.04, 0.12, 0]; G.headR = [0.1 + slow * 0.05, 0, 0.18]; G.jaw = [0.55 + slow * 0.1]; rate = 6; }
  if (g === 'roar') { plant(w * 0.25, l * 0.06, 0); const z = Math.min(1, e.stateK * 4); G.hipsR = [-0.08, 0, 0]; G.neckR = [-0.35 * z, tr * 4, 0]; G.headR = [-0.35 * z + tr * 3, 0, 0]; G.jaw = [0.95 * z + Math.abs(tr) * 3]; rate = 9; }
  if (g === 'drink' || g === 'cast') { plant(w * 0.1, 0, 0); G.neckR = [0.5, 0, 0]; G.headR = [0.25 + slow * 0.1, 0, 0]; G.jaw = [0.3 + 0.3 * Math.abs(Math.sin(t * 6))]; }
  if (g === 'down' || g === 'dead') {
    // Couché sur le flanc s ; à terre, les pattes battent encore.
    const D = g === 'dead', z = D ? ease(clamp((e.dt - 0.5) / 0.7)) : ease(clamp(e.stateK / 0.45)), y = D ? ease(clamp(e.dt / 0.6)) : z, s = f.uid % 2 ? 1 : -1, br = D ? 0 : slow * 0.04; G.hips = [0, -h * mix(0.18 * y, 0.6 - w / h * 0.72, z), 0]; G.hipsR = [0, 0, s * 1.42 * z]; G.spineR = [0.05, 0, s * 0.06 * z]; G.chestR = [br, s * 0.06, 0]; G.neckR = [0.15, 0, s * 0.2 * z]; G.headR = [0.1 + br, 0, 0]; G.jaw = [0.5]; G.lie = [z * s];
    for (const [n, v, d] of [['handL', J.wr, 0.08], ['handR', J.wr, -0.02], ['footL', J.hk, -0.04], ['footR', J.hk, 0.08]]) { const side = n.endsWith('L') ? 1 : -1, up = side === s ? w * 0.95 : w * 0.16, kick = D ? 0 : Math.max(0, Math.sin(t * 5 + d * 40)) * 0.07 * h; G[n] = [mix(v[0], side * s * -h * 0.46, z), up * z * 0.55 + kick, v[2] + d * l, z]; }
    rate = 12; if (D && z >= 1 && !e.fell) { e.fell = true; e.fx?.dust?.(f.x, f.z, 20, 0.6 * h); e.fx?.ring?.(f.x, f.z, h * 1.8, [1.1, 0.9, 0.8], 0.6); }
  }
  G.neckR[0] -= e.flinch * 0.15; G.spineR[1] += e.flinch * e.flinchSide * 0.08; post?.(G, { g, q, t, k, run, slow, tr, c }); // Blessée, la bête épargne une patte avant ; le corps s'écrase sur chaque appui puis remonte.
  if (f.max > 1 && !e.dead) { const v = clamp(0.4 - f.hp / f.max, 0, 0.3) * 3 * k * (1 - run); G.neckR[0] += v * 0.2 * Math.max(0, sw); G.hips[1] -= v * 0.05 * h * Math.max(0, sw); G.chestR[2] += v * 0.08 * Math.max(0, sw); G.handL[1] += v * 0.04 * h * Math.max(0, -sw); }
  const C = e.damp(dt, style.rate?.[g] ?? rate), S = e.sag, m = Math.min(dt, 0.033); S[1] += (-S[0] * 170 - S[1] * 12) * m - (e.step === 1 ? 0.2 * Math.min(2, W) : 0); S[0] = clamp(S[0] + S[1] * m, -0.05, 0.04); C.hips[1] += S[0] * h * 0.5; gait(e, C); C.hips[1] -= S[0] * h * 0.5; return C;
}
export function gait(e, C) {
  const b = e.b, J = e.body.J, r = (n, v) => b[n].rotation.set(v[0], v[1], v[2]), H0 = b.hips.userData.rest, lie = C.lie?.[0] ?? 0, up = 1 - Math.abs(lie) * 0.7; b.hips.position.set(H0.x + C.hips[0] + e.fix.x, H0.y + C.hips[1] + e.fix.y, H0.z + C.hips[2] + e.fix.z); r('hips', C.hipsR); r('spine', C.spineR); r('chest', C.chestR); r('neck', C.neckR); r('head', C.headR); b.jaw.rotation.x = C.jaw[0];
  for (const [n, k] of [['L', 1], ['R', -1]]) { const a = C['hand' + n], f = C['foot' + n], c = Math.cos(a[3] * 1.3), s = Math.sin(a[3] * 1.3), c2 = Math.cos(f[3]), s2 = Math.sin(f[3]); e.ik('arm' + n, 'fore' + n, 'hand' + n, k * a[0], a[1] + J.wr[1], a[2], k * 0.15, 0, -1, 0, 0, -1); e.ik('leg' + n, 'shin' + n, 'foot' + n, k * f[0], f[1] + J.hk[1], f[2], k * 0.2, 0, 1, 0, 0, 1); e.face('hand' + n, -lie * 0.9, c * up, s, 0, -s, c); e.face('foot' + n, -lie * 0.9, c2 * up, s2, 0, -s2, c2); }
}

// Patte d'insecte : hanche a, genou dressé, pointe tip (repère du modèle). skitter() l'anime.
export function insectLeg(b, name, parent, a, tip, paint, r, { lift = 0.55, spikes = 6, blade = true } = {}) {
  const k = Math.sign(tip[0]) || 1, kn = [mix(a[0], tip[0], 0.42), Math.max(a[1], tip[1]) + lift, mix(a[2], tip[2], 0.45)], fo = [mix(a[0], tip[0], 0.86), mix(kn[1], tip[1], 0.55), mix(a[2], tip[2], 0.88)], at = v => kn.map((c, i) => mix(a[i], c, v)); b.bone(name + 'A', parent, ...a).bone(name + 'B', name + 'A', ...kn).bone(name + 'C', name + 'B', ...tip); (b.IL ??= {})[name] = { tip };
  const u = at(0.25), v2 = at(0.7); u[1] -= r * 0.4; v2[1] -= r * 0.3; b.f(name + 'A', paint, a, kn, r * 1.15, r * 0.75).f(name + 'A', paint, u, v2, r * 0.8, r * 0.5).ball(name + 'B', paint, kn, r * 0.95).f(name + 'B', paint, kn, fo, r * 0.72, r * 0.5).f(name + 'B', paint, fo, tip, r * 0.42, r * 0.1);
  for (let i = 0; i < spikes; i++) { const v = (i + 0.7) / spikes, P = kn.map((c, j) => mix(c, tip[j], v)); b.add(cone(r * 0.17, r * 0.95 * (1.2 - v * 0.6), 5), name + 'B', CLAW, P[0] + k * r * 0.65 * (1 - v * 0.6), P[1] + r * 0.2, P[2], 0, 0, -k * 1.1); } if (blade) b.add(cone(r * 0.26, r * 1.6, 6), name + 'A', CLAW, kn[0], kn[1] + r * 1.1, kn[2], 0, 0, -k * 0.35);
}
// Marche d'insecte : chaque pointe reste plantée puis enjambe. list : [[nom, phase]] ; off[nom] : cible imposée [x, y, z].
export function skitter(e, dt, list, { step = 1, lift = 0.4, off = {} } = {}) {
  e.ph = (e.ph ?? 0) + (e.moved + (Math.abs(e.vx) * 0.8 + Math.abs(e.vh)) * dt) / step; const k = e.smooth('sk', clamp((Math.abs(e.speed) + Math.abs(e.vh)) / 0.4), dt, 6);
  for (const [n, ph] of list) {
    const { tip } = e.body.IL[n], o = off[n], T = (e['tg' + n] ??= tip.slice()), w = e.smooth('of' + n, o ? 1 : 0, dt, 5); let a = (e.ph + ph) % 1; if (a < 0) a += 1; const s = 0.62, z = a < s ? mix(0.5, -0.5, a / s) : mix(-0.5, 0.5, ease((a - s) / (1 - s))), y = a < s ? 0 : Math.sin((a - s) / (1 - s) * 3.1416);
    if (o) for (let i = 0; i < 3; i++) T[i] = mix(T[i], o[i], 1 - Math.exp(-dt * 9)); e.ik(n + 'A', n + 'B', n + 'C', mix(tip[0], T[0], w), mix(tip[1] + y * lift * k, T[1], w), mix(tip[2] + z * step * k, T[2], w), Math.sign(tip[0]) * 0.5, 1, 0, 0, 1, 0);
  }
}
