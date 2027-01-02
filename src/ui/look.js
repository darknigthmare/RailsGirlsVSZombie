// Tenue, coiffure et couleurs d'une pilote : lit le profil et les réglages, puis habille le modèle. Tolère un module de pilotes encore incomplet.
import * as P from '../render/pilot.js';
import { bible, heroByName } from '../sim/core.js';
import { LEVELS, OPEN_LEVELS } from './settings.js';
import { drawn } from '../meta/form.js';
import { LEGENDS } from '../data/legends.js';
import { MATURE, MATURE_ONLY } from '../data/mature.js';
import { adult, composed, isComposed } from '../render/pilots/compose.js';

const pick = name => P[name];
// La pose de défaite n'est pas proposée au studio : elle appartient au combat perdu, jamais à une image de tenue.
let sewn = null; // les trois cents, puis les Legends
export const costumes = () => (sewn ??= { ...(pick('COSTUMES') ?? bible.costumes), ...LEGENDS }), poses = () => list(pick('POSES')).filter(p => p.name !== 'Défaite'), expressions = () => list(pick('MIMICS') ?? pick('EXPRESSIONS')), hairs = () => pick('HAIR') ?? bible.hair;
// Accepte un tableau ou un dictionnaire, et rend toujours [{ id, name, ... }].
export const list = v => (!v ? [] : Array.isArray(v) ? v.map((o, i) => (typeof o === 'string' ? { id: o, name: o } : { id: o.id ?? String(i), ...o, name: o.name ?? o.id ?? String(i) })) : Object.entries(v).map(([id, o]) => ({ id, ...(typeof o === 'object' ? o : {}), name: o?.name ?? id })));
export const standard = hero => { const name = heroByName(hero)?.outfits[0]; return Object.values(bible.costumes).find(c => c.name === name)?.id ?? 'C001'; };
export const signatures = hero => (heroByName(hero)?.outfits ?? []).map(n => Object.values(bible.costumes).find(c => c.name === n)?.id).filter(Boolean);
// Contenu adulte (D65) : les collections et la liste sont dans data/mature.js. Une tenue composée en relève si l'étoffe qui l'habille en vient.
export { MATURE, MATURE_ONLY };
export const mature = id => (isComposed(id) ? composed(id)?.adult !== false : adult(id));
// Niveaux proposés au joueur, puis niveau réellement affiché pour une tenue. Tout affichage d'une tenue passe par levelFor.
export const levelsFor = options => (options?.adult === true ? LEVELS : OPEN_LEVELS);
export function levelFor(options, costumeId) {
  const level = LEVELS.includes(options?.level) ? options.level : LEVELS[0]; if (options?.adult === true) return level;
  return mature(costumeId) ? LEVELS[0] : OPEN_LEVELS.includes(level) ? level : OPEN_LEVELS.at(-1);
}
export function lookOf(app, hero) { const h = app.profile.data.heroes[hero] ?? {}, costume = h.costume ?? standard(hero); return { costume, hair: h.hair ?? null, colors: h.colors ?? null, form: h.form ?? null, level: levelFor(app.options, costume) }; }
// Ce qu'on donne au modèle : la tenue, et l'apparence réglée au créateur (look.form).
export const sewing = (look, level) => ({ hair: look.hair ?? undefined, level, look: drawn(look.form) ?? undefined });
// Coud d'avance une tenue visée par le pointeur ou le clavier, sans rien changer à l'écran.
// Dès le chargement de l'interface, donc à l'écran titre : le premier changement de tenue n'attend plus rien.
if (typeof document !== 'undefined') setTimeout(() => pick('warmUp')?.(), 0);
export const ahead = (hero, look, options) => pick('prepare')?.(hero, look.costume, sewing(look, levelFor(options, look.costume)));
// Avec les réglages du joueur, le niveau demandé par l'appelant ne compte pas : levelFor tranche toujours.
export function wear(pilot, hero, look, options) {
  const level = options ? levelFor(options, look.costume) : look.level;
  if (options) { pilot.motion = options.motion; pilot.physics = [0, 0.5, 1][options.physics] ?? 1; if (typeof pilot.wear === 'function') pilot.wear(options.wear ? undefined : 0); else pilot.wear = options.wear; }
  // Une pilote déjà à l'écran garde sa tenue le temps que la suivante soit cousue en tâche de fond.
  if (pick('COSTUMES') || pick('EXPRESSIONS')) return pilot[pilot.rig && options && pilot.change ? 'change' : 'dress'](hero, look.costume, { ...sewing(look, level), colors: look.colors ?? undefined });
  const known = P.LOOKS?.[hero] ? hero : 'Ashley'; pilot.dress(known, level === LEVELS[0] ? 'Tactical' : 'Glamour');
}
