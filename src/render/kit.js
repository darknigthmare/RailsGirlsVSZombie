import * as T from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

export function seeded(seed) { return () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }; }

// Assemble des pièces par matériau : beaucoup de détails, peu d'appels de rendu.
export class Kit {
  constructor() { this.sets = new Map(); this.solids = new Map(); }
  add(geometry, material, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) {
    const g = geometry.index ? geometry.toNonIndexed() : geometry.clone();
    for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k);
    if (!g.attributes.uv) g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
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
    return this.add(b > 0.004 ? new RoundedBoxGeometry(w, h, d, 1, b) : new T.BoxGeometry(w, h, d), m, x, y, z, rx, ry, rz);
  }
  rod(m, r, l, x, y, z, rx = 0, ry = 0, rz = 0, r2 = r, seg = 12) { return this.add(new T.CylinderGeometry(r2, r, l, seg), m, x, y, z, rx, ry, rz); }
  tube(m, points, r = 0.02, seg = 24) { return this.add(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p => new T.Vector3(...p))), seg, r, 6), m); }
  build(group = new T.Group(), { cast = true, receive = true } = {}) {
    for (const [m, list] of this.sets) {
      const mesh = new T.Mesh(mergeGeometries(list), m);
      const lit = !m.isMeshBasicMaterial; mesh.castShadow = cast && lit; mesh.receiveShadow = receive && lit;
      if (this.solids.has(m)) mesh.userData.occluders = this.solids.get(m);
      group.add(mesh);
    }
    return group;
  }
}
