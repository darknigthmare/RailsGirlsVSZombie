// Règles pures de l'eau, sans carte graphique : houle, spectre des petites vagues, sillages, pluie, aspect selon le ciel. Testées dans tests/water.test.mjs.
const TAU = Math.PI * 2, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

// Une onde du relief : [amplitude, longueur, raideur, angle, vitesse] → nombres prêts pour le calcul, identiques ici et dans le shader.
export function train([a, length, steep, angle, speed], count = 1) {
  const k = TAU / length;
  return { a, k, q: steep / (k * Math.max(a, 0.001) * Math.max(1, count)) * 0.8, dx: Math.sin(angle), dz: Math.cos(angle), w: Math.sqrt(9.81 * k) * speed * 0.62 };
}
export const trains = waves => waves.map(w => train(w, waves.length));

// Déplacement et pente de la surface au point de repos (x, z). fold : 1 à plat, vers 0 quand la crête se referme et casse.
export function swellAt(list, x, z, t, amp = 1, out = {}) {
  let ox = 0, oy = 0, oz = 0, sx = 0, sz = 0, fold = 1;
  for (const { a, k, q, dx, dz, w } of list) { const h = k * (dx * x + dz * z) - t * w, c = Math.cos(h) * a * amp, s = Math.sin(h) * a * amp; ox += dx * q * c; oz += dz * q * c; oy += s; sx += dx * k * c; sz += dz * k * c; fold -= q * k * s; }
  return Object.assign(out, { x: ox, y: oy, z: oz, sx, sz, fold });
}
// Hauteur au-dessus d'un point du monde : les crêtes se déplacent aussi de côté, on revient donc deux fois en arrière.
const tmp = {};
export function heightAt(list, x, z, t, amp = 1) {
  let px = x, pz = z; for (let i = 0; i < 2; i++) { swellAt(list, px, pz, t, amp, tmp); px = x - tmp.x; pz = z - tmp.z; }
  return swellAt(list, px, pz, t, amp, tmp).y;
}

// Petites vagues : un spectre tiré une fois. Les nombres d'onde sont entiers, le motif se répète donc sans couture tous les `size` mètres.
export function spectrum({ size, count = 20, wind = 0, spread = 1, kmin = 1, kmax = 14, speed = 1, seed = 1 }) {
  let s = seed * 48271 % 2147483647; const r = () => (s = s * 48271 % 2147483647) / 2147483647, out = []; let sum = 0;
  for (let i = 0; i < count; i++) {
    const k = kmin * (kmax / kmin) ** ((i + r() * 0.6) / count), a = wind + (r() + r() - 1) * Math.PI * spread, kx = Math.round(Math.sin(a) * k), kz = Math.round(Math.cos(a) * k); if (!kx && !kz) continue;
    const n = Math.hypot(kx, kz), slope = n ** -0.35 * (0.6 + 0.8 * r()); sum += slope * slope * 0.5; out.push({ kx, kz, slope, w: Math.sqrt(9.81 * n * TAU / size) * speed, phase: r() * TAU });
  }
  const norm = 1 / Math.sqrt(sum); for (const o of out) o.slope *= norm; return out;
}

// Sillages : un point tous les `spacing` mètres parcourus. Les deux bras s'écartent de 19,5° derrière celui qui avance.
export const WAKE = { spacing: 0.42, life: 3.2, cap: 24, spread: Math.tan(19.47 * Math.PI / 180) };
export function wakeStep(wakes, body, t, { spacing = WAKE.spacing, cap = WAKE.cap } = {}) {
  const last = body.at, dx = last ? body.x - last.x : 0, dz = last ? body.z - last.z : 0, d = Math.hypot(dx, dz);
  if (last && d < spacing) return false;
  const speed = last ? d / Math.max(0.016, t - last.t) : 0; body.at = { x: body.x, z: body.z, t };
  if (!last || d > spacing * 8 || speed < 0.15) return false;
  wakes.push({ x: body.x, z: body.z, r: body.r ?? 0.4, t, a: Math.atan2(dx, dz), v: Math.min(speed, 6) });
  if (wakes.length > cap) wakes.splice(0, wakes.length - cap); return true;
}
export const wakeAge = (w, t) => (t - w.t) / WAKE.life;
// Position des deux bras à l'instant t : ce que dessine le shader.
export function wakeArms(w, t) { const e = w.r * 0.6 + (t - w.t) * w.v * WAKE.spread, nx = Math.cos(w.a), nz = -Math.sin(w.a); return [{ x: w.x + nx * e, z: w.z + nz * e }, { x: w.x - nx * e, z: w.z - nz * e }]; }

// Pluie : une goutte au plus par case et par créneau, décalée d'une case à l'autre. Même instant, même région : mêmes gouttes. k : âge de l'onde, de 0 à 1.
const hash = (a, b, c) => { let h = (Math.imul(a, 374761393) + Math.imul(b, 668265263) + Math.imul(c, 1274126177)) | 0; h = Math.imul(h ^ (h >>> 13), 1103515245); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
export function rainDrops(t, x0, z0, x1, z1, density = 1, cell = 1.3, slot = 0.7, out = []) {
  out.length = 0; if (density <= 0) return out;
  for (let j = Math.floor(z0 / cell); j * cell < z1; j++) for (let i = Math.floor(x0 / cell); i * cell < x1; i++) {
    const s = t / slot + hash(i, j, 7), n = Math.floor(s); if (hash(i, j, n) > density * 0.7) continue;
    out.push({ x: (i + hash(i, j, n + 101)) * cell, z: (j + hash(i, j, n + 211)) * cell, k: s - n });
  }
  return out;
}

// Ciel bouché : part de nuages opaques pour chaque météo de la page 19. Le scintillement disparaît, le reflet devient plus doux et plus présent.
const COVER = { MET01: 0.12, MET02: 0.8, MET03: 0.45, MET04: 0.86, MET05: 1, MET06: 0.7, MET07: 0.75, MET08: 1, MET09: 0.8, MET10: 0.55 };
export const coverFor = weather => COVER[weather] ?? 0.4;
export function waterLook(cover = 0.4, sunHeight = 0.5) {
  const c = clamp(cover), night = clamp((0.06 - sunHeight) / 0.12);
  return { glint: clamp(1 - c * 1.15) * (1 - 0.6 * night), reflect: 0.94 + 0.12 * c, soft: 0.25 + 0.75 * c, night };
}
