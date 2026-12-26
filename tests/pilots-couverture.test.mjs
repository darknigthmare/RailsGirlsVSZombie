// La table qui dit ce que chaque pièce couvre est refaite ici sur les vrais patrons, puis comparée à celle du jeu.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { build } from '../tools/data/couverture-outils.mjs';

test('table de couverture : identique à celle mesurée sur les patrons (sinon : node tools/data/couverture.mjs)', async () => { const now = await build(), kept = readFileSync(new URL('../src/render/pilots/couverture.js', import.meta.url), 'utf8'); assert.ok(now === kept); });
