// Une page en français et une en anglais jouent ensemble : le catalogue anglais remplace les textes sur place, il ne doit toucher ni la version des règles ni la partie.
import test from 'node:test';
import assert from 'node:assert/strict';
import { bible } from '../src/sim/core.js';
import { rulesVersion } from '../src/meta/rules.js';
import { digest } from '../src/net/digest.js';
import { speak } from '../src/ui/text/en/tables.js';
import { play } from '../tools/balance/robot.mjs';

const run = () => { const out = []; let n = 0; const s = play({ seed: 11, mode: 'MODE011', crisis: 'I', second: { hero: 'Raven', weapon: 'W009', platform: 'T001' } }, { days: 4, check: g => { if (n++ % 20 === 0) out.push(digest(g)); } }); out.push(digest(s)); assert.ok(out.length > 10); return out; };
test('même version des règles et même partie, au bit près, dans les deux langues', async () => {
  const french = rulesVersion(), name = bible.modes.MODE001.text, a = run(); speak('en');
  try { assert.notEqual(bible.modes.MODE001.text, name, 'l’anglais est bien posé'); assert.deepEqual(run(), a); const { rulesVersion: again } = await import('../src/meta/rules.js?anglais'); assert.equal(again(), french); } finally { speak('fr'); }
});
