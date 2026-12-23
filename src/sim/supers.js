import { bible } from './core.js';
// Super-armes : { seconds, start(s), step(s, dt, input), end(s) }.
export const SUPERS = Object.fromEntries(Object.values(bible.supers).map(w => [w.id, { ...w }]));
