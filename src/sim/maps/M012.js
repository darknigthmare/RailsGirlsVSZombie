// Project Lazarus — le laboratoire enferme : trois sas à fermer sur la horde, un confinement qui se referme aussi sur la pilote.
import { clamp } from '../core.js';
import { straight } from './common.js';
import { both, gate, line, say, steer } from './toolsB.js';

export const PURGE = 8, WALL = -24, DOORS = [{ x: -10, half: 2.7 }, { x: 0, half: 2.7 }, { x: 10, half: 2.7 }];
const seal = (s, i, seconds) => { s.site.doors[i].closed = Math.max(s.site.doors[i].closed, seconds); };
const panel = (s, i) => ({ id: 'airlock' + i, kind: 'airlock', index: i, x: DOORS[i].x + 3.7, y: 1.6, z: WALL + 1.35, r: 0.6, hp: 55, label: 'Commande du sas', drawn: true, on: () => {
  const o = s.site; o.doors[i].cool = 20; if (o.lock) { say(s, 'release', 'Confinement levé'); o.lock.left = 0; } else { seal(s, i, 10); say(s, 'airlock', 'Sas fermé', { x: DOORS[i].x, z: WALL }); }
} });

export default {
  tracks: [straight(11), line([-17.4, -14.2], [-13.6, -1.6]), line([13.6, -1.6], [17.4, -14.2])],
  links: [...both(0, -10.6, 1, 6), ...both(0, 10.6, 2, -6)],
  bounds: { x: 18, near: -8, far: -40 }, obstacles: [{ x: -5, z: -19.5, r: 1.3 }, { x: 5, z: -19.5, r: 1.3 }],
  mouth(random, day) { const d = DOORS[day < 2 ? 1 : day < 4 ? 1 + Math.floor(random() * 2) : Math.floor(random() * 3)]; return { x: d.x + (random() - 0.5) * 6, z: -38 - random() * 2 }; },
  effects: [{ id: 'M012', stats: { foeSpeed: s => (s.site?.rush > 0 ? 0.25 : 0) } }],
  props(s) { s.site = { doors: DOORS.map(() => ({ closed: 0, cool: 0 })), lock: null, wait: 1e9, rush: 0, gas: 0 }; return DOORS.map((_, i) => panel(s, i)); },
  // Les sas s'ouvrent à tour de rôle, dix secondes chacun (D294) : toute la horde se presse derrière une seule porte, puis change.
  start(s) { if (s.config.rhythm !== false && s.day >= 4) steer(s, DOORS.map(d => d.x), g => (Math.floor(g.at / 10) * (s.day % 2 ? 2 : 1) + s.day) % 3);
    const o = s.site; o.wait = s.left * 0.38; o.lock = null; o.rush = 0; o.doors.forEach((d, i) => { d.closed = d.cool = 0;
    if (!s.props.some(p => p.id === 'airlock' + i)) s.addProp(panel(s, i)); }); },
  end(s) { s.site.lock = null; for (const d of s.site.doors) d.closed = 0; },
  step(s, dt) {
    const o = s.site, p = s.pilot; o.rush = Math.max(0, o.rush - dt); o.gas += ((o.lock ? 1 : 0) - o.gas) * Math.min(1, dt * 1.5);
    o.doors.forEach((d, i) => { d.closed = Math.max(0, d.closed - dt); if (d.cool > 0 && (d.cool -= dt) <= 0) s.addProp(panel(s, i)); });
    if (o.lock) {
      const l = o.lock; l.left -= dt; if (p.track !== l.track) { p.track = l.track; p.u = l.u; } if (p.u < l.min || p.u > l.max) { p.u = clamp(p.u, l.min, l.max); p.v = 0; } l.u = p.u; s.place();
      // Le gaz de purge ronge et ralentit ce qui est resté dans la salle.
      for (const f of s.foes) if (f.z > WALL && !f.boss) { s.slow(f, 0.35, 0.3); if ((f.gas = (f.gas ?? 0) + dt) > 0.5) { s.hurt(f, f.gas * 9, { source: 'tick', element: 'Glace' }); f.gas = 0; } }
      if (l.left <= 0) { o.lock = null; o.rush = 4; o.wait = 42; for (const d of o.doors) d.closed = 0; }
    } else if ((o.wait -= dt) <= 0 && s.phase === 'combat') {
      o.wait = 1e9; say(s, 'lockdown', 'Confinement dans 3 secondes');
      s.telegraph({ kind: 'lockdown', x: p.x, z: p.z, r: 3.4, seconds: 3, run: () => { const t = s.track; o.lock = {
        left: 11, track: p.track, u: p.u, min: Math.max(t.min, p.u - 3), max: Math.min(t.max, p.u + 3) }; DOORS.forEach((_, i) => seal(s, i, 11)); } });
    }
    for (const f of [...s.foes]) { if (f.boss) continue; gate(f, WALL, 1.1, DOORS); if (f.y > 2.5 || f.z > WALL + 0.4) continue;
      const i = DOORS.reduce((a, d, n) => (Math.abs(d.x - f.x) < Math.abs(DOORS[a].x - f.x) ? n : a), 0); if (o.doors[i].closed > 0 && f.z > WALL - 1 - f.r) f.z = WALL - 1 - f.r;
      // Sas fermé à la main : la purge ronge ceux qui se pressent derrière, jusqu'au quart de leur vie (D293) : il reste à les achever. Le fermer trop tôt ne fait que les retarder.
      if (s.config.rhythm !== false && !o.lock && o.doors[i].closed > 0 && f.z > WALL - 6 && (f.purge = (f.purge ?? 0) + dt) > 0.5) { const v = Math.min(f.purge * PURGE, f.hp - f.max * 0.25); if (v > 0) s.hurt(f, v, { source: 'map', element: 'Glace' }); f.purge = 0; } }
  }
};
