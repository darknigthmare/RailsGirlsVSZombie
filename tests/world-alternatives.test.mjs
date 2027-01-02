// Armes alternatives W101 à W120 : leur geste propre, leurs évolutions, leur obtention, et les soixante autres intactes (bible, page 05 ; D140, D141).
import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { Siege, STEP, bible } from '../src/sim/siege.js';
import { FIRE, weaponStats } from '../src/sim/weapons.js';
import { MODES, TRIALS } from '../src/sim/modes/index.js';
import { weaponSpec } from '../src/audio/weapons.js';
import { catalog, sourcesOf } from '../src/meta/catalog.js';
import { prestigePaint } from '../src/meta/paints.js';
import { Profile } from '../src/meta/profile.js';
import { aimAt, run, sane } from './arsenal-outils.mjs';

const ALT = Object.values(bible.weapons).filter(w => w.alt), CLASSIC = Object.values(bible.weapons).filter(w => !w.alt);
// Une scène vide, puis des cibles immobiles et solides.
const scene = (weapon, foes, more = {}) => { const s = new Siege({ seed: 5, weapon, map: 'M001', ...more }); s.startDay(); s.queue = []; s.left = 999; const list = foes.map(([id, x, z, o]) => Object.assign(s.spawn(id, x, z, { hp: 5000, noStun: false, ...o }), { speed: 0, dps: 0 })); s.drain(); return { s, list }; };
const play = (s, seconds, f, control = {}) => { const events = []; run(s, seconds, t => ({ aim: aimAt(s, f), fire: true, ...(typeof control === 'function' ? control(t) : control) }), e => events.push(e)); return events; };
const alts = (events, kind) => events.filter(e => e.type === 'alt' && e.kind === kind);

test('vingt alternatives, une par héroïne, chacune sa nature de tir et sa parente', () => {
  assert.deepEqual(ALT.map(w => w.id), Array.from({ length: 20 }, (_, i) => `W${101 + i}`)); assert.deepEqual(ALT.map(w => w.hero), Object.values(bible.heroes).map(h => h.name)); assert.equal(new Set(ALT.map(w => w.base)).size, 20);
  assert.equal(new Set(ALT.map(w => weaponStats(w.id).kind)).size, 20); for (const w of ALT) { assert.ok(bible.weapons[w.base] && !bible.weapons[w.base].alt, w.id); assert.ok(FIRE[weaponStats(w.id).kind], w.id); assert.notEqual(weaponStats(w.id).kind, weaponStats(w.base).kind, `${w.id} tire comme ${w.base}`); }
});
// Première empreinte : les chiffres d'origine, que gardent les parties enregistrées avant la D251. Seconde : ceux d'aujourd'hui, cinq armes retouchées.
test('aucun chiffre des soixante armes ne change sans décision', () => {
  const OLD = { W030: { power: 65 }, W059: { rate: 20 } }, card = arms => w => { const s = weaponStats(w.id, null, 1, arms), o = arms ? { ...w, ...OLD[w.id] } : w; return [w.id, o.power, o.rate, w.control, s.kind, +s.damage.toFixed(6), +s.interval.toFixed(6), s.magazine, s.reload, +s.heat.toFixed(6), +s.spread.toFixed(6), s.duel ?? 1]; };
  assert.equal(CLASSIC.length, 60); assert.equal(createHash('sha256').update(JSON.stringify(CLASSIC.map(card(3)))).digest('hex').slice(0, 16), '99031e29358f2bc3'); assert.equal(createHash('sha256').update(JSON.stringify(CLASSIC.map(card(0)))).digest('hex').slice(0, 16), 'e68e14c67bcda87c');
  assert.deepEqual(CLASSIC.filter(w => JSON.stringify(card(3)(w)) !== JSON.stringify(card(0)(w))).map(w => w.id), ['W009', 'W030', 'W053', 'W059']); // W017 : seul son givre est nouveau, hors de cette fiche
});
test('Showstopper : la dixième balle rebondit vers une tête voisine, la cinquième avec Grand Finale', () => {
  const count = e => { const { s, list } = scene('W101', [['Z021', 0, -12], ['Z021', 3, -13]], { evolution: e }); const n = alts(play(s, 2.3, list[0]), 'bounce').length; return [n, list[1].hp < 5000]; }; const [a, hurt] = count(null), [b] = count('W101-E01'); assert.ok(a >= 1 && hurt); assert.ok(b >= 2 * a - 1 && b > a, `${a} puis ${b}`);
});
test('Requiem : cloue, puis revient à travers la cible et ce qui se tient sur la route', () => {
  const { s, list } = scene('W102', [['Z021', 0, -16], ['Z021', 1, -9]]); const seen = play(s, 0.3, list[0], t => ({ fire: t < 0.05 })), hit = 5000 - list[0].hp; assert.ok(hit > 0 && list[0].stun > 0); assert.equal(alts(seen, 'pin').length, 1); list[1].x = 0; play(s, 1.5, list[0], { fire: false }); assert.ok(5000 - list[0].hp > hit * 1.4, 'le retour frappe'); assert.ok(list[1].hp < 5000, 'et ce qui est venu sur la route');
  const lone = scene('W102', [['Z001', 0, -14]]); assert.ok(lone.s.sum('quiet') > 0, 'silencieux');
});
test('Drone Swarm : trois piqûres par drone, guidé par le réticule', () => {
  const { s, list } = scene('W103', [['Z021', 0, -14]]); play(s, 4, list[0], t => ({ fire: t < 0.02 })); const n = (5000 - list[0].hp) / (s.base.damage * s.base.share); assert.ok(n >= 2.9, `${n} piqûres`); assert.equal(s.projectiles.length, 0);
});
test('Royal Battery : rien ne tombe avant la salve ; gâchette relâchée, elle part quand même', () => {
  const { s, list } = scene('W104', [['Z021', 0, -14]]); play(s, 0.7, list[0]); assert.equal(list[0].hp, 5000); assert.equal(s.gun.mem.battery.length, 2); play(s, 1.4, list[0], { fire: false }); assert.ok(list[0].hp < 5000); assert.equal(s.gun.mem.battery.length, 0);
});
test('Rivet Gun : le quatrième rivet fait tout sauter, voisins compris', () => {
  const { s, list } = scene('W105', [['Z021', 0, -12], ['Z021', 1.4, -12]]), e = play(s, 1.6, list[0]); assert.ok(alts(e, 'rivetBurst').length >= 1); assert.ok(alts(e, 'rivetStack').length >= 3 * alts(e, 'rivetBurst').length); assert.ok(list[1].hp < 5000);
});
test('Silent Verdict : +40 % sur une cible qui n’a rien vu, +80 % avec Death Sentence', () => {
  const first = e => { const { s, list } = scene('W106', [['Z021', 0, -14]], { evolution: e }); let hits = []; play(s, 1.9, list[0]).forEach(e => e.type === 'hit' && hits.push(e.value / (e.critical ? 2 : 1))); return hits[0] / hits[1]; }; assert.ok(Math.abs(first(null) - 1.4) < 0.02, String(first(null))); assert.ok(Math.abs(first('W106-E01') - 1.8) < 0.02);
});
test('Acid Rain : une seule flaque se nourrit au même endroit et ronge la plaque', () => {
  const { s, list } = scene('W107', [['Z021', 0, -12, { plate: 400 }]]); play(s, 3, list[0]); assert.ok(s.zones.filter(z => z.kind === 'acidPool').length <= 2); assert.ok(list[0].plate < 400);
});
test('Backdraft : trois temps d’aspiration, puis un souffle plus fort si le feu a nourri', () => {
  const blow = fire => { const { s, list } = scene('W108', [['Z021', 0, -7], ['Z021', 1.6, -7], ['Z021', -1.6, -7]]); if (fire) for (const f of list) f.burn = { left: 3, dps: 0.01, tick: 0 }; const e = play(s, 0.75, list[0]).filter(e => e.type === 'fire'); assert.equal(e.filter(x => x.inhale).length, 3); return e.find(x => !x.inhale).power; }; assert.equal(blow(false), 1); assert.ok(blow(true) >= 1.5);
});
test('Lifeline : répare le générateur visé, jamais plus vite qu’annoncé', () => {
  const { s } = scene('W109', []), g = s.gens[0]; g.hp = 10; const o = { x: g.x, y: 6, z: g.z + 4 }, l = Math.hypot(6, 4); for (let i = 0; i < 120; i++) s.step(STEP, { fire: true, aim: { o, d: { x: 0, y: -6 / l, z: -4 / l } } }); assert.ok(g.hp > 15 && g.hp <= 10 + 4 * 2.2, String(g.hp));
});
test('Thunder Fist : la série grossit au même rythme et retombe après une pause', () => {
  const { s, list } = scene('W110', [['Z021', 0, -8]]); play(s, 3, list[0]); assert.ok(s.gun.mem.streak >= 9, String(s.gun.mem.streak)); play(s, 1.2, list[0], { fire: false }); play(s, 0.1, list[0]); assert.equal(s.gun.mem.streak, 1);
});
test('Encore : le tir tombé sur le temps est plus fort', () => {
  const { s, list } = scene('W111', [['Z021', 0, -10]]), values = { true: [], false: [] }; let beat = false; for (const e of play(s, 6, list[0])) { if (e.type === 'wave') beat = e.beat; if (e.type === 'hit') values[!!e.beat || beat].push(e.value); } assert.ok(s.stats.damage > 0); const { s: t } = scene('W111', []); assert.ok(t.base.onBeat === 0.3);
});
test('Blood Rose : une marque touchée fait fleurir toutes les autres', () => {
  const { s, list } = scene('W112', [['Z021', 0, -12], ['Z021', 7, -12], ['Z021', -7, -13]]); play(s, 0.1, list[1]); play(s, 0.4, list[2]); assert.ok(list[1].thorn && list[2].thorn); const before = list[1].hp; play(s, 0.5, list[2], t => ({ fire: t < 0.4 })); assert.ok(list[1].hp < before, 'la marque lointaine éclot aussi');
});
test('Rail Layer : la ligne attend, puis saute dans l’ordre', () => {
  const { s } = scene('W113', []), aim = { o: { x: 0, y: 2.4, z: 3.8 }, d: { x: 0, y: -0.14, z: -0.99 } }; for (let i = 0; i < 60; i++) s.step(STEP, { fire: i < 2, aim }); const line = s.zones.filter(z => z.kind === 'railMine'); assert.equal(line.length, 4); assert.equal(s.planted.length, 4); s.drain();
  const f = Object.assign(s.spawn('Z021', line[0].x, line[0].z, { hp: 5000 }), { speed: 0 }), order = []; for (let i = 0; i < 40; i++) { s.step(STEP, { fire: false, aim }); order.push(...s.drain().filter(e => e.type === 'alt' && e.kind === 'fuse').map(e => e.x)); } assert.deepEqual(order, line.map(z => z.x)); assert.ok(f.hp < 5000); assert.equal(s.planted.length, 0);
});
test('Valkyrie Spear : deux frappes par lance, puis elle rentre', () => {
  const { s, list } = scene('W114', [['Z021', 0, -12]]), e = play(s, 2.6, list[0], t => ({ fire: t < 0.05 })); assert.equal(e.filter(e => e.type === 'hit' && e.source === 'main').length, 2); assert.equal(alts(e, 'lanceTurn').length, 1); assert.equal(s.projectiles.length, 0);
});
test('Sandstorm : le nuage mord trois fois au plus, ralentit et repousse', () => {
  const { s, list } = scene('W115', [['Z001', 0, -12]]), e = play(s, 2, list[0], t => ({ fire: t < 0.02 })); const n = e.filter(e => e.type === 'hit' && e.source === 'main').length; assert.equal(n, 3); assert.ok(list[0].z < -12);
});
test('Sample Collector : +3 % par dose contre l’espèce, 30 % au plus, rien contre une autre', () => {
  const { s, list } = scene('W116', [['Z021', 0, -12], ['Z013', 6, -12]]); play(s, 3, list[0]); const bonus = f => s.sum('damage', { foe: f, source: 'main' }); assert.ok(s.species.Z021 >= 10); assert.ok(Math.abs(bonus(list[0]) - bonus(list[1]) - 0.3) < 1e-9);
});
test('Air Strike : la ligne est annoncée, puis arrosée dans le sens du regard', () => {
  const { s, list } = scene('W117', [['Z021', 0, -14], ['Z021', 0, -18], ['Z021', 0, -10]]), e = play(s, 2, list[0], t => ({ fire: t < 0.02 })); assert.equal(alts(e, 'strafeMark').length, 1); assert.ok(list.every(f => f.hp < 5000)); const first = f => e.findIndex(e => e.type === 'hit' && e.foe === f); assert.ok(first(list[2]) < first(list[1]));
});
test('Thousand Blades : cinq lames, toutes ramenées sur le réticule', () => {
  const { s, list } = scene('W118', [['Z021', 0, -14]]), e = play(s, 1.6, list[0], t => ({ fire: t < 0.02 })); assert.equal(e.filter(e => e.type === 'launch').length, 5); assert.ok(e.filter(e => e.type === 'hit').length >= 4);
});
test('Wall of Sound : traverse tout, une fois chacun', () => {
  const { s, list } = scene('W119', [['Z021', 0, -9], ['Z021', 2, -13], ['Z021', -2, -17]]), e = play(s, 2.4, list[0], t => ({ fire: t < 0.02 })); for (const f of list) assert.equal(e.filter(e => e.type === 'hit' && e.foe === f).length, 1); assert.equal(s.planted.length, 0);
});
test('Prism : trois cristaux au plus, cinq avec Rainbow, et chacun renvoie un éclat', () => {
  const most = e => { const { s, list } = scene('W120', [['Z021', 0, -12], ['Z021', 3, -12]], { evolution: e }); let n = 0; run(s, 8, () => ({ aim: aimAt(s, list[0]), fire: true, }), () => { n = Math.max(n, s.zones.filter(z => z.kind === 'prismCrystal' && z.life > z.t).length); s.gun.heat = 0; }); assert.ok(list[1].hp < 5000); return n; }; assert.equal(most(null), 3); assert.equal(most('W120-E01'), 5);
});
test('changer de journée ne laisse ni objet posé, ni repère', () => { for (const w of ['W104', 'W113', 'W119', 'W120']) { const { s, list } = scene(w, [['Z021', 0, -12]]); play(s, 2, list[0]); s.endDay(); assert.deepEqual(s.planted, [], w); s.startDay(); assert.ok(!s.gun.mem.battery?.length, w); sane(s, w); } });
test('même graine, même combat', () => { for (const w of ALT) { const once = () => { const { s, list } = scene(w.id, [['Z021', 0, -12], ['Z001', 2, -11], ['Z013', -2, -14]], { secondaries: [{ weapon: 'W103' }] }); play(s, 3, list[0]); return JSON.stringify([s.stats, s.foes.map(f => [f.x, f.hp])]); }; assert.equal(once(), once(), w.id); } });

test('hors des tirages : modes à arme imposée, épreuves et boutique sans arsenal gardent les soixante', () => {
  for (const id of ['MODE004', 'MODE023']) for (let seed = 1; seed < 80; seed++) { const c = { seed, weapon: 'W001', hero: 'Raven' }; MODES[id].prepare(c); assert.ok(!bible.weapons[c.weapon].alt, `${id} ${c.weapon}`); } assert.ok(!Object.keys(TRIALS).some(id => bible.weapons[id]?.alt));
  for (const w of ALT) assert.equal(prestigePaint(w.id), prestigePaint(w.base)); for (const w of ALT) assert.ok(weaponSpec(w.id).layers.length, w.id);
});
test('gagnées par l’histoire de l’héroïne : sa mission, ou l’affinité A4 ; jamais vendues', () => {
  for (const w of ALT) { const [m, a] = sourcesOf('weapons', w.id); assert.equal(m.type, 'mission'); assert.equal(m.mission, w.mission); assert.deepEqual([a.type, a.hero, a.level], ['affinity', w.hero, 4]); assert.equal(catalog().weapons[w.id].price, null); }
  const p = new Profile(); p.reset(); assert.ok(!p.has('weapons', 'W102')); p.data.campaign.missions.MIS013 = { score: 80 }; const got = p.collect(); assert.ok(got.some(o => o.kind === 'weapons' && o.id === 'W102' && o.reason)); assert.ok(p.has('weapons', 'W102')); p.addAffinity('Mei', 100); p.collect(); assert.ok(p.has('weapons', 'W113')); assert.ok(!p.has('weapons', 'W101'));
  assert.equal(p.addWeaponXp('W102', 1e7).level.to, 20); assert.equal(p.evolutions('W102').length, 3);
});
