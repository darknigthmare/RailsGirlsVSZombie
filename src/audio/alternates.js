// Voix des vingt armes alternatives, W101 à W120 : tir, mécanique, fin de tir, charge, et suites nommées par la simulation (« alt »).
// Règle : aucune ne reprend la marque de l'arme dont elle descend. Mêmes champs que MARK dans weapons.js.
import { cue as C } from './cues.js';
const n = (at, d, v, more) => ({ s: 'noise', at, d, v, ...more }), o = (s, at, d, v, f, f2, more) => ({ s, at, d, v, f, f2, ...more }), r = (kind, at, d, v, f, more) => ({ s: 'ring', kind, at, d, v, f, ...more });
const swell = (at, a, d, v, more) => ({ s: 'noise', at, a, d, v, ...more }), grain = (at, d, v, rate, more) => ({ s: 'grain', at, d, v, rate, ...more }), hum = (s, f, v, more) => ({ s, f, h: 9, d: 1, v, ...more });

export const ALT_MARK = {
  // Caisse claire et cuivre de parade.
  W101: { hz: 1.5, len: 0.55, bite: 1.2, air: 0.7, mech: ['bell', 1318, 0.09, 0.16, 0.012], plus: [o('square', 0, 0.05, 0.22, 1047, 1047), n(0.018, 0.06, 0.35, { hp: 6500 })] },
  // Presque rien : une corde basse, un froissement d'air.
  W102: { hz: 0.7, len: 0.7, bite: 0.12, air: 0.2, tail: 0.5, mech: ['bar', 294, 0.35, 0.3, 0.01], plus: [swell(0, 0.012, 0.12, 0.5, { bp: 1300, bp2: 3800, q: 4 }), o('tri', 0, 0.3, 0.45, 147, 139)] },
  // Un petit moteur qui s'éveille et s'éloigne.
  W103: { hz: 1.4, len: 0.4, bite: 0.25, air: 0.6, tail: 0.5, mech: ['chain', 1700, 0.05, 0.16, 0.02], plus: [o('saw', 0.015, 0.22, 0.45, 190, 520, { a: 0.02, n: 2, det: 30, lp: 3200, am: [46, 0.6] })] },
  // Le repère se pose : tube creux et note de cuivre. La salve vient après (salute).
  W104: { hz: 0.9, len: 0.5, bite: 0.3, air: 0.5, tail: 0.5, mech: ['tube', 196, 0.4, 0.35, 0.01], plus: [o('saw', 0, 0.16, 0.4, 392, 392, { a: 0.015, n: 3, det: 8, lp: 2200 }), r('bell', 0.03, 0.4, 0.14, 784)] },
  // Marteau pneumatique : l'acier d'abord, l'air ensuite.
  W105: { hz: 1.1, len: 0.45, bite: 1.4, air: 0.4, tail: 0.5, mech: ['anvil', 980, 0.18, 0.6, 0.004], plus: [n(0.045, 0.09, 0.5, { hp: 3800 }), o('square', 0, 0.035, 0.3, 90, 60)] },
  // Un souffle, puis le maillet du juge.
  W106: { hz: 0.6, len: 0.7, bite: 0.15, air: 0.3, tail: 0.45, mech: ['wood', 240, 0.22, 0.7, 0.13], plus: [swell(0, 0.008, 0.3, 0.6, { bp: 5200, bp2: 900, q: 2.5 }), o('sine', 0, 0.45, 0.5, 96, 41)] },
  // Buse qui crache, gouttes qui montent.
  W107: { hz: 1.4, len: 0.4, bite: 0.15, air: 0.4, tail: 0.5, mech: ['tube', 620, 0.1, 0.2, 0.02], plus: [n(0, 0.16, 0.7, { a: 0.01, hp: 2600, hp2: 5200 }), o('sine', 0.01, 0.04, 0.5, 980, 420, { rep: [3, 0.035, 0.9, -3, 0.8] })] },
  // Tout ce qui a été aspiré ressort d'un bloc.
  W108: { hz: 0.6, len: 1.5, bite: 0.5, air: 1.4, tail: 1.6, mech: ['plate', 210, 0.4, 0.3, 0.01], plus: [swell(0, 0.03, 0.75, 1, { bp: 260, bp2: 1500, q: 0.7 }), grain(0.05, 0.6, 0.5, 160, { rate2: 40, g: 0.004, bp: 2100, q: 1.2 })] },
  // Coup de poing : la masse, puis le courant.
  W110: { hz: 0.8, len: 0.9, bite: 1.6, air: 1.1, mech: ['gong', 150, 0.25, 0.35, 0], plus: [grain(0.01, 0.13, 0.9, 1800, { rate2: 300, g: 0.001, hp: 2000 }), o('square', 0.01, 0.12, 0.3, 100, 50, { lp: 2600 })] },
  // Trois voix d'un même accord.
  W111: { hz: 1.2, len: 0.4, bite: 0.15, air: 0.15, tail: 0.8, mech: ['bell', 1175, 0.3, 0.1, 0.09], plus: [o('tri', 0, 0.2, 0.5, 587, 580, { rep: [3, 0.045, 1, 4, 0.85] }), { s: 'throat', at: 0, a: 0.015, h: 0.06, d: 0.16, v: 0.4, f: 294, f2: 294, vow: 'a', vow2: 'i', rough: 0.05 }] },
  // Corde pincée, piquant sec.
  W112: { hz: 1.3, len: 0.5, bite: 0.7, air: 0.4, tail: 0.7, mech: ['wood', 1900, 0.06, 0.3, 0.02], plus: [{ s: 'pluck', at: 0, d: 0.5, v: 0.9, f: 740, pick: 0.9 }, n(0, 0.03, 0.4, { bp: 5200, q: 2 })] },
  // La mine descend sa rampe et se verrouille.
  W113: { hz: 0.8, len: 0.5, bite: 0.3, air: 0.4, tail: 0.5, mech: ['plate', 330, 0.25, 0.45, 0.3], plus: [o('saw', 0, 0.24, 0.3, 180, 420, { a: 0.02, lp: 1800 }), r('chain', 0.03, 0.09, 0.5, 1100, { rep: [4, 0.06] })] },
  // Un corps lourd fend l'air, la glace chante derrière.
  W114: { hz: 0.8, len: 0.6, bite: 0.4, air: 0.5, mech: ['glass', 2200, 0.9, 0.22, 0.05], plus: [swell(0, 0.09, 0.3, 0.9, { bp: 500, bp2: 3000, q: 1.6 }), o('saw', 0, 0.3, 0.24, 220, 330, { a: 0.03, n: 3, det: 12, lp: 1500 })] },
  // Bouffée de sable : pas de détonation, un long frottement.
  W115: { hz: 0.9, len: 0.5, bite: 0.35, air: 0.5, tail: 0.6, mech: ['wood', 300, 0.12, 0.25, 0.02], plus: [swell(0, 0.04, 0.4, 0.9, { bp: 1600, bp2: 500, q: 0.7, am: [17, 0.5] }), grain(0, 0.45, 0.8, 900, { rate2: 200, g: 0.0015, hp: 3500 })] },
  // Piston, verre, petit bip de l'échantillon.
  W116: { hz: 1.8, len: 0.35, bite: 0.3, air: 0.3, tail: 0.35, mech: ['glass', 2950, 0.12, 0.25, 0.03], plus: [n(0, 0.05, 0.7, { bp: 3600, q: 2 }), o('sine', 0.06, 0.05, 0.35, 1568, 1568, { a: 0.004 })] },
  // Aucun coup de feu : un mot à la radio. L'avion vient après (strafe).
  W117: { hz: 1, len: 0.2, bite: 0.1, air: 0.05, tail: 0.2, mech: ['bar', 1500, 0.05, 0.25, 0.42], plus: [o('square', 0, 0.03, 0.4, 1760, 1760, { a: 0.003, h: 0.03, lp: 4200, rep: [3, 0.11] }), n(0, 0.12, 0.35, { h: 0.34, bp: 1900, q: 3, am: [37, 0.7] })] },
  // Cinq lames tirées l'une après l'autre.
  W118: { hz: 1.6, len: 0.35, bite: 0.35, air: 0.35, tail: 0.5, mech: ['bar', 4100, 0.3, 0.12, 0.09], plus: [r('bar', 0, 0.2, 0.55, 2600, { rep: [5, 0.02, 1, 1.5, 0.88] }), swell(0, 0.05, 0.12, 0.4, { hp: 4000 })] },
  // Accord de puissance sur un mur d'amplis, larsen au bout.
  W119: { hz: 0.7, len: 1.2, bite: 0.6, air: 0.5, tail: 1.2, mech: ['gong', 82, 0.7, 0.3, 0], plus: [o('saw', 0, 0.55, 0.6, 82.4, 82.4, { h: 0.1, n: 5, det: 14, lp: 3400, drive: 0.8 }), o('saw', 0, 0.55, 0.5, 123.5, 123.5, { h: 0.1, n: 5, det: 14, lp: 3400, drive: 0.8 }), o('sine', 0.1, 0.4, 0.16, 1480, 1500, { a: 0.2 })] },
};
export const ALT_LOOPS = {
  // Un pouls : deux notes tendres qui battent, un fond d'air.
  W109: { start: [o('sine', 0, 0.12, 0.6, 440, 440, { a: 0.01 }), o('sine', 0.09, 0.25, 0.6, 659, 659, { a: 0.01 }), swell(0, 0.08, 0.15, 0.2, { bp: 2400, q: 1.5 })], loop: [hum('sine', 440, 0.4, { n: 2, det: 6, am: [2.353, 0.6] }), hum('tri', 659.3, 0.24, { am: [2.353, 0.7] }), hum('sine', 82.4, 0.5, { am: [2.353, 0.85] }), hum('noise', 0, 0.2, { bp: 4800, q: 1.8, am: [4.706, 0.7] })], end: [o('sine', 0, 0.12, 0.5, 659, 659), o('sine', 0.1, 0.4, 0.5, 440, 415)] },
  // Un accord de verre dont chaque couleur scintille à son rythme.
  W120: { start: [r('glass', 0, 0.35, 0.5, 988, { rep: [4, 0.035, 1, 5, 0.85] }), swell(0, 0.06, 0.1, 0.3, { hp: 6000 })], loop: [hum('sine', 659.3, 0.22, { am: [2.9, 0.6] }), hum('sine', 987.8, 0.2, { am: [4.1, 0.7] }), hum('sine', 1318.5, 0.18, { am: [5.3, 0.8] }), hum('sine', 1975.5, 0.14, { am: [7.1, 0.9] }), hum('saw', 329.6, 0.12, { n: 3, det: 10, hp: 900, lp: 5200 }), hum('noise', 0, 0.14, { hp: 8000, am: [11, 0.6] })], end: [r('glass', 0, 0.7, 0.4, 1976, { rep: [5, 0.05, 1.1, -4, 0.8] })] },
};
// Fin de tir : ce que fait l'arme quand la gâchette se relâche. Les deux rayons ont la leur dans ALT_LOOPS.
export const ALT_END = {
  W101: [r('bell', 0, 0.35, 0.4, 1568), r('bell', 0.07, 0.5, 0.4, 2093), n(0, 0.2, 0.3, { hp: 6000 })], W102: [r('bar', 0, 0.7, 0.5, 147), n(0.02, 0.25, 0.2, { a: 0.05, bp: 900, q: 2 })], W103: [o('saw', 0, 0.35, 0.5, 420, 90, { n: 2, det: 24, lp: 2400, am: [38, 0.6] }), r('chain', 0.3, 0.08, 0.3, 1500)],
  W104: [r('tube', 0, 0.5, 0.5, 147), o('saw', 0.02, 0.3, 0.3, 294, 294, { a: 0.03, n: 3, det: 9, lp: 1500 })], W105: [n(0, 0.4, 0.6, { a: 0.01, hp: 4200, hp2: 2200 }), r('anvil', 0.3, 0.15, 0.4, 720)], W106: [r('wood', 0, 0.1, 0.6, 420), r('bar', 0.13, 0.12, 0.4, 1500), n(0.13, 0.03, 0.3, { bp: 2300, q: 2 })],
  W107: [o('sine', 0, 0.05, 0.5, 700, 1300, { rep: [4, 0.09, 1.25, -2, 0.75] }), n(0, 0.3, 0.3, { hp: 3400 })], W108: [n(0, 0.7, 0.5, { bp: 900, bp2: 180, q: 0.8 }), r('plate', 0.2, 0.2, 0.3, 380, { rep: [3, 0.12, 1.3, -1, 0.7] })], W110: [grain(0, 0.45, 0.8, 420, { rate2: 14, g: 0.0014, hp: 2400 }), r('gong', 0, 0.4, 0.3, 110)],
  W111: [o('tri', 0, 0.5, 0.5, 880, 587, { a: 0.02, vib: [5.5, 0.02] })], W112: [{ s: 'pluck', at: 0, d: 0.6, v: 0.7, f: 494 }, { s: 'pluck', at: 0.09, d: 0.7, v: 0.6, f: 370 }], W113: [r('chain', 0, 0.1, 0.5, 900, { rep: [3, 0.09] }), r('plate', 0.28, 0.2, 0.5, 260)],
  W114: [r('glass', 0, 0.8, 0.4, 1480), swell(0, 0.1, 0.3, 0.3, { bp: 2600, bp2: 700, q: 2 })], W115: [grain(0, 0.8, 0.9, 500, { rate2: 20, g: 0.0018, hp: 3000 }), n(0, 0.4, 0.2, { bp: 900, bp2: 300 })], W116: [r('glass', 0, 0.12, 0.5, 2350, { rep: [2, 0.09] }), o('sine', 0.2, 0.09, 0.3, 1175, 1175)],
  W117: [n(0, 0.05, 0.5, { h: 0.12, bp: 1900, q: 3 }), o('square', 0.18, 0.04, 0.3, 1320, 1320, { h: 0.05, lp: 3600 })], W118: [r('bar', 0, 0.5, 0.5, 2600), n(0, 0.12, 0.3, { a: 0.05, hp: 4500 }), r('wood', 0.14, 0.07, 0.6, 700)], W119: [o('sine', 0, 0.9, 0.5, 1480, 1397, { a: 0.1, vib: [6, 0.01] }), o('saw', 0, 0.4, 0.3, 82.4, 78, { n: 3, det: 12, lp: 900 })],
};
// Montée avant le coup : W106 vise pendant 0,62 s, W108 aspire pendant trois battements.
export const ALT_CHARGE = {
  W106: { layers: [o('sine', 0, 0.05, 0.5, 98, 392, { a: 0.58 }), swell(0, 0.58, 0.04, 0.25, { bp: 700, bp2: 3000, q: 4 }), r('bar', 0, 0.06, 0.2, 2100, { rep: [5, 0.13, 0.86, 1, 1.1] })], db: -27 },
  W108: { layers: [swell(0, 0.6, 0.05, 0.9, { bp: 2600, bp2: 320, q: 1.1 }), { s: 'throat', at: 0, a: 0.5, d: 0.1, v: 0.25, f: 70, f2: 110, vow: 'o', vow2: 'u', breath: 1, rough: 0.6 }], db: -24 },
};
// Mécanique propre : [matière, hauteur, ce que la main fait en plus]. Sert aux cinq gestes communs (weapons.js, handleSpec).
export const ALT_HANDLE = {
  W101: ['bell', 1175, [n(0.1, 0.12, 0.3, { hp: 6000 })]], W102: ['bar', 220, [n(0.12, 0.2, 0.3, { a: 0.08, bp: 700, q: 3 })]], W103: ['chain', 1500, [o('saw', 0.08, 0.2, 0.25, 120, 330, { a: 0.05, lp: 2400, am: [40, 0.6] })]], W104: ['tube', 175, [o('saw', 0.1, 0.18, 0.25, 294, 294, { a: 0.02, n: 3, det: 9, lp: 1800 })]],
  W105: ['anvil', 780, [n(0.06, 0.2, 0.5, { hp: 3600 })]], W106: ['wood', 300, [r('bar', 0.1, 0.1, 0.3, 1900)]], W107: ['tube', 700, [o('sine', 0.08, 0.05, 0.5, 380, 900, { rep: [3, 0.07, 1, 2] })]], W108: ['plate', 240, [n(0.08, 0.3, 0.4, { a: 0.1, bp: 1400, bp2: 300, q: 1 })]],
  W109: ['bell', 659, [o('sine', 0.09, 0.12, 0.4, 440, 440, { rep: [2, 0.13] })]], W110: ['gong', 165, [grain(0.06, 0.2, 0.6, 700, { g: 0.0012, hp: 2200 })]], W111: ['bell', 784, [o('tri', 0.08, 0.14, 0.4, 587, 587, { rep: [3, 0.06, 1, 4] })]], W112: ['wood', 1500, [{ s: 'pluck', at: 0.08, d: 0.4, v: 0.6, f: 554 }]],
  W113: ['plate', 290, [r('chain', 0.06, 0.09, 0.5, 1000, { rep: [4, 0.05] })]], W114: ['glass', 1320, [n(0.08, 0.2, 0.3, { a: 0.06, bp: 2400, q: 3 })]], W115: ['wood', 260, [grain(0.05, 0.3, 0.8, 700, { rate2: 120, g: 0.0016, hp: 3200 })]], W116: ['glass', 2350, [n(0.08, 0.1, 0.4, { a: 0.05, bp: 3200, q: 2 })]],
  W117: ['bar', 1050, [o('square', 0.08, 0.03, 0.3, 1760, 1760, { h: 0.03, lp: 4000, rep: [2, 0.09] })]], W118: ['bar', 2800, [n(0.05, 0.16, 0.3, { a: 0.08, hp: 4200 })]], W119: ['gong', 98, [o('saw', 0.06, 0.2, 0.3, 82.4, 82.4, { n: 3, det: 14, lp: 1500, drive: 0.6 })]], W120: ['glass', 988, [r('glass', 0.07, 0.25, 0.4, 1319, { rep: [3, 0.05, 1, 4] })]],
};
// Suites : [niveau visé, écart mini entre deux, couches]. Le genre vient de l'événement « alt ».
export const AFTER = {
  bounce: [-22, 0.08, [r('bell', 0, 0.3, 0.6, 2093), o('sine', 0, 0.16, 0.5, 900, 2600), n(0, 0.04, 0.4, { hp: 5000 })]], pin: [-23, 0.05, [r('wood', 0, 0.14, 0.8, 300), n(0, 0.02, 0.5, { bp: 1800, q: 2 }), r('bar', 0.01, 0.3, 0.25, 440)]], recall: [-21, 0.08, [swell(0, 0.18, 0.05, 0.9, { bp: 700, bp2: 3600, q: 3 }), r('bar', 0.17, 0.4, 0.5, 294)]],
  relaunch: [-26, 0.1, [o('saw', 0, 0.12, 0.6, 300, 760, { a: 0.02, lp: 3600, am: [52, 0.6] })]], salute: [-18, 0.05, [...C.boom(0, 0.7, 0.8, 88), o('saw', 0, 0.35, 0.35, 294, 294, { a: 0.02, n: 4, det: 12, lp: 2600 })]], rivetStack: [-27, 0.04, [r('anvil', 0, 0.12, 0.7, 1250), n(0, 0.01, 0.4, { hp: 3500 })]],
  rivetBurst: [-18, 0.06, [r('anvil', 0, 0.5, 0.7, 420), ...C.boom(0, 0.4, 0.7, 120), r('chain', 0.05, 0.12, 0.5, 1900, { rep: [5, 0.04, 1.3, -1, 0.8] })]], sentence: [-20, 0.25, [r('wood', 0, 0.2, 0.9, 260), r('wood', 0.15, 0.25, 0.8, 215)]], etch: [-27, 0.25, [...C.hiss(0, 0.5, 0.8, 3000), o('sine', 0.05, 0.05, 0.3, 500, 1000, { rep: [4, 0.08, 1.1, 1] })]],
  inhale: [-25, 0.3, [n(0, 0.03, 0.7, { a: 0.28, bp: 1800, bp2: 500, q: 1.5 }), grain(0, 0.3, 0.7, 40, { rate2: 260, g: 0.003, bp: 2200, q: 1.5 })]], graft: [-25, 0.45, [o('sine', 0, 0.2, 0.6, 523, 523, { a: 0.02 }), o('sine', 0.1, 0.35, 0.6, 784, 784, { a: 0.02 })]], beat: [-20, 0.1, [o('sine', 0, 0.2, 0.9, 130, 48), ...C.arc(0, 0.2, 0.7), r('gong', 0, 0.4, 0.4, 196)]],
  onBeat: [-25, 0.1, [r('bell', 0, 0.35, 0.6, 1760), n(0, 0.04, 0.4, { hp: 7000 })]], thorn: [-29, 0.05, [{ s: 'pluck', at: 0, d: 0.18, v: 0.8, f: 1109 }, n(0, 0.015, 0.4, { bp: 4600, q: 2 })]], bloom: [-18, 0.1, [{ s: 'pluck', at: 0, d: 0.7, v: 0.7, f: 370, rep: [5, 0.04, 1, 4, 0.92] }, n(0, 0.35, 0.6, { a: 0.02, bp: 2400, bp2: 600, q: 1 }), o('sine', 0, 0.25, 0.7, 150, 55)]],
  fuse: [-24, 0.05, [r('bar', 0, 0.08, 0.7, 1650), grain(0, 0.1, 0.7, 900, { g: 0.001, hp: 3000 })]], lanceTurn: [-22, 0.1, [swell(0, 0.14, 0.2, 0.9, { bp: 2800, bp2: 900, q: 2.4 }), r('glass', 0.1, 0.5, 0.35, 1760)]], buffet: [-27, 0.09, [n(0, 0.16, 0.8, { a: 0.01, bp: 1200, bp2: 500, q: 0.8 }), grain(0, 0.2, 0.7, 500, { g: 0.0016, hp: 3400 })]],
  sample: [-24, 0.2, [o('sine', 0, 0.06, 0.6, 1175, 1175, { a: 0.004, rep: [3, 0.08, 1, 4] }), r('glass', 0.24, 0.3, 0.3, 2350)]], strafeMark: [-24, 0.4, [n(0, 0.1, 0.4, { h: 0.3, bp: 1700, q: 3, am: [29, 0.7] }), o('square', 0.05, 0.05, 0.4, 988, 988, { h: 0.08, lp: 3200, rep: [2, 0.2, 1, 5] })]],
  strafe: [-16, 0.3, [o('saw', 0, 0.5, 0.6, 330, 150, { a: 0.35, h: 0.1, k: 0.2, n: 4, det: 22, lp: 2600, lp2: 700 }), swell(0, 0.36, 0.5, 0.7, { bp: 1500, bp2: 420, q: 0.9 }), n(0.15, 0.05, 0.9, { lp: 3200, lp2: 500, rep: [7, 0.06] })]], pivot: [-26, 0.08, [n(0, 0.06, 0.7, { a: 0.05, hp: 3600 }), r('bar', 0.03, 0.2, 0.5, 3300)]],
  slam: [-22, 0.07, [o('saw', 0, 0.16, 0.6, 110, 82, { n: 3, det: 16, lp: 1800, drive: 0.7 }), o('sine', 0, 0.12, 0.8, 140, 50)]], plant: [-24, 0.2, [r('glass', 0, 0.6, 0.7, 1319), r('glass', 0.06, 0.6, 0.4, 1976), n(0, 0.03, 0.3, { bp: 2800, q: 2 })]], split: [-29, 0.16, [r('glass', 0, 0.16, 0.6, 2637), o('sine', 0, 0.1, 0.4, 2637, 1976)]],
};
export const afterSpec = kind => (Object.hasOwn(AFTER, kind) ? { db: AFTER[kind][0], layers: AFTER[kind][2] } : null);
