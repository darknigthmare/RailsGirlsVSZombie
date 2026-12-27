// Impacts par matière. Chaque surface répond avec sa couleur, son éclat et sa trace.
import { G } from '../env.js';

const rnd = a => (Math.random() - 0.5) * 2 * a;
// Projections par matière : [genre, nombre, vitesse, jet vers le haut, options]. « ton » d'une poussière en rgb. Lancées par la nappe de spray.js, en plus des éclats en volume.
const mote = (color, size = 0.028, o = {}) => ({ color, size, a: 0.9, life: 1.1, ...o }), haze = (color, size = 0.22, a = 0.3, o = {}) => ({ color, size, a, life: 0.95, ...o });
const EARTHY = [0.13, 0.095, 0.065], GREY = [0.3, 0.285, 0.27], RED = [0.34, 0.125, 0.08], PALE = [0.82, 0.88, 0.96], DUNE = [0.46, 0.33, 0.2], ASHEN = [0.17, 0.165, 0.165], SEA = [0.8, 0.9, 0.95];
export const JET = {
  water: [['drop', 16, 0.8, 4.4, { size: 0.042, color: SEA, a: 0.85, life: 1 }], ['drop', 9, 2.4, 1.7, { size: 0.026, color: SEA, a: 0.8, life: 0.8 }], ['sheet', 2, 0.35, 2.6, { size: 0.17, color: SEA, a: 0.5, life: 0.4, floor: -99 }], ['mist', 2, 0.4, 1.4, haze(SEA, 0.26, 0.26)]],
  wet: [['drop', 11, 1.7, 2.6, { size: 0.026, color: SEA, a: 0.75, life: 0.8 }], ['mist', 1, 0.5, 0.9, haze(SEA, 0.2, 0.2)]],
  snow: [['flake', 18, 1.5, 3.1, { size: 0.034, color: PALE, a: 0.95, life: 1.8 }], ['mist', 3, 0.7, 1.3, haze(PALE, 0.26, 0.4)]],
  sand: [['grain', 18, 1.3, 3.2, mote(DUNE, 0.022)], ['mist', 3, 0.8, 1.2, haze(DUNE, 0.26, 0.4)]],
  ash: [['flake', 12, 1.2, 1.9, { size: 0.03, color: ASHEN, a: 0.9, life: 2.4, g: 0.9 }], ['mist', 3, 0.7, 1.1, haze(ASHEN, 0.3, 0.42)]],
  concrete: [['grain', 11, 1.7, 2.9, mote(GREY, 0.024)], ['mist', 2, 0.5, 1, haze(GREY, 0.2, 0.32)]],
  brick: [['chip', 8, 1.9, 2.7, mote(RED, 0.07)], ['grain', 13, 1.7, 2.6, mote(RED, 0.024)], ['mist', 3, 0.7, 0.8, haze([0.36, 0.17, 0.12], 0.3, 0.5)]],
  earth: [['grain', 15, 1.4, 3.3, mote(EARTHY, 0.034)], ['mist', 2, 0.6, 1, haze([0.2, 0.155, 0.115], 0.24, 0.36)]],
  wood: [['chip', 12, 2, 2.8, mote([0.52, 0.33, 0.17], 0.08)], ['grain', 7, 1.5, 2, mote([0.5, 0.36, 0.22], 0.018)], ['mist', 1, 0.5, 0.7, haze([0.34, 0.25, 0.17], 0.26, 0.42)]],
  glass: [['chip', 14, 2.4, 2.6, mote([1.5, 1.8, 1.95], 0.036, { a: 0.75 })], ['grain', 9, 2, 2, mote([1.7, 1.95, 2.1], 0.013)]],
  metal: [['ember', 11, 3, 2.6, { size: 0.026, color: [3.2, 1.6, 0.5], a: 1, life: 0.55, g: 9, drag: 1, w: 0.1 }], ['grain', 4, 1.6, 2, mote([0.2, 0.2, 0.21], 0.02)]],
  pale: [['grain', 7, 1.5, 1.8, mote([0.46, 0.43, 0.4], 0.02)], ['mist', 1, 0.6, 0.6, haze([0.46, 0.42, 0.4], 0.2, 0.3)]], // violence réduite
  bone: [['chip', 7, 1.8, 2.4, mote([0.62, 0.56, 0.42], 0.034)], ['mist', 1, 0.5, 0.8, haze([0.5, 0.46, 0.38], 0.18, 0.32)]],
  ice: [['chip', 10, 2.2, 2.7, mote([0.75, 1.1, 1.3], 0.04, { a: 0.8 })], ['mist', 2, 0.6, 0.7, haze([0.62, 0.78, 0.9], 0.24, 0.3)]],
  magma: [['ember', 12, 1.8, 3, { size: 0.036, color: [3.4, 1, 0.16], a: 1, life: 1, g: 6, drag: 1, w: 0.4 }], ['mist', 1, 0.4, 1, haze([0.09, 0.08, 0.08], 0.26, 0.4)]]
};
const LIKE = { asphalt: 'concrete', tile: 'concrete', armor: 'metal', machine: 'metal' };
// d : direction du tir. Au sol la matière repart vers l'avant et vers le haut ; sur un objet elle revient vers le tireur. force : 1 pour une balle ordinaire.
export function jet(fx, name, p, d, force = 1, pr = 1) {
  const list = JET[name] ?? JET[LIKE[name]]; if (!list || !fx.spray) return 0; const floor = fx.floor(p.x, p.z, p.y), low = p.y - floor < 0.25, lean = d ? (low ? 0.45 : -0.75) : 0; let sent = 0;
  for (const [kind, n, wide, up, o] of list) for (let k = n * Math.min(1.8, 0.5 + force * 0.5) * fx.busy; k > 0; k--) {
    if (Math.random() > k) break; const v = 0.35 + Math.random() * 0.65, a = Math.random() * 6.28, s = wide * Math.random() * (0.8 + force * 0.2), l = lean * up * v; if (fx.spray.emit(kind, p.x, p.y + 0.02, p.z, Math.cos(a) * s + (d?.x ?? 0) * l, up * v * (low ? 1 : 0.55) * (0.8 + force * 0.2), Math.sin(a) * s + (d?.z ?? 0) * l, { floor, pr, ...o, size: o.size * (kind === 'mist' || kind === 'sheet' ? 0.7 + Math.random() * 0.6 : 0.7 + Math.random() ** 2 * 2.4) })) sent++;
  }
  return sent;
}
// Ce qui couvre le sol en ce moment part avec le reste : neige, cendre, sable, eau de pluie.
export function coat(fx, p, d, force = 1, matter = '', pr = 1) {
  if (p.y - fx.floor(p.x, p.z, p.y) > 0.3 || fx.sheltered(p.x, p.y, p.z)) return; const u = k => G[k]?.value ?? 0; if (u('uSnow') > 0.25 && matter !== 'snow') jet(fx, 'snow', p, d, force * 0.8, pr); else if (u('uAsh') > 0.25 && matter !== 'ash') jet(fx, 'ash', p, d, force * 0.8, pr); else if (u('uSand') > 0.25 && matter !== 'sand') jet(fx, 'sand', p, d, force * 0.8, pr); if (u('uWet') > 0.35 && matter !== 'water' && matter !== 'snow') jet(fx, 'wet', p, d, force * (0.5 + u('uWet') * 0.6), pr);
}
const chips = (fx, p, d, kind, n, v, s, color) => fx.debris.burst(kind, p.x, p.y + 0.02, p.z, n, v, s, color, d ? { x: -d.x * 0.5, z: -d.z * 0.5 } : null, fx.floor(p.x, p.z, p.y));
const cloud = (fx, p, tone, s = 1, a = 0.42) => fx.add('smoke', p.x, p.y + 0.08, p.z, { vx: rnd(0.4), vy: 1.4, vz: rnd(0.4), drag: 2.3, w: 0.5, life: 0.75, s0: 0.16 * s, s1: 1 * s, a, r: tone[0], gr: tone[1], b: tone[2], pr: 1 });
export const SURFACE = {
  concrete: (fx, p, d, s) => { fx.sparks(p.x, p.y, p.z, 3, 4, d); cloud(fx, p, [0.24, 0.22, 0.21], s); chips(fx, p, d, 'rock', 2, 2.4 * s, 0.045 * s, 0x77726c); fx.mark(p, 'hole', 0.24 * s, [0.03, 0.028, 0.027]); },
  metal: (fx, p, d, s) => { fx.sparks(p.x, p.y, p.z, 9 * s, 7, d); fx.add('flash', p.x, p.y, p.z, { life: 0.06, s0: 0.45 * s, s1: 0.2, r: 2.6, gr: 1.8, b: 0.9, in: 99, pr: 1 }); if (Math.random() < 0.3) chips(fx, p, d, 'metal', 1, 4, 0.06, 0x6a6e74); },
  armor: (fx, p, d, s) => { fx.sparks(p.x, p.y, p.z, 12 * s, 8, d, [3, 2.2, 1.2]); fx.add('halo', p.x, p.y, p.z, { life: 0.16, s0: 0.12, s1: 0.75 * s, r: 1.7, gr: 1.4, b: 0.9, in: 99, pr: 1 }); chips(fx, p, d, 'metal', 1, 3.5, 0.07, 0x54575c); },
  glass: (fx, p, d, s) => { chips(fx, p, d, 'shard', 7 * s, 3.4, 0.11, 0xcfe8ee); fx.add('flash', p.x, p.y, p.z, { life: 0.07, s0: 0.35, s1: 0.2, r: 1.6, gr: 2, b: 2.2, in: 99, pr: 1 }); },
  wood: (fx, p, d, s) => { chips(fx, p, d, 'wood', 5 * s, 3.2, 0.13, 0x8a5c34); cloud(fx, p, [0.27, 0.19, 0.12], 0.8 * s); },
  water: (fx, p, d, s) => { for (let i = 0; i < 9 * fx.scale; i++) fx.add('ice', p.x, p.y + 0.05, p.z, { vx: rnd(1.1), vy: (2 + Math.random() * 3) * s, vz: rnd(1.1), g: 10, life: 0.6, s0: 0.07, s1: 0.03, stretch: 0.22, a: 0.6, r: 0.5, gr: 0.58, b: 0.68, pr: 1 }); fx.ring(p.x, p.z, 0.9 * s, [0.35, 0.45, 0.55], 0.6, 0.06, fx.floor(p.x, p.z, p.y)); },
  snow: (fx, p, d, s) => { for (let i = 0; i < 9 * fx.scale; i++) fx.add('snow', p.x, p.y + 0.05, p.z, { vx: rnd(1.4), vy: 1 + Math.random() * 2.2, vz: rnd(1.4), g: 4, life: 0.9, s0: 0.09, s1: 0.05, r: 0.8, gr: 0.88, b: 1, pr: 1 }); cloud(fx, p, [0.6, 0.66, 0.74], s, 0.5); },
  sand: (fx, p, d, s) => { for (let i = 0; i < 3; i++) fx.add('sand', p.x, p.y + 0.05, p.z, { vx: rnd(0.8), vy: 1.6 + Math.random() * 1.6, vz: rnd(0.8), drag: 2, g: 2, life: 0.8, s0: 0.14, s1: 0.8 * s, a: 0.55, r: 0.46, gr: 0.33, b: 0.2, pr: 1 }); },
  earth: (fx, p, d, s) => { cloud(fx, p, [0.15, 0.11, 0.08], s, 0.55); chips(fx, p, d, 'rock', 3, 2.6, 0.06, 0x4a3828); },
  bone: (fx, p, d, s) => { chips(fx, p, d, 'rock', 4 * s, 3, 0.06, 0xd4c7a8); cloud(fx, p, [0.4, 0.37, 0.3], 0.7 * s); },
  ice: (fx, p, d, s) => { chips(fx, p, d, 'shard', 5 * s, 3.4, 0.13, 0xbfeaff); fx.ice(p, 5); },
  machine: (fx, p, d, s) => { fx.sparks(p.x, p.y, p.z, 11 * s, 6.5, d); fx.sparks(p.x, p.y, p.z, 4, 4, d, [1.2, 2, 3.6]); for (let i = 0; i < 3 * fx.scale; i++) fx.add('goo', p.x, p.y, p.z, { vx: rnd(1.6), vy: 1 + Math.random(), vz: rnd(1.6), g: 10, life: 0.8, s0: 0.08, s1: 0.04, r: 0.03, gr: 0.028, b: 0.03, pr: 2 }); },
  magma: (fx, p, d, s) => { fx.sparks(p.x, p.y, p.z, 9, 4.5, d, [3.4, 1, 0.15]); chips(fx, p, d, 'rock', 3, 3, 0.08, 0x2a211e); fx.fire(p.x, p.y, p.z, 0.5); },
  spectre: (fx, p) => { for (let i = 0; i < 5 * fx.scale; i++) fx.add('smoke', p.x, p.y, p.z, { vx: rnd(1), vy: rnd(1), vz: rnd(1), drag: 2, life: 0.7, s0: 0.2, s1: 0.8, a: 0.3, r: 0.5, gr: 0.56, b: 0.66, pr: 1 }); },
  flesh: (fx, p, d, s) => fx.blood(p, d ?? { x: 0, z: 0 }, 7 * s, 0.8 + s * 0.2)
};
SURFACE.brick = (fx, p, d, s) => { fx.sparks(p.x, p.y, p.z, 2, 3, d); cloud(fx, p, [0.3, 0.15, 0.11], s, 0.5); chips(fx, p, d, 'rock', 3, 2.6 * s, 0.055 * s, 0x8a4433); fx.mark(p, 'hole', 0.26 * s, [0.05, 0.022, 0.016]); };
SURFACE.ash = (fx, p, d, s) => { cloud(fx, p, [0.15, 0.145, 0.145], s, 0.55); fx.mark(p, 'hole', 0.26 * s, [0.02, 0.02, 0.02]); };
SURFACE.asphalt = SURFACE.concrete; SURFACE.tile = SURFACE.concrete;
// Chaque matière lance sa projection en même temps que ses éclats.
for (const [k, f] of Object.entries(SURFACE)) if (k !== 'flesh' && k !== 'spectre') SURFACE[k] = (fx, p, d, s) => { f(fx, p, d, s); jet(fx, k, p, d, s); coat(fx, p, d, s, k); };
// Sol dominant de chaque carte.
export const GROUND = { M001: 'asphalt', M002: 'tile', M003: 'tile', M004: 'asphalt', M005: 'concrete', M006: 'concrete', M007: 'earth', M008: 'concrete', M009: 'water', M010: 'metal', M011: 'concrete', M012: 'tile', M013: 'metal', M014: 'concrete', M015: 'earth', M016: 'earth', M017: 'earth', M018: 'snow', M019: 'sand', M020: 'concrete' };
// Matière d'un infecté, d'après ses mots-clés et son nom ; la chair par défaut.
const BODY = [[/machine|drone|robot|turret|robo|servo|mech/i, 'machine'], [/magma|lave|cinder|ember|burn/i, 'magma'], [/givre|frost|\bice\b|frozen|cryo/i, 'ice'], [/squelette|skelet|bone|grave/i, 'bone'], [/spectr|ghost|shade|wraith|phantom/i, 'spectre'], [/bark|root|wood|racine/i, 'wood']];
export function bodyOf(foe) { if (!foe) return 'flesh'; if (foe.decoy) return 'spectre'; // copie d'un Clone : rien ne saigne, une fumée pâle
 if (foe.matter) return SURFACE[foe.matter] ? foe.matter : 'flesh'; const text = [foe.name, ...(foe.tags ?? [])].join(' '); return BODY.find(([r]) => r.test(text))?.[1] ?? 'flesh'; }
const PROP = [[/brique|brick|cheminee|chimney/, 'brick'], [/verre|verriere|glass|vitre/, 'glass'], [/bois|caisse|crate|chest|tree|arbre/, 'wood'], [/givre|glace|ice/, 'ice'], [/sac|sand/, 'sand'], [/stone|tomb|mausol|bell/, 'concrete']];
export const propMatter = prop => PROP.find(([r]) => r.test(String(prop?.kind).toLowerCase()))?.[1] ?? 'metal';
