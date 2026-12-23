// Commandes de menu qui ne sont pas des méthodes de Siege. Le jeu et la reprise d'une partie lisent la même liste : une commande absente d'ici ne serait pas rejouée.
import { setOrder } from '../sim/secondaries.js';
import { setProfile } from '../sim/platforms.js';
import { repairArmor } from '../sim/armors.js';
export const COMMANDS = { setOrder, setProfile, repairArmor, chooseCell: (g, i) => g.mode?.choose?.(g, i) ?? false };
