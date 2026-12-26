// Défi du jour et défi de la semaine : tout découle de config.date (« AAAA-MM-JJ »), fournie par l'interface. Sans date, la graine de la partie sert.
import { bible, data, rng } from '../core.js';
import { WORLD } from './sieges.js';
import { DUOS } from '../duos.js';
import { hash, pick, shuffle, swap } from './tools.js';

// Numéro du jour depuis le 1er janvier 1970, sans horloge.
export function dayNumber(date) { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(date ?? ''); if (!m) return null; let [y, mo, d] = m.slice(1).map(Number); y -= mo <= 2 ? 1 : 0; const era = Math.floor(y / 400), yoe = y - era * 400, doy = Math.floor((153 * (mo + (mo > 2 ? -3 : 9)) + 2) / 5) + d - 1; return era * 146097 + yoe * 365 + Math.floor(yoe / 4) - Math.floor(yoe / 100) + doy - 719468; }
export const dailySeed = date => { const n = dayNumber(date); return n === null ? null : hash('jour ' + n) & 0xffffff; };
export const weeklySeed = date => { const n = dayNumber(date); return n === null ? null : hash('semaine ' + Math.floor((n + 3) / 7)) & 0xffffff; }; // semaines du lundi

// Contraintes du jour : { id, name, text, rules?, effect?, start? }.
export const TWISTS = [
  { id: 'brume', name: 'Brume tenace', text: 'Visibilité de 20 m toute la partie', rules: { sight: 20 } }, { id: 'meute', name: 'La meute', text: 'Un tiers de la horde court', start: s => { if (s.day > 1) swap(s, 0.33, ['Z002'], { pack: 5 }); } },
  { id: 'penurie', name: 'Pénurie', text: 'Tout coûte 15 % de plus', effect: { stats: { shopPrice: 0.15, repairPrice: 0.15 } } }, { id: 'canicule', name: 'Canicule', text: 'L’arme refroidit 20 % moins vite', effect: { stats: { cooling: -0.2 } } },
  { id: 'verre', name: 'Réseau de verre', text: 'Générateurs plus fragiles, charge +15 %', effect: { stats: { genDamage: 0.25, charge: 0.15 } } }, { id: 'prime', name: 'Chasse aux primes', text: 'Crédits +25 %, menace +10 %', rules: { threat: data.threat.map(t => Math.round(t * 1.1)) }, effect: { stats: { credits: 0.25 } } },
  { id: 'viseur', name: 'Œil de lynx', text: 'Tête +40 %, corps −10 %', effect: { stats: { damage: (s, c) => (c?.zone === 'head' ? 0.4 : -0.1) } } }, { id: 'rail', name: 'Rail graissé', text: 'Rail plus rapide, freinage plus long', effect: { stats: { railSpeed: 0.35, railBrake: -0.45 } } }
];
// Objectifs hebdomadaires : value(s) est comparée à goal ; final : jugé à la fin seulement ; lost(s) : déjà hors d'atteinte.
const intact = s => s.gens.filter(g => g.hp >= g.max * 0.75).length;
export const OBJECTIVES = [
  { id: 'kills', text: 'Éliminer 600 infectés', goal: 600, value: s => s.stats.kills }, { id: 'heads', text: '250 tirs à la tête', goal: 250, value: s => s.stats.heads }, { id: 'combo', text: 'Un combo de 60', goal: 60, value: s => s.stats.bestCombo }, { id: 'limbs', text: 'Arracher 80 membres', goal: 80, value: s => s.stats.limbs },
  { id: 'network', text: 'Finir avec cinq générateurs aux trois quarts', goal: 5, value: intact, final: true }, { id: 'early', text: 'Gagner avant le jour 10', goal: 1, value: s => +(s.phase === 'victory' && s.day < 10), final: true, lost: s => s.day >= 10 }, { id: 'accuracy', text: '60 % de précision', goal: 60, unit: '%', value: s => Math.floor(s.stats.hits / Math.max(1, s.stats.shots) * 100), final: true },
  { id: 'boss', text: 'Abattre le boss en 120 s', goal: 1, value: s => +(s.phase === 'victory' && s.bossTime <= 120), final: true, lost: s => s.phase === 'boss' && s.bossTime > 120 }, { id: 'thrift', text: 'Garder 800 crédits à la fin', goal: 800, value: s => s.credits, final: true }, { id: 'lossless', text: 'Ne perdre aucun générateur avant l’assaut', goal: 1, value: s => +!(s.weekly?.lost > 0), final: true, lost: s => s.weekly?.lost > 0 }
];
// Tout ce qu'une joueuse apporterait d'à elle : la boutique (niveau, famille favorite, armes Omega), l'arsenal, les réglages d'équipement. Le même départ pour toutes, boutique au milieu de l'échelle.
const FAIR = { shopLevel: 5, favorite: null, campaignDone: false, support: null, superVariant: null, profile: null, secondWeapon: null, secondEvolution: null };
// La partenaire se tire à part, parmi celles qui ont un duo avec la pilote : le reste du tirage d'une date ne bouge pas.
const mate = (hero, seed) => { const all = Object.values(DUOS).filter(d => d.pair.includes(hero)).map(d => d.pair.find(n => n !== hero)); return all.length ? pick(all, rng(seed ^ 0x6d617465)()) : null; };
const arrange = (c, seed, salt) => { const r = rng(seed ^ salt); Object.assign(c, { seed, crisis: 'I', hero: pick(Object.values(bible.heroes), r()).name, weapon: pick(['W001', 'W009', 'W017', 'W003', 'W005', 'W007', 'W010', 'W048', 'W050', 'W055'], r()), evolution: null, platform: pick(['T001', 'T004', 'T008', 'T013'], r()), secondaries: [], armor: null, perks: [], superweapon: 'SW01', ...FAIR }); c.partner = mate(c.hero, seed); c.copy = c.hero === 'Aurora' ? 'Ashley' : null; delete c.arsenal; delete c.mounts; delete c.duoLocked; return r; };
// La date fixe aussi la carte et la taille, par un tirage à part : la pilote, l'arme et les contraintes d'une date restent les mêmes. Sans date, la partie garde les siennes.
const stage = (c, seed, grand) => { if (dayNumber(c.date) === null) return; const r = rng(seed ^ 0x3a9b), maps = Object.keys(bible.maps); c.map = pick(maps, r()); if (r() < grand) c.scale = 'grand'; else delete c.scale; };
const over = s => s.phase === 'victory' || s.phase === 'defeat';
// Où en est chaque objectif : 'fait', 'tient' (acquis si la partie finissait maintenant), 'cours' ou 'perdu'.
const stand = s => s.weekly.list.map(o => { const v = o.value(s), ok = v >= o.goal, end = over(s); return { id: o.id, text: o.text, value: Math.min(o.goal, v), goal: o.goal, ...(o.unit && { unit: o.unit }), done: ok && (!o.final || end), state: ok ? (o.final && !end ? 'tient' : 'fait') : end || o.lost?.(s) ? 'perdu' : 'cours' }; });
// Ce que la fiche du mode annonce avant de jouer.
export const briefing = c => ({ map: c.map, scale: c.scale ?? null, hero: c.hero, partner: c.partner, weapon: c.weapon, platform: c.platform, twists: TWISTS.filter(t => c.twists?.includes(t.id)), objectives: OBJECTIVES.filter(o => c.objectives?.includes(o.id)) });
const twistRules = list => Object.assign({}, ...list.map(t => t.rules)), apply = (s, list) => s.fx.set('twists', list.filter(t => t.effect).map(t => ({ id: t.id, ...t.effect })));
// Points : le score sur 100 compte pour cent, la horde et les journées complètent.
const points = s => Math.round((s.result?.score ?? 0) * 100 + s.stats.kills * 5 + s.stats.heads * 2 + (s.day - 1) * 150);

export const MODE009 = {
  dated: true, fixedMap: true, scored: true, options: [], prepare(c) { const r = arrange(c, dailySeed(c.date) ?? c.seed, 0x9009); stage(c, c.seed, 0.25); c.twists = shuffle(TWISTS, r).slice(0, 2).map(t => t.id); },
  rules: c => ({ ...WORLD, startCredits: data.startCredits + 300, threat: data.threat.map(t => Math.round(t * 0.72)), ...twistRules(TWISTS.filter(t => c.twists.includes(t.id))) }),
  setup(s) { s.twists = TWISTS.filter(t => s.config.twists.includes(t.id)); apply(s, s.twists); }, dayStart(s) { for (const t of s.twists) t.start?.(s); },
  objective: s => ({ text: s.phase === 'boss' ? `Abattre ${s.boss?.name ?? 'le boss'}` : `Défi du jour : ${s.twists.map(t => t.name.toLowerCase()).join(', ')}`, value: Math.floor(s.charge), goal: 100, unit: '%' }), after: s => { s.result.points = points(s); }
};
export const MODE010 = {
  dated: true, fixedMap: true, scored: true, options: [], prepare(c) { const r = arrange(c, weeklySeed(c.date) ?? c.seed, 0x1010); stage(c, c.seed, 0); c.twists = [pick(TWISTS, r()).id]; c.objectives = shuffle(OBJECTIVES, r).slice(0, 3).map(o => o.id); },
  rules: MODE009.rules, setup(s) { MODE009.setup(s); s.weekly = { lost: 0, list: OBJECTIVES.filter(o => s.config.objectives.includes(o.id)) }; }, dayStart: MODE009.dayStart, genDown(s, c) { if (s.phase === 'combat' && !c.saved) s.weekly.lost++; },
  objective(s) { const list = stand(s); return { text: 'Trois objectifs de la semaine', value: list.filter(o => o.done).length, goal: 3, list }; },
  after(s) { const done = s.weekly.list.filter(o => o.value(s) >= o.goal).map(o => o.id); s.result.objectives = done; s.result.goals = stand(s); s.result.points = points(s) + done.length * 3000; }
};
