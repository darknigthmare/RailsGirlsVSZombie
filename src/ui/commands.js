// Commandes de menu qui ne sont pas des méthodes de Siege. Le jeu et la reprise d'une partie lisent la même liste : une commande absente d'ici ne serait pas rejouée.
import { setOrder } from '../sim/secondaries.js';
import { setProfile } from '../sim/platforms.js';
import { chooseDual } from '../sim/cards/energy.js';
import { repairArmor } from '../sim/armors.js';
// Le générateur se pose tourné d'un à trois quarts de tour ; la partie vérifie l'emprise dans ce sens.
const buildTurned = (g, id, slot, turn = 0) => g.build(id, slot, ((Math.round(turn) % 4) + 4) % 4);
// Joue une action de menu, méthode de la partie ou commande de cette liste.
export const perform = (g, name, args) => (COMMANDS[name] ? COMMANDS[name](g, ...args) : typeof g[name] === 'function' ? g[name](...args) : false);
// second : la même action, faite par la deuxième joueuse. Seules les actions de menu connues passent.
export const MENU = ['startDay', 'launchJudgment', 'takeCard', 'reroll', 'build', 'buildTurned', 'repair', 'repairArmor', 'buyModule', 'buyStall', 'lockStall', 'upgradeGen', 'sellGen', 'chooseCell', 'setOrder', 'chooseDual', 'setProfile'];
export const COMMANDS = {
  second: (g, name, ...args) => (MENU.includes(name) && g.seatAct ? g.seatAct(1, () => perform(g, name, args)) : false),
  buildTurned, setOrder, setProfile, repairArmor, chooseDual, chooseCell: (g, i) => g.mode?.choose?.(g, i) ?? false };
