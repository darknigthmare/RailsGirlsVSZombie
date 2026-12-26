// Combo : quatre parties de musique à 10, 25, 50 et 100 éliminations. Mesurées, comptées, et retirées proprement.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Sound } from '../src/audio/audio.js';
import { cook } from '../src/audio/bank.js';
import { TRACKS } from '../src/audio/tracks.js';
import { COMBO, tierOf, bar, comboBar, comboKeys, barTime, keyOf, rateOf } from '../src/audio/compose.js';
import { COMBO_MIX } from '../src/audio/music.js';
import { measure } from '../tools/qa/measure.mjs';
import { fake, steady } from './fixtures/audio-context.mjs';

const world = (more = {}) => ({ phase: 'combat', day: 4, lastDay: 10, left: 90, time: 0, hero: 'Ashley', weapon: 'W001', weather: 'MET02', combo: 0, gun: { heat: 0 }, pilot: { x: 0, y: 0, z: 0, yaw: 0 }, gens: [{ id: 'GEN01', slot: 0, x: 2, z: -8, hp: 100, max: 100, off: 0 }], foes: [], map: { obstacles: [] }, ...more });
const boot = (quality = 1) => { const c = fake(), s = steady(new Sound()); s.start({ context: c, worker: false, quality }); return { c, s }; };
const ready = (s, id) => { const tr = TRACKS[id]; for (const k of [...s.player.load(id), ...comboKeys(tr)]) s.bank.now(k); };
const LEVELS = [0.62, 0.95, 0.9, 0.62, 0.95];
// Une mesure rendue à plat : cinq couches au complet, plus les parties du combo jusqu'au palier voulu.
function mix(tr, tier) {
  const B = barTime(tr), len = Math.ceil((B + 0.3) * 44100), out = [new Float32Array(len), new Float32Array(len)];
  for (const n of [...bar(tr, 1), ...comboBar(tr, 1).filter(n => n.tier <= tier)]) { const ch = cook.kept(keyOf(n)), r = n.kit ? 1 : rateOf(n), at = Math.floor(n.at * 44100), stop = n.kit ? Infinity : n.long * 44100, g = n.v * (n.tier ? COMBO_MIX[n.tier - 1] : LEVELS[n.layer]); for (const c of [0, 1]) { const d = ch[c] ?? ch[0]; for (let j = 0; at + j < len && j * r < d.length; j++) out[c][at + j] += d[Math.floor(j * r)] * g * (j > stop ? Math.exp((stop - j) / 2205) : 1); } }
  return measure(out);
}
cook.kept = (kept => k => kept.get(k) ?? kept.set(k, cook(k).channels).get(k))(new Map());

test('chaque palier s’entend même quand les cinq couches jouent', () => {
  assert.deepEqual(COMBO, [10, 25, 50, 100]); assert.deepEqual([0, 9, 10, 24, 25, 50, 99, 100, 400].map(tierOf), [0, 0, 1, 1, 2, 3, 3, 4, 4]);
  for (const id of ['M001', 'M009', 'M012', 'B05']) { let was = mix(TRACKS[id], 0); for (let t = 1; t <= 4; t++) { const now = mix(TRACKS[id], t), floor = m => 1e-3 * m.total.reduce((a, b) => a + b) / 18, f = floor(now), up = Math.max(...[...now.total].map((v, i) => 10 * Math.log10((v + f) / (was.total[i] + f)))); assert.ok(up >= 3, `${id}, palier ${t} : ${up.toFixed(1)} dB dans la bande qui monte le plus`); assert.ok(now.rms / was.rms < 1.6, `${id}, palier ${t} : trop fort`); was = now; } }
});
test('un palier s’ouvre au temps suivant et le combo rompu se retire partie par partie', () => {
  const { s, c } = boot(), g = world(); ready(s, 'M001'); const run = (n, combo) => { g.combo = combo; const seen = []; for (let i = 0; i < n; i++) { s.update({ level: 0, playing: true, mode: 'fight', map: 'M001', game: g }); c.advance(0.02); seen.push(s.player.deck?.tier); } return seen; }, beat = 60 / TRACKS.M001.bpm;
  run(200, 0); const d = s.player.deck, on = () => d.spree.map(n => (n.gain.log.at(-1)?.[1] ?? 0) > 0); assert.equal(d.tier, 0); assert.deepEqual(on(), [false, false, false, false]);
  [[10, 1], [25, 2], [50, 3], [100, 4]].forEach(([n, t]) => { const seen = run(Math.ceil((beat + 0.1) / 0.02), n), pressure = s.player.pressure; assert.equal(seen.at(-1), t, `combo ${n}`); assert.equal(on().filter(Boolean).length, t); assert.equal(pressure, 1, 'le combo ne passe plus par la pression'); });
  // Rompu : quatre temps pour tout retirer, une partie à la fois, sans toucher aux cinq couches.
  const low = [...d.on], fall = run(Math.ceil((beat * 5) / 0.02), 0), steps = fall.filter((v, i) => v !== fall[i - 1]); assert.deepEqual(steps, [4, 3, 2, 1, 0]); assert.deepEqual(on(), [false, false, false, false]); assert.deepEqual(d.on, low); c.advance(4); run(2, 0); assert.ok(![...s.mixer.voices].some(v => v.bus === 'music' && v.end < c.currentTime));
  // Hors combat, rien.
  g.combo = 100; for (let i = 0; i < 40; i++) { s.update({ mode: 'title', game: null }); c.advance(0.05); } assert.equal(s.player.tier, 0); s.dispose();
});
test('combo 100 et pression maximale : la musique reste sous son plafond de voix et garde les parties du combo', () => {
  for (const [quality, most] of [[1, 24], [0, 12]]) { const { s, c } = boot(quality), g = world({ combo: 100 }); ready(s, 'M001'); let top = 0; const heard = new Set(); for (let i = 0; i < 900; i++) { s.update({ level: 4, playing: true, mode: 'fight', map: 'M001', game: g }); const m = [...s.mixer.voices].filter(v => v.bus === 'music'); top = Math.max(top, m.length); for (const v of m) for (const [k, n] of (s.player.deck?.spree ?? []).entries()) if ([...v.nodes].some(o => o.out.has(n))) heard.add(k); c.advance(0.02); } assert.ok(top <= most, `${top} voix de musique`); assert.equal(heard.size, 4, 'les quatre parties jouent'); s.dispose(); }
});
