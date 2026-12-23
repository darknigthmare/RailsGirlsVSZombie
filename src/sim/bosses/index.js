// Boss : { shape?, hp?, setup(s, b), step(s, b, dt), hit?(s, b, ctx), death?(s, b) }. ctx.value est modifiable ; b.open = fenêtre de pleins dégâts (géré par le moteur).
import { bible } from '../core.js';
import { B001 } from './executioner.js';
export const BOSSES = Object.fromEntries(Object.values(bible.bosses).map(b => [b.id, { ...B001, ...b }]));
