// Corps humains adultes en pièces légères, posés par dizaines : la chair d'Apocalypse, les empalés, les tas.
import { p } from './body.js';
import { T, join, sphere, seeded } from './geo.js';

const caps = new Map(), cap = (r, l) => { const k = r + '/' + l; if (!caps.has(k)) caps.set(k, new T.CapsuleGeometry(r, l, 2, 7)); return caps.get(k); };
const v = a => new T.Vector3(...a), UP = new T.Vector3(0, 1, 0), q = new T.Quaternion(), e = new T.Euler();
// Membre de a à b : capsule orientée, au format de join().
const limb = (a, b, r, wide = 1) => { const A = v(a), B = v(b), d = B.clone().sub(A), l = d.length(); e.setFromQuaternion(q.setFromUnitVectors(UP, d.normalize())); A.add(B).multiplyScalar(0.5); return [cap(r, l), A.x, A.y, A.z, e.x, e.y, e.z, wide, 1, 1]; };
export const SKINS = [p(0x7a6552), p(0x5f5a4c), p(0x8a6a58), p(0x4f4a44), p(0x70604a)], TOPS = [p(0x3b4656, 'cloth'), p(0x6a2f28, 'cloth'), p(0x55543c, 'cloth'), p(0x8a8478, 'cloth'), p(0x2c2d33, 'cloth'), p(0x7a5a2a, 'cloth'), p(0x35503f, 'cloth')], LEGS = [p(0x23262e, 'cloth'), p(0x3a3428, 'cloth'), p(0x2d3a4c, 'cloth')], SHOES = p(0x141213, 'leather'), HAIR = [p(0x1c1613, 'fur'), p(0x3a281a, 'fur'), p(0x5a5550, 'fur')];
const made = new Map();
// Pose n (0 à 7) d'un corps de 1,70 m, centre au bassin, tête vers +y, ventre vers +z.
function figure(n) {
  if (made.has(n)) return made.get(n); const R = seeded(n * 53 + 11), w = (a = 1) => (R() - 0.5) * 2 * a, skin = [], top = [], leg = [], shoe = [], hair = [], chest = [w(0.05), 0.42, 0.04 + w(0.05)], neck = [chest[0] + w(0.03), 0.6, chest[2] + 0.02], head = [neck[0] + w(0.06), 0.76, neck[2] + 0.05 + w(0.05)];
  top.push(limb([0, 0.04, 0], chest, 0.125, 1.25), limb([-0.13, 0.46, chest[2]], [0.13, 0.46, chest[2]], 0.085)); skin.push(limb(neck, head, 0.055), [sphere(0.1, 10), ...head, w(0.4), w(0.6), 0, 0.86, 1.12, 1], limb([head[0], head[1] - 0.09, head[2] + 0.05], [head[0], head[1] - 0.1, head[2] + 0.07], 0.045)); hair.push([sphere(0.105, 10), head[0], head[1] + 0.025, head[2] - 0.025, 0, 0, 0, 0.9, 1, 1]); leg.push(limb([-0.08, 0, 0], [0.08, 0, 0], 0.115));
  for (const k of [-1, 1]) {
    const S = [k * 0.2, 0.47, chest[2]], up = n % 3 === 0 ? 1 : w(), E = [S[0] + k * (0.1 + R() * 0.15), S[1] + up * 0.2, S[2] + 0.06 + R() * 0.16], H = [E[0] - k * R() * 0.12, E[1] + (up > 0 ? 0.24 : -0.2) + w(0.05), E[2] + 0.05 + R() * 0.12]; top.push(limb(S, E, 0.05)); skin.push(limb(E, H, 0.036)); for (let i = 0; i < 3; i++) skin.push(limb(H, [H[0] + (i - 1) * 0.03, H[1] + (up > 0 ? 0.09 : -0.09), H[2] + 0.02], 0.012));
    const P = [k * 0.1, -0.05, 0], K = [k * (0.13 + R() * 0.14), -0.42, 0.04 + R() * 0.2], F = [K[0] + w(0.08), -0.82 + R() * 0.12, K[2] - 0.05 - R() * 0.24]; leg.push(limb(P, K, 0.075), limb(K, F, 0.053)); shoe.push(limb([F[0], F[1] - 0.05, F[2] - 0.02], [F[0], F[1] - 0.09, F[2] + 0.13], 0.045));
  }
  const out = { skin: join(skin), top: join(top), leg: join(leg), shoe: join(shoe), hair: join(hair) }; made.set(n, out); return out;
}
// Pose un corps sur l'os, tête vers up, ventre vers out (repère du modèle, en mètres). s : taille.
export function corpse(b, bone, at, up, out, n = 0, s = 1) {
  const y = v(up).normalize(), z = v(out).addScaledVector(y, -v(out).dot(y)).normalize(), x = y.clone().cross(z), m = new T.Matrix4().makeBasis(x.multiplyScalar(s), y.multiplyScalar(s), z.multiplyScalar(s)).setPosition(...at), f = figure(n % 8), k = n * 7 + Math.floor(Math.abs(at[0] * 13 + at[1] * 5 + at[2] * 3));
  b.put(f.skin, bone, SKINS[k % 5], m).put(f.top, bone, TOPS[k % 7], m).put(f.leg, bone, LEGS[k % 3], m).put(f.shoe, bone, SHOES, m).put(f.hair, bone, HAIR[k % 3], m);
}
// Gaine un segment a → b de corps enlacés : rangs superposés, têtes alternées.
export function sheath(b, bone, a, c, r1, r2, { ring = 4, step = 0.85, seed = 1, scale = 1, skip } = {}) {
  const R = seeded(seed * 97 + 3), A = v(a), B = v(c), d = B.clone().sub(A), L = d.length(), D = d.normalize(), side = Math.abs(D.y) > 0.9 ? v([1, 0, 0]) : v([0, 1, 0]).cross(D).normalize(), S = side.addScaledVector(D, -side.dot(D)).normalize(), Q = D.clone().cross(S), n = Math.max(1, Math.round(L / step));
  for (let i = 0; i < n; i++) for (let j = 0; j < ring; j++) { const t = (i + 0.5 + (R() - 0.5) * 0.4) / n, g = (j + (i % 2) * 0.5 + (R() - 0.5) * 0.3) / ring * 6.283, o = S.clone().multiplyScalar(Math.cos(g)).addScaledVector(Q, Math.sin(g)), P = A.clone().addScaledVector(D, L * t).addScaledVector(o, r1 + (r2 - r1) * t); if (skip?.(P)) continue; const up = D.clone().multiplyScalar(R() < 0.5 ? 1 : -1).addScaledVector(o, (R() - 0.3) * 0.5).addScaledVector(S.clone().multiplyScalar(-Math.sin(g)).addScaledVector(Q, Math.cos(g)), (R() - 0.5) * 1.1); corpse(b, bone, P.toArray(), up.toArray(), (R() < 0.7 ? o : o.negate()).toArray(), Math.floor(R() * 40), scale * (0.94 + R() * 0.14)); }
}
