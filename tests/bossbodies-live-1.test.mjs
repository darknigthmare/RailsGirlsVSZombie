// Duels dessinés, partie 1 sur 3 : boss, annexes et objets suivent la simulation, et la chair fragile est là où l'on tire.
import test from 'node:test';
import { BOSSES } from '../src/sim/bosses/index.js';
import { draw } from './bossbodies-duel.mjs';
Object.keys(BOSSES).forEach((id, i) => { if (i % 3 === 0) test('duel dessiné ' + id, () => { draw(id); }); });
