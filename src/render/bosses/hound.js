// Chien des Enfers : gueule, collier, harnais. Partagé par Cerberus (B011) et ses frères (X_chien).
import { p, lumps } from './body.js';
import { cone, sphere, ring, teeth, box, cyl, links, plate, dome } from './geo.js';
import { beast, pelt } from './creature.js';

export const FUR = p(0x1b1716, 'fur'), RAWD = p(0x6b1c1a, 'gland'), DARKD = p(0x120e0f, 'gland', { r: 0.3 }), IRON = p(0x4a4c52, 'metal'), STEEL = p(0x9a9fa8, 'metal', { r: 0.28 }), BONE = p(0xa89a78, 'bone'), HELL = p(0xff7a18, 'eye', { g: 0.6 }), EMBER = p(0xff5a10, 'weak', { g: 1.2 }), STRAP = p(0x1a110c, 'leather'), TOOTH = p(0xc0b08a, 'bone');
// Tête de molosse. n : suffixe des os (tête, mâchoire) ; style : 0 os nu, 1 muselière brisée, 2 borgne balafré.
export function houndHead(b, head, jaw, x, y, z, r, style = 0) {
  const P = (a, c, d) => [x + a * r, y + c * r, z + d * r], skin = style === 0 ? BONE : FUR; b.ball(head, FUR, P(0, 0.15, -0.35), r * 0.92, { e: [0.95, 0.9, 1.05] }).f(head, skin, P(0, 0.12, 0.3), P(0, -0.12, 1.45), r * 0.5, r * 0.33, { e: [0.85, 0.85, 1] }).f(head, skin, P(-0.32, 0.42, 0.35), P(0.32, 0.42, 0.35), r * 0.22).ball(head, DARKD, P(0, -0.02, 1.72), r * 0.17, { e: [1.2, 0.8, 0.9] });
  for (const k of [-1, 1]) {
    b.f(head, RAWD, P(k * 0.62, -0.1, 0.0), P(k * 0.42, -0.25, 0.7), r * 0.26, r * 0.18).cut(DARKD, P(k * 0.4, 0.22, 0.85), P(k * 0.36, 0.2, 0.5), r * 0.15, r * 0.13, { k: r * 0.05 }).f(head, FUR, P(k * 0.5, 0.75, -0.35), P(k * 0.78, 1.45, -0.75), r * 0.27, r * 0.05, { e: [0.8, 1, 0.55] }).f(head, skin, P(k * 0.2, -0.2, 0.6), P(k * 0.17, -0.3, 1.5), r * 0.16, r * 0.13);
    b.f(jaw, FUR, P(k * 0.45, -0.45, 0.0), P(k * 0.2, -0.62, 1.2), r * 0.17, r * 0.12); if (!(style === 2 && k > 0)) b.add(sphere(r * 0.125, 14), head, DARKD, ...P(k * 0.38, 0.21, 0.6)).add(sphere(r * 0.085, 12), head, HELL, ...P(k * 0.385, 0.21, 0.66)).add(sphere(r * 0.034, 10), head, DARKD, ...P(k * 0.395, 0.21, 0.73)).f(head, skin, P(k * 0.22, 0.36, 0.72), P(k * 0.52, 0.32, 0.6), r * 0.06, r * 0.05, { k: r * 0.04 });
    for (let i = 0; i < 6; i++) b.add(cone(r * (i === 5 ? 0.075 : 0.05), r * (i === 5 ? 0.5 : 0.24), 6), head, TOOTH, ...P(k * (0.3 - i * 0.025), i === 5 ? -0.52 : -0.42, 0.6 + i * 0.18), Math.PI).add(cone(r * (i === 5 ? 0.07 : 0.045), r * (i === 5 ? 0.42 : 0.2), 6), jaw, TOOTH, ...P(k * (0.3 - i * 0.03), i === 5 ? -0.32 : -0.42, 0.5 + i * 0.15));
  }
  b.f(jaw, FUR, P(-0.12, -0.62, 1.25), P(0.12, -0.62, 1.25), r * 0.14).f(jaw, RAWD, P(0, -0.48, 0.2), P(0, -0.42, 1.25), r * 0.17, r * 0.12, { e: [1.2, 0.5, 1] }); for (let i = 0; i < 9; i++) b.add(cone(r * 0.12, r * 0.75, 5), head, FUR, ...P(Math.sin(i * 0.7 - 2.8) * 0.75, 0.25 + Math.cos(i * 0.7 - 2.8) * 0.7, -0.8), -1.5, 0, 0);
  if (style === 1) { for (const [q, w] of [[0.65, 0.62], [1.15, 0.5]]) b.add(ring(r * w, r * 0.05, 20), head, STEEL, ...P(0, -0.12, q)); for (const k of [-1, 1]) b.add(box(r * 0.07, r * 0.09, r * 1.3), head, STEEL, ...P(k * 0.52, 0.0, 0.5)); }
  if (style === 2) for (let i = 0; i < 3; i++) b.f(head, RAWD, P(0.15 + i * 0.16, 0.65, 0.3), P(0.3 + i * 0.1, -0.05, 0.9), r * 0.05, r * 0.03, { k: r * 0.03 });
}
export function hound(b, style = 0, { cell } = {}) {
  beast(b, { h: 2, w: 0.55, l: 2.4, head: 0.34, skin: FUR, under: RAWD, leg: FUR, paw: DARKD, thick: 0.95, hump: 0.5, claws: 1.4, tail: 1.15, tuck: 0.62, neck: 1.15, noise: lumps(0.014, 5), cell, face: (q, H) => houndHead(q, 'head', 'jaw', 0, H.y, H.z, H.r, style) });
  // Crinière d'échine dressée, poil rêche sur les épaules et la croupe.
  if (!cell || cell < 0.03) pelt(b, [FUR, p(0x33291f, 'fur'), p(0x120f0f, 'fur')], [...[0, 1, 2].map(i => ['neck', [0, 1.36 + i * 0.07, 0.95 + i * 0.13], -2.2, 2.2, 20, 0.27]), ...[0, 1, 2].map(i => ['chest', [0, 1.25, 0.62 - i * 0.2], -1.3, 1.3, 17, 0.3]), ...[0, 1].map(i => ['spine', [0, 1.22, -0.02 - i * 0.2], -0.8, 0.8, 11, 0.26]), ...[0, 1].map(i => ['hips', [0, 1.2, -0.5 - i * 0.2], -1.7, 1.7, 16, 0.26])], { seed: 5, lift: 0.5 });
  b.layer(0.02, { k: 0.03 }).f('@tail', FUR, [0, 1.36, -1.0], [0, 1.36, -2.1], 0.09, 0.02); for (let i = 0; i < 9; i++) b.add(cone(0.025, 0.16, 5), '@tail', BONE, 0, 1.42, -1.1 - i * 0.1, -0.7);
  b.chain('leash', 'neck', 8, [0, 0, 0], [0, -0.7, 0]);
  // Côtes à nu, épines du dos, harnais et collier à pointes.
  b.layer(0.017, { k: 0.02 }); b.sym((k, n) => { for (let i = 0; i < 6; i++) b.f(i < 3 ? 'chest' : 'spine', BONE, [k * 0.34, 1.5, 0.42 - i * 0.13], [k * 0.41, 1.05, 0.5 - i * 0.13], 0.03, 0.022); b.add(plate([[-0.14, 0.2], [0.14, 0.2], [0.17, 0], [0.05, -0.26], [-0.1, -0.2], [-0.17, 0]], 0.03, 0.012), 'arm' + n, IRON, k * 0.52, 1.32, 0.68, 0, k * 1.35, 0); for (let i = 0; i < 3; i++) b.add(cone(0.035, 0.17, 7), 'arm' + n, STEEL, k * 0.62, 1.42 - i * 0.12, 0.7, 0, 0, -k * 1.4); });
  for (let i = 0; i < 9; i++) b.add(cone(0.04, 0.3 - Math.abs(i - 3) * 0.03, 6), i < 4 ? 'chest' : i < 7 ? 'spine' : 'hips', BONE, 0, 1.88 - i * 0.02, 0.62 - i * 0.17, -0.55);
  b.add(ring(0.37, 0.055, 30), 'neck', STRAP, 0, 1.48, 1.12, 0.62, 0, 0, 1, 1.12, 1.6); for (let i = 0; i < 12; i++) { const a = i * 0.5236; b.add(cone(0.035, 0.15, 6), 'neck', STEEL, Math.sin(a) * 0.42, 1.48 + Math.cos(a) * 0.39, 1.12 - Math.cos(a) * 0.28, 0, 0, -a); } b.add(ring(0.6, 0.03, 34), 'spine', STRAP, 0, 1.24, 0.1, 0, 0, 0, 0.86, 1, 2).add(links(0.7, 0.04), '@leash', IRON);
}
