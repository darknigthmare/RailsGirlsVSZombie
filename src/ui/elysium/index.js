// Entrée d'Elysium. app : l'application du jeu (profile, renderer, sound, options). onExit : appelé une fois, à la sortie.
import { Hub } from './hub.js';
export async function openElysium(app, onExit = () => {}) { const hub = new Hub(app, onExit); await hub.open(); return hub; }
