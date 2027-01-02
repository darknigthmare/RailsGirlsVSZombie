// Règles de vie à Elysium : le temps, les présences, l'affinité, les événements, les cadeaux. Aucun affichage ici, tout se teste avec Node.
import { bible } from '../../sim/core.js';
import { away } from '../../meta/campaign.js';
import { missionForEvent } from '../../meta/missions.js';
import { CAST, NAMES, DUOS, EPILOGUES, sceneOf, RESIDENTS, ROOMS, giftById, room, walk } from '../../data/elysium/index.js';
import { TRAINS } from '../../data/elysium/trains.js';
import { AMBIENT } from '../../data/elysium/ambiance.js';
import { helpRule } from '../../meta/refuge.js';
import { PATHS, STAGES } from '../../data/elysium/chemins.js';
import { L } from '../text.js';

export const HOURS = ['18 h', '20 h', '22 h', 'La nuit'], GAIN = { talk: 2, activity: 4, gift: 5, small: 2, hurt: -6 };
// Palier qui ouvre chacun des dix événements d'une héroïne (page 11).
export const STEP = [0, 1, 1, 2, 2, 3, 3, 4, 4, 5];
export const ROUTES = { amitié: 'ami', romance: 'romance' };

// Carnet propre à Elysium, rangé dans la sauvegarde. Il se crée tout seul dans les anciennes parties.
export function book(profile) {
  const d = profile.data, b = d.elysium ??= {};
  for (const k of ['talks', 'met', 'day', 'lent', 'scores']) if (!b[k] || typeof b[k] !== 'object') b[k] = {};
  for (const k of ['duos', 'decor', 'gifts', 'claw']) if (!Array.isArray(b[k])) b[k] = [];
  if (b.day.evening !== d.evening.count) b.day = { evening: d.evening.count, talked: [], acted: [], gifted: [], heard: [], work: null };
  return b;
}
export const chapter = p => p.data.campaign.chapter, slotOf = p => 3 - Math.max(0, Math.min(3, p.data.evening.moments)), hour = p => HOURS[slotOf(p)];
export const isOpen = (p, id) => room(id).open <= chapter(p);
export const recruited = p => NAMES.filter(n => p.data.heroes[n]?.unlocked && n !== gone(p));
// Au chapitre 19, une pilote part seule. Elle n'est plus dans les salles, mais sa radio répond : vivre un de ses événements la ramène.
export function gone(p) { const a = away(p); return a && !a.back ? a.name : null; }
const mix = (...v) => { let h = 2166136261; for (const c of v.join('|')) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return (h >>> 0) / 4294967296; };

// --- Présences -------------------------------------------------------------------------------------------
// Avant la nuit, quelques-unes se donnent rendez-vous : la seconde rejoint la première. On les entend alors se parler.
let met = { key: '' };
export function meetings(p) {
  const e = p.data.evening.count, s = slotOf(p); if (s === 3) return {}; const key = `${e} ${s} ${chapter(p)} ${recruited(p)}`; if (met.key === key) return met.out; const free = new Set([...recruited(p), ...people(p, true).map(r => r.name)]), out = {}, busy = new Set();
  for (const { pair: [a, b] } of [...AMBIENT.pairs].map(q => [mix(...q.pair, e, s), q]).sort((x, y) => x[0] - y[0]).map(q => q[1])) { if (busy.size >= 10) break; if (!free.has(a) || !free.has(b) || busy.has(a) || busy.has(b)) continue; busy.add(a); busy.add(b); out[b] = a; } met = { key, out }; return out;
}
export function whereIs(p, name, alone) {
  const host = alone ? null : meetings(p)[name]; if (host) return whereIs(p, host, true);
  const e = p.data.evening.count, s = slotOf(p), list = CAST[name].haunts.filter(id => isOpen(p, id)), start = ['Q01', 'Q15', 'Q17', 'Q13'].filter(id => isOpen(p, id));
  if (s === 3 && isOpen(p, 'Q14') && mix(name, e, 'nuit') < 0.6) return 'Q14';
  const pool = list.length ? list : start; return pool[Math.floor(mix(name, e, s) * pool.length)];
}
export const people = (p, bare) => RESIDENTS.filter(r => r.open <= chapter(p)).map(r => { if (bare) return r; const host = meetings(p)[r.name]; if (host) return { ...r, at: whereIs(p, host, true) }; const at = r.where[slotOf(p)]; return { ...r, at: isOpen(p, at) ? at : ['Q15', 'Q01', 'Q17', 'Q13'][Math.floor(mix(r.name, p.data.evening.count) * 4)] }; });
export function present(p, id) { return { heroes: recruited(p).filter(n => whereIs(p, n) === id), people: people(p).filter(r => r.at === id) }; }
// Une réplique d'habitant : chaque soir la suivante, sans hasard.
export const lineOf = (p, r) => r.lines[(p.data.evening.count + slotOf(p) + r.name.length) % r.lines.length];
// Ce qui se dit dans une salle, n fois de suite : à deux si l'on s'y retrouve, seule sinon, et les gens du dépôt entre-temps. Rien n'est tiré au hasard, rien ne se gagne.
// Renvoie des répliques { who, text } ; who vaut null quand c'est la voix d'un inconnu.
export function chatter(p, id, n) {
  const here = present(p, id), names = new Set([...here.heroes, ...here.people.map(r => r.name)]), c = chapter(p), seed = Math.floor(mix(id, p.data.evening.count, slotOf(p)) * 97);
  const duo = AMBIENT.pairs.filter(q => q.pair.every(x => names.has(x))).map(q => q.lines), solo = here.heroes.flatMap(h => AMBIENT.solo[h].map(text => [{ who: h, text }])), folk = AMBIENT.place.filter(q => q.room === id && c >= q.from && c <= q.to).flatMap(q => q.lines.map(text => [{ who: null, text }]));
  const kinds = [duo, solo, folk].filter(l => l.length); if (!kinds.length) return []; const l = kinds[n % kinds.length]; return l[(seed + Math.floor(n / kinds.length)) % l.length];
}
// Foule anonyme : les civils sauvés remplissent le dépôt.
export const crowd = p => { const c = p.data.campaign.civilians; return 40 + Math.min(360, Math.round((c.saved ?? 0) / 4) + 12 * (chapter(p) - 1)); };

// --- Événements ---------------------------------------------------------------------------------------------
const cast = {};
const needs = id => cast[id] ??= [...new Set([...JSON.stringify(sceneOf(id).steps).matchAll(/"who":"([^"]+)"/g)].map(m => m[1]).filter(n => CAST[n] && n !== sceneOf(id).hero))];
export const eventIndex = id => (id[1] === 'P' ? 10 : (Number(id.slice(3)) - 1) % 10);
const nth = (hero, i) => CAST[hero].events[i].id, LATER = 2;
// Un refus pendant le neuvième moment garde le souvenir. Si le joueur change d'avis, la scène se rejoue, sans gain ni perte.
const refused = (p, id) => { const m = p.data.heroes[sceneOf(id).hero].events[id]; return !!m && !!option(sceneOf(id).steps, m.choice, ROUTES[m.route] ?? 'ami')?.stop; };
// État : vu, ouvert, palier (affinité), route (choix de relation à faire), attend (une autre pilote), avant (le neuvième d'abord).
export function eventState(p, id, adult) {
  const e = sceneOf(id), h = p.data.heroes[e.hero], i = eventIndex(id); const again = !!h.events[id] && h.route === 'romance' && refused(p, id); if (h.events[id] && !again) return { state: 'vu', memory: memoryText(p, id, adult) };
  if (!h.unlocked) return { state: 'palier', text: L`Recruter ${e.hero}` };
  if (p.affinityLevel(e.hero) < (STEP[i] ?? 5)) return { state: 'palier', text: L`Palier A${STEP[i] ?? 5}, ${bible.affinity[STEP[i] ?? 5].points} points` };
  if (i >= 8 && !h.route) return { state: 'route', text: 'Choisir d’abord : amitié ou romance' };
  const last = i > 8 ? h.events[nth(e.hero, i - 1)] : null; if (i > 8 && (!last || (h.route === 'romance' && refused(p, nth(e.hero, i - 1))))) return { state: 'avant', text: 'Après l’événement précédent' };
  if (i === 10 && p.data.evening.count < (last.at ?? 0) + LATER) return { state: 'avant', text: 'Dans quelques soirs' };
  const miss = needs(id).filter(n => !p.data.heroes[n]?.unlocked || gone(p) === n); if (miss.length) return { state: 'attend', text: L`Attend l’arrivée de ${miss.reduce((a, b) => L`${a} et ${b}`)}` };
  return { state: 'ouvert', text: 'Prêt' };
}
export const eventsOf = (p, name, adult) => CAST[name].events.map(e => ({ ...e, ...eventState(p, e.id, adult), mission: missionForEvent(e.id) }));
export const epilogueOf = (p, name, adult) => { const e = EPILOGUES['EPI' + String(NAMES.indexOf(name) + 1).padStart(2, '0')]; return { ...e, ...eventState(p, e.id, adult), mission: null }; };
export const nextEvent = (p, name) => eventsOf(p, name).find(e => e.state === 'ouvert') ?? null;
// Prochain moment à vivre, la suite comprise.
export const nextMoment = (p, name) => { const e = nextEvent(p, name); if (e) return e; const s = epilogueOf(p, name); return s.state === 'ouvert' ? s : null; };
export const memories = (p, name) => Object.fromEntries(Object.entries(p.data.heroes[name].events).filter(([id]) => id.startsWith('EVT')).map(([id, m]) => [Number(id.slice(3)), m?.choice]));
function option(steps, key, route) { for (const s of steps) { if (s.route && s.route !== route) continue; const o = s.options?.find(x => x.key === key) ?? (s.steps && option(s.steps, key, route)); if (o) return o; } return null; }
// Un choix réservé au contenu adulte laisse, option coupée, le souvenir de sa version sobre.
const sober = (steps, o) => { for (const s of steps) { if (s.options?.includes(o)) return s.options.find(x => x.adult === false) ?? o; const r = s.steps && sober(s.steps, o); if (r) return r; } return null; };
export function memoryText(p, id, adult) { const m = p.data.heroes[sceneOf(id).hero].events[id]; if (!m) return ''; const o = option(sceneOf(id).steps, m.choice, ROUTES[m.route] ?? 'ami'); return (o?.adult && adult === false ? sober(sceneOf(id).steps, o) : o)?.memory ?? ''; }
// Fin d'un événement : souvenir gardé, un moment dépensé, affinité. Un choix blessant, annoncé comme tel, en retire.
export function finishEvent(p, id, choice) {
  const e = sceneOf(id), h = p.data.heroes[e.hero]; if (eventState(p, id).state !== 'ouvert' || !p.spendMoment()) return null;
  const route = h.route ?? null, o = option(e.steps, choice, ROUTES[route] ?? 'ami'); if (!o) { p.data.evening.moments++; return null; }
  const again = !!h.events[id]; h.events[id] = { choice, route, at: p.data.evening.count }; if (o.stop) h.route = 'amitié'; const gain = again ? 0 : o.hurt ? GAIN.hurt : GAIN.activity, level = p.affinityLevel(e.hero); p.addAffinity(e.hero, gain); p.collect(); p.save();
  return { gain, memory: o.memory, refused: !!o.stop, level: p.affinityLevel(e.hero), up: p.affinityLevel(e.hero) > level };
}
// Relire un souvenir ne coûte rien et ne change rien.
export function replay(p, id, adult) { const e = sceneOf(id), m = p.data.heroes[e.hero].events[id]; return m ? walk(e, { route: ROUTES[m.route] ?? 'ami', memories: memories(p, e.hero), adult, pick: s => { const i = s.options.findIndex(o => o.key === m.choice); return i >= 0 ? i : Math.max(0, s.options.findIndex(o => o.adult === false)); } }) : []; }

// --- Relation ---------------------------------------------------------------------------------------------------
export const canChoose = (p, name) => p.affinityLevel(name) >= 4;
// Libre, réversible, sans coût ni perte. null revient à « pas encore ».
export function setRoute(p, name, route) { if (!canChoose(p, name) || !(route === null || ROUTES[route])) return false; p.data.heroes[name].route = route; p.save(); return true; }

// --- Discussions, cadeaux, activités ----------------------------------------------------------------------------
export const canTalk = (p, name) => !book(p).day.talked.includes(name) && p.data.evening.moments > 0;
export function talkOf(p, name) { const all = CAST[name].talks, n = p.affinityLevel(name) >= 2 ? all.length : 4; return all[(book(p).talks[name] ?? 0) % n]; }
const bump = (p, name, gain) => { const a = p.affinityLevel(name), b = p.addAffinity(name, gain); p.collect(); return { gain, level: b, up: b > a }; };
export function finishTalk(p, name) { if (!canTalk(p, name) || !p.spendMoment()) return null; const b = book(p); b.talks[name] = (b.talks[name] ?? 0) + 1; b.day.talked.push(name); return bump(p, name, GAIN.talk); }
export const taste = (name, id) => (CAST[name].love.includes(id) ? 'love' : CAST[name].like.includes(id) ? 'like' : 'meh');
export const known = (p, name, id) => book(p).gifts.includes(`${name}:${id}`);
export function give(p, name, id) {
  const g = giftById[id], b = book(p); if (!g || !p.data.heroes[name]?.unlocked || b.day.gifted.includes(name) || !p.pay(g.cost)) return null;
  b.day.gifted.push(name); if (!known(p, name, id)) b.gifts.push(`${name}:${id}`); const t = taste(name, id); return { taste: t, text: CAST[name].thanks[t], ...bump(p, name, t === 'meh' ? GAIN.small : GAIN.gift) };
}
// Meilleur résultat par épreuve, en plus du record général du Profil : { stars, best }.
export function keepScore(p, id, variant, level, { stars, score }) { const l = book(p).scores[id] ??= {}, m = l[variant] ??= { stars: 0, best: 0, level: 0 }; if (stars > m.stars) m.stars = stars; if (stars && level > m.level) m.level = level; if (score > m.best) m.best = score; return m; }
export const scoreOf = (p, id, variant) => book(p).scores[id]?.[variant] ?? null;
export const canAct = (p, name) => !!p.data.heroes[name]?.unlocked && !book(p).day.acted.includes(name) && p.data.evening.moments > 0;
// Une activité à deux (mini-jeu, sources, jardin, cinéma) : un moment, +4, une fois par soirée et par pilote.
export function activity(p, name) { if (!canAct(p, name) || !p.spendMoment()) return null; book(p).day.acted.push(name); return bump(p, name, GAIN.activity); }

// --- Travailler ----------------------------------------------------------------------------------------------------
// Une séance (atelier, recherche, infirmerie) coûte un moment, puis reste ouverte jusqu'au moment suivant.
export const working = (p, kind) => book(p).day.work === `${kind}:${p.data.evening.moments}`;
export function work(p, kind) { if (working(p, kind)) return true; if (!p.spendMoment()) return false; book(p).day.work = `${kind}:${p.data.evening.moments}`; p.save(); return true; }
export function train(p, name) { if (!p.data.heroes[name]?.unlocked || !p.spendMoment()) return null; const xp = Math.round((90 + 6 * p.data.heroes[name].level) * (1 + helpRule(p, 'training'))); return { xp, up: p.addHeroXp(name, xp), ...(p.save(), {}) }; }

// --- Conversations surprises -----------------------------------------------------------------------------------------
export const duosReady = p => DUOS.filter(d => d.pair.every(n => p.data.heroes[n]?.unlocked && gone(p) !== n && p.affinityLevel(n) >= d.level) && d.steps.every(s => !CAST[s.who] || p.data.heroes[s.who]?.unlocked));
export const duoSeen = (p, id) => book(p).duos.includes(id);
export function hearDuo(p, id) { const b = book(p), d = DUOS.find(x => x.id === id); if (!d) return null; if (b.duos.includes(id)) return []; b.duos.push(id); return d.pair.map(n => ({ name: n, ...bump(p, n, GAIN.talk) })); }

// --- Appartements ------------------------------------------------------------------------------------------------------
export const hasDecor = (p, id) => book(p).decor.includes(id);
export function buyDecor(p, id) { const o = CAST[id.split('-')[0]]?.decor.find(x => x.id === id); if (!o || hasDecor(p, id) || !p.pay(o.cost)) return false; book(p).decor.push(id); p.save(); return true; }
// Aurora meuble une pièce vide : un objet par événement vécu, selon le choix fait.
export const objectsOf = (p, name) => Object.entries(CAST[name].objects ?? {}).flatMap(([id, by]) => { const o = by[p.data.heroes[name].events[id]?.choice]; return o ? [{ id, name: o[0], text: o[1] }] : []; });

// Où elle en est de ce qu'elle veut : 0 au début, 1 à mi-chemin, 2 quand ses dix événements sont vécus.
export const stage = (p, name) => { const n = CAST[name].events.filter(e => p.data.heroes[name].events[e.id]).length; return STAGES.filter(s => n >= s).length - 1; };
export const path = (p, name) => PATHS[name].slice(0, stage(p, name) + 1);

// --- Le matin ------------------------------------------------------------------------------------------------------------
// Marcus lit les trains au micro, même ceux qui ne passent plus : trois par matin, sans hasard, et un convoi de la veille s'il y en a eu un.
export function trains(p) { const e = p.data.evening.count, n = TRAINS.length, a = [0, 1, 2].map(i => TRAINS[(e * 3 + i) % n]), done = p.data.history?.[0]; return { trains: a, last: done?.won ? bible.maps[done.map]?.name ?? null : null }; }

export const nextNight = p => { const r = p.nextEvening(); book(p); p.save(); return r; };
export const roomsReady = p => ROOMS.filter(r => isOpen(p, r.id)).length;
