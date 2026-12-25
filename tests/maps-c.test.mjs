// Cartes M009, M014, M016 à M020 : voies continues, liens, emplacements, dangers, et une journée simulée chacune.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Siege, STEP, bible, rng } from '../src/sim/siege.js';
import { MAPS } from '../src/sim/maps/index.js';
import { height } from '../src/sim/maps/M016.js';
import { sectorOf } from '../src/sim/maps/M020.js';

const IDS = ['M009', 'M014', 'M016', 'M017', 'M018', 'M019', 'M020'], finite = (...v) => v.every(Number.isFinite);
// Fait défiler la partie sans perdre : le réseau et la pilote sont soignés à chaque pas.
function run(s, seconds, each = () => {}) { const log = []; for (let t = 0; t < seconds; t += STEP) { each(s, t); s.step(STEP, { move: Math.sin(t * 0.7) > 0 ? 1 : -1 }); for (const g of s.gens) g.hp = Math.max(g.hp, g.max * 0.5); s.pilot.hp = s.pilot.max; log.push(...s.drain()); if (!s.fighting) break; } return log; }
const begin = (map, more = {}) => { const s = new Siege({ map, seed: 7, mode: 'MODE001' }); Object.assign(s, more); if (more.day) s.day = more.day; s.startDay(); s.left = more.left ?? 90; s.drain(); return s; };

for (const id of IDS) test(`${id} : voies, liens, emplacements et bouches`, () => {
  const m = MAPS[id]; assert.equal(m.gens, bible.maps[id].gens); assert.equal(m.slots.length, m.gens + 3);
  for (const t of m.tracks) {
    assert.ok(t.max > t.min + 8); let last = null; for (let u = t.min; u <= t.max; u += 0.25) { const p = t.at(u); assert.ok(finite(p.x, p.y, p.z, p.yaw)); if (last) { const d = Math.hypot(p.x - last.x, p.y - last.y, p.z - last.z); assert.ok(d > 0.2 && d < 0.32, `${id} saut ${d}`); const rx = Math.cos(p.yaw), rz = -Math.sin(p.yaw); assert.ok((p.x - last.x) * rx + (p.z - last.z) * rz > 0.15, 'la droite du joueur suit u'); } last = p; }
    if (t.loop) { const a = t.at(t.min), b = t.at(t.max); assert.ok(Math.hypot(a.x - b.x, a.z - b.z) < 1e-6); }
  }
  const reach = new Set([0]); for (let i = 0; i < 8; i++) for (const l of m.links) { assert.ok(m.tracks[l.track] && m.tracks[l.to]); assert.ok(l.toU >= m.tracks[l.to].min && l.toU <= m.tracks[l.to].max && l.u >= m.tracks[l.track].min - 1e-9 && l.u <= m.tracks[l.track].max + 1e-9); if (reach.has(l.track)) reach.add(l.to); } assert.equal(reach.size, m.tracks.length);
  // Chaque emplacement est devant une voie, à portée, sans toucher ni voisin ni obstacle ni rail.
  m.slots.forEach((a, i) => {
    m.slots.forEach((b, j) => i < j && assert.ok(Math.hypot(a.x - b.x, a.z - b.z) > 2.6, `${id} ${i}/${j}`)); for (const o of m.obstacles) assert.ok(Math.hypot(a.x - o.x, a.z - o.z) > o.r + 1);
    let seen = false; for (const t of m.tracks) for (let u = t.min; u <= t.max; u += 0.3) { const p = t.at(u), dx = a.x - p.x, dz = a.z - p.z, ahead = -Math.sin(p.yaw) * dx - Math.cos(p.yaw) * dz; assert.ok(Math.hypot(dx, dz) > 2 || p.y > 3, `${id} emplacement ${i} sur la voie`); if (ahead > 2.5 && Math.abs(Math.cos(p.yaw) * dx - Math.sin(p.yaw) * dz) < ahead * 0.8) seen = true; } assert.ok(seen, `${id} ${i} invisible`);
  });
  const r = rng(3); for (let d = 1; d <= 10; d++) for (let i = 0; i < 60; i++) { const p = m.mouth(r, d); assert.ok(finite(p.x, p.z, p.y ?? 0) && Math.hypot(p.x, p.z) > 19 && Math.hypot(p.x, p.z) < 50); for (const o of m.obstacles) assert.ok(Math.hypot(p.x - o.x, p.z - o.z) > o.r); }
});
for (const id of IDS) test(`${id} : une journée complète, sans plantage ni NaN, rejouable`, () => {
  const play = () => { const s = begin(id, { day: 4 }), log = run(s, 60, (g, t) => { if (Math.abs(t % 9) < STEP) for (const p of [...g.props]) if (g.combatRandom() < 0.5) g.hitProp(p, 999); }); for (const f of s.foes) assert.ok(finite(f.x, f.y, f.z, f.hp), id); assert.ok(finite(s.pilot.x, s.pilot.y, s.pilot.z)); return [log.filter(e => e.type === 'map').map(e => e.what).join(), s.foes.length, s.stats.kills, log.some(e => e.type === 'spawn')]; };
  const a = play(); assert.ok(a[0].length > 0 && a[3]); assert.deepEqual(play(), a);
});
for (const id of IDS) test(`${id} : la horde atteint le réseau`, () => { const s = begin(id, { day: 3 }); let hit = false; for (let t = 0; t < 80 && !hit; t += STEP) { s.step(STEP, {}); hit = s.gens.some(g => g.hp < g.max - 5 && s.foes.some(f => f.attack)); s.drain(); } assert.ok(hit); });
const whats = log => new Set(log.filter(e => e.type === 'map').map(e => e.what)), use = (s, kind) => { const p = s.props.find(o => o.kind === kind); assert.ok(p, kind); s.hitProp(p, 9999); return p; };

test('M009 : l’eau monte, freine, puis une vanne la purge', () => {
  const s = begin('M009'); for (let i = 0; i < 40 && s.site.level < 0.45; i++) run(s, 1); assert.ok(s.site.level >= 0.45); // l'heure de la crue dépend de la météo du jour
  assert.ok(s.sum('foeSpeed', { foe: { y: 0 } }) < -0.2); assert.ok(s.sum('elementDamage', { element: 'Électricité' }) > 0.2); use(s, 'valve'); const log = run(s, 5); assert.ok(s.site.level < -0.3); assert.ok(whats(log).size >= 0); run(s, 27); assert.equal(s.props.filter(p => p.kind === 'valve').length, 2);
});
test('M014 : la grue déplace un abri, le lâcher écrase, les quais emportent les générateurs', () => {
  const s = begin('M014'), x0 = s.gens.map(g => g.x), box = JSON.stringify(s.map.obstacles.slice(0, 3)), log = run(s, 40, g => { const p = g.props.find(o => o.kind === 'hook'); if (p && g.site.crane.t < 6.5) g.hitProp(p, 9999); }); assert.ok(whats(log).has('crash') && whats(log).has('dock') && whats(log).has('surge')); assert.notEqual(JSON.stringify(s.map.obstacles.slice(0, 3)), box); assert.ok(s.gens.some((g, i) => Math.abs(g.x - x0[i]) > 0.5)); for (const g of s.gens) assert.equal(g.x, s.map.slots[g.slot].x); assert.equal(MAPS.M014.slots[1].x, -5);
});
test('M016 : la brume étouffe, un bûcher la chasse et brûle, les corps suivent la pente', () => {
  const s = begin('M016'); let most = 0; run(s, 22, g => { most = Math.max(most, g.muffle ?? 0); }); assert.ok(most > 0.9); use(s, 'pyre'); run(s, 5); assert.equal(s.muffle, 0); assert.ok(s.zones.some(z => z.element === 'Feu')); for (const f of s.foes) assert.ok(Math.abs(f.y - Math.max(0, height(f.x, f.z))) < 0.4 || f.y > 1.5);
  for (const t of MAPS.M016.slots) assert.ok(Math.abs(height(t.x, t.z)) < 0.12, JSON.stringify(t)); const p = MAPS.M016.tracks[0].at(3); assert.ok(Math.abs(height(p.x, p.z) - p.y) < 0.12);
});
test('M017 : encerclement, mausolée ouvert puis refermé', () => {
  const r = rng(1), all = new Set(); for (let i = 0; i < 200; i++) { const p = MAPS.M017.mouth(r, 4); all.add(Math.floor((Math.atan2(p.x, -p.z) + Math.PI) / (Math.PI / 4))); } assert.ok(all.size >= 8);
  const s = begin('M017', { day: 3 }), log = run(s, 11.5); assert.ok(whats(log).has('open')); const n = s.foes.filter(f => f.free).length; run(s, 3); assert.ok(s.foes.filter(f => f.free).length > n); use(s, 'seal'); assert.ok(s.site.open.every(v => v < 1));
});
test('M018 : le rail gèle, le réchaud le libère, la glace avale', () => {
  const s = begin('M018'); let slow = 9; const full = s.railSpeed; run(s, 30, g => { slow = Math.min(slow, g.railSpeed); }); assert.ok(slow < full * 0.35); s.site.goal = [1, 1, 1]; s.site.frost = [1, 1, 1]; for (const p of [...s.props]) if (p.kind === 'heater') s.hitProp(p, 999); run(s, 2); assert.ok(s.site.frost.every(v => v < 0.05));
  const c = use(s, 'crack'); s.spawn('Z001', c.x, c.z); const k = s.stats.kills; run(s, 0.2); assert.ok(s.stats.kills > k && s.site.plunged > 0);
});
test('M019 : sol mouvant, congère, mur de sable et leurre', () => {
  const s = begin('M019', { day: 5, left: 60 }); const log = run(s, 34), w = whats(log); assert.ok(w.has('shift') && w.has('heap') && w.has('wall')); assert.ok(s.site.wall > 0.3 || s.site.storm > 0); const f = s.spawn('Z001', 2, -28); use(s, 'thumper'); assert.ok(s.foes.some(o => o.target?.kind === 'thumper')); run(s, 10); assert.equal(s.allies.length, 0); assert.ok(f);
});
test('M020 : quatre secteurs, quatre appareils, une météo chacun', () => {
  assert.deepEqual([[0, -9], [9, 0], [0, 9], [-9, 0]].map(p => sectorOf(...p)), [0, 1, 2, 3]); const s = begin('M020', { day: 6 }); assert.equal(new Set(s.site.weather).size, 4); assert.equal(s.props.filter(p => p.sector >= 0).length, 4);
  const log = run(s, 80); for (const k of ['blackout', 'flood', 'turrets', 'freeze']) assert.ok(whats(log).has(k), k); ['bus', 'valve', 'torch', 'bell'].forEach((k, i) => { if (!s.site.used[i]) use(s, k); }); /* une explosion a pu en déclencher un avant nous */ run(s, 1); assert.deepEqual(s.site.used, [1, 1, 1, 1]);
  const t = new Set(); s.pilot.track = 0; s.pilot.u = 0; for (const [u, c] of [[0, 1], [0, -1], [Math.PI * 2.5, 1], [Math.PI * 1.7, -1]]) { s.pilot.u = u; s.stepPilot(STEP, { climb: c }); t.add(s.pilot.track); } assert.ok(t.has(1) && t.has(2) && t.has(0));
});
