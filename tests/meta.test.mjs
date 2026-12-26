// Profil, économie, catalogue : invariants sur tout le contenu et 200 sièges de carrière.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Siege, bible, rng } from '../src/sim/siege.js';
import { Profile, blank, heroNeed, weaponNeed, scoreOf } from '../src/meta/profile.js';
import { catalog, met, isOmega, BOSS_COSTUMES, SECRET_WEAPONS } from '../src/meta/catalog.js';
import * as eco from '../src/meta/economy.js';
import { startResearch, researchState, settleResearch } from '../src/meta/research.js';
import { PAINTS, prestigePaint } from '../src/meta/paints.js';
import { addReputation, donate, tier, factions } from '../src/meta/factions.js';
import { TROPHIES } from '../src/meta/trophies.js';

const rich = () => { const p = new Profile(); for (const k of Object.keys(p.data.resources)) p.data.resources[k] = 1e8; return p; };
// Fin de partie fabriquée : un vrai Siege, des statistiques tirées au sort.
export function played(config, r, { win = r() < 0.6, bosses } = {}) {
  const g = new Siege({ seed: Math.floor(r() * 1e6), ...config }), n = g.lastDay; g.day = win ? Math.ceil(n * (0.7 + 0.3 * r())) : 1 + Math.floor(r() * n); g.time = 60 * g.day; g.phase = win ? 'victory' : 'defeat'; if (!win) g.reason = 'reseau';
  Object.assign(g.stats, { kills: Math.floor(60 * g.day * (0.5 + r())), shots: 4000, hits: Math.floor(4000 * r()), heads: 90, elites: Math.floor(r() * 6), bestCombo: Math.floor(r() * 130), killsBy: { Z001: 40, ['Z0' + String(1 + Math.floor(r() * 79)).padStart(2, '0')]: 5 } });
  for (const o of g.gens) o.hp = r() < 0.2 ? 0 : o.max * (0.3 + 0.7 * r()); g.slain = win ? bosses ?? [config.boss ?? 'B001'] : []; if (win) { g.boss = { id: g.slain.at(-1), name: bible.bosses[g.slain.at(-1)]?.name ?? '?' }; g.bossTime = 60 + 100 * r(); } if (r() < 0.4) g.found.push({ kind: 'costume', source: 'élite', roll: r() });
  return g;
}
const healthy = p => {
  for (const [k, v] of Object.entries(p.data.resources)) assert.ok(Number.isInteger(v) && v >= 0, `${k} = ${v}`);
  for (const k of ['costumes', 'platforms', 'paints', 'supers', 'trophies', 'liveries']) assert.equal(new Set(p.data[k]).size, p.data[k].length, k);
  for (const h of Object.values(p.data.heroes)) { assert.ok(h.level >= 1 && h.level <= 50); if (h.level < 50) assert.ok(h.xp < heroNeed(h.level)); assert.ok(h.affinity >= 0 && h.affinity <= 100); }
  for (const w of Object.values(p.data.weapons)) { assert.ok(w.level >= 1 && w.level <= 20 && w.upgrade >= 0 && w.upgrade <= 10); if (w.level < 20) assert.ok(w.xp < weaponNeed(w.level)); }
};

test('200 sièges de carrière : ressources, niveaux et doublons restent sains', () => {
  const p = new Profile(), r = rng(7), heroes = Object.keys(p.data.heroes); let bought = 0;
  for (let i = 0; i < 200; i++) {
    const own = Object.keys(p.data.weapons), g = played({ hero: heroes[i % 20], partner: heroes[(i + 3) % 20], weapon: own[Math.floor(r() * own.length)], crisis: ['0', 'I', 'II', 'III', 'IV'][i % 5], boss: 'B0' + String(1 + i % 30).padStart(2, '0'), map: 'M0' + String(1 + i % 20).padStart(2, '0') }, r);
    const before = p.data.stats.runs, out = p.finish(g); healthy(p); assert.equal(p.data.stats.runs, before + 1);
    for (const k of ['resources', 'xp', 'levels', 'loot', 'unlocks', 'records', 'rank', 'score', 'epitaph']) assert.ok(k in out, k); assert.ok(out.score >= 0 && out.score <= 100 && out.epitaph.length > 10); for (const v of Object.values(out.resources)) assert.ok(v >= 0);
    // Dépenses au hasard : rien ne doit passer sous zéro.
    for (let k = 0; k < 6; k++) { const shop = eco.SHOPS[Math.floor(r() * 12)], list = eco.stock(p, shop.id).filter(o => !o.owned && !o.locked), o = list[Math.floor(r() * list.length)]; if (o && eco.buy(p, o.kind, o.id)) bought++; healthy(p); }
    eco.craft(p, own[i % own.length]); if (i % 9 === 0) eco.sell(p, 'weapons', own.at(-1)); const next = eco.RESEARCH.find(o => { const s = researchState(p, o.id); return s.state === 'open' && s.affordable && !s.full; }); if (next) assert.ok(startResearch(p, next.id)); healthy(p);
  }
  assert.ok(bought > 100, `${bought} achats`); assert.ok(p.data.heroes.Ashley.level > 5); assert.ok(p.data.trophies.length > 20); assert.equal(p.data.history.length, 20); assert.ok(Object.values(p.data.research).filter(o => o.done).length > 15);
  const copy = new Profile(); copy.import(p.export()); assert.deepEqual(copy.data, p.data);
});

test('vaincu, on garde 40 % ; Sandbox et Laboratoire ne donnent rien ; un bilan ne compte qu’une fois', () => {
  const make = win => { const g = played({}, rng(3), { win }); g.day = 10; g.reason = win ? undefined : 'charge'; g.stats.kills = 500; for (const o of g.gens) o.hp = o.max; g.slain = []; g.found = []; return g; }, a = new Profile().rewards(make(true)), b = new Profile().rewards(make(false));
  assert.ok(Math.abs(b.R01 / a.R01 - 0.4) < 0.01, `${b.R01} / ${a.R01}`); assert.equal(a.R01, Math.round((1000 + 1000 + 750) * 0.8));
  const p = new Profile(), g = make(true), first = p.finish(g), again = p.finish(g); assert.equal(first, again); assert.equal(p.data.stats.runs, 1);
  for (const mode of ['MODE008', 'MODE019']) { const q = new Profile(), before = JSON.stringify(q.data.resources), s = make(true); s.config.mode = mode; q.finish(s); assert.equal(JSON.stringify(q.data.resources), before); }
});

test('coffres : toutes les collections, aucun doublon, puis des coupons ; tenue assurée au premier boss de chaque pilote', () => {
  const p = new Profile(), r = rng(1), seen = new Set(); while (p.data.costumes.length < 300) { const o = p.openChest({ roll: r() }); assert.equal(o.kind, 'costumes'); assert.ok(!seen.has(o.id)); seen.add(o.id); }
  assert.equal(new Set([...seen].map(i => bible.costumes[i].collection)).size, 19); assert.equal(p.openChest({ roll: 0.5 }).kind, 'coupons');
  const q = new Profile(), one = played({ hero: 'Ashley' }, rng(2), { win: true }); one.found = []; const bill = q.finish(one); assert.equal(bill.loot[0].id, BOSS_COSTUMES.B001); assert.equal(new Set(bill.unlocks.map(o => o.kind + o.id)).size, bill.unlocks.length); assert.ok(!JSON.stringify(bill).includes('de Ashley'));
  const two = played({ hero: 'Raven' }, rng(4), { win: true }); two.found = []; assert.equal(q.finish(two).loot.length, 1); const three = played({ hero: 'Raven' }, rng(5), { win: true }); three.found = []; assert.equal(q.finish(three).loot.length, 0);
  assert.equal(new Set(Object.values(BOSS_COSTUMES)).size, 30); assert.ok(q.has('liveries', 'LIV11'));
});

test('tout le catalogue a une source atteignable, et chaque tenue une source hors des coffres', () => {
  const p = rich(), c = catalog(), known = new Set(['start', 'chapter', 'recruit', 'affinity', 'heroLevel', 'mastery', 'boss', 'minigame', 'event', 'mission', 'festival', 'platform', 'research', 'campaign', 'shop', 'chest']);
  assert.deepEqual(Object.values(c).map(l => Object.keys(l).length), [80, 20, 10, 10, 300, 80]);
  for (const list of Object.values(c)) for (const e of Object.values(list)) { assert.ok(e.sources.length, e.id); for (const s of e.sources) { assert.ok(known.has(s.type), s.type); assert.ok(s.text && !/undefined|null/.test(s.text), e.id + s.text); assert.ok(!/€|\$|euro/i.test(JSON.stringify(s))); } }
  for (const e of Object.values(c.costumes)) { assert.ok(e.sources.some(s => s.type === 'chest')); assert.ok(e.sources.some(s => s.type !== 'chest')); }
  // Profil de fin de campagne et très riche : tout s'obtient, par condition ou en boutique.
  for (const h of Object.values(p.data.heroes)) Object.assign(h, { unlocked: true, level: 50, affinity: 100 }); for (const n of bible.chapters) p.data.campaign.done[n.number] = { score: 1 };
  for (const kind of ['weapons', 'platforms', 'armors', 'hair', 'supers', 'costumes']) for (const id of Object.keys(c[kind])) if (!p.has(kind, id)) assert.ok(eco.buy(p, kind, id) || p.has(kind, id) || c[kind][id].sources.some(s => met(p, s)), `${kind} ${id}`);
  p.collect(); for (const kind of ['weapons', 'platforms', 'armors', 'hair', 'supers', 'costumes']) assert.equal(Object.keys(c[kind]).filter(id => !p.has(kind, id)).length, 0, kind);
  // Avant la campagne, les objets Omega restent fermés.
  const q = rich(); for (const id of Object.keys(c.weapons)) if (isOmega(id)) assert.equal(eco.buy(q, 'weapons', id), false); assert.equal(eco.buy(q, 'platforms', 'T020'), false); assert.equal(eco.buy(q, 'supers', 'SW10'), false);
});

test('prix de la page 11, remises plafonnées, recyclage sans profit', () => {
  const p = rich(); assert.deepEqual([...new Set(Object.values(catalog().weapons).map(w => w.price?.R01).filter(Boolean))].sort((a, b) => a - b), [1500, 4000, 8000, 15000]); assert.deepEqual([...new Set(Object.values(catalog().platforms).map(w => w.price?.R01).filter(Boolean))].sort((a, b) => a - b), [5000, 12000, 25000]);
  assert.deepEqual([...new Set(Object.values(catalog().costumes).map(w => w.price?.R07).filter(Boolean))].sort((a, b) => a - b), [750, 1500, 5000]); for (const f of eco.FURNITURE) assert.ok(f.cost.R07 >= 200 && f.cost.R07 <= 2000);
  for (const f of Object.keys(p.data.factions)) p.data.factions[f] = 100;
  for (const w of Object.values(bible.weapons).filter(w => w.alt)) { assert.equal(eco.offer(p, 'weapons', w.id), null, w.id); assert.ok(!eco.buy(p, 'weapons', w.id)); } // gagnées, jamais vendues (D141)
  for (const id of Object.keys(bible.weapons)) if (!bible.weapons[id].alt && !isOmega(id) && !p.has('weapons', id)) { const cost = eco.offer(p, 'weapons', id).cost.R01; assert.ok(eco.buy(p, 'weapons', id)); for (let i = 0; i < 10; i++) assert.equal(eco.craft(p, id).upgrade, i + 1); assert.equal(eco.craft(p, id), null); const v = eco.sellValue(p, 'weapons', id); assert.ok(v.R01 < cost, id); }
  const w = p.data.weapons.W021; w.level = 12; eco.sell(p, 'weapons', 'W021'); assert.ok(!p.has('weapons', 'W021')); eco.buy(p, 'weapons', 'W021'); assert.equal(p.data.weapons.W021.level, 12); assert.equal(p.data.weapons.W021.upgrade, 0); assert.equal(eco.sell(p, 'weapons', 'W001'), null);
  assert.equal(eco.SHOPS.length, 12); for (const s of eco.SHOPS) { const list = eco.stock(p, s.id); assert.ok(list.length >= 5, s.id); for (const o of list) assert.ok(o.name && Object.values(o.cost).every(v => v > 0), `${s.id} ${o.id}`); }
});

test('les 60 recherches s’achèvent, chacune avec un effet, et la puissance permanente reste sous 10 %', () => {
  const p = rich(); assert.equal(eco.RESEARCH.length, 60); const branches = {}; for (const r of eco.RESEARCH) { branches[r.branch] = (branches[r.branch] ?? 0) + 1; assert.ok(r.perk || r.when || r.conditional || r.on || r.gain || r.rule || r.xp || r.unlock, r.id); assert.ok(r.text.length > 20 && r.evenings >= 1); } assert.deepEqual(Object.values(branches), [10, 10, 10, 10, 10, 10]);
  assert.equal(startResearch(p, 'RS10'), false); let guard = 0; while (Object.values(p.data.research).filter(r => r.done).length < 60 && guard++ < 400) { for (const r of eco.RESEARCH) if (!p.data.research[r.id]) startResearch(p, r.id); p.nextEvening(); } assert.ok(guard < 150, `${guard} soirées`); assert.ok(p.has('supers', 'SW03') && p.has('supers', 'SW04')); assert.equal(settleResearch(p).length, 0);
  for (const h of Object.values(p.data.heroes)) h.level = 50; for (const f of Object.keys(p.data.factions)) p.data.factions[f] = 100; for (const w of Object.values(p.data.weapons)) w.upgrade = 10;
  for (const a of ['A0', 'A1', 'A2', 'A3']) for (const b of ['S0', 'S1', 'S2', 'S3']) {
    assert.ok(eco.setVariant(p, 'Ashley', 'active', a) && eco.setVariant(p, 'Ashley', 'signature', b)); const s = new Siege(eco.siegeConfig(p, { hero: 'Ashley' })), bare = new Siege({ hero: 'Ashley' });
    for (const id of Object.keys(bible.infected)) for (const mutation of [null, 'MUT01']) { const ctx = { foe: { id, tags: [bible.infected[id].family], mutation, slow: 1 }, element: 'Glace' }, power = (1 + s.sum('damage', ctx) - bare.sum('damage', ctx)) * (1 + s.sum('fireRate') - bare.sum('fireRate')); assert.ok(power <= 1.1 + 1e-6, `${id} ${power}`); }
    for (const k of ['magazine', 'cooling', 'reload', 'heat', 'genHp', 'charge', 'energy', 'elementDamage', 'headMult', 'pilotDamage', 'skillCooldown', 'skillDuration', 'repairPrice', 'shopPrice']) { const v = s.sum(k, { element: 'Glace' }) - bare.sum(k, { element: 'Glace' }); assert.ok(Math.abs(v) <= 0.1 + 1e-9, `${k} ${v}`); }
    assert.ok(s.gens[0].max > 100 && s.gens[0].max <= 110); assert.equal(s.charge, 2); assert.equal(s.credits, 500);
  }
  const s = new Siege(eco.siegeConfig(p, { hero: 'Ashley' })); s.startDay(); for (let i = 0; i < 1200; i++) s.step(1 / 60, { fire: i % 3 > 0, skill: i === 10, aim: { o: { x: 0, y: 1.9, z: 3.8 }, d: { x: 0, y: -0.02, z: -1 } } }); assert.ok(Number.isFinite(s.stats.damage) && s.stats.damage > 0);
  assert.equal(new Siege(eco.siegeConfig(p, { mode: 'MODE009' })).sum('damage'), new Siege().sum('damage'));
});

test('aucune tenue ni romance ne donne de bonus', () => {
  const a = new Profile(), b = new Profile(), sum = p => { const s = new Siege(eco.siegeConfig(p)); return ['damage', 'fireRate', 'crit', 'genHp', 'reload', 'credits', 'energy'].map(k => s.sum(k, { foe: { tags: [] } })); };
  b.data.costumes = Object.keys(bible.costumes); Object.assign(b.data.heroes.Ashley, { affinity: 100, route: 'romance', costume: 'C185' }); b.data.paints = PAINTS.map(p => p.id); assert.deepEqual(sum(a), sum(b));
});

test('340 peintures distinctes, nombres de la page 05, sans violet', () => {
  assert.equal(PAINTS.length, 340); const count = {}; for (const p of PAINTS) count[p.family] = (count[p.family] ?? 0) + 1; assert.deepEqual(count, { standard: 60, militaire: 60, kawaii: 60, gothique: 40, cyber: 40, glamour: 40, prestige: 40 });
  assert.equal(new Set(PAINTS.map(p => p.name)).size, 340); assert.equal(new Set(PAINTS.map(p => p.colors.join() + p.pattern)).size, 340);
  for (const p of PAINTS) for (const h of p.colors.filter(Boolean)) { const [r, g, b] = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), M = Math.max(r, g, b), m = Math.min(r, g, b); if (M - m > 25) { const hue = 60 * (M === r ? ((g - b) / (M - m) + 6) % 6 : M === g ? (b - r) / (M - m) + 2 : (r - g) / (M - m) + 4); assert.ok(hue < 250 || hue > 305, `${p.name} ${h}`); } }
  const prestige = PAINTS.filter(p => p.family === 'prestige'), got = new Set(Object.keys(bible.weapons).map(prestigePaint)); assert.ok(prestige.every(p => got.has(p.id))); const p = rich(); for (const x of PAINTS) assert.ok(x.shop ? eco.buy(p, 'paints', x.id) : x.source.weapons.length, x.id); assert.equal(eco.LIVERIES.length, 11);
});

test('niveaux : évolutions à 5, 10 et 15, peinture à 20, prestige sans remise à zéro', () => {
  const p = new Profile(), got = []; while (p.data.weapons.W001.level < 20) got.push(...p.addWeaponXp('W001', 300).unlocks); assert.deepEqual(got.map(o => o.id), ['W001-E01', 'W001-E02', 'W001-E03', prestigePaint('W001')]); assert.equal(p.evolutions('W001').length, 3); assert.ok(p.has('paints', prestigePaint('W001')));
  p.addHeroXp('Ashley', 60000); const h = p.data.heroes.Ashley; assert.equal(h.level, 50); assert.ok(h.prestige >= 1); assert.ok(p.collect().some(o => o.id === 'LIV09'));
});

test('sauvegarde : migration, réparation, import refusé proprement', () => {
  const old = blank(); old.version = 1; for (const f of Object.keys(old.factions)) old.factions[f] = 0; const m = new Profile(old); assert.equal(m.data.version, 3); assert.equal(m.data.factions.F01, 20); assert.equal(m.data.factions.F02, -60);
  const broken = { version: 2, resources: { R01: -50, R02: 'x', R99: 4, R03: 1e99 }, heroes: { Ashley: { level: 900, affinity: NaN, events: 3 }, Intruse: {} }, weapons: { W002: { level: 'abc', upgrade: 77, paint: 'P999' }, W999: {}, W003: null }, costumes: ['C001', 'C001', 'C999', 4], campaign: { chapter: 44, done: { 1: {}, 99: {} }, archives: null, civilians: 7 }, factions: { F01: 900, FX: 1 }, research: { RS01: 5, RS02: { start: 1, evenings: 1, done: true } }, history: 'non', evening: { moments: 40 }, codex: null };
  const p = new Profile(broken); healthy(p); assert.equal(p.data.resources.R01, 0); assert.equal(p.data.resources.R99 ?? 0, 0); assert.equal(p.data.heroes.Ashley.level, 50); assert.ok(!p.data.heroes.Intruse && !p.data.weapons.W999 && !p.data.weapons.W003); assert.equal(p.data.weapons.W002.level, 1); assert.equal(p.data.campaign.chapter, 2); assert.ok(p.data.research.RS02 && !p.data.research.RS01); p.finish(played({}, rng(9))); healthy(p);
  for (const junk of [null, 5, 'texte', [], { heroes: null }, { resources: [] }]) healthy(new Profile(junk));
  const q = new Profile(), before = q.export(); for (const t of ['{', '5', '{}', '{"heroes":{},"resources":{},"version":99}']) assert.throws(() => q.import(t)); assert.equal(q.export(), before);
});

test('factions, fournitures, mini-jeux, trophées', () => {
  const p = rich(); assert.equal(tier(-60).id, 'ennemi'); assert.equal(tier(-59).id, 'rival'); assert.equal(tier(-19).id, 'neutre'); assert.equal(tier(20).id, 'favorable'); assert.equal(tier(50).id, 'allié'); assert.equal(tier(80).id, 'partenaire');
  addReputation(p, 'F01', 500); assert.equal(p.data.factions.F01, 100); assert.equal(donate(p, 'F01'), null); for (let i = 0; i < 40; i++) donate(p, 'F02'); assert.equal(p.data.factions.F02, 100); assert.equal(factions(p).length, 10); for (const f of factions(p)) assert.ok(Object.keys(f.effects).length === 2);
  for (const s of eco.SUPPLIES) { const q = rich(); assert.ok(eco.buy(q, 'supplies', s.id) && eco.packSupply(q, s.id)); assert.equal(eco.packSupply(q, s.id), false); const g = new Siege(eco.siegeConfig(q)); g.startDay(); for (let i = 0; i < 60; i++) g.step(1 / 60, {}); q.finish(played({}, rng(1))); assert.equal(q.data.packed.length, 0); }
  const m = new Profile(); for (const id of Object.keys(bible.minigames)) for (let i = 0; i < 12; i++) m.minigame(id, { score: i, won: true, level: 3 }); assert.ok(m.data.costumes.length > 15); healthy(m);
  assert.equal(new Set(TROPHIES.map(t => t.id)).size, TROPHIES.length); for (const t of TROPHIES) assert.equal(typeof t.test(p, undefined), 'boolean', t.id); for (const s of SECRET_WEAPONS) s.test(p, undefined); assert.equal(scoreOf(played({}, rng(2), { win: false })) <= 65, true);
  for (const e of eco.FESTIVALS) { assert.ok(e.collection.length >= 3 && e.mission && e.decor.props.length); for (const id of e.paints) assert.ok(PAINTS.some(x => x.id === id)); let got = 0; while (eco.festivalReward(p, e.id).kind === 'costumes') got++; assert.equal(got, e.collection.length); }
});

test('une seule note : le record et l’historique gardent celle que l’écran de fin affiche', async () => {
  const { Siege } = await import('../src/sim/siege.js'), { Profile } = await import('../src/meta/profile.js'); const g = new Siege({ seed: 5, mode: 'MODE005', map: 'M001' }), p = new Profile(); g.startDay(); for (let i = 0; i < 600; i++) g.step(1 / 60, { fire: true, aim: { o: { x: 0, y: 3, z: 8 }, d: { x: 0, y: -0.05, z: -1 } } });
  g.win(); const out = p.finish(g); assert.equal(typeof g.result.score, 'number'); assert.equal(out.score, g.result.score); assert.equal(out.rank, g.result.rank); assert.equal(p.data.records['MODE005:0']?.value ?? p.data.records[`MODE005:${g.crisis}`].value, g.result.score); assert.equal(p.data.history[0].score, g.result.score);
});
