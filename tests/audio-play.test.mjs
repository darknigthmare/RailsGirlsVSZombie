// Ce que la partie déclenche : murs, douilles, répliques, légendes, confort, tempo, phases, fins.
import test from 'node:test';
import assert from 'node:assert/strict';
import { bible } from '../src/sim/core.js';
import { Sound } from '../src/audio/audio.js';
import { fake, steady } from './fixtures/audio-context.mjs';
import { occlusion, tempoOf } from '../src/audio/space.js';
import { Chatter } from '../src/audio/chatter.js';
import { captionFor, FOE, BOSS } from '../src/audio/captions.js';
import { LINES, SITUATIONS, BOSS_LINES, LAST_HOPE_LINES, Speaker, speakEnglish, spoken } from '../src/audio/lines.js';
import * as EN from '../src/audio/lines-en.js';
import { TRACKS, FINALES, trackFor } from '../src/audio/tracks.js';
import { bar, keysOf, barTime } from '../src/audio/compose.js';
import { localVoice, manner } from '../src/audio/speech.js';

const boot = (quality = 1) => { const c = fake(), s = steady(new Sound()); s.start({ context: c, worker: false, quality }); return { c, s }; };
const world = (more = {}) => ({ phase: 'combat', day: 4, lastDay: 10, left: 90, time: 0, hero: 'Ashley', weapon: 'W001', weather: 'MET02', combo: 0, gun: { heat: 0 }, pilot: { x: 0, y: 0, z: 0, yaw: 0 }, gens: [{ id: 'GEN01', slot: 0, x: 2, z: -8, hp: 100, max: 100, off: 0 }], foes: [], map: { obstacles: [] }, ...more });
const run = (s, c, g, n, o = {}) => { for (let i = 0; i < n; i++) { s.update({ foes: g?.foes?.length ?? 0, level: 1, playing: true, mode: 'fight', map: 'M001', game: g, ...o }); s.bank.idle(400); c.advance(0.05); if (g) { g.time += 0.05; } } };
const made = (s, act) => { const old = new Set(s.mixer.voices); act(); return [...s.mixer.voices].filter(v => !old.has(v)); };

test('un mur entre la pilote et la source étouffe le son, jamais une alerte', () => {
  const wall = [{ x: 0, z: -10, r: 2 }]; assert.ok(occlusion(wall, 0, 0, 0, -20) > 0.9); assert.equal(occlusion(wall, 0, 0, 8, -20), 0); assert.equal(occlusion(wall, 0, 0, 0, -9), 0, 'source contre l’obstacle'); assert.equal(occlusion(wall, 0, 0, 0, 20), 0, 'derrière la pilote');
  const { s, c } = boot(), g = world(); run(s, c, g, 2); const one = () => made(s, () => s.play('foe:Z021:act', 0, { z: -20 }))[0], free = one(); c.advance(1); g.map.obstacles = wall; const hid = one(); assert.ok(hid.g.gain.value < free.g.gain.value * 0.7); assert.ok(hid.nodes.some(n => n.frequency?.value < 2500)); c.advance(1); const cry = made(s, () => s.play('foe:Z021:signal', 0, { z: -20 }))[0]; assert.ok(cry.alert); assert.ok(!cry.nodes.some(n => n.frequency)); s.dispose();
});
test('sol, décor, corps et douilles sonnent ; les douilles cèdent la place et se taisent en basse qualité', () => {
  const { s, c } = boot(), g = world(), keys = e => { c.advance(0.5); return made(s, () => s.event(e)).map(v => v.key); }; run(s, c, g, 2);
  assert.ok(keys({ type: 'fire', weapon: 'W001', hit: false, end: { x: 1, z: -9, ground: true } }).some(k => /^imp:asphalt/.test(k))); assert.ok(keys({ type: 'fire', weapon: 'W001', hit: true, end: { x: 1, z: -9 } }).every(k => !/^imp/.test(k))); assert.ok(keys({ type: 'fire', weapon: 'W001' }).some(k => /^case:leger:dur/.test(k))); assert.ok(keys({ type: 'propHit', prop: { kind: 'vitre', x: 0, z: -5 } }).some(k => /^imp:glass/.test(k)));
  const bone = Object.values(bible.infected).find(f => s.body(f) === 'bone'); assert.ok(keys({ type: 'hit', zone: 'torso', foe: { ...bone, x: 0, z: -8 } }).some(k => /^imp:bone/.test(k))); assert.ok(keys({ type: 'hit', zone: 'head', foe: { ...bone, x: 0, z: -8 } }).includes('fx:head')); s.dispose();
  const low = boot(0); run(low.s, low.c, g, 2); assert.ok(made(low.s, () => low.s.shot('W001')).every(v => !/^case/.test(v.key))); low.s.dispose();
});
test('chaleur, front qui arrive, trou noir, silence de Judgment', () => {
  const { s, c } = boot(), g = world(); run(s, c, g, 4); assert.ok(!(s.loops.get('sizzle')?.gain > 0)); g.gun.heat = 90; run(s, c, g, 30); assert.ok(s.loops.get('sizzle').gain > 0.4);
  g.nextWeather = 'MET09'; run(s, c, g, 4); assert.ok(!s.loops.get('front')); g.left = 10; run(s, c, g, 30); assert.equal(s.loops.get('front').key, 'bed:sand'); assert.ok(s.loops.get('front').gain > 0.4); g.phase = 'shop'; run(s, c, g, 2); assert.equal(s.loops.get('front').gain, 0); g.phase = 'combat';
  s.play('super:SW06'); const v = made(s, () => s.play('foe:Z001:act', 1, { z: -5 }))[0]; assert.ok(v.src.playbackRate.target < 0.6); c.advance(12); const w = made(s, () => s.play('foe:Z002:act', 1, { z: -5 }))[0]; assert.ok(w.src.playbackRate.target > 0.8);
  s.event({ type: 'silence', on: true, seconds: 12 }); assert.ok(!s.dead, 'la super-arme ne débranche pas le réseau'); const near = made(s, () => s.play('thunder', 3, 0.2))[0]; c.advance(1); const far = made(s, () => s.play('thunder', 3, 2.5))[0]; assert.equal(near.key, 'fx:thunder'); assert.equal(far.key, 'fx:thunderFar'); assert.ok(far.g.gain.value < near.g.gain.value); s.dispose();
});
test('une héroïne parle peu, jamais sur une alerte, et ses moments forts passent', () => {
  const c = new Chatter(() => 0); c.hear({ type: 'signature' }, 0); assert.equal(c.next(0.1, -1), null); assert.equal(c.next(0.5, 1), null, 'alerte en cours'); assert.equal(c.next(1.1, 1), 'signature'); c.spoke(1.1, 1); c.hear({ type: 'reload' }, 3); assert.equal(c.next(4, -1), null, 'elle vient de parler'); c.hear({ type: 'critical' }, 3); assert.equal(c.next(4, -1), 'alert'); c.spoke(4, 1); assert.equal(c.hear({ type: 'dash' }, 20), 'effort'); assert.equal(c.hear({ type: 'dash' }, 21), null);
  const { s, c: clock } = boot(), g = world(), lines = []; run(s, clock, g, 2); for (let i = 0; i < 6000; i++) { g.time += 0.05; const e = i % 40 === 0 ? { type: 'death', foe: { id: 'Z001', x: 1, z: -8 } } : i % 260 === 0 ? { type: 'reload', seconds: 2 } : i % 900 === 5 ? { type: 'signature', hero: 'Ashley' } : i % 700 === 9 ? { type: 'foeSignal', foe: { id: 'Z021', x: 0, z: -8 } } : { type: 'credit' }; s.update({ playing: true, mode: 'fight', map: 'M001', game: g }); const l = s.event(e); if (l) { lines.push([clock.currentTime, l]); assert.ok(clock.currentTime >= s.alertUntil); } clock.advance(0.05); }
  assert.ok(lines.length >= 8 && lines.length <= 40, lines.length + ' répliques en cinq minutes'); assert.ok(lines.some(([, l]) => l.situation === 'signature')); assert.ok(lines.every(([, l]) => l.hero === 'H001')); for (let i = 1; i < lines.length; i++) assert.ok(lines[i][0] - lines[i - 1][0] > 1.5); s.dispose();
});
test('anglais : mêmes répliques, même nombre, aussi courtes', () => {
  for (const id in LINES) SITUATIONS.forEach((k, i) => { const fr = LINES[id][k], en = EN.LINES_EN[id][i]; assert.equal(en.length, fr.length, id + k); assert.equal(new Set(en).size, en.length, id + k); for (const t of en) assert.ok(t && spoken(t) < 2.2, t); }); for (const b in BOSS_LINES) assert.equal(EN.BOSS_EN[b].length, BOSS_LINES[b].length); assert.deepEqual(Object.keys(EN.LAST_HOPE_EN), Object.keys(LAST_HOPE_LINES));
  speakEnglish(EN); const l = new Speaker(() => 0).say('H001', 'kill', 10); assert.equal(l.text, 'Next!'); speakEnglish(null); assert.equal(new Speaker(() => 0).say('H001', 'kill', 10).text, 'Suivant !');
});
test('légendes : 80 infectés, 30 boss, réseau, météo, dans les deux langues ; rien sur un simple impact', () => {
  assert.equal(Object.keys(FOE).length, 80); assert.equal(Object.keys(BOSS).length, 30); const fr = new Set(), en = new Set(); for (const id of Object.keys(bible.infected)) { const k = captionFor(`foe:${id}:signal`); assert.ok(k.fr && k.en && k.tone, id); fr.add(k.fr); en.add(k.en); } assert.equal(fr.size, 80); assert.equal(en.size, 80);
  for (const id of Object.keys(bible.bosses)) assert.equal(captionFor(`boss:${id}:roar`).kind, 'boss'); for (const n of ['critical', 'genDown', 'genOff', 'thunder', 'telegraph', 'board']) assert.ok(captionFor(n), n); for (const n of ['flesh', 'ui', 'foe:Z001:death', 'foe:Z001:approach', 'inconnu', '', null]) assert.equal(captionFor(n), null, String(n));
});
test('mono, nuit, lecture : coupés au départ, réglés sans recréer le mixage', () => {
  const { s } = boot(); assert.deepEqual([s.volume.mono, s.volume.night, s.volume.speech], [false, false, false]); assert.equal(s.mixer.flat.channelCount, 2); s.volume.mono = s.volume.night = true; s.apply(); assert.equal(s.mixer.flat.channelCount, 1); assert.equal(s.mixer.flat.channelCountMode, 'explicit'); assert.ok(s.mixer.comp.threshold.target < -30); s.volume.mono = s.volume.night = false; s.apply(); assert.equal(s.mixer.flat.channelCount, 2); assert.equal(s.mixer.comp.threshold.target, -18); s.dispose();
  assert.equal(localVoice('fr', [{ lang: 'fr-FR', localService: false }, { lang: 'en-US', localService: true }]), null, 'jamais de voix en ligne'); assert.ok(localVoice('fr', [{ lang: 'fr-FR', localService: true }])); for (const id of Object.keys(LINES)) { const m = manner(id); assert.ok(m.pitch >= 0.75 && m.pitch <= 1.1, id); }
});
test('lecture demandée : la phrase part, le murmure se tait, une alerte la coupe', () => {
  const said = [], old = [globalThis.speechSynthesis, globalThis.SpeechSynthesisUtterance]; let cut = 0; globalThis.SpeechSynthesisUtterance = class { constructor(text) { this.text = text; } }; globalThis.speechSynthesis = { speaking: true, getVoices: () => [{ lang: 'fr-FR', localService: true }], speak: u => said.push(u), cancel: () => cut++ };
  try { const { s, c } = boot(); s.volume.speech = true; s.say('H002', 'kill'); assert.equal(said.length, 1); assert.ok(![...s.mixer.voices].some(v => /^voc/.test(v.key))); c.advance(1); const n = cut; s.play('foe:Z021:signal'); assert.ok(cut > n); c.advance(5); s.volume.speech = false; s.apply(); s.say('H002', 'reload'); assert.equal(said.length, 1); s.dispose(); } finally { [globalThis.speechSynthesis, globalThis.SpeechSynthesisUtterance] = old; }
});
test('tempo : la musique se cale sur celui des règles, en temps et en vitesse', () => {
  assert.equal(tempoOf(world()), null); assert.equal(tempoOf(world({ hero: 'Luna' })).bpm, 112); assert.equal(tempoOf(world({ hero: 'Roxanne', partner: 'Luna' })), null); assert.equal(tempoOf(world({ hero: 'Roxanne', partner: 'Luna', duoLeft: 5 })).bpm, 112); assert.equal(tempoOf(world({ weapon: 'W048', evolution: 'W048-E03' })).bpm, 120); assert.equal(tempoOf(world({ boss: { id: 'B018', period: 2.5, beat: 0.5 } })).bpm, 96);
  for (const [map, more] of [['M003', { hero: 'Luna' }], ['M010', { hero: 'Luna' }], ['M008', { weapon: 'W048', evolution: 'W048-E03' }]]) {
    const { s, c } = boot(), g = world({ time: 3.21, ...more }); run(s, c, g, 700, { map }); const d = s.player.deck, want = tempoOf(g), b = s.player.beat(), r = b.bpm / want.bpm; assert.ok([0.5, 1, 2].some(k => Math.abs(r / k - 1) < 0.035), `${map} ${b.bpm}`);
    const beat = 60 / want.bpm, m = d.marks.at(-1), sim = g.time + (m.at - c.currentTime), off = ((sim % beat) + beat) % beat; assert.ok(Math.min(off, beat - off) < 0.03, `${map} : barre à ${(Math.min(off, beat - off) * 1000).toFixed(0)} ms du temps`); s.dispose();
  }
});
test('chaque phase de boss monte d’un demi-ton et presse le pas', () => {
  const { s, c } = boot(), g = world({ phase: 'boss', boss: { id: 'B001', stage: 0, hp: 100, max: 100 } }); run(s, c, g, 260, { boss: 'B001' }); const low = s.player.beat().bpm; assert.equal(s.player.deck.lift, 1); g.boss.stage = 2; run(s, c, g, 160, { boss: 'B001' }); assert.ok(Math.abs(s.player.deck.lift - 2 ** (2 / 12)) < 1e-9); assert.ok(Math.abs(s.player.beat().bpm / low - 1.06) < 0.005); s.event({ type: 'bossEnrage', seconds: 30, foe: { id: 'B001', x: 0, z: -9 } }); run(s, c, g, 80, { boss: 'B001' }); assert.equal(s.player.pressure, 5); s.dispose();
});
test('le motif de la pilote passe dans la carte, dans la tonalité du lieu', () => {
  const tr = TRACKS.M001, plain = JSON.stringify(bar(tr, 8)), of = new Set(); for (let h = 1; h <= 20; h++) { const id = 'H0' + String(h).padStart(2, '0'); assert.equal(JSON.stringify(bar(tr, 0, { hero: id })), JSON.stringify(bar(tr, 0))); const m = [8, 9, 10, 11].map(i => bar(tr, i, { hero: id }).filter(n => n.layer === 4).map(n => [n.inst, n.midi, n.at.toFixed(2)])); assert.notEqual(JSON.stringify(m), plain); of.add(JSON.stringify(m)); for (const n of m.flat()) assert.ok(n[1] >= 58 && n[1] <= 81); } assert.equal(of.size, 20); assert.ok(keysOf(tr, 32, { hero: 'H011' }).length < 220);
});
test('cinq fins, cinq morceaux ; après une victoire, le silence puis Elysium ; les écrans choisissent leur musique', () => {
  const ids = ['omega', 'elysium', 'genesis', 'humanity', 'lasthope'].map(e => trackFor('end:' + e)); assert.equal(new Set(ids).size, 5); for (const id of ids) { const tr = FINALES[id], all = Array.from({ length: 16 }, (_, i) => bar(tr, i)).flat(), top = all.filter(n => n.inst === 'choir' && n.v > 1); assert.equal(top.length, id === 'F01' ? 0 : 1, id); assert.ok(barTime(tr) > 0); } assert.equal(trackFor('end:inconnue'), null);
  const { s, c } = boot(), g = world(); run(s, c, g, 40); g.phase = 'victory'; run(s, c, g, 20, { mode: 'end' }); assert.equal(s.player.want, null); run(s, c, g, 120, { mode: 'end' }); assert.equal(s.stats().music, 'E01'); s.scene('end:humanity'); run(s, c, g, 240, { mode: 'end' }); assert.equal(s.stats().music, 'F04'); s.scene('dialogue'); run(s, c, g, 1, { mode: 'end' }); assert.equal(s.player.want, 'F04', 'un écran sans musique garde la précédente'); for (const [scene, mode, id] of [['wardrobe', 'title', 'N02'], ['campaign', 'title', 'N03'], ['menu', 'title', 'N01'], ['options', 'title', 'N01'], ['Q29', 'hub', 'E06'], [null, 'hub', 'E01'], ['wardrobe', 'fight', 'M001']]) { s.scene(scene); g.phase = 'combat'; run(s, c, mode === 'fight' ? g : null, 1, { mode }); assert.equal(s.player.want, id, scene + mode); } s.dispose();
});
test('le HUD légende les sons utiles : une à la fois, sans se répéter, le danger d’abord', async () => {
  const { Hud } = await import('../src/ui/hud.js'), { defaults, PAGES } = await import('../src/ui/settings.js'), said = [], hud = Object.assign(Object.create(Hud.prototype), { app: { options: { ...defaults(), soundRadar: true }, game: { boss: { id: 'B021' }, pilot: { z: 0 } } }, sounds: [], subtitle: o => said.push(o.text) });
  hud.heard('flesh', 1); hud.heard('foe:Z007:signal', 3); hud.heard('foe:Z012:signal', 3); hud.heard('critical', 0); hud.heard('critical', 0); assert.deepEqual(said, ['[ongles sur le métal]', '[sirène du réseau]']); assert.equal(hud.sounds.length, 2); hud.captionAt = 0; hud.heard('roar', 0); assert.match(said[2], /locomotive : rugissement/); hud.captionAt = 0; hud.app.options.soundCaptions = false; hud.heard('genDown', 0); assert.equal(said.length, 3);
  for (const k of ['night', 'mono', 'speech']) { assert.equal(defaults()[k], false); assert.ok(PAGES.hearing.some(f => f.k === k)); }
});
test('quatre festivals, quatre morceaux fidèles à leur décor, joués dans les pièces décorées', async () => {
  const { FESTIVALS } = await import('../src/meta/economy.js'), { FETES } = await import('../src/audio/tracks.js'), { rateOf } = await import('../src/audio/compose.js'), { Hub } = await import('../src/ui/elysium/hub.js'), { Profile } = await import('../src/meta/profile.js'), life = await import('../src/ui/elysium/life.js');
  const want = { FEST01: ['clean', 'upright'], FEST02: ['organ'], FEST03: ['choir', 'bell'], FEST04: ['piano', 'strings'] }, ids = FESTIVALS.map(f => trackFor(f.id)); assert.equal(new Set(ids).size, 4);
  for (const f of FESTIVALS) { const tr = FETES[trackFor(f.id)], notes = [0, 1, 2, 3, 4, 5, 6, 7].flatMap(i => bar(tr, i)); for (const inst of want[f.id]) assert.ok(notes.some(n => n.inst === inst), f.id + inst); assert.ok(notes.every(n => Number.isFinite(rateOf(n)))); assert.equal(/valse/.test(f.decor.music), tr.groove === 'valse' && tr.bpm < 90 && !tr.sour, f.id); }
  const off = bar(FETES.P02, 0).filter(n => n.inst === 'organ'); assert.ok(off.some(n => n.cents > 0) && off.some(n => n.cents < 0)); assert.ok(bar(TRACKS.B03, 0).every(n => n.cents === undefined));
  const heard = [], p = new Profile(), hub = Object.assign(Object.create(Hub.prototype), { p, app: { sound: { scene: id => heard.push(id) } } }); life.book(p).festival = 'FEST03'; for (const id of [null, 'Q17', 'Q29', 'Q24', 'Q14']) hub.sound(id); life.book(p).festival = null; hub.sound('Q17'); assert.deepEqual(heard, ['FEST03', 'FEST03', 'Q29', 'FEST03', 'FEST03', 'Q17']);
  const { s, c } = boot(); s.scene('FEST04'); run(s, c, null, 200, { mode: 'hub' }); assert.equal(s.stats().music, 'P04'); s.dispose();
});
