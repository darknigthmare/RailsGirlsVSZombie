// Fiches des infectés et comportements. INFECTED[id] = { hp, speed, cost, dps, range, tags, ... } ; BEHAVIOURS[id] = { preferGen?, spawn, step, hit, death }.
// Une espèce se décrit dans infected/<famille>.js avec les outils de infected/kit.js. step(s, f, dt) renvoie true s'il remplace le comportement commun du moteur.
import { bible, data } from './core.js';
import { behaviour } from './infected/kit.js';
import { foeEffects } from './infected/effects.js';
import { gate } from './director.js';
import citadins from './infected/citadins.js';
import uniformes from './infected/uniformes.js';
import mutants from './infected/mutants.js';
import faune from './infected/faune.js';
import elementaires from './infected/elementaires.js';
import hybrides from './infected/hybrides.js';
import milieux from './infected/milieux.js';
import elites from './infected/elites.js';

export { interrupt, summon, raise, leave, heal, MAX_FOES } from './infected/kit.js';
export { mutate } from './mutations.js';
export const SPECIES = { ...citadins, ...uniformes, ...mutants, ...faune, ...elementaires, ...hybrides, ...milieux, ...elites };
// Un gros corps s'arrête plus loin de ce qu'il frappe.
const REACH = { Z031: 1.5, Z032: 1.7, Z036: 1.8, Z037: 2.2, Z038: 2, Z039: 2.4, Z055: 1.7, Z056: 1.9, Z074: 1.7, Z077: 1.8, Z078: 2.4, Z079: 2.2, Z080: 1.9 };
export const INFECTED = Object.fromEntries(Object.values(bible.infected).map(z => [z.id, { range: REACH[z.id] ?? 1.3, dps: 1.5 + z.cost * 0.9, ...z, ...SPECIES[z.id].stats, tags: [z.family],
  ...data.infected[z.id] }]));
const EFFECTS = foeEffects(SPECIES, gate);
// Prépare la partie au premier infecté, quel que soit le mode qui l'appelle.
export function install(s) { if (s.corpses) return; s.corpses = []; s.fx.set('foes', EFFECTS); }
export const BEHAVIOURS = Object.fromEntries(Object.keys(bible.infected).map(id => { const b = behaviour(SPECIES[id]), spawn = b.spawn; b.spawn = (s, f) => { install(s); spawn(s, f); };
  return [id, b]; }));
