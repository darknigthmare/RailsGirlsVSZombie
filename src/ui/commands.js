// Commandes de menu qui ne sont pas des méthodes de Siege. Le jeu et la reprise d'une partie lisent la même liste : une commande absente d'ici ne serait pas rejouée.
import { setOrder } from '../sim/secondaries.js';
import { setProfile } from '../sim/platforms.js';
import { GENERATORS } from '../sim/generators.js';
import { repairArmor } from '../sim/armors.js';
// Quarts de tour permis : quatre si l'emprise est carrée, un demi-tour sinon. L'emprise au sol ne change donc jamais.
export const turnStep = id => { const [w, d] = GENERATORS[id].cells.split('×'); return w === d ? 1 : 2; };
function buildTurned(g, id, slot, turn = 0) { const ok = g.build(id, slot), n = Math.round(turn) % 4; if (ok && n && n % turnStep(id) === 0) g.gens.at(-1).yaw = n * Math.PI / 2; return ok; }
// Joue une action de menu, méthode de la partie ou commande de cette liste.
export const perform = (g, name, args) => (COMMANDS[name] ? COMMANDS[name](g, ...args) : typeof g[name] === 'function' ? g[name](...args) : false);
// second : la même action, faite par la deuxième joueuse. Seules les actions de menu connues passent.
export const MENU = ['startDay', 'launchJudgment', 'takeCard', 'reroll', 'build', 'buildTurned', 'repair', 'repairArmor', 'buyModule', 'buyStall', 'lockStall', 'upgradeGen', 'sellGen', 'chooseCell', 'setOrder'];
export const COMMANDS = {
  second: (g, name, ...args) => (MENU.includes(name) && g.seatAct ? g.seatAct(1, () => perform(g, name, args)) : false),
  buildTurned, setOrder, setProfile, repairArmor, chooseCell: (g, i) => g.mode?.choose?.(g, i) ?? false };
