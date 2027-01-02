// Inferno Refinery — chaque fuite nourrit un incendie qui mange la surface sûre. Une vanne fermée l'étouffe.
import { straight } from './common.js';
import { both, line, say, steer } from './toolsB.js';

export const LEAKS = [{ x: -13, z: -16.5, vx: -10.6, vz: -14.2 }, { x: 12.5, z: -20, vx: 10.4, vz: -17.4 }, { x: 0.5, z: -28, vx: 2.8, vz: -25.4 }];
export const FIRE_MAX = 10.5;
const valve = (s, i) => ({ id: 'valve' + i, kind: 'valve', index: i, x: LEAKS[i].vx, y: 1.35, z: LEAKS[i].vz, r: 0.62, hp: 70, label: 'Vanne de gaz', drawn: true, on: () => {
  const f = s.site.fires[i]; f.gas = false; f.wait = Infinity; say(s, 'valve', 'Gaz coupé', { x: LEAKS[i].x, z: LEAKS[i].z });
} });

export default {
  tracks: [straight(14), straight(9, 0, 5.2, 3.4), line([15.4, -1.2], [19.4, -14.5])],
  links: [...both(0, -8, 1, -8), ...both(0, 8, 1, 8), ...both(0, 13.4, 2, -6)],
  obstacles: [{ x: -7.5, z: -25, r: 2.1, tall: [1.75, 4.6], mat: 'metal' }, { x: 7, z: -29, r: 2.1, tall: [1.75, 4.6], mat: 'metal' }, { x: 13.6, z: -27, r: 2.4 }],
  effects: [{ id: 'M010', stats: { elementDamage: (s, c) => (c?.element === 'Feu' ? 0.1 : 0) } }],
  props(s) { s.site = { fires: LEAKS.map(l => ({ x: l.x, z: l.z, r: 0, gas: false, wait: Infinity })), safe: 1 }; return LEAKS.map((_, i) => valve(s, i)); },
  start(s) {
    const n = Math.min(3, 1 + Math.floor(s.day / 3)), first = (s.day - 1) % 3, length = s.left;
    // La horde fuit le feu comme la pilote (D294) : passé la première fuite, plus rien n'entre de ce côté, et le reste se serre au centre.
    if (s.config.rhythm !== false && s.day >= 3) steer(s, [-9, 0, 9], g => (g.at < length * 0.2 ? undefined : first === 2 ? (g.lane === 1 ? (g.n % 2) * 2 : undefined) : g.lane === first * 2 || g.n % 2 ? 1 : undefined));
    s.site.fires.forEach((f, i) => { const k = (i - first + 3) % 3; Object.assign(f, { r: 0, gas: false, wait: k < n ? length * [0.2, 0.42, 0.6][k] : Infinity }); });
    LEAKS.forEach((_, i) => { if (!s.props.some(p => p.id === 'valve' + i)) s.addProp(valve(s, i)); });
  },
  end(s) { for (const f of s.site.fires) Object.assign(f, { r: 0, gas: false, wait: Infinity }); s.site.safe = 1; },
  step(s, dt) {
    const o = s.site; let burnt = 0;
    for (const f of o.fires) {
      if (f.wait < Infinity && (f.wait -= dt) <= 0) { f.wait = Infinity; say(s, 'leak', 'Fuite de gaz', { x: f.x, z: f.z }); s.telegraph({
        kind: 'leak', x: f.x, z: f.z, r: 3, seconds: 2, run: () => { if (s.props.some(p => p.id === 'valve' + o.fires.indexOf(f))) { f.gas = true; f.r = 1.4; s.emit('explosion', {
        x: f.x, y: 0.6, z: f.z, r: 3, element: 'Feu', kind: 'gas' }); } } }); }
      f.r = f.gas ? Math.min(FIRE_MAX, f.r + (0.2 + 0.012 * s.day) * dt) : Math.max(0, f.r - 1.5 * dt); if (f.r <= 0.05) continue; burnt += f.r * f.r;
      for (const g of s.gens) if (g.hp > 0 && Math.hypot(g.x - f.x, g.z - f.z) < f.r) s.hurtGen(g, 1.4 * dt, f);
      // La passerelle est hors de portée des flammes.
      if (s.pilot.y < 3 && Math.hypot(s.pilot.x - f.x, s.pilot.z - f.z) < f.r) s.hurtPilot(5 * dt, f);
      if ((f.tick = (f.tick ?? 0) + dt) >= 0.25) { for (const e of s.inRadius(f.x, f.z, f.r)) if (!(e.y > 2.5) && !e.immune?.includes('Feu')) s.hurt(e, 6 * f.tick, {
        source: 'tick', element: 'Feu' }); f.tick = 0; }
    }
    o.safe = Math.max(0, 1 - burnt / 200);
  }
};
