// Mesures d'un son sans l'écouter : crête, niveau, durée utile, centre du spectre, saturation, et une empreinte temps × fréquence pour comparer deux sons.
const N = 1024, BANDS = 18, STEPS = 12, win = Float32Array.from({ length: N }, (_, i) => 0.5 - 0.5 * Math.cos(2 * Math.PI * i / N));
function fft(re, im) {
  for (let i = 1, j = 0; i < N; i++) { let b = N >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; } }
  for (let l = 2; l <= N; l <<= 1) for (let k = 0, h = l >> 1; k < h; k++) { const c = Math.cos(-2 * Math.PI * k / l), s = Math.sin(-2 * Math.PI * k / l); for (let i = k; i < N; i += l) { const j = i + h, x = re[j] * c - im[j] * s, y = re[j] * s + im[j] * c; re[j] = re[i] - x; im[j] = im[i] - y; re[i] += x; im[i] += y; } }
}
export function measure(channels, rate = 44100, steps = STEPS) {
  const n = channels[0].length, x = new Float32Array(n); let peak = 0, sum = 0, clip = 0, bad = 0, dc = 0; for (const c of channels) for (let i = 0; i < n; i++) { const v = c[i], a = Math.abs(v); if (!Number.isFinite(v)) { bad++; continue; } if (a > peak) peak = a; if (a >= 0.99) clip++; sum += v * v; dc += v; x[i] += v / channels.length; }
  let end = n - 1; while (end > 0 && Math.abs(x[end]) < peak * 0.01) end--; const useful = end + 1, print = new Float32Array(BANDS * steps), total = new Float64Array(BANDS), re = new Float64Array(N), im = new Float64Array(N); let up = 0, down = 0;
  for (let s = 0; s < steps; s++) { const from = s * useful / steps, hops = Math.min(4, Math.max(1, Math.floor(useful / steps / 512))); for (let h = 0; h < hops; h++) { const at = Math.floor(from + h * useful / steps / hops); for (let i = 0; i < N; i++) { re[i] = (x[at + i] ?? 0) * win[i]; im[i] = 0; } fft(re, im); for (let k = 1; k < N / 2; k++) { const e = (re[k] ** 2 + im[k] ** 2) / hops, f = k * rate / N, b = Math.min(BANDS - 1, Math.max(0, Math.floor(Math.log2(f / 40) * 2))); print[s * BANDS + b] += e; total[b] += e; up += e * f; down += e; } } }
  return { peak, rms: Math.sqrt(sum / n / channels.length), seconds: useful / rate, centre: down ? up / down : 0, clip: clip / n / channels.length, bad, dc: dc / n / channels.length, print: print.map(e => Math.log10(1e-7 + e / (down || 1))), total };
}
// Écart moyen en décibels entre deux empreintes, plus l'écart de durée (une octave de durée vaut 6 dB).
export function distance(a, b) { let d = 0; for (let i = 0; i < a.print.length; i++) d += Math.abs(a.print[i] - b.print[i]) * 10; return d / a.print.length + 6 * Math.abs(Math.log2(a.seconds / b.seconds)); }
// Plus proches voisins : rend les paires les plus semblables, de la plus proche à la plus lointaine.
export function closest(list, keep = 8) { const out = []; for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) out.push([distance(list[i].m, list[j].m), list[i].key, list[j].key]); return out.sort((p, q) => p[0] - q[0]).slice(0, keep); }
