// Ce qui tombait entre deux parties : évolutions qui affaiblissent l'arme, jour dit à la reprise, plan de la boutique au téléphone, étals en anglais, décisions d'une sauvegarde abîmée.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Siege, STEP, bible } from '../src/sim/siege.js';
import { stow } from '../src/sim/arms.js';
import { openShop } from '../src/sim/shop.js';
import { spread } from '../src/ui/plan.js';
import { offerText } from '../src/ui/offers.js';
import { shop } from '../src/ui/screens/evening.js';
import { english, setLang, t } from '../src/ui/text.js';
import { Journal, replay } from '../src/ui/journal.js';
import { blank, Profile } from '../src/meta/profile.js';
import { choose } from '../src/meta/campaign.js';
import { aimAt } from './arsenal-outils.mjs';

// Dégâts en huit secondes sur des cibles qui tiennent. La pilote reste au milieu du rail ; held : gâchette tenue, sinon deux secondes sur quatre.
const SCENES = [[['Z001', 0, -6], ['Z021', 0.3, -9], ['Z001', -1.2, -8], ['Z001', 1.2, -8]], [['Z021', 0, -14], ['Z001', 1, -16]]];
const output = (weapon, evolution, crowd, held, seconds = 8) => {
  const s = new Siege({ seed: 7, weapon, evolution }); s.startDay(); s.queue = []; s.left = 9999; s.weather = 'MET01'; const l = crowd.map(([id, x, z]) => Object.assign(s.spawn(id, x, z, { hp: 1e8 }), { max: 1e8, dps: 0, shield: 0, plate: 0 })), at = l.map(f => [f.x, f.z]);
  for (let i = 0; i < seconds / STEP; i++) { s.step(STEP, { fire: held || i * STEP % 4 < 2, aim: aimAt(s, l[0]), move: -Math.sign(Math.round(s.pilot.u)) }); l.forEach((f, k) => { [f.x, f.z] = at[k]; f.y = 0; }); s.drain(); } return l.reduce((n, f) => n + 1e8 - f.hp, 0);
};
test('240 évolutions : aucune ne fait moins bien que l’arme nue dans tous les cas à la fois', () => {
  const lost = []; let seen = 0; for (const w of Object.values(bible.weapons)) {
    const base = SCENES.map(c => [true, false].map(h => output(w.id, null, c, h)));
    for (const e of w.evolutions) { seen++; if (!SCENES.some((c, i) => [true, false].some((h, k) => base[i][k] > 0 && output(w.id, e.id, c, h) >= base[i][k] * 0.995))) lost.push(`${e.id} ${e.text}`); }
  } assert.equal(seen, 240); assert.deepEqual(lost, []);
});
test('Overcharge du W053 : jamais moins que l’arme nue en tir tenu, plus quand la charge est pleine', () => {
  for (const crowd of SCENES) assert.ok(output('W053', 'W053-E01', crowd, true, 20) >= output('W053', null, crowd, true, 20));
  const once = (evolution, seconds) => { const s = new Siege({ seed: 7, weapon: 'W053', evolution }); s.startDay(); s.queue = []; const f = Object.assign(s.spawn('Z021', 0, -14, { hp: 1e8 }), { max: 1e8 }); for (let i = 0; i < seconds / STEP + 20; i++) { s.step(STEP, { fire: i * STEP < seconds, aim: aimAt(s, f) }); s.drain(); } return 1e8 - f.hp; }; // une seule lance
  const full = once('W053-E01', 1.05) / once(null, 0.5); assert.ok(full > 2.2 && full < 2.8, `×${full.toFixed(2)}`);
});
test('reprise : le jour en cours est dit pendant la relecture, dans les deux langues', async () => {
  const c = { seed: 3 }, s = new Siege(c), j = new Journal(c); s.startDay(); j.act('startDay'); for (let i = 0; i < 40; i++) s.step(STEP, j.step({ fire: i % 2 > 0 })); const said = []; await replay(j.text(s), q => new Siege(q), STEP, (v, at) => said.push(t('load.replay.at', at)));
  assert.equal(said[0], 'On reprend : jour 1 sur 1'); await english(); setLang('en'); assert.equal(t('load.replay.at', { day: 12, days: 20 }), 'Picking up: day 12 of 20'); setLang('fr');
});
// Les cases du plan, lues dans la page. Sur un téléphone de 667 à 932 px de large et sur un écran d'ordinateur, une case prend au plus 10,9 % de la largeur et 24 % de la hauteur.
test('boutique : sur les 20 cartes, en siège normal comme en Grand Siège, aucune case n’en recouvre une autre', () => {
  for (const map of Object.keys(bible.maps)) for (const scale of [null, 'grand']) {
    const s = new Siege({ map, scale, seed: 2 }), html = shop.view({ app: { game: s, options: { learned: {} } } }, {}).raw, l = [...html.matchAll(/<button class="slot [^>]*style="left:([\d.]+)%;top:([\d.]+)%/g)].map(m => [Number(m[1]), Number(m[2])]); assert.equal(l.length, s.map.slots.length, map);
    l.forEach((a, i) => { assert.ok(a[0] > 5.4 && a[0] < 94.6 && a[1] > 12 && a[1] < 88.1, `${map} ${a}`); for (const b of l.slice(0, i)) assert.ok(Math.abs(a[0] - b[0]) > 10.8 || Math.abs(a[1] - b[1]) > 23.9, `${map} ${scale ?? 'normal'} : ${a} sur ${b}`); });
  }
  const far = [{ x: 20, y: 40 }, { x: 70, y: 60 }]; assert.deepEqual(spread(far), far, 'des cases déjà écartées ne bougent pas');
});
test('étals en anglais : ni phrase ni avant/après en français', async () => {
  await english(); setLang('en'); try {
    const left = new Set(), kinds = new Set(), french = /[éèàùêçâîôÉ]|\b(soit|demain|sans|puis|recharge|puissance|chaque|toutes|une|les|par)\b/i;
    for (let seed = 1; seed < 90; seed++) { const s = new Siege({ seed, shopLevel: 10 }); s.startDay(); s.endDay(); if (seed % 2) stow(s, 'W010'); s.gens[0].hp -= 40; s.credits = 9999; openShop(s); for (const o of s.stalls) kinds.add(o.kind); for (const versus of [false, true]) for (const m of shop.view({ app: { game: s, options: { learned: {} } } }, { versus }).raw.matchAll(/>([^<>]+)</g)) if (french.test(m[1])) left.add(m[1].trim()); }
    assert.ok(['weapon', 'secondary', 'drone', 'defense', 'armor', 'tech', 'supply', 'card'].every(k => kinds.has(k)), [...kinds].join()); assert.deepEqual([...left], []); assert.equal(offerText('Alerte 1,6 s'), 'Warning 1.6 s');
    const last = new Siege({ mode: 'MODE012', seed: 1 }), html = shop.view({ app: { game: last, options: { learned: {} } } }, { gen: last.gens[0].uid }).raw; assert.match(html, /The Last One/); assert.doesNotMatch(html, /Le Dernier/);
  } finally { setLang('fr'); } assert.equal(offerText('Demain sans'), 'Demain sans');
});
test('décision changée : une sauvegarde au suivi abîmé rend quand même la réputation, sans nombre impossible', () => {
  for (const moved of ['x', 7, { steel: { F06: 'x', F03: 900 } }, null]) {
    const p = new Profile(blank()); p.data.campaign.chapter = 20; choose(p, 'steel', 'sign'); p.data.campaign.moved = moved; const before = { ...p.data.factions }; assert.ok(choose(p, 'steel', 'take')); for (const [f, v] of Object.entries(p.data.factions)) assert.ok(Number.isInteger(v) && Math.abs(v) <= 100, `${f} ${v}`); assert.equal(p.data.factions.F06, Math.max(-100, before.F06 - 20 - 15));
  }
});
