// Décalcomanies du monde : impacts, fissures, sang, coulures, affiches, traces de pas. Aucun maillage, aucun appel de dessin en plus :
// chaque matière du monde (pbr et matter, space: 'world') lit une petite grille et les pose dans sa propre couleur, sa rugosité et son relief.
import * as T from 'three';
import { bakery, markOf } from './bake.js';

const MAX = 255, CELL = 2, N = 64, W = 5, data = new Float32Array(W * (MAX + 1) * 4), grid = new Uint8Array(N * 2 * N * 4);
const tex = new T.DataTexture(data, W, MAX + 1, T.RGBAFormat, T.FloatType), map = new T.DataTexture(grid, N * 2, N, T.RGBAIntegerFormat, T.UnsignedByteType); map.internalFormat = 'RGBA8UI'; map.unpackAlignment = 4; tex.needsUpdate = map.needsUpdate = true; // sans ce premier envoi, l'échantillonneur entier n'a pas de texture valable et rien ne se dessine
export const MARK = { tDec: { value: tex }, tDecGrid: { value: map }, uDecOn: { value: 0 } };
// mode : 0 couleur simple, 1 affiche (encre sur papier), 2 sang (suit le gore, sèche), 3 tôle (garde la peinture, met le métal à nu). relief en mètres.
export const STAMPS = {
  bullet: { mode: 0, color: [0.2, 0.19, 0.18], rough: 0.92, relief: 0.03, size: 0.09 }, dent: { mode: 3, color: [0.4, 0.4, 0.4], rough: 0.4, relief: 0.02, size: 0.07 }, crack: { mode: 0, color: [0.09, 0.085, 0.08], rough: 0.95, relief: 0.03, size: 0.6 },
  scorch: { mode: 0, color: [0.035, 0.032, 0.03], rough: 0.96, relief: 0, size: 1.2 }, splat: { mode: 2, color: [0.15, 0.005, 0.004], rough: 0.15, relief: 0.006, size: 0.5 }, drip: { mode: 2, color: [0.14, 0.005, 0.004], rough: 0.15, relief: 0.005, size: 0.4 },
  foot: { mode: 0, color: [0.05, 0.04, 0.032], rough: 0.7, relief: 0.004, size: 0.16 }, poster: { mode: 1, color: [0.35, 0.05, 0.06], rough: 0.85, relief: 0.004, size: 0.5 }, grit: { mode: 0, color: [0.1, 0.085, 0.07], rough: 0.95, relief: 0.004, size: 1 }, tyre: { mode: 0, color: [0.06, 0.06, 0.06], rough: 0.8, relief: 0, size: 1 }
};
const BUDGET = [0, 96, 180, 255], list = new Array(MAX + 1).fill(null), age = []; let dirty = false, now = 0;

const up = new T.Vector3(), nrm = new T.Vector3(), right = new T.Vector3(), other = new T.Vector3();
// Pose une marque. at : point touché ; normal : normale de la surface ; opts : { size (demi-largeur, m), tall (rapport hauteur/largeur), spin, color, opacity, keep, variant, relief, dir }.
// dir oriente le haut de la marque (affiches, coulures : vertical par défaut ; éclaboussures : sens du tir). keep : fait partie du décor, jamais recyclée. Rend un identifiant, ou 0.
export function stamp(kind, at, normal, { size, tall = 1, spin, color, opacity = 1, keep = false, variant, relief, dir, depth } = {}) {
  const s = STAMPS[kind]; if (!s) throw new Error(`décalcomanie inconnue : ${kind}`); const max = BUDGET[bakery.quality]; if (!max) return 0;
  let id = 0; if (age.length < max) for (let i = 1; i <= MAX && !id; i++) if (!list[i]) id = i; if (!id) { const k = age.findIndex(i => !list[i].keep); if (k < 0) return 0; id = age[k]; remove(id); }
  nrm.set(normal.x, normal.y, normal.z).normalize(); up.set(...(dir ? [dir.x, dir.y, dir.z] : Math.abs(nrm.y) > 0.8 ? [0, 0, 1] : [0, 1, 0])); up.addScaledVector(nrm, -up.dot(nrm)); if (up.lengthSq() < 1e-4) up.set(1, 0, 0).addScaledVector(nrm, -nrm.x); up.normalize(); right.crossVectors(up, nrm);
  const a = spin ?? (dir || ['poster', 'drip', 'foot', 'tyre'].includes(kind) ? 0 : (id * 2.399) % 6.283), c = Math.cos(a), n = Math.sin(a); other.copy(right).multiplyScalar(c).addScaledVector(up, n); up.multiplyScalar(c).addScaledVector(right, -n); right.copy(other);
  const w = size ?? s.size, h = w * tall, col = color ? new T.Color(color) : null, o = id * W * 4;
  data.set([at.x, at.y, at.z, depth ?? Math.max(0.06, Math.min(w, h) * 0.45), right.x / w, right.y / w, right.z / w, 0, up.x / h, up.y / h, up.z / h, relief ?? s.relief, markOf(kind) * 2 + (variant ?? id % 2), opacity, s.rough, s.mode, ...(col ? [col.r, col.g, col.b] : s.color), now], o);
  list[id] = { x: at.x, z: at.z, r: Math.max(w, h), keep }; age.push(id); dirty = true; return id;
}
export function remove(id) { if (!list[id]) return; list[id] = null; age.splice(age.indexOf(id), 1); data.fill(0, id * W * 4, (id + 1) * W * 4); dirty = true; }
// Efface tout, ou seulement ce que la partie a ajouté (keep = true garde les affiches du décor).
export function wipe(keep = false) { for (let i = 1; i <= MAX; i++) if (list[i] && !(keep && list[i].keep)) remove(i); flush(); }
export const count = () => age.length;
// À appeler une fois par image (matterUpdate le fait) : renvoie la grille à la carte seulement si quelque chose a changé.
export function flush(time = now) {
  now = time; if (!dirty) return; dirty = false; grid.fill(0); const fill = new Uint8Array(N * N), slots = bakery.quality > 1 ? 8 : 4;
  for (let k = age.length - 1; k >= 0; k--) { // les plus récentes d'abord : ce sont elles qui restent quand une case est pleine
    const id = age[k], d = list[id], x0 = Math.floor((d.x - d.r) / CELL), x1 = Math.floor((d.x + d.r) / CELL), z0 = Math.floor((d.z - d.r) / CELL), z1 = Math.floor((d.z + d.r) / CELL);
    for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) { const X = ((x % N) + N) % N, Z = ((z % N) + N) % N, c = X + Z * N, f = fill[c]; if (f >= slots) continue; fill[c] = f + 1; grid[((f >> 2) * N + X + Z * N * 2) * 4 + (f & 3)] = id; }
  }
  // Dans une case, la plus ancienne se dessine en premier.
  for (let c = 0; c < N * N; c++) if (fill[c] > 1) { const X = c % N, Z = c / N | 0, at = f => ((f >> 2) * N + X + Z * N * 2) * 4 + (f & 3), v = []; for (let f = 0; f < fill[c]; f++) v.push(grid[at(f)]); v.reverse().forEach((id, f) => { grid[at(f)] = id; }); }
  tex.needsUpdate = map.needsUpdate = true; MARK.uDecOn.value = age.length ? 1 : 0;
}
