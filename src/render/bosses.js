// Corps et poses des boss. BOSS_SPECIES[id] = { make(horde, foe), pose(e, dt, t, horde), die(e, dt), warm(), dispose(), h }.
// make rend { holder, … } ; Horde appelle pose à chaque image, puis die tant que le corps est à terre. Voir bosses/actor.js.
import { B001 } from './bosses/B001.js';

export const BOSS_SPECIES = { B001 };
