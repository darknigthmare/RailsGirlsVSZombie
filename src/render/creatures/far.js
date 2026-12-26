// Le corps le plus lointain : quelques dizaines de triangles, mais une posture de mort-vivant. Une fonction pure, pour les foules dessinées en un seul appel.
// distant({ near, kind }) → géométrie sans index : position, normal, uv et aLimb = [hauteur du pivot, sens du balancier, teinte 0 peau, 1 tissu, 2 ombre au sol].
// near : version un peu plus ronde ; kind : 0 marcheur voûté, bras tendu ; 1 manteau en lambeaux, tête penchée ; 2 massif, bras longs.
import * as T from 'three';
const KIND = [
  { head: [0.05, 1.56, 0.17], tilt: 0.05, sh: 0.23, chest: 0.15, hip: 0.14, coat: 0.12, arms: [[0.27, 1.12, 0.12, 0.24, 1.08, 0.42], [0.31, 1.12, -0.02, 0.33, 0.8, 0.1]] },
  { head: [-0.07, 1.6, 0.1], tilt: -0.09, sh: 0.22, chest: 0.14, hip: 0.15, coat: 0.42, arms: [[0.28, 1.14, 0.02, 0.27, 0.84, 0.16], [0.29, 1.15, 0.12, 0.26, 1.22, 0.4]] },
  { head: [0.02, 1.52, 0.2], tilt: 0.03, sh: 0.32, chest: 0.2, hip: 0.17, coat: 0.08, arms: [[0.4, 1.08, 0.04, 0.4, 0.7, 0.18], [0.41, 1.1, 0.06, 0.36, 0.74, 0.24]] }
];
export function distant({ near = false, kind = 0 } = {}) {
  const K = KIND[kind], pos = [], limb = [], tri = (a, b, c, l) => { pos.push(...a, ...b, ...c); for (let i = 0; i < 3; i++) limb.push(...l); };
  // Manchon entre des anneaux [x, y, z, rayon x, rayon z] ; cap : fermé en haut, en bas.
  const loft = (rings, n, l, top = true, bottom = false) => {
    const pt = (r, i) => { const a = (i + 0.5) / n * 6.2832; return [r[0] + Math.sin(a) * r[3], r[1] + (r[5]?.[i % n] ?? 0), r[2] + Math.cos(a) * r[4]]; }, L = k => (typeof l === 'function' ? l(k) : l);
    for (let k = 0; k + 1 < rings.length; k++) for (let i = 0; i < n; i++) { const a = pt(rings[k], i), b = pt(rings[k], i + 1), c = pt(rings[k + 1], i), d = pt(rings[k + 1], i + 1), flat = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) < 1e-4; if (!flat(a, b)) tri(a, c, b, L(k)); if (!flat(c, d)) tri(b, c, d, L(k)); }
    for (const [on, r, s] of [[top, rings[0], 1], [bottom, rings.at(-1), 0]]) if (on) for (let i = 1; i + 1 < n; i++) s ? tri(pt(r, 0), pt(r, i), pt(r, i + 1), L(0)) : tri(pt(r, 0), pt(r, i + 1), pt(r, i), L(rings.length));
  };
  const n = near ? 7 : 4, m = near ? 5 : 3, [hx, hy, hz] = K.head;
  // Tête petite, menton bas, portée en avant des épaules ; le cou se voit.
  loft([[hx + K.tilt * 0.6, hy + 0.13, hz - 0.03, 0.05, 0.06], [hx + K.tilt * 0.4, hy + 0.05, hz - 0.005, 0.088, 0.105], [hx, hy - 0.1, hz + 0.035, 0.05, 0.05]], near ? 6 : 4, [0, 0, 0], near, near); if (near) loft([[hx * 0.6, hy - 0.04, hz - 0.05, 0.05, 0.05], [0, 1.42, 0.03, 0.06, 0.055]], 4, [0, 0, 0], false);
  // Buste : épaules larges et tombantes, taille creuse, puis des pans inégaux.
  const torn = i => Array.from({ length: n }, (_, k) => ((k * 7 + i * 3) % 5) * 0.035); loft([[0, 1.5, 0.03, 0.07, 0.07], [0.01, 1.41, 0.04, K.sh, K.chest * 0.8], ...(near ? [[0, 1.2, 0.03, K.sh * 0.78, K.chest]] : []), [0, 1.0, 0, K.hip, K.hip * 0.8], [0, 0.9 - K.coat, 0, K.hip + 0.03 + K.coat * 0.16, K.hip * 0.9 + K.coat * 0.16, torn(kind)]], n, [0, 0, 1], false);
  // Jambes : genou marqué, une jambe à la traîne, pied vers l'avant.
  for (const s of [-1, 1]) { const x = s * (0.1 + kind * 0.012), l = [0.9, s, 1], b = s < 0 ? -0.05 : 0.02, w = kind === 2 ? 1.25 : 1; loft([[x, 0.92, 0, 0.095 * w, 0.1 * w], [x * 1.15, 0.5, 0.04 + b, 0.062 * w, 0.066 * w], [x * 1.2, 0.05, b, 0.045 * w, 0.05 * w]], near ? 5 : 3, l, false); tri([x * 1.2 - 0.05, 0.1, b], [x * 1.2 - 0.02, 0.03, b + 0.2], [x * 1.2 + 0.05, 0.1, b], l); if (near) tri([x * 1.2 + 0.05, 0.1, b], [x * 1.2 - 0.02, 0.03, b + 0.2], [x * 1.2 - 0.05, 0.02, b], l); }
  // Bras : coude plié, chacun à sa façon ; manche jusqu'au coude.
  K.arms.forEach(([ex, ey, ez, wx, wy, wz], i) => { const s = i ? 1 : -1, w = kind === 2 ? 1.35 : 1, l = [1.42, -s, 1]; loft([[s * K.sh * 0.92, 1.42, 0.03, 0.062 * w, 0.062 * w], [s * ex, ey, ez, 0.045 * w, 0.045 * w], [s * wx, wy, wz, 0.026 * w, 0.026 * w]], m, k => (k ? [1.42, -s, 0] : l), false); tri([s * wx - 0.045, wy, wz], [s * wx, wy - 0.1, wz + 0.09], [s * wx + 0.045, wy, wz], [1.42, -s, 0]); });
  // L'ombre au sol.
  const k = near ? 7 : 5; for (let i = 0; i < k; i++) { const a = i / k * 6.2832, b = (i + 1) / k * 6.2832; tri([0, 0.06, 0], [Math.sin(a) * 0.5, 0.06, Math.cos(a) * 0.5], [Math.sin(b) * 0.5, 0.06, Math.cos(b) * 0.5], [0, 0, 2]); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); g.setAttribute('aLimb', new T.Float32BufferAttribute(limb, 3)); g.computeVertexNormals(); return g;
}
