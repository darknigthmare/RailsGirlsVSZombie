// Deuxième place de MODE011 : mêmes règles que la première, partie déterministe, vue de l'autre écran sans effet sur les règles.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Siege, STEP } from '../src/sim/siege.js';
import { HEROES } from '../src/sim/heroes.js';
import { OWN, PERSONAL, seatView } from '../src/sim/modes/seats.js';
import { Robot } from '../tools/balance/robot.mjs';
import { digest } from '../src/net/digest.js';

const start = (more = {}) => new Siege({ seed: 5, mode: 'MODE011', crisis: '0', hero: 'Ashley', weapon: 'W001', second: { hero: 'Raven', weapon: 'W009', platform: 'T001' }, ...more });
const quiet = s => { s.startDay(); s.queue = []; return s; };
test('la deuxième pilote a son arme, sa chaleur, sa compétence et sa signature', () => {
  const s = quiet(start()), w = s.second; assert.equal(w.hero, 'Raven'); assert.equal(w.weapon, 'W009'); assert.equal(s.hero, 'Ashley'); assert.equal(s.weapon, 'W001');
  s.spawn('Z021', 0, -20); w.own.energy = 100; const aim = () => ({ o: { x: w.x, y: 2, z: w.z }, d: { x: -w.x / 25, y: -0.05, z: -1 } }), ammo = s.gun.ammo;
  for (let i = 0; i < 60; i++) s.step(STEP, { input2: { fire: true, aim: aim(), skill: i === 0, ultimate: i === 0 } });
  assert.ok(w.stats.shots > 5); assert.equal(s.gun.ammo, ammo); assert.ok(w.gun.heat > 0); assert.equal(s.gun.heat, 0); assert.ok(w.own.active.cooldown > 0); assert.equal(s.active.cooldown, 0); assert.equal(w.own.energy < 100, true); assert.equal(s.stats.shots, w.stats.shots);
});
test('se déplace, ne traverse pas l’autre tourelle, et garde sa place le soir', () => {
  const s = quiet(start()); for (let i = 0; i < 600; i++) s.step(STEP, { input2: { move: -1 } }); assert.ok(Math.abs(s.second.u - s.pilot.u) >= 2.5); assert.ok(s.second.u > s.pilot.u);
});
test('une tourelle à terre se relève après 12 s ; les deux à terre, le siège est perdu', () => {
  for (const first of [0, 1]) {
    const s = quiet(start()), hit = k => (k ? s.second.run(() => s.hurtPilot(1000)) : s.hurtPilot(1000)); hit(first); assert.equal(s.phase, 'combat'); const who = first ? s.second : s.lead; assert.ok(who.down > 11);
    for (let i = 0; i < 60; i++) s.step(STEP, { fire: true, aim: { o: { x: 0, y: 2, z: 0 }, d: { x: 0, y: 0, z: -1 } }, input2: {} }); if (!first) assert.equal(s.stats.shots, 0);
    for (let i = 0; i < 700; i++) s.step(STEP, { input2: {} }); assert.equal(who.down, 0); assert.equal(who.hp, 50); hit(first); hit(1 - first); assert.equal(s.phase, 'defeat'); assert.equal(s.reason, 'pilote');
  }
});
test('le boss menace les deux places', () => {
  const s = start({ boss: 'B001' }); s.phase = 'boss'; s.startBoss('B001'); s.pilot.u = 5; s.place(); s.second.own.pilot.u = 9; s.second.run(() => s.place()); s.waves.push({ side: 1, z: -0.7 }); s.step(STEP, { input2: {} }); assert.ok(s.pilot.hp < 100); assert.ok(s.second.hp < 100);
});
test('un achat fait par la deuxième joueuse sert à l’équipe, son arme reste à elle', () => {
  const s = start(); s.phase = 'shop'; s.credits = 9000; s.cardTaken = false; s.offers = [{ id: 'U001' }]; assert.ok(s.seatAct(1, () => s.takeCard('U001'))); assert.equal(s.rank('U001'), 1); const list = fx => JSON.stringify(fx.groups.get('cards').map(e => e.id)); assert.equal(list(s.fx), list(s.second.own.fx)); assert.ok(s.fx.groups.get('cards').length > 0);
});
test('les 16 héroïnes jouent en deuxième place sans valeur folle, et deux fois la même partie donne le même état', () => {
  for (const hero of Object.keys(HEROES)) {
    const run = viewer => { const s = start({ second: { hero, weapon: 'W017', platform: 'T002', support: 'repair', secondaries: [{ weapon: 'W013', order: 'Guardian' }] } }); s.viewer = viewer; const r = new Robot(s); s.startDay(); for (let i = 0; i < 1500; i++) { const input = r.input(); s.step(STEP, input); if (i % 30 === 0) s.drain(); } return s; };
    const a = run(0), b = run(1); assert.equal(digest(a), digest(b), hero); for (const v of [a.second.x, a.second.hp, a.second.gun.heat, a.credits]) assert.ok(Number.isFinite(v), hero); assert.ok(a.second.stats.shots > 0, hero);
  }
});
test('chaque écran ne reçoit que ses propres événements de pilote', () => {
  for (const viewer of [0, 1]) { const s = quiet(start()); s.viewer = viewer; s.drain(); const aim = { o: { x: 0, y: 2, z: 0 }, d: { x: 0, y: 0, z: -1 } }; s.step(STEP, { fire: true, aim }); const e = s.drain(), s2 = (s.step(STEP, { input2: { fire: true, aim } }), s.drain()); assert.equal(e.some(x => x.type === 'fire'), viewer === 0); assert.equal(e.some(x => x.type === 'wingFire' && x.wing === s.lead), viewer === 1); assert.equal(s2.some(x => x.type === 'fire'), viewer === 1); assert.equal(s2.some(x => x.type === 'wingFire' && x.wing === s.second), viewer === 0); }
  assert.ok(PERSONAL.has('fire') && OWN.includes('gun'));
});
test('la vue de la deuxième joueuse montre ses valeurs et la caisse commune', () => {
  const s = quiet(start()), v = seatView(s); assert.equal(v.hero, 'Raven'); assert.equal(v.pilot, s.second.own.pilot); assert.equal(v.magazine, s.second.base.magazine); assert.equal(v.credits, s.credits); assert.equal(v.wings[0], s.lead); assert.equal(v.phase, 'combat'); assert.equal(v.forecast(), s.forecast()); s.credits = 77; assert.equal(v.credits, 77);
});
test('Focus Shot à deux : aucun ralenti pour personne, la visée s’élargit (page 04)', () => {
  const s = quiet(start({ second: { hero: 'Jillian', weapon: 'W033', platform: 'T001' } })); s.spawn('Z021', 0, -20); s.step(STEP, { input2: { skill: true, aim: { o: { x: 0, y: 2, z: 0 }, d: { x: 0, y: 0, z: -1 } } } }); assert.ok(s.second.own.active.left > 0); assert.equal(s.foeTime, 1); assert.equal(s.second.run(() => s.foeTime), 1); assert.ok(s.second.run(() => s.sum('ricochet')) >= 0.5); assert.ok(!s.events.some(e => e.type === 'slowmo'));
  const solo = new Siege({ seed: 5, hero: 'Jillian' }); quiet(solo); solo.step(STEP, { skill: true }); assert.ok(solo.foeTime < 1);
});
