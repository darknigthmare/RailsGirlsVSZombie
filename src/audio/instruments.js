// Instruments de la musique : chaque note est une recette, cuite une fois puis rejouée. Une prise tous les trois demi-tons ; courte ou longue.
import { hz } from './dsp.js';
import { noise as N, tone as O, ring as M, throat as T, grain as G } from './cues.js';

export const LONG = 3.4;
const sing = (f, vow, vow2, breath = 0.22, vib = 0.012) => (h, r, p, k = 1, v = 0.6) => T(0, 0.14, h, r, v, f * k, f * k, vow, vow2, { rough: 0.02, breath, vib: [4.9 + p, vib], size: 0.92, p });
// nom → (fréquence, tenue, relâchement) => recette
const I = {
  // Basses
  reese: (f, h, r) => ({ db: -19, layers: [O('saw', 0, r, 0.6, f, f, { h, n: 4, det: 22, lp: 900, lp2: 420 }), O('sine', 0, r, 0.7, f, f, { h })] }),
  sub: (f, h, r) => ({ db: -19, layers: [O('sine', 0, r, 0.9, f, f, { h, a: 0.006 }), O('tri', 0, r, 0.4, f, f, { h, lp: 700 }), N(0, 0.01, 0.12, { lp: 2500 })] }),
  acid: (f, h, r) => ({ db: -20, drive: 0.25, layers: [O('saw', 0, r, 0.7, f, f, { h, lp: 2600, lp2: 260, k: 0.09, q: 5 })] }),
  fmbass: (f, h, r) => ({ db: -19, layers: [O('fm', 0, r, 0.8, f, f, { h, r: 1, i: 4, i2: 0.6 }), O('sine', 0, r, 0.4, f, f, { h })] }),
  pick: (f, h, r) => ({ db: -19, layers: [{ s: 'pluck', d: 1.1 + h, v: 0.9, f, dull: 0.35, pick: 0.8 }, O('sine', 0, r + 0.2, 0.4, f, f, { h: h * 0.6 }), N(0, 0.012, 0.2, { bp: 2400 })] }),
  growl: (f, h, r) => ({ db: -19, drive: 0.35, layers: [O('square', 0, r, 0.6, f, f, { h, n: 2, det: 16, lp: 1300, am: [6, 0.5] }), O('saw', 0, r, 0.5, f, f, { h, lp: 800 })] }),
  upright: (f, h, r) => ({ db: -20, layers: [{ s: 'pluck', d: 0.9 + h * 0.4, v: 0.8, f, dull: 0.85, pick: 0.35 }, O('sine', 0, 0.5, 0.6, f, f)] }),
  organ: (f, h, r) => ({ db: -21, layers: [1, 2, 3, 4].map((k, i) => O('sine', 0, r, 0.7 / (i + 1), f * k, f * k, { h, a: 0.01, vib: [6.3, 0.003] })) }),
  // Pouls et arpèges
  pulse: (f, h, r) => ({ db: -24, layers: [O('square', 0, r, 0.6, f, f, { h, w: 0.32, lp: 3200, lp2: 900 })] }),
  saw8: (f, h, r) => ({ db: -24, layers: [O('saw', 0, r, 0.6, f, f, { h, n: 3, det: 14, lp: 4200, lp2: 800, k: 0.08 })] }),
  bell: (f) => ({ db: -25, layers: [M('bell', 0, 1.1, 0.7, f), O('sine', 0, 0.6, 0.3, f, f)] }),
  glass: (f) => ({ db: -26, layers: [M('glass', 0, 1.3, 0.6, f), O('tri', 0, 0.4, 0.3, f, f)] }),
  chip: (f, h, r) => ({ db: -27, layers: [O('square', 0, 0.09, 0.6, f, f, { h: h * 0.5, w: 0.25 })] }),
  marimba: (f) => ({ db: -23, layers: [M('bar', 0, 0.5, 0.8, f), N(0, 0.015, 0.2, { lp: 1500 })] }),
  harp: (f) => ({ db: -23, layers: [{ s: 'pluck', d: 1.6, v: 0.8, f, dull: 0.6, pick: 0.4 }, O('sine', 0, 0.5, 0.2, f, f)] }),
  pizz: (f) => ({ db: -23, layers: [{ s: 'pluck', d: 0.45, v: 0.9, f, dull: 0.75, pick: 0.5 }, O('tri', 0, 0.12, 0.4, f, f)] }),
  tick: (f) => ({ db: -26, layers: [M('wood', 0, 0.12, 0.7, f), O('sine', 0, 0.05, 0.4, f * 2, f * 2)] }),
  fmkey: (f, h, r) => ({ db: -24, layers: [O('fm', 0, r + 0.5, 0.6, f, f, { h: h * 0.5, r: 14, i: 0.9, i2: 0 }), O('fm', 0, r + 0.4, 0.5, f, f, { h: h * 0.5, r: 1, i: 1.4, i2: 0.2 })] }),
  piano: (f, h) => ({ db: -22, layers: [{ s: 'pluck', d: 2.2 + h * 0.3, v: 0.6, f, dull: 0.3, pick: 0.55 }, { s: 'pluck', d: 1.9, v: 0.4, f: f * 1.0016, dull: 0.4, pick: 0.5 }, O('tri', 0, 0.9, 0.3, f, f), M('wood', 0, 0.05, 0.12, 300)] }),
  musicbox: (f) => ({ db: -26, layers: [M('tube', 0, 1.5, 0.6, f), M('glass', 0, 0.4, 0.14, f * 2)] }),
  // Guitares
  power: (f, h, r) => ({ db: -21, stereo: true, lp: 4600, hp: 70, drive: 0.55, layers: [-0.8, 0.8].flatMap(p => [O('saw', 0, r, 0.5, f, f, { h, n: 3, det: 13, drive: 0.8, lp: 3600, p }), O('saw', 0, r, 0.45, f * 1.4983, f * 1.4983, { h, n: 2, det: 11, drive: 0.8, lp: 3600, p }), O('saw', 0, r, 0.25, f * 2, f * 2, { h, lp: 4000, drive: 0.6, p })]) }),
  mute: (f) => ({ db: -21, stereo: true, lp: 3200, hp: 80, drive: 0.5, layers: [-0.7, 0.7].flatMap(p => [O('saw', 0, 0.13, 0.7, f, f, { n: 2, det: 10, lp: 2600, lp2: 300, k: 0.03, drive: 0.7, p }), O('saw', 0, 0.11, 0.5, f * 1.4983, f * 1.4983, { lp: 2200, lp2: 300, k: 0.03, drive: 0.7, p }), N(0, 0.02, 0.2, { bp: 1800, p })]) }),
  clean: (f) => ({ db: -22, stereo: true, echo: [0.23, 0.3, 0.22], layers: [{ s: 'pluck', d: 2.2, v: 0.7, f, dull: 0.25, pick: 0.8, p: -0.4 }, { s: 'pluck', d: 2, v: 0.5, f: f * 1.003, dull: 0.4, pick: 0.6, p: 0.5 }] }),
  twang: (f, h) => ({ db: -21, drive: 0.12, layers: [{ s: 'pluck', d: 1.4 + h * 0.4, v: 0.9, f, dull: 0.12, pick: 1, drive: 2 }, O('sine', 0, 0.05, 0.2, f * 3, f * 3)] }),
  scream: (f, h, r) => ({ db: -21, stereo: true, lp: 5200, drive: 0.6, echo: [0.31, 0.35, 0.25], layers: [O('saw', 0, r, 0.6, f * 0.96, f, { h, k: 0.04, n: 2, det: 7, drive: 1, lp: 4200, vib: [5.6, 0.013] }), O('square', 0, r, 0.2, f, f, { h, lp: 3000, vib: [5.6, 0.013] })] }),
  wah: (f, h, r) => ({ db: -22, drive: 0.3, layers: [O('saw', 0, r, 0.8, f, f, { h: h * 0.5, bp: 400, bp2: 2100, q: 3.5 }), { s: 'pluck', d: 0.6, v: 0.3, f, dull: 0.3 }] }),
  oud: (f) => ({ db: -22, layers: [{ s: 'pluck', d: 0.9, v: 0.9, f, dull: 0.5, pick: 0.9, drive: 1.5 }, { s: 'pluck', d: 0.8, v: 0.5, f: f * 1.006, dull: 0.45, pick: 0.9 }] }),
  // Cordes et vents
  strings: (f, h, r) => ({ db: -24, stereo: true, layers: [-0.6, 0.6].map(p => O('saw', 0, r + 0.25, 0.5, f, f, { a: 0.16, h, n: 4, det: 17 + p * 4, lp: 2600, vib: [5.1 + p, 0.004], p })) }),
  stacc: (f) => ({ db: -22, stereo: true, layers: [-0.5, 0.5].map(p => O('saw', 0, 0.2, 0.6, f, f, { a: 0.014, h: 0.05, n: 4, det: 18, lp: 3000, lp2: 900, p })).concat([N(0, 0.03, 0.2, { a: 0.008, bp: 2700 })]) }),
  cello: (f, h, r) => ({ db: -22, layers: [O('saw', 0, r + 0.15, 0.6, f, f, { a: 0.08, h, n: 2, det: 6, lp: 1500, vib: [5.4, 0.007] }), O('saw', 0, r + 0.15, 0.3, f, f, { a: 0.1, h, bp: 620, q: 3 }), N(0, r, 0.05, { a: 0.05, h, bp: 2200 })] }),
  tremolo: (f, h, r) => ({ db: -24, stereo: true, layers: [-0.6, 0.6].map(p => O('saw', 0, r + 0.2, 0.6, f, f, { a: 0.06, h, n: 4, det: 20, lp: 3300, am: [12.5 + p, 0.75], p })) }),
  pad: (f, h, r) => ({ db: -26, stereo: true, layers: [-0.7, 0.7].map(p => O('saw', 0, r + 0.5, 0.5, f, f, { a: 0.35, h, n: 3, det: 24, lp: 900, lp2: 1700, p })).concat([O('sine', 0, r + 0.4, 0.4, f, f, { a: 0.2, h })]) }),
  brass: (f, h, r) => ({ db: -21, layers: [O('saw', 0, r, 0.6, f, f, { a: 0.045, h, n: 3, det: 9, lp: 900, lp2: 2600, k: 0.12 }), O('square', 0, r, 0.16, f, f, { a: 0.05, h, lp: 1800 })] }),
  flute: (f, h, r) => ({ db: -24, layers: [O('sine', 0, r, 0.7, f, f, { a: 0.05, h, vib: [5, 0.008] }), O('sine', 0, r, 0.14, f * 2, f * 2, { a: 0.05, h }), N(0, r, 0.12, { a: 0.03, h, bp: f * 2, q: 2 })] }),
  accordion: (f, h, r) => ({ db: -24, layers: [O('saw', 0, r, 0.4, f, f, { a: 0.04, h, n: 2, det: 15, lp: 3400, hp: 250 }), O('square', 0, r, 0.3, f * 2, f * 2, { a: 0.04, h, lp: 3600 })] }),
  theremin: (f, h, r) => ({ db: -24, layers: [O('sine', 0, r + 0.1, 0.8, f * 0.94, f, { a: 0.06, h, k: 0.05, vib: [6.1, 0.022] }), O('tri', 0, r + 0.1, 0.15, f, f, { a: 0.08, h, vib: [6.1, 0.022] })] }),
  lead: (f, h, r) => ({ db: -23, echo: [0.27, 0.32, 0.25], layers: [O('saw', 0, r, 0.6, f, f, { a: 0.01, h, n: 3, det: 12, lp: 3800, vib: [5.3, 0.005] }), O('square', 0, r, 0.2, f, f, { h, lp: 2600 })] }),
  hoover: (f, h, r) => ({ db: -22, stereo: true, layers: [-0.6, 0.6].map(p => O('saw', 0, r, 0.6, f * 0.8, f, { a: 0.02, h, k: 0.05, n: 5, det: 42, lp: 4400, p })) }),
  // Voix féminines sans paroles
  aah: (f, h, r) => { const v = sing(f, 'a', 'a'); return { db: -23, stereo: true, echo: [0.19, 0.25, 0.14], layers: [v(h, r + 0.3, -0.35), v(h, r + 0.3, 0.35, 1.0035)] }; },
  ooh: (f, h, r) => { const v = sing(f, 'u', 'o', 0.35); return { db: -24, stereo: true, layers: [v(h, r + 0.35, -0.4), v(h, r + 0.35, 0.4, 0.997)] }; },
  eeh: (f, h, r) => { const v = sing(f, 'e', 'i', 0.18, 0.02); return { db: -24, stereo: true, layers: [v(h, r + 0.2, -0.2), v(h, r + 0.2, 0.3, 1.004)] }; },
  mmh: (f, h, r) => { const v = sing(f, 'm', 'm', 0.1, 0.01); return { db: -23, layers: [v(h, r + 0.3, 0)] }; },
  hey: (f) => ({ db: -21, stereo: true, layers: [-0.6, 0, 0.6].map(p => T(0, 0.012, 0.09, 0.14, 0.6, f * (1 + p * 0.01), f * 0.92, 'e', 'a', { rough: 0.25, breath: 0.4, p })) }),
  choir: (f, h, r) => ({ db: -24, stereo: true, layers: [[-0.8, 1, 'a'], [-0.3, 0.995, 'o'], [0.3, 1.006, 'a'], [0.8, 0.5, 'o']].map(([p, k, w]) => T(0, 0.2, h, r + 0.45, 0.5, f * k, f * k, w, 'a', { rough: 0.02, breath: 0.25, vib: [4.6 + p, 0.012], p })) }),
};
const SHORT = new Set(['bell', 'glass', 'chip', 'marimba', 'harp', 'pizz', 'tick', 'musicbox', 'mute', 'stacc', 'clean', 'oud', 'hey']);
export const instruments = Object.keys(I), sample = midi => Math.round(midi / 3) * 3;
export const noteKey = (inst, midi, seconds) => `n:${inst}:${sample(midi)}:${SHORT.has(inst) || seconds < 0.42 ? 's' : 'l'}`;
export const noteSpec = (inst, midi, size) => (I[inst] ?? I.pulse)(hz(midi), size === 'l' ? LONG : 0.26, size === 'l' ? 0.5 : 0.16);

// Batteries. Pièces : k grosse caisse, s caisse claire, h charley, o charley ouvert, p percussion, c cymbale, f roulement.
const K = {
  synth: { k: [O('sine', 0, 0.26, 1, 155, 44, { k: 0.028 }), N(0, 0.012, 0.3, { hp: 1500 })], s: [N(0, 0.24, 0.9, { h: 0.06, bp: 1900, q: 0.5 }), O('tri', 0, 0.12, 0.6, 215, 165)], h: [N(0, 0.045, 0.7, { hp: 8200 })], p: [O('sine', 0, 0.2, 0.8, 290, 125, { k: 0.05 }), N(0, 0.03, 0.2, { bp: 1200 })] },
  industrial: { k: [O('sine', 0, 0.22, 1, 120, 38, { k: 0.02, drive: 0.5 }), M('plate', 0, 0.14, 0.4, 130), N(0, 0.03, 0.5, { lp: 3000 })], s: [M('plate', 0, 0.22, 0.6, 330), N(0, 0.2, 0.9, { bp: 1500, q: 0.6, drive: 0.6 })], h: [M('chain', 0, 0.07, 0.6, 3300), N(0, 0.03, 0.4, { hp: 7000 })], p: [M('anvil', 0, 0.35, 0.8, 560)] },
  rock: { k: [O('sine', 0, 0.17, 1, 130, 52, { k: 0.025 }), N(0, 0.016, 0.5, { bp: 3200, q: 0.8 })], s: [N(0, 0.17, 0.9, { hp: 700, lp: 9000 }), O('tri', 0, 0.1, 0.8, 235, 180), M('wood', 0, 0.08, 0.3, 420)], h: [M('chain', 0, 0.05, 0.2, 5100), N(0, 0.05, 0.7, { hp: 7200 })], p: [O('sine', 0, 0.3, 0.9, 170, 92, { k: 0.06 }), N(0, 0.04, 0.3, { lp: 2200 })] },
  taiko: { k: [O('sine', 0, 0.7, 1, 98, 52, { k: 0.05 }), N(0, 0.07, 0.5, { lp: 900 })], s: [O('sine', 0, 0.35, 0.9, 185, 110, { k: 0.04 }), N(0, 0.05, 0.5, { bp: 1400 })], h: [M('wood', 0, 0.07, 0.8, 1150)], p: [M('wood', 0, 0.1, 0.8, 640), N(0, 0.02, 0.3, { bp: 2500 })] },
  trap: { k: [O('sine', 0, 0.75, 1, 125, 37, { k: 0.03, drive: 0.25 })], s: [N(0, 0.13, 0.9, { bp: 2300, q: 0.7 }), N(0.012, 0.12, 0.6, { bp: 1500 }), N(0.022, 0.13, 0.6, { bp: 1900 })], h: [N(0, 0.022, 0.7, { hp: 9500 })], p: [M('bar', 0, 0.11, 0.7, 830)] },
  brush: { k: [O('sine', 0, 0.2, 0.9, 92, 50, { k: 0.03 }), N(0, 0.02, 0.2, { lp: 1200 })], s: [N(0, 0.16, 0.7, { a: 0.03, bp: 3000, q: 0.6 })], h: [M('chain', 0, 0.3, 0.3, 4300), N(0, 0.12, 0.3, { hp: 6500 })], p: [M('wood', 0, 0.07, 0.6, 900)] },
  lofi: { k: [O('sine', 0, 0.2, 1, 105, 48, { k: 0.03, lp: 700 }), N(0, 0.03, 0.2, { lp: 800 })], s: [N(0, 0.12, 0.8, { bp: 1300, q: 0.6, lp: 3500 }), M('wood', 0, 0.06, 0.4, 330)], h: [N(0, 0.04, 0.5, { bp: 5200, q: 1 })], p: [N(0, 0.05, 0.5, { a: 0.02, bp: 3600 })] },
  break: { k: [O('sine', 0, 0.13, 1, 150, 58, { k: 0.018 }), N(0, 0.02, 0.4, { bp: 2200 })], s: [N(0, 0.12, 1, { hp: 900 }), O('tri', 0, 0.08, 0.8, 290, 205)], h: [N(0, 0.035, 0.7, { bp: 8800, q: 0.8 }), M('chain', 0, 0.05, 0.2, 6100)], p: [N(0, 0.07, 0.6, { hp: 2600 }), O('tri', 0, 0.05, 0.4, 330, 250)] },
  march: { k: [O('sine', 0, 0.35, 1, 84, 55, { k: 0.04 }), N(0, 0.05, 0.4, { lp: 1300 })], s: [N(0, 0.1, 0.9, { hp: 1300 }), O('tri', 0, 0.05, 0.5, 310, 260), G(0, 0.12, 0.4, 500, { hp: 2500 })], h: [N(0, 0.05, 0.6, { hp: 1800 })], p: [M('gong', 0, 1.3, 0.5, 410), N(0, 0.4, 0.3, { hp: 5000 })] },
  latin: { k: [O('sine', 0, 0.18, 1, 112, 55, { k: 0.03 })], s: [M('wood', 0, 0.09, 0.9, 2100), M('wood', 0, 0.09, 0.4, 2650)], h: [N(0, 0.05, 0.6, { a: 0.014, bp: 6300, q: 0.8 })], p: [O('sine', 0, 0.16, 0.8, 340, 270, { k: 0.05 }), N(0, 0.02, 0.4, { bp: 1800 })] },
  glitch: { k: [O('sine', 0, 0.15, 1, 210, 42, { k: 0.014 }), O('square', 0, 0.02, 0.3, 880, 110)], s: [O('fm', 0, 0.1, 0.6, 520, 210, { r: 3.7, i: 6 }), N(0, 0.09, 0.8, { bp: 3400, q: 1 })], h: [O('square', 0, 0.016, 0.5, 7100, 5200), N(0, 0.015, 0.5, { hp: 9000 })], p: [O('square', 0, 0.04, 0.5, 1480, 370), N(0.02, 0.02, 0.5, { bp: 2100, q: 4 })] },
};
K.synth.o = [N(0, 0.24, 0.6, { hp: 7200 })]; const CYM = [N(0, 1.6, 0.7, { hp: 4800 }), M('chain', 0, 4, 0.2, 3700), M('gong', 0, 1.2, 0.2, 620)], ROLL = [0, 1, 2, 3].flatMap(i => [O('sine', i * 0.1, 0.18, 0.7 + i * 0.1, 260 - i * 45, 120 - i * 18, { k: 0.05 }), N(i * 0.1, 0.05, 0.3, { bp: 1500 })]);
const LEVEL = { k: -17, s: -19, h: -30, o: -29, p: -23, c: -26, f: -21 };
export const kits = Object.keys(K);
export const drumSpec = (kit, piece) => ({ layers: (K[kit] ?? K.synth)[piece] ?? (piece === 'c' ? CYM : piece === 'f' ? ROLL : piece === 'o' ? K.synth.o : K.synth.p), db: LEVEL[piece] ?? -22 });
