// Romances et amitiés : le refus ne coûte rien, le contenu adulte reste derrière son option, « la suite » vaut autant des deux côtés.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Profile } from '../src/meta/profile.js';
import { CAST, NAMES, EVENTS, EPILOGUES, RESIDENTS, ROOMS, walk, offered } from '../src/data/elysium/index.js';
import * as L from '../src/ui/elysium/life.js';

const people = new Set([...NAMES, ...RESIDENTS.map(r => r.name), 'Vous', 'Filou', 'Mateo', 'Yann', 'Vesper']);
const scenes = n => [...CAST[n].events.slice(8), Object.values(EPILOGUES).find(e => e.hero === n)];
const asks = (steps, route, out = []) => { for (const s of steps) { if (s.route && s.route !== route) continue; if (s.options) out.push(s); else if (s.steps) asks(s.steps, route, out); } return out; };
const adultLines = (steps, out = []) => { for (const s of steps) { if (s.text && s.adult === true) out.push(s.text); for (const o of s.options ?? []) { if (o.adult === true) out.push(o.label); adultLines(o.steps, out); } if (s.steps) adultLines(s.steps, out); } return out; };
const full = () => { const p = new Profile(); for (const n of NAMES) { p.unlock('heroes', n); p.data.heroes[n].affinity = 90; } for (let i = 1; i <= 20; i++) p.data.campaign.done[i] = {}; p.data.campaign.chapter = 20; return p; };
const every = (e, route, adult) => asks(e.steps, route).flatMap(s => offered(s, adult).map((_, i) => walk(e, { route, adult, pick: () => i })));

test('contenu adulte coupé : aucune réplique ni aucun choix réservé ; actif : la scène va jusqu’au fondu', () => {
  for (const n of NAMES) for (const e of scenes(n)) {
    const kept = new Set(adultLines(e.steps)); assert.ok(kept.size, e.id); assert.ok(!adultLines(e.steps.filter(s => s.route === 'ami')).length, `${e.id} : l’amitié n’a rien à réserver`);
    for (const l of every(e, 'romance', false)) for (const s of l) { assert.ok(!kept.has(s.text), `${e.id} : ${s.text}`); assert.ok(!/vous embrasse(?! (sur (la|le|une|votre)|la joue|la paume|la tempe|le front|le bout|l’oreille|le nez))/.test(s.text), `${e.id} : ${s.text}`); }
    const last = walk(e, { route: 'romance', adult: true }).at(-1), soft = walk(e, { route: 'romance', adult: false }).at(-1); assert.ok(kept.has(last.text), e.id); assert.notEqual(last.text, soft.text, e.id);
    for (const a of [true, false]) for (const s of asks(e.steps, 'romance')) assert.ok(offered(s, a).filter(o => !o.stop).length >= 2, `${e.id} : il reste deux réponses`);
  }
});
test('chaque héroïne peut entendre « non » : le gain est le même, l’affinité et les récompenses restent', () => {
  for (const n of NAMES) {
    const e = CAST[n].events[8], opts = asks(e.steps, 'romance')[0].options, no = opts.find(o => o.stop); assert.ok(no && !no.hurt, n); assert.equal(opts.filter(o => o.stop).length, 1);
    const run = key => { const p = full(); L.setRoute(p, n, 'romance'); const r = L.finishEvent(p, e.id, key); return { p, r }; }, a = run(no.key), b = run(opts[0].key);
    assert.equal(a.r.gain, b.r.gain, n); assert.equal(a.p.data.heroes[n].affinity, b.p.data.heroes[n].affinity); assert.equal(a.p.data.heroes[n].route, 'amitié'); assert.ok(a.r.refused);
    const st = () => L.eventsOf(a.p, n).map(x => x.state); assert.equal(st()[8], 'vu'); assert.equal(st()[9], 'ouvert', `${n} : l’amitié continue`);
    // Changer d'avis : la scène se rejoue, sans rien gagner ni perdre.
    const now = a.p.data.heroes[n].affinity; L.setRoute(a.p, n, 'romance'); assert.equal(st()[8], 'ouvert'); assert.equal(st()[9], 'avant'); assert.equal(L.finishEvent(a.p, e.id, opts[0].key).gain, 0); assert.equal(a.p.data.heroes[n].affinity, now); assert.equal(st()[8], 'vu'); assert.equal(st()[9], 'ouvert');
    const talk = walk(e, { route: 'romance', adult: false, pick: s => s.options.findIndex(o => o.stop) }); assert.ok(talk.at(-1).text === no.steps.at(-1).text, `${n} : la scène s’arrête au refus`);
  }
});
test('« la suite » : vingt scènes, deux versions de même poids, de vrais choix, dans une salle qui existe', () => {
  assert.equal(Object.keys(EPILOGUES).length, 20); assert.equal(Object.keys(EVENTS).length, 200); const seen = new Set();
  for (const n of NAMES) for (const e of [Object.values(EPILOGUES).find(x => x.hero === n)]) {
    assert.ok(e.name && ROOMS.some(r => r.id === e.place), e.id); const size = {};
    for (const route of ['ami', 'romance']) for (const adult of [true, false]) for (const l of every(e, route, adult)) { const k = l.filter(s => s.who); assert.ok(k.length >= 9 && k.length <= 20, `${e.id} ${route} : ${k.length}`); for (const s of k) assert.ok(people.has(s.who), `${e.id} : ${s.who}`); size[route] = l.length; }
    assert.ok(Math.abs(size.ami - size.romance) <= 6, `${e.id} : ${size.ami} / ${size.romance}`);
    for (const route of ['ami', 'romance']) for (const s of asks(e.steps, route)) for (const o of s.options) { assert.ok(o.memory && !seen.has(o.memory)); seen.add(o.memory); }
    // Elle se souvient : les répliques à condition citent un événement et un choix de la même pilote qui existent.
    const when = [], dig = l => { for (const s of l) { if (s.when) when.push(s.when); for (const o of s.options ?? []) dig(o.steps); if (s.steps) dig(s.steps); } }; dig(e.steps); assert.ok(when.length >= 3, e.id);
    for (const w of when) { const src = EVENTS['EVT' + String(w.event).padStart(3, '0')]; assert.equal(src.hero, n, e.id); assert.ok(['ami', 'romance'].some(r => asks(src.steps, r).some(s => s.options.some(o => o.key === w.key))), `${e.id} : ${w.event}=${w.key}`); }
  }
});
test('« la suite » attend deux soirs après le dixième moment, se vit une fois et se relit', () => {
  const p = full(), n = 'Ashley'; L.setRoute(p, n, 'romance'); for (const e of CAST[n].events) { if (!p.data.evening.moments) L.nextNight(p); L.finishEvent(p, e.id, asks(e.steps, L.eventIndex(e.id) > 7 ? 'romance' : 'ami')[0].options[0].key); }
  assert.equal(L.epilogueOf(p, n).state, 'avant'); assert.equal(L.nextMoment(p, n), null); L.nextNight(p); L.nextNight(p); const e = L.nextMoment(p, n); assert.equal(e.id, 'EPI01'); const o = asks(e.steps, 'romance')[0].options[0], r = L.finishEvent(p, e.id, o.key); assert.equal(r.gain, L.GAIN.activity); assert.equal(L.epilogueOf(p, n).memory, o.memory);
  const again = new Profile(JSON.parse(p.export())); assert.equal(L.memoryText(again, 'EPI01'), o.memory); assert.ok(L.replay(again, 'EPI01', false).length > 10); assert.equal(L.memories(again, n)[1], again.data.heroes[n].events.EVT001.choice); assert.equal(L.nextMoment(again, n), null);
});
test('un souvenir réservé se relit en version sobre quand le contenu adulte est coupé', () => {
  const p = full(), h = p.data.heroes.Sasha; h.route = 'romance'; h.events.EVT100 = { choice: 'baiser', route: 'romance', at: 0 }; assert.match(L.memoryText(p, 'EVT100', true), /./); assert.notEqual(L.memoryText(p, 'EVT100', true), L.memoryText(p, 'EVT100', false)); assert.ok(L.replay(p, 'EVT100', false).some(s => s.choice === 'paume')); assert.ok(L.replay(p, 'EVT100', true).some(s => s.choice === 'baiser'));
});
test('« la suite » : ni doublon, ni mot grossier, ni accord qui suppose le genre du joueur', () => {
  const all = [], dig = (l, id) => { for (const s of l) { for (const k of ['text', 'ask']) if (s[k]) all.push([s[k], id]); for (const o of s.options ?? []) { all.push([o.label, id], [o.memory, id]); dig(o.steps, id); } if (s.steps) dig(s.steps, id); } };
  for (const e of [...Object.values(EVENTS), ...Object.values(EPILOGUES)]) dig(e.steps, e.id); const seen = new Map();
  for (const [t, id] of all) { if (t.length > 45) { assert.ok(!seen.has(t), `${id} répète ${seen.get(t)} : ${t}`); seen.set(t, id); } if (!id.startsWith('EPI')) continue; assert.ok(!/[|@#]|=>|·|undefined/.test(t), `${id} : ${t}`); assert.ok(!/(?<!\p{L})(putain|merde|connard|conne?|salaud|bordel|chier|foutre|pute|cul|lycée|écolière|adolescent|fillette)(?!\p{L})/iu.test(t), `${id} : ${t}`); assert.ok(!/(?<!\p{L})(vous êtes|tu es|t’es|vous étiez|tu étais) (\p{L}+ )?(\p{L}+é|prêt|seul|assis|revenu|venu|content|heureux|beau|fatigué)(?!\p{L})/iu.test(t), `${id} : ${t}`); }
});
