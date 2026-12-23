// Sculpteur : relie la sculpture pure (matter/carve.js) à three.js. Format des pièces et options : voir matter/carve.js.
import * as T from 'three';
import { carve, carveLods, fuse, rgb } from './matter/carve.js';
export { carve, carveLods, fuse, rgb };

const NAMES = { pos: ['position', 3], normal: ['normal', 3], color: ['color', 3], mat: ['aMat', 4], blend: ['aBlend', 3], wear: ['aWear', 3], joint: ['aJoint', 3], si: ['skinIndex', 4], sw: ['skinWeight', 4] };
export function toGeometry(r) {
  const g = new T.BufferGeometry(), n = r.pos.length / 3;
  for (const [k, [name, size]] of Object.entries(NAMES)) if (r[k]) g.setAttribute(name, new T.BufferAttribute(ArrayBuffer.isView(r[k]) ? r[k] : new Float32Array(r[k]), size));
  g.setIndex(new T.BufferAttribute(ArrayBuffer.isView(r.index) ? r.index : n > 65535 ? new Uint32Array(r.index) : new Uint16Array(r.index), 1)); return g;
}
export const sculpt = (parts, bones, opts) => toGeometry(carve(parts, bones, opts));
// Trois géométries, de la plus fine à la plus légère.
export const sculptLods = (parts, bones, opts, lods) => carveLods(parts, bones, opts, lods).map(toGeometry);

// Même résultat que sculpt(), calculé dans un Web Worker. Sans Worker (tests Node), le calcul se fait sur place.
const team = [], wait = new Map(); let turn = 0, ticket = 0;
export function sculptAsync(parts, bones, opts = {}) {
  if (typeof Worker === 'undefined' || typeof opts.noise === 'function') return Promise.resolve(sculpt(parts, bones, opts)); // une fonction ne se transmet pas : préférer noise: { amp, freq }
  if (!team.length) for (let i = Math.max(1, Math.min(3, (navigator.hardwareConcurrency ?? 2) - 1)); i--;) {
    const w = new Worker(new URL('./matter/carve.worker.js', import.meta.url), { type: 'module' }); team.push(w);
    w.onmessage = ({ data }) => { const p = wait.get(data.id); wait.delete(data.id); if (!p) return; if (data.error) p.no(new Error(data.error)); else p.yes(toGeometry(data.r)); };
    w.onerror = () => { for (const [id, p] of wait) if (p.w === w) { wait.delete(id); p.yes(sculpt(p.parts, p.bones, p.opts)); } };
  }
  const id = ++ticket, w = team[turn++ % team.length]; return new Promise((yes, no) => { wait.set(id, { yes, no, w, parts, bones, opts }); w.postMessage({ id, parts, bones, opts }); });
}
export function closeSculptors() { for (const w of team) w.terminate(); team.length = 0; for (const p of wait.values()) p.no(new Error('sculpteurs arrêtés')); wait.clear(); }

// Construit la hiérarchie d'os à partir de { nom: [parent, x, y, z] } en repère du modèle.
export function rig(def) {
  const bones = {}, names = Object.keys(def);
  for (const name of names) {
    const [parent, x, y, z] = def[name], b = bones[name] = new T.Bone();
    b.name = name;
    const p = parent ? def[parent] : [null, 0, 0, 0];
    b.position.set(x - p[1], y - p[2], z - p[3]);
    if (parent) bones[parent].add(b);
  }
  return { bones, names, root: bones[names[0]], list: names.map(n => bones[n]) };
}
