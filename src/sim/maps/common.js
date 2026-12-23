// Outils et valeurs par défaut des cartes. Une carte exporte seulement ce qui la distingue.
import { RAIL, SLOTS, SPAWN_Z } from '../core.js';
export const straight = (half = RAIL.half, x0 = 0, y = 0, z = 0) => ({ min: -half, max: half, at: u => ({ x: x0 + u, y, z, yaw: 0 }) });
// Arc de cercle vu de l'intérieur vers l'extérieur : la plateforme tourne autour du réseau et tire vers le dehors. a = angle, 0 regarde vers −z.
export const ring = (radius, from = -Math.PI, to = Math.PI, { x = 0, y = 0, z = 0 } = {}) => ({ min: from * radius, max: to * radius, loop: to - from > 6.28, at: u => { const a = u / radius; return { x: x + Math.sin(a) * radius, y, z: z - Math.cos(a) * radius, yaw: -a }; } });
export const defaults = {
  tracks: [straight()], links: [], slots: SLOTS, bounds: { x: 15, near: -10, far: -40 }, obstacles: [], effects: [],
  // Trois bouches : l'avenue seule avant le jour 3, puis les rues est et ouest.
  mouth(random, day) { const m = day < 3 ? 0 : Math.floor(random() * 3) - 1; return { x: m * 9 + (random() - 0.5) * (day < 3 ? 18 : 8), z: SPAWN_Z }; },
  props: () => []
};
