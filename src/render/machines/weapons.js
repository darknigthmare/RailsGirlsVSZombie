// Catalogue des modèles d'armes : plan construit une fois par arme, puis partagé.
import { Blueprint, around } from './blueprint.js';
import { GUNS } from './guns.js';
import { HEAVY } from './heavy.js';
import { finish } from './finish.js';
import { EXOTIC } from './exotic.js';
import { DEFAULT_PAINT } from './mats.js';

export const WEAPON_MODELS = { ...GUNS, ...HEAVY, ...EXOTIC };
const plans = new Map(), R = Math.PI / 2;
// Pièce ajoutée par l'évolution : offensive (frein de bouche renforcé), contrôle (stabilisateurs), utilitaire (réservoir annexe).
const EVOLUTION = {
  E01: (b, z) => { b.turn('accent', [[0.075, z + 0.06], [0.1, z + 0.08], [0.1, z + 0.2], [0.075, z + 0.22]], { y: b.muzzles[0][1] }); around(6, 0.1, (x, y) => b.cone('steel', 0.016, 0.07, x, y + b.muzzles[0][1], z + 0.07, -R, 0, 0, 5)); },
  E02: b => { for (const s of [-1, 1]) { const k = b.part('orbit', { at: [s * 0.3, 0.06, -0.3], axis: 'x', rate: 6 }); k.ring('steel', 0.07, 0.012, 0, { y: 0, ry: R }); k.ball('g:8fe6ff:2.2', 0.025, 0, 0, 0); b.rod('dark', 0.014, 0.16, s * 0.21, 0.06, -0.3, 0, 0, R); } },
  E03: b => { for (const s of [-1, 1]) b.bar('accent', 0.04, 0.3, 0.16, { x: s * 0.24, y: 0.2 }).bar('brass', 0.043, 0.03, 0.05, { x: s * 0.24, y: 0.2 }).bar('g:9dffb0:1.8', 0.012, 0.01, 0.315, { x: s * 0.24, y: 0.2 }); }
};
export function weaponPlan(id, evolution) {
  const key = id + (evolution ? '-' + String(evolution).slice(-3) : ''), def = WEAPON_MODELS[id] ?? WEAPON_MODELS.W001;
  if (!plans.has(key)) { const b = new Blueprint(); b.cast = true; def.build(b); finish(b, id); if (evolution) EVOLUTION[String(evolution).slice(-3)]?.(b, Math.min(...b.muzzles.map(m => m[2]))); plans.set(key, b.bake()); }
  return plans.get(key);
}
export const weaponPaint = (id, paint) => ({ ...DEFAULT_PAINT, ...WEAPON_MODELS[id]?.paint, ...paint });
export function disposePlans() { for (const p of plans.values()) p.dispose(); plans.clear(); }
