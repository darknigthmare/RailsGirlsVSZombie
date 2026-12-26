import test from 'node:test';
import assert from 'node:assert/strict';
import { Siege, STEP, bible, data } from '../src/sim/siege.js';
import { FIRE, OMEGA_FORMS, SECRET_WEAPONS, intervalOf, nominalDps, spreadOf, weaponStats } from '../src/sim/weapons.js';
import { SECRETS, TABLE } from '../src/sim/weapons/table.js';
import { horde, run, sane } from './arsenal-outils.mjs';

const IDS = Object.keys(bible.weapons), ALL = [...IDS, ...Object.keys(SECRET_WEAPONS)], card = id => bible.weapons[id] ?? SECRET_WEAPONS[id];
// Tir continu sur une cible immobile, neutre et inépuisable. Chargeur et chaleur neutralisés, sauf pour l'arme à deux coups, jugée sur son cycle entier.
function bench(weapon, seconds = 24, day = 1) {
  let warm = 0;
  const s = new Siege({ weapon, day }); s.day = day; s.startDay(); s.queue = []; s.left = 999; for (const g of s.gens) g.x += 60;
  const z = ['pellets', 'cone', 'backdraft', 'fist'].includes(s.base.kind) ? -7 : -12, f = s.spawn('Z021', 0, z, { hp: 1e7, tags: ['Essai'], heavy: true, noStun: true });
  for (let t = 0; t < seconds; t += STEP) {
    Object.assign(f, { x: 0, y: 0, z, heading: 0 }); if (weapon !== 'W029') s.gun.ammo = 99; s.gun.heat = 0; s.gun.locked = false;
    const o = { x: 0, y: 2.4, z: 3.8 }, l = Math.hypot(0.8, z - 3.8); s.step(STEP, { fire: true, aim: { o, d: { x: 0, y: -0.8 / l, z: (z - 3.8) / l } } }); s.drain(); if (t < 2) warm = s.stats.damage;
      // deux secondes de mise en route : vol des obus, rotation, rampe
  }
  return (s.stats.damage - warm) / (seconds - 2);
}
test('80 fiches complètes, une nature de tir existante, un style et une image', () => {
  assert.equal(IDS.length, 80); assert.equal(Object.keys(SECRET_WEAPONS).length, 4);
  for (const id of ALL) { const w = weaponStats(id); assert.ok(FIRE[w.kind], `${id} ${w.kind}`); assert.ok(TABLE[id] ?? SECRETS[id], id);
    assert.ok(w.style && w.visual.shape && Number.isInteger(w.color), id); for (const k of ['damage', 'interval', 'magazine', 'reload', 'heat', 'spread']) assert.ok(w[k] > 0, `${id}.${k}`); }
  assert.ok(new Set(ALL.map(id => weaponStats(id).kind)).size >= 18);
});
test('les trois armes de référence gardent leurs chiffres', () => { for (const [id, w] of Object.entries(data.weapons)) { const now = weaponStats(id);
  for (const k of ['damage', 'interval', 'magazine', 'reload', 'heat', 'slow']) assert.equal(now[k], w[k], `${id}.${k}`); assert.ok(Math.abs(intervalOf(bible.weapons[id].rate) - w.interval) < 1e-9); } });
test('contrôle 0 → 6° d’ouverture, 100 → 0,3°', () => { assert.equal(spreadOf(0) * 2, 6); assert.ok(Math.abs(spreadOf(100) * 2 - 0.3) < 1e-9); });
test('DPS nominaux mesurés à ±10 % (page 05)', () => {
  const wrong = []; for (const id of ALL) { const want = nominalDps({ ...card(id), area: (SECRETS[id] ?? TABLE[id]).area }), got = bench(id);
    if (Math.abs(got / want - 1) > 0.1) wrong.push(`${id} ${(got / want).toFixed(2)}`); }
  assert.deepEqual(wrong, []);
});
test('Project Omega : une forme différente chaque jour, même puissance', () => {
  OMEGA_FORMS.forEach((form, i) => { const got = bench('W060', 24, i + 1) / nominalDps({ power: 100, area: form.area }); assert.ok(Math.abs(got - 1) < 0.12, `${form.form} ${got.toFixed(2)}`); });
  const s = new Siege({ weapon: 'W060' }); s.startDay(); const first = s.base.form; s.endDay(); s.startDay(); assert.notEqual(s.base.form, first);
});
test('chaque arme fait des victimes dans une horde, sans NaN, avec un événement de tir lisible', () => {
  for (const weapon of ALL) {
    const s = horde({ weapon }); let shots = 0; run(s, 6, () => ({}), e => { if (e.type === 'fire') { shots++; assert.ok(Number.isFinite(e.end.x + e.end.y + e.end.z), weapon);
      for (const p of e.ends ?? []) assert.ok(Number.isFinite(p.x + p.z), weapon); for (const a of e.arcs ?? []) assert.ok(Number.isFinite(a.a.x + a.b.z), weapon); } });
    sane(s, weapon); assert.ok(shots > 0, weapon); assert.ok(s.stats.kills >= 2, `${weapon} : ${s.stats.kills} morts`);
  }
});
test('la lance se charge : relâchée tôt elle frappe moins, tenue elle perce tout', () => {
  const hit = seconds => { const s = new Siege({ weapon: 'W053' }); s.startDay(); s.queue = []; for (let i = 0; i < 3; i++) s.spawn('Z021', 0, -12 - i * 2, { heavy: true });
    run(s, 1, t => ({ fire: t < seconds })); return s.stats.damage; };
  assert.ok(hit(0.1) > 0 && hit(0.1) < hit(0.5) * 0.6);
});
test('une partie avec une arme de chaque nature se rejoue à l’identique', () => { for (const weapon of ['W013', 'W031', 'W035', 'W049', 'W057']) { const once = () => { const s = run(horde({
  weapon, secondaries: [{ weapon: 'W033' }] }), 5); return JSON.stringify([s.stats, s.gens.map(g => g.hp), s.foes.map(f => [f.x, f.hp])]); }; assert.equal(once(), once(), weapon); } });
