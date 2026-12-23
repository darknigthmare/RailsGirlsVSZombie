// Accès souple aux modules de progression : un écran reste utilisable même si l'un d'eux manque encore.
let files = {};
try { files = import.meta.glob(['../meta/*.js', '!../meta/profile.js'], { eager: true }); } catch { /* sous Node : voir provide() */ }
const by = Object.fromEntries(Object.entries(files).map(([k, m]) => [k.match(/([^/]+)\.js$/)[1], m]));
export const meta = name => by[name] ?? {};
export const provide = (name, module) => { by[name] = module; };
// Configuration vivante d'une partie : progression permanente et règles de mission, à partir de valeurs simples que le journal sait garder.
export function live(profile, plain) {
  let c = { ...plain }; const { siegeConfig } = meta('economy'), { missionEffect } = meta('missionrules');
  if (siegeConfig) c = siegeConfig(profile, c);
  if (c.mission?.rule && missionEffect) c.perks = [...(c.perks ?? []), missionEffect(c.mission)];
  return meta('campaign').liveConfig?.(profile, c) ?? c;
}
export const PLAY_NOTHING = ['MODE008', 'MODE019']; // Sandbox et Laboratoire : aucune récompense
