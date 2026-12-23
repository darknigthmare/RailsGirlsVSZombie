// Armes : chiffres de tir et évolutions. Les trois armes de la slice viennent de classic-siege.json.
import { bible, data } from './core.js';

// Forme d'une arme pour le moteur : { id, name, kind, damage, interval, magazine, reload, heat, spread, element, ... }
const KIND = { Mitrailleuses: 'bullet', Rotatives: 'bullet', Canons: 'bullet', Précision: 'bullet', 'Fusils à pompe': 'bullet', Lanceurs: 'bullet', Thermiques: 'bullet', Énergie: 'bullet', Expérimentales: 'bullet' };
export function weaponStats(id) {
  const w = bible.weapons[id] ?? bible.weapons.W001, slice = data.weapons[id], common = { id, name: w.name, family: w.family, kind: KIND[w.family], spread: 0, element: id === 'W017' ? 'Glace' : null, slow: 0 };
  if (slice) return { ...common, ...slice };
  const interval = 0.9 * (0.065 / 0.9) ** (w.rate / 100), dps = 200 + 2 * w.power, damage = dps * interval;
  return { ...common, damage, interval, magazine: Math.max(4, Math.round(11 / interval)), reload: 1.8, heat: 27 * interval };
}
// Tir par nature d'arme : (s, aim, w) => { end, hit }. 'bullet' est dans le moteur.
export const FIRE = {};
// 'W001-E01' → effet.
export const EVOLUTIONS = {};
