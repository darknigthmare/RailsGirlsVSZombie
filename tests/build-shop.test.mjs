// Tirage, avant/après, fusions, boutique, générateurs, armures, second canon.
import test from 'node:test';
import assert from 'node:assert/strict';
import { bible } from '../src/sim/core.js';
import { CARDS, FUSIONS, cardById, chances, describe, drawCards, shotsToKill, textAt, useful } from '../src/sim/cards.js';
import { TECHS, SUPPLIES } from '../src/sim/cards/goods.js';
import { arc, freeze, ignite } from '../src/sim/cards/tools.js';
import { GENERATORS, placement, solar, upgradeText } from '../src/sim/generators.js';
import { ARMORS, armorRepairCost, protection, repairArmor, wearArmor } from '../src/sim/armors.js';
import { stow } from '../src/sim/arms.js';
import { KINDS, STALLS, affordable } from '../src/sim/shop.js';
import { Siege, STEP, ctx, endDay, field, finite, give, hit, near, run, still } from './build-kit.mjs';
const shop = (config, cards) => { const s = field(config, cards); endDay(s); return s; };

test('raretés interpolées entre les jours 1 et 10', () => {
  assert.deepEqual(Object.values(chances(1)), [45, 28, 17, 8, 2]); assert.deepEqual(Object.values(chances(10)), [25, 25, 25, 18, 7]);
  for (const day of [1, 10]) { const s = new Siege(); s.day = day; const n = {}; let total = 0; for (let i = 0; i < 2000; i++) for (const c of drawCards(s)) { n[c.rarity] = (n[c.rarity] ?? 0) + 1; total++; } for (const [r, p] of Object.entries(chances(day))) assert.ok(Math.abs(n[r] / total * 100 - p) < 3, `jour ${day} ${r} ${(n[r] / total * 100).toFixed(1)}`); }
});
test('trois choix distincts, utiles, dont un pour l’arme, et jamais trois légendaires', () => {
  for (let seed = 1; seed < 60; seed++) for (const weapon of ['W001', 'W017', 'W027', 'W033']) {
    const s = new Siege({ seed, weapon }); for (let d = 1; d <= 10; d++) { s.day = d; const o = drawCards(s); assert.equal(new Set(o.map(c => c.id)).size, 3); assert.ok(o.some(c => c.gun)); assert.ok(o.every(c => useful(s, c))); s.addCard(o[d % 3].id); }
    assert.ok(CARDS.filter(c => c.rarity === 'légendaire' && s.rank(c.id)).length <= 2);
  }
  const s = new Siege(); for (const id of ['U029', 'U036', 'U038', 'U041', 'U047', 'U052', 'U105', 'U107', 'U180', 'U184']) assert.equal(useful(s, cardById[id]), false, id); give(s, 'U001'); assert.equal(useful(s, cardById.U001), false);
});
test('même graine, mêmes offres et mêmes étals', () => { const pick = () => { const s = shop({ seed: 77 }); s.credits = 500; s.reroll(); return JSON.stringify([s.offers.map(c => c.id), s.stalls.map(o => [o.kind, o.item, o.price])]); }; assert.equal(pick(), pick()); });
test('l’écran avant/après est exact et ne change pas la partie', () => {
  const s = shop({ seed: 3 }, ['U052']), state = JSON.stringify([s.cards, s.credits, s.gun]), random = s.combatRandom;
  for (const c of CARDS) { const d = describe(c, s); assert.ok(d.after && d.before && !/NaN|undefined/.test(d.after + d.before), c.id); assert.ok(Array.isArray(d.fusions)); if (c.ranks > 1 && s.rank(c.id) + 1 < c.ranks) assert.notEqual(textAt(c, 1), textAt(c, 2), c.id); }
  assert.equal(JSON.stringify([s.cards, s.credits, s.gun]), state); assert.equal(s.combatRandom, random);
  const d = describe('U001', s); assert.ok(d.lines.some(l => l.label === 'Dégâts par tir' && l.before === '34' && l.after === '36,7')); assert.equal(shotsToKill(s), 3); assert.equal(describe('U053', s).fusions[0].id, 'F01'); assert.equal(describe('U053', give(s, 'U053', 1)).fusions[0].next, true);
});
const FUSED = {
  F01: s => { for (let i = 0; i < 3; i++) ignite(s, still(s, 'Z021', i * 2, -14), 1, 9); run(s, 1.2); return s.zones.some(z => z.kind === 'column'); }, F02: s => { const a = still(s, 'Z001', 0, -14), b = still(s, 'Z021', 2, -14); freeze(s, a, 2); s.kill(a, 'torso', a, { x: 0, y: 0, z: -1 }); return b.hp <= b.max - 100; }, F03: s => { const a = still(s, 'Z021', 0, -14), b = still(s, 'Z021', 3, -14); arc(s, a, { damage: 1 }); return b.stun >= 1; },
  F04: s => { const f = still(s, 'Z021', 0, -14, { hp: 5000 }); s.k.well = 20; hit(s, f); run(s, 2.2); return f.hp < 4800; }, F05: s => { s.pilot.hp = 10; run(s, STEP); return s.gens.every(g => g.shield > 0); }, F06: s => s.drones.length === 3, F07: s => { s.k.ramp = 6; run(s, 1); return near(s.sum('damage', ctx(s)), 0.36); },
  F08: s => { s.lootRandom = () => 0.01; const f = still(s, 'Z071', 0, -20); s.kill(f, 'torso', f, { x: 0, y: 0, z: -1 }); s.foes = []; endDay(s); const o = s.stalls.find(i => i.gift); return o?.price === 0 && o.rarity === 'rare' && s.buyStall(o.id); }, F09: s => { s.flights = 0; for (let i = 0; i < 25; i++) { const f = still(s, 'Z001', 0, -20); s.kill(f, 'torso', f, { x: 0, y: 0, z: -1 }); } return s.flights === 1; },
  F10: s => { s.duo = 60; run(s, STEP); const a = s.energy; s.energy = 100; run(s, 2 * STEP); const b = s.duo; run(s, STEP, { ultimate: true }); return a >= 60 && b === 100 && s.duo < 5 && s.energy < 5; }
};
test('les dix fusions se proposent au rang maximal, n’enlèvent rien et agissent', () => {
  for (const f of Object.values(FUSIONS)) {
    const s = shop({ partner: 'Raven' }, f.needs.slice(0, -1)); assert.ok(!s.stalls.some(o => o.kind === 'fusion'), f.id); give(s, f.needs.at(-1)); s.startDay(); s.queue = []; endDay(s);
    const o = s.stalls.find(i => i.item === f.id); assert.ok(o, f.id); assert.ok(s.buyStall(o.id)); assert.deepEqual(s.fusions, [f.id]); for (const id of f.needs) assert.equal(s.rank(id), cardById[id].ranks); s.startDay(); s.queue = []; s.left = 999; assert.ok(FUSED[f.id](s), `${f.id} ${f.name}`); assert.ok(finite(s)); s.drain();
  }
});
test('nombre d’étals par niveau, catégories, prix et raretés dans les bornes de la page 02', () => {
  const range = { weapon: [500, 2500], secondary: [350, 1800], drone: [300, 1500], defense: [200, 1000], armor: [150, 800], tech: [500, 2500], supply: [50, 400], card: [100, 1200] }, seen = new Set();
  for (let level = 1; level <= 10; level++) for (let seed = 1; seed <= 12; seed++) { const s = shop({ seed, shopLevel: level }); assert.equal(s.stalls.length, STALLS[level - 1]); for (const o of s.stalls) { seen.add(o.kind); assert.ok(KINDS[o.kind] && o.name && o.text && o.before && o.after && !/undefined|NaN/.test(o.before + o.after + o.text), o.name); assert.ok(o.price >= range[o.kind][0] && o.price <= range[o.kind][1], `${o.kind} ${o.price}`); assert.ok(o.useful(s)); } assert.ok(s.stalls.some(o => o.price <= 400)); }
  assert.deepEqual([...seen].sort(), Object.keys(range).sort());
});
test('verrou, renouvellement et prix', () => {
  const s = shop({ seed: 6 }); s.credits = 5000; const [a, b] = s.stalls; assert.ok(s.lockStall(a.id)); assert.equal(s.lockStall(b.id), false); s.takeCard(s.offers[0].id); assert.equal(s.rerollPrice, 50); assert.ok(s.reroll()); assert.equal(s.rerollPrice, 75); assert.ok(s.stalls.includes(a) && !s.stalls.includes(b));
  const price = a.price; s.startDay(); s.queue = []; endDay(s); if (a.useful(s)) assert.ok(s.stalls.includes(a) && a.price === price); assert.equal(s.rerollPrice, 50); for (const o of s.stalls) o.locked = true; s.cardTaken = true; assert.equal(s.reroll(), false);
  assert.equal(shop({ shopLevel: 4 }).rerollPrice, 40);
});
test('garanties : épique après trois boutiques sans, légendaire après cinq', () => {
  const s = shop({ shopLevel: 10, seed: 2 }); s.dry = { epic: 3, gold: 5 }; s.day = 1; s.startDay(); s.queue = []; endDay(s); const all = s.offers.concat(s.stalls).map(o => o.rarity); assert.ok(all.includes('épique') && all.includes('légendaire'));
});
test('tout ce qui se vend sert vraiment, et un achat inutile est refusé', () => {
  const bought = {}; for (let seed = 1; seed <= 150; seed++) { const s = field({ seed, shopLevel: 9 }); s.gens[0].hp = 50; endDay(s); for (const o of [...s.stalls]) { if (!o.useful(s)) { assert.equal(s.buyStall(o.id), false); continue; }
    const look = () => JSON.stringify([s.cards, s.charge, s.techs, s.supplies, s.stowed?.weapon, s.secondaries.map(i => i.weapon), s.drones.map(d => d.power), s.tool, s.armor, s.gens.map(g => g.hp)]), before = look(); s.credits = 9999; assert.ok(s.buyStall(o.id), o.name); assert.notEqual(look(), before, o.name); assert.equal(s.buyStall(o.id), false); (bought[o.kind] ??= new Set()).add(o.item); }
    assert.equal(s.credits >= 0, true); s.startDay(); run(s, 0.2); assert.ok(finite(s)); }
  assert.equal(bought.tech.size, TECHS.length); assert.equal(bought.supply.size, SUPPLIES.length); assert.equal(bought.drone.size, 4); assert.ok(bought.armor.size >= 9); assert.equal(bought.defense.size, 3); assert.ok(bought.weapon.size > 15);
  const s = shop({ seed: 1 }); s.stalls.push({ id: 'x', kind: 'armor', price: 1, useful: () => false, buy() { throw new Error('jamais'); } }); assert.equal(s.buyStall('x'), false); assert.ok(affordable(s).every(o => o.price <= s.credits));
});
test('technologies et ravitaillement changent la journée suivante', () => {
  for (const t of TECHS) { const s = field(); s.fx.set('tech', [t]); assert.ok(Object.keys(t.stats).every(k => s.sum(k, ctx(s, { gen: s.gens[0] })) !== 0), t.id); }
  const day = (id, setup) => { const s = shop({ seed: 2 }), o = SUPPLIES.find(i => i.id === id); setup?.(s); if (o.now) o.now(s); else s.fx.set('supply', [o]); s.startDay(); s.queue = []; s.left = 99; return s; };
  assert.equal(day('SUP01', s => { s.gens[0].hp = 30; }).gens[0].hp, 70); assert.equal(day('SUP02').gun.ammo, 140); assert.ok(near(day('SUP03').cooling, 18 * 1.35)); assert.equal(day('SUP05', s => { s.charge = 10; }).charge, 12); assert.equal(day('SUP06').gens[0].shield, 30); assert.equal(day('SUP07').sum('foeSpeed', {}), -0.25); assert.equal(day('SUP08').energy, 60);
  const s = day('SUP04'), f = Array.from({ length: 7 }, (_, i) => still(s, 'Z021', i * 3 - 9, -20)); run(s, 3); assert.ok(f.every(o => o.hp < o.max));
});
test('les douze générateurs ont chacun leur effet', () => {
  const with_ = (id, slot = 5) => { const s = field({ campaignDone: true }); s.gens = s.gens.filter(g => g.slot !== slot); s.gens.push(s.makeGen(id, slot)); return [s, s.gens.at(-1)]; };
  for (const id of Object.keys(GENERATORS)) { const [s] = with_(id); still(s, 'Z001', -7.5, -16); run(s, 3); endDay(s); assert.ok(finite(s), id); }
  { const [s] = with_('GEN05'); s.hurtGen(s.gens[0], 10); assert.equal(s.gens[0].hp, 92); } { const [s] = with_('GEN06'); s.gens[0].hp = 50; endDay(s); assert.equal(s.gens[0].hp, 60); }
  { const [s] = with_('GEN07'), a = { x: -7.5, z: -18 }, b = { x: 9, z: -18 }; assert.equal(s.sum('foeSpeed', { foe: a }), -0.2); assert.equal(s.sum('foeSpeed', { foe: b }), 0); }
  { const [s] = with_('GEN08'), f = still(s, 'Z001', -7.5, -18); let n = 0; for (let i = 0; i < 2; i++) n += run(s, 8.5).filter(e => e.type === 'stun').length; assert.equal(n, 2); assert.ok(f.hp > 0); }
  { const [s, g] = with_('GEN09'); for (const [w, m] of Object.entries(bible.weather)) { s.weather = w; assert.equal(solar(s), m.solar); assert.ok(near(s.genCharge(g), m.solar), w); } s.phase = 'shop'; s.nextWeather = 'MET01'; assert.ok(near(s.genCharge(g), 3)); }
  { const [s] = with_('GEN10'); s.charge = 99; s.day = 3; endDay(s); assert.ok(near(s.reserve, 6.5)); s.startDay(); s.queue = []; endDay(s); assert.equal(s.reserve, 10); s.phase = 'boss'; s.startBoss(); s.drain(); const e = run(s, 0.1, { super: true }); assert.ok(e.some(i => i.type === 'super')); assert.equal(s.reserve, 0); }
  { const [s, g] = with_('GEN11'); assert.ok(s.sum('lure', { gen: g, foe: { ...ctx(s).foe, tags: ['Mutants'] } }) < 0); assert.equal(s.sum('samples'), 1); }
  { const [s, g] = with_('GEN02'); assert.ok(s.sum('lure', { gen: g, foe: { id: 'Z021', x: -7.5, z: -20 } }) < 0); assert.equal(s.sum('lure', { gen: g, foe: { id: 'Z001', x: -7.5, z: -20 } }), 0); }
});
test('GEN12 attend la fin de la campagne ; placement par emplacement et refus expliqués', () => {
  const s = new Siege(); s.credits = 9999; assert.equal(s.build('GEN12', 5), false); assert.match(placement(s, 'GEN12', 5).reason, /campagne/); assert.equal(placement(s, 'GEN01', 0).ok, false); assert.ok(s.build('GEN11', 7)); assert.equal(s.gens.at(-1).slot, 7);
  const t = new Siege({ campaignDone: true }); t.credits = 9999; assert.ok(t.build('GEN12', 5));
  const m = new Siege(); m.gens = []; m.map = { ...m.map, bounds: { x: 4, near: -10, far: -40 }, slots: [{ x: 0, z: -14 }, { x: 0, z: -12 }, { x: 0, z: -1 }], mouth: r => ({ x: (r() - 0.5) * 6, z: -38 }), obstacles: [{ x: -7, z: -14, r: 5.2 }, { x: 7, z: -14, r: 5.2 }] };
  assert.match(placement(m, 'GEN12', 0).reason, /campagne/); assert.match(placement(m, 'GEN11', 0).reason, /chemin/); assert.match(placement(m, 'GEN01', 2).reason, /rail/); m.map.obstacles = []; assert.ok(placement(m, 'GEN11', 0).ok); m.gens = [m.makeGen('GEN01', 0)]; assert.match(placement(m, 'GEN01', 1).reason, /place/);
});
test('une branche par générateur, trois rangs, 25, 50 puis 75 % du prix', () => {
  const s = new Siege(); s.credits = 9999; const [a, b] = s.gens; assert.equal(s.upgradePrice(a, 'production'), 100); assert.ok(s.upgradeGen(a, 'production')); assert.equal(s.upgradePrice(a, 'production'), 200); assert.equal(s.upgradePrice(a, 'resistance'), null); assert.ok(s.upgradeGen(a, 'production') && s.upgradeGen(a, 'production')); assert.equal(s.upgradeGen(a, 'production'), false); assert.ok(near(s.genCharge(a), 1.95));
  assert.ok(s.upgradeGen(b, 'resistance')); assert.ok(near(b.max, 115) && near(b.hp, 115)); assert.equal(s.upgradePrice(s.gens[2], 'utility'), null); assert.equal(s.credits, 9999 - 100 - 200 - 300 - 100); s.build('GEN08', 5); const g = s.gens.at(-1); assert.ok(s.upgradeGen(g, 'utility')); assert.match(upgradeText(s, g, 'utility'), /30 %/); assert.equal(s.sellGen(a), false);
});
test('protections : résistance × (0,25 + 0,75 × intégrité), mobilité, énergie, sans lien avec la tenue', () => {
  for (const a of Object.values(ARMORS)) {
    const s = field({ armor: a.id }); assert.ok(near(protection(s), a.resist)); assert.ok(near(s.railSpeed, 6 * (1 + a.mobility)), a.id); s.k.lastType = 'autre'; if (a.id !== 'ARM08') { const from = { id: 'Z001' }; s.hurtPilot(20, from); assert.ok(near(s.pilot.hp, 100 - 20 * (1 - a.resist)), a.id); assert.ok(s.armorHp < 100); } s.armorHp = 0; assert.ok(near(protection(s), a.resist * 0.25)); assert.equal(s.outfit, undefined);
  }
  const s = field({ armor: 'ARM04' }); assert.ok(near(s.sum('pilotDamage', { from: { id: 'Z041' } }), -0.35)); { const t = field({ armor: 'ARM08' }); run(t, 0.1); assert.equal(t.pilot.shield, 20); } endDay(s); s.armorHp = 60; s.credits = 100; assert.equal(armorRepairCost(s), 80); assert.ok(repairArmor(s)); assert.equal(s.credits, 20); wearArmor(s, 'ARM10'); assert.ok(near(protection(s), 0.5));
  const o = field({ armor: 'ARM10', secondaries: [{ weapon: 'W001' }, { weapon: 'W009' }] }); give(o, 'U081', 1); assert.ok(near(o.sum('fireRate'), -0.15));
});
test('le second canon s’échange en combat et garde son chargeur', () => { const s = field(); stow(s, 'W017'); s.gun.ammo = 40; run(s, STEP, { swap: true }); assert.equal(s.weapon, 'W017'); assert.equal(s.gun.ammo, 24); assert.ok(s.gun.cooldown > 0.5); assert.equal(s.stowed.weapon, 'W001'); run(s, 1); run(s, STEP, { swap: true }); assert.equal(s.gun.ammo, 40); });
test('un drone de tir abat un infecté, un drone réparateur soigne', () => { const s = shop(); s.credits = 9999; s.phase = 'shop'; s.startDay(); s.queue = []; s.left = 99; s.gens[1].hp = 20; give(s, 'U081'); const f = still(s, 'Z001', 0, -14); s.drones.push({ uid: 999, kind: 'gun', x: 0, y: 3, z: 0, power: 1, left: Infinity, t: 0, cooldown: 0 }); const e = run(s, 5); assert.ok(f.hp <= 0 && s.gens[1].hp > 22); for (const act of ['shoot', 'heal']) assert.ok(e.some(i => i.type === 'drone' && i.act === act), act); });
