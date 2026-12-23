// Scène simplifiée : le décor devient une grille de voxels colorés et un champ de distance. Les sondes y lancent leurs rayons.
// Construit par petites tranches (générateur) : tout d'un coup pendant le chargement, quelques millisecondes par image si la plateforme s'éloigne.
import * as T from 'three';

const V = [new T.Vector3(), new T.Vector3(), new T.Vector3()], M = new T.Matrix4(), I = new T.Matrix4();

// Couleur moyenne d'une matière. Les matières dessinées par du code n'ont pas de couleur lisible : userData.albedo = [r, g, b] (linéaire) la donne, sinon un gris de façade.
export function surface(m) {
  if (!m || m.transparent || m.isShaderMaterial || m.userData.giOff) return null; const u = m.userData, c = m.color ?? { r: 0.3, g: 0.3, b: 0.3 };
  if (u.emit) return { c: u.emit, glow: true }; if (m.isMeshBasicMaterial) { const k = Math.max(c.r, c.g, c.b); return k > 1.05 ? { c: [c.r, c.g, c.b], glow: true } : { c: [c.r, c.g, c.b], glow: false }; }
  const e = m.emissive, k = e ? Math.max(e.r, e.g, e.b) * (m.emissiveIntensity ?? 1) : 0; if (k > 0.6) return { c: [e.r, e.g, e.b].map(v => v * m.emissiveIntensity), glow: true };
  if (u.albedo) return { c: u.albedo, glow: false }; return { c: c.r > 0.98 && c.g > 0.98 && c.b > 0.98 && !m.map ? [0.13, 0.105, 0.09] : [c.r, c.g, c.b].map(v => Math.min(0.8, v)), glow: false };
}

export class Voxels {
  // n : nombre de voxels par axe ; size : côté d'un voxel en mètres.
  constructor(n, size) {
    this.n = n; this.size = size; this.min = new T.Vector3(); const t = n[0] * n[1] * n[2]; this.color = new Uint8Array(t * 4); this.sdf = new Uint8Array(t); this.next = null;
    const tex = (data, format, filter) => { const x = new T.Data3DTexture(data, ...n); x.format = format; x.type = T.UnsignedByteType; x.minFilter = x.magFilter = filter; x.unpackAlignment = 1; x.needsUpdate = true; return x; };
    this.sdf.fill(255); this.texture = tex(this.color.slice(), T.RGBAFormat, T.NearestFilter); this.field = tex(this.sdf.slice(), T.RedFormat, T.LinearFilter);
  }
  // Marque les voxels touchés par un triangle. Alpha : 255 surface, 128 surface qui éclaire (couleur divisée par 8).
  triangle(a, b, c, s) {
    const { n, size, min, color } = this, inv = 1 / size, ax = (a.x - min.x) * inv, ay = (a.y - min.y) * inv, az = (a.z - min.z) * inv, ux = (b.x - a.x) * inv, uy = (b.y - a.y) * inv, uz = (b.z - a.z) * inv, vx = (c.x - a.x) * inv, vy = (c.y - a.y) * inv, vz = (c.z - a.z) * inv;
    const lo = (p, q, r) => Math.min(p, p + q, p + r), hi = (p, q, r) => Math.max(p, p + q, p + r); if (hi(ax, ux, vx) < 0 || hi(ay, uy, vy) < 0 || hi(az, uz, vz) < 0 || lo(ax, ux, vx) > n[0] || lo(ay, uy, vy) > n[1] || lo(az, uz, vz) > n[2]) return 0;
    const lu = Math.hypot(ux, uy, uz), lv = Math.hypot(vx, vy, vz), nu = Math.max(1, Math.ceil(lu * 1.35)), nv = Math.max(1, Math.ceil(lv * 1.35)); let done = 0;
    for (let i = 0; i <= nu; i++) { const p = i / nu, m = Math.max(1, Math.ceil(nv * (1 - p))); for (let j = 0; j <= m; j++) {
      const q = (1 - p) * j / m, x = Math.floor(ax + ux * p + vx * q), y = Math.floor(ay + uy * p + vy * q), z = Math.floor(az + uz * p + vz * q); if (x < 0 || y < 0 || z < 0 || x >= n[0] || y >= n[1] || z >= n[2]) continue;
      const at = (x + n[0] * (y + n[1] * z)) * 4; if (!s.glow && color[at + 3] === 128) continue; color[at] = s.r; color[at + 1] = s.g; color[at + 2] = s.b; color[at + 3] = s.glow ? 128 : 255; done++;
    } }
    return done;
  }
  // root : décor. min : coin bas de la grille. À dérouler jusqu'au bout ; le résultat n'est publié qu'à la fin.
  *build(root, min) {
    this.min.copy(min); this.color.fill(0); const { n } = this; let work = 0, solid = 0;
    const meshes = []; root.traverseVisible?.(o => { if (o.isMesh && !o.isBatchedMesh && !o.isSkinnedMesh && !o.userData.noGI && o.geometry?.attributes.position) meshes.push(o); });
    for (const o of meshes) {
      const g = o.geometry, pos = g.attributes.position, ix = g.index, mats = Array.isArray(o.material) ? o.material : null; if (pos.isInterleavedBufferAttribute && g.isInstancedBufferGeometry) continue; if (g.isInstancedBufferGeometry) continue; o.updateWorldMatrix(true, false); if (!g.boundingSphere) g.computeBoundingSphere();
      const list = mats ? g.groups.map(k => [surface(mats[k.materialIndex]), k.start, k.count]) : [[surface(o.material), 0, ix ? ix.count : pos.count]], copies = o.isInstancedMesh ? o.count : 1;
      for (let k = 0; k < copies; k++) {
        M.copy(o.matrixWorld); if (o.isInstancedMesh) { o.getMatrixAt(k, I); M.multiply(I); } const r = g.boundingSphere.radius * M.getMaxScaleOnAxis(); if (r < this.size * 0.45) { if ((work += 1) > 4000) { work = 0; yield; } continue; }
        for (const [s, start, count] of list) {
          if (!s) continue; const f = s.glow ? 255 / 8 : 255, e = { r: Math.min(255, s.c[0] * f), g: Math.min(255, s.c[1] * f), b: Math.min(255, s.c[2] * f), glow: s.glow };
          for (let i = start; i + 2 < start + count; i += 3) { for (let j = 0; j < 3; j++) V[j].fromBufferAttribute(pos, ix ? ix.getX(i + j) : i + j).applyMatrix4(M); const d = this.triangle(V[0], V[1], V[2], e); solid += d; if ((work += 1 + d) > 40000) { work = 0; yield; } }
        }
      }
    }
    yield* this.distance(); this.solid = solid; this.texture.image.data.set(this.color); this.field.image.data.set(this.sdf); this.texture.needsUpdate = this.field.needsUpdate = true;
  }
  // Distance de chanfrein 3-4-5, en deux balayages. Unité : un quinzième de voxel, plafonnée à dix-sept voxels.
  *distance() {
    const [X, Y, Z] = this.n, d = this.work ??= new Uint16Array(X * Y * Z), c = this.color, F = 60000; for (let i = 0; i < d.length; i++) d[i] = c[i * 4 + 3] ? 0 : F;
    const half = []; for (let z = -1; z <= 1; z++) for (let y = -1; y <= 1; y++) for (let x = -1; x <= 1; x++) if (z < 0 || (z === 0 && (y < 0 || (y === 0 && x < 0)))) half.push([x, y, z, [0, 3, 4, 5][Math.abs(x) + Math.abs(y) + Math.abs(z)]]);
    for (const s of [1, -1]) for (let k = 0; k < Z; k++) {
      const z = s > 0 ? k : Z - 1 - k; for (let j = 0; j < Y; j++) { const y = s > 0 ? j : Y - 1 - j; for (let i = 0; i < X; i++) { const x = s > 0 ? i : X - 1 - i, at = x + X * (y + Y * z); let v = d[at]; if (!v) continue;
        for (const [a, b, e, w] of half) { const p = x + a * s, q = y + b * s, r = z + e * s; if (p < 0 || q < 0 || r < 0 || p >= X || q >= Y || r >= Z) continue; const o = d[p + X * (q + Y * r)] + w; if (o < v) v = o; } d[at] = v; } }
      if (k % 6 === 5) yield;
    }
    for (let i = 0; i < d.length; i++) this.sdf[i] = Math.min(255, d[i] * 5);
  }
  at(x, y, z) { const { n, min, size } = this, i = Math.floor((x - min.x) / size), j = Math.floor((y - min.y) / size), k = Math.floor((z - min.z) / size); return i < 0 || j < 0 || k < 0 || i >= n[0] || j >= n[1] || k >= n[2] ? 17 * size : this.sdf[i + n[0] * (j + n[1] * k)] / 15 * size; }
  // Place d'une sonde : la sienne si elle est libre, sinon le point libre le plus proche. Une sonde murée prend ainsi la lumière du bon côté.
  free(x, y, z, reach) {
    const need = this.size * 1.1; if (this.at(x, y, z) >= need) return [x, y, z]; let best = null, near = 1e9;
    for (let r = 1; r <= 4 && !best; r++) for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) for (let k = -r; k <= r; k++) { if (Math.max(Math.abs(i), Math.abs(j), Math.abs(k)) !== r) continue; const p = [x + i * reach[0] * 0.25, y + j * reach[1] * 0.25, z + k * reach[2] * 0.25], q = Math.hypot(p[0] - x, p[1] - y, p[2] - z); if (q < near && this.at(...p) >= need) { near = q; best = p; } }
    return best;
  }
  dispose() { this.texture.dispose(); this.field.dispose(); }
}
