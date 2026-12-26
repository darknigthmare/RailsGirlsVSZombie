// Créateur, côté modèle : héroïne d'origine, héroïne retouchée ou nouvelle recrue. Chaque curseur va de -1 à 1, 0 rend l'héroïne telle quelle.
// SLIDERS : [groupe, nom, cible, clé, amplitude, mode, plancher, plafond] ; mode « x » multiplie, « + » ajoute. Les bornes gardent toujours un visage et un corps adultes : le dernier mot revient à elles, quelle que soit la combinaison.
// formOf(héroïne, retouche) rend la fiche à dessiner. retouche : { sliders: { id: -1..1 }, colors: { peau: 0x…, … }, cut }. Rien ici ne touche aux règles du jeu.
import { bible } from '../../sim/core.js';
import { HEROES, MORPHS } from './heroes.js';

const HEIGHT = Object.fromEntries(Object.values(bible.heroes).map(h => [h.name, h.height]));
export const RECRUIT_AGE = 25; // âge minimal d'une recrue, comme les héroïnes
const S = (group, target, rows) => rows.map(([id, name, key, amp, mode = '+', lo = -1e9, hi = 1e9]) => ({ id, group, name, target, key, amp, mode, lo, hi }));
export const SLIDERS = [
  ...S('Proportions', 'body', [['taille', 'Taille', 'height', 7, '+', 158, 190], ['jambes', 'Longueur des jambes', 'legs', 0.03, 'x', 0.96, 1.1], ['tete', 'Volume de la tête', 'head', 0.02, 'x', 0.95, 1.0], ['cou', 'Cou', 'neck', 0.07, 'x', 0.88, 1.18], ['epaules', 'Carrure', 'shoulders', 0.06, 'x', 0.92, 1.2]]),
  ...S('Silhouette', 'body', [['cage', 'Cage thoracique', 'rib', 0.05, 'x', 0.9, 1.16], ['ceinture', 'Taille fine ou large', 'waist', 0.07, 'x', 0.86, 1.2], ['hanches', 'Hanches', 'hips', 0.06, 'x', 0.9, 1.14], ['buste', 'Buste', 'bust', 0.07, 'x', 0.84, 1.14], ['bras', 'Bras', 'arms', 0.12, 'x', 0.84, 1.36], ['cuisses', 'Cuisses', 'thigh', 0.08, 'x', 0.86, 1.24], ['mollets', 'Mollets', 'calf', 0.08, 'x', 0.88, 1.24]]),
  ...S('Visage', 'f', [['machoire', 'Mâchoire', 'jaw', 0.1, '+', 0.86, 1.18], ['angle', 'Angle de la mâchoire', 'square', 0.5, '+', 0, 1.1], ['mentonLarge', 'Largeur du menton', 'chinW', 0.25, '+', 0.68, 1.45], ['menton', 'Avancée du menton', 'chin', 0.3, '+', 0.75, 1.5], ['longueur', 'Longueur du visage', 'len', 0.05, '+', 0.965, 1.11], ['pommettes', 'Pommettes', 'cheek', 0.04, '+', 0.965, 1.08], ['joues', 'Creux des joues', 'hollow', 0.5, '+', 0, 1.15], ['arcade', 'Arcade', 'brow', 0.6, '+', 0.4, 1.9], ['maturite', 'Traits marqués', 'age:t', 0.35, '+', 0.1, 0.9]]),
  ...S('Nez', 'f', [['nez', 'Avancée du nez', 'nose', 0.25, '+', 0.7, 1.5], ['nezLarge', 'Largeur du nez', 'noseW', 0.3, '+', 0.68, 1.5], ['arete', 'Arête', 'bridge', 0.4, '+', 0.3, 1.7], ['pointe', 'Pointe retroussée', 'tipUp', 0.6, '+', -0.4, 1.3], ['nezHaut', 'Hauteur du nez', 'noseY', 0.002, '+', -0.004, 0.002]]),
  ...S('Bouche', 'f', [['levres', 'Volume des lèvres', 'lips', 0.35, '+', 0.66, 1.6], ['boucheHaut', 'Hauteur de la bouche', 'mouthY', 0.002, '+', -0.004, 0.006], ['boucheLarge', 'Largeur de la bouche', '0:mouth', 0.18, '+', 0.76, 1.36], ['levresTrait', 'Épaisseur des lèvres', '1:mouth', 0.7, '+', 1.7, 3.9], ['cupidon', 'Arc de Cupidon', 'bow:t', 0.6, '+', 0, 1.5], ['coins', 'Coins de la bouche', 'corner:t', 0.6, '+', -0.8, 1.2], ['levreBas', 'Lèvre du bas', 'lower:t', 0.2, '+', 0.78, 1.3]]),
  ...S('Yeux', 'eye', [['ecart', 'Écart des yeux', 'cx', 1.5, '+', 31.6, 35], ['yeuxHaut', 'Hauteur des yeux', 'cy', 1.2, '+', 70.8, 73.4], ['inclinaison', 'Inclinaison', 'tilt', 0.12, '+', -0.13, 0.22], ['yeuxLarge', 'Largeur', 'w', 1.2, '+', 14.8, 17.6], ['ouverture', 'Ouverture du haut', 'up', 2, '+', 7, 12], ['ouvertureBas', 'Ouverture du bas', 'lo', 1.2, '+', 4, 7.6], ['sommet', 'Sommet de la paupière', 'pk', 0.12, '+', -0.12, 0.28], ['cils', 'Cils', 'lash', 0.8, '+', 1.2, 3.2], ['irisLarge', 'Largeur de l’iris', 'rx', 0.7, '+', 7.2, 9.2], ['irisHaut', 'Hauteur de l’iris', 'ry', 0.8, '+', 8.2, 10.4], ['pli', 'Pli de la paupière', 'fold:t', 1, '+', 1, 3.6], ['paupiere', 'Paupière lourde', 'hood:t', 0.6, '+', 0, 1.15], ['cilsBas', 'Cils du bas', 'low:t', 0.7, '+', 0, 1]]),
  ...S('Sourcils', 't', [['sourcilHaut', 'Hauteur', '0:brow', 2, '+', 9.2, 15.6], ['sourcilPente', 'Pente', '1:brow', 0.3, '+', -0.3, 0.6], ['sourcilEpais', 'Épaisseur', '2:brow', 0.5, '+', 0.6, 2], ['arche', 'Arche', 'arch', 1, '+', -0.7, 2], ['chute', 'Chute', 'tail', 0.6, '+', -0.5, 1.3], ['garniture', 'Garniture', 'fill', 0.25, '+', 0.4, 1]]),
  ...S('Maquillage', 'make', [['fard', 'Fard à paupières', '0', 0.5, '+', 0, 1], ['blush', 'Teint des joues', '1', 0.3, '+', 0, 0.6]]),
  ...S('Cheveux', 'fade', [['degrade', 'Début du dégradé', '0', 0.35, '+', 0.2, 0.9], ['pointes', 'Fin du dégradé', '1', 0.3, '+', 0.7, 1.3]])
];
// Couleurs libres : [nom, cible, rang].
export const TINTS = { peau: ['Peau', 'skin'], racines: ['Racines', 'hair', 0], longueurs: ['Longueurs', 'hair', 1], meches: ['Mèches', 'hair', 2], iris: ['Iris', 'iris', 0], reflet: ['Reflet de l’iris', 'iris', 1], cils: ['Cils', 'lash'], sourcils: ['Sourcils', 'brow', 3], levres: ['Lèvres', 'lip'], ongles: ['Ongles', 'nail'] };
const BASE = { square: 0, noseY: 0, tipUp: 0, hollow: 0, mouthY: 0.0035, low: 0, hood: 0, age: 0.1, arch: 0, tail: 0, corner: 0, bow: 0.6, bridge: 1, fold: 2.6, fill: 0.7 }, clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const memo = new Map();
export const lookKey = look => (look && (Object.values(look.sliders ?? {}).some(Boolean) || Object.keys(look.colors ?? {}).length) ? JSON.stringify([Object.entries(look.sliders ?? {}).filter(e => e[1]).sort(), Object.entries(look.colors ?? {}).sort()]) : '');
// Ce qui change la géométrie du corps (« body ») ou de la tête (« f ») ; le reste n'est que réglage de matière, visible aussitôt sans rien recoudre.
export const shapeKey = (look, part) => { const l = SLIDERS.filter(s => (s.key.split(':')[1] ?? s.target) === part && look?.sliders?.[s.id]); return l.length ? JSON.stringify(l.map(s => [s.id, look.sliders[s.id]])) : ''; };
export function formOf(hero, look) {
  const h = HEROES[hero] ?? HEROES.Ashley, key = lookKey(look); if (!key) return { ...h, body: { ...MORPHS[h.morph] }, height: HEIGHT[hero] ?? 170 }; const id = hero + key; if (memo.has(id)) return memo.get(id);
  const o = { ...h, body: { ...MORPHS[h.morph] }, height: HEIGHT[hero] ?? 170, f: { ...h.f }, t: { ...h.t }, eye: { ...h.eye }, brow: [...h.brow], mouth: [...h.mouth], make: [...h.make], fade: [...h.fade], hair: [...h.hair], iris: [...h.iris] };
  for (const s of SLIDERS) { const v = clamp(Number(look.sliders?.[s.id]) || 0, -1, 1); if (!v) continue; const [k, to] = s.key.split(':'), t = s.key === 'height' ? o : o[to ?? s.target], was = t[k] ?? (s.mode === 'x' ? 1 : BASE[k] ?? 1); t[k] = clamp(s.mode === 'x' ? was * (1 + s.amp * v) : was + s.amp * v, Math.min(s.lo, was), Math.max(s.hi, was)); }
  for (const [k, c] of Object.entries(look.colors ?? {})) { const t = TINTS[k]; if (!t || !Number.isFinite(c)) continue; if (t[2] === undefined) o[t[1]] = c; else o[t[1]][t[2]] = c; }
  if (memo.size > 40) memo.delete(memo.keys().next().value); memo.set(id, o); return o;
}
// Retouche au hasard, toujours dans les bornes ; force : 0 à 1.
export function randomLook(random = Math.random, force = 0.7) { return { sliders: Object.fromEntries(SLIDERS.map(s => [s.id, Math.round((random() + random() - 1) * force * 100) / 100])) }; }
