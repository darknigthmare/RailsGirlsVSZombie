import test from 'node:test';
import assert from 'node:assert/strict';
import { SUPPORTS } from '../src/sim/secondaries.js';
import { Siege } from '../src/sim/siege.js';
import { SCREENS } from '../src/ui/screens/index.js';
import { prepare, live, provide } from '../src/ui/meta.js';
import { TEXT } from '../src/ui/text.js';
import { defaults, restore } from '../src/ui/settings.js';
import { Profile } from '../src/meta/profile.js';
import * as economy from '../src/meta/economy.js';
import * as catalog from '../src/meta/catalog.js';
import * as campaign from '../src/meta/campaign.js';
import { energy } from '../src/ui/screens/common.js';
provide('economy', economy); provide('catalog', catalog); provide('campaign', campaign);

const { loadout } = SCREENS; globalThis.innerWidth = 1280; globalThis.innerHeight = 720;
function desk(o = {}) { let sent = null; const said = [], profile = new Profile(); profile.data.platforms = ['T001', 'T018']; const ui = { stack: [1, 2], said, app: { profile, options: { ...defaults(), ...o }, choose(k, v) { this.options[k] = v; }, scene3d() {}, sound: { play() {} }, controls: { key: a => a }, start(c) { sent = c; } }, toast: s => said.push(s), draw() {} }; ui.sent = () => sent; return ui; }

test('support : les trois modules des règles se choisissent, se paient en énergie et partent en jeu', () => {
  assert.deepEqual(Object.keys(SUPPORTS), ['repair', 'cooling', 'shield']); for (const id in SUPPORTS) { assert.ok(TEXT['support.' + id] && TEXT[`support.${id}.x`], id); assert.equal(TEXT['support.' + id][0], SUPPORTS[id].name); }
  for (const id in SUPPORTS) {
    const ui = desk(), p = { tab: 'support', config: { mode: 'MODE001', map: 'M001' } }, before = energy(ui.app.options).used; loadout.on.support(ui, id, null, p); assert.equal(ui.app.options.support, id); assert.equal(energy(ui.app.options).used, before + 15);
    const html = loadout.view(ui, p).raw; assert.match(html, new RegExp(`aria-checked="true"[^>]*data-arg="${id}"`)); loadout.on.launch(ui, null, null, p); const c = prepare(ui.app.profile, { ...ui.app.options, ...ui.sent(), seed: 4 }); assert.equal(new Siege(live(ui.app.profile, c)).support, id);
  }
});

test('support : interdit sur Cerberus sans perdre le choix, et une valeur inconnue est jetée', () => {
  const ui = desk({ platform: 'T018', support: 'repair' }), p = { tab: 'support', config: { mode: 'MODE001' } }; loadout.enter(ui, p); const html = loadout.view(ui, p).raw; assert.match(html, /class="locked"/); assert.match(html, /Cerberus/);
  loadout.on.support(ui, 'shield', null, p); assert.equal(ui.app.options.support, 'repair'); assert.equal(ui.said.length, 1); loadout.on.launch(ui, null, null, p); assert.equal(ui.sent().support, null);
  const odd = desk({ ...restore({ support: 'laser' }, defaults()) }); loadout.enter(odd, p); assert.equal(odd.app.options.support, null);
});

test('support : une campagne et une mission l’emportent aussi', () => {
  const ui = desk({ support: 'cooling' }); assert.equal(prepare(ui.app.profile, { ...ui.app.options, support: 'cooling', chapter: 1, mode: 'MODE002', seed: 2 }).support, 'cooling');
});
