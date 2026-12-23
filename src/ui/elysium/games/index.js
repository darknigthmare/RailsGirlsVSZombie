// Les douze mini-jeux d'Elysium. Chaque module exporte variants, rules, Play, et ses touches particulières.
import * as MG01 from './mg01.js'; import * as MG02 from './mg02.js'; import * as MG03 from './mg03.js'; import * as MG04 from './mg04.js'; import * as MG05 from './mg05.js'; import * as MG06 from './mg06.js';
import * as MG07 from './mg07.js'; import * as MG08 from './mg08.js'; import * as MG09 from './mg09.js'; import * as MG10 from './mg10.js'; import * as MG11 from './mg11.js'; import * as MG12 from './mg12.js';
import { Shell } from './shell.js';
export const GAMES = { MG01, MG02, MG03, MG04, MG05, MG06, MG07, MG08, MG09, MG10, MG11, MG12 };
export const openGame = (hub, id, options) => new Shell(hub, id, GAMES[id], options);
