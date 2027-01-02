import test from 'node:test';
import assert from 'node:assert/strict';
import { Siege, STEP, bible } from '../src/sim/siege.js';
import { WEATHER_EFFECTS, strike } from '../src/sim/weather.js';
import { DAY_EVENTS, rollDayEvent } from '../src/sim/dayevents.js';

const full = more => new Siege({ seed: 3, full: true, ...more });
const run = (s, seconds, input = {}) => { for (let t = 0; t < seconds && s.fighting; t += STEP) s.step(STEP, { ...input }); };
// Pose un événement donné sur une journée calme.
const during = (id, { day = 8, more, calm = true } = {}) => { const s = full(more); s.phase = 'shop'; s.day = day - 1; s.nextEvent = id; if (DAY_EVENTS[id].sky) s.nextWeather = DAY_EVENTS[id].sky; s.startDay(); if (calm) s.queue = []; return s; };
const dry = s => { s.hurtGen = () => {}; return s; };

test('le Classic Siege de référence n’a ni météo active, ni événement hors des jours 5 et 8, ni visibilité réduite', () => {
  for (let seed = 1; seed < 40; seed++) { const s = new Siege({ seed }); assert.equal(s.rules.weather, false); assert.deepEqual(s.rules.calendar, [5, 8]); for (const d of [2, 3, 4, 6, 7, 9, 10]) assert.equal(rollDayEvent(s, d), null); assert.equal(s.visibility, 99); assert.ok(['MET01', 'MET02', 'MET03'].includes(s.weather)); assert.equal(s.fx.groups.get('weather').length, 0); }
});
test('chaque carte tire sa météo dans sa liste, la veille', () => {
  for (const m of Object.values(bible.maps)) for (let seed = 1; seed < 12; seed++) {
    const s = full({ seed, map: m.id }), allowed = m.weather.length ? m.weather : ['MET02'], first = s.nextWeather;
    assert.ok(allowed.includes(s.weather) && allowed.includes(first), m.id); s.startDay(); s.queue = []; dry(s); run(s, 31); assert.equal(s.phase, 'shop'); s.startDay(); assert.equal(s.weather, first);
    if (m.id === 'M001') assert.ok(!['MET04', 'MET06'].includes(s.weather), 'pluie et brouillard y viennent par événement');
  }
});
test('les dix météos changent les règles comme écrit', () => {
  assert.deepEqual(Object.keys(WEATHER_EFFECTS), Object.keys(bible.weather));
  const want = { MET04: { Électricité: 0.25, Feu: -0.25 }, MET05: { Électricité: 0.25, Feu: -0.25 }, MET07: { Glace: 0.15, cooling: 0.1 }, MET08: { Glace: 0.15, cooling: 0.1, sight: 25 }, MET06: { sight: 20 }, MET09: { heat: 0.1, sight: 25 }, MET10: { Feu: 0.15, cooling: -0.1 } };
  for (const id of Object.keys(bible.weather)) {
    const s = full(); s.weather = id; s.applyDay(); const w = want[id] ?? {}; for (const e of ['Feu', 'Glace', 'Électricité']) assert.equal(s.sum('elementDamage', { element: e }), w[e] ?? 0, id + e); for (const k of ['cooling', 'heat']) assert.equal(s.sum(k), w[k] ?? 0, id + k); assert.equal(s.visibility, w.sight ?? 99, id);
  }
});
test('la foudre est annoncée deux secondes et frappe tout le monde', () => {
  const s = full(); s.startDay(); s.queue = []; const f = s.spawn('Z001', 1, -9), g = s.gens.find(o => o.x === 0), hp = g.hp; f.speed = 0; strike(s, 0, -9); run(s, 1.9); assert.ok(s.foes.includes(f) && g.hp >= hp - 9); const before = g.hp; run(s, 0.2); assert.ok(!s.foes.includes(f)); assert.ok(g.hp <= before - 15);
  strike(s, s.pilot.x, s.pilot.z); run(s, 2.1); assert.equal(s.pilot.hp, 80);
  const o = full({ map: 'M005' }); o.weather = 'MET05'; o.startDay(); o.weather = 'MET05'; o.applyDay(); let n = 0; const old = o.telegraph.bind(o); o.telegraph = t => { if (t.kind === 'lightning') { n++; assert.equal(t.seconds, 2); } return old(t); }; dry(o); o.hurtPilot = () => {}; run(o, 29); assert.ok(n >= 1, 'un orage a sa foudre');
});
test('le blizzard gèle le rail, rouler le dégèle', () => {
  const s = full({ map: 'M018' }); s.startDay(); s.weather = 'MET08'; s.applyDay(); s.frost = 0; s.queue = []; s.map = { ...s.map, step: undefined, effects: [] }; const free = s.railSpeed; run(s, 20); assert.ok(s.frost > 0.9 && s.railSpeed < free * 0.5); let side = 1; for (let i = 0; i < 60 * 25; i++) { if (i % 90 === 0) side = -side; s.left = 50; s.step(STEP, { move: side }); } assert.ok(s.frost < 0.35, String(s.frost));
});
test('la brume cache ce qui est loin, pas ce qui est éclairé', () => {
  const s = during('EVH01'), f = s.spawn('Z001', 0, -30); assert.equal(s.visibility, 20); assert.equal(s.seen(f), false); s.lights.push({ x: 0, z: -30, r: 5, left: 9 }); assert.equal(s.seen(f), true);
  s.lights = []; const p = s.props.find(o => o.kind === 'projecteur'); s.hitProp(p, 999); assert.equal(s.lights.length, 1); run(s, 21); assert.equal(s.lights.length, 0); assert.ok(s.props.some(o => o.kind === 'projecteur'), 'le projecteur se réarme');
});
test('événements : jamais avant le jour 5, un majeur au jour 8, annoncés la veille', () => {
  const seen = new Set();
  for (let seed = 1; seed <= 60; seed++) { const s = full({ seed }); for (let d = 2; d <= 10; d++) { const id = rollDayEvent(s, d); s.dayEvent = id; if (d < 5) assert.equal(id, null); if (d === 5) assert.equal(DAY_EVENTS[id].weight, 'Mineur'); if (d === 8) assert.equal(DAY_EVENTS[id].weight, 'Majeur'); if (id) seen.add(id); if (id === 'EVH05') assert.equal(s.nextWeather, 'MET04'); } }
  assert.equal(seen.size, 10);
  const s = full({ seed: 2 }); dry(s); s.hurtPilot = () => {}; while (s.day < 5 || s.phase !== 'shop') { if (s.phase !== 'combat') { if (s.day === 4 && s.phase === 'shop') { const told = s.nextEvent; assert.ok(told); s.startDay(); assert.equal(s.dayEvent, told); continue; } s.startDay(); } s.queue = []; s.step(STEP, {}); }
});
test('EVH02 : le générateur défendu repart sans perte, sinon il ne produit rien ce soir', () => {
  for (const harm of [false, true]) { const s = during('EVH02'); run(s, 25); const o = s.happening.outage; assert.ok(o.gen.off > 0); if (harm) o.gen.hp = 40; run(s, 14); assert.equal(o.failed, harm); assert.equal(s.genCharge(o.gen) > 0, !harm); }
});
test('EVH03, EVH08 et EVH10 changent la horde du jour', () => {
  const pack = during('EVH03', { calm: false }), cost = q => bible.infected[q.id].cost, all = s => s.queue.reduce((n, q) => n + cost(q), 0); const runners = pack.queue.filter(q => q.id === 'Z002').reduce((n, q) => n + cost(q), 0); assert.ok(runners / all(pack) > 0.28);
  assert.ok(pack.queue.every((q, i, a) => !i || a[i - 1].at <= q.at));
  const mute = during('EVH08', { calm: false }), share = mute.queue.filter(q => q.mutation).length / mute.queue.length; assert.ok(share > 0.1 && share < 0.42, String(share));
  const plain = full(); plain.phase = 'shop'; plain.day = 7; plain.startDay(); const calm = during('EVH10', { calm: false }); assert.ok(all(calm) < all(plain) * 0.75); assert.equal(calm.fx.run('income', { credits: 100, gained: 0 }).credits, 70);
});
test('EVH04 : une élite, prime doublée', () => {
  const s = during('EVH04', { calm: false }), q = s.queue.filter(o => o.bounty); assert.equal(q.length, 1); s.queue = []; const f = s.spawn(q[0].id, 0, -20, { bounty: true }), p = { x: 0, y: 1, z: -20 }, before = s.credits, price = f.cost * s.rules.creditsPerThreat; s.kill(f, 'torso', p, p); assert.equal(s.credits - before, price * 2);
});
test('EVH06 : on ne voit que les yeux, et ils paient', () => { const s = during('EVH06'), f = s.spawn('Z001', 0, -35); assert.equal(s.visibility, 12); assert.ok(s.eyes && s.seen(f)); assert.equal(s.sum('headMult'), 0.25); dry(s); s.queue = []; run(s, 91); assert.equal(s.visibility, 99); });
test('EVH07 : la caisse gardée 20 s rapporte 200 crédits, perdue rien', () => {
  for (const lost of [false, true]) { const s = during('EVH07'); s.credits = 0; run(s, 15); const c = s.allies[0]; assert.equal(c.kind, 'caisse'); if (lost) c.hp = 0; run(s, 21); assert.equal(s.credits, lost ? 0 : 200); assert.equal(s.allies.length, 0); }
});
test('EVH07 : la caisse gardée donne un coffre une fois sur dix ; une partie d’avant n’en donne pas', () => {
  const chests = (luck, more) => { const s = during('EVH07', { more }); run(s, 15); s.lootRandom = () => luck; const got = []; s.dropChest = (x, z, from) => got.push(from); run(s, 21); assert.ok(s.credits >= 200); return got; };
  assert.deepEqual(chests(0.05), ['ravitaillement']); assert.deepEqual(chests(0.5), []); assert.deepEqual(chests(0.05, { crate: false }), []);
});
test('EVH09 : la moitié du rail est coupée, l’épave se détruit', () => {
  const s = during('EVH09'); run(s, 27.5, { move: -1 }); assert.ok(s.railBlock); run(s, 5, { move: 1 }); assert.ok(s.pilot.u <= s.railBlock.from + 0.01, String(s.pilot.u)); s.hitProp(s.railBlock.wreck, 1e5); run(s, 0.1); assert.equal(s.railBlock, null); run(s, 5, { move: 1 }); assert.equal(s.pilot.u, s.track.max);
  const t = during('EVH09'); run(t, 27.5 + 25.2); assert.equal(t.railBlock, null); assert.ok(!t.props.some(p => p.kind === 'epave'));
});
test('les dix événements jouent une journée entière sans erreur', () => {
  for (const id of Object.keys(DAY_EVENTS)) for (const map of ['M001', 'M017']) { const s = during(id, { more: { map }, calm: false }); dry(s); s.hurtPilot = () => {}; run(s, 200, { fire: true, aim: { o: { x: 0, y: 2.4, z: 3.8 }, d: { x: 0, y: -0.05, z: -1 } } }); assert.equal(s.phase, 'shop', id); assert.ok(Number.isFinite(s.credits + s.charge)); assert.equal(s.visibility, s.weather === 'MET06' ? 20 : 99); }
});
