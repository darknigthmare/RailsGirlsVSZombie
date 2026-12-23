// Annexes des boss : officiers, survivants, œufs, nœuds, wagon… (foes X_<clé>) et objets de s.props (annexMesh).
import { species } from './actor.js';
import { PEOPLE } from './annexes-people.js';
import { THINGS } from './annexes-things.js';
import { annexMesh, disposeProps, PROP_IDS } from './props.js';

export const ANNEX_SPECIES = Object.fromEntries(Object.entries({ ...PEOPLE, ...THINGS }).map(([key, def]) => ['X_' + key, species('X_' + key, def)]));
export { annexMesh, disposeProps, PROP_IDS };
