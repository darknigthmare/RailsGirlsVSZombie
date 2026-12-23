import { bible } from './core.js';
// MUT01..MUT08 : apply(s, f) à l'apparition, puis on.step / on.death / on.hit comme un comportement.
export const MUTATIONS = Object.fromEntries(Object.values(bible.mutations).map(m => [m.id, { ...m, apply() {} }]));
