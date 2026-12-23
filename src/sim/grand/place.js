// Le lieu d'un Grand Siège, construit depuis sa fiche : rail en hauteur, bastions, pied du mur, terrain.
// Repère : le rail suit z = line(x) à la hauteur H ; depth(x, z) = mètres devant le rail. Le sol de la plaine est à y = 0.
import { clamp } from '../core.js';
import { defaults, path, straight } from '../maps/common.js';
import { MAPS } from '../maps/index.js';
import { SHEETS } from './sheets.js';

export const CREST = 2.2, BASTION = { half: 2.7, front: 7.6, gen: 5 }; // bord du chemin de ronde ; demi-largeur, avancée et place du générateur
const cache = new Map();

export function grandMap(id) {
  if (!SHEETS[id]) return null; if (cache.has(id)) return cache.get(id);
  const f = SHEETS[id], H = f.height, xs = Array.from({ length: f.slots }, (_, i) => (i - (f.slots - 1) / 2) * f.gap).sort((a, b) => Math.abs(a) - Math.abs(b) || a - b), half = Math.max(...xs) + 2.5;
  const line = x => f.bend * Math.min(1.4, (x / half) ** 2), depth = (x, z) => line(x) - z, foot = Math.max(10.5, 4 + 0.65 * H);
  const points = Array.from({ length: 13 }, (_, i) => { const x = -half + i / 6 * half; return [x, H, line(x)]; });
  const slots = xs.map(x => ({ x, y: H, z: line(x) - BASTION.gen })), bastion = x => slots.find(o => Math.abs(o.x - x) < BASTION.half);
  // Hauteur de la surface : chemin de ronde, bastions, puis fruit du mur jusqu'à la plaine.
  const floor = (x, z) => { const d = depth(x, z), from = bastion(x) ? BASTION.front : CREST; return d <= from ? H : d >= foot ? 0 : H * (1 - (d - from) / (foot - from)); };
  const base = MAPS[id], lane = f.roads;
  const map = {
    ...defaults, id, name: base.name, light: base.light, weather: base.weather, weatherText: base.weatherText, shot: base.shot, layout: base.layout, effect: base.effect, interaction: base.interaction, gens: base.gens,
    grand: f, H, half, line, depth, foot, floor, bastion, tracks: [f.bend ? path(points, { origin: 0.5 }) : straight(half, 0, H, 0)], slots,
    // Pied du mur à l'abscisse x, à la distance d.
    at: (x, d) => ({ x, z: line(x) - d }), climb: y => foot - (foot - CREST) * clamp(y / H, 0, 1),
    bounds: { x: Math.max(f.width, half + 28), near: -foot - 3, far: -120 }, mouthWidth: 14,
    mouth: random => ({ x: lane[Math.floor(random() * lane.length)] + (random() - 0.5) * 16, z: -(foot + 44) }),
    props: () => f.fuel.map(([x, d], i) => ({ id: 'citerne' + i, kind: 'explosif', grand: 'citerne', x, y: 1.3, z: line(x) - foot - d, r: 1.5, hp: 120, label: 'Citerne',
      on: s => s.explode({ x, y: 1, z: line(x) - foot - d, r: 9, damage: 420, element: 'Feu', source: 'decor', kind: 'citerne', knock: 3, falloff: 0.4 }) }))
  };
  cache.set(id, map); return map;
}
