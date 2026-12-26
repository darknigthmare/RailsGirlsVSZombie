// Accès souple aux modules de progression : un écran reste utilisable même si l'un d'eux manque encore.
import { secondarySlots } from '../sim/secondaries.js';
import { RULE } from '../sim/bosses/coop.js';
import { duoOpen } from '../meta/duos.js';
let files = {};
try { files = import.meta.glob(['../meta/*.js', '!../meta/profile.js'], { eager: true }); } catch { /* sous Node : voir provide() */ }
const by = Object.fromEntries(Object.entries(files).map(([k, m]) => [k.match(/([^/]+)\.js$/)[1], m]));
export const meta = name => by[name] ?? {};
export const provide = (name, module) => { by[name] = module; };
// Ce que la progression apporte à une partie est figé au départ : visiter le garage entre deux sessions ne change pas une partie en cours.
const KEPT = ['version', 'heroes', 'weapons', 'research', 'factions', 'packed', 'supplies', 'shopLevel', 'favorite', 'campaign'];
const FREE_DUOS = ['MODE008', 'MODE009', 'MODE010', 'MODE019'];
const GEAR = ['hero', 'partner', 'weapon', 'evolution', 'secondaries', 'support', 'platform', 'armor', 'superweapon', 'superVariant', 'copy', 'secondWeapon', 'secondEvolution', 'profile'];
// Configuration simple et complète : chapitre ou mission résolus par la campagne, sans aucune fonction, donc prête pour le journal.
export function prepare(profile, config) {
  const { chapterConfig, missionConfig } = meta('campaign'), gear = Object.fromEntries(GEAR.filter(k => config[k] !== undefined && !(k === 'superweapon' && config.chapter === 20)).map(k => [k, config[k]])); let c = config;
  if (config.chapter && chapterConfig) c = { ...config, ...chapterConfig(profile, config.chapter, config.crisis, gear) }; else if (config.mission && missionConfig) c = { ...config, ...missionConfig(config.mission.id ?? config.mission, profile, config.crisis, gear) };
  const { perks, basis, duoLocked, mounts, duties, ...rest } = c; if (rest.mode === 'MODE011') rest.duties = RULE;
  // Un duo encore fermé le reste toute la partie. Défis à armes égales, Sandbox et Laboratoire : tous ouverts.
  if (typeof rest.partner === 'string' && !FREE_DUOS.includes(rest.mode) && !duoOpen(profile, rest.hero, rest.partner)) rest.duoLocked = true;
  // Une configuration gardée avec trop de secondaires (T006 en portait trois) part avec les premières.
  if (Array.isArray(rest.secondaries)) rest.secondaries = rest.secondaries.slice(0, secondarySlots(rest.platform ?? 'T001'));
  return JSON.parse(JSON.stringify({ ...rest, basis: Object.fromEntries(KEPT.map(k => [k, profile.data?.[k]])) }));
}
// Configuration vivante, avec les effets permanents et la règle de mission. Même entrée, même partie : la reprise en dépend.
export function live(profile, plain) {
  const { basis, ...config } = plain, { siegeConfig } = meta('economy'), { missionPerks } = meta('campaign'), mission = config.mission && meta('missions').missionById?.(config.mission.id);
  // Partie commencée quand T006 portait trois secondaires : elle se rejoue et se finit avec les siennes.
  if (config.platform === 'T006' && config.secondaries?.length === 3) config.mounts = 3;
  const c = { ...config, perks: mission && missionPerks ? missionPerks(mission) : [] }; return siegeConfig ? siegeConfig(basis ? new profile.constructor(basis) : profile, c) : c;
}
export const PLAY_NOTHING = ['MODE008', 'MODE019']; // Sandbox et Laboratoire : aucune récompense
