// Apparence annoncée à l'autre page : tenue, coiffure, teintes, code du créateur, skins d'armes. Pour l'image seulement : ni la partie, ni son journal, ni son empreinte ne la contiennent.
// Rien de libre : identifiants connus, couleurs #rrggbb, code du créateur relu et réécrit à l'identique. Le prénom et l'âge d'une recrue ne partent pas. Le niveau de tenue non plus : c'est toujours celui de la personne qui regarde.
import { bible } from '../sim/core.js';
import { isSkin, skinFits, suits } from '../meta/specials.js';
import { cleanInks } from '../meta/atelier.js';
import { drawn, fromCode, toCode } from '../meta/form.js';
import { paintById } from '../meta/paints.js';
import { standard } from '../ui/look.js';

export const MAX_LOOK = 8000;
const has = (o, k) => typeof k === 'string' && Object.hasOwn(o, k), plain = v => !!v && typeof v === 'object' && !Array.isArray(v), KEYS = ['hero', 'costume', 'hair', 'colors', 'form', 'paints'];
const paintFits = (weapon, id) => has(bible.weapons, weapon) && (has(paintById, id) || (isSkin(id) && skinFits(weapon)));
// Ce que cette page annonce pour son héroïne, à partir de son profil.
export function lookOut(profile, hero) {
  const d = profile.data, h = d.heroes[hero] ?? {}, form = drawn(h.form), paints = {}; for (const [id, w] of Object.entries(d.weapons)) if (paintFits(id, w.paint)) paints[id] = w.paint;
  return { hero, costume: suits(hero, h.costume) ? h.costume : standard(hero), hair: has(bible.hair, h.hair) ? h.hair : null, colors: cleanInks(h.colors), form: form ? toCode(hero, { ...form, recruit: null }) : null, paints };
}
// Relit une annonce reçue pour l'héroïne que l'autre pilote. Un champ en trop, inconnu ou hors bornes fait refuser l'ensemble : rend null.
export function cleanLook(o, hero) {
  if (!plain(o) || Object.keys(o).length !== KEYS.length || !KEYS.every(k => Object.hasOwn(o, k)) || JSON.stringify(o).length > MAX_LOOK || o.hero !== hero) return null;
  if (typeof o.costume !== 'string' || !suits(hero, o.costume) || (o.hair !== null && !has(bible.hair, o.hair)) || !plain(o.paints)) return null;
  const colors = o.colors === null ? null : cleanInks(o.colors); if (JSON.stringify(colors) !== JSON.stringify(o.colors)) return null;
  const list = Object.entries(o.paints); if (!list.every(([w, p]) => typeof p === 'string' && paintFits(w, p))) return null;
  let form = null; if (o.form !== null) { const r = fromCode(o.form); if (r.why || r.hero !== hero || r.form.recruit) return null; form = r.form; }
  return { hero, costume: o.costume, hair: o.hair, colors, form, paints: Object.fromEntries(list) };
}
