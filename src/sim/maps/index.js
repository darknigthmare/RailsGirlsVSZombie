// Règles de chaque carte. Une carte : { id, tracks, links, slots, mouth(random, day), bounds, obstacles, props(s), start(s), step(s, dt), effects }.
// Une voie : { min, max, loop?, at(u) → { x, y, z, yaw } }. yaw 0 regarde vers −z. Un lien : { track, u, to, toU } se prend en appuyant sur haut/bas.
import { RAIL, SLOTS, SPAWN_Z, bible } from '../core.js';
export const straight = (half = RAIL.half, x0 = 0, y = 0, z = 0) => ({ min: -half, max: half, at: u => ({ x: x0 + u, y, z, yaw: 0 }) });
const M001 = {
  tracks: [straight()], links: [], slots: SLOTS, bounds: { x: 15, near: -10, far: -40 }, obstacles: [], effects: [],
  // Trois bouches : l'avenue seule avant le jour 3, puis les rues est et ouest.
  mouth(random, day) { const m = day < 3 ? 0 : Math.floor(random() * 3) - 1; return { x: m * 9 + (random() - 0.5) * (day < 3 ? 18 : 8), z: SPAWN_Z }; },
  props: () => []
};
export const MAPS = Object.fromEntries(Object.values(bible.maps).map(m => [m.id, { ...M001, ...m }]));
