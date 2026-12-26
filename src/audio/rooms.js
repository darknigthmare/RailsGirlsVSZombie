// La réverbération se calcule sur la forme du lieu : dimensions, matière des parois, ciel ou plafond, côtés ouverts. Rien n'est réglé à la main par carte.
// Chaque carte est faite d'un ou plusieurs espaces ; le rail passe de l'un à l'autre et l'écho suit.
import { SHEETS } from '../sim/grand/sheets.js';

export const SPEED = 343;
// Part du son avalée par une paroi : [voix et armes, aigus].
const EATS = { beton: [0.05, 0.09], brique: [0.06, 0.1], carrelage: [0.04, 0.06], verre: [0.1, 0.08], metal: [0.08, 0.1], bois: [0.13, 0.16], pierre: [0.05, 0.08], platre: [0.16, 0.18], bitume: [0.05, 0.1], terre: [0.3, 0.55], herbe: [0.4, 0.7], arbres: [0.55, 0.8], sable: [0.4, 0.7], neige: [0.75, 0.95], glace: [0.04, 0.07], eau: [0.01, 0.03], ciel: [1, 1] };
// Genre, largeur, profondeur, hauteur (m), murs, sol, dessus (« ciel » si rien), part ouverte des côtés [avant, arrière, gauche, droite], place de l'oreille [depuis la gauche, depuis le fond, du sol], meublé (part du sol en plus).
const S = (kind, w, d, h, wall, floor, roof = 'ciel', open = [0, 0, 0, 0], ear = [0.5, 0.25, 1.6], full = 0.15) => ({ kind, w, d, h, wall, floor, roof, open, ear, full });
export const SPACES = {
  M001: { rue: S('cour', 34, 70, 14, 'brique', 'bitume', 'ciel', [0.7, 0.5, 0.15, 0.3]) },
  M002: { hall: S('hall', 36, 43, 9, 'platre', 'carrelage', 'platre', [0.1, 0, 0.05, 0]) },
  // Rotonde : sous la mezzanine, sur le toit du kiosque, puis à ciel ouvert quand la verrière a cédé.
  M003: { rotonde: S('hall', 62, 62, 17, 'platre', 'carrelage', 'verre', [0.2, 0.2, 0.2, 0.2], [0.5, 0.35, 1.6], 0.3), kiosque: S('hall', 62, 62, 17, 'platre', 'carrelage', 'verre', [0.2, 0.2, 0.2, 0.2], [0.5, 0.42, 6.2], 0.3), verriere: S('cour', 62, 62, 17, 'platre', 'carrelage', 'ciel', [0.2, 0.2, 0.2, 0.2], [0.5, 0.4, 3], 0.3) },
  M004: { place: S('cour', 60, 55, 14, 'brique', 'bitume', 'ciel', [0.35, 0.3, 0.3, 0.3]), ouest: S('cour', 16, 55, 13, 'brique', 'bitume', 'ciel', [0.8, 0.2, 0.3, 0]), est: S('cour', 16, 55, 13, 'brique', 'bitume', 'ciel', [0.8, 0.2, 0, 0.3]) },
  M005: { nord: S('cour', 64, 42, 16, 'beton', 'beton', 'ciel', [0.12, 0, 0, 0], [0.5, 0.05, 1.6]), sud: S('cour', 64, 20, 16, 'beton', 'beton', 'ciel', [0, 0, 0.1, 0.1], [0.5, 0.3, 1.6]) },
  M006: { tarmac: S('dehors', 140, 160, 20, 'metal', 'beton', 'ciel', [1, 0.1, 0.7, 0.8], [0.5, 0.08, 1.6]), hangar: S('cour', 60, 90, 18, 'metal', 'beton', 'ciel', [0.8, 0.2, 0.2, 1], [0.25, 0.2, 1.6]) },
  // Le convoi roule : c'est le paysage qui change de forme.
  M007: { tunnel: S('tunnel', 19, 150, 7.5, 'pierre', 'metal', 'pierre', [1, 1, 0, 0], [0.5, 0.5, 2.6], 0.6), forest: S('dehors', 60, 90, 12, 'arbres', 'terre', 'ciel', [0.4, 0.4, 0.2, 0.2]), viaduct: S('dehors', 200, 200, 40, 'pierre', 'metal', 'ciel', [1, 1, 0.9, 0.9], [0.5, 0.5, 20]), town: S('cour', 32, 90, 11, 'brique', 'terre', 'ciel', [0.9, 0.9, 0.35, 0.35]) },
  M008: { nef: S('hall', 45, 50, 11, 'carrelage', 'pierre', 'carrelage', [0, 0.1, 0.12, 0.12], [0.5, 0.16, 1.6]), voies: S('tunnel', 60, 11, 5.4, 'brique', 'terre', 'beton', [0.6, 0, 1, 1], [0.5, 0.4, 1.6]) },
  M009: { collecteur: S('tunnel', 35, 52, 12, 'brique', 'eau', 'brique', [0.2, 0.05, 0.05, 0.05], [0.5, 0.13, 1.6], 0.05) },
  M010: { cour: S('cour', 44, 60, 18, 'metal', 'beton', 'ciel', [0.4, 0.3, 0.3, 0.3], [0.5, 0.2, 1.6], 0.5), passerelle: S('dehors', 60, 80, 22, 'metal', 'beton', 'ciel', [0.6, 0.6, 0.6, 0.6], [0.5, 0.3, 6.8], 0.5), colonnes: S('cour', 18, 40, 20, 'metal', 'beton', 'ciel', [0.4, 0.4, 0.1, 0.2], [0.6, 0.5, 1.6], 0.5) },
  // Enceinte éventrée : les deux tiers du dôme tiennent encore.
  M011: { enceinte: S('hall', 88, 88, 28, 'beton', 'metal', 'beton', [0.35, 0.05, 0.1, 0.1], [0.5, 0.42, 1.6], 1.1) },
  M012: { hall: S('hall', 40, 32, 8, 'verre', 'carrelage', 'platre', [0, 0, 0, 0], [0.5, 0.25, 1.6], 0.3), ouest: S('tunnel', 7, 22, 5, 'verre', 'carrelage', 'metal', [0, 0, 0, 0.6], [0.5, 0.4, 1.6], 0.3), est: S('tunnel', 7, 22, 5, 'verre', 'carrelage', 'metal', [0, 0, 0.6, 0], [0.5, 0.4, 1.6], 0.3) },
  M013: { cour: S('cour', 50, 60, 15, 'metal', 'beton', 'ciel', [0.2, 0.05, 0.15, 0.15], [0.5, 0.17, 1.6]), chemin: S('dehors', 70, 80, 20, 'metal', 'beton', 'ciel', [0.6, 0.5, 0.5, 0.5], [0.5, 0.17, 6.2]) },
  M014: { jetee: S('dehors', 70, 110, 14, 'metal', 'eau', 'ciel', [0.7, 0.8, 0.5, 0.5], [0.5, 0.2, 1.6]) },
  M015: { rue: S('cour', 24, 50, 8, 'bois', 'pierre', 'ciel', [0.4, 0.4, 0.3, 0.3], [0.5, 0.25, 1.6], 0.4) },
  M016: { pinede: S('dehors', 50, 60, 12, 'arbres', 'terre', 'ciel', [0.25, 0.25, 0.2, 0.2], [0.5, 0.25, 3.9], 0.3) },
  M017: { cimetiere: S('dehors', 74, 74, 13, 'pierre', 'herbe', 'ciel', [0.45, 0.45, 0.45, 0.45], [0.5, 0.36, 1.6]) },
  M018: { lac: S('dehors', 160, 160, 12, 'neige', 'neige', 'ciel', [0.9, 0.9, 0.9, 0.9]) },
  M019: { dunes: S('dehors', 160, 160, 14, 'sable', 'sable', 'ciel', [0.9, 0.9, 0.9, 0.9]) },
  // Quatre secteurs : la ville, les profondeurs, les machines, le sauvage ; la tour au milieu, son anneau haut.
  M020: { tour: S('cour', 76, 76, 26, 'beton', 'beton', 'ciel', [0.4, 0.4, 0.4, 0.4], [0.5, 0.37, 1.6]), haut: S('dehors', 90, 90, 30, 'beton', 'beton', 'ciel', [0.6, 0.6, 0.6, 0.6], [0.5, 0.4, 6]), nord: S('cour', 40, 34, 24, 'brique', 'bitume', 'ciel', [0.4, 0.2, 0.15, 0.15]), est: S('tunnel', 30, 30, 9, 'brique', 'eau', 'brique', [0.3, 0.5, 0.05, 0.05]), sud: S('cour', 44, 40, 20, 'metal', 'beton', 'ciel', [0.4, 0.3, 0.2, 0.2], [0.5, 0.3, 1.6], 0.5), ouest: S('dehors', 60, 60, 12, 'arbres', 'terre', 'ciel', [0.4, 0.3, 0.3, 0.3]) },
  ELY: { gare: S('hall', 28, 40, 9, 'brique', 'pierre', 'brique', [0.15, 0.15, 0, 0], [0.45, 0.4, 1.6], 1.2) },
};
// Où l'on se trouve, d'après la partie. Sans réponse, le premier espace de la carte.
const WHERE = {
  M003: g => (g.decor?.glass?.filter(v => v > 0).length < 2 ? 'verriere' : g.pilot.track === 1 ? 'kiosque' : 'rotonde'),
  M004: g => (g.pilot.x < -14 ? 'ouest' : g.pilot.x > 14 ? 'est' : 'place'), M005: g => (g.pilot.z > 7 ? 'sud' : 'nord'), M006: g => (g.pilot.x < -27 ? 'hangar' : 'tarmac'), M007: g => g.site?.region, M008: g => (g.pilot.z > 3 ? 'voies' : 'nef'),
  M010: g => (g.pilot.track === 1 ? 'passerelle' : g.pilot.track === 2 ? 'colonnes' : 'cour'), M012: g => (g.pilot.x < -12.5 ? 'ouest' : g.pilot.x > 12.5 ? 'est' : 'hall'), M013: g => (g.pilot.y > 2 ? 'chemin' : 'cour'),
  M020: g => { const { x, z, y = 0 } = g.pilot; return y > 2 ? 'haut' : Math.hypot(x, z) < 14 ? 'tour' : Math.abs(z) > Math.abs(x) ? (z < 0 ? 'nord' : 'sud') : x > 0 ? 'est' : 'ouest'; },
};
export const firstOf = map => Object.keys(SPACES[map] ?? SPACES.M001)[0];
export function spaceAt(map, game) { const own = SPACES[map], at = own && game?.pilot && WHERE[map]?.(game); return own?.[at] ? at : firstOf(map); }

// Grand Siège : la plaine vue d'en haut. Largeur et profondeur viennent de la fiche ; la forme de la hauteur dit combien les côtés sont ouverts. Une gare et un collecteur gardent leur voûte.
const LOFT = { viaduc: 0.45, toit: 0.6, rempart: 0.5, barrage: 0.25, navire: 0.75, crete: 0.8 };
function plain(map, kind) {
  const f = SHEETS[map] ?? SHEETS.M001, own = Object.values(SPACES[map] ?? SPACES.M001)[0], o = LOFT[kind] ?? 0.5, vault = own.roof !== 'ciel' && ['M008', 'M009'].includes(map);
  return S('plaine', f.width * 2, f.depth, f.height * 2, own.wall, own.floor, vault ? own.roof : 'ciel', [o, o, o, o], [0.5, 0, f.height + 1.6], 0.3);
}
// « M005 », « M005/sud » ou « M005@rempart » → la forme.
export function shapeOf(name) { const [head, kind] = String(name).split('@'), [map, id] = head.split('/'); if (kind) return plain(map, kind); const own = SPACES[map] ?? SPACES.M001; return own[id] ?? own[firstOf(map)]; }

// Forme → { time, pre, bright, echoes, wet, volume, reach }.
// time : formule d'Eyring sur les surfaces, avec ce que l'air mange des aigus. pre et echoes : aller-retour jusqu'à chaque paroi, vue de l'oreille. wet : distance à laquelle l'écho dépasse le son direct.
export function acoustics(shape) {
  const { w, d, h, wall, floor, roof, open, ear, full } = shape, V = w * d * h, faces = [[w * h, open[0]], [w * h, open[1]], [d * h, open[2]], [d * h, open[3]]], total = 2 * (w * d + w * h + d * h);
  const decay = i => { let A = w * d * (EATS[floor][i] + full * 0.3 + EATS[roof][i]); for (const [s, o] of faces) A += s * (o + (1 - o) * EATS[wall][i]); const mean = Math.min(0.97, A / total); return 0.161 * V / (-total * Math.log(1 - mean) + (i ? 0.022 : 0.003) * V); };
  const time = Math.max(0.35, Math.min(5, decay(0))), high = decay(1), reach = 0.057 * Math.sqrt(V / time);
  const x = ear[0] * w, z = ear[1] * d, walls = [[d - z, open[0]], [z, open[1]], [x, open[2]], [w - x, open[3]], ...(roof === 'ciel' ? [] : [[h - ear[2], 0]])].filter(([m, o]) => o < 0.85 && m > 3).map(([m]) => 2 * m / SPEED);
  // Couloir étroit : le son claque plusieurs fois d'un mur à l'autre.
  if (shape.kind === 'tunnel') { const side = 2 * Math.min(w, h) / SPEED; walls.push(side * 2, side * 3); }
  const list = [...new Set(walls.map(t => +t.toFixed(3)))].sort((a, b) => a - b).filter((t, i, all) => t < time * 0.95 && (!i || t - all[i - 1] > 0.004)), [pre = +Math.min(0.24, time * 0.4).toFixed(3), ...echoes] = list;
  return { time: +time.toFixed(2), pre, bright: Math.round(Math.max(1800, Math.min(8000, 1100 + 5200 * high / decay(0)))), echoes: echoes.slice(0, 4), wet: +Math.max(shape.kind === 'plaine' ? 0.18 : 0.1, Math.min(0.55, 3.2 / (reach + 2))).toFixed(3), volume: Math.round(V), reach: +reach.toFixed(1) };
}
// Même format que l'ancien réglage de carte : [durée, premier écho, éclat, échos, dosage].
const kept = new Map();
export function roomOf(name) { let r = kept.get(name); if (!r) { const a = acoustics(shapeOf(name)); kept.set(name, r = [a.time, a.pre, a.bright, a.echoes, a.wet]); } return r; }
