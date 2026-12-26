// Images continues qui suivent l'état de la partie : super-arme, signatures, dangers annoncés, tirs en vol, zones, états des infectés, boucliers, objets et alliés.
// Appelé à chaque image avant turret, gens, horde et fx.update. step = 0 en pause : tout reste affiché, rien n'avance.
import { soil } from './soil.js';
import { G } from '../render/env.js';
import { SUPER, VARIANT, SUPER_COLOR } from '../render/fx/supers.js';
import { HERO, DUO, scene } from '../render/fx/heroes.js';
import { Cast } from '../render/fx/props.js';
import { Drones } from '../render/machines.js';
import { elementOf } from '../render/fx/styles.js';
import { attachScreen, drawScreen } from '../render/fx/screen.js';
import { superScene } from './events.js';
import { wings } from './wings.js';
import { earth } from './earth.js';

const rnd = a => (Math.random() - 0.5) * 2 * a, often = (dt, n) => dt > 0 && Math.random() < dt * n;
const LEFT = { judgment: 4 };
const outfit = (app, g, fx, step) => soil(app.pilot, g, step);
const JOB = [syncMachine, superweapon, hero, outfit, dangers, flying, infected, network, pilot, pieces, wings, earth];
export function drawSpectacle(app, step) {
  if (app.staged !== app.scene) { app.staged = app.scene; app.cast = new Cast(app.scene, app.fx); app.drones = new Drones(app.scene, app.fx); app.turret.fx = app.fx; attachScreen(app.post.grade); }
  if (app.played !== app.game) { app.played = app.game; app.cast.clear(); app.duoId = null; app.mood = null; app.pierced = 0; }
  const { fx, game: g, options } = app; fx.calm = !!options.calm; fx.map = app.mapId ?? 'M001'; app.mood = null; app.holeGoal = 0; for (const job of JOB) try { job(app, g, fx, step, app.time); } catch (error) { if (!(app.broken ??= new Set()).has(job.name)) { app.broken.add(job.name); console.error(`spectacle « ${job.name} »`, error); } }
  // Le ciel percé par l'arme du Judgment le reste, à peine refermé, tant que dure le boss.
  if (g.phase === 'judgment') app.pierced = Math.max(app.pierced ?? 0, app.holeGoal); else if (g.phase !== 'boss') app.pierced = 0; else if (app.pierced) app.holeGoal = Math.max(app.holeGoal, app.pierced * 0.72);
  app.hole += (app.holeGoal - app.hole) * Math.min(1, step * 1.6); if (app.sky?.uniforms.uHole) app.sky.uniforms.uHole.value = app.hole; drawScreen(app.post.grade, app.camera, fx.heats, app.mood, options.motion, step || 1 / 60);
}

// Arme, plateforme, tourelles annexes et état des modules : suit la simulation, même après un échange en plein combat.
function syncMachine(app, g) {
  if (app.mode !== 'fight') return; const { turret } = app, own = app.profile?.data ?? {}, s = app.shown ??= {}, livery = g.config?.livery ?? own.platforms?.[g.platform]?.livery ?? own.livery, paint = own.weapons?.[g.weapon]?.paint;
  turret.tall = app.pilot?.fit?.S ?? 1;
  if (s.w !== g.weapon || s.e !== g.evolution || s.p !== paint) { s.w = g.weapon; s.e = g.evolution; s.p = paint; turret.weapon(g.weapon, { evolution: g.evolution ?? undefined, paint }); } if (g.platform && (s.t !== g.platform || s.l !== livery)) { s.t = g.platform; s.l = livery; turret.platform(g.platform, { livery }); }
  const list = (g.secondaries ?? []).map(o => o.weapon ?? o.id).join(); if (s.s !== list) { s.s = list; turret.secondaries((g.secondaries ?? []).map(o => ({ ...o, weapon: o.weapon ?? o.id }))); } if (g.hull) turret.damage(g.hull); app.gens.focus = g.pilot;
}
function superweapon(app, g, fx, step, t) {
  const u = g.super; if (!u || !SUPER[u.id]) { G.uScorch.value.w = Math.max(0, G.uScorch.value.w - step * 0.06); return; } const total = g.phase === 'judgment' ? LEFT.judgment : u.seconds ?? 6, now = g.phase === 'judgment' ? g.judgment ?? u.t : u.t, s = superScene(app, step); s.t = now; s.k = Math.min(1, now * 1.6 + 0.05) * Math.max(0, Math.min(1, u.k ?? (total - now) * 2.4 + 0.02)); if (u.k !== undefined) s.k = u.k;
  SUPER[u.id].step?.(fx, s); if (u.variant) VARIANT[u.variant]?.(fx, s, SUPER_COLOR[u.id]); if (app.scorch && ['SW01', 'SW05'].includes(u.id)) G.uScorch.value.set(s.b.x, s.b.z, 5 * s.k, 1);
}
function hero(app, g, fx, step) {
  if (!step || app.mode !== 'fight') return; const on = g.signature > 0, H = HERO[g.hero]; if (on && H) { const s = scene(app, step); s.left = g.signature; H.tick(fx, s); } const left = g.duo?.left ?? g.duoLeft ?? g.duoTime ?? (typeof g.activeDuo === 'object' ? g.activeDuo?.left : 0) ?? 0;
  const id = g.duoActive?.id ?? g.activeDuo?.id ?? app.duoId, d = id && DUO[id]; if (d) { app.duoT = (app.duoT ?? 0) + step; if (left > 0 || app.duoT < 6) d.tick(fx, scene(app, step)); else { app.duoId = null; app.duoT = 0; } } else app.duoT = 0;
}
function dangers(app, g, fx, step, t) {
  fx.tracks = g.map?.tracks; fx.telegraphs(g.telegraphs); fx.zones(g.zones, step); const b = g.boss, y = fx.floor(0, 0);
  // Onde du couperet (Executioner) : la moitié du rail visée, puis la vague qui avance.
  if (b && g.phase === 'boss' && b.id === 'B001' && b.state === 'raise') fx.telegraphs([{ kind: 'wave', side: b.side, t: b.t, seconds: b.lasts || 1.1, uid: 1 }]); for (const w of g.waves ?? []) { const x = w.side * 7.6; fx.areas.put(x, y + 0.08, w.z, 7, 1.1, 0, 12, [2.6, 0.8, 0.3], 1, 1, 0, 0, 3); fx.volumes.keep('onde' + w.side, { kind: 'light', x, y, z: w.z, r: 0.5, h: 0.1 }); if (step) for (let i = 0; i < 3; i++) { const p = w.side * (1 + Math.random() * 13); fx.debris.one('rock', { x: p, y: 0.1, z: w.z, vx: rnd(1), vy: 3 + Math.random() * 3, vz: 2, s: 0.16, color: 0x4a4541, life: 0.9 }); if (Math.random() < 0.6) fx.dust(p, w.z, 1, 0.9); } }
  if (b?.state === 'drag' && step) fx.sparks(b.x - 1, 0.1, b.z - 0.6, 4, 5);
  const l = g.gun?.landing; if (l && app.mode === 'fight') fx.areas.put(l.x, fx.floor(l.x, l.z) + 0.06, l.z, l.r, l.r, t * 0.3, 14, [0.9, 1.5, 1.9], 0.55, 0, 0, 0, 9);
}
function flying(app, g, fx, step) { const all = [g.projectiles, g.shotsInFlight, g.planted]; all.foe = g.shotsInFlight; fx.fly(all, step); }

// États des infectés : une image discrète par état, budget partagé.
const STATE = {
  frozen: (fx, p, f, dt) => { if (often(dt, 5)) fx.mist(p.x, p.y, p.z, [0.5, 0.65, 0.78], 0.22, 0.7); if (often(dt, 4)) fx.add('ice', p.x + rnd(f.r), p.y + rnd(0.6), p.z + rnd(f.r), { vy: -0.3, life: 0.7, s0: 0.07, s1: 0.02, r: 0.6, gr: 1.4, b: 2, pr: 3 }); }, burn: (fx, p, f, dt) => { if (often(dt, 12)) fx.fire(p.x + rnd(f.r * 0.7), p.y + rnd(0.5), p.z + rnd(f.r * 0.7), 0.55); if (often(dt, 3)) fx.smoke(p.x, p.y + 0.9, p.z, 0.3, 0.6, 0.04); fx.light(p.x, p.y, p.z, [1, 0.45, 0.14], 10, 5, 0.1); },
  stasis: (fx, p, f) => fx.volumes.keep('e' + f.uid, { type: 'shell', kind: 'frost', x: p.x, y: p.y, z: p.z, r: (f.h ?? 1.7) * 0.6, a: 0.5 }), bubbled: (fx, p, f) => fx.volumes.keep('e' + f.uid, { type: 'shell', kind: 'gravity', x: p.x, y: p.y, z: p.z, r: (f.h ?? 1.7) * 0.7, a: 0.7 }), charmed: (fx, p, f, dt) => { if (often(dt, 3)) fx.add('heart', p.x + rnd(0.3), p.y + 0.9, p.z, { vy: 0.7, life: 1, s0: 0.1, s1: 0.2, rot: 0, r: 2.6, gr: 0.8, b: 1.7, pr: 2, y0: -9 }); },
  blind: (fx, p, f, dt) => { if (often(dt, 3)) fx.add('star', p.x + rnd(0.3), p.y + 0.85, p.z + rnd(0.3), { life: 0.4, s0: 0.14, s1: 0.03, r: 2.6, gr: 2.4, b: 1.8, pr: 3, y0: -9 }); }, silenced: (fx, p, f, dt) => { if (often(dt, 1.6)) fx.add('bubble', p.x, p.y + 0.9, p.z + 0.2, { life: 0.6, s0: 0.5, s1: 0.1, r: 0.7, gr: 0.8, b: 1.2, pr: 3, y0: -9 }); }, disabled: (fx, p, f, dt) => { if (often(dt, 5)) fx.bolt(p, { x: p.x + rnd(0.7), y: p.y + rnd(0.8), z: p.z + rnd(0.5) }, [1, 1.7, 3], { life: 0.14, w: 0.04 }); },
  brittle: (fx, p, f, dt) => { if (often(dt, 4)) fx.add('ice', p.x + rnd(0.4), p.y + rnd(0.6), p.z, { vy: -1, g: 3, life: 0.5, s0: 0.06, s1: 0.03, r: 0.5, gr: 1.1, b: 1.7, pr: 3 }); }, traced: (fx, p, f, dt) => { if (often(dt, 5)) fx.add('glow', p.x, p.y + 1.1, p.z, { life: 0.25, s0: 0.22, s1: 0.12, r: 2.8, gr: 1.6, b: 0.4, pr: 2, y0: -9 }); }, purified: (fx, p, f, dt) => { if (often(dt, 4)) fx.add('glow', p.x + rnd(0.3), p.y, p.z, { vy: 0.8, life: 0.8, s0: 0.08, s1: 0.02, r: 1, gr: 2.5, b: 1.5, pr: 3, y0: -9 }); },
  dancing: (fx, p, f, dt) => { if (often(dt, 3)) fx.add('note', p.x + rnd(0.3), p.y + 0.8, p.z, { vy: 0.8, life: 0.9, s0: 0.16, s1: 0.12, rot: rnd(0.4), r: 1.6, gr: 1.3, b: 2.6, pr: 2, y0: -9 }); }, erring: (fx, p, f, dt) => { if (often(dt, 2)) fx.add('bubble', p.x, p.y + 1, p.z, { life: 0.5, s0: 0.1, s1: 0.4, r: 1.2, gr: 1.2, b: 1.6, pr: 3, y0: -9 }); }, noRegen: () => {}, healCut: (fx, p, f, dt) => { if (often(dt, 2)) fx.drip(p); }, fragile: (fx, p, f, dt) => { if (often(dt, 2)) fx.sparks(p.x, p.y, p.z, 1, 2); }
};
// Signe tenu au-dessus de la tête tant que l'état dure : une forme et une couleur par état, lisible de loin.
const ICON = { frozen: ['ice', [0.8, 1.7, 2.4]], charmed: ['heart', [3, 0.9, 1.6]], blind: ['star', [3.6, 2.7, 0.3], 0.75], silenced: ['bubble', [0.9, 1.1, 1.8]], disabled: ['pixel', [0.7, 2, 3]], brittle: ['ice', [1.6, 2, 2.4]],
  traced: ['halo', [2.8, 1.5, 0.3]], purified: ['plus', [1, 2.8, 1.4]], dancing: ['note', [2.6, 1.5, 2.2]], erring: ['bubble', [2, 1.7, 0.8]] };
const NAMES = Object.keys(STATE), MARK = { death: [1.8, 1.8, 1.7], crimson: [2.8, 0.3, 0.3], acid: [1.1, 2.6, 0.3], petal: [2.6, 1.2, 1.8] };
function infected(app, g, fx, step) {
  let room = 26; for (const f of g.foes ?? []) {
    if ((f.state === 'burrow' || f.state === 'swim') && step) { if (f.state === 'swim') { if (often(step, 9)) fx.add('bubble', f.x + rnd(0.4), 0.05, f.z + rnd(0.4), { vy: 0.25, life: 0.6, s0: 0.05, s1: 0.16, r: 0.5, gr: 0.75, b: 0.9, pr: 2 }); if (often(step, 2)) fx.ring(f.x, f.z, 1.2, [0.2, 0.3, 0.36], 0.7, 0.05); } else if (often(step, 14)) { fx.debris.one('rock', { x: f.x + rnd(0.4), y: 0.05, z: f.z + rnd(0.3), vx: rnd(1), vy: 1.6 + Math.random(), vz: rnd(1), s: 0.09, color: 0x4a3c30, life: 0.7 }); fx.dust(f.x, f.z, 1, 0.6); } }
    if (f.hidden) continue; const p = { x: f.x, y: (f.y ?? 0) + (f.h ?? 1.7) * 0.5, z: f.z }; if (f.guard > 0 || f.shielded > 0 || f.warded) fx.volumes.keep('b' + f.uid, { type: 'shell', kind: 'shield', x: p.x, y: p.y, z: p.z, r: (f.h ?? 1.7) * 0.62, a: 0.5 });
    if (room > 0) for (const n of NAMES) if (f[n] > 0 || f[n] === true) { STATE[n](fx, p, f, step); room--; const i = ICON[n]; if (i && often(step, 9)) fx.add(i[0], f.x, p.y + (f.h ?? 1.7) * 0.5 + 0.38, f.z, { life: 0.24, s0: i[2] ?? 0.42, s1: i[2] ?? 0.4, r: i[1][0], gr: i[1][1], b: i[1][2], pr: 2, y0: -9 }); } if (step && f.marks) for (const m in f.marks) if (MARK[m] && (f.marks[m] > 0 || f.marks[m] === true) && often(step, 6)) { const c = MARK[m]; fx.add('star', p.x, p.y + (f.h ?? 1.7) * 0.66, p.z, { life: 0.2, s0: 0.24, s1: 0.18, rot: 0.78, r: c[0], gr: c[1], b: c[2], pr: 1, y0: -9 }); }
    if (f.tether?.hp > 0 && often(step, 8)) fx.lines.add({ kind: 'link', a: p, b: { x: f.tether.x, y: (f.tether.y ?? 0) + 0.9, z: f.tether.z }, color: [0.8, 1.2, 2.2], w: 0.06, life: 0.18 }); if (f.ward?.hp > 0 && f.wardUntil > g.time && often(step, 5)) fx.lines.add({ kind: 'link', a: { x: f.ward.x, y: (f.ward.y ?? 0) + 1.4, z: f.ward.z }, b: p, color: [0.35, 0.8, 1.5], w: 0.04, life: 0.25 }); if (f.link?.hp > 0 && often(step, 6)) fx.lines.add({ kind: 'link', a: p, b: { x: f.link.x, y: (f.link.y ?? 0) + 0.9, z: f.link.z }, color: [1, 0.5, 2.2], w: 0.05, life: 0.22 });
    if (f.cloud > 0 && often(step, 7 * f.cloud)) { const q = Math.random() * 6.28, l = Math.random() * f.cloud; fx.mist(f.x + Math.cos(q) * l, 0.7, f.z + Math.sin(q) * l, [0.42, 0.38, 0.12], 0.3, 1.5); } if (f.regen && often(step, 5)) fx.plus(p.x + rnd(0.4), p.y + rnd(0.5), p.z, [0.7, 2.6, 1.1]); if (f.lit && often(step, 4)) fx.add('glow', p.x + rnd(0.4), p.y + rnd(0.7), p.z, { life: 0.5, s0: 0.1, s1: 0.02, r: 2.6, gr: 2.3, b: 1.6, pr: 3, y0: -9 });
    if (f.wet > 0 && often(step, 3)) fx.add('goo', p.x + rnd(f.r ?? 0.4), p.y, p.z, { g: 8, life: 0.5, s0: 0.05, s1: 0.05, r: 0.4, gr: 0.6, b: 0.8, pr: 3 });
  }
  // Infecté à bord : le danger se voit au-dessus de lui jusqu'à la riposte.
  for (const i of g.invaders ?? []) if (often(step, 9)) { const f = i.foe; fx.add('halo', f.x, (f.y ?? 0) + 1.9, f.z, { life: 0.16, s0: 0.5, s1: 0.8, r: 3, gr: 0.5, b: 0.2, pr: 0, y0: -9 }); }
}
// Bouclier posé sur un générateur et fils du réseau pendant une panne.
function network(app, g, fx, step) { for (const o of g.gens ?? []) { if (o.hp <= 0) continue; if (o.guard > 0) fx.volumes.keep('q' + (o.uid ?? o.slot), { type: 'shell', kind: 'guard', x: o.x, y: (o.y ?? 0) + 0.9, z: o.z, r: 1.55, a: Math.min(0.8, o.guard) }); } }
// Bouclier de la plateforme : bleu, bas et presque transparent pour ne rien cacher du rail, il pâlit à mesure qu'il s'use. Garde tenue : une coque ambrée, plus serrée, qui respire tant que la touche reste enfoncée.
function shields(g, fx, step, p, y) {
  if (p.shield > 0) { const k = Math.min(1, p.shield / Math.max(1, p.shieldFull ?? p.shield)); fx.volumes.keep('bouclier', { type: 'shell', kind: 'shield', x: p.x, y: y - 0.75, z: p.z, r: 1.7, a: 0.03 + 0.07 * k }); if (k < 0.5 && often(step, 3)) fx.sparks(p.x + rnd(1.3), y + rnd(0.8), p.z - 1.2, 2, 2, null, [0.5, 1.5, 2.6]); }
  else if (g.shield > 0) fx.volumes.keep('garde', { type: 'shell', kind: 'guard', x: p.x, y, z: p.z, r: 2.1, a: 0.35 });
  if (g.guarding) fx.volumes.keep('tenue', { type: 'shell', kind: 'guard', x: p.x, y: y - 0.6, z: p.z, r: 1.5, a: 0.12 });
}
function pilot(app, g, fx, step) {
  if (app.mode !== 'fight') return; const p = g.pilot, h = g.hull, y = (p.y ?? 0) + 1.3; if (g.gun?.halo > 0 || g.gun?.halo === true) fx.volumes.keep('halo', { kind: 'spiral', x: p.x, y: p.y ?? 0, z: p.z, r: 1.9, h: 2.4, color: elementOf(g.base?.element).color.map(v => v * 0.4), a: 0.5 }); shields(g, fx, step, p, y);
  if (!h) return; if (h.invisible > 0) fx.volumes.keep('voile', { type: 'shell', kind: 'electric', color: [0.5, 0.9, 1.3], x: p.x, y, z: p.z, r: 2.3, a: 0.45 }); if (h.volt > 30 && often(step, h.volt / 14)) fx.bolt({ x: p.x + rnd(1.3), y: y - 0.5, z: p.z + rnd(0.7) }, { x: p.x + rnd(1.6), y: y + rnd(0.7), z: p.z + rnd(0.9) }, [1.1, 1.8, 3.4], { life: 0.13, w: 0.04 }); if (h.jump && step) for (const s of [-1, 1]) { fx.fire(p.x + s * 0.8, y - 1.1, p.z + 0.4, 0.8); fx.light(p.x + s, y - 1, p.z, [1, 0.6, 0.25], 60, 10, 0.1); }
  if (h.breached && often(step, 9)) { fx.fire(p.x + rnd(0.6), y, p.z + 0.8, 0.8); fx.heat(p.x, y + 0.4, p.z + 0.7, 0.9, 0.7); } if (h.anchored && often(step, 1.5)) fx.dust(p.x + rnd(1.6), p.z, 1, 0.4);
  const q = g.gun?.lance; if (q) { const m = app.turret.muzzle, k = Math.min(1, q.t / (g.base?.full ?? 1)); fx.light(m.x, m.y, m.z, [0.7, 0.85, 1], 40 * k, 8, 0.08); if (often(step, 30 * k)) fx.vortex(m.x, m.y, m.z, 0.35 + 0.4 * k, 2, [1.8, 2.5, 3.6], 0.3); }
}
function pieces(app, g, fx, step, t) { app.cast.update(g, step, t); app.drones.update(g.drones, step, t, g.pilot); }
