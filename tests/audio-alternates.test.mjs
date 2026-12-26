// Les vingt armes alternatives à l'oreille, les objets spéciaux, et le mixage du Grand Siège. Personne n'écoute : on mesure.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { Siege, STEP, bible } from '../src/sim/siege.js';
import { Sound } from '../src/audio/audio.js';
import { cook } from '../src/audio/bank.js';
import { loops, ends, winds } from '../src/audio/weapons.js';
import { AFTER, ALT_CHARGE } from '../src/audio/alternates.js';
import { impulse } from '../src/audio/ambience.js';
import { roomOf } from '../src/audio/rooms.js';
import { SHEETS } from '../src/sim/grand/index.js';
import { measure, distance, closest } from '../tools/qa/measure.mjs';
import { fake, steady } from './fixtures/audio-context.mjs';
import { horde, run as fight } from './arsenal-outils.mjs';

const ALT = Object.values(bible.weapons).filter(w => w.alt), shotOf = id => `w:${id}:${loops(id) ? 'loop' : 'shot'}`;
const hear = key => { const m = measure(cook(key).channels); assert.equal(m.bad, 0, key); assert.equal(m.clip, 0, key + ' : saturé'); assert.ok(m.peak > 0.05 && m.peak <= 0.97, `${key} : crête ${m.peak}`); assert.ok(m.rms > 0.004, `${key} : niveau ${m.rms}`); assert.ok(Math.abs(m.dc) < 0.02, key + ' : décalage'); return { key, m }; };
const least = (list, db) => { const [d, a, b] = closest(list, 1)[0]; assert.ok(d >= db, `${a} et ${b} : ${d.toFixed(2)} dB`); };
const boot = () => { const c = fake(), s = steady(new Sound()); s.start({ context: c, worker: false, quality: 1 }); return { c, s }; };
const made = (s, act) => { const old = new Set(s.mixer.voices); act(); return [...s.mixer.voices].filter(v => !old.has(v)); };

test('tir, fin de tir, recharge : loin de l’arme d’origine, et chacune la sienne', () => {
  assert.equal(ALT.length, 20);
  for (const w of ALT) {
    const own = hear(shotOf(w.id)), d = distance(own.m, hear(shotOf(w.base)).m); assert.ok(d >= 6, `${w.id} et ${w.base} : ${d.toFixed(2)} dB`); assert.ok(own.m.seconds >= 0.08 && own.m.seconds <= 1.75, w.id + ' : durée');
    for (const act of ['reload', 'reloaded']) { const e = distance(hear(`h:${act}:${w.id}`).m, hear(`h:${act}:${w.family}`).m); assert.ok(e >= 6, `${act} ${w.id} : ${e.toFixed(2)} dB`); } if (!loops(w.id)) for (const n of [1, 2]) hear(`w:${w.id}:shot:${n}`); else hear(`w:${w.id}:start`);
  }
  least(ALT.map(w => hear(`w:${w.id}:end`)), 6); for (const act of ['reload', 'reloaded']) least(ALT.map(w => hear(`h:${act}:${w.id}`)), 4);
  least([...Object.keys(ALT_CHARGE), 'W053'].map(id => hear(`w:${id}:charge`)), 3); least(Object.keys(AFTER).map(k => hear('alt:' + k)), 6);
});
test('chaque suite nommée par les règles a son son', () => {
  const dir = new URL('../src/sim/weapons/', import.meta.url), kinds = new Set(); for (const f of readdirSync(dir)) for (const m of readFileSync(new URL(f, dir), 'utf8').matchAll(/\balt\(s, '(\w+)'|emit\('alt', \{ kind: '(\w+)'/g)) kinds.add(m[1] ?? m[2]);
  assert.ok(kinds.size >= 25); assert.deepEqual([...kinds].sort(), Object.keys(AFTER).sort());
});
test('aucune évolution ne rend une arme muette : 80 armes, 180 + 60 évolutions, en vraie partie', () => {
  const { s, c } = boot(), start = s.mixer.start.bind(s.mixer); let keys = []; s.mixer.start = (b, o) => { const v = start(b, o); if (v) keys.push(o.key ?? 'loop'); return v; };
  for (const w of Object.values(bible.weapons)) for (const evolution of [null, ...w.evolutions.map(e => e.id)]) {
    const g = horde({ weapon: w.id, evolution, map: 'M001' }), name = evolution ?? w.id; let fires = 0, last = -9; s.beam = null; s.update({ foes: 5, playing: true, mode: 'fight', map: 'M001', game: g });
    fight(g, winds(w.id) || g.interval > 0.7 ? 4 : 1.2, () => { c.advance(STEP); return {}; }, e => {
      keys = []; s.event(e); if (e.type !== 'fire' || (e.charging !== undefined && e.released === undefined)) return; fires++; const gap = c.currentTime - last; last = c.currentTime;
      // Un rayon qui tire sans pause garde sa boucle : il ne se rallume pas.
      if (loops(w.id)) assert.ok(keys.includes('loop') ? gap > 0.28 : s.beam, `${name} : rayon haché`); else assert.ok(keys.some(k => k.startsWith('w:')), `${name} : tir muet`);
    }); assert.ok(fires > 0, name + ' : aucun tir'); c.advance(3);
  }
  assert.equal(s.mixer.dropped, 0); assert.deepEqual(s.stats().unknown, []); s.dispose();
});
test('un skin ne passe pas par le son : le moteur ne lit jamais la peinture', () => {
  const dir = new URL('../src/audio/', import.meta.url); for (const f of readdirSync(dir)) assert.ok(!/\.paint\b|skinById/.test(readFileSync(new URL(f, dir), 'utf8')), f);
  const { s, c } = boot(), heardWith = paint => { c.advance(1); return made(s, () => s.event({ type: 'fire', weapon: 'W105', hit: true, paint })).map(v => v.key.replace(/:\d$/, '')); }; assert.deepEqual(heardWith(null), heardWith('SK01')); s.dispose();
});
test('recharge, surchauffe et refroidissement se reconnaissent d’une arme alternative à l’autre', () => {
  // « perfect » reste commun à toutes : c'est la récompense, pas l'arme. 5 dB : seuil sous la plus petite mesure (5,5).
  const own = {}; for (const act of ['reload', 'reloaded', 'overheat', 'cooled']) least(own[act] = ALT.map(w => hear(`h:${act}:${w.id}`)), 5); ALT.forEach((w, i) => least(Object.values(own).map(l => l[i]), 4));
});
test('W108 tirée par une ailière aspire avant de souffler, chacune à son compte', () => {
  const { s, c } = boot(), g = { phase: 'combat', day: 2, weapon: 'W001', gun: { heat: 0 }, pilot: { x: 0, z: 0, yaw: 0 }, gens: [], foes: [], wings: [{ index: 0, weapon: 'W108' }] }; s.update({ playing: true, mode: 'fight', map: 'M001', game: g }); assert.ok(['w:W108:charge', 'w:W108:shot:0'].every(k => s.bank.has(k) || s.bank.queue.includes(k)), 'la montée et le coup sont demandés avant le premier tir');
  const puff = (index, more) => { const v = made(s, () => s.event({ type: 'wingFire', weapon: 'W108', wing: { index }, end: { x: 1, z: -9 }, x: 1, ...more })).map(v => v.key); c.advance(0.11); return v; };
  for (let n = 0; n < 2; n++) { const one = [], two = []; for (const k of [0.25, 0.5, 0.75]) { one.push(...puff(0, { charging: k, inhale: true })); two.push(...puff(1, { charging: k, inhale: true })); } assert.deepEqual(one, ['w:W108:charge']); assert.deepEqual(two, ['w:W108:charge']); assert.deepEqual(puff(0, { hit: true }), ['w:W108:shot:0']); assert.deepEqual(puff(1, { hit: true }), ['w:W108:shot:0']); }
  assert.deepEqual(puff(0, { released: 1, charging: 1 }), ['w:W108:shot:0']); s.dispose();
});
test('charge, aspiration et relâchement', () => {
  const { s, c } = boot(), g = { phase: 'combat', day: 2, weapon: 'W108', interval: 0.22, gun: { heat: 0 }, pilot: { x: 0, z: 0, yaw: 0 }, gens: [], foes: [] }, turn = () => { s.update({ playing: true, mode: 'fight', map: 'M001', game: g }); c.advance(0.05); }, keys = e => made(s, () => s.event(e)).map(v => v.key); turn();
  // Trois temps d'aspiration : une seule montée ; puis le souffle ; puis une nouvelle montée.
  for (let i = 0; i < 2; i++) { const all = []; for (const k of [0.25, 0.5, 0.75]) { all.push(...keys({ type: 'fire', weapon: 'W108', charging: k, inhale: true })); c.advance(0.22); } assert.deepEqual(all, ['w:W108:charge']); assert.match(keys({ type: 'fire', weapon: 'W108', hit: true })[0], /^w:W108:shot/); c.advance(0.22); }
  let end = 0; for (let i = 0; i < 40; i++) end += made(s, turn).filter(v => v.key === 'w:W108:end').length; assert.equal(end, 1, 'une seule fin de tir');
  g.weapon = 'W106'; turn(); for (let i = 0; i < 3; i++) { assert.deepEqual([...keys({ type: 'chargeStart', weapon: 'W106' }), ...keys({ type: 'fire', weapon: 'W106', charging: 0 })], ['w:W106:charge']); c.advance(0.9); } assert.deepEqual(keys({ type: 'chargeStart', weapon: 'W053' }), ['w:W053:charge']);
  assert.deepEqual(keys({ type: 'alt', kind: 'bounce', x: 1, z: -9 }), ['alt:bounce']); assert.deepEqual(keys({ type: 'alt', kind: 'inconnu' }), []); s.dispose();
  for (const w of ALT) assert.ok(ends(w.id) !== loops(w.id), w.id + ' : une fin de tir, une seule'); assert.ok(winds('W106') && winds('W108') && winds('W053') && !winds('W101'));
});
test('objet spécial gagné et vitrine : courts, distincts, après la musique du résultat', () => {
  const list = ['special:weapons', 'special:skins', 'special:legends', 'showcase'].map(k => hear('fx:' + k)); least(list, 6); for (const o of list) assert.ok(o.m.seconds < 1.5, o.key);
  const { s, c } = boot(); assert.equal(s.earned([]), null); assert.equal(s.earned([{ kind: 'skins' }, { kind: 'legends' }]).key, 'fx:special:legends'); c.advance(3); s.play('win'); c.advance(0.5); const v = s.earned([{ kind: 'weapons' }]); assert.equal(v.key, 'fx:special:weapons'); assert.equal(v.bus, 'ui'); assert.ok(v.end - c.currentTime > 2.1 + 0.5, 'il attend la fin des quatre notes'); assert.deepEqual(s.stats().unknown, []); s.dispose();
});
test('Grand Siège : écho de la hauteur, horde plus lointaine, retour au siège ordinaire', () => {
  const first = d => { const top = Math.max(...d.slice(0, 44100).map(Math.abs)); return d.findIndex(v => Math.abs(v) > top * 0.6) / 44100; };
  for (const [id, sheet] of Object.entries(SHEETS)) { const [time, pre, , echoes, wet] = roomOf(`${id}@${sheet.kind}`), own = roomOf(id), vault = ['M008', 'M009'].includes(id); assert.ok(pre > own[1] && (vault || pre >= 0.26), `${id} : premier écho`); assert.ok(time > 0.8 && time <= 5 && wet > 0.1 && wet < 0.55, id); assert.ok(echoes.every(e => e < time), id); }
  const near = first(impulse('M005')[0]), high = first(impulse('M005@rempart')[0]); assert.ok(high > near + 0.1, `écho à ${near.toFixed(3)} puis ${high.toFixed(3)} s`);
  const { s, c } = boot(), foes = Array.from({ length: 20 }, (_, i) => ({ id: 'Z001', hp: 10, x: i - 10, y: 0, z: -60 })), base = { phase: 'combat', day: 3, lastDay: 10, left: 90, time: 0, hero: 'Ashley', weapon: 'W101', interval: 0.11, gun: { heat: 0 }, pilot: { x: 0, y: 17, z: 0, yaw: 0 }, gens: [], foes }, turn = (g, n = 60) => { for (let i = 0; i < n; i++) { s.update({ foes: g.foes.length, playing: true, mode: 'fight', map: 'M005', game: g }); s.bank.idle(400); c.advance(0.05); } }, level = k => s.loops.get(k)?.gain ?? 0;
  for (const k of ['bed:horde', 'bed:hordeFar']) s.bank.now(k); // cuits d'avance : une machine chargée ne doit pas changer le résultat
  turn(base); const low = level('horde'); assert.ok(low > 0.6); assert.equal(level('hordeDeep'), 0);
  const g = { ...base, grand: { sheet: SHEETS.M005, crowd: Array(200) } }; turn(g); assert.ok(level('horde') < low * 0.3, 'la foule de la plaine recule'); assert.ok(level('hordeDeep') > 0.35 && level('hordeDeep') < low * 0.75, 'elle gronde, plus bas qu’au sol'); assert.equal(level('hordeFar'), 0); assert.ok(s.loops.get('hordeDeep').v.nodes.some(n => n.frequency?.value < 2000)); assert.equal(s.hall, 'M005@' + SHEETS.M005.kind); assert.equal(s.placed, 'M005');
  // Au pied du mur et sur le chemin de ronde, elle revient au premier plan.
  turn({ ...g, foes: foes.map(f => ({ ...f, y: 17, z: -6 })) }); assert.ok(level('horde') > 0.6); turn(base); assert.equal(s.hall, 'M005'); assert.equal(level('hordeDeep'), 0);
  // Une seconde de silence d'abord : la horde crie au hasard, et le même cri à moins de 60 ms du précédent est refusé.
  turn(g, 4); c.advance(1); const far = made(s, () => s.play('foe:Z001:approach', 0, { z: -120 }))[0], close = made(s, () => { c.advance(1); s.play('foe:Z001:approach', 0, { z: -20 }); })[0]; assert.ok(far.g.gain.value < close.g.gain.value * 0.5); s.dispose();
});
