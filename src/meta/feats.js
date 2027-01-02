// Exploits qui remettent les quarante skins d'arme et les vingt tenues Legends. Pages 05 et 10 de la bible ; décisions D142 et D143.
// Jamais de monnaie, jamais de coffre. Une condition donne { value, goal } : l'écran peut montrer l'avancée.
// Les skins gagnés sont dans profile.data.skins et se portent dans le champ « paint » d'une arme ; les Legends sont dans profile.data.legends et se portent dans le champ « costume » de leur héroïne.
import { bible } from '../sim/core.js';
import { campaignDone, wins } from './catalog.js';

const size = o => Object.keys(o ?? {}).length, CRISES = ['I', 'II', 'III', 'IV'];
// Une victoire laisse toujours un temps au tableau des records : « MODE005:II:grand:temps », « CHAPITRE:4:III:temps », suivi de « :aide » en partie aidée.
const victories = p => Object.keys(p.data.records).map(k => /^(?:(MODE\d+)|CHAPITRE:\d+):(IV|I{1,3})(:grand)?:temps(?::aide)?$/.exec(k)).filter(Boolean).map(([, mode, crisis, grand]) => ({ mode, crisis: CRISES.indexOf(crisis), grand: !!grand }));
const best = (p, key) => Math.max(0, ...Object.entries(p.data.records).filter(([k]) => k === key || k.startsWith(key + ':')).map(([, r]) => r?.value ?? 0));
const some = b => ({ value: +!!b, goal: 1 });

// Verbe de la condition → [motif lu dans la bible, mesure].
const RULES = [
  [/^Vaincre (\d+) boss différents$/, (p, n) => ({ value: size(p.data.codex.bosses), goal: +n })],
  [/^Gagner en Crise (IV|I+)$/, (p, c) => some(victories(p).some(v => v.crisis >= CRISES.indexOf(c)))],
  [/^Gagner un Grand Siège$/, p => some(victories(p).some(v => v.grand))],
  [/^Terminer le chapitre (\d+)$/, (p, n) => some(p.data.campaign.done?.[n])],
  [/^Terminer la campagne$/, p => some(campaignDone(p))],
  [/^Maîtrise (\d+) de (W\d+)$/, (p, n, w) => ({ value: p.data.weapons[w]?.level ?? p.data.mastery[w]?.level ?? 0, goal: +n })],
  [/^Gagner (\d+) défis de mini-jeu$/, (p, n) => ({ value: Object.keys(bible.minigames).reduce((t, id) => t + wins(p, id), 0), goal: +n })],
  [/^Gagner un défi dans chacun des (\d+) mini-jeux$/, (p, n) => ({ value: Object.keys(bible.minigames).filter(id => wins(p, id) > 0).length, goal: +n })],
  [/^Affinité A(\d) avec (\d+) héroïnes?$/, (p, l, n) => ({ value: Object.keys(p.data.heroes).filter(h => p.affinityLevel(h) >= l).length, goal: +n })],
  [/^Combo de (\d+)$/, (p, n) => ({ value: best(p, 'combo'), goal: +n })],
  [/^Score de (\d+)$/, (p, n) => ({ value: Math.max(0, ...Object.values(p.data.records).map(r => r?.score ?? 0)), goal: +n })],
  [/^([\d ]+) éliminations$/, (p, n) => ({ value: p.data.stats.kills, goal: +n.replace(/ /g, '') })],
  [/^Réunir (\d+) archives$/, (p, n) => ({ value: p.data.campaign.archives.length, goal: +n })],
  [/^Abattre (\d+) espèces$/, (p, n) => ({ value: size(p.data.codex.infected), goal: +n })],
  [/^Gagner un (.+)$/, (p, name) => { const m = Object.values(bible.modes).find(m => m.name === name); if (!m) throw new Error(`Mode inconnu : ${name}`); return some(victories(p).some(v => v.mode === m.id)); }]
];
function ruleOf(text) { for (const [re, run] of RULES) { const m = re.exec(text); if (m) return p => run(p, ...m.slice(1)); } throw new Error(`Condition inconnue : ${text}`); }
export const LEGEND_LEVEL = 20;
const legend = l => p => { const h = p.data.heroes[l.hero], beaten = !!h?.bosses?.[l.boss], level = Math.min(LEGEND_LEVEL, h?.level ?? 0); return { value: level + (beaten ? 1 : 0), goal: LEGEND_LEVEL + 1, level, beaten }; };

// FEATS[id] = { id, kind: 'skins' | 'legends', name, text, progress(profile) → { value, goal } }
export const FEATS = Object.fromEntries([
  ...Object.values(bible.skins).map(s => ({ id: s.id, kind: 'skins', name: s.name, text: s.feat, progress: ruleOf(s.feat) })),
  ...Object.values(bible.legends).map(l => ({ id: l.id, kind: 'legends', name: l.name, hero: l.hero, boss: l.boss, text: `${l.hero} au niveau ${LEGEND_LEVEL}, et ${bible.bosses[l.boss].name} vaincu avec elle`, progress: legend(l) }))
].map(f => [f.id, f]));
export const featDone = (p, id) => { const { value, goal } = FEATS[id].progress(p); return value >= goal; };
// Exploits remplis et pas encore remis.
export const dueFeats = p => Object.values(FEATS).filter(f => !p.has(f.kind, f.id) && featDone(p, f.id)).map(f => ({ kind: f.kind, id: f.id, name: f.name, reason: f.text }));
// Ce que montre l'écran : tout le registre, avec l'avancée.
export const featsOf = (p, kind) => Object.values(FEATS).filter(f => !kind || f.kind === kind).map(({ progress, ...f }) => ({ ...f, owned: p.has(f.kind, f.id), ...progress(p) }));
// Un skin gagné va sur toute arme du catalogue, sauf W060 ; une tenue Legends ne va qu'à son héroïne.
export const wearsSkin = (p, weapon, id) => !!bible.skins[id] && p.has('skins', id) && !!bible.weapons[weapon] && weapon !== 'W060';
export const wearsLegend = (p, hero, id) => bible.legends[id]?.hero === hero && p.has('legends', id);
