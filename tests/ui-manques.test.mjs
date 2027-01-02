// Troisième vague : cartes illustrées, chantier, comparateur, défaites annoncées, visages du studio.
import test from 'node:test';
import assert from 'node:assert/strict';
import { bible } from '../src/sim/core.js';
import { Siege, STEP } from '../src/sim/siege.js';
import { footprint, placement, GENERATORS } from '../src/sim/generators.js';
import { COMMANDS } from '../src/ui/commands.js';
import { Journal, replay } from '../src/ui/journal.js';
import { FAMILIES, art, emblem, hue, pathOf } from '../src/ui/cardart.js';
import { brewing, deck, owned } from '../src/ui/screens/deck.js';
import { shop } from '../src/ui/screens/evening.js';
import { expressions, poses } from '../src/ui/look.js';
import { GRAVE, grave } from '../src/ui/faces.js';
import { studioName } from '../src/ui/text/en/studio.js';
import { Hud } from '../src/ui/hud.js';
import { onBeat } from '../src/sim/cards/tools.js';
import { spread } from '../src/ui/spread.js';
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

test('Poser, tourner, valider : le quart de tour couche une emprise 3×2 et se rejoue à l’identique', async () => {
  for (const id of Object.keys(GENERATORS)) { const [w, d] = footprint(id); assert.deepEqual(footprint(id, 1), [d, w], id); assert.deepEqual(footprint(id, 2), [w, d], id); }
  const make = c => { const s = new Siege(c); s.credits = 9999; return s; }, config = { seed: 5, map: 'M001' }, s = make(config), j = new Journal(config), act = (...a) => { const ok = COMMANDS.buildTurned(s, ...a); if (ok) j.act('buildTurned', ...a); return ok; };
  assert.equal(act('GEN04', 5, 1), true); assert.equal(s.gens.at(-1).yaw, Math.PI / 2); assert.equal(act('GEN02', 6, 1), true); assert.equal(s.gens.at(-1).yaw, Math.PI / 2, 'une emprise 3×2 tourne aussi'); assert.equal(act('GEN01', 5, 0), false, 'emplacement tenu');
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

test('Un emplacement refusé garde sa taille, se marque à part et dit pourquoi', () => {
  const g = evening(), why = 'Pas assez de place à côté', free = g.freeSlots()[0]; g.map = { ...g.map, slots: g.map.slots.map((s, i) => (i === free ? { ...s, x: g.map.slots[0].x + 0.1, z: g.map.slots[0].z } : s)) }; assert.equal(placement(g, 'GEN01', free).reason, why);
  const text = shop.view({ app: { game: g, options: defaults() }, stack: [1] }, { id: 'GEN01', at: free }).raw; assert.match(text, /slot free barred/); assert.match(text, new RegExp(why)); assert.match(text, /ghostgen no/); assert.match(text, /data-act="raise"[^>]*disabled/);
});

test('Vos cartes : rangs, fusions entamées et équipement de la partie', () => {
  const s = evening(); for (const id of ['U052', 'U052', 'U053']) s.addCard(id); assert.equal(owned(s).length, 2); const [f] = brewing(s); assert.equal(f.name, 'Firestorm'); assert.equal(f.ready, false); assert.deepEqual(f.needs.map(n => [n.rank, n.ranks]), [[2, 2], [1, 2]]);
  s.addCard('U053'); assert.equal(brewing(s)[0].ready, true); const text = deck.view({ app: { game: s }, stack: [1, 2] }).raw; assert.match(text, /Wildfire/); assert.match(text, /M60 Classic/); assert.doesNotMatch(text, /undefined/);
});

test('Les deux leçons du soir : réparer, puis construire, chacune jusqu’au geste', () => {
  assert.ok(['repair', 'build'].every(k => LESSONS.includes(k))); const g = evening(), o = defaults(), ui = { app: { game: g, options: o } }, say = () => shop.lesson(ui, g)?.raw ?? '';
  g.gens[0].hp = 40; g.credits = 500; assert.match(say(), /Tout réparer/); o.learned.repair = 1; assert.match(say(), /n’atteindra pas/); o.learned.build = 1; assert.match(say(), /bus/); g.day = 3; assert.equal(say(), ''); o.learned = {}; o.hints = false; assert.equal(say(), '');
});

test('Une défaite s’annonce avant d’arriver, une seule fois par jour', () => {
  const said = [], hud = Object.assign(Object.create(Hud.prototype), { say: (a, b) => said.push([a, b]), alert: a => said.push(['alerte', a.kind]) }), s = new Siege({ seed: 1, map: 'M001' }); s.startDay();
  hud.stakes(s); assert.equal(said.length, 0); s.gens.slice(1).forEach(g => { g.hp = 0; }); hud.stakes(s); hud.stakes(s); assert.equal(said.length, 2); assert.match(said[0][0], /Dernier générateur/);
  const last = new Siege({ seed: 1, map: 'M001' }); last.day = last.lastDay - 1; last.phase = 'shop'; last.startDay(); last.charge = 95; said.length = 0; last.dayTime = 4; hud.stakes(last); hud.stakes(last); assert.equal(said.length, 1); assert.match(said[0][0], /il manque 5 %/); assert.match(said[0][1], /en donnera 7,5 %/);
  last.charge = 60; hud.stake = null; said.length = 0; hud.stakes(last); assert.match(said[0][1], /se refermer/);
});

test('Au studio : chaque visage et chaque pose ont un nom anglais, les visages graves couvrent la tenue, la défaite n’est pas une pose', () => {
  const all = expressions(); assert.ok(all.length >= 24); assert.ok(poses().length >= 170); assert.ok(!poses().some(p => p.name === 'Défaite')); for (const x of [...all, ...poses()]) assert.ok(studioName(x.name), x.name);
  for (const n of GRAVE) assert.ok(studioName(n), n); assert.ok(grave('Douleur') && !grave('Sourire'));
});

test('L’illustration des cartes est un réglage à part, en symboles au départ', () => { const base = defaults(); assert.equal(base.cardArt, 'symbols'); assert.equal(restore({ cardArt: 'pilot' }, base).cardArt, 'pilot'); assert.equal(restore({ cardArt: 'nue' }, base).cardArt, 'symbols'); });

test('Les étiquettes d’alerte ne recouvrent ni un message ni une autre étiquette ; un danger reste toujours visible', () => {
  const hit = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y, box = { top: 80, bottom: 460 }, hint = { x: 350, y: 370, w: 260, h: 40 };
  const list = [{ x: 411, y: 373, w: 95, h: 32 }, { x: 183, y: 378, w: 180, h: 48, danger: true }, { x: 430, y: 380, w: 90, h: 32 }], got = spread(list, [hint], box), seen = list.map((l, i) => ({ ...l, y: got[i] })).filter(l => l.y !== null);
  assert.ok(got[1] !== null); for (const a of seen) { assert.ok(!hit(a, hint)); for (const b of seen) if (a !== b) assert.ok(!hit(a, b)); }
  assert.deepEqual(spread([{ x: 10, y: 200, w: 90, h: 32 }], [hint], box), [200], 'sans obstacle, rien ne bouge');
  const wall = { x: 0, y: 80, w: 900, h: 380 }; assert.deepEqual(spread([{ x: 10, y: 200, w: 90, h: 32 }, { x: 300, y: 200, w: 90, h: 32, danger: true }], [wall], box), [null, 200], 'sans place : cachée, sauf un danger');
});

test('Le repère du tempo dit « sur le temps » exactement quand la règle de Luna l’accepte, et seulement pour qui en a besoin', () => {
  const node = () => ({ at: {}, setAttribute(k, v) { this.at[k] = v; }, removeAttribute(k) { delete this.at[k]; }, hasAttribute(k) { return k in this.at; } }), n = { ...node(), children: [node(), node(), node(), node()], on: null, classList: { toggle: (k, v) => { n.on = v; } } }; n.at = { hidden: '' };
  const hud = Object.assign(Object.create(Hud.prototype), { el: { 'x-tempo': n } }), s = new Siege({ seed: 1, map: 'M001', hero: 'Luna' }); s.startDay(); s.groove = 0.5;
  for (let i = 0; i < 200; i++) { s.time = i * 0.0137; hud.tempo(s); assert.equal(n.on, onBeat(s), `à ${s.time} s`); } assert.ok(!('hidden' in n.at)); assert.equal(n.children[2].at.d, 'M-15.0-38H15.0');
  hud.tempo(new Siege({ seed: 1, map: 'M001', hero: 'Ashley' })); assert.ok('hidden' in n.at);
});

test('Modules de tourelle : la valeur actuelle puis la suivante, et les balles seulement si leur nombre change', async () => {
  const { moduleGain } = await import('../src/ui/screens/evening.js'), { shotsToKill } = await import('../src/sim/cards.js'), s = new Siege({ seed: 1, map: 'M001' }), random = s.combatRandom; let same = 0, less = 0;
  for (let n = 0; n < 6; n++) { s.modules.power = n; const a = shotsToKill(s), l = moduleGain(s, 'power'); assert.equal(s.modules.power, n); s.modules.power++; const b = shotsToKill(s); assert.match(l[0], /^Dégâts par tir\s: [\d,]+\s→\s[\d,]+$/); if (a === b) { same++; assert.equal(l.length, 1); } else { less++; assert.ok(l[1].replace(/\s/g, ' ').endsWith(`${a} → ${b}`)); } }
  assert.ok(same && less); assert.deepEqual(moduleGain(s, 'cooling').map(l => l.replace(/\s/g, ' ')), ['Chaleur évacuée par seconde : 18 → 20,7']); assert.equal(s.combatRandom, random);
});

test('La boutique des deux premiers soirs dit ce que la carte offre, dans les deux langues (D295)', () => {
  for (let i = 1; i <= 20; i++) for (const scale of [undefined, 'grand']) {
    const map = 'M' + String(i).padStart(3, '0'), g = new Siege({ map, seed: 3, ...(scale && { scale }) }), o = defaults(), say = () => shop.lesson({ app: { game: g, options: o } }, g)?.raw ?? ''; o.learned = { repair: 1, build: 1 }; g.phase = 'shop'; g.day = 1;
    const fr = say(); assert.match(fr, /class="lesson"/); assert.doesNotMatch(fr, /ground\./, map); if (scale) assert.match(fr, /citernes/);
    setLang('en'); const en = say(); setLang('fr'); assert.notEqual(en, fr, map); g.day = 3; assert.equal(say(), ''); g.day = 1; o.hints = false; assert.equal(say(), '');
  }
});
