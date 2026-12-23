// Locomotion et chutes des corps non humanoïdes.
import * as T from 'three';
import { ease, progress, signal, waver, human } from './anim.js';
const { sin, cos, max, min, abs, PI } = Math, R = (b, x, y = 0, z = 0) => b && b.rotation.set(x, y, z);

// Pas (quatre temps), trot, galop : les déphasages changent avec la vitesse.
const GAIT = { walk: { FL: 0, BR: 0.9, FR: PI, BL: PI + 0.9 }, trot: { FL: 0, BR: 0.2, FR: PI, BL: PI + 0.2 }, gallop: { FL: 0, FR: 0.7, BL: PI - 0.3, BR: PI + 0.5 } };
function quad(e, dt, t) {
  const f = e.foe, b = e.b, g = e.S.gait, y0 = e.rest.y, st = f.state ?? 'walk', sd = f.seed * 6.28, fast = st === 'gallop' || st === 'charge' || e.speed > (g.gallop ?? 3), kind = fast ? 'gallop' : e.speed > (g.trot ?? 1.6) ? 'trot' : 'walk', move = e.speed > 0.1 ? 1 : 0.06, w = e.walk * (fast ? 0.75 : 1), amp = (fast ? 0.85 : kind === 'trot' ? 0.55 : 0.42) * (g.amp ?? 1) * move, ph = GAIT[kind], hurt = e.flinch;
  let bob = fast ? sin(w + 0.6) * 0.07 : -abs(sin(w)) * 0.025, pitch = fast ? sin(w + 0.2) * 0.12 : 0, bend = fast ? cos(w) * 0.22 : 0, nx = sin(t * 1.3 + sd) * 0.05 + (g.neck ?? 0), hx = 0.08 + sin(t * 2 + sd) * 0.06 - hurt * 0.4, hy = sin(t * 0.8 + sd) * 0.3 * (fast ? 0.2 : g.calm ?? 1), jaw = 0.18 + 0.12 * sin(t * 6 + sd) + hurt * 0.3, low = 0, roll = 0; const L = {};
  for (const n of ['FL', 'FR', 'BL', 'BR']) { const s = sin(w + ph[n]), c = cos(w + ph[n]), k = max(0, -c) * amp; L[n] = n[0] === 'F' ? [s * amp, k * 1.25, -k * 0.9] : [s * amp * 0.9, k * 0.9, -k * 0.6]; }
  const sig = signal(f), q = progress(f), k = ease(q * 1.6), kd = f.act?.kind; e.flare = sig ? 1 + q * 2 : 1;
  if (f.attack && !sig) { const a = t * (g.heavy ? 4.5 : 9) + sd, u = max(0, sin(a)); nx += -0.25 + u * 0.55; hx = -0.2 + u * 0.35; jaw = 0.75 - u * 0.6; hy = sin(a * 0.5) * 0.4; low = u * 0.04; L.FL = [-0.25 * u, 0.15, 0]; L.FR = [0.1, 0.1, 0]; }
  if (sig) {
    hy *= 0.2; if (kd === 'pounce' || kd === 'surge') { low = 0.2 * k * y0; pitch = 0.18 * k; for (const n in L) L[n] = n[0] === 'F' ? [-0.5 * k, 0.75 * k, 0] : [-0.45 * k, 0.5 * k, 0]; nx = -0.25; jaw = 0.6 * k; }
    else if (kd === 'charge') { const s = sin(t * 9); nx = 0.35 * k; hx = 0.2; L.FR = [-0.35 + s * 0.5, 0.5 + s * 0.3, 0]; low = 0.05 * k; pitch = 0.12 * k; }
    else if (kd === 'maul' || kd === 'gallop') { const up = k * (kd === 'maul' ? 1.05 : 0.75), s = sin(t * 8) * 0.3 * k; pitch = -up; nx = 0.25 * k; hx = 0.35 * k; L.BL = [up * 0.95 - 0.15, 0, 0]; L.BR = [up * 0.95 + 0.1, 0, 0]; L.FL = [-0.4 - s, 0.8, 0.3]; L.FR = [-0.4 + s, 0.8, 0.3]; jaw = 0.85 * k; }
    else { nx = -0.4 * k; jaw = 0.8 * k; hx = -0.2 * k + sin(t * 40) * 0.03; }
  }
  if (st === 'stuck') { nx = 0.45 + sin(t * 4) * 0.12; hx = 0.25; roll = sin(t * 3) * 0.06; low = 0.05; jaw = 0.4; } if (st === 'fallen') { low = y0 * 0.55; pitch = 0.1; const s = sin(e.walk * 2); L.FL = [-0.9 + s * 0.35, 1.3 - s * 0.4, 0]; L.FR = [-0.9 - s * 0.35, 1.3 + s * 0.4, 0]; L.BL = [0.9, 0.3, 0]; L.BR = [0.8, 0.4, 0]; nx = -0.4; }
  if (st === 'leap') { pitch = -0.25; L.FL = L.FR = [-1.1, 0.2, 0]; L.BL = L.BR = [1, 0.1, 0]; jaw = 0.8; }
  // Dressé, le corps tourne autour du bassin ; sinon il roule sur ses quatre appuis.
  b.hips.position.set(e.rest.x, y0 + bob * y0 - low, e.rest.z); R(b.hips, pitch - bend * 0.5, 0, roll); R(b.spine, bend * 0.6, sin(w) * 0.05 * move, 0); R(b.chest, bend * 0.4 - (fast ? pitch * 0.5 : 0), sin(w) * 0.06 * move, 0); R(b.neck, nx - (pitch < -0.3 ? -0.3 : pitch * 0.6), hy * 0.3, 0); R(b.head, hx, hy * 0.6, (g.tilt ?? 0) + sin(t * 1.1 + sd) * 0.08); R(b.jaw, jaw);
  for (const n in L) { R(b['leg' + n], L[n][0] - (n[0] === 'B' ? pitch * 0.6 : 0) - low * 0.6 / y0); R(b['shin' + n], L[n][1] + low * 1.1 / y0); R(b['foot' + n], L[n][2] - low * 0.5 / y0); }
  waver(e, t, fast ? 1.8 : 1.2);
}
function reptile(e, dt, t) {
  const f = e.foe, b = e.b, st = f.state ?? 'walk', w = e.walk * 1.3, s = sin(w), mv = e.speed > 0.05 ? 1 : 0.15, swim = st === 'swim', sig = signal(f), q = ease(progress(f) * 1.6), open = st === 'gape' || st === 'bite' ? (st === 'gape' ? 0.95 : 0.5 + 0.5 * sin(t * 16)) : f.attack ? 0.55 + 0.45 * sin(t * 7) : sig ? 0.95 * q : 0.12 + 0.06 * sin(t * 2), A = swim ? 0.28 : 0.16 * mv; e.flare = sig ? 1 + q * 2 : 1;
  b.hips.position.y = e.rest.y + (swim ? 0 : abs(s) * 0.02 * mv); R(b.hips, 0, s * A, 0); R(b.spine, 0, -s * A, 0); R(b.chest, sig ? -0.2 * q : 0, -s * A * 0.8, 0); R(b.head, -0.05 - open * 0.42, s * A * 0.6 + (f.attack ? sin(t * 9) * 0.3 : 0), f.attack ? sin(t * 9) * 0.25 : 0); R(b.jaw, open * 0.55);
  for (let j = 0; j < 4; j++) R(b['w0_' + j], j ? 0 : 0.05, sin(w - 0.7 * (j + 1) + t * (swim ? 1 : 0.4)) * (0.09 + j * 0.05) * (swim ? 2 : 1), 0);
  for (const [n, p, sd] of [['FL', 0, -1], ['BR', 0.3, 1], ['FR', PI, 1], ['BL', PI + 0.3, -1]]) { const a = sin(w + p), c = max(0, cos(w + p)); R(b['leg' + n], 0, swim ? -sd : a * 0.5 * mv, sd * c * 0.25 * mv); R(b['shin' + n], 0, 0, sd * c * 0.3 * mv); }
}
function bird(e, dt, t) {
  const f = e.foe, b = e.b, st = f.state ?? 'fly', g = e.S.gait, dive = st === 'dive', sig = signal(f), q = ease(progress(f) * 1.6), rate = g.flap ?? 11, a = t * rate * (sig ? 1.5 : 1) + f.seed * 9, glide = g.glide ? max(0, sin(t * 0.9 + f.seed * 6)) : 0, u = sin(a) * (1 - glide * 0.85), up = u * 0.75 + 0.12, tip = sin(a - 0.9) * 0.6 * (1 - glide * 0.8);
  e.flare = sig ? 1 + q * 3 : 1; b.hips.position.y = e.rest.y - u * 0.04; R(b.hips, dive ? 0.85 : sig ? -0.35 * q : 0.06, 0, sin(t * 1.3 + f.seed * 6) * 0.22); R(b.neck, dive ? -0.35 : 0.1); R(b.head, dive ? -0.4 : -0.05 + sin(t * 3) * 0.08, sin(t * 1.7 + f.seed * 5) * 0.3); R(b.jaw, sig || f.attack || dive ? 0.5 : 0.08 + max(0, sin(t * 5)) * 0.15); R(b.tail, u * 0.15); R(b.legL, dive || f.attack ? -0.9 : 0.6); R(b.legR, dive || f.attack ? -0.9 : 0.6);
  if (dive) { R(b.wingL, 0, -0.75, 0.25); R(b.wingR, 0, 0.75, -0.25); R(b.tipL, 0, -0.7, 0.1); R(b.tipR, 0, 0.7, -0.1); } else if (st === 'cling' || st === 'perch') { R(b.wingL, 0, -1.25, 0.6); R(b.wingR, 0, 1.25, -0.6); R(b.tipL, 0, -1.6, 0); R(b.tipR, 0, 1.6, 0); }
  else { R(b.wingL, 0, sin(a + 0.8) * 0.16, -up); R(b.wingR, 0, -sin(a + 0.8) * 0.16, up); R(b.tipL, 0, -0.12, -tip); R(b.tipR, 0, 0.12, tip); }
}
function bug(e, dt, t) {
  const f = e.foe, b = e.b, st = f.state ?? 'walk', w = e.walk * 2.2, mv = e.speed > 0.05 || st === 'climb' ? 1 : 0.12, sig = signal(f), q = ease(progress(f) * 1.6), wall = st === 'cling' || st === 'climb'; e.flare = sig ? 1 + q * 2 : 1;
  if (e.plain) { b.hips.position.y = e.rest.y + abs(sin(w)) * 0.06; R(b.hips, sig ? -0.35 * q : sin(w) * 0.12, 0, cos(w) * 0.1); return; }
  b.hips.position.y = e.rest.y + sin(w * 2) * 0.012 * mv - (sig ? 0.12 * q : 0); R(b.hips, (wall ? -PI / 2 * 0.92 : 0) + (sig ? -0.35 * q : 0), 0, sin(w) * 0.04 * mv); R(b.head, sin(t * 3 + f.seed * 6) * 0.1, sin(t * 2.1 + f.seed * 9) * 0.25); const j = (f.attack ? 0.5 + 0.5 * sin(t * 14) : sig ? q : 0.3 + 0.2 * sin(t * 5)) * 0.6; R(b.jawL, 0, -j); R(b.jawR, 0, j); R(b.sac0, sig ? 0.9 * q : sin(t * 2.4) * 0.06); b.sac0.scale.setScalar(1 + 0.05 * sin(t * 4) + (sig ? 0.18 * q : 0));
  for (const [n, s] of [['L', -1], ['R', 1]]) for (let i = 0; i < 4; i++) { const p = w + (i % 2) * PI + (s > 0 ? PI : 0), a = sin(p) * 0.32 * mv, l = max(0, cos(p)) * 0.4 * mv, fr = i === 0 && (f.attack || sig); R(b['leg' + n + i], fr ? -0.7 - 0.3 * sin(t * 12 + s) : 0, -a * s, s * l); R(b['shin' + n + i], fr ? -0.5 : 0, 0, -s * l * 0.5); }
}
const o3 = new T.Object3D(), RAT = [[0, 0.5], [0.42, 0.25], [-0.42, 0.25], [0.62, -0.25], [-0.62, -0.25], [0.2, -0.15], [-0.2, -0.15], [0.3, -0.62], [-0.3, -0.62]];
function swarm(e, dt, t) {
  const f = e.foe, m = e.rats, n = min(20, max(1, Math.ceil(f.count ?? 20))), w = e.walk * 3.2 + t * 1.5, moving = e.speed > 0.15 ? 1 : 0.35; e.b.hips.position.y = e.rest.y; if (!m) return; m.visible = !f.hidden; m.count = n;
  for (let i = 0; i < n; i++) { const [cx, cz] = RAT[i % 9], a = i * 2.399, r = 0.05 + (i % 4) * 0.035, x = cx + sin(a + t * 1.1) * r + sin(t * 2.3 + i) * 0.03, z = cz + cos(a * 1.3 + t * 0.9) * r, up = max(0, sin(w + i * 1.7)) * 0.07 * moving + (f.attack ? max(0, sin(t * 9 + i * 2)) * 0.1 : 0), climb = i > 13 ? 0.05 : 0; o3.position.set(x, climb + up, z); o3.rotation.set(-cos(w + i * 1.7) * 0.28 * moving - (f.attack ? 0.4 : 0), sin(t * 1.7 + i * 2.1) * 0.5, sin(w + i) * 0.1); o3.scale.setScalar(1.12 + (i % 5) * 0.12); o3.updateMatrix(); m.setMatrixAt(i, o3.matrix); } m.instanceMatrix.needsUpdate = true;
}
// Masse sur pattes courtes (Fused, Broodmother) : elle roule, se dandine, tous ses bras cherchent.
function blob(e, dt, t) {
  const f = e.foe, b = e.b, w = e.walk, s = sin(w), c = cos(w), sig = signal(f), q = ease(progress(f) * 1.6), sd = f.seed * 6, h = e.s.h; e.flare = sig ? 1 + q * 2 : 1;
  b.hips.position.y = e.rest.y - abs(s) * 0.03 * h - (sig ? 0.06 * h * q : 0); R(b.hips, sig ? -0.1 * q : 0.05, s * 0.07, c * 0.06); R(b.spine, sin(t * 1.3) * 0.04, 0, -c * 0.03); R(b.chest, (f.attack ? 0.25 * sin(t * 4) : 0) - (sig ? 0.06 * q : 0), -s * 0.08, 0); for (const n of ['L', 'R']) { const k = n === 'L' ? 1 : -1; R(b['leg' + n], k * s * 0.45); R(b['shin' + n], max(0, -k * c) * 0.6 + 0.1); }
  for (const [i, n] of (e.arms ??= e.s.names.filter(n => /^(arm|low)/.test(n))).entries()) { const sg = /L\d*$/.test(n) ? -1 : 1, a = t * (f.attack ? 5 : 1.4) + i * 1.9 + sd; R(b[n], -0.6 + sin(a) * (f.attack ? 0.75 : 0.25) - (sig ? 0.8 * q : 0), 0, sg * (0.25 + sin(a * 0.7) * 0.15 + (sig ? 0.5 * q : 0))); const fo = b[n.replace(/^(arm|low)/, m => (m === 'arm' ? 'fore' : 'under'))]; if (fo) R(fo, -0.55 - sin(a + 1) * 0.3); }
  for (const [i, n] of (e.heads ??= e.s.names.filter(n => /^(head|jaw)/.test(n))).entries()) if (n.startsWith('jaw')) R(b[n], 0.2 + 0.2 * sin(t * 3 + i * 2) + (sig ? 0.6 * q : 0)); else R(b[n], -0.1 + sin(t * 1.6 + i * 2.2) * 0.18, sin(t * 0.9 + i * 1.7) * 0.4, sin(t * 1.2 + i * 2.7) * 0.25); waver(e, t, 1.2);
}
// Mimic : plié dans sa caisse, puis il en jaillit.
function mimic(e, dt, t, h) {
  const f = e.foe, b = e.b, show = f.act?.kind === 'reveal', hide = !show && f.state === 'disguise'; human(e, dt, t); const k = hide ? 0 : show ? ease(progress(f) * 1.3) : 1, box = hide || show, peek = max(0, sin(t * 0.7 + f.seed * 6) - 0.93);
  const z = box ? max(0.02, k) : 1, at = e.base[e.s.names.indexOf('disguise')]; b.hips.scale.setScalar(z); b.disguise.position.copy(at).divideScalar(z); if (box) { // le corps se réduit, sa caisse garde sa taille et sa place
    b.hips.rotation.set(0, 0, 0); b.hips.position.y = e.rest.y; b.disguise.scale.setScalar(1 / z); b.lid.rotation.x = show ? -k * 1.9 : -peek * 2.2; b.disguise.rotation.z = show ? sin(t * 40) * 0.03 : 0; e.boxed = true; e.flare = show ? 2 : 0.15 + peek * 8; }
  else { if (e.boxed) { e.boxed = false; h?.piece(e, 'lid', { x: 0.6, z: -1 }); h?.piece(e, 'disguise', { x: -0.4, z: 0.6 }); } b.disguise.scale.setScalar(0.001); }
  if (e.shade) { e.shade.visible = box; if (box) e.shade.material.uniforms.uT.value = t; }
}

// --- Chutes -----------------------------------------------------------------------------------------------
const slide = new T.Vector3();
export function fallBeast(e, dt) {
  const u = e.t, b = e.b, K = e.kindOfDeath, root = e.list[0], n0 = e.rootName, F = e.flop, low = e.low ?? 0.2, y0 = e.y0, s0 = e.start[n0], q = min(1, u / 0.75), k = q * q, set = (n, x, y, z, a) => { const r = b[n]?.rotation, s = e.start[n]; if (r) r.set(s.x + (x - s.x) * a, s.y + (y - s.y) * a, s.z + (z - s.z) * a); }, bounce = u > 0.75 ? Math.exp(-(u - 0.75) * 6) * sin((u - 0.75) * 20) * low * 0.35 : 0, side = e.turn >= 0 ? 1 : -1, soft = min(1, u / 0.35), Lg = ['FL', 'FR', 'BL', 'BR'];
  // La nappe : tous sur le flanc, projetés en rond, ou un par un en fuyant vers les bords.
  if (e.rats) { for (let i = 0; i < e.rats.count; i++) { e.rats.getMatrixAt(i, o3.matrix); o3.matrix.decompose(o3.position, o3.quaternion, o3.scale); const v = K === 'side' ? u : K === 'burst' ? u - 0.1 : u - i * 0.05, a = i * 2.4; if (v > 0 && v < 0.42) o3.rotateZ(dt * 7 * (i % 2 ? 1 : -1)); if (K === 'burst' && u < 0.55) { o3.position.x += sin(a) * dt * 1.5; o3.position.z += cos(a) * dt * 1.5; o3.position.y = 0.05 + sin(min(1, u / 0.5) * PI) * (0.25 + (i % 4) * 0.08); } else o3.position.y = max(0.05, o3.position.y - dt * 0.5); if (K === 'curl' && v < 0) { o3.translateZ(dt * 0.9); o3.position.y = 0.02; } o3.updateMatrix(); e.rats.setMatrixAt(i, o3.matrix); } e.rats.instanceMatrix.needsUpdate = true; return; }
  for (const n in b) { if (n === n0) continue; const f = F[n], w = /^w\d/.test(n); set(n, w ? f[0] * 0.5 : f[0] * 0.9, f[1] * 0.7, f[2] * 0.7, soft); }
  if (K === 'side') { root.position.y = y0 + (low - y0) * k + bounce; root.rotation.set(s0.x * (1 - k), s0.y, side * 1.45 * k); for (const n of Lg) { const kick = sin(u * 16 + n.charCodeAt(1)) * Math.exp(-u * 2.2) * 0.6; set('leg' + n, -0.2 + (F['leg' + n]?.[0] ?? 0) * 0.5 + kick, 0, side * 0.12, soft); } }
  else if (K === 'plow') { root.position.y = y0 + (low * 0.9 - y0) * k + bounce; root.rotation.set(0.35 * sin(q * PI) + 0.05, e.turn * k * 0.5, side * 0.25 * k); for (const n of ['FL', 'FR']) set('leg' + n, 1.35, 0, 0, soft); for (const n of ['BL', 'BR']) set('leg' + n, 0.9, 0, 0, k); set('neck', 0.55 * (1 - k) - 0.1, 0, side * 0.4, soft); if (q < 1) e.holder.position.addScaledVector(slide.set(sin(e.holder.rotation.y), 0, cos(e.holder.rotation.y)), dt * 3 * (1 - q)); }
  else if (K === 'roll') { root.position.y = y0 + (low - y0) * k + sin(q * PI) * 0.25; root.rotation.set(0, 0, side * (PI * 1.02 * ease(q))); for (const n of Lg) { set('leg' + n, sin(u * 14 + n.charCodeAt(0) * 3) * Math.exp(-u * 1.8) * 0.8, 0, 0, soft); set('shin' + n, 0.9, 0, 0, k); } }
  else if (K === 'curl' || K === 'flip') { const c = K === 'curl' ? 1 : -1; root.position.y = y0 + (low - y0) * k + sin(q * PI) * 0.35 + bounce; root.rotation.set(s0.x * (1 - k), 0, c * side * PI * ease(q)); for (const n in b) { const m = /^(leg|shin)([LR])\d/.exec(n); if (m) { const s = m[2] === 'L' ? -1 : 1, tw = sin(u * 22 + n.charCodeAt(4) * 2) * Math.exp(-u * 1.6) * 0.3; set(n, 0, 0, s * (m[1] === 'leg' ? -1.45 : 0.35) + tw, min(1, u / 0.9)); } } }
  else if (K === 'splat') { root.position.y = y0 + (low * 0.55 - y0) * k + bounce; root.rotation.set(0.1, e.turn, 0); for (const n in b) { const m = /^leg([LR])\d/.exec(n); if (m) set(n, 0, F[n][1] * 2, (m[1] === 'L' ? 1 : -1) * 0.5, soft); } }
  else if (K === 'drop' || K === 'spiral' || K === 'stoop') { root.rotation.set(K === 'stoop' ? 1.2 * k : s0.x + k * 0.4, K === 'spiral' ? u * 9 * (1 - q * 0.6) * side : e.turn * k * 2, K === 'drop' ? side * 2.6 * k : side * 0.8 * k); root.position.y = y0 + (low - y0) * k; set('wingL', 0, 0, K === 'stoop' ? 0.3 : -1.1 + k * 0.9, soft); set('wingR', 0, 0, K === 'stoop' ? -0.3 : 1.1 - k * 0.7, soft); set('tipL', 0, -0.6, 0.4, soft); set('tipR', 0, 0.6, -0.4, soft); }
  else { const slow = min(1, u / 1.5), c = slow * slow, melt = K === 'melt'; root.position.y = y0 * (1 - c * (melt ? 0.6 : 0.42)) + sin(u * 11) * 0.03 * (1 - slow); root.rotation.set(K === 'topple' ? 0.75 * c : 0.1 * c, 0, K === 'topple' ? side * 0.4 * c : sin(u * 7) * 0.05 * (1 - slow)); root.scale.set(1 + c * (melt ? 0.35 : 0.14), 1 - c * (melt ? 0.62 : 0.38), 1 + c * (melt ? 0.35 : 0.14)); }
}
export const BEASTS = { quad, reptile, bird, bug, swarm, blob, mimic };
for (const k of ['quad', 'reptile', 'bird', 'bug', 'swarm', 'blob']) BEASTS[k].fall = fallBeast;
