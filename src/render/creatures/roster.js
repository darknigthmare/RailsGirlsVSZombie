// Rassemble les fiches et dit quelles espèces une partie peut envoyer.
import { data } from '../../sim/core.js';
import * as director from '../../sim/director.js';
import { A } from './roster-a.js';
import { B } from './roster-b.js';
import { C } from './roster-c.js';
import { D } from './roster-d.js';
import { E } from './roster-e.js';

export const ROSTER = { ...A, ...B, ...C, ...D, ...E };
// Ceux qui mordent : du sang au menton et aux doigts (réglage de gore), plus ou moins selon l'individu.
for (const [id, k] of Object.entries({ Z001: 0.8, Z002: 1, Z003: 1, Z004: 0.5, Z005: 1, Z006: 0.4, Z007: 0.9, Z009: 1, Z011: 0.6, Z013: 0.7, Z016: 0.5, Z019: 1, Z020: 0.7, Z021: 0.6, Z025: 1, Z029: 0.7, Z048: 0.4, Z053: 0.8, Z054: 1, Z059: 0.6, Z065: 0.5, Z071: 1, Z072: 0.9, Z078: 0.7 })) ROSTER[id].eater = k;
const EXTRA = { Z008: ['Z001'], Z027: ['Z003'], Z079: ['Z003'] }; // renforts appelés par d'autres
// Espèces d'une partie : règles, carte, table du directeur si elle existe, sinon la liste du Classic Siege.
export function idsFor(game) {
  const known = l => [...new Set((l ?? []).flat(3).map(x => (typeof x === 'string' ? x : x?.id)).filter(id => ROSTER[id]))], R = director.ROSTERS, id = game?.config?.map, from = R && (R[id] ?? R[game?.map?.id]);
  let ids = known([game?.rules?.roster, game?.map?.roster, typeof from === 'object' && from && !Array.isArray(from) ? Object.values(from) : from, (game?.queue ?? []).map(q => q.id)]); if (!ids.length) ids = Object.keys(data.infected).filter(i => ROSTER[i]);
  return [...new Set(ids.flatMap(i => [i, ...(EXTRA[i] ?? [])]))].filter(i => ROSTER[i]);
}
