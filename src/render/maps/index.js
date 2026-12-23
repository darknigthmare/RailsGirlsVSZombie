// Décors. createMap(id, { scene, renderer, quality }) → { update(t, calm, dt, game), reflect(camera, hidden), dispose(), sky?, view? }.
// Un décor n'ajoute rien à la scène hors de son groupe racine : dispose() doit tout reprendre.
import { World } from '../world.js';

const BUILDERS = {};
export async function createMap(id, ctx) { return BUILDERS[id] ? new (await BUILDERS[id]())(ctx) : new World(ctx.scene, ctx.renderer, ctx.quality); }
