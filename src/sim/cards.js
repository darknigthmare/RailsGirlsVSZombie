// Cartes : textes de la bible, effets ici. Une carte sans effet n'est jamais proposée.
import { bible } from './core.js';
export const RARITY = { commune: [45, 25], 'peu commune': [28, 25], rare: [17, 25], épique: [8, 18], légendaire: [2, 7] };
const EFFECTS = {
  U001: { stats: { damage: 0.08 } }, U002: { stats: { crit: 0.05 } }, U003: { stats: { damage: (s, c, r) => (c.zone === 'head' ? 0.1 * r : 0) } },
  U006: { stats: { pierce: 1 } }, U009: { stats: { damage: (s, c, r) => (c.foe.max > 500 ? 0.12 * r : 0) } }, U011: { stats: { execute: 0.08 } },
  U012: { stats: { damage: (s, c, r) => (c.foe.hp === c.foe.max ? 0.2 * r : 0) } }, U019: { stats: { damage: (s, c, r) => (c.distance < 8 ? 0.15 * r : 0) } }, U020: { stats: { damage: (s, c, r) => (c.distance > 20 ? 0.15 * r : 0) } },
  U025: { stats: { damage: 0.4, heat: 0.2 } }, U026: { stats: { fireRate: 0.06 } }, U027: { stats: { reload: -0.1 } }, U028: { stats: { magazine: 0.15 } }, U030: { stats: { heat: -0.06 } }, U031: { stats: { cooling: 0.12 } }
};
export const CARDS = Object.values(bible.cards).filter(c => EFFECTS[c.id]).map(c => ({ ...c, ...EFFECTS[c.id] }));
export const cardEffects = ranks => CARDS.filter(c => ranks[c.id]).map(c => ({ ...c, rank: ranks[c.id] }));
// Trois offres du soir : hasard de boutique, raretés interpolées entre les jours 1 et 10.
export function drawCards(s, count = 3) {
  const t = Math.min(1, (s.day - 1) / 9), pool = CARDS.filter(c => s.rank(c.id) < c.ranks), offers = [];
  while (offers.length < count && offers.length < pool.length) {
    const left = pool.filter(c => !offers.includes(c)), weight = c => RARITY[c.rarity][0] + (RARITY[c.rarity][1] - RARITY[c.rarity][0]) * t;
    let roll = s.shopRandom() * left.reduce((n, c) => n + weight(c), 0);
    offers.push(left.find(c => (roll -= weight(c)) < 0) ?? left[0]);
  }
  return offers;
}
