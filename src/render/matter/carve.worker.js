// Sculpture en arrière-plan : le jeu continue de tourner pendant qu'un corps se construit.
import { carve } from './carve.js';
self.onmessage = ({ data: { id, parts, bones, opts } }) => {
  try { const r = carve(parts, bones, opts); self.postMessage({ id, r }, Object.values(r).map(a => a.buffer)); } catch (e) { self.postMessage({ id, error: String(e?.stack ?? e) }); }
};
