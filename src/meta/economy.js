// Boutiques, prix, fabrication et puissance permanente. Tout s'achète avec ce qu'on gagne en jouant ; rien n'a de prix en argent réel.
import { bible, clamp } from '../sim/core.js';
import { catalog, entryOf, campaignDone, isOmega, weaponTier, met } from './catalog.js';
import { activeEffect, factionRule } from './factions.js';
import { RESEARCH, doneResearch, researchRule } from './research.js';
import { PAINTS, LIVERIES, paintById, liveryById } from './paints.js';
import { FESTIVAL_MISSIONS } from './missions.js';
import { helpRule } from './refuge.js';
export { RESEARCH, startResearch, researchState } from './research.js';
export { PAINTS, LIVERIES } from './paints.js';

// --- Puissance permanente ------------------------------------------------------------------------
// Page 04 : « jamais plus de +10 % de puissance au total ». Ce plafond couvre ici TOUTES les pistes réunies (niveau, fabrication, recherche, factions),
// et chaque autre statistique permanente s'arrête elle aussi à 10 %.
export const POWER_CAP = 0.1;
export const CRAFT_STEPS = [
  { text: 'Chargeur poli : chargeur +2 %', stats: { magazine: 0.02 } }, { text: 'Ailettes : refroidissement +2 %', stats: { cooling: 0.02 } }, { text: 'Culasse huilée : recharge −2 %', stats: { reload: -0.02 } }, { text: 'Âme rayée : dégâts +1 %', stats: { damage: 0.01 } }, { text: 'Bandes longues : chargeur +3 %', stats: { magazine: 0.03 } },
  { text: 'Double chemise : refroidissement +3 %', stats: { cooling: 0.03 } }, { text: 'Détente réglée : recharge −3 %', stats: { reload: -0.03 } }, { text: 'Percuteur trempé : dégâts +1 %', stats: { damage: 0.01 } }, { text: 'Alliage de réacteur : chaleur par tir −3 %', stats: { heat: -0.03 } }, { text: 'Signature d’Elena : dégâts +1 %, gravure sur la culasse', stats: { damage: 0.01 } }
];
export const heroPower = level => 0.01 * Math.floor(level / 12);   // +1 % aux niveaux 12, 24, 36 et 48
// Variantes de compétence, une active et une signature à la fois. Elles changent la forme, pas la puissance de feu.
export const VARIANTS = {
  active: [{ id: 'A0', level: 1, name: 'd’origine', text: 'Comme au premier jour', stats: {} }, { id: 'A1', level: 5, name: 'longue', text: 'Dure 10 % de plus, revient 5 % moins vite', stats: { skillDuration: 0.1, skillCooldown: 0.05 } }, { id: 'A2', level: 15, name: 'vive', text: 'Revient 10 % plus vite, dure 5 % de moins', stats: { skillCooldown: -0.1, skillDuration: -0.05 } }, { id: 'A3', level: 30, name: 'nourricière', text: 'Rend 3 points de signature à chaque usage', on: { skill: s => { s.energy = Math.min(100, s.energy + 3); } } }],
  signature: [{ id: 'S0', level: 1, name: 'd’origine', text: 'Comme au premier jour', stats: {} }, { id: 'S1', level: 10, name: 'longue', text: 'Dure 10 % de plus, se charge 5 % moins vite', stats: { signatureDuration: 0.1, energy: -0.05 } }, { id: 'S2', level: 20, name: 'pressée', text: 'Se charge 8 % plus vite', stats: { energy: 0.08 } }, { id: 'S3', level: 40, name: 'protectrice', text: 'Rend 3 points à chaque générateur debout', on: { signature: s => { for (const g of s.gens) s.healGen(g, 3); } } }]
};
export function setVariant(profile, hero, slot, id) { const h = profile.data.heroes[hero], v = VARIANTS[slot]?.find(o => o.id === id); if (!h || !v || h.level < v.level) return false; h.variants = { ...h.variants, [slot]: id }; profile.save(); return true; }
const variant = (h, slot) => VARIANTS[slot].find(v => v.id === h?.variants?.[slot] && (h.level ?? 1) >= v.level) ?? VARIANTS[slot][0];

const FREE = new Set(['launchEarly', 'boardTime', 'execute', 'noHeat']);   // points, secondes ou seuils : pas des pourcentages
// Effets permanents du profil. Renvoie { perks, options, list } : perks et options vont dans la configuration de Siege, list se lit à l'écran.
export function permanentEffects(profile) {
  const fixed = {}, conditional = {}, hooks = [], list = [], d = profile.data, add = (stats, text) => { for (const [k, v] of Object.entries(stats ?? {})) fixed[k] = (fixed[k] ?? 0) + v; if (text) list.push(text); };
  for (const r of doneResearch(profile)) {
    add(r.perk); if (r.when) (conditional.damage ??= []).push(r.when); for (const [k, v] of Object.entries(r.conditional ?? {})) (conditional[k] ??= []).push(v);
    if (r.on) hooks.push({ id: r.id, on: r.on }); list.push({ source: 'Recherche', name: r.name, text: r.text });
  }
  for (const [id, points] of Object.entries(d.factions)) { const e = activeEffect(id, points); if (e) add(e.perk, { source: bible.factions[id].name, name: 'Réputation', text: e.text }); }
  // Niveau de la pilote et fabrication de l'arme : lus en direct, car l'équipement peut changer à la boutique.
  const levels = Object.fromEntries(Object.entries(d.heroes).map(([k, h]) => [k, heroPower(h.level ?? 1)])), picks = Object.fromEntries(Object.entries(d.heroes).map(([k, h]) => [k, [variant(h, 'active'), variant(h, 'signature')]]));
  const craft = Object.fromEntries(Object.entries(d.weapons).map(([k, w]) => { const t = {}; for (const s of CRAFT_STEPS.slice(0, w.upgrade ?? 0)) for (const [a, b] of Object.entries(s.stats)) t[a] = (t[a] ?? 0) + b; return [k, t]; }));
  const live = (key, s) => (craft[s.weapon]?.[key] ?? 0) + (key === 'damage' ? levels[s.hero] ?? 0 : 0) + (picks[s.hero] ?? []).reduce((n, v) => n + (v.stats?.[key] ?? 0), 0);
  const raw = (key, s, c) => (fixed[key] ?? 0) + live(key, s) + (conditional[key] ?? []).reduce((n, o) => n + (c && o.test(c) ? o.v : 0), 0);
  const keys = new Set([...Object.keys(fixed), ...Object.keys(conditional), 'damage', 'magazine', 'cooling', 'reload', 'heat', 'skillDuration', 'skillCooldown', 'signatureDuration', 'energy']), stats = {};
  const power = Math.max(0, (1 + POWER_CAP) / ((1 + Math.max(0, fixed.fireRate ?? 0)) * (1 + Math.max(0, fixed.crit ?? 0))) - 1);
  for (const k of keys) stats[k] = FREE.has(k) ? s => raw(k, s) : k === 'damage' ? (s, c) => clamp(raw(k, s, c), 0, power) : (s, c) => clamp(raw(k, s, c), -POWER_CAP, POWER_CAP);
  const startCredits = factionRule(profile, 'startCredits'), startCharge = researchRule(profile, 'startCharge');
  const main = { id: 'PERM', stats, on: { setup: s => { if (s.rules.noCharge !== true) s.charge = Math.min(s.rules.chargeTarget, s.charge + startCharge); s.credits += startCredits; }, skill: (s, c) => picks[s.hero]?.[0].on?.skill?.(s, c), signature: (s, c) => picks[s.hero]?.[1].on?.signature?.(s, c) } };
  return { perks: [main, ...hooks], options: { shopLevel: d.shopLevel, favorite: d.favorite || null, campaignDone: campaignDone(profile) }, list };
}
// Modes où tout le monde part égal.
const EVEN = ['MODE009', 'MODE010', 'MODE019'];
// Configuration de Siege complétée par la progression. Les fournitures consommables se réservent avec useSupply.
export function siegeConfig(profile, config = {}) {
  const { perks, options } = permanentEffects(profile), even = EVEN.includes(config.mode), supply = even ? [] : (profile.data.packed ?? []).map(id => SUPPLIES.find(s => s.id === id)?.perk).filter(Boolean);
  return { ...options, ...config, perks: [...(even ? [] : perks), ...supply, ...(config.perks ?? [])] };
}

// --- Fournitures : un siège, un effet, achetées à la pharmacie --------------------------------------
export const SUPPLIES = [
  { id: 'SUP01', name: 'Trousse de Rebecca', text: 'Blindage de la plateforme +10 pour un siège', cost: { R01: 300 }, perk: { id: 'SUP01', on: { setup: s => { s.pilot.max += 10; s.pilot.hp += 10; } } } },
  { id: 'SUP02', name: 'Thermos de Freya', text: 'Les 5 premières secondes de chaque journée ne chauffent pas', cost: { R01: 350 }, perk: { id: 'SUP02', on: { dayStart: s => s.buff('SUP02', 5, { id: 'SUP02', stats: { noHeat: 1 } }) } } },
  { id: 'SUP03', name: 'Rustines express', text: 'Réparations −8 % pour un siège', cost: { R01: 300, R02: 20 }, perk: { id: 'SUP03', stats: { repairPrice: -0.08 } } },
  { id: 'SUP04', name: 'Petite caisse', text: '+80 crédits au départ', cost: { R01: 400 }, perk: { id: 'SUP04', on: { setup: s => { s.credits += 80; } } } },
  { id: 'SUP05', name: 'Bouchons d’oreille', text: 'Pannes −10 % et +0,2 s pour riposter à un abordage', cost: { R01: 250 }, perk: { id: 'SUP05', stats: { outage: -0.1, boardTime: 0.2 } } },
  { id: 'SUP06', name: 'Café noir de Raven', text: 'Jauge de signature à 15 au départ', cost: { R01: 300 }, perk: { id: 'SUP06', on: { setup: s => { s.energy = Math.max(s.energy, 15); } } } }
];
// Met une fourniture dans le wagon pour le prochain siège (deux au plus). finish() vide le wagon.
export function packSupply(profile, id) { const d = profile.data; d.packed ??= []; if (!(d.supplies?.[id] > 0) || d.packed.includes(id) || d.packed.length >= 2) return false; d.supplies[id]--; d.packed.push(id); profile.save(); return true; }

// --- Fabrication et recyclage -----------------------------------------------------------------------
export function craftCost(profile, id) {
  const w = profile.data.weapons[id], up = w?.upgrade ?? 0; if (!w || up >= 10) return null; const t = 1 + weaponTier(id) * 0.5, k = 1 + researchRule(profile, 'craftCost') + helpRule(profile, 'craft') - (profile.data.craftDeal ?? 0);
  return { R01: Math.round((150 + 150 * up) * t * k / 10) * 10, R02: Math.round((12 + 12 * up) * t * k), ...(up >= 4 && { R05: Math.round((up - 2) * 2 * t * k) }) };
}
// Toujours réussi, jamais de casse. Renvoie { upgrade, text } ou null.
export function craft(profile, id) { const cost = craftCost(profile, id); if (!cost || !profile.pay(cost)) return null; const w = profile.data.weapons[id]; w.upgrade = (w.upgrade ?? 0) + 1; profile.save(); return { upgrade: w.upgrade, text: CRAFT_STEPS[w.upgrade - 1].text }; }
// La maîtrise d'une arme vendue est gardée pour son rachat.
// 40 % du prix d'origine, +3 points par amélioration, 70 % au plus. Les objets uniques ou offerts sont protégés, armes alternatives comprises.
const PROTECTED = new Set(['W001', 'W009', 'W017', 'T001', 'T002', 'ARM01', 'ARM02']);
export function sellValue(profile, kind, id) {
  if (!['weapons', 'platforms', 'armors'].includes(kind) || !profile.has(kind, id) || PROTECTED.has(id) || bible.weapons[id]?.alt || isOmega(id) || id === 'ARM10') return null; const up = profile.data.weapons[id]?.upgrade ?? 0, rate = Math.min(0.7, 0.4 + 0.03 * up);
  return { R01: Math.floor(entryOf(kind, id).price.R01 * rate), ...(kind === 'weapons' && { R02: 15 + 20 * up }) };
}
export function sell(profile, kind, id) { const v = sellValue(profile, kind, id); if (!v) return null; const c = profile.data[kind]; if (Array.isArray(c)) c.splice(c.indexOf(id), 1); else { profile.data.mastery[id] = { level: c[id].level, xp: c[id].xp }; delete c[id]; } profile.grant(v); return v; }

// --- Beauté, mobilier, lots -----------------------------------------------------------------------------
const look = (id, name, lips, eyes, cheeks, cost, text) => ({ id, name, colors: { lips, eyes, cheeks }, cost: { R07: cost }, text });
export const BEAUTY = [
  look('BE01', 'Teint nu', '#c98a7c', '#8a6a58', '#e0a690', 100, 'Presque rien, bien posé'), look('BE02', 'Rouge de quai', '#b3132b', '#3a2a26', '#d98a7c', 200, 'Le rouge que Ruby garde pour les bons jours'), look('BE03', 'Rose de combat', '#e85a86', '#d98aa0', '#f0a0a8', 200, 'Assorti aux balles traçantes'), look('BE04', 'Trait de charbon', '#a0685c', '#141414', '#cf9a88', 200, 'Un trait net, jusqu’à la tempe'),
  look('BE05', 'Or de gala', '#a8543a', '#d3a24a', '#e2a87c', 400, 'Paupières dorées pour soirées longues'), look('BE06', 'Glacier', '#c7909a', '#9fd0e0', '#e4b4b8', 300, 'Bleu très pâle, cils blancs'), look('BE07', 'Corail', '#f0705a', '#c98a5a', '#f09a80', 200, 'Comme un retour de plage'), look('BE08', 'Bordeaux mat', '#5e1020', '#4a2a2a', '#b87a70', 300, 'Mat, sévère, impeccable'),
  look('BE09', 'Smoky', '#9a6258', '#33302f', '#c49080', 300, 'Fumée étudiée, pas subie'), look('BE10', 'Néon', '#ff4f8a', '#26e0d0', '#ff9a9a', 400, 'Brille sous les lampes du nightclub'), look('BE11', 'Cuivre', '#a55a3a', '#b8703a', '#d99a70', 300, 'La couleur du port à six heures'), look('BE12', 'Fleur de cerisier', '#e48a9a', '#f0c0c8', '#f4b4b4', 300, 'Trois touches, un pinceau fin'),
  look('BE13', 'Kohl et poussière', '#a87060', '#4a3a2a', '#c99870', 200, 'Tient par quarante degrés'), look('BE14', 'Scène', '#d21f4a', '#e8e8f0', '#f0909a', 400, 'Fait pour être vu du dernier rang'), look('BE15', 'Peinture de siège', '#8a5a50', '#2f3a30', '#7a6a50', 200, 'Deux bandes sous les yeux, par habitude'), look('BE16', 'Émeraude', '#a83a48', '#1f7a5a', '#dca090', 400, 'Demande un regard qui ne baisse pas')
];
const f = (id, name, room, cost, text) => ({ id, name, room, cost: { R07: cost }, text });
export const FURNITURE = [
  f('FU01', 'Fauteuil de première classe', 'Salon', 400, 'Arraché proprement à un wagon-restaurant'), f('FU02', 'Table de mission bancale', 'Salon', 200, 'La cale est un manuel d’Aeternum'), f('FU03', 'Lampe de signalisation', 'Salon', 250, 'Verte quand le café est prêt'), f('FU04', 'Tapis de gare', 'Salon', 300, 'On y lit encore « Quai 9 »'), f('FU05', 'Bibliothèque sauvée', 'Bibliothèque', 700, 'Deux cents livres, dont trois finis par personne'),
  f('FU06', 'Piano de hall', 'Salon', 1500, 'Il manque le do. Luna fait avec'), f('FU07', 'Juke-box', 'Salon', 1200, 'Roxanne a verrouillé la piste 4'), f('FU08', 'Aquarium sans poissons', 'Salon', 500, 'Mei y promène un sous-marin'), f('FU09', 'Plante increvable', 'Jardin', 200, 'Elle a survécu à Nyx'), f('FU10', 'Banc de quai', 'Jardin', 250, 'Gravé de quarante prénoms'),
  f('FU11', 'Serre à tomates', 'Jardin', 900, 'Cadeau du toit du centre commercial'), f('FU12', 'Fontaine de récupération', 'Jardin', 1100, 'Trois éviers et beaucoup d’amour'), f('FU13', 'Guirlande de phares', 'Commun', 350, 'Des ampoules de voiture sur vingt mètres'), f('FU14', 'Horloge arrêtée', 'Commun', 300, 'Elle marque l’heure du premier wagon'), f('FU15', 'Mur des présentes', 'Commun', 800, 'Vingt crochets, vingt tasses'),
  f('FU16', 'Bar en carlingue', 'Nightclub', 1800, 'Bianca y sert en uniforme'), f('FU17', 'Boule à facettes blindée', 'Nightclub', 900, 'Testée à la M60'), f('FU18', 'Banquette de velours', 'Nightclub', 1000, 'Scarlet a sa place'), f('FU19', 'Rideau de scène', 'Nightclub', 700, 'Rouge, ignifugé par Morgan'), f('FU20', 'Cible de fléchettes d’atelier', 'Arcade', 300, 'Jillian a usé le centre'),
  f('FU21', 'Borne repeinte', 'Arcade', 1200, 'Le jeu dessous est honnête'), f('FU22', 'Baby-foot de caserne', 'Arcade', 800, 'Les gardiens ont des casques'), f('FU23', 'Coiffeuse ronde', 'Appartement', 600, 'Ampoules tout autour'), f('FU24', 'Lit de camp amélioré', 'Appartement', 300, 'Le matelas est vrai'), f('FU25', 'Râtelier d’exposition', 'Appartement', 500, 'Pour l’arme qu’on n’utilise plus'),
  f('FU26', 'Établi de chambre', 'Appartement', 650, 'Elena dit que c’est un bureau'), f('FU27', 'Vitrine à mascottes', 'Appartement', 550, 'Trente et une places'), f('FU28', 'Mur végétal', 'Appartement', 750, 'Trois variétés de lierre'), f('FU29', 'Paravent peint', 'Appartement', 850, 'Fleurs de cerisier, à la main'), f('FU30', 'Cheminée électrique', 'Appartement', 950, 'Le bruit est enregistré'),
  f('FU31', 'Hamac de bord', 'Appartement', 350, 'Carmen refuse les lits'), f('FU32', 'Tableau blanc plein', 'Appartement', 400, 'Ne rien effacer, signé Iris'), f('FU33', 'Mini-frigo de laboratoire', 'Appartement', 450, 'Garanti désinfecté'), f('FU34', 'Enseigne au néon rose', 'Appartement', 1000, 'La sœur de celle de l’avenue'), f('FU35', 'Coffre de voyage', 'Appartement', 500, 'Des étiquettes de vingt pays'),
  f('FU36', 'Service à thé d’hiver', 'Cuisine', 400, 'Quatre bols, jamais cinq'), f('FU37', 'Machine à café de Marcus', 'Cuisine', 2000, 'La première machine réparée d’Elysium'), f('FU38', 'Table de vingt couverts', 'Cuisine', 1600, 'Une chaise de plus, au cas où'), f('FU39', 'Écran de cinéma recousu', 'Cinéma', 1300, 'La couture passe au milieu des baisers'), f('FU40', 'Rangée de sièges', 'Cinéma', 700, 'Du velours, et un chewing-gum historique')
];
export const PACKS = [
  { id: 'PK01', name: 'Benne de ferraille', shop: 'elena', cost: { R01: 600 }, gives: { R02: 60 } }, { id: 'PK02', name: 'Carton de composants', shop: 'elena', cost: { R01: 900 }, gives: { R05: 8 } }, { id: 'PK03', name: 'Batteries pleines', shop: 'bruno', cost: { R01: 700 }, gives: { R03: 50 } },
  { id: 'PK04', name: 'Bocaux étiquetés', shop: 'weiss', cost: { R01: 1200 }, gives: { R04: 8 } }, { id: 'PK05', name: 'Seau de jetons', shop: 'mia', cost: { R01: 500 }, gives: { R06: 25 } }
];

// --- Médailles (R08) : Prestige ------------------------------------------------------------------------------
// Une médaille se gagne en crise II et au-delà, en mission personnelle ou diplomatique, et au-delà du niveau 50. Elle s'échange contre une peinture de Prestige,
// sinon réservée à la maîtrise 20 d'une arme. Rien d'autre : l'échange est purement cosmétique.
export const MEDAL_PRICE = { R08: 3 };
export const prestigePaints = profile => PAINTS.filter(p => p.family === 'prestige').map(p => ({ ...p, owned: profile.has('paints', p.id) }));
export function claimPaint(profile, id) { const p = paintById[id]; if (p?.family !== 'prestige' || profile.has('paints', id) || !profile.pay(MEDAL_PRICE)) return false; profile.unlock('paints', id); profile.collect?.(); profile.save(); return true; }

// --- Les douze commerces ------------------------------------------------------------------------------------
const S = (id, name, keeper, room, sells, line) => ({ id, name, keeper, room, sells, line });
export const SHOPS = [
  S('vincent', 'Arsenal', 'Vincent', 'Q07', ['weapons', 'paints'], 'Je garantis tout, sauf ce que vous en ferez.'),
  S('bruno', 'Garage', 'Bruno', 'Q02', ['platforms', 'liveries', 'packs'], 'Elle roule. Elle freine aussi, si on lui demande gentiment.'),
  S('elena', 'Atelier', 'Elena', 'Q03', ['paints', 'packs', 'costumes'], 'Ne jette rien. Pose ça là.'),
  S('alice', 'Pharmacie', 'Alice', 'Q11', ['supplies'], 'Deux fournitures par siège. Au-delà, c’est du bagage.'),
  S('weiss', 'Laboratoire', 'Dr Weiss', 'Q09', ['supers', 'packs'], 'Les bocaux d’abord, les questions ensuite.'),
  S('grant', 'Uniformes', 'Grant', 'Q08', ['armors'], 'Ça se porte dessous. Personne ne le verra, sauf la horde.'),
  S('rose', 'Glamour', 'Rose', 'Q20', ['costumes', 'paints'], 'La fin du monde n’excuse pas l’ourlet.'),
  S('hana', 'Coiffure', 'Hana', 'Q21', ['hair'], 'On coupe ce qui pèse. Les cheveux, parfois.'),
  S('ruby', 'Beauté', 'Ruby', 'Q22', ['beauty'], 'Assieds-toi. Dix minutes où personne ne te demande rien.'),
  S('amara', 'Mobilier', 'Amara', 'Q14', ['furniture'], 'Une chambre sans rien, c’est une cellule. Allez, choisis.'),
  S('mia', 'Arcade', 'Mia', 'Q28', ['costumes', 'paints', 'packs'], 'Les jetons ne sortent pas d’ici. C’est la règle, et elle est bonne.'),
  S('dimitri', 'Marché rare', 'Dimitri', 'Q08', ['costumes', 'paints'], 'D’où ça vient ? D’un endroit où ça manquait moins qu’ici.')
];
const EXTRA = { supplies: SUPPLIES.map(s => ({ ...s, shop: 'alice' })), beauty: BEAUTY.map(b => ({ ...b, shop: 'ruby' })), furniture: FURNITURE.map(o => ({ ...o, shop: 'amara' })), packs: PACKS };
const act3 = p => !!p.data.campaign.done?.[12];
// Offre d'un objet : { shop, cost, locked } ou null s'il ne se vend pas.
export function offer(profile, kind, id) {
  let shop, cost, after;
  if (kind === 'shopLevel') { const l = profile.data.shopLevel; if (l >= 10) return null; shop = 'vincent'; cost = { R01: 800 * l, R02: 25 * l }; }
  else if (EXTRA[kind]) { const o = EXTRA[kind].find(x => x.id === id); if (!o) return null; shop = o.shop; cost = o.cost; }
  else if (kind === 'paints') { const p = paintById[id]; if (!p?.shop) return null; shop = p.shop; cost = p.price; }
  else if (kind === 'liveries') { const l = liveryById[id]; if (l?.source.type !== 'shop') return null; shop = 'bruno'; cost = l.price; }
  else { const s = entryOf(kind, id)?.sources.find(o => o.type === 'shop'); if (!s) return null; shop = s.shop; cost = s.cost; after = s.after; }
  // Remises de réputation : 25 % au plus, pour que le recyclage ne rapporte jamais.
  const k = 1 + Math.max(-0.25, factionRule(profile, 'price') + helpRule(profile, kind)), locked = after === 'campaign' && !campaignDone(profile) ? 'Après la campagne' : after === 'act3' && !act3(profile) && !campaignDone(profile) ? 'Après l’acte III' : null;
  return { kind, id, shop, cost: Object.fromEntries(Object.entries(cost).map(([a, b]) => [a, Math.max(1, Math.round(b * k))])), locked };
}
const REPEAT = ['supplies', 'packs', 'shopLevel'];
export const canBuy = (profile, kind, id) => { const o = offer(profile, kind, id); return !!o && !o.locked && (REPEAT.includes(kind) || !profile.has(kind, id)) && profile.canPay(o.cost); };
export function buy(profile, kind, id) {
  if (!canBuy(profile, kind, id)) return false; if (!profile.pay(offer(profile, kind, id).cost)) return false;
  if (kind === 'shopLevel') profile.data.shopLevel++; else if (kind === 'supplies') { profile.data.supplies ??= {}; profile.data.supplies[id] = (profile.data.supplies[id] ?? 0) + 1; } else if (kind === 'packs') profile.grant(PACKS.find(p => p.id === id).gives); else profile.unlock(kind, id);
  profile.collect?.(); profile.save(); return true;
}
// Tout ce qu'un commerce vend, avec le prix du jour.
export function stock(profile, shop) {
  const all = [...Object.entries(catalog()).flatMap(([kind, list]) => Object.values(list).map(e => [kind, e])), ...PAINTS.map(p => ['paints', p]), ...LIVERIES.map(l => ['liveries', l]), ...Object.entries(EXTRA).flatMap(([kind, list]) => list.map(e => [kind, e]))], keeper = SHOPS.find(s => s.id === shop);
  const list = all.filter(([kind]) => keeper?.sells.includes(kind)).map(([kind, e]) => { const o = offer(profile, kind, e.id); return o?.shop === shop ? { ...o, name: e.name, text: e.text ?? '', owned: !REPEAT.includes(kind) && profile.has(kind, e.id), affordable: profile.canPay(o.cost) } : null; }).filter(Boolean);
  if (shop === 'vincent') { const o = offer(profile, 'shopLevel', 'shopLevel'); if (o) list.unshift({ ...o, name: `Boutique de mission, niveau ${profile.data.shopLevel + 1}`, text: 'Plus d’étals et de meilleures garanties pendant un siège', owned: false, affordable: profile.canPay(o.cost) }); }
  return list;
}
export const weaponPrice = id => entryOf('weapons', id)?.price?.R01 ?? 0;

// --- Festivals, rejouables toute l'année depuis le cinéma --------------------------------------------------------
const FE = (id, name, season, decor, text, paints) => ({ id, name, season, decor, text, mission: FESTIVAL_MISSIONS.find(m => m.id === id), get collection() { return Object.values(catalog().costumes).filter(c => c.sources.some(s => s.mission === id)).map(c => c.id); }, paints });
export const FESTIVALS = [
  FE('FEST01', 'Summer Paradise', 'Été', { colors: ['#2fb7c4', '#fff3d6', '#ff8a4c'], props: ['parasols', 'lampions de papier', 'cocotiers en tôle', 'sable sur le quai'], light: 'fin d’après-midi dorée', music: 'guitare claire et basse ronde' }, 'Le quai devient une plage. Sasha arbitre, Bruno grille tout ce qui se grille, et Freya reste à l’ombre avec dignité.', ['P167', 'P125']),
  FE('FEST02', 'Halloween Nightmare', 'Automne', { colors: ['#e2721b', '#17141a', '#8fae3a'], props: ['lanternes creusées', 'toiles de corde', 'faux tombeaux', 'brouillard bas'], light: 'bougies orange', music: 'orgue désaccordé' }, 'Des gens déguisés en monstres, alors que les vrais sont dehors. Martha dit que c’est justement pour ça.', ['P181', 'P217']),
  FE('FEST03', 'Christmas Siege', 'Hiver', { colors: ['#b3242a', '#1f5c3f', '#f4efe2'], props: ['sapin de douze mètres', 'guirlandes de phares', 'chaussettes de l’armée', 'neige artificielle'], light: 'ampoules chaudes', music: 'chœur et clochettes' }, 'Chacune offre un objet qu’elle a réparé elle-même. Elena en a préparé vingt et un, au cas où.', ['P151', 'P330']),
  FE('FEST04', 'Valentine Apocalypse', 'Fin d’hiver', { colors: ['#e8395a', '#fff0f2', '#d8a94f'], props: ['boîte aux lettres géante', 'pétales de tissu', 'tables pour deux et tables pour douze', 'ballons'], light: 'rose et or', music: 'valse lente' }, 'On écrit à qui on veut : une amie, une absente, soi-même. Rose fournit le papier, Marcus lit les réponses au micro, sans les noms.', ['P121', 'P261'])
];
// Tenue remise à chaque victoire de festival : la première de la collection qui manque, puis des coupons.
export function festivalReward(profile, id) { const next = FESTIVALS.find(o => o.id === id)?.collection.find(c => !profile.has('costumes', c)); if (next) { profile.unlock('costumes', next); return { kind: 'costumes', id: next, name: bible.costumes[next].name }; } profile.grant({ R07: 200 }); return { kind: 'coupons', amount: 200 }; }
export const liveryReady = (profile, l) => (l.source.type === 'prestige' ? Object.values(profile.data.heroes).some(h => (h.prestige ?? 0) >= l.source.level) : met(profile, l.source));
