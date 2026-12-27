// Neuf manques de la bible : boutons tactiles, Dual Reactor, ouverture des duos, second tir de réserve, état de l'équipement, secondaires de T006, usure de la tenue, gouttes à l'écran, boss à plusieurs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Siege, STEP } from '../src/sim/siege.js';
import { bible } from '../src/sim/core.js';
import { duoOf } from '../src/sim/duos.js';
import { dual } from '../src/sim/cards/energy.js';
import { damageModule } from '../src/sim/platforms.js';
import { secondarySlots } from '../src/sim/shop.js';
import { stow } from '../src/sim/arms.js';
import { seatView } from '../src/sim/modes/seats.js';
import { Profile, VERSION, blank } from '../src/meta/profile.js';
import * as campaign from '../src/meta/campaign.js';
import * as economy from '../src/meta/economy.js';
import * as catalog from '../src/meta/catalog.js';
import * as missions from '../src/meta/missions.js';
import * as missionrules from '../src/meta/missionrules.js';
import * as factions from '../src/meta/factions.js';
import * as archives from '../src/meta/archives.js';
import * as story from '../src/meta/story.js';
import { duoOpen, duoProgress } from '../src/meta/duos.js';
import { provide, prepare, live } from '../src/ui/meta.js';
import { COMMANDS, MENU, perform } from '../src/ui/commands.js';
import { validAct, validStep } from '../src/net/frames.js';
import { cleanConfig, cleanGear } from '../src/net/config.js';
import { Journal, replay } from '../src/ui/journal.js';
import { SCREENS } from '../src/ui/screens/index.js';
import { PAGES, assisted, defaults, restore } from '../src/ui/settings.js';
import { dashOf, modulesOf, stowOf, touchKeys, vaultOf } from '../src/ui/equip.js';
import { Hud } from '../src/ui/hud.js';
import { setLang, t } from '../src/ui/text.js';
import { readFileSync } from 'node:fs';
import { STATES, soil, soilOf } from '../src/game/soil.js';
import { DUTY, RULE, duties, endDuties } from '../src/sim/bosses/coop.js';
import { digest } from '../src/net/digest.js';

for (const [k, m] of Object.entries({ campaign, economy, catalog, missions, missionrules, factions, archives, story })) provide(k, m);
const take = (s, ...ids) => { const phase = s.phase; for (const id of ids) { s.phase = 'shop'; s.cardTaken = false; s.offers = [{ id }]; s.takeCard(id); assert.ok(s.rank(id) > 0, id); } s.phase = phase; return s; };
const start = (more = {}) => new Siege({ seed: 7, hero: 'Ashley', weapon: 'W001', ...(more.mode === 'MODE011' && { duties: RULE }), ...more });
const both = fn => { try { for (const l of ['fr', 'en']) { setLang(l); fn(l); } } finally { setLang('fr'); } };

// --- 1. Tactile ---
test('tactile : « Arme » et « Esquive » suivent l’équipement, pas seulement la plateforme', () => {
  const keys = s => { const k = touchKeys(s); return [k.swap, k.dash]; }; assert.deepEqual(keys(start()), [false, false]); assert.deepEqual(keys(start({ platform: 'T005' })), [true, false]); for (const platform of ['T012', 'T016']) assert.deepEqual(keys(start({ platform })), [false, true]);
  const one = take(start(), 'U106'); one.startDay(); assert.deepEqual(touchKeys(one), { swap: false, dash: true, charges: null, spent: false }); const two = take(start(), 'U106', 'U107'); two.startDay(); assert.equal(touchKeys(two).charges, 2);
  const wings = take(start(), 'U125'); wings.startDay(); assert.equal(touchKeys(wings).dash, true);
});
test('tactile : une seconde arme achetée à l’étal montre le bouton', () => {
  let s = null, o; for (let seed = 1; seed < 200 && !o; seed++) { s = start({ seed }); s.phase = 'shop'; s.credits = 1e6; s.reroll(); o = s.stalls.find(x => x.kind === 'weapon'); } assert.ok(o, 'un étal d’arme'); assert.equal(touchKeys(s).swap, false); assert.ok(s.buyStall(o.id) !== false); assert.equal(touchKeys(s).swap, true);
});
test('esquive : charges, vol et recharge comptés juste', () => {
  const s = take(start(), 'U106', 'U107'); s.startDay(); s.queue = []; assert.deepEqual(dashOf(s), { n: 2, max: 2, fill: 1 }); s.step(STEP, { dash: true, move: 1 }); assert.equal(dashOf(s).n, 1); s.step(STEP, { dash: true, move: 1 }); const d = dashOf(s); assert.equal(d.n, 0); assert.ok(d.fill >= 0 && d.fill < 0.1); assert.equal(touchKeys(s).spent, true);
  const v = start({ platform: 'T016' }); v.startDay(); v.queue = []; v.step(STEP, { dash: true, move: 1 }); assert.equal(dashOf(v).n, 0); for (let i = 0; i < 60 * 2.5; i++) v.step(STEP, {}); assert.ok(Math.abs(dashOf(v).fill - 0.5) < 0.05); assert.equal(dashOf(start()), null);
});

// --- 2. Dual Reactor ---
test('Dual Reactor : le générateur choisi produit ×1,5, et le choix peut changer', () => {
  const s = take(start(), 'U148'), [a, b] = s.gens, k = g => s.genCharge(g) / g.charge;
  assert.equal(perform(s, 'chooseDual', [b]), true); assert.equal(dual(s), b); assert.ok(Math.abs(k(b) - 1.5) < 1e-9); assert.ok(Math.abs(k(a) - 1) < 1e-9); assert.equal(perform(s, 'chooseDual', [b]), false, 'déjà choisi'); assert.equal(perform(s, 'chooseDual', [a]), true); assert.ok(Math.abs(k(a) - 1.5) < 1e-9);
  a.hp = 0; assert.notEqual(dual(s), a, 'détruit, le bonus passe à un autre'); assert.equal(perform(s, 'chooseDual', [a]), false); assert.equal(perform(s, 'chooseDual', [undefined]), false); assert.equal(perform(start(), 'chooseDual', [{ hp: 1 }]), false); s.phase = 'combat'; assert.equal(perform(s, 'chooseDual', [b]), false);
});
test('Dual Reactor : noté au journal, permis à l’invitée, vérifié sur le réseau', async () => {
  const unpack = (g, v) => (v?.$gen !== undefined ? g.gens.find(o => o.uid === v.$gen) : v), config = { seed: 7, hero: 'Ashley', weapon: 'W001' }, make = c => take(new Siege(c), 'U148');
  const g = make(config), j = new Journal(config), gen = g.gens.at(-1); assert.ok(perform(g, 'chooseDual', [gen])); j.act('chooseDual', { $gen: gen.uid }); const r = await replay(j.text(g), make, STEP, undefined, unpack, COMMANDS); assert.equal(r.game.dual, gen.uid);
  assert.ok(MENU.includes('chooseDual')); assert.ok(validAct(['chooseDual', { $gen: gen.uid }])); assert.ok(validStep(['second', 'chooseDual', { $gen: 4 }])); for (const bad of [['chooseDual'], ['chooseDual', 4], ['chooseDual', { $gen: 'x' }], ['chooseDual', { $gen: 1 }, 2]]) assert.ok(!validAct(bad));
  const c = take(start({ mode: 'MODE011', second: { hero: 'Raven', weapon: 'W009', platform: 'T001' } }), 'U148'), pick = c.gens.at(-1); assert.equal(COMMANDS.second(c, 'chooseDual', pick), true); assert.equal(c.dual, pick.uid); assert.equal(dual(seatView(c)), pick);
});

// --- 3. Duos ---
test('duo : fermé au départ, ouvert par l’affinité A3 des deux pilotes, et il le reste', () => {
  const p = new Profile(blank()), run = (more = {}) => new Siege(live(p, prepare(p, { seed: 3, hero: 'Ashley', partner: 'Raven', weapon: 'W001', mode: 'MODE001', ...more }))); assert.equal(duoOpen(p, 'Ashley', 'Raven'), false); const s = run(); assert.equal(duoOf(s), undefined); s.startDay(); s.duo = 100; s.step(STEP, { duo: true }); assert.equal(s.duoLeft, 0); assert.equal(s.partner, 'Raven', 'la partenaire reste à bord');
  p.addAffinity('Ashley', 45); assert.equal(duoOpen(p, 'Raven', 'Ashley'), false, 'il faut les deux'); p.addAffinity('Raven', 45); assert.equal(duoOpen(p, 'Raven', 'Ashley'), true); assert.deepEqual(p.collect().filter(u => u.kind === 'duos').map(u => u.id), ['DU01']); assert.deepEqual(p.data.duos, ['DU01']); assert.equal(p.collect().filter(u => u.kind === 'duos').length, 0);
  p.data.heroes.Raven.affinity = 0; assert.equal(duoOpen(p, 'Ashley', 'Raven'), true); const open = run(); open.startDay(); open.duo = 100; open.step(STEP, { duo: true }); assert.ok(open.duoLeft > 0);
  assert.equal(duoOf(run({ partner: 'Elena' })), undefined);
});
test('duo : une mission de l’une ou de l’autre, gagnée avec les deux, l’ouvre aussi', () => {
  for (const [hero, partner, id, open] of [['Raven', 'Ashley', 'Raven', true], ['Ashley', 'Raven', 'Ashley', true], ['Raven', null, 'Raven', false], ['Raven', 'Ashley', 'Roxanne', false]]) {
    const p = new Profile(blank()), m = missions.MISSIONS.find(o => o.hero === id), g = start({ hero, partner, mission: { id: m.id } }); g.phase = 'defeat'; p.collect(g); assert.equal(duoOpen(p, 'Ashley', 'Raven'), false); g.phase = 'victory'; const got = p.collect(g).filter(u => u.kind === 'duos'); assert.equal(got.length, open ? 1 : 0, `${hero} ${partner} ${id}`); assert.equal(duoOpen(p, 'Ashley', 'Raven'), open);
  }
  for (const d of Object.values(bible.duos)) assert.equal(duoProgress(new Profile(blank()), ...d.pair).missions.length, 2, d.id);
});
test('duo : une sauvegarde d’avant garde les siens, une partie en cours et les défis aussi', () => {
  const old = blank(); delete old.duos; old.version = 2; old.stats.runs = 4; old.heroes.Akira.unlocked = true; const p = new Profile(old); assert.equal(p.data.version, VERSION); assert.deepEqual(p.data.duos, ['DU01']); assert.equal(duoOpen(p, 'Akira', 'Aurora'), false);
  const never = blank(); delete never.duos; never.version = 2; assert.deepEqual(new Profile(never).data.duos, []); const fresh = new Profile(blank()), plain = { seed: 3, hero: 'Ashley', partner: 'Raven', weapon: 'W001', mode: 'MODE001' };
  assert.ok(duoOf(new Siege(live(fresh, { ...plain, basis: { version: 2, heroes: fresh.data.heroes } }))), 'un journal d’avant se rejoue avec son duo'); for (const mode of ['MODE008', 'MODE009', 'MODE010', 'MODE019']) assert.equal(prepare(fresh, { ...plain, mode }).duoLocked, undefined, mode); assert.equal(prepare(fresh, plain).duoLocked, true);
  const odd = blank(); odd.duos = ['DU02', 'XX', 3]; assert.deepEqual(new Profile(odd).data.duos, ['DU02']);
});
const screen = (profile, more = {}) => { globalThis.innerWidth = 1280; globalThis.innerHeight = 720; const options = { ...defaults(), ...more }, said = [], app = { profile, options, config: {}, controls: { key: a => a }, scene3d() {}, choose(k, v) { options[k] = v; } }; return { app, said, stack: [{}], now: SCREENS.loadout, draw() {}, toast: x => said.push(String(x.raw ?? x)) }; };
test('duo : l’équipement dit ce qu’il manque, en français et en anglais', () => both(l => {
  const p = new Profile(blank()); p.addAffinity('Ashley', 30); p.addAffinity('Raven', 45); const ui = screen(p, { hero: 'Ashley', partner: 'Raven' }), text = () => SCREENS.loadout.view(ui, { tab: 'partner' }).raw.replace(/<[^>]*>/g, ' ');
  assert.match(text(), l === 'fr' ? /Duo fermé/ : /Duo locked/); assert.match(text(), /30 \/ 45/); assert.match(text(), /45 \/ 45/); assert.match(text(), /Lost Memories/); assert.match(text(), l === 'fr' ? /après le chapitre 3/ : /after chapter 3/); p.addAffinity('Ashley', 20); assert.match(text(), l === 'fr' ? /Duo ouvert/ : /Duo unlocked/);
}));

// --- 4 et 5. HUD ---
const node = () => ({ innerHTML: '', textContent: '', hidden: true, dataset: {}, style: {}, classList: { set: new Set(), toggle(k, v) { v ? this.set.add(k) : this.set.delete(k); } } });
const hud = () => { const o = Object.create(Hud.prototype), el = node(), swap = node(), dash = node(); Object.assign(o, { last: {}, el: { 'h-skills': el }, keys: [swap, dash], app: { controls: { key: a => a, device: 'key' } } }); return { swap, dash, text: s => { o.skills(s, false); return el.innerHTML; } }; };
test('HUD : rien de plus pour un siège simple', () => { const s = start(); s.startDay(); const h = hud(), html = h.text(s); assert.doesNotMatch(html, /worn|keep|<kbd>dash|<kbd>swap/); assert.equal(h.swap.hidden, true); assert.equal(h.dash.hidden, true); });
test('HUD : modules abîmés, esquive, arme rangée et réserve, dans les deux langues', () => both(l => {
  const s = take(start(), 'U106', 'U107'); stow(s, 'W009'); s.startDay(); s.queue = []; damageModule(s, 'moteur', 50); damageModule(s, 'support', 80); const h = hud(); s.reserve = 6; let html = h.text(s);
  assert.deepEqual(modulesOf(s), [{ module: 'support', state: 1 }, { module: 'moteur', state: 2 }]); for (const w of l === 'fr' ? ['Moteur', 'dégradé', 'critique', 'Esquive, 2 sur 2', 'rangée', 'Réserve de charge'] : ['Engine', 'damaged', 'critical', 'Dodge, 2 of 2', 'stowed', 'Charge reserve']) assert.ok(html.includes(w), w); assert.match(html, /6 \/ 10/); assert.ok(html.includes(stowOf(s).name)); assert.doesNotMatch(html, /undefined|NaN/);
  assert.equal(h.swap.hidden, false); assert.equal(h.dash.hidden, false); assert.equal(h.dash.dataset.n, '2'); s.reserve = 10; assert.equal(vaultOf(s).ready, false); s.phase = 'boss'; assert.equal(vaultOf(s).ready, true); html = h.text(s); assert.ok(html.includes(l === 'fr' ? 'Second tir prêt' : 'Second shot ready'));
}));
test('GEN10 : l’excédent se garde, puis donne un second tir au boss', () => {
  const s = start(); s.credits = 1e5; assert.ok(s.freeSlots().some(i => s.build('GEN10', i))); assert.deepEqual(vaultOf(s), { kept: 0, size: 10, ready: false }); assert.equal(vaultOf(start()), null);
  s.overflow = 14; s.fx.run('dayEnd'); assert.equal(vaultOf(s).kept, 10); s.startBoss('B001'); s.superCharge = 0; assert.equal(vaultOf(s).ready, true); s.step(STEP, { super: true }); assert.ok(s.super); assert.equal(s.reserve, 0);
});

// --- 6. T006 ---
test('T006 : deux secondaires partout, à l’équipement comme en boutique', () => {
  const list = ['W009', 'W013', 'W017'].map(weapon => ({ weapon, order: 'Focus' })), p = new Profile(blank()); assert.equal(secondarySlots({ platform: 'T006' }), 2); assert.equal(secondarySlots({ platform: 'T018' }), 3); assert.equal(start({ platform: 'T006', secondaries: list }).secondaries.length, 2); assert.equal(start({ platform: 'T018', secondaries: list }).secondaries.length, 3);
  const plain = prepare(p, { seed: 1, hero: 'Ashley', platform: 'T006', secondaries: list, mode: 'MODE001' }); assert.deepEqual(plain.secondaries, list.slice(0, 2)); assert.equal(prepare(p, { seed: 1, hero: 'Ashley', platform: 'T018', secondaries: list, mode: 'MODE001' }).secondaries.length, 3); assert.equal(cleanGear({ platform: 'T006', secondaries: list }).secondaries.length, 2);
  assert.equal(new Siege(live(p, { ...plain, secondaries: list })).secondaries.length, 3, 'une partie commencée avec trois se finit avec trois');
});
test('T006 : un équipement gardé à trois revient à deux, et le jeu le dit', () => both(l => {
  const p = new Profile(blank()); p.unlock('weapons', 'W013'); p.data.platforms.push('T006'); const ui = screen(p, { platform: 'T006', secondaries: ['W009', 'W013', 'W017'].map(weapon => ({ weapon, order: 'Focus' })) }); SCREENS.loadout.enter(ui, {}); assert.equal(ui.app.options.secondaries.length, 2); assert.equal(ui.said.length, 1); assert.match(ui.said[0], l === 'fr' ? /porte 2 secondaires/ : /carries 2 secondaries/); SCREENS.loadout.enter(ui, {}); assert.equal(ui.said.length, 1);
}));

// --- 7. Usure de la tenue ---
test('usure : cinq états, nourrie par les coups et l’armure, à neuf au siège suivant', () => {
  const s = start({ armor: 'ARM02' }); assert.equal(soilOf(s), 0); s.startDay(); s.queue = []; const seen = new Set([0]); let last = 0; for (let i = 0; i < 60; i++) { s.hurtPilot(8); s.pilot.hp = s.pilot.max; const v = soilOf(s); assert.ok(v >= last, 'jamais en arrière sous les coups'); seen.add(last = v); } assert.deepEqual([...seen], STATES);
  s.healPilot(100); assert.equal(soilOf(s), 1, 'se soigner ne nettoie pas'); s.armorHp = 100; assert.ok(soilOf(s) < 1, 'une armure réparée se voit'); assert.equal(soilOf(start({ armor: 'ARM02' })), 0);
  const f = {}; soil(f, s, 0.5); assert.ok(Math.abs(f.damage - 0.2) < 1e-9); soil(f, s, 0); assert.ok(f.damage > 0); soil(f, start(), 0.1); assert.equal(f.damage, 0); soil(null, s, 1); assert.equal(soilOf(), 0);
  const two = start({ mode: 'MODE011', second: { hero: 'Raven', weapon: 'W009', platform: 'T001' } }); two.startDay(); two.second.run(() => two.hurtPilot(60)); assert.ok(soilOf(two.second.own) > 0); assert.equal(soilOf(two), 0);
});
test('usure : une peinture seulement, ni peau, ni pièce, ni niveau de tenue', () => {
  const read = f => readFileSync(new URL(f, import.meta.url), 'utf8'), shader = read('../src/render/pilots/shader.js'), from = shader.indexOf('if(uWear>.01'), block = shader.slice(from, shader.indexOf('if(gM==13)gEmit', from)); assert.ok(from > 0); assert.match(block, /^if\(uWear>\.01&&gM!=0/, 'la peau (matière 0) est exclue');
  assert.doesNotMatch(block, /discard|\.a\b|alpha|gl_Position|uSkin|gM\s*=[^=]/); for (const [, name] of block.matchAll(/(?<![\w.])(\w+)\s*(?:\*|\+|-)?=(?!=)/g)) assert.ok(['col', 'd', 'sc', 'q', 'c1', 'c2', 'gSheen'].includes(name), `l’usure écrit ${name}`); assert.equal(shader.split('uWear').length - block.split('uWear').length, shader.replace(block, '').split('uWear').length - 1);
  for (const f of ['outfit', 'body', 'wardrobe']) { let text = ''; try { text = read(`../src/render/pilots/${f}.js`); } catch { continue; } assert.doesNotMatch(text, /uWear|\.damage\b|wear\.value/, f); }
  const code = read('../src/game/soil.js').replace(/\/\/.*$/gm, ''); assert.doesNotMatch(code, /level|costume|outfit|dress|visible/); assert.match(read('../src/ui/look.js'), /pilot\.wear\(options\.wear \? undefined : 0\)/, 'le réglage la coupe');
});

// --- 8. Gouttes et givre ---
test('gouttes et givre : un réglage à part, dans les deux langues, sans effet sur la pluie', () => {
  assert.equal(defaults().lens, true); assert.ok(PAGES.motion.some(f => f.k === 'lens' && f.kind === 'flag')); assert.equal(restore({ lens: false }, defaults()).lens, false); assert.equal(restore({}, defaults()).lens, true); both(l => assert.match(t('set.lens'), l === 'fr' ? /Gouttes et givre/ : /Drops and frost/)); assert.equal(assisted({ ...defaults(), lens: false }), false);
});

// --- 9. Boss à plusieurs ---
const duel = (more = {}) => { const s = start(more); s.startDay(); s.queue = []; s.foes = []; s.startBoss('B001'); return s; }, second = { hero: 'Raven', weapon: 'W009', platform: 'T001' };
test('boss à plusieurs : une cible de plus par équipière, annoncée dix secondes', () => {
  for (const [more, n] of [[{ mode: 'MODE011', second }, 1], [{ mode: 'MODE011', crew: 3 }, 2], [{ mode: 'MODE011', crew: 4 }, 3]]) { const s = duel(more); for (let i = 0; i < 60 * (DUTY.first + 0.5); i++) { s.pilot.hp = s.pilot.max; for (const w of s.wings) w.aim = null; if (s.foes.some(f => f.duty)) break; s.step(STEP, { input2: {} }); } const list = s.foes.filter(f => f.duty); assert.equal(list.length, n); assert.equal(new Set(list.map(f => f.goal)).size, n, 'un générateur chacune'); assert.equal(s.telegraphs.filter(x => x.goal && x.owner !== s.boss.uid && x.seconds >= DUTY.warn).length, n); }
});
test('boss à plusieurs : abattue à temps, la cible ne frappe pas ; sinon elle frappe et disparaît', () => {
  for (const kill of [true, false]) { const s = duel({ mode: 'MODE011', second }), wait = () => s.foes.find(f => f.duty); for (let i = 0; i < 900 && !wait(); i++) s.step(STEP, { input2: {} }); const f = wait(), g = s.gens.find(o => o.uid === f.goal); if (kill) s.hurt(f, 1e6, { source: 'test' }); let hit = false; const was = s.hurtGen; s.hurtGen = function (o, v, from) { if (o === g && v === DUTY.harm) hit = true; return was.call(this, o, v, from); }; for (let i = 0; i < 60 * (DUTY.warn + 0.5); i++) { s.pilot.hp = s.pilot.max; s.gens.forEach(o => { o.hp = o.max; }); s.boss.hp = Math.max(s.boss.hp, 20000); s.step(STEP, { input2: {} }); } assert.equal(hit, !kill); assert.ok(!s.foes.includes(f)); }
});
test('boss à plusieurs : rien en solo, même partie à graine égale, table nette à la fin', () => {
  const solo = duel(); for (let i = 0; i < 60 * 12; i++) { solo.pilot.hp = solo.pilot.max; solo.step(STEP, {}); } assert.equal(solo.boss.errands, undefined); assert.equal(duties(solo), 0);
  const run = () => { const s = duel({ mode: 'MODE011', second }); for (let i = 0; i < 60 * 30; i++) { s.pilot.hp = s.pilot.max; s.second.own.pilot.hp = 100; s.step(STEP, { input2: {} }); } return s; }, a = run(), b = run(); assert.equal(digest(a), digest(b)); endDuties(a, a.boss); assert.ok(!a.foes.some(f => f.duty)); assert.ok(!a.telegraphs.some(x => String(x.owner).endsWith('-duo')));
});
test('boss à plusieurs : abattre l’appendice blesse le boss, le laisser frapper ne lui coûte rien', () => {
  for (const id of ['B001', 'B017']) for (const kill of [true, false]) { const s = start({ mode: 'MODE011', second }); s.startDay(); s.queue = []; s.foes = []; s.startBoss(id); const wait = () => s.foes.find(f => f.duty); for (let i = 0; i < 900 && !wait(); i++) { s.pilot.hp = s.pilot.max; s.step(STEP, { input2: {} }); } const f = wait(), was = s.boss.hp; if (kill) s.hurt(f, 1e6, { source: 'test' }); else for (let i = 0; i < 60 * (DUTY.warn + 0.5); i++) { s.pilot.hp = s.pilot.max; s.second.own.pilot.hp = 100; s.gens.forEach(o => { o.hp = o.max; }); s.step(STEP, { input2: {} }); } const lost = (was - s.boss.hp) / s.boss.max; if (kill) assert.ok(lost > 0.001 && lost < 0.01, `${id} ${lost}`); else assert.ok(lost <= 0, `${id} ${lost}`); }
});
test('partie à deux d’avant les appendices : reprise au même point, sans eux ; une partie neuve les a', async () => {
  const old = { seed: 9, mode: 'MODE011', boss: 'B001', hero: 'Ashley', weapon: 'W001', second }, go = async config => { const g = new Siege(live(new Profile(), structuredClone(config))), j = new Journal(config); g.startDay(); j.act('startDay'); g.queue = []; g.foes = []; g.startBoss('B001'); for (let i = 0; i < 60 * 9; i++) g.step(STEP, { input2: {} }); return g.foes.filter(f => f.duty).length; };
  assert.equal(await go(old), 0); assert.equal(await go({ ...old, duties: RULE }), 1); assert.equal(prepare(new Profile(), { mode: 'MODE011', hero: 'Ashley', weapon: 'W001', second }).duties, RULE); assert.equal(prepare(new Profile(), { mode: 'MODE001', hero: 'Ashley', weapon: 'W001', duties: RULE }).duties, undefined);
  assert.equal(cleanConfig({ seed: 2, second: {} }).duties, undefined); assert.deepEqual(cleanConfig(cleanConfig({ seed: 2, second: {}, duties: RULE })), cleanConfig({ seed: 2, second: {}, duties: RULE })); assert.equal(cleanConfig({ duties: 'x' }).duties, undefined);
});
