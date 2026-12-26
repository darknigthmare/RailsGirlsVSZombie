// Cartes roguelite : textes de la bible, effets dans src/sim/cards/ (une famille par fichier, événements listés dans cards/tools.js).
// Une carte : { gun?: concerne l'arme en main, needs?(s): sinon elle ne sort pas, stats, on, say?(rang) }.
import { bible, data } from './core.js';
import offensive from './cards/offensive.js';
import cadence from './cards/cadence.js';
import elements from './cards/elements.js';
import defense from './cards/defense.js';
import mobility from './cards/mobility.js';
import energy from './cards/energy.js';
import economy from './cards/economy.js';
import synergies from './cards/synergies.js';
import { BASE } from './cards/base.js';
import { fusionsWith } from './cards/fusions.js';
export { FUSIONS, fusionReady, takeFusion } from './cards/fusions.js';

const EFFECTS = { ...offensive, ...cadence, ...elements, ...defense, ...mobility, ...energy, ...economy, ...synergies };
// Chances en % au jour 1 et au jour 10.
export const RARITY = { commune: [45, 25], 'peu commune': [28, 25], rare: [17, 25], épique: [8, 18], légendaire: [2, 7] };
export const RARITIES = Object.keys(RARITY);
export const MAX_LEGENDARY = 2;
export const CARDS = Object.values(bible.cards).map(c => ({ ...c, ...EFFECTS[c.id] }));
export const cardById = Object.fromEntries(CARDS.map(c => [c.id, c]));
export const cardEffects = ranks => CARDS.filter(c => ranks[c.id]).map(c => ({ ...c, rank: ranks[c.id] })).concat(BASE);

export const legendaries = s => CARDS.filter(c => c.rarity === 'légendaire' && s.rank(c.id)).length;
// Une carte peut sortir si elle a encore un rang, sert à l'équipement en cours, et respecte la limite de légendaires.
export const useful = (s, c) => s.rank(c.id) < c.ranks && (c.rarity !== 'légendaire' || legendaries(s) < MAX_LEGENDARY) && (c.needs?.(s) ?? true);
export const chances = day => { const t = Math.min(1, Math.max(0, (day - 1) / 9)); return Object.fromEntries(RARITIES.map(r => [r, RARITY[r][0] + (RARITY[r][1] - RARITY[r][0]) * t])); };
export function rollRarity(s, random, shift = 0) { const table = chances(s.day); let n = random() * 100, i = RARITIES.findIndex(r => (n -= table[r]) < 0); if (i < 0) i = 0; return RARITIES[Math.min(RARITIES.length - 1, i + shift)]; }
// Tire une carte de la rareté voulue ; s'il n'en reste pas, descend, puis remonte.
export function pickCard(s, random, rarity, taken = [], test = () => true) {
  const at = RARITIES.indexOf(rarity), order = [...RARITIES.slice(0, at + 1).reverse(), ...RARITIES.slice(at + 1)], open = CARDS.filter(c => !taken.includes(c.id) && test(c) && useful(s, c));
  for (const r of order) {
    const list = open.filter(c => c.rarity === r); if (!list.length) continue;
    // Niveau 5 de boutique : la famille favorite sort une fois et demie plus souvent.
    const weight = c => (s.config.shopLevel >= 5 && s.config.favorite === c.family ? 1.5 : 1); let n = random() * list.reduce((a, c) => a + weight(c), 0); return list.find(c => (n -= weight(c)) < 0) ?? list[0];
  }
  return null;
}
// Offres gratuites du soir. Au moins une concerne l'arme équipée. Lucky Choice relève les raretés d'un cran au premier tirage.
export function drawCards(s, count = 3) {
  const random = s.shopRandom, offers = [], ids = () => offers.map(c => c.id), shift = s.rerolls < s.sum('rarity') ? 1 : 0; let gold = legendaries(s);
  const add = (rarity, test = () => true) => { const c = pickCard(s, random, rarity, ids(), o => test(o) && (o.rarity !== 'légendaire' || gold < MAX_LEGENDARY)); if (c) { offers.push(c); if (c.rarity === 'légendaire') gold++; } return c; };
  if (s.prestige > 0 && gold < MAX_LEGENDARY && s.rerolls === 0) { s.prestige--; add('légendaire', c => c.rarity === 'légendaire'); }
  while (offers.length < count) { const last = offers.length === count - 1 && !offers.some(c => c.gun); if (!add(rollRarity(s, random, shift), last ? c => c.gun : undefined) && !add('commune')) break; }
  return offers;
}

// --- Écran avant/après -----------------------------------------------------------------
// Écriture des nombres et des pluriels. Le français est la langue du code ; src/ui/text/en/ remplace ces trois champs quand le jeu est en anglais.
export const WRITING = { comma: ',', percent: ' %', colon: ' : ', none: 'Pas encore acquise', plural: s => s.replace(/^(.*?\b[2-9]\d*) (cible|renouvellement|étal|saut|tirage)( proche| gratuit)?\b/, (m, n, word, more) => `${n} ${word}s${more ? more + 's' : ''}`) };
const fix = (v, n = 1) => String(Number(v.toFixed(n))).replace('.', WRITING.comma), percent = v => `${Math.round(v * 100)}${WRITING.percent}`;
const walker = s => ({ foe: { uid: -1, id: 'Z001', hp: 100, max: 100, tags: ['Citadins'], marks: {}, x: s.pilot.x, z: s.pilot.z - 14, h: 1.78, r: 0.27 }, zone: 'torso', part: null, power: 1, distance: 14, source: 'main', element: s.base.element, area: false, weapon: s.base });
export const shotDamage = s => s.base.damage * (1 + s.modules.power * data.modules.power.bonus) * Math.max(0, 1 + s.sum('damage', walker(s)));
// Repère de la bible : combien de coups au torse pour un Walker.
export const shotsToKill = s => Math.max(1, Math.ceil((100 * (1 - s.sum('execute'))) / shotDamage(s) - 1e-6));
export const METRICS = [
  ['Coups pour un Walker', s => shotsToKill(s), v => `${v}`], ['Dégâts par tir', shotDamage, v => fix(v)], ['Critique', s => Math.min(0.75 + s.cap, s.sum('crit', walker(s))), percent], ['Cadence', s => 1 / s.interval, v => `${fix(v)}/s`],
  ['Chargeur', s => s.magazine, v => `${v}`], ['Recharge', s => (s.rank('U050') ? 0 : s.reloadTime), v => `${fix(v, 2)} s`], ['Chaleur par tir', s => s.heatPerShot, v => fix(v, 2)], ['Refroidissement', s => s.cooling, v => `${fix(v)}/s`], ['Vitesse', s => s.railSpeed, v => `${fix(v)} m/s`],
  ['Charge par jour', s => s.gens.reduce((n, g) => n + (g.hp > 0 ? s.genCharge(g) : 0), 0), v => fix(v, 2) + WRITING.percent], ['Dégâts reçus', s => Math.max(0.2 - s.cap, 1 + s.sum('pilotDamage')), percent], ['Dégâts aux générateurs', s => Math.max(0.2 - s.cap, 1 + s.sum('genDamage')), percent],
  ['Crédits gagnés', s => 1 + s.sum('credits'), percent], ['Prix des étals', s => 1 + Math.max(-0.4 - s.cap, s.sum('shopPrice')), percent], ['Prix des réparations', s => 1 + Math.max(-0.4 - s.cap, s.sum('repairPrice')), percent]
];
// Mesure sans toucher au hasard ni à la partie.
export function measure(s) { const random = s.combatRandom; s.combatRandom = () => 1; try { return METRICS.map(([label, read, show]) => ({ label, value: read(s), text: show(read(s)) })); } finally { s.combatRandom = random; } }
// Compare la partie en l'état et avec un changement passager : { before, after } en texte, lines pour un tableau.
export function compare(s, change, undo) {
  const a = measure(s); change(); let b; try { b = measure(s); } finally { undo(); }
  const lines = a.map((m, i) => ({ label: m.label, before: m.text, after: b[i].text, better: b[i].value > m.value })).filter(l => l.before !== l.after); return { lines, before: lines.map(l => l.label + WRITING.colon + l.before).join(' · '), after: lines.map(l => l.label + WRITING.colon + l.after).join(' · ') };
}
// Texte de la carte au rang voulu. Par défaut le premier nombre se multiplie par le rang ; SCALED nomme les autres cas, say(rang) les textes à part.
const SCALED = { U015: [1], U016: [2], U039: [0, 1], U043: [0, 1], U044: [1], U067: [0, 1], U134: [0, 2], U135: [0, 1], U162: [1], U166: [1] };
export function textAt(c, rank) {
  if (c.say) return c.say(rank); if (rank < 2) return c.text; let i = -1; const at = SCALED[c.id] ?? [0];
  return WRITING.plural(c.text.replace(/\d+(?:[.,]\d+)?/g, n => (at.includes(++i) ? fix(Number(n.replace(',', '.')) * rank, 2) : n)));
}
// { before, after, lines, fusions, rank, ranks, text } pour l'écran de choix.
export function describe(card, s) {
  const c = cardById[typeof card === 'string' ? card : card.id], rank = s.rank(c.id), next = Math.min(c.ranks, rank + 1), old = s.cards, set = cards => { s.cards = cards; s.fx.set('cards', cardEffects(cards)); };
  const m = compare(s, () => set({ ...old, [c.id]: next }), () => set(old)); const dps = m.lines.length > 0;
  return { rank, ranks: c.ranks, text: textAt(c, next), before: [rank ? textAt(c, rank) : WRITING.none, dps && m.before].filter(Boolean).join(' — '), after: [textAt(c, next), dps && m.after].filter(Boolean).join(' — '), lines: m.lines, fusions: fusionsWith(s, c.id) };
}
