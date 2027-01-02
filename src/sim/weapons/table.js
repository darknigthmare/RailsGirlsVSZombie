// Les 60 armes et les 4 armes secrètes : nature de tir, chiffres propres et identité. Noms, indices et textes viennent de la bible.
// Champs lus par fire.js : element, slowBy/slowFor, burn, acid, push, stun, silence, noRegen, freezeAt/freezeFor (nombre d'impacts), falloff [plein, bout, plancher],
//   whole : part d'un coup que porte le projectile seul ; contre un objet du décor, le coup compte en entier.
//   touch (à l'impact), after (après l'explosion), shot (après le tir), frozen (au gel). area : arme de zone ou de contrôle, −20 % de dégâts nominaux.
//   effect : effet permanent de l'arme en main (l'identité qui n'est pas dans le tir lui-même).
import { ELEMENT_COLORS } from '../elements.js';
import { ALTERNATES } from './alternates.js';
import { blast, burn, chain, closest, distract, interceptAt, isArmored, isMutant, later, lay, lift, middle, mine, near, stagger, suppress } from './tools.js';

const v = (shape, color, more = {}) => ({ shape, color, ...more });
// Rampe de mise en rotation : les rotatives (sauf la Minigun de référence) montent en 0,5 s.
const spinUp = { fireRate: s => -0.45 * (1 - Math.min(1, s.gun.firing / 0.5)) };
const pull = (x, z, w, more = {}) => ({ kind: 'gravityWell', x, z, r: w.wellR, life: w.wellLife, pull: 6, element: 'Gravité', ...more });
const critical = s => s.gens.some(g => g.hp > 0 && g.hp / g.max < 0.25) || s.pilot.hp / s.pilot.max < 0.25;
export const danger = s => 1 - (s.gens.reduce((n, g) => n + g.hp / g.max, 0) / (s.gens.length || 1) * 0.7 + s.pilot.hp / s.pilot.max * 0.3);
export { critical };

const G = 'Glace', F = 'Feu', P = 'Plasma', C = ELEMENT_COLORS;
const flame = (range, angle, color, more) => ({ kind: 'cone', style: 'cône', element: F, range, angle, area: true, burn: 18, visual: v('flame', color, { size: angle * 6 }), ...more });
const shotgun = (pellets, color, more) => ({ kind: 'pellets', style: 'plombs', pellets, pattern: 2.6, falloff: [13, 30, 0.3], visual: v('pellet', color, { width: 0.03, length: 1.2 }), ...more });
const sniper = (color, more) => ({ kind: 'bullet', style: 'balle', reach: 140, visual: v('tracer', color, { width: 0.05, length: 9 }), ...more });
const gun = (color, more) => ({ kind: 'bullet', style: 'balle', visual: v('tracer', color, { width: 0.035, length: 3.5 }), ...more });

export const TABLE = {
  // Mitrailleuses
  W001: gun(0xffc46b),
  W002: gun(0xffa040, { push: 0.09, visual: v('tracer', 0xffa040, { width: 0.055, length: 2.6 }) }),
  W003: gun(0xff5fb0, { effect: { stats: { comboTime: 0.6 }, on: { kill: (s, c) => { if (mine(c) && s.combo % 3 === 0) s.combo++; } } } }),
  W004: gun(0xd8d2b0, { effect: { stats: { plateDamage: 1, damage: (s, c) => (mine(c) && isArmored(c.foe) ? 0.1 : 0) } } }),
  W005: { kind: 'bullet', style: 'laser', reach: 140, laser: true, visual: v('laser', 0x9ff5ff, { width: 0.03, length: 12 }), effect: { stats: { damage: (s, c) => (mine(c) && c.distance > 22 ? 0.12 : 0) } } },
  W006: gun(0xa8ff70, { twin: true }),
  W007: gun(0xff3040, { effect: { stats: { damage: (s, c) => (mine(c) ? danger(s) * 0.4 : 0) } } }),
  W008: gun(0xffffff, { visual: v('tracer', 0xffe9b0, { width: 0.05, length: 5 }), effect: { stats: { crit: 0.05, limbs: 0.2 } } }),
  // Rotatives
  W009: gun(0xffd27a),
  W010: gun(0xff9a50, { push: 0.03, effect: { stats: { ...spinUp, limbs: 0.5, plateDamage: 0.3 } } }),
  W011: gun(0xff8fd0),
  W012: gun(0xffb060, { hot: 1.3, effect: { stats: spinUp } }),
  W013: gun(0xffe14a, { every: 15, arcJumps: 1, effect: { stats: spinUp }, shot: [(s, c) => { c.m.arc = (c.m.arc ?? 0) + 1; if (c.m.arc < c.w.every || !c.r.hit) return; c.m.arc = 0;
    const f = closest(near(s, c.r.end.x, c.r.end.z, 6, c.foe), c.r.end.x, c.r.end.z) ?? c.foe; if (f) { c.out.arcs = chain(s, c.r.end, f, { damage: c.w.damage * 1.2, jumps: c.w.arcJumps - 1, range: 6,
    source: c.shot.source ?? 'main', each: q => c.w.arcEach?.(s, q) }); c.w.arcDone?.(s); } }] }),
  W014: gun(0xffe0a0, { rampCap: 0.1, effect: { stats: { ...spinUp, damage: (s, c) => (mine(c) ? Math.min(s.base.rampCap ?? 0.1, (s.gun.mem?.run ?? 0) * 0.002 - 0.08) : 0) } } }),
  // Canons
  W015: { kind: 'shell', style: 'projectile', speed: 60, g: 6, radius: 1.5, splash: 0.5, visual: v('shell', 0xffb86a, { size: 0.12 }) },
  W016: { kind: 'shell', style: 'projectile', speed: 70, g: 4, radius: 1.6, splash: 0.4, knock: 2, visual: v('shell', 0xff8040, { size: 0.18 }), effect: { stats: {
    damage: (s, c) => (mine(c) && c.foe.boss ? 0.2 : 0), plateDamage: 0.5 } } },
  W017: { kind: 'bullet', style: 'balle', element: G, area: true, freezeAt: 6, freezeFor: 0.8, hoar: 1.5, hoarShare: 0.5, visual: v('ice', C.Glace, { width: 0.08, length: 2 }) },
  W018: { kind: 'orb', style: 'projectile', element: P, speed: 15, size: 0.55, radius: 2.8, splash: 0.7, visual: v('orb', C.Plasma, { size: 0.55 }) },
  W019: { kind: 'orb', style: 'projectile', element: 'Gravité', area: true, speed: 24, size: 0.35, radius: 3, knock: 0, splash: 0.8, wellR: 4.5, wellLife: 0.9, field: 1.6, visual: v('orb', C.Gravité,
    { size: 0.4 }), after: [(s, c) => lay(s, pull(c.x, c.z, c.w))] },
  W020: { kind: 'shell', style: 'projectile', speed: 52, g: 6, radius: 3.4, splash: 0.75, knock: 2.5, visual: v('shell', 0xfff0c0, { size: 0.26 }) },
  // Précision
  W021: sniper(0xff4060, { effect: { stats: { headMult: 0.15 } } }),
  W022: sniper(0xe8f4ff, { effect: { stats: { crit: s => (s.gun.mem?.rested ? 0.2 : 0) } } }),
  W023: sniper(0xffc080, { pierce: 1, visual: v('tracer', 0xffc080, { width: 0.09, length: 12 }), effect: { stats: { plateDamage: 1 } } }),
  W024: sniper(0x8090b0, { effect: { stats: { damage: (s, c) => (mine(c) && (c.foe.attack || c.foe.erring > 0) ? 0.25 : 0) } } }),
  W025: sniper(0xf0f0ff, { effect: { stats: { damage: (s, c) => (mine(c) && isMutant(c.foe) ? 0.2 : 0) } } }),
  W026: sniper(0xffffff, { pierce: 2, visual: v('tracer', 0xffffff, { width: 0.1, length: 16 }) }),
  // Fusils à pompe
  W027: shotgun(7, 0xffc070),
  W028: shotgun(9, 0xff9050, { shieldBreak: 1.5, effect: { stats: { plateDamage: 1.5 } } }),
  W029: shotgun(12, 0xffd090, { pattern: 3.4, magazine: 2, reload: 1.1, interval: 0.45, hot: 0.55 }),
  W030: shotgun(9, C.Glace, { element: G, area: true, pattern: 3, freezeAt: 12, freezeFor: 1.4, falloff: [16, 28, 0.4] }),
  W031: { kind: 'balls', style: 'projectile', element: P, pellets: 6, pattern: 2.2, speed: 38, size: 0.12, hops: 1, life: 3, visual: v('ball', C.Plasma, { size: 0.12 }) },
  W032: shotgun(10, 0xff6020, { element: F, burn: 28, burnFor: 3, falloff: [12, 22, 0.25], visual: v('ember', 0xff6020, { width: 0.06, length: 0.8 }) }),
  // Lanceurs
  W033: { kind: 'grenade', style: 'cloche', area: true, speed: 26, g: 16, radius: 2.8, visual: v('grenade', 0x9fb060, { size: 0.13 }) },
  W034: { kind: 'rocket', style: 'roquette', area: true, speed: 26, homing: 5, radius: 3.4, visual: v('rocket', 0xff80c0, { size: 0.16 }) },
  W035: { kind: 'shell', style: 'projectile', area: true, speed: 34, g: 10, radius: 2, share: 0.47, fragments: 6, visual: v('cluster', 0xffb050, { size: 0.17 }), after: [cluster] },
  W036: { kind: 'mortar', style: 'cloche', element: F, area: true, flight: 1.5, g: 26, radius: 4, visual: v('meteor', 0xff5a20, { size: 0.42 }) },
  W037: { kind: 'shell', style: 'projectile', element: 'Électricité', area: true, speed: 40, g: 8, radius: 3.6, knock: 0, stun: 0.25, visual: v('emp', C.Électricité, { size: 0.18 }), after: [(s,
    c) => { for (const f of c.foes.slice(0, 5)) s.emit('arc', { kind: 'impulsion', element: 'Électricité', a: c, b: middle(f) }); }] },
  W038: { kind: 'mortar', style: 'cloche', element: G, area: true, flight: 1.1, radius: 3, share: 0.71, zoneR: 3.2, zoneFor: 4, visual: v('iceShell', C.Glace, { size: 0.2 }), after: [(s, c) => {
    if (!c.p.shot.child) lay(s, { kind: 'frost', x: c.x, z: c.z, r: c.w.zoneR, life: c.w.zoneFor, slow: 0.5, dps: 12, element: G }, 8); }] },
  W039: { kind: 'seeker', style: 'roquette', element: P, area: true, speed: 24, homing: 7, radius: 2.6, visual: v('missile', C.Plasma, { size: 0.15 }) },
  W040: { kind: 'mortar', style: 'cloche', area: true, flight: 1.4, radius: 6, knock: 4, visual: v('nuke', 0xffe080, { size: 0.36 }) },
  // Thermiques
  W041: flame(13, 0.2, 0xff8a30),
  W042: flame(20, 0.11, 0xffa040),
  W043: flame(14, 0.24, 0xff4a30, { ramp: { from: -0.28, rate: 0.06, max: 0.03 } }),
  W044: flame(14, 0.2, 0xffb050, { effect: { stats: { cooling: s => (s.gun.locked ? 0.5 : 0) } } }),
  W045: { kind: 'beam', style: 'faisceau', element: F, width: 0.35, reach: 45, burn: 15, visual: v('sunbeam', 0xffe08a, { width: 0.16 }) },
  W046: flame(16, 0.26, 0xff3a10, { burn: 45, burnFor: 4, share: 0.88, effect: { on: { kill: (s, c) => { if (c.foe.burn && c.source !== 'reaction' && !c.foe.caught) spread(s, c.foe, 1, false); } } } }),
  // Énergie
  W047: { kind: 'beam', style: 'faisceau', laser: true, width: 0.12, reach: 80, visual: v('laser', 0xff3050, { width: 0.05 }) },
  W048: { kind: 'pulse', style: 'laser', element: P, reach: 80, visual: v('pulse', 0xff5fe0, { width: 0.09, length: 1.6 }) },
  W049: { kind: 'arc', style: 'arc', element: 'Électricité', area: true, range: 32, lock: 0.14, jumps: 2, jump: 6, visual: v('arc', C.Électricité, { width: 0.06 }) },
  W050: { kind: 'blade', style: 'projectile', element: P, speed: 34, size: 0.7, through: 2, life: 1.6, visual: v('blade', C.Plasma, { size: 1.1 }) },
  W051: { kind: 'beam', style: 'faisceau', element: G, area: true, width: 0.25, reach: 60, freezeAt: 14, freezeFor: 1.5, visual: v('frostbeam', C.Glace, { width: 0.1 }) },
  W052: { kind: 'bullet', style: 'laser', element: 'Électricité', shieldBreak: 3, visual: v('ion', 0x7fb0ff, { width: 0.07, length: 2 }), effect: { stats: { plateDamage: 2 } } },
  W053: { kind: 'lance', style: 'rail', laser: true, full: 0.35, hot: 0.7, reach: 120, visual: v('lance', 0xd0f0ff, { width: 0.14 }) },
  W054: { kind: 'beam', style: 'faisceau', laser: true, width: 0.3, reach: 100, visual: v('omega', 0xffffff, { width: 0.18 }) },
  // Expérimentales
  W055: { kind: 'wave', style: 'onde', element: 'Sonique', area: true, range: 22, angle: 0.36, push: 0.22, visual: v('wave', C.Sonique, { size: 1 }) },
  W056: { kind: 'shell', style: 'projectile', element: 'Genesis', speed: 46, g: 3, radius: 1.8, splash: 0.4, knock: 0, visual: v('spore', C.Genesis, { size: 0.14 }), effect: { stats: {
    damage: (s, c) => (mine(c) && isMutant(c.foe) ? 0.3 : 0) } }, touch: [(s, c) => { if (c.foe.mutation) suppress(s, c.foe, 3); }] },
  W057: { kind: 'orb', style: 'projectile', element: 'Gravité', area: true, speed: 18, size: 0.3, radius: 0, share: 0.215, whole: 0.215, wellR: 5, wellLife: 1.5, field: 3, life: 1.4, visual: v('singularity',
    0x101018, { size: 0.35 }), after: [well] },
  W058: { kind: 'bullet', style: 'laser', element: 'Genesis', noRegen: 5, visual: v('helix', C.Genesis, { width: 0.06, length: 3 }), touch: [(s, c) => { const f = c.foe; f.linked = f.link = null;
    if (f.tether) f.tether = null; f.unlinked = 5; }] },
  W059: { kind: 'rail', style: 'rail', reach: 160, visual: v('rail', 0x9fd0ff, { width: 0.12 }), effect: { stats: { plateDamage: 1 } } },
  W060: { kind: 'bullet', style: 'balle', visual: v('tracer', 0xffffff) }
};
Object.assign(TABLE, ALTERNATES);
// Project Omega : une forme par jour. Chacune garde les 400 DPS nominaux de l'arme et son propre rythme.
export const OMEGA_FORMS = [
  { form: 'Essaim', rate: 80, kind: 'bullet', style: 'balle', push: 0.03, visual: v('tracer', 0xffffff, { width: 0.05, length: 4 }) },
  { form: 'Arc', rate: 65, kind: 'arc', style: 'arc', element: 'Électricité', area: true, range: 32, lock: 0.14, jumps: 3, jump: 6, visual: v('arc', C.Électricité, { width: 0.08 }) },
  { form: 'Obus', rate: 28, kind: 'shell', style: 'projectile', speed: 55, g: 6, radius: 3, splash: 0.7, visual: v('shell', 0xffffff, { size: 0.24 }) },
  { form: 'Prisme', rate: 75, kind: 'beam', style: 'faisceau', laser: true, width: 0.25, reach: 90, prism: 0.4, visual: v('omega', 0xe0f4ff, { width: 0.14 }) },
  { form: 'Givre', rate: 45, kind: 'pellets', style: 'plombs', element: G, area: true, pellets: 9, pattern: 3, freezeAt: 12, visual: v('pellet', C.Glace, { width: 0.05, length: 1 }) },
  { form: 'Brasier', rate: 75, kind: 'cone', style: 'cône', element: F, area: true, range: 17, angle: 0.22, burn: 30, visual: v('flame', 0xfff0e0, { size: 1.4 }) },
  { form: 'Rail', rate: 22, kind: 'rail', style: 'rail', reach: 160, visual: v('rail', 0xffffff, { width: 0.14 }) }
];
// Armes secrètes : drôles, trouvées par secrets, jamais vendues. Indices comme dans la bible, textes ici faute de fiche.
export const SECRETS = {
  S001: { name: 'Kawaii Hammer', family: 'Secrètes', power: 80, rate: 25, control: 90, text: 'Un maillet géant tombe du ciel et aplatit la cible', kind: 'hammer', style: 'mêlée', area: true,
    radius: 2.6, stun: 0.8, visual: v('hammer', 0xff9fd0, { size: 1.6 }) },
  S002: { name: 'Bubble Blaster', family: 'Secrètes', power: 60, rate: 60, control: 60, text: 'Des bulles qui emportent les infectés, puis éclatent', kind: 'bubble', style: 'projectile', area: true,
    speed: 13, size: 0.4, radius: 1.8, splash: 0.7, knock: 0, life: 3, visual: v('bubble', 0xbff4ff, { size: 0.4 }), touch: [(s, c) => { if (!(c.foe.bubbled > 0)) { c.foe.bubbled = 3.5;
    lift(s, c.foe, 1.6, 1.4); } }] },
  S003: { name: 'Idol Bass', family: 'Secrètes', power: 65, rate: 45, control: 80, text: 'Un riff par temps fort ; la foule est forcée de danser', kind: 'wave', style: 'onde', element: 'Sonique',
    area: true, range: 20, angle: 0.5, push: 0.15, visual: v('note', 0xffd0f0, { size: 1 }), touch: [(s, c) => { if (!(c.foe.danced > 0)) { c.foe.danced = 5; c.foe.dancing = 1; stagger(s, c.foe, 1, 3); } }] },
  S004: { name: 'Duck Launcher', family: 'Secrètes', power: 75, rate: 35, control: 65, text: 'Un canard rebondit, cancane, attire les infectés et explose', kind: 'grenade', style: 'cloche',
    area: true, speed: 22, g: 16, radius: 3, visual: v('duck', 0xffe040, { size: 0.3 }), after: [(s, c) => { s.emit('quack', { x: c.x, z: c.z });
    for (const f of near(s, c.x, c.z, 7).slice(0, 6)) if (!(f.quacked > 0)) { f.quacked = 6; distract(s, f, 1.5, c); } }] }
};

// Sous-munitions : une couronne de fragments. mines : elles restent au sol. sorting : elles cherchent ceux qui menacent un générateur.
function cluster(s, c) {
  const { w, p } = c, n = w.fragments, threat = w.sorting ? [...near(s, c.x, c.z, 12)].sort((a, b) => gap(s, a) - gap(s, b)) : null;
  for (let i = 0; i < n; i++) {
    const a = i * 6.283 / n + 0.3, d = p.damage * 0.25 * (w.mines ? 1.6 : 1); if (w.mines) { const r = 1.2 + (i % 3) * 0.7; lay(s, { kind: 'mine', x: c.x + Math.cos(a) * r, z: c.z + Math.sin(a) * r,
      r: 0.9, life: 8, step: (s, o) => { if (o.t < 0.4 || o.gone || !near(s, o.x, o.z, 0.7).length) return; o.gone = true; o.life = o.t;
      blast(s, { x: o.x, z: o.z, r: 1.6, damage: d * 1.3, source: c.source }); } }, 24); continue; }
    const goal = threat?.[i % threat.length]; s.launch({ x: c.x, y: c.y + 0.4, z: c.z, vx: Math.cos(a) * 4.5, vy: 4 + (i % 2) * 2, vz: Math.sin(a) * 4.5, g: 16, r: 0.1, radius: 1.5, damage: d,
      source: c.source, kind: 'fragment', life: 2, fragment: true, goal, homing: goal ? 9 : 0 });
  }
}
const gap = (s, f) => s.gens.reduce((n, g) => (g.hp > 0 ? Math.min(n, Math.hypot(g.x - f.x, g.z - f.z)) : n), 99);
// Micro trou noir : quatre battements qui portent les dégâts de l'arme, attraction entre les deux.
function well(s, c) {
  const { w, p } = c, d = p.damage, held = s.phase === 'boss' && (p.direct?.boss || p.direct?.annexe) ? p.direct : null; let beat = 0;
  lay(s, pull(c.x, c.z, w, { kind: 'singularity', pull: 9, step: (s, o) => { if (w.returns) interceptAt(s, o.x, 1.2, o.z, o.r, true); if (o.t < beat * w.wellLife / 4 || beat > 3) return; beat++;
    // Collée à un boss, elle le suit et pulse dans la pièce touchée.
    if (held?.hp > 0) { o.x = held.x; o.z = held.z; s.damage(held, p.zone ?? 'torso', 1, middle(held), { x: 0, y: -1, z: 0 }, 12, { damage: d, source: c.source, element: 'Gravité', area: true, weapon: w, part: p.part }); }
    blast(s, { x: o.x, z: o.z, r: 1.7, damage: d, source: c.source, element: 'Gravité', kind: 'pulsation', knock: 0, falloff: 0.3, weapon: w });
    if (beat === 4 && w.finale) later(s, 0.1, () => blast(s, { x: o.x, z: o.z, r: 4, damage: d * w.finale, source: c.source, kind: 'supernova', element: 'Plasma' })); } }), 4);
}
// Le feu saute au voisin. chain : les voisins le passeront à leur tour.
export function spread(s, from, most, on) { for (const f of near(s, from.x, from.z, 3, from).filter(f => !f.burn).slice(0, most)) { burn(s, f, 45, 4); f.caught = !on;
  s.emit('arc', { kind: 'braise', element: F, a: middle(from), b: middle(f) }); } }

// Réglage de duel (D69) : dégâts de l'arme pendant l'assaut contre un boss. Sans la foule, les armes de zone et de contrôle perdent leur raison d'être ; les plus vives, elles, sautaient les phases. Mesuré sur les 60 armes et les 30 boss.
export const DUEL = { W004: 0.92, W007: 0.92, W008: 0.87, W012: 1.3, W015: 0.87, W016: 0.71, W018: 1.06, W020: 0.77, W021: 0.88, W023: 0.8, W024: 0.9, W025: 0.88, W026: 0.8, W027: 1.2, W029: 1.1, W030: 1.9, W031: 1.22, W035: 1.7,
  W036: 1.6, W038: 2.4, W040: 1.5, W041: 1.3, W042: 1.2, W043: 1.3, W044: 1.25, W045: 0.82, W046: 1.25, W049: 0.85, W050: 0.92, W052: 0.86, W054: 0.8, W055: 1.62, W057: 1.1, W059: 0.8, W060: 0.85 };
for (const [id, k] of Object.entries(DUEL)) TABLE[id].duel = k;
