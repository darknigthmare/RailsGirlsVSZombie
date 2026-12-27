// Ce que l'arme touche et ce qu'elle rejette : impacts par matière, douilles par calibre et par sol.
import { cue as C, noise as N, tone as O, ring as M, grain as G } from './cues.js';

// Sol dominant de chaque carte et matière d'un objet : mêmes réponses que les effets d'impact (src/render/fx/impacts.js), un essai vérifie qu'elles restent d'accord.
export const GROUND = { M001: 'asphalt', M002: 'tile', M003: 'tile', M004: 'asphalt', M005: 'concrete', M006: 'concrete', M007: 'earth', M008: 'concrete', M009: 'water', M010: 'metal', M011: 'concrete', M012: 'tile', M013: 'metal', M014: 'concrete', M015: 'earth', M016: 'earth', M017: 'earth', M018: 'snow', M019: 'sand', M020: 'concrete' };
const PROP = [[/brique|brick|cheminee|chimney/, 'brick'], [/verre|verriere|glass|vitre/, 'glass'], [/bois|caisse|crate|chest|tree|arbre/, 'wood'], [/givre|glace|ice/, 'ice'], [/sac|sand/, 'sand'], [/stone|tomb|mausol|bell/, 'concrete']];
export const propMatter = prop => PROP.find(([r]) => r.test(String(prop?.kind).toLowerCase()))?.[1] ?? 'metal';
const BODY = [[/machine|drone|robot|turret|robo|servo|mech/i, 'machine'], [/magma|lave|cinder|ember|burn/i, 'magma'], [/givre|frost|\bice\b|frozen|cryo/i, 'ice'], [/squelette|skelet|bone|grave/i, 'bone'], [/spectr|ghost|shade|wraith|phantom/i, 'spectre'], [/bark|root|wood|racine/i, 'wood']];
export const bodyOf = f => f?.matter ?? BODY.find(([r]) => r.test([f?.name, ...(f?.tags ?? [])].join(' ')))?.[1] ?? 'flesh';

export const MATTERS = {
  asphalt: [N(0, 0.045, 0.9, { lp: 2600, lp2: 500 }), G(0.01, 0.16, 0.6, 220, { rate2: 40, g: 0.003, bp: 1900 }), O('sine', 0, 0.05, 0.5, 190, 90)],
  concrete: [N(0, 0.03, 0.9, { bp: 3100, q: 1.1 }), M('bone', 0, 0.07, 0.4, 900), G(0.02, 0.24, 0.7, 160, { rate2: 25, g: 0.004, bp: 2700 })],
  tile: [M('glass', 0, 0.12, 0.7, 1450), N(0, 0.02, 0.8, { hp: 3000 }), M('glass', 0.05, 0.09, 0.3, 2350, { rep: [4, 0.045, 1.25, 2, 0.8] })],
  metal: [M('plate', 0, 0.3, 0.9, 540), N(0, 0.012, 0.8, { hp: 4000 }), O('sine', 0.01, 0.2, 0.2, 4200, 2700)],
  machine: [M('bar', 0, 0.16, 0.8, 1180), ...C.arc(0.01, 0.12, 0.6), N(0, 0.02, 0.6, { bp: 2200, q: 2 })],
  brick: [N(0, 0.035, 0.9, { bp: 1900, q: 0.9 }), M('bone', 0, 0.08, 0.5, 620), G(0.02, 0.3, 0.7, 110, { rate2: 18, g: 0.006, bp: 1700 })],
  ash: [N(0, 0.16, 0.8, { a: 0.006, lp: 800, lp2: 200 }), G(0.02, 0.2, 0.3, 180, { g: 0.002, bp: 1900, q: 0.7 })],
  glass: [M('glass', 0, 0.35, 0.7, 2500), M('glass', 0.03, 0.2, 0.6, 3300, { rep: [7, 0.04, 1.2, -1.6, 0.88] }), N(0, 0.05, 0.8, { hp: 5200 })],
  wood: [M('wood', 0, 0.14, 1, 380), N(0, 0.05, 0.6, { bp: 1200, q: 1 }), ...C.crack(0.02, 700, 2, 0.4)],
  water: [N(0, 0.14, 0.8, { a: 0.006, bp: 1500, bp2: 500, q: 0.9 }), ...C.bubbles(0.03, 4, 0.6, 420)],
  ice: [M('glass', 0, 0.2, 0.7, 1750), G(0, 0.28, 0.9, 260, { rate2: 40, g: 0.002, bp: 6200, q: 2.5 })],
  snow: [N(0, 0.12, 0.9, { a: 0.004, lp: 1100, lp2: 240 }), G(0.01, 0.16, 0.5, 320, { g: 0.0015, bp: 2500, q: 0.8 })],
  sand: [N(0, 0.22, 0.8, { a: 0.004, bp: 3800, bp2: 1700, q: 0.7 }), O('sine', 0, 0.05, 0.4, 130, 60)],
  earth: [N(0, 0.09, 1, { lp: 900, lp2: 140 }), O('sine', 0, 0.09, 0.8, 120, 55), G(0.03, 0.2, 0.4, 70, { rate2: 14, g: 0.008, bp: 700 })],
  bone: [M('bone', 0, 0.14, 1, 1050), ...C.crack(0.015, 1300, 2, 0.5), N(0, 0.02, 0.5, { bp: 2600 })],
  magma: [...C.gravel(0, 0.2, 0.8, 600), ...C.hiss(0.02, 0.35, 0.7, 3000), O('sine', 0, 0.08, 0.6, 140, 60)],
  spectre: [N(0, 0.34, 0.8, { a: 0.05, bp: 1900, bp2: 420, q: 4 }), O('sine', 0, 0.3, 0.3, 620, 310, { a: 0.03, vib: [9, 0.04] })],
};
export const matterSpec = (name, variant = 0) => ({ db: -27, seed: variant * 313, layers: MATTERS[name] ?? MATTERS.concrete });

// Douilles. Calibre : [matière, hauteur, durée, rebonds, écart]. Sol : ce que le premier contact ajoute et ce qu'il étouffe.
export const CALIBRE = { leger: ['chain', 3300, 0.09, 4, 0.075], long: ['bar', 2500, 0.2, 4, 0.1], cartouche: ['wood', 1150, 0.05, 3, 0.085], lourd: ['tube', 820, 0.5, 3, 0.17] };
const FLOOR = { dur: [1, 0, []], metal: [1, 5, [M('plate', 0, 0.2, 0.35, 900)]], mou: [0.4, -4, [N(0, 0.05, 0.6, { lp: 700, lp2: 200 })]], eau: [0.25, -7, [N(0, 0.09, 0.7, { bp: 1500, bp2: 600, q: 1 }), O('sine', 0.03, 0.06, 0.5, 520, 1100)]] };
const KIND = { metal: 'metal', earth: 'mou', snow: 'mou', sand: 'mou', water: 'eau' };
export const floorOf = map => KIND[GROUND[map]] ?? 'dur';
const BY = { Mitrailleuses: 'leger', Rotatives: 'leger', Précision: 'long', 'Fusils à pompe': 'cartouche', Canons: 'lourd' };
// Les armes à énergie, à flammes et les lanceurs ne rejettent rien ; W005 et W019 non plus (laser, gravité), ni les carreaux, épines, lances, lames et ondes des alternatives.
export const calibreOf = (id, family) => (['W005', 'W017', 'W018', 'W019', 'W020', 'W102', 'W112', 'W114', 'W118', 'W119'].includes(id) ? null : BY[family] ?? null);
export function caseSpec(calibre, floor, variant = 0) {
  const [kind, f, d, n, gap] = CALIBRE[calibre] ?? CALIBRE.leger, [ring, step, first] = FLOOR[floor] ?? FLOOR.dur, soft = ring < 1;
  return { db: soft ? -38 : -34, seed: variant * 211, layers: [...first, M(kind, 0, d * (soft ? 0.6 : 1), 0.8 * ring + 0.1, f * 2 ** ((step + variant) / 12), { rep: [soft ? 1 : n, gap, 0.68, 0.7, 0.6] }), N(0, 0.008, 0.4 * ring, { hp: 4200, rep: [soft ? 1 : n, gap, 0.68, 0, 0.6] })] };
}
