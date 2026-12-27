// MODE011 Cooperative Siege. Aucun serveur : deux à quatre tourelles, un seul réseau. À deux humaines (config.second), sur la même machine ou à distance : voir seats.js et src/net.
// config.partner : prénom, { hero, weapon } ou liste (trois au plus). La deuxième tourelle lit input.input2 { move, fire, aim, reload } ; sans lui, une IA la pilote.
import { data, bible, clamp, norm } from '../core.js';
import { FIRE, weaponStats } from '../weapons.js';
import { WORLD } from './sieges.js';
import { stepSecondaries } from '../secondaries.js';
import { seats } from './seats.js';

const DEFAULT_WEAPON = ['W009', 'W017', 'W001'];
const crew = c => [].concat(c.partner ?? (c.hero === 'Raven' ? 'Ashley' : 'Raven')).slice(0, 3).map((p, i) => ({ weapon: DEFAULT_WEAPON[i], ...(typeof p === 'string' ? { hero: p } : p) }));
export const makeWing = (s, p, i, n) => { const t = s.map.tracks[0], base = weaponStats(p.weapon, null, 1, s.config.arms), w = { uid: s.nextId++, index: i, hero: p.hero, weapon: p.weapon, base, track: 0, u: t.min + (t.max - t.min) * (i + 1) / (n + 1), v: 0, x: 0, y: 0, z: 0, yaw: 0, gun: { ammo: base.magazine, heat: 0, reload: 0, reloadFull: 0, cooldown: 0, locked: false }, stats: { shots: 0, hits: 0 }, ai: true, wait: 0, aim: null }; settle(s, w); return w; };
const settle = (s, w) => { const a = s.map.tracks[w.track].at(w.u); w.x = a.x; w.y = a.y ?? 0; w.z = a.z ?? 0; w.yaw = a.yaw ?? 0; };

// IA : le visible le plus proche du réseau dans son secteur, un temps de réaction et une main imparfaite.
function think(s, w, dt) {
  const near = f => Math.min(...s.targets().map(g => Math.hypot(g.x - f.x, g.z - f.z)), Math.hypot(w.x - f.x, w.z - f.z) + 3), front = f => { const x = f.x - w.x, z = f.z - w.z, d = Math.hypot(x, z) || 1; return (-Math.sin(w.yaw) * x - Math.cos(w.yaw) * z) / d; };
  if (!w.goal || w.goal.hp <= 0 || !s.foes.includes(w.goal)) { let best = null, top = Infinity; for (const f of s.foes) { if (f.untouchable || f.hidden || f.docile || !s.seen(f) || front(f) < 0.2) continue; const v = near(f) + Math.abs(f.x - w.x) * 0.35 + (s.lastPick === f ? 4 : 0); if (v < top) { top = v; best = f; } } if (best !== w.goal) w.wait = 0.25; w.goal = best; s.lastPick = best; }
  w.wait -= dt; const f = w.goal; if (!f) return { move: 0, fire: false };
  const part = f.parts?.find(p => !p.off && p.zone === 'weak') ?? f.parts?.find(p => !p.off), at = part ? s.local(f, part.x, part.y, part.z) : { x: f.x, y: (f.y ?? 0) + (f.crawl ? 0.4 : f.h * 0.65), z: f.z }, o = { x: w.x, y: w.y + 1.6, z: w.z }, t = s.time * 2.3 + w.index;
  const side = w.track === s.pilot.track && Math.abs(w.u - s.pilot.u) < 4 ? Math.sign(w.u - s.pilot.u || 1) : clamp((f.x - w.x) * 0.2, -1, 1) * Math.cos(w.yaw);
  return { move: side, fire: w.wait <= 0 && w.gun.heat < 90, aim: { o, d: norm({ x: at.x - o.x + Math.sin(t) * 0.22, y: at.y - o.y + Math.cos(t * 1.3) * 0.15, z: at.z - o.z }) } };
}
function drive(s, w, dt, input) {
  const g = w.gun, b = w.base, t = s.map.tracks[w.track], want = clamp(input.move ?? 0, -1, 1) * 5; w.v += clamp(want - w.v, -30 * dt, 30 * dt); w.u += w.v * dt;
  if (t.loop) { const l = t.max - t.min; if (w.u > t.max) w.u -= l; if (w.u < t.min) w.u += l; } else w.u = clamp(w.u, t.min, t.max);
  // Deux tourelles ne se traversent pas.
  for (const o of [s.pilot, ...s.wings]) if (o !== w && o.track === w.track && Math.abs(o.u - w.u) < 2.6) { w.u = clamp(o.u + (w.u >= o.u ? 2.6 : -2.6), t.min, t.max); w.v = 0; } settle(s, w);
  g.cooldown = Math.max(-dt, g.cooldown - dt); g.heat = Math.max(0, g.heat - s.cooling * dt); if (g.locked && g.heat <= data.heat.restartAt) g.locked = false;
  if (g.reload > 0) { if ((g.reload -= dt) <= 0) { g.reload = 0; g.ammo = b.magazine; } return; } if (g.ammo <= 0 || (input.reload && g.ammo < b.magazine)) { g.reload = g.reloadFull = b.reload; s.emit('wingReload', { wing: w }); return; }
  if (input.aim) w.aim = input.aim; w.firing = !!(input.fire && input.aim && !g.locked); if (!w.firing || g.cooldown > 0) return;
  g.ammo--; g.cooldown += b.interval; g.heat += b.heat; if (g.heat >= 100) { g.heat = 100; g.locked = true; } w.stats.shots++;
  const aim = { o: input.aim.o, d: s.scatter(input.aim.d, b.spread ?? 0) }, r = FIRE[b.kind]?.(s, aim, b, { power: 1, extra: 0, ammo: 1, heat: b.heat, aim }) ?? s.hitscan(aim, b, { damage: b.damage }); if (r?.hit) w.stats.hits++;
  s.emit('wingFire', { ...r, wing: w, weapon: w.weapon, kind: b.kind });
}
export function stepWings(s, dt, input) { for (const w of s.wings) { if (w === s.second) { const two = input.input2; w.ai = !two; w.turn(dt, two ? { ...two } : w.down > 0 ? {} : { ...think(s, w, dt), skill: s.foes.length > 2, ultimate: true, defend: w.own.invaders.some(i => i.t > 0.5) }); continue; } const own = w.index === 0 && input.input2; w.ai = !own; drive(s, w, dt, own || think(s, w, dt)); } }

export const MODE011 = {
  note: 'Deux à quatre tourelles, un seul réseau. Les équipières sont pilotées par une IA, ou par une deuxième joueuse : à la manette sur la même machine (local), ou à distance par un code à échanger, sans serveur.',
  options: [{ key: 'partner', label: 'Équipière', type: 'hero', value: 'Raven' }, { key: 'crew', label: 'Tourelles', type: 'choice', values: [2, 3, 4], value: 2 }],
  prepare(c) { if (c.second) { c.coop = true; c.team = [{ hero: c.second.hero, weapon: c.second.weapon }]; c.crew = 2; c.partner = null; return; } if (c.team) return; let list = crew(c); const names = Object.values(bible.heroes).map(h => h.name); while (list.length < clamp(+c.crew || 0, 2, 4) - 1) list.push({ hero: names.find(n => n !== c.hero && !list.some(p => p.hero === n)), weapon: DEFAULT_WEAPON[list.length] }); c.crew = list.length + 1; c.team = list; c.partner = list[0].hero; },
  // Le boss gagne 40 % de points de vie par équipière, la horde un peu plus d'un tiers.
  rules: c => ({ ...WORLD, threat: data.threat.map(t => Math.round(t * (1 + 0.38 * (c.crew - 1)))), bossHp: data.boss.hp * (1 + 0.4 * (c.crew - 1)) }),
  setup(s) { s.wings = []; if (s.config.second) { s.wings.push(seats(s, s.config.second, stepSecondaries)); return; } s.config.team.forEach((p, i, a) => s.wings.push(makeWing(s, p, i, a.length))); }, step: stepWings,
  dayStart(s) { for (const w of s.wings) if (w === s.second) { s.lead.down = 0; w.rest(); } else Object.assign(w.gun, { ammo: w.base.magazine, heat: 0, reload: 0, locked: false }); },
  scoring: s => ({ accuracy: [s.stats, ...s.wings.map(w => w.stats)].reduce((n, a) => n + a.hits, 0) / Math.max(1, [s.stats, ...s.wings.map(w => w.stats)].reduce((n, a) => n + a.shots, 0)) / 0.8 })
};
