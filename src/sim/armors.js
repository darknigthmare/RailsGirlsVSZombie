import { bible } from './core.js';
// Protection de la pilote, sans lien avec la tenue portée.
export const ARMORS = Object.fromEntries(Object.values(bible.armors).map(a => [a.id, { ...a, effects: [] }]));
