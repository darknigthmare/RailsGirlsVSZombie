// Plague Bear : ours de la forêt malade, bosse couverte de champignons, l'écorce pousse sur lui comme une armure ; la sève brûle dessous.
import { p, lumps } from './body.js';
import { species, has, clamp } from './actor.js';
import { beast, prowl } from './creature.js';
import { cone, sphere, dome, tube, dented, rock, plate, teeth, cyl, seeded } from './geo.js';

const FUR = p(0x3a2a1c, 'fur'), BALD = p(0x6d5348), ROT = p(0x5a2c24, 'gland'), DARK = p(0x120c0a, 'gland', { r: 0.3 }), BARK = p(0x4a3524, 'bark'), WOOD = p(0x7a5a36, 'bark'), MOSS = p(0x3f5222, 'fur'), CAP = p(0xb0683a, 'gland'), GILL = p(0xd8c49a, 'bone'), SAP = p(0xffa020, 'weak', { g: 1.3 }), TOOTH = p(0xb8a67c, 'bone'), EYE = p(0xc8ff40, 'eye', { g: 1 }), BOIL = p(0xb8b83a, 'gland'), IRON = p(0x3a3a3c, 'metal');

function face(b, { y, z, r }) {
  const P = (a, c, d) => [a * r, y + c * r, z + d * r]; b.ball('head', FUR, P(0, 0.15, -0.3), r * 1.02, { e: [1.05, 0.95, 1] }).f('head', BALD, P(0, -0.02, 0.4), P(0, -0.2, 1.25), r * 0.52, r * 0.38).ball('head', DARK, P(0, -0.08, 1.58), r * 0.2, { e: [1.3, 0.9, 0.8] }).f('head', FUR, P(-0.38, 0.42, 0.42), P(0.38, 0.42, 0.42), r * 0.24).f('jaw', BALD, P(0, -0.62, 0.0), P(0, -0.72, 1.12), r * 0.42, r * 0.25).cut(ROT, P(0.42, -0.35, 0.3), P(0.4, -0.35, 1.1), r * 0.26, r * 0.2, { k: r * 0.06 });
  b.sym(k => { b.ball('head', FUR, P(k * 0.72, 0.85, -0.45), r * 0.3, { e: [1, 1, 0.55] }).cut(DARK, P(k * 0.42, 0.2, 0.9), P(k * 0.4, 0.2, 0.55), r * 0.14, r * 0.12, { k: r * 0.04 }).add(sphere(r * 0.1, 10), 'head', EYE, ...P(k * 0.4, 0.2, 0.68)); for (let i = 0; i < 5; i++) b.add(cone(r * (i === 4 ? 0.09 : 0.055), r * (i === 4 ? 0.52 : 0.25), 6), 'head', TOOTH, ...P(k * (0.32 - i * 0.02), i === 4 ? -0.72 : -0.56, 0.5 + i * 0.19), Math.PI).add(cone(r * (i === 4 ? 0.08 : 0.05), r * (i === 4 ? 0.46 : 0.22), 6), 'jaw', TOOTH, ...P(k * (0.3 - i * 0.025), i === 4 ? -0.4 : -0.5, 0.4 + i * 0.17)); });
}
export const B012 = species('B012', {
  h: 3, rage: 0xffa020, open: 0xffc040, map: { circle: 'walk', snort: 'raise', bark: 'cast', grind: 'walk', peeled: 'kneel', roarRage: 'rear', panting: 'kneel' },
  build(b) {
    beast(b, { h: 3, w: 1.05, l: 3.4, head: 0.45, skin: FUR, under: BALD, leg: FUR, paw: DARK, thick: 1.12, hump: 1.05, claws: 1.8, tuck: 0.98, neck: 1.1, noise: lumps(0.03, 2.6), cell: 0.031, face });
    const R = seeded(77), par = (y, z) => z > 0.2 ? 'chest' : z > -0.6 ? 'spine' : 'hips'; b.bone('barkBack', 'chest', 0, 2.75, 0.3).bone('barkHead', 'head', 0, 2.55, 2.2).bone('barkSideL', 'chest', 0.9, 1.9, 0.9).bone('barkSideR', 'chest', -0.9, 1.9, 0.9).bone('sap', 'chest', 0, 1.9, 1.5);
    // Pustules, champignons étagés, racines, mousse ; un piège à loup encore serré sur la patte.
    b.layer(0.03, { k: 0.06 }); for (let i = 0; i < 22; i++) { const a = (R() - 0.5) * 2.6, z = 1.0 - R() * 2.3, r = 0.06 + R() * 0.09; b.ball(par(0, z), i % 3 ? BOIL : ROT, [Math.sin(a) * 0.98, 1.86 + Math.cos(a) * 1.0 + (z > 0 && Math.abs(a) < 0.6 ? 0.3 : 0), z], r); }
    for (let i = 0; i < 26; i++) { const a = (R() - 0.5) * 2.2, z = 0.9 - R() * 2.4, s = 0.09 + R() * 0.17, x = Math.sin(a) * 0.9, y = 1.9 + Math.cos(a) * (z > -0.2 ? 1.35 : 0.98); b.add(dome(s, 1.35, { dent: 0.05, seed: i, n: 14 }), par(0, z), CAP, x, y + s * 0.2, z, -0.2, 0, -a * 0.6, 1, 0.55, 1).add(cyl(s * 0.22, s * 0.3, s * 1.1, 8), par(0, z), GILL, x - a * 0.02, y - s * 0.25, z, 0, 0, -a * 0.6); }
    b.sym((k, n) => { for (let i = 0; i < 4; i++) b.add(tube([[k * 0.3, 2.75 - i * 0.12, 0.7 - i * 0.45], [k * 0.85, 2.5 - i * 0.1, 0.55 - i * 0.45], [k * 1.05, 1.9, 0.5 - i * 0.42], [k * 0.95, 1.35, 0.6 - i * 0.4]], 0.045 - i * 0.005, 24), par(0, 0.7 - i * 0.45), BARK); });
    b.add(teeth(13, 0.24, 0.13, { arc: 3.0, dir: 1, seed: 2 }), 'handL', IRON, 0.78, 0.33, 0.98).add(teeth(13, 0.24, 0.13, { arc: 3.0, dir: -1, seed: 2 }), 'handL', IRON, 0.78, 0.5, 0.98).add(cyl(0.25, 0.25, 0.035, 20, true), 'handL', IRON, 0.78, 0.42, 0.96);
    // Sève à nu sur le poitrail.
    b.layer(0.026, { k: 0.05 }).ball('sap', SAP, [0, 1.85, 1.72], 0.27, { e: [1, 1.2, 0.6] }).f('sap', SAP, [0, 1.65, 1.78], [0.05, 1.3, 1.6], 0.09, 0.03).f('sap', SAP, [-0.14, 1.75, 1.75], [-0.2, 1.42, 1.6], 0.06, 0.02).f('sap', ROT, [-0.3, 2.1, 1.62], [0.3, 2.12, 1.62], 0.09).f('sap', ROT, [-0.3, 1.65, 1.62], [-0.32, 2.05, 1.6], 0.08).f('sap', ROT, [0.3, 1.65, 1.62], [0.32, 2.05, 1.6], 0.08);
    // Écorce : grandes plaques fendues, chicots de branches, mousse.
    const slab = (bn, x, y, z, w, h, rx, ry, rz, s) => { b.add(dented(w, h, 0.11, { dent: 0.05, seed: s, n: 9, bend: w * 0.75 }), bn, BARK, x, y, z, rx, ry, rz); b.add(cone(0.05 + (s % 3) * 0.02, 0.3 + (s % 4) * 0.13, 6), bn, s % 2 ? WOOD : BARK, x + Math.sin(ry) * 0.12, y + 0.1, z + Math.cos(ry) * 0.12, rx + 0.9, ry, 0.4 * (s % 3 - 1)); };
    for (let i = 0; i < 7; i++) slab('barkBack', (i % 3 - 1) * 0.62, 2.95 - Math.abs(i % 3 - 1) * 0.28, 0.85 - Math.floor(i / 3) * 0.62 - (i === 6 ? 0.1 : 0), 0.66, 0.72, -1.35, (i % 3 - 1) * 0.5, -(i % 3 - 1) * 0.25, i + 1); b.add(rock(0.2, 4), 'barkBack', MOSS, 0.1, 3.05, 0.4, 0, 0, 0, 2.2, 0.5, 1.6);
    slab('barkHead', 0, 2.93, 2.12, 0.62, 0.7, -0.95, 0, 0, 3); slab('barkHead', 0.3, 2.7, 2.1, 0.36, 0.6, -0.8, 0.9, 0.1, 5); slab('barkHead', -0.3, 2.7, 2.1, 0.36, 0.6, -0.8, -0.9, -0.1, 7); b.sym((k, n) => { b.add(tube([[k * 0.24, 2.95, 1.98], [k * 0.5, 3.3, 1.9], [k * 0.62, 3.62, 2.05]], 0.05, 14), 'barkHead', WOOD).add(tube([[k * 0.42, 3.2, 1.92], [k * 0.75, 3.35, 1.85], [k * 0.9, 3.6, 1.8]], 0.035, 12), 'barkHead', WOOD); for (let i = 0; i < 5; i++) slab('barkSide' + n, k * (0.98 + (i % 2) * 0.05), 2.3 - i * 0.24, 1.0 - (i % 2) * 0.42, 0.56, 0.52, 0, k * 1.35, k * 0.12, i + 9); });
  },
  init(e) { e.sh = e.halo('sap', 0xffb030, 2.2, 0, 0, 0.4); },
  pose(e, dt, t, f) {
    const C = prowl(e, dt, t, { w: 1.4 }, (G, { g, slow }) => { if (f.state === 'snort') { G.handR[2] += Math.max(0, Math.sin(e.stateK * 8)) * -0.4; G.handR[1] = Math.max(0, Math.cos(e.stateK * 8)) * 0.2; } if (f.state === 'grind') { G.neckR[0] = 0.35; } if (f.state === 'panting' || f.state === 'peeled') G.chestR[0] = Math.sin(t * 7) * 0.05; });
    for (const n of ['barkBack', 'barkHead', 'barkSideL', 'barkSideR']) { const on = f.parts ? has(f, n) : f.stage === 1, k = e.smooth(n, on ? 1 : 0, dt, on ? 3 : 14); if (!on && e.had?.[n] && !e.dead) { const w = e.world(n); e.fx?.debris?.(w.x, w.y, w.z, 14, [0.3, 0.2, 0.12]); e.fx?.dust?.(w.x, w.z, 8, 1); } (e.had ??= {})[n] = on; e.size(n, k); }
    const o = e.smooth('sap', f.stage >= 1 || has(f, 'sap') || f.open ? 1 : 0, dt, 5); e.size('sap', o * (1 + 0.05 * Math.sin(t * 5))); e.sh.u.uA.value *= o; e.rage = e.smooth('rage', f.stage >= 2 ? 0.8 : 0, dt, 2); e.beat = Math.max(0, Math.sin(t * 4)); if (!e.dead && e.every(dt, 1.6)) { const w = e.world('head'); e.fx?.smoke?.(w.x + Math.sin(f.heading) * 0.8, w.y, w.z + Math.cos(f.heading) * 0.8, 0.25, 0.5, 0.5); }
  },
  // La forêt le reprend : il s'effondre et l'écorce le recouvre.
  die(e, dt, s) { const k = clamp((s - 1.6) / 3); for (const n of ['barkBack', 'barkHead', 'barkSideL', 'barkSideR']) e.size(n, k * 1.15); e.size('sap', 1 - k); e.uni.uState.value.z = 0; },
  reset(e) { e.fell = false; e.had = {}; }
});
