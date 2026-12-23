// Elysium : les textes existent tous, sont bien formés et sans doublon ; les règles de vie tiennent sur une longue partie.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bible } from '../src/sim/core.js';
import { Profile } from '../src/meta/profile.js';
import { MISSIONS } from '../src/meta/missions.js';
import { CAST, NAMES, EVENTS, DUOS, GIFTS, RESIDENTS, ROOMS, LEVELS, giftById, walk } from '../src/data/elysium/index.js';
import * as L from '../src/ui/elysium/life.js';

const people = new Set([...NAMES, ...RESIDENTS.map(r => r.name), 'Vous', 'Filou', 'Mateo', 'Yann', 'Vesper', 'Homme', 'Unité 6']);
const lines = l => l.filter(s => s.who);
const choices = (steps, route, out = []) => { for (const s of steps) { if (s.route && s.route !== route) continue; if (s.options) out.push(s); else if (s.steps) choices(s.steps, route, out); } return out; };
const full = () => { const p = new Profile(); for (const n of NAMES) p.unlock('heroes', n); for (let i = 1; i <= 20; i++) p.data.campaign.done[i] = {}; p.data.campaign.chapter = 20; return p; };

test('les 200 événements de la bible sont écrits, dix par héroïne', () => {
  assert.equal(Object.keys(EVENTS).length, 200);
  for (const [id, b] of Object.entries(bible.events)) { const e = EVENTS[id]; assert.ok(e, id); assert.equal(e.hero, b.hero); assert.equal(e.name, b.name); assert.ok(ROOMS.some(r => r.id === e.place) || bible.maps[e.place], `${id} : lieu ${e.place}`); }
  for (const n of NAMES) assert.equal(CAST[n].events.length, 10);
});
test('chaque version compte 10 à 20 répliques attribuées, un choix, et des réponses différentes', () => {
  for (const e of Object.values(EVENTS)) for (const route of ['ami', 'romance']) {
    const c = choices(e.steps, route); assert.ok(c.length >= 1, `${e.id} ${route} sans choix`);
    for (const s of c) { assert.ok(s.options.length >= 2, e.id); assert.equal(new Set(s.options.map(o => o.key)).size, s.options.length); for (const o of s.options) { assert.ok(o.label && o.memory && o.steps.length, `${e.id} ${o.key}`); } assert.equal(new Set(s.options.map(o => JSON.stringify(o.steps))).size, s.options.length, `${e.id} : choix sans effet`); }
    for (let i = 0; i < c[0].options.length; i++) { const l = walk(e, { route, pick: () => i }), n = lines(l).length; assert.ok(n >= 10 && n <= 20, `${e.id} ${route} choix ${i} : ${n} répliques`); for (const s of lines(l)) assert.ok(people.has(s.who), `${e.id} : ${s.who}`); }
  }
});
test('les événements 9 et 10 ont une version amitié et une version romance, de même longueur', () => {
  for (const n of NAMES) { let a = 0, r = 0; for (const e of CAST[n].events.slice(8)) { const f = walk(e, { route: 'ami' }), g = walk(e, { route: 'romance' }); assert.notDeepEqual(f, g, e.id); assert.ok(e.steps.filter(s => s.route).length === 2, e.id); a += f.length; r += g.length; } assert.ok(Math.abs(a - r) <= 10, `${n} : ${a} / ${r}`); }
});
test('aucun doublon, aucun texte vide, aucun mot grossier, aucune marque de code oubliée', () => {
  const seen = new Map(), all = []; const see = (t, where) => { assert.ok(t && t.trim(), where); assert.ok(!/[|@#]|=>|undefined|TODO|lorem/i.test(t), `${where} : ${t}`); assert.ok(!/·/.test(t), `${where} : ${t}`); all.push([t, where]); if (t.length > 45) { assert.ok(!seen.has(t), `${where} répète ${seen.get(t)} : ${t}`); seen.set(t, where); } };
  const dig = (steps, id) => { for (const s of steps) { if (s.text) see(s.text, id); if (s.ask) see(s.ask, id); for (const o of s.options ?? []) { see(o.label, id); see(o.memory, id); dig(o.steps, id); } if (s.steps) dig(s.steps, id); } };
  for (const e of Object.values(EVENTS)) dig(e.steps, e.id); for (const d of DUOS) dig(d.steps, d.id);
  for (const n of NAMES) { const c = CAST[n]; for (const t of c.talks) { see(t.open, t.id); for (const r of t.replies) { see(r.label, t.id); see(r.text, t.id); } } for (const d of c.decor) see(d.text, d.id); for (const t of Object.values(c.thanks)) see(t, n); see(c.home.text, n); }
  for (const g of GIFTS) see(g.text, g.id); for (const r of RESIDENTS) for (const t of r.lines) see(t, r.name); for (const r of ROOMS) { see(r.text, r.id); see(r.raw, r.id); }
  const rude = /(?<![\p{L}])(putain|merde|connard|connasse|conne|salaud|bordel|enfoiré|chier|chiante?|foutre|pute|cul)(?![\p{L}])/iu, minor = /lycée|écolière|adolescent|fillette|collégienne/i; for (const [t, w] of all) { assert.ok(!rude.test(t), `${w} : ${t}`); assert.ok(!minor.test(t), `${w} : ${t}`); }
});
test('discussions, cadeaux et goûts', () => {
  assert.equal(GIFTS.length, 24); const tastes = new Set();
  for (const n of NAMES) { const c = CAST[n]; assert.equal(c.talks.length, 8); for (const t of c.talks) assert.equal(t.replies.length, 2); assert.equal(c.love.length, 3); assert.equal(c.like.length, 4); for (const g of [...c.love, ...c.like]) assert.ok(giftById[g], `${n} ${g}`); assert.equal(new Set([...c.love, ...c.like]).size, 7, n); tastes.add(c.love.join() + c.like.join()); }
  assert.equal(tastes.size, 20);
});
test('36 salles sur six niveaux, 40 habitants adultes, des duos pour chaque paire', () => {
  assert.equal(LEVELS.length, 6); assert.deepEqual(ROOMS.map(r => r.id), Array.from({ length: 36 }, (_, i) => 'Q' + String(i + 1).padStart(2, '0')));
  assert.equal(RESIDENTS.length, 40); for (const r of RESIDENTS) { assert.ok(r.age >= 18, r.name); assert.equal(r.lines.length, 3); assert.equal(r.where.length, 4); for (const w of r.where) assert.ok(ROOMS.some(o => o.id === w), r.name); }
  for (const id of Object.keys(bible.duos)) assert.equal(DUOS.filter(d => d.duo === id).length, 2, id); for (const d of DUOS) { const n = lines(walk(d)).length; assert.ok(n >= 8 && n <= 20, `${d.id} : ${n}`); }
});
test('vingt appartements distincts, cinq décorations chacun ; Aurora part de rien et choisit dix objets', () => {
  assert.equal(new Set(NAMES.map(n => CAST[n].home.style)).size, 20); for (const n of NAMES) assert.equal(CAST[n].decor.length, 5);
  for (const e of CAST.Aurora.events) for (const route of ['ami', 'romance']) for (const s of choices(e.steps, route)) for (const o of s.options) assert.ok(CAST.Aurora.objects[e.id][o.key], `${e.id} ${o.key}`);
});
test('les événements de mission se passent sur la carte de leur mission', () => { for (const m of MISSIONS.filter(o => o.event)) if (m.event !== 'EVT046') assert.equal(EVENTS[m.event].place, m.map, m.event); });

test('une soirée : trois moments, une discussion, une activité et un cadeau par pilote', () => {
  const p = new Profile(); p.grant({ R07: 1000 }); assert.equal(L.hour(p), '18 h');
  assert.equal(L.finishTalk(p, 'Ashley').gain, 2); assert.equal(L.finishTalk(p, 'Ashley'), null); assert.equal(L.activity(p, 'Ashley').gain, 4); assert.equal(L.activity(p, 'Ashley'), null);
  assert.equal(L.give(p, 'Ashley', CAST.Ashley.love[0]).gain, 5); assert.equal(L.give(p, 'Ashley', CAST.Ashley.love[1]), null); const meh = GIFTS.find(g => L.taste('Raven', g.id) === 'meh'); assert.equal(L.give(p, 'Raven', meh.id).gain, 2);
  assert.equal(p.data.heroes.Ashley.affinity, 11); assert.equal(L.finishTalk(p, 'Raven').gain, 2); assert.equal(L.finishTalk(p, 'Ashley'), null); assert.equal(L.hour(p), 'La nuit'); assert.equal(L.train(p, 'Raven'), null);
  L.nextNight(p); assert.equal(L.hour(p), '18 h'); assert.ok(L.canTalk(p, 'Ashley')); assert.ok(L.work(p, 'craft')); assert.equal(p.data.evening.moments, 2); assert.ok(L.work(p, 'craft')); assert.equal(p.data.evening.moments, 2);
});
test('les événements suivent les paliers, la relation est libre et réversible, le souvenir reste', () => {
  const p = full(), h = p.data.heroes.Raven, state = i => L.eventsOf(p, 'Raven')[i].state;
  assert.equal(state(0), 'ouvert'); assert.equal(state(1), 'palier'); assert.equal(L.setRoute(p, 'Raven', 'romance'), false); p.addAffinity('Raven', 90); assert.equal(state(8), 'route'); assert.equal(state(7), 'ouvert');
  assert.ok(L.setRoute(p, 'Raven', 'romance')); assert.equal(state(8), 'ouvert'); assert.equal(state(9), 'avant'); assert.ok(L.setRoute(p, 'Raven', 'amitié')); assert.equal(h.affinity, 90); assert.ok(L.setRoute(p, 'Raven', 'romance'));
  const e = CAST.Raven.events[8], key = choices(e.steps, 'romance')[0].options[0].key, r = L.finishEvent(p, e.id, key); assert.ok(r.memory); assert.deepEqual({ ...h.events[e.id] }, { choice: key, route: 'romance', at: 0 }); assert.equal(L.memoryText(p, e.id), r.memory); assert.ok(L.replay(p, e.id).length > 10); assert.equal(state(9), 'ouvert');
  assert.equal(L.finishEvent(p, e.id, key), null); const again = new Profile(JSON.parse(p.export())); assert.equal(L.memoryText(again, e.id), r.memory);
});
test('même récompense pour l’amitié et la romance', () => {
  const run = route => { const p = full(); for (const n of NAMES) { p.data.heroes[n].affinity = 86; L.setRoute(p, n, route); } let gain = 0; for (const n of NAMES) for (const e of CAST[n].events.slice(8)) { if (!p.data.evening.moments) L.nextNight(p); const o = choices(e.steps, L.ROUTES[route])[0].options[0]; gain += L.finishEvent(p, e.id, o.key).gain; } return gain; };
  assert.equal(run('amitié'), run('romance'));
});
test('une longue partie vit les 200 événements et entend toutes les conversations', () => {
  const p = full(); let n = 0, seen = 0; for (; n < 2500 && seen < 200; n++) {
    for (const h of [...NAMES].sort((a, b) => p.data.heroes[a].affinity - p.data.heroes[b].affinity)) { if (!p.data.evening.moments) break; if (L.canChoose(p, h) && !p.data.heroes[h].route) L.setRoute(p, h, n % 2 ? 'amitié' : 'romance'); const e = L.nextEvent(p, h);
      if (e) { const o = choices(e.steps, L.ROUTES[p.data.heroes[h].route] ?? 'ami')[0].options.find(x => !x.hurt); assert.ok(L.finishEvent(p, e.id, o.key), e.id); seen++; } else if (L.canTalk(p, h)) L.finishTalk(p, h); else L.activity(p, h); }
    L.nextNight(p);
  }
  assert.equal(seen, 200); assert.equal(L.objectsOf(p, 'Aurora').length, 10); assert.equal(L.duosReady(p).length, 30); for (const d of L.duosReady(p)) L.hearDuo(p, d.id); assert.equal(L.hearDuo(p, 'DU01-1').length, 0);
});
test('le dépôt grandit : présences valides à chaque chapitre et à chaque heure', () => {
  for (let c = 1; c <= 20; c++) { const p = full(); p.data.campaign.chapter = c; let open = L.roomsReady(p); assert.ok(open >= 7); for (let s = 0; s < 4; s++) { p.data.evening.moments = 3 - s; for (const n of NAMES) assert.ok(L.isOpen(p, L.whereIs(p, n)), `${n} ${c}`); for (const r of L.people(p)) assert.ok(L.isOpen(p, r.at), `${r.name} ${c}`); } if (c === 20) assert.equal(open, 36); }
});
test('la pilote partie seule est absente des salles, et un de ses événements la ramène', () => {
  const p = full(); p.data.campaign.away = { name: 'Freya' }; assert.equal(L.gone(p), 'Freya'); assert.ok(!L.recruited(p).includes('Freya')); assert.equal(L.eventsOf(p, 'Freya')[0].state, 'ouvert'); const e = CAST.Freya.events[0]; L.finishEvent(p, e.id, choices(e.steps, 'ami')[0].options[0].key); assert.equal(L.gone(p), null);
});
