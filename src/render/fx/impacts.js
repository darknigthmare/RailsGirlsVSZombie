// Impacts par matière. Chaque surface répond avec sa couleur, son éclat et sa trace.
import { G } from '../env.js';

const rnd = a => (Math.random() - 0.5) * 2 * a;
// Projections par matière : [genre, nombre, vitesse dans l'axe (m/s), ouverture, options]. L'axe monte du sol ou sort du mur. Lancées par la nappe de spray.js, en plus des éclats en volume.
// Une poussière freine vite (drag) : lancée à toutes les vitesses, elle dessine un cône plein, puis « g » la fait retomber en colonne.
const EARTHY = [0.2, 0.14, 0.09], GREY = [0.52, 0.5, 0.47], RED = [0.5, 0.17, 0.1], PALE = [0.72, 0.79, 0.9], DUNE = [0.6, 0.43, 0.26], ASHEN = [0.27, 0.26, 0.255], SEA = [0.72, 0.84, 0.9], TIMBER = [0.72, 0.47, 0.24];
const cone = (n, speed, open, color, size, a, o = {}) => ['mist', n, speed, open, { color, size, a, life: 1.25, g: 1.5, drag: 3.9, w: 0.35, ...o, size: size * 1.35, a: Math.min(1, a * 1.25) }], bits = (kind, n, speed, open, color, size, o = {}) => [kind, n, speed, open, { color, size: size * 1.25, a: 1, life: 1.2, drag: 0.5, ...o }];
export const JET = {
  water: [['drop', 18, 4.6, 0.3, { size: 0.05, color: SEA, a: 0.85, life: 1.1 }], ['drop', 9, 2.6, 0.9, { size: 0.032, color: SEA, a: 0.75, life: 0.8 }], ['sheet', 3, 3, 0.25, { size: 0.24, color: SEA, a: 0.55, life: 0.45, floor: -99 }], cone(2, 4, 0.3, SEA, 0.16, 0.26, { g: 0.6 })],
  wet: [['drop', 6, 2.6, 0.75, { size: 0.022, color: [0.42, 0.5, 0.55], a: 0.6, life: 0.7 }], ['sheet', 1, 2, 0.4, { size: 0.15, color: [0.42, 0.5, 0.55], a: 0.4, life: 0.3, floor: -99 }]],
  snow: [cone(7, 6.4, 0.42, PALE, 0.17, 0.62, { g: 0.8, life: 1.4 }), bits('grain', 8, 3.4, 0.5, PALE, 0.075, { drag: 1 }), bits('flake', 12, 2.8, 0.9, PALE, 0.042, { life: 1.9, drag: 2 })],
  sand: [cone(10, 6.6, 0.42, DUNE, 0.17, 0.78, { g: 2, life: 1.15 }), bits('grain', 24, 4.2, 0.55, [0.4, 0.27, 0.15], 0.045)],
  ash: [cone(4, 4, 0.55, ASHEN, 0.2, 0.55, { g: 0.2, life: 1.8, drag: 3.4 }), bits('flake', 16, 2.7, 1, ASHEN, 0.085, { life: 2.6, g: 0.55, drag: 1.7, w: 0.9 }), ['ember', 2, 2.4, 0.7, { size: 0.03, color: [2.6, 0.8, 0.14], a: 1, life: 1.6, w: 0.9 }]],
  concrete: [cone(10, 7.2, 0.27, GREY, 0.13, 0.58), cone(3, 2.4, 1, GREY, 0.2, 0.42, { g: 0.6 }), bits('chip', 7, 4.6, 0.55, GREY, 0.07)],
  brick: [cone(9, 6.6, 0.32, RED, 0.14, 0.7), bits('chip', 9, 4.4, 0.65, RED, 0.1), bits('grain', 8, 3.4, 0.7, [0.42, 0.2, 0.14], 0.035)],
  earth: [cone(7, 6.4, 0.34, EARTHY, 0.17, 0.72, { g: 2.6, life: 0.95 }), bits('chip', 14, 5.2, 0.42, [0.15, 0.1, 0.06], 0.1, { life: 1.4 }), bits('grain', 8, 4, 0.6, EARTHY, 0.045)],
  wood: [bits('splinter', 13, 4.8, 0.62, TIMBER, 0.3, { life: 1.5 }), bits('splinter', 7, 3.4, 0.9, [0.86, 0.66, 0.4], 0.16), cone(2, 3, 0.5, [0.45, 0.34, 0.22], 0.13, 0.36)],
  glass: [bits('shard', 14, 4.2, 0.8, [0.62, 0.82, 0.9], 0.12, { life: 1.5 }), bits('shard', 12, 5.4, 0.7, [0.85, 1.05, 1.1], 0.055, { life: 1.2 })],
  metal: [['spark', 17, 7.6, 0.75, { size: 0.03, color: [3.4, 1.75, 0.55], a: 1, life: 0.85 }], ['spark', 5, 3.4, 1, { size: 0.024, color: [4, 3, 1.8], a: 1, life: 0.4 }], cone(1, 1.6, 0.6, [0.3, 0.3, 0.31], 0.12, 0.3, { g: -0.3 })],
  pale: [bits('grain', 7, 2.4, 0.7, [0.46, 0.43, 0.4], 0.03), cone(2, 2.4, 0.5, [0.46, 0.42, 0.4], 0.14, 0.36, { life: 0.7 })], // violence réduite
  bone: [bits('chip', 8, 3.8, 0.7, [0.7, 0.63, 0.48], 0.065), bits('splinter', 4, 3.6, 0.7, [0.74, 0.68, 0.54], 0.13), cone(3, 3.6, 0.4, [0.5, 0.46, 0.38], 0.13, 0.42)],
  ice: [bits('shard', 12, 4.2, 0.7, [0.5, 0.78, 0.95], 0.13, { life: 1.4 }), cone(4, 4.4, 0.4, [0.6, 0.76, 0.88], 0.15, 0.45, { g: 0.7 })],
  magma: [['spark', 10, 4.6, 0.7, { size: 0.045, color: [3.6, 1.05, 0.16], a: 1, life: 1.1 }], cone(3, 3.4, 0.4, [0.1, 0.085, 0.08], 0.18, 0.6, { g: -0.2 })]
};
const LIKE = { asphalt: 'concrete', tile: 'concrete', armor: 'metal', machine: 'metal' };
// Axe d'un jet : le sol le renvoie vers le haut et un peu vers l'avant, un mur dans sa normale (p.n), un objet vers le tireur.
export function axis(p, d, low) { const [x, y, z] = low ? [(d?.x ?? 0) * 0.28, 1, (d?.z ?? 0) * 0.28] : p.n ? [p.n.x + (d?.x ?? 0) * 0.2, 0.42, p.n.z + (d?.z ?? 0) * 0.2] : d ? [-d.x, 0.55, -d.z] : [0, 1, 0], l = Math.hypot(x, y, z) || 1; return [x / l, y / l, z / l]; }
// d : direction du tir. force : 1 pour une balle ordinaire. Un tir soutenu au même endroit ne s'empile pas : la densité baisse, le viseur reste lisible. Au loin (fx.eye : la caméra) le geste s'élargit un peu : une façade à 20 m répond aussi lisiblement que le sol à 8 m.
export function jet(fx, name, p, d, force = 1, pr = 1) {
  const list = JET[name] ?? JET[LIKE[name]]; if (!list || !fx.spray) return 0; const floor = fx.floor(p.x, p.z, p.y), low = p.y - floor < 0.25, A = axis(p, d, low), push = 0.45 + 0.55 * Math.min(2, force), load = 1 / (1 + (fx.dusty ?? 0) * 0.34), e = fx.eye, reach = e ? 1 + Math.min(1.3, Math.max(0, Math.hypot(p.x - e.x, p.y - e.y, p.z - e.z) - 7) * 0.045) : 1; let sent = 0; fx.dusty = (fx.dusty ?? 0) + force;
  for (const [kind, n, speed, open, o] of list) for (let k = n * Math.min(1.8, 0.35 + force * 0.65) * fx.busy * load; k > 0; k--) {
    if (Math.random() > k) break; const soft = kind === 'mist' || kind === 'sheet', v = speed * push * reach * (soft ? 0.12 + Math.random() * 0.88 : 0.4 + Math.random() * 0.6), a = Math.random() * 6.28, s = v * open * Math.sqrt(Math.random()), h = (Math.random() * 2 - 1) * s * 0.6 * (low ? 0.3 : 1);
    if (fx.spray.emit(kind, p.x + A[0] * 0.03, p.y + 0.02, p.z + A[2] * 0.03, A[0] * v + Math.cos(a) * s, A[1] * v + h, A[2] * v + Math.sin(a) * s, { floor, pr, ...o, life: o.life * (0.75 + Math.random() * 0.5), size: o.size * (soft ? 0.7 + Math.random() * 0.6 : 0.55 + Math.random() ** 2 * 1.1) })) sent++;
  }
  return sent;
}
// Ce qui couvre le sol en ce moment part avec le reste : neige, cendre, sable, eau de pluie.
export function coat(fx, p, d, force = 1, matter = '', pr = 1) {
  if (p.y - fx.floor(p.x, p.z, p.y) > 0.3 || fx.sheltered(p.x, p.y, p.z)) return; const u = k => G[k]?.value ?? 0; if (u('uSnow') > 0.25 && matter !== 'snow') jet(fx, 'snow', p, d, force * 0.8, pr); else if (u('uAsh') > 0.25 && matter !== 'ash') jet(fx, 'ash', p, d, force * 0.8, pr); else if (u('uSand') > 0.25 && matter !== 'sand') jet(fx, 'sand', p, d, force * 0.8, pr); if (u('uWet') > 0.35 && matter !== 'water' && matter !== 'snow') jet(fx, 'wet', p, d, force * (0.5 + u('uWet') * 0.6), pr);
}
const chips = (fx, p, d, kind, n, v, s, color) => fx.debris.burst(kind, p.x, p.y + 0.02, p.z, n, v, s, color, p.n ? { x: p.n.x * 0.7, z: p.n.z * 0.7 } : d ? { x: -d.x * 0.5, z: -d.z * 0.5 } : null, fx.floor(p.x, p.z, p.y));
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
SURFACE.none = () => {}; // une cible : ses propres effets répondent, aucun éclat de décor
// Sol dominant de chaque carte.
export const GROUND = { M001: 'asphalt', M002: 'tile', M003: 'tile', M004: 'asphalt', M005: 'concrete', M006: 'concrete', M007: 'earth', M008: 'concrete', M009: 'water', M010: 'metal', M011: 'concrete', M012: 'tile', M013: 'metal', M014: 'concrete', M015: 'earth', M016: 'earth', M017: 'earth', M018: 'snow', M019: 'sand', M020: 'concrete' };
// Matière d'un infecté, d'après ses mots-clés et son nom ; la chair par défaut.
const BODY = [[/machine|drone|robot|turret|robo|servo|mech/i, 'machine'], [/magma|lave|cinder|ember|burn/i, 'magma'], [/givre|frost|\bice\b|frozen|cryo/i, 'ice'], [/squelette|skelet|bone|grave/i, 'bone'], [/spectr|ghost|shade|wraith|phantom/i, 'spectre'], [/bark|root|wood|racine/i, 'wood']];
export function bodyOf(foe) { if (!foe) return 'flesh'; if (foe.decoy) return 'spectre'; // copie d'un Clone : rien ne saigne, une fumée pâle
 if (foe.matter) return SURFACE[foe.matter] ? foe.matter : 'flesh'; const text = [foe.name, ...(foe.tags ?? [])].join(' '); return BODY.find(([r]) => r.test(text))?.[1] ?? 'flesh'; }
const PROP = [[/brique|brick|cheminee|chimney/, 'brick'], [/verre|verriere|glass|vitre/, 'glass'], [/bois|caisse|crate|chest|tree|arbre/, 'wood'], [/givre|glace|ice/, 'ice'], [/sac|sand/, 'sand'], [/stone|tomb|mausol|bell/, 'concrete']];
export const propMatter = prop => PROP.find(([r]) => r.test(String(prop?.kind).toLowerCase()))?.[1] ?? 'metal';
