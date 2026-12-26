// Éléments et réactions (page 03). Un impact marque la cible 4 s ; un second élément déclenche la réaction de la paire, 2 s de recharge par cible, jamais en chaîne.
// Événement 'reaction' { id, name, foe, x, y, z, elements: [ancien, nouveau] }, puis crochet 'reaction' (mêmes champs) pour les cartes.
// Statistiques lues : reactionCooldown (s, U074 = −0,8), shock (bonus de SYN001, U071 = 0,15), arcJumps (sauts de SYN008, U072 = 2), reactionPower (dégâts des réactions).
// États posés sur un infecté, en secondes restantes, lisibles par le rendu et les comportements :
//   frozen gelé · silenced pas de capacité (cris, crachats, invocations) · noRegen, healCut soins coupés ou −80 % · desync hors de sa meute · erring marche au hasard · blind aveuglé
//   charmed combat les siens · traced marqué (+12 %) · brittle, fragile, purified · disabled implants et boucliers éteints · prone plaqué au sol. noCorpse (booléen) : rien à dévorer ni à relever.
import { bible, norm } from './core.js';
import { blast, breakPlate, burn, chain, closest, disable, distract, interrupt, isElite, isMutant, lay, later, middle, near, suppress } from './weapons/tools.js';

// Couleurs de lisibilité (page 06) : violet réservé à Genesis.
export const ELEMENT_COLORS = { Feu: 0xff7a26, Glace: 0x7fd8ff, Électricité: 0xffe14a, Corrosion: 0x8dff4a, Plasma: 0xff6fae, Gravité: 0xb8c4d8, Sonique: 0xfff1c8, Genesis: 0xa050ff };
const SOURCE = { source: 'reaction' };
const boom = (s, f, r, damage, element, kind, more = {}) => blast(s, { x: f.x, y: (f.y ?? 0) + f.h * 0.5, z: f.z, r, damage: damage * (1 + s.sum('reactionPower')), element, kind, ...SOURCE, ...more });
const zone = (s, f, o) => lay(s, { x: f.x, z: f.z, ...SOURCE, ...o }, 5);

// Une fonction par réaction : (s, f, c). c.d : direction du coup qui l'a déclenchée.
export const REACTIONS = {
  SYN001: (s, f) => { f.brittle = 4; },
  SYN002: (s, f) => boom(s, f, 2, 90, 'Feu', 'surcharge'),
  SYN003: (s, f) => { if (f.plate > 0) f.plate *= 0.5; if (f.shield > 0 && !f.boss) f.shield *= 0.5; },
  SYN004: (s, f) => { if (f.burn) { f.burn.dps = Math.min(160, f.burn.dps * 2); f.burn.left = Math.max(f.burn.left, 3); } else burn(s, f, 50, 3); },
  SYN005: (s, f) => { zone(s, f, { kind: 'gravityWell', r: 3.5, life: 1, pull: 5, element: 'Feu' }); for (const o of near(s, f.x, f.z, 3.5)) burn(s, o, 30, 3); },
  SYN006: (s, f, c) => { const d = c.d, l = Math.hypot(d.x, d.z) || 1, x = d.x / l, z = d.z / l; s.emit('wave', { from: middle(f), dir: { x, y: 0, z }, reach: 5, angle: 0.6, element: 'Feu' });
    for (const o of near(s, f.x, f.z, 5)) { const dx = o.x - f.x, dz = o.z - f.z, q = Math.hypot(dx, dz) || 1; if (o !== f && (dx * x + dz * z) / q < 0.75) continue; burn(s, o, 35, 3);
    s.push(o, x * 1.8, z * 1.8); } },
  SYN007: (s, f) => { f.noRegen = 6; },
  SYN008: (s, f) => { const struck = [f]; for (let i = 0, a = f; i < 1 + s.sum('arcJumps'); i++) { const all = near(s, a.x, a.z, 7, struck), o = closest(all.filter(q => q.frozen > 0 || q.marks.Glace),
    a.x, a.z) ?? closest(all, a.x, a.z); if (!o) break; chain(s, middle(a), o, { damage: 80 * (1 + s.sum('reactionPower')), jumps: 0, kind: 'cristal', struck, ...SOURCE }); a = o; } },
  SYN009: (s, f) => { f.fragile = 4; },
  SYN010: (s, f) => boom(s, f, 3, 70, 'Glace', 'éclats', { knock: 0 }),
  SYN011: (s, f) => { if (f.boss) s.slow(f, 0.15, 1.5); else { s.stun(f, 1.5); f.stasis = 1.5; } },
  SYN012: (s, f) => { for (const o of near(s, f.x, f.z, 4)) if (!o.boss && !isElite(o) && (o.frozen > 0 || o.marks.Glace) && o.hp < o.max * 0.15) { s.emit('shatter', { foe: o });
    s.hurt(o, o.hp + 1, SOURCE); } },
  SYN013: (s, f) => { suppress(s, f, 5); f.mutateDelay = 5; },
  SYN014: (s, f) => disable(s, f, 3),
  SYN015: s => { s.gun.heat = Math.max(0, s.gun.heat - 5); },
  SYN016: (s, f) => zone(s, f, { kind: 'gravityStorm', r: 3, life: 2, pull: 3, dps: 40, slow: 0.4, element: 'Électricité' }),
  SYN017: (s, f) => { for (const o of near(s, f.x, f.z, 2.5)) interrupt(s, o, 3); },
  SYN018: (s, f) => distract(s, f, 2),
  SYN019: (s, f) => { f.noCorpse = true; f.disintegrate = true; s.hurt(f, Math.min(60, f.hp), SOURCE); },
  SYN020: (s, f) => zone(s, f, { kind: 'acidPool', r: 2, life: 3, dps: 45, slow: 0.2, element: 'Corrosion' }),
  SYN021: (s, f) => { if (!breakPlate(s, f)) { if (f.shield > 0 && !f.boss) f.shield = 0; else s.hurt(f, 40, SOURCE); } },
  SYN022: (s, f) => { f.healCut = 6; },
  SYN023: (s, f) => { const { x, z } = f; zone(s, f, { kind: 'lightWell', r: 4, life: 0.8, pull: 6 }); later(s, 0.8, () => blast(s, { x, z, r: 3, damage: 110 * (1 + s.sum('reactionPower')),
    element: 'Plasma', kind: 'singularité', ...SOURCE })); },
  SYN024: (s, f) => { for (const o of near(s, f.x, f.z, 3)) { const l = Math.hypot(o.x - s.pilot.x, o.z - s.pilot.z) || 1; s.push(o, (o.x - s.pilot.x) / l * 4, (o.z - s.pilot.z) / l * 4);
    } s.emit('explosion', { x: f.x, y: 1, z: f.z, r: 3, element: 'Plasma', kind: 'pulsation' }); },
  SYN025: (s, f) => { f.purified = 4; },
  SYN026: (s, f) => { for (const o of near(s, f.x, f.z, 2)) { if (o.boss) continue; s.stun(o, 1); o.prone = 1; if (o.y > 0.1 && !o.lift) o.lift = { t: 0, seconds: 1, height: -o.y, back: o.y }; } },
  SYN027: (s, f) => { if (!f.boss) { s.stun(f, 1.2); f.stasis = 1.2; } else if (f.stasisStage !== (f.stage ?? 0)) { f.stasisStage = f.stage ?? 0; f.stasis = 0.5; } },
  SYN028: (s, f) => { for (const o of near(s, f.x, f.z, 8)) if (o === f || o.id === f.id || o.tags.includes('Faune')) { o.desync = 4; if (!o.boss) distract(s, o, 2); } }
};
const PAIRS = new Map(Object.values(bible.synergies).flatMap(r => [[r.pair.join('+'), r], [[...r.pair].reverse().join('+'), r]]));
export const reactionFor = (a, b) => PAIRS.get(a + '+' + b) ?? null;
// Bonus de dégâts dû aux réactions, plafonné à +35 % (plus la carte Thermal Shock).
export const reactionBonus = (s, f) => { const shock = f.brittle > 0 ? 0.35 + s.sum('shock') : 0, pure = f.purified > 0 && isMutant(f) ? 0.35 : 0; return Math.max(shock, pure); };

export function applyElement(s, f, element, more = {}) {
  if (!element || f.hp <= 0 || (f.immune?.includes(element) && !(s.sum('ignoreResist', { foe: f, element }) > 0))) return; const marks = f.marks ??= {};
  if (element === 'Glace') s.slow(f, 0.4, 1.5);
  // Dégâts nés d'une réaction : ils blessent mais ne marquent pas, donc jamais de chaîne.
  if (more.source === 'reaction' || s.reacting) return;
  let other = null; for (const k in marks) if (k !== element && (!other || marks[k] > marks[other])) other = k; marks[element] = 4;
  if (!other || f.reactionWait > 0) return; const r = reactionFor(other, element); if (!r) return;
  f.reactionWait = Math.max(0.5, 2 + s.sum('reactionCooldown')); s.stats.reactions++;
  const at = middle(f), event = { id: r.id, name: r.name, foe: f, x: at.x, y: at.y, z: at.z, elements: [other, element] }; s.emit('reaction', event);
  s.reacting = true; try { REACTIONS[r.id](s, f, { d: more.d ?? norm({ x: f.x - s.pilot.x, y: 0, z: f.z - s.pilot.z }), source: more.source }); s.fx.run('reaction', { ...event });
    } finally { s.reacting = false; }
}

const TIMERS = ['reactionWait', 'brittle', 'fragile', 'purified', 'frozen', 'silenced', 'disabled', 'noRegen', 'healCut', 'desync', 'blind', 'traced', 'chilled', 'stunRest', 'prone', 'tied',
  'revealed', 'unlinked', 'mutateDelay', 'squashed', 'bubbled', 'danced', 'dancing', 'quacked', 'slipped', 'lifted', 'dazzled', 'meshed', 'haloed', 'bridged', 'caged', 'apoptosis'];
// Un pas des états d'un infecté, appelé par le moteur avant son comportement.
export function stepElements(s, f, dt) {
  for (const k in f.marks) if ((f.marks[k] -= dt) <= 0) delete f.marks[k];
  for (const k of TIMERS) if (f[k] > 0) f[k] = Math.max(0, f[k] - dt);
  if (f.stasis > 0 && !f.boss) f.stasis -= dt;
  // Soins coupés : les points rendus depuis le dernier pas sont repris, d'où qu'ils viennent.
  if (f.hpSeen !== undefined && f.hp > f.hpSeen && (f.noRegen > 0 || f.healCut > 0)) f.hp = f.hpSeen + (f.noRegen > 0 ? 0 : (f.hp - f.hpSeen) * 0.2);
  if (f.acid) { const a = f.acid; a.left -= dt; a.tick += dt; if (a.tick >= 0.25) { s.hurt(f, a.dps * a.tick * (f.boss && !f.open ? 0.4 : 1), { source: 'tick', element: 'Corrosion' }); a.tick = 0;
    } if (a.left <= 0) f.acid = null; }
  if (f.apoptosis > 0) { f.lyse = (f.lyse ?? 0) + dt; if (f.lyse >= 0.25) { s.hurt(f, f.max * (f.boss ? 0.002 : 0.05) * f.lyse, { source: 'tick', element: 'Genesis' }); f.lyse = 0; } }
  if (f.hp <= 0) return;
  if (f.plate > 0) { f.armored = true; f.plateMax = Math.max(f.plateMax ?? 0, f.plate); } else if (f.plateSeen > 0) s.fx.run('plateBreak', { foe: f }); f.plateSeen = f.plate;
  if (f.suppressed > 0 && (f.suppressed -= dt) <= 0 && f.heldMutation) { f.mutation = f.heldMutation; f.heldMutation = null; }
  if (f.heldShield && !(f.disabled > 0)) { f.shield = (f.shield ?? 0) + f.heldShield; f.heldShield = 0; }
  // Corps soulevé (ou plaqué au sol s'il volait) : une courbe, puis retour à sa hauteur.
  if (f.lift) { const l = f.lift; l.t += dt; const k = Math.sin(Math.min(1, l.t / l.seconds) * Math.PI); f.y = (l.back ?? 0) + l.height * k; if (l.t >= l.seconds) { f.y = l.back ?? 0; f.lift = null; } }
  if (f.erring > 0 && (f.erring -= dt) <= 0 && f.target?.decoy) f.target = null;
  if (f.charmed > 0) turncoat(s, f, dt);
  f.hpSeen = f.hp;
}
// Retourné : il suit et frappe les siens, puis redevient lui-même.
function turncoat(s, f, dt) {
  f.charmed -= dt; if (f.charmed <= 0) { f.untouchable = false; f.target = null; s.emit('charmEnd', { foe: f }); return; }
  const o = closest(near(s, f.x, f.z, 40, f), f.x, f.z); f.target = o ? { x: o.x, z: o.z, hp: Infinity, decoy: true } : { x: f.x, z: f.z - 8, hp: Infinity, decoy: true };
  if (o && Math.hypot(o.x - f.x, o.z - f.z) < f.r + o.r + 1.4 && (f.blow = (f.blow ?? 0) - dt) <= 0) { f.blow = 0.5; s.hurt(o, Math.max(25, f.dps * 6), { source: 'retourné', d: norm({
    x: o.x - f.x, y: 0, z: o.z - f.z }) }); }
}
