// Vitrine : listes tirées des données, conditions et progression, filtres, nouveautés annoncées une fois, réparation du profil, et attente d'une pilote.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { bible } from '../src/sim/core.js';
import * as catalogue from '../src/meta/catalog.js';
import * as economy from '../src/meta/economy.js';
import { blank, repair, Profile } from '../src/meta/profile.js';
import { LEGENDS, LINES, SKINS, alternates, conditions, heroOfWeapon, news, suits, toTell } from '../src/meta/specials.js';
import { SCREENS } from '../src/ui/screens/index.js';
import { SHOW, TABS } from '../src/ui/screens/showcase.js';
import { filtered } from '../src/ui/screens/style.js';
import { Stage, frameGun } from '../src/ui/stage.js';
import { h } from '../src/ui/dom.js';
import { provide } from '../src/ui/meta.js';
import { defaults } from '../src/ui/settings.js';
import { setLang } from '../src/ui/text.js';

provide('catalog', catalogue); provide('economy', economy); globalThis.innerWidth ??= 1280; globalThis.innerHeight ??= 720;
function fake() {
  const app = { options: defaults(), profile: new Profile(), scenes: [], dress() {}, arm() { this.armed = true; }, choose(k, v) { this.options[k] = v; }, scene3d(w) { this.scenes.push(w); }, sound: { play() {} } }; app.profile.data = blank();
  const ui = { app, stack: [1, 2], toasts: [], draw() { this.html = this.now.view(this, this.p).raw; assert.doesNotMatch(this.html, /undefined|NaN|\[object/); }, toast(x) { this.toasts.push(x); }, go(id, p) { this.gone = [id, p]; } };
  ui.open = (id, p = {}) => { ui.now = SCREENS[id]; ui.p = p; ui.now.enter?.(ui, p); ui.draw(); return p; }; ui.act = (k, a) => ui.now.on[k](ui, a, null, ui.p); return ui;
}
const W = 'W108';

test('vitrine : quarante skins, vingt Legends, une par héroïne, et vingt armes alternatives', () => {
  assert.equal(LINES.skins().length, 40); assert.equal(LINES.legends().length, 20); assert.equal(new Set(LINES.legends().map(o => o.hero)).size, 20);
  assert.equal(alternates().length, 20); assert.equal(heroOfWeapon(bible.weapons[W]), 'Morgan'); assert.equal(LINES.weapons().length, 20); assert.ok(LINES.weapons().every(o => bible.weapons[o.base]));
});

test('vitrine : chaque onglet, chaque filtre et chaque fiche s’affichent dans les deux langues', () => {
  {
    const w = bible.weapons[W]; for (const lang of ['fr', 'en']) {
      setLang(lang); const ui = fake(); ui.open('showcase');
      for (const tab of TABS) { ui.act('tab', tab); for (const show of SHOW) ui.act('show', show); ui.act('show', 'all'); for (const o of LINES[tab]()) { ui.act('see', o.id); assert.ok(ui.html.includes(`data-arg="${o.id}" aria-pressed="true"`), o.id); } }
      ui.act('tab', 'weapons'); ui.act('see', w.id); assert.equal(ui.app.scenes.at(-1).weapon, w.id); ui.act('origin'); assert.equal(ui.app.scenes.at(-1).weapon, w.base);
    }
    setLang('fr');
  }
});

test('vitrine : un objet non gagné se voit mais ne se pose pas ; gagné, il se pose, et le profil le garde', () => {
  const ui = fake(), p = ui.app.profile; ui.open('showcase', { tab: 'skins' }); ui.act('see', 'SK07'); assert.equal(ui.app.scenes.at(-1).paint, 'SK07'); ui.act('wear', 'SK07'); assert.equal(p.data.weapons.W001.paint, null); assert.match(ui.html, /Terminer le chapitre 15/);
  assert.ok(p.unlock('skins', 'SK07')); ui.act('wear', 'SK07'); assert.equal(p.data.weapons.W001.paint, 'SK07'); assert.ok(ui.app.armed); assert.equal(repair(structuredClone(p.data)).weapons.W001.paint, 'SK07'); ui.act('wear', ''); assert.equal(p.data.weapons.W001.paint, null);
  ui.act('tab', 'legends'); ui.act('dress', 'C301'); assert.equal(p.data.heroes.Ashley.costume, null); p.unlock('legends', 'C301'); ui.act('dress', 'C301'); assert.equal(p.data.heroes.Ashley.costume, 'C301'); assert.equal(repair(structuredClone(p.data)).heroes.Ashley.costume, 'C301');
});

test('profil : une tenue Legends reste à son héroïne, et la vitrine se répare', () => {
  const d = blank(); d.legends = ['C301', 'C999']; d.heroes.Raven.costume = 'C301'; d.heroes.Ashley.costume = 'C301'; d.showcase = { seen: ['SK01', 'x', 3], told: 'casse' }; repair(d);
  assert.equal(d.heroes.Raven.costume, null); assert.equal(d.heroes.Ashley.costume, 'C301'); assert.deepEqual(d.legends, ['C301']); assert.deepEqual(d.showcase, { seen: ['SK01'], told: [] }); assert.ok(suits('Ashley', 'C301') && !suits('Raven', 'C301') && suits('Raven', 'C001') && !suits('Raven', 'toString'));
});

test('conditions : chaque objet spécial en a une, lisible, avec l’avancée quand elle se compte, dans les deux langues', () => {
  const ui = fake(), p = ui.app.profile; for (const lang of ['fr', 'en']) { setLang(lang); for (const kind of TABS) for (const o of LINES[kind]()) { const l = conditions(p, kind, o.id); assert.ok(l.length, o.id); for (const c of l) assert.doesNotMatch(c.text, /\bW\d{3}\b|undefined/, o.id); } } setLang('fr');
  assert.deepEqual(conditions(p, 'skins', 'SK13').map(c => [c.now, c.goal, c.done]), [[0, 5, false]]); p.data.heroes.Victoria.level = 12; assert.deepEqual(conditions(p, 'legends', 'C304').map(c => [c.now, c.goal]), [[12, 20]]); assert.deepEqual(conditions(p, 'weapons', W).map(c => c.goal), [undefined, 4]);
  ui.open('showcase', { tab: 'weapons', id: { weapons: W } }); assert.match(ui.html, /Affinité A4 avec Morgan[\s\S]*0 \/ 4/); assert.match(ui.html, /Une seule de ces conditions/); assert.doesNotMatch(ui.html, /data-act="buy"/);
});

test('nouveautés : annoncées une fois au menu, signalées jusqu’à la visite de la fiche', () => {
  const ui = fake(), p = ui.app.profile; ui.open('menu'); assert.equal(ui.toasts.length, 0); p.unlock('skins', 'SK03'); ui.open('menu'); assert.match(ui.toasts[0], /Dragon d’ivoire/); assert.match(ui.html, /Nouveautés : 1/); ui.open('menu'); assert.equal(ui.toasts.length, 1); assert.equal(news(p).length, 1);
  ui.open('showcase', { tab: 'skins' }); ui.act('see', 'SK03'); assert.equal(news(p).length, 0); p.unlock('skins', 'SK04'); p.unlock('legends', 'C301'); assert.equal(toTell(p).length, 2); assert.equal(toTell(p).length, 0);
});

test('dressing et garage : filtres « spécial » et « à gagner »', () => {
  const ui = fake(), p = ui.app.profile; assert.deepEqual(filtered(ui, { hero: 'Mei', f: { special: true } }).map(c => c.id), ['C313']); const earn = filtered(ui, { hero: 'Mei', f: { earn: true } }).map(c => c.id); assert.ok(earn.includes('C313') && !earn.includes('C001') && earn.length > 40 && earn.length < 300);
  assert.equal(filtered(ui, { hero: 'Mei', f: {} }).length, 301); ui.open('wardrobe', { hero: 'Ashley' }); ui.act('wear', 'C301'); assert.match(ui.html, /Dawn Ace/);
  ui.open('garage', { tab: 'paint', f: { special: true } }); assert.equal((ui.html.match(/data-act="see"/g) ?? []).length, SKINS.length); ui.act('see', 'SK05'); assert.match(ui.html, /Rosace de rubis/); p.unlock('skins', 'SK05'); ui.p.f.earn = true; ui.draw(); assert.equal((ui.html.match(/data-act="see"/g) ?? []).length, 39);
  ui.p.f = {}; ui.act('apply', 'SK05'); assert.equal(p.data.weapons.W001.paint, 'SK05');
});

test('plateau : tant qu’une autre héroïne est cousue, elle n’est pas montrée', () => {
  const e = (want, hero) => ({ want: want && { hero: want }, pilot: { hero } }); assert.equal(Stage.fits(e('Raven', 'Ashley')), false); assert.equal(Stage.fits(e('Raven', 'Raven')), true); assert.equal(Stage.fits(e(null, 'Raven')), false);
  const stage = Object.assign(Object.create(Stage.prototype), { on: true, kindNow: 'pilots', margin: { left: 0, right: 0 }, pilots: [{ ...e('Raven', 'Ashley'), holder: { visible: true } }] }); stage.settle(); assert.equal(stage.pilots[0].holder.visible, false); assert.equal(stage.said, 'Préparation de Raven'); assert.ok(stage.waiting);
  stage.pilots[0].pilot.hero = 'Raven'; stage.settle(); assert.equal(stage.pilots[0].holder.visible, true); assert.equal(stage.said, ''); assert.ok(!stage.waiting); assert.match(readFileSync(new URL('../src/ui/screens/style.js', import.meta.url), 'utf8'), /stage\.waiting/);
});

test('options : la courbe de couleur (AgX ou ACES) se choisit à la page Image, dans les deux langues', () => {
  const ui = fake(); ui.app.imageNow = () => ({ tier: 0 }); for (const [lang, name] of [['fr', 'Rendu des couleurs'], ['en', 'Colour rendering']]) { setLang(lang); const s = SCREENS.options.view(ui, { tab: 'image' }).raw; assert.ok(s.includes(name)); assert.match(s, /AgX/); assert.match(s, /ACES/); } setLang('fr');
});

test('vitrine : les 80 objets ont un vrai texte et une condition, dans les deux langues', () => {
  const ui = fake(); for (const lang of ['fr', 'en']) {
    setLang(lang); let n = 0; for (const kind of TABS) for (const o of LINES[kind]()) { ui.open('showcase', { tab: kind, id: { [kind]: o.id } }); n++; assert.doesNotMatch(ui.html, /Aucune condition n’est encore fixée|No condition is set|Rien à montrer|<p>Essai\.|>\.</, o.id); const text = (bible.weapons[o.id] ?? SKINS.find(s => s.id === o.id) ?? LEGENDS[o.id]).text; assert.ok(text.length > 12 && ui.html.includes(h`${text}`.raw), o.id); }
    assert.equal(n, 80);
  } setLang('fr');
});

test('cadrage : une arme qui tourne tient toujours entre les panneaux', () => {
  for (const [r, half] of [[0.4, 0.2], [1, 0.4], [1.7, 0.7]]) for (const [aspect, free] of [[1280 / 720, 0.33], [844 / 390, 0.28], [1920 / 1080, 0.5]]) {
    const { dist, fov } = frameGun(r, half, aspect, free), tan = Math.tan(fov * Math.PI / 360); for (let a = 0; a < 6.3; a += 0.05) { const x = Math.cos(a) * r, z = dist - Math.sin(a) * r; assert.ok(Math.abs(x) / z <= tan * aspect * free * 1.001, `${r} ${aspect}`); assert.ok(half / z <= tan, `${half}`); }
  }
});

test('plateau : un seul décor visible, trois gardés, celui demandé à chaque fois', () => {
  const made = [], stage = Object.assign(Object.create(Stage.prototype), { app: { post: { cfg: { level: 0 } } }, scene: { add() {} } }); stage.build = (id, quality) => { const s = { id, quality, group: { visible: true }, gone: false, dispose() { this.gone = true; } }; made.push(s); return s; };
  for (const id of ['rose', 'garage', 'dock', 'rose', 'lab', 'garage', 'dock', 'dock', 'rose']) { stage.decor(id); assert.equal(stage.set.id, id); assert.deepEqual(made.filter(s => !s.gone && s.group.visible).map(s => s.id), [id]); assert.ok(stage.sets.length <= 3 && !stage.set.gone); }
  stage.app.post.cfg.level = 1; stage.decor('rose'); assert.equal(stage.set.quality, 1); assert.deepEqual(made.filter(s => !s.gone && s.group.visible), [stage.set]);
});
