// Réputation des dix factions : de −100 à 100, six paliers, un effet propre à chacune. Elle ouvre des portes, elle n'en ferme jamais.
import { bible, clamp } from '../sim/core.js';

export const TIERS = [{ id: 'ennemi', name: 'Ennemi', from: -100 }, { id: 'rival', name: 'Rival', from: -59 }, { id: 'neutre', name: 'Neutre', from: -19 }, { id: 'favorable', name: 'Favorable', from: 20 }, { id: 'allié', name: 'Allié', from: 50 }, { id: 'partenaire', name: 'Partenaire', from: 80 }];
// Réputation de départ selon la posture décrite dans la bible.
export const startReputation = id => ({ Alliée: 20, Neutre: 0, Rivale: -30, Hostile: -60 })[bible.factions[id].stance] ?? 0;
export const tierIndex = points => TIERS.reduce((n, t, i) => (points >= t.from ? i : n), 0);
export const tier = points => TIERS[tierIndex(points)];

// perk : statistiques de partie. gain : multiplicateurs de ressources. rule : lu par le reste de la progression.
const effect = (text, more) => ({ text, ...more });
export const FACTION_EFFECTS = {
  F01: { allié: effect('Les gardes d’Elysium renforcent le réseau : générateurs +2 % d’intégrité.', { perk: { genHp: 0.02 } }), partenaire: effect('Une équipe reste sur le quai pendant le siège : générateurs +4 % d’intégrité.', { perk: { genHp: 0.04 } }) },
  F02: { neutre: effect('Des employés font fuiter des notes : recherche −10 % de coût.', { rule: { researchCost: -0.1 } }), favorable: effect('Un service entier a changé de camp : recherche −20 % de coût.', { rule: { researchCost: -0.2 } }) },
  F03: { allié: effect('Kane avance la solde : +50 crédits au départ d’un siège.', { rule: { startCredits: 50 } }), partenaire: effect('Kane avance la solde, et sourit : +100 crédits au départ d’un siège.', { rule: { startCredits: 100 } }) },
  F04: { allié: effect('Des volontaires guident les civils : +5 % de civils sauvés.', { rule: { civilians: 0.05 } }), partenaire: effect('Des volontaires guident les civils et réparent : +10 % de civils sauvés, réparations −3 %.', { rule: { civilians: 0.1 }, perk: { repairPrice: -0.03 } }) },
  F05: { neutre: effect('Des fidèles déposent leurs reliques devant la grille : échantillons +10 %.', { gain: { R04: 0.1 } }), favorable: effect('Des fidèles déposent leurs reliques devant la grille : échantillons +20 %.', { gain: { R04: 0.2 } }) },
  F06: { favorable: effect('La Brotherhood partage ses casses : ferraille +10 %.', { gain: { R02: 0.1 } }), partenaire: effect('La Brotherhood ouvre ses aciéries : ferraille +25 %.', { gain: { R02: 0.25 } }) },
  F07: { allié: effect('Deux laborantins en plus : chaque projet dure une soirée de moins, une au minimum.', { rule: { researchTime: -1 } }), partenaire: effect('Le laboratoire tourne de nuit : une soirée de moins et un projet de plus en parallèle.', { rule: { researchTime: -1, researchSlots: 1 } }) },
  F08: { favorable: effect('Echo laisse traîner des copies : une archive de plus par chapitre terminé.', { rule: { archives: 1 } }), partenaire: effect('Echo ne ferme plus ses portes : deux archives de plus par chapitre terminé.', { rule: { archives: 2 } }) },
  F09: { neutre: effect('Le Collectif ne vous considère plus comme un corps étranger : échantillons +15 %.', { gain: { R04: 0.15 } }), favorable: effect('Vous rêvez parfois de rues que vous n’avez jamais vues : échantillons +30 %.', { gain: { R04: 0.3 } }) },
  F10: { favorable: effect('Dimitri arrondit à la baisse : tous les prix −3 %.', { rule: { price: -0.03 } }), partenaire: effect('Dimitri vous appelle par votre prénom : tous les prix −8 %, coupons +10 %.', { rule: { price: -0.08 }, gain: { R07: 0.1 } }) }
};
const ORDER = TIERS.map(t => t.id);
// L'effet actif est celui du plus haut palier atteint ; il remplace le précédent.
export function activeEffect(id, points) { const at = tierIndex(points); return Object.entries(FACTION_EFFECTS[id]).filter(([t]) => ORDER.indexOf(t) <= at).sort((a, b) => ORDER.indexOf(b[0]) - ORDER.indexOf(a[0]))[0]?.[1] ?? null; }
export function factions(profile) {
  return Object.values(bible.factions).map(f => { const points = profile.data.factions[f.id] ?? 0, i = tierIndex(points); return { ...f, points, tier: TIERS[i], next: TIERS[i + 1] ?? null, effect: activeEffect(f.id, points), effects: FACTION_EFFECTS[f.id] }; });
}
export const partners = profile => Object.values(profile.data.factions).filter(v => v >= 80).length;
// Somme d'une règle ou d'un gain sur toutes les factions.
export const factionRule = (profile, key) => Object.entries(profile.data.factions).reduce((n, [id, v]) => n + (activeEffect(id, v)?.rule?.[key] ?? 0), 0);
export const factionGain = (profile, key) => Object.entries(profile.data.factions).reduce((n, [id, v]) => n + (activeEffect(id, v)?.gain?.[key] ?? 0), 0);
export function addReputation(profile, id, points) {
  const f = profile.data.factions, before = f[id] ?? 0; f[id] = clamp(Math.round(before + points), -100, 100); profile.save();
  const a = tierIndex(before), b = tierIndex(f[id]); return { id, name: bible.factions[id].name, points: f[id] - before, total: f[id], tier: a === b ? null : TIERS[b].name };
}
// Don au quai : toujours possible, donc aucune fin n'est hors d'atteinte.
export const DONATION = { cost: { R01: 2500, R02: 50 }, points: 4 };
export function donate(profile, id) { if (!bible.factions[id] || profile.data.factions[id] >= 100 || !profile.pay(DONATION.cost)) return null; return addReputation(profile, id, DONATION.points); }
