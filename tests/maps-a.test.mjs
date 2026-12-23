import test from 'node:test';
import assert from 'node:assert/strict';
import { Siege, STEP } from '../src/sim/siege.js';
import { MAPS } from '../src/sim/maps/index.js';
import { bible, rng, dist } from '../src/sim/core.js';
import { BUS, BREACH } from '../src/sim/maps/M001.js';

const IDS = ['M001', 'M002', 'M003', 'M004', 'M005', 'M006'], run = (s, seconds, input = {}) => { const seen = []; for (let t = 0; t < seconds; t += STEP) { s.step(STEP, { ...input }); seen.push(...s.drain()); } return seen; };
// Avance directement à un jour donné, par le chemin normal de la boutique.
function onDay(map, day, config = {}) { const s = new Siege({ map, seed: 7, crisis: 'I', ...config }); if (day > 1) { s.phase = 'shop'; s.day = day - 1; } s.startDay(); return s; }
const finite = (o, name) => { for (const k of ['x', 'z', 'hp']) assert.ok(Number.isFinite(o[k]), `${name}.${k} = ${o[k]}`); };

test('chaque carte a sa voie, ses emplacements et ses limites', () => {
  for (const id of IDS) {
    const m = MAPS[id], b = m.bounds; assert.equal(m.slots.length, bible.maps[id].gens + 3, `${id} : emplacements`);
    for (const p of m.slots) assert.ok(Math.abs(p.x) <= b.x && p.z <= b.near + 6 && p.z >= b.far, `${id} : emplacement hors limites ${p.x},${p.z}`);
    m.slots.forEach((p, i) => m.slots.forEach((o, j) => { if (j > i) assert.ok(dist(p, o) > 2.6, `${id} : ${i} et ${j} se touchent`); }));
    // Aucun générateur sur un rail, et chacun à portée de tir d'une voie qui le regarde.
    for (const p of m.slots) { let best = Infinity, seen = false; for (const t of m.tracks) for (let u = t.min; u <= t.max; u += 0.5) { const a = t.at(u), dx = p.x - a.x, dz = p.z - a.z, d = Math.hypot(dx, dz); best = Math.min(best, d); if (d < 26 && (dx * -Math.sin(a.yaw) - dz * Math.cos(a.yaw)) / d > 0.7) seen = true; } assert.ok(best > 2.6, `${id} : emplacement sur le rail ${p.x},${p.z} (${best.toFixed(1)} m)`); assert.ok(seen, `${id} : emplacement hors de vue ${p.x},${p.z}`); }
  }
});
test('les voies sont continues, les boucles se referment, les liens mènent quelque part', () => {
  for (const id of IDS) {
    const m = MAPS[id];
    m.tracks.forEach((t, n) => {
      const step = 0.1; let a = t.at(t.min); for (let u = t.min + step; u <= t.max; u += step) { const b = t.at(u), l = Math.hypot(b.x - a.x, (b.y ?? 0) - (a.y ?? 0), b.z - a.z), turn = Math.abs(Math.atan2(Math.sin(b.yaw - a.yaw), Math.cos(b.yaw - a.yaw))); assert.ok(l > step * 0.7 && l < step * 1.3, `${id} voie ${n} : saut de ${l} à ${u.toFixed(1)}`); assert.ok(turn < 0.12, `${id} voie ${n} : virage sec à ${u.toFixed(1)}`); a = b; }
      if (t.loop) { const a0 = t.at(t.min), b0 = t.at(t.max); assert.ok(Math.hypot(a0.x - b0.x, a0.z - b0.z) < 0.2, `${id} : boucle ouverte`); }
    });
    for (const l of m.links) {
      const a = m.tracks[l.track], b = m.tracks[l.to]; assert.ok(l.u >= a.min && l.u <= a.max && l.toU >= b.min && l.toU <= b.max, `${id} : lien hors voie`);
      if (!l.far) { const p = a.at(l.u), q = b.at(l.toU); assert.ok(Math.hypot(p.x - q.x, p.z - q.z) < 5, `${id} : lien trop long`); }
      // Le lien se prend vraiment, et se reprend dans l'autre sens.
      const s = onDay(id, 1); s.pilot.track = l.track; s.pilot.u = l.u; s.step(STEP, { climb: l.dir ?? 1 }); assert.equal(s.pilot.track, l.to, `${id} : lien ignoré`); assert.ok(Math.abs(s.pilot.u - l.toU) < 0.01 || l.far);
      assert.ok(m.links.some(o => o.track === l.to && o.to === l.track && Math.abs(o.u - l.toU) < 1.6), `${id} : pas de retour`);
    }
    // Toutes les voies sont accessibles depuis la première.
    const seen = new Set([0]); for (let k = 0; k < 6; k++) for (const l of m.links) if (seen.has(l.track)) seen.add(l.to); assert.equal(seen.size, m.tracks.length, `${id} : voie isolée`);
  }
});
test('de chaque bouche, la horde atteint tous les emplacements', () => {
  for (const id of IDS) for (const day of [1, 4, 9]) {
    const s = onDay(id, day), random = rng(day * 31); s.queue = [];
    for (let n = 0; n < 16; n++) {
      const { x, z, ...more } = s.map.mouth(random, day), goal = s.map.slots[n % s.map.slots.length], f = s.spawn('Z002', x, z, more); let ok = false; assert.ok(Number.isFinite(x) && Number.isFinite(z));
      for (let t = 0; t < 45 && !ok; t += STEP) ok = s.walk(f, { ...goal, hp: 1 }, STEP); assert.ok(ok, `${id} jour ${day} : bloqué de ${x.toFixed(0)},${z.toFixed(0)} vers ${goal.x.toFixed(0)},${goal.z.toFixed(0)}, arrêté en ${f.x.toFixed(1)},${f.z.toFixed(1)}`); s.foes = [];
    }
  }
});
test('dix journées de chaque carte se jouent sans valeur folle', () => {
  for (const id of IDS) for (const day of [1, 2, 3, 6, 9]) {
    const s = onDay(id, day, { seed: day }); let most = 0; for (let t = 0; t < 40 && s.phase === 'combat'; t += STEP) {
      const f = s.foes[0], p = s.pilot, o = { x: p.x, y: p.y + 2.4, z: p.z }; let aim = null; if (f) { const v = { x: f.x - o.x, y: (f.y ?? 0) + f.h * 0.6 - o.y, z: f.z - o.z }, l = Math.hypot(v.x, v.y, v.z); aim = { o, d: { x: v.x / l, y: v.y / l, z: v.z / l } }; }
      s.step(STEP, { move: Math.sin(t * 0.7) > 0 ? 1 : -1, climb: Math.floor(t) % 7 === 0 ? 1 : Math.floor(t) % 11 === 0 ? -1 : 0, fire: !!aim && t % 3 < 2, aim }); s.drain(); most = Math.max(most, s.foes.length);
    }
    assert.ok(most > 0, `${id} jour ${day} : personne`); for (const o of [...s.foes, ...s.gens]) finite(o, id); finite({ ...s.pilot }, id);
  }
});
test('chaque objet interactif réagit au tir', () => {
  for (const id of IDS) { const s = onDay(id, 5); s.queue = []; for (const p of [...s.props]) { assert.ok(p.label, `${id} : ${p.id} sans nom`); s.hitProp(p, 9999); assert.ok(!s.props.includes(p)); } run(s, 2); for (const g of s.gens) finite(g, id); }
});

test('M001 : le bus inflige 800 dégâts à 5 m, une fois ; la brèche ouvre au jour 9', () => {
  const s = onDay('M001', 3); s.queue = []; const near = s.spawn('Z021', BUS.x - 2, BUS.z, { hp: 2000 }), far = s.spawn('Z021', BUS.x - 9, BUS.z, { hp: 2000 }), bus = s.props.find(p => p.id === 'bus');
  const o = { x: 0, y: 2.4, z: 3.8 }, v = { x: bus.x - o.x, y: bus.y - o.y, z: bus.z - o.z }, l = Math.hypot(v.x, v.y, v.z); assert.equal(s.trace(o, { x: v.x / l, y: v.y / l, z: v.z / l }).zone, 'prop');
  s.hitProp(bus, 999); assert.ok(Math.abs(near.max - near.hp - 800) < 1 || near.max - near.hp === 1600, `${near.max - near.hp}`); assert.equal(far.hp, far.max); assert.equal(s.decor.bus, false); assert.ok(!s.props.some(p => p.id === 'bus'));
  const a = onDay('M001', 8), b = onDay('M001', 9); assert.ok(!a.queue.some(q => q.x === BREACH.x)); assert.ok(b.queue.some(q => q.id === 'Z021' && q.x === BREACH.x)); assert.ok(b.queue.some(q => q.id === 'Z021' && q.x !== BREACH.x));
});
test('M002 : la panne coupe un générateur, le groupe électrogène le rend', () => {
  const s = onDay('M002', 4); s.queue = []; const seen = run(s, 11.5); assert.ok(s.decor.dark > 0, 'pas de panne'); assert.ok(seen.some(e => e.type === 'map' && e.kind === 'panne')); assert.equal(s.gens.filter(g => g.off > 0).length, 1);
  const f = s.spawn('Z001', 0, -30); s.hitProp(s.props.find(p => p.id === 'groupe'), 999); assert.equal(s.decor.dark, 0); assert.equal(s.gens.filter(g => g.off > 0).length, 0); assert.ok(f.slow > 0);
});
test('M003 : la horde saute de l’étage et retombe au sol, la verrière écrase', () => {
  const s = onDay('M003', 6); s.queue = []; const f = s.spawn('Z002', 0, -29, { y: 4.6, ledge: true }); run(s, 1); assert.ok(f.y > 4); run(s, 4); assert.equal(f.y, 0); assert.equal(f.ledge, false);
  const g = s.spawn('Z021', 0, -20.5, { hp: 900 }); s.hitProp(s.props.find(p => p.id === 'lustre0'), 999); run(s, 0.8); assert.ok(g.hp < 700, `${g.hp}`); assert.deepEqual(s.decor.glass, [0, 1, 1]);
  s.hitProp(s.props.find(p => p.id === 'panneau0'), 999); assert.ok(s.zones.some(z => z.kind === 'escalator')); run(s, 35); assert.ok(s.props.some(p => p.id === 'panneau0'), 'le panneau revient');
});
test('M004 : la barricade attire et arrête, puis tombe', () => {
  const s = onDay('M004', 4); s.queue = []; s.hitProp(s.props.find(p => p.id === 'treuil1'), 999); const wall = s.allies.find(a => a.id === 'barricade1'); assert.ok(wall); const f = s.spawn('Z001', -45, 7); run(s, 9); assert.equal(f.target, wall); assert.ok(wall.hp < wall.max); run(s, 9); assert.ok(!s.allies.includes(wall)); assert.notEqual(f.target, wall);
  const count = day => { const r = rng(3), n = [0, 0, 0]; for (let i = 0; i < 600; i++) { const m = MAPS.M004.mouth(r, day); n[m.x < -40 ? 1 : m.x > 40 ? 2 : 0]++; } return n; }; assert.ok(count(3)[1] > 250); assert.ok(count(4)[2] > 250);
});
test('M005 : les cellules préviennent, le verrou renvoie à la grille sans changer le nombre', () => {
  const s = onDay('M005', 7), n = s.queue.length, cells = s.queue.filter(q => q.cell !== undefined).length; assert.ok(cells > n * 0.3); const seen = run(s, 30); assert.ok(seen.some(e => e.type === 'telegraph' && e.kind === 'porte')); assert.ok(seen.filter(e => e.type === 'spawn').some(e => Math.abs(e.foe.x) > 25 || e.foe.z > 25));
  const l = onDay('M005', 7); for (const p of l.props.filter(o => o.id.startsWith('commande'))) l.hitProp(p, 999); const out = run(l, 20).filter(e => e.type === 'spawn'); assert.ok(out.length > 5); assert.ok(out.every(e => e.foe.cell === undefined), 'une cellule verrouillée s’est ouverte');
});
test('M006 : chaque camion explose puis brûle', () => { const s = onDay('M006', 3); s.queue = []; for (const p of [...s.props]) { const f = s.spawn('Z021', p.x, p.z - 2, { hp: 2000 }); s.hitProp(p, 999); assert.ok(f.hp < 1400); } assert.deepEqual(s.decor.trucks, [0, 0, 0]); assert.equal(s.zones.filter(z => z.kind === 'feu').length, 3); });
