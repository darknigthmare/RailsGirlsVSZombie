// Impacts par matière. Chaque surface répond avec sa couleur, son éclat et sa trace.
const rnd = a => (Math.random() - 0.5) * 2 * a;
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
SURFACE.asphalt = SURFACE.concrete; SURFACE.tile = SURFACE.concrete;
// Sol dominant de chaque carte.
export const GROUND = { M001: 'asphalt', M002: 'tile', M003: 'tile', M004: 'asphalt', M005: 'concrete', M006: 'concrete', M007: 'earth', M008: 'concrete', M009: 'water', M010: 'metal', M011: 'concrete', M012: 'tile', M013: 'metal', M014: 'concrete', M015: 'earth', M016: 'earth', M017: 'earth', M018: 'snow', M019: 'sand', M020: 'concrete' };
// Matière d'un infecté, d'après ses mots-clés et son nom ; la chair par défaut.
const BODY = [[/machine|drone|robot|turret|robo|servo|mech/i, 'machine'], [/magma|lave|cinder|ember|burn/i, 'magma'], [/givre|frost|\bice\b|frozen|cryo/i, 'ice'], [/squelette|skelet|bone|grave/i, 'bone'], [/spectr|ghost|shade|wraith|phantom/i, 'spectre'], [/bark|root|wood|racine/i, 'wood']];
export function bodyOf(foe) { if (!foe) return 'flesh'; if (foe.decoy) return 'spectre'; // copie d'un Clone : rien ne saigne, une fumée pâle
 if (foe.matter) return SURFACE[foe.matter] ? foe.matter : 'flesh'; const text = [foe.name, ...(foe.tags ?? [])].join(' '); return BODY.find(([r]) => r.test(text))?.[1] ?? 'flesh'; }
const PROP = [[/verre|verriere|glass|vitre/, 'glass'], [/bois|caisse|crate|chest|tree|arbre/, 'wood'], [/givre|glace|ice/, 'ice'], [/sac|sand/, 'sand'], [/stone|tomb|mausol|bell/, 'concrete']];
export const propMatter = prop => PROP.find(([r]) => r.test(String(prop?.kind).toLowerCase()))?.[1] ?? 'metal';
