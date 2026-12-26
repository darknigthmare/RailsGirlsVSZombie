// Atelier de tenue : écran, partage, rangement, couleurs vraies, et rien qui touche aux règles.
import test from 'node:test';
import assert from 'node:assert/strict';
import { bible } from '../src/sim/core.js';
import { Siege } from '../src/sim/siege.js';
import { digest } from '../src/net/digest.js';
import { cleanConfig } from '../src/net/config.js';
import { cleanLook } from '../src/net/look.js';
import { Profile, repair } from '../src/meta/profile.js';
import { SAVED, cleanSaved, fromCode, toCode } from '../src/meta/atelier.js';
import { HUES, hueOf, huesOf } from '../src/meta/hues.js';
import { costumeOf, suits } from '../src/meta/specials.js';
import { defaults } from '../src/ui/settings.js';
import { SCREENS } from '../src/ui/screens/index.js';
import { filtered, traits } from '../src/ui/screens/style.js';
import { choices, reason } from '../src/ui/screens/atelier.js';
import { ATELIER } from '../src/ui/text/atelier.js';
import { levelFor, lookOf, mature } from '../src/ui/look.js';
import { setLang, t } from '../src/ui/text.js';
import { h } from '../src/ui/dom.js';
import { SLOTS, FABRICS, kinds, idOf, open, piecesAt, swap, dye, composed, isComposed, adult, SOURCES } from '../src/render/pilots/compose.js';
import { LEGENDS } from '../src/data/legends.js';
import { provide } from '../src/ui/meta.js'; import * as catalog from '../src/meta/catalog.js'; import * as economy from '../src/meta/economy.js';
provide('catalog', catalog); provide('economy', economy); globalThis.innerWidth = 1280; globalThis.innerHeight = 720;

const W = SCREENS.wardrobe, mixed = () => idOf(swap(open('C002'), 'gants', 'C001').c), recipe = id => SOURCES[id].pieces.map(a => a.text).join(' + ');
function fake() { const ui = { app: { options: { ...defaults(), hero: 'Raven', level: 'Glamour' }, profile: new Profile(), sound: { play() {} }, scene3d(s) { ui.shown = s; }, dress() {} }, stack: [1, 2], toast() {}, draw() { ui.html = W.view(ui, ui.p).raw; } }; ui.p = { hero: 'Raven', tab: 'atelier' }; ui.now = W; W.enter(ui, ui.p); ui.do = (act, arg) => W.on[act](ui, arg, null, ui.p); ui.draw(); return ui; }

test('atelier : 24 emplacements, une pièce changée, aperçu en direct, retour en un geste, annulation', () => {
  const ui = fake(), d = ui.app.profile.data; assert.equal((ui.html.match(/data-act="slot"/g) ?? []).length, 24); ui.do('slot', 'gants'); const o = choices(ui, open('C002'), 'gants').find(x => !x.no); assert.ok(o); ui.do('piece', o.id); assert.ok(isComposed(ui.p.look.costume)); assert.equal(ui.shown.list[0].look.costume, ui.p.look.costume);
  ui.do('cloth', 'satin'); assert.equal(open(ui.p.look.costume).mats.gants, 'satin'); ui.do('unpick'); assert.equal(open(ui.p.look.costume).mats.gants, undefined); ui.p.look.colors = { primary: '#336699' }; const id = ui.p.look.costume; ui.do('take'); assert.equal(d.heroes.Raven.costume, id); assert.equal(lookOf(ui.app, 'Raven').costume, id); ui.p.label = 'Essai'; ui.do('keep'); assert.deepEqual(d.wardrobe.saved.at(-1), { hero: 'Raven', costume: id, hair: null, colors: { primary: '#336699' }, name: 'Essai' });
  assert.ok(filtered(ui, ui.p).some(c => c.composed)); ui.do('origin'); assert.equal(ui.p.look.costume, 'C002'); assert.equal(ui.p.look.colors, null); ui.do('load', 0); assert.equal(ui.p.look.costume, id); repair(d); assert.equal(d.heroes.Raven.costume, id); assert.equal(d.wardrobe.saved.length, 1);
});
test('atelier : seules les pièces des tenues possédées sont proposées ; un refus dit pourquoi et ne change rien', () => {
  const ui = fake(), p = ui.app.profile; for (const s of SLOTS) for (const o of choices(ui, open('C002'), s)) assert.ok(p.has('costumes', o.id), o.id); for (const id of Object.keys(bible.costumes)) p.unlock('costumes', id); let refused = 0;
  for (const lang of ['fr', 'en']) { setLang(lang); for (const s of SLOTS) { ui.do('slot', s); const no = choices(ui, open(ui.p.look.costume), s).find(o => o.no); if (!no) continue; const was = ui.p.look.costume; ui.do('piece', no.id); assert.equal(ui.p.look.costume, was); const said = reason(no.no); assert.doesNotMatch(said, /\{|undefined|piece\.|zone\.|atelier\./); assert.ok(ui.html.includes(h`${said}`.raw), said); refused++; } } setLang('fr'); assert.ok(refused > 10);
  ui.p.look.costume = 'C302'; ui.do('slot', ''); assert.ok(ui.html.includes(h`${t('atelier.legend')}`.raw));
});
test('atelier : une tenue composée ne se porte qu’avec toutes ses tenues ; la sauvegarde écarte les fausses', () => {
  const p = new Profile(), own = mixed(), far = idOf(swap(open('C002'), 'gants', 'C020').c); assert.ok(p.has('costumes', own)); assert.ok(!p.has('costumes', far)); p.data.heroes.Raven.costume = far; repair(p.data); assert.equal(p.data.heroes.Raven.costume, null); p.unlock('costumes', 'C020'); assert.ok(p.has('costumes', far));
  assert.equal(cleanSaved([null, 4, { hero: 'Raven', costume: 'T1.faux' }, { hero: 'Personne', costume: 'C001' }, { hero: 'Raven', costume: 'C301' }, { hero: 'Raven', costume: own, colors: { primary: 'rouge', glow: '#ABCDEF', x: '#000000' }, hair: 'HA999', evil: 1 }]).length, 1); assert.deepEqual(cleanSaved([{ hero: 'Raven', costume: own, colors: { glow: '#ABCDEF' } }])[0], { hero: 'Raven', costume: own, hair: null, colors: { glow: '#abcdef' } }); assert.equal(cleanSaved(Array(50).fill({ hero: 'Raven', costume: 'C001' })).length, SAVED);
});
test('code court : aller et retour, un caractère changé est refusé', () => {
  const full = dye(swap(swap(open('C002'), 'gants', 'C001').c, 'jambes', 'C009').c, 'gants', 'satin').c; for (const [id, colors] of [['C001', null], ['C300', { glow: '#010203' }], [mixed(), null], [idOf(full), { primary: '#ffffff', metal: '#000000' }]]) { const code = toCode(id, colors); assert.match(code, /^DT1\.[\w-]+$/); assert.ok(code.length < 90); assert.deepEqual(fromCode(` ${code} `), { id, colors }); for (let i = 4; i < code.length; i++) { const x = code.slice(0, i) + (code[i] === 'A' ? 'B' : 'A') + code.slice(i + 1); assert.ok(fromCode(x).why, x); } }
  assert.equal(fromCode('DS1.abc').why, 'other'); assert.equal(fromCode('DT2.abc').why, 'newer'); for (const v of [null, '', 'DT1.', 'DT1.AAAAAAAAAAAAAA', 'DT1.' + 'A'.repeat(900)]) assert.ok(fromCode(v).why);
});
test('niveau et contenu adulte : l’étoffe qui habille décide, et l’option coupée la couvre', () => {
  const off = { level: 'Glamour', adult: false }, on = { level: 'Ecchi', adult: true }; let seen = 0; for (const from of Object.keys(SOURCES).filter(adult)) for (const s of ['haut', 'jupe', 'gants']) { if (!piecesAt(from, s).length) continue; const r = swap(open('C002'), s, from), id = idOf(r.c); if (r.no || !isComposed(id)) continue; assert.equal(mature(id), s !== 'gants' || composed(id).adult, id); assert.equal(levelFor(off, id), mature(id) ? 'Tactical' : 'Glamour'); assert.equal(levelFor(on, id), 'Ecchi'); seen++; } assert.ok(seen > 20); assert.equal(mature('T1.faux'), true); assert.equal(levelFor(off, 'T1.faux'), 'Tactical');
});
test('aucun effet : même partie au coup près, avec ou sans tenue, à deux comme seule', () => {
  const play = wear => { const g = new Siege({ seed: 11, hero: 'Raven', ...(wear && { wear }) }); g.config.wear = undefined; delete g.config.wear; for (let i = 0; i < 900; i++) { g.step?.(1 / 60, { fire: i % 3 === 0, aim: { o: { x: 0, y: 1.6, z: 0 }, d: { x: 0, y: -0.02, z: -1 } } }); g.events && (g.events.length = 0); } return digest(g); }, id = mixed(); assert.equal(play(null), play({ costume: id, hair: null, colors: null }));
  const said = { hero: 'Raven', costume: id, hair: null, colors: { primary: '#ff0000' }, form: null, paints: {} }; assert.equal(cleanLook(said, 'Raven').costume, id); assert.equal(cleanLook({ ...said, level: 'Ecchi' }, 'Raven'), null); assert.equal(cleanLook({ ...said, hero: 'Ashley', costume: 'C302' }, 'Ashley'), null, 'la Legends d’une autre est écartée'); assert.equal(cleanLook({ ...said, costume: 'T1.faux' }, 'Raven'), null);
  const c = cleanConfig({ seed: 3, hero: 'Raven', wear: said, second: { hero: 'Ashley', wear: said } }); assert.equal(c.wear, undefined, 'la configuration ne porte pas la tenue'); assert.equal(c.second.wear, undefined); assert.deepEqual(cleanConfig(c), c);
});
test('couleurs vraies : le filtre lit les teintes et les pièces, Legends et tenues composées comprises', () => {
  for (const [c, k] of [[0xd02030, 'red'], [0xf08cb4, 'rose'], [0x2050c0, 'blue'], [0x2f7a3a, 'green'], [0x15151a, 'black'], [0xf4f0ea, 'white'], [0x8b909c, 'steel'], [0x6a4428, 'brown'], [0xf08a20, 'orange'], [0xe0b040, 'gold'], [0x6a30b0, 'violet']]) assert.equal(hueOf(c), k, c.toString(16));
  const ui = fake(), by = hue => filtered(ui, { hero: 'Raven', f: { hue } }).map(c => c.id); for (const k of HUES) assert.ok(by(k).length > 0, k); for (const id of Object.keys(SOURCES)) { const v = traits(id); assert.ok(v.hues.length && v.hues.every(x => HUES.includes(x)) && v.matters.every(m => FABRICS.includes(m)), id); }
  assert.ok(by('black').includes('C302')); assert.ok(by('black').includes('C002')); assert.ok(!by('rose').includes('C002')); assert.ok(traits('C131').hues.includes('rose')); for (const l of Object.values(LEGENDS)) assert.ok(huesOf(l.recipe, l.colors).length, l.id);
  // Le nom ne compte plus : mêmes pièces repeintes, autre couleur.
  assert.ok(huesOf(recipe('C002'), SOURCES.C002.colors, { primary: '#2050c0', secondary: '#2050c0' }).includes('blue')); const id = mixed(); ui.app.profile.data.wardrobe = { fav: [], saved: [{ hero: 'Raven', costume: id, hair: null, colors: { primary: '#2050c0', secondary: '#2050c0' } }] }; assert.ok(by('blue').includes(id)); ui.app.profile.data.wardrobe.saved[0].colors = null; assert.ok(!by('blue').includes(id)); assert.ok(by('black').includes(id));
});
test('textes : chaque emplacement et chaque pièce a son nom, en français et en anglais', () => { for (const k of [...SLOTS.map(s => 'part.' + s), ...kinds.map(s => 'piece.' + s)]) { const v = ATELIER[k]; assert.ok(v?.length === 2 && v.every(s => s.length > 1), k); } for (const [k, v] of Object.entries(ATELIER)) assert.deepEqual(v[0].match(/\{\w+\}/g) ?? [], v[1].match(/\{\w+\}/g) ?? [], k); assert.ok(suits('Mei', mixed())); assert.equal(costumeOf(mixed()).name, 'Dark Soldier'); });
