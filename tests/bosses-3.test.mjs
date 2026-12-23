import { BOSSES } from '../src/sim/bosses/index.js';
import { examine } from './duels.mjs';
examine(Object.keys(BOSSES).filter((_, i) => i % 3 === 2));
