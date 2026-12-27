// Le robot qui mesure la difficulté doit jouer comme une personne : dépenser, et tenir l'ordre des mains du chapitre 02 (D242, D243).
import test from 'node:test';
import assert from 'node:assert/strict';
import { Siege, STEP, data } from '../src/sim/siege.js';
import { Robot, SKILLS, play } from '../tools/balance/robot.mjs';
import { Journal, VERSION, replay } from '../src/ui/journal.js';
import { profiles } from '../tools/bible/simulate.mjs';

test('grille pleine et prévision trop basse : le robot achète des modules au lieu de garder ses crédits', () => {
  const s = new Siege({ seed: 1, crisis: '0' }), r = new Robot(s, 'regulier'); s.phase = 'shop'; s.day = 5; s.charge = 40; s.credits = 1e5; for (const slot of s.freeSlots()) assert.ok(s.build('GEN01', slot)); s.credits = 1500; assert.equal(s.freeSlots().length, 0); assert.ok(s.forecast() < 104);
  r.spend(); assert.ok(s.modules.power + s.modules.cooling >= 3, JSON.stringify(s.modules)); for (const kind of ['power', 'cooling']) { const price = s.modulePrice(kind); assert.ok(price === null || price > s.credits, `${s.credits} crédits gardés, ${kind} à ${price}`); }
});
test('un générateur perdu passe avant les modules', () => {
  const s = new Siege({ seed: 1, crisis: '0' }), r = new Robot(s, 'regulier'); s.phase = 'shop'; s.day = 6; s.charge = 40; for (const g of s.gens) g.hp = g === s.gens[0] ? g.max : 0; s.credits = 390;
  r.spend(); assert.equal(s.modules.power + s.modules.cooling, 0); assert.ok(s.credits > 300);
});
test('les mains du robot suivent l’ordre du modèle de la bible', () => {
  const { debutant: d, regulier: r, bon: b } = SKILLS; assert.ok(d.error > r.error && r.error > b.error); assert.ok(d.wait > r.wait && r.wait > b.wait); assert.ok(d.head < r.head && r.head < b.head);
  for (const id of ['debutant', 'regulier']) { assert.equal(SKILLS[id].wait, profiles[id].acquire); assert.equal(SKILLS[id].head, profiles[id].head); }
});
test('seule en Crise 0, une joueuse régulière gagne', () => { for (const seed of [1, 2, 3]) { const s = play({ seed, crisis: '0' }, { skill: 'regulier' }); assert.equal(s.phase, 'victory', `graine ${seed} : ${s.reason}, jour ${s.day}`); } });
// Crise 0 à 0,6 (D250). Une partie d'avant garde 0,7 jusqu'à sa fin, dans tous les modes ; les autres crises ne bougent pas.
test('Crise 0 : menace à 0,6, et 0,7 pour une partie enregistrée avant', async () => {
  assert.equal(data.crisis['0'], 0.6); assert.equal(new Siege({ crisis: 'I', threat0: 0.7 }).rules.crisis, 1); assert.equal(new Siege({ crisis: '0' }).rules.crisis, 0.6);
  for (const mode of ['MODE001', 'MODE006']) {
    const config = { seed: 21, mode, crisis: '0' }, make = c => new Siege(structuredClone(c)), old = make({ ...config, walls: false, threat0: 0.7, arms: 3 }), j = new Journal(config), robot = new Robot(old, 'bon'); assert.equal(old.rules.crisis, 0.7);
    for (let n = 0; n < 6000; n++) { if (['construction', 'shop'].includes(old.phase)) { old.startDay(); j.act('startDay'); } old.step(STEP, j.step(robot.input())); old.events.length = 0; }
    const d = JSON.parse(j.text(old)); d.v = 3; const r = await replay(JSON.stringify(d), make, STEP); assert.equal(r.game.rules.crisis, 0.7); assert.equal(r.game.stats.kills, old.stats.kills);
    const again = JSON.parse(r.journal.text(r.game)); assert.equal(again.v, VERSION); assert.equal((await replay(JSON.stringify(again), make, STEP)).game.rules.crisis, 0.7);
    d.v = VERSION; await assert.rejects(replay(JSON.stringify(d), make, STEP), /version/); // sans la marque d'avant, l'empreinte diffère : la reprise est refusée, jamais inventée
  }
});
// Cinq armes retouchées (D251) : les anciens chiffres restent ceux des parties d'avant, partout où l'arme sert.
test('cinq armes : chiffres nouveaux, et anciens pour une partie enregistrée avant', async () => {
  const keys = ['damage', 'interval', 'magazine', 'heat', 'pattern', 'full', 'hoar'], of = (weapon, arms) => { const b = new Siege({ weapon, arms }).base; return keys.map(k => b[k] && +b[k].toFixed(3)); };
  assert.deepEqual(of('W009', 3), [22, 0.065, 200, 3, undefined, undefined, undefined]); assert.deepEqual(of('W017', 3), [95, 0.35, 24, 8, undefined, undefined, 0]); assert.deepEqual(of('W030', 3), [73.212, 0.277, 25, 6.933, 4, undefined, undefined]);
  assert.deepEqual(of('W053', 3), [228.079, 0.585, 17, 19.299, undefined, 0.45, undefined]); assert.deepEqual(of('W059', 3), [416.61, 1.042, 9, 29.163, undefined, undefined, undefined]); for (const id of ['W009', 'W017', 'W030', 'W053', 'W059']) assert.notDeepEqual(of(id), of(id, 3), id); assert.deepEqual(of('W001'), of('W001', 3));
  for (const weapon of ['W009', 'W017', 'W053']) {
    const config = { seed: 4, crisis: 'I', weapon, secondaries: [{ weapon: 'W017', order: 'Focus' }] }, make = c => new Siege(structuredClone(c)), old = make({ ...config, walls: false, threat0: 0.7, arms: 3 }), j = new Journal(config), robot = new Robot(old, 'bon');
    for (let n = 0; n < 2400; n++) { if (old.phase !== 'combat') { old.startDay(); j.act('startDay'); } old.step(STEP, j.step(robot.input())); old.events.length = 0; }
    const d = JSON.parse(j.text(old)); d.v = 3; const r = await replay(JSON.stringify(d), make, STEP); assert.equal(r.game.stats.damage, old.stats.damage); d.v = VERSION; await assert.rejects(replay(JSON.stringify(d), make, STEP), /version/);
  }
});
test('le givre du Cryo Cannon prend aux voisins, à moitié dégâts, et pas au loin', () => {
  const s = new Siege({ seed: 1, weapon: 'W017' }); s.startDay(); s.queue = []; const [a, b, c] = [0, 1.2, 5].map(x => Object.assign(s.spawn('Z001', x, -12, { hp: 1e5 }), { speed: 0 }));
  s.damage(a, 'torso', 1, { x: 0, y: 1, z: -12 }, { x: 0, y: 0, z: -1 }, 12, { source: 'main', element: 'Glace', weapon: s.base }); const lost = f => f.max - f.hp; assert.ok(lost(a) > 0); assert.ok(lost(b) > lost(a) * 0.3 && lost(b) < lost(a) * 0.8, `${lost(a)} ${lost(b)}`); assert.equal(lost(c), 0); assert.ok(b.chilled > 0);
});
