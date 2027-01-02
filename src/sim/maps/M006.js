// Terminal Zero — Étire les distances. Soixante mètres de rail le long du tarmac, deux branches qui prennent la horde de flanc, trois camions de carburant.
import { path, straight, nearest, link, say } from './common.js';

const main = straight(30), west = path([[-37, -18], [-36, -10], [-31, -3], [-26, -0.5], [-21, 0]]), east = path([[21, 0], [26, -0.5], [31, -3], [36, -10], [37, -18]]);
const tie = (t, i, x) => link(0, x, i, nearest(t, x, 0));
export const TRUCKS = [{ x: -15.5, z: -23, yaw: 0.35 }, { x: 5.5, z: -27, yaw: -0.5 }, { x: 25, z: -22, yaw: 1.2 }].map(t => ({ ...t, tank: { x: t.x - Math.cos(t.yaw) * 1.1, y: 1.75, z: t.z + Math.sin(t.yaw) * 1.1 } }));
const truck = (t, i) => ({ id: 'camion' + i, kind: 'explosif', decor: true, ...t.tank, r: 1.15, hp: 320, label: 'Camion de carburant', on: g => {
      g.decor.trucks[i] = 0; g.explode({ x: t.x, y: 1, z: t.z, r: 6, damage: 900, element: 'Feu', source: 'decor', kind: 'carburant', knock: 3, falloff: 0.25 }); g.zone({ kind: 'feu', x: t.x, z: t.z, r: 4, life: 9, dps: 45, element: 'Feu', source: 'decor' });
} });
export default {
  tracks: [main, west, east], links: [...tie(west, 1, -23), ...tie(east, 2, 23)],
  slots: [[-23, -10], [-11.5, -10], [0, -10], [11.5, -10], [23, -10], [-17, -15], [0, -15.5], [17, -15]].map(([x, z]) => ({ x, z })), bounds: { x: 36, near: -6, far: -44 },
  obstacles: TRUCKS.map(t => ({ x: t.x, z: t.z, r: 2 })),
  // La porte d'embarquement d'abord, puis toute la largeur du tarmac.
  mouth(random, day) { const w = day < 3 ? 12 : day < 6 ? 24 : 32, side = day >= 4 && random() < 0.4 ? (random() < 0.5 ? -1 : 1) : 0; return { x: side ? side * (w - 3 + random() * 4) : (random() - 0.5) * 2 * w, z: -45 + random() * 2 }; },
  props(s) {
    s.decor = { trucks: [1, 1, 1], plane: 0 };
    return TRUCKS.map(truck);
  },
  // Trois camions pour dix jours avant D293 : on les oubliait. Un autre prend la place de celui qui a brûlé, chaque matin.
  start(s) { if (s.config.rhythm !== false) { s.decor.trucks = [1, 1, 1]; TRUCKS.forEach((t, i) => { if (!s.props.some(p => p.id === 'camion' + i)) s.addProp(truck(t, i)); }); }
    s.decor.plane = s.day; if (s.day === 1) say(s, 'piste', 'Soixante mètres à couvrir', 'Haut, aux extrémités : prendre la horde de flanc.'); }
};
