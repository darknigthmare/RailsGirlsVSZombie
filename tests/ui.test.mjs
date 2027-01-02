import { COMMANDS } from '../src/ui/commands.js';
import { armorRepairCost } from '../src/sim/armors.js';
import { copied } from '../src/sim/heroes.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { Siege, STEP } from '../src/sim/siege.js';
import { bible } from '../src/sim/core.js';
import { Profile } from '../src/meta/profile.js';
import * as campaign from '../src/meta/campaign.js';
import * as economy from '../src/meta/economy.js';
import * as catalog from '../src/meta/catalog.js';
import * as missions from '../src/meta/missions.js';
import * as missionrules from '../src/meta/missionrules.js';
import * as factions from '../src/meta/factions.js';
import * as trophies from '../src/meta/trophies.js';
import * as archives from '../src/meta/archives.js';
import * as practice from '../src/meta/practice.js';
import * as story from '../src/meta/story.js';
import { provide, prepare, live } from '../src/ui/meta.js';
import { TEXT, t, setLang } from '../src/ui/text.js';
import { SCREENS } from '../src/ui/screens/index.js';
import { defaults, restore, graphicsOf, PAGES, FIELDS, GRAPHICS, ACTIONS, bindingsOf, LEVELS, assisted } from '../src/ui/settings.js';
import { Journal, replay } from '../src/ui/journal.js';
import { assistAim, onTarget } from '../src/ui/aim.js';
import { boundView } from '../src/ui/stage.js';
import { SETS } from '../src/ui/sets.js';
import { FILTERS } from '../src/ui/filters.js';
import { traits, filtered } from '../src/ui/screens/style.js';

for (const [k, m] of Object.entries({ campaign, economy, catalog, missions, missionrules, factions, trophies, archives, story, practice })) provide(k, m);
const sources = ['../src/main.js', ...readdirSync(new URL('../src/ui', import.meta.url)).filter(f => f.endsWith('.js') && f !== 'text.js').map(f => '../src/ui/' + f), ...readdirSync(new URL('../src/ui/screens', import.meta.url)).map(f => '../src/ui/screens/' + f)].map(f => readFileSync(new URL(f, import.meta.url), 'utf8')).join('\n');

test('chaque texte existe en français et en anglais, avec les mêmes variables', () => {
  for (const [k, v] of Object.entries(TEXT)) { assert.equal(v.length, 2, k); const vars = s => [...new Set(s.match(/\{\w+\}/g) ?? [])].sort().join(); assert.ok(v[0].trim() && v[1].trim(), k); assert.equal(vars(v[0]), vars(v[1]), k); assert.ok(v[1].length < v[0].length * 1.3 + 12, `trop long en anglais : ${k}`); }
  for (const [, k] of sources.matchAll(/\bt\('([^']+)'[,)]/g)) assert.ok(TEXT[k], `clé absente : ${k}`);
  for (const f of Object.values(FIELDS)) assert.ok(TEXT['set.' + f.k], f.k); for (const a of Object.keys(ACTIONS)) assert.ok(TEXT['act.' + a], a); for (const k of Object.keys(PAGES)) assert.ok(TEXT['page.' + k], k);
  for (const m of Object.keys(bible.modes)) { assert.ok(TEXT['mode.' + m], m); assert.ok(TEXT['goal.' + m], m); } for (const w of Object.keys(bible.weather)) assert.ok(TEXT['MET.' + w], w); for (const e of Object.keys(bible.dayEvents)) { assert.ok(TEXT['EVH.' + e], e); assert.ok(TEXT['EVHx.' + e], e); }
});

test('réglages : défauts sûrs, valeurs folles rejetées, gore et tenue séparés', () => {
  const o = defaults(); assert.equal(o.gore, 1); assert.equal(o.level, 'Tactical'); assert.deepEqual(LEVELS, ['Tactical', 'Glamour', 'Ecchi', 'Ecchi accentué']);
  const bad = restore({ gore: 99, level: 'nu', text: 9000, bindings: 4, graphics: { gi: 7, fps: 30, aa: 'x' }, inconnu: 1 }, defaults()); assert.equal(bad.gore, 1); assert.equal(bad.level, 'Tactical'); assert.ok(bad.text <= 200); assert.equal(bad.graphics.fps, 30); assert.equal(bad.graphics.gi, 'auto'); assert.equal(bad.graphics.aa, 'auto'); assert.ok(!('inconnu' in bad));
  const again = restore(JSON.parse(JSON.stringify({ ...o, gore: 3, text: 200 })), defaults()); assert.equal(again.gore, 3); assert.equal(again.text, 200); assert.equal(assisted(defaults()), false); assert.equal(assisted({ ...defaults(), speed: 70 }), true);
});

test('image : cinq niveaux et des réglages séparés toujours résolus', () => {
  for (const tier of [0, 1, 2, 3]) { const g = graphicsOf(defaults(), tier); assert.equal(g.adaptive, true); for (const k in GRAPHICS) assert.ok(g[k] !== undefined && g[k] !== 'auto', k); assert.equal(g.gi, tier); }
  const o = defaults(); o.graphics.shadows = 0; o.graphics.scale = 50; const g = graphicsOf(o, 3); assert.equal(g.shadows, 0); assert.equal(g.gi, 3); assert.equal(g.scale, 50); assert.equal(g.adaptive, false);
});

test('commandes : chaque action a une touche en AZERTY comme en QWERTY, sans doublon', () => {
  for (const layout of ['azerty', 'qwerty']) { const map = bindingsOf({ ...defaults(), layout }), all = Object.values(map).flat().filter(Boolean); assert.equal(new Set(all).size, all.length, layout); for (const a of Object.keys(ACTIONS)) assert.ok(map[a][0], `${layout} ${a}`); }
});

test('assistance de visée : nulle à 0 %, attire vers la cible à 100 %', () => {
  const foe = { x: 1.2, y: 0, z: -20, h: 1.8, hp: 50, max: 50, r: 0.4, parts: [] }, o = { x: 0, y: 1.5, z: 0 }, d = { x: 0, y: 0, z: -1 }; assert.deepEqual(assistAim(o, d, [foe], 0), d);
  const a = assistAim(o, d, [foe], 1); assert.ok(a.x > d.x); assert.ok(Math.abs(Math.hypot(a.x, a.y, a.z) - 1) < 1e-6); assert.equal(onTarget(o, { x: 1, y: 0, z: 0 }, [foe]), false);
});

test('studio : 30 décors, 25 filtres, objectif jamais sous le genou', () => {
  assert.equal(SETS.length, 30); assert.equal(new Set(SETS.map(s => s.id)).size, 30); assert.equal(FILTERS.length, 25); assert.equal(new Set(FILTERS.map(f => f.id)).size, 25);
  for (let yaw = -3; yaw < 3; yaw += 0.7) for (const pitch of [-3, -0.6, 0, 1, 3]) for (const dist of [-1, 0.5, 3, 40]) for (const y of [-2, 0, 1, 9]) { const v = boundView({ yaw, pitch, dist, y, x: 0, fov: 40 }, true); assert.ok(v.y + Math.sin(v.pitch) * v.dist >= 0.5 - 1e-6, JSON.stringify(v)); assert.ok(v.dist > 0.3); }
});

test('dressing : 300 tenues et la Legends de l’héroïne, filtres et favoris', () => {
  const ui = { app: { profile: new Profile(), options: defaults() } }, all = p => filtered(ui, { hero: 'Ashley', f: p }); assert.equal(all({}).length, 301); for (const id of Object.keys(bible.costumes)) assert.ok(traits(id).matters.length, `matière inconnue : ${id}`);
  assert.ok(all({ q: 'pink' }).length > 0); assert.ok(all({ own: true }).length < 300); for (const c of Object.values(bible.collections)) assert.ok(all({ col: c.name }).length > 0, c.name); assert.equal(all({ fav: true }).length, 0);
});

test('chaque écran se dessine, dans les deux langues, avec un profil neuf', () => {
  globalThis.innerWidth = 1280; globalThis.innerHeight = 720; const profile = new Profile(), options = { ...defaults(), seen: true }, game = new Siege({ seed: 3 }); game.settled = false;
  const app = { profile, options, game, config: { ...game.config }, controls: { key: a => a[0] }, stage: { view: { yaw: 0, pitch: 0, dist: 4, y: 1, x: 0, fov: 30 } }, scene3d() {}, finish: () => campaign.settle(profile, game), imageNow: () => ({ w: 1, h: 1, fps: 60 }), sound: { play() {} } };
  const params = { briefing: { chapter: 1 }, dialogue: { lines: [{ who: 'Ashley', text: 'Oui.' }] }, loadout: { config: { mode: 'MODE001' } } }, tabs = { options: Object.keys(PAGES), loadout: ['hero', 'partner', 'weapon', 'secondaries', 'platform', 'support', 'armor', 'superweapon', 'crisis'], garage: ['weapon', 'platform', 'armor', 'superweapon', 'paint', 'livery'], codex: ['infected', 'bosses', 'weapons', 'heroes', 'factions', 'archives', 'reactions'], records: ['modes', 'trophies', 'history'], wardrobe: ['costume', 'atelier', 'hair', 'colors', 'level', 'saved'], photo: ['group', 'pose', 'face', 'set', 'light', 'frame', 'filter'] };
  for (const l of ['fr', 'en']) { setLang(l); for (const [id, s] of Object.entries(SCREENS)) for (const tab of tabs[id] ?? [undefined]) {
    const p = { ...structuredClone(params[id] ?? {}), ...(tab && { tab }) }, ui = { app, stack: [{}, {}], now: s, p }; if (id === 'photo') { Object.assign(p, { list: [{ hero: 'Ashley', look: { costume: 'C001' } }], at: 0, set: 'dock', filter: 'none', lamp: 'key', lights: { key: { color: '#ffffff', power: 1, angle: 0, height: 2 } } }); } else s.enter?.(ui, p);
    const html = s.view(ui, p).raw, plain = html.replace(/<[^>]*>/g, ' '); assert.ok(html.length > 60, id); assert.doesNotMatch(plain, /undefined|NaN|\[object|\bnull\b/, `${id} ${tab ?? ''}`); assert.doesNotMatch(html, /="undefined"|NaN/, `${id} ${tab ?? ''}`); assert.doesNotMatch(plain, /\{[a-z]\w*\}/, `variable oubliée : ${id} ${tab ?? ''}`);
    for (const [, body] of html.matchAll(/<button[^>]*>([\s\S]*?)<\/button>/g)) assert.ok(body.replace(/<[^>]*>/g, '').trim() || /aria-label|swatch/.test(body) || /class="slot/.test(html), `bouton muet : ${id}`);
  } } setLang('fr');
});

test('reprise : le journal rejoue exactement la même partie, sinon il refuse', async () => {
  const profile = new Profile(), plain = prepare(profile, { seed: 11, hero: 'Raven', weapon: 'W001', crisis: 'I', map: 'M001', mode: 'MODE001' }), make = c => new Siege(live(profile, c)), g = make(plain), j = new Journal(plain), act = (n, ...a) => { g[n](...a); j.act(n, ...a); };
  act('startDay'); for (let i = 0; i < 60 * 25; i++) g.step(STEP, j.step({ fire: i % 80 < 40, reload: i % 300 === 0, move: Math.sin(i / 90), aim: { o: { x: 0, y: 3, z: 8 }, d: { x: Math.sin(i / 50) * 0.3, y: -0.08, z: -0.95 } } }));
  profile.data.weapons.W001.upgrade = 5; // ce que l'on change au garage entre deux sessions n'altère pas la partie
  const text = j.text(g), r = await replay(text, make, STEP); assert.equal(r.game.credits, g.credits); assert.equal(r.game.stats.kills, g.stats.kills); assert.deepEqual(r.game.gens.map(o => o.hp), g.gens.map(o => o.hp)); for (let i = 0; i < 120; i++) { g.step(STEP, {}); r.game.step(STEP, {}); } assert.equal(r.game.foes.length, g.foes.length);
  const d = JSON.parse(text); d.config.seed = 12; await assert.rejects(replay(JSON.stringify(d), make, STEP));
});

test('missions : le jeu garde l’allié, le duel et la règle de la mission, pas seulement l’objectif', () => {
  const profile = new Profile(), start = id => { const g = new Siege(live(profile, prepare(profile, { seed: 5, hero: 'Ashley', weapon: 'W001', mode: 'MODE001', mission: { id } }))); g.startDay(); return g; };
  assert.deepEqual(start('MIS039').site.batteries.map(b => b.state), ['hacked', 'hacked', 'hostile']); const g = start('MIS027'), direct = new Siege({ seed: 5, ...campaign.missionConfig('MIS027', profile) }); assert.equal(g.rules.bossHp, direct.rules.bossHp); assert.ok(g.rules.bossHp < 15000);
  g.startBoss('B017', { hp: g.rules.bossHp }); assert.ok(g.sum('pilotDamage') < -0.5);
});

test('campagne : les 20 chapitres et toutes les missions donnent une partie jouable et rejouable', () => {
  const profile = new Profile(); for (let i = 1; i <= 20; i++) profile.data.campaign.done[i] = { score: 60, rank: 'B', crisis: '0', times: 1 }; for (const n in profile.data.heroes) profile.data.heroes[n].unlocked = true;
  for (const c of [...bible.chapters.map(c => ({ mode: 'MODE002', chapter: c.number, map: c.map })), ...missions.MISSIONS.map(m => ({ mode: 'MODE001', map: m.map, mission: { id: m.id } }))]) {
    const plain = prepare(profile, { seed: 5, hero: 'Ashley', partner: null, weapon: 'W001', platform: 'T001', crisis: '0', ...c }), saved = JSON.parse(JSON.stringify(plain)), a = new Siege(live(profile, plain)), b = new Siege(live(profile, saved)); assert.equal(a.map.id, c.map); if (c.mission) assert.equal(a.mission?.id, c.mission.id);
    for (const g of [a, b]) { g.startDay(); for (let i = 0; i < 90; i++) g.step(STEP, {}); } assert.equal(a.foes.length, b.foes.length); assert.equal(a.charge, b.charge);
  }
});

test('aucun argent réel et aucun violet dans l’interface', () => {
  const css = readFileSync(new URL('../src/ui/style.css', import.meta.url), 'utf8'); assert.doesNotMatch(css, /#8b5cf6|purple|violet/i); assert.doesNotMatch(Object.values(TEXT).flat().join(' '), /€|\$\d|carte bancaire/i);
});

test('modes : chaque option se dessine, se règle et rend une valeur du bon type', async () => {
  const { modeOption, place, readOption } = await import('../src/ui/screens/modes.js'), { MODES } = await import('../src/sim/modes/index.js');
  for (const m of Object.values(MODES)) for (const top of m.options ?? []) {
    const conf = {}; assert.ok(modeOption(null, top, conf).raw.length > 40, m.id);
    for (const o of top.type === 'group' ? top.values : [top]) { const id = top.type === 'group' ? `${top.key}.${o.key}` : o.key, p = place(m, conf, id); assert.equal(p.o, o, id); const v = readOption(o, o.type === 'range' ? String(o.max) : o.type === 'bool' ? true : ''); if (o.type === 'range') assert.equal(v, o.max); if (Array.isArray(o.value)) assert.ok(Array.isArray(v)); }
  }
});

test('Aurora choisit la signature qu’elle copie, parmi les héroïnes recrutées', () => {
  setLang('fr'); globalThis.innerWidth = 1280; const profile = new Profile(), options = { ...defaults(), hero: 'Aurora', copy: 'Nyx' }, app = { profile, options, config: {}, controls: { key: a => a }, scene3d() {}, choose(k, v) { options[k] = v; } }, p = { tab: 'hero' }, ui = { app, p, stack: [{}], now: SCREENS.loadout, draw() {} };
  for (const n of ['Aurora', 'Raven']) profile.data.heroes[n].unlocked = true; profile.data.heroes.Nyx.unlocked = false;
  SCREENS.loadout.enter(ui, p); assert.equal(options.copy, 'Ashley', 'une héroïne non recrutée revient à Ashley'); const html = SCREENS.loadout.view(ui, p).raw, list = [...html.matchAll(/data-act="copy" data-arg="(\w+)"/g)].map(m => m[1]);
  assert.ok(list.includes('Raven') && list.includes('Ashley')); assert.ok(!list.includes('Aurora') && !list.includes('Nyx')); SCREENS.loadout.on.copy(ui, 'Raven'); assert.equal(options.copy, 'Raven');
  for (const c of [{ mode: 'MODE001', map: 'M001' }, { mode: 'MODE002', chapter: 2 }]) { const g = new Siege(live(profile, prepare(profile, { seed: 2, hero: 'Aurora', weapon: 'W001', copy: 'Raven', ...c }))); assert.equal(copied(g).name, 'Raven', c.mode); }
  options.hero = 'Ashley'; assert.doesNotMatch(SCREENS.loadout.view(ui, p).raw, /data-act="copy"/);
});

test('boutique : l’armure se répare au prix affiché, sinon le bouton est grisé, et la reprise le rejoue', async () => {
  setLang('fr'); const plain = prepare(new Profile(), { seed: 4, hero: 'Ashley', weapon: 'W001', armor: 'ARM02', map: 'M001', mode: 'MODE001' }), make = c => new Siege(live(new Profile(), c)), g = make(plain), j = new Journal(plain), app = { game: g, options: defaults(), sound: { play() {} }, consume() {}, store() {}, act(n, ...a) { const ok = COMMANDS[n](g, ...a); if (ok) j.act(n, ...a); return ok; } }, ui = { app, draw() {} };
  const show = () => SCREENS.shop.view(ui, {}).raw.match(/<button[^>]*data-act="armor"[^>]*>[\s\S]*?<\/button>/)[0]; assert.match(show(), /disabled/); assert.match(show(), /intacte/);
  const worn = c => { const s = make(c); s.armorHp = 40; return s; }; g.armorHp = 40; const cost = armorRepairCost(g), had = g.credits; assert.ok(cost > 0); g.credits = cost - 1; assert.match(show(), /disabled/); SCREENS.shop.on.armor(ui); assert.equal(g.armorHp, 40);
  g.credits = had; assert.ok(had >= cost); assert.doesNotMatch(show(), /disabled/); assert.ok(show().includes(String(cost))); SCREENS.shop.on.armor(ui); assert.equal(g.armorHp, 100); assert.equal(g.credits, had - cost);
  const r = await replay(j.text(g), worn, STEP, undefined, undefined, COMMANDS); assert.equal(r.game.armorHp, 100); assert.equal(r.game.credits, g.credits);
});

test('les jauges de générateur restent dans leur cadre, en combat comme dans l’aperçu des options', () => {
  assert.match(readFileSync(new URL('../src/ui/style.css', import.meta.url), 'utf8'), /:is\(\.h-gens, \.sample\) \.gen \{ position: relative/);
});

test('Twin Reaper : l’évolution de la deuxième arme se choisit, part en jeu, et seulement là', () => {
  setLang('fr'); globalThis.innerWidth = 1280; const profile = new Profile(), options = { ...defaults(), platform: 'T005', secondWeapon: 'W002' }; let sent = null; profile.data.platforms = [...new Set([...profile.data.platforms, 'T005'])]; profile.data.weapons.W002 = { ...profile.data.weapons.W001, level: 5 };
  const app = { profile, options, config: {}, controls: { key: a => a }, scene3d() {}, choose(k, v) { options[k] = v; }, start(c) { sent = c; } }, p = { tab: 'platform' }, ui = { app, p, stack: [{}], now: SCREENS.loadout, draw() {} }, [first, next] = bible.weapons.W002.evolutions;
  const show = () => SCREENS.loadout.view(ui, p).raw, tag = id => show().match(new RegExp(`<button[^>]*data-act="evolve2" data-arg="${id}"[^>]*>`))[0]; assert.doesNotMatch(tag(first.id), /disabled/); assert.match(tag(next.id), /disabled/);
  SCREENS.loadout.on.evolve2(ui, first.id); assert.match(tag(first.id), /aria-pressed="true"/); SCREENS.loadout.on.launch(ui, '', null, p); assert.deepEqual([sent.secondWeapon, sent.secondEvolution], ['W002', first.id]);
  const g = new Siege(live(profile, prepare(profile, { seed: 3, hero: 'Ashley', weapon: 'W001', platform: 'T005', map: 'M001', mode: 'MODE001', ...sent }))); assert.equal(g.config.secondEvolution, first.id); g.startDay(); assert.equal(g.stowed.evolution, first.id);
  options.secondWeapon = null; assert.equal(SCREENS.loadout.view(ui, p).raw.includes('aria-pressed="true" ><span><b>' + first.name), false); options.platform = 'T001'; assert.doesNotMatch(show(), /evolve2/); SCREENS.loadout.on.launch(ui, '', null, p); assert.equal(sent.secondEvolution, undefined);
});

test('Boss Rush : la boutique annonce le boss suivant, sans charge ni jour ; les alertes du boss mort s’effacent', () => {
  setLang('fr'); const g = new Siege({ seed: 7, mode: 'MODE005', map: 'M001', weapon: 'W001' }), ui = { app: { game: g, options: defaults(), profile: new Profile() }, p: {} }, page = () => SCREENS.shop.view(ui, {}).raw;
  assert.match(page(), /Avant le premier boss/); assert.match(page(), /Affronter le boss 1/); assert.doesNotMatch(page(), /Lancer le jour|class="forecast"/);
  g.startDay(); g.rush.index = 3; g.bossesDown = 3; g.mode.bossDead(g); assert.equal(g.phase, 'shop'); assert.match(page(), /Affronter le boss 4/); assert.match(page(), /Boss 4 sur 5/); assert.doesNotMatch(page(), /Lancer le jour|Demain|class="forecast"/); assert.match(SCREENS.report.view(ui, {}).raw, /Boss abattus : 3 sur 5/);
  const c = new Siege({ seed: 7, mode: 'MODE001', map: 'M001', weapon: 'W001' }); ui.app.game = c; assert.match(page(), /Lancer le jour 1/); assert.match(page(), /class="forecast"/);
});
