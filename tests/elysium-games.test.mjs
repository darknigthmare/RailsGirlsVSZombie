// Les douze mini-jeux : contenu annoncé par la bible, parties qui se terminent, dessin sans erreur, règles honnêtes.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bible } from '../src/sim/core.js';
import { Profile } from '../src/meta/profile.js';
import { RHYTHM_TRACKS } from '../src/audio/compose.js';
import * as life from '../src/ui/elysium/life.js';
import { blank } from '../src/ui/elysium/games/kit.js';
const ids = Array.from({ length: 12 }, (_, i) => 'MG' + String(i + 1).padStart(2, '0')), GAMES = Object.fromEntries(await Promise.all(ids.map(async id => [id, await import(`../src/ui/elysium/games/${id.toLowerCase()}.js`)])));
// Toile factice : tout appel est accepté, toute valeur non finie est une faute.
const canvas = () => { const seen = { calls: 0 }, grad = { addColorStop(k, c) { assert.ok(k >= 0 && k <= 1 && typeof c === 'string', 'dégradé'); assert.ok(!/NaN|undefined/.test(c), c); } }, store = {}; return [new Proxy(store, { get(o, k) { if (k in o) return o[k]; if (k === 'measureText') return s => ({ width: String(s).length * 11 }); return (...a) => { seen.calls++; for (const v of a) if (typeof v === 'number') assert.ok(Number.isFinite(v), `${String(k)}(${a})`); if (/^create/.test(String(k))) return grad; }; }, set(o, k, v) { if (typeof v === 'number') assert.ok(Number.isFinite(v), String(k)); if (typeof v === 'string') assert.ok(!/NaN|undefined/.test(v), `${String(k)} = ${v}`); o[k] = v; return true; } }), seen]; };
const play = (id, o, dt = 1 / 60, max = 240) => { const p = new GAMES[id].Play(o); while (!p.done && p.t < max) p.tick(dt, { ...blank(), ...p.auto() }); return p; };

test('chaque mini-jeu porte le contenu de la bible', () => {
  const n = id => GAMES[id].variants.length; assert.deepEqual(Object.keys(bible.minigames), ids);
  assert.equal(new Set(GAMES.MG01.COURTS?.map(c => c.name) ?? GAMES.MG01.variants.map(v => v.text.split('.')[0])).size, 5); assert.equal(n('MG02'), 30); assert.deepEqual(GAMES.MG02.variants.map(v => v.track), RHYTHM_TRACKS.map(t => t.id)); assert.equal(n('MG03'), 20); assert.equal(n('MG04'), 30); assert.ok(n('MG05') >= 5); for (const k of ['301', '501', 'Cricket']) assert.ok(GAMES.MG06.variants.some(v => v.name.includes(k)), k);
  assert.equal(n('MG07'), 6); assert.equal(n('MG08'), 5); assert.equal(n('MG09'), 5); assert.equal(n('MG10'), 5); assert.equal(n('MG11'), 20); assert.equal(GAMES.MG12.PRIZES.length, 40); assert.equal(new Set(GAMES.MG12.PRIZES.map(p => p.name)).size, 40);
  for (const id of ids) { const v = GAMES[id].variants; assert.equal(new Set(v.map(q => q.name)).size, v.length, id); for (const q of v) assert.ok(q.name && q.text?.length > 8, `${id} ${q.name}`); assert.ok(GAMES[id].rules.length > 40, id); }
});
for (const id of ids) test(`${id} ${bible.minigames[id].name} : toutes les épreuves se terminent, et se gagnent`, () => {
  const { variants } = GAMES[id]; let won = 0; for (let v = 0; v < variants.length; v++) for (const level of variants.length > 12 && v % 4 ? [1] : [1, 2, 3]) { const p = play(id, { level, variant: v, seed: 3 + v }); assert.ok(p.done, `${id} ${variants[v].name} niveau ${level} ne finit pas`); assert.ok(Number.isInteger(p.score) && p.score >= 0, `${id} ${v} score ${p.score}`); assert.ok(p.stars >= 0 && p.stars <= 3); if (p.won) won++; } assert.ok(won > 0);
});
test('chaque mini-jeu se termine aussi quand personne ne touche à rien', () => { for (const id of ids.filter(i => !['MG03', 'MG12', 'MG06'].includes(i))) { const p = new GAMES[id].Play({ seed: 9 }); while (!p.done && p.t < 400) p.tick(1 / 20, blank()); assert.ok(p.done, id); assert.ok(p.stars <= 1, `${id} : ${p.stars} étoiles sans jouer`); } });
test('chaque épreuve se dessine, du début à la fin, sans valeur absente', () => { for (const id of ids) for (let v = 0; v < GAMES[id].variants.length; v++) { const [g, seen] = canvas(), p = new GAMES[id].Play({ level: 1 + v % 3, variant: v, seed: v + 1 }); let n = 0; while (!p.done && p.t < 240) { p.tick(1 / 30, { ...blank(), ...p.auto() }); if (n++ % 120 === 5) { p.draw(g); p.effects(g); } } p.draw(g); assert.ok(seen.calls > 40, `${id} ${v}`); } });
test('la mode est notée sur la cohérence, jamais sur la personne', () => { const { Play, grade, THEMES, RACK, SLOTS } = GAMES.MG03, pieces = SLOTS.map(s => RACK[s][0]); assert.equal(grade.length, 2); const marks = new Set(['Ashley', 'Bianca', 'Morgan', 'Yuki'].map(who => play('MG03', { variant: 4, seed: 8, who }).score)); assert.equal(marks.size, 1); assert.ok(THEMES.every(t => JSON.stringify(grade(pieces, t)).length > 2)); assert.ok(Play); });
test('la photo ne connaît que le cadre : changer de modèle ne change pas la note', () => { for (const v of [0, 7, 20]) { const s = ['Ashley', 'Bianca', 'Freya'].map(who => { const p = new GAMES.MG04.Play({ variant: v, seed: 5, who }); p.x = p.head(0).x; p.y = p.head(0).y + 20; return p.judge().total; }); assert.equal(new Set(s).size, 1); } });
test('la pince est honnête : la prise suit le centrage, et le cinquième essai est garanti', () => {
  const { grip, PRIZES, Play } = GAMES.MG12; for (const o of PRIZES) { assert.ok(grip(o, 0) > grip(o, o.w * 0.3)); assert.equal(grip(o, 70), 0); assert.ok(grip(o, 0) <= 1); }
  for (let v = 0; v < 4; v++) for (let seed = 1; seed < 26; seed++) { const p = new Play({ variant: v, seed, level: 1 + seed % 3 }); while (!p.done && p.t < 300) { const press = new Set(), hold = new Set(); if (p.phase === 'vise') { if (p.tries < 4 && p.x < 500) press.add('ok'); else if (p.x < 700 && p.tries >= 4) hold.add('right'); else press.add('ok'); } p.tick(1 / 60, { ...blank(), press, hold }); } assert.ok(p.done); assert.equal(p.tries, 5); assert.ok(p.won_.length >= 1, `vitrine ${v}, graine ${seed}`); }
});
test('les fléchettes lisent la cible comme il faut', () => { const { hit, spotOf, ORDER } = GAMES.MG06; for (const n of ORDER) for (const m of [1, 2, 3]) assert.deepEqual([hit(...spotOf(n, m)).n, hit(...spotOf(n, m)).m], [n, m]); assert.equal(hit(0, 0).points, 50); assert.equal(hit(2, 0).points, 0); });
test('les scores sont gardés, les jetons donnés, et rien ne coûte d’argent réel', () => { const p = new Profile(), r0 = p.data.resources.R06, r = p.minigame('MG07', { score: 500, won: true, level: 2 }); assert.ok(p.data.resources.R06 > r0 && r.record); life.keepScore(p, 'MG07', 1, 2, { stars: 2, score: 500 }); life.keepScore(p, 'MG07', 1, 1, { stars: 1, score: 200 }); assert.deepEqual(life.scoreOf(p, 'MG07', 1), { stars: 2, best: 500, level: 2 }); assert.ok(!/€|\beuros?\b|\bdollars?\b/i.test(JSON.stringify(ids.map(i => [GAMES[i].variants, GAMES[i].rules])))); });
test('au doigt, toucher l’image renvoie la balle du volley', () => {
  const run = key => { const p = new GAMES.MG01.Play({ level: 2, variant: 0, seed: 4 }); let hits = 0; while (!p.done && p.t < 240) { const a = p.auto(), press = new Set(a.press.has('ok') ? key : []), before = p.last; p.tick(1 / 60, { ...blank(), hold: a.hold, press }); if (press.size && p.last !== before) hits++; } return [hits, p.score, p.stars]; }; const keys = run(['ok']), finger = run(['tap']), none = run([]); assert.ok(finger[0] > 0 && finger[0] >= keys[0] - 1, `${finger} ${keys}`); assert.equal(none[0], 0);
});
test('verser demande un nouvel appui : la touche qui a choisi l’ingrédient ne renverse pas le pichet', () => {
  const { Play, variants } = GAMES.MG11, p = new Play({ level: 1, variant: 5, seed: 2 }); assert.equal(variants[5].name, 'Riz de Yuki'); const ok = new Set(['ok']); while (p.phase === 'choix') { const a = p.auto(); p.tick(1 / 60, { ...blank(), press: a.press, hold: a.press }); } assert.equal(p.phase, 'V');
  for (let i = 0; i < 40; i++) p.tick(1 / 60, { ...blank(), hold: ok }); p.tick(1 / 60, blank()); assert.equal(p.phase, 'V'); assert.equal(p.g.p, 0); assert.equal(p.marks.length, 0); p.tick(1 / 60, { ...blank(), press: ok, hold: ok }); assert.ok(p.g.p > 0);
});
test('les règles disent les vrais nombres et les vraies touches', async () => {
  const { controls } = await import('../src/ui/elysium/games/shell.js'), said = l => Object.fromEntries(controls(GAMES.MG04, 'key', 1, l).map(([k, n]) => [n, k])); assert.deepEqual([said('azerty')['−'], said('azerty')['↺'], said('azerty')['↻']], ['Q', 'A', 'Z']); assert.deepEqual([said('qwerty')['−'], said('qwerty')['↺'], said('qwerty')['↻']], ['A', 'Q', 'W']);
  assert.match(GAMES.MG06.variants.find(v => v.name.includes('Tout différent')).text, /Sept nombres/); assert.equal(new GAMES.MG07.Play({ variant: 4, seed: 1 }).lanes.length, 7); assert.match(GAMES.MG07.variants[4].text, /sept voies/);
  for (const id of ids) for (const d of ['key', 'pad', 'touch']) { const c = controls(GAMES[id], d, 2); assert.ok(c.length && c.every(([k, n]) => k && n), `${id} ${d}`); }
});
