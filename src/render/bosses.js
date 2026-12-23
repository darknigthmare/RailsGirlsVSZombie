// Corps et poses des boss. BOSS_SPECIES[id] = { make(horde, foe), pose(e, dt, t, horde), die(e, dt), warm(), dispose(), h }.
// make rend { holder, … } ; Horde appelle pose à chaque image, puis die tant que le corps est à terre. Voir bosses/actor.js.
import { B001 } from './bosses/B001.js';
import { B002 } from './bosses/B002.js';
import { B003 } from './bosses/B003.js';
import { B004 } from './bosses/B004.js';
import { B005 } from './bosses/B005.js';
import { B006 } from './bosses/B006.js';
import { B007 } from './bosses/B007.js';
import { B008 } from './bosses/B008.js';
import { B009 } from './bosses/B009.js';
import { B010 } from './bosses/B010.js';
import { B011 } from './bosses/B011.js';
import { B012 } from './bosses/B012.js';
import { B013 } from './bosses/B013.js';
import { B014 } from './bosses/B014.js';
import { B015 } from './bosses/B015.js';
import { B016 } from './bosses/B016.js';
import { B017 } from './bosses/B017.js';
import { B018 } from './bosses/B018.js';
import { B019 } from './bosses/B019.js';
import { B020 } from './bosses/B020.js';
import { B021 } from './bosses/B021.js';
import { B022 } from './bosses/B022.js';
import { B023 } from './bosses/B023.js';
import { B024 } from './bosses/B024.js';
import { B025 } from './bosses/B025.js';
import { B026 } from './bosses/B026.js';
import { B027 } from './bosses/B027.js';
import { B028 } from './bosses/B028.js';
import { B029 } from './bosses/B029.js';
import { B030 } from './bosses/B030.js';
import { Z076P } from './bosses/Z076P.js';
import { ANNEX_SPECIES, annexMesh, disposeProps } from './bosses/annexes.js';

export const BOSS_SPECIES = {
  B001, B002, B003, B004, B005, B006, B007, B008, B009, B010, B011, B012, B013, B014, B015, B016, B017, B018, B019, B020, B021, B022, B023, B024, B025, B026,
  B027, B028, B029, B030, Z076P,
  ...ANNEX_SPECIES
};
export { ANNEX_SPECIES, annexMesh };
// Libère géométries et matières de tous les boss.
export function disposeBosses() { for (const s of Object.values(BOSS_SPECIES)) s.dispose(); disposeProps(); }
