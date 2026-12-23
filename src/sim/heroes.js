// Kits des pilotes, clé = prénom. active/signature : { name, cooldown, seconds, start?(s), step?(s, dt, input) }.
import { bible, dist } from './core.js';
const base = name => { const h = Object.values(bible.heroes).find(o => o.name === name); return { id: h.id, name, active: { name: h.active.name, cooldown: h.active.cooldown, seconds: 0 }, signature: { name: h.signature.name, seconds: 5 }, effects: [] }; };
export const HEROES = Object.fromEntries(Object.values(bible.heroes).map(h => [h.name, base(h.name)]));
Object.assign(HEROES.Ashley.active, { seconds: 2 }); HEROES.Ashley.signature.seconds = 6;
HEROES.Ashley.effects = [{ id: 'H001', stats: { fireRate: s => (s.signature > 0 ? 0.6 : 0), ricochet: s => (s.signature > 0 ? 1 : 0), noHeat: s => (s.active.left > 0 ? 1 : 0) }, on: { reload: (s, c) => { if (s.streak >= 10) c.seconds *= 0.6; } } }];
Object.assign(HEROES.Raven.active, { seconds: 4 }); HEROES.Raven.signature.seconds = 5;
HEROES.Raven.effects = [{ id: 'H002', stats: { pierce: s => (s.signature > 0 ? 2 : 0), fullPierce: s => (s.signature > 0 ? 1 : 0), ignorePlates: s => (s.signature > 0 ? 1 : 0), noGrip: s => (s.active.left > 0 ? 1 : 0) }, on: { pilotHit: (s, c) => { if (s.active.left > 0) c.value *= 0.3; }, genHit: (s, c) => { if (dist(s.pilot, c.gen) < 9.5 && Math.abs(s.pilot.x - c.gen.x) < 6) c.value *= 0.85; } } }];
