import test from 'node:test';
import assert from 'node:assert/strict';
import { Siege, STEP, SLOTS, RAIL, data } from '../src/sim/siege.js';

const eye = { x: 0, y: 2.4, z: 3.8 };
function aimAt(s, f, head) {
  const o = { ...eye, x: s.pilot.x }, y = head ? f.h - f.head : f.h * 0.65;
  const v = { x: f.x - o.x, y: (f.crawl ? 0.4 : y) - o.y, z: f.z - o.z }, l = Math.hypot(v.x, v.y, v.z);
  return { o, d: { x: v.x / l, y: v.y / l, z: v.z / l } };
}
// Robot : tire sur le plus proche du réseau, achète ce qu'il faut pour finir la charge.
function play(options, { build = true, seconds = 1500 } = {}) {
  const s = new Siege(options);
  for (let t = 0; t < seconds; t += STEP) {
    if (s.phase === 'victory' || s.phase === 'defeat') break;
    if (s.phase === 'construction') s.startDay();
    if (s.phase === 'shop') {
      s.takeCard(s.offers[0].id); s.repair();
      if (s.charge >= 100) { s.launchJudgment(); continue; }
      if (build) { while (s.forecast() < 100 && s.build('GEN04')); if (s.forecast() >= 100) while (s.buyModule('power') || s.buyModule('cooling')); }
      s.startDay();
    }
    const f = s.foes.reduce((a, o) => (!a || o.z > a.z ? o : a), null);
    const side = s.waves?.[0]?.side ?? (s.boss?.state === 'raise' ? s.boss.side : 0);
    s.step(STEP, { move: side ? -side : 0, fire: !!f && s.gun.heat < 92, aim: f && aimAt(s, f), skill: true, ultimate: true });
    s.drain();
  }
  return s;
}

test('une partie se rejoue à l’identique avec la même graine', () => {
  const pick = s => JSON.stringify([s.phase, s.day, s.stats, s.charge, s.credits, s.gens.map(g => g.hp)]);
  assert.equal(pick(play({ seed: 5 })), pick(play({ seed: 5 })));
});
test('un tireur précis gagne la plupart des parties avec chaque arme et chaque pilote', () => {
  for (const weapon of Object.keys(data.weapons)) for (const hero of ['Ashley', 'Raven']) {
    let wins = 0;
    for (let seed = 1; seed <= 8; seed++) wins += play({ seed, weapon, hero, crisis: '0' }).phase === 'victory';
    assert.ok(wins >= 5, `${hero} ${weapon} : ${wins}/8`);
  }
});
test('ne jamais construire fait perdre par manque de charge', () => {
  const s = play({ seed: 3 }, { build: false });
  assert.equal(s.phase, 'defeat'); assert.equal(s.reason, 'charge');
});
test('ne pas tirer fait perdre le réseau', () => {
  const s = new Siege({ seed: 2, crisis: 'I' });
  for (let i = 0; i < 60 * 700 && s.phase !== 'defeat'; i++) { if (s.phase !== 'combat') s.startDay(); s.step(STEP, {}); }
  assert.equal(s.reason, 'reseau');
});
test('chaque zone touchée est reconnue, y compris les membres', () => {
  const s = new Siege(); s.startDay();
  const f = s.spawn('Z001', 0, -12);
  const at = (x, y) => { const o = { x, y, z: 0 }; return s.trace(o, { x: 0, y: 0, z: -1 })?.zone; };
  assert.equal(at(0, f.h - f.head), 'head'); assert.equal(at(0, f.h * 0.65), 'torso');
  assert.equal(at(0, 0.3), 'leg'); assert.equal(at(f.r * 1.3, f.h * 0.6), 'arm'); assert.equal(at(3, 1), undefined);
});
test('perdre une jambe fait ramper, perdre un bras affaiblit', () => {
  const s = new Siege(); s.startDay();
  const f = s.spawn('Z021', 0, -12), { speed, dps } = f, p = { x: 0, y: 0, z: 0 };
  while (!f.crawl) s.damage(f, 'leg', 1, p, p, 12);
  while (!f.lostArm) s.damage(f, 'arm', 1, p, p, 12);
  assert.ok(f.speed < speed * 0.5 && f.dps === dps * 0.5);
});
test('réparer ne ressuscite pas, un emplacement détruit se rachète', () => {
  const s = new Siege(); s.credits = 1000; s.gens[0].hp = 0; s.gens[1].hp = 50;
  assert.equal(s.repairCost, 100); s.repair();
  assert.equal(s.gens[0].hp, 0); assert.equal(s.gens[1].hp, 100); assert.equal(s.credits, 900);
  assert.ok(s.build('GEN01', 0)); assert.equal(s.build('GEN01', 1), false);
  assert.equal(s.gens.length, 5);
});
test('achats refusés sans crédits, carte unique, prix de renouvellement', () => {
  const s = new Siege(); s.startDay(); s.queue = [];
  while (s.phase === 'combat') s.step(STEP, {});
  assert.equal(s.phase, 'shop'); s.credits = 60;
  assert.equal(s.build('GEN04'), false); assert.equal(s.buyModule('power'), false);
  assert.ok(s.reroll()); assert.equal(s.credits, 10); assert.equal(s.reroll(), false);
  assert.ok(s.takeCard(s.offers[0].id)); assert.equal(s.takeCard(s.offers[1].id), false);
});
test('surchauffe : bloque à 100, reprend à 35', () => {
  const s = new Siege({ weapon: 'W009' }); s.startDay(); s.queue = [];
  const input = { fire: true, aim: { o: eye, d: { x: 0, y: 0, z: -1 } } };
  let t = 0; while (!s.gun.locked) { s.step(STEP, input); t += STEP; }
  assert.ok(t > 4 && t < 6, // 2,4 de chaleur par balle depuis la D251 (3 avant : 3,6 s)
    `${t} s`);
  while (s.gun.locked) s.step(STEP, {});
  assert.ok(s.gun.heat <= 35 && s.gun.heat > 34);
});
test('le rail est borné et dure autant à toutes les cadences', () => {
  const s = new Siege(); s.startDay();
  for (let i = 0; i < 600; i++) s.step(STEP, { move: 1 });
  assert.equal(s.pilot.x, RAIL.half); assert.equal(SLOTS.length, data.generatorSlots);
});
