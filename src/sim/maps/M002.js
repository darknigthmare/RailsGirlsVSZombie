// Mercy Hospital — Coupe la lumière. Deux voies dans le grand hall ; la panne désactive un générateur et le groupe électrogène la répare.
import { straight, link, say, dropProp } from './common.js';

export const GROUP = { x: 12.4, y: 0.95, z: -7.2 };
export const DOORS = [{ x: 0, z: -40 }, { x: -17, z: -23 }, { x: 17, z: -28 }];
const tracks = [straight(14), straight(11, 0, 0, -4.4)];
function restore(s, by) {
  const d = s.decor; d.dark = 0; d.next = Math.max(13, 24 - s.day); dropProp(s, 'groupe'); for (const g of s.gens) if (g.uid === d.gen) g.off = 0;
  // Le courant revient d'un coup : les yeux qui s'étaient habitués au noir le paient.
  if (by) { for (const f of s.foes) s.slow(f, 0.4, 3); say(s, 'lumiere', 'Courant rétabli', 'La horde est éblouie.', { x: GROUP.x, z: GROUP.z, sound: 'reloaded' }); }
}
export default {
  tracks, links: [...link(0, -8, 1, -8), ...link(0, 8, 1, 8)],
  spare: [{ x: 0, z: -8.4 }],
  slots: [[-9.5, -10.5], [-3.4, -11.5], [3.4, -11.5], [9.5, -10.5], [0, -16], [-7.5, -16.5], [7.5, -16.5]].map(([x, z]) => ({ x, z })),
  bounds: { x: 15, near: -7, far: -40 },
  obstacles: [[-6.6, -21.5, 0.7], [6.6, -21.5, 0.7], [-6.6, -30.5, 0.7], [6.6, -30.5, 0.7], [-12.3, -19, 1.6]].map(([x, z, r]) => ({ x, z, r, ...(r < 1 && { tall: [0.5, 9], mat: 'concrete' }) })),
  effects: [{ id: 'M002', stats: { foeSpeed: s => (s.decor?.dark > 0 ? 0.12 : 0) } }],
  // Couloir central, sas des ambulances à gauche, aile des soins à droite.
  mouth(random, day) { const i = day < 2 ? 0 : [0, 0, 1, 2][Math.floor(random() * 4)], d = DOORS[i]; return { x: d.x + (i ? 0 : (random() - 0.5) * 5), z: d.z + (random() - 0.5) * (i ? 4 : 2) }; },
  props(s) { s.decor = { dark: 0, warn: 0, next: 14, gen: 0 }; return []; },
  start(s) { Object.assign(s.decor, { dark: 0, warn: 0, next: s.day === 1 ? 14 : 9 }); },
  step(s, dt) {
    const d = s.decor;
    if (d.dark > 0) { if ((d.dark -= dt) <= 0) restore(s, false); return; }
    if (d.warn > 0) {
      if ((d.warn -= dt) > 0) return; d.dark = 7 + Math.min(5, s.day * 0.5); const up = s.gens.filter(g => g.hp > 0), g = up[Math.floor(s.combatRandom() * up.length)];
      if (g) { d.gen = g.uid; s.disableGen(g, d.dark); } s.addProp({ id: 'groupe', kind: 'commande', decor: true, ...GROUP, r: 0.7, hp: 90, label: 'Groupe électrogène', on: o => restore(o, true) });
      say(s, 'panne', 'Panne de courant', 'Tirez sur le groupe électrogène, à droite.', { x: GROUP.x, z: GROUP.z, sound: 'overheat' });
    } else if ((d.next -= dt) <= 0) { d.warn = 1.6; say(s, 'panne', '', '', { sound: 'critical' }); }
  },
  end(s) { s.decor.warn = 0; if (s.decor.dark > 0) restore(s, false); }
};
