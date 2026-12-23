// Fait passer tous les événements connus dans la vraie chaîne d'effets, sans navigateur, puis des parties entières jouées par une pilote automatique. Usage : node tools/qa/fxevents.mjs [secondes]
import * as T from 'three';
import { Fx } from '../../src/render/fx.js';
import { Turret, Generators } from '../../src/render/machines.js';
import { Siege, bible } from '../../src/sim/siege.js';
import { consume, KNOWN } from '../../src/game/events.js';
import { drawSpectacle } from '../../src/game/spectacle.js';
import { weaponStats } from '../../src/sim/weapons.js';

const seconds = Number(process.argv[2]) || 12, sounds = new Set(), errors = []; console.error = (...a) => errors.push(a.map(e => e?.stack?.split('\n').slice(0, 3).join(' | ') ?? e).join(' '));
const nothing = () => new Proxy(() => null, { get: (t, k) => (k === Symbol.toPrimitive ? () => 0 : k === 'event' ? undefined : () => null) }), scene = new T.Scene(), fx = new Fx(scene, 1), carrier = new T.Group(); scene.add(carrier); globalThis.localStorage ??= { setItem() {}, getItem: () => null };
const app = { scene, fx, turret: new Turret(carrier), gens: new Generators(scene, fx), horde: nothing(), ui: nothing(), sound: { play: n => sounds.add(n), shot() {}, event: () => null }, camera: new T.PerspectiveCamera(), post: { grade: { uniforms: {} } }, sky: { uniforms: { uHole: { value: 0 }, uHoleDir: { value: new T.Vector3() } } }, options: { motion: 1, calm: false }, time: 0, mapId: 'M001', mode: 'fight', shake: 0, flash: 0, white: 0, hurt: 0, stop: 0, hole: 0, bump(v) { if (!Number.isFinite(v)) throw Error('secousse invalide'); }, project: () => ({ x: 0, y: 0 }), setSky() {}, setMode() {} };
const good = () => { for (const l of [fx.soft, fx.hot]) for (const p of l?.list ?? []) for (const k of ['x', 'y', 'z', 'r', 'gr', 'b', 's0', 's1', 'life']) if (!Number.isFinite(p[k])) return k; return null; };
const frame = dt => { app.time += dt; drawSpectacle(app, dt); app.gens.update(app.game.gens, dt, app.time, true); app.turret.update(dt, 0, { x: 0, y: 1, z: -20 }, true, 0.4, app.shot, app.game); app.shot = false; fx.update(dt, app.time, 0); const bad = good(); if (bad) { errors.push(`valeur invalide : ${bad} (${app.last})`); fx.clear(); } };
// 1. Chaque nom d'événement avec des champs plausibles, puis avec presque rien.
app.game = new Siege({ seed: 3 }); app.game.startDay?.(); const g = app.game, foe = g.spawn('Z001', 2, -12), gen = g.gens[0]; g.drain(); frame(1 / 30);
const p = { x: 1, y: 1, z: -9 }, rich = { foe, gen, prop: { uid: 9, kind: 'crate', x: 1, y: 1, z: -5, hp: 1, max: 2 }, x: 2, y: 1, z: -8, r: 3, a: p, b: { x: 3, y: 1, z: -14 }, from: p, to: { x: 4, y: 1, z: -14 }, end: { x: 3, y: 1, z: -14 }, p, d: { x: 0, y: 0, z: -1 }, dir: { x: 0, y: 0, z: -1 }, seconds: 1, element: 'Feu', weapon: 'W001', zone: 'torso', projectile: { ...p, r: 0.2, radius: 0, weapon: 'W008' }, ally: { ...p, kind: 'civils' }, drone: { ...p, kind: 'medic' }, id: 'SW01', hero: 'Ashley', name: 'x', stage: 1, module: 'moteur', state: 1, before: 3, index: 0, near: 0.5, on: true };
for (const type of KNOWN) for (const e of [{ ...rich, type, ...(type === 'reaction' && { id: 'SYN001' }), ...(type === 'duo' && { id: 'DU01' }), ...(type === 'incoming' && { id: 'Z003' }), ...(type === 'zone' && { zone: { ...p, kind: 'feu' } }), ...(type === 'arc' && { kind: 'arc' }) }]) { app.later = null; app.last = type; g.events.push(e); consume(app); frame(1 / 30); frame(1 / 30); }
console.log(KNOWN.size, 'événements joués'); g.drain(); fx.clear();
// 2. Vraies parties : chaque arme, plateforme, pilote, super-arme et boss au moins une fois.
const seen = new Set(), W = Object.keys(bible.weapons), H = Object.values(bible.heroes), P = Object.keys(bible.platforms), S = Object.keys(bible.supers), B = Object.keys(bible.bosses), V = ['puissance', 'contrôle', 'soutien'];
for (let i = 0; i < W.length; i++) {
  const s = app.game = new Siege({ seed: i + 1, weapon: W[i], hero: H[i % H.length].name, platform: P[i % P.length], superweapon: S[i % S.length], superVariant: V[i % 3] }), end = seconds; s.startDay(); if (i % 2) { s.queue = []; try { s.startBoss(B[(i >> 1) % B.length]); } catch (e) { errors.push('boss ' + B[(i >> 1) % B.length] + ' ' + e.message); } }
  for (let t = 0; t < end && !['victory', 'defeat', 'shop'].includes(s.phase); t += 1 / 30) {
    s.pilot.hp = 100; s.energy = 100; s.superCharge = 100; const f = s.foes.filter(o => !o.hidden).sort((a, b) => b.z - a.z)[0], o = { x: s.pilot.x, y: 1.8, z: s.pilot.z - 0.6 }, q = f ? { x: f.x - o.x, y: (f.y ?? 0) + (f.h ?? 1.7) * 0.6 - o.y, z: f.z - o.z } : { x: 0, y: 0, z: -1 }, l = Math.hypot(q.x, q.y, q.z) || 1, d = { x: q.x / l, y: q.y / l, z: q.z / l };
    s.step(1 / 30, { move: Math.sin(t), fire: t % 1.4 < 1.1, aim: { o, d }, skill: t > 1 && t < 1.05, ultimate: t > 3 && t < 3.05, super: t > 5 && t < 5.05, swap: t > 7 && t < 7.05, dash: t > 8 && t < 8.05, defend: true, ground: { x: 2 * Math.sin(t), z: -14 } }); for (const e of s.events) seen.add(e.type); if (s.events.length) app.last = s.weapon + ' ' + s.hero + ' ' + s.events.map(e => e.type).join(); consume(app); frame(1 / 30);
  } fx.clear();
}
console.log(seen.size, 'types vus en jeu ; sans effet :', [...seen].filter(t => !KNOWN.has(t)).join(' ') || 'aucun'); const { SAME, fxSpec } = await import('../../src/audio/effects.js'), family = /^(foe|boss|skill|signature|element|explosion|reaction|duo|super|bossSound|reload|reloaded|overheat|cooled)(:|$)/; console.log(sounds.size, 'sons demandés ; inconnus de l’audio :', [...sounds].filter(n => !family.test(n) && !SAME[n] && !fxSpec(n)).join(' ') || 'aucun'); console.log(errors.length ? [...new Set(errors)].slice(0, 25).join('\n') : 'aucune erreur'); process.exit(errors.length ? 1 : 0);
