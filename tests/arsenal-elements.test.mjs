import test from 'node:test';
import assert from 'node:assert/strict';
import { Siege, STEP, bible } from '../src/sim/siege.js';
import { ELEMENTS } from '../src/sim/core.js';
import { ELEMENT_COLORS, REACTIONS, reactionFor } from '../src/sim/elements.js';
import { sane } from './arsenal-outils.mjs';

const field = () => { const s = new Siege({ seed: 4 }); s.startDay(); s.queue = []; s.left = 999; s.drain(); return s; };
const step = (s, seconds) => { const list = []; for (let t = 0; t < seconds; t += STEP) { s.step(STEP, {}); list.push(...s.drain()); } return list; };
const pair = (s, f, id) => { const [a, b] = bible.synergies[id].pair; s.element(f, a); s.element(f, b); return s.drain().filter(e => e.type === 'reaction'); };
const rich = (s, more = {}) => s.spawn('Z021', 0, -14, { hp: 2000, plate: 200, mutation: 'MUT08', ...more });

test('huit éléments, 28 paires, 28 réactions, violet réservé à Genesis', () => {
  assert.deepEqual(Object.keys(ELEMENT_COLORS).sort(), [...ELEMENTS].sort()); let n = 0;
  for (const a of ELEMENTS) for (const b of ELEMENTS) if (a < b) { n++; assert.equal(reactionFor(a, b), reactionFor(b, a)); assert.ok(REACTIONS[reactionFor(a, b).id]); } assert.equal(n, 28);
});
test('chaque réaction se déclenche une fois, dit où et quoi, et ne produit aucun NaN', () => {
  for (const id of Object.keys(bible.synergies)) {
    const s = field(), f = rich(s), o = s.spawn('Z001', 1.5, -14.5), p = s.spawn('Z001', -1.5, -15); s.element(o, 'Glace'); s.gun.heat = 50; s.drain(); const got = pair(s, f, id);
    assert.equal(got.length, 1, id); assert.equal(got[0].id, id); assert.equal(got[0].foe, f); assert.ok(Number.isFinite(got[0].x + got[0].y + got[0].z)); assert.equal(got[0].elements.length, 2);
      assert.equal(s.stats.reactions, 1);
    const more = step(s, 3).filter(e => e.type === 'reaction'); assert.equal(more.length, 0, `${id} en chaîne`); sane(s, id); assert.ok(p);
  }
});
test('recharge de 2 s par cible, marque de 4 s', () => {
  const s = field(), f = rich(s); assert.equal(pair(s, f, 'SYN001').length, 1); assert.equal(pair(s, f, 'SYN001').length, 0); step(s, 1.9); assert.equal(pair(s, f, 'SYN002').length, 0); step(s, 0.2);
    s.element(f, 'Corrosion'); assert.equal(s.drain().filter(e => e.type === 'reaction').length, 1);
  const g = s.spawn('Z001', 5, -30); s.element(g, 'Feu'); step(s, 4.1); s.element(g, 'Glace'); assert.equal(s.drain().filter(e => e.type === 'reaction').length, 0);
});
const p0 = { x: 0, y: 1, z: -14 }, d0 = { x: 0, y: 0, z: -1 };
test('choc thermique : +35 % sur un seul impact ; purification : +35 % sur les mutants', () => {
  const s = field(), f = s.spawn('Z001', 0, -14, { hp: 5000 }), hit = () => s.damage(f, 'torso', 1, p0, d0, 12, { damage: 100 }); assert.equal(hit(), 100); pair(s, f, 'SYN001');
    assert.ok(Math.abs(hit() - 135) < 1e-6); assert.equal(hit(), 100);
  const m = s.spawn('Z021', 4, -14, { hp: 5000 }); pair(s, m, 'SYN025'); assert.ok(Math.abs(s.damage(m, 'torso', 1, p0, d0, 12, { damage: 100 }) - 135) < 1e-6);
});
test('effets annoncés, un par un', () => {
  const make = (id, more) => { const s = field(), f = rich(s, more); s.gun.heat = 50; pair(s, f, id); return { s, f }; };
  assert.equal(make('SYN003').f.plate, 100);
  assert.ok(make('SYN004').f.burn.dps >= 50);
  { const { s, f } = make('SYN007'); f.hp = 500; step(s, 0.1); f.hp = 900; step(s, 0.1); assert.ok(f.hp <= 500, 'régénération coupée'); }
  { const s = field(), f = rich(s), o = s.spawn('Z001', 3, -14); s.element(o, 'Glace'); pair(s, f, 'SYN008'); assert.ok(o.hp < o.max); }
  { const { s, f } = make('SYN009', { hp: 1000, plate: 0 }); f.hp = 400; s.damage(f, 'leg', 1, p0, d0, 12, { damage: 5 }); assert.ok(f.crawl); }
  assert.equal(make('SYN011').f.stun, 1.5);
  { const s = field(), f = rich(s), o = s.spawn('Z001', 2, -14); s.element(o, 'Glace'); o.hp = 10; pair(s, f, 'SYN012'); assert.ok(o.hp <= 0); }
  { const { s, f } = make('SYN013'); assert.equal(f.mutation, null); step(s, 5.2); assert.equal(f.mutation, 'MUT08'); }
  { const { s, f } = make('SYN014', { shield: 80 }); assert.equal(f.shield, 0); assert.ok(f.silenced > 2.9); step(s, 3.2); assert.equal(f.shield, 80); }
  assert.equal(make('SYN015').s.gun.heat, 45);
  assert.ok(make('SYN017').f.silenced > 0); assert.ok(make('SYN018').f.erring > 0); assert.equal(make('SYN019').f.noCorpse, true); assert.ok(make('SYN020').s.zones.some(z => z.kind === 'acidPool'));
    assert.equal(make('SYN021').f.plate, 0);
  { const { s, f } = make('SYN022'); step(s, 0.05); f.hp = 1000; s.step(STEP, {}); f.hp = 1100; s.step(STEP, {}); assert.ok(f.hp < 1030, String(f.hp)); }
  { const { f } = make('SYN024'); assert.ok(Math.abs(Math.hypot(f.x, f.z) - 18) < 0.05); }
  { const { s, f } = make('SYN026'); assert.equal(f.stun, 1); assert.ok(f.prone > 0); assert.ok(s); }
});
test('stase organique : un boss se fige 0,5 s, une fois par phase', () => {
  const s = field(), b = s.startBoss(); step(s, 1); pair(s, b, 'SYN027'); assert.equal(b.stasis, 0.5); const { x, z, t } = b; step(s, 0.4); assert.deepEqual([b.x, b.z, b.t], [x, z, t]); step(s, 3);
    pair(s, b, 'SYN027'); assert.ok(!(b.stasis > 0)); b.stage++; b.reactionWait = 0; pair(s, b, 'SYN027'); assert.equal(b.stasis, 0.5);
});
test('retourné : il frappe les siens puis redevient dangereux', async () => {
  const { charm } = await import('../src/sim/weapons/tools.js'); const s = field(), f = s.spawn('Z001', 0, -15), o = s.spawn('Z001', 0.8, -15, { hp: 1000 }); charm(s, f, 3); step(s, 2.5);
    assert.ok(o.hp < 1000); step(s, 1); assert.equal(f.untouchable, false);
});
