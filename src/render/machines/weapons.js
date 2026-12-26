// Catalogue des modèles d'armes : plan construit une fois par arme, puis partagé.
import { Blueprint } from './blueprint.js';
import { evolve, EVOLUTION_LOOKS } from './evolve.js';
import { adorn } from './skins.js';
import { skinById, skinFits } from '../../meta/skins.js';
import { ALTERNATES } from './alternates.js';
import { GUNS } from './guns.js';
import { HEAVY } from './heavy.js';
import { barrelwork, finish } from './finish.js';
import { EXOTIC } from './exotic.js';
import { paintOf, sombre } from './mats.js';

export const WEAPON_MODELS = { ...GUNS, ...HEAVY, ...EXOTIC, ...ALTERNATES };
export { EVOLUTION_LOOKS };
const plans = new Map();
// skin : identifiant d'un skin (« SK01 ») ; ses pièces s'ajoutent à l'arme, évolution comprise.
export function weaponPlan(id, evolution, skin) {
  const look = skinFits(id) ? skinById[skin] : null, key = id + (evolution ? '-' + String(evolution).slice(-3) : ''), full = key + (look ? '+' + look.matter + look.shape : ''), def = WEAPON_MODELS[id] ?? WEAPON_MODELS.W001;
  if (!plans.has(full)) { const b = new Blueprint(); b.cast = true; def.build(b); finish(b, id, sombre(def.paint.base)); barrelwork(b, id); if (evolution) evolve(b, key); if (look) adorn(b, look); plans.set(full, b.bake()); }
  return plans.get(full);
}
export const weaponPaint = (id, paint) => paintOf(WEAPON_MODELS[id]?.paint, skinById[paint] && !skinFits(id) ? null : paint);
export function disposePlans() { for (const p of plans.values()) p.dispose(); plans.clear(); }
