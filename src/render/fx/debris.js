// Débris solides instanciés : éclats, verre, planches, os, glace, douilles, cartouches, cellules. Ils tombent, rebondissent, roulent, puis disparaissent.
import * as T from 'three';
import { pbr } from '../env.js';

const rock = () => { const g = new T.IcosahedronGeometry(0.5, 0), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const h = Math.sin(p.getX(i) * 57 + p.getY(i) * 91 + p.getZ(i) * 37) * 0.18 + 0.9; p.setXYZ(i, p.getX(i) * h, p.getY(i) * h * 0.7, p.getZ(i) * h); } g.computeVertexNormals(); return g; };
const plate = () => { const s = new T.Shape([[-0.5, -0.3], [0.1, -0.5], [0.5, -0.1], [0.3, 0.4], [-0.2, 0.5]].map(p => new T.Vector2(...p))); return new T.ExtrudeGeometry(s, { depth: 0.09, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 1 }).center(); };
const shard = () => { const g = new T.ConeGeometry(0.28, 1, 4); g.scale(1, 1, 0.35); return g; };
const tube = (r, r2, l) => new T.CylinderGeometry(r2, r, l, 10);
// géométrie, matière, nombre d'exemplaires, rebond. Une douille ou un gravier de quelques centimètres ne porte ombre qu'en Haute et n'entre jamais dans les reflets : jusqu'à cinq appels de moins par genre.
const TYPES = {
  rock: [rock, () => pbr({ color: 0xffffff, roughness: 0.95 }, { space: 'object', vary: 0.5 }), 90, 0.25], metal: [plate, () => pbr({ color: 0xffffff, roughness: 0.4, metalness: 0.85 }, { space: 'object', vary: 0.5 }), 90, 0.35], shard: [shard, () => new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.08, metalness: 0.1, transparent: true, opacity: 0.72 }), 110, 0.3],
  wood: [() => new T.BoxGeometry(1, 0.16, 0.1), () => pbr({ color: 0xffffff, roughness: 0.85 }, { space: 'object', vary: 0.6 }), 50, 0.2], casing: [() => tube(0.016, 0.014, 0.09), () => pbr({ color: 0xc08c3c, roughness: 0.25, metalness: 1 }, { vary: 0.1, grime: 0.1 }), 150, 0.38], hull: [() => tube(0.024, 0.024, 0.085), () => new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.45 }), 40, 0.35], cell: [() => tube(0.034, 0.034, 0.12), () => new T.MeshBasicMaterial({ color: 0xffffff, fog: false }), 40, 0.25]
};
const rnd = a => (Math.random() - 0.5) * 2 * a;
export class Debris {
  constructor(scene, quality) { this.scale = [0.5, 1, 1.4][quality]; this.sets = {}; this.o = new T.Object3D(); this.c = new T.Color(); this.group = new T.Group(); scene.add(this.group); for (const [k, [geo, mat, max, bounce]] of Object.entries(TYPES)) { const mesh = new T.InstancedMesh(geo(), mat(), max); mesh.frustumCulled = false; mesh.count = 0; mesh.castShadow = quality > 1 && k !== 'cell' && k !== 'shard'; mesh.userData.mirror = false; mesh.setColorAt(0, this.c.set(0xffffff)); this.group.add(mesh); this.sets[k] = { mesh, max, bounce, list: [], dirty: 0 }; } }
  one(kind, p) { const s = this.sets[kind] ?? this.sets.rock; if (s.list.length >= s.max) s.list.shift(); p.y0 ??= 0; p.t = 0; p.rx = Math.random() * 6; p.ry = Math.random() * 6; p.sx = rnd(16); p.sy = rnd(12); s.list.push(p); return p; }
  // Gerbe : n morceaux depuis un point, vitesse v, taille s, couleur, direction facultative.
  burst(kind, x, y, z, n = 6, v = 5, s = 0.12, color = 0x6a6660, dir = null, y0 = 0) { for (let i = 0; i < n * this.scale; i++) this.one(kind, { x: x + rnd(0.15), y, z: z + rnd(0.15), vx: rnd(v) + (dir?.x ?? 0) * v, vy: (0.35 + Math.random() * 0.9) * v, vz: rnd(v) + (dir?.z ?? 0) * v, s: s * (0.5 + Math.random()), color, life: 2.2 + Math.random() * 2, y0 }); }
  casing(kind, at, right, color) { this.one(kind, { x: at.x, y: at.y, z: at.z, vx: right.x * (1.7 + Math.random()) + rnd(0.4), vy: 1.9 + Math.random(), vz: right.z * 1.7 + 0.4 + rnd(0.4), s: 1, color: color ?? 0xffffff, life: 6, y0: at.y > 1.2 ? at.y - 1.6 : 0 }); }
  update(dt) {
    for (const s of Object.values(this.sets)) {
      const { mesh, list, bounce } = s; if (!list.length) { mesh.count = 0; continue; } let n = 0;
      for (let i = 0; i < list.length; i++) {
        const p = list[i]; p.t += dt; if (p.t > p.life) continue; const low = p.y0 + 0.03;
        if (!p.rest) { p.vy -= 12 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.rx += p.sx * dt; p.ry += p.sy * dt; if (p.y < low) { p.y = low; if (Math.abs(p.vy) > 1) { p.vy = -p.vy * bounce; p.sx *= 0.6; p.sy *= 0.6; } else { p.rest = true; p.rx = Math.round(p.rx / 1.571) * 1.571; } p.vx *= 0.55; p.vz *= 0.55; } }
        const k = Math.min(1, (p.life - p.t) * 2.5); this.o.position.set(p.x, p.y, p.z); this.o.rotation.set(p.rx, p.ry, 0); this.o.scale.setScalar(p.s * k); this.o.updateMatrix(); mesh.setMatrixAt(n, this.o.matrix); mesh.setColorAt(n, Array.isArray(p.color) ? this.c.setRGB(...p.color) : this.c.set(p.color)); list[n++] = p;
      }
      list.length = n; mesh.count = n; mesh.instanceMatrix.needsUpdate = true; if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    }
  }
  clear() { for (const s of Object.values(this.sets)) { s.list.length = 0; s.mesh.count = 0; } }
  dispose() { this.group.removeFromParent(); for (const s of Object.values(this.sets)) { s.mesh.geometry.dispose(); s.mesh.material.dispose(); s.mesh.dispose(); } }
}
