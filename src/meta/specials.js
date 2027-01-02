// Objets spéciaux : armes alternatives (champ « alt »), skins d'armes et tenues Legends. Une seule lecture pour la vitrine, le garage et le dressing.
// Rien n'est recopié : la liste vient des données, les conditions de gain du catalogue (sourcesOf) ou des exploits (feats.js). Un objet qui arrive dans les données apparaît donc ici tout seul.
import { bible } from '../sim/core.js';
import { LEGENDS } from '../data/legends.js';
import { composed } from '../render/pilots/compose.js';
import { SKINS, SKIN_FAMILIES, skinById, skinFits } from './skins.js';
import { met, sourcesOf } from './catalog.js';
import { FEATS } from './feats.js';

const names = Object.values(bible.heroes).map(h => h.name);
export { LEGENDS, SKINS, SKIN_FAMILIES, skinById, skinFits };
export const isLegend = id => Object.hasOwn(LEGENDS, id ?? ''), isSkin = id => Object.hasOwn(skinById, id ?? '');
// Fiche d'une tenue, Legends et tenues composées comprises. Une tenue Legends n'existe que pour son héroïne.
export const costumeOf = id => (Object.hasOwn(bible.costumes, id ?? '') ? bible.costumes[id] : null) ?? (isLegend(id) ? LEGENDS[id] : null) ?? composed(id);
export const suits = (hero, id) => Object.hasOwn(bible.costumes, id ?? '') || (isLegend(id) && LEGENDS[id].hero === hero) || !!composed(id);
export const legendFor = hero => Object.values(LEGENDS).find(l => l.hero === hero) ?? null;
export const alternates = () => Object.values(bible.weapons).filter(w => w.alt);
export const heroOfWeapon = w => { const h = w.hero; return bible.heroes[h]?.name ?? (names.includes(h) ? h : names[Number(w.id.slice(1)) - 101]) ?? null; };
export const LINES = {
  weapons: () => alternates().map(w => ({ kind: 'weapons', id: w.id, name: w.name, hero: heroOfWeapon(w), base: w.base ?? null })),
  skins: () => SKINS.map(s => ({ kind: 'skins', id: s.id, name: s.name, family: s.family })),
  legends: () => Object.values(LEGENDS).map(l => ({ kind: 'legends', id: l.id, name: l.name, hero: l.hero }))
};
export const isSpecial = (kind, id) => (kind === 'weapons' ? !!bible.weapons[id]?.alt : kind === 'skins' ? isSkin(id) : kind === 'legends' && isLegend(id));
export const lineOf = id => (isSkin(id) ? 'skins' : isLegend(id) ? 'legends' : 'weapons');
export const owned = (profile, kind) => LINES[kind]().filter(o => profile.has(kind, o.id));
// Où en est-on d'une condition ? { text, done, now, goal } ; now et goal manquent quand il n'y a rien à compter.
const named = text => text.replace(/\bW\d{3}\b/g, id => bible.weapons[id]?.name ?? id); // un joueur lit un nom, pas un identifiant
export function conditions(profile, kind, id) {
  const d = profile.data, feat = FEATS[id];
  if (feat) { const { value, goal, level, beaten } = feat.progress(profile), top = level === undefined ? goal : goal - 1, now = level ?? value; return [{ text: named(feat.text), done: value >= goal, ...(top > 1 && { now: Math.min(now, top), goal: top }), ...(beaten !== undefined && { beaten }) }]; }
  return (sourcesOf(kind, id) ?? []).filter(s => s.text).map(s => {
    const [now, goal] = s.type === 'affinity' ? [profile.affinityLevel(s.hero), s.level] : s.type === 'heroLevel' ? [d.heroes[s.hero]?.level ?? 1, s.level] : s.type === 'mastery' ? [d.weapons[s.weapon]?.level ?? 0, s.level] : s.type === 'minigame' ? [d.minigames?.[s.minigame]?.wins ?? 0, s.count] : [];
    return { text: s.text, done: met(profile, s), ...(goal > 1 && { now: Math.min(now, goal), goal }) };
  });
}

// --- Nouveautés -------------------------------------------------------------------------------------------
// Un objet spécial gagné reste « nouveau » tant que sa fiche n'a pas été ouverte. told : déjà annoncé une fois.
const shelf = p => { const s = p.data.showcase; return p.data.showcase = { seen: Array.isArray(s?.seen) ? s.seen : [], told: Array.isArray(s?.told) ? s.told : [] }; };
const all = p => Object.keys(LINES).flatMap(k => owned(p, k));
export const news = p => { const { seen } = shelf(p); return all(p).filter(o => !seen.includes(o.id)); };
export function look(p, id) { const s = shelf(p); if (s.seen.includes(id) || !p.has(lineOf(id), id)) return false; s.seen.push(id); p.save(); return true; }
export function toTell(p) { const s = shelf(p), list = news(p).filter(o => !s.told.includes(o.id)); if (list.length) { s.told.push(...list.map(o => o.id)); p.save(); } return list; }
export function cleanShelf(s) { const ok = l => [...new Set((Array.isArray(l) ? l : []).filter(id => typeof id === 'string' && isSpecial(lineOf(id), id)))]; return { seen: ok(s?.seen), told: ok(s?.told) }; }
