// Armes secondaires automatiques (page 03) : 25 % des dégâts nominaux, une consigne chacune, un budget d'énergie de 100 points.
// config.secondaries = [{ weapon: 'W013', order: 'Guardian' }]. En partie : setOrder(s, index, consigne), ou input.order = { index, order }.
// Événements : 'secondaryFire' { index, weapon, kind, element, color, end, from, hit, ... champs de FIRE }, 'order' { index, order }, 'intercept'.
// config.support = null, 'repair', 'cooling' ou 'shield' (D64) : s.support donne celui qui est monté, après contrôle du budget. Événements : 'heal' { target, value, support }, 'shield' { target, points }.
// s.secondaries[i] : { weapon, order, w (fiche), target, x, y, z (support, pour le rendu), yaw, cooldown }.
import { norm } from './core.js';
import { FIRE, weaponStats } from './weapons.js';
import { every, shield, weakest } from './cards/tools.js';
import { closest, isElite, middle, near } from './weapons/tools.js';

export const ORDERS = { Focus: 'Ma cible', Guardian: 'Près des générateurs', Crowd: 'Les groupes', Elite: 'Les élites et les boss', Interceptor: 'Projectiles et volants',
  Manual: 'Suit mon réticule et ma gâchette' };
export const ENERGY = { main: 40, secondary: 20, support: 15, reserve: 5, total: 100 };
// Le support (D64) : un petit module posé derrière la tourelle, un seul par plateforme. Comme les secondaires, il faiblit quand l'alimentation est abîmée.
export const SUPPORTS = {
  repair: { id: 'repair', name: 'Bras de réparation', text: 'Rend 0,35 point par seconde au générateur le plus abîmé, sans jamais relever un générateur détruit.', energy: ENERGY.support },
  cooling: { id: 'cooling', name: 'Échangeur thermique', text: 'L’arme principale refroidit 10 % plus vite.', energy: ENERGY.support },
  shield: { id: 'shield', name: 'Bouclier d’appoint', text: 'Toutes les 15 s, la plateforme reçoit un bouclier de 6 points.', energy: ENERGY.support }
};
export const SUPPORT_TUNING = { repair: 0.35, cooling: 0.1, shield: { points: 6, every: 15 } };
const SUPPORT_EFFECTS = {
  repair: { on: { step(s, { dt }) {
    const g = s.rules.repair && weakest(s); if (!g || g.hp >= g.max) return; const before = g.hp; s.healGen(g, SUPPORT_TUNING.repair * powered(s) * dt);
    // Une seule annonce par seconde : le rendu et le son n'ont pas à suivre chaque pas.
    const k = s.supportState; k.sum += g.hp - before; if (every(s, 'support', 1, dt)) { s.emit('heal', { target: g, value: k.sum, support: true }); k.sum = 0; }
  } } },
  cooling: { stats: { cooling: s => SUPPORT_TUNING.cooling * powered(s) } },
  shield: { on: { dayStart(s) { s.supportState.wait = 3; }, bossStart(s) { s.supportState.wait = 3; }, step(s, { dt }) {
    const k = s.supportState, { points, every: seconds } = SUPPORT_TUNING.shield; if (!powered(s) || (k.wait -= dt) > 0) return; k.wait = seconds; if ((s.pilot.shield ?? 0) < points * powered(s)) shield(s, s.pilot, points * powered(s));
  } } }
};
// Monte le support demandé : inconnu, sans place dans le budget ou sur Cerberus, il est laissé au dépôt.
export function setupSupport(s) {
  const id = s.config.support; s.support = SUPPORTS[id] && energyBudget({ platform: s.platform, support: id }).supportAllowed ? id : null; s.supportState = { wait: 3, sum: 0 };
  s.fx.set('support', s.support ? [{ id: `support-${id}`, ...SUPPORT_EFFECTS[id] }] : []);
}
const LIGHT = ['T003', 'T004', 'T010', 'T012', 'T013', 'T016'];
export const secondarySlots = platform => (LIGHT.includes(platform) ? 1 : platform === 'T018' ? 3 : 2);

// Budget d'une configuration { platform, secondaries, support }. more : { secondaryEnergy } (−0,1 = −10 % par secondaire).
// mounts : nombre d'attaches imposé, pour rejouer une partie commencée sous l'ancienne règle de T006.
// → { total, main, secondary (coût d'une), secondaries (coût total), support, reserve, used, free, slots, allowed (nombre qui tient), supportAllowed, ok }
export function energyBudget(config = {}, more = {}) {
  const platform = config.platform ?? 'T001', total = ENERGY.total + (platform === 'T006' ? 30 : platform === 'T015' ? -15 : 0), slots = config.mounts ?? secondarySlots(platform), cost = Math.max(10,
    ENERGY.secondary * (1 + (more.secondaryEnergy ?? 0)));
  // Cerberus branche sa troisième secondaire sur la réserve et se passe de support.
  const reserve = platform === 'T018' ? 0 : ENERGY.reserve, supportAllowed = platform !== 'T018', support = config.support && supportAllowed ? ENERGY.support : 0, wanted = config.secondaries?.length ?? 0;
  const allowed = Math.max(0, Math.min(slots, Math.floor((total - ENERGY.main - reserve - support) / cost + 1e-9))), used = ENERGY.main + reserve + support + wanted * cost;
  return { total, main: ENERGY.main, secondary: cost, secondaries: wanted * cost, support, reserve, used, free: total - used, slots, allowed, supportAllowed,
    ok: used <= total && wanted <= slots && !(config.support && !supportAllowed) };
}

export function setupSecondaries(s, list = []) {
  const budget = energyBudget({ platform: s.platform, support: s.config.support, secondaries: list, mounts: s.config.mounts }, { secondaryEnergy: s.sum('secondaryEnergy') });
  s.wanted = list; s.energyBudget = budget; s.secondaries = list.slice(0, budget.allowed).map((o, i) => slot(typeof o === 'string' ? { weapon: o } : o, i, s));
}
function slot(o, i, s) { let w = weaponStats(o.weapon, null, s.day, s.config.arms); if (s.grand) w = s.grand.tune(w); const order = ORDERS[o.order] ? o.order : 'Focus'; if (w.magazine <= 2) w.interval += w.reload / w.magazine;
  return { cooldown: 0.3 * i, shots: 0, damage: 0, ...o, order, w: { ...w, damage: w.damage * 0.25 }, mem: {}, target: null, x: s.pilot.x, y: 1.9, z: s.pilot.z, yaw: 0 }; }
export function setOrder(s, index, order) { const o = s.secondaries[index]; if (!o || !ORDERS[order]) return false; o.order = order;
  if (s.wanted?.[index]) s.wanted = s.wanted.map((w, i) => (i === index ? { ...(typeof w === 'string' ? { weapon: w } : w), order } : w)); o.target = null; o.think = 0;
  s.emit('order', { index, order }); return true; }

const fair = (s, o) => f => f.hp > 0 && !f.untouchable && !f.aboard && !f.hidden && Math.hypot(f.x - o.x, f.z - o.z) < reach(o.w);
const reach = w => w.range ?? 42; // Le Grand Siège donne sa propre portée par `grand.tune`.
const best = (list, score) => list.reduce((a, f) => { const v = score(f); return !a || v > a.v ? { f, v } : a; }, null)?.f ?? null;
// Choix de la cible selon la consigne.
const PICK = {
  Focus(s, o, list) { const a = s.aimRay; if (!a) return closest(list, o.x, o.z); return best(list, f => { const m = middle(f), v = norm({ x: m.x - a.o.x, y: m.y - a.o.y, z: m.z - a.o.z });
    return v.x * a.d.x + v.y * a.d.y + v.z * a.d.z; }); },
  Guardian(s, o, list) { return best(list, f => -s.gens.reduce((n, g) => (g.hp > 0 ? Math.min(n, Math.hypot(g.x - f.x, g.z - f.z)) : n), 99)); },
  Crowd(s, o, list) { return best(list, f => near(s, f.x, f.z, 3.5).length - Math.hypot(f.x - o.x, f.z - o.z) * 0.01); },
  Elite(s, o, list) { return best(list, f => (isElite(f) ? 1e5 : 0) + f.max); },
  Interceptor(s, o, list) { const air = list.filter(f => (f.y ?? 0) > 1 && !f.lift); return air.length ? closest(air, o.x, o.z) : closest(list, o.x, o.z); },
  Manual() { return null; }
};
// Un tir ennemi à portée : l'intercepteur le détruit en vol.
function intercept(s, o, from) {
  const q = closest(s.shotsInFlight.filter(q => !q.dead && !q.watched && Math.hypot(q.x - from.x, q.z - from.z) < 26), from.x, from.z); if (!q) return false;
  o.cooldown = Math.max(0.25, o.w.interval) / rate(s); if (s.combatRandom() < 0.7) { q.dead = true; s.emit('intercept', { x: q.x, y: q.y, z: q.z, kind: q.kind }); } else q.watched = s.combatRandom() < 0.5;
  o.shots++; s.emit('secondaryFire', { index: s.secondaries.indexOf(o), weapon: o.weapon, kind: o.w.kind, element: o.w.element, color: o.w.color, end: { x: q.x, y: q.y, z: q.z }, from, hit: true,
    intercept: true }); return true;
}
// L'alimentation endommagée ralentit les secondaires, puis les coupe.
const powered = s => [0, 0.55, 0.8, 1][s.hull?.states.alimentation ?? 3];
const rate = s => Math.max(0, 1 + Math.min(1.5, s.sum('secondaryRate'))) * powered(s);

export function stepSecondaries(s, dt, input = {}) {
  if (input.aim) s.aimRay = input.aim; if (!s.secondaries.length) return; if (input.order) { setOrder(s, input.order.index, input.order.order); input.order = null; }
  const p = s.pilot, speed = rate(s), n = s.secondaries.length, c = Math.cos(p.yaw), q = Math.sin(p.yaw);
  // À trois, chacune baisse un peu : l'arme principale reste au-dessus de 60 % des dégâts.
  const power = (n > 2 ? 0.88 : 1) * (1 + s.sum('secondaryPower'));
  s.secondaries.forEach((o, i) => {
    const side = [-1.25, 1.25, 0][i] ?? 0, back = i === 2 ? 1.1 : 0.2; o.x = p.x + side * c + back * q; o.z = p.z - side * q + back * c; o.y = (p.y ?? 0) + (i === 2 ? 2.5 : 1.9);
    o.cooldown -= dt; const from = { x: o.x, y: o.y, z: o.z }; if (!speed || s.jam > 0) return;
    if ((o.think = (o.think ?? 0) - dt) <= 0 || !(o.target?.hp > 0) || o.target.untouchable) { o.think = 0.35; o.target = PICK[o.order](s, o, s.foes.filter(fair(s, o))); }
    const to = o.order === 'Manual' ? s.aimPoint : o.target && middle(o.target); if (to) o.yaw = Math.atan2(from.x - to.x, from.z - to.z);
    if (o.cooldown > 0) return; if (o.order === 'Interceptor' && intercept(s, o, from)) return;
    if (!to || (o.order === 'Manual' && !input.fire)) return void (o.cooldown = 0);
    o.cooldown = Math.max(o.cooldown, -dt) + o.w.interval / speed; const d = norm({ x: to.x - from.x, y: to.y - from.y, z: to.z - from.z });
    const shot = { power, source: 'secondary', extra: 0, from, target: o.order === 'Manual' ? null : o.target, mem: o.mem }, r = FIRE[o.w.kind](s, { o: from, d: s.scatter(d, o.w.spread) }, o.w, shot);
    o.shots++; s.emit('secondaryFire', { ...r, index: i, weapon: o.weapon, kind: o.w.kind, element: o.w.element, color: o.w.color, from });
  });
}
