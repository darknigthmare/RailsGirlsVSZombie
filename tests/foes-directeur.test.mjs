// Directeur : tirage de référence intact, faune des cartes, vingt formations, annonces et plafonds.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Siege, STEP, SLOTS, bible, data } from '../src/sim/siege.js';
import { ROSTERS, FORMATIONS, roster, schedule, formation, special } from '../src/sim/director.js';
import { INFECTED, MAX_FOES } from '../src/sim/infected.js';

const MODE = Object.keys(bible.modes)[0], full = (more = {}) => { const s = new Siege({ seed: 1, ...more.config }); Object.assign(s.rules, { fullRoster: true }, more.rules);
  s.day = more.day ?? 1; return s; };
const costOf = e => (e.mutation ? Math.ceil(INFECTED[e.id].cost * 1.25) : INFECTED[e.id].cost), total = list => list.reduce((n, e) => n + costOf(e), 0);
const budget = (s, day) => Math.floor(s.rules.threat[day - 1] * s.rules.density * s.rules.crisis * (s.pace ?? 1));

test('par défaut, le Classic Siege tire ses quatre espèces, tout le budget, sans mutation', () => {
  for (let seed = 1; seed <= 6; seed++) for (let day = 1; day <= 10; day++) {
    const s = new Siege({ seed, mode: MODE }); s.day = day; const list = schedule(s);
      assert.ok(list.every(e => data.infected[e.id] && data.infected[e.id].fromDay <= day && !e.mutation && !e.formation)); const left = budget(s, day) - total(list);
      assert.ok(left >= 0 && left <= 1, `${left}`);
  }
});
test('le tirage de référence est celui d’origine, à l’infecté près', () => {
  // Recopie de l'ancien directeur : même hasard, mêmes entrées.
  const old = s => { const { hordeRandom: random, day, rules } = s, pool = Object.entries(data.infected).filter(([, z]) => z.fromDay <= day).map(([id, z]) => ({ id, ...z })),
    sum = Math.floor(rules.threat[day - 1] * rules.density * rules.crisis), list = []; let start = 0, carry = 0;
    data.rhythm.duration.forEach((share, i) => { const length = share * rules.days[day - 1]; let b = sum * data.rhythm.budget[i] + carry;
    while (b >= 1) { const options = pool.filter(z => z.cost <= b); let roll = random() * options.reduce((n, z) => n + z.weight, 0);
    const z = options.find(o => (roll -= o.weight) < 0) ?? options[0]; b -= z.cost; list.push({ id: z.id, at: start + random() * length, ...s.map.mouth(random, day) }); } carry = b;
    start += length; }); return list.sort((a, b) => a.at - b.at); };
  for (const day of [1, 4, 7, 10]) { const a = new Siege({ seed: day, rhythm: false }), b = new Siege({ seed: day }); a.day = b.day = day; assert.deepEqual(schedule(a), old(b)); }
  // Depuis D287, les jours 3 et 7 rangent autrement la même horde ; les huit autres restent ceux d'origine.
  for (let day = 1; day <= 10; day++) { const a = new Siege({ seed: day }), b = new Siege({ seed: day }); a.day = b.day = day; const now = schedule(a), was = old(b); if (day !== 3 && day !== 7) assert.deepEqual(now, was); else { assert.deepEqual(now.map(e => e.id).sort(), was.map(e => e.id).sort()); assert.notDeepEqual(now, was); } }
});
test('les vingt cartes ont une faune, et les 80 infectés vivent quelque part hors du final', () => {
  assert.equal(Object.keys(ROSTERS).length, 20); const seen = new Set();
  for (const id of Object.keys(bible.maps)) { const list = ROSTERS[id]; assert.ok(list.length >= 12, id); assert.ok(list.some(z => z.fromDay === 1)); for (const z of list) {
    assert.ok(INFECTED[z.id] && z.weight > 0 && z.fromDay >= 1 && z.fromDay <= 10, id + z.id); if (id !== 'M020') seen.add(z.id); } }
  assert.deepEqual(Object.keys(bible.infected).filter(id => !seen.has(id)), []);
});
test('chaque carte, chaque jour : budget exact, entrées dans la journée, faune du lieu', () => {
  for (const map of Object.keys(bible.maps)) for (let day = 1; day <= 10; day++) {
    const s = full({ config: { map, seed: day * 7 }, day }), list = schedule(s), length = s.rules.days[day - 1], names = new Set(roster(s).map(z => z.id)); assert.ok(list.length, map);
      assert.ok(total(list) <= budget(s, day) && total(list) > budget(s, day) - 3, `${map} j${day} : ${total(list)}/${budget(s, day)}`);
    for (const [i, e] of list.entries()) { assert.ok(names.has(e.id)); assert.ok(e.at >= 0 && e.at < length && Number.isFinite(e.x) && Number.isFinite(e.z), map);
      assert.ok(!i || e.at >= list[i - 1].at); if (e.mutation) assert.ok(day >= 8); }
  }
});
test('les vingt formations se posent, avec leur composition', () => {
  assert.equal(Object.keys(FORMATIONS).length, 20);
  for (const id in FORMATIONS) { const s = full({ day: 10, config: { map: 'M020' }, rules: { mutationRate: 0 } }), list = formation(s, id, 90, 0), ids = list.map(e => e.id),
    has = z => ids.includes(z); assert.ok(list.length >= 2, id); assert.ok(total(list) <= 90, id); assert.ok(list[0].formation === id && list.filter(e => e.lead).length === 1, id);
    if (id === 'HF02') assert.ok(Math.max(...list.map(e => e.x)) - Math.min(...list.map(e => e.x)) > 9); if (id === 'HF03') assert.ok(list.every(e => Math.abs(e.x - list[0].x) < 1e-6));
      if (id === 'HF05') assert.ok(ids.filter(z => z === 'Z001').length === 6 && has('Z021'));
    if (id === 'HF09') assert.ok(has('Z003') && has('Z001')); if (id === 'HF12') assert.ok(ids.filter(z => z === 'Z031').length % 3 === 0);
      if (id === 'HF18') assert.ok(ids.filter(z => INFECTED[z].tags.includes('Élites')).length === 1); if (id === 'HF19') assert.ok(new Set(ids.map(z => INFECTED[z].tags[0])).size === 3);
      if (id === 'HF20') assert.ok(list.at(-1).at <= 20 && total(list) > 85); }
});
test('réglages des modes : rosterOnly, rosterAdd, formation, mutationRate, journées au-delà de dix', () => {
  assert.ok(schedule(full({ day: 6, rules: { rosterOnly: ['Z031'] } })).every(e => e.id === 'Z031'));
  let s = new Siege(); s.rules.rosterAdd = ['Z041']; s.day = 9; const ids = new Set(schedule(s).map(e => e.id));
    assert.ok(ids.has('Z041') && [...ids].every(id => data.infected[id] || id === 'Z041'));
  assert.ok(schedule(full({ day: 5, rules: { formation: 'HF08' } })).filter(e => e.formation === 'HF08').length > 5);
    assert.ok(schedule(full({ day: 5, rules: { mutationRate: 1 } })).filter(e => e.mutation).length > 5);
  for (const map of ['M001', 'M013']) for (const f of Object.keys(FORMATIONS)) schedule(full({ day: 2, config: { map }, rules: { formation: f } }));
  s = full(); s.day = 23; assert.ok(schedule(s).length);
});
test('chaque spécial est annoncé 1,2 s avant, trois types à la fois, jamais plus de 90 infectés', () => {
  for (const map of ['M001', 'M012', 'M016', 'M020']) {
    const s = full({ config: { map, seed: 4, crisis: 'IV' }, rules: { threat: Array(10).fill(260) }, day: 9 }); s.phase = 'construction'; s.startDay();
      for (const g of s.gens) g.hp = g.max = 1e7; s.pilot.hp = s.pilot.max = 1e7; const told = []; let top = 0, kinds = 0;
    while (s.phase === 'combat') { s.step(STEP, {}); for (const e of s.drain()) { if (e.type === 'incoming') { assert.ok(e.seconds >= 1.2 - 1e-6, `${e.seconds}`); told.push([e.id, s.dayTime]);
      } if (e.type === 'spawn' && special(e.foe.id) && !e.foe.free) { const i = told.findIndex(([id, t]) => id === e.foe.id && s.dayTime - t >= 1.17);
      assert.ok(i >= 0, e.foe.id + ' sans annonce'); told.splice(i, 1); } } top = Math.max(top, s.foes.length);
      kinds = Math.max(kinds, new Set(s.foes.filter(f => special(f.id) && !f.free).map(f => f.id)).size); }
    assert.ok(top <= MAX_FOES, `${map} : ${top}`); assert.ok(kinds <= 3, `${map} : ${kinds} types`);
  }
});
test('même graine, même horde ; journée pleine rapide à calculer', () => {
  const play = () => { const s = full({ config: { map: 'M020', seed: 11 }, day: 10 }); s.phase = 'construction'; s.startDay(); for (const g of s.gens) g.hp = g.max = 1e7;
    for (let i = 0; i < 2400; i++) { s.step(STEP, {}); s.drain(); } return JSON.stringify(s.foes.map(f => [f.id, f.x, f.z, f.hp])); };
  const t = performance.now(); assert.equal(play(), play()); const each = (performance.now() - t) / 4800; assert.ok(each < 4, `${each.toFixed(2)} ms par pas`); assert.ok(SLOTS.length);
});

test('les bonus de la horde se lisent sans contexte (fiche de statistiques du magasin)', () => {
  const s = new Siege({ seed: 3 }); s.rules.fullRoster = true; s.startDay(); s.spawn('Z002', 0, -30);
  for (const k of ['genDamage', 'foeSpeed', 'foeDamage', 'lure', 'railBrake']) assert.ok(Number.isFinite(s.sum(k)), k);
});
