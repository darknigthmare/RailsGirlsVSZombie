// Iron Fortress — trois batteries lourdes tirent sur la pilote et le réseau. Un terminal piraté les retourne jusqu'au soir.
import { SLOTS } from '../core.js';
import { straight } from './common.js';
import { both, say, steer } from './toolsB.js';

export const BATTERIES = [{ x: -15, z: -32, tx: -12, tz: -28.6 }, { x: 15, z: -32, tx: 12, tz: -28.6 }, { x: 0, z: -47, tx: 3.4, tz: -40.5 }];
const terminal = (s, i) => ({ id: 'hack' + i, kind: 'terminal', index: i, x: BATTERIES[i].tx, y: 1.6, z: BATTERIES[i].tz, r: 0.65, hp: 130, label: 'Terminal de batterie', drawn: true, on: () => {
  Object.assign(s.site.batteries[i], { state: 'hacked', wait: 2 }); say(s, 'hack', 'Batterie piratée', { x: BATTERIES[i].x, z: BATTERIES[i].z });
} });

export default {
  tracks: [straight(14), straight(12, 0, 4.6, 5.8)], links: [...both(0, -10.5, 1, -10.5), ...both(0, 10.5, 1, 10.5)],
  slots: [0, 1, 2, 3, 4].map(i => SLOTS[i]).concat({ x: 0, z: -14 }, SLOTS[5], SLOTS[6], { x: 0, z: -5 }),
  obstacles: [{ x: -11.5, z: -20, r: 1.5 }, { x: 11.5, z: -20, r: 1.5 }, { x: -4, z: -24, r: 1.2 }, { x: 4.5, z: -26, r: 1.2 }],
  props(s) { s.site = { batteries: BATTERIES.map((b, i) => ({ ...b, state: 'hostile', wait: 8 + i * 5, aim: null, flash: 0, raise: 0 })) }; return BATTERIES.map((_, i) => terminal(s, i)); },
  // Une forteresse se prend par vagues (D294) : tout arrive en salves de dix secondes, par les deux flancs, puis par le centre. Le calme entre deux sert à pirater un terminal.
  start(s) { if (s.config.rhythm !== false && s.day >= 3) { const end = s.left; for (const g of steer(s, [-9, 0, 9], g => (Math.floor(g.at / 10) % 2 ? 1 : g.n % 2 ? 2 : 0))) { const base = Math.floor(g.at / 10) * 10, to = base + 2 + (g.at - base) * 0.35 - g.at; for (const q of g.list) q.at = Math.min(end - 0.5, q.at + to); } s.queue.sort((a, b) => a.at - b.at); }
    s.site.batteries.forEach((b, i) => { Object.assign(b, { state: 'hostile', wait: 7 + i * 4, aim: null }); if (!s.props.some(p => p.id === 'hack' + i)) s.addProp(terminal(s, i)); }); },
  end(s) { for (const b of s.site.batteries) b.aim = null; },
  step(s, dt) {
    for (const b of s.site.batteries) {
      b.flash = Math.max(0, b.flash - dt * 2.5); b.raise += ((b.aim ? 1 : 0) - b.raise) * Math.min(1, dt * 3); if ((b.wait -= dt) > 0) continue;
      if (b.state === 'hacked') {
        // Retournée : elle vise le groupe le plus dense.
        const f = s.foes.reduce((a, o) => { const n = s.inRadius(o.x, o.z, 3.5).length; return n > (a?.n ?? 0) ? { n, o } : a; }, null)?.o; b.wait = 5; if (!f) continue; b.aim = {
          x: f.x, z: f.z }; b.flash = 1;
        s.telegraph({ kind: 'support', friendly: true, x: f.x, z: f.z, r: 3.5, seconds: 1, run: (_, t) => { b.aim = null; s.explode({
          x: t.x, z: t.z, r: 3.5, damage: 80, source: 'map', kind: 'shell' }); } });
      } else {
        const gens = s.gens.filter(g => g.hp > 0), t = s.combatRandom() < 0.6 || !gens.length ? s.pilot : gens[Math.floor(s.combatRandom() * gens.length)], x = t.x, z = t.z;
          b.wait = Math.max(7, 15 - s.day * 0.7); b.aim = { x, z }; b.flash = 1;
        // Tir courbe : l'éclair part dans les nuages, l'obus met deux secondes à retomber.
        say(s, 'shell', '', { x, z }); s.telegraph({ kind: 'shell', x, z, r: 3, seconds: 2, run: () => {
          b.aim = null; s.emit('explosion', { x, y: s.pilot.y > 2 && t === s.pilot ? s.pilot.y : 0.5, z, r: 3, element: null, kind: 'shell' });
            if (Math.hypot(s.pilot.x - x, s.pilot.z - z) < 3) s.hurtPilot(16, b);
          for (const g of gens) if (Math.hypot(g.x - x, g.z - z) < 3) s.hurtGen(g, 9, b); for (const f of s.inRadius(x, z, 3)) s.damage(f, 'torso', 1, { x: f.x, y: 1, z: f.z }, {
            x: 0, y: 1, z: 0 }, 12, { damage: 60, source: 'map', area: true });
        } });
      }
    }
  }
};
