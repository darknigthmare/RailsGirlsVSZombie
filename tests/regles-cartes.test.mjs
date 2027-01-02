// Une carte, une technologie ou un ravitaillement qui ne changerait rien dans le mode en cours n'est jamais proposé.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Siege, STEP, bible } from '../src/sim/siege.js';
import { CARDS, cardById, drawCards, useful } from '../src/sim/cards.js';
import { SUPPLIES, TECHS } from '../src/sim/cards/goods.js';
import { openShop } from '../src/sim/shop.js';
import { MODES } from '../src/sim/modes/index.js';
import { craftCost } from '../src/meta/economy.js';
import { Profile } from '../src/meta/profile.js';
import { setting, field, hit, still } from './build-kit.mjs';
import { CHECKS } from './build-cards-mesures.mjs';

const date = '2030-05-14', make = (mode, seed = 4) => new Siege({ mode, seed, date }), evening = (mode, seed) => { const s = make(mode, seed); s.day = 2; s.phase = 'shop'; return s; };
const SHOPS = Object.keys(MODES).filter(id => { const s = make(id); return s.rules.freeCard && s.lastDay > 1; });
// Ce que chaque carte demande au mode pour servir à quelque chose.
const CHARGE = ['U127', 'U128', 'U133', 'U134', 'U135', 'U136', 'U137', 'U138', 'U139', 'U140', 'U141', 'U148', 'U149', 'U150'], REPAIR = ['U081', 'U094', 'U132', 'U155', 'U181', 'U194'], SUPER = ['U147'], DAYS = ['U094', 'U132', 'U143', 'U151', 'U153', 'U158', 'U164', 'U168', 'U173'], BOSSES = ['U165'], REWARD = ['U152', 'U170', 'U171'];

// Le mode est interrogé en le jouant, pas en lisant les mêmes conditions que les cartes.
function truth(mode) {
  const s = evening(mode), g = s.gens[0]; s.charge = 100; const fires = s.canLaunch, h = make(mode); h.startDay(); const o = h.gens[0], days = h.phase === 'combat'; o.hp = o.max * 0.5; h.healGen(o, 10); const heals = o.hp > o.max * 0.5; let shots = fires; if (!shots) { const w = make(mode); w.startDay(); w.queue = []; for (let i = 0; i < 60 * 55 && !shots; i++) { for (const q of w.gens) { q.hp = q.max; q.off = 0; } if (w.boss?.hp > 0) w.boss.hp = Math.max(1, w.boss.hp - w.boss.max / 2400); /* en assaut, les coups portés au boss chargent la super-arme (D205) */ w.step(STEP, { super: true }); shots = !!w.super; if (w.phase === 'shop') w.startDay(); if (!shots && w.superCharge > 0 && i > 60 * 50) shots = true; } }
  return { fires, heals, shots, days, bosses: !!MODES[mode].bossDead, pays: mode !== 'MODE008', g };
}
test('pour chaque mode, aucune offre du soir n’est sans effet', () => {
  assert.equal(SHOPS.length, 21);
  for (const mode of SHOPS) {
    const w = truth(mode), dead = new Set([...(w.fires ? [] : [...CHARGE, 'TEC01', 'SUP05']), ...(w.heals ? [] : [...REPAIR, 'SUP01', 'repair']), ...(w.shots ? [] : SUPER), ...(w.days ? [] : [...DAYS, 'SUP04', 'SUP07', 'harvest']), ...(w.bosses ? [] : BOSSES), ...(w.pays ? [] : REWARD)]), s = evening(mode); s.gens[0].hp *= 0.5;
    for (const k of ['elite', 'Glace', 'Feu', 'Corrosion', 'outage', 'chest']) (s.k ??= { day: {}, seen: new Set() }).seen.add(k);
    for (const c of CARDS) if (useful(s, c)) assert.ok(!dead.has(c.id), `${mode} propose ${c.id} ${c.name}`); for (const o of TECHS) if (o.useful?.(s) ?? true) assert.ok(!dead.has(o.id), `${mode} vend ${o.id}`); for (const o of SUPPLIES) if (o.useful(s)) assert.ok(!dead.has(o.id), `${mode} vend ${o.id}`);
    for (let seed = 1; seed <= 25; seed++) { const g = evening(mode, seed); g.config.shopLevel = 10; g.gens[0].hp *= 0.5; g.offers = drawCards(g); openShop(g); for (const o of [...g.offers.map(c => c.id), ...g.stalls.map(o => o.item)]) assert.ok(!dead.has(o), `${mode} étale ${o}`); }
  }
});
// La mesure propre de la carte est refaite dans le mode. Exceptions : la mesure, et non la carte, suppose un soir ordinaire, le deuxième générateur ou le plein jour.
const SETUP = { MODE002: ['U100'], MODE005: ['U024', 'U059', 'U082', 'U157', 'U161', 'U163', 'U169', 'U174'], MODE006: ['U001', 'U003', 'U016', 'U017', 'U019', 'U020', 'U025', 'U044', 'U067', 'U083', 'U111', 'U189'], MODE011: ['U112'], MODE012: ['U081', 'U084', 'U093', 'U094', 'U098', 'U131', 'U132', 'U181'], MODE015: ['U100'], MODE016: ['U031', 'U118', 'U157'] };
test('chaque carte proposée garde son effet mesuré dans les modes à pilote libre', () => {
  const wrong = []; try {
    for (const mode of SHOPS.filter(m => !['MODE004', 'MODE009', 'MODE010', 'MODE023'].includes(m))) { Object.assign(setting, { mode }); const s = evening(mode), skip = mode === 'MODE002' ? [...SETUP.MODE002, ...CHARGE, 'U143'] : SETUP[mode] ?? []; for (const c of CARDS) if (useful(s, c) && !skip.includes(c.id)) { let ok; try { ok = CHECKS[c.id](c.id); } catch (e) { ok = false; } if (!ok) wrong.push(`${mode} ${c.id} ${c.name}`); } }
  } finally { delete setting.mode; } assert.deepEqual(wrong, []);
});
test('Hardcore : ni carte, ni signature, ni ravitaillement ne soigne un générateur en plein combat', () => {
  const s = field({ mode: 'MODE007', hero: 'Elena' }, 'U181'), g = s.gens[0]; g.hp = 50; s.fx.run('signature', {}); s.kit.signature.start(s, {}); s.kit.active.start(s, { ground: g }); SUPPLIES.find(o => o.id === 'SUP01').now(s); assert.equal(g.hp, 50);
  const t = field({ hero: 'Elena' }, 'U181'), o = t.gens[0]; o.hp = 50; t.fx.run('signature', {}); assert.ok(o.hp > 50);
});
test('U170 : la remise de fabrication compte à l’atelier jusqu’à la fin de la partie suivante', () => {
  const p = new Profile(), before = craftCost(p, 'W001').R01, end = card => { const s = card ? field({}, card) : field(); s.lose('charge'); return p.finish(s); };
  assert.equal(end('U170').craftDeal, 0.2); const after = craftCost(p, 'W001').R01; assert.ok(after < before && after / before <= 0.87, `${before} → ${after}`); assert.equal(new Profile(JSON.parse(JSON.stringify(p.data))).data.craftDeal, 0.2); end(); assert.equal(craftCost(p, 'W001').R01, before);
});
test('U152 et U171 : ferraille et échantillons en plus dans les ressources gagnées', () => {
  const gain = card => { const s = card ? field({}, card) : field(); s.stats.kills = 400; s.stats.elites = 20; s.phase = 'victory'; return new Profile().rewards(s); }, a = gain(), r = id => cardById[id].ranks * 0.15; assert.ok(Math.abs(gain('U152').R02 / a.R02 - 1 - r('U152')) < 0.05); assert.ok(Math.abs(gain('U171').R04 / a.R04 - 1 - r('U171')) < 0.05);
});
test('U199 : la remise dépasse 40 % sur les étals, les générateurs, les améliorations et les réparations', () => {
  const s = field({ perks: [{ id: 'x', stats: { shopPrice: -0.9, repairPrice: -0.9 } }] }), a = [s.genPrice('GEN01'), s.repairRate, s.upgradePrice(s.gens[0], 'production')]; s.addCard('U199'); const b = [s.genPrice('GEN01'), s.repairRate, s.upgradePrice(s.gens[0], 'production')]; b.forEach((v, i) => assert.ok(Math.abs(v / a[i] - 0.5 / 0.6) < 0.03, `${a[i]} → ${v}`));
  const p = new Siege({ seed: 4, armor: 'ARM02', perks: [{ id: 'x', stats: { repairPrice: -0.9 } }] }); assert.ok(p);
});
test('U087 : le rail gelé freine moins, dans le blizzard comme sur les cartes de glace', () => {
  const slow = (map, card) => { const s = field({ map, mode: 'MODE003' }, card ? [card] : []); if (map === 'M018') s.site.frost = [1, 1, 1]; else { s.weather = 'MET08'; s.applyDay(); s.frost = 1; } return -s.sum('railSpeed'); }, r = cardById.U087.ranks * 0.15;
  for (const map of ['M001', 'M018']) { const a = slow(map), b = slow(map, 'U087'); assert.ok(a > 0.6, map); assert.ok(b <= a * (1 - r) + 0.01, `${map} : ${a} → ${b}`); }
});
