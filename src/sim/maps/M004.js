// Precinct 13 — Oblige à choisir une branche. Le poste avance entre trois rues ; chaque branche de rail en couvre une.
import { path, straight, nearest, link, say, pickBy } from './common.js';

const main = straight(13), west = path([[-17.5, 12], [-17.3, 7], [-15, 2.6], [-11, 0.5], [-8, 0]], { origin: 0 }), east = path([[8, 0], [11, 0.5], [15, 2.6], [17.3, 7], [17.5, 12]], { origin: 0 });
const tie = (t, i, x) => link(0, x, i, nearest(t, x, 0));
export const STREETS = [{ name: 'nord', side: 'devant', x: 0, z: -40, bar: { x: 0, z: -21, yaw: 0 }, winch: { x: 5.6, y: 1.1, z: -18.5 } }, { name: 'ouest', side: 'à gauche', x: -48, z: 7, bar: { x: -35, z: 7, yaw: Math.PI / 2 }, winch: { x: -32.5, y: 1.1, z: 1.4 } }, { name: 'est', side: 'à droite', x: 48, z: 7, bar: { x: 35, z: 7, yaw: Math.PI / 2 }, winch: { x: 32.5, y: 1.1, z: 1.4 } }];
// La rue la plus chargée change chaque jour, annoncée au lever du rideau.
export const focus = day => (day < 2 ? 0 : [0, 1, 2, 1, 0, 2, 1, 2, 0][(day - 2) % 9]);
const winch = i => ({ id: 'treuil' + i, kind: 'commande', decor: true, ...STREETS[i].winch, r: 0.6, hp: 60, label: 'Barricade mobile', on: s => raise(s, i) });
function raise(s, i) {
  const b = STREETS[i].bar, wall = { uid: s.nextId++, id: 'barricade' + i, decor: true, name: 'Barricade', x: b.x, y: 0, z: b.z, r: 2.4, hp: 520, max: 520 };
  s.allies.push(wall); Object.assign(s.decor.bars[i], { up: 1, left: 16, wall, wait: 30 }); say(s, 'barricade', `Barricade ${STREETS[i].name} levée`, 'Seize secondes, ou moins s’ils cognent fort.', { x: b.x, z: b.z, sound: 'slam' });
}
export default {
  tracks: [main, west, east], links: [...tie(west, 1, -9), ...tie(east, 2, 9)],
  spare: [{ x: 0, z: -7.2 }, { x: -16, z: -6 }, { x: 16, z: -6 }], order: [0, 1, 4, 5, 6, 7, 8, 9],
  slots: [[-5, -9.5], [5, -9.5], [-27, 8], [27, 8], [0, -14], [-20, -7], [20, -7]].map(([x, z]) => ({ x, z })), bounds: { x: 46, near: 18, far: -40 },
  obstacles: [[-9, -17, 1.8], [10.5, -26, 1.8], [-29, 14, 1.8], [30, 0, 1.8]].map(([x, z, r]) => ({ x, z, r })),
  mouth(random, day) {
    const f = focus(day), i = day < 2 ? 0 : pickBy(random, STREETS.map((_, k) => (k === f ? 3 : day < 4 && k ? 0.6 : 1))), m = STREETS[i], w = (random() - 0.5) * 11; return i ? { x: m.x, z: m.z + w * 0.7 } : { x: m.x + w, z: m.z };
  },
  props(s) { s.decor = { bars: STREETS.map(() => ({ up: 0, left: 0, wait: 0, wall: null })), focus: 0 }; return [0, 1, 2].map(winch); },
  start(s) { const f = s.decor.focus = focus(s.day), m = STREETS[f]; say(s, 'rue', s.day === 1 ? 'Trois rues, un seul wagon' : `La horde pousse ${m.side}`, s.day === 1 ? 'Haut et bas : changer de branche.' : `Rue ${m.name}. Haut et bas : changer de branche.`, { x: m.x, z: m.z }); },
  step(s, dt) {
    s.decor.bars.forEach((b, i) => {
      if (b.wall) { b.left -= dt; b.up = Math.max(0, b.wall.hp / b.wall.max); if (b.left <= 0 || b.wall.hp <= 0) { s.allies = s.allies.filter(a => a !== b.wall); for (const f of s.foes) if (f.target === b.wall) f.target = null; b.wall = null; b.up = 0; } }
      else if (b.wait > 0 && (b.wait -= dt) <= 0) s.addProp(winch(i));
    });
  },
  end(s) { for (const b of s.decor.bars) { s.allies = s.allies.filter(a => a !== b.wall); b.wall = null; b.up = 0; } }
};
