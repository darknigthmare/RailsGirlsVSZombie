import { bible } from './core.js';
// Attaques de duo : { seconds, start(s), step(s, dt, input), effects }. Jauge s.duo, une fois par partie.
export const DUOS = Object.fromEntries(Object.values(bible.duos).map(d => [d.id, { ...d, seconds: 6 }]));
export const duoFor = (a, b) => Object.values(DUOS).find(d => d.pair.includes(a) && d.pair.includes(b));
