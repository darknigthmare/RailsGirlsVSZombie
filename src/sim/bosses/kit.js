// Outils communs des boss : repère de l'arène, machine à états, dangers annoncés, annexes, objets.
// Un boss = make({ limits, cycle, states, setup, onPhase, hit, each, aim, memory, tough }). tough : il encaisse les tirs autant de fois mieux (1 par défaut), sans toucher aux PV du document. Rien n'est tiré hors de s.hordeRandom.
import { clamp } from '../core.js';
import { INFECTED, BEHAVIOURS } from '../infected.js';
import { ANNEXES } from './shapes.js';

// --- Repère : u = mètres le long de la voie principale, d = mètres devant elle (négatif derrière). Vaut sur toutes les cartes. ---
const samples = new WeakMap();
const wrap = (t, u) => { if (!t.loop) return u; const l = t.max - t.min; return t.min + ((((u - t.min) % l) + l) % l); };
export const gap = (t, a, b) => { let g = a - b; if (t.loop) { const l = t.max - t.min; g = ((g % l) + l * 1.5) % l - l / 2; } return g; };
function railPoint(t, u) {
  const w = t.loop ? wrap(t, u) : clamp(u, t.min, t.max), p = t.at(w), yaw = p.yaw ?? 0, more = t.loop ? 0 : u - w;
  // Au-delà des bouts, la voie se prolonge tout droit. La droite de la plateforme est (cos yaw, -sin yaw).
  return { x: p.x + Math.cos(yaw) * more, z: (p.z ?? 0) - Math.sin(yaw) * more, yaw };
}
// Grand Siège : d se compte depuis le pied du mur, et rien ne va plus près.
export function world(s, u, d = 0) { if (s.grand) d += s.map.foot; const p = railPoint(s.map.tracks[0], u); return { x: p.x - Math.sin(p.yaw) * d, z: p.z - Math.cos(p.yaw) * d }; }
export function local(s, x, z) {
  const t = s.map.tracks[0]; if (!samples.has(t)) samples.set(t, Array.from({ length: 97 }, (_, i) => { const u = t.min + (t.max - t.min) * i / 96; return [u, railPoint(t, u)]; }));
  const far = q => (q.x - x) ** 2 + (q.z - z) ** 2; let [u] = samples.get(t).reduce((a, o) => (far(o[1]) < far(a[1]) ? o : a)), step = (t.max - t.min) / 96;
  for (let i = 0; i < 14; i++, step /= 2) for (const k of [-step, step]) if (far(railPoint(t, u + k)) < far(railPoint(t, u))) u += k;
  const p = railPoint(t, u), dx = x - p.x, dz = z - p.z; return { u: u + (t.loop ? 0 : dx * Math.cos(p.yaw) - dz * Math.sin(p.yaw)), d: -dx * Math.sin(p.yaw) - dz * Math.cos(p.yaw) - (s.grand ? s.map.foot : 0) };
}
export const pilotU = s => (s.pilot.track ? local(s, s.pilot.x, s.pilot.z).u : s.pilot.u);
// Partie jouable de la voie : 14 m de part et d'autre au plus. Sur une boucle ou une très longue voie, elle suit la pilote.
const long = t => t.loop || t.max - t.min > 36;
export function span(s, b = s.boss) {
  const t = s.track; if (!long(t)) return { track: s.pilot.track, mid: (t.min + t.max) / 2, half: (t.max - t.min) / 2 };
  if (b.railMid === undefined || b.railTrack !== s.pilot.track || Math.abs(gap(t, s.pilot.u, b.railMid)) > 12) { b.railMid = s.pilot.u; b.railTrack = s.pilot.track; }
  return { track: s.pilot.track, mid: t.loop ? b.railMid : clamp(b.railMid, t.min + 14, t.max - 14), half: 14 };
}
// Abscisse du centre de l'arène vue par le boss (sur la voie principale).
export function front(s, b) {
  const t = s.map.tracks[0]; if (!long(t)) return (t.min + t.max) / 2; const u = pilotU(s);
  if (b.front === undefined || Math.abs(gap(t, u, b.front)) > 8) b.front = u; return b.front;
}
export const reach = s => { const t = s.map.tracks[0]; return Math.min(14, (t.max - t.min) / 2); };
// Sur une voie courbe, les rayons s'écartent avec la distance : on resserre pour garder k * 14 m devant la plateforme.
const fan = (s, u, d) => { const a = world(s, u - 1, d), c = world(s, u + 1, d); return Math.max(1, Math.hypot(a.x - c.x, a.z - c.z) / 2); };
export const place = (s, b, k, d) => { const u = front(s, b); return world(s, u + k * reach(s) / fan(s, u, d), d); };
// L'inverse : à quel k se trouve ce point ?
export const whereK = (s, b, o) => { const l = local(s, o.x, o.z), u = front(s, b); return gap(s.map.tracks[0], l.u, u) * fan(s, u, l.d) / reach(s); };

// --- Mouvement ----------------------------------------------------------------------------
export const pace = b => (b.slow > 0 ? 0.85 : 1);
const angle = a => Math.atan2(Math.sin(a), Math.cos(a));
export const turn = (b, a, dt, k = 5) => { b.heading += angle(a - b.heading) * Math.min(1, dt * k); };
export const face = (s, b, dt, k = 4) => turn(b, Math.atan2(s.pilot.x - b.x, s.pilot.z - b.z), dt, k);
// Avance vers un point du monde en suivant la voie ; renvoie true à l'arrivée (near = distance suffisante).
export function go(s, b, goal, speed, dt, near = 0.05) {
  const t = s.map.tracks[0], a = local(s, b.x, b.z), g = local(s, goal.x, goal.z); if (s.grand && b.boss) g.d = Math.max(g.d, b.r * 0.4); const du = gap(t, g.u, a.u), dd = g.d - a.d, l = Math.hypot(du, dd), move = speed * pace(b) * dt;
  if (l <= near) return true; const k = Math.min(1, move / l), n = world(s, a.u + du * k, a.d + dd * k), dx = n.x - b.x, dz = n.z - b.z; if (b.run) turn(b, Math.atan2(dx, dz), dt, 8);
  b.x = n.x; b.z = n.z; return l - move <= near;
}
export const home = (s, b, k, d, speed, dt) => go(s, b, place(s, b, k, d), speed, dt);
export const put = (s, b, k, d) => Object.assign(b, place(s, b, k, d));
export const move = (value, target, rate) => value + clamp(target - value, -rate, rate);

// --- Parties du corps -----------------------------------------------------------------------
export const copy = (parts, k = 1) => parts?.map(p => ({ ...p, ...(p.hp ? { hp: p.hp * k, max: p.hp * k } : {}) }));
// Tolérance de visée. Une arme qui disperse plus que la M60 garde des points faibles, têtes et jambes à sa mesure :
// leur sphère de touche grandit avec le cône de tir (moitié en plus, 25 cm au plus).
const wide = s => clamp(1 + ((s.base?.spread ?? 0) - 0.87) * 0.9, 1, 1.5);
export const roomy = (s, list) => { const k = wide(s); if (k > 1) for (const p of list ?? []) if (['weak', 'head', 'leg'].includes(p.zone)) p.r = Math.min(p.r * k, p.r + 0.25); return list; };
export const part = (b, id) => b.parts.find(p => p.id === id);
export const show = (b, on, ...ids) => { for (const p of b.parts) if (ids.includes(p.id)) p.off = !on; };
export const parts = (b, start) => b.parts.filter(p => p.id.startsWith(start));
// Change la taille du corps : les sphères de touche suivent.
export function scale(b, wide, tall = wide) { b.parts.forEach((p, i) => { const o = b.base[i]; p.x = o.x * wide; p.z = o.z * wide; p.y = o.y * tall; p.r = o.r * Math.min(wide, tall); });
  b.h = b.bodyH * tall; b.r = b.bodyR * wide; }
// Une explosion n'a pas de partie touchée : elle use la pièce exposée la plus abîmée parmi celles proposées.
export const struck = (c, list) => (c.part && list.includes(c.part) ? c.part : c.area ? list.filter(p => !p.off && p.hp > 0).sort((a, z) => a.hp - z.hp)[0] : null);
// Use une pièce ; renvoie true quand elle cède.
export function wear(s, b, p, value) { if (!p || p.off || p.hp <= 0) return false; p.hp -= value; p.hurtAt = s.time; if (p.hp > 0) return false; p.hp = 0; p.off = true; s.emit('partBreak',
  { foe: b, part: p.id, p: s.local(b, p.x, p.y, p.z) }); return true; }

// --- Dangers annoncés. Rien ne blesse la pilote ou le réseau sans passer par ici. -------------------
const onRail = (s, rail, u = s.pilot.u, track = s.pilot.track) => { if (!rail || rail.track !== track) return false; const t = s.map.tracks[track], c = (rail.u0 + rail.u1) / 2;
  return Math.abs(gap(t, u, c)) <= (rail.u1 - rail.u0) / 2; };
export const threatens = (s, t, u) => onRail(s, t.rail, u) && t.hurt > 0;
// La place u de la voie actuelle est-elle menacée ? Sert aux robots d'essai et peut servir à une aide à l'esquive.
const swept = (s, u) => { const side = s.waves[0]?.side ?? (s.boss?.id === 'B001' && s.boss.state === 'raise' ? s.boss.side : 0),
  x = side && s.track.at(clamp(u, s.track.min, s.track.max)).x; return !!side && Math.sign(x || 1) === side && Math.abs(x) > 0.5; };
export const inDanger = (s, u) => swept(s, u) || s.telegraphs.some(t => threatens(s, t, u)) || s.zones.some(z => threatens(s, z, u));
const railShape = (s, u0, u1) => { const track = s.pilot.track, m = s.track.at(s.track.loop ? wrap(s.track, (u0 + u1) / 2) : clamp((u0 + u1) / 2, s.track.min, s.track.max)); return {
  rail: { track, u0, u1 }, x: m.x, y: m.y ?? 0, z: m.z ?? 0, r: (u1 - u0) / 2 }; };
export const segment = (s, u, half) => railShape(s, u - half, u + half);
export const zoneRail = (s, k0, k1) => { const { mid, half } = span(s); return railShape(s, mid + k0 * half, mid + k1 * half); };
export const sideRail = (s, side) => ({ ...(side > 0 ? zoneRail(s, 0.04, 1.05) : zoneRail(s, -1.05, -0.04)), side });
export const pilotSide = s => (s.pilot.u >= span(s).mid ? 1 : -1);
export const pilotK = s => { const { mid, half } = span(s); return gap(s.track, s.pilot.u, mid) / half; };
// À deux humaines, chaque danger se juge pour les deux tourelles (modes/seats.js) ; sinon, une seule fois.
export const each = (s, fn) => (s.eachSeat ? s.eachSeat(fn) : fn());
const soak = (s, b, z, dt, value) => each(s, () => { const k = s.seat ? 'wait1' : 'wait'; if (onRail(s, z.rail) && (z[k] = (z[k] ?? 0) + dt) >= 0.5) { z[k] -= 0.5; hitPilot(s, b, value); } });
export function hitPilot(s, b, value) { if (s.sum('evade') > s.combatRandom()) return false; s.hurtPilot(value, b); return true; }
// strike(s, b, { kind, ...segment() | x, z, r, seconds, hurt (pilote), gen (générateurs dans le cercle), goal (un générateur précis), harm, lob (projectile en cloche), cancel, run })
export function strike(s, b, o) {
  const seconds = Math.max(1, o.seconds ?? 1.3);
  if (o.lob) { const at = { x: o.x, z: o.z }; s.shoot(b, at, { kind: o.lob, damage: 0, y: (b.y ?? 0) + b.h * 0.7, arc: o.arc ?? 5, speed: Math.max(0.01,
    Math.hypot(at.x - b.x, at.z - b.z) / seconds), onHit: () => {} }); }
  return s.telegraph({ kind: 'slam', hurt: 0, ...o, seconds, owner: b.uid, run(_, t) {
    if (o.cancel?.(s, t)) return s.emit('strikeOff', { x: t.x, z: t.z }); s.emit('slam', { x: t.x, z: t.z, kind: t.kind, r: t.r }); let got = false;
    if (t.hurt) each(s, () => { if (onRail(s, t.rail)) got = hitPilot(s, b, t.hurt) || got; });
    if (o.goal && o.goal.hp > 0) s.hurtGen(o.goal, o.harm, b); else if (o.gen) for (const g of s.targets()) if (Math.hypot(g.x - t.x, g.z - t.z) <= t.r + 0.4) s.hurtTarget(g, o.gen, b);
    o.run?.(s, t, got);
  } });
}
export const alive = s => s.gens.filter(g => g.hp > 0);
export const anyGen = s => { const a = alive(s); return a.length ? a[Math.floor(s.hordeRandom() * a.length)] : null; };
export const closest = (s, o) => alive(s).sort((a, c) => Math.hypot(a.x - o.x, a.z - o.z) - Math.hypot(c.x - o.x, c.z - o.z))[0] ?? null;
export const strikeGen = (s, b, g, o = {}) => strike(s, b, { kind: 'mark', x: g.x, z: g.z, r: 2.2, goal: g, harm: 40, seconds: 1.6, ...o });
// Menace le réseau s'il en reste ; sinon, tout pour la pilote.
export function menace(s, b, o = {}) { const g = anyGen(s); return g ? strikeGen(s, b, g, o) : strike(s, b, { kind: 'mark', ...segment(s, s.pilot.u, 3.4), hurt: 30, seconds: 1.4,
  ...(o.run ? { run: o.run } : {}), ...(o.lob ? { lob: o.lob } : {}) }); }
// Danger qui dure : annoncé, puis reste au sol. dps sur la pilote par demi-seconde.
export function hazard(s, b, o) {
  return strike(s, b, { ...o, hurt: o.hurt ?? 0.001, run: (_, t) => {
    s.zone({ hostile: true, kind: o.kind, x: t.x, y: t.y, z: t.z, r: t.r, rail: { ...t.rail }, life: o.life ?? 8, hurt: o.dps, owner: b.uid, wait: 0, step(_, z, dt) { o.drift?.(s, z, dt);
      soak(s, b, z, dt, o.dps / 2); } }); o.then?.(s, t);
  } });
}
export const calm = (s, b) => { s.telegraphs = s.telegraphs.filter(t => t.owner !== b.uid || (s.emit('strikeOff', { x: t.x, z: t.z }), false)); s.zones = s.zones.filter(z => z.owner !== b.uid); };

// --- Annexes et objets ------------------------------------------------------------------------
const hidden = (o, k, value) => Object.defineProperty(o, k, { value, enumerable: false, configurable: true, writable: true });
// Vitesse vraie d'un boss ou d'une annexe, lue par l'aide au tir des projectiles lents : il se déplace souvent de travers. Un saut n'est pas une vitesse.
export const motion = (f, x, y, z, dt) => { const v = { x: (f.x - x) / dt, y: ((f.y ?? 0) - y) / dt, z: (f.z - z) / dt }; return dt > 0 && Math.hypot(v.x, v.y, v.z) < 12 ? v : { x: 0, y: 0, z: 0 }; };
for (const [key, a] of Object.entries(ANNEXES)) {
  hidden(INFECTED, 'X_' + key, { id: 'X_' + key, name: a.name, family: 'Annexes', tags: ['annexe'], hp: 500, speed: 2, cost: 0, dps: 0, range: 1.3 });
  hidden(BEHAVIOURS, 'X_' + key, { step(s, f, dt) { const { x, y = 0, z } = f; f.act?.(s, f, dt); f.drift = motion(f, x, y, z, dt); return true; }, hit: (s, f, c) => f.onHit?.(s, f, c), death: (s, f, c) => f.onDeath?.(s, f, c) });
}
export function annexe(s, b, key, at, more = {}) {
  const { x, z, ...set } = { ...at, ...more }, f = s.spawn('X_' + key, x, z, { annexe: key, free: true, cost: 0, owner: b.uid, noStun: true, heavy: true, y: ANNEXES[key].fly ?? 0,
    parts: roomy(s, copy(ANNEXES[key].parts, b.k)), heading: Math.atan2(s.pilot.x - x, s.pilot.z - z), ...set });
  return f;
}
export const annexes = (s, b, key) => s.foes.filter(f => f.annexe && f.owner === b.uid && (!key || f.annexe === key));
export const mob = (s, b, id, at, more = {}) => s.spawn(id, at.x, at.z, { free: true, minion: b.uid, ...more });
export const minions = (s, b) => s.foes.filter(f => f.minion === b.uid);
export function dismiss(s, b, ...keys) { for (const f of annexes(s, b)) if (!keys.length || keys.includes(f.annexe)) { s.foes = s.foes.filter(o => o !== f); f.gone = true; s.emit('death',
  { foe: f, silent: true, dir: { x: 0, y: 0, z: -1 } }); } }
export const prop = (s, b, kind, at, more = {}) => s.addProp({ kind, boss: true, owner: b.uid, y: 1, r: 0.8, hp: 600, id: kind, ...at, ...more });
export const propsOf = (s, b, kind) => s.props.filter(p => p.owner === b.uid && (!kind || p.kind === kind));
export function clearProps(s, b, kind) { for (const p of propsOf(s, b, kind)) { s.props = s.props.filter(o => o !== p); s.emit('propOut', { prop: p }); } }

// Zone de rail tenue à jour par le boss (chair, sable, eau). L'annonce est à la charge de l'appelant.
export function seep(s, b, kind, k0, k1, dps, life = 1e9) {
  const at = zoneRail(s, k0, k1); return s.zone({ hostile: true, kind, ...at, hurt: dps, life, owner: b.uid, wait: 0, step(_, z, dt) {
    soak(s, b, z, dt, dps / 2); } });
}
export const reshape = (s, z, k0, k1) => { Object.assign(z, zoneRail(s, k0, k1)); };
// Vrai une seule fois, quand b.t franchit l'instant donné. every : toutes les n secondes.
export const at = (b, dt, time) => b.t > time && b.t - dt <= time;
export const every = (b, dt, n, first = 0) => b.t > first && Math.floor((b.t - first) / n) !== Math.floor((b.t - dt - first) / n);
// Pousse la plateforme le long du rail (crochet, gravité) : la pilote garde ses commandes.
export function drift(s, v, dt) { const p = s.pilot, t = s.track; p.u = t.loop ? wrap(t, p.u + v * dt) : clamp(p.u + v * dt, t.min, t.max); s.place(); }
// Le coup est arrêté net : étincelles, aucun dégât.
export function deflect(s, b, c, zone = 'plate') { c.zone = zone; s.emit('hit', { ...c, foe: b, value: 0, blocked: true }); c.value = 0; c.silent = true; }
export const chance = (s, p) => s.hordeRandom() < p;
export const pick = (s, list) => list[Math.floor(s.hordeRandom() * list.length)];
// Élan vers un générateur (ou vers la pilote s'il n'en reste plus) : annonce, course, choc à l'arrivée. b.rush = l'annonce en cours.
export function rush(s, b, { windup = 1.5, speed = 8, harm = 60, hurt = 32, half = 3.6, kind = 'charge', goal = anyGen(s), run } = {}) {
  const spot = goal ? { x: goal.x, z: goal.z } : world(s, pilotU(s), 1.6), far = Math.hypot(spot.x - b.x, spot.z - b.z), seconds = windup + far / speed; b.goal = goal; b.spot = spot;
    b.tripped = false; b.rushSpeed = speed;
  b.rush = strike(s, b, { kind, ...(goal ? { x: goal.x, z: goal.z, r: 2.4, goal, harm } : { ...segment(s, s.pilot.u, half), hurt }), seconds, windup, cancel: () => b.tripped, run }); return b.rush;
}
export const rushing = (s, b, dt) => { go(s, b, b.spot, b.rushSpeed * 1.05, dt, 1.7); return b.rush.done; };

// --- Vie du boss ----------------------------------------------------------------------------------
const floorHp = (b, def) => (b.stage < def.limits.length - 1 ? b.max * def.limits[b.stage] : 0);
// Dégâts d'une mécanique réussie : les trois quarts de la part annoncée (réglage commun), sans sauter une phase. share >= 1 finit la phase.
export function wound(s, b, share, zone = 'torso') {
  const low = floorHp(b, b.def), value = Math.min((share < 1 ? share * 0.75 : share) * b.max, b.hp - low + 0.5), was = b.untouchable; if (value <= 0) return; b.untouchable = false;
  s.hurt(b, value, { zone, source: 'mecanique', p: { x: b.x, y: (b.y ?? 0) + b.h * 0.6, z: b.z }, d: { x: 0, y: 0, z: -1 } }); b.untouchable = was;
}
// Dégâts qui traversent une annexe vers le boss (corps multiples), déjà calculés.
export const pass = (s, b, value) => wound(s, b, value / b.max / 0.75);
export const mend = (s, b, share) => { const top = b.stage ? b.max * b.def.limits[b.stage - 1] : b.max, before = b.hp; b.hp = Math.min(top, b.hp + share * b.max);
  if (b.hp > before) s.emit('bossHeal', { foe: b, value: b.hp - before }); };
export function set(s, b, name) {
  const st = b.def.states[name]; b.def.states[b.state]?.out?.(s, b); b.state = name; b.t = 0; b.run = !!st.run; b.lasts = typeof st.time === 'function' ? st.time(s, b) : st.time ?? 0;
    b.open = !!st.open; if (st.open) b.openings = (b.openings ?? 0) + 1;
  st.in?.(s, b); if (b.state === name) s.emit('bossState', { state: name, side: b.side, seconds: b.lasts, open: b.open, foe: b });
}
export function next(s, b) { const list = b.def.cycle[b.stage]; b.turn = (b.turn + 1) % list.length; set(s, b, list[b.turn]); }
// Force le passage à la phase suivante, sans toucher aux PV si le boss y arrive autrement.
export function shift(s, b) {
  b.stage++; calm(s, b); s.healPilot(34); b.turn = -1; b.untouchable = false; b.hidden = false; b.def.onPhase?.[b.stage]?.(s, b); s.emit('bossStage', { stage: b.stage, foe: b }); set(s, b,
    b.def.shift?.[b.stage] ?? 'roar');
}
export function make(def) {
  def.states = { enter: { time: 2.6, step(s, b, dt) { home(s, b, 0, def.depth ?? 20, 6, dt); } }, roar: { time: 1.8 }, ...def.states };
  return {
    ...def,
    setup(s, b) {
      b.parts = roomy(s, copy(b.parts));
      Object.assign(b, { def: this, k: b.max / (def.unit ?? 30000), kp: Math.min(1, b.max / (def.unit ?? 30000)), bodyH: b.h, bodyR: b.r, parts: copy(b.parts, b.max / (def.unit ?? 30000)),
        base: copy(b.parts), turn: -1, lasts: 0, openings: 0, y: 0, hidden: false, untouchable: false }); s.waves = [];
      put(s, b, 0, (def.depth ?? 20) + 12); b.heading = Math.atan2(s.pilot.x - b.x, s.pilot.z - b.z); def.setup?.(s, b); set(s, b, 'enter');
    },
    hit(s, b, c) {
      if (def.tough) c.value /= def.tough; if (b.open && c.zone === 'weak') c.value *= 0.72; def.hit?.(s, b, c); if (c.silent) return; const st = this.states[b.state]; if (st.soak !== undefined && !b.open) c.value *= st.soak;
      const pass = b.open ? 1 : 0.4, left = b.hp - floorHp(b, this) + 0.5; if (b.stage < this.limits.length - 1) c.value = Math.min(c.value, Math.max(0, left) / pass);
    },
    step(s, b, dt) {
      if (b.stage < this.limits.length - 1 && b.hp <= b.max * this.limits[b.stage] + 1) return shift(s, b);
      const st = this.states[b.state], now = b.state, turnNo = b.t; def.each?.(s, b, dt); if (b.state !== now || b.t < turnNo) return;
      if (!st.run && st.face !== false && !b.open) face(s, b, dt);
      const done = st.step?.(s, b, dt); if (b.state !== now || b.t < turnNo || b.hp <= 0) return;
      if (done || (b.lasts && b.t >= b.lasts)) { if (st.to) { const to = typeof st.to === 'function' ? st.to(s, b) : st.to; if (to) return set(s, b, to);
        } if (b.state === now && b.t >= turnNo) next(s, b); }
    },
    death(s, b) { calm(s, b); dismiss(s, b); clearProps(s, b); for (const f of minions(s, b)) { s.foes = s.foes.filter(o => o !== f); s.emit('death',
      { foe: f, silent: true, dir: { x: 0, y: 0, z: -1 } }); } def.end?.(s, b); }
  };
}
// Point à viser, pour les robots d'essai et une éventuelle aide : { foe, part } ou { prop }, null = retenir son tir.
export function aimPoint(s, a) { if (!a) return null; if (a.prop) return { x: a.prop.x, y: a.prop.y, z: a.prop.z }; const q = a.part; return q ? s.local(a.foe, q.x, q.y, q.z) : { x: a.foe.x,
  y: (a.foe.y ?? 0) + a.foe.h * 0.65, z: a.foe.z }; }
export function defaultAim(s, b) {
  if (!b.parts) return { foe: b, head: b.open };
  const p = b.parts, q = p.find(o => o.hot && !o.off) ?? (b.open ? p.find(o => o.zone === 'weak' && !o.off) ?? p.find(o => o.zone === 'head' && !o.off) : undefined) ?? p.find(o => o.id === 'chest' && !o.off) ?? p.find(o => !o.off); return b.untouchable ? null : { foe: b, part: q };
}
