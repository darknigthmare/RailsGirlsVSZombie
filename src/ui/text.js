// Textes d'interface par clés. t('cle', { n: 3 }) rend la phrase dans la langue choisie ; tr() rend undefined si la clé n'existe pas.
import { SYSTEM } from './text/system.js';
import { PLAY } from './text/play.js';
import { WORLD } from './text/world.js';
import { COOP } from './text/coop.js';
import { CREATOR } from './text/creator.js';
import { ATELIER } from './text/atelier.js';
import { SHOWCASE } from './text/showcase.js';

export const TEXT = { ...SYSTEM, ...PLAY, ...WORLD, ...COOP, ...CREATOR, ...SHOWCASE, ...ATELIER }; // clé : [français, anglais]
let at = 0;
// Le catalogue, la campagne et les archives sont écrits en français. Leur anglais vit dans text/en/, chargé au premier passage en anglais seulement ;
// il s'échange alors sur place, et onLang prévient l'écran ouvert. english() rend la promesse de ce chargement.
let book = null, loading = null; const heard = new Set();
export const onLang = f => { heard.add(f); return () => heard.delete(f); };
export const english = () => (loading ??= import('./text/en/tables.js').then(m => { book = m; }));
const settle = () => { if (!book) return; book.speak(at ? 'en' : 'fr'); for (const f of heard) f(); };
export const setLang = v => { const next = v === 'en' ? 1 : 0; if (next === at) return; at = next; if (book || !at) settle(); else english().then(settle).catch(e => console.warn('Anglais du catalogue indisponible :', e)); };
// Traduit une valeur du jeu qui sert aussi de clé (famille, rareté, élément…) ou une phrase courte de la partie. Inconnue : rendue telle quelle.
export const say = fr => (at && book ? book.word(fr) ?? fr : fr);
// Elysium : L`Chez ${nom}` se traduit par la phrase « Chez {} » de text/en/elysium.js ; see() traduit une chaîne sans valeur. Les valeurs passent aussi par see().
export const see = fr => (at && book && typeof fr === 'string' ? book.phrase(fr) ?? book.word(fr) ?? fr : fr);
export const L = (parts, ...v) => { const w = v.map(see); return (at && book ? book.compose(parts.join('{}'), w) : undefined) ?? parts.reduce((s, q, i) => s + w[i - 1] + q); };
export const sung = title => (at && book ? book.LYRICS[title] : undefined); // paroles du karaoké, ou rien en français
export const lang = () => (at ? 'en' : 'fr');
export const tr = (key, v) => { const s = TEXT[key]?.[at]; return s === undefined ? undefined : v ? s.replace(/\{(\w+)\}/g, (m, k) => v[k] ?? m) : s; };
export const t = (key, v) => tr(key, v) ?? key;
// Espace fine entre les milliers en français, virgule en anglais.
// Nombre décimal écrit selon la langue : 1,9 en français, 1.9 en anglais. Le signe moins est typographique.
export const dec = v => { const s = String(v).replace('-', '−'); return at ? s : s.replace('.', ','); };
// Ponctuation : « a : b » et « 60 % » en français, « a: b » et « 60% » en anglais.
export const colon = () => (at ? ': ' : ' : '), pct = n => `${num(n)}${at ? '%' : ' %'}`;
export const num = n => Math.floor(Number(n) || 0).toLocaleString(at ? 'en-GB' : 'fr-FR');
