// Blackgate Prison — Ouvre des portes derrière lui. Le rail fait le tour du poste central ; les quartiers de cellules s'ouvrent à l'ouest, à l'est et au sud.
import { path, straight, link, say } from './common.js';

const W = 13, S = 13, C = 3.2;
// Rectangle aux coins arrondis, parcouru dans le sens des aiguilles : la plateforme regarde toujours dehors.
const corner = (cx, cz, a) => [0, 0.5, 1].map(k => { const t = a + k * Math.PI / 2; return [cx + Math.sin(t) * C, cz - Math.cos(t) * C]; });
const loop = path([[0, 0], [5, 0], ...corner(W - C, C, 0), [W, S / 2], ...corner(W - C, S - C, Math.PI / 2), [5, S], [0, S], [-5, S], ...corner(-W + C, S - C, Math.PI), [-W, S / 2], ...corner(-W + C, C, -Math.PI / 2), [-5, 0]], { loop: true });
const half = (loop.max - loop.min) / 2, ring = { ...loop, min: -half, max: half, at: u => loop.at(((u % (2 * half)) + 2 * half) % (2 * half)) };
export const GATE = { x: 0, z: -40 };
export const BLOCKS = [{ name: 'ouest', x: -31, z: 6.5, yaw: Math.PI / 2, console: { x: -21.5, y: 1.15, z: 12.5 } }, { name: 'est', x: 31, z: 6.5, yaw: -Math.PI / 2, console: { x: 21.5, y: 1.15, z: 0.8 } }, { name: 'sud', x: 0, z: 31, yaw: Math.PI, console: { x: -7, y: 1.15, z: 21.5 } }];
// Trois portes par quartier, espacées de 6 m.
export const CELLS = BLOCKS.flatMap((b, i) => [-1, 0, 1].map(k => ({ block: i, x: b.x + (i === 2 ? k * 6 : 0), z: b.z + (i === 2 ? 0 : k * 6), yaw: b.yaw })));
const desk = i => ({ id: 'commande' + i, kind: 'commande', decor: true, ...BLOCKS[i].console, r: 0.6, hp: 60, label: 'Commande des cellules', on: s => lock(s, i) });
function lock(s, i) {
  s.decor.lock[i] = 22; s.decor.wait[i] = 40; say(s, 'cellules', `Quartier ${BLOCKS[i].name} verrouillé`, 'Vingt-deux secondes.', { x: BLOCKS[i].x, z: BLOCKS[i].z, sound: 'slam' });
  // La grille retombe sur ceux qui passaient.
  for (const c of CELLS) if (c.block === i) for (const f of s.inRadius(c.x, c.z, 2)) s.damage(f, 'torso', 1, { x: f.x, y: 1.2, z: f.z }, { x: 0, y: -1, z: 0 }, 12, { damage: 350, source: 'decor', area: true });
}
export default {
  tracks: [ring, straight(8, 0, 0, -4.6)], links: [...link(0, -5, 1, -5), ...link(0, 5, 1, 5), { track: 0, u: 0, dir: -1, to: 0, toU: half, far: true }, { track: 0, u: half, dir: -1, to: 0, toU: 0, far: true }, { track: 0, u: -half, dir: -1, to: 0, toU: 0, far: true }],
  slots: [[-6.5, -11], [6.5, -11], [-22.5, 6.5], [22.5, 6.5], [0, 22.5], [0, -14.5], [-15.5, -7.5], [15.5, -7.5]].map(([x, z]) => ({ x, z })), bounds: { x: 32, near: 32, far: -40 },
  obstacles: [[-11, -24, 1.4], [11, -24, 1.4], [0, -29, 1.2]].map(([x, z, r]) => ({ x, z, r })),
  mouth(random, day) { const inside = day >= 2 && random() < Math.min(0.55, 0.2 + day * 0.05), i = inside ? Math.floor(random() * (day < 3 ? 6 : 9)) : -1; return inside ? { x: CELLS[i].x, z: CELLS[i].z, cell: i } : { x: GATE.x + (random() - 0.5) * 9, z: GATE.z }; },
  props(s) { s.decor = { lock: [0, 0, 0], wait: [0, 0, 0], doors: CELLS.map(() => 0) }; return [0, 1, 2].map(desk); },
  step(s, dt) {
    const d = s.decor; for (let i = 0; i < 3; i++) { d.lock[i] = Math.max(0, d.lock[i] - dt); if (d.wait[i] > 0 && (d.wait[i] -= dt) <= 0) s.addProp(desk(i)); } for (let i = 0; i < 9; i++) d.doors[i] = Math.max(0, d.doors[i] - dt);
    // Chaque porte prévient 1,3 s avant de s'ouvrir. Verrouillée, elle renvoie la menace à la grille principale : le nombre d'infectés ne change jamais.
    for (const q of s.queue) {
      if (q.at - s.dayTime > 1.3) break; if (q.cell === undefined || q.warned) continue; q.warned = true; const c = CELLS[q.cell];
      if (d.lock[c.block] > 0) { q.x = GATE.x + (q.x - c.x) + (q.cell - 4); q.z = GATE.z; q.cell = undefined; continue; }
      if (!d.doors[q.cell]) { s.telegraph({ kind: 'porte', x: c.x, z: c.z, r: 1.6, seconds: 1.3 }); say(s, 'porte', '', '', { x: c.x, z: c.z, sound: 'drag', block: c.block }); } d.doors[q.cell] = 4;
    }
  },
  end(s) { s.decor.doors.fill(0); }
};
