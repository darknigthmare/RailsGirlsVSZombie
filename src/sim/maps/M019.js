// Desert Plague — le sol se déplace, le sable ensable la voie, le mur ocre avale l'horizon. Les leurres vibrants attirent la horde hors des générateurs.
import { straight } from './common.js';
import { after, climb, near, places, prop, restore, say, stepLater, walks } from './toolsC.js';

export const HALF = 14.5, THUMPERS = [[-8.5, -20], [0, -25.5], [8.5, -20]], SPOTS = [[-11, -17], [-4.5, -18.5], [4.5, -18.5], [11, -17], [-7, -26], [7, -26], [0, -31]];
const thumper = i => prop('thumper' + i, 'thumper', THUMPERS[i][0], 1.05, THUMPERS[i][1], 0.75, 60, 'Leurre vibrant', s => {
  const [x, z] = THUMPERS[i], lure = { uid: s.nextId++, id: 'thumper' + i, kind: 'thumper', name: 'Leurre vibrant', drawn: true, x, y: 0, z, h: 1.4, r: 0.5, hp: 320, max: 320 }; s.allies.push(lure); s.site.thump[i] = 9; say(s, 'thump', 'Le leurre vibre', { x, z });
  for (const f of s.foes) if (!f.boss && Math.hypot(f.x - x, f.z - z) < 19) f.target = lure;
  after(s, 9, () => { lure.hp = 0; s.allies = s.allies.filter(a => a !== lure); s.site.pits.push({ x, z, r: 3.4, t: 0, life: 7, deep: true }); say(s, 'sink', '', { x, z }); }); after(s, 26, () => restore(s, thumper(i)));
});
export default {
  tracks: [straight(HALF)],
  spare: [{ x: 0, z: -17.6 }],
  slots: places([[-10, -9], [-3.4, -9.4], [3.4, -9.4], [10, -9], [-6.8, -13.6], [6.8, -13.6], [0, -14]]),
  bounds: { x: 17, near: -7, far: -42 }, obstacles: [{ x: -13.8, z: -22, r: 1.8 }, { x: 14, z: -24.5, r: 2 }, { x: 3.8, z: -33, r: 1.3 }],
  // Ils marchent depuis l'horizon, ou sortent du sable plus près.
  mouth(random, day) { const dig = random() < (day < 3 ? 0.15 : 0.35); return dig ? { x: (random() - 0.5) * 24, z: -27 - random() * 5, y: -1.8 } : { x: (random() - 0.5) * 30, z: -40 }; },
  effects: [{ id: 'M019', stats: {
    railSpeed: s => (s.site.heap && Math.abs(s.pilot.u - s.site.heap.u) < 2.4 ? -0.7 * s.site.heap.k : 0) - 0.1 * (s.site.storm > 0 ? 1 : 0),
    foeSpeed: s => (s.site.storm > 0 ? -0.12 : 0), spread: s => (s.site.storm > 0 ? 0.6 : 0)
  } }],
  props(s) { s.site = { later: [], pits: [], pitT: 7, heap: null, heapT: 12, thump: [0, 0, 0], storm: 0, wall: 0, called: false }; return [0, 1, 2].map(thumper); },
  start(s) { Object.assign(s.site, { pitT: 6, heapT: 10, called: false, storm: 0 }); },
  end(s) { s.site.storm = 0; s.site.pits = []; for (const a of s.allies) if (a.kind === 'thumper') a.hp = 0; s.allies = s.allies.filter(a => a.kind !== 'thumper'); },
  step(s, dt) {
    const o = s.site; stepLater(s); climb(s, dt, 1.2); o.thump = o.thump.map(v => Math.max(0, v - dt));
    if ((o.pitT -= dt) <= 0) { o.pitT = 13; const [x, z] = SPOTS[Math.floor(s.combatRandom() * SPOTS.length)]; say(s, 'shift', 'Le sol se dérobe', { x, z }); s.telegraph({ kind: 'quicksand', x, z, r: 3.2, seconds: 2.4, run: () => o.pits.push({ x, z, r: 3.2, t: 0, life: 16 }) }); }
    for (const p of o.pits) { p.t += dt; const k = Math.min(1, p.t, p.life - p.t); p.k = Math.max(0, k); for (const f of s.inRadius(p.x, p.z, p.r)) if (walks(f) && !f.boss) { s.slow(f, 0.5, 0.3); if (!f.heavy) { const l = Math.hypot(p.x - f.x, p.z - f.z) || 1; f.x += (p.x - f.x) / l * dt * 0.5; f.z += (p.z - f.z) / l * dt * 0.5; } if (p.deep) s.hurt(f, 30 * dt, { source: 'tick' }); } for (const g of s.gens) if (g.hp > 0 && Math.hypot(g.x - p.x, g.z - p.z) < p.r) s.hurtGen(g, dt * 0.8, { id: 'sable', map: true }); } o.pits = o.pits.filter(p => p.t < p.life);
    // Congère de sable sur la voie : la plateforme la repousse en s'y engageant.
    if (o.heap) { if (Math.abs(s.pilot.u - o.heap.u) < 2.4) o.heap.k -= dt * 0.4; else o.heap.k = Math.min(1, o.heap.k + dt * 0.5 * (o.heap.full ? 0 : 1)); if (o.heap.k >= 1) o.heap.full = true; if (o.heap.k <= 0) o.heap = null; } else if ((o.heapT -= dt) <= 0) { o.heapT = 14; const u = (s.combatRandom() - 0.5) * 2 * (HALF - 3), at = Math.abs(u - s.pilot.u) < 4 ? (u > 0 ? u - 8 : u + 8) : u; o.heap = { u: at, k: 0.05 }; say(s, 'heap', 'La voie s’ensable', { x: at, z: 0 }); }
    // Mur de sable : visible longtemps, il passe une fois par journée à partir du jour 2.
    if (!o.called && s.phase === 'combat' && s.day > 1 && s.left < s.rules.days[Math.min(s.day, s.lastDay) - 1] * 0.62) { o.called = true; o.coming = 9; say(s, 'wall', 'Un mur de sable approche', { x: 0, z: -60 }); s.telegraph({ kind: 'sandstorm', x: 0, z: -30, r: 16, seconds: 9, run: () => { o.storm = 13; } }); }
    o.coming = Math.max(0, (o.coming ?? 0) - dt); o.storm = Math.max(0, o.storm - dt); o.wall = near(o.wall, o.storm > 0 ? 1 : o.coming > 0 ? 0.85 * (1 - o.coming / 9) : 0, dt * 0.5);
  }
};
