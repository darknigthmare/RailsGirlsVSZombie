import { bible } from './core.js';
// Effets de chaque plateforme. La vitesse vient de la bible.
export const PLATFORMS = Object.fromEntries(Object.values(bible.platforms).map(p => [p.id, { ...p, effects: [] }]));
