// Registre des écrans. Ajouter un écran : l'importer ici, puis ui.go('identifiant', paramètres).
import * as start from './start.js';
import * as settings from './settings.js';
import * as campaign from './campaign.js';
import * as modes from './modes.js';
import * as evening from './evening.js';
import * as library from './library.js';
import * as deck from './deck.js';
import * as market from './market.js';
import * as style from './style.js';
import * as keepsake from './keepsake.js';
import * as adult from './adult.js';
import * as coop from './coop.js';
import * as creator from './creator.js';
import * as showcase from './showcase.js';
export const SCREENS = Object.fromEntries([start, settings, campaign, modes, evening, deck, library, market, style, adult, keepsake, coop, creator, showcase].flatMap(m => Object.values(m)).filter(s => s?.id && s.view).map(s => [s.id, s]));
