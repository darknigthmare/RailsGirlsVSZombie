// Pose l'anglais sur les textes du catalogue, de la campagne et des archives, puis rend le français à l'identique.
// Les données restent écrites en français (bible, src/meta) ; ici, chaque champ affiché est relié à sa ligne anglaise. speak('en') échange les textes sur place :
// tous les écrans suivent sans rien savoir. Un champ dont la valeur sert de clé dans le code (famille, collection, posture, type…) n'est jamais échangé : say() le traduit à l'affichage.
import { bible } from '../../../sim/core.js';
import { BEAUTY, CRAFT_STEPS, FESTIVALS, FURNITURE, LIVERIES, PACKS, PAINTS, SHOPS, SUPPLIES, VARIANTS } from '../../../meta/economy.js';
import { TROPHIES } from '../../../meta/trophies.js';
import { TIERS, FACTION_EFFECTS } from '../../../meta/factions.js';
import { SECRET_WEAPONS, catalog } from '../../../meta/catalog.js';
import { FEATS, LEGEND_LEVEL } from '../../../meta/feats.js';
import { CHOICES, ENDINGS } from '../../../meta/campaign.js';
import { RESEARCH } from '../../../meta/research.js';
import { MISSIONS, FESTIVAL_MISSIONS, FACTION_MISSIONS } from '../../../meta/missions.js';
import { ECHOES, STORY } from '../../../meta/story.js';
import { ARCHIVES } from '../../../meta/archives.js';
import { CARDS, FUSIONS, METRICS, WRITING } from '../../../sim/cards.js';
import { SUPPLIES as GOODS, TECHS } from '../../../sim/cards/goods.js';
import { DAY_EVENTS } from '../../../sim/dayevents.js';
import { FORMATIONS } from '../../../sim/director.js';
import { DUOS } from '../../../sim/duos.js';
import { GENERATORS, BRANCHES } from '../../../sim/generators.js';
import { HEROES } from '../../../sim/heroes.js';
import { INFECTED } from '../../../sim/infected.js';
import { MAPS } from '../../../sim/maps/index.js';
import { STREETS } from '../../../sim/maps/M004.js';
import { SECTORS } from '../../../sim/maps/M020.js';
import { MODES, LAB_OPTIONS, REASONS, TRIALS } from '../../../sim/modes/index.js';
import { OBJECTIVES, TWISTS } from '../../../sim/modes/challenge.js';
import { MUTATIONS } from '../../../sim/mutations.js';
import { LIVERIES as SIM_LIVERIES, PLATFORMS, MODULE_STATES } from '../../../sim/platforms.js';
import { BOSSES } from '../../../sim/bosses/index.js';
import { ARMORS } from '../../../sim/armors.js';
import { DRONES } from '../../../sim/drones.js';
import { ORDERS } from '../../../sim/secondaries.js';
import { KINDS } from '../../../sim/shop.js';
import { SUPERS } from '../../../sim/supers.js';
import { SECRET_WEAPONS as SECRET_ARMS } from '../../../sim/weapons.js';
import { CAST, DUOS as TALKS2, GIFTS, RESIDENTS, ROOMS } from '../../../data/elysium/index.js';
import { word, RANKED } from './words.js';
import * as B from './bible.js';
import * as M from './meta.js';
import * as S from './story.js';
import * as A from './archives.js';
import * as E from './elysium-places.js';
import { AMBIENT, read } from '../../../data/elysium/ambiance.js';
import { AFTERMATH } from '../../../sim/modes/aftermath.js';
import { AFTERMATH_EN, ECHOES_EN, EPILOGUE_EN } from './aftermath.js';
import { AMBIENT_EN } from './elysium-ambiance.js';
import { bindScenes } from './elysium-scenes.js';
import { HOME, KINDS as SAID } from '../../../data/voices/home-fr.js';
import { HOME_EN } from '../../../data/voices/home-en.js';
import { LEGEND_SAID, LEGEND_SAID_EN } from '../../../data/voices/legendes.js';
import { PATHS } from '../../../data/elysium/chemins.js';
import { PATHS_EN } from '../../../data/elysium/en/chemins.js';
import { DATES, ANSWERS, THEME } from '../../../data/elysium/monde.js';
import { DATES_EN, ANSWERS_EN, THEME_EN } from '../../../data/elysium/en/monde.js';
import { TRAINS } from '../../../data/elysium/trains.js';
import { TRAINS_EN } from '../../../data/elysium/en/trains.js';
import { TRADES } from '../../../meta/refuge.js';
import { SKINS, SKIN_FAMILIES } from '../../../meta/skins.js';
import { ARMS_SAID, ARMS_SAID_EN } from '../../../data/voices/armes.js';
import { LEGENDS } from '../../../data/legends.js';
import { LEGENDS_EN, SKINS_EN, SKIN_FAMILIES_EN } from './specials.js';

const rows = text => text.trim().split('\n').map(l => l.split('|'));
export const PAIRS = []; // { table, id, path, box, key, fr, en }
const put = (table, id, path, box, key, en) => PAIRS.push({ table, id, path, box, key, fr: box?.[key], en });
// Un chemin : « text », « passive.name », « lines[] » (liste séparée par ~), « evolutions[].text » (un champ par élément, même séparateur).
function bind(table, id, obj, path, cells) {
  const list = path.indexOf('[]');
  if (list >= 0) {
    const arr = obj?.[path.slice(0, list)], sub = path.slice(list + 3), parts = (cells.shift() ?? '').split('~');
    if (!arr) return put(table, id, path, null, '', parts[0]);
    if (parts.length !== arr.length) put(table, id, `${path} (${arr.length} attendus, ${parts.length} écrits)`, null, '', undefined);
    arr.forEach((v, i) => (sub ? put(table, id, path, v, sub, parts[i]) : put(table, id, path, arr, i, parts[i]))); return;
  }
  const keys = path.split('.'), key = keys.pop(), box = keys.reduce((o, k) => o?.[k], obj), en = cells.shift(); if (en || box?.[key] !== undefined) put(table, id, path, box, key, en); // un champ facultatif reste vide des deux côtés
}
function table(name, text, objects, paths) {
  const done = new Set();
  for (const [id, ...cells] of rows(text)) {
    done.add(id); const obj = objects[id]; if (!obj) { put(name, id, 'identifiant inconnu', null, '', undefined); continue; }
    for (const p of paths) bind(name, id, obj, p, cells); if (cells.length) put(name, id, 'colonnes en trop', null, '', undefined);
  }
  // Une entrée sans ligne anglaise reste dans la liste, sans traduction : le test la nomme.
  for (const id of Object.keys(objects)) if (!done.has(id)) for (const p of paths) { const o = objects[id], first = p.split(/[.[]/)[0]; put(name, id, p, o, first, undefined); }
}
const by = (list, key = 'id') => Object.fromEntries([...list].map(o => [o[key], o]));

for (const id in HOME) HOME_EN[id].split('\n').forEach((row, i) => row.split('|').forEach((en, n) => put('voices', id, SAID[i], HOME[id][SAID[i]], n, en)));
for (const id in LEGEND_SAID) put('voices', id, 'legend', LEGEND_SAID[id], 0, LEGEND_SAID_EN[id]);
for (const id in ARMS_SAID) put('voices', id, 'arme', ARMS_SAID[id], 0, ARMS_SAID_EN[id]);
table('heroes', B.HEROES, bible.heroes, ['job', 'verb', 'story', 'wants', 'wrong', 'passive.name', 'passive.text', 'active.text', 'signature.text', 'defense', 'voice', 'lines[]', 'bond']);
table('weapons', B.WEAPONS, bible.weapons, ['text', 'evolutions[].text']);
// Skins et tenues Legends : la phrase montrée à l'écran vient de src/meta/feats.js.
table('tips', B.TIPS, Object.fromEntries(Object.entries(bible.weapons).filter(([, w]) => w.tip)), ['tip']);
table('skins', B.SKINS, bible.skins, ['name', 'feat']);
for (const f of Object.values(FEATS)) { const s = PAIRS.filter(p => p.box === bible.skins[f.id]); put('feats', f.id, 'text', f, 'text', f.kind === 'skins' ? s[1]?.en : `${f.hero} at level ${LEGEND_LEVEL}, and ${bible.bosses[f.boss].name} defeated with her`); if (f.kind === 'skins') put('feats', f.id, 'name', f, 'name', s[0]?.en); }
table('platforms', B.PLATFORMS, bible.platforms, ['text', 'drawback']);
table('infected', B.INFECTED, bible.infected, ['text', 'counter']);
table('cards', B.CARDS, bible.cards, ['text']);
table('fusions', B.FUSIONS, by(bible.fusions), ['text']);
table('generators', B.GENERATORS, bible.generators, ['text']);
table('maps', B.MAPS, bible.maps, ['layout', 'light', 'effect', 'interaction', 'weatherText', 'shot']);
table('chapters', B.CHAPTERS, by(bible.chapters, 'number'), ['act', 'situation', 'mechanic', 'learned']);
table('mutations', B.MUTATIONS, bible.mutations, ['name', 'text', 'sign']);
table('formations', B.FORMATIONS, bible.formations, ['name', 'text', 'ask']);
table('bosses', B.BOSSES, bible.bosses, ['phases[]', 'ask']);
table('synergies', B.SYNERGIES.replace(/^(\w+)\|[^|]*\|/gm, '$1|'), bible.synergies, ['name', 'text']);
table('supers', B.SUPERS, bible.supers, ['text', 'sign']);
table('duos', B.DUOS, bible.duos, ['text']);
table('dayEvents', B.DAY_EVENTS, bible.dayEvents, ['name', 'text', 'answer']);
table('weather', B.WEATHER, bible.weather, ['name', 'look', 'text']);
table('modes', B.MODES, bible.modes, ['text', 'goal']);
table('factions', B.FACTIONS, bible.factions, ['wants', 'leader']);
table('hair', B.HAIR, Object.fromEntries(rows(B.HAIR).map(([id]) => [id, bible.hair[id]])), ['name']);
table('collections', B.COLLECTIONS, by(bible.collections, 'name'), ['look', 'source']);
table('minigames', B.MINIGAMES, bible.minigames, ['text', 'content']);
table('resources', B.RESOURCES, bible.resources, ['name', 'text']);
table('affinity', B.AFFINITY, by(bible.affinity, 'level'), ['name', 'opens']);

table('skinLooks', SKINS_EN, by(SKINS), ['text']);
for (const s of SKINS) put('skinLooks', s.id, 'name', s, 'name', PAIRS.find(p => p.box === bible.skins[s.id] && p.key === 'name')?.en);
table('skinFamilies', SKIN_FAMILIES_EN, SKIN_FAMILIES, ['name', 'text']);
table('legends', LEGENDS_EN, LEGENDS, ['text']);
table('beauty', M.BEAUTY, by(BEAUTY), ['name', 'text']);
table('craft', M.CRAFT, Object.fromEntries(CRAFT_STEPS.map((o, i) => [i, o])), ['text']);
table('festivals', M.FESTIVALS, by(FESTIVALS), ['season', 'text']);
table('festivalMissions', M.FESTIVAL_MISSIONS, Object.fromEntries(FESTIVALS.map(f => [f.id, f.mission])), ['text', 'goal', 'rule.label']);
table('factionMissions', M.FACTION_MISSIONS, by(FACTION_MISSIONS), ['text', 'goal', 'rule.label']);
table('refuge', M.TRADES, by(TRADES), ['name', 'texts']);
table('dates', DATES_EN, by(DATES), ['when', 'text']);
table('answers', ANSWERS_EN, by(ANSWERS), ['ask', 'text']);
table('theme', THEME_EN, by([THEME]), ['title', 'text']);
table('trains', TRAINS_EN, by(TRAINS), ['text']);
for (const [n, list] of Object.entries(PATHS)) list.forEach((_, i) => put('chemins', n, String(i), list, i, PATHS_EN[n]?.[i]));
table('furniture', M.FURNITURE, by(FURNITURE), ['name', 'text']);
table('liveries', M.LIVERIES, by(LIVERIES), ['name', 'text', 'source.text']);
table('packs', M.PACKS, by(PACKS), ['name']);
table('shops', M.SHOPS, by(SHOPS), ['name', 'line']);
table('supplies', M.SUPPLIES, by(SUPPLIES), ['name', 'text']);
table('active', M.VARIANTS_ACTIVE, by(VARIANTS.active), ['name', 'text']);
table('signature', M.VARIANTS_SIGNATURE, by(VARIANTS.signature), ['name', 'text']);
table('trophies', M.TROPHIES, by(TROPHIES), ['name', 'text']);
table('tiers', M.TIERS, by(TIERS), ['name']);
table('factionEffects', M.FACTION_EFFECTS, Object.fromEntries(Object.entries(FACTION_EFFECTS).flatMap(([f, o]) => Object.entries(o).map(([k, v]) => [`${f}.${k}`, v]))), ['text']);
table('secrets', M.SECRETS, by(SECRET_WEAPONS), ['text', 'hint']);
table('choices', M.CHOICES.replace(/~/g, '|'), by(CHOICES), ['question', 'options.0.name', 'options.0.text', 'options.1.name', 'options.1.text']);
table('research', M.RESEARCH, by(RESEARCH), ['name', 'text']);
table('missions', M.MISSIONS, by(MISSIONS), ['text', 'goal', 'rule.label']);
table('archives', A.ARCHIVES, by(ARCHIVES), ['type', 'title', 'author', 'text']);

// Elysium : salles, cadeaux, habitants, appartements, souvenirs posés chez Aurora.
table('rooms', E.ROOMS, by(ROOMS), ['name', 'raw', 'text']);
table('gifts', E.GIFTS, by(GIFTS), ['name', 'text']);
table('residents', E.RESIDENTS, by(RESIDENTS, 'name'), ['role', 'lines[]']);
const homes = E.HOMES.trim().split(/\n?#/).filter(Boolean).map(b => b.split('\n'));
table('homes', homes.map(b => b[0]).join('\n'), CAST, ['home.style', 'home.text', 'thanks.love', 'thanks.like', 'thanks.meh']);
table('decor', homes.flatMap(([top, ...l]) => l.map((q, i) => `${top.split('|')[0]}-D${i + 1}|${q}`)).join('\n'), by(Object.values(CAST).flatMap(c => c.decor)), ['name', 'text']);
table('objects', E.OBJECTS, Object.fromEntries(Object.values(CAST).flatMap(c => Object.entries(c.objects ?? {}).flatMap(([id, o]) => Object.entries(o).map(([k, v]) => [`${id} ${k}`, v])))), ['0', '1']);
{ const en = read(AMBIENT_EN), list = (id, a, b) => a.forEach((_, i) => put('ambiance', id, String(i), a, i, b?.[i])); for (const [n, l] of Object.entries(AMBIENT.solo)) list(n, l, en.solo[n]); AMBIENT.place.forEach((q, i) => list(`${q.room}-${q.from}`, q.lines, en.place[i]?.lines)); AMBIENT.pairs.forEach((q, i) => q.lines.forEach((l, j) => put('ambiance', q.pair.join('+') + i, String(j), l, 'text', en.pairs[i]?.lines[j]?.text))); }
bindScenes(put);
for (const d of TALKS2) if (d.title.includes(' et ')) put('duos elysium', d.id, 'title', d, 'title', d.title.replace(' et ', ' and '));

// Le récit : un bloc « # chapitre », des parties « @briefing », puis une réplique par ligne, dans l'ordre du français.
function script(name, text, listOf) {
  let id, list = null, at = 0; const close = () => { if (list) for (; at < list.length; at++) put(name, id, `ligne ${at + 1}`, list[at], 'text', undefined); };
  for (const l of text.trim().split('\n')) {
    if (l[0] === '#' || l[0] === '@') { close(); const [head, ...rest] = l.slice(1).trim().split('|'); if (l[0] === '#') id = head; list = listOf(id, l[0] === '@' ? head : null, rest); at = 0; continue; }
    put(name, id, `ligne ${at + 1}`, list?.[at], 'text', l); at++;
  }
  close();
}
script('story', S.STORY, (n, part) => (part ? STORY[n][part] : null));
script('endings', S.ENDINGS, (id, part, [condition, image]) => { const e = ENDINGS.find(o => o.id === id); put('endings', id, 'condition', e, 'condition', condition); put('endings', id, 'image', e, 'image', image); return e.scenes.filter(l => !EPILOGUE_EN[l.if]); });
// Suites des choix : épilogues glissés dans les fins, rappels au briefing, effets et annonces.
for (const e of ENDINGS) for (const l of e.scenes) if (l.if?.includes(':')) put('suites', `${e.id} ${l.if}`, 'text', l, 'text', EPILOGUE_EN[l.if]);
for (const [n, list] of Object.entries(ECHOES)) for (const l of list) put('suites', `${n} ${l[0]}`, 'briefing', l, 2, ECHOES_EN[`${n} ${l[0]}`]);
for (const [id, o] of Object.entries(AFTERMATH)) { const [name, ...en] = AFTERMATH_EN[id] ?? []; put('suites', id, 'name', o, 'name', name); o.list.forEach((e, i) => ['text', 'title', 'line'].forEach((k, j) => { if (e[k]) put('suites', id, `${i}.${k}`, e, k, en[i]?.[j]); })); }

// Peintures : le nom français est une teinte croisée avec un motif ; l'anglais se compose de la même façon.
const { tints, patterns } = M.PAINT_WORDS, suffixes = Object.keys(patterns).sort((a, b) => b.length - a.length);
export function paintName(fr) {
  if (tints[fr]) return tints[fr];
  for (const s of suffixes) { if (s[0] === ',' && fr.endsWith(s)) return `${tints[fr.slice(0, -s.length)]}, ${patterns[s]}`; if (s[0] !== ',' && fr.startsWith(s + ' ')) { const tint = tints[fr.slice(s.length + 1)]; return tint && `${tint} ${patterns[s]}`; } }
}
for (const p of PAINTS) { put('paints', p.id, 'name', p, 'name', paintName(p.name)); put('paints', p.id, 'source.text', p.source, 'text', p.source.type === 'shop' ? 'In the shops' : 'Mastery 20: ' + p.source.weapons.map(w => bible.weapons[w].name).join(' or ')); }

// D'où vient un objet : la phrase se compose, comme dans src/meta/catalog.js.
const research = Object.fromEntries(rows(M.RESEARCH).map(([id, name]) => [id, name]));
const SOURCES = {
  start: () => 'In the wardrobe from the start', chapter: s => `Finish chapter ${s.chapter}, ${bible.chapters[s.chapter - 1].name}`, recruit: s => `Recruit ${s.hero}`, affinity: s => `Affinity A${s.level} with ${s.hero}`, heroLevel: s => `${s.hero} at level ${s.level}`,
  mastery: s => `Mastery ${s.level}: ${bible.weapons[s.weapon].name}`, boss: s => `Defeat ${bible.bosses[s.boss].name}`, minigame: s => `Win ${s.count} challenge${s.count > 1 ? 's' : ''}: ${bible.minigames[s.minigame].name}`, event: s => `Live “${bible.events[s.event].name}” with ${bible.events[s.event].hero}`,
  mission: s => `Complete the mission “${MISSIONS.find(m => m.id === s.mission)?.name}”`, festival: s => `${FESTIVALS.find(f => f.id === s.mission)?.name} festival: one outfit per win`, platform: s => `Own the ${bible.platforms[s.platform].name} platform`, research: s => `Finish the research “${research[s.research]}”`,
  campaign: () => 'Finish the campaign', shop: s => (s.after === 'campaign' ? 'In the shops after the campaign' : 'In the shops'), chest: () => 'Wardrobe chest found in combat'
};
for (const [kind, all] of Object.entries(catalog())) for (const e of Object.values(all)) e.sources.forEach((s, i) => put(`sources ${kind}`, e.id, `sources.${i}`, s, 'text', SOURCES[s.type]?.(s)));
for (const e of Object.values(catalog().hair)) if (rows(B.HAIR).some(([id]) => id === e.id)) put('hair', e.id, 'catalogue', e, 'name', rows(B.HAIR).find(([id]) => id === e.id)[1]);

// --- Copies et textes de la partie ----------------------------------------------------------------
// src/sim recopie certains champs de la bible au chargement : chaque copie égale à l'original suit la même traduction.
const known = new Map(PAIRS.filter(p => p.box && p.en !== undefined).map(p => [p.fr, p.en])), COPIED = ['name', 'text', 'sign', 'look', 'ask', 'answer', 'layout', 'light', 'effect', 'interaction', 'weatherText', 'shot', 'goal', 'counter', 'drawback', 'condition', 'image'];
const held = new Set(PAIRS.map(p => p.box));
function copies(table, group) { for (const [id, o] of Object.entries(group)) if (o && !held.has(o)) for (const k of COPIED) if (typeof o[k] === 'string' && known.has(o[k])) put(table, id, k, o, k, known.get(o[k])); }
for (const [name, group] of Object.entries({ endings: bible.endings, cards: Object.fromEntries(CARDS.map(c => [c.id, c])), fusions: FUSIONS, dayEvents: DAY_EVENTS, formations: FORMATIONS, duos: DUOS, generators: GENERATORS, infected: INFECTED, maps: MAPS, modes: MODES, mutations: MUTATIONS, liveries: SIM_LIVERIES, platforms: PLATFORMS, bosses: BOSSES })) copies(`copie ${name}`, group);
for (const [id, h] of Object.entries(HEROES)) copies('copie heroes', { [`${id}.active`]: h.active, [`${id}.signature`]: h.signature });
// Textes propres à src/sim : la traduction vient du lexique (words.js).
const FIELDS = ['name', 'text', 'label', 'note', 'ask', 'side'], own = s => typeof s === 'string' && /[a-zà-ÿ]{2}/.test(s), ENGLISH = /^[A-Z][A-Za-z-]*( [A-Z&][A-Za-z-]*)*$/;
function phrases(table, id, o, keys = FIELDS) {
  if (!o || typeof o !== 'object') return;
  for (const k of keys) if (own(o[k]) && !PAIRS.some(p => p.box === o && p.key === k)) { const en = word(o[k]); if (en !== undefined || !(k === 'name' && ENGLISH.test(o[k]))) put(table, id, k, o, k, en); }
}
const each = (table, group, keys) => { for (const [id, o] of Object.entries(group)) phrases(table, id, o, keys); }, whole = (table, o) => phrases(table, table, o, Object.keys(o)); // un simple dictionnaire de phrases
each('fournitures', GOODS); each('technologies', TECHS); each('blindages', ARMORS); each('drones', DRONES); each('objectifs', OBJECTIVES); each('consignes', TWISTS); each('épreuves', TRIALS, ['text']); each('laboratoire', LAB_OPTIONS); each('rues', STREETS); each('secteurs', SECTORS, ['text']); each('armes secrètes', SECRET_ARMS, ['text']);
phrases('boss', 'Z076P', BOSSES.Z076P); whole('phases', BOSSES.Z076P.phases); whole('branches', BRANCHES); whole('états', MODULE_STATES); whole('ordres', ORDERS); whole('étals', KINDS); whole('défaites', REASONS);
for (const [id, h] of Object.entries(HEROES)) phrases('défense', id, h.defense, ['text']);
for (const [id, s] of Object.entries(SUPERS)) if (s.variants) phrases('variantes', id, s.variants, Object.keys(s.variants));
for (const [id, m] of Object.entries(MODES)) { phrases('options', id, m, ['note']); for (const o of m.options ?? []) { phrases('options', id, o, ['label']); for (const v of o.values ?? []) phrases('options', id, v, ['label']); } }
for (const m of METRICS) phrases('mesures', m[0], m, [0]);
for (const c of CARDS) if (c.say) put('rangs', c.id, 'say', c, 'say', RANKED[c.id]);
const noun = '(target|draw|stall|jump|reroll)', PLURAL = new RegExp(`^(.*?\\b[2-9]\\d*(?: (?:more|free|nearby|extra|arc))*) ${noun}\\b(?!s)`);
for (const [k, en] of Object.entries({ comma: '.', percent: '%', colon: ': ', none: 'Not owned yet', plural: s => s.replace(PLURAL, '$1 $2s') })) put('écriture', k, k, WRITING, k, en);
export { word };
export { phrase, compose, LYRICS } from './elysium.js';

let at = 'fr';
export function speak(lang) { if (lang === at) return; at = lang; for (const p of PAIRS) if (p.box && p.en !== undefined) p.box[p.key] = lang === 'en' ? p.en : p.fr; }
