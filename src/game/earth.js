// Ce que le décor garde des coups : flaques qui réagissent, traces dans la neige, lampes qui éclatent, coin de rue éteint, racines Genesis, haleine, poussière qui retombe, métal qui cloque.
// feel(app, e) reçoit chaque événement ; earth(app, g, fx, step) passe à chaque image. Que de l'image : ni règle, ni dégât, ni score.
import { G } from '../render/env.js';
import { Soil, Tread, dark, lit, blast, blow, hush, pulse, puddleAt, WAVE, SHOCK, CRYO, BLOOD, ROOTS } from '../render/soil.js';
import { elementOf } from '../render/fx/styles.js';
import { Contact } from '../render/contact.js';
import { stepSpray, foot, burstOf } from './spray.js';

const rnd = a => (Math.random() - 0.5) * 2 * a, WET = { electric: SHOCK, plasma: SHOCK, frost: CRYO };
const state = app => app.earth ??= { soil: new Soil([6, 9, 12][Math.min(2, app.quality ?? 0)]), tread: new Tread(), steps: new Map(), roots: [], calm: 0, breath: 0, guns: [] };
const surface = app => { const g = app.world?.ground; return g ? { y: g.mesh?.position.y ?? 0, room: g.room ?? 1 } : null; };
const water = (app, x, z) => { const s = surface(app); return s ? puddleAt(x, z, G.uWet.value, s.room) : 0; };
const once = (S, key, gap, now) => { const t = S[key] ?? -9; if (now - t < gap && now >= t) return false; S[key] = now; return true; };

// Un élément touche le sol en (x, z). size : rayon en mètres.
export function soak(app, x, z, element, size = 1.6, force = 1) {
  const S = state(app), key = elementOf(element).key, kind = WET[key], { fx } = app, s = surface(app); if (!s) return false;
  if (key === 'genesis') { S.soil.add(ROOTS, x, z, Math.max(2.6, size * 1.5), force); return true; }
  let hit = water(app, x, z); for (let i = 0; i < 6 && hit < 0.4; i++) hit = Math.max(hit, water(app, x + Math.cos(i) * size * 0.7, z + Math.sin(i) * size * 0.7)); if (hit < 0.4) return false;
  if (kind) S.soil.add(kind, x, z, kind === SHOCK ? Math.max(3.4, size * 1.7) : Math.max(1.5, size * 1.15), force);
  if (key === 'fire' || key === 'plasma') { S.soil.add(WAVE, x, z, size * 1.4, 0.5); for (let i = 0; i < 4 * fx.scale + 1; i++) fx.add('smoke', x + rnd(size * 0.6), s.y + 0.1, z + rnd(size * 0.6), { vx: rnd(0.3), vy: 1.1 + Math.random() * 0.8, vz: rnd(0.3), w: 0.8, drag: 0.6, life: 1.5 + Math.random(), s0: 0.25 * size, s1: 1.3 * size, a: 0.3, r: 0.55, gr: 0.58, b: 0.62, in: 6, pr: 3, turn: rnd(0.4), y0: s.y }); }
  if (key === 'frost') fx.mist(x, s.y + 0.2, z, [0.42, 0.56, 0.68], 0.25, size * 0.6);
  return true;
}
// Lampes du décor assez proches d'une décharge : les deux plus proches éclatent, jusqu'au lendemain.
export function pop(app, x, y, z, reach) {
  const w = app.world, { fx } = app; if (!w?.root) return 0; const S = state(app);
  if (S.world !== w || !S.bulbs) { S.world = w; S.bulbs = []; w.root.traverse(o => { if (o.isPointLight || o.isSpotLight || o.userData.light) S.bulbs.push(o); }); }
  const near = []; for (const o of S.bulbs) { const e = o.matrixWorld.elements, d = Math.hypot(e[12] - x, e[14] - z), up = e[13] - y; if (d < reach && up > -1 && up < 9 && e[13] > 1.2 && lit(e[12], e[13], e[14]) > 0.5) near.push({ x: e[12], y: e[13], z: e[14], d }); }
  near.sort((a, b) => a.d - b.d); let n = 0; const done = [];
  for (const l of near) { if (n >= 2) break; if (done.some(o => Math.hypot(o.x - l.x, o.z - l.z) < 2)) continue; done.push(l); if (!dark.put(`lampe${Math.round(l.x * 2)},${Math.round(l.z * 2)}`, l.x, l.y, l.z, 1.5)) break; n++; fx.after(0.05 + n * 0.09, () => { fx.sparks(l.x, l.y, l.z, 16, 5, null, [2.6, 2.4, 1.6]); fx.debris.burst('shard', l.x, l.y, l.z, 6, 2.6, 0.08, 0xcfe8ee, null, fx.floor(l.x, l.z)); if (!fx.calm) fx.flash(l.x, l.y, l.z, 0.7, [3, 2.7, 2]); fx.light(l.x, l.y, l.z, [1, 0.85, 0.6], 60, 9, 0.16); app.sound?.play?.('shatter', l.x, { z: l.z, gain: 0.5 }); }); }
  return n;
}
// Le métal cloque sous l'acide : des bulles gonflent, éclatent, laissent une fumerolle.
export function blister(fx, p, n = 5) { for (let i = 0; i < n; i++) fx.after(i * 0.16 + Math.random() * 0.1, () => { const x = p.x + rnd(0.22), y = p.y + rnd(0.2), z = p.z + 0.06 + Math.random() * 0.06; fx.add('goo', x, y, z, { life: 0.7, s0: 0.02, s1: 0.11, r: 0.3, gr: 0.24, b: 0.12, in: 9, pr: 2, y0: -9 }); fx.after(0.62, () => { fx.add('goo', x, y, z, { vx: rnd(0.8), vy: 0.8, vz: 0.6, g: 8, life: 0.4, s0: 0.05, s1: 0.02, r: 0.42, gr: 0.78, b: 0.06, pr: 3 }); fx.add('smoke', x, y, z, { vy: 0.6, life: 0.9, s0: 0.06, s1: 0.4, a: 0.3, r: 0.3, gr: 0.34, b: 0.16, pr: 3, y0: -9 }); }); }); }
// Poussière d'une grosse explosion : dix secondes de voile bas et de grains qui redescendent.
export function settle(fx, x, z, r, y = fx.floor(x, z)) {
  const wet = G.uRain.value > 0.3 ? 0.35 : 1, snow = fx.surface === 'snow', c = snow ? [0.55, 0.6, 0.68] : fx.surface === 'sand' ? [0.4, 0.29, 0.18] : [0.2, 0.175, 0.155]; if (fx.surface === 'water') return;
  for (let i = 0; i < (2 + 3 * fx.scale) * wet; i++) { const a = Math.random() * 6.28, l = Math.random() * r; fx.add('smoke', x + Math.cos(a) * l, y + 1.2 + Math.random() * 1.6, z + Math.sin(a) * l, { vx: rnd(0.35), vy: -0.06 - Math.random() * 0.1, vz: rnd(0.35), w: 0.25, drag: 0.1, life: 8 + Math.random() * 2.5, s0: r * 0.5, s1: r * 1.05, a: 0.17, r: c[0], gr: c[1], b: c[2], in: 4, pr: 4, turn: rnd(0.08), y0: y }); }
  for (let i = 0; i < 7 * fx.scale * wet; i++) fx.add('sand', x + rnd(r), y + 1.5 + Math.random() * 2.5, z + rnd(r), { vx: rnd(0.2), vy: -0.28 - Math.random() * 0.15, vz: rnd(0.2), w: 0.3, life: 6 + Math.random() * 4.5, s0: 0.035, s1: 0.03, a: 0.7, r: c[0] * 1.6, gr: c[1] * 1.6, b: c[2] * 1.6, pr: 4, y0: y });
}
// L'onde écarte la fumée et la poussière déjà en l'air.
function shoveSmoke(fx, x, y, z, r) { for (const p of fx.soft.list) { const dx = p.x - x, dy = p.y - y, dz = p.z - z, l = Math.hypot(dx, dy, dz); if (l > r * 2.4 || l < 0.01 || p.t < 0.1) continue; const v = (1 - l / (r * 2.4)) * 5 / l; p.vx += dx * v; p.vz += dz * v; p.vy += Math.max(0, dy) * v * 0.4; } }

const FEEL = {
  fire(a, e, S) { if (e.end?.ground && once(S, 'shot', 0.05, a.time)) { const p = e.end; if (water(a, p.x, p.z) > 0.4) S.soil.add(WAVE, p.x, p.z, 1.5, 0.8); const el = a.game.base?.element; if (el && once(S, 'soak', 0.22, a.time)) soak(a, p.x, p.z, el, 1.3); } const k = e.end && elementOf(a.game.base?.element).key; if (k === 'frost' && !e.end.sky && once(S, 'cold', 0.3, a.time)) a.fx.light(e.end.x, e.end.y + 0.3, e.end.z, [0.35, 0.65, 1], 22, 5, 1.8); },
  hit(a, e, S) { const f = e.foe, p = e.p ?? f, key = elementOf(e.element ?? ((e.source ?? 'main') === 'main' ? a.game.base?.element : null)).key; if ((key === 'electric' || key === 'frost') && once(S, 'soakHit', 0.3, a.time)) soak(a, f.x, f.z, e.element ?? a.game.base?.element, 1.4); if (key === 'acid' && (e.zone === 'plate' || e.blocked) && e.p && once(S, 'blister', 0.25, a.time)) blister(a.fx, p, 3); if (key === 'electric' && once(S, 'arcLamp', 1.6, a.time)) pop(a, f.x, (f.y ?? 0) + 1, f.z, 3.2); },
  propHit(a, e, S) { if (elementOf(a.game.base?.element).key === 'acid' && e.prop && once(S, 'blister', 0.25, a.time)) blister(a.fx, { x: e.prop.x, y: e.prop.y ?? 0.9, z: e.prop.z + (e.prop.r ?? 0.5) }, 4); },
  explosion(a, e, S) {
    const r = e.r ?? 3, { fx } = a, key = elementOf(e.element).key; blast(e.x, Math.max(0.6, e.y ?? 0.6), e.z, r); shoveSmoke(fx, e.x, e.y ?? 0.5, e.z, r); soak(a, e.x, e.z, e.element, Math.min(3.4, r * 0.8)); if (water(a, e.x, e.z) > 0.4) S.soil.add(WAVE, e.x, e.z, Math.min(5, r * 1.6), 1.6, 1.5);
    if (r > 1.6 && ['kinetic', 'fire', 'plasma', 'gravity'].includes(key) && once(S, 'dust', 0.35, a.time)) settle(fx, e.x, e.z, Math.min(5, r)); if (key === 'electric') pop(a, e.x, e.y ?? 0.5, e.z, r + 3); S.tread.press(e.x, e.z, Math.min(1.8, r * 0.45), 0.9);
    if (key === 'acid') for (const g of a.game.props ?? []) if (Math.hypot(g.x - e.x, g.z - e.z) < r + 0.5 && once(S, 'blisterProp', 0.4, a.time)) blister(fx, { x: g.x, y: g.y ?? 0.9, z: g.z + (g.r ?? 0.5) }, 6);
  },
  burst(a, e, S) { blast(e.x, e.y ?? 0.8, e.z, Math.min(9, e.r ?? 4)); }, lightning(a, e) { pop(a, e.x, 0.5, e.z, (e.r ?? 3) + 5); soak(a, e.x, e.z, 'Électricité', 3, 1.3); },
  arc(a, e, S) { if (e.kind && e.kind !== 'foudre' && e.kind !== 'arc') return; if (once(S, 'arcLamp', 1.6, a.time)) pop(a, e.b.x, e.b.y ?? 1, e.b.z, 3.2); if (once(S, 'arcSoak', 0.4, a.time)) soak(a, e.b.x, e.b.z, 'Électricité', 1.6); },
  zone(a, e, S) { const z = e.zone; if (z?.x !== undefined) soak(a, z.x, z.z, z.element ?? (/feu|fire|burn/i.test(z.kind ?? '') ? 'Feu' : null), Math.min(3, z.r ?? 2)); },
  death(a, e, S) { const f = e.foe; if ((f.y ?? 0) > 0.6) return; if (water(a, f.x, f.z) > 0.35) { S.soil.add(WAVE, f.x, f.z, 2.2, 1.3, 1.3); if (a.fx.level && !e.burn && !(f.frozen > 0)) S.soil.add(BLOOD, f.x, f.z, 1.1 + Math.min(1.6, (f.r ?? 0.4) * 1.6), 1); } S.tread.press(f.x, f.z, 0.55 + (f.r ?? 0.4) * 0.5, 0.95); },
  land(a, e, S) { const p = e.foe ?? e; if (p.x !== undefined && water(a, p.x, p.z) > 0.35) S.soil.add(WAVE, p.x, p.z, 3, 1.6, 1.4); },
  genDown(a, e) { blast(e.gen.x, (e.gen.y ?? 0) + 1, e.gen.z, 4); settle(a.fx, e.gen.x, e.gen.z, 3.4, e.gen.y ?? 0); }
};
for (const n of ['mutate', 'outbreak', 'nodeWake', 'surge', 'lastHope', 'emerge']) FEEL[n] = (a, e, S) => { const p = e.foe ?? e; if (p.x !== undefined) S.soil.add(ROOTS, p.x, p.z, n === 'surge' ? 3.4 : 5, 1, 12); };
// Un nouveau jour : les ampoules sont changées.
FEEL.day = () => dark.drop('lampe');
export function feel(app, e) { burstOf(app, e); FEEL[e.type]?.(app, e, state(app)); }

const BEDS = [[-8.5, -14, 5], [7.5, -20, 5], [0.5, -9, 4]];
const cold = () => Math.max(G.uSnowFall.value, G.uSnow.value > 0.25 ? 0.6 : 0, G.uFrost.value);
export function earth(app, g, fx, step) {
  const S = state(app); if (S.game !== g || S.map !== app.mapId) { S.game = g; S.map = app.mapId; S.soil.clear(); S.tread.clear(); S.steps.clear(); S.roots = []; S.bulbs = null; for (const k of ['shot', 'soak', 'soakHit', 'cold', 'blister', 'blisterProp', 'dust', 'arcLamp', 'arcSoak']) S[k] = -9; dark.clear(); hush(); }
  dark.root = app.world?.root ?? null; pulse(app.sound?.beat?.(), app.time ?? 0, fx.calm); blow(step);
  // Dernier acte : Genesis affleure sous le terrain.
  const late = (g.day ?? 1) >= 7 && !!surface(app) && app.mode === 'fight'; if (late && !S.roots.length) S.roots = BEDS.map(([x, z, r]) => S.soil.add(ROOTS, x, z, r, 0.55 + 0.15 * (g.day - 7), Infinity)); if (!late && S.roots.length) { S.roots.forEach(o => o && S.soil.remove(o)); S.roots = []; }
  if (app.scene) { if (S.contact?.of !== app.scene) { S.contact?.dispose(); S.contact = new Contact(app.scene); S.contact.of = app.scene; } S.contact.update(app.mode === 'fight' ? [...(g.gens ?? []).map(o => ({ x: o.x, y: o.y ?? 0, z: o.z, r: 1.05, hp: 1 })), ...g.foes ?? []] : [], (x, z, y) => fx.floor(x, z, y), app.post?.cfg?.blobs ?? 0); }
  S.soil.update(step); stepSpray(app, g, fx, step);
  const cover = Math.max(G.uSnow.value, G.uSand.value, G.uAsh.value), wet = G.uWet.value > 0.2; walk(app, g, S, step, cover, wet); S.tread.update(step, cover, Math.max(G.uSnowFall.value, G.uSandFall.value, G.uAshFall.value));
  // Coin de rue d'un générateur mort.
  for (const o of g.gens ?? []) { const key = 'gen' + (o.uid ?? o.slot), d = dark.list.find(q => q.key === key); if (o.hp <= 0) { if (!d || !d.goal) dark.put(key, o.x, null, o.z, 9); } else if (d) d.goal = 0; }
  if (dark.update(step, app.time ?? 0, fx.calm) && app.world) app.world.lampLevel = undefined;
  // Haleine : la pilote et les vivants, par temps froid.
  const c = cold(); if (step && c > 0.15 && app.mode === 'fight' && (S.breath -= step) < 0) { S.breath = 1.9 + Math.random() * 0.8; const p = g.pilot, ry = app.turret?.gun?.rotation.y ?? 0; const puff = (x, y, z, dx, dz) => { for (let i = 0; i < 4; i++) fx.after(i * 0.09, () => fx.add('smoke', x, y, z, { vx: dx * 0.7 + rnd(0.08), vy: 0.3, vz: dz * 0.7 + rnd(0.08), w: 0.25, drag: 1.2, life: 1 + Math.random() * 0.4, s0: 0.05, s1: 0.7, a: 0.55 * Math.min(1, c + 0.3), r: 0.62, gr: 0.66, b: 0.72, in: 7, pr: 2, turn: rnd(0.4), y0: -9 })); };
    const dx = -Math.sin(ry), dz = -Math.cos(ry); puff(p.x + Math.sin(ry) * 0.86 + dx * 0.16, (p.y ?? 0) + 2.28, p.z - 0.1 + Math.cos(ry) * 0.86 + dz * 0.16, dx, dz); for (const o of g.allies ?? []) if (o.x !== undefined && o.hp !== 0) puff(o.x, (o.y ?? 0) + 1.55, o.z, 0, 1); }
  // Batteries lourdes : le départ éclaire le ventre des nuages.
  (g.site?.batteries ?? []).forEach((b, i) => { if (b.flash > (S.guns[i] ?? 0) + 0.3) app.cloudGlow = { x: b.x, z: b.z, k: 1 }; S.guns[i] = b.flash; });
}
function walk(app, g, S, step, cover, wet) {
  if (!step) return; const now = app.time;
  for (const f of g.foes ?? []) {
    if (f.hidden || (f.y ?? 0) > 0.4 || f.z < -46) continue; const s = S.steps.get(f.uid); if (!s) { S.steps.set(f.uid, { x: f.x, z: f.z, side: 1 }); continue; } const dx = f.x - s.x, dz = f.z - s.z, l = Math.hypot(dx, dz), stride = 0.5 + (f.r ?? 0.4) * 0.45; s.seen = now; if (l < stride) continue; if (l > 4) { s.x = f.x; s.z = f.z; continue; }
    const nx = -dz / l, nz = dx / l, w = (f.r ?? 0.4) * 0.45; s.side = -s.side; const x = f.x + nx * w * s.side, z = f.z + nz * w * s.side; s.x = f.x; s.z = f.z; const pool = wet && f.z > -26 ? water(app, x, z) : 0; foot(app, app.fx, f, x, z, dx / l, dz / l, pool); if (cover >= 0.15) S.tread.press(x, z, 0.13 + (f.r ?? 0.4) * 0.12, 0.9); if (pool > 0.45) S.soil.add(WAVE, x, z, 0.8 + (f.r ?? 0.4), 0.55, 0.8);
  }
  if (S.steps.size > 400) for (const [k, s] of S.steps) if (now - (s.seen ?? 0) > 3) S.steps.delete(k);
}
