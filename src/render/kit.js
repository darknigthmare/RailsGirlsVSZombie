import * as T from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { bevelBox, bevelRod, bakeOcclusion } from './matter/hard.js';
import { bakery } from './matter/bake.js';

export function seeded(seed) { return () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }; }

// Chaque face porte ses propres mètres : uv = (distance au centre de la face, demi-largeur + 1000 × graine de l'immeuble). Une façade y range un nombre entier de fenêtres.
function metres(g, x, z) {
  g.computeBoundingBox(); const b = g.boundingBox, cx = (b.min.x + b.max.x) / 2, cz = (b.min.z + b.max.z) / 2, hx = (b.max.x - b.min.x) / 2, hz = (b.max.z - b.min.z) / 2, p = g.attributes.position, n = g.attributes.normal, uv = new Float32Array(p.count * 2), seed = 1 + Math.abs(Math.round(x * 7.3 + z * 3.1)) % 97;
  for (let i = 0; i < p.count; i++) { const side = Math.abs(n.getX(i)) > 0.5; uv[i * 2] = side ? (p.getZ(i) - cz) * Math.sign(n.getX(i)) : (p.getX(i) - cx) * -Math.sign(n.getZ(i)); uv[i * 2 + 1] = (side ? hz : hx) + seed * 1000; } g.setAttribute('uv', new T.BufferAttribute(uv, 2));
}
// Assemble des pièces par matériau : beaucoup de détails, peu d'appels de rendu.
export class Kit {
  constructor() { this.sets = new Map(); this.solids = new Map(); }
  add(geometry, material, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) {
    const g = geometry.index ? geometry.toNonIndexed() : geometry.clone();
    for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv', 'aWear'].includes(k)) g.deleteAttribute(k);
    if (!g.attributes.uv) g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
    if (!g.attributes.aWear) g.setAttribute('aWear', new T.BufferAttribute(new Float32Array(g.attributes.position.count * 3), 3));
    if (material.userData?.metres) metres(g, x, z);
    g.applyMatrix4(new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), new T.Vector3(sx, sy, sz)));
    this.solid(geometry, material, x, y, z, rx, ry, rz, sx, sy, sz);
    if (!this.sets.has(material)) this.sets.set(material, []);
    this.sets.get(material).push(g);
    return this;
  }
  // Boîtes pleines de plus de 4 m sur deux côtés : elles servent de volumes qui cachent (voir stream/occlusion.js).
  solid({ parameters: p, type }, m, x, y, z, rx, ry, rz, sx, sy, sz) {
    if (!/BoxGeometry/.test(type) || !p?.width || m.transparent || m.alphaTest || m.wireframe) return; const s = [p.width * sx, p.height * sy, p.depth * sz].map(Math.abs); if ([...s].sort((a, b) => b - a)[1] < 4) return;
    if (!this.solids.has(m)) this.solids.set(m, []); this.solids.get(m).push({ matrix: new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), new T.Vector3(1, 1, 1)), size: s });
  }
  box(m, w, h, d, x, y, z, rx, ry, rz, bevel = 0.02) {
    const b = Math.min(bevel, w / 3, h / 3, d / 3);
    if (b > 0.004 && bakery.quality > 0) return this.add(bevelBox(w, h, d, b), m, x, y, z, rx, ry, rz); // arêtes usées et vraies faces planes, avec moins de triangles
    return this.add(b > 0.004 ? new RoundedBoxGeometry(w, h, d, 1, b) : new T.BoxGeometry(w, h, d), m, x, y, z, rx, ry, rz);
  }
  rod(m, r, l, x, y, z, rx = 0, ry = 0, rz = 0, r2 = r, seg = 12) { return this.add(bakery.quality > 0 && Math.min(r, r2, l) > 0.035 ? bevelRod(r, l, { r2, seg }) : new T.CylinderGeometry(r2, r, l, seg), m, x, y, z, rx, ry, rz); }
  tube(m, points, r = 0.02, seg = 24) { return this.add(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p => new T.Vector3(...p))), seg, r, 6), m); }
  // ao : portée en mètres de l'ombre que les pièces se font entre elles, cuite dans les sommets (machines, meubles). 0 : aucune.
  build(group = new T.Group(), { cast = true, receive = true, ao = 0 } = {}) {
    if (ao && bakery.quality > 0) bakeOcclusion([...this.sets.values()].flat(), { reach: ao });
    for (const [m, list] of this.sets) {
      const mesh = new T.Mesh(mergeGeometries(list), m);
      const lit = !m.isMeshBasicMaterial; mesh.castShadow = cast && lit; mesh.receiveShadow = receive && lit;
      if (this.solids.has(m)) mesh.userData.occluders = this.solids.get(m);
      group.add(mesh);
    }
    return group;
  }
}
