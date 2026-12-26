// Tenues composées : celles qu'on range, et le code court qui les partage. Aucune règle du jeu ne lit ces données.
import { bible } from '../sim/core.js';
import { cleanName, heroNames, sum } from './form.js';
import { suits } from './specials.js';
import { SOURCES, composed, idOf, isComposed, open, toBytes, toText } from '../render/pilots/compose.js';

export const SAVED = 20, INKS = ['primary', 'secondary', 'border', 'metal', 'pattern', 'glow'];
const plain = v => !!v && typeof v === 'object' && !Array.isArray(v), known = id => !!SOURCES[id] || !!composed(id);
export function cleanInks(c) { const out = {}; if (plain(c)) for (const k of INKS) if (Object.hasOwn(c, k) && typeof c[k] === 'string' && /^#[\da-f]{6}$/i.test(c[k])) out[k] = c[k].toLowerCase(); return Object.keys(out).length ? out : null; }
// Les vingt tenues enregistrées du dressing : { hero, costume, hair, colors, name? }. Une fiche inconnue ou refusée est écartée.
export const cleanSaved = l => (Array.isArray(l) ? l : []).filter(e => plain(e) && heroNames.includes(e.hero) && suits(e.hero, e.costume)).map(e => ({ hero: e.hero, costume: e.costume, hair: Object.hasOwn(bible.hair, e.hair ?? '') ? e.hair : null, colors: cleanInks(e.colors), ...(cleanName(e.name) && { name: cleanName(e.name) }) })).slice(0, SAVED);

// DT1. puis, en base 64 d'adresse : longueur de la composition (1 octet), composition (celle de l'identifiant), teintes changées (1), leurs valeurs (3 chacune), somme de contrôle (2).
const HEAD = 'DT1.';
export function toCode(id, colors) {
  if (!known(id)) return ''; const n = Number(id.slice(1)), own = isComposed(id) ? toBytes(id.slice(3)) : [n >> 8, n & 255, 0], c = cleanInks(colors) ?? {}, b = [own.length, ...own, INKS.reduce((m, k, i) => m | (c[k] ? 1 << i : 0), 0)];
  for (const k of INKS) if (c[k]) b.push(...[1, 3, 5].map(i => parseInt(c[k].slice(i, i + 2), 16))); const s = sum(b); return HEAD + toText([...b, s >> 8, s & 255]);
}
// Rend { id, colors } ou { why } : 'other' (pas un code de tenue), 'newer', 'broken'. Un code n'est accepté que si le jeu écrirait exactement le même.
export function fromCode(text) {
  const s = typeof text === 'string' && text.length < 1000 ? text.trim() : ''; if (/^DT[2-9]\./.test(s)) return { why: 'newer' }; if (!s.startsWith(HEAD)) return { why: 'other' }; if (!/^DT1\.[\w-]{8,300}$/.test(s)) return { why: 'broken' };
  let b; try { b = toBytes(s.slice(HEAD.length)); } catch { return { why: 'broken' }; } if (b.length < 7 || sum(b.slice(0, -2)) !== b.at(-2) * 256 + b.at(-1)) return { why: 'broken' };
  const own = b.slice(1, 1 + b[0]), c = open(`T1.${toText(own)}`), id = c ? idOf(c) : own.length === 3 && !own[2] ? `C${String(own[0] * 256 + own[1]).padStart(3, '0')}` : ''; if (!known(id)) return { why: 'broken' };
  const colors = {}, m = b[1 + b[0]]; let i = 2 + b[0]; INKS.forEach((k, n) => { if (m & (1 << n)) { colors[k] = '#' + b.slice(i, i + 3).map(v => v.toString(16).padStart(2, '0')).join(''); i += 3; } });
  return toCode(id, colors) === s ? { id, colors: cleanInks(colors) } : { why: 'broken' };
}
