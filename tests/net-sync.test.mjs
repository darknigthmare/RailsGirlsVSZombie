// Pas verrouillé et séance à distance : deux machines, un réseau imparfait, le même état au bit près.
import test from 'node:test';
import assert from 'node:assert/strict';
import { Siege, STEP } from '../src/sim/siege.js';
import { Wire, player, run, breathe } from './net-outils.mjs';
import { digest } from '../src/net/digest.js';
import { replay } from '../src/ui/journal.js';
import { COMMANDS } from '../src/ui/commands.js';
import { EXACT, withExactMath, mathPrint } from '../src/net/exact.js';

const meet = async (net, config = { seed: 9, crisis: '0', map: 'M001' }, more = {}) => { const w = new Wire(net), a = player(true, w, { config, ...more.a }), b = player(false, w, more.b), [x, y] = w.pair(); a.attach(x); b.attach(y); await run(w, [a, b], 2); return { w, a, b }; };
// Compare les deux états au même pas : la plus en retard rattrape l'autre.
const level = async (w, a, b) => { for (let i = 0; i < 4000 && a.lock.tick !== b.lock.tick; i++) { const s = a.lock.tick < b.lock.tick ? a : b; w.advance(2); s.pump(STEP); if (s.stalled > 0) (s === a ? b : a).link.send((s === a ? b : a).lock.packet()); if (i % 20 === 0) await breathe(); } assert.equal(a.lock.tick, b.lock.tick); };

test('deux machines jouent la même partie, au bit près, malgré 90 ms de latence et 15 % de pertes', async () => {
  const { w, a, b } = await meet({ latency: 90, jitter: 40, loss: 0.15, copies: 0.1, seed: 3 }); assert.equal(a.state, 'play'); assert.equal(b.state, 'play'); assert.equal(digest(a.game), digest(b.game)); a.act('$ready'); await run(w, [a, b], 1); assert.equal(a.game.phase, 'construction', 'il faut les deux'); b.act('$ready'); await run(w, [a, b], 25);
  assert.equal(a.game.phase, 'combat'); await level(w, a, b); assert.equal(digest(a.game), digest(b.game)); assert.ok(a.game.stats.kills > 0); assert.ok(a.game.second.stats.shots > 5, 'l’invitée tire'); assert.ok(a.game.stats.shots > a.game.second.stats.shots, 'l’hôtesse aussi'); assert.equal(a.resyncs + b.resyncs, 0); assert.ok(a.game.time > 20, `trop d’attente : ${a.game.time}`); assert.ok(w.bytes / w.time < 60, 'moins de 60 ko/s à deux');
});
test('images lentes d’un côté : l’autre attend, puis le retard se rattrape', async () => { const { w, a, b } = await meet({ latency: 20, seed: 4 }); a.act('$ready'); b.act('$ready'); await run(w, [a, b], 15, { frame: [16.7, 90] }); await level(w, a, b); assert.equal(digest(a.game), digest(b.game)); assert.ok(a.game.time > 12, String(a.game.time)); });
test('le délai suit la latence, ou reste celui choisi', async () => { const { w, a, b } = await meet({ latency: 100, jitter: 5, seed: 5 }); await run(w, [a, b], 6); assert.ok(a.lock.delay >= 8 && a.lock.delay <= 11, String(a.lock.delay)); a.auto = false; a.lock.delay = 14; await run(w, [a, b], 3); assert.equal(a.lock.delay, 14); });
test('un état qui diverge est repéré, puis remis d’accord par le journal', async () => {
  const { w, a, b } = await meet({ latency: 30, seed: 6 }); a.act('$ready'); b.act('$ready'); await run(w, [a, b], 6); b.game.credits += 1; await run(w, [a, b], 8); assert.ok(a.resyncs + b.resyncs >= 1); assert.equal(a.state, 'play'); assert.equal(b.state, 'play'); await level(w, a, b); assert.equal(digest(a.game), digest(b.game)); assert.equal(a.game.credits, b.game.credits);
});
test('coupure : chacun le sait, un nouveau code remet les deux au même point', async () => {
  const { w, a, b } = await meet({ latency: 30, seed: 7 }); a.act('$ready'); b.act('$ready'); await run(w, [a, b], 6); const t = a.game.time; w.down = true; await run(w, [a, b], 10); assert.equal(a.state, 'lost'); assert.equal(b.state, 'lost'); assert.ok(a.game.time < t + 1, 'la partie attend'); w.down = false; const c = player(false, w), [x, y] = w.pair(); a.attach(x); c.attach(y); await run(w, [a, c], 5); assert.equal(c.state, 'play'); await level(w, a, c); assert.equal(digest(a.game), digest(c.game)); assert.ok(a.game.time > t);
});
test('pause partagée, phrases, boutique commune et premier achat servi', async () => {
  const { w, a, b } = await meet({ latency: 30, seed: 8 }); a.act('build', 'GEN01', 5); b.act('build', 'GEN01', 5); b.act('$say', 2); b.act('buyModule', 'power'); await run(w, [a, b], 1); assert.equal(digest(a.game), digest(b.game)); assert.ok(a.log.includes('0:build:true')); assert.ok(a.log.includes('1:build:false')); assert.ok(a.log.includes('say:1:2'));
  a.act('$ready'); b.act('$ready'); await run(w, [a, b], 3); b.act('$pause'); await run(w, [a, b], 1); assert.ok(a.paused && b.paused); const t = a.game.time; await run(w, [a, b], 2); assert.equal(a.game.time, t); a.act('$resume'); await run(w, [a, b], 1); assert.ok(a.game.time > t); await level(w, a, b); assert.equal(digest(a.game), digest(b.game));
});
test('le journal de la séance se rejoue seul et redonne la même partie', async () => {
  const { w, a, b } = await meet({ latency: 30, seed: 9 }); b.act('buyModule', 'cooling'); a.act('$ready'); b.act('$ready'); await run(w, [a, b], 12); const { game } = await replay(a.journal.text(a.game), c => new Siege(c), STEP, () => {}, (g, v) => v, COMMANDS); assert.equal(digest(game), digest(a.game));
});
test('calcul portable : même partie avec les fonctions exactes, et navigateurs différents détectés', async () => {
  assert.notEqual(mathPrint(), mathPrint(EXACT)); for (const x of [0.1, 1, 3, -7, 200]) for (const k of ['sin', 'cos', 'exp', 'atan']) assert.ok(Math.abs(EXACT[k](x) - Math[k](x)) <= Math.abs(Math[k](x)) * 1e-14 + 1e-15, k); withExactMath(() => assert.equal(Math.sin, EXACT.sin)); assert.notEqual(Math.sin, EXACT.sin);
  const { w, a, b } = await meet({ latency: 10, seed: 2 }); const hello = { t: 'hello', rules: 'autre', math: 'ff', gear: {} }; a.tellIn(hello); assert.equal(a.state, 'refused'); await run(w, [a, b], 1); assert.equal(b.state, 'refused'); assert.ok(b.log.includes('refused:rules'));
  const w2 = new Wire({ latency: 5 }), c = player(true, w2), d = player(false, w2), [x, y] = w2.pair(), tell = y.tell; y.tell = m => tell(m.t === 'hello' ? { ...m, math: 'abc' } : m); c.attach(x); d.attach(y); await run(w2, [c, d], 1); try { assert.equal(d.state, 'play'); assert.equal(Math.sin, EXACT.sin); c.act('$ready'); d.act('$ready'); await run(w2, [c, d], 5); await level(w2, c, d); assert.equal(digest(c.game), digest(d.game)); } finally { c.close(); d.native(); } assert.notEqual(Math.sin, EXACT.sin);
});
