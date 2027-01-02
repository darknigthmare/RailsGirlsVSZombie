// Outils partagés par les cartes, les héroïnes, les duos, les drones et la boutique.
// État propre à la construction : s.k (compteurs), s.k.day (remis à zéro chaque matin), s.k.seen (menaces déjà croisées).
//
// Événements émis par la construction de partie, pour le rendu et le son :
//   burst { x, z, r, element, kind }      explosion ou onde courte        arc { kind, a, b }          éclair, éclat ou lien entre deux points {x,y,z}
//   shield { target, points }  shieldDown { target }                      heal { target, value }      générateur ou pilote
//   freeze { foe, seconds }    ignite { foe }    mark { foe, kind, seconds }    interrupt { foe }      reveal { seconds }
//   slowmo { seconds, scale }  lightning { x, z }  rain { seconds, element }     cone { x, z, yaw, length, angle, element }
//   line { a, b, width, element }          tir ou passage le long d'une ligne     wall { x, z, yaw, width, seconds, element }
//   dash { from, to }  flight { seconds }  swap { weapon }  stowedReady { weapon }  incoming { id, x, z, seconds }
//   drone { drone, act: 'in' | 'out' | 'shoot' | 'heal' | 'collect', a?, b?, target? }     tool { name, hero, x, z, foe }   défense personnelle
//   revive { gen }  upgrade { gen }  sell { gen }  fusion { id }  lock { id, locked }  jackpot { credits }  surge { charge }  armor { id }
import { clamp, norm } from '../core.js';

export const K = s => (s.k ??= { day: {}, seen: new Set() });
export const seen = (s, key) => K(s).seen.has(key);
// Ce que le mode permet. Une carte, une technologie ou un ravitaillement qui n'y changerait rien n'est jamais proposé (D213).
export const charging = s => s.sum('launchEarly') > -1e6 && s.charge < s.rules.chargeTarget; // la charge mène à un tir, et il en manque encore
export const mending = s => s.rules.repair !== false && s.gens.length > 0;                     // les générateurs peuvent être soignés
export const daily = s => !s.rush;                                                             // des journées de combat, payées et closes par un bilan
export const superable = s => s.sum('launchEarly') > -1e6 || s.rules.superCharge > 0 || s.superIn > 0;
export const rewarded = s => s.mode.id !== 'MODE008';                                         // la partie rapporte des ressources
// Vrai les n premières fois de la journée.
export function once(s, id, n = 1) { const d = K(s).day; if ((d[id] ?? 0) >= n) return false; d[id] = (d[id] ?? 0) + 1; return true; }
// Minuterie : vrai une fois toutes les `seconds`.
export function every(s, id, seconds, dt) { const k = K(s); k[id] = (k[id] ?? 0) + dt; if (k[id] < seconds) return false; k[id] -= seconds; return true; }
export const roll = (s, chance) => s.combatRandom() < chance;
// Une procédure déclenchée par un coup n'en déclenche pas une autre.
export function proc(s, run) { const k = K(s); if (k.busy) return; k.busy = true; try { run(); } finally { k.busy = false; } }

export const elite = f => !!f.tags?.includes('Élites');
export const mutant = f => !!f.mutation || !!f.tags?.includes('Mutants');
export const flyer = f => (f.y ?? 0) > 1 || !!f.flying || ['Z034', 'Z035'].includes(f.id);
export const moving = s => Math.abs(s.pilot.v) > 0.5;
export const isMain = c => c?.source === 'main' || c?.source === 'ricochet';
export const isSecondary = c => c?.source === 'secondary';
export const isSkill = c => ['skill', 'signature', 'duo'].includes(c?.source);
export const alive = s => s.gens.filter(g => g.hp > 0);
export const gap = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
export const nearest = (list, p) => list.reduce((a, o) => (!a || gap(o, p) < gap(a, p) ? o : a), null);
export const weakest = s => alive(s).reduce((a, g) => (!a || g.hp / g.max < a.hp / a.max ? g : a), null);
export const targetable = s => s.foes.filter(f => f.hp > 0 && !f.untouchable && !f.hidden);

// --- Nature d'un dégât reçu --------------------------------------------------------
const TYPES = { Z022: 'Corrosion', Z018: 'Corrosion', Z043: 'Corrosion', Z046: 'Corrosion', Z069: 'Corrosion', Z041: 'Feu', Z050: 'Feu', Z042: 'Glace', Z063: 'Glace', Z044: 'Électricité', Z051: 'Électricité', Z070: 'Électricité' };
const MUTATION_TYPES = { MUT03: 'Glace', MUT04: 'Feu', MUT05: 'Corrosion', MUT06: 'Électricité' };
export const typeOf = from => from?.element ?? MUTATION_TYPES[from?.mutation] ?? TYPES[from?.id] ?? 'Choc';

// --- Viser ---------------------------------------------------------------------------
// Repère de la plateforme : front vers l'avant, side vers la droite.
export const local = (s, o) => { const { x, z, yaw } = s.pilot, dx = o.x - x, dz = o.z - z, c = Math.cos(yaw), n = Math.sin(yaw); return { front: -dx * n - dz * c, side: dx * c - dz * n }; };
export const ahead = (s, front, side = 0) => { const { x, z, yaw } = s.pilot, c = Math.cos(yaw), n = Math.sin(yaw); return { x: x - n * front + c * side, z: z - c * front - n * side }; };
// L'infecté le plus dangereux : celui qui est le plus près d'une installation.
export function threat(s, list = targetable(s)) {
  let best = null, close = Infinity; const goals = alive(s).concat(s.pilot);
  for (const f of list) { const l = Math.min(...goals.map(g => gap(g, f))) - (f.boss ? 4 : 0); if (l < close) { close = l; best = f; } }
  return best;
}
// Point visé : l'infecté sous le réticule, sinon le sol, sinon la menace la plus proche.
export function aimPoint(s, input) {
  if (input?.aim) { const h = s.trace(input.aim.o, input.aim.d); if (h && h.zone !== 'prop') return { x: h.foe.x, z: h.foe.z, foe: h.foe }; }
  if (input?.ground) return { x: input.ground.x, z: input.ground.z };
  if (input?.aim && input.aim.d.y < -0.02) { const { o, d } = input.aim, t = Math.min(50, -o.y / d.y); return { x: o.x + d.x * t, z: o.z + d.z * t }; }
  const f = threat(s); return f ? { x: f.x, z: f.z, foe: f } : ahead(s, 16);
}
export const aimFoe = (s, input, reach = 4) => { const p = aimPoint(s, input); if (p.foe?.hp > 0) return p.foe; const f = nearest(targetable(s), p); return f && gap(f, p) < reach ? f : threat(s); };
export const aimGen = (s, input, reach = 4) => { const p = input?.ground ?? (input?.aim && aimPoint(s, input)), g = p && nearest(alive(s), p); return g && gap(g, p) < reach && g.hp < g.max ? g : weakest(s); };

// --- Frapper ---------------------------------------------------------------------------
export function strike(s, f, damage, { element = null, source = 'card', zone = 'torso', from = s.pilot } = {}) {
  if (!f || f.hp <= 0) return 0; const l = gap(f, from) || 1;
  return s.damage(f, zone, 1, { x: f.x, y: (f.y ?? 0) + f.h * 0.6, z: f.z }, norm({ x: f.x - from.x, y: 0.1, z: f.z - from.z }), l, { damage, element, source, area: zone === 'torso' && source !== 'drone' });
}
export function shove(s, f, from, metres) { const l = gap(f, from) || 1; s.push(f, (f.x - from.x) / l * metres, (f.z - from.z) / l * metres); }
export function burst(s, { x, z }, r, damage, { element = null, source = 'card', push = 0, stun = 0, kind = 'burst', each } = {}) {
  s.emit('burst', { x, z, r, element, kind }); const hit = s.inRadius(x, z, r).filter(f => f.hp > 0 && !f.untouchable);
  for (const f of hit) { if (damage) strike(s, f, damage, { element, source, from: { x, z } }); if (f.hp <= 0) continue; if (push) shove(s, f, { x, z }, push); if (stun) interrupt(s, f, stun); each?.(f); }
  return hit;
}
export function ignite(s, f, dps, seconds, { spread = false } = {}) {
  if (f.hp <= 0 || f.immune?.includes('Feu')) return; if (!f.burn) s.emit('ignite', { foe: f });
  s.element(f, 'Feu', { source: 'card' }); if (f.hp <= 0) return; f.burn = { ...f.burn, dps: Math.max(f.burn?.dps ?? 0, dps), left: Math.max(f.burn?.left ?? 0, seconds), spread: spread || !!f.burn?.spread };
}
export function chill(s, f, amount, seconds) { if (f.hp <= 0 || f.immune?.includes('Glace')) return; s.element(f, 'Glace', { source: 'card', slow: amount }); s.slow(f, amount, seconds); s.fx.run('chill', { foe: f }); }
export function freeze(s, f, seconds) {
  if (f.hp <= 0 || f.immune?.includes('Glace')) return; if (f.boss || f.noStun) { s.slow(f, 0.6, seconds); return; }
  f.frozenUntil = Math.max(f.frozenUntil ?? 0, s.time + seconds); f.frozen = Math.max(f.frozen ?? 0, seconds); s.element(f, 'Glace', { source: 'card' }); if (f.hp <= 0) return; s.stun(f, seconds); s.emit('freeze', { foe: f, seconds });
}
// Gelé : figé, ou ralenti d'au moins 40 % par le froid (Cryo Cannon compris).
export const frozen = (s, f) => (f.frozenUntil ?? 0) > s.time || f.frozen > 0 || (f.slow > 0 && f.slowBy >= 0.4 && f.marks?.Glace > 0);
// Un infecté qui prépare quelque chose peut être interrompu.
export const casting = f => !!(f.casting || f.windup > 0 || f.charging || f.screaming) || ['cast', 'charge', 'windup', 'scream', 'inhale', 'spit', 'aim', 'crouch', 'rear', 'scrape'].includes(f.state) || (f.id === 'Z022' && f.attack);
export function interrupt(s, f, seconds = 0.6) { if (f.spit !== undefined) f.spit = Math.max(f.spit, 1.4); s.stun(f, seconds); }
// Arc électrique : saute de proche en proche depuis `from`. Renvoie les cibles touchées.
export function arc(s, from, { jumps = 1, damage, source = 'card', reach = 5, stun = 0, struck = [from] } = {}) {
  let at = from; const hit = [], total = jumps + s.sum('arcJumps');
  for (let i = 0; i < total; i++) {
    const next = nearest(targetable(s).filter(f => !struck.includes(f) && gap(f, at) <= reach + f.r), at); if (!next) break; struck.push(next); hit.push(next);
    s.emit('arc', { kind: 'electric', a: { x: at.x, y: (at.y ?? 0) + (at.h ?? 1.6) * 0.6, z: at.z }, b: { x: next.x, y: (next.y ?? 0) + next.h * 0.6, z: next.z } });
    strike(s, next, damage, { element: 'Électricité', source, from: at }); if (stun && next.hp > 0) interrupt(s, next, stun); s.fx.run('arc', { foe: next, last: i === total - 1 }); at = next;
  }
  if (hit.length) s.fx.run('arcEnd', { foe: hit.at(-1) }); return hit;
}

// --- Protéger -----------------------------------------------------------------------------
export function shield(s, target, points, seconds = Infinity) {
  target.shield = Math.max(target.shield ?? 0, points * (1 + s.sum('shield'))); target.shieldFull = target.shield; target.shieldLeft = Math.max(target.shieldLeft ?? 0, seconds * (1 + s.sum('supportTime'))); s.emit('shield', { target, points: target.shield });
}
export function absorb(s, target, c) { if (!(target.shield > 0) || !(c.value > 0)) return; const eaten = Math.min(target.shield, c.value); target.shield -= eaten; c.value -= eaten; if (target.shield <= 0) { target.shield = 0; s.emit('shieldDown', { target }); } }
export function heal(s, target, value) { if (target.hp <= 0 || (target.gen && s.rules.repair === false)) return 0; const before = target.hp; target.hp = Math.min(target.max, target.hp + value); if (target.hp > before) s.emit('heal', { target, value: target.hp - before }); return target.hp - before; }
// Révéler : un point faible apparaît sur chaque infecté qui n'en montrait pas, et tous les autres s'allument (s.reveal).
export function reveal(s, seconds) { s.revealUntil = Math.max(s.revealUntil ?? 0, s.time + seconds * (1 + s.sum('supportTime'))); s.emit('reveal', { seconds }); }

// --- Musique ---------------------------------------------------------------------------------
export const BPM = 112;
// 0 sur le temps, 0,5 à contretemps.
export const beat = s => { const b = 60 / (s.config.bpm ?? BPM); return (s.time % b) / b; };
export const onBeat = s => { const p = beat(s); return p < 0.18 || p > 0.82; };

// --- Mouvement --------------------------------------------------------------------------------
export function dash(s, direction, metres, ghost = 0) {
  const p = s.pilot, t = s.track, from = { x: p.x, z: p.z }; p.u += direction * metres; if (t.loop) { const l = t.max - t.min; p.u = t.min + (((p.u - t.min) % l) + l) % l; } else p.u = clamp(p.u, t.min, t.max); s.place(); p.travelled += metres;
  s.ghost = Math.max(s.ghost ?? 0, s.time + Math.max(ghost, s.rank('U108') ? 0.5 : 0.15)); for (const i of s.invaders) i.foe.aboard = false; s.invaders = []; s.emit('dash', { from, to: { x: p.x, z: p.z } }); s.fx.run('dash');
}
export const skillPower = s => 1 + s.sum('skillPower');
export const signaturePower = s => 1 + s.sum('signaturePower');
