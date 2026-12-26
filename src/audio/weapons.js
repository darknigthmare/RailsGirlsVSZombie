// Signature sonore des 80 armes (les vingt alternatives ont leurs réglages dans alternates.js). Quatre couches : attaque (claquement), corps (poussée), mécanique (culasse, bobine, barillet), queue (air qui retombe, prolongé par la réverbération de la carte).
// La base vient de la famille et des indices Puissance/Cadence/Contrôle de la bible ; chaque arme la déforme ensuite et ajoute sa marque.
import { bible } from '../sim/core.js';
import { ALT_MARK, ALT_LOOPS, ALT_END, ALT_CHARGE, ALT_HANDLE } from './alternates.js';

const n = (at, d, v, more) => ({ s: 'noise', at, d, v, ...more }), o = (s, at, d, v, f, f2, more) => ({ s, at, d, v, f, f2, ...more }), r = (kind, at, d, v, f, more) => ({ s: 'ring', kind, at, d, v, f, ...more });
const swell = (at, a, d, v, more) => ({ s: 'noise', at, a, d, v, ...more });

// Famille → réglages de départ : [matière de la mécanique, hauteur, onde du corps, part de souffle, longueur de queue].
const FAMILY = {
  Mitrailleuses: ['chain', 1500, 'sine', 1, 1], Rotatives: ['tube', 2100, 'sine', 0.8, 0.55], Canons: ['anvil', 420, 'sine', 1.1, 1.6], Précision: ['bar', 1900, 'tri', 1, 1.9], 'Fusils à pompe': ['wood', 700, 'sine', 1.5, 1.1],
  Lanceurs: ['tube', 300, 'sine', 0.9, 1.2], Thermiques: ['plate', 900, 'tri', 1.2, 0.8], Énergie: ['glass', 1600, 'saw', 0.3, 0.7], Expérimentales: ['bell', 1100, 'fm', 0.5, 1],
};
// Par arme : hz ×hauteur du corps, len ×durée du corps, bite ×éclat, mech [matière, Hz, durée, volume, départ], tail ×queue, air ×souffle, plus : la marque de l'arme.
const MARK = {
  ...ALT_MARK,
  W001: { mech: ['chain', 1450, 0.07, 0.2, 0.028], plus: [n(0.03, 0.03, 0.13, { bp: 2700, q: 3 })] },
  W002: { hz: 0.72, len: 1.5, bite: 0.8, mech: ['anvil', 520, 0.12, 0.3, 0.03], plus: [o('sine', 0.012, 0.16, 0.4, 118, 55)] },
  W003: { hz: 1.7, len: 0.6, bite: 1.5, air: 0.6, mech: ['glass', 2350, 0.09, 0.16, 0.01], plus: [o('square', 0, 0.045, 0.13, 1760, 880)] },
  W004: { hz: 0.6, len: 1.9, bite: 0.7, air: 1.2, tail: 1.4, mech: ['anvil', 310, 0.2, 0.42, 0.06], plus: [o('saw', 0, 0.12, 0.2, 90, 48, { lp: 600 })] },
  W005: { hz: 2.1, len: 0.7, bite: 0.5, air: 0.3, mech: ['bar', 3100, 0.05, 0.09, 0.02], plus: [o('saw', 0, 0.09, 0.34, 2600, 520, { n: 2, det: 14 }), swell(0.01, 0.03, 0.12, 0.12, { hp: 6000 })] },
  W006: { hz: 1.05, len: 0.7, mech: ['chain', 1900, 0.05, 0.22, 0.02], plus: [n(0.034, 0.05, 0.4, { lp: 3400, lp2: 500 }), o('sine', 0.034, 0.07, 0.4, 190, 70), n(0.05, 0.05, 0.12, { bp: 6800, q: 4 })] },
  W007: { hz: 0.85, len: 1.1, bite: 1.2, mech: ['gong', 640, 0.16, 0.2, 0.015], plus: [o('saw', 0, 0.14, 0.24, 147, 98, { n: 3, det: 40, lp: 1500, drive: 0.6 })] },
  W008: { hz: 0.8, len: 1.3, bite: 1.3, tail: 1.3, mech: ['tube', 980, 0.14, 0.25, 0.02], plus: [o('fm', 0, 0.13, 0.26, 330, 110, { r: 2.01, i: 5 }), o('sine', 0.02, 0.2, 0.2, 660, 655)] },
  W009: { hz: 1.15, len: 0.8, mech: ['tube', 2300, 0.035, 0.14, 0.012], plus: [n(0, 0.02, 0.3, { bp: 1400, q: 2 })] },
  W010: { hz: 0.75, len: 1.35, bite: 0.85, mech: ['anvil', 760, 0.06, 0.24, 0.02], plus: [o('saw', 0, 0.07, 0.24, 130, 60, { lp: 900, drive: 0.5 })] },
  W011: { hz: 2.3, len: 0.5, bite: 1.6, air: 0.5, mech: ['glass', 3300, 0.05, 0.13, 0], plus: [o('tri', 0, 0.035, 0.26, 2093, 1397)] },
  W012: { hz: 0.62, len: 1.4, air: 1.7, tail: 1.6, mech: ['plate', 540, 0.08, 0.2, 0.01], plus: [n(0.005, 0.11, 0.3, { bp: 520, bp2: 210, q: 1.4 })] },
  W013: { hz: 1.3, len: 0.8, mech: ['bar', 2700, 0.04, 0.12, 0.015], plus: [{ s: 'grain', at: 0, d: 0.09, v: 0.5, rate: 900, rate2: 200, g: 0.0015, hp: 3000 }, o('square', 0, 0.05, 0.12, 120, 118)] },
  W014: { hz: 0.68, len: 1.2, bite: 1.4, tail: 1.2, mech: ['gong', 1240, 0.07, 0.18, 0.01], plus: [o('fm', 0, 0.08, 0.34, 220, 75, { r: 1.5, i: 7 }), n(0.018, 0.03, 0.25, { hp: 5000 })] },
  W015: { hz: 1, len: 1, mech: ['anvil', 380, 0.4, 0.3, 0.16], plus: [n(0.2, 0.05, 0.16, { bp: 1500, q: 2 })] },
  W016: { hz: 0.62, len: 1.8, bite: 0.8, tail: 1.6, mech: ['gong', 170, 0.9, 0.36, 0.02], plus: [o('sine', 0, 0.9, 0.55, 52, 27), n(0.34, 0.09, 0.3, { bp: 700, q: 2 }), r('anvil', 0.5, 0.3, 0.2, 540)] },
  W017: { hz: 1.25, len: 0.7, bite: 1.2, air: 0.9, mech: ['glass', 1850, 0.5, 0.3, 0.015], plus: [o('saw', 0, 0.24, 0.16, 1500, 190), { s: 'grain', at: 0.03, d: 0.35, v: 0.5, rate: 160, rate2: 30, g: 0.004, bp: 5200, q: 3 }] },
  W018: { hz: 0.8, len: 1.2, air: 0.4, bite: 0.4, mech: ['bell', 260, 0.5, 0.16, 0.05], plus: [o('saw', 0, 0.5, 0.42, 420, 62, { n: 5, det: 60, lp: 2600, lp2: 300 }), o('sine', 0, 0.45, 0.24, 760, 180, { vib: [38, 0.12] })] },
  W019: { hz: 0.7, len: 1.5, air: 0.2, bite: 0.25, tail: 0.6, mech: ['gong', 90, 0.8, 0.3, 0.1], plus: [{ s: 'brown', at: 0, a: 0.22, d: 0.12, v: 0.8, lp: 200, lp2: 1800 }, o('sine', 0.05, 0.6, 0.6, 48, 170, { vib: [9, 0.2] })] },
  W020: { hz: 0.5, len: 2.2, tail: 2, bite: 1.1, mech: ['bell', 196, 1.4, 0.24, 0.03], plus: [o('fm', 0, 0.8, 0.5, 98, 33, { r: 0.5, i: 9 }), o('saw', 0.04, 1.1, 0.24, 196, 49, { n: 5, det: 30, lp: 1800, lp2: 160 }), n(0, 0.35, 0.4, { hp: 3500 })] },
  W021: { hz: 1, len: 1, bite: 1.1, mech: ['bar', 1650, 0.1, 0.24, 0.22], plus: [n(0.3, 0.05, 0.5, { bp: 3300, q: 4 }), o('saw', 0, 0.35, 0.3, 3200, 700)] },
  W022: { hz: 1.45, len: 0.6, bite: 0.6, air: 0.7, tail: 0.8, mech: ['wood', 1350, 0.08, 0.24, 0.05], plus: [n(0, 0.12, 0.7, { bp: 900, q: 2 }), r('wood', 0.09, 0.1, 0.4, 880)] },
  W023: { hz: 0.55, len: 1.9, bite: 1.5, tail: 1.9, mech: ['anvil', 690, 0.35, 0.26, 0.42], plus: [n(0, 0.5, 0.6, { lp: 1200, lp2: 60 }), n(0.09, 0.03, 0.4, { hp: 2500 }), r('tube', 0.62, 0.5, 0.22, 1210)] },
  W024: { hz: 1.15, len: 0.8, bite: 0.35, air: 0.35, tail: 0.3, mech: ['wood', 560, 0.12, 0.4, 0.03], plus: [swell(0, 0.04, 0.26, 0.8, { bp: 2300, bp2: 700, q: 3 })] },
  W025: { hz: 1.2, len: 0.9, bite: 1.4, tail: 1.3, mech: ['bell', 1568, 0.8, 0.26, 0.004], plus: [r('glass', 0.01, 0.4, 0.12, 3136)] },
  W026: { hz: 0.8, len: 1.4, bite: 1.6, tail: 2.6, mech: ['tube', 740, 0.9, 0.16, 0.05], plus: [o('sine', 0, 0.9, 0.24, 2637, 659, { k: 0.12 }), o('fm', 0, 0.25, 0.3, 440, 110, { r: 3, i: 6 }), n(0.13, 0.05, 0.35, { hp: 3000 })] },
  W027: { hz: 1.05, len: 0.8, tail: 0.9, mech: ['chain', 880, 0.12, 0.5, 0.07], plus: [n(0.004, 0.09, 0.6, { bp: 380, q: 1.2 }), { s: 'grain', at: 0.02, d: 0.16, v: 0.5, rate: 220, g: 0.002, hp: 2600 }] },
  W028: { hz: 0.8, len: 1.2, bite: 0.8, mech: ['plate', 460, 0.3, 0.32, 0.02], plus: [n(0.24, 0.06, 0.3, { bp: 1300, q: 1.6 }), n(0.34, 0.06, 0.34, { bp: 1900, q: 1.6 })] },
  W029: { hz: 0.7, len: 1.4, tail: 1.5, bite: 1.2, mech: ['wood', 420, 0.18, 0.3, 0.3], plus: [n(0.045, 0.25, 0.8, { lp: 3000, lp2: 160 }), o('sine', 0.045, 0.26, 0.7, 120, 38)] },
  W030: { hz: 1.3, len: 0.7, mech: ['glass', 1240, 0.45, 0.4, 0.02], plus: [{ s: 'grain', at: 0.02, d: 0.4, v: 0.8, rate: 420, rate2: 40, g: 0.003, hp: 3800 }] },
  W031: { hz: 1, len: 0.7, air: 0.5, bite: 0.5, mech: ['bell', 720, 0.2, 0.14, 0.02], plus: [o('saw', 0, 0.05, 0.4, 1300, 300, { rep: [6, 0.028, 1.12, 3, 0.86] })] },
  W032: { hz: 0.6, len: 1.6, air: 1.7, tail: 1.4, mech: ['anvil', 260, 0.4, 0.22, 0.05], plus: [swell(0.02, 0.05, 0.75, 0.8, { bp: 700, bp2: 200, q: 0.8, am: [27, 0.5] }), { s: 'throat', at: 0, a: 0.02, d: 0.5, v: 0.5, f: 70, f2: 48, vow: 'r', vow2: 'o', rough: 0.9, size: 1.5 }] },
  W033: { hz: 1.15, len: 0.8, air: 0.5, tail: 0.5, mech: ['chain', 610, 0.14, 0.34, 0.12], plus: [o('sine', 0, 0.12, 0.7, 340, 120)] },
  W034: { hz: 0.8, len: 1, bite: 0.6, mech: ['tube', 220, 0.3, 0.2, 0], plus: [swell(0.03, 0.09, 0.8, 0.8, { bp: 900, bp2: 2600, q: 0.9 }), o('saw', 0.05, 0.7, 0.13, 180, 420)] },
  W035: { hz: 1, len: 1, mech: ['plate', 700, 0.16, 0.22, 0.05], plus: [n(0.2, 0.03, 0.4, { bp: 2400, q: 2, rep: [6, 0.045, 0.84, 1.5, 0.9] })] },
  W036: { hz: 0.55, len: 1.8, air: 0.8, bite: 0.5, tail: 1.2, mech: ['gong', 130, 0.7, 0.3, 0.02], plus: [o('sine', 0.08, 0.9, 0.6, 260, 1100), r('gong', 0.02, 1.4, 0.45, 196), n(0.04, 0.7, 0.6, { bp: 420, bp2: 1500, q: 1.6 })] },
  W037: { hz: 1.2, len: 0.7, air: 0.3, mech: ['bar', 440, 0.3, 0.2, 0.02], plus: [o('square', 0.02, 0.4, 0.2, 60, 480, { lp: 3500 }), { s: 'grain', at: 0.12, d: 0.35, v: 0.6, rate: 1200, rate2: 60, g: 0.001, hp: 2600 }] },
  W038: { hz: 0.75, len: 1.2, bite: 0.4, air: 0.8, mech: ['glass', 640, 0.6, 0.3, 0.06], plus: [o('sine', 0, 0.25, 0.6, 210, 70), swell(0.05, 0.2, 0.4, 0.26, { hp: 5200 })] },
  W039: { hz: 0.7, len: 1.1, air: 0.4, mech: ['bell', 330, 0.4, 0.14, 0.02], plus: [swell(0.02, 0.1, 0.7, 0.5, { bp: 1500, bp2: 3600, q: 2 }), o('saw', 0.02, 0.8, 0.28, 240, 720, { n: 4, det: 35, lp: 3000 }), o('sine', 0.3, 0.05, 0.2, 1480, 1480, { rep: [3, 0.09] })] },
  W040: { hz: 0.45, len: 2.6, tail: 2.2, air: 1.4, bite: 0.9, mech: ['gong', 74, 1.8, 0.4, 0.01], plus: [o('saw', 0, 1.3, 0.34, 55, 220, { n: 6, det: 50, lp: 1400 }), swell(0.05, 0.25, 1.2, 0.8, { bp: 400, bp2: 2400, q: 0.8 }), { s: 'throat', at: 0.02, a: 0.05, d: 1, v: 0.34, f: 98, f2: 65, vow: 'o', vow2: 'a', rough: 0.6, size: 1.7 }] },
  W048: { hz: 1.6, len: 0.6, bite: 0.4, air: 0.2, mech: ['glass', 1320, 0.1, 0.16, 0], plus: [o('square', 0, 0.1, 0.4, 880, 440, { k: 0.02, w: 0.3, lp: 5000 }), o('sine', 0, 0.07, 0.5, 220, 110)] },
  W050: { hz: 0.8, len: 1, bite: 0.6, air: 0.4, mech: ['plate', 1450, 0.24, 0.18, 0.02], plus: [swell(0, 0.035, 0.2, 0.5, { bp: 3800, bp2: 700, q: 2.5 }), o('saw', 0, 0.22, 0.34, 740, 130, { n: 3, det: 50, lp: 3000, lp2: 500 })] },
  W052: { hz: 1.1, len: 0.8, bite: 0.8, air: 0.2, mech: ['bar', 930, 0.2, 0.2, 0.05], plus: [o('fm', 0, 0.26, 0.5, 520, 170, { r: 7.1, i: 5, i2: 0 }), o('square', 0.06, 0.1, 0.16, 2400, 600, { rep: [2, 0.06] })] },
  W053: { hz: 0.9, len: 1.2, bite: 1.5, air: 0.2, tail: 1.8, mech: ['tube', 1175, 0.7, 0.18, 0.01], plus: [o('saw', 0, 0.4, 0.5, 2900, 260, { n: 3, det: 20 }), n(0, 0.08, 0.5, { hp: 4000 })] },
  W055: { hz: 0.9, len: 1, bite: 0.2, air: 0.2, mech: ['bell', 233, 0.4, 0.1, 0], plus: [o('sine', 0, 0.16, 0.7, 175, 90, { rep: [3, 0.07, 1, -2, 0.7] }), o('fm', 0, 0.3, 0.3, 700, 350, { r: 0.25, i: 6 })] },
  W056: { hz: 0.9, len: 0.8, bite: 0.3, air: 0.7, mech: ['wood', 330, 0.14, 0.2, 0.05], plus: [o('sine', 0.02, 0.05, 0.4, 260, 620, { rep: [5, 0.045, 0.9, 2, 0.9] }), n(0, 0.24, 0.4, { bp: 1100, bp2: 380, q: 3, am: [44, 0.7] })] },
  W057: { hz: 0.5, len: 1.6, bite: 0.1, air: 0.1, tail: 0.5, mech: ['gong', 58, 1.2, 0.3, 0.3], plus: [o('sine', 0, 0.03, 0.6, 1600, 40, { a: 0.42 }), { s: 'noise', a: 0.42, d: 0.02, v: 0.4, bp: 4000, bp2: 180, q: 1.5 }, o('sine', 0.44, 0.7, 0.9, 62, 24)] },
  W058: { hz: 1.1, len: 0.7, bite: 0.5, air: 0.3, mech: ['glass', 540, 0.2, 0.16, 0.01], plus: [o('tri', 0, 0.09, 0.42, 1244, 311, { rep: [2, 0.075, 1, -5] }), { s: 'throat', at: 0.02, a: 0.02, d: 0.2, v: 0.3, f: 233, f2: 116, vow: 'y', vow2: 'u', breath: 0.6 }] },
  W059: { hz: 0.85, len: 1.3, bite: 1.8, tail: 2.2, air: 0.6, mech: ['tube', 494, 1.1, 0.26, 0.012], plus: [o('saw', 0, 0.12, 0.3, 1400, 90, { n: 2 }), o('sine', 0, 0.5, 0.26, 5200, 900, { k: 0.05 }), n(0, 0.14, 0.7, { hp: 2200 })] },
  W060: { hz: 0.75, len: 1.2, bite: 1, air: 0.6, tail: 1.4, mech: ['bell', 370, 0.6, 0.18, 0.01], plus: [o('fm', 0, 0.3, 0.4, 185, 185, { r: 1.618, i: 8, i2: 1 }), { s: 'throat', at: 0.01, a: 0.02, d: 0.3, v: 0.5, f: 185, f2: 92, vow: 'e', vow2: 'o', rough: 0.4 }, o('saw', 0.03, 0.2, 0.14, 1110, 555, { n: 3, det: 25 })] },
};
// Faisceaux et flammes : allumage, boucle, extinction. La boucle tient tant que l'arme tire.
const fire = (low, top, crackle, more = []) => [{ s: 'brown', h: 9, d: 1, v: 0.9, lp: low * 2.2, am: [3.1, 0.25] }, { s: 'noise', h: 9, d: 1, v: 0.5, bp: low, q: 0.7, am: [11, 0.35] }, { s: 'pink', h: 9, d: 1, v: 0.25, hp: top, am: [7.3, 0.3] }, { s: 'grain', h: 9, d: 1, v: 0.5, rate: crackle, g: 0.004, bp: top * 0.8, q: 1.5 }, ...more];
const hum = (s, f, v, more) => ({ s, f, h: 9, d: 1, v, ...more });
export const LOOPS = {
  ...ALT_LOOPS,
  W041: { start: [swell(0, 0.05, 0.35, 0.7, { bp: 500, bp2: 1100, q: 0.8 }), n(0, 0.02, 0.4, { hp: 3000 })], loop: fire(300, 2200, 90, [hum('noise', 0, 0.5, { bp: 160, q: 1.5, am: [5, 0.5] })]), end: [n(0, 0.4, 0.5, { bp: 700, bp2: 200, q: 0.8 }), r('plate', 0.05, 0.15, 0.1, 800)] },
  W042: { start: [{ s: 'throat', a: 0.03, d: 0.4, v: 0.7, f: 110, f2: 65, vow: 'a', vow2: 'r', rough: 0.9, size: 1.3 }, swell(0, 0.04, 0.4, 0.6, { bp: 900, q: 0.7 })], loop: fire(900, 3600, 12, [hum('throat', 55, 0.75, { vow: 'r', rough: 1, size: 1.6 }), hum('noise', 0, 0.5, { bp: 240, q: 3, am: [9, 0.9] })]), end: [n(0, 0.5, 0.5, { bp: 1200, bp2: 260, q: 0.8 }), o('saw', 0, 0.3, 0.1, 80, 40)] },
  W043: { start: [swell(0, 0.18, 0.3, 0.8, { bp: 300, bp2: 1700, q: 0.9 }), r('gong', 0.02, 0.6, 0.14, 330)], loop: fire(900, 4800, 70, [hum('saw', 146.8, 0.42, { n: 4, det: 22, lp: 1600, am: [1.5, 0.6] }), hum('noise', 0, 0.35, { hp: 5200, am: [31, 0.7] })]), end: [n(0, 0.7, 0.5, { bp: 1700, bp2: 180, q: 0.8 }), r('gong', 0, 0.8, 0.12, 220)] },
  W044: { start: [o('sine', 0, 0.4, 0.3, 400, 1500), swell(0, 0.1, 0.3, 0.6, { bp: 800, q: 0.7 })], loop: fire(560, 3000, 14, [hum('sine', 880, 0.34, { vib: [5.5, 0.06], am: [2.7, 0.7] }), hum('sine', 1320, 0.2, { vib: [4.1, 0.05], am: [3.5, 0.8] }), hum('noise', 0, 0.5, { bp: 1800, q: 2, am: [2.7, 0.8] })]), end: [o('sine', 0, 0.5, 0.2, 1500, 500), n(0, 0.35, 0.4, { bp: 800, bp2: 300 })] },
  W045: { start: [o('sine', 0, 0.3, 0.4, 523, 1046), r('glass', 0.02, 0.4, 0.16, 1046)], loop: [hum('sine', 523.3, 0.34, { n: 3, det: 9 }), hum('sine', 784, 0.2, { vib: [6, 0.008] }), hum('noise', 0, 0.35, { bp: 3200, q: 1.2, am: [19, 0.3] }), hum('brown', 0, 0.4, { lp: 500 })], end: [o('sine', 0, 0.5, 0.3, 1046, 392), n(0, 0.3, 0.2, { hp: 4000 })] },
  W046: { start: [n(0, 0.5, 0.9, { lp: 2600, lp2: 200 }), o('sine', 0, 0.4, 0.7, 90, 34), swell(0.04, 0.1, 0.5, 0.7, { bp: 1300, q: 0.7 })], loop: fire(300, 5200, 110, [hum('sine', 41, 0.6, { am: [13, 0.5] }), hum('saw', 82.4, 0.2, { n: 5, det: 45, lp: 900, drive: 0.6 })]), end: [n(0, 1, 0.6, { lp: 2400, lp2: 90 }), o('sine', 0, 0.6, 0.4, 60, 28)] },
  W047: { start: [o('saw', 0, 0.12, 0.4, 440, 1760), r('glass', 0, 0.2, 0.14, 2200)], loop: [hum('saw', 220, 0.34, { n: 3, det: 7, lp: 2600 }), hum('sine', 1760, 0.12, { vib: [7, 0.004] }), hum('noise', 0, 0.1, { hp: 7000 })], end: [o('saw', 0, 0.2, 0.3, 1760, 220)] },
  W049: { start: [{ s: 'grain', d: 0.25, v: 0.9, rate: 2500, rate2: 300, g: 0.001, hp: 1800 }, o('square', 0, 0.1, 0.3, 100, 100)], loop: [hum('square', 100, 0.24, { lp: 2400, am: [50, 0.5, 1] }), { s: 'grain', h: 9, d: 1, v: 0.9, rate: 240, g: 0.0018, hp: 1500 }, hum('noise', 0, 0.35, { bp: 4400, q: 1.4, am: [23, 0.9, 1] })], end: [{ s: 'grain', d: 0.4, v: 0.7, rate: 500, rate2: 20, g: 0.0015, hp: 2200 }, o('sine', 0, 0.2, 0.3, 100, 50)] },
  W051: { start: [swell(0, 0.12, 0.2, 0.4, { hp: 3000 }), r('glass', 0.05, 0.6, 0.24, 1480)], loop: [hum('sine', 1480, 0.16, { n: 3, det: 16, am: [1.7, 0.4] }), hum('noise', 0, 0.35, { bp: 6200, q: 2.4, am: [4.1, 0.4] }), hum('tri', 185, 0.3, { vib: [0.8, 0.02] }), { s: 'grain', h: 9, d: 1, v: 0.5, rate: 26, g: 0.005, bp: 7400, q: 5 }], end: [r('glass', 0, 0.8, 0.3, 990), n(0, 0.4, 0.2, { hp: 5000 })] },
  W054: { start: [o('saw', 0, 0.35, 0.5, 55, 440, { n: 5, det: 30, lp: 3500 }), n(0, 0.15, 0.4, { hp: 2500 }), o('sine', 0, 0.4, 0.6, 70, 35)], loop: [hum('saw', 110, 0.4, { n: 7, det: 26, lp: 3200, drive: 0.3 }), hum('fm', 440, 0.2, { r: 1.005, i: 2, i2: 2 }), hum('sine', 55, 0.5), hum('noise', 0, 0.18, { bp: 2500, q: 0.8, am: [31, 0.4] })], end: [o('saw', 0, 0.9, 0.4, 440, 41, { n: 5, det: 30, lp: 3000, lp2: 200 }), o('sine', 0, 0.8, 0.5, 60, 25)] },
};
// Moteur des rotatives : boucle posée sous les tirs, puis ralentissement.
const SPIN = { W009: [118, 0.3, 8], W010: [84, 0.42, 7], W011: [196, 0.2, 10], W012: [69, 0.5, 6], W013: [147, 0.3, 9], W014: [98, 0.45, 12] };
export const spins = id => !!SPIN[id], loops = id => !!LOOPS[id], ends = id => Object.hasOwn(ALT_END, id ?? ''), winds = id => id === 'W053' || Object.hasOwn(ALT_CHARGE, id ?? '');
// Qui donne sa mécanique à la recharge : l'arme elle-même si elle est alternative, sinon sa famille.
export const handOf = id => (Object.hasOwn(ALT_HANDLE, id ?? '') ? id : familyOf(id));

function layersOf(w) {
  const m = MARK[w.id] ?? {}, [kind, mf, wave, air, tail] = FAMILY[w.family] ?? FAMILY.Mitrailleuses, p = w.power / 100, q = w.rate / 100, c = w.control / 100, slow = 1 - q, at = m.late ?? 0, bite = m.bite ?? 1, h = m.hz ?? 1, len = m.len ?? 1, puff = air * (m.air ?? 1), mech = m.mech ?? [kind, mf, 0.08, 0.2, 0.03];
  return [
    { c: 'attaque', ...n(at, 0.008 + 0.03 * p * slow + 0.008, 0.55 * bite, { a: 0.0004, hp: 900 + 2600 * c, lp: 7000 + 9000 * c }) },
    { c: 'corps', ...o(wave === 'fm' ? 'fm' : wave, at, (0.07 + 0.36 * p * slow) * len, wave === 'saw' ? 0.3 : 0.9, (250 - 120 * p) * h, (66 - 26 * p) * h, { a: 0.001, k: 0.012 + 0.03 * p, lp: wave === 'saw' ? 2400 : 6000, i: 2 }) },
    { c: 'corps', ...n(at, (0.05 + 0.3 * p * slow) * len, 0.6 * puff, { a: 0.0008, lp: (5200 - 2600 * p) * h ** 0.4, lp2: 260 * h }) },
    { c: 'mécanique', ...r(mech[0], at + mech[4], mech[2], mech[3], mech[1]) },
    { c: 'queue', s: 'pink', at: at + 0.01, a: 0.012, d: (0.14 + 1.1 * p * slow) * tail * (m.tail ?? 1), v: 0.2 + 0.2 * p, lp: 1500 + 2200 * c, lp2: 220 },
    ...(m.plus ?? []).map(L => ({ c: 'marque', ...L })),
  ];
}
// Armes secrètes, hors bible : le son dit la blague. Même ordre que les autres : attaque, corps, mécanique, queue.
const quack = (at, f, v = 0.9) => ({ s: 'throat', at, a: 0.01, h: 0.05, d: 0.12, v, f, f2: f * 0.8, vow: 'a', vow2: 'e', rough: 0.5, size: 0.7 });
export const SECRET = {
  S001: [n(0, 0.03, 0.7, { hp: 1200 }), o('sine', 0, 0.4, 1, 190, 48), r('wood', 0.01, 0.2, 0.6, 330), o('sine', 0.05, 0.14, 0.4, 900, 1900), o('sine', 0.2, 0.14, 0.3, 1700, 800), r('bell', 0.05, 0.6, 0.2, 1568)],
  S002: [o('sine', 0, 0.09, 0.7, 380, 1150), o('sine', 0.05, 0.07, 0.4, 620, 1700), n(0, 0.03, 0.2, { bp: 2400, q: 3 }), r('glass', 0.06, 0.25, 0.16, 2093)],
  S003: [o('saw', 0, 0.5, 0.8, 55, 54, { n: 3, det: 14, lp: 1800, lp2: 260, drive: 0.5 }), o('square', 0, 0.2, 0.3, 110, 110, { lp: 1400 }), { s: 'pluck', at: 0, d: 0.6, v: 0.5, f: 110 }, n(0, 0.04, 0.5, { bp: 1500, q: 1 }), o('sine', 0, 0.3, 0.8, 90, 45)],
  S004: [quack(0.02, 330), n(0, 0.06, 0.5, { bp: 700, q: 1 }), o('sine', 0, 0.14, 0.7, 170, 70), r('tube', 0, 0.2, 0.3, 280), quack(0.2, 290, 0.35)],
};
// W060 change de nature chaque jour : elle emprunte la voix d'une arme parente et garde son propre tintement (« mark »).
export const OMEGA = ['W060', 'W049', 'W020', 'W054', 'W030', 'W041', 'W059'];
export const isWeapon = id => !!(bible.weapons[id] || SECRET[id]), familyOf = id => bible.weapons[id]?.family ?? (SECRET[id] ? 'Expérimentales' : undefined);
// variant : trois prises par arme pour éviter l'effet mitraillette de machine à écrire.
export function weaponSpec(id, part = 'shot', variant = 0) {
  if (part === 'mark') return { layers: [r('bell', 0, 0.6, 0.4, 370), o('fm', 0, 0.3, 0.4, 185, 185, { r: 1.618, i: 8, i2: 1 })], db: -25 };
  if (part === 'charge') return ALT_CHARGE[id] ?? { layers: [o('saw', 0, 0.12, 0.3, 220, 2400, { a: 0.75, lp: 5200, n: 2, det: 9 }), o('sine', 0, 0.12, 0.4, 294, 1175, { a: 0.75 }), swell(0, 0.75, 0.1, 0.2, { bp: 2400, bp2: 6000, q: 1.5 })], db: -22 };
  if (SECRET[id]) return { layers: SECRET[id], seed: variant * 977, db: -18, drive: 0.1 };
  const w = bible.weapons[id] ?? bible.weapons.W001;
  if (part === 'spin' || part === 'stop') { const [f, v, blades] = SPIN[w.id] ?? SPIN.W009, down = part === 'stop' ? f * 0.25 : f, base = { h: part === 'stop' ? 0 : 9, d: part === 'stop' ? 0.9 : 1 }; return { layers: [{ s: 'saw', f, f2: down, v: 0.22, lp: 1500, n: 2, det: 10, ...base }, { s: 'sine', f: f * blades, f2: down * blades, v: v * 0.3, ...base }, { s: 'noise', v: v * 0.6, bp: f * 11, bp2: down * 11, q: 1.4, am: [f / 6, 0.5], ...base }], loop: part === 'spin' ? 1.1 : 0, db: -30 }; }
  if (part === 'end' && ALT_END[w.id]) return { layers: ALT_END[w.id], db: -28 };
  const L = LOOPS[w.id]; if (L && part === 'loop') return { layers: L.loop, loop: 1.7, db: -21, stereo: false }; if (L) return { layers: L[part === 'end' ? 'end' : 'start'], db: part === 'end' ? -25 : -20 };
  return { layers: layersOf(w), seed: variant * 977, drive: 0.12 + 0.1 * w.power / 100, db: -20.5 + 5 * (1 - w.rate / 100) + 2 * w.power / 100 };
}
// Manipulations communes, teintées par la famille : rechargement en trois temps, reprise, recharge parfaite, surchauffe.
const HANDLE = { Mitrailleuses: ['chain', 900], Rotatives: ['tube', 700], Canons: ['anvil', 330], Précision: ['bar', 1200], 'Fusils à pompe': ['wood', 520], Lanceurs: ['tube', 260], Thermiques: ['plate', 640], Énergie: ['glass', 880], Expérimentales: ['bell', 587] };
export function handleSpec(act, family = 'Mitrailleuses') {
  const own = ALT_HANDLE[family]; if (own) { const base = gesture(act, own[0], own[1]); return act === 'perfect' ? { ...base, layers: [...base.layers, ...own[2]] } : ownGesture(act, own); }
  const [kind, f] = HANDLE[family] ?? HANDLE.Mitrailleuses; return gesture(act, kind, f);
}
// Les quatre autres gestes d'une arme alternative partent de ce que sa main fait en plus : la matière l'annonce, le geste commun reste en dessous, pour qu'on reconnaisse encore une recharge d'une surchauffe.
function ownGesture(act, [kind, f, extra]) {
  const base = gesture(act, kind, f), under = k => base.layers.map(L => ({ ...L, v: (L.v ?? 0.5) * k })), voice = (k, at, slow = 1) => extra.map(L => ({ ...L, v: Math.min(1.6, (L.v ?? 0.5) * k), at: L.at + at, d: (L.d ?? 0.1) * slow }));
  if (act === 'reload') return { ...base, layers: [...under(0.6), ...voice(1.7, 0), ...voice(1.2, 0.34)] };
  if (act === 'reloaded') return { ...base, layers: [...base.layers, ...extra] };
  if (act === 'cooled') return { ...base, layers: [...under(0.45), r(kind, 0.02, 0.35, 0.8, f * 1.5), ...voice(1.5, 0)] };
  return { ...base, layers: [...under(0.45), r(kind, 0.02, 0.8, 0.9, f * 0.6), r(kind, 0.32, 0.6, 0.6, f * 0.5), ...voice(1.6, 0, 1.6), ...voice(1.1, 0.45, 2)] };
}
function gesture(act, kind, f) {
  if (act === 'reload') return { db: -25, layers: [n(0, 0.05, 0.5, { bp: 2400, q: 2 }), r(kind, 0.01, 0.16, 0.3, f), n(0.24, 0.09, 0.4, { bp: 1100, bp2: 2600, q: 1.5 }), r(kind, 0.4, 0.2, 0.34, f * 0.75), n(0.4, 0.05, 0.5, { bp: 1500, q: 1.5 })] };
  if (act === 'reloaded') return { db: -23, layers: [n(0, 0.04, 0.6, { bp: 3000, q: 2 }), r(kind, 0, 0.14, 0.4, f * 1.25), o('sine', 0, 0.08, 0.5, 210, 90), n(0.08, 0.03, 0.4, { bp: 1900, q: 2 })] };
  if (act === 'perfect') return { db: -21, layers: [n(0, 0.03, 0.6, { bp: 3400, q: 2 }), r(kind, 0, 0.12, 0.3, f * 1.5), r('bell', 0.03, 0.5, 0.3, 1318.5), r('bell', 0.09, 0.7, 0.34, 1975.5), o('sine', 0, 0.07, 0.5, 240, 100)] };
  if (act === 'cooled') return { db: -27, layers: [n(0, 0.3, 0.3, { hp: 5000, hp2: 2000 }), r('bell', 0.05, 0.3, 0.2, f * 1.5), o('sine', 0.02, 0.1, 0.2, 440, 660)] };
  return { db: -20, layers: [n(0, 1.3, 0.6, { hp: 5200, hp2: 1700, a: 0.02 }), n(0.05, 1, 0.3, { bp: 2600, bp2: 900, q: 5, am: [16, 0.5] }), o('saw', 0, 0.5, 0.22, 720, 170), r(kind, 0.02, 0.5, 0.2, f * 0.6), o('square', 0.02, 0.07, 0.18, 880, 870, { rep: [2, 0.12] })] };
}
