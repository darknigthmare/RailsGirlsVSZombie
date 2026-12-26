// Aides des tests de construction : une partie en plein combat, sans apparitions, avec les cartes voulues.
import { Siege, STEP } from '../src/sim/siege.js';
import { cardById } from '../src/sim/cards.js';
export { Siege, STEP };
// Rang auquel give() pose une carte sans rang précisé : le plus haut, sauf quand un test mesure chaque rang.
export const level = { rank: Infinity };
export const ranksOf = id => Math.min(cardById[id].ranks, level.rank);
export const give = (s, id, rank = ranksOf(id)) => { for (let i = 0; i < rank; i++) s.addCard(id); return s; };
// Réglages communs à toutes les parties d'un test : le mode, par exemple.
export const setting = {};
export function field(config = {}, cards = []) {
  const s = new Siege({ seed: 4, ...setting, ...config }); for (const [id, rank] of [cards].flat().map(c => (Array.isArray(c) ? c : [c]))) give(s, id, rank);
  s.startDay(); s.queue = []; s.left = 9999; s.drain(); return s;
}
export const run = (s, seconds, input = {}) => { const list = []; for (let t = 0; t < seconds - 1e-9; t += STEP) { s.step(STEP, typeof input === 'function' ? input(s, t) : { ...input }); list.push(...s.drain()); } return list; };
export const aim = (s, f, y = 0.65) => { const o = { x: s.pilot.x, y: 2.4, z: 3.8 }, v = { x: f.x - o.x, y: (f.crawl ? 0.4 : f.h * y) - o.y, z: f.z - o.z }, l = Math.hypot(v.x, v.y, v.z); return { o, d: { x: v.x / l, y: v.y / l, z: v.z / l } }; };
export const still = (s, id, x, z, more) => Object.assign(s.spawn(id, x, z, more), { speed: 0, dps: 0 });
export const ctx = (s, more = {}) => ({ foe: { id: 'Z001', hp: 50, max: 100, tags: [], marks: {}, x: s.pilot.x, z: -14 }, zone: 'torso', distance: 14, source: 'main', element: null, ...more });
export const near = (a, b, e = 1e-6) => Math.abs(a - b) <= e;
// Une touche du canon, calculs compris. Renvoie les dégâts subis.
export const hit = (s, f, more = {}) => { const before = f.hp; s.damage(f, more.zone ?? 'torso', 1, { x: f.x, y: 1, z: f.z }, { x: 0, y: 0, z: -1 }, more.distance ?? 14, { source: 'main', ...more }); return before - f.hp; };
export const endDay = s => { s.left = 0; s.foes = []; s.queue = []; s.step(STEP, {}); return s.drain(); };
export const finite = s => [s.credits, s.charge, s.energy, s.duo, s.gun.heat, s.gun.ammo, s.pilot.hp, s.pilot.x, ...s.gens.map(g => g.hp), ...s.foes.flatMap(f => [f.hp, f.x, f.z])].every(Number.isFinite);
