// Apparence réglée au créateur : contrôle, sauvegarde et code court. Aucune règle du jeu ne lit ces données.
// Une apparence : { off, sliders: { id: -100..100 en centièmes }, colors: { id: 0xRRGGBB }, recruit: { name, age } | null }. Ce qui est inconnu ou hors bornes est écarté ici, et les bornes adultes du moteur (formOf) s'appliquent encore au dessin.
import { bible } from '../sim/core.js';
import { SLIDERS, TINTS, RECRUIT_AGE } from '../render/pilots/creator.js';

export { RECRUIT_AGE };
export const LOOKS = 20, OLDEST = 60, NAME = 16;
const plain = v => !!v && typeof v === 'object' && !Array.isArray(v), known = new Set(SLIDERS.map(s => s.id)), own = (o, k) => (plain(o) && Object.hasOwn(o, k) ? o[k] : undefined);
export const heroNames = Object.values(bible.heroes).map(h => h.name);
export const cleanName = v => (typeof v === 'string' ? v.normalize('NFC').replace(/[^\p{L}\p{M}\p{N} '’-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, NAME).trim() : '');
export const cleanAge = v => { const n = Math.round(Number(v)); return Number.isFinite(n) ? Math.min(OLDEST, Math.max(RECRUIT_AGE, n)) : RECRUIT_AGE; };
// Un teint reste une carnation humaine : ni vert d'infecté, ni violet de Genesis, ni noir où l'étoffe se perdrait.
const span = (v, a, b) => Math.min(b, Math.max(a, v));
export function complexion(c) { const r = span(c >> 16, 72, 255), g = span(c >> 8 & 255, Math.ceil(r * 0.5), r), b = span(c & 255, Math.ceil(r * 0.3), g); return r * 65536 + g * 256 + b; }
export function cleanForm(d) {
  if (!plain(d)) return null; const sliders = {}, colors = {};
  for (const id of known) { const v = own(d.sliders, id); if (typeof v !== 'number' || !Number.isFinite(v)) continue; const n = Math.round(Math.min(1, Math.max(-1, v)) * 100) / 100; if (n) sliders[id] = n; }
  for (const id of Object.keys(TINTS)) { const v = own(d.colors, id); if (Number.isInteger(v) && v >= 0 && v <= 0xffffff) colors[id] = id === 'peau' ? complexion(v) : v; }
  const recruit = plain(d.recruit) ? { name: cleanName(d.recruit.name), age: cleanAge(d.recruit.age) } : null;
  return recruit || Object.keys(sliders).length || Object.keys(colors).length ? { off: d.off === true, sliders, colors, recruit } : null;
}
export const cleanLooks = list => (Array.isArray(list) ? list : []).flatMap(e => { const form = plain(e) && heroNames.includes(e.hero) ? cleanForm({ ...e.form, off: false }) : null; return form ? [{ hero: e.hero, name: cleanName(e.name), form }] : []; }).slice(0, LOOKS);
// Ce que le modèle dessine : rien quand l'héroïne est montrée telle quelle.
export const drawn = form => (form && !form.off && (Object.keys(form.sliders).length || Object.keys(form.colors).length) ? { sliders: form.sliders, colors: form.colors } : null);
export const sameForm = (a, b) => JSON.stringify(cleanForm(a)) === JSON.stringify(cleanForm(b));

// --- Code court ------------------------------------------------------------------------------------------
// DS1. puis, en base 64 d'adresse : drapeaux (1 octet), héroïne (1), curseurs présents (8), leurs valeurs (1 chacun), couleurs présentes (2), leurs teintes (3 chacune), somme de contrôle (2).
// L'ordre de ces listes est celui des codes déjà partagés : on ajoute à la fin, on ne déplace et on ne retire rien.
export const ORDER = 'taille jambes tete cou epaules cage ceinture hanches buste bras cuisses mollets machoire angle mentonLarge menton longueur pommettes joues arcade maturite nez nezLarge arete pointe nezHaut levres boucheHaut boucheLarge levresTrait cupidon coins levreBas ecart yeuxHaut inclinaison yeuxLarge ouverture ouvertureBas sommet cils irisLarge irisHaut pli paupiere cilsBas sourcilHaut sourcilPente sourcilEpais arche chute garniture fard blush degrade pointes'.split(' ');
export const SHADES = 'peau racines longueurs meches iris reflet cils sourcils levres ongles'.split(' ');
const PREFIX = 'DS1.', LONGEST = 160;
export const sum = bytes => { let c = 0xffff; for (const b of bytes) { c ^= b << 8; for (let i = 0; i < 8; i++) c = (c & 0x8000 ? (c << 1) ^ 0x1021 : c << 1) & 0xffff; } return c; };
const mask = (list, has, size) => { const m = new Array(size).fill(0); list.forEach((id, i) => { if (has[id] !== undefined) m[i >> 3] |= 1 << (i & 7); }); return m; };
export function toCode(hero, form) {
  const f = cleanForm(form) ?? { sliders: {}, colors: {}, recruit: null }, b = [f.recruit ? 1 : 0, heroNames.indexOf(hero), ...mask(ORDER, f.sliders, 8)]; for (const id of ORDER) if (f.sliders[id]) b.push(Math.round(f.sliders[id] * 100) + 100);
  b.push(...mask(SHADES, f.colors, 2)); for (const id of SHADES) if (f.colors[id] !== undefined) b.push(f.colors[id] >> 16, (f.colors[id] >> 8) & 255, f.colors[id] & 255);
  const s = sum(b); return PREFIX + btoa(String.fromCharCode(...b, s >> 8, s & 255)).replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '');
}
// Rend { hero, form } ou { why } : 'other' (ce n'est pas un code du créateur), 'newer', 'broken'. Un code n'est accepté que si le jeu écrirait exactement le même.
export function fromCode(text) {
  const s = typeof text === 'string' && text.length < 1000 ? text.trim() : ''; if (/^DS[2-9]\./.test(s)) return { why: 'newer' }; if (!s.startsWith(PREFIX)) return { why: 'other' }; if (s.length > LONGEST || !/^DS1\.[\w-]+$/.test(s)) return { why: 'broken' };
  let b; try { b = [...atob(s.slice(4).replaceAll('-', '+').replaceAll('_', '/'))].map(c => c.charCodeAt(0)); } catch { return { why: 'broken' }; }
  if (b.length < 14 || sum(b.slice(0, -2)) !== b.at(-2) * 256 + b.at(-1)) return { why: 'broken' };
  const hero = heroNames[b[1]], sliders = {}, colors = {}; let i = 10; ORDER.forEach((id, k) => { if (b[2 + (k >> 3)] & (1 << (k & 7))) sliders[id] = (b[i++] - 100) / 100; });
  const m = i; i += 2; SHADES.forEach((id, k) => { if (b[m + (k >> 3)] & (1 << (k & 7))) { colors[id] = b[i] * 65536 + b[i + 1] * 256 + b[i + 2]; i += 3; } });
  const form = cleanForm({ sliders, colors, recruit: b[0] & 1 ? { name: '', age: RECRUIT_AGE } : null }); return hero && form && toCode(hero, form) === s ? { hero, form } : { why: 'broken' };
}
