// Catalogue des modèles d'armes : plan construit une fois par arme, puis partagé.
import { Blueprint } from './blueprint.js';
import { evolve, EVOLUTION_LOOKS } from './evolve.js';
import { GUNS } from './guns.js';
import { HEAVY } from './heavy.js';
import { finish } from './finish.js';
import { EXOTIC } from './exotic.js';
import { paintOf } from './mats.js';

export const WEAPON_MODELS = { ...GUNS, ...HEAVY, ...EXOTIC };
export { EVOLUTION_LOOKS };
const plans = new Map();
export function weaponPlan(id, evolution) {
  const key = id + (evolution ? '-' + String(evolution).slice(-3) : ''), def = WEAPON_MODELS[id] ?? WEAPON_MODELS.W001;
  if (!plans.has(key)) { const b = new Blueprint(); b.cast = true; def.build(b); finish(b, id); if (evolution) evolve(b, key); plans.set(key, b.bake()); }
  return plans.get(key);
}
export const weaponPaint = (id, paint) => paintOf(WEAPON_MODELS[id]?.paint, paint);
export function disposePlans() { for (const p of plans.values()) p.dispose(); plans.clear(); }
