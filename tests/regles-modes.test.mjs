// Ce que chaque mode promet : objectifs nommés, défis identiques pour tous, points et records.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Siege, STEP, bible } from '../src/sim/siege.js';
import { MODES, prepareConfig } from '../src/sim/modes/index.js';
import { Profile } from '../src/meta/profile.js';
import * as trophies from '../src/meta/trophies.js';
import { provide } from '../src/ui/meta.js';
import { defaults } from '../src/ui/settings.js';
import { SCREENS } from '../src/ui/screens/index.js';
import { Hud } from '../src/ui/hud.js';
import { num } from '../src/ui/text.js';

provide('trophies', trophies);
const date = '2030-05-14', days = Array.from({ length: 120 }, (_, i) => new Date(Date.UTC(2030, 0, 1 + i)).toISOString().slice(0, 10));
const uiOf = (game, more = {}) => ({ stack: [1], app: { game, profile: new Profile(), options: defaults(), controls: { device: 'touch', key: () => '' }, ...more } });
const flat = v => (v?.raw ?? String(v)).replace(/<[^>]+>/g, ' ').replace(/&#39;/g, '’').replace(/[ \n]+/g, ' ');

test('MODE010 : les trois objectifs sont nommés avec leur avancée, sur la fiche, en combat, en pause et au bilan', () => {
  const s = new Siege({ mode: 'MODE010', date }); s.startDay(); s.stats.kills = 37; const { list } = s.mode.objective(s); assert.equal(list.length, 3);
  const pause = flat(SCREENS.pause.view(uiOf(s))), el = { 'h-c': { hidden: false, classList: { toggle() {} }, children: [{}], querySelector: () => ({ style: {} }) }, 'h-goal': { hidden: true } }; let shown = '';
  Hud.prototype.meter.call({ el, text() {}, html(id, key, make) { if (id === 'h-goal') shown = flat(make()); } }, s, s.mode.objective(s), 100); assert.equal(el['h-goal'].hidden, false);
  for (const o of list) for (const [where, text] of [['pause', pause], ['combat', shown]]) { assert.ok(text.includes(o.text), `${where} : ${o.text}`); if (o.goal > 1) assert.ok(text.includes(`${num(o.value)} / ${num(o.goal)}`), `${where} : ${o.text}`); }
  s.lose('charge'); const end = flat(SCREENS.result.view(uiOf(s), { gain: {} })); for (const o of list) assert.ok(end.includes(o.text), `bilan : ${o.text}`); assert.ok(end.includes(num(s.result.points)), 'points au bilan');
  const p = { id: 'MODE010' }, page = flat(SCREENS.modes.view(uiOf(null), p)), now = prepareConfig({ mode: 'MODE010', date: new Date().toISOString().slice(0, 10) }), all = new Siege(now).weekly.list; for (const o of all) assert.ok(page.includes(o.text), `fiche : ${o.text}`); assert.ok(page.includes(bible.maps[now.map].name));
});
test('MODE010 : un objectif de fin tient ou se perd, il n’est atteint qu’à la fin', () => {
  const find = id => days.map(d => new Siege({ mode: 'MODE010', date: d })).find(g => g.weekly.list.some(o => o.id === id)), state = (g, id) => g.mode.objective(g).list.find(o => o.id === id);
  const g = find('lossless'); assert.deepEqual([state(g, 'lossless').state, state(g, 'lossless').done], ['tient', false]); g.weekly.lost = 1; assert.equal(state(g, 'lossless').state, 'perdu');
  const e = find('early'); assert.equal(state(e, 'early').state, 'cours'); e.day = 10; assert.equal(state(e, 'early').state, 'perdu'); const w = find('early'); w.day = 9; w.win(); assert.equal(w.result.goals.find(o => o.id === 'early').state, 'fait'); assert.ok(w.result.objectives.includes('early'));
});
test('MODE009 et MODE010 : une date donne la même carte et la même taille, quel que soit le choix de la joueuse', () => {
  const maps = new Set(), sizes = new Set();
  for (const mode of ['MODE009', 'MODE010']) for (const d of days) { const a = prepareConfig({ mode, date: d, map: 'M001' }), b = prepareConfig({ mode, date: d, map: 'M014', scale: 'grand', seed: 77, hero: 'Nyx' }); assert.deepEqual([a.map, a.scale, a.seed, a.hero], [b.map, b.scale, b.seed, b.hero], d); maps.add(a.map); if (mode === 'MODE009') sizes.add(a.scale); else assert.equal(a.scale, undefined); assert.deepEqual(prepareConfig(a), a); }
  assert.equal(maps.size, 20); assert.deepEqual([...sizes].sort(), ['grand', undefined]); const page = SCREENS.modes.view(uiOf(null), { id: 'MODE009' }).raw; assert.doesNotMatch(page, /data-in="map"|data-act="opt" data-arg="scale/);
});
test('MODE009, MODE010 et MODE017 : les points sont montrés au bilan et gardés en record', () => {
  for (const mode of ['MODE009', 'MODE010', 'MODE017']) {
    const s = new Siege({ mode, date }); s.startDay(); s.stats.kills = 200; if (mode === 'MODE017') s.points = 4321; s.lose('charge'); const pts = s.result.points; assert.ok(pts > 0, mode); const p = new Profile(), old = { value: 88, score: 88, rank: 'S', hero: 'Raven' }, key = `${mode}:${s.crisis}`, big = s.config.scale === 'grand' ? ':grand' : ''; p.data.records[key + big] = { ...old };
    const gain = p.finish(s); assert.equal(p.data.records[`${key}${big}:points`].value, pts); assert.equal(p.data.records[key + big].value, 88, 'ancien record gardé'); assert.ok(flat(SCREENS.result.view(uiOf(s), { gain })).includes(num(pts)), mode); assert.ok(big || flat(SCREENS.records.view(uiOf(null, { profile: p }), { tab: 'modes' })).includes(num(pts)));
  }
});
test('Boss Rush : un record par taille de série, temps et générateurs sauvés, sans toucher aux anciens', () => {
  const p = new Profile(), run = (series, time, down = 0) => { const s = new Siege({ mode: 'MODE005', series }); s.time = s.rush.time = time; for (let i = 0; i < down; i++) s.gens[i].hp = 0; s.win(); p.finish(s); }; p.data.records['MODE005:0:temps'] = { value: 100, hero: 'Raven' };
  run(5, 400, 2); run(20, 1500); run(5, 500); const r = p.data.records; assert.equal(r['MODE005:0:temps'].value, 100); assert.equal(r['MODE005:0:s5:temps'].value, 400); assert.equal(r['MODE005:0:s5:reseau'].value, 5); assert.equal(r['MODE005:0:s20:temps'].value, 1500); assert.equal(r['MODE005:0:s10:temps'], undefined);
  const page = flat(SCREENS.records.view(uiOf(null, { profile: p }), { tab: 'modes' })); assert.match(page, /Série de 5/); assert.match(page, /6 min 40 s/); assert.match(page, /25 min 00 s/);
});
