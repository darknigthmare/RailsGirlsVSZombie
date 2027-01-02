// La marée d'un jour : tout le monde est là dès l'aube, au loin, et chacun a son heure de départ. Tirages sur s.hordeRandom seulement.
import { SHAPES } from '../shapes.js';
import { INFECTED, install } from '../infected.js';
import { ROSTERS } from '../director.js';
import { data } from '../core.js';
import { ABSENT, TUNING, calm, level, weary } from './rules.js';

const elite = id => INFECTED[id].tags.includes('Élites');
export const pool = (s, day = s.day) => { const all = ROSTERS[s.map.id].filter(z => !ABSENT.has(z.id)), list = all.filter(z => z.fromDay <= day); return list.length ? list : [all[0]]; };
const draw = (random, list) => { let roll = random() * list.reduce((n, z) => n + z.weight, 0); return list.find(z => (roll -= z.weight) < 0) ?? list[0]; };

// → [{ id, at (arrivée devant le mur), lane (emplacement visé), x, z, wave }], le même format que le directeur commun.
export function tide(s) {
  install(s); s.corpses = []; s.order = null; const { hordeRandom: random, day, rules } = s, i = Math.min(day, rules.days.length) - 1, length = rules.days[i], threat = rules.threat[Math.min(i, rules.threat.length - 1)];
  const raw = TUNING.bodies(threat) * rules.density * rules.crisis * (s.map.grand.share ?? 1), total = Math.floor(TUNING.crowd(raw)); s.grand.tough = TUNING.tough(raw) * level(s).hp * calm(s) * (1 + weary(s) * 1.5); const list = pool(s), mass = list.filter(z => z.cost <= TUNING.mass.cost), heavy = list.filter(z => z.cost > TUNING.mass.cost);
  const waves = Math.min(7, 2 + Math.ceil(day * 0.5)), out = []; let elites = day < 7 ? 0 : day < 9 ? 1 : 2, last = -1;
  for (let w = 0; w < waves; w++) {
    // Une vague vise un bastion à la fois ; les suivantes changent de bastion. La troisième moitié du jour pousse le plus fort.
    const share = data.rhythm.budget, phase = (w + 0.5) / waves, k = phase < 0.2 ? share[0] * 1.6 : phase < 0.5 ? share[1] * 1.2 : phase < 0.85 ? share[2] * 1.15 : share[3] * 1.2; let budget = total * k, special = budget * (heavy.length ? 1 - TUNING.mass.share : 0);
    const alive = s.map.slots.map((_, n) => n).filter(n => s.gens.some(g => g.slot === n && g.hp > 0)), others = alive.filter(n => n !== last), lane = (others.length ? others : alive.length ? alive : [0])[Math.floor(random() * Math.max(1, (others.length || alive.length)))] ?? 0; last = lane;
    const start = 1.5 + (length - 22) * w / waves, span = Math.max(8, (length - 22) / waves * 0.95), roads = s.map.grand.roads, road = roads[Math.floor(random() * roads.length)]; budget -= special;
    const put = (id, more) => { const at = start + Math.pow(random(), 0.8) * span; out.push({ id, at, wave: w, lane: random() < 0.8 ? lane : alive[Math.floor(random() * alive.length)] ?? lane, x: road + (random() - 0.5) * 34, z: 0, deep: random(), ...more }); };
    for (let n = 0; special > 2 && n < 40; n++) { const fit = heavy.filter(z => z.cost <= special * 1.4 && (!elite(z.id) || elites > 0)); if (!fit.length) break; const z = draw(random, fit); if (elite(z.id)) elites--; special -= z.cost; put(z.id); }
    budget += Math.max(0, special); while (budget >= 1) { const z = draw(random, mass.filter(o => o.cost <= budget)); if (!z) break; budget -= z.cost; put(z.id); }
  }
  // Place au loin : ceux qui partent les premiers sont devant.
  out.sort((a, b) => a.at - b.at); const M = s.map, near = M.foot + TUNING.line, deep = M.grand.depth - near;
  // Une vague est une masse serrée autour de sa route, pas un tapis : la plaine se lit comme une mer avec des creux.
  const tail = Math.max(1, waves - 1), W = M.grand.width, heart = Array.from({ length: waves }, () => null);
  for (const e of out) { const c = heart[e.wave] ??= M.grand.roads.reduce((a, b) => (Math.abs(b - e.x) < Math.abs(a - e.x) ? b : a)), a = random() * 6.283, q = Math.sqrt(random()); e.z = -(near + 14 + (deep - 30) * 0.62 * e.wave / tail + e.deep * 8 + (1 + Math.sin(a) * q) * 9); e.x = Math.max(-W, Math.min(W, c + Math.cos(a) * q * 14)); delete e.deep; }
  // La réserve : ceux des jours suivants attendent dans la plaine, par paquets. Ils n'attaquent pas aujourd'hui, mais un tir qui porte jusque-là compte.
  const wait = Math.max(0, Math.round(TUNING.reserve(day)) - out.length), packs = Array.from({ length: 15 }, (_, i) => [((i % 5 + 0.2 + random() * 0.6) / 2.5 - 1) * (W + 6), 5 + (deep - 40) * (0.01 + 0.27 * Math.floor(i / 5) + random() * 0.2), 4.5 + random() * 4]);
  for (let n = 0; n < wait; n++) { const [px, pd, r] = packs[n % packs.length], a = random() * 6.283, q = Math.sqrt(random()) * r; out.push({ id: draw(random, mass).id, at: Infinity, wave: -1, lane: 0, x: Math.max(-W - 10, Math.min(W + 10, px + Math.cos(a) * q * 1.8)), z: -(near + pd + Math.sin(a) * q), still: true }); }
  return out;
}
// Au loin, une silhouette est un peu plus grande que nature : dessinée et touchée à la même taille. d : mètres devant le rail.
export const swell = d => 1 + 0.6 * Math.max(0, Math.min(1, (d - 50) / 80));
// Corps simplifié : assez de champs pour être visé, touché et compté.
export function body(s, e) {
  const d = INFECTED[e.id], q = SHAPES[e.id], light = d.cost <= TUNING.mass.cost, hp = Math.round(d.hp * (light ? TUNING.mass.hp : TUNING.heavy.hp) * (s.grand.tough ?? 1));
  return { uid: s.nextId++, id: e.id, name: d.name, far: true, tags: d.tags, marks: {}, cost: d.cost, hp, max: hp, h: q.h, r: q.r, head: q.head, x: e.x, y: 0, z: e.z, x0: e.x, z0: e.z, at: e.at, lane: e.lane, wave: e.wave, heading: 0, seed: s.hordeRandom(), speed: 0, stun: 0, slow: 0, slowBy: 0, still: !!e.still };
}
