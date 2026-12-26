// Choisir une réplique hors combat : chaque appel rend la suivante, sans hasard et sans répétition avant d'avoir tout dit.
import { bible } from '../../sim/core.js';
import { HOME, COLLECTIONS } from './home-fr.js';
import { LEGEND_SAID } from './legendes.js';
import { ARMS_SAID } from './armes.js';
import { LEGENDS } from '../legends.js';
import { composed } from '../../render/pilots/compose.js';

export { HOME, COLLECTIONS };
const idOf = Object.fromEntries(Object.values(bible.heroes).map(h => [h.name, h.id])), turn = new Map();
export function remark(name, kind) { const id = HOME[name] ? name : idOf[name], list = HOME[id]?.[kind]; if (!list) return ''; const k = id + kind, n = turn.get(k) ?? Math.floor(Math.random() * list.length); turn.set(k, n + 1); return list[n % list.length]; }
// Une arme alternative : le mot de celle qui l'a faite sienne. Les autres armes n'en ont pas.
export function arming(weaponId) { const l = ARMS_SAID[weaponId]; return l ? { hero: bible.weapons[weaponId].hero, text: l[0] } : null; }
// Une tenue : une fois sur deux ce qu'elle pense de la collection, sinon un mot qui va à toutes.
export function wearing(name, costumeId) {
  costumeId = composed(costumeId)?.base ?? costumeId; // une tenue composée se commente comme sa tenue de départ
  const id = HOME[name] ? name : idOf[name], list = HOME[id]?.wear; if (!list) return ''; if (LEGENDS[costumeId]?.hero === (bible.heroes[id]?.name)) return LEGEND_SAID[id][0]; const at = COLLECTIONS.indexOf(bible.costumes[costumeId]?.collection), k = id + 'wear', n = turn.get(k) ?? 0; turn.set(k, n + 1);
  return at >= 0 && n % 2 === 0 ? list[at] : list[COLLECTIONS.length + (n >> 1) % (list.length - COLLECTIONS.length)];
}
