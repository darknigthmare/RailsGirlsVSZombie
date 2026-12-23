// Les six types de missions secondaires. config.mission = { id, name?, type, hero?, goal: { count, seconds, boss, gens, days } } ; tout est facultatif sauf le type.
import { bible } from '../core.js';
import { INFECTED } from '../infected.js';
import { duel, escort, fetch, guard, observe, reach, sequence, study } from './tasks.js';

const int = (v, d) => (Number.isFinite(+v) && +v > 0 ? Math.round(+v) : d), spread = (n, d) => Array.from({ length: d }, (_, i) => Math.floor(n / d) + (i < n % d ? 1 : 0));
// Chaque type : (objectif, jours) → { days, threat, task, gens?, last? }. last : la mission se juge seulement au dernier soir.
export const MISSION_TYPES = {
  // Le bus roule, on le suit sur le rail. count : personnes à sauver, 60 % de celles qui partent.
  Sauvetage(g) { const need = int(g.count, 30), people = Math.max(4, Math.ceil(need / 0.6 / 4)), days = int(g.days, 3); return { days, threat: 1, last: true, task: escort(need, spread(4, days), { name: 'Bus', kind: 'bus', people, hp: 170, speed: 1.7, text: 'Suivre et couvrir le bus' }) }; },
  Récupération(g) { const need = int(g.count, 4), days = int(g.days, 3); return { days, threat: 1, task: fetch(need, 'Objet recherché', { perDay: Math.ceil(need / days) }) }; },
  Reconnaissance(g) { return { days: int(g.days, 3), threat: 0.55, task: observe(int(g.count, 5), 3.2, { perDay: Math.ceil(int(g.count, 5) / int(g.days, 3)), tolerance: int(g.tolerance, 4) }) }; },
  // Un seul générateur et un abri plein. Ce qu'il reste de l'abri dit combien de réfugiés sont saufs.
  Défense(g) { const people = int(g.count, 200); return { days: int(g.days, 3), threat: 0.95, gens: Math.min(5, int(g.gens, 1)), last: true, task: guard(1, [{ u: 0, v: 0.12, kind: 'abri', name: 'Réfugiés', people, hp: 520, r: 1.6, shared: true }], 'Défendre l’abri des réfugiés') }; },
  Recherche(g) { return { days: int(g.days, 3), threat: 0.6, task: study(int(g.count, 3), 24, { perDay: Math.ceil(int(g.count, 3) / int(g.days, 3)) }) }; },
  // Trois temps : retrouver les lieux, rapporter ce qui reste, affronter ce qui y vit encore.
  Personnelles(g, m) { return { days: int(g.days, 4), threat: 0.85, task: sequence([reach(int(g.count, 2), 8, `Retourner sur les lieux avec ${m.hero ?? 'la pilote'}`, 'Lieu connu', { perDay: 1 }), fetch(1, 'Souvenir'), duel('Z072', 'L’Ancien', INFECTED.Z072.hp * 2)]) }; }
};
export const missionPlan = m => { const goal = m.goal && typeof m.goal === 'object' ? { days: m.days, ...m.goal } : { days: m.days, ...m.rule }, type = MISSION_TYPES[m.type] ? m.type : 'Sauvetage'; return { type, goal, ...MISSION_TYPES[type](goal, m) }; };
// Durées et menaces d'une mission de n jours ; goal.seconds fixe la durée totale.
export function missionDays(plan, chapter) {
  const n = plan.days, k = 1 + chapter * 0.015, length = plan.goal.seconds ? Array(n).fill(Math.max(20, Math.round(plan.goal.seconds / n))) : Array.from({ length: n }, (_, i) => 60 + i * 10);
  return { days: length, threat: length.map((s, i) => Math.round(s * (0.42 + 0.14 * i) * plan.threat * k)) };
}
export const missionTypes = bible.missionTypes;
