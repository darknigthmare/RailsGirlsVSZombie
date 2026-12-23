// Décors. createMap(id, { scene, renderer, quality }) → { update(t, calm, dt, game), reflect(camera, hidden), dispose(), sky?, view? }.
// Un décor n'ajoute rien à la scène hors de son groupe racine : dispose() doit tout reprendre. Une carte sans fichier de décor prend celui de M001.
import { World } from '../world.js';

const files = import.meta.glob('./M0*.js');
export async function createMap(id, ctx) { const load = files[`./${id}.js`]; return load ? new (await load()).default(ctx) : new World(ctx.scene, ctx.renderer, ctx.quality); }
