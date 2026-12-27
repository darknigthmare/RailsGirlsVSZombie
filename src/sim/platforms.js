// Les 20 plateformes : capacité et contrepartie réelles, blindage, modules endommageables, livrées. La vitesse et les textes viennent de la bible.
// s.hull : { moteur, alimentation, support, blindage } de 0 à 100, states[module] : 3 intact, 2 dégradé, 1 critique, 0 hors service, plus l'état propre à la plateforme :
//   volt 0..100 (Thunder), anchored (Avalanche), invisible s (Phantom), jump { t, seconds, height } (Valkyrie), breached (Reactor), profile (Omega).
// input.swap (Twin Reaper), input.dash (Valkyrie : saut ; Phantom : esquive). config : { secondWeapon, secondEvolution, profile, livery }.
// Événements : 'module' { module, state, before }, 'swap' { weapon, stowed }, 'dash' { kind, dir, seconds }, 'land', 'cloak' { seconds }, 'breach' { x, z, r }, 'blocked' { x, y, z, kind },
//   'discharge', 'anchor' { on }, 'ram' { foe }, 'profile' { profile }.
import { bible, clamp, dist } from './core.js';
import { weaponStats, weaponEffects } from './weapons.js';
import { setupSecondaries } from './secondaries.js';
import { blast, chain, closest, interceptAt, lay, middle, near } from './weapons/tools.js';

export const MODULES = ['moteur', 'alimentation', 'support', 'blindage'];
export const MODULE_STATES = ['hors service', 'critique', 'dégradé', 'intact'];
const stateOf = v => (v <= 0 ? 0 : v <= 33 ? 1 : v <= 66 ? 2 : 3);
const at = (s, k) => s.hull?.states[k] ?? 3;
const fresh = () => ({ moteur: 100, alimentation: 100, support: 100, blindage: 100, states: { moteur: 3, alimentation: 3, support: 3, blindage: 3 }, safe: 0 });
function setModule(s, k, value) { const h = s.hull; h[k] = clamp(value, 0, 100); const state = stateOf(h[k]), before = h.states[k]; if (state === before) return; h.states[k] = state;
  s.emit('module', { module: k, state, before }); s.fx.run('module', { module: k, state }); }
export function damageModule(s, k, value) { s.hull ??= fresh(); setModule(s, k, s.hull[k] - value / (1 + s.sum('moduleHp'))); }
export function repairModules(s, value = 100, most = 100) { s.hull ??= fresh(); for (const k of MODULES) if (s.hull[k] < most) setModule(s, k, Math.min(most, s.hull[k] + value)); }

// Commun à toutes : les coups abîment le blindage et un module, les modules abîmés pèsent, puis se réparent en partie après 8 s de répit.
// Deux moitiés : l'entretien passe avant l'effet propre de la plateforme, les dégâts après (une esquive ne casse rien).
const UPKEEP = { id: 'HULL-entretien', on: {
  setup(s) { s.hull = fresh(); }, dayEnd(s) { repairModules(s); },
  dayStart(s) { const h = s.hull ?? fresh(); s.hull = { ...fresh(), ...Object.fromEntries(MODULES.map(k => [k, h[k]])), states: h.states }; s.drones = s.drones.filter(d => d.owner !== 'T014');
    if (s.wanted) setupSecondaries(s, s.wanted); },
  step(s, { dt }) { const h = s.hull ??= fresh(), own = s.sum('moduleRepair'); h.safe += dt; if (h.safe > 8 || own > 0) repairModules(s, dt * ((h.safe > 8 ? 2.5 : 0) + own), 66); }
} };
const HULL = { id: 'HULL',
  stats: {
    railSpeed: s => [-0.75, -0.35, -0.15, 0][at(s, 'moteur')], spread: s => [1.2, 0.6, 0.25, 0][at(s, 'support')],
    pilotDamage: s => [0.2, 0.1, 0.05, 0][at(s, 'blindage')]
  },
  on: {
    pilotHit(s, c) { if (!(c.value > 0)) return; const h = s.hull ??= fresh(), other = MODULES[Math.floor(s.combatRandom() * 3)]; h.safe = 0; damageModule(s, 'blindage', c.value * 0.6);
      damageModule(s, other, c.value * 0.5); }
  } };

// Indice de défense → dégâts reçus ; 60, celui du Rail Defender, est le zéro. Mobilité → accélération.
const armor = p => ({ id: p.id + '-corps', stats: { pilotDamage: -(p.stats[1] - 60) * 0.005, railAccel: (p.stats[0] - 75) * 0.006, railBrake: (p.stats[0] - 75) * 0.004 } });
const moving = s => Math.abs(s.pilot.v) > 2.5;
const enemyNear = (s, range) => near(s, s.pilot.x, s.pilot.z, range);
const front = (s, x, z) => { const a = s.pilot.yaw, dx = x - s.pilot.x, dz = z - s.pilot.z, l = Math.hypot(dx, dz) || 1; return (-Math.sin(a) * dx - Math.cos(a) * dz) / l; };

// Huit mètres de rail, quatre de chaque côté, et ce qui se trouve devant.
const covered = (s, o) => { const a = s.pilot.yaw, dx = o.x - s.pilot.x, dz = o.z - s.pilot.z; return Math.abs(dx * Math.cos(a) - dz * Math.sin(a)) <= 4 && Math.hypot(dx, dz) < 16; };

// --- T005 : deux armes principales, une seule chaleur --------------------------------------------
function stow(s) {
  const weapon = s.config.secondWeapon ?? ((s.swapped ? s.stowed?.weapon : s.weapon) === 'W009' ? 'W001' : 'W009'), evolution = s.config.secondEvolution ?? null;
    if (s.stowed?.asked === weapon + evolution) return s.stowed;
  const base = s.fit(weaponStats(weapon, evolution, s.day, s.config.arms)); return s.stowed = { asked: weapon + evolution, weapon, evolution, base, gun: {
    ammo: Math.max(1, Math.round(base.magazine * (1 + s.sum('magazine')))), heat: 0, reload: 0, reloadFull: 0, cooldown: 0, locked: false, spin: 0, firing: 0 } };
}
export function swapWeapon(s) {
  const o = stow(s), g = s.gun, back = { weapon: s.weapon, evolution: s.evolution, base: s.base, gun: g };
    Object.assign(o.gun, { heat: g.heat, locked: g.locked, cooldown: s.sum('swapTime') < 0 ? 0 : 0.3, firing: 0 }); g.lance = null;
  s.weapon = o.weapon; s.evolution = o.evolution; s.base = o.base; s.gun = o.gun; Object.assign(o, back); s.fx.set('weapon', weaponEffects(s.weapon, s.evolution)); s.swapped = !s.swapped;
  s.emit('swap', { weapon: s.weapon, stowed: o.weapon }); s.fx.run('swap', { weapon: s.weapon });
}
const TWIN = {
  dayStart(s) { s.swapped = false; s.stowed = null; stow(s); }, bossStart(s) { stow(s); s.stowed.gun.ammo = s.stowed.base.magazine; },
  dayEnd(s) { if (s.swapped) swapWeapon(s); },
  step(s, { dt, input }) {
    const o = stow(s), g = o.gun; s.swapWait = Math.max(0, (s.swapWait ?? 0) - dt); if (input.swap && !s.swapWait) { input.swap = false; s.swapWait = 0.35; return swapWeapon(s); }
    // L'arme rangée se recharge seule, au rythme de sa propre recharge.
    if (g.ammo < o.base.magazine && (g.stow = (g.stow ?? 0) + dt) >= o.base.reload * 1.5) { g.ammo = Math.max(1, Math.round(o.base.magazine * (1 + s.sum('magazine')))); g.reload = g.stow = 0;
      s.emit('stowedReady', { weapon: o.weapon }); }
  }
};
// --- T020 : un profil par journée ------------------------------------------------------------------
export const PROFILES = {
  Assaut: { stats: { fireRate: 0.12, cooling: 0.1 } }, Rempart: { stats: { pilotDamage: -0.25, genDamage: -0.12 } },
  Vitesse: { stats: { railSpeed: 0.3, evade: 0.15 } }, Soutien: { stats: { secondaryRate: 0.35, repairPrice: -0.1 } }
};
// name nul : à tour de rôle. L'annonce part au début de la journée, quand le profil s'applique.
export function setProfile(s, name) { if (s.platform !== 'T020' || (name !== null && !PROFILES[name]) || !s.canBuild) return false; s.config.profile = name; return true; }
// Profil de la prochaine journée : celui qu'on a choisi, sinon le suivant dans la liste.
export const nextProfile = (s, day) => s.config.profile ?? Object.keys(PROFILES)[(day - 1) % 4];
const omega = key => s => (s.rules.normalized ? 0 : PROFILES[s.hull?.profile]?.stats[key] ?? 0);

function dash(s, input, kind, length, wait, seconds) {
  const h = s.hull; if (!input.dash || h.dashWait > 0) return 0; input.dash = false; const dir = Math.sign(input.move || s.pilot.v || 1); h.dashWait = wait;
  h.glide = { dir, left: length, speed: length / seconds }; s.emit('dash', { kind, dir, seconds, length }); return dir;
}
// Le bond avance réellement sur la voie, à vitesse constante, et passe outre un rail bloqué ou coupé.
function glide(s, dt) { const g = s.hull.glide; if (!g) return; const t = s.track, go = Math.min(g.left, g.speed * dt); g.left -= go; s.pilot.u += g.dir * go; if (t.loop) { const l = t.max - t.min;
  s.pilot.u = t.min + (((s.pilot.u - t.min) % l) + l) % l; } else s.pilot.u = clamp(s.pilot.u, t.min, t.max); s.place(); if (g.left <= 0) { s.hull.glide = null; s.emit('land'); } }

// Capacité et contrepartie de chaque plateforme. L'indice de défense s'ajoute à part.
const OWN = {
  T002: { on: { step(s) { for (const o of s.shotsInFlight) if (!o.dead && o.t > 0.75 && Math.hypot(o.x - s.pilot.x, o.z - s.pilot.z) < 3.2 && front(s, o.x0, o.z0) > 0.5) { o.dead = true;
    s.emit('blocked', { x: o.x, y: o.y, z: o.z, kind: o.kind }); } } } },
  T003: { stats: { noGrip: s => (moving(s) ? 1 : 0) }, on: { step(s) { if (!moving(s)) return; for (const f of enemyNear(s, 1.4)) if (!(f.rammed > s.time)) { f.rammed = s.time + 0.8;
    s.emit('ram', { foe: f }); s.hurt(f, 60 + Math.abs(s.pilot.v) * 9, { source: 'éperon' }); } } } },
  T004: { stats: { spread: s => (s.precise ? -0.7 : 0), foeSpeed: (s, c) => (s.pilot.still > 0.4 && c?.foe && dist(c.foe, s.pilot) < 26 ? -0.15 : 0) } },
  T005: { on: TWIN },
  // Son cœur surchargé encaisse mal : le blindage s'use deux fois plus vite, et s'il cède, le réacteur saute.
  T006: { on: { pilotHit(s, c) { if (c.value > 0) damageModule(s, 'blindage', c.value * 0.7); }, module(s, c) {
    if (c.module !== 'blindage' || c.state !== 0 || s.hull.breached) return; s.hull.breached = true; const p = s.pilot; s.emit('breach', { x: p.x, z: p.z, r: 10 });
    blast(s, { x: p.x, z: p.z - 1, r: 10, damage: 450, kind: 'réacteur', element: 'Plasma', knock: 5 }); for (const g of s.gens) if (dist(g, p) < 10) s.hurtGen(g, 40, { reactor: true });
      damageModule(s, 'alimentation', 60);
    p.hp = Math.max(0, p.hp - 15); s.emit('pilotHit', { value: 15 }); if (!p.hp && !s.fx.run('pilotDown', { saved: false }).saved) s.lose('pilote');
  } } },
  T007: { stats: { cooling: -0.15 }, on: { step(s) { const h = s.hull, p = s.pilot; if (p.travelled - (h.trail ?? 0) < 1.5) return; h.trail = p.travelled; const a = p.yaw;
    lay(s, { kind: 'railFire', x: p.x - Math.sin(a) * 1.4, z: p.z - Math.cos(a) * 1.4, r: 1.7, life: 4, dps: 50, element: 'Feu' }, 12); } } },
  T008: { on: { step(s, { dt }) {
    const h = s.hull, p = s.pilot; h.volt = clamp((h.volt ?? 0) + Math.abs(p.v) * dt * 4 - (p.still > 0.3 ? 70 * dt : 0), 0, 100); if (h.volt < 100) return;
      const f = closest(enemyNear(s, 30), p.x, p.z); if (!f) return;
    h.volt = 0; const from = { x: p.x, y: p.y + 2.2, z: p.z }; s.emit('discharge', from); chain(s, from, f, { damage: 170, jumps: 4, range: 8, fall: 0.85, source: 'plateforme', kind: 'tonnerre' });
  } } },
  T009: { stats: { damage: (s, c) => (c?.distance > 26 && c.source === 'main' && !c.area ? -0.25 : 0) }, on: { step(s, { dt }) { const h = s.hull; if ((h.frost = (h.frost ?? 0) - dt) > 0) return;
    h.frost = 0.3; for (const f of enemyNear(s, 4)) { s.slow(f, 0.6, 0.6); s.element(f, 'Glace', { source: 'plateforme' }); } } } },
  T010: { stats: { spread: -0.35, shotSpeed: 0.5, damage: (s, c) => (c?.distance > 20 && (c.source === 'main' || c.source === 'ricochet') ? 0.15 : 0) }, on: { shot(s, c) { const d = c.aim.d;
    if (front(s, s.pilot.x + d.x, s.pilot.z + d.z) < 0.77) { c.power *= 0.6; s.hull.narrow = 0.3; } }, step(s, { dt }) { s.hull.narrow = Math.max(0, (s.hull.narrow ?? 0) - dt); } } },
  T011: { stats: { fireRate: s => (s.hull?.anchored && (s.base.family === 'Lanceurs' || ['cloche', 'roquette'].includes(s.base.style)) ? 0.4 : 0), spread: s => (s.hull?.anchored ? -0.4 : 0),
    pilotDamage: s => (s.hull?.anchored ? -0.1 : 0) }, on: { step(s, { dt, input }) {
    const h = s.hull; if (!h.anchored) { if (s.pilot.still > 1) { h.anchored = true; h.free = 0; s.emit('anchor', { on: true }); } return; }
    // Il faut tenir la direction 0,8 s pour lever l'ancre.
    s.railJam = Math.max(s.railJam ?? 0, dt * 2); h.free = input.move ? h.free + dt : 0; if (h.free > 0.8) { h.anchored = false; s.railJam = 0; s.pilot.still = 0; s.emit('anchor', { on: false }); }
  } } },
  T012: { stats: { evade: s => (s.hull?.glide ? 1 : 0), noGrip: s => (s.hull?.glide ? 1 : 0) }, on: { step(s, { dt, input }) {
    const h = s.hull; h.dashWait = Math.max(0, (h.dashWait ?? 0) - dt); if (!h.dashWait && s.railJam > 0.1 && input.move) input.dash = true;
    if (dash(s, input, 'saut', 7, 4, 0.7)) { s.railJam = 0; h.jump = { t: 0, seconds: 0.7, height: 2.2 }; } if (h.glide) s.railJam = 0; glide(s, dt);
      if (h.jump && (h.jump.t += dt) >= h.jump.seconds) h.jump = null;
  }, pilotHit(s, c) { if (s.hull?.glide) c.value = 0; } } },
  T013: { on: { step(s, { dt }) { const g = closest(s.gens.filter(g => g.hp > 0 && g.hp < g.max), s.pilot.x, s.pilot.z); s.hull.patient = g && dist(g, s.pilot) < 10.5 ? g.uid : null;
    if (s.hull.patient) s.healGen(g, dt); } } },
  T014: { stats: { damage: (s, c) => (c?.source === 'main' || c?.source === 'ricochet' ? -0.08 : 0) }, on: { step(s, { dt }) {
    const p = s.pilot; let d = s.drones.find(o => o.owner === 'T014'); if (!d) s.drones.push(d = { id: 'T014', kind: 'drone', owner: 'T014', x: p.x, y: 3.2, z: p.z, cooldown: 0, t: 0 });
    d.t += dt; const f = closest(enemyNear(s, 34), p.x, p.z), gx = p.x + Math.sin(d.t * 0.9) * 3, gz = p.z - 2.5 + Math.cos(d.t * 0.7); d.x += (gx - d.x) * Math.min(1, dt * 3);
      d.z += (gz - d.z) * Math.min(1, dt * 3); d.y = (p.y ?? 0) + 3.1 + Math.sin(d.t * 2) * 0.25;
    if ((d.cooldown -= dt) > 0 || !f) return; d.cooldown = 0.45; const a = { x: d.x, y: d.y, z: d.z }, b = middle(f); d.yaw = Math.atan2(a.x - b.x, a.z - b.z);
      s.emit('droneFire', { drone: d, from: a, end: b }); s.damage(f, 'torso', 1, b, { x: b.x - a.x, y: 0, z: b.z - a.z }, 12, { damage: 32, source: 'drone' });
  } } },
  T015: { stats: { credits: 0.2 } },
  T016: { stats: { evade: s => (s.hull?.invisible > 0 ? 1 : 0), noGrip: s => (s.hull?.invisible > 0 ? 1 : 0) }, on: { step(s, { dt, input }) {
    const h = s.hull; h.dashWait = Math.max(0, (h.dashWait ?? 0) - dt); h.invisible = Math.max(0, (h.invisible ?? 0) - dt); if (dash(s, input, 'esquive', 4, 5, 0.25)) { h.invisible = 3;
      s.emit('cloak', { seconds: 3 }); } glide(s, dt);
  }, pilotHit(s, c) { if (s.hull?.invisible > 0) c.value = 0; } } },
  T017: { stats: { genDamage: (s, c) => (c?.gen && covered(s, c.gen) ? -0.35 : 0) }, on: { step(s) { for (const o of s.shotsInFlight) if (!o.dead && o.t > 0.6 && covered(s, o) && dist(o,
    s.pilot) < 8) interceptAt(s, o.x, o.y, o.z, 0.3); } } },
  // Cerberus : ses trois secondaires et l'absence de support sont dans energyBudget ; en contrepartie, sa tourelle tourne moins juste.
  T018: { stats: { spread: 0.15 } },
  T019: { on: { pilotHit(s, c) { if (c.from?.hostile || c.from?.zone) c.value = 0; }, step(s) { s.hull.submerged = true; } } },
  T020: { stats: Object.fromEntries(['fireRate', 'cooling', 'pilotDamage', 'genDamage', 'railSpeed', 'evade', 'secondaryRate', 'repairPrice'].map(k => [k, omega(k)])), on: { dayStart(s) {
    const h = s.hull; h.profile = nextProfile(s, s.day); s.emit('profile', { profile: h.profile });
    }, bossStart(s) { s.hull.profile ??= s.config.profile ?? 'Assaut'; } } }
};

// Livrées : cosmétique pure. base, trim (liseré), glow (lumière), pattern pour le rendu.
export const LIVERIES = [
  { id: 'LIV01', name: 'Militaire', base: 0x4b5338, trim: 0x23271c, glow: 0xffb050, pattern: 'camouflage' }, { id: 'LIV02', name: 'Kawaii', base: 0xffa8cf, trim: 0xffffff, glow: 0xff5fb0, pattern: 'cœurs' },
  { id: 'LIV03', name: 'Gothique', base: 0x17141b, trim: 0x8c1f35, glow: 0xff3050, pattern: 'dentelle' }, { id: 'LIV04', name: 'Cyber', base: 0x1b2430, trim: 0x2fe0e8, glow: 0x40f0ff, pattern: 'circuits' },
  { id: 'LIV05', name: 'Rétro', base: 0xc7502c, trim: 0xf2deb0, glow: 0xffd080, pattern: 'bandes' }, { id: 'LIV06', name: 'Bunny', base: 0xf4f0ee, trim: 0x15151a, glow: 0xff80a8, pattern: 'oreilles' },
  { id: 'LIV07', name: 'Maid', base: 0x202430, trim: 0xffffff, glow: 0xffe8f4, pattern: 'volants' }, { id: 'LIV08', name: 'Été', base: 0x1fa8b8, trim: 0xffe070, glow: 0xffc040, pattern: 'vagues' },
  { id: 'LIV09', name: 'Prestige', base: 0x101010, trim: 0xd8ac48, glow: 0xffe090, pattern: 'guilloché' }, { id: 'LIV10', name: 'Récupération', base: 0x7a4a30, trim: 0x8f979b, glow: 0xffa040,
    pattern: 'rouille' }
];
// zoom : grossissement du tir précis (1,4 d'ordinaire) ; steady : visée stabilisée ; fov : champ étroit, en fraction.
// fit : ce que la plateforme change à l'arme montée. Longshot : portée, distance de pleine puissance et durée de vol +50 %.
const longer = w => ({ ...w, ...(w.range && { range: w.range * 1.5 }), ...(w.reach && { reach: w.reach * 1.5 }), ...(w.falloff && { falloff: [w.falloff[0] * 1.5, w.falloff[1] * 1.5, w.falloff[2]] }) });
const VIEW = { T004: { steady: true }, T010: { zoom: 2.1, fov: 0.85, fit: longer } };
export const PLATFORMS = Object.fromEntries(Object.values(bible.platforms).map(p => [p.id, { ...p, zoom: 1.4, ...VIEW[p.id], effects: [UPKEEP, armor(p), { id: p.id, ...OWN[p.id] }, HULL] }]));
