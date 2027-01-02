// Trente décors de studio, construits à l'ouverture et libérés à la fermeture. La modèle est au centre, tournée vers +z. Chaque lieu est écrit dans src/ui/decor, avec les matières du jeu.
import * as T from 'three';
import { Builder } from './decor/build.js';
import * as maison from './decor/maison.js';
import * as sorties from './decor/sorties.js';
import * as dehors from './decor/dehors.js';

export const SETS = [
  ['rose', 'Fond rose Siège', 'Siege pink backdrop', sorties.cyclo(0xc98aa4, 0x7a4a5c, '#ffc8dc')],
  ['ink', 'Fond encre', 'Ink backdrop', sorties.cyclo(0x3a4252, 0x1c2230, '#a8c4e8')],
  ['ivory', 'Fond ivoire', 'Ivory backdrop', sorties.cyclo(0xdccfb8, 0x9a8a74, '#ffe8c8')],
  ['paper', 'Atelier photo', 'Photo workshop', sorties.paper],
  ['dock', 'Quai d’Elysium', 'Elysium platform', maison.dock],
  ['garage', 'Garage de Bruno', 'Bruno’s garage', maison.garage],
  ['armory', 'Armurerie', 'Armory', maison.armory],
  ['wagon', 'Wagon-salon', 'Parlour carriage', maison.wagon],
  ['roof', 'Toit au crépuscule', 'Rooftop at dusk', dehors.roof],
  ['pool', 'Piscine', 'Pool', sorties.pool],
  ['lounge', 'Salon', 'Lounge', maison.lounge],
  ['library', 'Bibliothèque', 'Library', maison.library],
  ['cafe', 'Maid café', 'Maid café', sorties.cafe],
  ['arcade', 'Arcade', 'Arcade', sorties.arcade],
  ['club', 'Nightclub', 'Nightclub', sorties.club],
  ['stage', 'Scène de concert', 'Concert stage', sorties.stage],
  ['theatre', 'Loge de théâtre', 'Theatre dressing room', sorties.theatre],
  ['gala', 'Escalier de gala', 'Gala staircase', sorties.gala],
  ['casino', 'Casino d’arcade', 'Arcade casino', sorties.casino],
  ['neon', 'Rue au néon', 'Neon street', dehors.neon],
  ['mall', 'Verrière du Mall', 'Mall skylight', dehors.mall],
  ['terminal', 'Terminal à l’aube', 'Terminal at dawn', dehors.terminal],
  ['lab', 'Laboratoire', 'Laboratory', dehors.lab],
  ['cryo', 'Chambre froide', 'Cold chamber', dehors.cryo],
  ['reactor', 'Réacteur', 'Reactor', dehors.reactor],
  ['harbor', 'Port sous conteneurs', 'Container harbour', dehors.harbor],
  ['beach', 'Plage du soir', 'Evening beach', dehors.beach],
  ['desert', 'Désert', 'Desert', dehors.desert],
  ['forest', 'Forêt aux lucioles', 'Firefly forest', dehors.forest],
  ['garden', 'Jardin suspendu', 'Hanging garden', dehors.garden]
].map(([id, fr, en, make]) => ({ id, name: { fr, en }, make }));

// quality : 0 à 3 ; en Basse, pas de reflet plan. Rend le groupe, ses lumières conseillées et son miroir.
export function buildSet(id, quality = 1) {
  const i = Math.max(0, SETS.findIndex(s => s.id === id)), group = new T.Group(), b = new Builder(group, 97 + i * 131, quality); SETS[i].make(b); b.finish();
  return { id, quality, group, light: b.light, soft: b.soft, mirror: b.mirror, dispose: () => { b.dispose(); group.removeFromParent(); } };
}
