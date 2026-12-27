// Une nature de tir par fonction : (s, aim, w, shot) => { end, hit, ... }. Champs en plus pour le rendu :
//   ends[] (plombs, faisceaux multiples), arcs[] {a,b}, width (m), reach (m), angle (rad), side (±1, canons alternés),
//   launched (un projectile est parti : le suivre par 'launch' et s.projectiles), charging 0..1 (rien n'est tiré), form.
// shot : { power, source, from, mem } — source 'secondary' pour une arme automatique.
import { landed } from '../maps/murs.js';
import { norm } from '../core.js';
import { acid, aimPoint, along, blast, burn, chain, closest, freeze, interrupt, interceptRay, later, lead, mem, middle, muzzle, near, stagger, towards, turn } from './tools.js';

const src = shot => shot.source ?? 'main';
const opt = (w, shot, k = 1) => ({ damage: w.damage * (shot.power ?? 1) * k, source: src(shot), element: w.element });
const ramp = (s, w, shot) => (w.ramp && src(shot) === 'main' ? 1 + Math.min(w.ramp.max, (w.ramp.from ?? 0) + s.gun.firing * w.ramp.rate) : 1);

// Assaut contre un boss (D69) : l'arène tient le boss entre 15 et 30 m. Une arme courte y porte jusqu'au bout, à 85 % de sa force au-delà de sa portée ; les plombs y gardent au moins 90 % et une gerbe plus serrée ; une explosion y pèse un quart de plus, faute de foule.
const ARENA = 30, LONG = 0.85, GRAPE = 0.9, CHOKE = 0.55, LONE = 1.25;
// Siège contre la horde (D144) : un Cracheur vise les générateurs du fond depuis 23,5 m. Une arme courte y porte aussi, à la moitié de sa force au-delà de sa portée, et n'y repousse rien. Le Grand Siège a ses propres portées ; une secondaire garde la sienne.
// Même règle pour les plombs : gerbe resserrée, et au moins 80 % de leur force au loin.
const FIELD = 25, TAIL = 0.5, SHOT = 0.8, TIGHT = 0.55;
export const carry = (s, range) => (s.phase === 'combat' && !s.grand && range < FIELD ? FIELD : range);
export const fade = (s, range, l) => (s.phase === 'combat' && l > range ? TAIL : 1);
// Effets d'une arme sur la cible touchée, lus dans sa fiche. Appelé par le crochet 'hit' pour tout tir qui porte son arme.
export function contact(s, c) {
  const w = c.weapon, f = c.foe; if (!w || (f.immune?.includes(w.element) && !(s.sum('ignoreResist', { foe: f, element: w.element }) > 0))) return;
  if (w.falloff && !c.area) c.value *= Math.max(s.phase === 'boss' ? GRAPE : s.phase === 'combat' && !s.grand && c.source === 'main' ? Math.max(SHOT, w.falloff[2]) : w.falloff[2], Math.min(1, 1 - (c.distance - w.falloff[0]) / (w.falloff[1] - w.falloff[0]) * (1 - w.falloff[2])));
  if (s.phase === 'boss' && w.radius && w.area && c.area && (f.boss || f.annexe)) c.value *= LONE;
  if (w.duel && s.phase === 'boss' && (f.boss || f.annexe || (w.duel > 1 && f.minion))) c.value *= w.duel;
  if (w.shieldBreak && f.shield > 0) f.shield = Math.max(0.01, f.shield - c.value * w.shieldBreak);
  if (w.slowBy) s.slow(f, w.slowBy, w.slowFor ?? 1);
  if (w.burn) burn(s, f, w.burn, w.burnFor, w.burnStack);
  if (w.acid) acid(s, f, w.acid);
  if (w.push && !c.area) { const l = Math.hypot(c.d.x, c.d.z) || 1; const by = [f, c.d.x / l * w.push, c.d.z / l * w.push]; if (s.volley) s.volley.push(by); else s.push(...by); }
  if (w.stun) stagger(s, f, w.stun);
  if (w.silence) interrupt(s, f, w.silence);
  if (w.noRegen) f.noRegen = Math.max(f.noRegen ?? 0, w.noRegen);
  if (w.freezeAt) { f.chill = (f.chilled > 0 ? f.chill : 0) + 1; f.chilled = 3; if (f.chill >= w.freezeAt && !isStill(f)) { f.chill = 0; freeze(s, f, w.freezeFor ?? 1.2);
    for (const run of w.frozen ?? []) run(s, f, w); } }
  // Givre autour du point touché : une part des dégâts et le froid, sans le ralentir deux fois ni pousser (W017).
  if (w.hoar && !c.area && c.source === 'main') { const list = near(s, f.x, f.z, w.hoar, f); if (list.length) s.emit('hoar', { p: c.p, foe: f, list: list.map(middle) }); for (const o of list) s.damage(o, 'torso', w.hoarShare, middle(o), c.d, c.distance, { damage: w.damage, source: 'main', element: w.element, area: true, weapon: w }); }
  for (const run of w.touch ?? []) run(s, c, w);
}
const isStill = f => f.frozen > 0;

// --- Projectiles --------------------------------------------------------------------------------
// Détonation : souffle autour, puis suites de l'arme (w.after).
export function detonate(s, p) {
  if (p.spent) return; p.spent = p.dead = true; const w = p.weapon, y = Math.max(0.1, p.y), foes = p.direct ? [p.direct] : [];
  const r = p.blast ? blast(s, { x: p.x, y, z: p.z, r: p.blast, damage: p.damage * (p.splash ?? 1), element: p.element, source: p.source, kind: p.kind, knock: w.knock ?? 1,
    falloff: w.falloffArea ?? 0.5, weapon: w, direct: p.direct }) : { foes, kills: foes.filter(f => f.hp <= 0) };
  if (r.foes.length && p.source === 'main' && !p.fragment) s.stats.hits++;
  if (!p.fragment) for (const run of w.after ?? []) run(s, { ...r, p, w, x: p.x, y, z: p.z, source: p.source });
  p.over?.(s, p, r);
}
const strike = (s, p, f, h) => s.damage(f, h.zone, 1, { x: p.x, y: p.y, z: p.z }, norm({ x: p.vx, y: p.vy, z: p.vz }), p.t * 20, { damage: p.damage, source: p.source, element: p.element, part: h.part,
  weapon: p.weapon });
// Contact : dégâts pleins à la zone touchée, puis détonation.
function crash(s, p, f, h) { if (p.stuck) return true; if (p.weapon.sticky && !f.boss) { p.stuck = f; p.g = p.vx = p.vy = p.vz = 0; p.life = p.t + 0.5; return true; } p.direct = f; p.zone = h.zone; p.part = h.part; strike(s, p, f, h);
  detonate(s, p); s.emit('impact', { projectile: p }); return true; }
// Traverse : garde sa course jusqu'à p.through cibles.
function pass(s, p, f, h) { strike(s, p, f, h); p.count = (p.count ?? 0) + 1; if (p.count > p.through) { detonate(s, p); s.emit('impact', { projectile: p }); } return true; }

// Fusée de proximité, pendant l'assaut : un explosif qui frôle ce qu'il visait éclate au plus près au lieu de passer derrière.
const fused = (s, w, to, step) => { const f = s.phase === 'boss' && w.radius && (to.foe?.boss || to.foe?.annexe) ? to.foe : null; if (!f) return {}; const at = { x: to.x - f.x, y: to.y - (f.y ?? 0), z: to.z - f.z }; let best = Infinity;
  return { step(s, p, dt) { step?.(s, p, dt); if (p.dead || p.stuck || !(f.hp > 0)) return; const l = Math.hypot(f.x + at.x - p.x, (f.y ?? 0) + at.y - p.y, f.z + at.z - p.z); if (l < best) best = l; else if (best < w.radius * 0.7) { detonate(s, p); s.emit('impact', { projectile: p }); } } }; };

// Départ depuis le canon vers le point visé, chute compensée.
export function send(s, aim, w, shot, more = {}) {
  const from = muzzle(s, shot), speed = (more.speed ?? w.speed) * (1 + s.sum('shotSpeed')), g = more.g ?? w.g ?? 0; let to = more.to ?? aimPoint(s, aim, w.far ?? 45); const tip = fused(s, w, to, more.step);
  to = lead(s, to, Math.hypot(to.x - from.x, to.z - from.z) / speed); const d = towards(from, to), l = Math.hypot(to.x - from.x, to.y - from.y, to.z - from.z) || 1, t = l / speed, o = along(from, d,
    Math.min(1.3, l * 0.3));
  const p = s.launch({ x: o.x, y: o.y, z: o.z, vx: d.x * speed, vy: d.y * speed + g * t / 2, vz: d.z * speed, g, r: w.size ?? 0.15, blast: w.radius ?? 0,
    damage: w.damage * (shot.power ?? 1) * (w.share ?? 1), element: w.element, source: src(shot), weapon: w, kind: w.visual.shape, life: w.life ?? 4, bounce: w.bounce ?? 0, splash: w.splash ?? 1,
    shot, aimed: to, onHit: crash, onEnd: detonate, ...more, ...tip });
  return { end: { x: to.x, y: to.y, z: to.z }, hit: false, launched: true, projectile: p };
}
export function lob(s, aim, w, shot, more = {}) {
  const from = muzzle(s, shot), g = w.g ?? 22; let to = more.to ?? aimPoint(s, aim, 45); const tip = fused(s, w, to, more.step), high = s.phase === 'boss' && to.foe?.y > 1 ? to.y : 0.1; const T = s.grand ? Math.min(2.4, 0.5 + Math.hypot(to.x - from.x, to.z - from.z) / 48) : Math.min(w.flight ?? 1.1, 0.35 + Math.hypot(to.x - from.x, to.z - from.z) / 24); to = lead(s, to, T);
  const p = s.launch({ x: from.x, y: from.y + 0.3, z: from.z - 0.4, vx: (to.x - from.x) / T, vy: (high - from.y) / T + g * T / 2, vz: (to.z - from.z + 0.4) / T, g, r: w.size ?? 0.2, blast: w.radius,
    damage: w.damage * (shot.power ?? 1) * (w.share ?? 1), element: w.element, source: src(shot), weapon: w, kind: w.visual.shape, life: T + 1, splash: 1, shot, onHit: (s, p, f,
    h) => (p.vy < 0 ? crash(s, p, f, h) : (p.struck.pop(), true)), onEnd: detonate, ...more, ...tip });
  if (!w.hush) s.emit('lob', { x: to.x, z: to.z, r: w.radius, seconds: T, element: w.element, projectile: p }); for (const run of w.departure ?? []) run(s, { x: to.x, z: to.z, T, w, p });
  return { end: { x: to.x, y: 0.05, z: to.z }, hit: false, launched: true, projectile: p };
}

// --- Formes continues ---------------------------------------------------------------------------
// Tous les corps dans un cône partant de la plateforme.
export function cone(s, aim, w, shot, { angle = w.angle, reach = w.range, k = 1, aside = 0, props = true } = {}) {
  const own = reach; if (s.phase === 'boss') reach = Math.max(reach, ARENA); else if (own === w.range && src(shot) === 'main') reach = carry(s, own);
  const from = muzzle(s, shot), to = aimPoint(s, aim, reach), d = turn(towards(from, to), aside), flat = Math.hypot(d.x, d.z) || 1, power = k * (w.share ?? 1) * ramp(s, w, shot), aimed = (w.kind === 'cone' || w.seeks) && !aside && src(shot) === 'main' ? shown(s, aim) : null; let count = 0;
  for (const f of [...s.foes]) {
    if (f.hp <= 0 || f.untouchable) continue; const dx = f.x - from.x, dz = f.z - from.z, l = Math.hypot(dx, dz); if (l > reach + f.r) continue;
    const cos = (dx * d.x + dz * d.z) / (l * flat || 1), open = angle + Math.atan2(f.r, l); if (cos < Math.cos(open)) continue; const y = from.y + d.y / flat * l;
      if (y > (f.y ?? 0) + f.h + 1.4 || y < (f.y ?? 0) - 1.8) continue;
    const h = aimed?.foe === f ? aimed : null; count++; s.damage(f, h?.zone ?? 'torso', l < own * 0.75 ? 1 : s.phase === 'boss' ? (reach > own ? LONG : 0.65) : l > own + f.r ? TAIL : 0.65, middle(f), d, l, { ...opt(w, shot, power), area: true, weapon: w, ...(h && { part: h.part }) });
    if (w.push && l <= own + f.r) s.push(f, d.x / flat * w.push, d.z / flat * w.push);
  }
  if (props) for (const p of [...s.props]) { const l = Math.hypot(p.x - from.x, p.z - from.z); if (l < reach && ((p.x - from.x) * d.x + (p.z - from.z) * d.z) / (l * flat) > Math.cos(angle)) s.hitProp(p,
    w.damage * power); }
  if (src(shot) === 'main') mem(s).targets = count;
  return { end: along(from, d, reach), hit: count > 0, reach, angle, targets: count, dir: d };
}
// Faisceau : rayon précis au centre, tube large autour. sweep : écart en radians.
export function ray(s, aim, w, shot, k = 1, sweep = 0) {
  const a = sweep ? { o: aim.o, d: turn(aim.d, sweep) } : aim, power = k * ramp(s, w, shot), r = s.hitscan(a, w, opt(w, shot, power)); if (!w.width) return { ...r, width: 0.08 };
  const main = s.trace(a.o, a.d)?.foe, L = Math.hypot(r.end.x - a.o.x, r.end.z - a.o.z) + (w.pierce ? 20 : 1.5), flat = Math.hypot(a.d.x, a.d.z) || 1, ux = a.d.x / flat, uz = a.d.z / flat; let hit = r.hit;
  for (const f of [...s.foes]) { if (f === main || f.hp <= 0 || f.untouchable) continue; const dx = f.x - a.o.x, dz = f.z - a.o.z, t = dx * ux + dz * uz;
    if (t < 2 || t > L || Math.abs(dx * uz - dz * ux) > w.width + f.r) continue; hit = true; s.damage(f, 'torso', 0.7, middle(f), a.d, t, { ...opt(w, shot, power), area: true, weapon: w }); }
  return { ...r, hit, width: w.width };
}
// Pendant l'assaut, une arme qui cherche seule sa cible frappe la pièce que l'on vise vraiment : pied, racine, émetteur.
export const shown = (s, aim) => { const h = s.phase === 'boss' ? s.trace(aim.o, aim.d) : null; return h && (h.zone === 'prop' ? !h.foe.wall : h.foe.boss || h.foe.annexe) ? h : null; };
// Verrouillage souple : la cible la plus proche du réticule, en angle.
function lock(s, { o, d }, reach, open) {
  let best = null, score = Math.cos(open); for (const f of s.foes) { if (f.hp <= 0 || f.untouchable) continue; const m = middle(f), l = Math.hypot(m.x - o.x, m.y - o.y, m.z - o.z);
    if (l > reach) continue; const cos = ((m.x - o.x) * d.x + (m.y - o.y) * d.y + (m.z - o.z) * d.z) / l + Math.min(0.02, f.r / l * 0.05); if (cos > score) { score = cos; best = f; } } return best;
}
// L'arc cherche depuis l'appareil, 4 m derrière le canon : la portée de siège en tient compte.
const reachOf = (s, w) => { const far = carry(s, w.range); return far > w.range ? far + 4 : w.range; };
// Trait qui traverse tout. through : ignore aussi le décor.
export function pierceAll(s, { o, d }, w, shot, { k = 1, most = 12, through = false, keep = 1 } = {}) {
  const struck = [], points = []; let power = 1, end = null, hit = false;
  for (let i = 0; i < most; i++) { const h = s.trace(o, d, struck); if (!h || h.t > (w.reach ?? 90)) break; struck.push(h.foe); end = along(o, d, h.t);
    if (h.zone === 'prop') { s.hitProp(h.foe, w.damage); hit ||= !h.foe.wall; if (through) continue; end = landed(end, h); return { end, hit, points }; } hit = true; points.push(end); s.damage(h.foe, h.zone, power, end, d, h.t, {
    ...opt(w, shot, k), part: h.part, weapon: w }); power *= keep; }
  const far = s.grand ? 260 : 70, t = d.y < -1e-3 ? Math.min(far, -o.y / d.y) : far; return { end: { ...along(o, d, t), miss: !hit, ground: t < far }, hit, points };
}

export const FIRE = {
  // Balle : traverse et ricoche avec les outils du moteur. Double canon : départs alternés qui convergent au réticule.
  bullet(s, aim, w, shot) {
    let a = aim, side; const m = mem(s, shot);
    if (w.twin) { side = m.side = m.side === 1 ? -1 : 1; const to = aimPoint(s, aim), l = Math.hypot(aim.d.x, aim.d.z) || 1, o = { x: aim.o.x - aim.d.z / l * 0.35 * side, y: aim.o.y,
      z: aim.o.z + aim.d.x / l * 0.35 * side }; a = { o, d: towards(o, to) }; }
    const before = s.trace(a.o, a.d)?.foe, r = s.hitscan(a, w, opt(w, shot)); if (w.intercept) interceptRay(s, a.o, a.d, w.intercept);
    if (shot.burst) blast(s, { ...r.end, r: 2.6, damage: w.damage * shot.burst, source: src(shot), kind: 'confetti' });
    const out = { ...r, side }; for (const run of w.shot ?? []) run(s, { aim: a, r, w, shot, m, foe: r.hit && before?.h ? before : null, out }); return out;
  },
  // Gerbe de plombs. Chaque plomb est une vraie balle.
  pellets(s, aim, w, shot) {
    const ends = [], seen = s.gun; let hit = false; seen.blastSet = new Set();
    s.volley = []; // une gerbe frappe d'un bloc : la poussée vient après le dernier plomb, sinon les premiers éloignent la cible des suivants
    for (let i = 0; i < w.pellets; i++) { const r = s.hitscan({ o: aim.o, d: s.scatter(aim.d, w.pattern * (s.phase === 'boss' ? CHOKE : s.phase === 'combat' && !s.grand && src(shot) === 'main' ? TIGHT : 1)) }, w, opt(w, shot, 1 / w.pellets)); hit ||= r.hit; ends.push(r.end); }
    const volley = s.volley; s.volley = null; for (const by of volley) if (by[0].hp > 0) s.push(...by);
    const r = { end: ends[0], ends, hit, targets: seen.blastSet.size }; seen.blastSet = null; for (const run of w.shot ?? []) run(s, { aim, r, w, shot, m: mem(s, shot) }); return r;
  },
  shell(s, aim, w, shot) { return send(s, aim, w, shot); },
  // Grenade : rebondit une fois, explose au contact. line : plusieurs grenades échelonnées.
  grenade(s, aim, w, shot) {
    if (!w.line) return send(s, aim, w, shot, { bounce: 1, step: ride }); const to = aimPoint(s, aim, 45), from = muzzle(s, shot), d = towards(from, { ...to, y: from.y }); let r;
    for (let i = 0; i < w.line; i++) r = send(s, aim, w, { ...shot, power: (shot.power ?? 1) * 0.42 }, { to: i ? { x: to.x + d.x * i * 2.6, y: 0.1, z: to.z + d.z * i * 2.6 } : to, step: ride }); return r;
  },
  // Roquette guidée au réticule : elle suit s.aimPoint tant qu'elle vole. Une secondaire suit sa cible.
  rocket(s, aim, w, shot) { const r = send(s, aim, w, shot, { step: steer }); r.projectile.goal = shot.source === 'secondary' ? shot.target : null; return r; },
  // Tête chercheuse : verrouille une cible, l'autre ogive prend la suivante.
  seeker(s, aim, w, shot) {
    // Face à un boss, l'ogive vise la pièce qu'on lui montre (pied, racine, émetteur), pas le milieu du corps.
    const seen = s.phase === 'boss' && !shot.target ? s.trace(aim.o, aim.d) : null; if (seen?.zone === 'prop') return send(s, aim, w, shot);
    const first = shot.target ?? (seen?.foe?.boss || seen?.foe?.annexe ? seen.foe : null) ?? w.prefer?.(s) ?? lock(s, aim, s.grand ? 180 : 70, 0.22), mark = first && first === seen?.foe ? seen.part : null; let r;
    for (let i = 0; i < (w.heads ?? 1); i++) { const goal = i ? closest(near(s, first?.x ?? 0, first?.z ?? -15, 12, first), first?.x ?? 0, first?.z ?? -15) ?? first : first;
      r = send(s, { o: aim.o, d: turn(aim.d, i ? 0.25 : w.heads > 1 ? -0.25 : 0) }, w, { ...shot, power: (shot.power ?? 1) / (w.heads > 1 ? 1.6 : 1) }, { goal, mark: goal === first ? mark : null, homing: goal === first && mark ? 0 : w.homing, step: relock }); } return r;
  },
  mortar(s, aim, w, shot) { if (!w.salvo) return lob(s, aim, w, shot); let r; const to = aimPoint(s, aim, 45); for (let i = 0; i < w.salvo; i++) { const a = i * 6.283 / w.salvo + 0.6;
    r = lob(s, aim, w, { ...shot, power: (shot.power ?? 1) * 0.42 }, { to: { ...to, foe: i ? null : to.foe, x: to.x + (i ? Math.cos(a) * 1.9 : 0), z: to.z + (i ? Math.sin(a) * 1.9 : 0) } }); } return r; },
  // Sphère lente. through : traverse ; field : attire les corps en vol.
  orb(s, aim, w, shot) { return send(s, aim, w, shot, { step: drift }); },
  blade(s, aim, w, shot) { return send(s, aim, w, shot, { through: w.through, onHit: pass, blast: 0 }); },
  // Billes rebondissantes : de cible en cible, puis au sol.
  balls(s, aim, w, shot) { let r; for (let i = 0; i < w.pellets; i++) r = send(s, { o: aim.o, d: s.scatter(aim.d, w.pattern) }, w, { ...shot, power: (shot.power ?? 1) / w.pellets }, {
    bounce: 2, hops: w.hops, g: 5, blast: 0, onHit: hop, over: (s, p) => { if (!p.count) for (const run of w.lost ?? []) run(s, p); } }); return r; },
  cone(s, aim, w, shot) { const r = cone(s, aim, w, shot); if (w.jets) { r.jets = [-0.3, 0.3].map(a => cone(s, aim, w, shot, { aside: a, k: 0.55 }).end); r.ends = [r.end, ...r.jets];
    } for (const run of w.shot ?? []) run(s, { aim, r, w, shot, m: mem(s, shot) }); return r; },
  // Onde sonique : cône large qui traverse tout, plaques comprises.
  wave(s, aim, w, shot) { const r = cone(s, aim, w, shot); s.emit('wave', { from: muzzle(s, shot), dir: r.dir, reach: r.reach, angle: r.angle, element: w.element });
    if (w.echo) later(s, 0.35, () => { cone(s, aim, w, shot, { k: 0.3 }); s.emit('wave', { from: r.end, dir: { x: -r.dir.x, y: 0, z: -r.dir.z }, reach: r.reach, angle: r.angle, element: w.element });
    }); return r; },
  beam(s, aim, w, shot) {
    const r = ray(s, aim, w, shot), first = s.trace(aim.o, aim.d)?.foe; r.ends = [r.end];
    if (w.prism) { const f = closest(near(s, r.end.x, r.end.z, 9, first), r.end.x, r.end.z); if (f) { const b = middle(f); s.damage(f, 'torso', 1, b, aim.d, 12, { ...opt(w, shot, w.prism * ramp(s, w,
      shot)), weapon: w }); r.ends.push(b); } }
    if (w.sweep) r.ends.push(ray(s, aim, w, shot, 0.5, Math.sin(s.time * 5) * w.sweep).end);
    for (const run of w.shot ?? []) run(s, { aim, r, w, shot, m: mem(s, shot), foe: first?.h ? first : null }); return r;
  },
  pulse(s, aim, w, shot) { const m = mem(s, shot); m.beat = (m.beat ?? 0) + 1; const k = w.bigBeat && m.beat % 8 === 0 ? w.bigBeat : m.beat % 4 === 0 ? 1.6 : 0.8, r = s.hitscan(aim, w, opt(w, shot,
    k)); return { ...r, beat: m.beat % 8, strong: k > 1 }; },
  arc(s, aim, w, shot) {
    const seen = shot.target ? null : shown(s, aim), from = muzzle(s, shot); if (seen?.zone === 'prop') { const end = landed(along(aim.o, aim.d, seen.t), seen); s.hitProp(seen.foe, w.damage * (shot.power ?? 1)); return { end, hit: true, arcs: [{ a: from, b: end }] }; }
    const f = shot.target ?? seen?.foe ?? lock(s, aim, shot.source === 'secondary' ? w.range : reachOf(s, w), w.lock); if (!f) { const end = along(from, aim.d, 7); return { end, hit: false, arcs: [{ a: from, b: end }] }; }
    const arcs = chain(s, from, f, { ...opt(w, shot, fade(s, w.range, Math.hypot(f.x - from.x, f.z - from.z) - f.r)), jumps: w.jumps, range: w.jump, fall: 0.6, weapon: w, at: seen }); for (const run of w.shot ?? []) run(s, { w, shot, m: mem(s, shot), foe: f });
      return { end: middle(f), hit: true, arcs, ends: arcs.map(a => a.b) };
  },
  // Lance : le premier appel charge, l'effet ARSENAL relâche (releaseLance). Une secondaire tire toujours à pleine charge.
  lance(s, aim, w, shot) { if (src(shot) !== 'main') return pierceAll(s, aim, w, shot, { most: w.most ?? 8 }); const g = s.gun; if (!g.lance) { g.lance = { t: 0, power: shot.power ?? 1 };
    s.emit('chargeStart', { weapon: w.id }); } return { end: aimPoint(s, aim), hit: false, charging: Math.min(1, g.lance.t / w.full) }; },
  rail(s, aim, w, shot) { const r = pierceAll(s, aim, w, shot, { most: 16, through: w.through }); r.width = 0.12; for (const run of w.shot ?? []) run(s, { aim, r, w, shot, m: mem(s, shot) }); return r; },
  // Maillet géant : tombe du ciel sur le réticule.
  hammer(s, aim, w, shot) { const to = aimPoint(s, aim, 40); s.emit('hammer', { x: to.x, z: to.z, r: w.radius, seconds: 0.25 }); later(s, 0.25, () => { const r = blast(s, {
    x: to.x, z: to.z, r: w.radius, ...opt(w, shot), kind: 'maillet', knock: 3, weapon: w, y: 0.6 }); if (r.foes.length && src(shot) === 'main') s.stats.hits++;
    for (const f of r.foes) f.squashed = 1.5; }); return { end: to, hit: false, launched: true }; },
  // Bulles : lentes, elles enferment la cible, la soulèvent puis éclatent.
  bubble(s, aim, w, shot) { return send(s, { o: aim.o, d: aim.d }, w, shot, { step: (s, p, dt) => { p.vy += Math.sin(p.t * 6) * dt * 1.5; } }); }
};

// --- Conduite des projectiles -------------------------------------------------------------------
function ride(s, p) { if (p.stuck) { if (p.stuck.hp <= 0) { p.life = p.t; return; } const m = middle(p.stuck); p.x = m.x; p.y = m.y; p.z = m.z; p.vy = 0; } }
function head(p, to, k) { const v = Math.hypot(p.vx, p.vy, p.vz) || 1, n = towards(p, to), m = norm({ x: p.vx / v + n.x * k, y: p.vy / v + n.y * k, z: p.vz / v + n.z * k }); p.vx = m.x * v;
  p.vy = m.y * v; p.vz = m.z * v; }
function steer(s, p, dt) { const to = p.goal?.hp > 0 ? middle(p.goal) : p.source === 'main' ? s.aimPoint : null; if (to && Math.hypot(to.x - p.x, to.z - p.z) > 1) head(p, to, Math.min(1,
  p.weapon.homing * dt)); }
function relock(s, p, dt) { if (p.mark) { if (p.goal?.hp > 0 && !p.mark.off) return head(p, s.local(p.goal, p.mark.x, p.mark.y, p.mark.z), Math.min(1, p.weapon.homing * dt)); p.mark = null; p.homing = p.weapon.homing; }
  if (!(p.goal?.hp > 0) || p.goal.untouchable) p.goal = closest(near(s, p.x, p.z, 18), p.x, p.z); }
function drift(s, p, dt) { const w = p.weapon; if (w.field) for (const f of near(s, p.x, p.z, w.field)) { if (f.boss || f.heavy) continue;
  const l = Math.hypot(p.x - f.x, p.z - f.z) || 1, k = Math.min(l, 2.5 * dt); f.x += (p.x - f.x) / l * k; f.z += (p.z - f.z) / l * k; } for (const run of w.steps ?? []) run(s, p, dt); }
function hop(s, p, f, h) {
  strike(s, p, f, h); p.count = (p.count ?? 0) + 1; if (p.hops-- <= 0) { detonate(s, p); return true; }
  const next = closest(near(s, p.x, p.z, 8, p.struck), p.x, p.z), v = Math.hypot(p.vx, p.vy, p.vz); if (!next) { p.vx = -p.vx * 0.5; p.vy = 3; p.vz = -p.vz * 0.5; p.life = Math.min(p.life, p.t + 0.8);
    return true; } const d = towards(p, middle(next)); p.vx = d.x * v; p.vy = d.y * v; p.vz = d.z * v; return true;
}
// Fin de charge : puissance selon le temps tenu.
export function releaseLance(s, aim) {
  const g = s.gun, w = s.base, q = g.lance.t / w.full, shot = { power: g.lance.power * (w.over && q >= 1 ? 1 + (w.over - 1) * Math.min(1, (g.lance.t - w.full) / (w.hold - w.full)) : q >= (w.snap ?? 1) ? 1 : Math.max(0.25, q)) },
    full = w.over && g.lance.t >= w.hold; g.lance = null;
  const r = pierceAll(s, aim, w, shot, { most: w.most ?? 14 }); r.width = full ? 0.35 : 0.14; if (r.hit) s.stats.hits++; for (const run of w.shot ?? []) run(s, { aim, r, w, shot, m: mem(s) });
    s.emit('fire', { ...r, weapon: s.weapon, kind: w.kind, released: Math.min(1, q), power: shot.power });
}
