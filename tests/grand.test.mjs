// Grand Siège : le siège ordinaire n'en sait rien, la foule compte vraiment, le mur se gagne et se perd.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Siege, STEP, bible } from '../src/sim/siege.js';
import { SHEETS, TUNING, grandMap } from '../src/sim/grand/index.js';
import { ROSTERS } from '../src/sim/director.js';
import { Journal, replay } from '../src/ui/journal.js';
import { play } from '../tools/balance/robot.mjs';

const grand = (more = {}) => new Siege({ map: 'M005', seed: 3, scale: 'grand', ...more });
const run = (s, seconds, input = {}, each) => { for (let t = 0; t < seconds && s.fighting; t += STEP) { s.step(STEP, input); each?.(s); } return s; };
const at = (s, f) => { const o = { x: s.pilot.x, y: s.pilot.y + 2.4, z: s.pilot.z + 3.8 }, d = { x: f.x - o.x, y: (f.y ?? 0) + f.h * 0.5 - o.y, z: f.z - o.z }, l = Math.hypot(d.x, d.y, d.z); return { o, d: { x: d.x / l, y: d.y / l, z: d.z / l } }; };
// Pose n infectés au pied du bastion d'un emplacement.
const heap = (s, slot, n) => { const g = s.map.slots[slot]; return Array.from({ length: n }, (_, i) => s.spawn('Z001', g.x + (i % 5) - 2, s.map.line(g.x) - s.map.foot - 1 - i * 0.2, { target: s.gens.find(o => o.slot === slot), born: true })); };
const quiet = s => { s.startDay(); s.grand.crowd = []; s.grand.plan = []; s.left = 500; return s; };

test('Vingt fiches complètes, jouables et propres à leur lieu', () => {
  assert.deepEqual(Object.keys(SHEETS), Object.keys(bible.maps)); assert.equal(new Set(Object.values(SHEETS).map(f => f.place)).size, 20);
  for (const [id, f] of Object.entries(SHEETS)) {
    const m = grandMap(id); assert.ok(f.height >= 8 && f.height <= 32, id); assert.ok(f.depth >= 150 && f.depth <= 250, id); assert.ok(m.slots.length >= 5, id);
    const xs = m.slots.map(o => o.x).sort((a, b) => a - b); for (let i = 1; i < xs.length; i++) assert.ok(xs[i] - xs[i - 1] >= 9, `${id} : générateurs trop serrés`);
    for (const o of m.slots) { assert.equal(m.floor(o.x, o.z), m.B); assert.ok(m.B < f.height - 2 && m.floor(o.x, m.line(o.x)) === f.height); assert.ok(m.depth(o.x, o.z) > 3); } assert.equal(m.floor(0, m.line(0) - m.foot - 1), 0);
    const t = m.tracks[0]; for (const u of [t.min, 0, t.max]) assert.ok(Math.abs(t.at(u).y - f.height) < 1e-6); assert.ok(xs.every(x => Math.min(...Array.from({ length: 200 }, (_, i) => Math.abs(t.at(t.min + (t.max - t.min) * i / 199).x - x))) < 1), `${id} : un bastion hors du rail`);
    assert.ok(xs.every(x => Math.abs(x - f.gate) > 3), `${id} : la porte est sous un bastion`); assert.ok(ROSTERS[id]);
  }
});

test('Sans l’option, rien ne change : même siège, au bit près, et l’option est retirée là où elle ne vaut pas', () => {
  const trace = config => { const s = new Siege({ map: 'M001', seed: 9, ...config }); s.startDay(); run(s, 40, { fire: true, aim: { o: { x: 0, y: 2.4, z: 3.8 }, d: { x: 0.02, y: -0.06, z: -0.998 } } }); return JSON.stringify([s.foes, s.stats, s.gens, s.credits, s.rules.days]); };
  const plain = new Siege({ map: 'M001' }); assert.equal(plain.grand, undefined); assert.equal(plain.base.reach, undefined); assert.deepEqual(plain.rules.days, [30, 40, 45, 50, 60, 60, 75, 90, 90, 120]);
  assert.equal(trace({}), trace({ scale: 'normal' })); assert.equal(new Siege({ map: 'M001', mode: 'MODE010', scale: 'grand' }).grand, undefined); assert.ok(new Siege({ map: 'M001', mode: 'MODE009', scale: 'grand' }).grand);
});

test('Même graine, même marée', () => { const go = () => { const s = grand(); s.startDay(); run(s, 30); return JSON.stringify([s.foes.map(f => [f.id, f.x, f.y, f.z]), s.grand.crowd.map(f => [f.x, f.z])]); }; assert.equal(go(), go()); });

test('La foule est immense, visible dès l’aube, et une balle au loin compte', () => {
  const s = grand(); s.day = 1; s.startDay(); assert.ok(s.grand.crowd.length >= 55, `${s.grand.crowd.length} au jour 1`); assert.ok(s.grand.crowd.every(f => f.z < -s.map.foot - TUNING.line));
  const f = s.grand.crowd[0], before = s.credits; s.step(STEP, { fire: true, aim: at(s, f) }); const r = s.trace(at(s, f).o, at(s, f).d); assert.ok(s.stats.kills >= 1 || r?.foe.far, `${s.stats.kills} mort(s), ${r?.foe?.id}`); for (let i = 0; i < 180 && s.grand.crowd.includes(f); i++) s.step(STEP, { fire: true, aim: at(s, f) });
  assert.ok(s.stats.kills > 0); assert.ok(s.credits > before); assert.ok(s.drain().some(e => e.type === 'farDeath')); assert.equal(s.grand.crowd.includes(f), false);
  const n = s.grand.crowd.length, c = s.grand.crowd[20]; s.explode({ x: c.x, z: c.z, r: 12, damage: 500 }); assert.ok(s.grand.crowd.length < n);
  const late = grand({ seed: 5 }); late.day = 10; late.startDay(); late.grand.start(); assert.ok(late.map); const big = grand({ seed: 5 }); big.phase = 'shop'; big.day = 9; big.startDay(); assert.ok(big.grand.crowd.length >= 220, `${big.grand.crowd.length} au jour 10`);
});

test('La foule qui atteint la ligne devient réelle, sans perdre ni gagner personne', () => {
  const s = grand(); s.startDay(); const all = s.grand.total; let seen = 0; run(s, 40, {}, s => { seen = Math.max(seen, s.foes.length); assert.ok(s.foes.length <= TUNING.live + 10); }); assert.ok(seen > 10); assert.equal(s.foes.filter(f => !f.free).length + s.grand.crowd.length + s.grand.inside.length + s.stats.kills, all);
});

test('La pile : seuls ils restent en bas, à plusieurs ils montent, et la briser la fait retomber', () => {
  const s = quiet(grand()), need = s.grand.piles[0].need, few = heap(s, 0, Math.floor(need / 2)), g = s.gens.find(o => o.slot === 0); run(s, 25); assert.ok(few.every(f => !f.over)); assert.equal(g.hp, g.max); const low = s.grand.piles[0].level; assert.ok(low > 0.2 && low < 0.8, `${low}`);
  heap(s, 0, need); let told = false; run(s, 25, {}, s => { told ||= s.markers.some(m => m.text === 'Pile'); }); assert.ok(told); assert.ok(g.hp < g.max, 'ils ont atteint le générateur'); assert.ok(s.foes.some(f => f.over && f.y >= s.map.B - 0.1));
  const t = quiet(grand()); heap(t, 0, need - 2); run(t, 20); const high = t.grand.piles[0].level; t.explode({ x: t.map.slots[0].x, y: 2, z: -t.map.foot, r: 7, damage: 900 }); run(t, 3); assert.ok(t.grand.piles[0].level < high * 0.6);
});

test('L’échelle s’annonce, laisse monter, et tombe avec ceux qui la tiennent', () => {
  const s = quiet(grand()); s.grand.plan = [0.1]; run(s, 0.5); const l = s.grand.ladders[0]; assert.ok(l && !l.up); assert.ok(s.drain().some(e => e.type === 'notice' && /échelle/i.test(e.text))); run(s, TUNING.ladder.warn); assert.ok(l.up && s.props.includes(l.prop));
  for (let i = 0; i < 6; i++) s.spawn('Z001', l.x + i - 3, l.z - 1.5, { born: true }); let high = 0; run(s, 4, {}, s => { high = Math.max(high, ...s.foes.map(f => f.y)); }); assert.ok(high > 4); const on = s.foes.filter(f => f.rung && f.y > 2.5).length; assert.ok(on > 0); const kills = s.stats.kills; s.hitProp(l.prop, 9999); run(s, 4); assert.ok(s.stats.kills >= kills + on);
  const t = quiet(grand()); t.grand.plan = [0.1]; run(t, 3); const m = t.grand.ladders[0]; for (let i = 0; i < 4; i++) t.spawn('Z001', m.x + i - 2, m.z - 1.5, { born: true }); run(t, 25); assert.ok(t.gens.some(g => g.hp < g.max), 'ceux d’en haut frappent un générateur');
});

test('La porte tient, cède, et ce qui entre ressort par l’escalier', () => {
  const s = quiet(grand()); s.grand.gate.shown = true; s.grand.gate.hp = 60; const at = s.grand.gateAt(); for (let i = 0; i < 4; i++) s.spawn('Z021', at.x + i * 2 - 3, at.z - 1.5, { born: true }); let open = 0, up = 0; run(s, 22, {}, s => { open ||= s.grand.gate.open ? s.dayTime : 0; if (open && !up && s.foes.some(f => f.over)) up = s.dayTime; });
  assert.ok(open > 0 && up - open >= TUNING.gate.delay - 0.1, `${open} puis ${up}`); assert.ok(s.markers); s.endDay(); s.startDay(); assert.equal(s.grand.gate.open, false); assert.equal(s.grand.gate.hp, s.grand.gate.max / 2);
});

test('Tireurs et volants travaillent à la hauteur du rempart', () => {
  const s = quiet(grand()), spit = s.spawn('Z022', 0, -s.map.foot - 34, { born: true }), bird = s.spawn('Z034', 5, -40, { born: true }); let shot = null, top = -1e9; run(s, 14, {}, s => { shot ??= s.shotsInFlight[0]; if (s.shotsInFlight[0]?.t > 0.93) top = Math.max(top, s.shotsInFlight[0].y); }); assert.ok(spit.z < -s.map.foot - 10); assert.ok(shot, 'il tire'); assert.ok(top > s.map.B - 1, `${top}`); assert.ok(bird.y > s.map.H);
});

test('Le boss est à la taille du mur, s’y agrippe par moments et ne le traverse pas', () => {
  for (const id of ['B001', 'B002', 'B010', 'B026']) { const s = grand({ boss: id }); s.phase = 'shop'; const b = s.startBoss(id); let most = 0; assert.ok(b.h >= s.map.H || id === 'B026', `${id} : ${b.h} m`); run(s, 45, {}, s => { const o = s.boss; if (!o) return; s.pilot.hp = 100; const d = s.map.depth(o.x, o.z); most = Math.max(most, o.hold?.k ?? 0); assert.ok(d >= (o.grip?.k ? Math.min(1.7 + o.r, s.map.foot) : s.map.foot) - 0.01, `${id} à ${d.toFixed(1)} m`); if (!o.grip?.k) assert.ok(o.hold.k === 0); }); assert.ok(most > 0.98, `${id} : prise ${most}`); assert.ok(s.grand.crowd.length > 100); assert.ok(s.bossTime > 5); }
});

test('Chaque arme de base touche au pied du mur et au loin', () => {
  for (const id of Object.keys(bible.weapons)) {
    const hit = d => { const s = quiet(grand({ weapon: id })), foes = Array.from({ length: 9 }, (_, i) => s.spawn('Z001', (i % 3 - 1) * 1.1, -s.map.foot - d - Math.floor(i / 3), { born: true, noStun: true })); for (const f of foes) f.speed = 0; for (let t = 0; t < 7 && s.fighting && !s.stats.damage; t += STEP) s.step(STEP, { fire: t % 2.6 < 2.3, aim: at(s, foes[4]) }); return s.stats.damage; };
    assert.ok(hit(5) > 0, `${id} au pied du mur`);
  }
});

test('chaque lieu et chaque annonce du Grand Siège ont leur anglais', async () => {
  const { WORDS } = await import('../src/ui/text/en/words.js'), { SHEETS } = await import('../src/sim/grand/sheets.js'), { readFileSync } = await import('node:fs');
  for (const id in SHEETS) assert.ok(WORDS[SHEETS[id].place], id + ' : ' + SHEETS[id].place);
  const src = readFileSync(new URL('../src/sim/grand/index.js', import.meta.url), 'utf8'), said = src.split('\n').filter(l => l.includes('this.say(')).flatMap(l => [...l.slice(l.indexOf('this.say(')).matchAll(/'([A-ZÉ][^']*)'/g)].map(m => m[1]));
  assert.ok(said.length >= 10); for (const text of said) assert.ok(WORDS[text], text);
});

test('un tir qui frôle un corps compte en grand, jamais en taille normale', () => {
  for (const scale of ['grand', undefined]) {
    const s = new Siege({ map: 'M001', seed: 3, ...(scale && { scale }) }); s.startDay?.(); s.foes = []; if (s.grand) s.grand.crowd = []; s.props = [];
    const f = s.spawn('Z001', 0, -40, {}); f.y = 0; const x = f.r * 1.25 + f.r * 0.35 + 0.12, hit = s.trace({ x: f.x + x + 0.05, y: 0.9, z: 0 }, { x: 0, y: 0, z: -1 });
    assert.equal(hit?.foe ?? null, scale ? f : null, String(scale));
  }
});

test('le Grand Siège tient dans chacun de ses modes, et une super-arme ouvre la foule lointaine', () => {
  for (const mode of TUNING.modes) { const s = grand({ mode }); assert.ok(s.grand, mode); s.startDay(); run(s, 12, { fire: true }); assert.ok(s.grand.crowd.length > 100 && s.time > 5, mode); }
  const s = grand({ superweapon: 'SW01' }); s.startDay(); run(s, 2); const before = s.grand.crowd.length, f = s.grand.crowd.reduce((a, b) => (b.z > a.z ? b : a)); s.superCharge = 100; s.super = null; s.fireSuper(); assert.ok(s.super, 'tir'); s.beam.x = f.x; s.beam.z = f.z; run(s, 1.2); assert.ok(s.stats.kills > 0, `${before} → ${s.grand.crowd.length}`);
});

test('Un boss reste lisible : agrippé il garde sa distance, libre il se tient plus loin que le pied du mur', () => {
  for (const id of ['B001', 'B022', 'B028']) { const s = new Siege({ seed: 5, map: 'M010', scale: 'grand', boss: id }); s.phase = 'shop'; s.startBoss(id); let near = Infinity, held = 0; run(s, 40, {}, s => { const o = s.boss; if (!o || o.state === 'enter') return; s.pilot.hp = 100; const d = s.map.depth(o.x, o.z); near = Math.min(near, d); held = Math.max(held, o.hold?.k ?? 0); }); assert.ok(held > 0.98, `${id} : prise ${held}`); assert.ok(near >= TUNING.boss.clear, `${id} à ${near.toFixed(1)} m du rail`); }
});

test('Une partie enregistrée avant D268 et D269 garde ses règles', async () => {
  const make = c => new Siege(structuredClone(c)), config = { seed: 3, map: 'M001', scale: 'grand', crisis: '0' }, old = make({ ...config, rampart: false }), now = make(config), j = new Journal(config); old.startDay(); now.startDay(); j.act('startDay');
  assert.ok(now.grand.tough > old.grand.tough * 1.5); for (let i = 0; i < 300; i++) old.step(STEP, j.step({ fire: i % 40 < 20, aim: { o: { x: 0, y: 18, z: 4 }, d: { x: 0, y: -0.35, z: -0.937 } } }));
  const d = JSON.parse(j.text(old)); assert.equal(d.v, 12); d.v = 6; const r = await replay(JSON.stringify(d), make, STEP); assert.equal(r.game.config.rampart, false); assert.equal(r.game.config.crate, undefined); assert.equal(r.game.stats.damage, old.stats.damage);
});

test('Une partie enregistrée entre D269 et D276 garde les premiers réglages des crises', () => {
  const make = (map, crisis, more) => { const s = new Siege({ seed: 3, map, scale: 'grand', crisis, ...more }); s.startDay(); return s; }, tough = (...a) => make(...a).grand.tough;
  assert.equal(tough('M001', 'I', { rampart: 1 }), 1.4); assert.equal(tough('M008', 'I', { rampart: 1 }), 1); assert.equal(tough('M018', 'I', { rampart: 1 }).toFixed(2), '2.38'); assert.equal(make('M001', 'I', { rampart: 1 }).rules.creditsPerThreat, TUNING.credits); assert.ok(make('M001', 'I').rules.creditsPerThreat < TUNING.credits);
});

test('Les crises du Grand Siège montent sans marche arrière à partir de la Crise I', () => {
  const l = ['I', 'II', 'III', 'IV'].map(k => TUNING.level[k]); for (let i = 1; i < 4; i++) { for (const k of ['hp', 'gen', 'pilot']) assert.ok(l[i][k] >= l[i - 1][k], `${k} ${i}`); assert.ok(l[i].charge <= l[i - 1].charge); }
});

test('Les Crises III et IV ont leurs corrections par carte, sans effet sur les autres crises ni sur les parties enregistrées avant', () => {
  const make = (crisis, more) => { const s = new Siege({ seed: 3, map: 'M008', scale: 'grand', crisis, ...more }); s.startDay(); return s; }, same = (a, b, k) => { assert.equal(a.grand.tough, b.grand.tough, k); assert.equal(a.dailyCharge, b.dailyCharge, k); }, softer = (a, b, k) => { assert.ok(a.grand.tough < b.grand.tough, k); assert.ok(a.dailyCharge > b.dailyCharge, k); };
  softer(make('IV'), make('IV', { rampart: 2 }), 'IV'); softer(make('IV', { rampart: 3 }), make('IV'), 'IV, avant Z065'); softer(make('III'), make('III', { rampart: 3 }), 'III'); same(make('III', { rampart: 2 }), make('III', { rampart: 3 }), 'III');
  for (const k of ['0', 'I', 'II']) same(make(k), make(k, { rampart: 2 }), k); for (const [id, f] of Object.entries(SHEETS)) for (const c of [f.three, f.four]) { assert.ok((c?.peak ?? 1) > 0, id); assert.ok((c?.surge ?? 0) > -0.2, id); }
});

test('Z065 ne fait plus tomber de pierres sur un rempart depuis la plaine ; en haut, ou dans une partie enregistrée avant, si', () => {
  const rocks = (over, more) => { const s = new Siege({ seed: 3, map: 'M008', scale: 'grand', crisis: 'II', ...more }); s.startDay(); s.grand.crowd = []; s.foes = []; const g = s.gens[0], f = s.spawn('Z065', g.x, over ? g.z : s.map.line(g.x) - s.map.foot - 5, { target: g }); f.speed = 0; f.hp = f.max = 1e6; if (over) { f.over = true; f.y = s.map.B; } let n = 0;
    for (let i = 0; i < 60 * 12; i++) { s.step(1 / 60, {}); n += s.telegraphs.filter(t => t.kind === 'rocks' && !t.told).length; for (const t of s.telegraphs) t.told = true; } return n; };
  assert.equal(rocks(false), 0); assert.ok(rocks(true) > 0); assert.ok(rocks(false, { rampart: 3 }) > 0);
});
