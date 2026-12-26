import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { bible } from '../src/sim/core.js';
test('les données du jeu sont bien celles de la bible', () => execFileSync(process.execPath, [new URL('../tools/data/build.mjs', import.meta.url).pathname, '--check']));
test('catalogues complets', () => {
  const n = k => Object.keys(bible[k]).length;
  assert.deepEqual(['heroes', 'weapons', 'platforms', 'infected', 'bosses', 'maps', 'cards', 'generators', 'costumes', 'events', 'hair', 'modes', 'synergies', 'minigames'].map(n), [20, 80, 20, 80, 30, 20, 200, 12, 300, 200, 80, 24, 28, 12]);
  // Soixante armes du catalogue et vingt alternatives (D140).
  assert.equal(Object.values(bible.weapons).filter(w => !w.alt).length, 60);
  assert.ok(Object.values(bible.weapons).every(w => w.evolutions.length === 3)); assert.ok(Object.values(bible.heroes).every(h => h.age >= 21 && h.outfits.length === 5 && h.active && h.passive && h.signature));
});
