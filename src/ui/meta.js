// Accès souple aux modules de progression : un écran reste utilisable même si l'un d'eux manque encore.
let files = {};
try { files = import.meta.glob(['../meta/*.js', '!../meta/profile.js'], { eager: true }); } catch { /* sous Node : voir provide() */ }
const by = Object.fromEntries(Object.entries(files).map(([k, m]) => [k.match(/([^/]+)\.js$/)[1], m]));
export const meta = name => by[name] ?? {};
export const provide = (name, module) => { by[name] = module; };
// Ce que la progression apporte à une partie est figé au départ : visiter le garage entre deux sessions ne change pas une partie en cours.
const KEPT = ['version', 'heroes', 'weapons', 'research', 'factions', 'packed', 'supplies', 'shopLevel', 'favorite', 'campaign'];
const GEAR = ['hero', 'partner', 'weapon', 'evolution', 'secondaries', 'support', 'platform', 'armor', 'superweapon', 'superVariant', 'copy', 'secondWeapon', 'secondEvolution', 'profile'];
// Configuration simple et complète : chapitre ou mission résolus par la campagne, sans aucune fonction, donc prête pour le journal.
export function prepare(profile, config) {
  const { chapterConfig, missionConfig } = meta('campaign'), gear = Object.fromEntries(GEAR.filter(k => config[k] !== undefined && !(k === 'superweapon' && config.chapter === 20)).map(k => [k, config[k]])); let c = config;
  if (config.chapter && chapterConfig) c = { ...config, ...chapterConfig(profile, config.chapter, config.crisis, gear) }; else if (config.mission && missionConfig) c = { ...config, ...missionConfig(config.mission.id ?? config.mission, profile, config.crisis, gear) };
  const { perks, basis, ...rest } = c; return JSON.parse(JSON.stringify({ ...rest, basis: Object.fromEntries(KEPT.map(k => [k, profile.data?.[k]])) }));
}
// Configuration vivante, avec les effets permanents et la règle de mission. Même entrée, même partie : la reprise en dépend.
export function live(profile, plain) {
  const { basis, ...config } = plain, { siegeConfig } = meta('economy'), { missionPerks } = meta('campaign'), mission = config.mission && meta('missions').missionById?.(config.mission.id);
  const c = { ...config, perks: mission && missionPerks ? missionPerks(mission) : [] }; return siegeConfig ? siegeConfig(basis ? new profile.constructor(basis) : profile, c) : c;
}
export const PLAY_NOTHING = ['MODE008', 'MODE019']; // Sandbox et Laboratoire : aucune récompense
