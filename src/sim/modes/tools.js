// Briques communes aux modes, chapitres, missions et événements : horde, alliés, convois, rail coupé, repères d'objectif.
import { bible, data, rng, clamp } from '../core.js';
import { INFECTED, BEHAVIOURS } from '../infected.js';

export const rnd = s => (s.dice ??= rng(s.seed ^ 0x3c6ef3))();
export const pick = (list, roll) => list[Math.min(list.length - 1, Math.floor(roll * list.length))];
export const shuffle = (list, roll) => { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(roll() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const hash = text => { let h = 2166136261; for (const c of String(text)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
export const bossByName = name => Object.values(bible.bosses).find(b => b.name === name)?.id;
export const notice = (s, text, sub = '', more = {}) => s.emit('notice', { text, sub, ...more });

// Une partie sans tir final : Judgment reste indisponible, on gagne en tenant.
export const HOLD = { id: 'tenir', stats: { launchEarly: -1e9 } };
export const holdDays = s => { if (s.day < s.lastDay) return false; s.win(); return true; };
// La courbe du Classic Siege étirée ou resserrée sur n jours.
export function curve(n, threat = 1, seconds = 1) {
  const at = (list, i) => { const x = n > 1 ? i * (list.length - 1) / (n - 1) : list.length - 1, a = Math.floor(x), b = Math.min(list.length - 1, a + 1); return list[a] + (list[b] - list[a]) * (x - a); };
  return { days: Array.from({ length: n }, (_, i) => Math.round(at(data.days, i) * seconds)), threat: Array.from({ length: n }, (_, i) => Math.round(at(data.threat, i) * threat)) };
}
// Enchaîne la journée suivante sans passer par la boutique.
export function nextWave(s) { s.phase = 'shop'; s.nextEvent = null; s.startDay(); }

// --- Horde du jour : s.queue est modifiable après son tirage ----------------------------
export const cost = q => INFECTED[q.id]?.cost ?? 1;
const mouth = s => s.map.mouth(s.hordeRandom, s.day);
export const sortQueue = s => { s.queue.sort((a, b) => a.at - b.at); };
export function add(s, id, count, at, { gap = 0.5, together = true, ...more } = {}) {
  let m = mouth(s); for (let i = 0; i < count; i++) { if (!together) m = mouth(s); s.queue.push({ id, ...m, x: m.x + (together ? (i % 3 - 1) * 1.3 : 0), at: at + i * gap, ...more }); } sortQueue(s);
}
// Retire une part du budget du jour, puis renvoie les points de menace libérés.
export function thin(s, share) {
  const goal = s.queue.reduce((n, q) => n + cost(q), 0) * share; let freed = 0;
  for (const q of shuffle(s.queue, s.hordeRandom)) { if (freed >= goal) break; if (freed + cost(q) > goal + 1) continue; s.queue.splice(s.queue.indexOf(q), 1); freed += cost(q); }
  return freed;
}
// Remplace une part du budget par des groupes d'une autre espèce.
export function swap(s, share, ids, { pack = 4, ...more } = {}) {
  let left = thin(s, share); const total = s.left;
  while (left >= 1) { const options = ids.filter(id => INFECTED[id].cost <= left), id = pick(options.length ? options : [ids[0]], s.hordeRandom()), n = Math.max(1, Math.min(pack, Math.floor(left / INFECTED[id].cost))); add(s, id, n, total * (0.08 + s.hordeRandom() * 0.8), more); left -= n * INFECTED[id].cost; if (INFECTED[id].cost > left && !options.length) break; }
}
export function mutate(s, share, ids = Object.keys(bible.mutations)) { for (const q of s.queue) if (!q.mutation && s.hordeRandom() < share) q.mutation = pick(ids, s.hordeRandom()); }
// Un vol a besoin d'altitude tant que son comportement ne s'en charge pas.
export const flying = id => (BEHAVIOURS[id] ? {} : { y: 2.4 });

// --- Alliés : cibles vivantes que la horde attaque --------------------------------------
// { kind, name, x, y, z, r, h, hp, max, people?, path?, speed?, heading } ; événements allyIn, allyOut { safe }, allyDown.
export function addAlly(s, a) { const o = { uid: s.nextId++, ally: true, kind: 'civils', name: 'Civils', x: 0, y: 0, z: 0, r: 0.8, h: 1.7, hp: 100, heading: 0, ...a }; o.max = a.max ?? o.hp; s.allies.push(o); s.emit('allyIn', { ally: o }); return o; }
export function removeAlly(s, o, safe = false) { if (!s.allies.includes(o)) return; s.allies = s.allies.filter(a => a !== o); s.emit('allyOut', { ally: o, safe }); }
export const civils = s => (s.civilians ??= { saved: 0, lost: 0, total: 0 });
export function rescue(s, saved, lost = 0) { const c = civils(s); c.saved += saved; c.lost += lost; if (saved) s.emit('rescued', { count: saved }); }

// Traversée du terrain, d'un bord à l'autre, devant le réseau. Une carte peut fournir la sienne : convoyPath(s, side).
export function crossing(s, side = 1, depth = 0.22) {
  const own = s.map.convoyPath?.(s, side); if (own) return own;
  const b = s.map.bounds, z = b.near + (b.far - b.near) * depth; return [{ x: -side * (b.x + 1), z: z - 2 }, { x: 0, z }, { x: side * (b.x + 1), z: z - 2 }];
}
export function convoy(s, { people = 10, hp = 120, speed = 1.6, side = rnd(s) < 0.5 ? -1 : 1, path = crossing(s, side), kind = 'convoi', name = 'Convoi', count = true, ...more } = {}) {
  if (count) civils(s).total += people; const o = addAlly(s, { kind, name, people, hp, speed, path, leg: 1, x: path[0].x, z: path[0].z, r: 1.1, ...more }); notice(s, name, 'À couvrir', { x: o.x, z: o.z }); return o;
}
// Avance les convois ; un infecté au contact les ralentit. Renvoie ceux qui viennent de finir.
export function stepConvoys(s, dt) {
  const done = [];
  for (const o of [...s.allies]) {
    if (!o.path) continue;
    if (o.hp <= 0) { o.done = 'perdu'; if (o.people) rescue(s, 0, o.people); removeAlly(s, o); done.push(o); continue; }
    if (o.halt > 0) { o.halt -= dt; continue; } // à l'abri, ou arrêté le temps d'un chargement
    const to = o.path[o.leg], dx = to.x - o.x, dz = to.z - o.z, l = Math.hypot(dx, dz), held = s.foes.some(f => f.target === o && f.attack), move = o.speed * (held ? 0.35 : 1) * dt; o.heading = Math.atan2(dx, dz); o.held = held;
    if (l > move) { o.x += dx / l * move; o.z += dz / l * move; continue; }
    o.x = to.x; o.z = to.z; o.leg++; if (o.path[o.leg - 1].halt) o.halt = o.path[o.leg - 1].halt; o.onLeg?.(s, o);
    if (o.leg >= o.path.length) { const saved = Math.ceil((o.people ?? 0) * o.hp / o.max); o.done = 'sauf'; if (o.people) rescue(s, saved, o.people - saved); removeAlly(s, o, true); done.push(o); }
  }
  return done;
}
// Alliés qui restent sur place : tombés, ils disparaissent.
export function sweepAllies(s) { for (const o of [...s.allies]) if (!o.path && o.hp <= 0) { if (o.people) rescue(s, 0, o.people); o.onDown?.(s, o); removeAlly(s, o); } }

// --- Décor de mission --------------------------------------------------------------------
export const prop = (s, p) => s.addProp({ y: 1.2, r: 0.8, hp: 200, ...p });
export function dropProp(s, p) { if (s.props.includes(p)) { s.props = s.props.filter(o => o !== p); s.emit('propOut', { prop: p }); } }
export const spot = (s, u, v) => { const b = s.map.bounds; return { x: u * b.x, z: b.near + (b.far - b.near) * v }; }; // u de −1 à 1, v de 0 (réseau) à 1 (fond)

// --- Rail --------------------------------------------------------------------------------
export function keepOff(s, { track, from, to }) {
  const p = s.pilot; if (p.track !== track || p.u <= from || p.u >= to) return;
  p.u = p.u - from < to - p.u && from > s.track.min || to >= s.track.max ? from : to; p.v = 0; s.place();
}
// Le point du rail le plus proche d'une position ; « être en face » se juge à partir de lui.
export function faceOf(s, o) {
  if (o.face) return o.face; let best = null; s.map.tracks.forEach((t, track) => { for (let i = 0; i <= 80; i++) { const u = t.min + (t.max - t.min) * i / 80, a = t.at(u), d = Math.hypot(a.x - o.x, (a.z ?? 0) - o.z); if (!best || d < best.d - 1e-6) best = { track, u, d }; } });
  return (o.face = best);
}
export const facing = (s, o, slack = 2.5) => Math.hypot(s.pilot.x - o.x, s.pilot.z - o.z) <= faceOf(s, o).d + slack * slack / (2 * Math.max(2, faceOf(s, o).d)) + 0.05;

// --- Repères affichés : s.markers = [{ kind: 'tirer' | 'aller' | 'garder' | 'viser' | 'épargner', x, y, z, text, ref }] ---------
export function mark(s, kind, o, text = o.label ?? o.name ?? '') { s.markers.push({ kind, x: o.x, y: o.y ?? 0, z: o.z, text, ref: o }); }
export { clamp };
