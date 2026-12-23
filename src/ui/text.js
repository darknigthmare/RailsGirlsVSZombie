// Textes d'interface par clés. t('cle', { n: 3 }) rend la phrase dans la langue choisie ; tr() rend undefined si la clé n'existe pas.
import { SYSTEM } from './text/system.js';
import { PLAY } from './text/play.js';
import { WORLD } from './text/world.js';

export const TEXT = { ...SYSTEM, ...PLAY, ...WORLD }; // clé : [français, anglais]
let at = 0;
export const setLang = v => { at = v === 'en' ? 1 : 0; };
export const lang = () => (at ? 'en' : 'fr');
export const tr = (key, v) => { const s = TEXT[key]?.[at]; return s === undefined ? undefined : v ? s.replace(/\{(\w+)\}/g, (m, k) => v[k] ?? m) : s; };
export const t = (key, v) => tr(key, v) ?? key;
// Espace fine entre les milliers en français, virgule en anglais.
export const num = n => Math.floor(Number(n) || 0).toLocaleString(at ? 'en-GB' : 'fr-FR');
