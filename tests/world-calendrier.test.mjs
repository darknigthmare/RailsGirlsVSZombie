// Classic Siege : l'événement mineur du jour 5 et le majeur du jour 8 (D193), et la reprise des parties d'avant (D194).
import test from 'node:test';
import assert from 'node:assert/strict';
import { Siege, STEP } from '../src/sim/siege.js';
import { DAY_EVENTS, rollDayEvent } from '../src/sim/dayevents.js';
import { CARDS } from '../src/sim/cards.js';
import { visibility } from '../src/sim/weather.js';
import { Journal, READS, VERSION, replay } from '../src/ui/journal.js';
import { Robot } from '../tools/balance/robot.mjs';
import { shop } from '../src/ui/screens/evening.js';
import { setLang, english, say } from '../src/ui/text.js';

// Joue sans horde jusqu'au soir demandé : seul le calendrier compte ici.
const evening = (s, day) => { while (s.day < day || s.phase !== 'shop') { if (s.phase !== 'combat') s.startDay(); s.queue = []; s.foes = []; s.step(STEP, {}); s.events.length = 0; } return s; };
const calendar = config => { const s = new Siege(config), out = []; for (let d = 1; d < s.lastDay; d++) { evening(s, d); out[d + 1] = s.nextEvent; const told = s.nextEvent, sky = s.nextWeather; s.startDay(); assert.equal(s.dayEvent, told, 'le jour tient ce que la veille annonce'); assert.equal(s.weather, sky); s.charge = 0; } return out; };

test('Classic Siege : mineur au jour 5, majeur au jour 8, rien les autres jours', () => {
  const seen = new Set(); for (let seed = 1; seed <= 6; seed++) calendar({ seed }).forEach((id, d) => { if (d === 5) assert.equal(DAY_EVENTS[id].weight, 'Mineur'); else if (d === 8) assert.equal(DAY_EVENTS[id].weight, 'Majeur'); else assert.equal(id, null, `jour ${d}`); });
  for (let seed = 1; seed <= 60; seed++) for (const d of [5, 8]) seen.add(rollDayEvent(new Siege({ seed }), d)); assert.equal(seen.size, 10);
});
test('le ciel reste sans effet : seuls la pluie et le brouillard de l’événement comptent', () => {
  const s = evening(new Siege({ seed: 3 }), 4); s.nextWeather = 'MET06'; s.nextEvent = 'EVH03'; s.startDay(); assert.equal(s.rules.weather, false); assert.equal(visibility(s), 99); assert.equal(s.sum('damage', { element: 'Électricité' }), 0);
  const f = evening(new Siege({ seed: 3 }), 4); f.nextWeather = 'MET06'; f.nextEvent = 'EVH01'; f.startDay(); assert.equal(visibility(f), 20);
});
test('Grand Siège, missions et parties d’avant : pas de calendrier ; Siège complet et défi du jour gardent leurs événements libres', () => {
  for (const c of [{ scale: 'grand' }, { calendar: false }, { mission: { id: 'X' } }]) assert.equal(new Siege(c).rules.events, false, JSON.stringify(c));
  for (const c of [{ full: true }, { mode: 'MODE009', date: '2030-01-01' }]) { const r = new Siege(c).rules; assert.equal(r.events, true); assert.equal(r.calendar, undefined); }
});
test('une partie enregistrée avant le changement se reprend à l’identique et finit sans événement', async () => {
  const config = { seed: 21, mode: 'MODE001', crisis: '0' }, make = c => new Siege(structuredClone(c)), old = make({ ...config, calendar: false, walls: false, threat0: 0.7, rhythm: false }), j = new Journal(config);
  const robot = new Robot(old, 'bon'); while (old.day < 5 || old.dayTime < 5) { if (old.phase !== 'combat') { assert.notEqual(old.phase, 'defeat'); old.startDay(); j.act('startDay'); } old.step(STEP, j.step(robot.input())); old.events.length = 0; }
  const text = j.text(old), d = JSON.parse(text); d.v = 2; assert.deepEqual(READS, [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, VERSION]);
  const r = await replay(JSON.stringify(d), make, STEP); assert.equal(r.game.day, 5); assert.equal(r.game.dayEvent, null); assert.equal(r.game.stats.kills, old.stats.kills);
  // Réenregistrée sous la nouvelle version, elle garde ses règles.
  const again = JSON.parse(r.journal.text(r.game)); assert.equal(again.v, VERSION); assert.equal(again.config.calendar, false); assert.equal((await replay(JSON.stringify(again), make, STEP)).game.dayEvent, null);
});
test('le calendrier n’ajoute pas à la boutique des cartes qui ne serviraient qu’un jour sur dix', () => {
  const classic = new Siege(), full = new Siege({ full: true }); for (const id of ['U088', 'U115', 'U146', 'U167', 'U175']) { const c = CARDS.find(o => o.id === id); assert.ok(!c.needs(classic), id); assert.ok(c.needs(full), id); }
});
test('l’annonce de la veille dit le poids, l’effet et la réponse, dans les deux langues', async () => {
  const s = evening(new Siege({ seed: 5 }), 7); s.nextEvent = 'EVH08'; const text = () => String(shop.tomorrow(s, false).raw ?? shop.tomorrow(s, false));
  assert.match(text(), /Événement majeur, Mutation/); assert.match(text(), /abattre les mutants en premier/); await english(); setLang('en');
  try { assert.match(text(), /Major event, Mutation/); assert.match(text(), /drop the mutants first/i); assert.equal(say('Rail bloqué'), 'Rail blocked'); } finally { setLang('fr'); }
});
