import test from 'node:test';
import assert from 'node:assert/strict';
import { Siege, STEP, bible } from '../src/sim/siege.js';
import { MAPS } from '../src/sim/maps/index.js';
import { SKIES, SPEED, regionAt } from '../src/sim/maps/M007.js';
import { lit } from '../src/sim/maps/M008.js';
import { POOL } from '../src/sim/maps/M011.js';
import { DOORS, WALL } from '../src/sim/maps/M012.js';

const IDS = ['M007', 'M008', 'M010', 'M011', 'M012', 'M013', 'M015'];
const far = (a, b) => Math.hypot(a.x - b.x, (a.y ?? 0) - (b.y ?? 0), a.z - b.z);
const eye = s => { const p = s.pilot, c = Math.cos(p.yaw), n = Math.sin(p.yaw), x = 0.66, z = 3.55; return { x: p.x + x * c + z * n, y: p.y + 2.7, z: p.z - x * n + z * c }; };
const aim = (s, t) => { const o = eye(s), v = { x: t.x - o.x, y: t.y - o.y, z: t.z - o.z }, l = Math.hypot(v.x, v.y, v.z); return { o, d: { x: v.x / l, y: v.y / l, z: v.z / l } }; };
const front = (s, t) => { const p = s.pilot, dx = t.x - p.x, dz = t.z - p.z; return -dx * Math.sin(p.yaw) - dz * Math.cos(p.yaw); };
const finite = s => { for (const f of s.foes) assert.ok(Number.isFinite(f.x + f.z + f.hp), `${s.map.id} ${f.id}`);
  assert.ok(Number.isFinite(s.pilot.x + s.pilot.z + s.pilot.hp + s.credits)); for (const g of s.gens) assert.ok(Number.isFinite(g.hp)); };
const open = (id, day = 1, more = {}) => { const s = new Siege({ map: id, seed: 7, ...more }); s.day = day; s.startDay(); return s; };
const run = (s, seconds, input = {}, each) => { for (let t = 0; t < seconds; t += STEP) { s.step(STEP, typeof input === 'function' ? input(s) : { ...input }); each?.(s); } };
const seen = s => { const list = []; list.take = () => list.push(...s.drain()); return list; };
const shoot = (s, id) => { const p = s.props.find(o => o.id === id); assert.ok(p, id); s.hitProp(p, 1e4); };

for (const id of IDS) test(`${id} : voies, liens, emplacements et bouches`, () => {
  const m = MAPS[id], n = bible.maps[id].gens; assert.equal(m.slots.length, n + 3); assert.ok(m.slots.length >= 5);
  for (const t of m.tracks) {
    let last = t.at(t.min); for (let u = t.min + 0.1; u <= t.max; u += 0.1) { const p = t.at(u); assert.ok(far(p, last) < 0.16, 'rupture'); assert.ok(Math.abs(p.yaw - last.yaw) < 0.05); last = p; }
    // Le yaw suit la voie : avancer en u déplace vers la droite de la pilote.
    const a = t.at(0), b = t.at(0.1); assert.ok((b.x - a.x) * Math.cos(a.yaw) - (b.z - a.z) * Math.sin(a.yaw) > 0.08);
    if (t.loop) assert.ok(far(t.at(t.min), t.at(t.max)) < 1e-6);
  }
  for (const l of m.links) { const a = m.tracks[l.track], b = m.tracks[l.to]; assert.ok(l.u >= a.min && l.u <= a.max && l.toU >= b.min && l.toU <= b.max);
    assert.ok(far(a.at(l.u), b.at(l.toU)) < 7.6); assert.ok(m.links.some(o => o.track === l.to && o.to === l.track)); }
  for (let i = 0; i < m.slots.length; i++) { const a = m.slots[i]; for (let j = 0; j < i; j++) assert.ok(far(a, m.slots[j]) >= 3, `emplacements ${i}/${j}`);
    for (const o of m.obstacles) assert.ok(far(a, { x: o.x, z: o.z }) > o.r + 1.2, `emplacement ${i} bouché`); for (const t of m.tracks) for (let u = t.min; u <= t.max;
    u += 1) assert.ok(Math.hypot(t.at(u).x - a.x, t.at(u).z - a.z) > 2.9, 'emplacement sur la voie'); }
  let k = 0.13; const random = () => (k = (k * 7.13 + 0.317) % 1); for (let day = 1; day <= 10; day++) for (let i = 0; i < 40; i++) { const p = m.mouth(random, day);
    assert.ok(Number.isFinite(p.x + p.z)); for (const g of m.slots) assert.ok(far(p, g) > 9, 'apparition trop proche'); }
});

for (const id of IDS) test(`${id} : la horde atteint chaque emplacement`, () => {
  for (let slot = 0; slot < MAPS[id].slots.length; slot++) {
    const s = open(id, 9); s.queue = []; s.left = 200; s.gens = [s.makeGen('GEN01', slot)]; const m = s.map.mouth(s.hordeRandom, 9), f = s.spawn('Z001', m.x, m.z, { hp: 1e6 });
    run(s, 70, {}, () => { s.gens[0].hp = 100; s.pilot.hp = 100; if (s.site.tail) s.site.tail = 'attached'; }); assert.ok(f.attack, `${id} emplacement ${slot} : ${f.x.toFixed(1)} ${f.z.toFixed(1)}`);
  }
});

for (const id of IDS) test(`${id} : une journée 1 et une journée 9 se jouent, à l'identique`, () => {
  // La part d'infectés abattus se juge sur trois parties : une seule graine bascule au moindre réglage d'arme, sans que la carte ait changé.
  // L'événement de la carte aussi : en M011 il demande 38 s de surproduction, qu'un réseau tombé avant n'atteint pas. Il doit venir dans deux parties sur trois au moins.
  let slain = 0, sent = 0, shown = 0;
  const day = (d, seed = 7) => {
    const s = open(id, d, { seed }); let kills = 0; const total = s.queue.length, ids = new Set();
    run(s, 125, () => { const f = s.foes.filter(o => front(s, o) > 2).sort((a, b) => front(s, a) - front(s, b))[0], any = s.foes[0], turn = s.track.loop && any && !f ? 1 : 0; return {
      move: turn, fire: !!f && s.gun.heat < 90, aim: f && aim(s, { x: f.x, y: f.h * 0.65, z: f.z }), climb: s.time % 9 < 0.02 ? (s.time % 18 < 9 ? 1 : -1) : 0, skill: true, defend: true };
      }, () => { for (const e of s.drain()) { ids.add(e.type); if (e.type === 'death' && !e.silent) kills++; } });
    finite(s); assert.ok(s.phase === 'shop' || s.phase === 'defeat', s.phase); slain += kills; sent += total;
      shown += ids.has('map'); return JSON.stringify([s.phase, kills, s.credits, s.gens.map(g => g.hp)]);
  };
  assert.equal(day(1), day(1)); assert.ok(slain > sent * 0.3, `${id} jour 1 : ${slain}/${sent}`);
  slain = sent = shown = 0; for (const seed of [7, 1, 2]) day(9, seed); assert.ok(slain > sent * 0.3, `${id} jour 9 : ${slain}/${sent}`); assert.ok(shown >= 2, `${id} : événement de carte dans ${shown} parties sur 3`);
});

test('M007 : le ciel change à la sortie du tunnel ; sans règles de météo, il ne compte pas', () => {
  const ride = rules => { const s = new Siege({ map: 'M007', seed: 7 }), log = []; s.rules = { ...s.rules, weather: rules }; s.weather = rules ? 'MET04' : 'MET01'; s.day = 2; s.startDay(); s.queue = []; assert.equal(s.site.sky, rules ? 'MET04' : 'MET07');
    if (rules) assert.equal(regionAt(s.site.distance).next, 'town');
    run(s, 70, {}, () => { s.queue = []; s.left = Math.max(s.left, 50); log.push(...s.drain().filter(e => e.type === 'region' && e.out).map(e => ({ ...e, now: s.weather }))); }); return [s, log]; };
  for (const rules of [true, false]) { const [s, log] = ride(rules); assert.deepEqual([...new Set(log.map(e => e.region))].sort(), ['forest', 'town', 'viaduct']);
    for (const e of log) { assert.equal(e.weather, SKIES[e.region]); assert.equal(e.now, rules ? e.weather : 'MET01'); } assert.equal(s.site.sky, log.at(-1).weather); }
});
test('M007 : un orage annoncé couvre toute la ligne ; même graine, mêmes ciels', () => {
  const s = new Siege({ map: 'M007', seed: 7 }); s.rules = { ...s.rules, weather: true }; s.day = 2; s.dayEvent = 'EVH05'; s.weather = 'MET04'; s.startDay(); s.queue = []; run(s, 25, {}, () => { s.queue = []; }); assert.equal(s.weather, 'MET04');
  const sky = () => { const t = open('M007', 2), l = []; run(t, 45, {}, () => { t.queue = []; l.push(t.weather); }); return l.join(); }; assert.equal(sky(), sky());
});
test('M007 : tunnels annoncés à l’oreille, secousse, wagon décroché', () => {
  const s = open('M007', 2), log = []; s.queue = []; run(s, 38, {}, () => log.push(...s.drain().map(e => [s.time, e])));
  const w = log.find(([, e]) => e.what === 'whistle'), j = log.find(([, e]) => e.what === 'jolt'); assert.ok(w && j && j[0] - w[0] >= 1); const kinds = new Set(); for (let d = 0;
    d < 1500; d += 10) kinds.add(regionAt(d).kind); assert.equal(kinds.size, 4); assert.ok(s.site.distance > SPEED * 37);
  const t = open('M007', 2); t.queue = []; const a = t.spawn('Z001', 1, -36), b = t.spawn('Z001', 1, -20); shoot(t, 'coupling'); run(t, 6); assert.ok(!t.foes.includes(a) && a.hp <= 0);
    assert.ok(b.z > -20); const c = t.spawn('Z001', 0, -38); assert.ok(c.z > -29.6 && c.z < -25);
  t.queue = []; t.left = 0.01; run(t, 0.1); t.startDay(); assert.equal(t.site.tail, 'attached'); assert.ok(t.props.some(p => p.id === 'coupling'));
});
test('M008 : le noir réduit les dégâts, la fusée les rend, la rame frappe une seule voie', () => {
  const s = open('M008', 2); s.queue = []; const f = s.spawn('Z001', 3, -26, { hp: 1e5 }); assert.equal(lit(s, f), false); const dark = s.sum('damage', { foe: f, source: 'main' });
    shoot(s, 'flare2'); run(s, 0.2); assert.equal(lit(s, f), true); assert.ok(s.sum('damage', { foe: f, source: 'main' }) > dark + 0.3);
  for (const stay of [true, false]) { const t = open('M008', 2); t.queue = []; t.left = 60; t.site.wait = 0; let track = null; run(t, 9, u => ({
    climb: u.site.alarm && u.pilot.track === u.site.alarm.track && !stay ? (u.pilot.track ? 1 : -1) : 0 }), u => { if (u.site.alarm) { track ??= u.site.alarm.track; if (stay) {
    u.pilot.track = track; } else u.pilot.u = 10; } u.site.wait = Math.max(u.site.wait, 5); }); assert.equal(t.pilot.hp < 100, stay, `reste ${stay}`); }
});
test('M010 : le feu gagne du terrain, brûle le réseau, recule quand la vanne est fermée', () => {
  const s = open('M010', 9); s.queue = []; s.left = 90; run(s, 70); assert.ok(s.site.safe < 0.75, `sûr ${s.site.safe}`); assert.ok(s.gens.some(g => g.hp < g.max));
    const n = s.site.fires.findIndex(f => f.r > 3), r = s.site.fires[n].r; shoot(s, 'valve' + n); run(s, 3); assert.ok(s.site.fires[n].r < r - 3);
  const t = open('M010', 9); t.queue = []; for (let i = 0; i < 3; i++) shoot(t, 'valve' + i); run(t, 60); assert.equal(t.site.safe, 1);
});
test('M011 : surproduire décharge sur le plus gros producteur, les barres évitent la décharge', () => {
  const five = open('M011', 5); five.queue = []; five.gens.length = 4; run(five, 50); assert.equal(five.site.heat, 0);
  const over = rods => { const s = open('M011', 8); s.queue = []; s.gens = [0, 1, 2, 3].map(i => s.makeGen('GEN04', i)); let surged = 0; run(s, 60, {}, () => {
    if (rods && s.site.heat > 70) { const p = s.props.find(o => o.kind === 'rods'); if (p) s.hitProp(p, 1e3);
    } surged += s.drain().filter(e => e.kind === 'surge' && e.type === 'explosion').length; }); return [surged, s.gens.some(g => g.hp < g.max)]; };
  assert.ok(over(false)[0] > 0 && over(false)[1]); assert.equal(over(true)[0], 0);
  const s = open('M011', 9); run(s, 40, {}, () => { for (const f of s.foes) { const r = Math.hypot(f.x, f.z); if (r > POOL.inner + 0.3 && r < POOL.outer - 0.3 && !f.y) {
    const a = Math.atan2(f.x, -f.z) / (Math.PI / 3), off = Math.abs(a - Math.round(a)) * Math.PI / 3 * r; assert.ok(off < POOL.half + 0.6, `hors passerelle ${off}`); } } });
});
test('M012 : le sas retient la horde, le confinement enferme la pilote', () => {
  const s = open('M012', 5); s.queue = []; s.site.wait = 1e9; const f = s.spawn('Z001', 0, -30); shoot(s, 'airlock1'); run(s, 9); assert.ok(f.z < WALL); run(s, 6);
    assert.ok(f.z > WALL && Math.abs(f.x - DOORS[1].x) < 4);
  const t = open('M012', 5); t.queue = []; t.site.wait = 0.01; const z = t.spawn('Z001', 0, -18, { hp: 1000 }); run(t, 4); assert.ok(t.site.lock); run(t, 3, { move: 1 });
    assert.ok(t.pilot.u <= 3.01, `u ${t.pilot.u}`); assert.ok(z.hp < 1000); shoot(t, 'airlock0'); run(t, 3, { move: 1 }); assert.ok(!t.site.lock && t.pilot.u > 6);
});
test('M013 : les obus tombent après annonce, on les évite en roulant, une batterie piratée change de camp', () => {
  const s = open('M013', 9); s.queue = []; s.left = 60; run(s, 45); assert.ok(s.pilot.hp < 100 || s.gens.some(g => g.hp < g.max));
  const t = open('M013', 4); t.queue = []; for (let i = 0; i < 3; i++) shoot(t, 'hack' + i); const f = t.spawn('Z002', 2, -30, { hp: 1e5, speed: 0.1 }); run(t, 12);
    assert.ok(f.hp < 1e5); assert.equal(t.pilot.hp, 100);
});
test('M015 : civils sauvés ou touchés, cloche, lampions', () => {
  const s = open('M015', 4); s.queue = []; s.left = 80; run(s, 75); assert.ok(s.site.saved >= 3, `${s.site.saved}`); assert.equal(s.site.lost, 0);
  const t = open('M015', 4); t.queue = []; t.credits = 200; t.site.due = [0]; run(t, 2); const c = t.props.find(p => p.kind === 'civil'); assert.ok(c); shoot(t, 'bell'); run(t, 0.2);
    assert.ok(c.y < 0); run(t, 9); assert.ok(c.y > 0); t.hitProp(c, 99); assert.equal(t.credits, 140); assert.equal(t.site.lost, 1);
  const l = t.site.lanterns[0]; t.spawn('Z001', l.x, l.z); run(t, 0.1); assert.equal(l.on, false); assert.ok(t.site.light < 1);
});
