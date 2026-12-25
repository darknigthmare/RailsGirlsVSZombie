// Visages d'adultes vivants ou de porcelaine : arcade, paupières, nez, lèvres, pommettes, menton, oreilles, cheveux.
import { p } from './body.js';
import { sphere } from './geo.js';
const LID = p(0x1a0f0c, 'gland'), WHITE = p(0xc8c2b6, 'smooth', { r: 0.1 }), IRIS = p(0x2f3f38, 'smooth', { r: 0.05 }), MOUTHD = p(0x2a0d0c, 'gland');
// o : skin, lip, hair (peinture ou null), hairdo 'court' | 'chignon' | 'chauve', open (bouche, 0 à 1), closed (yeux fermés), age (rides 0 à 1).
export function mien(b, H, { skin, lip = skin, hair = null, hairdo = 'court', open = 0, closed = false, age = 0.3, bone = 'head', jaw = 'jaw', ears = true, eyes = true } = {}) {
  const { y, z, r } = H, P = (a, c, d) => [a * r, y + c * r, z + d * r], o = { k: r * 0.16 }, t = { k: r * 0.07 };
  b.ball(bone, skin, P(0, 0.32, -0.12), r * 0.98, { e: [0.84, 0.98, 1.04] }).f(bone, skin, P(-0.3, 0.35, 0.62), P(0.3, 0.35, 0.62), r * 0.3, r * 0.3, o).f(bone, skin, P(0, -0.15, 0.4), P(0, -0.5, 0.42), r * 0.5, r * 0.36, { e: [1, 1, 0.9], ...o });
  b.f(jaw, skin, P(0, -0.72, 0.4), P(0, -0.86, 0.62), r * 0.3, r * 0.17, o).f(bone, skin, P(0, 0.16, 0.86), P(0, -0.2, 1.06), r * 0.08, r * 0.11, t).ball(bone, skin, P(0, -0.25, 0.98), r * 0.13, { e: [1.1, 0.7, 0.8], ...t });
  for (const k of [-1, 1]) {
    b.f(jaw, skin, P(k * 0.62, -0.3, 0.0), P(k * 0.2, -0.82, 0.52), r * 0.2, r * 0.17, o).ball(bone, skin, P(k * 0.46, -0.12, 0.62), r * 0.22, { e: [1.1, 0.8, 0.8], ...o }).f(bone, skin, P(k * 0.12, 0.24, 0.92), P(k * 0.52, 0.27, 0.72), r * 0.09, r * 0.07, t).ball(bone, skin, P(k * 0.1, -0.24, 0.94), r * 0.075, t);
    b.cut(skin, P(k * 0.33, 0.07, 1.02), P(k * 0.35, 0.07, 0.78), r * 0.15, r * 0.13, { k: r * 0.09 }); if (eyes) { if (closed) b.ball(bone, skin, P(k * 0.33, 0.07, 0.72), r * 0.155, t).f(bone, LID, P(k * 0.2, 0.02, 0.87), P(k * 0.46, 0.04, 0.8), r * 0.016, r * 0.012, { k: r * 0.01 }); else { b.add(sphere(r * 0.14, 14), bone, WHITE, ...P(k * 0.33, 0.07, 0.7)).add(sphere(r * 0.066, 12), bone, IRIS, ...P(k * 0.33, 0.07, 0.785)); b.f(bone, skin, P(k * 0.19, 0.15, 0.84), P(k * 0.48, 0.15, 0.74), r * 0.055, r * 0.05, { k: r * 0.03 }).f(bone, skin, P(k * 0.21, -0.03, 0.83), P(k * 0.46, -0.01, 0.75), r * 0.045, r * 0.04, { k: r * 0.03 }); } }
    if (age > 0.2) b.cut(skin, P(k * 0.22, -0.24, 0.98), P(k * 0.33, -0.5, 0.88), r * 0.03 * age, r * 0.03 * age, { k: r * 0.06 }); if (ears) b.ball(bone, skin, P(k * 0.84, 0.0, -0.05), r * 0.2, { e: [0.4, 1.2, 0.75], ...t });
    if (hair) b.f(bone, hair, P(k * 0.16, 0.36, 0.94), P(k * 0.5, 0.36, 0.76), r * 0.045, r * 0.03, { k: r * 0.03 });
  }
  if (open > 0) b.cut(MOUTHD, P(0, -0.52 - open * 0.08, 1.0), P(0, -0.52 - open * 0.08, 0.5), r * (0.1 + open * 0.13), r * (0.1 + open * 0.1), { k: r * 0.03 }); b.f(bone, lip, P(-0.17, -0.47, 0.84), P(0.17, -0.47, 0.84), r * 0.058, r * 0.058, { k: r * 0.04 }).f(jaw, lip, P(-0.14, -0.57 - open * 0.2, 0.83), P(0.14, -0.57 - open * 0.2, 0.83), r * 0.065, r * 0.065, { k: r * 0.04 });
  if (hair && hairdo !== 'chauve') { b.layer(r * 0.07, { k: r * 0.12, noise: (x, a, c) => 0.02 * r * Math.sin(x / r * 19 + a / r * 6) * Math.sin(c / r * 17) }).ball(bone, hair, P(0, 0.48, -0.26), r * 1.02, { e: [0.92, 0.93, 1.0] }).cut(hair, P(0, -0.1, 1.35), P(0, 0.1, 0.75), r * 0.75, r * 0.7); if (hairdo === 'chignon') b.ball(bone, hair, P(0, 0.75, -1.15), r * 0.42).f(bone, hair, P(0, 0.2, -0.9), P(0, -0.35, -0.75), r * 0.4, r * 0.25); }
}
