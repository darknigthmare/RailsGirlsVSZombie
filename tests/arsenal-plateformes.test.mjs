import test from 'node:test';
import assert from 'node:assert/strict';
import { Siege, STEP, bible } from '../src/sim/siege.js';
import { LIVERIES, MODULES, PLATFORMS, damageModule } from '../src/sim/platforms.js';
import { ORDERS, energyBudget, setOrder } from '../src/sim/secondaries.js';
import { SUPERS, VARIANTS } from '../src/sim/supers.js';
import { horde, run, sane } from './arsenal-outils.mjs';

const empty = config => { const s = new Siege({ seed: 2, ...config }); s.startDay(); s.queue = []; s.left = 999; s.drain(); return s; };
const go = (s, seconds, input = {}) => { const list = []; for (let t = 0; t < seconds - 1e-9; t += STEP) { s.step(STEP, { ...input }); list.push(...s.drain()); } return list; };
const spit = (s, more = {}) => s.shoot({ x: s.pilot.x, z: -20, hp: 100 }, s.pilot, { damage: 10, speed: 20, ...more });

test('20 plateformes au combat, avec secondaires : pas de NaN, vitesse de la bible', () => {
  assert.equal(Object.keys(PLATFORMS).length, 20);
  for (const platform of Object.keys(PLATFORMS)) { const s = horde({ platform, secondaries: ['W013', 'W033', 'W049'].map(weapon => ({ weapon })) });
    assert.equal(s.railSpeed, bible.platforms[platform].speed * (platform === 'T020' ? s.railSpeed / 7 : 1), platform); const n = run(s, 7, t => ({ move: t % 3 < 1.5 ? 1 : -1, dash: t % 2 < 0.02,
    swap: t % 2 < 0.02 })); sane(n, platform); assert.ok(n.stats.kills > 3, platform); }
});
test('capacités et contreparties', () => {
  { const s = empty({ platform: 'T002' }); spit(s); const e = go(s, 1.5); assert.ok(e.some(o => o.type === 'blocked')); assert.equal(s.pilot.hp, 100); }
  { const s = empty({ platform: 'T003' }), f = s.spawn('Z001', 3, 0, { hp: 500 }); go(s, 0.6, { move: 1 }); assert.ok(f.hp < 500); assert.equal(s.sum('noGrip'), 1); }
  { const s = empty({ platform: 'T004' }), f = s.spawn('Z001', 0, -20); go(s, 1); assert.equal(s.sum('foeSpeed', { foe: f }), -0.15); }
  { const s = empty({ platform: 'T007' }); assert.ok(s.cooling < 18); go(s, 2, { move: 1 }); assert.ok(s.zones.some(z => z.kind === 'railFire')); }
  { const s = empty({ platform: 'T008' }), f = s.spawn('Z021', 0, -14); let e = []; for (let i = 0; i < 8; i++) e = e.concat(go(s, 1.5, { move: i % 2 ? 1 : -1 }));
    assert.ok(e.some(o => o.type === 'discharge')); assert.ok(f.hp < 600); go(s, 3); assert.equal(s.hull.volt, 0); }
  { const s = empty({ platform: 'T009' }), f = s.spawn('Z001', 0, -3); go(s, 0.4); assert.ok(f.slow > 0 && f.slowBy >= 0.4); }
  { const a = empty({ platform: 'T011', weapon: 'W034' }), before = a.interval; go(a, 1.3); assert.ok(a.hull.anchored); assert.ok(Math.abs(a.interval - before / 1.4) < 1e-9); const x = a.pilot.x;
    go(a, 0.5, { move: 1 }); assert.equal(a.pilot.x, x); go(a, 1.5, { move: 1 }); assert.ok(a.pilot.x > x + 1); }
  { const s = empty({ platform: 'T012' }); s.railJam = 5; go(s, 1, { move: 1 }); assert.ok(s.pilot.x > 6, String(s.pilot.x)); }
  { const s = empty({ platform: 'T013' }), g = s.gens[0]; g.hp = 50; s.pilot.u = g.x; go(s, 5); assert.ok(Math.abs(g.hp - 55) < 0.2); }
  { const s = empty({ platform: 'T014' }), f = s.spawn('Z021', 0, -14); go(s, 3); assert.ok(f.hp < 600); assert.equal(s.drones.length, 1); }
  { const s = empty({ platform: 'T015' }); assert.equal(s.earn(100), 120); }
  { const s = empty({ platform: 'T016' }); const e = go(s, 0.1, { dash: true, move: 1 }); assert.ok(e.some(o => o.type === 'cloak')); s.hurtPilot(20); assert.equal(s.pilot.hp, 100);
    assert.equal(MODULES.every(k => s.hull[k] === 100), true); }
  { const s = empty({ platform: 'T017' }), g = s.gens[0]; s.pilot.x = g.x + 3; assert.equal(s.sum('genDamage', { gen: g }), -0.35); s.pilot.x = g.x + 5; assert.equal(s.sum('genDamage', { gen: g }) || 0, 0); }
  { const s = empty({ platform: 'T019' }); s.hurtPilot(20, { hostile: true }); assert.equal(s.pilot.hp, 100); }
  { const s = empty({ platform: 'T020' }), first = s.hull.profile; s.endDay(); s.startDay(); assert.notEqual(s.hull.profile, first); }
});
test('T005 : deux armes, chaleur commune, l’arme rangée se recharge, la première revient au bilan', () => {
  const s = empty({ platform: 'T005', weapon: 'W001', secondWeapon: 'W017', secondEvolution: 'W017-E01' }); s.gun.heat = 60; s.gun.ammo = 5; const e = go(s, STEP, { swap: true });
  assert.ok(e.some(o => o.type === 'swap')); assert.equal(s.weapon, 'W017'); assert.equal(s.base.freezeAt, 4); assert.ok(s.gun.heat > 59); go(s, 4); go(s, STEP, { swap: true });
    assert.equal(s.weapon, 'W001'); assert.equal(s.gun.ammo, 100); go(s, 1); go(s, STEP, { swap: true }); assert.equal(s.base.freezeAt, 4); s.endDay(); assert.equal(s.weapon, 'W001');
});
test('T006 : le réacteur saute quand le blindage cède', () => { const s = empty({ platform: 'T006' }), f = s.spawn('Z021', 0, -5); let e = []; for (let i = 0; i < 4 && !s.hull.breached;
  i++) { s.hurtPilot(20); e = e.concat(s.drain()); } assert.ok(e.some(o => o.type === 'breach')); assert.ok(f.hp < 400); assert.ok(s.fighting); });
test('modules : ralentissent, dispersent, coupent les secondaires, se réparent à moitié puis tout au bilan', () => {
  const s = empty({ secondaries: [{ weapon: 'W001' }] }), speed = s.railSpeed, spread = s.sum('spread'); damageModule(s, 'moteur', 80); damageModule(s, 'support', 80);
    damageModule(s, 'alimentation', 100); assert.ok(s.railSpeed < speed * 0.7 && s.railSpeed > 0); assert.ok(s.sum('spread') > spread); assert.equal(s.drain().filter(e => e.type === 'module').length, 3);
  s.spawn('Z021', 0, -14); assert.ok(!go(s, 2).some(e => e.type === 'secondaryFire')); go(s, 60); assert.ok(s.hull.moteur > 60 && s.hull.moteur <= 66.01); s.endDay(); assert.equal(s.hull.moteur, 100);
});
test('dix livrées, sans effet', () => { assert.equal(LIVERIES.length, 10); assert.equal(new Set(LIVERIES.map(l => l.base)).size, 10); assert.ok(LIVERIES.every(l => l.name && !l.stats)); });

const list = n => Array.from({ length: n }, () => ({ weapon: 'W001' }));
test('budget d’énergie', () => {
  const full = energyBudget({ secondaries: list(2), support: 'x' }); assert.deepEqual([full.total, full.used, full.ok], [100, 100, true]);
    for (const id of ['T003', 'T004', 'T010', 'T012', 'T013', 'T016']) assert.equal(energyBudget({ platform: id }).allowed, 1, id);
  assert.equal(energyBudget({ platform: 'T006' }).allowed, 2); assert.equal(energyBudget({ platform: 'T018' }).allowed, 3); assert.equal(energyBudget({ platform: 'T018', support: 'x' }).ok, false);
    assert.equal(energyBudget({ platform: 'T015', secondaries: list(2), support: 'x' }).ok, false); assert.equal(energyBudget({ platform: 'T015', secondaries: list(2) }).ok, true);
  assert.equal(empty({ platform: 'T003', secondaries: list(2) }).secondaries.length, 1);
});
test('secondaires : 25 % des dégâts, six consignes différentes, changées en partie', () => {
  const s = empty({ secondaries: [{ weapon: 'W001' }] }), f = s.spawn('Z021', 0, -12, { hp: 1e6, heavy: true, tags: ['Essai'] }); const e = run(s, 6, () => ({ fire: false }));
    const dps = s.stats.damage / 6; assert.ok(Math.abs(dps / (309 * 0.25) - 1) < 0.15, String(dps)); assert.ok(e && f);
  const t = empty({ secondaries: [{ weapon: 'W052' }] }), o = t.secondaries[0], foes = { mine: t.spawn('Z001', 9, -20), gen: t.spawn('Z001', t.gens[0].x, t.gens[0].z - 2), elite: t.spawn('Z071', 5,
    -25), air: t.spawn('Z034', 4, -22, { y: 3 }) }; for (let i = 0; i < 5; i++) t.spawn('Z001', -12 + i * 0.6, -28); t.drain();
  const pick = order => { assert.ok(setOrder(t, 0, order)); const a = { x: 0, y: 2.4, z: 3.8 }, m = foes.mine, l = Math.hypot(m.x, 1.3, m.z - 3.8); for (const q of t.foes) { q.hp = q.max; q.speed = 0;
    } t.step(STEP, { aim: { o: a, d: { x: m.x / l, y: -1.3 / l, z: (m.z - 3.8) / l } } }); return o.target; };
  assert.equal(pick('Focus'), foes.mine); assert.equal(pick('Guardian'), foes.gen); assert.ok(pick('Crowd').z < -25); assert.equal(pick('Elite'), foes.elite);
    assert.equal(pick('Interceptor'), foes.air); assert.equal(pick('Manual'), null); assert.equal(Object.keys(ORDERS).length, 6); assert.equal(setOrder(t, 0, 'rien'), false);
  const u = empty({ secondaries: [{ weapon: 'W001', order: 'Manual' }] }); assert.ok(!go(u, 1, { aim: { o: { x: 0, y: 2, z: 0 }, d: { x: 0, y: 0, z: -1 } } }).some(e => e.type === 'secondaryFire'));
    assert.ok(go(u, 1, { fire: true, aim: { o: { x: 0, y: 2, z: 0 }, d: { x: 0, y: 0, z: -1 } } }).some(e => e.type === 'secondaryFire' && e.weapon === 'W001' && e.end && e.from));
});
test('Interceptor abat les crachats', () => { const s = empty({ secondaries: [{ weapon: 'W001', order: 'Interceptor' }] }); let n = 0; for (let i = 0; i < 10; i++) { spit(s, { speed: 12 });
  n += go(s, 2).filter(e => e.type === 'intercept').length; } assert.ok(n >= 6, String(n)); });
test('toutes les armes servent de secondaire sans NaN ; la principale garde plus de 60 % des dégâts', () => {
  for (const weapon of [...Object.keys(bible.weapons), 'S001', 'S002', 'S003', 'S004']) { const s = horde({ weapon: 'W001', secondaries: [{ weapon }] }); let shots = 0;
    run(s, 3, () => ({ fire: false }), e => { if (e.type === 'secondaryFire') { shots++; assert.ok(Number.isFinite(e.end.x + e.end.z), weapon); } }); sane(s, weapon);
    assert.ok(shots > 0 && s.stats.damage > 0, weapon); }
  const s = empty({ platform: 'T018', secondaries: list(3) }), f = s.spawn('Z021', 0, -12, { hp: 1e6, heavy: true }); let main = 0, all = 0; run(s, 5, () => { s.gun.heat = 0; return {};
    }, e => { if (e.type === 'hit') { all += e.value; if (e.source === 'main') main += e.value; } }); assert.ok(main / all > 0.6, String(main / all)); assert.ok(f);
});

test('10 super-armes × 4 réglages : durée, dégâts ou contrôle, aucun NaN', () => {
  for (const superweapon of Object.keys(SUPERS)) for (const superVariant of [null, ...VARIANTS]) {
    const s = horde({ superweapon, superVariant }), start = s.time, before = JSON.stringify(s.foes.map(f => f.hp)); s.superCharge = 100; assert.ok(s.fireSuper());
      assert.equal(s.super.variant, superVariant); let end = 0, frozen = 0, silenced = 0;
    for (const g of s.gens) g.max = g.hp = 1e5; for (let t = 0; t < 17 && !end; t += STEP) { s.step(STEP, { ground: { x: 0, z: -13 } }); frozen += s.foes.some(f => f.frozen > 0);
      silenced += s.foes.some(f => f.silenced > 0); for (const e of s.drain()) if (e.type === 'superEnd') end = s.time - start; }
    const label = superweapon + ' ' + superVariant; sane(s, label); assert.ok(Math.abs(end - bible.supers[superweapon].seconds) < 0.05, `${label} ${end}`);
      if (superweapon === 'SW03') assert.ok(frozen > 600); if (superweapon === 'SW09') assert.ok(silenced > 600);
      else if (superweapon !== 'SW03' || superVariant === 'puissance') assert.notEqual(JSON.stringify(s.foes.map(f => f.hp)), before, label);
    if (superVariant) assert.ok(SUPERS[superweapon].variants[superVariant], label);
  }
});
test('assaut final : 4 s, puis le boss, avec chaque super-arme', () => {
  for (const superweapon of Object.keys(SUPERS)) for (const superVariant of [null, ...VARIANTS]) { const s = new Siege({ superweapon, superVariant }); s.phase = 'shop'; s.charge = 100;
    assert.ok(s.launchJudgment()); let t = 0; while (s.phase === 'judgment' && t < 20) { s.step(STEP, {}); t += STEP; } assert.equal(s.phase, 'boss');
    assert.ok(Math.abs(t - 4) < 0.05, `${superweapon} ${t}`); assert.ok(superVariant === 'puissance' ? s.boss.hp < s.boss.max : s.boss.hp === s.boss.max); sane(s, superweapon); go(s, 1); }
});
test('Black Hole rassemble, un boss ralentit sans s’arrêter', () => {
  const s = empty({ superweapon: 'SW06' }), a = s.spawn('Z001', -8, -20, { hp: 1e5 }), b = s.spawn('Z001', 8, -20, { hp: 1e5 }); s.superCharge = 100; s.fireSuper();
    go(s, 3, { ground: { x: 0, z: -20 } }); assert.ok(Math.abs(a.x) < 3 && Math.abs(b.x) < 3);
  const t = empty({ superweapon: 'SW03' }), boss = t.startBoss(); t.superCharge = 100; t.fireSuper(); go(t, 2); assert.equal(boss.stun, 0); assert.ok(boss.slow > 0 && boss.slowBy <= 0.15);
});
