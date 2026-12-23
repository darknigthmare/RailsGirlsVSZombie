// Les 60 projets de recherche : six branches de dix. Une durée se compte en soirées du QG, jamais en temps réel.
// perk : statistiques de partie (voir docs/architecture.md). when : bonus de dégâts conditionnel. on : crochets. gain, rule, xp : effets hors combat.
import { factionRule } from './factions.js';

const TIER = [{ R03: 30, R04: 6 }, { R03: 60, R04: 12 }, { R03: 100, R04: 18, R05: 6 }, { R03: 150, R04: 26, R05: 12 }, { R03: 220, R04: 38, R05: 20 }];
export const BRANCHES = ['Anatomie', 'Mutations', 'Cryogénie', 'Énergie', 'Robotique', 'Médecine'];
const LEVEL = [1, 1, 2, 2, 3, 3, 4, 4, 5, 5], LINK = [[], [], [1], [2], [3], [4], [5], [6], [7, 8], [9]];
const family = (name, v) => ({ v, test: c => c.foe?.tags?.includes(name) });
let n = 0;
const branch = (name, list) => list.map(([title, text, effect], i) => { const base = n - i, id = 'RS' + String(++n).padStart(2, '0'), level = LEVEL[i]; return { id, branch: name, level, name: title, text, cost: TIER[level - 1], evenings: level, needs: LINK[i].map(k => 'RS' + String(base + k).padStart(2, '0')), ...effect }; });
export const RESEARCH = [
  ...branch('Anatomie', [
    ['Points de rupture', 'On sait enfin où un bras infecté tient encore. Membres arrachés 5 % plus tôt.', { perk: { limbs: 0.05 } }],
    ['Cartographie du crâne', 'Quatre cents moulages, une seule faiblesse commune. Dégâts à la tête +3 %.', { perk: { headMult: 0.03 } }],
    ['Muscles citadins', 'Des corps ordinaires, usés comme des corps ordinaires. +2 % contre les Citadins.', { when: family('Citadins', 0.02) }],
    ['Sous l’uniforme', 'Les gilets arrêtent les balles, pas les coutures. +2 % contre les Uniformes.', { when: family('Uniformes', 0.02) }],
    ['Masse des mutants', 'Plus de muscle, donc plus de tendons à couper. +2 % contre les Mutants.', { when: family('Mutants', 0.02) }],
    ['Griffes et crocs', 'L’animal garde ses réflexes, Genesis les ralentit. +2 % contre la Faune.', { when: family('Faune', 0.02) }],
    ['Greffes impossibles', 'Une soudure entre chair et métal reste une soudure. +2 % contre les Hybrides.', { when: family('Hybrides', 0.02) }],
    ['Adaptation au milieu', 'Ce qui vit dans le sable supporte mal la rue. +2 % contre les infectés de Milieux.', { when: family('Milieux', 0.02) }],
    ['Seuil d’arrêt', 'Le moment exact où le corps cesse d’obéir. Achève les non-élites sous 1 % de leurs PV.', { perk: { execute: 0.01 } }],
    ['Atlas complet', 'Six cents planches, un index, une dédicace à ceux qui les ont fournies. +3 % contre les Élites.', { when: family('Élites', 0.03) }]
  ]),
  ...branch('Mutations', [
    ['Souche lente', 'Un sérum pulvérisé sur l’approche engourdit la horde. Vitesse des infectés −1 %.', { perk: { foeSpeed: -0.01 } }],
    ['Marqueurs chimiques', 'Une mutation se colore avant de se voir. +2 % contre les infectés mutés.', { when: { v: 0.02, test: c => !!c.foe?.mutation } }],
    ['Acides contenus', 'Un enduit de carène, sur les générateurs. Dégâts des Spitters aux générateurs −8 %.', { conditional: { genDamage: { v: -0.08, test: c => c?.from?.id === 'Z022' } } }],
    ['Élémentaires instables', 'Feu, givre ou poison : la même poche sous le sternum. +2 % contre les Élémentaires.', { when: family('Élémentaires', 0.02) }],
    ['Prélèvement propre', 'Des bocaux étanches, enfin. Échantillons Genesis +15 %.', { gain: { R04: 0.15 } }],
    ['Culture stable', 'La souche survit au voyage de retour. Échantillons Genesis +20 %.', { gain: { R04: 0.2 } }],
    ['Membranes', 'Les plaques osseuses ont un fil, comme le bois. Dégâts aux plaques +6 %.', { perk: { plateDamage: 0.06 } }],
    ['Rejet de greffe', 'Le corps muté digère mal les agressions rares. Dégâts élémentaires +2 %.', { perk: { elementDamage: 0.02 } }],
    ['Anticorps de rail', 'Une peinture que Genesis n’aime pas toucher. Dégâts reçus par la plateforme −4 %.', { perk: { pilotDamage: -0.04 } }],
    ['Phage G-OMEGA', 'Un virus pour un organisme qui se croyait seul. Chaque muté abattu rend 1 point de signature.', { on: { kill: (s, c) => { if (c.foe.mutation) s.energy = Math.min(100, s.energy + 1); } } }]
  ]),
  ...branch('Cryogénie', [
    ['Isolant de culasse', 'La chaleur reste où on la met. Refroidissement +2 %.', { perk: { cooling: 0.02 } }],
    ['Fluide caloporteur', 'Recette de Freya, corrigée par Dr Chen. Refroidissement +3 %.', { perk: { cooling: 0.03 } }],
    ['Chemise froide', 'Une seconde peau autour du canon. Chaleur par tir −3 %.', { perk: { heat: -0.03 } }],
    ['Glace sèche', 'Un infecté ralenti encaisse moins bien. +2 % contre les cibles ralenties.', { when: { v: 0.02, test: c => c.foe?.slow > 0 } }],
    ['Redémarrage à froid', 'Après une surchauffe, la chaleur repart 10 points plus bas.', { on: { cooled: s => { s.gun.heat = Math.max(0, s.gun.heat - 10); } } }],
    ['Purge de secours', 'Une soupape, une par journée. La première surchauffe du jour redescend aussitôt à 65.', { on: { dayStart: s => { s.purged = false; }, overheat: s => { if (!s.purged) { s.purged = true; s.gun.heat = Math.min(s.gun.heat, 65); } } } }],
    ['Givre en conduite', 'Le froid voyage mieux dans un tuyau que dans l’air. Dégâts de glace +4 %.', { conditional: { elementDamage: { v: 0.04, test: c => c?.element === 'Glace' } } }],
    ['Réserve froide', 'Une bonbonne ouverte à l’aube. Les 3 premières secondes de chaque journée ne chauffent pas.', { on: { dayStart: s => s.buff('RS28', 3, { id: 'RS28', stats: { noHeat: 1 } }) } }],
    ['Canon long', 'Le métal refroidi en profondeur accepte plus de bandes. Chargeur +3 %.', { perk: { magazine: 0.03 } }],
    ['Hibernation', 'Une ville entière peut s’endormir. Débloque la super-arme Absolute Zero.', { unlock: ['supers', 'SW03'] }]
  ]),
  ...branch('Énergie', [
    ['Câblage court', 'Vingt mètres de cuivre en moins par générateur. Charge +2 %.', { perk: { charge: 0.02 } }],
    ['Relais de l’Aorte', 'Le vieux réseau d’Aeternum porte encore du courant. Charge +3 %.', { perk: { charge: 0.03 } }],
    ['Démarrage à chaud', 'Le réseau n’est plus jamais tout à fait éteint. Un siège commence à 2 % de charge.', { rule: { startCharge: 2 } }],
    ['Condensateurs', 'L’énergie des éliminations se perd moins. Jauge de signature +4 %.', { perk: { energy: 0.04 } }],
    ['Paratonnerre', 'Les pannes glissent le long du mât. Durée des pannes −10 %.', { perk: { outage: -0.1 } }],
    ['Blindage magnétique', 'La horde sent moins le cœur du générateur. Intégrité +2 %.', { perk: { genHp: 0.02 } }],
    ['Coques soudées', 'Elena les a toutes refaites, deux fois. Intégrité des générateurs +3 %.', { perk: { genHp: 0.03 } }],
    ['Rendement nocturne', 'On récolte aussi ce que le siège gaspille. Énergie +25 %.', { gain: { R03: 0.25 } }],
    ['Arc stable', 'La foudre va enfin où on l’envoie. Dégâts électriques +4 %.', { conditional: { elementDamage: { v: 0.04, test: c => c?.element === 'Électricité' } } }],
    ['Fenêtre orbitale', 'Le satellite accepte un tir à 99 %. Débloque aussi la super-arme Thunder God.', { perk: { launchEarly: 1 }, unlock: ['supers', 'SW04'] }]
  ]),
  ...branch('Robotique', [
    ['Chargeur assisté', 'Un bras mécanique de trop vaut mieux qu’une main de moins. Recharge −3 %.', { perk: { reload: -0.03 } }],
    ['Roulement à billes', 'Récupéré sur un manège. Vitesse de rail +3 %.', { perk: { railSpeed: 0.03 } }],
    ['Second bras', 'Le premier s’ennuyait. Recharge −3 %.', { perk: { reload: -0.03 } }],
    ['Freins Sasha', 'Testés par Sasha, donc increvables. Freinage +8 %.', { perk: { railBrake: 0.08 } }],
    ['Asservissement', 'Le canon oublie moins vite où il visait. Dispersion −6 %.', { perk: { spread: -0.06 } }],
    ['Tri magnétique', 'Un aimant de casse, deux drones patients. Ferraille +20 %.', { gain: { R02: 0.2 } }],
    ['Cartes mères', 'On répare au lieu de jeter. Électronique +25 %.', { gain: { R05: 0.25 } }],
    ['Cadenceur', 'Une came un peu plus ronde. Cadence +1 %.', { perk: { fireRate: 0.01 } }],
    ['Atelier nocturne', 'Les machines travaillent pendant qu’on dort. Fabrication −10 % de coût.', { rule: { craftCost: -0.1 } }],
    ['Marchand automatique', 'Il négocie mieux que Dimitri, et sans soupirer. Générateurs et étals −4 % en partie.', { perk: { shopPrice: -0.04 } }]
  ]),
  ...branch('Médecine', [
    ['Trousse de bord', 'Un garrot, une gourde, un mot de Rebecca. Blindage de la plateforme +5.', { on: { setup: s => { s.pilot.max += 5; s.pilot.hp += 5; } } }],
    ['Sommeil réparateur', 'Huit heures de suite, sur ordonnance. Expérience d’héroïne +10 %.', { xp: { hero: 0.1 } }],
    ['Réflexes', 'Dix minutes par jour avec une balle de tennis. +0,1 s pour riposter à un abordage.', { perk: { boardTime: 0.1 } }],
    ['Rééducation', 'La main apprend l’arme, et l’arme la main. Maîtrise d’arme +10 %.', { xp: { weapon: 0.1 } }],
    ['Harnais', 'Il serre là où il faut. Dégâts reçus par la plateforme −4 %.', { perk: { pilotDamage: -0.04 } }],
    ['Triage du matériel', 'On soigne d’abord ce qui peut repartir. Réparations −5 %.', { perk: { repairPrice: -0.05 } }],
    ['Couloir d’évacuation', 'Des flèches au sol, une voix calme. +5 % de civils sauvés.', { rule: { civilians: 0.05 } }],
    ['Premiers secours', 'Chaque soir, le générateur le plus abîmé regagne 5 points.', { on: { dayEnd: s => { const g = s.gens.filter(o => o.hp > 0 && o.hp < o.max).sort((a, b) => a.hp / a.max - b.hp / b.max)[0]; if (g) s.healGen(g, 5); } } }],
    ['Soutien psychologique', 'On parle, et ça sert. Affinité gagnée en mission +2.', { rule: { missionAffinity: 2 } }],
    ['Second souffle', 'Une fois par siège, la plateforme refuse de céder et garde 20 points de blindage.', { on: { pilotDown: (s, c) => { if (!s.breath && !c.saved) { s.breath = true; c.saved = true; s.pilot.hp = 20; } } } }]
  ])
];
export const researchById = Object.fromEntries(RESEARCH.map(r => [r.id, r]));
const discount = profile => Math.max(-0.4, factionRule(profile, 'researchCost'));
export const researchCost = (profile, id) => Object.fromEntries(Object.entries(researchById[id].cost).map(([k, v]) => [k, Math.ceil(v * (1 + discount(profile)))]));
export const researchTime = (profile, id) => Math.max(1, researchById[id].evenings + factionRule(profile, 'researchTime'));
export const researchSlots = profile => 2 + factionRule(profile, 'researchSlots');
export const isDone = (profile, id) => !!profile.data.research[id]?.done;
const running = profile => Object.values(profile.data.research).filter(r => !r.done);
// État d'un projet : locked, open, active ou done, avec ce qu'il manque.
export function researchState(profile, id) {
  const r = researchById[id], now = profile.data.research[id], missing = r.needs.filter(k => !isDone(profile, k));
  if (now) return { state: now.done ? 'done' : 'active', left: now.done ? 0 : Math.max(0, now.start + now.evenings - profile.data.evening.count) };
  return { state: missing.length ? 'locked' : 'open', missing, cost: researchCost(profile, id), evenings: researchTime(profile, id), full: running(profile).length >= researchSlots(profile), affordable: profile.canPay(researchCost(profile, id)) };
}
export function startResearch(profile, id) {
  if (!researchById[id]) return false; const s = researchState(profile, id); if (s.state !== 'open' || s.full || !profile.pay(s.cost)) return false;
  profile.data.research[id] = { start: profile.data.evening.count, evenings: s.evenings, done: false }; profile.save(); return true;
}
// À chaque soirée passée : termine ce qui est mûr. Renvoie les projets achevés.
export function settleResearch(profile) {
  const list = []; for (const [id, r] of Object.entries(profile.data.research)) if (!r.done && researchById[id] && profile.data.evening.count >= r.start + r.evenings) { r.done = true; list.push(researchById[id]); const u = researchById[id].unlock; if (u) profile.unlock(...u); }
  if (list.length) profile.save(); return list;
}
export const doneResearch = profile => RESEARCH.filter(r => isDone(profile, r.id));
export const researchGain = (profile, key) => doneResearch(profile).reduce((t, r) => t + (r.gain?.[key] ?? 0), 0);
export const researchRule = (profile, key) => doneResearch(profile).reduce((t, r) => t + (r.rule?.[key] ?? 0), 0);
export const researchXp = (profile, key) => doneResearch(profile).reduce((t, r) => t + (r.xp?.[key] ?? 0), 0);
