// Campagne : chapitres, missions secondaires, choix, civils, réputation, fins. Aucune règle de combat ici ; on prépare la configuration de Siege et on lit son résultat.
import { bible, clamp } from '../sim/core.js';
import { BOSSES } from '../sim/bosses/index.js';
import { MISSIONS, FESTIVAL_MISSIONS, FACTION_MISSIONS, missionById, missionForEvent } from './missions.js';
import { missionEffect } from './missionrules.js';
import { addReputation, factionRule, partners } from './factions.js';
import { researchRule } from './research.js';
import { siegeConfig, festivalReward } from './economy.js';
import { met, sourcesOf, catalog } from './catalog.js';
import { ARCHIVES } from './archives.js';
import { storyOf } from './story.js';
import { ENDINGS } from './endings.js';
import { echoesOf, futureOf } from '../sim/modes/aftermath.js';
export { MISSIONS, FESTIVAL_MISSIONS, FACTION_MISSIONS, missionById, missionForEvent, ENDINGS, ARCHIVES };

const names = new Set(Object.values(bible.heroes).map(h => h.name));
// Stalker Prime est une variante d'élite, pas un trente et unième boss : son identifiant dépend de l'équipe des boss, on le cherche par son nom.
export const bossId = name => (Object.entries(BOSSES).find(([, b]) => b.name === name)?.[0]) ?? Object.values(bible.bosses).find(b => b.name === name)?.id ?? 'B025';
const bossHp = n => (n === 20 ? 100000 : n === 8 ? 12000 : 30000 + 3000 * (n - 1));
export const CIVILIANS = [120, 64, 210, 40, 36, 180, 300, 25, 48, 60, 90, 22, 70, 130, 240, 35, 28, 15, 12, 500];
const FACTIONS = { 1: { F04: 4 }, 2: { F07: 4 }, 3: { F04: 4, F10: 4 }, 4: { F01: 4 }, 5: { F03: 5 }, 6: { F10: 5 }, 7: { F04: 6 }, 8: { F08: 6 }, 9: { F07: 4 }, 10: { F08: 5, F02: -5 }, 11: { F07: 5 }, 12: { F07: 6, F02: -10 }, 13: { F06: 6 }, 14: { F10: 6 }, 15: { F04: 6, F05: -5 }, 16: { F07: 5 }, 17: { F05: -5 }, 18: { F08: 5 }, 19: { F02: -5 }, 20: { F01: 10, F04: 10 } };

// --- Choix de campagne ----------------------------------------------------------------------------------------
// factions : réputation. civilians : part du total du chapitre sauvée en plus. gain : ressources. Tous réversibles en rejouant le chapitre.
const O = (id, name, text, effect) => ({ id, name, text, ...effect });
export const CHOICES = [
  { id: 'mall', chapter: 3, who: 'Martha', question: 'Deux cents personnes vivent dans la galerie et refusent de partir avant l’hiver. Que fait-on ?', options: [O('stay', 'Leur laisser le chauffage', 'On branche deux générateurs et on revient chaque semaine.', { factions: { F04: 10, F10: 5 } }), O('leave', 'Les évacuer quand même', 'Plus sûr. Beaucoup ne vous le pardonneront pas tout de suite.', { factions: { F04: -5, F01: 8 }, civilians: 0.25 })] },
  { id: 'radio', chapter: 4, who: 'Victoria', question: 'Le réseau de la police peut porter une seule voix. Laquelle ?', options: [O('open', 'Une fréquence publique', 'Tout le monde écoute, y compris ceux qu’on n’aime pas.', { factions: { F04: 8, F08: 5 } }), O('closed', 'Un canal militaire', 'Discipliné, chiffré, efficace.', { factions: { F01: 5, F06: 10, F04: -4 } })] },
  { id: 'cells', chapter: 5, who: 'Raven', question: 'Des vivants tapent encore dans l’aile C. Ouvrir, c’est ouvrir aussi aux autres.', options: [O('open', 'Ouvrir les cellules', 'Trente-six détenus, dont un médecin et un incendiaire.', { factions: { F04: 6, F03: 6 }, civilians: 0.3 }), O('shut', 'Laisser fermé, passer des vivres', 'On reviendra avec plus de monde. Raven a déjà entendu cette phrase.', { factions: { F01: 5, F03: -6 }, gain: { R02: 80 } })] },
  { id: 'truth', chapter: 10, who: 'Akira', question: 'Les archives prouvent qu’Aeternum savait. On en fait quoi ?', options: [O('publish', 'Tout diffuser', 'La ville saura, noms compris. Akira aussi sera sur la liste.', { factions: { F08: 10, F04: 8, F02: -10 } }), O('trade', 'Les confier à Phoenix Research', 'Moins de colère, plus de remèdes.', { factions: { F07: 12, F02: 5 }, gain: { R04: 30 } })] },
  { id: 'steel', chapter: 13, who: 'Roxanne', question: 'Colonel Steel propose une trêve, avec ses conditions. On signe ?', options: [O('sign', 'Signer la trêve', 'Judgment reste à Elysium, l’acier circule.', { factions: { F06: 20, F03: 6 } }), O('take', 'Prendre la base', 'Plus rapide. Et ça se saura.', { factions: { F06: -15, F01: 8 }, gain: { R02: 250, R05: 20 } })] },
  { id: 'village', chapter: 15, who: 'Luna', question: 'Le village croit que ses voisins muets sont des miracles. On leur dit la vérité ?', options: [O('tell', 'Leur dire', 'Au micro, simplement. Luna veut le faire elle-même.', { factions: { F04: 8, F05: -10 }, civilians: 0.15 }), O('wait', 'Attendre qu’ils demandent', 'Father Ash vous remercie. C’est ce qui dérange.', { factions: { F05: 15, F09: 8 } })] },
  { id: 'omega', chapter: 19, who: 'Aurora', question: 'Omega propose la paix : plus un mort, plus une dispute, plus personne de seul. Il suffit d’ouvrir la porte.', options: [O('refuse', 'Refuser', 'On préfère se disputer.', { factions: { F01: 10, F09: -20 } }), O('accept', 'Accepter', 'Aurora n’a rien dit. Elle vous regarde.', { factions: { F09: 40, F05: 20, F01: -10 } })] }
];
export const choiceById = Object.fromEntries(CHOICES.map(c => [c.id, c]));
function applyChoice(profile, c, option, sign) {
  const o = c.options.find(x => x.id === option), v = profile.data.campaign.civilians; if (!o) return [];
  // La réputation est bornée à ±100 : on retient ce que le choix a vraiment changé, pour rendre exactement cela s'il change.
  const d = profile.data.campaign, moved = d.moved && typeof d.moved === 'object' ? d.moved : (d.moved = {}), was = moved[c.id], out = Object.entries(o.factions ?? {}).map(([f, n]) => addReputation(profile, f, sign > 0 ? n : -(Math.abs(was?.[f]) <= Math.abs(n) ? was[f] : n)));
  if (sign > 0) moved[c.id] = Object.fromEntries(out.map(r => [r.id, r.points])); else delete moved[c.id];
  if (o.civilians) { const b = v.by[c.chapter]; if (b) b.bonus = sign > 0 ? Math.round(b.total * o.civilians) : 0; recount(profile); } if (o.gain && sign > 0) profile.grant(o.gain); return out;
}
// Prend ou change une décision. Une même décision ne rapporte ses ressources qu'une fois.
export function choose(profile, id, option) {
  const c = choiceById[id], d = profile.data.campaign; if (!c?.options.some(o => o.id === option) || !(d.done[c.chapter] || d.chapter >= c.chapter)) return null; const old = d.choices[id]; if (old === option) return { id, option, factions: [] };
  if (old) applyChoice(profile, c, old, -1); const paid = d.paid ??= {}, o = c.options.find(x => x.id === option), factions = applyChoice(profile, paid[id] ? { ...c, options: [{ ...o, gain: null }] } : c, option, 1);
  d.choices[id] = option; paid[id] = true; profile.save(); return { id, option, name: o.name, text: o.text, factions };
}

// --- Chapitres --------------------------------------------------------------------------------------------------
const recount = profile => { const v = profile.data.campaign.civilians; v.saved = 0; v.total = 0; let extra = 0; for (const [k, b] of Object.entries(v.by)) { if (k.startsWith('MIS')) { extra += b.saved; continue; } v.saved += Math.min(b.total, b.saved + (b.bonus ?? 0)); v.total += b.total; } v.saved = Math.min(v.total, v.saved + extra); };
export const civilianShare = profile => { const v = profile.data.campaign.civilians; return v.total ? v.saved / v.total : 0; };
export function chapters(profile) {
  const c = profile.data.campaign;
  return bible.chapters.map(ch => { const done = c.done[ch.number] ?? null; return { ...ch, recruits: ch.recruits.filter(r => names.has(r)), bossId: bossId(ch.boss), state: done ? 'done' : ch.number === 1 || c.done[ch.number - 1] ? 'open' : 'locked', result: done, civilians: c.civilians.by[ch.number] ?? { saved: 0, total: CIVILIANS[ch.number - 1] }, choice: CHOICES.find(o => o.chapter === ch.number) ?? null, echoes: echoesOf(c.choices, ch.number), missions: missionsOf(profile, ch.map), archives: ARCHIVES.filter(a => a.map === ch.map && c.archives.includes(a.id)).length }; });
}
// Configuration de Siege d'un chapitre, ou null s'il est encore fermé. more : { hero, weapon, platform, ... } choisis par le joueur.
export function chapterConfig(profile, n, crisis = '0', more = {}) {
  const ch = chapters(profile)[n - 1]; if (!ch || ch.state === 'locked') return null; const gone = absent(profile, n), free = Object.keys(profile.data.heroes).filter(h => profile.has('heroes', h) && h !== gone);
  const slow = Object.entries(profile.data.records).filter(([k]) => k.startsWith('lent:')).sort((a, b) => b[1].value - a[1].value).map(([k]) => k.slice(5));
  const config = { mode: 'MODE002', chapter: n, map: ch.map, boss: ch.bossId, bossHp: bossHp(n), crisis, choices: { ...profile.data.campaign.choices }, civilians: CIVILIANS[n - 1], absent: gone, ...(n === 20 && { superweapon: 'SW10', slowBosses: slow }), ...more };
  if (!free.includes(config.hero)) config.hero = free[0]; if (config.partner === gone) config.partner = null; return siegeConfig(profile, config);
}
// Chapitre 19 : la pilote à la plus faible affinité part seule. À égalité, la dernière arrivée. Elle revient dès qu'on a vécu un de ses événements.
export function depart(profile) {
  const c = profile.data.campaign; if (c.away) return c.away; const order = Object.values(bible.heroes).map(h => h.name), there = order.filter(h => profile.has('heroes', h)); if (there.length < 3) return null;
  const name = there.reduce((a, b) => (profile.data.heroes[b].affinity <= profile.data.heroes[a].affinity ? b : a)); c.away = { name }; profile.save(); return c.away;
}
export function away(profile) { const a = profile.data.campaign.away; return a ? { name: a.name, back: Object.values(profile.data.heroes[a.name].events).some(Boolean) } : null; }
// Pilote indisponible pour un chapitre donné : toujours au 19, au 20 seulement si elle n'est pas revenue.
export function absent(profile, n) { if (n < 19) return null; if (n === 19) depart(profile); const a = away(profile); return a && (n === 19 || !a.back) ? a.name : null; }

const give = (profile, map, n) => { const own = profile.data.campaign.archives, list = ARCHIVES.filter(a => a.map === map && !own.includes(a.id)).slice(0, n); own.push(...list.map(a => a.id)); return list; };
// Enregistre un chapitre gagné. À appeler après profile.finish(game) ; settle() fait les deux.
export function completeChapter(profile, game) {
  const n = game.config.chapter, ch = bible.chapters[n - 1], out = { chapter: n, won: game.phase === 'victory', recruits: [], unlocks: [], archives: [], scenes: storyOf(n, profile), choices: [], factions: [], civilians: null, away: null, ending: null }; if (!ch || !out.won) return out;
  const c = profile.data.campaign, first = !c.done[n], bill = profile.finish(game), old = c.done[n]; c.done[n] = { score: Math.max(old?.score ?? 0, bill.score), rank: bill.score >= (old?.score ?? 0) ? bill.rank : old.rank, crisis: old && old.crisis > game.crisis ? old.crisis : game.crisis, times: (old?.times ?? 0) + 1 }; c.chapter = Math.min(20, Math.max(c.chapter, n + 1));
  // Civils : le mode peut compter lui-même (game.civilians) ; sinon l'état du réseau en décide. Un nouvel essai garde le meilleur résultat.
  const total = CIVILIANS[n - 1], network = game.gens.length ? game.gens.reduce((s, g) => s + clamp(g.hp / g.max, 0, 1), 0) / game.gens.length : 0.5, share = clamp((game.civilians?.total > 0 ? game.civilians.saved / game.civilians.total : 0.35 + 0.75 * network) + factionRule(profile, 'civilians') + researchRule(profile, 'civilians'), 0, 1);
  const b = c.civilians.by[n] ??= { saved: 0, total, bonus: 0 }; b.saved = Math.max(b.saved, Math.round(total * share)); const pick = CHOICES.find(o => o.chapter === n); if (pick && c.choices[pick.id]) b.bonus = Math.round(total * (pick.options.find(o => o.id === c.choices[pick.id])?.civilians ?? 0)); recount(profile); out.civilians = { ...b };
  if (first) {
    for (const h of ch.recruits) if (names.has(h) && profile.unlock('heroes', h)) out.recruits.push(h);
    for (const [f, v] of Object.entries(FACTIONS[n])) out.factions.push(addReputation(profile, f, v)); out.archives.push(...give(profile, ch.map, 2 + factionRule(profile, 'archives')));
  } else out.archives.push(...give(profile, ch.map, 1));
  // Un mode peut avoir posé la question en pleine partie : game.choices = { cells: 'open' }.
  for (const [id, option] of Object.entries(game.choices ?? {})) { const r = choose(profile, id, option); if (r) out.factions.push(...r.factions); }
  out.choices = CHOICES.filter(o => o.chapter === n && !c.choices[o.id]); if (n === 18) out.away = depart(profile); if (n === 20) out.ending = seeEnding(profile, resolveEnding(profile).id);
  out.unlocks = profile.collect(game); profile.save(); return out;
}

// --- Missions ------------------------------------------------------------------------------------------------------
export function missionsOf(profile, map) { return MISSIONS.filter(m => !map || m.map === map).map(m => ({ ...m, state: profile.data.campaign.missions[m.id] ? 'done' : !profile.data.campaign.done[m.chapter] ? 'locked' : m.hero && !profile.has('heroes', m.hero) ? 'locked' : 'open' })); }
// Mission d'une faction : ouverte dès le palier allié, une fois sa carte libérée. why dit ce qui manque : 'palier' ou 'chapitre'.
export function factionMission(profile, faction) { const m = FACTION_MISSIONS.find(o => o.faction === faction); if (!m) return null; const why = (profile.data.factions[faction] ?? 0) < 50 ? 'palier' : !profile.data.campaign.done[m.chapter] ? 'chapitre' : null; return { ...m, state: why ? 'locked' : profile.data.campaign.missions[m.id] ? 'done' : 'open', why }; }
// Un seul jour pour s'équiper avant ces trois boss : PV propres à la mission et dégâts reçus réduits pendant le duel seulement. La mécanique du boss ne change pas.
const DUELS = { B017: { hp: 9500, armor: 0.75 }, B025: { hp: 12500, armor: 0.4 }, B018: { hp: 16000, armor: 0.4 } };
const duelEffect = m => { const d = DUELS[m.rule.boss]; return d ? [{ id: m.id + '-duel', stats: { pilotDamage: s => (s.phase === 'boss' ? -d.armor : 0) }, on: { setup(s) { s.rules.bossHp = d.hp; } } }] : []; };
// Crossed Rails se joue sur la forteresse, dont les trois batteries tirent sur la pilote. La Brotherhood tient les deux de devant : elles servent avec vous dès l'aube, celle du fond reste ennemie.
const ALLIED = { MIS039: [0, 1] };
const alliedEffect = m => (m.id in ALLIED ? [{ id: m.id + '-allie', on: { dayStart(s) { for (const i of ALLIED[m.id]) { const b = s.site?.batteries?.[i]; if (!b) continue; Object.assign(b, { state: 'hacked', aim: null }); s.props = s.props.filter(p => p.id !== 'hack' + i); } } } }] : []);
// Effets permanents d'une mission : sa règle, son duel, son allié. Le jeu les recrée à chaque reprise, le journal ne gardant que des valeurs simples.
export const missionPerks = m => [missionEffect(m), ...duelEffect(m), ...alliedEffect(m)];
// Configuration de Siege d'une mission. Sans profil, la mission se joue avec l'équipement de base.
export function missionConfig(id, profile = null, crisis = '0', more = {}) {
  const m = missionById(id); if (!m) return null; const config = { mode: 'MODE001', map: m.map, crisis, mission: { id: m.id, name: m.name, type: m.type, goal: m.goal }, ...(m.rule.boss && { boss: m.rule.boss }), ...more, perks: [...missionPerks(m), ...(more.perks ?? [])] };
  if (m.hero && (!profile || profile.has('heroes', m.hero))) { if (m.type === 'Personnelles' || !config.hero) config.hero = m.hero; } return profile ? siegeConfig(profile, config) : config;
}
export function completeMission(profile, game) {
  const m = missionById(game.config.mission?.id), out = { mission: m, won: game.phase === 'victory', first: false, reward: {}, archives: [], factions: [], unlocks: [], loot: [] }; if (!m || !out.won) return out;
  const c = profile.data.campaign, first = out.first = !c.missions[m.id]; c.missions[m.id] = (c.missions[m.id] ?? 0) + 1;
  out.reward = Object.fromEntries(Object.entries(m.reward).map(([k, v]) => [k, first ? v : k === 'R08' ? 0 : Math.round(v * 0.4)])); profile.grant(out.reward);
  if (m.festival) out.loot.push(festivalReward(profile, m.id)); else if (first) { out.factions.push(addReputation(profile, m.faction, 10)); out.archives = give(profile, m.map, 1); }
  // Les personnes ramenées comblent les pertes des chapitres, sans jamais alourdir le total.
  if (game.civilians?.saved && !m.festival) { const b = c.civilians.by[m.id] ??= { saved: 0, total: 0 }; b.saved = Math.max(b.saved, game.civilians.saved); recount(profile); }
  out.unlocks = profile.collect(game); profile.save(); return out;
}
// Bilan complet d'une partie, quel que soit son mode : { ...finish, chapter?, mission?, archives }.
export function settle(profile, game) {
  const out = { ...profile.finish(game) }; if (game.config.chapter) out.chapter = completeChapter(profile, game); else if (game.config.mission) out.mission = completeMission(profile, game);
  // Toute autre victoire sur une carte retrouve une archive de plus.
  else if (game.phase === 'victory' && !['MODE008', 'MODE019'].includes(game.config.mode)) { out.archives = give(profile, game.config.map, 1); profile.save(); }
  out.archives ??= (out.chapter ?? out.mission)?.archives ?? []; return out;
}

// --- Fins -------------------------------------------------------------------------------------------------------------
const CONDITIONS = {
  omega: p => p.data.campaign.choices.omega === 'accept' && ['B018', 'B017', 'B025'].every(b => p.data.codex.bosses[b] > 0), elysium: p => partners(p) >= 3,
  genesis: p => p.data.campaign.archives.length >= 60 && !!p.data.heroes.Iris.events.EVT160, humanity: p => civilianShare(p) >= 0.8, lasthope: () => true
};
export const endingReady = (profile, id) => CONDITIONS[id](profile);
// Première condition remplie, dans l'ordre de priorité.
export function resolveEnding(profile) { return tell(profile, ENDINGS.find(e => CONDITIONS[e.id](profile))); }
function tell(profile, e) { const a = away(profile), gone = a && !a.back ? a.name : null, fill = t => t.replaceAll('{absente}', gone ?? ''); return { ...e, scenes: e.scenes.filter(s => !gone || s.who !== gone).filter(s => (s.if === 'absente' ? !!gone : s.if === 'toutes' ? !gone : s.if?.includes(':') ? profile.data.campaign.choices[s.if.split(':')[0]] === s.if.split(':')[1] : true)).map(s => ({ ...s, text: fill(s.text) })) }; }
// Une première fin vue, toutes les autres se rejouent depuis le chapitre 20.
export const endingsOpen = profile => ENDINGS.map(e => ({ ...e, seen: profile.data.campaign.endings.includes(e.id), ready: CONDITIONS[e.id](profile), open: profile.data.campaign.endings.length > 0 || (!!profile.data.campaign.done[20] && resolveEnding(profile).id === e.id) }));
export function seeEnding(profile, id) {
  const e = ENDINGS.find(o => o.id === id), c = profile.data.campaign; if (!e || !c.done[20] || (!c.endings.length && resolveEnding(profile).id !== id)) return null; if (!c.endings.includes(id)) c.endings.push(id);
  const unlocks = profile.collect(); profile.save(); return { ...tell(profile, e), unlocks };
}
export const readArchives = profile => ARCHIVES.map(a => ({ ...a, found: profile.data.campaign.archives.includes(a.id) }));
export { met, sourcesOf, catalog };
