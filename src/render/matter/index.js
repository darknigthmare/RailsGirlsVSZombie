// Matières et finesse des modèles : tout ce dont une équipe a besoin s'importe d'ici.
//
// DÉMARRAGE   matterInit(renderer, qualité 0 à 3) avant la première image ; matterUpdate(temps) une fois par image. Sans eux tout marche quand même, en qualité 1.
//
// MATIÈRES    matter('painted', { color: 0x59604e, blood: [0.4, 0] })   catalogue et retouches : surface.js. Résultat partagé : ne pas le dispose(), sauf own: true.
//             blend(['infectedSkin', 'cotton', 'leather', 'steel'])     jusqu'à quatre matières sur un maillage, un seul appel de dessin (kind: 1 à 3 sur les pièces de carve, ou kind() sur une géométrie).
//             eye({ iris, radius, sick, lit })   tubeNeon(couleur)   tune(m, { rough: 0.2 })   matterGore(0 à 3)
//             La couleur des sommets multiplie celle de la matière quand vertexColors est vrai : une matière en 0xffffff prend celle du corps sculpté.
//
// SCULPTURE   sculpt(pièces, os, { cell, noise, soft, sharp, ao, curve }) → géométrie ; sculptLods(...) → trois niveaux ; await sculptAsync(...) → la même dans un Worker.
//             Pièces : voir carve.js (cut, paint, fold, ripple, rough, box, fine, kind). Raccourcis : cap, ball, slab, muscle, dig, crease, bulge, folds, grain, paintOn.
//             Passer la définition d'os de rig() plutôt que la liste des noms garde le volume des coudes, des genoux et des épaules.
//             carve() rend les tableaux bruts pos, normal, color, mat, blend, wear, joint, si, sw, index ; toGeometry() en fait :
//               aMat   vec4  [lueur, tissu, dureté, brillant]      aBlend vec3  part des matières 1 à 3 de blend()
//               aWear  vec3  [courbure -1 creux à 1 arête, occlusion 0 à 1, force d'articulation]      aJoint vec3  centre de l'articulation
//             Une géométrie sans ces attributs reste valable : ils valent zéro. fuse([a, b]) réunit plusieurs tableaux bruts.
//             Matière écrite ailleurs : keepVolume(shader) dans onBeforeCompile donne la correction des articulations (skinning).
//
// FORMES      hard.js : bevelBox, bevelRod, lathe, sweep, tube, plate, panel, bolts, rivets, weld, grille, cable, bentSheet, brokenGlass, brokenConcrete, drape, scatter.
//             Toutes portent aWear : une matière « painted » ou « steel » y montre ses arêtes nues. bakeWear(géométrie) l'ajoute à n'importe quelle autre.
//
//             cast.js : hull(sections) coule un corps d'une seule pièce, du rond (square 2) au presque carré (square 8) ; blade(contour) lame affûtée ; verge(ligne) bas-côté, avec matter(nom, { fade: true }).
//             Toutes les faces portent leurs mètres (uv en mètres) : un motif ne s'étire jamais. matter(nom, { uv: true }) s'en sert ; par défaut la matière est projetée, en mètres aussi.
//
// NATURE      nature.js : tuft, fern, bush, ivy, litter, boulder ; foliage(couleur, { sway }) ; sow(géométrie, matière, nombre, placer). Vent partagé : G.uWind.
//
// MARQUES     stamp('bullet', point, normale, { size, color, dir, keep }) → identifiant ; remove(id) ; wipe(keep). Sortes : STAMPS. Rien en Basse. Sur les matières du monde seulement.
export { sculpt, sculptAsync, sculptLods, closeSculptors, carve, carveLods, fuse, toGeometry, rig, rgb } from '../sculpt.js';
export { matter, blend, describe, tune, eye, tubeNeon, matterGore, releaseMatters, matterCount, MATTERS, MATTER_NAMES } from './surface.js';
export { stamp, remove, wipe, STAMPS } from './decals.js';
export { keepVolume } from './shade.js';
export { PATTERNS, MARKS } from './patterns.js';
export * from './parts.js';
export * from './hard.js';
export * from './cast.js';
export * from './nature.js';
import { bakery, bakePending, bakeryQuality, releaseBakery, layerOf } from './bake.js';
import { flush, wipe } from './decals.js';
import { releaseMatters } from './surface.js';
export { bakery, layerOf };

export function matterInit(renderer, quality = 1) { bakeryQuality(quality); bakery.renderer = renderer; for (const n of ['grime', 'grain', 'scratch', 'drops']) if (quality > 0 || n === 'grime') layerOf(n); bakePending(renderer); return bakery; }
export const matterUpdate = time => { bakePending(); flush(time); };
export function matterDispose() { wipe(); releaseMatters(); releaseBakery(); bakery.renderer = null; }
