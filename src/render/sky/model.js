// Modèle du ciel, sans three.js ni DOM : course du soleil et de la lune, transmittance, diffusion simple, couleurs visées. Testable avec Node.
// Repère du jeu : −z est le sud, la caméra regarde le sud. L'est est à gauche (−x). Le soleil et la lune passent donc toujours derrière la horde.
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, k) => a + (b - a) * k, smooth = (a, b, v) => { const k = clamp((v - a) / (b - a)); return k * k * (3 - 2 * k); };
export const mix3 = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k), lum = c => c[0] * 0.2126 + c[1] * 0.7152 + c[2] * 0.0722, scale3 = (a, k) => a.map(v => v * k);
const DEG = Math.PI / 180, DAY = 24;

// Constantes en kilomètres (Bruneton 2017, Hillaire 2020).
export const AIR = { ground: 6360, top: 6460, rayleigh: [5.802e-3, 13.558e-3, 33.1e-3], rayleighH: 8, mie: 3.996e-3, mieAbs: 0.444e-3, mieH: 1.2, ozone: [0.65e-3, 1.881e-3, 0.085e-3] };

// L'azimut réel (est −90°, ouest +90°) est resserré à 34 % : au lever comme au coucher, l'astre reste dans le champ de la caméra. C'est le contre-jour permanent de la page 19.
const FRONT = 0.34;
function place(hourAngle, decl, lat, front = FRONT) {
  const h = hourAngle * DEG, d = decl * DEG, f = lat * DEG, up = Math.sin(f) * Math.sin(d) + Math.cos(f) * Math.cos(d) * Math.cos(h), el = Math.asin(clamp(up, -1, 1));
  const az = Math.atan2(Math.sin(h) * Math.cos(d), Math.cos(h) * Math.sin(f) * Math.cos(d) - Math.sin(d) * Math.cos(f)) * front, c = Math.cos(el);
  return { dir: [Math.sin(az) * c, Math.sin(el), -Math.cos(az) * c], elevation: el / DEG, azimuth: az / DEG };
}
const angle = hour => (((hour - 12) % DAY + DAY * 1.5) % DAY - 12) * 15;
export const sunAt = (hour, { lat = 46, decl = 12 } = {}) => place(angle(hour), decl, lat);
// age : âge de la lune, 0 nouvelle, 0,5 pleine. Elle suit le soleil avec un retard égal à sa phase.
export function moonAt(hour, age, { lat = 46, decl = 12 } = {}) { const p = place(angle(hour - age * DAY), -decl * 0.55, lat); p.lit = (1 - Math.cos(age * Math.PI * 2)) / 2; p.age = age; return p; }
// Lune du jour : presque pleine au milieu du siège, décroissante à la fin. shift : décalage propre à la carte.
export const moonAge = (day, shift = 0) => (((0.36 + 0.028 * day + shift) % 1) + 1) % 1;
// Matrice des étoiles : tournent autour du pôle céleste, au nord (derrière la caméra).
export function starAxis(lat = 46) { return [0, Math.sin(lat * DEG), Math.cos(lat * DEG)]; }

const density = h => [Math.exp(-h / AIR.rayleighH), Math.exp(-h / AIR.mieH), Math.max(0, 1 - Math.abs(h - 25) / 15)];
const toTop = (r, mu) => -r * mu + Math.sqrt(Math.max(0, r * r * (mu * mu - 1) + AIR.top * AIR.top));
const hitsGround = (r, mu) => mu < 0 && r * r * (mu * mu - 1) + AIR.ground * AIR.ground > 0;
// Ce qui reste de la lumière d'un astre après la traversée de l'air. h : altitude en km ; haze : part d'aérosols (1 : air propre).
export function transmittance(h, mu, haze = 1, steps = 24) {
  const r = AIR.ground + h; if (hitsGround(r, mu)) return [0, 0, 0]; const len = toTop(r, mu), od = [0, 0, 0];
  for (let i = 0; i < steps; i++) { const a = (i / steps) ** 2 * len, b = ((i + 1) / steps) ** 2 * len, s = (a + b) / 2, y = Math.sqrt(r * r + s * s + 2 * r * mu * s) - AIR.ground, [R, M, O] = density(y); for (let k = 0; k < 3; k++) od[k] += (AIR.rayleigh[k] * R + (AIR.mie + AIR.mieAbs) * haze * M + AIR.ozone[k] * O) * (b - a); }
  return od.map(v => Math.exp(-v));
}
const phaseR = c => 3 / (16 * Math.PI) * (1 + c * c), phaseM = (c, g = 0.8) => 3 / (8 * Math.PI) * (1 - g * g) * (1 + c * c) / ((2 + g * g) * (1 + g * g - 2 * g * c) ** 1.5);
// Luminance du ciel dans une direction : diffusion simple, plus une diffusion multiple approchée. Sert à régler l'exposition et les teintes ; l'image vient des tables de la carte graphique.
export function radiance(dir, sun, haze = 1, steps = 18) {
  const r0 = AIR.ground + 0.2, mu = Math.max(0.002, dir[1]), len = toTop(r0, mu), c = dir[0] * sun[0] + dir[1] * sun[1] + dir[2] * sun[2], out = [0, 0, 0], T = [1, 1, 1], pr = phaseR(c), pm = phaseM(c);
  for (let i = 0; i < steps; i++) {
    const a = (i / steps) ** 2 * len, b = ((i + 1) / steps) ** 2 * len, s = (a + b) / 2, y = Math.sqrt(r0 * r0 + s * s + 2 * r0 * mu * s), [R, M, O] = density(y - AIR.ground), muS = clamp((r0 * sun[1] + s * c) / y, -1, 1), L = transmittance(y - AIR.ground, muS, haze, 10), ms = 0.11 * smooth(-0.22, 0.25, muS);
    for (let k = 0; k < 3; k++) { const sr = AIR.rayleigh[k] * R, sm = AIR.mie * haze * M, ext = sr + sm + AIR.mieAbs * haze * M + AIR.ozone[k] * O, t = Math.exp(-ext * (b - a)); out[k] += T[k] * (L[k] * (sr * pr + sm * pm) + (sr + sm) * ms * mix(L[k], 1, 0.25) * 0.5) * (1 - t) / Math.max(ext, 1e-9); T[k] *= t; }
  }
  return out;
}

// Luminance visée de l'horizon selon la hauteur du soleil. L'écart réel entre midi et minuit dépasse un million : on le comprime pour que la rue reste lisible.
export function horizonLight(elevation, moonLit = 0.8, moonUp = 1) { const e = elevation; return e > 0 ? mix(0.34, 0.5, smooth(0, 22, e)) : e > -6 ? mix(0.17, 0.34, smooth(-6, 0, e)) : mix(0.062 + 0.034 * moonLit * moonUp, 0.17, smooth(-15, -6, e)); }
// Force de la lumière principale. Au crépuscule, la lueur du couchant prend le relais, puis la lune : jamais moins de 0,55.
export const sunForce = e => 3 * smooth(-3, 26, e) * 0.55 + 1.35 * smooth(-4, 5, e), glowForce = e => 0.62 * smooth(-13, -5, e) * (1 - smooth(1, 9, e)), moonForce = (e, lit) => smooth(-3, 7, e) * (0.5 + 0.55 * lit);
export const nightOf = e => 1 - smooth(-11, 3, e), lampsOf = e => 1 - smooth(-3.5, 4.5, e), starsOf = e => 1 - smooth(-13, -5, e);

// Teintes par défaut selon la hauteur du soleil : [degrés, horizon, zénith, part de la teinte]. Magenta au crépuscule, bleu franc la nuit, neutre à midi.
const MOOD = [[-16, [0.06, 0.08, 0.17], [0.012, 0.02, 0.06], 0.75], [-8, [0.15, 0.12, 0.27], [0.024, 0.034, 0.1], 0.6], [-2, [0.58, 0.22, 0.33], [0.07, 0.07, 0.19], 0.62], [5, [0.66, 0.34, 0.33], [0.1, 0.12, 0.26], 0.5], [14, [0.66, 0.6, 0.6], [0.12, 0.2, 0.42], 0.25], [35, [0.6, 0.66, 0.74], [0.12, 0.22, 0.5], 0.1]];
export function moodAt(e) { let i = 0; while (i < MOOD.length - 2 && e > MOOD[i + 1][0]) i++; const a = MOOD[i], b = MOOD[i + 1], k = clamp((e - a[0]) / (b[0] - a[0])); return { horizon: mix3(a[1], b[1], k), zenith: mix3(a[2], b[2], k), weight: mix(a[3], b[3], k) }; }

const norm = v => { const l = Math.hypot(...v) || 1; return v.map(x => x / l); }, DIRS = { zenith: [[0, 1, 0], [0.35, 0.94, 0]], horizon: [[0, 0.1, -1], [0.7, 0.09, -0.7], [-0.7, 0.09, -0.7], [1, 0.12, 0.1], [0, 0.12, 1]] };
// Bilan du ciel pour deux astres : gain (échelle à l'écran), teintes, zénith et horizon affichés, couleur de la lumière principale.
// palette : ciel de signature de la carte { zenith, horizon, sunColor }, ou rien. pull : part de cette signature.
export function skyState({ sun, moon, haze = 1, palette = null, pull = 0.68 }) {
  // Lune couchée : il reste la lueur propre de l'air, rendue comme une lune basse et faible. Le ciel de nuit n'est jamais un aplat noir.
  const night = moon ? Math.max(0.3, moonForce(moon.elevation, moon.lit)) * 0.035 * (1 - smooth(-9, -3, sun.elevation)) : 0, nightDir = moon ? norm([moon.dir[0], Math.max(moon.dir[1], 0.12), moon.dir[2]]) : null, seen = list => list.map(norm).map(d => { const a = radiance(d, sun.dir, haze), b = night > 1e-4 ? radiance(d, nightDir, haze) : [0, 0, 0]; return a.map((v, i) => v + b[i] * night * [0.72, 0.86, 1.25][i]); }).reduce((s, c) => s.map((v, i) => v + c[i] / list.length), [0, 0, 0]);
  const phys = { zenith: seen(DIRS.zenith), horizon: seen(DIRS.horizon) }, mood = palette ? { ...palette, weight: pull } : moodAt(sun.elevation), want = horizonLight(sun.elevation, moon?.lit, moon ? smooth(-3, 10, moon.elevation) : 0);
  // La clarté suit l'heure ; la carte la déplace à moitié. La teinte suit la signature.
  const level = palette ? Math.sqrt(want * clamp(lum(palette.horizon), want * 0.2, want * 3)) : want, gain = level / Math.max(1e-7, lum(phys.horizon)), floor = [1e-6, 1e-6, 1e-6];
  const tint = (p, t, w) => { const a = p.map((v, i) => v * gain + floor[i]), la = lum(a), lt = lum(t) || 1e-6; return a.map((v, i) => clamp((t[i] / lt) / (v / la), 0.12, 9) ** w); };
  // Le zénith garde le rapport de clarté de la physique, borné : ni noir plat, ni plafond laiteux.
  const th = tint(phys.horizon, mood.horizon, mood.weight), tz = tint(phys.zenith, mood.zenith, mood.weight), show = (p, t) => p.map((v, i) => v * gain * t[i]), h = show(phys.horizon, th); let z = show(phys.zenith, tz); const ratio = lum(z) / lum(h), goal = clamp(ratio, 0.14, 0.42), fix = goal / Math.max(1e-6, ratio); z = scale3(z, fix);
  const fh = level / Math.max(1e-6, lum(h)); return { gain, night, nightDir, tintH: scale3(th, fh), tintZ: scale3(tz, fix * fh), zenith: scale3(z, fh), horizon: scale3(h, fh) };
}
// Couleur de l'astre vue depuis l'altitude h (km), normée à 1 sur sa composante la plus forte.
export function lightColor(elevation, h = 0.2, haze = 1) { const e = Math.max(elevation, h > 1 ? -1.4 : 0.4), t = transmittance(h, Math.sin(e * DEG), haze); const m = Math.max(...t, 1e-6); return t.map(v => v / m); }

// Harmoniques sphériques d'ordre 2. pixels : RGBA linéaires d'une image azimut × hauteur (w × h, demi-sphère du haut, ligne 0 à l'horizon) ; ground : couleur renvoyée par le sol.
const BASIS = (x, y, z) => [0.282095, 0.488603 * y, 0.488603 * z, 0.488603 * x, 1.092548 * x * y, 1.092548 * y * z, 0.315392 * (3 * z * z - 1), 1.092548 * x * z, 0.546274 * (x * x - y * y)];
export function projectSH(pixels, w, h, ground = [0.02, 0.02, 0.025]) {
  const out = Array.from({ length: 9 }, () => [0, 0, 0]), add = (d, c, dw) => BASIS(...d).forEach((b, i) => { for (let k = 0; k < 3; k++) out[i][k] += c[k] * b * dw; });
  for (let j = 0; j < h; j++) { const e0 = (j / h) ** 2 * Math.PI / 2, e1 = ((j + 1) / h) ** 2 * Math.PI / 2, dw = (Math.sin(e1) - Math.sin(e0)) * 2 * Math.PI / w, e = ((j + 0.5) / h) ** 2 * Math.PI / 2; for (let i = 0; i < w; i++) { const a = ((i + 0.5) / w - 0.5) * 2 * Math.PI, o = (j * w + i) * 4, c = Math.cos(e); add([Math.sin(a) * c, Math.sin(e), -Math.cos(a) * c], [pixels[o], pixels[o + 1], pixels[o + 2]], dw); } }
  for (let j = 0; j < 8; j++) for (let i = 0; i < 16; i++) { const y = -(j + 0.5) / 8, a = i / 16 * 2 * Math.PI, c = Math.sqrt(1 - y * y); add([Math.sin(a) * c, y, Math.cos(a) * c], ground, 2 * Math.PI / 128); }
  return out;
}
// Irradiance divisée par π, dans la direction n : à multiplier par l'albédo. La même formule en GLSL s'appelle skyIrradiance() (sky/index.js).
export function irradiance(sh, n) { const A = [1, 2 / 3, 2 / 3, 2 / 3, 0.25, 0.25, 0.25, 0.25, 0.25], b = BASIS(...n); return [0, 1, 2].map(k => sh.reduce((s, c, i) => s + c[k] * b[i] * A[i], 0)); }
// Anneau d'air : couleur du ciel près de l'horizon selon l'azimut, en série de Fourier d'ordre 2. C'est la couleur vers laquelle les lointains se fondent.
export function projectRing(pixels, w, h, from = 0.04, to = 0.16) {
  const out = Array.from({ length: 5 }, () => [0, 0, 0]); let rows = 0;
  for (let j = 0; j < h; j++) { const s = Math.sin(((j + 0.5) / h) ** 2 * Math.PI / 2); if (s < from || s > to) continue; rows++; for (let i = 0; i < w; i++) { const a = ((i + 0.5) / w - 0.5) * 2 * Math.PI, o = (j * w + i) * 4, b = [1, 2 * Math.cos(a), 2 * Math.sin(a), 2 * Math.cos(2 * a), 2 * Math.sin(2 * a)]; for (let n = 0; n < 5; n++) for (let k = 0; k < 3; k++) out[n][k] += pixels[o + k] * b[n] / w; } }
  return out.map(c => c.map(v => v / Math.max(1, rows)));
}
// Demi-flottant vers nombre, pour relire une petite image de la carte graphique.
export function half(v) { const s = v & 0x8000 ? -1 : 1, e = (v >> 10) & 31, f = v & 1023; return e === 0 ? s * f * 2 ** -24 : e === 31 ? s * 65504 : s * (1 + f / 1024) * 2 ** (e - 15); }
