// Rassemble les fiches et dit quelles espèces une partie peut envoyer.
import { data } from '../../sim/core.js';
import * as director from '../../sim/director.js';
import { A } from './roster-a.js';
import { B } from './roster-b.js';
import { C } from './roster-c.js';
import { D } from './roster-d.js';
import { E } from './roster-e.js';

export const ROSTER = { ...A, ...B, ...C, ...D, ...E };
const EXTRA = { Z008: ['Z001'], Z027: ['Z003'], Z079: ['Z003'] }; // renforts appelés par d'autres
// Espèces d'une partie : règles, carte, table du directeur si elle existe, sinon la liste du Classic Siege.
export function idsFor(game) {
  const known = l => [...new Set((l ?? []).flat(3).map(x => (typeof x === 'string' ? x : x?.id)).filter(id => ROSTER[id]))], R = director.ROSTERS, id = game?.config?.map, from = R && (R[id] ?? R[game?.map?.id]);
  let ids = known([game?.rules?.roster, game?.map?.roster, typeof from === 'object' && from && !Array.isArray(from) ? Object.values(from) : from, (game?.queue ?? []).map(q => q.id)]); if (!ids.length) ids = Object.keys(data.infected).filter(i => ROSTER[i]);
  return [...new Set(ids.flatMap(i => [i, ...(EXTRA[i] ?? [])]))].filter(i => ROSTER[i]);
}
