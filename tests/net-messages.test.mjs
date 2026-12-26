// Tout message reçu est contrôlé avant usage : taille, type, bornes, liste fermée d'actions.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readPacket, writePacket, bytesOf, inputOf, validAct, validStep, MAX_PACKET } from '../src/net/frames.js';
import { Lockstep } from '../src/net/lockstep.js';
import { cleanConfig, cleanGear, cleanJournal } from '../src/net/config.js';
import { Session, validTell } from '../src/net/session.js';
import { Journal, LIMIT } from '../src/ui/journal.js';
import { Siege } from '../src/sim/siege.js';
import { chance } from './net-outils.mjs';

const frame = (acts = []) => ({ bytes: bytesOf({ move: 1, fire: true, aim: { o: { x: 1, y: 2, z: 3 }, d: { x: 0, y: 0, z: -1 } } }), acts });
test('un paquet fait l’aller-retour, un paquet abîmé est refusé sans erreur', () => {
  const p = writePacket({ epoch: 3, ack: 7, first: 5, frames: [frame(), frame([['build', 'GEN01', 2]])] }), q = readPacket(p); assert.equal(q.frames.length, 2); assert.deepEqual(q.frames[1].acts, [['build', 'GEN01', 2]]); assert.equal(inputOf(q.frames[0].bytes).fire, true); assert.ok(readPacket(p.buffer));
  const r = chance(5); let ok = 0; for (let i = 0; i < 20000; i++) { const b = p.slice(0, r() < 0.3 ? Math.floor(r() * p.length) : p.length); for (let k = 0; k < 1 + r() * 4; k++) if (b.length) b[Math.floor(r() * b.length)] = Math.floor(r() * 256); const v = readPacket(b); if (v) { ok++; for (const f of v.frames) { assert.ok(f.acts.every(validAct)); const i2 = inputOf(f.bytes); assert.ok(Math.abs(i2.move) <= 1 && !i2.input2); if (i2.aim) assert.ok(Number.isFinite(i2.aim.d.x + i2.ground.x)); } } } assert.ok(ok > 0);
  for (const bad of [null, 'texte', {}, new Uint8Array(3), new Uint8Array(MAX_PACKET + 1), new Uint8Array(200)]) assert.equal(readPacket(bad), null);
});
test('seules les actions de menu connues passent, avec des arguments dans leurs bornes', () => {
  for (const a of [['reroll'], ['takeCard', 'U001'], ['buyStall', 'S12'], ['upgradeGen', { $gen: 4 }, 'production'], ['setOrder', 0, 'Guardian'], ['$say', 3], ['$ready']]) assert.ok(validAct(a), a[0]);
  for (const a of [['constructor'], ['__proto__'], ['toString'], ['win'], ['startDay'], ['lose', 'x'], ['setLoadout', 'Nyx'], ['takeCard', '<img>'], ['takeCard', '__proto__'], ['build', 'GEN01', 1.5], ['build', 'GEN01', -1], ['build', 'GEN01'], ['reroll', 1], ['$say', 99], ['$say', '<b>'], ['upgradeGen', { $gen: 4, x: 1 }, 'production'], ['upgradeGen', 4, 'production'], ['setOrder', 0, 'constructor'], 'reroll', null, [], [3]]) assert.ok(!validAct(a), JSON.stringify(a));
  assert.ok(validStep(['startDay'])); assert.ok(validStep(['second', 'repair'])); assert.ok(!validStep(['second', 'second', 'repair'])); assert.ok(!validStep(['$ready'])); assert.ok(!validStep(['emit', 'x']));
});
test('le pas verrouillé ignore les vieilles trames et refuse un accusé impossible', () => {
  const played = [], l = new Lockstep({ delay: 2, apply: (t, a, b) => played.push([t, b.acts.length]) }); assert.equal(l.step(() => ({})), false); assert.equal(l.receive(writePacket({ epoch: 1, ack: 999, first: 0, frames: [] })), false); assert.ok(l.receive(writePacket({ epoch: 1, ack: 0, first: 0, frames: [frame(), frame()] }))); assert.ok(l.step(() => ({}))); l.receive(writePacket({ epoch: 1, ack: 0, first: 0, frames: [frame([['reroll']]), frame([['reroll']])] })); assert.ok(l.step(() => ({}))); assert.deepEqual(played, [[0, 0], [1, 0]]);
  l.receive(writePacket({ epoch: 2, ack: 0, first: 2, frames: [frame()] })); assert.equal(l.step(() => ({})), false, 'une autre manche ne compte pas'); l.receive(writePacket({ epoch: 1, ack: 0, first: 90000, frames: [frame()] })); assert.equal(l.theirs.size, 0);
});
test('configuration reçue : reconstruite avec des identifiants connus, sans rien garder d’autre', () => {
  const c = cleanConfig({ seed: 'x', hero: '<script>', weapon: 'W999', crisis: 9, map: '__proto__', perks: [{ stats: { damage: 99 } }], mode: 'MODE008', shopLevel: 99, second: { hero: 'Mei', weapon: 'W013', evolution: 'W001-E01', secondaries: Array(9).fill({ weapon: 'W013', order: 'x', evil: 1 }) } });
  assert.equal(c.mode, 'MODE011'); assert.equal(c.seed, 1); assert.equal(c.map, 'M001'); assert.equal(c.perks, undefined); assert.equal(c.second.hero, 'Mei'); assert.equal(c.second.evolution, null); assert.ok(c.second.secondaries.length <= 3 && c.second.secondaries.every(o => o.order === 'Focus' && !o.evil)); assert.deepEqual(cleanConfig(c), c); assert.ok(new Siege(structuredClone(c)).second); for (const v of [null, 4, 'a', [], undefined]) assert.ok(cleanGear(v).hero);
});
test('journal reçu : relu en entier, borné, refusé au moindre doute', () => {
  const c = cleanConfig({ seed: 4, second: {} }), g = new Siege(structuredClone(c)), j = new Journal(c); g.startDay(); j.act('startDay'); for (let i = 0; i < 50; i++) g.step(1 / 60, j.step({ move: 1, input2: { move: -1 } })); const text = j.text(g), d = JSON.parse(text); assert.ok(cleanJournal(text)); assert.ok(LIMIT < 6e6);
  for (const change of [x => { x.v = 1; }, x => { x.config.map = 'M999'; }, x => { x.config.perks = []; }, x => { x.parts.push(['emit', 'x']); }, x => { x.parts.push('pas du base64 !'); }, x => { x.parts.push(btoa('abc')); }, x => { x.parts.push(btoa('\0'.repeat(16))); }, x => { x.parts = Array(3000).fill(btoa('\0\0\0\xff'.repeat(4 * 200))); }, x => { x.parts = {}; }, x => { x.print = 5; }]) { const x = structuredClone(d); change(x); assert.equal(cleanJournal(JSON.stringify(x)), null, String(change)); } assert.equal(cleanJournal('{'), null); assert.equal(cleanJournal(null), null);
});
test('messages sûrs : forme exacte, sinon refus, et trop de refus coupent la liaison', () => {
  assert.ok(validTell({ t: 'go', epoch: 3 })); for (const m of [{ t: 'go' }, { t: 'go', epoch: 3, x: 1 }, { t: 'go', epoch: '3' }, { t: 'constructor' }, { t: 'refuse', why: '<b>x</b>' }, { t: 'part', epoch: 1, i: 0, text: 'x'.repeat(99999) }, null, [], 'go']) assert.ok(!validTell(m), JSON.stringify(m)?.slice(0, 60));
  const s = new Session({ host: false, now: () => 0 }), l = { send() {}, tell() {}, close() { this.closed = true; } }; s.attach(l); for (let i = 0; i < 60; i++) l.ontell?.({ t: 'mal' + i }); assert.ok(l.closed); assert.equal(s.state, 'lost');
});
