// Vitrine : listes tirées des données, conditions et progression, filtres, nouveautés annoncées une fois, réparation du profil, et attente d'une pilote.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { bible } from '../src/sim/core.js';
import { catalog, source } from '../src/meta/catalog.js';
import * as catalogue from '../src/meta/catalog.js';
import * as economy from '../src/meta/economy.js';
import { blank, repair, Profile } from '../src/meta/profile.js';
import { LEGENDS, LINES, SKINS, alternates, conditions, heroOfWeapon, news, suits, toTell } from '../src/meta/specials.js';
import { TROPHIES } from '../src/meta/trophies.js';
import { SCREENS } from '../src/ui/screens/index.js';
import { SHOW, TABS } from '../src/ui/screens/showcase.js';
import { filtered } from '../src/ui/screens/style.js';
import { Stage } from '../src/ui/stage.js';
import { provide } from '../src/ui/meta.js';
import { defaults } from '../src/ui/settings.js';
import { setLang } from '../src/ui/text.js';

provide('catalog', catalogue); provide('economy', economy); globalThis.innerWidth ??= 1280; globalThis.innerHeight ??= 720;
function fake() {
  const app = { options: defaults(), profile: new Profile(), scenes: [], dress() {}, arm() { this.armed = true; }, choose(k, v) { this.options[k] = v; }, scene3d(w) { this.scenes.push(w); }, sound: { play() {} } }; app.profile.data = blank();
  const ui = { app, stack: [1, 2], toasts: [], draw() { this.html = this.now.view(this, this.p).raw; assert.doesNotMatch(this.html, /undefined|NaN|\[object/); }, toast(x) { this.toasts.push(x); }, go(id, p) { this.gone = [id, p]; } };
  ui.open = (id, p = {}) => { ui.now = SCREENS[id]; ui.p = p; ui.now.enter?.(ui, p); ui.draw(); return p; }; ui.act = (k, a) => ui.now.on[k](ui, a, null, ui.p); return ui;
}
// Une arme alternative d'essai, retirée ensuite : la vitrine doit se remplir seule quand les données arrivent.
function withAlternate(f) {
  if (alternates().length) return f(alternates()[0]);
  const w = bible.weapons.W101 = { ...bible.weapons.W001, id: 'W101', name: 'Essai', base: 'W001', alt: true, power: 60, rate: 65 }; try { return f(w); } finally { delete bible.weapons.W101; }
}

test('vitrine : quarante skins, vingt Legends, une par héroïne, et les armes alternatives dès qu’elles existent', () => {
  assert.equal(LINES.skins().length, 40); assert.equal(LINES.costumes().length, 20); assert.equal(new Set(LINES.costumes().map(o => o.hero)).size, 20);
  withAlternate(w => { assert.ok(LINES.weapons().some(o => o.id === w.id)); assert.equal(heroOfWeapon(w), w.hero ?? 'Ashley'); });
});

test('vitrine : chaque onglet, chaque filtre et chaque fiche s’affichent dans les deux langues', () => {
  withAlternate(w => {
    for (const lang of ['fr', 'en']) {
      setLang(lang); const ui = fake(); ui.open('showcase');
      for (const tab of TABS) { ui.act('tab', tab); for (const show of SHOW) ui.act('show', show); ui.act('show', 'all'); for (const o of LINES[tab]()) { ui.act('see', o.id); assert.ok(ui.html.includes(`data-arg="${o.id}" aria-pressed="true"`), o.id); } }
      ui.act('tab', 'weapons'); ui.act('see', w.id); assert.equal(ui.app.scenes.at(-1).weapon, w.id); ui.act('origin'); assert.equal(ui.app.scenes.at(-1).weapon, w.base);
    }
    setLang('fr');
  });
});

test('vitrine : un objet non gagné se voit mais ne se pose pas ; gagné, il se pose, et le profil le garde', () => {
  const ui = fake(), p = ui.app.profile; ui.open('showcase', { tab: 'skins' }); ui.act('see', 'SK07'); assert.equal(ui.app.scenes.at(-1).paint, 'SK07'); ui.act('wear', 'SK07'); assert.equal(p.data.weapons.W001.paint, null);
  assert.ok(p.unlock('skins', 'SK07')); ui.act('wear', 'SK07'); assert.equal(p.data.weapons.W001.paint, 'SK07'); assert.ok(ui.app.armed); assert.equal(repair(structuredClone(p.data)).weapons.W001.paint, 'SK07'); ui.act('wear', ''); assert.equal(p.data.weapons.W001.paint, null);
  ui.act('tab', 'costumes'); ui.act('dress', 'C301'); assert.equal(p.data.heroes.Ashley.costume, null); p.unlock('costumes', 'C301'); ui.act('dress', 'C301'); assert.equal(p.data.heroes.Ashley.costume, 'C301'); assert.equal(repair(structuredClone(p.data)).heroes.Ashley.costume, 'C301');
});

test('profil : une tenue Legends reste à son héroïne, les identifiants inconnus partent, le compte des 300 n’en est pas faussé', () => {
  const d = blank(); d.heroes.Raven.costume = 'C301'; d.skins = ['SK01', 'SK01', 'SK99', 4]; d.costumes.push('C305', 'C999', 'toString'); d.weapons.W001.paint = 'SK99'; d.showcase = { seen: ['SK01', 'x', 3], told: 'casse' }; repair(d);
  assert.equal(d.heroes.Raven.costume, null); assert.deepEqual(d.skins, ['SK01']); assert.deepEqual(d.costumes, ['C001', 'C002', 'C101', 'C186', 'C305']); assert.equal(d.weapons.W001.paint, null); assert.deepEqual(d.showcase, { seen: ['SK01'], told: [] });
  assert.ok(suits('Ashley', 'C301') && !suits('Raven', 'C301') && suits('Raven', 'C001')); const p = new Profile(); p.data = blank(); p.data.costumes = [...Object.keys(bible.costumes).slice(0, 80), ...Object.keys(LEGENDS)]; assert.equal(TROPHIES.find(t => t.id === 'TR120').test(p), false);
});

test('conditions : texte et progression viennent du catalogue ; sans condition écrite, l’écran le dit', () => {
  const ui = fake(), p = ui.app.profile, c = catalog(), kind = c.costumes, had = kind.C302; kind.C302 = { sources: [source.affinity('Raven', 3), source.mastery('W024', 10)] };
  try { assert.deepEqual(conditions(p, 'costumes', 'C302').map(o => [o.now, o.goal, o.done]), [[0, 3, false], [0, 10, false]]); ui.open('showcase', { tab: 'costumes', id: { costumes: 'C302' } }); assert.match(ui.html, /Affinité A3 avec Raven[\s\S]*0 \/ 3/); } finally { if (had) kind.C302 = had; else delete kind.C302; }
  const bare = LINES.skins().find(o => !conditions(p, 'skins', o.id).length); if (bare) { ui.open('showcase', { tab: 'skins', id: { skins: bare.id } }); assert.match(ui.html, /Aucune condition n’est encore fixée/); }
});

test('nouveautés : annoncées une fois au menu, signalées jusqu’à la visite de la fiche', () => {
  const ui = fake(), p = ui.app.profile; ui.open('menu'); assert.equal(ui.toasts.length, 0); p.unlock('skins', 'SK03'); ui.open('menu'); assert.match(ui.toasts[0], /Dragon d’ivoire/); assert.match(ui.html, /Nouveautés : 1/); ui.open('menu'); assert.equal(ui.toasts.length, 1); assert.equal(news(p).length, 1);
  ui.open('showcase', { tab: 'skins' }); ui.act('see', 'SK03'); assert.equal(news(p).length, 0); p.unlock('skins', 'SK04'); p.unlock('costumes', 'C301'); assert.equal(toTell(p).length, 2); assert.equal(toTell(p).length, 0);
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
