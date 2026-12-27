// Dead Downtown — Rien : elle enseigne. Le bus attend le bon moment, la façade ouest cède à la fin.
import { say } from './common.js';

// Lu aussi par le décor. Le réservoir du bus est la seule partie qui explose.
export const BUS = { x: 10.6, z: -22.5, yaw: 1.05, sill: 1, posts: [-3.4, -1.4, 0.65, 2.7, 4.74], tank: { x: 8.7, y: 0.95, z: -19.2 } };
export const BREACH = { x: -17.2, z: -14.5, crack: 6, open: 9 };
// Un chapitre finit avant le jour 9 : la brèche s'ouvre alors l'avant-dernier jour (D278). breach: false : parties d'avant.
const opens = s => (s.config.chapter && s.config.breach !== false ? Math.min(BREACH.open, s.lastDay - 1) : BREACH.open), cracks = s => opens(s) - (BREACH.open - BREACH.crack);
export default {
  props(s) {
    s.decor = { bus: true, notice: null };
    return [{ id: 'bus', kind: 'explosif', decor: true, ...BUS.tank, r: 0.62, hp: 240, label: 'Bus à faire sauter', on: g => { g.decor.bus = false; g.explode({ x: BUS.x, y: 1, z: BUS.z, r: 5, damage: 800, element: 'Feu', source: 'decor', kind: 'bus', knock: 3, falloff: 0 }); } }];
  },
  start(s) {
    const d = s.decor; d.notice = null; d.breach = s.day >= opens(s);
    if (s.day === cracks(s)) say(s, 'facade', 'La façade ouest se fissure', 'Elle tiendra encore trois jours.', { x: BREACH.x, z: BREACH.z, sound: 'slam' });
    if (s.day === opens(s)) say(s, 'facade', 'La façade ouest a cédé', 'Des Brutes passent par la brèche, à gauche.', { x: BREACH.x, z: BREACH.z, sound: 'boom' });
    // Une Brute sur trois prend le raccourci. Aucun tirage : le reste de la journée ne change pas.
    if (d.breach) { let n = 0; for (const q of s.queue) if (q.id === 'Z021' && n++ % 3 === 0) { q.x = BREACH.x; q.z = BREACH.z; } }
  },
  end(s) { if (s.day === opens(s) - 1) { s.decor.notice = 'La façade ouest va céder : demain, des Brutes passeront par là.'; say(s, 'facade', 'La façade ouest va céder', 'Demain, des Brutes passeront par la gauche.'); } }
};
