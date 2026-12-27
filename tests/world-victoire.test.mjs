import test from 'node:test';
import assert from 'node:assert/strict';
import { consume } from '../src/game/events.js';
import { ashen, WEATHER_LOOK } from '../src/game/atmosphere.js';
import { MARKS } from '../src/ui/hud.js';

const app = (ending = false) => { const log = [], a = { log, mode: 'fight', game: { hero: 'Ashley', phase: 'victory', pilot: { x: 0, z: 0 }, stats: {}, drain: () => [{ type: 'victory' }], day: 10 }, options: {}, fx: new Proxy({}, { get: (_, k) => (...v) => log.push('fx ' + String(k)) }), sound: { ending, event: e => log.push('son ' + e.type), play: n => log.push('jingle ' + n), say: () => ({ name: 'Ashley', text: 'Fini.' }) }, ui: { result: p => log.push('bilan ' + p.said.text) }, setMode(m) { a.mode = m; log.push(m); } }; return a; };
const pass = (a, s) => { for (let t = 0; t < s; t += 0.05) if (a.later && (a.later.t -= 0.05) <= 0) { const run = a.later.run; a.later = null; run(); } };

test('un siège gagné finit sans confettis ni jingle : un temps, la pose, puis le bilan', () => {
  const a = app(); consume(a); assert.ok(!a.log.some(l => /^fx|^jingle/.test(l)), a.log.join()); assert.equal(a.mode, 'fight');
  pass(a, 2); assert.equal(a.mode, 'end'); assert.ok(!a.log.some(l => /^bilan/.test(l))); pass(a, 3); assert.ok(!a.log.some(l => /^bilan/.test(l))); pass(a, 1.5); assert.equal(a.log.at(-1), 'bilan Fini.'); assert.ok(!a.log.some(l => /^jingle/.test(l)));
  const b = app(true); consume(b); pass(b, 7); assert.deepEqual(b.log.filter(l => /^jingle|^bilan/.test(l)), ['jingle win', 'bilan Fini.']);
});
test('neige de cendres : la pluie et la neige cessent ; mouvement réduit, quelques flocons sans braises', () => {
  for (const [id, look] of Object.entries(WEATHER_LOOK)) {
    const full = ashen({ ...look }, 1), calm = ashen({ ...look }, 1, true); for (const n of ['rain', 'snow', 'sand', 'hail', 'bolts']) { assert.equal(full[n], 0, id + n); assert.equal(calm[n], 0, id + n); }
    assert.equal(full.ash, 0.85); assert.ok(calm.ash > 0 && calm.ash < full.ash / 3); assert.equal(calm.ember, 0); assert.deepEqual(ashen({ ...look }, 0), { ...look });
  }
});
test('tête et point faible n’ont pas la même forme', () => { assert.equal(MARKS.head, undefined, 'la tête garde la croix'); assert.notEqual(MARKS.weak, MARKS.hit); });
