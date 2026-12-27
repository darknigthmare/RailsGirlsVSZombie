// Les 20 kits et les 10 duos : passif, active, signature, défense, chiffres de la bible.
import test from 'node:test';
import assert from 'node:assert/strict';
import { HEROES } from '../src/sim/heroes.js';
import { DUOS } from '../src/sim/duos.js';
import { bible } from '../src/sim/core.js';
import { Siege, STEP, aim, ctx, endDay, field, finite, give, hit, near, run, still } from './build-kit.mjs';
const big = (s, x = 0, z = -14, more = {}) => still(s, 'Z021', x, z, { hp: 5000, ...more }), lost = f => f.max - f.hp, at = (x, z) => ({ ground: { x, z } });
const skill = (s, input = {}, seconds = STEP) => { s.active.cooldown = 0; const e = run(s, STEP, { skill: true, ...input }); return e.concat(run(s, seconds, input)); };
const ultimate = (s, input = {}, seconds = STEP) => { s.energy = 100; const e = run(s, STEP, { ultimate: true, ...input }); return e.concat(run(s, seconds, input)); };

test('chaque kit reprend les noms et recharges de la bible, avec quatre gestes', () => {
  for (const h of Object.values(bible.heroes)) {
    const k = HEROES[h.name]; assert.equal(k.active.name, h.active.name); assert.equal(k.active.cooldown, h.active.cooldown); assert.equal(k.signature.name, h.signature.name);
    assert.ok(k.defense.name && h.defense.startsWith(k.defense.name), h.name); assert.ok(h.defense.includes(`${k.defense.cooldown} s`), h.name); assert.ok(k.signature.seconds > 0 && typeof k.active.start === 'function', h.name); assert.ok(k.effects.length === 2, h.name); assert.ok(k.defense.text, h.name);
  }
});
const PASSIVE = {
  Ashley: s => { s.streak = 10; return near(s.fx.run('reload', { seconds: 1.8 }).seconds, 1.08); }, Raven: s => { s.hurtGen(s.gens[2], 10); s.hurtGen(s.gens[0], 10); return near(s.gens[2].hp, 91.5) && s.gens[0].hp === 90; },
  Akira: s => { s.gun.heat = 80; return near(s.sum('damage', ctx(s)), 0.2); }, Victoria: s => { const f = big(s); s.damage(f, 'torso', 1, f, { x: 0, y: 0, z: -1 }, 5, { damage: 1, source: 'secondary' }); return near(s.sum('damage', ctx(s, { foe: f })), 0.25) && near(s.sum('damage', ctx(s, { area: true })), 0.1); },
  Elena: s => near(s.repairRate, 1.7), Jillian: s => { run(s, 1.1); const f = big(s); s.combatRandom = () => 0.99; return near(hit(s, f), 68) && near(hit(s, f), 34); }, Nyx: s => { s.hurtPilot(30, { hostile: true, kind: 'toxic' }); return s.pilot.hp === 100; },
  Morgan: s => { const a = still(s, 'Z001', 0, -14), b = big(s, 1.5); a.burn = { dps: 1, left: 9 }; hit(s, a, { damage: 999 }); return b.burn?.dps > 1; }, Rebecca: s => { s.gens[1].hp = 50; s.hurtGen(s.gens[1], 10); s.hurtGen(s.gens[2], 10); return s.gens[1].hp === 42 && s.gens[2].hp === 90; },
  Sasha: s => near(s.genCharge(s.gens[0]), 1.65), Luna: s => { s.time = 0; for (let i = 0; i < 20; i++) s.fx.run('shot', { power: 1 }); const on = s.sum('damage', ctx(s)); s.time = 0.27; for (let i = 0; i < 40; i++) s.fx.run('shot', { power: 1 }); return near(on, 0.12) && s.sum('damage', ctx(s)) === 0; },
  Scarlet: s => { const a = still(s, 'Z001', 0, -14), b = big(s, 2); a.crimson = s.time + 5; const v = s.sum('credits', ctx(s, { foe: a })); hit(s, a, { damage: 999 }); return near(v, 0.25) && b.crimson > s.time; }, Mei: s => { const f = big(s); run(s, 4); return s.drones.length === 1 && lost(f) > 38 * 5; },
  Freya: s => { const f = big(s); s.slow(f, 0.4, 2); return near(s.sum('damage', ctx(s, { foe: f })), 0.15); }, Carmen: s => { s.pilot.v = 5; return near(s.sum('damage', ctx(s)), 0.12); }, Iris: s => { const a = s.sum('damage', ctx(s)); s.stats.killsBy.Z001 = 50; return a === 0 && near(s.sum('damage', ctx(s)), 0.1); },
  Bianca: s => { s.queue = [{ id: 'Z034', at: s.dayTime + 1.9, x: 0, z: -38 }]; const e = run(s, 0.05); return near(s.sum('damage', ctx(s, { foe: { id: 'Z034', y: 3, tags: [] } })), 0.3) && e.some(i => i.type === 'incoming' && i.seconds > 1.8); }, Yuki: s => { const f = still(s, 'Z001', 0, -14); hit(s, f, { damage: 89 }); return f.hp <= 0; },
  Roxanne: s => { s.gun.firing = 3.5; return near(s.sum('damage', ctx(s)), 0.1) && near(s.sum('recoil'), -0.3); }, Aurora: s => { endDay(s); s.startDay(); endDay(s); s.startDay(); return near(s.sum('damage', ctx(s)), 0.04); }
};
const ACTIVE = {
  Ashley: s => { skill(s); const a = s.heatPerShot; run(s, 2.1); return a === 0 && s.heatPerShot === 3; }, Raven: s => { skill(s); s.hurtPilot(10); const f = still(s, 'Z001', 0, -2); return near(s.pilot.hp, 97) && !s.board(f); },
  Akira: s => { const f = big(s); s.gun.heat = 90; skill(s, at(0, -14)); return s.gun.heat < 41 && lost(f) > 50 && f.stun > 0; }, Victoria: s => { const f = big(s, 5); skill(s, at(5, -14), 5.5); return s.focus === f && lost(f) > 50; }, Elena: s => { s.gens[3].hp = 50; skill(s); return s.gens[3].hp === 65; },
  Jillian: s => { const f = s.spawn('Z001', 0, -30), v = f.speed; skill(s); const z = f.z; run(s, 1); return near(f.z - z, v * 0.4, v * 0.12) && near(s.foeTime, 0.4); }, Nyx: s => { const a = still(s, 'Z001', 0, -14), b = big(s, 3); skill(s, at(0, -14), 4); return a.hp <= 0 && lost(b) > 20; },
  Morgan: s => { const a = big(s), b = big(s, 14, -4); skill(s, at(0, -14)); return a.burn && a.z < -16 && !b.burn && lost(a) >= 59; }, Rebecca: s => { s.gens[1].hp = 40; skill(s); s.hurtGen(s.gens[1], 50); return s.gens[1].hp === 40; }, Sasha: s => { s.gun.ammo = 3; skill(s); return s.gun.ammo === 100 && near(s.sum('fireRate'), 0.2); },
  Luna: s => { s.combo = 7; s.comboTime = 0.5; skill(s, {}, 5); return s.combo === 7; }, Scarlet: s => { const f = big(s); skill(s, at(0, -14)); const v = s.sum('damage', ctx(s, { foe: f })); run(s, 6.2); return near(v, 0.25) && s.sum('damage', ctx(s, { foe: f })) === 0; }, Mei: s => { const f = big(s); skill(s, {}, 0.1); const on = s.reveal; run(s, 10); return on && f.scan && !s.reveal && f.scan.off; },
  Freya: s => { const f = big(s), g = big(s, 9); skill(s, at(0, -14)); return f.stun > 1.1 && !g.stun; }, Carmen: s => { skill(s, { move: 1 }); s.hurtPilot(30); return near(s.pilot.x, 8, 0.3) && s.pilot.hp === 100; }, Iris: s => { const f = big(s); f.resist = { Feu: 0.5 }; const a = hit(s, f, { element: 'Feu' }); skill(s, {}, 0.05); return near(hit(s, f, { element: 'Feu' }) / a, 2 * (1 + s.sum('damage', ctx(s, { foe: f }))), 0.01) && f.scan; },
  Bianca: s => { const a = big(s), b = big(s, 0, -26), c = big(s, 10, -14); skill(s, at(0, -14), 1.5); return lost(a) > 100 && lost(b) > 100 && !lost(c); }, Yuki: s => { const f = [-10, -14, -18].map(z => big(s, 0, z)); s.active.cooldown = 0; run(s, STEP, { skill: true }); run(s, 0.05, { fire: true, aim: aim(s, f[0]) }); return f.every(o => lost(o) > 100); },
  Roxanne: s => { const f = still(s, 'Z022', 2, -14); f.attack = true; const e = skill(s, at(0, -14)); return f.x > 4 && e.some(i => i.type === 'interrupt'); }, Aurora: s => { s.gun.heat = 90; s.active.cooldown = 0; run(s, STEP, { skill: true }); const f = big(s); for (let i = 0; i < 2; i++) s.shoot(f, s.gens[2], { damage: 40 }); run(s, 1.5); return s.gens[2].hp === 100 && s.gun.heat < 15; }
};
const SIGNATURE = {
  Ashley: s => { ultimate(s); return near(s.sum('fireRate'), 0.6) && s.sum('ricochet') === 1; }, Raven: s => { ultimate(s); const f = [-10, -13, -16].map(z => big(s, 0, z)); s.hitscan(aim(s, f[0])); return f.every(o => lost(o) > 34 && near(lost(o), lost(f[0]), 0.01)); }, Akira: s => { const f = big(s); ultimate(s, {}, 3); return s.drones.length === 2 && lost(f) > 500; },
  Victoria: s => { const f = big(s); const e = ultimate(s, at(0, -14), 4.5); return e.filter(i => i.type === 'telegraph').length === 5 && lost(f) > 600; }, Elena: s => { s.gens[0].hp = 0; ultimate(s); const a = s.gens[0].hp; s.gens[0].hp = 0; ultimate(s); return a === 40 && s.gens[0].hp === 0; }, Jillian: s => { const f = big(s, 0, -14, { hp: 9e4 }); const e = ultimate(s, {}, 6); return e.filter(i => i.type === 'line').length === 6 && lost(f) > 3000; },
  Nyx: s => { const f = big(s, 10, -20); ultimate(s, at(0, -14), 0.1); run(s, 4, at(10, -20)); return lost(f) > 150; }, Morgan: s => { const a = big(s, -12, -15.5), b = big(s, 12, -15.5); ultimate(s, {}, 2); return lost(a) > 80 && lost(b) > 80; }, Rebecca: s => { ultimate(s); s.hurtGen(s.gens[0], 999); const a = s.gens[0].hp; run(s, 6.2); s.hurtGen(s.gens[0], 999); return a === 1 && s.gens[0].hp === 0; },
  Sasha: s => { const f = big(s, -7, -9); const e = ultimate(s, {}, 3); return lost(f) > 100 && e.some(i => i.type === 'arc' && i.kind === 'reactor'); }, Luna: s => { s.active.cooldown = 15; s.energy = 100; run(s, STEP, { ultimate: true }); return s.active.cooldown === 0; }, Scarlet: s => { const f = big(s); f.resist = { Corrosion: 1 }; ultimate(s, {}, 4); return lost(f) >= 35; }, Mei: s => { ultimate(s); const n = s.drones.length; run(s, 12.2); return n === 9 && s.drones.length === 1; },
  Freya: s => { const f = s.spawn('Z001', 0, -36), z = f.z; ultimate(s, {}, 4); return f.slowBy === 0.6 && f.z - z < 4; }, Carmen: s => { ultimate(s, { move: 1 }, 0.5); return near(s.railSpeed, 12) && s.heatPerShot === 0; }, Iris: s => { const f = still(s, 'Z001', 0, -14, { mutation: 'MUT08' }); ultimate(s); return !f.mutation && f.noRegen > 29 && f.hp < f.max; }, Bianca: s => { const f = big(s); const e = ultimate(s, at(0, -14), 7); return e.filter(i => i.type === 'launch').length === 3 && lost(f) > 800; },
  Yuki: s => { const list = Array.from({ length: 6 }, (_, i) => { const f = still(s, 'Z001', i * 2 - 5, -16); f.hp = 30; return f; }), a = big(s); ultimate(s, {}, 3); return list.every(f => f.hp <= 0) && a.hp > 0; }, Roxanne: s => { const f = big(s, 0, -14, { hp: 9e4 }), b = big(s, 2, -14); s.energy = 100; run(s, 4, () => ({ ultimate: true, fire: true, aim: aim(s, f) })); return lost(b) > 150; }, Aurora: s => { s.config.copy = 'Mei'; ultimate(s); return s.copying === 'Mei' && s.drones.length === 8 && s.signature > 11; }
};
for (const [label, checks] of Object.entries({ passif: PASSIVE, active: ACTIVE, signature: SIGNATURE })) test(`vingt héroïnes, ${label}`, () => {
  const wrong = []; for (const name of Object.keys(HEROES)) { let ok; try { ok = checks[name](field({ hero: name })); } catch (e) { ok = false; wrong.push(name + ' : ' + e.message); continue; } if (!ok) wrong.push(name); } assert.deepEqual(wrong, []);
});
test('la défense personnelle repousse un envahisseur, se recharge, et sert aussi de près', () => {
  const marks = new Set();
  for (const name of Object.keys(HEROES)) {
    const s = field({ hero: name }), f = still(s, 'Z021', 0, -2, { hp: 3000 }), side = big(s, 1.5, -3); s.board(f); const e = run(s, STEP, { defend: true }); assert.ok(e.some(i => i.type === 'tool'), name); assert.ok(name === 'Rebecca' ? f.hp === 3000 : f.hp < 3000, name); assert.equal(f.aboard, false);
    assert.ok(s.tool.cooldown > 5, name); marks.add([f.hp, side.hp, side.z.toFixed(2), side.stun.toFixed(1), s.zones.length, s.drones.length, !!side.burn, s.pilot.shield, f.crimson > 0, s.ghost > 0].join()); const again = run(s, STEP, { defend: true }); assert.ok(!again.some(i => i.type === 'tool'), name);
    run(s, s.kit.defense.cooldown + 0.1); still(s, 'Z001', 0, -4); assert.ok(run(s, STEP, { defend: true }).some(i => i.type === 'tool'), name);
  }
  assert.ok(marks.size >= 19, `${marks.size} outils distincts`);
});
test('Aurora joue la signature de chaque autre héroïne', () => { for (const copy of Object.keys(HEROES)) { const s = field({ hero: 'Aurora', copy }); big(s); s.gens[0].hp = 0; ultimate(s, at(0, -14), 9); assert.ok(finite(s), copy); assert.equal(s.copying, copy === 'Aurora' ? 'Ashley' : copy); } });
const DUO = {
  DU01: s => { const f = big(s); const e = run(s, 3); return lost(f) > 800 && e.some(i => i.kind === 'pink') && e.some(i => i.kind === 'black'); }, DU02: s => s.heatPerShot === 0 && s.drones.length >= 2, DU03: s => { const f = big(s); run(s, 5, at(0, -14)); return lost(f) > 1700; }, DU04: s => { s.gens[1].hp = 10; run(s, 8); return s.gens[1].hp > 45; },
  DU05: s => near(s.foeTime, 0.4) && s.foes.length === 0, DU06: s => { const f = big(s, 8, -24); run(s, 5); return lost(f) > 100; }, DU07: null, DU08: s => { s.hurtGen(s.gens[0], 500); return s.gens[0].hp === 100; }, DU09: s => { const f = big(s); run(s, 3); return lost(f) >= 60 && s.sum('damage', ctx(s)) > 0.19; }, DU10: s => { const f = still(s, 'Z001', 0, -14); run(s, 0.1); return near(s.sum('credits'), 0.5) && !!f.scan; }
};
test('les dix duos : jauge pleine, une fois par partie, effet propre', () => {
  for (const d of Object.values(DUOS)) {
    const [hero, partner] = d.pair, s = field({ hero, partner }); let early = null; if (d.id === 'DU05' || d.id === 'DU07') early = [0, 3, -3].map(x => big(s, x));
    if (d.id === 'DU06' || d.id === 'DU01') run(s, STEP); s.duo = 100; const e = run(s, STEP, { duo: true }); assert.ok(e.some(i => i.type === 'duo' && i.id === d.id), d.id); assert.ok(s.duoLeft > 0 && s.duoUsed);
    if (early) { run(s, d.seconds); assert.ok(early.every(f => lost(f) > 250), d.id); if (d.id === 'DU05') assert.ok(early.every(f => lost(f) >= 1500)); } else assert.ok(DUO[d.id](s), d.id);
    s.duo = 100; assert.ok(!run(s, STEP, { duo: true }).some(i => i.type === 'duo'), d.id); assert.ok(finite(s));
  }
});
test('la mort prolonge le tir croisé d’Ashley et Raven', () => { const s = field({ hero: 'Raven', partner: 'Ashley' }); s.duo = 100; run(s, STEP, { duo: true }); const left = s.duoLeft; hit(s, still(s, 'Z001', 0, -30), { damage: 999 }); assert.ok(near(s.duoLeft, left + 0.2)); });
test('chaque héroïne finit une journée réelle', () => { for (const hero of Object.keys(HEROES)) { const s = new Siege({ seed: 9, hero, crisis: 'I' }); s.day = 6; s.startDay(); s.energy = 100; give(s, 'U001', 1); run(s, 20, g => ({ fire: true, aim: g.foes[0] && aim(g, g.foes[0]), skill: true, ultimate: true, move: 1, defend: true })); assert.ok(finite(s), hero); assert.ok(s.stats.kills > 3, hero); } });
// Le Minigun chauffe moins depuis la D251 (37 par seconde au lieu de 46) : il reçoit la même part du réglage que sa chaleur.
test('réglage fin des armes chaudes : nul avec W001 et W017, petit et borné avec les rotatives', async () => {
  const { HOT } = await import('../src/sim/heroes.js'), sum = (hero, weapon) => { const s = new Siege({ seed: 1, hero, weapon }); return s.fx.sum('damage', { source: 'main', foe: { marks: {} }, part: null }); };
  for (const [hero, v] of Object.entries(HOT)) { assert.ok(HEROES[hero] && Math.abs(v) <= 0.35, hero); const cold = sum(hero, 'W001'); assert.equal(sum(hero, 'W017'), cold, hero); assert.ok(Math.abs(sum(hero, 'W009') - cold - v * (2.4 / 0.065 - 27.5) / 18) < 0.001, `${hero} ${sum(hero, 'W009') - cold}`); }
});
