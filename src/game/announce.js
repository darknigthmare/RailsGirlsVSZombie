// Annonces des cartes (événement « map ») : une seule lecture pour l'écran et pour le son. La simulation les écrit de trois façons
// ({ kind, title, text }, { what, text }, { what, title }) ; announcement() les ramène à une forme, avec leur ton, leur repère et leur son.
// Chaque ligne : [ton, déjà signalé, son, volume].
//   ton : 'danger' prévient d'une menace, 'info' dit ce qui vient de se passer, 'muet' n'a pas de texte à montrer.
//   déjà signalé : la carte envoie aussi un telegraph, qui pose son repère rouge et son alerte sonore ; l'annonce n'ajoute alors que le texte.
const D = 'danger', I = 'info', M = 'muet', T = true;
export const PLAN = {
  facade: [D], panne: [D], lumiere: [I], escalator: [I], verriere: [I, T], barricade: [I], rue: [I], cellules: [I], porte: [M, T], piste: [I],
  uncouple: [I, 0, 'limb'], whistle: [D, T, 'boss:B021:whistle', 0.4], jolt: [M, 0, 'slam', 0.45], flare: [I], train: [D, T, 'train', 0.5], valve: [I, 0, 'steam', 0.5], flood: [D, T], ebb: [I], leak: [D, T, 'steam', 0.5], spill: [I],
  rods: [I, 0, 'switch'], heat: [D], surge: [D, T], release: [I, 0, 'switch'], airlock: [I, 0, 'slam', 0.45], lockdown: [D, T, 'lock', 0.6], hack: [I, 0, 'switch'], shell: [M, T],
  'M014.release': [I, T], crash: [M], dock: [D, T], lift: [I], bell: [I, 0, 'bell', 0.6], civilLost: [D], civilShot: [D, 0, 'no', 0.7], civilSaved: [I, 0, 'credit'], lantern: [M, 0, 'shatter', 0.35],
  burn: [I], fog: [D], echo: [M, 0, 'foe:Z001:approach', 0.35], close: [I, 0, 'slam', 0.45], open: [D, T], 'M018.heat': [I, 0, 'steam', 0.5], break: [I, 0, 'shatter', 0.5], freeze: [D, T], plunge: [M, 0, 'splash', 0.5],
  thump: [I, 0, 'thump', 0.5], sink: [M], shift: [D, T], heap: [D], wall: [D, T], device: [I, 0, 'switch'], sectors: [M], blackout: [D, T], turrets: [D, T]
};
// M010 dit « leak » pour deux choses : la fuite de gaz et, chaque matin, la citerne percée.
export const keyOf = e => { const k = e.what === 'leak' && /^Citerne/.test(e.text) ? 'spill' : e.kind ?? e.what; return `${e.map}.${k}` in PLAN ? `${e.map}.${k}` : k; };
export function announcement(e, game = null) {
  // Le soir, la boutique dit elle-même ce qui attend la joueuse (decor.notice).
  if (game?.phase && !['combat', 'boss'].includes(game.phase)) return null;
  const key = keyOf(e), [tone, marked, own, gain] = PLAN[key] ?? [I], title = e.title || e.text || '', danger = tone === D;
  return { key, title, text: e.title ? e.text ?? '' : '', danger, marked: !!marked, x: e.x ?? (e.side && key === 'train' ? -e.side * 20 : undefined), z: e.z, placed: e.x != null,
    // Le son donné par la carte passe d'abord. Sans rien, un danger sonne l'alerte et une information le petit bruit des avis.
    sound: e.sound ?? own ?? (!title || marked ? null : danger ? 'warn' : 'type'), gain: gain ?? (e.sound ? 0.55 : 0.6) };
}
