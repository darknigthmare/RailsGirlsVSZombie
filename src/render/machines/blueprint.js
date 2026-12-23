// Plan d'une machine : pièces fixes et pièces mobiles, fusionnées par matière. Un plan se construit une fois ; chaque exemplaire partage ses géométries.
import { edgeField } from './edges.js';
import * as T from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { Kit } from '../kit.js';
import { material } from './mats.js';
import { blade, castRows, hose, hull } from './cast.js';

const R = Math.PI / 2, v2 = p => new T.Vector2(p[0], p[1]);
export class Pieces extends Kit {
  // Cylindre couché le long de z. r = rayon à l'avant (−z), r2 = à l'arrière.
  bar(m, r, l, z, { x = 0, y = 0.04, r2 = r, seg = 18, open = false } = {}) { return this.add(new T.CylinderGeometry(r2, r, l, seg, 1, open), m, x, y, z, R); }
  ring(m, R0, r, z, { x = 0, y = 0.04, seg = 28, rx = 0, ry = 0, arc = Math.PI * 2, rz = 0 } = {}) { return this.add(new T.TorusGeometry(R0, r, 8, seg, arc), m, x, y, z, rx, ry, rz); }
  ball(m, r, x, y, z, sx = 1, sy = sx, sz = sx, seg = 18) { return this.add(new T.SphereGeometry(r, seg, Math.ceil(seg * 0.65)), m, x, y, z, 0, 0, 0, sx, sy, sz); }
  // Profil tourné autour de z : [[rayon, z], …], z croissant.
  turn(m, profile, { x = 0, y = 0.04, seg = 28 } = {}) { return this.add(new T.LatheGeometry(profile.map(v2), seg), m, x, y, 0, R); }
  // Silhouette de côté [[z, y], …] épaissie sur w : crosses, carters, ailerons.
  slab(m, points, w, x = 0, { bevel = 0.012, ry = 0, rz = 0, y = 0, z = 0, holes = [] } = {}) {
    const s = new T.Shape(points.map(v2)); for (const h of holes) s.holes.push(new T.Path(h.map(v2))); const b = Math.min(bevel, w / 3);
    const g = new T.ExtrudeGeometry(s, { depth: w - 2 * b, bevelEnabled: b > 0.002, bevelSize: b * 0.8, bevelThickness: b, bevelSegments: 1, curveSegments: 6 }); g.translate(0, 0, -(w - 2 * b) / 2); g.rotateY(-R); return this.add(g, m, x, y, z, 0, ry, rz);
  }
  // Silhouette de face [[x, y], …] épaissie sur d le long de z.
  plate(m, points, d, z, { x = 0, y = 0, rx = 0, ry = 0, rz = 0, bevel = 0.012, holes = [], scale = 1 } = {}) {
    const s = new T.Shape(points.map(v2)); for (const h of holes) s.holes.push(new T.Path(h.map(v2))); const b = Math.min(bevel, d / 3);
    const g = new T.ExtrudeGeometry(s, { depth: d - 2 * b, bevelEnabled: b > 0.002, bevelSize: b * 0.8, bevelThickness: b, bevelSegments: 1, curveSegments: 6 }); g.translate(0, 0, -(d - 2 * b) / 2); return this.add(g, m, x, y, z, rx, ry, rz, scale);
  }
  cone(m, r, l, x, y, z, rx = 0, ry = 0, rz = 0, seg = 10) { return this.add(new T.ConeGeometry(r, l, seg), m, x, y, z, rx, ry, rz); }
  bolts(m, list, r = 0.012) { for (const [x, y, z] of list) this.ball(m, r, x, y, z, 1, 1, 1, 6); return this; }
}
export const around = (n, r, f, from = 0) => { for (let i = 0; i < n; i++) { const a = from + i * Math.PI * 2 / n; f(Math.cos(a) * r, Math.sin(a) * r, a, i); } };
export const circle = (r, n = 24, x = 0, y = 0) => Array.from({ length: n }, (_, i) => [x + Math.cos(i / n * 6.2832) * r, y + Math.sin(i / n * 6.2832) * r]);

export class Blueprint extends Pieces {
  constructor() { super(); this.moving = []; this.muzzles = [[0, 0.04, -1.8]]; this.eject = null; this.lights = []; }
  // Pièce mobile. type : voir move() ci-dessous. at = pivot ; les pièces se posent dans son repère.
  part(type, more = {}) { const k = new Pieces(); this.moving.push({ type, at: [0, 0, 0], axis: 'z', amount: 0.08, rate: 1, index: 0, ...more, k }); return k; }
  // Avec cast, les gros volumes sont coulés d'une pièce et les tôles minces affûtées ; slabs garde leurs flancs pour finish().
  note(m, points, w, x, turned) { (this.slabs ??= []).push({ m, points, w, x, turned }); }
  slab(m, points, w, x = 0, o = {}) {
    const plain = !o.holes?.length && !m.startsWith('g:'); this.note(m, points.map(p => [p[0] + (o.z ?? 0), p[1] + (o.y ?? 0)]), w, x, !!(o.ry || o.rz || !plain)); if (!this.cast || !plain) return super.slab(m, points, w, x, o);
    if (w < 0.05) return this.add(blade(points, w), m, x, o.y ?? 0, o.z ?? 0, 0, o.ry ?? 0, o.rz ?? 0);
    const rows = castRows(points, w); return rows ? this.add(hull(rows, { square: 5 }), m, x, o.y ?? 0, o.z ?? 0, 0, o.ry ?? 0, o.rz ?? 0) : super.slab(m, points, w, x, { ...o, bevel: Math.max(o.bevel ?? 0.012, w * 0.14) });
  }
  box(m, w, h, l, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, ...more) {
    if (w < 0.1 || h < 0.09 || l < 0.16) return super.box(m, w, h, l, x, y, z, rx, ry, rz, ...more); const at = [[-l / 2, -h / 2], [l / 2, -h / 2], [l / 2, h / 2], [-l / 2, h / 2]];
    if (l >= 0.22 && w >= 0.12 && h >= 0.12) this.note(m, at.map(p => [p[0] + z, p[1] + y]), w, x, !!(rx || ry || rz));
    if (this.cast === 'big') { if (rx || ry || rz || Math.min(w, h, l) < 0.24 || w > h * 3) return super.box(m, w, h, l, x, y, z, rx, ry, rz, ...more); const rows = castRows(at, w, { taper: 0.03, round: 0.03, crown: 0.012, steps: 3 }); return rows ? this.add(hull(rows, { square: 10, n: 24 }), m, x, y, z) : this; }
    const rows = this.cast && !m.startsWith('g:') && castRows(at, w, { taper: 0.05, round: 0.018, crown: 0.025, steps: 4 }); return rows ? this.add(hull(rows, { square: 7, n: 20 }), m, x, y, z, rx, ry, rz) : super.box(m, w, h, l, x, y, z, rx, ry, rz, ...more);
  }
  // Gros tuyau de caoutchouc : gaine annelée et embouts.
  tube(m, points, r = 0.02, seg = 24) {
    if (!this.cast || m !== 'rubber' || r < 0.012) return super.tube(m, points, r, seg); let l = 0; for (let i = 1; i < points.length; i++) l += Math.hypot(...points[i].map((v, j) => v - points[i - 1][j]));
    hose(this, m, points, r, Math.max(4, Math.min(34, Math.round(l / r / 1.6)))); return this;
  }
  bake() { const fuse = k => [...k.sets].map(([role, list]) => ({ role, geometry: mergeGeometries(list.map(edgeField)) })); this.fixed = fuse(this); this.sets.clear(); for (const p of this.moving) { p.meshes = fuse(p.k); p.k = null; } return this; }
  dispose() { for (const m of [...this.fixed, ...this.moving.flatMap(p => p.meshes)]) m.geometry.dispose(); }
}
// Exemplaire d'un plan. own : matières propres à cet exemplaire (canon chaud, cœur lumineux).
export function assemble(plan, paint, own = {}, group = new T.Group()) {
  const put = (list, to) => { for (const { role, geometry } of list) { const m = material(role, paint, own), mesh = new T.Mesh(geometry, m), lit = !m.isMeshBasicMaterial && !m.isShaderMaterial && !m.transparent; mesh.castShadow = mesh.receiveShadow = lit; mesh.userData.role = role; if (m.transparent) mesh.renderOrder = 4; to.add(mesh); } };
  put(plan.fixed, group); const moving = plan.moving.map(p => { const node = new T.Group(); node.position.set(...p.at); if (p.tilt) node.rotation.set(...p.tilt); put(p.meshes, node); group.add(node); return { ...p, meshes: null, node, base: node.position.clone(), turn: 0 }; });
  return { group, moving, plan };
}
// État de mouvement : { t, dt, spin, heat, shotAge, shots, firing, reload (0 à 1), ammo (0 à 1), kick[] }.
const MOVE = {
  spin: (p, s) => { p.node.rotation[p.axis] += (s.spin * p.rate + (p.idle ?? 0)) * s.dt; },
  orbit: (p, s) => { p.node.rotation[p.axis] += p.rate * (1 + s.firing * (p.boost ?? 3)) * s.dt; },
  kick: (p, s) => { p.node.position.z = p.base.z + p.amount * (s.kick[p.index] ?? s.kick[0] ?? 0); },
  bolt: (p, s) => { const q = Math.min(1, s.shotAge / (p.time ?? 0.09)); p.node.position.z = p.base.z + p.amount * Math.sin(q * Math.PI) + (s.reload > 0 ? p.amount * Math.min(1, Math.sin(s.reload * Math.PI) * 3) : 0); },
  pump: (p, s) => { const q = Math.max(0, Math.min(1, (s.shotAge - 0.12) / (p.time ?? 0.34))); p.node.position.z = p.base.z + p.amount * Math.sin(q * Math.PI); },
  step: (p, s) => { p.turn += ((s.shots * p.amount) - p.turn) * Math.min(1, s.dt * 16); p.node.rotation[p.axis] = p.turn; },
  open: (p, s) => { p.node.rotation[p.axis] = (p.tilt?.['xyz'.indexOf(p.axis)] ?? 0) + p.amount * Math.max(s.heat, s.reload > 0 ? Math.min(1, Math.sin(s.reload * Math.PI) * 2.5) : 0, p.fire ? s.fire : 0); },
  break: (p, s) => { p.node.rotation.x = p.amount * (s.reload > 0 ? Math.min(1, Math.sin(s.reload * Math.PI) * 2.2) : 0); },
  mag: (p, s) => { const q = s.reload > 0 ? Math.min(1, Math.sin(s.reload * Math.PI) * 1.8) : 0; p.node.position.set(p.base.x + (p.dx ?? 0) * q, p.base.y - p.amount * q, p.base.z + (p.dz ?? 0) * q); },
  breath: (p, s) => { const k = 1 + p.amount * (0.5 + 0.5 * Math.sin(s.t * p.rate * 6)) + p.amount * 2 * s.fire; p.node.scale.setScalar(k); },
  bob: (p, s) => { p.node.position.y = p.base.y + p.amount * Math.sin(s.t * p.rate + p.index * 1.7); },
  gauge: (p, s) => { p.node.scale[p.axis] = Math.max(0.02, s.ammo); },
  bars: (p, s) => { p.node.scale.y = 0.35 + 0.65 * Math.abs(Math.sin(s.t * (5 + p.index * 1.3) + p.index)) * (0.4 + s.fire); },
  swing: (p, s) => { const q = Math.min(1, s.shotAge / (p.time ?? 0.4)); p.node.rotation[p.axis] = p.amount * (q < 0.35 ? Math.sin(q / 0.35 * R) : 1 - (q - 0.35) / 0.65); },
  shoot: (p, s) => { const q = Math.min(1, s.shotAge / (p.time ?? 0.45)); p.node.visible = q >= 0.35 && s.ammo > 0; p.node.scale.setScalar(Math.min(1, Math.max(0.01, (q - 0.35) / 0.65))); },
  form: (p, s) => { p.turn += ((s.form === p.index ? 1 : 0) - p.turn) * Math.min(1, s.dt * 3); p.node.visible = p.turn > 0.02; p.node.scale.setScalar(Math.max(0.02, p.turn)); }
};
export function move(model, state) { for (const p of model.moving) MOVE[p.type]?.(p, state); }
