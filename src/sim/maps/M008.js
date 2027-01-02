// Underground — la station est noire : la frontale, les fusées, et une rame folle qui passe sur l'une des deux voies.
import { straight } from './common.js';
import { both, say } from './toolsB.js';

export const HALF = 17, SIGHT = 22, OLD_SIGHT = 16, FLARE = { life: 14, r: 11, top: 8.2 };
// tall : un peu plus fin que le pilier dessiné, pour qu'une balle qui le frôle passe ; il fait déjà noir.
export const PILLARS = [-6, -13, -20, -27, -34].flatMap(z => [{ x: -8, z, r: 0.7, tall: [0.45, 5.6], mat: 'tile' }, { x: 8, z, r: 0.7, tall: [0.45, 5.6], mat: 'tile' }]);
const BOXES = [[-8, -20], [8, -20], [0, -30]];
const box = (s, i) => ({ id: 'flare' + i, kind: 'flare', index: i, x: BOXES[i][0], y: 1.55, z: BOXES[i][1] + (i < 2 ? 0.85 : 0), r: 0.55, hp: 40, label: 'Caisse de fusées', drawn: true,
  on: (_, p) => {
  s.site.flares.push({ x: p.x * 0.55, z: p.z + 2, y: 1.5, t: 0 }); say(s, 'flare', 'Fusée éclairante', { x: p.x, z: p.z }); for (const f of s.inRadius(p.x * 0.55, p.z + 2, FLARE.r)) s.stun(f, 0.7);
} });
export const lit = (s, f) => f.boss || f.burn || Math.hypot(f.x - s.pilot.x, f.z - s.pilot.z) < s.site.sight || s.gens.some(g => g.hp > 0 && !g.off && Math.hypot(g.x - f.x,
  g.z - f.z) < 5) || (s.site?.flares ?? []).some(o => Math.hypot(o.x - f.x, o.z - f.z) < FLARE.r);

export default {
  tracks: [straight(13), straight(13, 0, 0, 5.6)], links: [...both(0, -10, 1, -10, -1), ...both(0, 10, 1, 10, -1)],
  spare: [{ x: -13.5, z: -7.5 }, { x: 13.5, z: -7.5 }], order: [0, 1, 2, 3, 4, 6, 7, 5],
  slots: [[-5, -9], [0, -9.6], [5, -9], [-11.4, -10], [11.4, -10], [0, -15]].map(([x, z]) => ({ x, z })),
  bounds: { x: 15, near: -8, far: -40 }, obstacles: PILLARS,
  // Les escaliers mécaniques, puis les deux tunnels latéraux.
  mouth(random, day) { const m = day < 3 ? 0 : Math.floor(random() * 3) - 1; return m ? { x: m * 14.6, z: -29 - random() * 3 } : { x: (random() - 0.5) * 11, z: -38 }; },
  effects: [{ id: 'M008', stats: { damage: (s, c) => (c?.foe && c.source === 'main' && !lit(s, c.foe) ? -0.35 : 0) } }],
  props(s) { s.site = { flares: [], train: null, wait: 18, sight: s.config.rhythm === false ? OLD_SIGHT : SIGHT }; return BOXES.map((_, i) => box(s, i)); },
  start(s) { BOXES.forEach((_, i) => { if (!s.props.some(p => p.id === 'flare' + i)) s.addProp(box(s, i)); }); s.site.wait = 14 + s.combatRandom() * 8; s.site.flares = []; s.site.train = null; },
  step(s, dt) {
    const o = s.site; for (const f of o.flares) { f.t += dt;
      f.y = f.t < 0.7 ? 1.5 + (FLARE.top - 1.5) * Math.sin(f.t / 0.7 * Math.PI / 2) : FLARE.top - (f.t - 0.7) / (FLARE.life - 0.7) * (FLARE.top - 0.9);
      for (const e of s.inRadius(f.x, f.z, FLARE.r)) if (!e.boss) s.slow(e, 0.15, 0.3); }
    if (o.flares.some(f => f.t >= FLARE.life)) o.flares = o.flares.filter(f => f.t < FLARE.life);
    if (o.train) {
      const t = o.train, z = s.map.tracks[t.track].at(0).z; t.t += dt; t.x = -t.side * (HALF + 30 - t.t * 42);
      // La rame couvre 44 m : elle écrase tout ce qui se trouve sur la voie.
      for (const f of [...s.foes]) if (!f.boss && !f.y && Math.abs(f.z - z) < 1.7 && Math.abs(f.x - t.x) < 22) s.hurt(f, 900 * dt * 6, { source: 'map' });
      if (!t.hit && s.pilot.track === t.track && Math.abs(s.pilot.x - t.x) < 22) { t.hit = true; s.hurtPilot(35, t); s.railJam = 0.8; }
      if (t.t > 2.8) o.train = null;
    } else if ((o.wait -= dt) <= 0) {
      const track = s.combatRandom() < 0.6 ? s.pilot.track : 1 - s.pilot.track, side = s.combatRandom() < 0.5 ? -1 : 1; o.wait = 26 + s.combatRandom() * 14; o.alarm = { track, side };
      say(s, 'train', track ? 'Rame folle sur la voie arrière' : 'Rame folle sur la voie avant', { track, side });
      s.telegraph({ kind: 'train', x: 0, z: s.map.tracks[track].at(0).z, r: 13, side, track, seconds: 3.2, run: () => { o.alarm = null; o.train = { track, side, t: 0, x: -side * 47 }; } });
    }
  }
};
