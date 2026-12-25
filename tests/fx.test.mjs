// Machines et effets : tout le catalogue est construit et joué sans navigateur, puis chaque événement de simulation passe par events.js.
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';

const run = (...a) => execFileSync(process.execPath, a, { encoding: 'utf8', timeout: 300000 });
test('armes, plateformes, générateurs, réactions, pilotes et super-armes se dessinent', () => assert.match(run('tools/qa/fxcheck.mjs'), /aucune erreur/));
test('chaque événement a son effet et des sons connus', () => { const s = run('tools/qa/fxevents.mjs', '1'); assert.match(s, /sans effet : aucun/); assert.match(s, /inconnus de l’audio : aucun/); assert.match(s, /aucune erreur/); });
