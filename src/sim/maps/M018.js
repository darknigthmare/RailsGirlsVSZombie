// White Death — le rail gèle par tronçons, les réchauds le libèrent. La glace du lac cède sous les tirs et avale ceux qui passent.
import { straight } from './common.js';
import { grip } from '../weather.js';
import { steer } from './toolsB.js';
import { after, near, places, prop, restore, say, stepLater, walks } from './toolsC.js';

export const HALF = 14.5, CUTS = [-4.8, 4.8], HEATERS = [[-9.7, -3.3], [0, -3.3], [9.7, -3.3]], CRACKS = [[-7.5, -20.5], [0.5, -25.5], [8, -20]];
export const LAKE = { x: 0, z: -25, rx: 17, rz: 11.5 };
export const section = u => (u < CUTS[0] ? 0 : u < CUTS[1] ? 1 : 2);
const heater = i => prop('heater' + i, 'heater', HEATERS[i][0], 0.85, HEATERS[i][1], 0.55, 60, 'Réchaud de voie', s => { s.site.heat[i] = 16; say(s, 'heat', 'Tronçon réchauffé', { x: HEATERS[i][0], z: HEATERS[i][1] }); after(s, 22, () => restore(s, heater(i))); });
const crack = i => prop('crack' + i, 'crack', CRACKS[i][0], 0.12, CRACKS[i][1], 1.25, 260, 'Glace fissurée', s => { const [x, z] = CRACKS[i]; s.site.holes[i] = { x, z, r: 2.9, t: 0, life: 15 }; say(s, 'break', 'La glace cède', { x, z }); after(s, 24, () => { s.site.holes[i] = null; restore(s, crack(i)); }); });
export default {
  tracks: [straight(HALF)],
  spare: [{ x: 0, z: -17 }],
  slots: places([[-9.5, -8.8], [-3.2, -9.6], [3.2, -9.6], [9.5, -8.8], [-6.4, -13], [6.4, -13], [0, -13.2]]),
  bounds: { x: 16, near: -7, far: -41 }, obstacles: [{ x: -13, z: -15, r: 1.3 }, { x: 13.6, z: -16.5, r: 1.4 }],
  mouth(random, day) { const m = day < 3 ? 0 : Math.floor(random() * 3) - 1; return { x: m * 12 + (random() - 0.5) * (m ? 6 : 16), z: -40 }; },
  effects: [{ id: 'M018', stats: { railSpeed: s => -0.78 * s.site.frost[section(s.pilot.u)] * grip(s), foeSpeed: (s, c) => (c?.foe && walks(c.foe) && s.weather === 'MET08' ? -0.08 : 0) } }],
  props(s) { s.site = { later: [], frost: [0, 0, 0], goal: [0, 0, 0], heat: [0, 0, 0], holes: [null, null, null], next: 8, plunged: 0 }; return [...[0, 1, 2].map(heater), ...[0, 1, 2].map(crack)]; },
  // La horde tient un côté jusqu'à la mi-journée, puis l'autre (D294) : il faut retraverser les tronçons gelés.
  start(s) { if (s.config.rhythm !== false && s.day >= 3) steer(s, [-12, 0, 12], g => { const side = (g.at < s.left / 2) === (s.day % 2 > 0) ? 0 : 2; return g.lane === 2 - side ? side : undefined; });
    s.site.next = 7; s.site.goal = [0, 0, 0]; },
  end(s) { s.site.goal = [0, 0, 0]; },
  step(s, dt) {
    const o = s.site, hard = s.weather === 'MET08'; stepLater(s);
    if ((o.next -= dt) <= 0) { o.next = hard ? 8 : 13; const free = [0, 1, 2].filter(i => !o.goal[i] && o.heat[i] <= 0), i = free[Math.floor(s.combatRandom() * free.length)]; if (free.length) { say(s, 'freeze', ['Le tronçon gauche gèle', 'Le tronçon central gèle', 'Le tronçon droit gèle'][i], { x: HEATERS[i][0], z: 0 }); s.telegraph({ kind: 'frost', x: HEATERS[i][0], z: 0, r: 4.8, seconds: 2.5, run: () => { if (o.heat[i] <= 0) { o.goal[i] = 1; after(s, hard ? 20 : 14, () => { o.goal[i] = 0; }); } } }); } }
    for (const i of [0, 1, 2]) { if (o.heat[i] > 0) { o.heat[i] = Math.max(0, o.heat[i] - dt); o.goal[i] = 0; } o.frost[i] = near(o.frost[i], o.goal[i], dt * (o.heat[i] > 0 ? 0.9 : 0.45)); }
    for (const h of o.holes) if (h) { h.t += dt; if (h.t < h.life) for (const f of [...s.foes]) if (walks(f) && !f.boss && Math.hypot(f.x - h.x, f.z - h.z) < h.r * 0.75) { if (f.heavy) { s.slow(f, 0.5, 0.4); continue; } o.plunged++; say(s, 'plunge', '', { x: f.x, z: f.z, foe: f.uid }); s.kill(f, 'torso', { x: f.x, y: 0.3, z: f.z }, { x: 0, y: -1, z: 0 }, 'map'); } }
  }
};
