// Briques sonores nommées, partagées par les infectés, les boss, les éléments et les ambiances. Chacune rend une ou plusieurs couches.
export const noise = (at, d, v, more) => ({ s: 'noise', at, d, v, ...more });
export const tone = (s, at, d, v, f, f2, more) => ({ s, at, d, v, f, f2, ...more });
export const ring = (kind, at, d, v, f, more) => ({ s: 'ring', kind, at, d, v, f, ...more });
export const throat = (at, a, h, d, v, f, f2, vow, vow2, more) => ({ s: 'throat', at, a, h, d, v, f, f2, vow, vow2, ...more });
export const grain = (at, d, v, rate, more) => ({ s: 'grain', at, d, v, rate, ...more });

export const cue = {
  radio: (at = 0, f = 1850) => [noise(at, 0.5, 0.5, { h: 0.25, bp: f, q: 4, am: [27, 0.8, 1] }), tone('square', at + 0.04, 0.08, 0.2, 1340, 1340, { h: 0.06, bp: 1600 }), throat(at + 0.18, 0.02, 0.2, 0.15, 0.4, 150, 120, 'e', 'o', { bp: 1700, q: 3, drive: 0.8 })],
  geiger: (at = 0, rate = 26, d = 0.9) => [grain(at, 0.1, 1, rate, { h: d, g: 0.0012, bp: 3300, q: 2.5 }), grain(at, 0.1, 0.35, rate * 0.7, { h: d, g: 0.002, hp: 5000 })],
  heart: (at = 0, gap = 0.62, times = 2) => [tone('sine', at, 0.16, 1, 74, 41, { k: 0.03, rep: [times, gap] }), tone('sine', at + 0.17, 0.13, 0.7, 88, 46, { k: 0.03, rep: [times, gap] }), noise(at, 0.05, 0.25, { lp: 420, rep: [times, gap] })],
  inhale: (at = 0, a = 1, v = 0.7) => [noise(at, 0.08, v, { a, bp: 700, bp2: 2600, q: 2.4 }), throat(at + a * 0.3, a * 0.7, 0, 0.06, v * 0.5, 260, 620, 'o', 'i', { breath: 0.9 })],
  shriek: (at = 0, d = 0.9, f = 900, v = 0.8) => [throat(at, 0.03, d * 0.4, d * 0.6, v, f, f * 1.5, 'a', 'i', { rough: 0.8, breath: 0.3, size: 0.8 }), throat(at, 0.03, d * 0.4, d * 0.6, v * 0.5, f * 1.06, f * 1.4, 'e', 'i', { rough: 0.9, size: 0.75 })],
  crack: (at = 0, f = 900, times = 3, v = 0.6) => [ring('bone', at, 0.14, v, f, { rep: [times, 0.07, 0.85, -1.5] }), noise(at, 0.02, v, { hp: 2500, rep: [times, 0.07, 0.85] })],
  wet: (at = 0, times = 3, v = 0.6, f = 300) => [tone('sine', at, 0.07, v, f, f * 2.6, { rep: [times, 0.11, 0.9, -2] }), noise(at, 0.08, v * 0.7, { bp: 900, bp2: 300, q: 2, rep: [times, 0.11, 0.9] })],
  bubbles: (at = 0, times = 7, v = 0.6, f = 280) => [tone('sine', at, 0.06, v, f, f * 2.2, { rep: [times, 0.075, 0.94, 1.6, 0.95] })],
  scrape: (at = 0, d = 0.8, f = 2600, v = 0.5) => [noise(at, d * 0.4, v, { a: 0.05, h: d * 0.6, bp: f, bp2: f * 0.7, q: 7, am: [31, 0.5] }), noise(at, d * 0.4, v * 0.7, { a: 0.05, h: d * 0.6, bp: f * 1.9, q: 9, am: [23, 0.5] })],
  step: (at = 0, times = 2, gap = 0.45, f = 62, v = 0.9) => [tone('sine', at, 0.3, v, f * 1.6, f * 0.6, { k: 0.05, rep: [times, gap] }), noise(at, 0.18, v * 0.5, { lp: 700, lp2: 90, rep: [times, gap] })],
  whoosh: (at = 0, d = 0.35, f = 600, f2 = 2200, v = 0.6) => [noise(at, d * 0.5, v, { a: d * 0.5, bp: f, bp2: f2, q: 1.6 })],
  bark: (at = 0, times = 2, f = 320, v = 0.8) => [throat(at, 0.008, 0.03, 0.13, v, f * 1.4, f * 0.7, 'a', 'o', { rough: 0.9, breath: 0.35, size: 0.9, rep: [times, 0.21] })],
  flap: (at = 0, times = 5, v = 0.6, gap = 0.09) => [noise(at, 0.05, v, { a: 0.02, bp: 620, q: 1.1, rep: [times, gap, 0.97] }), noise(at, 0.03, v * 0.4, { hp: 3200, rep: [times, gap, 0.97] })],
  buzz: (at = 0, d = 0.8, f = 180, v = 0.5) => [tone('saw', at, 0.12, v, f, f * 1.3, { a: 0.05, h: d, hp: 500, lp: 5200, vib: [13, 0.06], am: [47, 0.6], n: 3, det: 40 })],
  arc: (at = 0, d = 0.5, v = 0.8) => [grain(at, d * 0.4, v, 900, { h: d * 0.6, rate2: 260, g: 0.0012, hp: 1900 }), tone('square', at, d * 0.4, v * 0.3, 100, 100, { h: d * 0.6, lp: 3000, am: [33, 0.9, 1] })],
  flame: (at = 0, d = 0.8, v = 0.7, f = 620) => [noise(at, d * 0.6, v, { a: d * 0.2, h: d * 0.2, bp: f, bp2: f * 1.8, q: 0.8, am: [13, 0.4] }), grain(at, d * 0.5, v * 0.6, 60, { h: d * 0.4, g: 0.004, bp: 2400 })],
  ice: (at = 0, d = 0.6, v = 0.6, f = 1900) => [ring('glass', at, d, v * 0.7, f), grain(at, d * 0.8, v, 220, { rate2: 30, g: 0.003, bp: 5600, q: 3 })],
  metal: (at = 0, f = 420, d = 0.5, v = 0.6, kind = 'anvil') => [ring(kind, at, d, v, f), noise(at, 0.03, v * 0.6, { hp: 2000 })],
  servo: (at = 0, d = 0.4, f = 300, f2 = 780, v = 0.35) => [tone('saw', at, 0.05, v, f, f2, { a: 0.02, h: d, lp: 3400, n: 2, det: 15 }), tone('sine', at, 0.05, v * 0.6, f * 6, f2 * 6, { a: 0.02, h: d })],
  beep: (at = 0, f = 1500, times = 3, gap = 0.16, acc = 1, v = 0.4) => [tone('square', at, 0.05, v, f, f, { h: 0.04, lp: 6000, rep: [times, gap, acc] })],
  gravel: (at = 0, d = 0.8, v = 0.8, f = 420) => [grain(at, d * 0.4, v, 90, { h: d * 0.6, g: 0.014, bp: f, q: 0.9 }), { s: 'brown', at, a: d * 0.3, h: d * 0.3, d: d * 0.4, v: v * 0.7, lp: 260 }],
  spores: (at = 0, d = 0.7, v = 0.5) => [noise(at, d * 0.7, v, { a: 0.02, hp: 2400, lp: 6500, am: [9, 0.4] }), tone('sine', at, 0.05, v * 0.7, 520, 210, { rep: [4, 0.09] })],
  hiss: (at = 0, d = 0.8, v = 0.5, f = 4200) => [noise(at, d * 0.5, v, { a: 0.06, h: d * 0.4, bp: f, bp2: f * 0.8, q: 1.3 })],
  gun: (at = 0, times = 3, gap = 0.09, v = 0.8) => [noise(at, 0.09, v, { lp: 3600, lp2: 300, rep: [times, gap] }), tone('sine', at, 0.07, v, 160, 50, { rep: [times, gap] })],
  boom: (at = 0, d = 1, v = 1, f = 80) => [noise(at, d, v * 0.9, { lp: 2200, lp2: 50 }), tone('sine', at, d * 0.8, v, f, f * 0.3, { k: d * 0.12 }), noise(at, 0.04, v * 0.6, { hp: 2000 })],
  siren: (at = 0, times = 2, f = 740, v = 0.4) => [tone('saw', at, 0.06, v, f, f * 0.66, { a: 0.02, h: 0.28, lp: 3600, rep: [times, 0.36] })],
  chain: (at = 0, times = 5, v = 0.5, f = 1250) => [ring('chain', at, 0.22, v, f, { rep: [times, 0.085, 1.05, 0.9] })],
  bell: (at = 0, f = 660, d = 1.2, v = 0.4) => [ring('bell', at, d, v, f)],
  whisper: (at = 0, d = 0.8, v = 0.6) => [throat(at, 0.05, d * 0.5, d * 0.4, v, 130, 110, 'e', 'u', { breath: 1.6, rough: 0.1, hp: 700, am: [6, 0.8] })],
  hoof: (at = 0, times = 6, gap = 0.11, v = 0.8) => [ring('wood', at, 0.16, v, 330, { rep: [times, gap, 1, 0.4] }), tone('sine', at, 0.09, v, 120, 60, { rep: [times, gap] })],
  choir: (at = 0, d = 1, f = 220, v = 0.4) => [throat(at, 0.12, d * 0.5, d * 0.5, v, f, f, 'a', 'o', { rough: 0.05, vib: [5, 0.012] }), throat(at, 0.14, d * 0.5, d * 0.5, v, f * 1.06, f * 1.06, 'o', 'a', { rough: 0.05, vib: [5.6, 0.012] })],
  glitch: (at = 0, times = 5, v = 0.4) => [tone('square', at, 0.02, v, 1900, 400, { h: 0.012, rep: [times, 0.052, 0.95, -3] }), noise(at + 0.02, 0.02, v, { bp: 3000, q: 3, rep: [times, 0.061] })],
};
