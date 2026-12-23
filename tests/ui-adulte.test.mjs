import test from 'node:test';
import assert from 'node:assert/strict';
import { bible } from '../src/sim/core.js';
import { levelFor, levelsFor, mature, lookOf, wear, MATURE, MATURE_ONLY } from '../src/ui/look.js';
import { defaults, restore, adultOn, adultOff, LEVELS, OPEN_LEVELS } from '../src/ui/settings.js';

const off = level => ({ ...defaults(), level }), on = level => ({ ...defaults(), level, adult: true, adultAsked: true }), ids = Object.keys(bible.costumes);

test('contenu adulte : les 300 tenues, à chaque niveau, réglage coupé puis actif', () => {
  assert.equal(ids.length, 300); let n = 0;
  for (const id of ids) {
    const is = MATURE.includes(bible.costumes[id].collection) || MATURE_ONLY.includes(id); assert.equal(mature(id), is, id); n += is;
    for (const l of LEVELS) { const v = levelFor(off(l), id); assert.ok(OPEN_LEVELS.includes(v), `${id} ${l} → ${v}`); if (is) assert.equal(v, 'Tactical', id); else assert.equal(v, l === 'Tactical' ? 'Tactical' : 'Glamour', id); assert.equal(levelFor(on(l), id), l, id); }
  }
  assert.equal(n, 80 + MATURE_ONLY.length); assert.equal(new Set(MATURE_ONLY).size, MATURE_ONLY.length); for (const id of MATURE_ONLY) assert.ok(bible.costumes[id] && !MATURE.includes(bible.costumes[id].collection), `${id} : déjà couvert par sa collection`); for (const c of MATURE) assert.ok(Object.values(bible.collections).some(x => x.name === c), c);
});

test('contenu adulte : coupé par défaut, une valeur douteuse ne l’ouvre jamais', () => {
  assert.equal(defaults().adult, false); for (const adult of [1, 'true', {}, null, undefined]) { assert.equal(levelFor({ ...off('Ecchi'), adult }, 'C131'), 'Tactical'); assert.deepEqual(levelsFor({ adult }), OPEN_LEVELS); }
  assert.equal(levelFor(null, 'C001'), 'Tactical'); assert.equal(levelFor({ level: 'nu', adult: true }, 'C131'), 'Tactical'); assert.deepEqual(levelsFor(on('Glamour')), LEVELS);
});

test('contenu adulte : une ancienne sauvegarde réglée sur Ecchi retombe à Glamour, et ne s’ouvre qu’après confirmation', () => {
  for (const extra of [{}, { adult: true }, { adult: 1, adultAsked: 1 }, { adult: 'true', adultAsked: true }]) { const o = restore({ seen: true, level: 'Ecchi', ...extra }, defaults()); assert.equal(o.adult, false); assert.equal(o.level, 'Glamour'); assert.equal(o.heldLevel, 'Ecchi'); }
  const o = restore({ level: 'Ecchi accentué' }, defaults()), yes = { ...o, ...adultOn(o) }; assert.equal(yes.level, 'Ecchi accentué'); assert.equal(levelFor(yes, 'C131'), 'Ecchi accentué');
  const kept = restore(JSON.parse(JSON.stringify(yes)), defaults()); assert.equal(kept.adult, true); assert.equal(kept.level, 'Ecchi accentué');
  const cut = { ...kept, ...adultOff(kept) }; assert.equal(cut.level, 'Glamour'); assert.equal(levelFor(cut, 'C131'), 'Tactical'); assert.equal({ ...cut, ...adultOn(cut) }.level, 'Ecchi accentué');
});

test('contenu adulte : l’habillage et la fiche passent par levelFor, même si l’appelant demande plus', () => {
  const seen = [], pilot = { dress: (h, c, o) => seen.push(o.level) }, app = { options: off('Glamour'), profile: { data: { heroes: { Ashley: { costume: 'C161', level: 30 } } } } };
  assert.equal(lookOf(app, 'Ashley').level, 'Tactical'); wear(pilot, 'Ashley', { costume: 'C161', level: 'Ecchi' }, app.options); wear(pilot, 'Ashley', { costume: 'C001', level: 'Ecchi' }, app.options); wear(pilot, 'Ashley', { costume: 'C161', level: 'Tactical' }, on('Ecchi')); assert.deepEqual(seen, ['Tactical', 'Glamour', 'Ecchi']);
});

// Une interface réduite à ce que les écrans appellent, pour jouer les vrais boutons sans navigateur.
import { SCREENS } from '../src/ui/screens/index.js';
import { Profile } from '../src/meta/profile.js';
import * as economy from '../src/meta/economy.js';
import * as catalog from '../src/meta/catalog.js';
import { provide } from '../src/ui/meta.js';
import { PAGES } from '../src/ui/settings.js';
provide('economy', economy); provide('catalog', catalog);
function fake(o = {}) {
  const went = [], ui = { stack: [1, 2], went, app: { options: { ...defaults(), ...o }, profile: new Profile(), option(k, v) { this.options[k] = v; }, imageNow: () => ({ w: 1, h: 1, fps: 60 }), sound: { play() {} } }, toast() {}, draw() {}, pop() { went.push('pop'); }, title() { went.push('title'); }, go(id, p) { went.push([id, p?.from]); } };
  ui.html = (id, p = {}) => { SCREENS[id].enter?.(ui, p); return SCREENS[id].view(ui, p).raw; }; return ui;
}

test('contenu adulte : la page exige la case des 18 ans, l’interrupteur coupe sans rien demander', () => {
  const ui = fake({ level: 'Glamour' }), o = ui.app.options, p = { from: 'options' }, on = SCREENS.adult.on, content = SCREENS.options.on;
  content.input(ui, 'adult', true, null, {}); assert.equal(o.adult, false); assert.deepEqual(ui.went.pop(), ['adult', 'options']);
  assert.match(ui.html('adult', p), /data-act="open"[^>]*disabled/); on.open(ui, null, null, p); assert.equal(o.adult, false, 'sans la case, rien ne s’ouvre');
  on.input(ui, 'sure', true, null, p); assert.doesNotMatch(SCREENS.adult.view(ui, p).raw, /data-act="open"[^>]*disabled/); on.open(ui, null, null, p); assert.equal(o.adult, true); assert.equal(ui.went.pop(), 'pop');
  o.level = 'Ecchi'; content.input(ui, 'adult', false, null, {}); assert.equal(o.adult, false); assert.equal(o.level, 'Glamour'); assert.equal(ui.went.length, 0);
});

test('contenu adulte : les écrans ne proposent que les niveaux ouverts, et disent quand une tenue est couverte', () => {
  const ui = fake(), page = () => SCREENS.options.view(ui, { tab: 'content' }).raw, style = () => ui.html('wardrobe', { tab: 'level' }), dress = () => ui.html('wardrobe', { tab: 'costume', look: { costume: 'C161' } });
  for (const s of [page(), style(), ui.html('first')]) { assert.match(s, /Glamour/); assert.doesNotMatch(s, /Ecchi/); } assert.equal((dress().match(/class="cover"/g) ?? []).length, 80 + MATURE_ONLY.length); assert.match(ui.html('market', { shop: 'rose', n: 999 }), /class="cover"/);
  Object.assign(ui.app.options, adultOn(ui.app.options)); for (const s of [page(), style()]) assert.match(s, /Ecchi accentué/); assert.doesNotMatch(dress(), /class="cover"/); assert.ok(PAGES.content.findIndex(f => f.k === 'adult') < PAGES.content.findIndex(f => f.k === 'level'));
});

test('contenu adulte : la question ne vient qu’une fois, et « continuer sans » y répond', () => {
  const ui = fake(); ui.app.save = () => {}; SCREENS.first.on.start(ui); assert.deepEqual(ui.went.pop(), ['adult', 'first']); SCREENS.adult.on.keep(ui, null, null, { from: 'first' }); assert.equal(ui.went.pop(), 'title'); assert.equal(ui.app.options.adult, false);
  SCREENS.first.on.start(ui); assert.equal(ui.went.pop(), 'title'); const old = fake({ level: 'Glamour', heldLevel: 'Ecchi' }); assert.match(old.html('title'), /data-act="hush"/); SCREENS.title.on.hush(old); assert.doesNotMatch(old.html('title'), /data-act="hush"/);
});

test('Elysium habille aussi ses pilotes par levelFor, jamais par le niveau d’expérience', async () => {
  const { readFileSync } = await import('node:fs'); for (const f of ['scene', 'services']) { const s = readFileSync(new URL(`../src/ui/elysium/${f}.js`, import.meta.url), 'utf8'), calls = s.split('\n').filter(l => /\b[ps]\.dress\(/.test(l)); assert.ok(calls.length, f); for (const l of calls) assert.match(l, /level: levelFor\((this|h)\.app\.options, /, f); }
});

// Lit une recette : quelles pièces couvrent vraiment le torse et les jambes ? Un soutif « cache » ou une culotte « dessous » sont la sous-couche, pas la tenue.
const TORSO = ['veste', 'manteau', 'combi', 'gilet', 'kimono', 'chemise', 'sous', 'peignoir', 'plastron', 'corset', 'robe'], LEGS = ['pantalon', 'jupe', 'short', 'leggings', 'combi', 'manteau', 'kimono', 'sous', 'peignoir', 'robe', 'tablier'];
const cut = pieces => {
  const has = list => pieces.some(a => list.includes(a.name)), top = pieces.find(a => a.name === 'top'), bandeau = !!top && top.f.has('court') && top.k.low >= 1.1, body = has(['body']);
  const torso = has(TORSO) || body || (!!top && !bandeau), legs = has(LEGS); return !legs ? 'body ou maillot' : !torso ? 'bandeau et bas court' : null;
};
test('contenu adulte : au niveau Glamour, toute coupe body, maillot ou bandeau est dans une collection ou dans la liste', async () => {
  const { piecesOf } = await import('../src/render/pilots/outfit.js'); const wrong = [], idle = [];
  for (const id of ids) { const c = cut(piecesOf(id, 1, 'Ashley')); if (c && !mature(id)) wrong.push(`${id} ${bible.costumes[id].name} : ${c}`); if (!c && MATURE_ONLY.includes(id)) idle.push(id); }
  assert.deepEqual(wrong, [], 'à ajouter à MATURE_ONLY dans src/ui/look.js'); assert.deepEqual(idle, [], 'à retirer de MATURE_ONLY : la coupe couvre désormais');
});
test('contenu adulte : option coupée, chaque tenue concernée couvre torse et jambes', async () => {
  const { piecesOf } = await import('../src/render/pilots/outfit.js'); for (const id of ids.filter(mature)) { const n = piecesOf(id, 0, 'Ashley').map(a => a.name); assert.ok(n.includes('sous') || n.includes('combi'), id); }
});
