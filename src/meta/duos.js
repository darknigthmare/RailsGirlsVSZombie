// Ouverture des duos (page 03) : affinité A3 des deux pilotes, ou leur mission gagnée ensemble. Une fois ouvert, un duo le reste.
import { bible } from '../sim/core.js';
import { duoFor } from '../sim/duos.js';
import { MISSIONS } from './missions.js';

export const DUO_LEVEL = 3;
const pilot = (p, name) => p.data.heroes[name];
const isOpen = (p, d) => (p.data.duos ?? []).includes(d.id) || d.pair.every(n => pilot(p, n)?.unlocked && p.affinityLevel(n) >= DUO_LEVEL);
export const duoOpen = (p, a, b) => { const d = duoFor(a, b); return !d || isOpen(p, d); };
// La mission dédiée d'un duo : celle de l'une ou l'autre pilote, à gagner avec les deux à bord.
export const duoMissions = d => MISSIONS.filter(m => d.pair.includes(m.hero));
const wonTogether = (d, g) => g?.phase === 'victory' && !!g.config?.mission && d.pair.includes(g.hero) && d.pair.includes(g.partner) && duoMissions(d).some(m => m.id === g.config.mission.id);
// Duos à ouvrir maintenant, avec ou sans partie qui vient de finir.
export const dueDuos = (p, game) => Object.values(bible.duos).filter(d => !p.has('duos', d.id) && (isOpen(p, d) || wonTogether(d, game))).map(d => ({ kind: 'duos', id: d.id, name: d.name, reason: wonTogether(d, game) && !isOpen(p, d) ? 'Mission gagnée ensemble' : 'Affinité A3 des deux pilotes' }));
// Avancée à montrer : { duo, open, pilots: [{ name, points, goal, ok }], missions: [{ id, name, map, chapter, ready }] }.
export function duoProgress(p, a, b) {
  const duo = duoFor(a, b); if (!duo) return null; const goal = bible.affinity[DUO_LEVEL].points;
  return { duo, open: isOpen(p, duo), pilots: duo.pair.map(name => ({ name, points: Math.min(goal, Math.floor(pilot(p, name)?.affinity ?? 0)), goal, ok: p.affinityLevel(name) >= DUO_LEVEL })), missions: duoMissions(duo).map(m => ({ id: m.id, name: m.name, map: m.map, chapter: m.chapter, ready: !!p.data.campaign.done[m.chapter] })) };
}
