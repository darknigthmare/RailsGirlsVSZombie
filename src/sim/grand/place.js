// Le lieu d'un Grand Siège, construit depuis sa fiche : rail en hauteur, bastions, pied du mur, terrain.
// Repère : le rail suit z = line(x) à la hauteur H ; depth(x, z) = mètres devant le rail. Le sol de la plaine est à y = 0.
import { clamp } from '../core.js';
import { defaults, path, straight } from '../maps/common.js';
import { MAPS } from '../maps/index.js';
import { SHEETS } from './sheets.js';

// Bord du chemin de ronde ; console d'un générateur : demi-largeur, avancée, place du générateur, et combien elle est plus basse que le rail.
export const CREST = 1.7, BASTION = { half: 2.3, front: 6.2, gen: 4.2, drop: 3.6 };
const cache = new Map();

export function grandMap(id) {
  if (!SHEETS[id]) return null; if (cache.has(id)) return cache.get(id);
  const f = SHEETS[id], H = f.height, B = H - BASTION.drop, xs = Array.from({ length: f.slots }, (_, i) => (i - (f.slots - 1) / 2) * f.gap).sort((a, b) => Math.abs(a) - Math.abs(b) || a - b), half = Math.max(...xs) + 2.5;
  const [amp, turns] = f.wave ?? [0, 1], bow = u => Math.sqrt(u * u + 0.03) - 0.173, line = x => { const u = x / half; return f.bend * Math.min(1.4, u * u) + (f.vee ?? 0) * Math.min(1.3, bow(u)) + amp * Math.sin(Math.max(-1.25, Math.min(1.25, u)) * Math.PI * turns); }, depth = (x, z) => line(x) - z, foot = Math.min(15.5, 5.5 + 0.38 * H);
  const points = Array.from({ length: 25 }, (_, i) => { const x = -half + i / 12 * half; return [x, H, line(x)]; });
  const slots = xs.map(x => ({ x, y: B, z: line(x) - BASTION.gen })), bastion = x => slots.find(o => Math.abs(o.x - x) < BASTION.half);
  // Hauteur de la surface : chemin de ronde, consoles en contrebas, puis fruit du mur jusqu'à la plaine.
  const floor = (x, z) => { const d = depth(x, z); if (d <= CREST) return H; if (d >= foot) return 0; if (bastion(x)) return d <= BASTION.front ? B : B * (1 - (d - BASTION.front) / (foot - BASTION.front)); return H * (1 - (d - CREST) / (foot - CREST)); };
  const base = MAPS[id], lane = f.roads;
  const map = {
    ...defaults, id, name: base.name, light: base.light, weather: base.weather, weatherText: base.weatherText, shot: base.shot, layout: base.layout, effect: base.effect, interaction: base.interaction, gens: base.gens,
    grand: f, H, B, half, line, depth, foot, floor, bastion, tracks: [f.bend || f.vee || f.wave ? path(points, { origin: 0.5 }) : straight(half, 0, H, 0)], slots,
    // Pied du mur à l'abscisse x, à la distance d.
    at: (x, d) => ({ x, z: line(x) - d }), climb: y => foot - (foot - CREST) * clamp(y / H, 0, 1),
    bounds: { x: Math.max(f.width, half + 28), near: -foot - 3, far: -120 }, mouthWidth: 14,
    mouth: random => ({ x: lane[Math.floor(random() * lane.length)] + (random() - 0.5) * 16, z: -(foot + 44) }),
    props: () => f.fuel.map(([x, d], i) => ({ id: 'citerne' + i, kind: 'explosif', grand: 'citerne', x, y: 1.3, z: line(x) - foot - d, r: 1.5, hp: 120, label: 'Citerne',
      on: s => s.explode({ x, y: 1, z: line(x) - foot - d, r: 9, damage: 420, element: 'Feu', source: 'decor', kind: 'citerne', knock: 3, falloff: 0.4 }) }))
  };
  cache.set(id, map); return map;
}
