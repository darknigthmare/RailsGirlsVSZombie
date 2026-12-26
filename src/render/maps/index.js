// Décors. createMap(id, { scene, renderer, quality }) → { update(t, calm, dt, game), reflect(camera, hidden), dispose(), sky?, view? }.
// Un décor n'ajoute rien à la scène hors de son groupe racine : dispose() doit tout reprendre. Une carte sans fichier de décor prend celui de M001.
//
// sky : le ciel et la lumière de la carte, lus par src/game/atmosphere.js. Tout est facultatif ; les valeurs entre crochets sont celles par défaut.
//   hours      [[jour, palette], ...] entre lesquelles le ciel avance. Une palette est un nom de SKIES (sky.js : dusk, blue, deep, dawn, noon, grey, storm, moon,
//              polar, desert, ember) ou un objet { sun, sunColor, zenith, horizon, night }. [crépuscule du jour 1, nuit, aube du jour 10]
//   sun        direction imposée de l'astre, [x, y, z]. Gardez z négatif : la lumière vient de derrière la horde.
//   sunColor, light [1]        couleur imposée et force de la lumière à ombres ; dans une pièce, c'est la verrière ou les fenêtres.
//   fill [1], fillColor, ambient [1], env [1]   lumière d'appoint, ambiante, reflets du ciel.
//   fog [1], fogTop [16], fogColor, fogMix [1], fogSun [1]   densité relative, hauteur en mètres, couleur imposée et sa part, halo du soleil dans la brume.
//   clouds     { cover, low, veil } ajoutés à la météo. stars [1], moon (false : pas de lune), city [1] halo de la ville et cityColor, genesis [1], aurora [0].
//   wind [1], frontFrom [[0, -1]] direction d'où arrivent les murs de pluie, de neige et de sable, rays [1], dust [0] poussière permanente.
//   indoor     true : la météo reste dehors. Sans shelter, toute la carte est à l'abri. Le ciel se voit encore par les fenêtres et les verrières.
//   room       { up, side, close [1] } : couleurs linéaires de la lumière d'une pièce, à la place du ciel. close 1 : aucun ciel visible ; 0,5 : à moitié.
//   shelter    trois rectangles au plus [x0, z0, x1, z1, hauteur] sous lesquels rien ne tombe ni ne se dépose. Le tableau peut changer en cours de partie.
//   eaves      bords de toit qui gouttent sous la pluie : [[x0, z0, x1, z1, hauteur], ...], huit au plus avec ceux des abris.
//   floor      couleur du sol renvoyée par les reflets. ground [0] hauteur du sol principal. shadow [26] demi-largeur couverte par les ombres. flash [1] force des éclairs.
//   look       étalonnage : { shadow: [r, g, b], light: [r, g, b], sat, exposure }.
// Le module stage/ ajoute à chaque décor l'indice de la carte, la trace des jours, l'arène du boss et l'objet du mode.
// view : cadrages de la carte dans le repère de la plateforme, { shop: { pos, look }, title: { pos, look } }, si l'orbite par défaut traverse un mur.
import { World } from '../world.js';
import { attach } from './stage/index.js';

// ctx.scale 'grand' : le même lieu en Grand Siège (./grand/). Une carte sans décor grand prend le décor commun de sa famille.
const files = import.meta.glob('./M0*.js'), grand = import.meta.glob('./grand/*.js');
export async function createMap(id, ctx) {
  if (ctx.scale === 'grand') { const own = grand[`./grand/${id}.js`] ?? grand['./grand/common.js']; return new (await own()).default(ctx, id); }
  const load = files[`./${id}.js`]; return attach(load ? new (await load()).default(ctx) : new World(ctx.scene, ctx.renderer, ctx.quality), id);
}
