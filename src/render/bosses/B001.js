// Executioner : bourreau de Blackgate, cagoule fondue au visage, hache taillée dans une porte de cellule.
import { p, lumps } from './body.js';
import { species } from './actor.js';
import { human, act, wield, skull } from './human.js';
import { box, cyl, plate, rect, join, links, cloth, ring, sphere, cone, dented, dome } from './geo.js';

const SKIN = p(0x6b5546), RAW = p(0x7a3a30), HOOD = p(0x17141a, 'leather'), PANTS = p(0x1d1e24, 'cloth'), BOOT = p(0x0e0d0f, 'leather'), IRON = p(0x53555c, 'metal'), STEEL = p(0xa4a8b2, 'metal', { r: 0.3 }), RUST = p(0x4a3a34, 'metal', { r: 0.7 }), APRON = p(0x3b2119, 'leather'), BRASS = p(0x8d6a2c, 'metal'), CAR = p(0x6b1718, 'metal', { m: 0.4 }), GLASS = p(0x0a0d12, 'smooth', { r: 0.08 }), FACE = p(0x8a4638, 'weak', { g: 0.5 });

export function cellAxe(b, bone, x, y, z) {
  // Lame : une demi-porte à barreaux, tranchant forgé, serrure et guichet encore en place.
  const blade = [[-0.02, -0.3], [0.36, -0.42], [0.52, -0.5], [0.6, -0.2], [0.62, 0.05], [0.58, 0.32], [0.5, 0.52], [0.36, 0.44], [-0.02, 0.32]], holes = [0, 1, 2, 3].map(i => rect(0.09 + i * 0.085, 0.13, 0.045, 0.27));
  const edge = [[0.5, -0.5], [0.585, -0.56], [0.7, -0.22], [0.725, 0.05], [0.68, 0.34], [0.56, 0.6], [0.5, 0.52], [0.58, 0.32], [0.62, 0.05], [0.6, -0.2]];
  const at = (g, q, X, Y, Z = 0, rx = 0, ry = 0, rz = 0) => b.add(join([[g, X, Y, Z, rx, ry, rz]]), bone, q, x, y, z, 0, -Math.PI / 2, 0);
  at(plate(blade, 0.05, 0.012, holes), RUST, 0.03, 0.82); at(plate(edge, 0.022, 0.012), STEEL, 0.03, 0.82);
  for (let i = 0; i < 4; i++) at(cyl(0.013, 0.013, 0.3, 8), IRON, 0.12 + i * 0.085, 0.95); at(box(0.2, 0.1, 0.075), IRON, 0.18, 0.62); at(cyl(0.018, 0.018, 0.09, 10), BRASS, 0.24, 0.62, 0, 1.57); at(box(0.24, 0.03, 0.07), IRON, 0.2, 0.74); at(box(0.24, 0.03, 0.07), IRON, 0.2, 1.13);
  for (const Y of [0.58, 0.84, 1.1]) { at(box(0.13, 0.05, 0.1), IRON, 0.02, Y); at(cyl(0.014, 0.014, 0.12, 6), STEEL, 0.05, Y, 0, 1.57); } for (let i = 0; i < 5; i++) for (const s of [-1, 1]) at(sphere(0.011, 6), STEEL, 0.44 + Math.sin(i) * 0.02, 0.5 + i * 0.15, s * 0.035);
  b.add(cyl(0.026, 0.03, 1.55, 10), bone, RUST, x, y + 0.42, z).add(cone(0.05, 0.16, 8), bone, STEEL, x, y + 1.26, z).add(sphere(0.045), bone, IRON, x, y - 0.37, z); for (let i = 0; i < 9; i++) b.add(ring(0.031, 0.009, 10), bone, HOOD, x, y - 0.12 + i * 0.035, z, 1.57 + 0.25, 0, 0);
}

export const B001 = species('B001', {
  h: 3.6, rage: 0xff4a12, open: 0xffa030,
  build(b) {
    human(b, { m: 1.42, sh: 0.285, hip: 0.125, arm: 1.12, hunch: 0.1, head: 0.092, skin: SKIN, legs: PANTS, boots: BOOT, fore: SKIN, noise: lumps(0.012, 3.4), belly: 0.03, skull: { skin: RAW, eye: 0xff2a10, eyes: 1.3, ears: false, fangs: 1.2 } });
    const { H } = b; b.bone('hood', 'head', 0, H.y, H.z).bone('weapon', 'handR', -b.arm.wr[0], b.arm.wr[1] - 0.07, b.arm.wr[2] + 0.01).bone('shield', 'foreL', b.arm.wr[0] + 0.05, b.arm.wr[1] + 0.12, b.arm.wr[2]).bone('padR', 'chest', -0.3, b.A + 0.06, 0.04).bone('face', 'head', 0, H.y, H.z + 0.1);
    b.chain('apron', 'hips', 6, [0, 0.98, 0.13], [0, -0.68, 0]).chain(['cuffR', 'cuffL', 'keys'], ['handR', 'handL', 'hips'], 6, [0, 0, 0], [0, -0.42, 0]);
    // Cagoule de cuir : pointe retombée, coutures, deux fentes, bavette sur les épaules.
    const r = H.r; b.layer(0.0085, { k: 0.03 }).ball('hood', HOOD, [0, H.y + r * 0.3, H.z - r * 0.05], r * 1.2, { e: [0.92, 1, 1.05] }).f('hood', HOOD, [0, H.y + r * 0.9, H.z - r * 0.3], [0.01, H.y + r * 2, H.z - r * 1.1], r * 0.8, r * 0.16).f('hood', HOOD, [0.01, H.y + r * 2, H.z - r * 1.1], [0.05, H.y + r * 2.1, H.z - r * 2.0], r * 0.2, r * 0.05).f('hood', HOOD, [0, H.y - r * 0.3, H.z + r * 0.18], [0, H.y - r * 1.5, H.z - r * 0.2], r * 0.98, r * 1.5, { e: [1, 1, 0.9] });
    b.sym(k => b.cut(p(0x050304, 'gland'), [k * r * 0.18, H.y - r * 0.06, H.z + r * 1.2], [k * r * 0.62, H.y + r * 0.06, H.z + r * 1.05], r * 0.13, r * 0.08, { k: 0.008 }).add(sphere(r * 0.13, 10), 'hood', p(0xff2408, 'eye', { g: 1.4 }), k * r * 0.4, H.y, H.z + r * 0.99)); for (let i = 0; i < 6; i++) b.add(cyl(0.003, 0.003, 0.036, 5), 'hood', BRASS, 0, H.y - r * (0.4 + i * 0.22), H.z + r * 1.17 - i * 0.005, 0, 0, i % 2 ? 1.1 : 2.0);
    b.add(ring(r * 1.12, 0.012, 24), 'hood', IRON, 0, H.y - r * 1.2, H.z - r * 0.05, 1.5, 0, 0, 1.05, 1.0, 1);
    b.ball('face', FACE, [0, 0, 0], 0.001);
    // Harnais, épaulière en grille de cellule, ceinture à clés, menottes.
    b.layer(0.01, { k: 0.02 }).f('hips', APRON, [-0.14, 0.985, 0.0], [0.14, 0.985, 0.0], 0.05, 0.05, { e: [1, 0.6, 3.3] }); b.sym(k => b.f('chest', APRON, [k * 0.17, b.A + 0.1, 0.02], [k * 0.13, 1.38, 0.17], 0.024).f('chest', APRON, [k * 0.13, 1.38, 0.17], [k * 0.05, 1.285, 0.19], 0.024).f('chest', APRON, [k * 0.05, 1.245, 0.19], [k * 0.13, 1.13, 0.165], 0.024).f('chest', APRON, [k * 0.13, 1.13, 0.165], [k * 0.21, 1.1, 0.06], 0.024));
    b.add(ring(0.055, 0.014, 18), 'chest', IRON, 0, 1.265, 0.222, 0.15, 0, 0); b.add(box(0.13, 0.09, 0.05), 'hips', BRASS, 0, 0.985, 0.215, -0.1, 0, 0);
    b.add(dome(0.175, 1.5, { dent: 0.035, seed: 4 }), 'padR', IRON, -0.31, b.A - 0.01, 0.045, 0, 0, 0.5, 1, 0.95, 1.05).add(dome(0.16, 1.5, { dent: 0.04, seed: 9 }), 'padR', RUST, -0.37, b.A - 0.1, 0.045, 0, 0, 0.9); for (let i = 0; i < 5; i++) { const a = -1 + i * 0.42; b.add(cone(0.022, 0.16, 7), 'padR', STEEL, -0.31 - Math.sin(0.5 + a * 0.6) * 0.23, b.A - 0.01 + Math.cos(0.5 + a * 0.6) * 0.225, 0.045 + (i % 2 ? 0.07 : -0.05), (i % 2 ? 0.3 : -0.2), 0, 0.5 + a * 0.6); }
    b.sym((k, n) => { const X = k * (b.arm.wr[0] - 0.006), Y = b.arm.wr[1] + 0.05; b.add(cyl(0.055, 0.052, 0.075, 18), 'fore' + n, IRON, X, Y, b.arm.wr[2] - 0.004).add(cyl(0.06, 0.06, 0.014, 18), 'fore' + n, STEEL, X, Y + 0.035, b.arm.wr[2] - 0.004).add(cyl(0.06, 0.06, 0.014, 18), 'fore' + n, STEEL, X, Y - 0.035, b.arm.wr[2] - 0.004); for (let i = 0; i < 3; i++) b.add(box(0.13, 0.03, 0.012), 'shin' + n, APRON, k * 0.145, 0.2 + i * 0.07, 0.045); });
    b.add(links(0.42, 0.024), '@cuffR', IRON); b.add(cloth(0.36, 0.68, { rag: 0.22, fold: 0.012, folds: 2.5, wrap: 0.3, seed: 5, nx: 16, ny: 20 }), '@apron', APRON, 0, 0.98, 0.17);
    cellAxe(b, 'weapon', -b.arm.wr[0], b.arm.wr[1] - 0.07, b.arm.wr[2] + 0.01);
    // Bouclier : tout un avant de voiture arraché.
    const S = [b.arm.wr[0] + 0.05, b.arm.wr[1] + 0.12, b.arm.wr[2]], sh = (g, q, x, y, z, rx = 0, ry = 0, rz = 0) => b.add(g, 'shield', q, S[0] + x, S[1] + y, S[2] + z, rx, ry, rz);
    sh(dented(0.98, 0.62, 0.05, { bend: 1.3, dent: 0.03, seed: 2, n: 18 }), CAR, 0, 0.2, 0.13); sh(dented(0.98, 0.34, 0.05, { bend: 1.2, dent: 0.035, seed: 6, n: 14 }), CAR, 0, -0.3, 0.15, 0.25); sh(box(1.02, 0.09, 0.09), STEEL, 0, -0.42, 0.22); for (let i = 0; i < 7; i++) sh(box(0.5, 0.014, 0.03), IRON, 0, -0.32 + i * 0.026, 0.22); for (const k of [-1, 1]) { sh(cyl(0.085, 0.07, 0.07, 18), STEEL, k * 0.37, -0.24, 0.2, 1.57); sh(cyl(0.07, 0.07, 0.02, 18), k > 0 ? GLASS : p(0xffd9a0, 'glow', { g: 0.5 }), k * 0.37, -0.24, 0.245, 1.57); } sh(box(0.34, 0.09, 0.012), p(0xc9c4b0, 'smooth'), 0, -0.43, 0.275, 0, 0, 0.12); sh(box(0.72, 0.03, 0.03), RUST, 0, 0.45, 0.06, 0, 0, 0.1);
  },
  init(e) { e.weak = e.halo('face', 0xff6a20, 1.5, 0, 0, 0.1); },
  pose(e, dt, t, f) {
    const III = f.stage >= 2, shield = f.shield > 0, C = act(e, dt, t, { w: 1.4, stride: 0.95, lean: 0.12, width: 0.17, spread: 0.46, arms: 'wide' }, (G, { g, q }) => {
      if (g === 'raise' && III) G.chestR[0] -= 0.1 * Math.sin(t * 14) * q; if (g === 'idle' || g === 'walk') { G.handR = [0.5, 0.98, 0.16]; G.shaft = [0.25, 0.8, -0.75]; G.edge = [0.2, 0.4, 1]; }
      if (g === 'charge') { G.handR = [0.4, 1.62, -0.06]; G.shaft = [-0.1, 0.35, -1]; G.edge = [0, 1, 0.4]; }
      if (shield && !['kneel', 'dead'].includes(g)) { G.handL = g === 'roar' ? [-0.42, 1.75, 0.35] : [-0.24, 0.96, 0.46]; G.spineR[1] += 0.12; }
    }); wield(e, C);
    // Le bouclier reste face au tireur, quoi que fasse le bras.
    if (!e.gone.has('shield')) { e.face('shield', 0, 1, 0.12, 0.25, -0.05, 1); }
    e.wear('shield', shield, [-1.5, 3.5, 4]).wear('hood', !III, [1.2, 5, -2]); e.rage = e.smooth('rage', III ? 0.8 : 0, dt, 2); if (!e.gone.has('shield')) e.size('shield', 0.86);
    e.hang('apron', 0, 0.02 * e.u, 0.13 * e.u, 0.68 * e.u, { sway: 0.03, stiff: 1.6, out: 0.12 }); e.hang('cuffR', 0, -0.0, 0, 0.4 * e.u, { sway: 0.1, phase: 1 }); e.hang('cuffL', 0, 0, 0, 0.42 * e.u, { sway: 0.1, phase: 3 }); e.hang('keys', 0.24 * e.u, 0.02 * e.u, 0.1 * e.u, 0.2 * e.u, { sway: 0.12, phase: 2 });
    if (e.every(dt, III ? 5 : 0) && !e.dead) { const w = e.world('head'); e.fx?.smoke?.(w.x, w.y, w.z + 0.3, 0.12, 0.3, 0.3); }
    e.weak.u.uA.value *= III ? 1 : 0.5;
  },
  // Il tombe en travers du rail ; la hache reste plantée.
  die(e, dt, s) { if (s > 0.35 && !e.gone.has('weapon')) { e.shed('weapon', [0.5, 1, 3.2], { spin: 0, keep: 99, floor: 0.9 }); } const w = e.pieces.find(q => q.name === 'weapon'); if (w) { w.B.rotation.x += (2.7 - w.B.rotation.x) * Math.min(1, dt * 6); if (w.still && !e.planted) { e.planted = true; e.fx?.sparks?.(w.B.position.x, 0.2, w.B.position.z, 30, 8); } } },
  reset(e) { e.planted = e.fell = false; }
});
