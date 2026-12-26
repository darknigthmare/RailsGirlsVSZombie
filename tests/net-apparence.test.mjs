// Partie à deux : l'apparence de l'autre, relue strictement, jamais imposée ni mêlée à la partie ; et le refus net d'une page d'un autre protocole.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Wire, player, run } from './net-outils.mjs';
import { Session, validTell } from '../src/net/session.js';
import { MAX_LOOK, cleanLook, lookOut } from '../src/net/look.js';
import { PROTOCOL } from '../src/net/frames.js';
import { rulesPrint } from '../src/net/version.js';
import { digest } from '../src/net/digest.js';
import { Profile } from '../src/meta/profile.js';
import { toCode } from '../src/meta/form.js';
import { levelFor, mature, standard, wear } from '../src/ui/look.js';
import { bible } from '../src/sim/core.js';

const form = { off: false, sliders: { nez: 0.5, taille: -0.2 }, colors: { peau: 0x8a5a3c }, recruit: { name: 'Prénom', age: 44 } };
const owner = () => { const p = new Profile(), h = p.data.heroes.Raven; Object.assign(h, { costume: 'C101', hair: Object.keys(bible.hair)[2], colors: { primary: '#ff0000' }, form }); p.data.weapons.W009.paint = 'P001'; return p; }, hair = Object.keys(bible.hair)[2];

test('annonce : tenue, coiffure, teintes, forme et skins, sans prénom, âge ni niveau de tenue', () => {
  const o = lookOut(owner(), 'Raven'), text = JSON.stringify(o); assert.deepEqual(Object.keys(o), ['hero', 'costume', 'hair', 'colors', 'form', 'paints']); assert.ok(text.length < MAX_LOOK && !/Prénom|44|level|Ecchi|Glamour/.test(text)); const back = cleanLook(JSON.parse(text), 'Raven');
  assert.equal(back.costume, 'C101'); assert.equal(back.hair, hair); assert.deepEqual(back.colors, { primary: '#ff0000' }); assert.equal(back.form.sliders.nez, 0.5); assert.equal(back.form.recruit, null); assert.deepEqual(back.paints, { W009: 'P001' }); assert.ok(cleanLook(lookOut(new Profile(), 'Ashley'), 'Ashley')); const p = owner(); p.data.heroes.Raven.form.off = true; assert.equal(lookOut(p, 'Raven').form, null, 'une forme mise de côté ne part pas');
});
test('réception : tout ce qui n’est pas une valeur connue fait refuser l’annonce', () => {
  const good = lookOut(owner(), 'Raven'), bad = [{ hero: 'Ashley' }, { costume: 'C999' }, { costume: '<img>' }, { costume: 'C302'.replace('302', '301') }, { costume: '__proto__' }, { hair: 'libre' }, { hair: 3 }, { colors: { primary: 'red' } }, { colors: { primary: '#ff0000', evil: '#000000' } }, { colors: {} }, { form: 'DS1.AAAA' }, { form: 'x'.repeat(5000) }, { form: toCode('Ashley', form) }, { form: toCode('Raven', form) }, { form: 4 }, { paints: { W999: 'P001' } }, { paints: { W001: 'P999' } }, { paints: { W001: { base: 1 } } }, { paints: [] , level: 'Ecchi' }, { level: 'Ecchi' }, { name: 'texte libre' }];
  for (const b of bad) assert.equal(cleanLook({ ...good, ...b }, 'Raven'), null, JSON.stringify(b).slice(0, 60)); for (const v of [null, 4, 'a', [], {}, undefined]) assert.equal(cleanLook(v, 'Raven'), null); const { hair: _, ...less } = good; assert.equal(cleanLook(less, 'Raven'), null); assert.ok(!validTell({ t: 'look', epoch: 1, look: 'x' }));
});
test('le niveau de tenue reste celui de la personne qui regarde, contenu adulte coupé au départ', () => {
  const id = Object.keys(bible.costumes).find(mature), p = owner(); p.data.heroes.Raven.costume = id; const o = cleanLook(lookOut(p, 'Raven'), 'Raven'), seen = [], pilot = { rig: 1, wear() {}, change: (h, c, more) => seen.push(more.level) }; for (const options of [{ level: 'Ecchi', adult: false }, { level: 'Ecchi' }, { level: 'Tactical', adult: true }, { level: 'Ecchi', adult: true }]) wear(pilot, 'Raven', { ...o, level: 'Ecchi' }, options); assert.deepEqual(seen, ['Tactical', 'Tactical', 'Tactical', 'Ecchi']); assert.equal(levelFor({ level: 'Tactical' }, 'C001'), 'Tactical');
  const code = readFileSync(new URL('../src/game/wings.js', import.meta.url), 'utf8'); for (const [call] of code.matchAll(/ wear\([^;]*;/g)) assert.match(call, /this\.app\.options\);$/, 'chaque habillage passe par les réglages locaux');
});
test('deux séances : chacune reçoit l’apparence de l’autre, la partie est la même sans elle', async () => {
  const sums = []; for (const on of [true, false]) {
    const wire = new Wire({ seed: 3 }), look = on ? { look: hero => lookOut(hero === 'Raven' ? owner() : new Profile(), hero) } : {}, a = player(true, wire, look), b = player(false, wire, look), [x, y] = wire.pair(); a.attach(x); b.attach(y); await run(wire, [a, b], 3); a.act('$ready'); b.act('$ready'); await run(wire, [a, b], 8);
    assert.equal(a.state, 'play'); assert.equal(b.state, 'play'); assert.equal(a.resyncs, 0); if (on) { assert.equal(a.theirs.costume, 'C101'); assert.equal(a.theirs.paints.W009, 'P001'); assert.equal(b.theirs.costume, standard('Ashley')); } else assert.equal(a.theirs, null); const text = a.journal.text(a.game); assert.doesNotMatch(text, /C101|DS1\.|P001|costume/); assert.equal(digest(a.game).length, digest(b.game).length); sums.push(JSON.stringify(a.journal.config));
  } assert.equal(sums[0].replace(/"seed":\d+/, ''), sums[1].replace(/"seed":\d+/, ''));
});
test('une annonce fausse ou répétée ne change rien et ne coupe pas la partie', async () => {
  const wire = new Wire({ seed: 5 }), a = player(true, wire, { look: () => ({ hero: 'Ashley', costume: '<b>' }) }), b = player(false, wire, { look: hero => lookOut(owner(), hero) }), [x, y] = wire.pair(); a.attach(x); b.attach(y); await run(wire, [a, b], 3); assert.equal(b.theirs, null); assert.equal(b.state, 'play'); const was = a.theirs; b.tell({ t: 'look', epoch: b.epoch, look: { ...lookOut(owner(), 'Raven'), costume: 'C002' } }); await run(wire, [a, b], 1); assert.equal(a.theirs, was); assert.equal(a.state, 'play');
});
test('page d’un ancien protocole : refus au premier message, des deux côtés, sans jouer', () => {
  assert.ok(rulesPrint().includes(`-p${PROTOCOL}-`)); const old = rulesPrint().replace(`-p${PROTOCOL}-`, '-');
  for (const host of [true, false]) { const told = [], why = [], s = new Session({ host, now: () => 0, on: { refused: w => why.push(w) } }), l = { send() {}, tell: m => told.push(m), close() {} }; s.attach(l); l.ontell({ t: 'hello', rules: old, math: 'ab', gear: {} }); assert.equal(s.state, 'refused'); assert.deepEqual(why, ['rules']); assert.equal(s.game, null); assert.equal(told.some(m => m.t === 'refuse'), host); }
});
