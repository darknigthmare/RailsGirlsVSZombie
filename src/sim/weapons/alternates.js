// Fiches des vingt armes alternatives, W101 à W120. Noms, indices et textes : bible, page 05. Même lecture que table.js, qui les réunit aux soixante autres.
// Les natures de tir propres à ces armes sont dans alternatefire.js, leurs évolutions dans alternateups.js.
//   share : part des dégâts nominaux portée par une frappe ; le reste vient de ce que l'arme ajoute (retour, éclat, flaque, série). Mesuré à ±10 % sur cible fixe.
//   seeks : le cône frappe la pièce de boss que l'on vise. hush : la chute n'est pas annoncée.
import { ELEMENT_COLORS as C } from '../elements.js';
import { mine } from './tools.js';

const v = (shape, color, more = {}) => ({ shape, color, ...more });
// Une cible n'a rien vu tant qu'elle n'attaque pas et n'a pas été touchée depuis trois secondes.
export const unseen = (s, f) => !f.attack && s.time - (f.noticed ?? -9) > 3;

export const ALTERNATES = {
  W101: { kind: 'showtime', style: 'balle', every: 10, bounceR: 10, visual: v('tracer', 0xffd84a, { width: 0.045, length: 3.5 }) },
  W102: { kind: 'recall', style: 'projectile', speed: 110, g: 1, size: 0.12, share: 0.6, back: 0.4, pin: 0.9, delay: 0.9, life: 1.2, visual: v('requiemBolt', 0xa8c4e8, { size: 0.1 }), effect: { stats: { quiet: 1 } } },
  W103: { kind: 'swarm', style: 'projectile', speed: 21, homing: 9, size: 0.2, life: 5, stings: 3, share: 0.34, whole: 0.34, visual: v('swarmDrone', 0xffb050, { size: 0.12 }) },
  W104: { kind: 'battery', style: 'cloche', area: true, radius: 2.4, falloffArea: 0.5, marks: 3, visual: v('royalShell', 0xffd070, { size: 0.16 }) },
  W105: { kind: 'rivet', style: 'balle', stack: 4, share: 0.72, burst: 1.12, burstR: 1.8, visual: v('rivet', 0xffa860, { width: 0.05, length: 1.8 }) },
  W106: { kind: 'lance', style: 'rail', full: 0.62, most: 2, reach: 160, surprise: 0.4, visual: v('verdict', 0xffd890, { width: 0.06 }), effect: { stats: { quiet: 1,
    damage: (s, c) => (mine(c) && unseen(s, c.foe) ? s.base.surprise : 0) } }, touch: [(s, c, w) => { const f = c.foe; if (unseen(s, f)) { f.ambushed = s.time; s.emit('alt', { kind: 'sentence', foe: f, weapon: w.id }); } f.noticed = s.time; }] },
  W107: { kind: 'spray', style: 'cloche', element: 'Corrosion', area: true, hush: true, flight: 0.75, g: 24, radius: 1.6, knock: 0, share: 0.84, poolR: 1.9, poolDps: 45, etch: 45, visual: v('acidDrop', C.Corrosion, { size: 0.14 }) },
  W108: { kind: 'backdraft', style: 'cône', element: 'Feu', area: true, seeks: true, range: 18, angle: 0.3, burn: 18, cycle: 4, fuelMax: 6, fuelEach: 0.1, share: 0.9, visual: v('flame', 0xff8a30, { size: 1.8 }) },
  W109: { kind: 'lifeline', style: 'faisceau', laser: true, reach: 80, cling: 0.1, heal: 4, visual: v('lifeline', 0x6ff0b0, { width: 0.07 }) },
  W110: { kind: 'fist', style: 'arc', element: 'Électricité', area: true, range: 23, lock: 0.22, jump: 5, floor: 0.6, grow: 0.04, streakMax: 10, rest: 2.2, visual: v('fist', C.Électricité, { width: 0.12 }) },
  W111: { kind: 'fan', style: 'onde', element: 'Sonique', area: true, seeks: true, range: 21, angle: 0.17, spreadFan: 0.36, push: 0.12, share: 0.9, onBeat: 0.3, visual: v('wave', C.Sonique, { size: 1 }) },
  W112: { kind: 'thorn', style: 'balle', reach: 120, share: 0.75, bloom: 0.5, bloomR: 1.4, visual: v('thorn', 0xff4060, { width: 0.05, length: 5 }) },
  W113: { kind: 'mines', style: 'projectile', area: true, radius: 2, falloffArea: 0.5, count: 4, gap: 1.7, share: 0.43, life: 7, visual: v('railMine', 0xffc040, { size: 0.2 }) },
  W114: { kind: 'spear', style: 'projectile', element: 'Glace', area: true, speed: 44, size: 0.35, share: 0.5, back: 1, range: 32, freezeAt: 6, freezeFor: 1, visual: v('frostLance', C.Glace, { size: 0.3 }) },
  W115: { kind: 'cloud', style: 'projectile', area: true, cloudR: 1.9, life: 1.3, bites: 3, share: 0.34, range: 20, mire: 0.4, shove: 0.12, visual: v('sandstorm', 0xc8a060, { size: 1.9 }) },
  W116: { kind: 'dart', style: 'projectile', speed: 85, g: 1.5, size: 0.12, share: 0.8, whole: 0.8, dose: 0.03, doseMax: 0.3, visual: v('syringe', 0x70e8c0, { size: 0.1 }), effect: { stats: {
    damage: (s, c) => (mine(c) ? Math.min(s.base.doseMax ?? 0, (s.species?.[c.foe.id] ?? 0) * (s.base.dose ?? 0)) : 0) } }, touch: [(s, c, w) => { if (c.source !== 'main') return; const all = s.species ??= {}, id = c.foe.id, n = all[id] = (all[id] ?? 0) + 1;
    if (n === 1 || n * w.dose === w.doseMax) s.emit('alt', { kind: 'sample', foe: c.foe, list: s.foes.filter(f => f !== c.foe && f.id === id).slice(0, 6), weapon: w.id }); }] },
  W117: { kind: 'airstrike', style: 'projectile', area: true, radius: 2.2, falloffArea: 0.5, share: 0.43, bombs: 7, gap: 2, delay: 0.7, pace: 0.06, visual: v('scoutPlane', 0xff6040, { size: 0.5 }) },
  W118: { kind: 'blades', style: 'projectile', speed: 32, size: 0.2, pellets: 5, open: 0.26, pivot: 0.16, homing: 15, life: 1.5, share: 1.06, visual: v('thousandBlade', 0xe0e8f0, { size: 0.16 }), whole: 1 },
  W119: { kind: 'soundwall', style: 'onde', element: 'Sonique', area: true, speed: 15, wide: 3.4, range: 24, shove: 0.9, visual: v('soundWall', C.Sonique, { size: 3.4 }) },
  W120: { kind: 'prism', style: 'faisceau', laser: true, width: 0.12, reach: 90, share: 0.62, shard: 0.13, crystals: 3, plantEvery: 1.4, shardR: 9, crystalLife: 9, visual: v('spectrum', 0xf4f8ff, { width: 0.08 }) }
};

// Réglage de duel (D69), mesuré sur boss représentatifs.
export const ALT_DUEL = { W103: 1.5, W104: 1.3, W107: 2.6, W108: 1.3, W110: 1.15, W111: 1.25, W113: 1.6, W114: 1.3, W115: 1.65, W117: 1.25, W119: 1.45 };
for (const [id, k] of Object.entries(ALT_DUEL)) ALTERNATES[id].duel = k;
