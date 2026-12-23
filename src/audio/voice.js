// Vocalises synthétiques des 20 héroïnes : efforts courts, et murmure sans mots calé sur la longueur du sous-titre. Voix d'adultes, discrètes, jamais suggestives.
import { rng, hash } from './dsp.js';
import { noise as N, throat as T } from './cues.js';

// [hauteur Hz, taille du conduit, souffle, grain, débit (syllabes/s), étendue mélodique, voyelle favorite]
export const TIMBRE = {
  H001: [228, 0.86, 0.18, 0.06, 7, 0.3, 'e'], H002: [165, 0.95, 0.22, 0.12, 5.2, 0.1, 'o'], H003: [221, 0.87, 0.12, 0.05, 7.8, 0.2, 'i'], H004: [187, 0.92, 0.1, 0.04, 5.8, 0.14, 'a'], H005: [214, 0.89, 0.26, 0.05, 6.6, 0.32, 'a'], H006: [176, 0.93, 0.75, 0.05, 5, 0.06, 'u'], H007: [184, 0.91, 0.42, 0.42, 6.8, 0.28, 'r'], H008: [196, 0.94, 0.2, 0.22, 6.2, 0.34, 'a'], H009: [198, 0.91, 0.24, 0.03, 5.7, 0.12, 'e'], H010: [193, 0.95, 0.18, 0.1, 6.4, 0.3, 'o'],
  H011: [247, 0.84, 0.2, 0.02, 6.5, 0.4, 'i'], H012: [190, 0.9, 0.3, 0.03, 5.3, 0.26, 'y'], H013: [236, 0.85, 0.14, 0.03, 7.2, 0.16, 'y'], H014: [158, 0.98, 0.2, 0.08, 4.8, 0.08, 'o'], H015: [209, 0.91, 0.22, 0.14, 7.4, 0.36, 'a'], H016: [191, 0.9, 0.2, 0.03, 5.6, 0.1, 'i'], H017: [203, 0.92, 0.12, 0.05, 6.3, 0.12, 'e'], H018: [212, 0.88, 0.4, 0.01, 5.1, 0.1, 'u'], H019: [172, 0.95, 0.35, 0.55, 6.6, 0.3, 'a'], H020: [206, 0.89, 0.06, 0, 6, 0.05, 'e'],
};
export const VOICES = ['effort', 'kill', 'reload', 'skill', 'signature', 'overheat', 'alert', 'hurt', 'boss', 'combo', 'day', 'victory', 'defeat', 'laugh', 'breath'];
// kind : une vocalise de la liste, ou « talkN » pour N syllabes.
export function voiceSpec(id, kind = 'effort', variant = 0) {
  const [f, size, breath, rough, pace, range, vow] = TIMBRE[id] ?? TIMBRE.H001, R = rng(hash(id + kind) + variant * 101), body = { size, breath, rough }, robot = id === 'H020' ? { am: [f / 4, 0.12] } : {}, wob = 1 + (R() - 0.5) * 0.1;
  const v = (at, a, h, d, from, to, w1 = vow, w2 = 'a', vol = 0.7, more) => T(at, a, h, d, vol, f * from * wob, f * to * wob, w1, w2, { ...body, ...robot, ...more });
  const spec = (layers, db = -26) => ({ layers, db, hp: 110 }), talk = /^talk(\d+)/.exec(kind);
  if (talk) { const n = Math.max(1, Number(talk[1])), L = [], step = 1 / pace, vows = 'aeiouy'; for (let i = 0, at = 0; i < n; i++) { const end = i === n - 1, s = step * (0.8 + R() * 0.4) * (end ? 1.4 : 1), p = 1 + (R() - 0.5) * range + (i / n < 0.3 ? 0.06 : 0) - (end ? 0.1 : 0), w = R() < 0.3 ? vow : vows[Math.floor(R() * 6)]; if (R() < 0.6) L.push(N(at, 0.03, 0.12 + R() * 0.12, { a: 0.008, bp: 2200 + R() * 3600, q: 1.2 })); L.push(v(at + 0.015, 0.02, s * 0.45, s * 0.5, p, p * (end ? 0.88 : 0.97), w, vows[Math.floor(R() * 6)], 0.6)); at += s; } return spec(L, -29); }
  switch (kind) {
    case 'kill': return spec([v(0, 0.012, 0.03, 0.12, 1.15, 0.95, 'e', vow)], -28);
    case 'reload': return spec([N(0, 0.07, 0.4, { a: 0.09, bp: 1800, q: 1.4 }), v(0.18, 0.02, 0.05, 0.12, 1, 0.92, 'm', 'm')], -30);
    case 'skill': return spec([N(0, 0.03, 0.25, { a: 0.05, bp: 2400 }), v(0.06, 0.015, 0.1, 0.16, 1.2, 1.4, vow, 'a', 0.8)], -25);
    case 'signature': return spec([N(0, 0.04, 0.35, { a: 0.12, bp: 1900, q: 1.3 }), v(0.16, 0.03, 0.42, 0.3, 1.2, 1.65, vow, 'a', 0.9, { vib: [5.4, 0.01] }), v(0.18, 0.03, 0.4, 0.3, 1.21, 1.63, 'a', 'e', 0.3)], -23);
    case 'overheat': return spec([v(0, 0.02, 0.05, 0.12, 1.1, 0.95, 'y', 'u'), N(0.16, 0.2, 0.3, { a: 0.03, bp: 2700, q: 1.1 })], -28);
    case 'alert': return spec([v(0, 0.01, 0.07, 0.06, 1.35, 1.5, 'e', 'e', 0.8), v(0.17, 0.01, 0.12, 0.14, 1.55, 1.25, vow, 'a', 0.8)], -24);
    case 'hurt': return spec([v(0, 0.008, 0.04, 0.16, 1.4, 0.85, 'a', 'u', 0.8, { rough: Math.min(1, rough + 0.25) }), N(0, 0.08, 0.2, { bp: 1500 })], -25);
    case 'boss': return spec([N(0, 0.05, 0.4, { a: 0.22, bp: 1500, bp2: 2400, q: 1.5 }), v(0.28, 0.03, 0.12, 0.2, 0.92, 0.84, 'o', 'a')], -27);
    case 'combo': return spec([v(0, 0.012, 0.05, 0.07, 1.2, 1.35, 'e', 'a'), v(0.14, 0.012, 0.09, 0.14, 1.45, 1.6, 'a', 'e')], -25);
    case 'day': return spec([v(0, 0.04, 0.09, 0.09, 1, 1.05, 'm', vow), v(0.22, 0.02, 0.14, 0.2, 1.12, 0.96, vow, 'a')], -28);
    case 'victory': return spec([v(0, 0.02, 0.1, 0.08, 1.12, 1.25, vow, 'a'), v(0.2, 0.02, 0.1, 0.08, 1.3, 1.4, 'e', 'a'), v(0.4, 0.02, 0.4, 0.35, 1.5, 1.42, 'a', 'e', 0.8, { vib: [5.2, 0.012] })], -24);
    case 'defeat': return spec([v(0, 0.08, 0.2, 0.4, 0.95, 0.72, 'o', 'u', 0.6, { breath: breath + 0.4 }), N(0.5, 0.5, 0.25, { a: 0.1, bp: 1100, bp2: 700, q: 1.2 })], -29);
    case 'laugh': return spec([0, 1, 2, 3].flatMap(i => [N(i * 0.15, 0.03, 0.2, { a: 0.02, bp: 1900 }), v(i * 0.15 + 0.02, 0.01, 0.035, 0.07, 1.3 - i * 0.07, 1.2 - i * 0.07, vow, 'a', 0.7 - i * 0.1)]), -27);
    case 'breath': return spec([N(0, 0.12, 0.4, { a: 0.3, bp: 1700, bp2: 2300, q: 1.3 }), N(0.5, 0.35, 0.4, { a: 0.1, bp: 1200, bp2: 800, q: 1.2 })], -33);
    default: return spec([N(0, 0.03, 0.3, { bp: 1700 }), v(0, 0.008, 0.035, 0.13, 1.15 + variant * 0.05, 0.92, variant % 2 ? 'a' : vow, 'e', 0.8, { rough: Math.min(1, rough + 0.12) })], -27);
  }
}
