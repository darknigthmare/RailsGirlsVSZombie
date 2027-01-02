// Dead Harbor — les quais roulants déplacent les générateurs, la grue déplace les abris. Tirer sur le treuil lâche le conteneur.
import { straight } from './common.js';
import { after, climb, near, own, places, prop, restore, say, stepLater, walks } from './toolsC.js';

// Quai roulant : centre, course, emplacements qu'il porte.
export const DOCKS = [{ x: -5, z: -12.4, w: 3.9, d: 6.4, slots: [1, 5], stops: [-2.2, 0, 1.3] }, { x: 5, z: -12.4, w: 3.9, d: 6.4, slots: [3, 6], stops: [2.2, 0, -1.3] }];
export const HOOK_Y = 9.2, STACKS = [[-15.6, -14], [15.6, -13], [-15.6, -30], [15.6, -31]];
const SPOTS = [[-8, -22], [0, -24.5], [8, -22], [-5, -30], [5, -30.5], [0, -35], [-10, -33], [10, -34]];
const hook = s => prop('hook', 'hook', s.site.crane.x, HOOK_Y, s.site.crane.z, 0.95, 150, 'Treuil de la grue', o => { const c = o.site.crane; if (c.carry >= 0) { say(o, 'release', 'Conteneur lâché', { x: c.x, z: c.z }); drop(o); } });
function drop(s) { const c = s.site.crane, b = s.site.boxes[c.carry]; if (!b || b.falling) return; b.falling = true; b.v = 0; c.phase = 'fall'; s.telegraph({ kind: 'crane', x: c.x, z: c.z, r: 3, seconds: 0.75 }); }
function land(s, b) {
  b.y = 0; b.falling = false; const c = s.site.crane; b.x = c.x; b.z = c.z; const o = s.map.obstacles[c.carry]; o.x = b.x; o.z = b.z; o.r = 2.5; c.carry = -1; c.phase = 'rest'; c.t = 9; s.props = s.props.filter(p => p.id !== 'hook');
  s.explode({ x: b.x, y: 0.6, z: b.z, r: 3.4, damage: 620, source: 'map', kind: 'crush', knock: 2, falloff: 0.35 }); say(s, 'crash', '', { x: b.x, z: b.z });
}
export default {
  tracks: [straight(14.5)],
  slots: places([[-11, -8.8], [-5, -10.6], [0, -8.4], [5, -10.6], [11, -8.8], [-5, -14.6], [5, -14.6], [0, -13.4]]),
  bounds: { x: 14, near: -7, far: -42 },
  // Les trois premiers obstacles sont les conteneurs que la grue déplace.
  obstacles: [...SPOTS.slice(0, 3).map(([x, z]) => ({ x, z, r: 2.5 })), { x: -12.4, z: -24, r: 0.8 }, { x: 12.4, z: -26, r: 0.8 }],
  mouth(random, day) { const m = day < 3 ? 0 : Math.floor(random() * 3) - 1; return m ? { x: m * 13.2, z: -20 - random() * 13, y: -1.9 } : { x: (random() - 0.5) * 18, z: -41 }; },
  effects: [{ id: 'M014', stats: { foeSpeed: (s, c) => (c?.foe && walks(c.foe) && s.site.surge > 0 ? -0.4 : 0) } }],
  props(s) {
    s.site = { home: own(s).slots.map(o => o.x), later: [], shift: [0, 0], goal: [0, 0], stop: [1, 1], dockT: 9, surge: 0, surgeT: 16, boxes: SPOTS.slice(0, 3).map(([x, z], i) => ({ x, z, y: 0, ry: [0.25, 1.5, -0.3][i], falling: false })), crane: { x: 0, z: -18, phase: 'rest', t: 5, carry: -1, goal: null } };
    return [];
  },
  start(s) { s.site.dockT = 8; if (s.site.crane.phase === 'rest') s.site.crane.t = 5; },
  step(s, dt) {
    const o = s.site, c = o.crane; stepLater(s); climb(s, dt, 1.6);
    // Quais roulants : annoncés 2 s avant, ils emportent leurs générateurs.
    if ((o.dockT -= dt) <= 0) { o.dockT = 15; const i = s.combatRandom() < 0.5 ? 0 : 1, stop = (o.stop[i] + 1 + Math.floor(s.combatRandom() * 2)) % 3; o.stop[i] = stop; say(s, 'dock', i ? 'Quai droit en mouvement' : 'Quai gauche en mouvement', { x: DOCKS[i].x, z: DOCKS[i].z }); s.telegraph({ kind: 'dock', x: DOCKS[i].x + o.shift[i], z: DOCKS[i].z, r: 3, seconds: 2, run: () => { o.goal[i] = DOCKS[i].stops[stop]; } }); }
    DOCKS.forEach((d, i) => { const was = o.shift[i]; o.shift[i] = near(was, o.goal[i], dt * 0.9); if (was === o.shift[i]) return; for (const k of d.slots) { const slot = s.map.slots[k]; slot.x = (s.config.rhythm === false ? slot.x : o.home[k]) + o.shift[i]; for (const g of s.gens) if (g.slot === k) g.x = slot.x; } });
    // Grue : elle va chercher le conteneur le plus loin des générateurs et vise le gros de la horde.
    const go = (x, z, v) => { c.x = near(c.x, x, dt * v); c.z = near(c.z, z, dt * v * 0.8); return c.x === x && c.z === z; };
    if (c.phase === 'rest') { if ((c.t -= dt) <= 0) { c.phase = 'seek'; c.pick = Math.floor(s.combatRandom() * 3); } }
    else if (c.phase === 'seek') { const b = o.boxes[c.pick]; if (go(b.x, b.z, 7)) { c.carry = c.pick; c.phase = 'lift'; s.map.obstacles[c.carry].r = 0; s.map.obstacles[c.carry].z = 999; say(s, 'lift', 'La grue lève un conteneur', { x: b.x, z: b.z }); } }
    else if (c.phase === 'lift') { const b = o.boxes[c.carry]; b.y = near(b.y, 5.6, dt * 2.4); if (b.y >= 5.6) { const f = s.foes.filter(e => !e.boss && e.z < -17 && walks(e))[0], free = SPOTS.filter(([x, z]) => o.boxes.every((q, i) => i === c.carry || Math.hypot(q.x - x, q.z - z) > 5.6)); c.goal = f ? free.reduce((a, e) => (Math.hypot(e[0] - f.x, e[1] - f.z) < Math.hypot(a[0] - f.x, a[1] - f.z) ? e : a)) : free[Math.floor(s.combatRandom() * free.length)]; c.phase = 'carry'; c.t = 7; restore(s, hook(s)); } }
    else if (c.phase === 'carry') { const b = o.boxes[c.carry]; if (go(...c.goal, 3.2)) { c.t -= dt; } b.x = c.x; b.z = c.z; if (c.t <= 4) drop(s); }
    else if (c.phase === 'fall') { const b = o.boxes[c.carry]; b.v += 14 * dt; b.y -= b.v * dt; if (b.y <= 0) land(s, b); }
    for (const p of s.props) if (p.id === 'hook') { p.x = c.x; p.z = c.z; }
    // Déferlante : l'orage pousse la mer par-dessus le quai.
    o.surge = Math.max(0, o.surge - dt); if ((o.surgeT -= dt) <= 0) { o.surgeT = s.weather === 'MET05' ? 15 : 27; const side = s.combatRandom() < 0.5 ? -1 : 1; o.side = side; say(s, 'surge', 'Lame par ' + (side < 0 ? 'l’ouest' : 'l’est'), { x: side * 14, z: -24 }); s.telegraph({ kind: 'surge', x: side * 8, z: -26, r: 9, side, seconds: 2.2, run: () => { o.surge = 2.6; o.surgeAt = s.time; for (const f of s.foes) if (walks(f) && f.z < -16) { s.push(f, -side * 2.6, -1); s.stun(f, 0.8); } } }); }
  }
};
