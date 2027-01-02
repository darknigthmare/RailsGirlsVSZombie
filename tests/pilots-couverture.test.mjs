// La table qui dit ce que chaque pièce couvre est refaite ici sur les vrais patrons, puis comparée à celle du jeu.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { build } from '../tools/data/couverture-outils.mjs';
import { COVERAGE, HEART } from '../src/render/pilots/couverture.js';
import { SOURCES } from '../src/render/pilots/compose.js';
import { AVANT } from './fixtures/couverture-avant.mjs';
import { lost, masks } from './fixtures/masques.mjs';

test('table de couverture : identique à celle mesurée sur les patrons (sinon : node tools/data/couverture.mjs)', async () => { const now = await build(), kept = readFileSync(new URL('../src/render/pilots/couverture.js', import.meta.url), 'utf8'); assert.ok(now === kept); });

test('couverture : aucune des 300 tenues ne découvre un point que la tenue d\'avant la refonte des corps couvrait', () => {
  const now = masks(COVERAGE, HEART, SOURCES), before = AVANT.trim().split('\n').map(l => l.split('|')); assert.equal(before.length, 300);
  const bad = before.flatMap(([id, ...l]) => l.flatMap((m, i) => { const p = lost(m, now[id][i]); return p.length ? [`${id} niveau ${i + 1} : points ${p.join(', ')}`] : []; })); assert.deepEqual(bad, []);
});
