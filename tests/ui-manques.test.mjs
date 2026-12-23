// Troisième vague : cartes illustrées, chantier, comparateur, défaites annoncées, visages du studio, états du jeu.
import test from 'node:test';
import assert from 'node:assert/strict';
import { bible } from '../src/sim/core.js';
import { Siege, STEP } from '../src/sim/siege.js';
import { placement, GENERATORS } from '../src/sim/generators.js';
import { COMMANDS, turnStep } from '../src/ui/commands.js';
import { Journal, replay } from '../src/ui/journal.js';
import { FAMILIES, art, emblem, hue, pathOf } from '../src/ui/cardart.js';
import { brewing, deck, owned } from '../src/ui/screens/deck.js';
import { shop } from '../src/ui/screens/evening.js';
import { expressions, poses } from '../src/ui/look.js';
import { ENGLISH, GRAVE, grave } from '../src/ui/faces.js';
import { studioName } from '../src/ui/text/en/studio.js';
import { Hud } from '../src/ui/hud.js';
import { LESSONS } from '../src/ui/tutorial.js';
import { ARMORS } from '../src/sim/armors.js';
import { english, setLang } from '../src/ui/text.js';
import { defaults, restore } from '../src/ui/settings.js';

test('Chaque carte a son illustration, et aucune paire de symboles ne sert deux fois', () => {
  const seen = new Set(); for (const c of Object.values(bible.cards)) { const e = emblem(c.id); assert.equal(e?.length, 2, c.id); e.forEach(n => assert.ok(pathOf(n), `${c.id} : ${n}`)); seen.add(e.join()); assert.match(art(c).raw, /class="halo"/); assert.doesNotMatch(art(c).raw, /undefined|NaN/); }
  assert.equal(seen.size, 200); assert.deepEqual([...FAMILIES].sort(), [...new Set(Object.values(bible.cards).map(c => c.family))].sort());
  // Violet réservé à Genesis : aucune teinte de famille où le bleu et le rouge dominent ensemble le vert.
  for (const f of FAMILIES) { const [r, g, b] = [1, 3, 5].map(i => parseInt(hue(f).slice(i, i + 2), 16)); assert.ok(!(b > g + 40 && r > g + 40), `${f} : ${hue(f)}`); }
});

test('Poser, tourner, valider : le quart de tour ne change pas l’emprise et se rejoue à l’identique', async () => {
  for (const id of Object.keys(GENERATORS)) { const [w, d] = GENERATORS[id].cells.split('×'); assert.equal(turnStep(id), w === d ? 1 : 2, id); }
  const make = c => { const s = new Siege(c); s.credits = 9999; return s; }, config = { seed: 5, map: 'M001' }, s = make(config), j = new Journal(config), act = (...a) => { const ok = COMMANDS.buildTurned(s, ...a); if (ok) j.act('buildTurned', ...a); return ok; };
  assert.equal(act('GEN04', 5, 1), true); assert.equal(s.gens.at(-1).yaw, Math.PI / 2); assert.equal(act('GEN02', 6, 1), true); assert.equal(s.gens.at(-1).yaw, undefined, 'une emprise 3×2 refuse le quart de tour'); assert.equal(act('GEN01', 5, 0), false, 'emplacement tenu');
  const { game } = await replay(j.text(s), make, STEP, undefined, undefined, COMMANDS); assert.deepEqual(game.gens.map(g => [g.id, g.slot, g.yaw]), s.gens.map(g => [g.id, g.slot, g.yaw]));
  assert.equal(placement(s, 'GEN01', 5).reason, 'Emplacement occupé');
});

const evening = (level = 1) => { const s = new Siege({ seed: 3, map: 'M001', shopLevel: level }); s.startDay(); s.queue = []; s.waves = []; s.left = 0.01; for (let i = 0; i < 60 && s.phase === 'combat'; i++) s.step(STEP, {}); assert.equal(s.phase, 'shop'); s.credits = 9999; s.events.length = 0; return s; };
test('Le comparateur s’ouvre au niveau 8, avec toutes les lignes d’effet', () => {
  const ui = g => ({ app: { game: g, options: defaults() }, stack: [1] }), low = evening(1), high = evening(8);
  assert.doesNotMatch(shop.view(ui(low), {}).raw, /data-act="versus"/); assert.match(shop.view(ui(high), {}).raw, /data-act="versus"/);
  const text = shop.view(ui(high), { versus: true }).raw; for (const o of high.stalls) assert.ok(text.includes(`data-arg="${o.id}"`), o.name); assert.match(text, /<table class="compare versus">/);
});

test('En anglais, une protection à l’étal ne laisse passer aucun mot français', async () => {
  await english(); setLang('en'); try { const g = evening(8); let o; for (let i = 0; i < 80 && !(o = g.stalls.find(s => ARMORS[s.item])); i++) { g.credits = 9999; g.reroll(); } assert.ok(o, 'aucune protection tirée'); const text = shop.stall(g, o).raw; assert.match(text, /Resistance|resistance/); assert.doesNotMatch(text, /résistance|mobilité|tenue|énergie/); } finally { setLang('fr'); }
});

test('Vos cartes : rangs, fusions entamées et équipement de la partie', () => {
  const s = evening(); for (const id of ['U052', 'U052', 'U053']) s.addCard(id); assert.equal(owned(s).length, 2); const [f] = brewing(s); assert.equal(f.name, 'Firestorm'); assert.equal(f.ready, false); assert.deepEqual(f.needs.map(n => [n.rank, n.ranks]), [[2, 2], [1, 2]]);
  s.addCard('U053'); assert.equal(brewing(s)[0].ready, true); const text = deck.view({ app: { game: s }, stack: [1, 2] }).raw; assert.match(text, /Wildfire/); assert.match(text, /M60 Classic/); assert.doesNotMatch(text, /undefined/);
});

test('Les deux leçons du soir : réparer, puis construire, chacune jusqu’au geste', () => {
  assert.ok(['repair', 'build'].every(k => LESSONS.includes(k))); const g = evening(), o = defaults(), ui = { app: { game: g, options: o } }, say = () => shop.lesson(ui, g)?.raw ?? '';
  g.gens[0].hp = 40; g.credits = 500; assert.match(say(), /Tout réparer/); o.learned.repair = 1; assert.match(say(), /n’atteindra pas/); o.learned.build = 1; assert.equal(say(), ''); o.learned = {}; o.hints = false; assert.equal(say(), '');
});

test('Une défaite s’annonce avant d’arriver, une seule fois par jour', () => {
  const said = [], hud = Object.assign(Object.create(Hud.prototype), { say: (a, b) => said.push([a, b]), alert: a => said.push(['alerte', a.kind]) }), s = new Siege({ seed: 1, map: 'M001' }); s.startDay();
  hud.stakes(s); assert.equal(said.length, 0); s.gens.slice(1).forEach(g => { g.hp = 0; }); hud.stakes(s); hud.stakes(s); assert.equal(said.length, 2); assert.match(said[0][0], /Dernier générateur/);
  const last = new Siege({ seed: 1, map: 'M001' }); last.day = last.lastDay - 1; last.phase = 'shop'; last.startDay(); last.charge = 95; said.length = 0; last.dayTime = 4; hud.stakes(last); hud.stakes(last); assert.equal(said.length, 1); assert.match(said[0][0], /il manque 5 %/); assert.match(said[0][1], /en donnera 7,5 %/);
  last.charge = 60; hud.stake = null; said.length = 0; hud.stakes(last); assert.match(said[0][1], /se refermer/);
});

test('Soixante visages au studio, tous distincts et nommés en anglais ; la défaite n’est pas une pose de studio', () => {
  const all = expressions(); assert.equal(all.length, 60); assert.equal(new Set(all.map(({ id, name, nuance, ...x }) => JSON.stringify(x))).size, 60); assert.ok(poses().length >= 170); assert.ok(!poses().some(p => p.name === 'Défaite'));
  for (const x of [...all, ...poses()]) assert.ok(studioName(x.name) ?? ENGLISH[x.name], x.name); for (const n of GRAVE) assert.ok(all.some(x => x.name === n), n); assert.ok(grave('Douleur') && !grave('Sourire'));
  for (const x of all) for (const v of [x.o, x.m, x.b, x.x, x.g].flat()) assert.ok(Number.isFinite(v), x.name);
});

test('L’illustration des cartes est un réglage à part, en symboles au départ', () => { const base = defaults(); assert.equal(base.cardArt, 'symbols'); assert.equal(restore({ cardArt: 'pilot' }, base).cardArt, 'pilot'); assert.equal(restore({ cardArt: 'nue' }, base).cardArt, 'symbols'); });

// Page 14 : le graphe des états. Toute transition absente de cette liste est une erreur.
const GRAPH = { construction: ['combat'], combat: ['shop', 'defeat', 'victory'], shop: ['combat', 'judgment', 'defeat'], judgment: ['boss', 'defeat', 'victory'], boss: ['victory', 'defeat'], victory: [], defeat: [] };
test('Une partie ne passe que par les états prévus', () => {
  const run = (config, tune) => { const s = new Siege({ seed: 9, map: 'M001', ...config }), path = [s.phase], note = () => { if (s.phase !== path.at(-1)) { assert.ok(GRAPH[path.at(-1)]?.includes(s.phase), `${path.at(-1)} → ${s.phase}`); path.push(s.phase); } }; tune?.(s);
    for (let i = 0; i < 60 * 1500 && !['victory', 'defeat'].includes(s.phase); i++) { if (s.phase === 'construction' || s.phase === 'shop') { if (s.phase === 'shop' && s.canLaunch) s.launchJudgment(); else s.startDay(); } else s.step(STEP, {}); note(); s.events.length = 0; } return path; };
  assert.equal(run({}).at(-1), 'defeat'); const path = run({}, s => { s.charge = 99.9; for (const g of s.gens) g.hp = g.max = 1e7; }); assert.ok(path.includes('judgment') && path.includes('boss'), path.join()); assert.ok(['victory', 'defeat'].includes(path.at(-1)));
});
