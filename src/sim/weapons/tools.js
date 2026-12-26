// Outils communs de l'arsenal : états posés sur les cibles, explosions, zones, tâches différées, visée.
import { clamp, data, norm } from '../core.js';

export const near = (s, x, z, r, skip) => s.foes.filter(f => f.hp > 0 && !f.untouchable && f !== skip && !skip?.includes?.(f) && Math.hypot(f.x - x, f.z - z) <= r + f.r);
export const closest = (list, x, z) => list.reduce((a, f) => (!a || Math.hypot(f.x - x, f.z - z) < Math.hypot(a.x - x, a.z - z) ? f : a), null);
export const middle = f => ({ x: f.x, y: (f.y ?? 0) + (f.crawl ? f.h * 0.25 : f.h * 0.6), z: f.z });
export const isElite = f => f.boss || !!f.tags?.includes('Élites');
export const isMutant = f => !!(f.mutation || f.heldMutation || f.tags?.includes('Mutants'));
export const isImplant = f => !!f.tags?.includes('Hybrides');
export const isArmored = f => f.plate > 0 || !!f.armored;
export const isFrozen = f => f.frozen > 0;
export const isBurning = f => !!f.burn;
// Tirs de l'arme principale seulement : les évolutions n'agissent jamais sur les secondaires.
export const mine = c => c?.source === 'main' || c?.source === 'ricochet';
// Mémoire de l'arme en main (compteurs, rampes). Une secondaire a la sienne : shot.mem.
export const mem = (s, shot) => shot?.mem ?? (s.gun.mem ??= {});
export const modulePower = (s, source) => (source === 'main' ? 1 + s.modules.power * data.modules.power.bonus : 1);

// --- États -----------------------------------------------------------------------------------
// Gel : statue. Un boss est seulement ralenti.
export function freeze(s, f, seconds) { if (f.boss || f.noStun) return s.slow(f, 0.6, seconds); s.stun(f, seconds); f.frozen = Math.max(f.frozen ?? 0, seconds); s.emit('freeze', { foe: f, seconds }); }
// Étourdissement avec répit : aucune arme ne fige une cible en continu.
export function stagger(s, f, seconds, rest = 2) { if (f.boss) return s.slow(f, 0.15, seconds); if (f.stunRest > 0) return; f.stunRest = seconds + rest; s.stun(f, seconds); }
export function burn(s, f, dps, seconds = 3, stack = false) {
  if (f.immune?.includes('Feu')) return; const b = f.burn;
  if (!b) f.burn = { left: seconds, dps, tick: 0 }; else { b.dps = stack ? Math.min(dps * 6, b.dps + dps * 0.5) : Math.max(b.dps, dps); b.left = Math.max(b.left, seconds); }
}
export function acid(s, f, dps, seconds = 3) { if (f.immune?.includes('Corrosion') && !(s.sum('ignoreResist', { foe: f, element: 'Corrosion' }) > 0)) return; f.acid = { left: seconds, dps: Math.max(dps, f.acid?.dps ?? 0), tick: f.acid?.tick ?? 0 }; }
// La cible perd le fil : elle marche vers un leurre invisible. point facultatif.
export function distract(s, f, seconds, point) {
  if (f.boss) return; const a = s.combatRandom() * 6.283;
  f.erring = Math.max(f.erring ?? 0, seconds); f.target = { x: point?.x ?? f.x + Math.cos(a) * 6, z: point?.z ?? f.z + Math.sin(a) * 6 - 2, hp: Infinity, decoy: true };
}
// Suspend la mutation : le moteur ne la voit plus, elle revient à la fin.
export function suppress(s, f, seconds) { f.suppressed = Math.max(f.suppressed ?? 0, seconds); if (f.mutation) { f.heldMutation = f.mutation; f.mutation = null; } }
export function disable(s, f, seconds) { f.silenced = Math.max(f.silenced ?? 0, seconds); f.disabled = Math.max(f.disabled ?? 0, seconds);
  if (f.shield > 0 && !f.boss) { f.heldShield = (f.heldShield ?? 0) + f.shield; f.shield = 0; } }
export function interrupt(s, f, seconds = 2) { f.silenced = Math.max(f.silenced ?? 0, seconds); f.casting = 0; stagger(s, f, 0.35, 1); }
export function lift(s, f, height, seconds) { if (f.boss || f.heavy || f.y > 0.05 || f.lift) return; f.lift = { t: 0, seconds, height }; s.stun(f, seconds); }
export function breakPlate(s, f, p) { if (!(f.plate > 0)) return false; f.plate = 0; f.plateSeen = 0; s.emit('plateBreak', { foe: f, p: p ?? middle(f) }); s.fx.run('plateBreak', { foe: f }); return true; }
export function charm(s, f, seconds) { if (f.boss || isElite(f) || f.untouchable) return false; f.charmed = seconds; f.untouchable = true; s.emit('charm', { foe: f, seconds }); return true; }

// --- Explosions et zones ----------------------------------------------------------------------
// Comme s.explode, mais transmet l'arme (effets à l'impact) et renvoie { foes, kills }. direct : cible déjà touchée.
export function blast(s, { x, y = 0.5, z, r, damage, element = null, source = 'main', kind = 'explosion', knock = 1, falloff = 0.5, weapon = null, direct = null }) {
  const reach = r * (1 + s.sum('blast')), foes = direct ? [direct] : []; s.emit('explosion', { x, y, z, r: reach, element, kind });
  if (damage > 0 || weapon) for (const f of near(s, x, z, reach, direct)) {
    if (Math.abs((f.y ?? 0) + f.h / 2 - y) > reach + f.h / 2) continue;
    const l = Math.hypot(f.x - x, f.z - z), power = 1 - falloff * Math.min(1, Math.max(0, l - f.r) / reach), d = norm({ x: f.x - x, y: 0.3, z: f.z - z }); foes.push(f);
    s.damage(f, 'torso', power, middle(f), d, 12, { damage, source, element, area: true, weapon }); if (knock) s.push(f, d.x * knock * power * 0.5, d.z * knock * power * 0.5);
  }
  if (damage > 0) s.grand?.burst(x, z, reach, damage, falloff, source);
  for (const p of [...s.props]) if (Math.hypot(p.x - x, p.z - z) < reach + p.r) s.hitProp(p, damage);
  return { foes, kills: foes.filter(f => f.hp <= 0) };
}
// Zone de l'arsenal, plafonnée par nature pour ne jamais s'accumuler.
export function lay(s, o, most = 6) { const same = s.zones.filter(z => z.kind === o.kind); if (same.length >= most) same[0].life = 0; return s.zone({ source: 'zone', ...o }); }
// Mur : les corps ne le traversent pas. À poser en step d'une zone.
export function wall(s, o) { for (const f of near(s, o.x, o.z, o.r)) { if (f.boss || f.heavy || f.y > 0.5) continue; const dx = f.x - o.x, dz = f.z - o.z, l = Math.hypot(dx, dz) || 1, k = o.r + f.r;
  f.x = o.x + (l < 0.01 ? 0 : dx / l) * k; f.z = o.z + (l < 0.01 ? -1 : dz / l) * k; } }
// Tâche différée de l'arsenal, oubliée à la fin de la journée.
export function later(s, seconds, run) { (s.delayed ??= []).push({ t: seconds, run }); }
// Arrête les tirs ennemis dans une sphère. back : renvoyés à l'envoyeur.
export function interceptAt(s, x, y, z, r, back = false, most = 99) {
  let n = 0; for (const o of s.shotsInFlight) { if (o.dead || n >= most || Math.hypot(o.x - x, o.y - y, o.z - z) > r) continue; o.dead = true; n++;
    s.emit('intercept', { x: o.x, y: o.y, z: o.z, kind: o.kind, back }); if (back && o.from?.hp > 0 && !o.from.boss) { s.emit('arc', { kind: 'renvoi', a: { x: o.x, y: o.y, z: o.z },
    b: middle(o.from) }); s.hurt(o.from, 60 + o.damage * 2, { source: 'renvoi' }); } }
  return n;
}
export function interceptRay(s, o, d, r, length = 60) { for (const q of s.shotsInFlight) { if (q.dead) continue; const t = clamp((q.x - o.x) * d.x + (q.y - o.y) * d.y + (q.z - o.z) * d.z, 0, length);
  if (Math.hypot(o.x + d.x * t - q.x, o.y + d.y * t - q.y, o.z + d.z * t - q.z) < r) { q.dead = true; s.emit('intercept', { x: q.x, y: q.y, z: q.z, kind: q.kind }); } } }
// Arc électrique : saute de cible en cible. Renvoie les segments pour le rendu.
export function chain(s, from, first, { jumps = 1, range = 6, damage, power = 1, fall = 0.7, element = 'Électricité', source = 'main', weapon = null, kind = 'arc', struck = [], each, at = null } = {}) {
  const arcs = []; let a = from, f = first;
  for (let i = 0; i <= jumps && f; i++) {
    const b = middle(f); arcs.push({ a, b }); s.emit('arc', { kind, element, a, b }); struck.push(f); s.damage(f, i || !at ? 'torso' : at.zone, power, b, norm({ x: b.x - a.x, y: 0, z: b.z - a.z }), 12, {
      damage, source, element, weapon, ...(!i && at && { part: at.part }) }); each?.(f); power *= fall; a = b; f = closest(near(s, b.x, b.z, range, struck), b.x, b.z);
  }
  return arcs;
}

// --- Visée -------------------------------------------------------------------------------------
export const along = (o, d, t) => ({ x: o.x + d.x * t, y: o.y + d.y * t, z: o.z + d.z * t });
export function aimPoint(s, { o, d }, far = 60) {
  if (s.grand) far = 260;
  const h = s.trace(o, d); if (h && h.t <= (s.grand ? 260 : 90)) return { ...along(o, d, h.t), foe: h.zone === 'prop' ? null : h.foe, ...(h.foe?.wall && { barred: true }) };
  const t = d.y < -1e-3 ? Math.min(far, (0.05 - o.y) / d.y) : far; return along(o, d, t);
}
export const muzzle = (s, shot) => shot?.from ?? { x: s.pilot.x, y: (s.pilot.y ?? 0) + 1.62, z: s.pilot.z - 0.1 };
// Position d'une cible dans t secondes : les armes lentes visent un peu devant.
export function lead(s, point, t) { const f = point.foe; if (f?.drift && !(f.stun > 0)) return { ...point, x: point.x + f.drift.x * t, y: point.y + f.drift.y * t, z: point.z + f.drift.z * t };
  if (!f || f.boss || f.attack || f.stun > 0) return point; const v = f.speed * (f.slow > 0 ? 1 - f.slowBy : 1) * t;
  return { ...point, x: point.x + Math.sin(f.heading) * v, z: point.z + Math.cos(f.heading) * v }; }
export const turn = (d, a) => ({ x: d.x * Math.cos(a) + d.z * Math.sin(a), y: d.y, z: -d.x * Math.sin(a) + d.z * Math.cos(a) });
export const towards = (a, b) => norm({ x: b.x - a.x, y: b.y - a.y, z: b.z - a.z });
