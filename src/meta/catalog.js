// D'où vient chaque objet du catalogue et ce qu'il coûte. Aucune entrée n'exige d'argent réel ; chaque tenue a une source hors des coffres.
// Une source : { type, text, ...détails }. met(profile, source) dit si une source à condition est remplie : l'objet est alors remis d'office.
import { bible } from '../sim/core.js';
import { MISSIONS } from './missions.js';

const heroes = Object.values(bible.heroes), costumes = Object.values(bible.costumes), costumeByName = Object.fromEntries(costumes.map(c => [c.name, c.id]));
export const campaignDone = p => (p.data.campaign.endings?.length ?? 0) > 0 || !!p.data.campaign.done?.[20];
export const wins = (p, id) => { const m = p.data.minigames?.[id]; return typeof m === 'number' ? m : m?.wins ?? 0; };
const chapterName = n => `chapitre ${n}, ${bible.chapters[n - 1].name}`;

export const source = {
  start: () => ({ type: 'start', text: 'Dans la garde-robe dès le début' }),
  chapter: n => ({ type: 'chapter', chapter: n, text: `Terminer le ${chapterName(n)}` }),
  recruit: hero => ({ type: 'recruit', hero, text: `Recruter ${hero}` }),
  affinity: (hero, level) => ({ type: 'affinity', hero, level, text: `Affinité A${level} avec ${hero}` }),
  heroLevel: (hero, level) => ({ type: 'heroLevel', hero, level, text: `${hero} au niveau ${level}` }),
  mastery: (weapon, level) => ({ type: 'mastery', weapon, level, text: `Maîtrise ${level} : ${bible.weapons[weapon].name}` }),
  boss: id => ({ type: 'boss', boss: id, text: `Vaincre ${bible.bosses[id].name}` }),
  minigame: (id, count) => ({ type: 'minigame', minigame: id, count, text: `Gagner ${count} défi${count > 1 ? 's' : ''} : ${bible.minigames[id].name}` }),
  event: id => ({ type: 'event', event: id, text: `Vivre « ${bible.events[id].name} » avec ${bible.events[id].hero}` }),
  mission: (id, name) => ({ type: 'mission', mission: id, text: `Réussir la mission « ${name} »` }),
  festival: id => ({ type: 'festival', mission: id, text: `Festival ${FESTIVAL_NAMES[id]} : une tenue par victoire` }),
  platform: id => ({ type: 'platform', platform: id, text: `Posséder la plateforme ${bible.platforms[id].name}` }),
  research: (id, name) => ({ type: 'research', research: id, text: `Terminer la recherche « ${name} »` }),
  campaign: () => ({ type: 'campaign', text: 'Terminer la campagne' }),
  shop: (shop, cost, after) => ({ type: 'shop', shop, cost, ...(after && { after }), text: after === 'campaign' ? 'En boutique après la campagne' : 'En boutique' }),
  chest: () => ({ type: 'chest', text: 'Coffre de garde-robe trouvé en combat' })
};
export function met(p, s) {
  const d = p.data;
  switch (s.type) {
    case 'start': return true;
    case 'chapter': return !!d.campaign.done?.[s.chapter];
    case 'recruit': return !!d.heroes[s.hero]?.unlocked;
    case 'affinity': return p.affinityLevel(s.hero) >= s.level;
    case 'heroLevel': return (d.heroes[s.hero]?.level ?? 1) >= s.level;
    case 'mastery': return (d.weapons[s.weapon]?.level ?? 0) >= s.level;
    case 'boss': return (d.codex.bosses?.[s.boss] ?? 0) > 0;
    case 'minigame': return wins(p, s.minigame) >= s.count;
    case 'event': return Object.values(d.heroes).some(h => h.events?.[s.event]);
    case 'mission': return !!d.campaign.missions?.[s.mission];
    case 'platform': return d.platforms.includes(s.platform);
    case 'research': return !!d.research[s.research]?.done;
    case 'campaign': return campaignDone(p);
    default: return false; // boutique et coffres : rien d'automatique
  }
}

// --- Tenues ------------------------------------------------------------------------------------
// Chaque boss a sa tenue, remise à la première victoire. « Warden Black » n'est pas dans le registre : Black Ops (C233) en tient lieu, la livrée garde le nom.
export const BOSS_COSTUMES = { B001: 'C233', B002: 'C128', B003: 'C234', B004: 'C106', B005: 'C103', B006: 'C231', B007: 'C238', B008: 'C239', B009: 'C115', B010: 'C130', B011: 'C127', B012: 'C243', B013: 'C107', B014: 'C237', B015: 'C112', B016: 'C104', B017: 'C226', B018: 'C114', B019: 'C111', B020: 'C229', B021: 'C240', B022: 'C241', B023: 'C232', B024: 'C244', B025: 'C236', B026: 'C235', B027: 'C126', B028: 'C242', B029: 'C108', B030: 'C245' };
const COUPONS = [750, 1500, 5000], coupon = n => ({ R07: COUPONS[n] });
const PRESTIGE = /Empress|Queen|Goddess|Prestige|Luxury|Royal|Duchess|Elite|Omega/;
const grade = c => (PRESTIGE.test(c.name) ? 2 : Number(c.id.slice(1)) % 2);
// Une règle par collection, conforme à la colonne « Source principale » de la page 10. i = rang parmi les tenues restantes.
// Festival : une tenue de la collection à chaque victoire (festivalReward), donc jamais remise d'office.
const FEST = { C151: 'FEST02', C152: 'FEST04', C153: 'FEST01', C154: 'FEST01', C155: 'FEST01', C156: 'FEST02', C157: 'FEST01', C158: 'FEST03', C159: 'FEST02', C160: 'FEST03', C286: 'FEST01', C288: 'FEST01', C290: 'FEST01', C297: 'FEST01', C291: 'FEST02', C294: 'FEST02', C298: 'FEST02', C287: 'FEST03', C296: 'FEST03', C299: 'FEST03', C293: 'FEST04', C300: 'FEST04' };
export const FESTIVAL_NAMES = { FEST01: 'Summer Paradise', FEST02: 'Halloween Nightmare', FEST03: 'Christmas Siege', FEST04: 'Valentine Apocalypse' };
const GALA = { C248: 'EVT038', C249: 'EVT058', C250: 'EVT108', C251: 'EVT168', C252: 'EVT158', C253: 'EVT178', C254: 'EVT018', C255: 'EVT198' };
const ARMORED = { C276: 'T006', C277: 'T014', C278: 'T008', C279: 'T018', C280: 'T017', C281: 'T009', C282: 'T007', C283: 'T019', C284: 'T011', C285: 'T020' };
const SALVAGE = ['MIS009', 'MIS014', 'MIS016', 'MIS021', 'MIS029', 'MIS030', 'MIS037', 'MIS042'], MEDICAL = ['MIS004', 'MIS005', 'MIS006', 'MIS034', 'MIS053', 'MIS035', 'MIS031', 'MIS026'];
const RULES = {
  'Military Classic': (c, i) => source.chapter(1 + Math.floor(i * 1.5)),
  'Military Pin-up': c => source.shop('rose', coupon(grade(c))),
  'Special Forces': (c, i) => source.mastery('W0' + String(1 + i * 4).padStart(2, '0'), 10),
  'Wasteland Survivor': (c, i) => (i < SALVAGE.length ? source.mission(SALVAGE[i], missionName(SALVAGE[i])) : source.shop('dimitri', { R02: grade(c) === 2 ? 900 : 350 })),
  'Cyber Dolls': (c, i) => (i % 4 ? source.shop('elena', coupon(grade(c)), 'act3') : source.chapter(9 + (i / 4) % 4)),
  'Gothic Nightmare': c => source.boss(bossOf[c.id]),
  'Punk Apocalypse': (c, i) => (bossOf[c.id] ? source.boss(bossOf[c.id]) : source.heroLevel({ C117: 'Nyx', C121: 'Morgan', C123: 'Roxanne' }[c.id] ?? ['Nyx', 'Morgan', 'Roxanne'][i % 3], { C117: 10, C121: 10, C123: 10 }[c.id] ?? 20)),
  'Bikini Squad': (c, i) => (i < 6 ? source.minigame('MG01', i + 1) : source.shop('rose', coupon(grade(c)))),
  Monokini: c => source.festival(FEST[c.id]),
  'Glamour Lingerie': c => source.shop('rose', coupon(grade(c))),
  'Bunny Squadron': (c, i) => (i % 3 ? source.shop('mia', { R06: [90, 150, 300][grade(c)] }) : source.minigame(i % 2 ? 'MG07' : 'MG12', 1 + Math.floor(i / 3))),
  'Combat Maid': (c, i) => (i % 2 ? source.shop('mia', { R06: [90, 150, 300][grade(c)] }) : source.minigame('MG11', 1 + i / 2)),
  'Medical Glamour': (c, i) => source.mission(MEDICAL[i], missionName(MEDICAL[i])),
  Bodysuit: c => source.boss(bossOf[c.id]),
  'Evening Elegance': c => source.event(GALA[c.id]),
  'Fitness Girls': (c, i) => source.minigame(i % 2 ? 'MG01' : 'MG08', 1 + i),
  Nightwear: (c, i) => source.affinity(['Ashley', 'Raven', 'Freya', 'Luna', 'Elena', 'Akira', 'Victoria'][i % 7], 3),
  'Powered Armor': c => source.platform(ARMORED[c.id]),
  Seasonal: c => source.festival(FEST[c.id])
};
const bossOf = Object.fromEntries(Object.entries(BOSS_COSTUMES).map(([b, c]) => [c, b]));
const missionName = id => MISSIONS.find(m => m.id === id).name;
let costumeSources = null;
function buildCostumes() {
  const out = {}, START = ['C001', 'C002', 'C101', 'C186'];
  for (const id of START) out[id] = [source.start()];
  for (const h of heroes) { const [std, , , casual, prestige] = h.outfits.map(n => costumeByName[n]); out[std] ??= [source.recruit(h.name)]; out[casual] ??= [source.affinity(h.name, 2)]; out[prestige] ??= [source.affinity(h.name, 5)]; }
  const rank = {};
  for (const c of costumes) { if (out[c.id]) { if (c.collection === 'Seasonal' && FEST[c.id]) out[c.id].push(RULES.Seasonal(c)); continue; } const i = rank[c.collection] = (rank[c.collection] ?? -1) + 1; out[c.id] = [RULES[c.collection](c, i)]; }
  // Rattrapage : une fois la campagne finie, Rose retrouve n'importe quelle tenue.
  for (const c of costumes) { if (!START.includes(c.id) && !out[c.id].some(s => s.type === 'shop')) out[c.id].push(source.shop('rose', coupon(Math.max(1, grade(c))), 'campaign')); out[c.id].push(source.chest()); }
  return out;
}

// --- Armes, plateformes, super-armes, blindages, coiffures -----------------------------------------
export const isOmega = id => id === 'W060' || id === 'T020' || (/Omega/.test(bible.weapons[id]?.name ?? '') && id[0] === 'W');
export const weaponTier = id => { const p = bible.weapons[id].power; return isOmega(id) || p >= 95 ? 3 : p >= 85 ? 2 : p >= 70 ? 1 : 0; };
export const WEAPON_PRICES = [1500, 4000, 8000, 15000], PLATFORM_PRICES = [5000, 12000, 25000];
const HEAVY = { T002: 1, T005: 1, T006: 1, T007: 1, T008: 1, T009: 1, T011: 2, T017: 2, T018: 2, T019: 2, T020: 2 };
// Super-armes : un chapitre ou une recherche les remet, le laboratoire les vend ensuite.
const SUPERS = { SW01: [source.start()], SW02: [source.chapter(4)], SW03: [source.chapter(18), source.research('RS30', 'Hibernation')], SW04: [source.chapter(11), source.research('RS40', 'Fenêtre orbitale')], SW05: [source.chapter(10)], SW06: [source.boss('B028')], SW07: [source.chapter(12)], SW08: [source.chapter(13)], SW09: [source.chapter(15)], SW10: [source.campaign()] };
const ARMOR_PRICES = { ARM03: 3000, ARM04: 3500, ARM05: 3500, ARM06: 4000, ARM07: 5000, ARM08: 8000, ARM09: 9000, ARM10: 18000 };
const hairTier = n => (n <= 20 ? 300 : n <= 60 ? 600 : n <= 75 ? 900 : 1500);
export const SECRET_WEAPONS = [
  { id: 'S001', name: 'Kawaii Hammer', base: 'W027', text: 'Un marteau de fête foraine, il couine à l’impact.', hint: 'La trente et unième mascotte cache quelque chose.', test: p => p.affinityLevel('Ashley') >= 3 && wins(p, 'MG12') >= 3 },
  { id: 'S002', name: 'Bubble Blaster', base: 'W041', text: 'Un canon à bulles de piscine, étonnamment vexant pour un Brute.', hint: 'Traversez les eaux sans perdre un seul générateur.', test: (p, g) => g?.phase === 'victory' && g.config.map === 'M009' && g.gens.length > 0 && g.gens.every(o => o.hp > 0) },
  { id: 'S003', name: 'Idol Bass', base: 'W055', text: 'La basse d’un concert qui n’a jamais eu lieu.', hint: 'Une idole et une métalleuse doivent d’abord s’entendre.', test: p => p.affinityLevel('Luna') >= 3 && p.affinityLevel('Roxanne') >= 3 },
  { id: 'S004', name: 'Duck Launcher', base: 'W033', text: 'Il lance des canards de bain. Personne ne sait qui l’a commandé.', hint: 'Au port, enchaînez cent éliminations sans souffler.', test: (p, g) => g?.config.map === 'M014' && g.stats.bestCombo >= 100 }
];

let cache = null;
// CATALOG[kind][id] = { id, name, kind, sources, price (premier prix en boutique, ou null), requires }
export function catalog() {
  if (cache) return cache; costumeSources = buildCostumes(); const entry = (kind, id, name, sources, more) => ({ kind, id, name, sources, price: sources.find(s => s.type === 'shop')?.cost ?? null, ...more });
  const own = (list, f) => Object.fromEntries(list.map(o => [o.id, f(o)])), vals = Object.values;
  return cache = {
    weapons: own(vals(bible.weapons), w => entry('weapons', w.id, w.name, w.alt ? [source.mission(w.mission, missionName(w.mission)), source.affinity(w.hero, w.affinity)] : ['W001', 'W009', 'W017'].includes(w.id) ? [source.start()] : [source.shop('vincent', { R01: WEAPON_PRICES[weaponTier(w.id)] }, isOmega(w.id) ? 'campaign' : undefined)], { family: w.family, ...(w.alt && { alt: true, base: w.base, hero: w.hero }) })),
    platforms: own(vals(bible.platforms), t => entry('platforms', t.id, t.name, ['T001', 'T002'].includes(t.id) ? [source.start()] : [source.shop('bruno', { R01: PLATFORM_PRICES[HEAVY[t.id] ?? 0] }, t.id === 'T020' ? 'campaign' : undefined)])),
    supers: own(vals(bible.supers), s => entry('supers', s.id, s.name, s.id === 'SW01' || s.id === 'SW10' ? SUPERS[s.id] : [...SUPERS[s.id], source.shop('weiss', { R01: 20000, R03: 300 })])),
    armors: own(vals(bible.armors), a => entry('armors', a.id, a.name, ARMOR_PRICES[a.id] ? [source.shop('grant', { R01: ARMOR_PRICES[a.id], R02: Math.round(ARMOR_PRICES[a.id] / 40) }, a.id === 'ARM10' ? 'campaign' : undefined)] : [source.start()])),
    costumes: own(costumes, c => entry('costumes', c.id, c.name, costumeSources[c.id], { collection: c.collection })),
    hair: own(vals(bible.hair), h => { const n = Number(h.id.slice(2)); return entry('hair', h.id, h.name, [source.shop('hana', { R07: hairTier(n) }, n === 80 ? 'campaign' : undefined)]); })
  };
}
export const entryOf = (kind, id) => catalog()[kind]?.[id] ?? null;
export const sourcesOf = (kind, id) => entryOf(kind, id)?.sources ?? [];
// Objets dont une condition vient d'être remplie et que le profil n'a pas encore.
export function claimable(p) { const list = []; for (const kind of ['costumes', 'supers', 'weapons']) for (const e of Object.values(catalog()[kind])) if (!p.has(kind, e.id) && (kind !== 'weapons' || e.alt)) { const s = e.sources.find(o => met(p, o)); if (s) list.push({ kind, id: e.id, name: e.name, reason: s.text }); } return list; }
