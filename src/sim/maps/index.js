// Règles de chaque carte. Une carte : { tracks, links, slots, spare?, order?, mouth(random, day), bounds, obstacles, props(s), start(s), step(s, dt), end(s), effects }.
// Une voie : { min, max, loop?, at(u) → { x, y, z, yaw } }. yaw 0 regarde vers −z. Un lien : { track, u, dir?, to, toU } se prend en appuyant sur haut/bas.
import { bible } from '../core.js';
import { defaults, straight } from './common.js';
import M001 from './M001.js';
import M002 from './M002.js';
import M003 from './M003.js';
import M004 from './M004.js';
import M005 from './M005.js';
import M006 from './M006.js';
import M007 from './M007.js';
import M008 from './M008.js';
import M009 from './M009.js';
import M010 from './M010.js';
import M011 from './M011.js';
import M012 from './M012.js';
import M013 from './M013.js';
import M014 from './M014.js';
import M015 from './M015.js';
import M016 from './M016.js';
import M017 from './M017.js';
import M018 from './M018.js';
import M019 from './M019.js';
import M020 from './M020.js';
export { straight };
export const MAPS = Object.fromEntries(Object.entries({ M001, M002, M003, M004, M005, M006, M007, M008, M009, M010, M011, M012, M013, M014, M015, M016, M017, M018, M019, M020 }).map(([id, m]) => [id, { ...defaults, ...bible.maps[id], ...m }]));

// Huit emplacements au moins en siège classique, à une ou à deux (D285) : les cartes qui en ont moins ajoutent spare à la suite. Campagne, missions et autres modes gardent le compte de la bible ; rhythm: false : parties d'avant.
export const ROOMY = ['MODE001', 'MODE011'];
export const wide = id => ({ ...MAPS[id], slots: [...MAPS[id].slots, ...MAPS[id].spare ?? []] }); // le décor laisse libres toutes les places, quel que soit le mode
// order : ordre des places en siège classique. Les cinq premières reçoivent les générateurs du départ ; les plus exposées viennent en dernier, au choix du joueur (D291).
const inOrder = (list, order) => (order ? order.map(i => list[i]) : list);
export const roomy = (m, c) => (m.spare && c.rhythm !== false && ROOMY.includes(c.mode) ? { ...m, slots: inOrder([...m.slots, ...m.spare], m.order) } : m);
