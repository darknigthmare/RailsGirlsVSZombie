// Protection de la pilote, choisie à part : elle ne dépend jamais de la tenue portée et ne la change jamais.
// Protection effective = résistance × (0,25 + 0,75 × intégrité). s.armorHp : intégrité de 0 à 100, elle s'use et se répare à 2 crédits par point.
import { bible, data } from './core.js';
import { K, shield, typeOf } from './cards/tools.js';
export const integrity = s => (s.armorHp ?? 100) / 100;
export const protection = s => (ARMORS[s.armor]?.resist ?? 0) * (0.25 + 0.75 * integrity(s));
const against = type => ({ pilotDamage: (s, c) => (typeOf(c?.from) === type ? -0.15 : 0) });
// Le nom de chaque profil dit contre quoi il est fait.
const EXTRA = {
  ARM01: { say: 'Le plus rapide' }, ARM02: { say: 'Équilibré' }, ARM03: { say: 'Encaisse, mais ralentit la plateforme' },
  ARM04: { say: '15 % de mieux contre le feu', stats: against('Feu') }, ARM05: { say: '15 % de mieux contre le froid', stats: against('Glace') }, ARM06: { say: '15 % de mieux contre la corrosion', stats: against('Corrosion') }, ARM07: { say: '15 % de mieux contre l’électricité', stats: against('Électricité') },
  ARM08: { say: 'Bouclier de 20 points, rétabli après 6 s sans coup', on: { step: s => { const k = K(s); if (!(s.pilot.shield > 0) && s.time - (k.hurtAt ?? -9) > 6 && s.time > (k.arm08 ?? 0)) { k.arm08 = s.time + 6; shield(s, s.pilot, 20); } } } },
  ARM09: { say: '15 % de mieux contre le dernier type de coup reçu', stats: { pilotDamage: (s, c) => (typeOf(c?.from) === K(s).lastType ? -0.15 : 0) } }, ARM10: { say: 'La meilleure résistance, la plus gourmande en énergie' }
};
const profile = a => {
  const extra = EXTRA[a.id], own = extra.stats?.pilotDamage;
  return { ...a, text: extra.say, effects: [{ id: a.id, stats: { pilotDamage: (s, c) => -a.resist * (0.25 + 0.75 * integrity(s)) + (own?.(s, c) ?? 0), railSpeed: a.mobility }, on: { ...extra.on, pilotHit: (s, c) => { s.armorHp = Math.max(0, (s.armorHp ?? 100) - c.value * 0.6); } } }] };
};
export const ARMORS = Object.fromEntries(Object.values(bible.armors).map(a => [a.id, profile(a)]));
export const armorRepairCost = s => (s.armor ? Math.ceil((100 - (s.armorHp ?? 100)) * data.repairCostPerPoint * (1 + Math.max(-0.4 - s.cap, s.sum('repairPrice')))) : 0);
export function repairArmor(s) { const cost = armorRepairCost(s); if (!s.canBuild || !s.rules.repair || !cost || !s.pay(cost)) return false; s.armorHp = 100; s.emit('armor', { id: s.armor }); return true; }
export function wearArmor(s, id) { s.armor = id; s.armorHp = 100; s.fx.set('armor', ARMORS[id].effects); s.emit('armor', { id }); }
