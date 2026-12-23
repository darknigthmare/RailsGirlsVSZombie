// Poses procédurales des humanoïdes, par état de la simulation. Rotation x négative d'un bras ou d'une cuisse : vers l'avant.
import * as T from 'three';
import { KIND } from '../../sim/posture.js';
const { sin, cos, max, min, abs, PI } = Math;
export const ease = k => { k = min(1, max(0, k)); return k * k * (3 - 2 * k); };
// Avancement du signal d'attaque, 0 à 1 ; au moins un peu, pour que le premier instant se voie déjà.
export const progress = f => (f.act ? 1 - f.act.left / (f.act.seconds || 1) : min(1, f.t ?? 0));
export const signal = f => (f.state === 'windup' || f.act ? KIND[f.act?.kind] ?? 'glow' : null);

export function waver(e, t, amp = 1) {
  for (const w of e.wavers) { const a = (0.16 + w.j * 0.05) * amp; w.b.rotation.x = w.x + sin(t * 2.3 + w.j * 0.9 + w.i * 2.1) * a; w.b.rotation.z = w.z + cos(t * 1.7 + w.j * 0.8 + w.i * 1.3) * a; }
  for (const s of e.sacs) s.b.scale.setScalar(1 + 0.09 * sin(t * 4.2 + s.i * 1.9));
}

export function human(e, dt, t) {
  const f = e.foe, b = e.b, g = e.S.gait, sd = f.seed * 6.28, run = g.run ?? 0, own = e.S.kind || run || g.guard || g.shield || g.squat || g.ape || f.boss ? 0 : 1, i1 = (f.seed * 17.3) % 1, i2 = (f.seed * 31.7 + 0.2) % 1, w = e.walk + own * i1 * 0.38 * sin(e.walk), s = sin(w), c = cos(w), st = f.state ?? 'walk', H = g.heavy ?? 0, hurt = e.flinch, moving = e.speed > 0.08, idle = moving ? 0 : 1;
  const R = (n, x, y = 0, z = 0) => b[n]?.rotation.set(x, y, z), rest = e.rest, live = e.S.gait.always ?? (f.crawl ? 'crawl' : null);
  // --- Marche ------------------------------------------------------------------------------
  const amp = (g.amp ?? 0.5) * (moving ? 1 : 0.12), limp = g.limp ?? 1, sway = g.sway ?? 1, reach = g.reach ?? 0.7;
  let ly = rest.y - abs(s) * 0.034 * amp * 1.6 - 0.008 - H * 0.01, hx = 0.04 + run * 0.16, hy = s * 0.12, hz = c * 0.055 * sway + (limp < 0.9 ? 0.06 : 0);
  let lx = s * amp * limp, rx = -s * amp, lk = max(0, -c) * amp * 1.45 * limp + 0.09 + H * 0.05, rk = max(0, c) * amp * 1.45 + 0.09 + H * 0.05; const spread = 0.035 + H * 0.06;
  let sx = 0.08 + (g.lean ?? 0) * 0.5 + run * 0.12 - hurt * 0.5, cx = 0.06 + (g.lean ?? 0) * 0.35 - hurt * 0.35, cz = (e.flinchSide ?? 0) * hurt * 0.3, sy = -s * 0.14 * sway;
  const tw = sin(t * 7 + sd) > 0.955 ? 0.35 : 0; let nx = -0.12 - (g.lean ?? 0) * 0.65 + sin(t * 2.1 + sd) * 0.07 - hurt * 0.5, ny = sin(t * 0.9 + sd * 2) * 0.28 + tw, nz = (f.seed - 0.5) * 0.55 + sin(t * 1.7 + sd) * 0.1 + (g.tilt ?? 0) * (f.seed > 0.5 ? 0.7 : -0.7), jaw = 0.06 + 0.07 * (1 + sin(t * 3.1 + sd)) + hurt * 0.3;
  const armA = [-reach * (0.75 + f.seed * 0.5) - s * (run ? 0.95 : 0.16), 0.06, 0.1], armB = [-reach * (0.35 + (1 - f.seed) * 0.6) + s * (run ? 0.95 : 0.16), -0.06, -0.1]; let foreA = -0.32 - run * 0.95 - reach * 0.2, foreB = -0.3 - run * 0.95 - reach * 0.1, hand = 0.35 - reach * 0.1, hz2 = 0;
  // Chacun marche à sa façon : pas heurté, jambe raide, épaule basse, bras mort qui ballotte.
  if (own) { if (i1 > 0.6) { rk *= 0.35; rx *= 0.8; hz += 0.05; } hz += (i2 - 0.5) * 0.09; cz += (0.5 - i2) * 0.16; sy += (i1 - 0.5) * 0.2; if (i2 > 0.68 && !g.armR) { armB[0] = 0.05 + s * 0.3; armB[2] = -0.04; foreB = -0.12 - max(0, s) * 0.15; } else if (i2 < 0.22 && !g.armL) { armA[0] = 0.05 - s * 0.3; armA[2] = 0.04; foreA = -0.12 - max(0, -s) * 0.15; } }
  if (g.ape) { armA[0] = -0.35 - s * 0.65; armB[0] = -0.35 + s * 0.65; foreA = foreB = -0.35; }
  if (g.guard) { foreA = -1.5 + s * 0.2; foreB = -1.5 - s * 0.2; armA[0] = -0.5 - s * 0.3; armB[0] = -0.5 + s * 0.3; nz *= 0.2; }
  if (g.armR === 'axe' || g.armR === 'tool' || g.armR === 'baton') { armB[0] = -0.2 + s * 0.18; foreB = -0.85; hand = 0.1; }
  if (g.armR === 'hold') { armB[0] = -0.75 + s * 0.05; foreB = -1.05; ny -= 0.25; } if (g.armL === 'hold') { armA[0] = -0.55 + s * 0.05; foreA = -0.75; ny *= 0.4; }
  if (g.shield) { armA[0] = -0.95; armA[2] = -0.12; foreA = -0.75; sy *= 0.3; nz *= 0.2; }
  if (g.squat) { ly -= g.squat * 0.34; lx -= g.squat * 0.85; rx -= g.squat * 0.85; lk += g.squat * 1.5; rk += g.squat * 1.5; hx += g.squat * 0.35; }
  if (g.raised) { armB[0] = -0.12 + sin(t * 1.5) * 0.06; armB[2] = 2.3 + sin(t * 2.6 + sd) * 0.07; foreB = -0.12; } // coude cassé, fusée brandie : jamais un bras tendu
  if (g.drag) { rx *= 0.35; rk *= 0.3; armB[0] = 0.12; foreB = -0.1; hz += 0.09; }
  if (g.dangle) { armA[0] = -0.15 - s * 0.2; armB[0] = -0.15 + s * 0.2; foreA = foreB = -0.15; }
  if (g.tall) { armA[2] = 0.3; armB[2] = -0.3; }
  if (g.wide) { armA[2] = -g.wide; armB[2] = g.wide; armA[0] = -0.12 - s * 0.3; armB[0] = -0.12 + s * 0.3; foreA = foreB = -0.35; }
  if (g.psy) { armA[0] = -0.5; armB[0] = -0.5; armA[2] = -0.55 + sin(t * 1.3) * 0.08; armB[2] = 0.55 - sin(t * 1.3) * 0.08; foreA = foreB = -0.9; hand = -0.5; }
  if (st === 'spin') hz2 = sin(min(1, (f.t ?? 0) * 3) * PI) * 0.7 * (f.dodge ?? (f.seed > 0.5 ? 1 : -1));
  // --- Attaque --------------------------------------------------------------------------------
  if (f.attack && st !== 'windup') {
    const a = t * (H > 0.5 ? 4.2 : 7) + sd, k = sin(a), k2 = sin(a + 1.9); lx = 0.2; rx = -0.26; lk = 0.12; rk = 0.3; sx = 0.2 + max(0, k) * 0.22 + (g.lean ?? 0) * 0.3; sy = k * 0.22; jaw = 0.3 + 0.25 * max(0, k); nx = -0.3; ny *= 0.3;
    if (g.shield || g.armR === 'axe' || g.armR === 'tool' || g.armR === 'baton') { const q = (a * 0.16) % 1, up = q < 0.6 ? ease(q / 0.6) : 1 - ease((q - 0.6) / 0.16); armB[0] = -0.5 - up * 2.2; armB[2] = 0.1; foreB = -0.25 - up * 0.75; sx = 0.32 - up * 0.45; if (!g.shield) { armA[0] = -0.9 - up * 0.6; foreA = -0.7; } }
    else { armA[0] = -1.35 - k * 0.8; armB[0] = -1.35 - k2 * 0.8; foreA = -0.4 - max(0, -k) * 0.8; foreB = -0.4 - max(0, -k2) * 0.8; hand = -0.2; }
  }
  // --- Signaux : 0,6 s au moins, lisibles de loin -----------------------------------------------
  const sig = signal(f), q = progress(f), k = ease(q * 1.6), shake = sin(t * 46) * 0.03 * q; e.flare = sig ? 1 + q * 2.2 : 1;
  if (sig) {
    lx = -0.12; rx = 0.14; lk = rk = 0.2; hy = 0; ny *= 0.2; nz *= 0.4;
    if (sig === 'crouch') { ly -= 0.36 * k; lx = rx = -1.25 * k; lk = rk = 1.9 * k; hx = 0.45 * k; sx = 0.4 * k; armA[0] = armB[0] = 0.55 * k; foreA = foreB = -0.7 * k; nx = -0.75 * k; jaw = 0.4 * k; }
    if (sig === 'scream') { sx = -0.32 * k; cx = -0.25 * k; nx = -0.5 * k + shake; jaw = 0.75 * k; armA[0] = armB[0] = -0.35 * k; armA[2] = -0.95 * k; armB[2] = 0.95 * k; foreA = foreB = -0.5; hand = -0.6 * k; }
    if (sig === 'raise') { armB[0] = -2.75 * k; armB[2] = 0.15; foreB = -0.12; hand = -0.2; nx = -0.25; jaw = 0.5 * k; sx = -0.08; }
    if (sig === 'radio') { armA[0] = -1.15 * k; armA[2] = 0.65 * k; foreA = -1.9 * k; nz = -0.35 * k; jaw = 0.35; }
    if (sig === 'over') { armA[0] = armB[0] = -2.75 * k; armA[2] = 0.18; armB[2] = -0.18; foreA = foreB = -0.65 * k; sx = -0.34 * k; cx = -0.15 * k; nx = -0.1; jaw = 0.5 * k; if (g.shield && !g.wide) { armA[0] = -0.95; foreA = -0.75; } }
    if (sig === 'stomp') { rx = -1.35 * k; rk = 1.35 * k; sx = -0.22 * k; armA[2] = -0.7 * k; armB[2] = 0.7 * k; }
    if (sig === 'throw') { const a = g.armL ? armA : armB; a[0] = -2.6 * k; if (g.armL) foreA = -1.1 * k; else foreB = -1.1 * k; sx = -0.25 * k; sy = 0.35 * k; }
    if (sig === 'spit') { sx = -0.42 * k; cx = -0.2 * k; nx = -0.45 * k; jaw = 0.7 * k; armA[0] = armB[0] = 0.5 * k; foreA = foreB = -0.5; }
    if (sig === 'reach') { armA[0] = armB[0] = -1.75 * k; armA[2] = -0.4 * k; armB[2] = 0.4 * k; foreA = foreB = -0.35 + shake; hand = -0.5 * k; sx = -0.15 * k; jaw = 0.35 * k; }
    if (sig === 'glow') { armA[0] = armB[0] = -0.5 * k; armA[2] = -0.5 * k; armB[2] = 0.5 * k; foreA = foreB = -1.3 * k; sx = 0.3 * k + shake * 2; cx = 0.2 * k; nx = 0.15 + shake * 2; jaw = 0.3; }
    if (sig === 'charge') { sx = 0.55 * k; cx = 0.2; nx = -0.75 * k; rx = 0.45 * k + sin(t * 9) * 0.25 * k; lx = -0.5 * k; lk = 0.7 * k; armA[0] = armB[0] = 0.5 * k; foreA = foreB = -0.9; ly -= 0.1 * k; }
  }
  if (st === 'charge') { sx = 0.62; cx = 0.2; nx = -0.8; armA[0] = 0.4 - s * 0.35; armB[0] = 0.4 + s * 0.35; foreA = foreB = -1.1; lx = s * 0.85; rx = -s * 0.85; }
  if (st === 'stuck') { sx = 0.7 + sin(t * 5) * 0.05; cx = 0.2; nx = 0.25 + sin(t * 3) * 0.1; lx = rx = -0.5; lk = rk = 0.85; ly -= 0.14; armA[0] = armB[0] = -0.75; armA[2] = armB[2] = 0; foreA = foreB = -0.15; }
  if (st === 'brace') { ly -= 0.24; lx = rx = -0.95; lk = rk = 1.45; hx = 0.2; sx = 0.35; armA[0] = armB[0] = -1.35; foreA = foreB = -1.6; nx = 0.1; }
  if (st === 'leap') { lx = 0.5; rx = 0.75; lk = 0.5; rk = 0.8; hx = 0.55; sx = 0.1; armA[0] = armB[0] = -2.4; foreA = foreB = -0.35; hand = -0.6; nx = -0.6; jaw = 0.7; }
  if (st === 'climb' || st === 'descend') { const a = sin(t * 6 + sd), v = st === 'climb' ? 1 : -1; hx = -0.12; sx = -0.1; cx = -0.1; armA[0] = -2.6 - a * 0.45 * v; armB[0] = -2.6 + a * 0.45 * v; armA[2] = -0.25; armB[2] = 0.25; foreA = -0.5 + a * 0.4; foreB = -0.5 - a * 0.4; lx = -1.0 + a * 0.5; rx = -1.0 - a * 0.5; lk = 1.45 - a * 0.4; rk = 1.45 + a * 0.4; nx = -0.55; hand = -0.7; }
  if (st === 'cling' || st === 'perch') { hx = 0.3; ly -= 0.3; lx = rx = -1.6; lk = rk = 2.1; armA[0] = armB[0] = -1.9; armA[2] = -0.3; armB[2] = 0.3; foreA = foreB = -0.5; nx = -0.6; ny = sin(t * 1.6 + sd) * 0.7; hand = -0.6; if (f.aboard) { armA[0] = -1.6 - sin(t * 14) * 0.4; armB[0] = -1.6 + sin(t * 14) * 0.4; } }
  if (st === 'eat') { ly -= 0.52; lx = -1.35; lk = 2.3; rx = -0.4; rk = 1.9; hx = 0.35; sx = 0.65; cx = 0.3; nx = 0.2 + sin(t * 9) * 0.18; armA[0] = -1.25 + sin(t * 4.5) * 0.35; armB[0] = -1.25 - sin(t * 4.5) * 0.35; foreA = -1.15 - sin(t * 4.5) * 0.5; foreB = -1.15 + sin(t * 4.5) * 0.5; jaw = 0.25 + 0.3 * sin(t * 13); }
  if (st === 'drink') { sx = 0.3; armA[0] = armB[0] = -1.45; armA[2] = -0.35; armB[2] = 0.35; foreA = foreB = -0.25; nx = -0.55 + sin(t * 5) * 0.06; jaw = 0.65; hand = -0.5; e.flare = 2 + sin(t * 8); }
  if (st === 'bind') { sx = -0.15; armA[0] = armB[0] = -1.55 + sin(t * 11) * 0.05; foreA = foreB = -0.1; lx = -0.45; rx = 0.35; lk = 0.4; nx = -0.2; }
  if (st === 'sway' || (idle && st === 'walk' && !f.attack && !sig)) { hz += sin(t * 1.4 + sd) * 0.09; sy += sin(t * 0.9 + sd) * 0.25; }
  if (st === 'husk' || f.husk) { nx = 0.75; nz = 0.35; sx = 0.15; armA[0] = -0.1 + s * 0.12; armB[0] = -0.1 - s * 0.12; foreA = foreB = -0.12; jaw = 0.5; }
  if (st === 'blink') { const n = floor(t * 7 + sd), r = i => (sin(n * 12.9 + i * 78.2) * 43758.5) % 1; armA[0] = -1.2 - r(1); armB[0] = -1.2 - r(2); armA[2] = r(3) * 0.8; nz = r(4); ny = r(5); sx = 0.3 + r(6) * 0.3; lx = r(7) * 0.6; rx = r(8) * 0.6; }
  if (st === 'swim') { hx = 0.9; sx = 0.1; armA[0] = -2.4 - s * 0.6; armB[0] = -2.4 + s * 0.6; lx = s * 0.4; rx = -s * 0.4; nx = -0.9; ly = rest.y * 0.8; }
  if (live === 'crawl') { const a = moving ? s : sin(t * 2 + sd) * 0.3; ly = 0.21 + (f.attack ? 0.06 : 0); hx = 1.3; hy = a * 0.12; hz = 0; sx = -0.05; cx = -0.28; sy = a * 0.2; nx = -0.9 + sin(t * 2.3 + sd) * 0.1; nz *= 0.6; armA[0] = -2.35 - a * 0.65; armB[0] = -2.35 + a * 0.65; armA[2] = -0.35; armB[2] = 0.35; foreA = -0.5 + a * 0.5; foreB = -0.5 - a * 0.5; hand = -0.7; lx = 0.1; rx = 0.16 + a * 0.12; lk = 0.05; rk = 0.1; jaw = 0.35; if (f.attack || sig) { armA[0] = -2.9 - max(0, sin(t * 7 + sd)) * 0.5; armB[0] = -2.5 - max(0, sin(t * 7 + sd + 2)) * 0.9; } }
  let lain = 0; if (st === 'sleep' || st === 'rise') {
    const d = st === 'sleep' ? 1 : 1 - ease(f.lie > 0 ? (f.t ?? 0) / ((f.t ?? 0) + f.lie) : (f.t ?? 0) / (f.act?.seconds ?? 1.1)); lain = d; const L = (a, v) => a + (v - a) * d; ly = L(ly, 0.13); hx = L(hx, -1.52 + (d < 1 ? (1 - d) * 0.5 : 0)); sx = L(sx, d < 1 ? 0.5 * d : 0.02); cx = L(cx, 0); nx = L(nx, 0.1); ny = L(ny, 0.5); nz = L(nz, 0.2); lx = L(lx, 0.05); rx = L(rx, d < 1 ? -0.9 * d * 1.2 : -0.12); rk = L(rk, d < 1 ? 1.3 : 0.2); lk = L(lk, 0.05); armA[0] = L(armA[0], 0.1); armB[0] = L(armB[0], -0.1); armA[2] = L(armA[2], -0.55); armB[2] = L(armB[2], 0.35); foreA = L(foreA, -0.3); foreB = L(foreB, -0.2); jaw = L(jaw, 0.25);
    // Le détail qui trahit le Sleeper : une main qui remue.
    hand = L(hand, sin(t * 11 + sd) * max(0, sin(t * 1.3 + sd)) * 0.55); if (st === 'sleep') e.flare = max(0.05, sin(t * 1.3 + sd) * 0.35);
  }
  if (g.backward && (f.backward ?? true)) { nx = -0.05; ny = sin(t * 1.1 + sd) * 0.9; }
  if (st === 'still' || (f.stun > 0 && !f.boss)) { ny += sin(t * 60) * 0.012; }
  // Couché, les jambes suivent le bassin au lieu de rester à la verticale.
  const hang = st === 'sleep' ? 0 : st === 'rise' ? 0.55 * (1 - lain) : 0.55; if (st === 'sleep') { armA[0] = 0.16; armB[0] = 0.2; foreA = foreB = -0.06; }
  // --- Application, avec fondu court à chaque changement d'état ------------------------------------
  b.hips.position.set(rest.x + hz * -0.25, ly, rest.z); R('hips', hx, hy, hz + hz2); R('spine', sx, sy, 0); R('chest', cx, sy * 0.8, cz); R('head', nx - hx * 0.35, ny, nz); R('jaw', jaw);
  R('armL', ...armA); R('armR', ...armB); R('foreL', foreA, 0, g.shield ? -0.7 : 0); R('foreR', foreB, 0, g.raised && armB[2] > 1.5 ? 0.8 + sin(t * 2.6 + sd + 0.6) * 0.14 : 0); R('handL', hand, 0, 0); R('handR', g.armR && g.armR !== 'hold' ? 0.15 : hand, 0, 0);
  R('legL', lx - hx * hang, 0, -spread); R('legR', rx - hx * hang, 0, spread); R('shinL', lk, 0, spread * 0.6); R('shinR', rk, 0, -spread * 0.6);
  // Têtes jumelles et bras greffés : chacun vit sa vie.
  if (b.headL && b.headR) { const q = f.attack ? 0.5 : 0.22; R('headL', nx - hx * 0.35 + sin(t * 2.3 + sd) * q * 0.6, 0.25 + sin(t * 1.1) * q, -0.12 + sin(t * 1.7) * 0.12); R('headR', nx - hx * 0.35 + sin(t * 2.9 + 2) * q * 0.6, -0.25 + sin(t * 1.4 + 1) * q, 0.12 + sin(t * 1.3 + 2) * 0.12); R('jawL', jaw + 0.15 * sin(t * 5)); R('jawR', jaw + 0.15 * sin(t * 4.1 + 1)); }
  if (b.lowL) { const a = t * (f.attack ? 6.3 : 1.6) + sd + 1.2, q = f.attack ? 0.75 : 0.15, up = sig ? -0.9 * k : 0; R('lowL', armA[0] * 0.5 - 0.25 + sin(a) * q + up, 0, -0.15 - (sig ? 0.45 * k : 0)); R('lowR', armB[0] * 0.5 - 0.25 + sin(a + 2.1) * q + up, 0, 0.15 + (sig ? 0.45 * k : 0)); R('underL', -0.75 - sin(a + 1) * q * 0.7); R('underR', -0.75 - sin(a + 3) * q * 0.7); }
  if (live !== 'crawl' && st !== 'sleep') { R('footL', -(lx + lk + hx * 0.45) * 0.75 + max(0, s) * amp * 0.3); R('footR', -(rx + rk + hx * 0.45) * 0.75 + max(0, -s) * amp * 0.3); } else { R('footL', 0.9); R('footR', 0.8); }
  waver(e, t, moving || sig ? 1.3 : 1);
}
const floor = Math.floor;

// Fondu entre deux attitudes : on garde la pose précédente et on glisse vers la nouvelle.
export function blend(e, dt) {
  const key = `${e.foe.state ?? 'walk'}${e.foe.attack ? 1 : 0}${e.foe.crawl ? 1 : 0}`; if (e.mode === undefined) e.mode = key;
  if (key !== e.mode) { e.mode = key; e.mix = 0; for (const [i, b] of e.list.entries()) (e.old[i] ??= b.quaternion.clone()).copy(e.last[i] ?? b.quaternion); e.oldY = e.lastY; }
  if (e.mix < 1) { e.mix = min(1, e.mix + dt / 0.2); const k = ease(e.mix); for (const [i, b] of e.list.entries()) if (e.old[i]) b.quaternion.slerpQuaternions(e.old[i], b.quaternion.clone(), k); if (e.oldY !== undefined) e.list[0].position.y = e.oldY + (e.list[0].position.y - e.oldY) * k; }
  for (const [i, b] of e.list.entries()) (e.last[i] ??= b.quaternion.clone()).copy(b.quaternion); e.lastY = e.list[0].position.y;
}

// --- Chutes -------------------------------------------------------------------------------------
// Chaque famille a plusieurs morts ; start = pose au moment du coup.
export const DEATHS = {
  human: ['back', 'front', 'knees', 'spin', 'sit', 'stagger', 'crumple'], quad: ['side', 'plow', 'roll'], fly: ['drop', 'spiral', 'stoop'], bug: ['curl', 'flip', 'splat'], blob: ['deflate', 'topple', 'melt'], heavy: ['knees', 'front', 'back', 'sit', 'crumple']
};
const slideH = new T.Vector3();
export function fall(e, dt) {
  const b = e.b, k0 = e.kindOfDeath, u = e.t, S = (n, x, y, z, q) => { const r = b[n]?.rotation, s = e.start[n]; if (r) r.set(s.x + (x - s.x) * q, s.y + (y - s.y) * q, s.z + (z - s.z) * q); }, F = e.flop, slow = e.S?.gait.heavy > 0.7 ? 1.7 : 1, root = e.list[0], rock = (d, a = 0.05) => (u > d ? Math.exp(-(u - d) * 7) * sin((u - d) * 22) * a : 0);
  const limbs = (q, back) => { for (const n in b) { if (n === e.rootName) continue; const f = F[n], leg = n.startsWith('leg'), arm = n.startsWith('arm'), foot = n.startsWith('foot'), a = foot ? 0.7 : leg ? -back * 0.1 + f[0] * 0.3 : arm ? back * 0.5 + f[0] * 0.8 : n.startsWith('shin') ? 0.25 + abs(f[0]) * 0.7 : n.startsWith('fore') ? -abs(f[0]) * 1.4 : f[0] * 0.45; S(n, a, f[1] * 0.6, leg ? f[2] * 0.3 : arm ? f[2] * 1.1 + (n.endsWith('L') ? -0.5 : 0.5) : f[2] * 0.35, q); } };
  const low = e.low ?? 0.13;
  if (k0 === 'knees') {
    const a = ease(u / 0.42 / slow), c = min(1, max(0, (u - 0.5 * slow) / 0.55 / slow)) ** 2, y1 = 0.5; root.position.y = e.y0 + (y1 - e.y0) * a + (low - y1) * c + rock(1.05 * slow); root.rotation.set(e.start[e.rootName].x * (1 - a) + 1.5 * c, e.start[e.rootName].y * (1 - a), F.hips?.[2] * 0.2 * c || 0); limbs(max(a * 0.35, c), 1);
    for (const n of ['L', 'R']) { S('leg' + n, -0.05 * (1 - c), 0, n === 'L' ? -0.12 : 0.12, a); S('shin' + n, 1.6 - c * 1.35, 0, 0, a); } S('spine', 0.5 * (1 - c), 0, 0, a); S('head', 0.4, F.head?.[1] ?? 0, 0.2, a);
  } else if (k0 === 'sit' || k0 === 'crumple') {
    // Assis d'un coup, puis renversé en arrière ; ou jambes coupées, puis couché sur le flanc.
    const side = k0 === 'crumple', sg = e.turn >= 0 ? 1 : -1, a = ease(u / 0.4 / slow), c = min(1, max(0, (u - (side ? 0.32 : 0.75) * slow) / 0.6 / slow)) ** 2, y1 = side ? 0.42 : 0.2, r0 = e.start[e.rootName]; root.position.y = e.y0 + (y1 - e.y0) * a + (low - y1) * c + rock((side ? 0.92 : 1.35) * slow); root.rotation.set(r0.x * (1 - a) + (side ? 0.25 * a * (1 - c) : -0.12 * a - 1.36 * c), r0.y * (1 - a) + (side ? sg * 0.7 * a : 0), side ? sg * 1.45 * c : 0); limbs(max(a * 0.3, c), side ? 0 : -1);
    for (const n of ['L', 'R']) { const o = n === 'L' ? -1 : 1; if (side) { S('leg' + n, -0.9 + (o === sg ? 0.25 : 0), 0, o * 0.1, a); S('shin' + n, 1.7 - (o === sg ? 0.5 * c : 0), 0, 0, a); S('arm' + n, o === sg ? -0.8 : -1.15, 0, o * 0.08, c); } else { S('leg' + n, -1.45 + (o === sg ? 1.2 : 1.4) * c, 0, o * 0.08, a); S('shin' + n, 0.12 + 0.4 * (1 - a) + (o === sg ? 0.4 * c : 0), 0, 0, a); S('arm' + n, 0.14, 0, o * 0.75, c); S('fore' + n, -0.55 * (1 - c) - 0.06, 0, 0, a); } } S('spine', (side ? 0.45 : 0.35) * (1 - c), 0, 0, a); S('head', (side ? 0.35 : 0.65) * (1 - c * 0.7), 0, sg * 0.3, a);
  } else if (k0 === 'stagger') {
    // Deux pas en arrière, les bras cherchent l'air, puis tout tombe.
    const T0 = 0.75 * slow, w = min(1, u / T0), q = min(1, max(0, (u - T0) / 0.6 / slow)), k = q * q, s2 = sin(w * PI * 2), r0 = e.start[e.rootName]; root.position.y = e.y0 - abs(s2) * 0.05 * (1 - k) + (low - e.y0) * k + rock(T0 + 0.6 * slow); root.rotation.set(-0.22 * w * (1 - k) - 1.5 * k + r0.x * (1 - w), r0.y * (1 - w) + e.turn * 0.4 * k, s2 * 0.12 * (1 - k)); limbs(max(k, 0.15 * w), -1); const m = 1 - k;
    S('legL', 0.45 * max(0, s2) * m - 0.1, 0, -0.08, min(1, u / 0.12)); S('legR', 0.45 * max(0, -s2) * m - 0.1, 0, 0.08, min(1, u / 0.12)); S('shinL', 0.15 + 0.5 * max(0, s2) * m, 0, 0, 1); S('shinR', 0.15 + 0.5 * max(0, -s2) * m, 0, 0, 1); S('armL', -0.7 * m + 0.12 * k, 0, -0.68 - s2 * 0.35, min(1, u / 0.25)); S('armR', -0.7 * m + 0.12 * k, 0, 0.68 - s2 * 0.35, min(1, u / 0.25)); S('foreL', -0.85 * m - 0.06, 0, 0, min(1, u / 0.25)); S('foreR', -0.85 * m - 0.06, 0, 0, min(1, u / 0.25)); S('head', -0.35 * m + 0.2 * k, 0, 0.2 * s2, min(1, u / 0.2)); if (w < 1) e.holder.position.addScaledVector(slideH.set(-sin(e.holder.rotation.y), 0, -cos(e.holder.rotation.y)), dt * 0.75);
  } else if (k0 === 'spin') { const q = min(1, u / 0.85 / slow), k = q * q; root.position.y = e.y0 + (low - e.y0) * k + rock(0.85 * slow); root.rotation.set(1.5 * k, e.start[e.rootName].y + e.turn * 3.4 * (1 - (1 - q) ** 2), 0); limbs(min(1, u / 0.3), 1); S('armL', -0.3, 0, -1.5 * (1 - k) - 0.6, min(1, u / 0.2)); S('armR', -0.3, 0, 1.5 * (1 - k) + 0.6, min(1, u / 0.2)); }
  else { const back = k0 === 'front' ? 1 : -1, q = min(1, u / 0.72 / slow), k = q * q; root.position.y = e.y0 + (low - e.y0) * k + rock(0.72 * slow); root.rotation.set(e.start[e.rootName].x * (1 - k) + back * 1.5 * k, e.start[e.rootName].y * (1 - k) + e.turn * k * 0.4, e.start[e.rootName].z * (1 - k)); limbs(min(1, u / 0.3), back); if (q < 1) { e.holder.position.x += e.dir.x * dt * 1.9; e.holder.position.z += min(0, e.dir.z) * dt * 1.9 * (back < 0 ? 1 : -0.4); } }
}
