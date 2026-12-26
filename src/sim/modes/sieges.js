// Les modes qui reprennent le siège classique en changeant quelques règles.
import { bible, data, rng } from '../core.js';
import { GENERATORS } from '../generators.js';
import { MUTATIONS } from '../mutations.js';
import { HOLD, add, curve, holdDays, notice, pick, rnd, shuffle, mutate } from './tools.js';
import { stepLamp } from '../weather.js';
// Les tirages au sort gardent les soixante armes du catalogue : une même graine donne toujours la même partie (D141).
const CLASSICS = Object.keys(bible.weapons).filter(id => !bible.weapons[id].alt);

export const WORLD = { weather: true, events: true, fullRoster: true, superCharge: 0.1 }; // le monde complet : météo, événements, bestiaire, super-arme en combat
const range = n => Array.from({ length: n }, (_, i) => i + 1), scale = (list, k) => list.map(v => Math.round(v * k));
const heroes = Object.values(bible.heroes).map(h => h.name);

// Donne une prime de boss et rouvre la boutique.
export function bossShop(s, credits) { s.clearField(); s.boss = null; s.credits += credits; s.report = { gained: 0, intact: s.gens.filter(g => g.hp >= g.max).length, kills: s.dayKills ?? 0, income: credits }; for (const g of s.gens) g.off = 0; s.pilot.hp = s.pilot.max; s.openShop(); return true; }

export const MODE001 = {
  options: [{ key: 'full', label: 'Siège complet : ciel qui compte, événements possibles chaque jour dès le 5, bestiaire entier', type: 'bool', value: false }],
  // Le calendrier de la bible : un événement mineur au jour 5, un majeur au jour 8, rien les autres jours (D193). Le Grand Siège garde sa courbe ; calendar: false rejoue une partie enregistrée avant ce changement.
  rules: c => (c.full ? { ...WORLD, superCharge: 0 } : c.scale || c.mission || c.calendar === false ? {} : { events: true, calendar: [5, 8] })
};

// Autant de jours que possible. Un boss tous les dix jours, un Titan tous les cinq.
export const MODE003 = {
  endless: true, options: [], effects: [HOLD],
  rules: () => { const days = range(400); return { ...WORLD, days: days.map(d => data.days[Math.min(d, 10) - 1]), threat: days.map(d => Math.round(d <= 10 ? data.threat[d - 1] * 0.9 : 144 * 1.09 ** (d - 10))) }; },
  setup(s) { s.parade = shuffle(Object.keys(bible.bosses).filter(id => id !== 'B030'), () => rnd(s)); s.points = 0; },
  dayStart(s) { if (s.day % 5 === 0 && s.day % 10) { add(s, 'Z078', 1, s.left * 0.4, { mini: true }); notice(s, 'Mini-boss', 'Un Titan approche'); } },
  dayOver(s) { s.points = s.day; if (s.day % 10) return false; const n = s.day / 10; s.clearField(); s.startBoss(s.parade[(n - 1) % s.parade.length], { hp: 24000 + 5000 * n }); return true; },
  bossDead: s => bossShop(s, 500),
  objective: s => ({ text: s.phase === 'boss' ? `Abattre ${s.boss?.name ?? 'le boss'}` : 'Tenir le plus longtemps possible', value: s.points, goal: (Math.floor(s.points / 10) + 1) * 10 }),
  scoring: s => ({ early: Math.min(1, s.points / 30), boss: null }), outcome: s => ({ objective: s.points >= 10, text: `${s.points} jour${s.points > 1 ? 's' : ''} tenu${s.points > 1 ? 's' : ''}.`, medal: s.points >= 20 ? 'or' : s.points >= 15 ? 'argent' : s.points >= 10 ? 'bronze' : null })
};

// Pilote, arme, plateforme et réseau tirés par la graine. Le réseau vaut toujours au moins le réseau de base.
export const MODE004 = {
  options: [], effects: [{ id: 'MODE004', stats: { cardChoices: 1 } }],
  prepare(c) {
    const r = rng(c.seed ^ 0x40004), kinds = ['GEN01', 'GEN02', 'GEN03', 'GEN04', 'GEN05', 'GEN06', 'GEN07', 'GEN08']; let gens; do { gens = range(5).map(() => pick(kinds, r())); } while (gens.reduce((n, id) => n + GENERATORS[id].charge, 0) < 6.5);
    Object.assign(c, { hero: pick(heroes, r()), weapon: pick(CLASSICS, r()), platform: pick(Object.keys(bible.platforms), r()), evolution: null, gens });
  },
  rules: c => ({ ...WORLD, gens: c.gens, startCredits: 600, threat: scale(data.threat, 0.75) })
};

// La nuit : une lampe suit la visée, avec un léger retard. Tirer dans le noir touche mal.
export const NIGHT = { id: 'nuit', stats: { damage: (s, c) => (c?.foe && c.source === 'main' && !s.seen(c.foe) ? -0.5 : 0) } };
export const MODE006 = {
  options: [], effects: [HOLD, NIGHT], rules: () => ({ ...WORLD, weather: false, ...curve(8, 0.9), sight: 7 }),
  setup(s) { s.dark = true; }, step: stepLamp, dayOver: holdDays,
  objective: s => ({ text: 'Tenir jusqu’à l’aube', value: s.day - (s.phase === 'combat' ? 1 : 0), goal: s.lastDay })
};

// Aucune réparation, d'où qu'elle vienne : on revient chaque soir à l'intégrité du combat.
export const MODE007 = {
  options: [], rules: () => ({ ...WORLD, repair: false, threat: scale(data.threat, 0.85) }),
  setup(s) { s.healGen = () => {}; }, effects: [{ id: 'MODE007', on: { income: s => { for (const g of s.gens) g.worn = g.hp; } } }],
  dayOver(s) { for (const g of s.gens) g.hp = Math.min(g.hp, g.worn ?? g.hp); return false; }
};

export const MODE012 = {
  options: [], effects: [HOLD], rules: () => ({ ...WORLD, gens: ['GEN01'], build: false, startCredits: 300, threat: scale(data.threat, 0.95) }),
  setup(s) { const g = s.gens[0], at = s.map.slots[2]; Object.assign(g, { slot: 2, x: at.x, y: at.y ?? 0, z: at.z, name: 'Le Dernier', hp: 650, max: 650, big: 2.2 }); },
  dayOver: holdDays, objective: s => ({ text: `Garder le dernier générateur allumé ${s.lastDay} jours`, value: s.day - (s.phase === 'combat' ? 1 : 0), goal: s.lastDay })
};

// Une mutation de plus chaque jour, dans un ordre tiré par la graine.
export const MODE014 = {
  options: [], effects: [HOLD], rules: () => ({ ...WORLD, events: false, ...curve(8, 0.8) }),
  setup(s) { s.strains = shuffle(Object.keys(MUTATIONS), () => rnd(s)); },
  dayStart(s) { const now = s.strains.slice(0, s.day); mutate(s, 0.12 + 0.08 * s.day, now); notice(s, 'Nouvelle mutation', MUTATIONS[now.at(-1)].name); },
  dayOver: holdDays, objective: s => ({ text: `Tenir la tempête : ${Math.min(8, s.day)} mutation${s.day > 1 ? 's' : ''} en circulation`, value: s.day - (s.phase === 'combat' ? 1 : 0), goal: s.lastDay })
};

// Une super-arme gratuite toutes les 40 s, jamais deux fois la même à la suite.
export const MODE017 = {
  scored: true, options: [], effects: [HOLD], rules: () => ({ ...WORLD, superCharge: 1e-6, days: [60, 60, 75, 75, 90, 90], threat: [40, 60, 80, 100, 130, 160] }),
  setup(s) { s.arsenal = shuffle(Object.keys(bible.supers).filter(id => id !== 'SW10'), () => rnd(s)); s.superweapon = s.arsenal[0]; s.superIn = 8; s.points = 0; },
  step(s, dt) { if (s.super || s.superCharge >= 100) return; if ((s.superIn -= dt) > 0) { s.superCharge = 100 * (1 - s.superIn / 40); return; } s.superIn = 40; s.supersReady = (s.supersReady ?? 0) + 1; s.superweapon = s.arsenal[s.supersReady % s.arsenal.length]; s.superCharge = 100; notice(s, bible.supers[s.superweapon].name, 'Super-arme prête'); },
  kill(s, c) { s.points += Math.round(c.foe.cost * 10 * (1 + s.combo / 50) * (s.super ? 1.5 : 1)); },
  dayOver: holdDays, objective: s => ({ text: 'Marquer le plus de points en six jours', value: s.points, goal: 12000 }), outcome: s => ({ medal: s.phase !== 'victory' ? null : s.points >= 18000 ? 'or' : s.points >= 12000 ? 'argent' : 'bronze' })
};

// L'arme du lendemain est annoncée au bilan.
export const MODE023 = {
  options: [], prepare(c) { c.weapon = pick(CLASSICS, rng(c.seed ^ 0x23023)()); c.evolution = null; }, rules: () => ({ ...WORLD, threat: scale(data.threat, 0.8) }),
  setup(s) { s.used = [s.weapon]; },
  dayOver(s) { const left = CLASSICS.filter(id => !s.used.includes(id)), id = pick(left, rnd(s)); s.used.push(id); s.phase = 'shop'; s.setLoadout(null, id); notice(s, bible.weapons[id].name, 'Votre arme de demain'); return false; }
};

const MARATHON = [['B001', 30000], ['B006', 40000], ['B029', 50000]];
export const MODE024 = {
  options: [], effects: [HOLD],
  rules: () => ({ ...WORLD, days: range(30).map(d => (d <= 10 ? data.days[d - 1] : 75 + (d % 10 || 10) * 3)), threat: range(30).map(d => Math.round(d <= 10 ? data.threat[d - 1] * 0.9 : d <= 20 ? 95 + (d - 10) * 6 : 115 + (d - 20) * 7)), enrage: 240 }),
  dayOver(s) { if (s.day % 10) return false; s.clearField(); const [id, hp] = MARATHON[s.day / 10 - 1]; s.startBoss(id, { hp }); return true; },
  bossDead: s => (s.day >= 30 ? false : bossShop(s, 600)),
  objective: s => (s.phase === 'boss' ? { text: `Abattre ${s.boss?.name ?? 'le boss'}`, value: s.bossesDown ?? 0, goal: 3 } : { text: 'Survivre trente jours', value: s.day - (s.phase === 'combat' ? 1 : 0), goal: 30 }), scoring: () => ({ early: null })
};
