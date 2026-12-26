// Les 24 modes. Un mode est un fichier de règles :
// { id, name, text, goal, options, prepare?(config, brut), rules?(config), effects?, setup?(s), step?(s, dt, input), dayOver?(s), bossDead?(s, boss), objective(s), finish(s), scoring?(s), outcome?(s) }.
// dayOver et bossDead renvoient true quand le mode décide lui-même de la suite. Un crochet du moteur (dayStart, kill, hit, shot…) s'écrit comme une fonction du même nom.
import { bible } from '../core.js';
import * as sieges from './sieges.js';
import * as field from './field.js';
import * as lab from './lab.js';
import * as challenge from './challenge.js';
import { MODE002 } from './campaign.js';
import { MODE011 } from './coop.js';
import { finishRun } from './score.js';
import { stepLights } from '../weather.js';
import { wantsGrand } from '../grand/rules.js';

export { scoreRun, rankOf, REASONS } from './score.js';
export { chapterInfo, chapterMinutes } from './campaign.js';
export { MISSION_TYPES } from './missions.js';
export { TRIALS, SANDBOX_OPTIONS, LAB_OPTIONS, measures, exportLab } from './lab.js';
export { chooseCell, RUSH } from './field.js';
export { dailySeed, weeklySeed, TWISTS, OBJECTIVES, briefing } from './challenge.js';

const HOOKS = ['dayStart', 'dayEnd', 'kill', 'hit', 'shot', 'overheat', 'bossStart', 'genDown'];
const classic = s => (s.phase === 'boss' ? { text: `Abattre ${s.boss?.name ?? 'le boss'}`, value: Math.round((1 - (s.boss?.hp ?? 0) / (s.boss?.max ?? 1)) * 100), goal: 100, unit: '%' } : { text: `Charger ${bible.supers[s.superweapon]?.name ?? 'la super-arme'}`, value: Math.floor(s.charge), goal: s.rules.chargeTarget, unit: '%' });
// Intégrité du réseau, relevée chaque soir : c'est elle que le score retient, pas les ruines laissées par le boss.
const NETWORK = { id: 'soir', on: { income: s => { if (s.gens.length) s.evenings.push(s.gens.reduce((n, g) => n + Math.max(0, g.hp) / g.max, 0) / s.gens.length); } } };
const build = m => {
  const own = { ...sieges, ...field, ...lab, ...challenge, MODE002, MODE011 }[m.id], on = Object.fromEntries(HOOKS.filter(h => own[h]).map(h => [h, own[h]]));
  return { objective: classic, options: [], ...m, ...own, id: m.id, effects: [...(own.effects ?? []), { id: m.id, on }, NETWORK],
    setup(s) { s.markers = []; s.lights = []; s.evenings = []; own.setup?.(s); }, step(s, dt, input) { s.markers = []; stepLights(s, dt); own.step?.(s, dt, input); }, finish(s) { finishRun(s); own.after?.(s); } };
};
export const MODES = Object.fromEntries(Object.values(bible.modes).map(m => [m.id, build(m)]));
// Configuration complète d'une partie (carte, pilote, arme imposées par le mode), à passer à l'interface avant de charger le décor.
export function prepareConfig(config = {}) { const c = { seed: 1, hero: 'Ashley', weapon: 'W001', crisis: '0', map: 'M001', mode: 'MODE001', platform: 'T001', superweapon: 'SW01', ...config }; MODES[c.mode]?.prepare?.(c, config); if (c.scale && !wantsGrand(c)) delete c.scale; return c; }
