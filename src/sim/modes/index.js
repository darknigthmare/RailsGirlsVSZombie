// Un mode est un fichier de règles : { id, name, rules?(config), effects?, setup?(s), step?(s, dt, input), dayOver?(s), bossDead?(s), objective?(s) }.
// dayOver et bossDead renvoient true quand le mode décide lui-même de la suite.
import { bible } from '../core.js';
export const MODES = Object.fromEntries(Object.values(bible.modes).map(m => [m.id, { ...m }]));
