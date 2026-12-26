// Progression permanente, stockée dans le navigateur. Aucune donnée n'est envoyée.
import { bible, clamp } from '../sim/core.js';
import { catalog, claimable, BOSS_COSTUMES, SECRET_WEAPONS } from './catalog.js';
import { startReputation, factionGain, factionRule } from './factions.js';
import { settleResearch, researchGain, researchXp, researchById } from './research.js';
import { prestigePaint, paintById, LIVERIES } from './paints.js';
import { TROPHIES } from './trophies.js';
import { dueFeats } from './feats.js';
import { copy, keep, looksRight, open } from './vault.js';
import { rulesVersion } from './rules.js';
import { cleanForm, cleanLooks } from './form.js';
import { cleanShelf } from './specials.js';
import { cleanSaved } from './atelier.js';
import { composed, isComposed } from '../render/pilots/compose.js';
import { dueDuos } from './duos.js';

const KEY = 'dead-siege-profile';
export const VERSION = 3;
const hero = unlocked => ({ unlocked, level: 1, xp: 0, prestige: 0, affinity: 0, route: null, events: {}, bosses: {}, variants: {}, costume: null, hair: null, colors: null, form: null });
const gun = () => ({ level: 1, xp: 0, upgrade: 0, paint: null });
export const blank = () => ({
  version: VERSION, name: 'Pilote', created: null, resources: { R01: 500, R02: 0, R03: 0, R04: 0, R05: 0, R06: 10, R07: 0, R08: 0 },
  heroes: Object.fromEntries(Object.values(bible.heroes).map(h => [h.name, hero(['Ashley', 'Raven'].includes(h.name))])),
  weapons: { W001: gun(), W009: gun(), W017: gun() }, mastery: {},
  platforms: ['T001', 'T002'], supers: ['SW01'], costumes: ['C001', 'C002', 'C101', 'C186'], hair: [], armors: ['ARM01', 'ARM02'], paints: [], liveries: ['LIV01'], beauty: [], furniture: [], secrets: [], skins: [], legends: [], duos: [], supplies: {}, packed: [], craftDeal: 0, shopLevel: 1, favorite: '',
  campaign: { chapter: 1, done: {}, missions: {}, archives: [], choices: {}, civilians: { saved: 0, total: 0, by: {} }, away: null, endings: [] }, factions: Object.fromEntries(Object.keys(bible.factions).map(f => [f, startReputation(f)])),
  research: {}, records: {}, trophies: [], codex: { infected: {}, bosses: {}, lost: {} }, minigames: {}, evening: { count: 0, moments: 3 }, stats: { runs: 0, wins: 0, kills: 0, seconds: 0 }, history: []
});

// --- Sauvegarde : lecture, migration, réparation ------------------------------------------------------
let memory = null;
const storage = { get(k = KEY) { try { return localStorage.getItem(k); } catch { return k === KEY ? memory : null; } }, set(v, k = KEY) { if (k === KEY) memory = v; try { localStorage.setItem(k, v); } catch { /* stockage indisponible : la partie reste en mémoire */ } } };
const plain = v => !!v && typeof v === 'object' && !Array.isArray(v);
// Recopie data sur base sans jamais accepter un type inattendu là où base en a un.
const merge = (base, data) => {
  if (!plain(data)) return base;
  for (const [k, v] of Object.entries(data)) {
    const b = base[k]; if (k === '__proto__' || v === undefined) continue;
    if (plain(b)) merge(b, v); else if (Array.isArray(b)) { if (Array.isArray(v)) base[k] = v; } else if (typeof b === 'number') { if (Number.isFinite(v)) base[k] = v; } else if (typeof b === 'boolean') { if (typeof v === 'boolean') base[k] = v; } else if (typeof b === 'string') { if (typeof v === 'string') base[k] = v; } else base[k] = v;
  }
  return base;
};
// Une étape par version : MIGRATIONS[n] fait passer de n à n + 1.
const MIGRATIONS = {
  1: d => { if (plain(d.factions)) for (const f of Object.keys(bible.factions)) if (!d.factions[f]) d.factions[f] = startReputation(f); },   // v2 : la réputation part de la posture de chaque faction
  // v3 : les duos s'ouvrent. Les anciennes sauvegardes ne notaient pas ceux qu'elles avaient joués : qui a déjà fait un siège garde donc tous ceux de ses recrues.
  2: d => { d.duos = d.stats?.runs > 0 ? Object.values(bible.duos).filter(o => o.pair.every(n => d.heroes?.[n]?.unlocked === true)).map(o => o.id) : []; }
};
export function migrate(data) { const d = plain(data) ? data : {}; for (let v = Number.isInteger(d.version) ? d.version : 1; v < VERSION; v++) MIGRATIONS[v]?.(d); d.version = VERSION; return d; }
const owns = (d, id) => { const c = composed(id); return !!c && c.sources.every(s => d.costumes.includes(s) || BASE.costumes.includes(s)); }; // une tenue composée demande chacune de ses tenues
const whole = (v, a, b) => clamp(Math.round(Number.isFinite(v) ? v : a), a, b), known = (list, set) => [...new Set(list.filter(id => set[id]))];
// Remet chaque valeur dans ses bornes et écarte les identifiants inconnus.
export function repair(d) {
  for (const k of Object.keys(d.resources)) d.resources[k] = bible.resources[k] ? whole(d.resources[k], 0, 1e9) : 0;
  for (const [name, h] of Object.entries(d.heroes)) { if (!blankNames.has(name)) { delete d.heroes[name]; continue; } h.level = whole(h.level, 1, 50); h.xp = whole(h.xp, 0, 1e9); h.prestige = whole(h.prestige, 0, 1e6); h.affinity = whole(h.affinity, 0, 100); if (!plain(h.events)) h.events = {}; if (h.costume && !bible.costumes[h.costume] && !(bible.legends[h.costume]?.hero === name && d.legends.includes(h.costume)) && !owns(d, h.costume)) h.costume = null; if (h.hair && !bible.hair[h.hair]) h.hair = null; h.form = cleanForm(h.form); if (!['amitié', 'romance', null].includes(h.route ?? null) && typeof h.route !== 'string') h.route = null; }
  for (const [id, w] of Object.entries(d.weapons)) { if (!bible.weapons[id] || !plain(w)) { delete d.weapons[id]; continue; } d.weapons[id] = { ...gun(), ...w, level: whole(w.level, 1, 20), xp: whole(w.xp, 0, 1e9), upgrade: whole(w.upgrade, 0, 10), paint: paintById[w.paint] || (id !== 'W060' && bible.skins[w.paint] && d.skins.includes(w.paint)) ? w.paint : null }; }
  for (const k of ['W001', 'W009', 'W017']) d.weapons[k] ??= gun();
  for (const k of ['platforms', 'supers', 'costumes', 'hair', 'armors']) d[k] = known([...(BASE[k] ?? []), ...d[k]], bible[k]);
  if (plain(d.wardrobe) && d.wardrobe.looks !== undefined) d.wardrobe.looks = cleanLooks(d.wardrobe.looks); if (plain(d.wardrobe) && d.wardrobe.saved !== undefined) d.wardrobe.saved = cleanSaved(d.wardrobe.saved); if (d.showcase !== undefined) d.showcase = cleanShelf(d.showcase);
  d.paints = known(d.paints, paintById); d.skins = known(d.skins, bible.skins); d.legends = known(d.legends, bible.legends); d.duos = known(d.duos, bible.duos); d.shopLevel = whole(d.shopLevel, 1, 10); d.craftDeal = clamp(d.craftDeal, 0, 0.5); if (d.favorite && !Object.values(bible.cards).some(c => c.family === d.favorite)) d.favorite = '';
  const c = d.campaign; c.archives = [...new Set(c.archives.filter(a => typeof a === 'string'))]; c.endings = [...new Set(c.endings)]; for (const n of Object.keys(c.done)) if (!bible.chapters[n - 1]) delete c.done[n];
  c.chapter = 1; while (c.chapter < 20 && c.done[c.chapter]) c.chapter++;
  for (const f of Object.keys(d.factions)) { if (!bible.factions[f]) delete d.factions[f]; else d.factions[f] = whole(d.factions[f], -100, 100); }
  for (const id of Object.keys(d.research)) if (!researchById[id] || !plain(d.research[id]) || !Number.isFinite(d.research[id].start)) delete d.research[id];
  d.packed = d.packed.filter(x => typeof x === 'string').slice(0, 2); d.evening.count = whole(d.evening.count, 0, 1e9); d.evening.moments = whole(d.evening.moments, 0, 3); for (const k of Object.keys(d.stats)) d.stats[k] = Math.max(0, d.stats[k]); d.history = d.history.filter(plain).slice(0, HISTORY);
  return d;
}
const HISTORY = 20, BASE = { platforms: ['T001', 'T002'], supers: ['SW01'], costumes: ['C001', 'C002', 'C101', 'C186'], armors: ['ARM01', 'ARM02'] }, blankNames = new Set(Object.values(bible.heroes).map(h => h.name));

// --- Expérience ------------------------------------------------------------------------------------------
export const heroNeed = level => 100 + 20 * level;       // ≈ 29 000 points jusqu'au niveau 50
export const weaponNeed = level => 120 + 40 * level;     // ≈ 9 900 points jusqu'à la maîtrise 20
export const PRESTIGE_XP = 5000;
const CRISIS_GAIN = { 0: 0.8, I: 1, II: 1.25, III: 1.6, IV: 2.2 }, CRISIS_NAMES = { 0: 'Initiation', I: 'Alerte', II: 'Brèche', III: 'Effondrement', IV: 'Extinction' };
export const NO_REWARD = ['MODE008', 'MODE019'];         // Sandbox et Laboratoire
const RANKS = [[100, 'SSS'], [95, 'SS'], [85, 'S'], [70, 'A'], [55, 'B'], [40, 'C'], [0, 'D']];
export const rankOf = score => RANKS.find(([v]) => score >= v)[1];
const heldDays = g => (g.phase === 'victory' || g.boss || ['charge', 'enrage'].includes(g.reason) ? g.day : Math.max(0, g.day - 1));
// Le mode a déjà noté la partie : le profil garde cette note-là, celle que l'écran de fin affiche. Le calcul qui suit ne sert qu'à une partie sans bilan.
export function scoreOf(g) {
  if (typeof g.result?.score === 'number') return g.result.score;
  const won = g.phase === 'victory', network = g.gens.length ? g.gens.reduce((n, o) => n + clamp(o.hp / o.max, 0, 1), 0) / g.gens.length : 0, aim = g.stats.shots ? Math.min(0.8, g.stats.hits / g.stats.shots) / 0.8 : 0;
  const early = won ? Math.min(3, Math.max(0, g.lastDay - g.day)) / 3 : 0, limit = g.rules?.enrage ?? 180, fast = won && g.boss ? clamp((limit - g.bossTime) / (limit - 60), 0, 1) : 0;
  return Math.round(40 * network + 25 * aim + 20 * early + 15 * fast);
}
const LOST = { reseau: 'Le dernier générateur s’est éteint, et la rue avec lui.', charge: 'La fenêtre s’est refermée : le satellite est passé, et il manquait du courant.', pilote: 'La plateforme a cédé avant la horde.', enrage: 'Le boss a tenu plus longtemps que l’arène.', mission: 'L’objectif est perdu, l’équipe est rentrée.' };
function epitaph(g, rank) {
  if (g.phase !== 'victory') return `${g.mission ? 'Mission' : `Jour ${g.day}`}. ${LOST[g.reason] ?? 'Le siège s’est arrêté là.'}`;
  const down = g.gens.filter(o => o.hp <= 0).length;
  return rank.startsWith('S') ? `${g.hero} a rendu la ville dans un meilleur état qu’elle ne l’avait trouvée.` : !down && g.gens.length ? 'Pas un générateur n’est tombé. Marcus a relu la liste deux fois.' : down >= 4 ? 'Gagné dans le noir, à la lueur du canon.' : `${g.hero} est rentrée. Tout le monde est là.`;
}

export class Profile {
  constructor(data) { this.data = repair(merge(blank(), migrate(structuredClone(data ?? {})))); this.settled = new WeakMap(); }
  // À chaque ouverture, la dernière sauvegarde saine est copiée à part. Une sauvegarde illisible, ou écrite par un jeu plus récent, est mise de côté avant toute écriture ;
  // la dernière copie saine prend alors le relais. notice : clé de texte à montrer au titre.
  static load() {
    const text = storage.get(); if (!text) return new Profile(); let d = null; try { d = JSON.parse(text); } catch { /* illisible */ }
    if (plain(d) && !(d.version > VERSION)) { try { const p = new Profile(d); if (looksRight(d)) keep('precedente', text); return p; } catch { /* abîmée */ } }
    const newer = plain(d) && d.version > VERSION, old = open(copy('precedente') ?? '', { version: VERSION }); keep(newer ? 'recente' : 'illisible', text);
    let p = null; if (!old.why) try { p = new Profile(old.profile); } catch { /* copie abîmée elle aussi */ } const back = !!p; p ??= new Profile(); p.notice = newer ? (back ? 'save.notice.newer.back' : 'save.notice.newer') : back ? 'save.notice.damaged.back' : 'save.notice.damaged'; return p;
  }
  save() { storage.set(JSON.stringify(this.data)); }
  export() { return JSON.stringify(this.data); }
  // Remplace la progression. Tout est lu et réparé avant de toucher à l'ancienne, qui reste en copie. Erreur avec .why : big, broken, other ou newer.
  import(text) { const o = open(text, { version: VERSION }); let data; if (!o.why) try { data = repair(merge(blank(), migrate(o.profile))); } catch { o.why = 'broken'; } if (o.why) throw Object.assign(new Error(o.why === 'newer' ? 'Sauvegarde d’une version plus récente du jeu' : 'Sauvegarde illisible'), { why: o.why }); keep('avant', this.export()); this.data = data; this.notice = null; this.save(); return o; }
  reset() { keep('avant', this.export()); this.data = blank(); this.notice = null; this.save(); }

  // --- Possessions ------------------------------------------------------------------------------------------
  // kind : heroes, weapons, platforms, supers, costumes, hair, armors, paints, liveries, beauty, furniture, secrets, skins, legends.
  has(kind, id) { if (kind === 'costumes' && isComposed(id)) return owns(this.data, id); const c = this.data[kind]; return Array.isArray(c) ? c.includes(id) : kind === 'heroes' ? !!c[id]?.unlocked : !!c?.[id]; }
  unlock(kind, id) {
    if (this.has(kind, id)) return false; const c = this.data[kind];
    if (Array.isArray(c)) c.push(id); else if (kind === 'heroes') { if (!c[id]) return false; c[id].unlocked = true; } else { c[id] = { ...gun(), ...this.data.mastery[id] }; delete this.data.mastery[id]; }
    this.save(); return true;
  }
  canPay(cost) { return Object.entries(cost).every(([k, v]) => v >= 0 && this.data.resources[k] >= v); }
  pay(cost) { if (!this.canPay(cost)) return false; for (const [k, v] of Object.entries(cost)) this.data.resources[k] -= v; this.save(); return true; }
  grant(gain) { for (const [k, v] of Object.entries(gain)) if (bible.resources[k] && Number.isFinite(v)) this.data.resources[k] = Math.max(0, this.data.resources[k] + Math.round(v)); this.save(); }
  // Remet tout ce dont la condition est remplie : tenues, super-armes, armes alternatives, livrées, trophées, armes secrètes, skins et tenues Legends. Sans effet si rien n'est dû.
  collect(game) {
    const list = claimable(this); for (const o of list) this.unlock(o.kind, o.id);
    for (const l of LIVERIES) if (!this.has('liveries', l.id) && this.liveryDue(l)) { this.unlock('liveries', l.id); list.push({ kind: 'liveries', id: l.id, name: l.name, reason: l.source.text }); }
    for (const f of dueFeats(this)) { this.unlock(f.kind, f.id); list.push(f); }
    for (const u of dueDuos(this, game)) { this.unlock('duos', u.id); list.push(u); }
    for (const s of SECRET_WEAPONS) if (!this.has('secrets', s.id) && s.test(this, game)) { this.unlock('secrets', s.id); list.push({ kind: 'secrets', id: s.id, name: s.name, reason: s.text }); }
    for (const t of TROPHIES) if (!this.data.trophies.includes(t.id) && t.test(this, game)) { this.data.trophies.push(t.id); list.push({ kind: 'trophies', id: t.id, name: t.name, reason: t.text }); }
    if (list.length) this.save(); return list;
  }
  liveryDue({ source: s }) { const m = this.data.minigames[s.minigame]; return s.type === 'boss' ? (this.data.codex.bosses[s.boss] ?? 0) > 0 : s.type === 'mission' ? !!this.data.campaign.missions[s.mission] : s.type === 'minigame' ? (m?.wins ?? 0) >= s.count : s.type === 'prestige' ? Object.values(this.data.heroes).some(h => h.prestige >= s.level) : false; }

  // --- Affinité, soirées, mini-jeux ---------------------------------------------------------------------------
  affinityLevel(name) { const p = this.data.heroes[name].affinity; return bible.affinity.filter(a => p >= a.points).length - 1; }
  addAffinity(name, points) { const h = this.data.heroes[name]; h.affinity = clamp(h.affinity + points, 0, 100); this.save(); return this.affinityLevel(name); }
  // Le temps avance quand on agit : trois moments par soirée, puis la suivante.
  spendMoment(n = 1) { const e = this.data.evening; if (e.moments < n) return false; e.moments -= n; this.save(); return true; }
  nextEvening() { const e = this.data.evening; e.count++; e.moments = 3; const done = settleResearch(this); this.save(); return { evening: e.count, research: done, unlocks: this.collect() }; }
  // Résultat d'un mini-jeu : jetons fictifs, records, tenues liées. won = défi réussi.
  minigame(id, { score = 0, won = false, level = 1 } = {}) {
    const m = this.data.minigames[id] = { plays: 0, wins: 0, best: 0, ...(plain(this.data.minigames[id]) ? this.data.minigames[id] : {}) }; m.plays++; if (won) m.wins++; const record = score > m.best; if (record) m.best = score;
    const gain = { R06: (won ? 6 : 2) + 2 * clamp(level, 1, 3), R07: won ? 15 * clamp(level, 1, 3) : 0 }; this.grant(gain); return { resources: gain, record, unlocks: this.collect() };
  }

  // --- Expérience ------------------------------------------------------------------------------------------------
  // Au-delà du niveau 50, l'expérience continue en Prestige : purement cosmétique, sans remise à zéro.
  addHeroXp(name, xp) {
    const h = this.data.heroes[name], from = h.level, before = h.prestige; h.xp += Math.max(0, Math.round(xp)); while (h.level < 50 && h.xp >= heroNeed(h.level)) { h.xp -= heroNeed(h.level); h.level++; }
    while (h.level >= 50 && h.xp >= PRESTIGE_XP) { h.xp -= PRESTIGE_XP; h.prestige++; this.data.resources.R08 += 2; } return h.level > from || h.prestige > before ? { kind: 'heroes', id: name, name, from, to: h.level, prestige: h.prestige - before } : null;
  }
  addWeaponXp(id, xp) {
    const w = this.data.weapons[id]; if (!w) return { level: null, unlocks: [] }; const from = w.level, unlocks = [], name = bible.weapons[id].name; if (w.level < 20) w.xp += Math.max(0, Math.round(xp)); while (w.level < 20 && w.xp >= weaponNeed(w.level)) { w.xp -= weaponNeed(w.level); w.level++; } if (w.level >= 20) w.xp = 0;
    [5, 10, 15].forEach((n, i) => { if (from < n && w.level >= n) { const e = bible.weapons[id].evolutions[i]; unlocks.push({ kind: 'evolutions', id: e.id, name: e.name, reason: `Maîtrise ${n} : ${name}` }); } });
    if (from < 20 && w.level >= 20) { const p = prestigePaint(id); if (this.unlock('paints', p)) unlocks.push({ kind: 'paints', id: p, name: paintById[p].name, reason: `Maîtrise 20 : ${name}` }); else this.grant({ R07: 400 }); }
    return { level: w.level > from ? { kind: 'weapons', id, name, from, to: w.level } : null, unlocks };
  }
  // Évolutions utilisables d'une arme : maîtrise 5, 10 et 15.
  evolutions(id) { const l = this.data.weapons[id]?.level ?? 0; return bible.weapons[id].evolutions.filter((e, i) => l >= [5, 10, 15][i]).map(e => e.id); }

  // --- Bilan --------------------------------------------------------------------------------------------------------
  // Tenue tirée parmi toutes les collections, jamais un doublon ; des coupons quand la garde-robe est complète.
  openChest({ source = 'coffre', roll = 0 } = {}, prefer = null) {
    const missing = Object.keys(bible.costumes).filter(id => !this.has('costumes', id)), id = prefer && missing.includes(prefer) ? prefer : missing[Math.min(missing.length - 1, Math.floor(clamp(roll, 0, 0.999999) * missing.length))];
    if (!id) { this.grant({ R07: 250 }); return { kind: 'coupons', amount: 250, source }; } this.unlock('costumes', id); return { kind: 'costumes', id, name: bible.costumes[id].name, collection: bible.costumes[id].collection, source };
  }
  // Ressources gagnées, avant enregistrement. Vaincu : 40 % de ce que valent les jours tenus.
  rewards(g) {
    const won = g.phase === 'victory', days = heldDays(g), k = g.stats.kills, standing = g.gens.filter(o => o.hp > 0).length, bosses = (g.slain ?? []).length, scale = (won ? 1 : 0.4) * (CRISIS_GAIN[g.crisis] ?? 1);
    const base = { R01: 100 * days + 2 * k + 150 * standing + (bosses ? 1000 : 0), R02: (k / 10 + 5 * days) * (1 + (g.sum?.('scrap') ?? 0)), R03: 10 * standing + 3 * days, R04: (days + 2 * g.stats.elites + 8 * bosses) * (1 + (g.sum?.('samples') ?? (g.gens.some(o => o.id === 'GEN11' && o.hp > 0) ? 1 : 0))), R05: days * 0.8 + 3 * bosses, R06: Math.floor(days / 2), R07: 30 * days + (won ? 300 : 0), R08: won && ['II', 'III', 'IV'].includes(g.crisis) ? 1 : 0 };
    return Object.fromEntries(Object.entries(base).map(([r, v]) => [r, Math.max(0, Math.round(v * (r === 'R08' ? 1 : scale) * (1 + researchGain(this, r) + factionGain(this, r))))]));
  }
  // Bilan d'une partie : renvoie { resources, xp, levels, loot, unlocks, records, rank, score, epitaph } et enregistre tout. Un second appel rend le même bilan.
  finish(g) {
    if (this.settled.has(g)) return this.settled.get(g); const d = this.data, won = g.phase === 'victory', score = scoreOf(g), rank = g.result?.rank ?? rankOf(score), mode = g.config.mode;
    const out = { resources: {}, xp: {}, levels: [], loot: [], unlocks: [], records: [], rank, score, epitaph: epitaph(g, rank), won }; this.settled.set(g, out);
    d.packed = []; if (NO_REWARD.includes(mode) || g.config.practice) { this.save(); return out; }
    if (!won && g.boss?.hp > 0 && bible.bosses[g.boss.id]) d.codex.lost[g.boss.id] = (d.codex.lost[g.boss.id] ?? 0) + 1; // ouvre l'entraînement
    const fresh = this.newRecords(g, score, rank); out.records = fresh;
    d.stats.runs++; if (won) d.stats.wins++; d.stats.kills += g.stats.kills; d.stats.seconds += Math.round(g.time); d.stats.heads = (d.stats.heads ?? 0) + g.stats.heads; d.stats.elites = (d.stats.elites ?? 0) + g.stats.elites;
    for (const [id, n] of Object.entries(g.stats.killsBy)) d.codex.infected[id] = (d.codex.infected[id] ?? 0) + n;
    out.resources = this.rewards(g); this.grant(out.resources); d.craftDeal = out.craftDeal = clamp(-(g.sum?.('craft') ?? 0), 0, 0.5); // Efficient Craft : la remise vaut jusqu'à la fin de la partie suivante
    // Expérience : l'héroïne suit la règle des 40 %, la maîtrise de l'arme est toujours conservée en entier.
    const scale = CRISIS_GAIN[g.crisis] ?? 1, full = (40 * heldDays(g) + g.stats.kills * 0.5 + (won ? 200 : 0)) * scale, h = full * (won ? 1 : 0.4) * (1 + researchXp(this, 'hero')), w = full * (1 + researchXp(this, 'weapon'));
    out.xp[g.hero] = Math.round(h); out.xp[g.weapon] = Math.round(w); if (g.partner && d.heroes[g.partner] && g.partner !== g.hero) out.xp[g.partner] = Math.round(h / 2);
    for (const name of [g.hero, g.partner]) if (out.xp[name] !== undefined && d.heroes[name]) { const l = this.addHeroXp(name, out.xp[name]); if (l) out.levels.push(l); }
    const arm = this.addWeaponXp(g.weapon, w); if (arm.level) out.levels.push(arm.level); out.unlocks.push(...arm.unlocks);
    for (const chest of g.found ?? []) if (chest.kind === 'costume') out.loot.push(this.openChest(chest));
    // Première victoire d'un boss avec cette pilote : une tenue assurée, celle du boss d'abord.
    const mine = d.heroes[g.hero]?.bosses; for (const id of g.slain ?? []) { d.codex.bosses[id] = (d.codex.bosses[id] ?? 0) + 1; if (mine && !mine[id]) { mine[id] = 1; out.loot.push(this.openChest({ source: `Première victoire ${/^[AEIOUÉ]/.test(g.hero) ? 'd’' : 'de '}${g.hero} sur ${bible.bosses[id]?.name ?? g.boss?.name ?? 'un boss'}`, roll: g.lootRandom() }, BOSS_COSTUMES[id])); } }
    // Affinité : une mission ou un chapitre réussi ensemble rapproche.
    if (won && (g.config.mission || g.config.chapter)) for (const name of new Set([g.hero, g.partner])) if (d.heroes[name]) this.addAffinity(name, 8 + (d.research.RS59?.done ? 2 : 0));
    d.history.unshift({ mode, ...(g.config.scale === 'grand' && { scale: 'grand' }), map: g.config.map, mission: g.config.mission?.id ?? null, chapter: g.config.chapter ?? null, hero: g.hero, weapon: g.weapon, crisis: g.crisis, won, day: g.day, score, rank, kills: g.stats.kills, seconds: Math.round(g.time), reason: g.reason ?? null }); d.history.length = Math.min(d.history.length, HISTORY);
    const { unlocks, ...evening } = this.nextEvening(); out.evening = evening; out.unlocks.push(...unlocks, ...this.collect(g)); this.save(); return out;
  }
  newRecords(g, score, rank) {
    const big = g.config.scale === 'grand' ? ':grand' : '', size = big && ', Grand Siège', r = this.data.records, out = [], won = g.phase === 'victory', key = g.config.mission ? `MISSION:${g.config.mission.id}` : g.config.chapter ? `CHAPITRE:${g.config.chapter}:${g.crisis}` : `${g.config.mode}:${g.crisis}${big}`, title = g.config.mission?.name ?? (g.config.chapter ? `Chapitre ${g.config.chapter}` : bible.modes[g.config.mode]?.name ?? 'Siège') + `, crise ${CRISIS_NAMES[g.crisis] ?? g.crisis}${size}`;
    // Une foule dix fois plus dense fausserait les records communs : le Grand Siège a ses propres lignes.
    // Vitesse réduite ou forte assistance : classement à part (« :aide »). Un record fait sous d'autres chiffres n'est pas à battre : il reste à côté, dans former, et un nouveau classement commence.
    const rules = rulesVersion(), better = (base, label, value, low, more = {}) => { const id = g.assisted ? base + ':aide' : base, was = r[id], other = !!was?.rules && was.rules !== rules, old = other ? undefined : was?.value; if (!(value > 0) || (old !== undefined && (low ? value >= old : value <= old))) return; const { former, ...plainWas } = was ?? {}; r[id] = { value, hero: g.hero, weapon: g.weapon, rules, ...more, ...(other ? { former: plainWas } : former ? { former } : {}) }; out.push({ id, label, value, previous: old ?? null }); };
    better(key, `Score : ${title}`, score, false, { score, rank }); better(key + ':jours', `Jours tenus : ${title}`, heldDays(g)); if (won) better(key + ':temps', `Temps : ${title}`, Math.round(g.time), true);
    // Modes à points : le classement se fait aux points. Boss Rush : une ligne par taille de série, temps et générateurs sauvés. Les anciennes lignes restent.
    if (g.mode?.scored && !g.config.mission && !g.config.chapter) better(key + ':points', `Points : ${title}`, g.result?.points);
    if (won && g.rush && !g.config.training) { const n = g.rush.total, of = `${title}, série de ${n}`, saved = g.gens.filter(o => o.hp > 0).length; better(`${key}:s${n}:temps`, `Temps : ${of}`, Math.round(g.rush.time), true); better(`${key}:s${n}:reseau`, `Générateurs sauvés : ${of}`, saved); }
    better('combo' + big, 'Meilleur combo' + size, g.stats.bestCombo); better('eliminations' + big, 'Éliminations en un siège' + size, g.stats.kills); if (g.stats.shots >= 50) better('precision' + big, 'Précision' + size, Math.round(1000 * Math.min(1, g.stats.hits / g.stats.shots)) / 10);
    if (won && g.boss) better('boss:' + g.boss.id + big, `Temps contre ${g.boss.name}${size}`, Math.round(g.bossTime * 10) / 10, true); if (g.boss && !big) { const t = r['lent:' + g.boss.id]; if (!t || g.bossTime > t.value) r['lent:' + g.boss.id] = { value: Math.round(g.bossTime) }; }
    return out;
  }
}
export { catalog, factionRule };
