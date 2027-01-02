// Rythme des vingt cartes en taille normale (D283 à D288, D291 à D294) : un test par défaut corrigé, et la preuve que les parties d'avant se rejouent à l'identique.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Siege, STEP } from '../src/sim/siege.js';
import { MAPS } from '../src/sim/maps/index.js';
import { HOLE } from '../src/sim/director.js';
import { PACE } from '../src/sim/maps/pace.js';
import { LUSTRES, GALLERIES } from '../src/sim/maps/M003.js';
import { BELL } from '../src/sim/maps/M015.js';
import { bible, data } from '../src/sim/core.js';
import { PLACES } from '../src/render/maps/stage/places.js';
import { Journal, VERSION, print, replay } from '../src/ui/journal.js';
import { Robot } from '../tools/balance/robot.mjs';

const IDS = Object.keys(MAPS), make = c => new Siege(structuredClone(c)), OLD = { rhythm: false };
const hash = t => { let a = 0x811c9dc5; for (let i = 0; i < t.length; i++) a = Math.imul(a ^ t.charCodeAt(i), 16777619); return (a >>> 0).toString(16); };
const day = (s, n) => { s.day = n - 1; s.phase = 'shop'; s.startDay(); return s.queue; };
const hole = (q, length) => { const t = [0, ...q.map(e => e.at), length * 0.92].sort((a, b) => a - b); return Math.max(...t.slice(1).map((v, i) => v - t[i])); };

// Empreintes relevées avec le code d'avant D283 : les vingt cartes, dix jours, deux graines ; puis cinq parties jouées par le robot, commandes passées par le journal.
test('avant D283 : mêmes journées, mêmes places, sur les vingt cartes, à une et à deux', () => {
  for (const [mode, want] of [['MODE001', '60aafd57'], ['MODE011', '80c58b66']]) { const rows = [];
    for (const map of IDS) for (const seed of [3, 11]) { const s = make({ map, seed, mode, crisis: 'I', ...OLD }); rows.push(s.map.slots.length); for (let n = 1; n <= 10; n++) for (const q of day(s, n)) rows.push(q.id, q.at.toFixed(4), q.x.toFixed(4), q.z.toFixed(4)); }
    assert.equal(hash(rows.join()), want, mode); }
});
const GAMES = [
  ['M001', 'MODE001', 3, 'combat|3|5643|1225|15|583|54|178|5|100.0000/100.0000/100.0000/100.0000/100.0000'],
  ['M014', 'MODE001', 3, 'combat|3|5643|1215|15|585|41|121|0|100.0000/100.0000/100.0000/100.0000/100.0000'],
  ['M009', 'MODE001', 2, 'combat|2|3242|725|6.71625|371|33|107|6|78.5500/78.5500/78.5500/78.5500/78.5500'],
  ['M008', 'MODE001', 2, 'combat|2|3242|795|7.5|353|29|100|5|100.0000/100.0000/100.0000/100.0000/100.0000'],
  ['M005', 'MODE011', 2, 'combat|2|3242|885|7.5|231|35|65|9|100.0000/100.0000/100.0000/100.0000/100.0000']];
for (const [map, mode, last, want] of GAMES) test(`${map} ${mode} : une partie de la version 11 se reprend à l'identique`, async () => {
  const config = { seed: 9, map, mode, crisis: 'I' }, old = make({ ...config, ...OLD }), j = new Journal(config), robot = new Robot(old, 'bon');
  while (old.day < last || old.dayTime < 24) { if (old.phase !== 'combat') { assert.notEqual(old.phase, 'defeat'); old.startDay(); j.act('startDay'); } old.step(STEP, j.step(robot.input())); old.events.length = 0; }
  assert.equal(print(old), want); const d = JSON.parse(j.text(old)); assert.equal(d.v, VERSION); d.v = 11;
  const r = await replay(JSON.stringify(d), make, STEP); assert.equal(print(r.game), want); assert.equal(r.game.config.rhythm, false); assert.equal(r.game.config.rampart, undefined, 'les règles déjà en version 11 restent');
  const again = JSON.parse(r.journal.text(r.game)); assert.equal(again.v, VERSION); assert.equal(print((await replay(JSON.stringify(again), make, STEP)).game), want);
});

test('D283 : les quais de M014 oscillent autour de leur place et n’emportent plus les générateurs au loin', () => {
  const far = more => { const s = make({ map: 'M014', seed: 2, ...more }), home = MAPS.M014.slots.map(o => o.x); let most = 0; for (let n = 1; n <= 6; n++) { day(s, n); s.queue = []; while (s.phase === 'combat') { s.step(STEP, {}); s.events.length = 0; for (const g of s.gens) most = Math.max(most, Math.abs(g.x - home[g.slot])); } } return most; };
  const now = far({}); assert.ok(now > 1 && now <= 2.2 + 1e-9, `${now}`); assert.ok(far(OLD) > 20);
});
test('D284 : plus de longue attente entre deux arrivées, et la même horde au même prix', () => {
  // En Crise IV, aucune carte n'a de menace propre (D292) ; M009 a d'autres fréquences (D291).
  let wide = 0, was = 0, n = 0; for (const map of IDS) if (map !== 'M001' && map !== 'M009') for (const seed of [1, 2, 3]) for (const at of [2, 4, 6, 8]) {
    const [a, b] = [{}, OLD].map(more => day(make({ map, seed, crisis: 'IV', ...more }), at)), length = data.days[at - 1], ids = q => q.map(e => e.id).sort().join(); n++;
    assert.equal(ids(a), ids(b), `${map} ${seed} jour ${at}`); assert.ok(a.every((e, i) => e.at >= 0 && e.at < length && (!i || e.at >= a[i - 1].at))); wide += hole(a, length) > HOLE + 2 ? 1 : 0; was += hole(b, length) > HOLE + 2 ? 1 : 0; }
  assert.ok(wide < n * 0.1, `${wide} journées trouées sur ${n}`); assert.ok(was > wide * 4, `${was} avant`);
});
test('D284 : l’Apocalypse vient au pic et laisse de quoi finir la journée', () => {
  let seen = 0; for (const map of ['M002', 'M010', 'M015', 'M019']) for (let seed = 1; seed <= 60; seed++) { const q = day(make({ map, seed: seed * 31, crisis: 'I' }), 10), a = q.filter(e => e.formation === 'HF20'); if (!a.length) continue; seen++; assert.ok(a[0].at >= 120 * 0.4, `${map} ${seed}`); assert.ok(q.at(-1).at > 100, `${map} ${seed} finit à ${q.at(-1).at}`); }
  assert.ok(seen > 5, `${seen}`);
});
test('D285 : au moins huit emplacements en siège classique, libres, à l’écart et visibles depuis le rail', () => {
  for (const id of IDS) for (const mode of ['MODE001', 'MODE011']) { const s = make({ map: id, seed: 5, mode }), m = s.map; assert.ok(m.slots.length >= 8, id); s.startDay();
    m.slots.forEach((a, i) => m.slots.forEach((b, j) => i < j && assert.ok(Math.hypot(a.x - b.x, a.z - b.z) > 2.6, `${id} ${i}/${j}`)));
    for (const g of MAPS[id].spare ?? []) { assert.ok(Math.abs(g.x) <= m.bounds.x && g.z < -5 && g.z > m.bounds.far, id); assert.ok(!s.inWall(g), id); for (const o of MAPS[id].obstacles) assert.ok(Math.hypot(g.x - o.x, g.z - o.z) > o.r + 1, id);
      for (const [kind, list] of Object.entries(PLACES[id])) for (const [x, z, , r] of list) assert.ok(Math.hypot(g.x - x, g.z - z) >= r + 1.9, `${id} ${kind}`);
      const eyes = m.tracks.flatMap(t => Array.from({ length: 40 }, (_, i) => t.at(t.min + (t.max - t.min) * i / 39))); assert.ok(eyes.every(p => Math.hypot(p.x - g.x, (p.z ?? 0) - g.z) > 3), id); assert.ok(eyes.some(p => !s.covered({ x: p.x, y: (p.y ?? 0) + 2.4, z: p.z ?? 0 }, { x: g.x, y: 1.6, z: g.z })), id); } }
  assert.equal(make({ map: 'M008', mode: 'MODE002', chapter: 8 }).map.slots.length, MAPS.M008.slots.length, 'la campagne garde son compte');
});
test('D286 : l’eau de M009 use les générateurs sans décider seule de la partie', () => {
  const lost = more => { const s = make({ map: 'M009', seed: 4, ...more }); day(s, 8); s.queue = []; while (s.phase === 'combat') { s.step(STEP, {}); s.events.length = 0; } return 1 - s.gens.reduce((n, g) => n + g.hp, 0) / s.gens.reduce((n, g) => n + g.max, 0); };
  const now = lost({}), was = lost(OLD); assert.ok(now > 0.08 && now < was * 0.7, `${now} ${was}`);
  const mild = lost({ crisis: '0' }); assert.ok(Math.abs(mild - lost({ crisis: 'I' }) * 0.6) < 0.03, `${mild}`);
});
test('D287 : Dead Downtown tient ses jours 3 et 7, avec la même horde', () => {
  for (let seed = 1; seed <= 12; seed++) for (const n of [1, 2, 3, 4, 7]) { const a = day(make({ seed, crisis: 'I' }), n), b = day(make({ seed, crisis: 'I', ...OLD }), n); assert.equal(a.map(e => e.id).sort().join(), b.map(e => e.id).sort().join());
    if (n === 3) { assert.ok(a.every(e => Math.abs(e.x) >= 5 - 1e-9 && Math.abs(e.x) <= 13 + 1e-9)); for (let i = 0; i + 1 < a.length; i += 2) { assert.equal(a[i].at, a[i + 1].at); assert.ok(a[i].x * a[i + 1].x < 0, 'deux côtés à la fois'); } }
    if (n !== 3 && n !== 7) assert.deepEqual(a.map(e => [e.id, e.at, e.x]), b.map(e => [e.id, e.at, e.x])); }
  let led = 0, brutes = 0; for (let seed = 1; seed <= 30; seed++) { const q = day(make({ seed, crisis: 'I' }), 7); for (const b of q.filter(e => e.id === 'Z021')) { brutes++; if (q.filter(e => e.id === 'Z001' && e.at >= b.at && e.at < b.at + 3 && Math.abs(e.x - b.x) < 3).length >= 4) led++; } }
  assert.ok(led > brutes * 0.75, `${led} Brutes escortées sur ${brutes}`);
});
test('D288 : les mausolées de M017 suivent la crise et laissent le temps d’en refermer un', () => {
  const out = (crisis, more = {}) => { const s = make({ map: 'M017', seed: 6, crisis, ...more }); day(s, 8); s.queue = []; let n = 0; const from = s.nextId, seen = new Set(); while (s.phase === 'combat') { s.step(STEP, {}); s.events.length = 0; for (const g of s.gens) g.hp = g.max; s.pilot.hp = s.pilot.max; for (const f of s.foes) { if (f.free && f.uid >= from && !seen.has(f.uid)) { seen.add(f.uid); n++; } } s.foes = []; } return n; };
  const calm = out('0'), one = out('I'), three = out('III'), was = out('0', OLD); assert.ok(calm > 10 && calm < one * 0.75, `${calm} ${one}`); assert.equal(three, one); assert.ok(calm < was * 0.6, `${calm} ${was}`);
});

const quiet = (map, n = 5, more = {}) => { const s = make({ map, seed: 3, crisis: 'I', ...more }); day(s, n); s.queue = []; s.foes = []; s.telegraphs = []; return s; };
const wait = (s, seconds, each = () => {}) => { for (let t = 0; t < seconds; t += STEP) { each(t); s.step(STEP, {}); s.events.length = 0; s.pilot.hp = s.pilot.max; for (const g of s.gens) g.hp = Math.max(g.hp, 50); } };
const prop = (s, id) => s.props.find(p => p.id === id);
test('D291 : au départ, aucun générateur sur les places les plus exposées de M004, M008 et M009', () => {
  const near = (map, more) => { const s = make({ map, seed: 1, ...more }), r = s.hordeRandom; let least = 99; for (let i = 0; i < 400; i++) { const m = s.map.mouth(r, 9); for (const g of s.gens) least = Math.min(least, Math.hypot(g.x - m.x, g.z - m.z)); } return least; };
  for (const map of ['M004', 'M009']) assert.ok(near(map, {}) > near(map, OLD) + 3, `${map} ${near(map, {})} ${near(map, OLD)}`);
  const s = make({ map: 'M008' }); assert.ok(s.map.slots.indexOf(s.map.slots.find(o => o.z === -15)) >= 5); assert.equal(s.site.sight, 22); assert.equal(make({ map: 'M008', ...OLD }).site.sight, 16);
});
test('D291 : les rats ne font plus le gros de M009', () => {
  const share = more => { let rats = 0, all = 0; for (let seed = 1; seed <= 6; seed++) for (const n of [4, 7, 10]) { const q = day(make({ map: 'M009', seed, crisis: 'IV', ...more }), n); rats += q.filter(e => e.id === 'Z033').length; all += q.length; } return rats / all; };
  assert.ok(share({}) < share(OLD) * 0.7, `${share({})} ${share(OLD)}`);
});
test('D292 : la menace propre à une carte change le nombre, pas le revenu de la journée, et jamais la Crise IV ni les autres modes', () => {
  const sum = (s, n) => day(s, n).reduce((a, e) => a + bible.infected[e.id].cost, 0); let seen = 0;
  for (const [map, row] of Object.entries(PACE)) { assert.ok(row.length === 4 && row.every(v => v >= 0.5 && v <= 1.7), map); assert.ok(map !== 'M001'); for (const [i, crisis] of ['0', 'I', 'II', 'III'].entries()) { const s = make({ map, crisis, seed: 2 }); assert.equal(s.pace, row[i]); assert.ok(Math.abs(s.rules.creditsPerThreat * s.pace - make({ map, crisis, ...OLD }).rules.creditsPerThreat) < 1e-9); if (row[i] !== 1) { seen++; const whole = Math.floor(s.rules.threat[6] * s.rules.density * s.rules.crisis * row[i]); const got = sum(s, 7); assert.ok(got <= whole && got > whole - 4, `${map} ${crisis} ${got}/${whole}`); } }
    assert.equal(make({ map, crisis: 'IV' }).pace, 1); assert.equal(make({ map, crisis: 'I', mode: 'MODE003' }).pace, 1); assert.equal(make({ map, crisis: 'I', scale: 'grand' }).pace, 1); assert.equal(make({ map, crisis: 'I', ...OLD }).pace, 1); }
  assert.ok(seen > 5);
});
test('D293 : les lustres de M003 pendent devant les galeries, reviennent chaque matin et leur verre retient', () => {
  for (const l of LUSTRES) assert.ok(GALLERIES.includes(l.a)); const s = quiet('M003'); s.hitProp(prop(s, 'lustre1'), 999); wait(s, 1); assert.equal(prop(s, 'lustre1'), undefined); const f = s.spawn('Z001', LUSTRES[1].x, LUSTRES[1].z); wait(s, 0.3); assert.ok(f.slow > 0); day(s, 6); assert.ok(prop(s, 'lustre1')); assert.equal(s.decor.glass[1], 1);
  const o = quiet('M003', 5, OLD); o.hitProp(prop(o, 'lustre1'), 999); day(o, 6); assert.equal(prop(o, 'lustre1'), undefined);
});
test('D293 : les camions de M006 sont remplacés chaque matin', () => { const s = quiet('M006'); s.hitProp(prop(s, 'camion0'), 9999); assert.equal(s.decor.trucks[0], 0); day(s, 6); assert.ok(prop(s, 'camion0')); assert.equal(s.decor.trucks[0], 1); });
test('D293 : un sas de M012 fermé sur la horde la ronge, fermé à vide ne fait rien', () => {
  // Le mur maudit de cette porte frappe aussi : on ne compte que les coups de la purge.
  const run = (z, more) => { const s = quiet('M012', 5, more); s.spawn('Z021', 0, z); s.hitProp(prop(s, 'airlock1'), 999); let n = 0; for (let t = 0; t < 5; t += STEP) { s.step(STEP, {}); n += s.events.filter(e => e.type === 'hit' && e.source === 'map').length; s.events.length = 0; } return n; };
  assert.ok(run(-27, {}) > 2, `${run(-27, {})}`); assert.equal(run(-27, OLD), 0); assert.equal(run(-38, {}), 0);
});
test('D293 : la cloche de M015 rappelle ce qui a dépassé la tour, et rien d’autre', () => {
  const run = (z, more) => { const s = quiet('M015', 5, more), f = s.spawn('Z001', 2, z), d = () => Math.hypot(f.x - BELL.x, f.z - BELL.z); wait(s, 0.1); s.hitProp(prop(s, 'bell'), 999); const a = d(); wait(s, 3); return a - d(); };
  assert.ok(run(-12, {}) > 2, `${run(-12, {})}`); assert.ok(run(-12, OLD) < 1); assert.ok(Math.abs(run(-32, {}) - run(-32, OLD)) < 0.5);
});
test('D294 : M010, M012, M013 et M018 ont chacune leur rythme, avec la même horde', () => {
  for (const map of ['M010', 'M012', 'M013', 'M018']) for (const n of [5, 8]) { const [a, b] = [{}, OLD].map(more => day(make({ map, seed: 4, crisis: 'IV', ...more }), n)); assert.equal(a.map(e => e.id).sort().join(), b.map(e => e.id).sort().join(), map); assert.ok(a.every((e, i) => e.at < data.days[n - 1] && Math.abs(e.x) <= MAPS[map].bounds.x && (!i || e.at >= a[i - 1].at)), map); }
  const q = (map, n) => day(make({ map, seed: 4, crisis: 'IV' }), n), lane = (e, w) => Math.sign(Math.round(e.x / w));
  const doors = q('M012', 7).filter(e => !e.formation); for (let t = 0; t < 70; t += 10) assert.ok(new Set(doors.filter(e => e.at >= t && e.at < t + 10).map(e => lane(e, 9))).size <= 1, `M012 ${t}`);
  const fort = q('M013', 7).map(e => e.at); let calm = 0; for (let i = 1; i < fort.length; i++) if (fort[i] - fort[i - 1] >= 4) calm++; assert.ok(calm >= 5, `salves ${calm}`);
  const snow = q('M018', 7), side = (a, b) => snow.filter(e => e.at >= a && e.at < b).reduce((v, e) => v + lane(e, 12), 0); assert.ok(side(0, 35) * side(40, 75) < 0, 'un côté, puis l’autre');
});
