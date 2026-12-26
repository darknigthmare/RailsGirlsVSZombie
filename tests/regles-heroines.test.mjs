// Ce que les fiches du chapitre 4 annoncent, mesuré : Luna, Scarlet, Yuki, Raven, et l'évolution Distortion.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Siege, STEP, aim, field, give, hit, near, run, still } from './build-kit.mjs';
const big = (s, x = 0, z = -14, more = {}) => still(s, 'Z021', x, z, { hp: 50000, ...more }), lost = f => f.max - f.hp;

test('Luna seule : l’active repart deux fois, même si la seconde vient après la signature', () => {
  const s = field({ hero: 'Luna' }); s.active.cooldown = 15; s.energy = 100; run(s, STEP, { ultimate: true }); let used = 0; for (let i = 0; i < 60 * 19; i++) for (const e of run(s, STEP, { skill: s.active.cooldown <= 0 })) if (e.type === 'skill') used++; assert.equal(used, 2); assert.ok(s.active.cooldown > 0);
});
test('Luna à deux : la signature relance l’active des deux pilotes, une fois chacune, depuis chaque siège', () => {
  const make = (hero, other) => { const s = new Siege({ seed: 5, mode: 'MODE011', crisis: '0', hero, weapon: 'W001', second: { hero: other, weapon: 'W009', platform: 'T001' } }); s.startDay(); s.queue = []; return s; };
  const a = make('Luna', 'Raven'); a.active.cooldown = 15; a.second.own.active.cooldown = 18; a.energy = 100; a.step(STEP, { ultimate: true }); assert.equal(a.active.cooldown, 0); assert.ok(a.second.own.active.cooldown < 0.1); assert.equal(a.hero, 'Luna');
  const b = make('Raven', 'Luna'); b.active.cooldown = 15; b.second.own.active.cooldown = 18; b.second.own.energy = 100; b.step(STEP, { input2: { ultimate: true } }); assert.ok(b.active.cooldown < 0.1); assert.equal(b.second.own.active.cooldown, 0);
  a.step(STEP, { skill: true }); for (let i = 0; i < 60 * 7; i++) a.step(STEP, {}); assert.ok(a.active.cooldown > 0, 'pas de second rappel à deux');
});
test('Scarlet : pendant la malédiction, sa corrosion ignore résistances et immunités', () => {
  const s = field({ hero: 'Scarlet' }), f = big(s, 0, -14, { resist: { Corrosion: 0.8 } }), g = big(s, 4, -14, { immune: ['Corrosion'] }), blow = (o, element = 'Corrosion') => { const hp = o.hp; o.marks = {}; s.damage(o, 'arm', 1, o, { x: 0, y: 0, z: -1 }, 5, { damage: 100, source: 'card', element }); return hp - o.hp; }; f.resist.Feu = 0.8;
  const before = blow(f), fire = blow(f, 'Feu'); assert.ok(blow(g) < 1); assert.ok(!g.marks.Corrosion); s.energy = 100; run(s, STEP, { ultimate: true });
  assert.ok(Math.abs(blow(f) / before - 5) < 0.05, `${before} → ${blow(f)}`); assert.ok(blow(g) > 50); assert.ok(g.marks.Corrosion > 0); assert.ok(near(blow(f, 'Feu'), fire)); run(s, 8.2); assert.ok(near(blow(f), before));
});
test('Yuki : tous les infectés sous 35 % tombent en 3 s, quel que soit leur nombre, un par un', () => {
  for (const n of [5, 25, 60]) { const s = field({ hero: 'Yuki' }), list = Array.from({ length: n }, (_, i) => { const f = still(s, 'Z001', (i % 15) * 1.6 - 11, -12 - Math.floor(i / 15) * 3); f.hp = f.max * 0.3; return f; }), sane = big(s, 0, -30); s.energy = 100; const marks = []; run(s, STEP, { ultimate: true }); for (let t = 0; t < 3; t += STEP) { const live = list.filter(f => f.hp > 0).length; run(s, STEP); marks.push(live - list.filter(f => f.hp > 0).length); } assert.equal(list.filter(f => f.hp > 0).length, 0, `${n} infectés`); assert.ok(Math.max(...marks) <= 2); assert.ok(sane.hp > 0); }
});
test('Distortion : exactement ×2,5 sur les plaques', () => {
  const worn = evo => { const s = field({ weapon: 'W119', evolution: evo }), f = big(s, 0, -9, { plate: 5000 }), p = f.plate; s.damage(f, 'torso', 1, f, { x: 0, y: 0, z: -1 }, 5, { damage: 60, source: 'main', weapon: s.base }); return p - f.plate; };
  const a = worn(null), b = worn('E01'), c = worn('W119-E01'); assert.ok(a > 0); assert.ok(Math.abs(Math.max(b, c) / a - 2.5) < 0.02, `${a} → ${b} / ${c}`);
});
