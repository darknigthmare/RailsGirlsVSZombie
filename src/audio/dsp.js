// Synthèse pure : une recette (des couches décrites par des données) devient des échantillons. Ni DOM ni Web Audio : testable avec Node, utilisable dans un worker.
//
// Couche : { s: source, at, a, h, d: début, attaque, tenue, chute (secondes, −60 dB au bout de d), v: volume, p: panoramique,
//   f, f2, k: hauteur de départ, d'arrivée, constante de temps du glissement (sans k : glissement sur toute la durée),
//   hp, bp, lp (+ hp2, bp2, lp2, q): filtres, éventuellement mobiles ; vib: [Hz, profondeur] ; am: [Hz, profondeur] ; drive ;
//   n, det: unisson ; r, i, i2: modulation de fréquence ; kind: matière qui résonne ; rate, rate2, g: grains par seconde et leur durée ;
//   vow, vow2, size, rough, breath: gorge ; rep: [fois, écart, accélération, demi-tons, volume] répète la couche }
export const SR = 44100;
const TAU = Math.PI * 2;
export function hash(text) { let h = 2166136261; for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619); return h >>> 0; }
export function rng(seed) { let s = seed >>> 0; return () => { s = s + 0x6d2b79f5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
export const hz = midi => 440 * 2 ** ((midi - 69) / 12);

// Matières : [rapport de fréquence, volume, durée relative].
export const MATTER = {
  bell: [[1, 1, 1], [2.01, 0.6, 0.8], [2.76, 0.5, 0.6], [5.4, 0.3, 0.35], [8.93, 0.18, 0.2]],
  plate: [[1, 0.9, 0.7], [1.58, 1, 0.8], [2.24, 0.8, 0.6], [2.92, 0.7, 0.5], [4.15, 0.5, 0.35], [6.1, 0.35, 0.2]],
  tube: [[1, 1, 1], [2.76, 0.7, 0.7], [5.4, 0.45, 0.45], [8.93, 0.25, 0.25]],
  glass: [[1, 0.8, 1], [2.32, 0.7, 0.8], [4.25, 0.6, 0.6], [6.63, 0.5, 0.45], [9.38, 0.35, 0.3]],
  bar: [[1, 1, 1], [3.93, 0.5, 0.4], [9.6, 0.25, 0.15]],
  wood: [[1, 1, 0.4], [2.57, 0.5, 0.2], [4.9, 0.25, 0.1]],
  anvil: [[1, 0.7, 1], [1.41, 0.8, 0.9], [2.71, 1, 0.8], [3.86, 0.6, 0.6], [5.93, 0.6, 0.5], [7.7, 0.4, 0.35]],
  chain: [[1, 0.6, 0.3], [1.33, 0.7, 0.35], [1.87, 0.8, 0.3], [2.61, 1, 0.28], [3.77, 0.8, 0.22], [5.21, 0.6, 0.18]],
  gong: [[1, 1, 1], [1.19, 0.7, 0.9], [1.52, 0.6, 0.95], [2.09, 0.7, 0.7], [2.71, 0.5, 0.6], [3.42, 0.4, 0.45], [4.71, 0.3, 0.3]],
  bone: [[1, 1, 0.25], [1.72, 0.8, 0.2], [3.1, 0.5, 0.12], [5.3, 0.3, 0.08]],
};
// Voyelles : [fréquence, volume] des formants.
export const VOWELS = {
  a: [[800, 1], [1200, 0.6], [2800, 0.25], [3600, 0.12]], o: [[480, 1], [850, 0.5], [2500, 0.12], [3300, 0.06]], u: [[330, 1], [750, 0.35], [2350, 0.06], [3200, 0.04]],
  e: [[530, 1], [1850, 0.5], [2550, 0.3], [3500, 0.14]], i: [[290, 1], [2250, 0.45], [3000, 0.3], [3700, 0.15]], y: [[270, 1], [1900, 0.4], [2300, 0.25], [3400, 0.1]],
  m: [[250, 1], [1100, 0.1], [2200, 0.05], [3000, 0.02]], r: [[600, 1], [1050, 0.8], [1700, 0.5], [2600, 0.25]], g: [[420, 1], [640, 0.9], [1300, 0.35], [2100, 0.15]],
};
const slide = (from, to, u, t, k) => to === undefined || to === from ? from : k ? to + (from - to) * Math.exp(-t / k) : from * (to / from) ** u;
const blep = (p, dt) => p < dt ? (p /= dt, p + p - p * p - 1) : p > 1 - dt ? (p = (p - 1) / dt, p * p + p + p + 1) : 0;
// Filtre à variables d'état, stable quand sa fréquence bouge.
class Filter {
  constructor(mode) { this.mode = mode; this.a = this.b = 0; }
  tune(f, q) { const g = this.g = Math.tan(Math.PI * Math.min(0.46, Math.max(12, f) / SR)); this.k = 1 / q; this.n = 1 / (1 + g * (g + this.k)); }
  run(x) { const v3 = x - this.b, bp = this.n * (this.a + this.g * v3), lp = this.b + this.g * bp; this.a = 2 * bp - this.a; this.b = 2 * lp - this.b; return this.mode === 0 ? lp : this.mode === 1 ? bp * this.k : x - this.k * bp - lp; }
}

function source(L, R) {
  const s = L.s, n = L.n ?? 1, ph = Array.from({ length: n }, () => (n > 1 ? R() : 0)), mul = ph.map((_, i) => 2 ** (((n > 1 ? i / (n - 1) * 2 - 1 : 0) * (L.det ?? 12)) / 1200)), vol = 1 / Math.sqrt(n);
  if (s === 'noise') return () => R() * 2 - 1;
  if (s === 'pink') { let b0 = 0, b1 = 0, b2 = 0; return () => { const w = R() * 2 - 1; b0 = 0.99765 * b0 + w * 0.099; b1 = 0.963 * b1 + w * 0.2965; b2 = 0.57 * b2 + w * 1.0527; return (b0 + b1 + b2 + w * 0.1848) * 0.28; }; }
  if (s === 'brown') { let b = 0; return () => { b = b * 0.995 + (R() * 2 - 1) * 0.06; return b * 2.2; }; }
  if (s === 'sine') return f => { let y = 0; for (let i = 0; i < n; i++) { ph[i] += f * mul[i] / SR; y += Math.sin(ph[i] * TAU); } return y * vol; };
  if (s === 'saw') return f => { let y = 0; for (let i = 0; i < n; i++) { const dt = f * mul[i] / SR, p = ph[i] = (ph[i] + dt) % 1; y += 2 * p - 1 - blep(p, dt); } return y * vol * 0.7; };
  if (s === 'square') { const w = L.w ?? 0.5; return f => { let y = 0; for (let i = 0; i < n; i++) { const dt = f * mul[i] / SR, p = ph[i] = (ph[i] + dt) % 1; y += (p < w ? 1 : -1) + blep(p, dt) - blep((p + 1 - w) % 1, dt); } return y * vol * 0.6; }; }
  if (s === 'tri') return f => { let y = 0; for (let i = 0; i < n; i++) { const p = ph[i] = (ph[i] + f * mul[i] / SR) % 1; y += 1 - 4 * Math.abs(p - 0.5); } return y * vol; };
  if (s === 'fm') { let m = 0; const r = L.r ?? 1.41, i1 = L.i ?? 3, i2 = L.i2 ?? 0; return (f, u) => { ph[0] += f / SR; m += f * r / SR; return Math.sin(TAU * ph[0] + (i1 + (i2 - i1) * Math.sqrt(u)) * Math.sin(TAU * m)); }; }
  if (s === 'grain') { let e = 0; const c = Math.exp(-6.9 / ((L.g ?? 0.006) * SR)), r1 = L.rate ?? 40, r2 = L.rate2 ?? r1; return (f, u) => { if (R() < (r1 + (r2 - r1) * u) / SR) e = 0.25 + 0.75 * R() * R(); e *= c; return e * (R() * 2 - 1) * 1.6; }; }
  if (s === 'throat') { const rough = L.rough ?? 0.3, breath = L.breath ?? 0.15; let p = 0, sub = 1, jit = 1; return f => { const dt = f * jit / SR; p += dt; if (p >= 1) { p -= 1; sub = sub > 0.99 ? 1 - rough * (0.4 + 0.6 * R()) : 1; jit = 1 + (R() - 0.5) * rough * 0.16; } const y = (1 - p) ** 2 * 2 - 0.66 - blep(p, dt); return y * sub * (1 - breath * 0.5) + (R() * 2 - 1) * breath * (0.4 + (1 - p)); }; }
  throw new Error('Source inconnue : ' + s);
}

function ring(out, L, R, gain) {
  const parts = L.parts ?? MATTER[L.kind ?? 'plate'], from = Math.round((L.at ?? 0) * SR), jitter = L.jit ?? 0.006;
  for (const [ratio, amp, life] of parts) {
    const f = L.f * ratio * (1 + (R() - 0.5) * jitter * 2), w = TAU * f / SR; if (f > SR * 0.45) continue; const len = Math.min(out.length - from, Math.ceil(L.d * life * SR)), c = Math.exp(-6.9 / (L.d * life * SR)), k = 2 * Math.cos(w) * c, k2 = c * c;
    let y1 = Math.sin(-w) / c, y2 = Math.sin(-2 * w) / k2; const soft = Math.max(1, (L.a ?? 0.0006) * SR);
    for (let i = 0; i < len; i++) { const y = k * y1 - k2 * y2; y2 = y1; y1 = y; out[from + i] += y * amp * gain * (i < soft ? i / soft : 1); }
  }
}
function pluck(out, L, R, gain) {
  const from = Math.round((L.at ?? 0) * SR), size = SR / L.f, N = Math.floor(size), frac = size - N, line = new Float32Array(N + 1), dull = L.dull ?? 0.5, len = Math.min(out.length - from, Math.ceil(((L.h ?? 0) + L.d) * SR)), loss = 10 ** (-3 / (L.f * ((L.h ?? 0) + L.d)));
  let last = 0; for (let i = 0; i <= N; i++) { last = last * (1 - (L.pick ?? 0.7)) + (R() * 2 - 1) * (L.pick ?? 0.7); line[i] = last; }
  let j = 0, old = 0; for (let i = 0; i < len; i++) { const a = line[j], b = line[(j + 1) % (N + 1)], y = a * (1 - frac) + b * frac, z = (y * (1 - dull * 0.5) + old * dull * 0.5) * loss; old = y; line[j] = z; j = (j + 1) % (N + 1); out[from + i] += Math.tanh(y * (L.drive ?? 1)) * gain; }
}

function layer(out, L, seed, gain = 1) {
  const R = rng(seed), v = (L.v ?? 0.5) * gain; if (L.s === 'ring') return ring(out, L, R, v); if (L.s === 'pluck') return pluck(out, L, R, v);
  const from = Math.round((L.at ?? 0) * SR), A = Math.max(1, (L.a ?? 0.002) * SR), H = (L.h ?? 0) * SR, D = Math.max(1, (L.d ?? 0.2) * SR), len = Math.min(out.length - from, Math.ceil(A + H + D)), next = source(L, R), fall = Math.exp(-6.9 / D);
  const chain = [], q = L.q ?? 0.8; for (const [key, mode] of [['hp', 2], ['bp', 1], ['lp', 0]]) if (L[key]) chain.push([new Filter(mode), L[key], L[key + '2'], key === 'bp' ? L.q ?? 1.2 : q]);
  const mouth = L.s === 'throat' ? (VOWELS[L.vow ?? 'a']).map((o, i) => [new Filter(1), o, (VOWELS[L.vow2 ?? L.vow ?? 'a'])[i]]) : null, size = L.size ?? 1, vib = L.vib, am = L.am, drive = L.drive ?? 0;
  let env = 0, f = L.f ?? 200, trem = 1, tail = 1, drift = 0;
  for (let i = 0; i < len; i++) {
    const u = i / len;
    if (!(i & 15)) {
      const t = i / SR; f = slide(L.f ?? 200, L.f2, u, t, L.k); if (vib) f *= 1 + vib[1] * Math.sin(TAU * vib[0] * t); if (L.wander) { drift += (R() - 0.5) * L.wander * 0.12; drift *= 0.985; f *= 1 + drift; } if (am) trem = 1 - am[1] * (am[2] ? (Math.sin(TAU * am[0] * t) > 0 ? 0 : 1) : 0.5 + 0.5 * Math.sin(TAU * am[0] * t - 1.57));
      for (const c of chain) if (!i || c[2]) c[0].tune(slide(c[1], c[2], u, t, L.k), c[3]); if (mouth) for (const m of mouth) m[0].tune((m[1][0] + (m[2][0] - m[1][0]) * u) / size, 7 + 3 * (1 - (L.rough ?? 0.3)));
    }
    let y = next(f, u); if (mouth) { let z = y * 0.05; for (const m of mouth) z += m[0].run(y) * (m[1][1] + (m[2][1] - m[1][1]) * u); y = z * 1.7; }
    for (const c of chain) y = c[0].run(y); if (drive) y = Math.tanh(y * (1 + drive * 4)) / (1 + drive * 0.6);
    env = i < A ? i / A : i < A + H ? 1 : (tail *= fall); out[from + i] += y * env * trem * v;
  }
}
const ends = L => (L.at ?? 0) + (L.a ?? 0.002) + (L.h ?? 0) + (L.d ?? 0.2);
export function expand(layers) { const all = []; for (const L of layers) { if (!L) continue; if (!L.rep) { all.push(L); continue; } const [times, gap, acc = 1, step = 0, fade = 1] = L.rep; let at = L.at ?? 0, g = gap; for (let i = 0; i < times; i++) { const m = 2 ** (step * i / 12); all.push({ ...L, rep: 0, at, v: (L.v ?? 0.5) * fade ** i, ...(L.f ? { f: L.f * m, f2: L.f2 && L.f2 * m } : {}) }); at += g; g *= acc; } } return all; }

// Recette : { layers, db: niveau visé (moyenne sur 60 ms), stereo, loop: durée en secondes d'une boucle sans couture, drive, lp, hp, echo: [secondes, retour, volume], seed }
export function render(spec, name = '') {
  const seed = (spec.seed ?? 0) + hash(name), layers = expand(spec.layers), cross = spec.loop ? Math.min(0.6, spec.loop * 0.3) : 0, echo = spec.echo, last = spec.loop ? spec.loop + cross : Math.min(14, Math.max(...layers.map(ends)) + 0.004 + (echo ? echo[0] * Math.min(8, Math.log(0.02) / Math.log(Math.max(0.05, echo[1]))) : 0)), size = Math.ceil(last * SR);
  const out = [new Float32Array(size)]; if (spec.stereo) out.push(new Float32Array(size));
  layers.forEach((L, i) => { const s = seed + i * 7919, p = L.p ?? 0; if (!spec.stereo) return layer(out[0], L, s); if (L.wide) { layer(out[0], L, s, 0.8); layer(out[1], L, s + 31, 0.8); return; } const tmp = new Float32Array(size); layer(tmp, L, s); const a = Math.cos((p + 1) * Math.PI / 4) * 1.2, b = Math.sin((p + 1) * Math.PI / 4) * 1.2; for (let k = 0; k < size; k++) { out[0][k] += tmp[k] * a; out[1][k] += tmp[k] * b; } });
  for (const [ch, d] of out.entries()) {
    const low = spec.lp && new Filter(0), high = new Filter(2); low && low.tune(spec.lp, 0.75); high.tune(spec.hp ?? 24, 0.7); const drive = spec.drive ?? 0;
    for (let i = 0; i < size; i++) { let y = high.run(d[i]); if (drive) y = Math.tanh(y * (1 + drive * 5)) / (1 + drive); d[i] = low ? low.run(y) : y; }
    if (echo) { const n = Math.round(echo[0] * (ch ? 1.07 : 1) * SR), wet = new Float32Array(size); let z = 0; for (let i = n; i < size; i++) { z += ((d[i - n] + wet[i - n] * echo[1]) - z) * 0.5; wet[i] = z; } for (let i = 0; i < size; i++) d[i] += wet[i] * echo[2]; }
  }
  if (spec.loop) { const n = Math.ceil(spec.loop * SR), x = size - n; for (const [c, d] of out.entries()) { const cut = d.slice(0, n); for (let i = 0; i < x; i++) { const u = i / x; cut[i] = d[i] * Math.sin(u * Math.PI / 2) + d[n + i] * Math.cos(u * Math.PI / 2); } out[c] = cut; } }
  else for (const d of out) for (let i = 0; i < 220 && i < size; i++) d[size - 1 - i] *= i / 220;
  // Niveau : on vise la même force perçue pour tous, puis on arrondit les crêtes au lieu de les couper.
  let best = 1e-9, peak = 1e-6; const win = Math.round(0.06 * SR); for (const d of out) { let e = 0, prev = 0; for (let i = 0; i < d.length; i++) { const w = d[i] - prev * 0.85; prev = d[i]; if (Math.abs(prev) > peak) peak = Math.abs(prev); e += (w * w - e) / win; if (e > best) best = e; } }
  const gain = Math.min(1.35 / peak, 10 ** ((spec.db ?? -20) / 20) / Math.sqrt(best)); for (const d of out) for (let i = 0; i < d.length; i++) { const y = d[i] * gain, m = Math.abs(y); d[i] = m < 0.6 ? y : Math.sign(y) * (0.6 + 0.36 * Math.tanh((m - 0.6) / 0.36)); }
  return out;
}
