// General : chef de la police mort debout, tribune blindée, cape, porte-voix greffé à la gorge, radio et gyrophares sur le dos.
import { p, lumps } from './body.js';
import { species, has } from './actor.js';
import { human, act, wield, skull, skirt } from './human.js';
import { box, cyl, plate, rect, join, ring, sphere, cloth, dented, cone, tube, dome } from './geo.js';

const SKIN = p(0x7e7668), NAVY = p(0x18213a, 'cloth'), GOLD = p(0xa9812e, 'metal', { r: 0.35 }), RED = p(0x6a1418, 'cloth'), BLACK = p(0x101116, 'leather'), STEEL = p(0x9fa4ae, 'metal', { r: 0.25 }), RADIO = p(0x3a4436, 'metal', { m: 0.5 }), WHITE = p(0xb4b0a4, 'cloth'), BLUE = p(0x2a62ff, 'glow', { g: 1.2 }), REDL = p(0xff2418, 'glow', { g: 1.2 }), PLATE = p(0x4c5260, 'metal'), SAND = p(0x6f6248, 'cloth'), FLARE = p(0xff5030, 'glow', { g: 1.6 });

function face(b, H) {
  skull(b, H, { skin: SKIN, eye: 0xffa030, eyes: 0.9 }); const { y, z, r } = H;
  b.add(cyl(r * 1.1, r * 1.0, r * 0.4, 24), 'head', NAVY, 0, y + r * 0.62, z, -0.1).add(cyl(r * 1.62, r * 1.1, r * 0.42, 28), 'head', NAVY, 0, y + r * 1.0, z - r * 0.02, -0.12).add(cyl(r * 1.0, r * 1.62, r * 0.24, 28), 'head', NAVY, 0, y + r * 1.32, z - r * 0.05, -0.12).add(cyl(r * 1.13, r * 1.12, r * 0.14, 24, true), 'head', GOLD, 0, y + r * 0.72, z, -0.1).add(plate([[-0.95, 0], [-0.75, 0.4], [-0.35, 0.68], [0, 0.76], [0.35, 0.68], [0.75, 0.4], [0.95, 0]].map(q => q.map(v => v * r)), 0.01, 0.005), 'head', BLACK, 0, y + r * 0.42, z + r * 0.8, 1.95);
  b.add(plate(Array.from({ length: 16 }, (_, i) => { const a = i / 16 * 6.283 + 1.57, q = r * (i % 2 ? 0.2 : 0.42); return [Math.cos(a) * q, Math.sin(a) * q]; }), 0.012, 0.004), 'head', GOLD, 0, y + r * 1.02, z + r * 1.5, -0.35);
  // Moustache et porte-voix greffé à la gorge.
  b.sym(k => b.f('head', WHITE, [k * r * 0.05, y - r * 0.42, z + r * 1.0], [k * r * 0.5, y - r * 0.55, z + r * 0.78], r * 0.12, r * 0.04)); b.add(cyl(r * 0.75, r * 0.2, r * 0.9, 20, true), 'jaw', GOLD, r * 0.5, y - r * 1.25, z + r * 1.0, 1.35, 0, -0.5).add(tube([[r * 0.4, y - r * 1.2, z + r * 0.6], [r * 0.2, y - r * 1.5, z + r * 0.3], [0, y - r * 1.9, z]], r * 0.1), 'jaw', BLACK);
}
export const B004 = species('B004', {
  h: 2.7, rage: 0xff5020, open: 0xffc050, map: { order: 'cast', command: 'idle', exposed: 'stagger', designate: 'raise', reloading: 'stagger' },
  build(b) {
    human(b, { m: 0.98, sh: 0.205, hip: 0.095, hunch: 0.02, head: 0.094, waist: 0.9, skin: SKIN, top: NAVY, arms: NAVY, fore: NAVY, hands: WHITE, legs: p(0x141a2c, 'cloth'), boots: BLACK, noise: lumps(0.004, 6), face });
    const { A, arm: { wr } } = b; skirt(b, 'coat', NAVY, { r: 0.125, len: 0.5, n: 6, y: 1.0, flare: 0.35, rag: 0.12 });
    b.chain(['cape0', 'cape1', 'cape2'], 'chest', 8, [0, A + 0.04, -0.1], [0, -1.25, 0]).bone('sabre', 'handR', -wr[0], wr[1] - 0.06, wr[2]).bone('flare', 'handL', wr[0], wr[1] - 0.06, wr[2]).bone('pack', 'chest', 0, A - 0.12, -0.16).bone('beacon', 'pack', 0, A + 0.32, -0.2).bone('podium', 'root', 0, 0, 0).bone('medals', 'chest', 0.09, 1.33, 0.14).bone('armor', 'chest', 0, 1.3, 0);
    b.layer(0.009).f('neck', NAVY, [-0.07, A + 0.05, 0.0], [0.07, A + 0.05, 0.0], 0.04, 0.04, { e: [1, 1.5, 1.4] }).f('chest', RED, [0.17, A + 0.05, 0.07], [-0.1, 1.06, 0.125], 0.02, 0.022, { e: [1.4, 1, 0.8] }).f('hips', BLACK, [-0.09, 1.0, 0], [0.09, 1.0, 0], 0.035, 0.035, { e: [1, 0.7, 3.4] });
    b.add(box(0.08, 0.06, 0.02), 'hips', GOLD, 0, 1.0, 0.125).add(cloth(0.36, 1.25, { rag: 0.3, fold: 0.03, folds: 3, seed: 6, nx: 12, ny: 24, flare: 0.8 }), '@cape0', RED, 0, A + 0.04, -0.1);
    b.sym(k => { b.add(box(0.15, 0.025, 0.11), 'chest', GOLD, k * 0.205, A + 0.075, 0, 0, 0, -k * 0.2); for (let i = 0; i < 16; i++) { const a = i / 15 * 3.14 - 1.57; b.add(cyl(0.007, 0.004, 0.08, 5), 'chest', GOLD, k * (0.265 + Math.cos(a) * 0.02), A + 0.02, Math.sin(a) * 0.055, 0, 0, k * 0.18); } for (let i = 0; i < 4; i++) b.add(sphere(0.012, 8), 'chest', GOLD, k * 0.045, 1.38 - i * 0.075, 0.125 - i * 0.006); });
    // Médailles : le point faible.
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) b.add(box(0.03, 0.022, 0.008), 'medals', [RED, BLUE, GOLD][(i + j) % 3], 0.06 + i * 0.033, 1.38 - j * 0.026, 0.128, -0.1); for (let i = 0; i < 4; i++) b.add(cyl(0.017, 0.017, 0.01, 12), 'medals', p(0xffc050, 'weak'), 0.055 + i * 0.026, 1.285 - (i % 2) * 0.012, 0.132, 1.4);
    // Cuirasse de la phase II.
    b.add(dome(0.2, 1.5, { dent: 0.02, seed: 5 }), 'armor', PLATE, 0, 1.3, 0.02, 1.57, 0, 0, 0.98, 0.72, 1.05); b.sym(k => b.add(dome(0.09, 1.4, { dent: 0.03, seed: 7 }), 'armor', PLATE, k * 0.22, A + 0.03, 0, 0, 0, -k * 0.5));
    const P = (g, q, x, y, z, rx = 0, ry = 0, rz = 0) => b.add(g, 'pack', q, x, A - 0.12 + y, -0.2 + z, rx, ry, rz); P(box(0.26, 0.34, 0.14), RADIO, 0, 0, -0.02); P(box(0.2, 0.1, 0.02), BLACK, 0, 0.08, -0.1); for (let i = 0; i < 4; i++) P(cyl(0.013, 0.013, 0.02, 10), GOLD, -0.07 + i * 0.045, -0.06, -0.1, 1.57); P(cyl(0.006, 0.003, 0.85, 6), BLACK, 0.11, 0.55, -0.03, -0.12, 0, -0.12); P(cyl(0.006, 0.003, 0.65, 6), BLACK, -0.11, 0.46, -0.03, -0.12, 0, 0.16); P(box(0.36, 0.045, 0.06), BLACK, 0, 0.33, -0.02); b.sym(k => P(cone(0.09, 0.14, 16), RADIO, k * 0.19, 0.12, 0.03, -1.57)); P(cyl(0.012, 0.012, 0.18), BLACK, 0, 0.25, -0.02);
    b.add(cyl(0.05, 0.055, 0.08, 16), 'beacon', BLUE, 0.12, A + 0.28, -0.22).add(cyl(0.05, 0.055, 0.08, 16), 'beacon', REDL, -0.12, A + 0.28, -0.22);
    b.add(cyl(0.013, 0.015, 0.16, 8), 'sabre', BLACK, -wr[0], wr[1] - 0.06, wr[2]).add(ring(0.055, 0.008, 16, 3.3), 'sabre', GOLD, -wr[0], wr[1] - 0.05, wr[2] + 0.01, 0, 1.57, 1.57).add(plate([[-0.012, 0], [0.012, 0], [0.03, 0.4], [0.075, 0.86], [0.03, 0.72], [0.004, 0.4]], 0.006, 0.004), 'sabre', STEEL, -wr[0], wr[1] + 0.03, wr[2], 0, -1.57);
    b.add(cyl(0.016, 0.016, 0.2, 10), 'flare', REDL, wr[0], wr[1] - 0.02, wr[2]).add(sphere(0.04, 10), 'flare', FLARE, wr[0], wr[1] + 0.1, wr[2]);
    // Tribune : pupitre blindé, sacs de sable, étoile dorée.
    const D = (g, q, x, y, z, rx = 0, ry = 0, rz = 0) => b.add(g, 'podium', q, x, y, 0.42 + z, rx, ry, rz); D(dented(0.62, 0.58, 0.05, { bend: 0.6, dent: 0.012, seed: 4 }), PLATE, 0, 0.32, 0.05, 0.06); D(box(0.5, 0.03, 0.24), BLACK, 0, 0.62, -0.04, 0.25); D(plate(Array.from({ length: 10 }, (_, i) => { const a = i / 10 * 6.283 + 1.57, q = i % 2 ? 0.055 : 0.14; return [Math.cos(a) * q, Math.sin(a) * q]; }), 0.012, 0.006), GOLD, 0, 0.38, 0.095); for (let r = 0; r < 2; r++) for (let i = 0; i < 6 - r; i++) D(sphere(0.12, 12), SAND, (i - (5 - r) / 2) * 0.17, 0.05 + r * 0.09, 0.12 + Math.abs(i - 2.5) * -0.03, 0, i, 0, 1, 0.5, 0.75);
    for (const k of [-1, 0, 1]) D(tube([[k * 0.07, 0.62, -0.04], [k * 0.06, 0.72, 0], [k * 0.02, 0.8, -0.08]], 0.006), BLACK, 0, 0, 0), D(sphere(0.02, 10), STEEL, k * 0.02, 0.8, -0.08);
  },
  init(e) { e.md = e.halo('medals', 0xffb840, 1.1, 0.03, 0, 0.08); e.bl = e.halo('beacon', 0x2a62ff, 0.8, 0.18, -0.05, -0.03); e.rd = e.halo('beacon', 0xff2418, 0.8, -0.18, -0.05, -0.03); e.fw = e.halo('flare', 0xff5a30, 1.6, 0, 0.16, 0); },
  pose(e, dt, t, f) {
    const u = e.u, C = act(e, dt, t, { w: 0.6, stride: 0.75, lean: -0.02, width: 0.11, spread: 0.3 }, (G, { g, q, slow }) => {
      if (g === 'idle' || g === 'walk') { G.chestR[0] = -0.08; G.handR = [0.27, 0.92, 0.08]; G.shaft = [0.05, 0.2, 1]; G.edge = [0, -1, 0.2]; G.handL = [-0.16, 1.02, -0.14]; G.headR = [-0.08, Math.sin(t * 0.7) * 0.4, 0]; }
      if (f.state === 'order') { const c = Math.sin(e.stateK * 3.2); G.handR = [0.22 + c * 0.2, 1.62 + c * 0.1, 0.5]; G.shaft = [c * 0.4, 0.5, 1]; G.handL = [-0.24, 1.0, 0.42]; G.jaw = [0.25 + 0.35 * Math.abs(Math.sin(t * 9))]; G.spineR = [0.05, c * 0.15, 0]; }
      if (f.state === 'designate') { G.handL = [-0.14, 2.05, 0.1]; G.handR = [0.3, 1.45, 0.62]; G.shaft = [0, 0.05, 1]; G.headR = [-0.15, 0, 0]; G.jaw = [0.5]; G.spineR = [-0.1, 0, 0]; }
      if (f.state === 'exposed') { G.handR = [0.24, 1.5, 0.34]; G.handL = [-0.24, 1.55, 0.3]; G.headR = [0.1, slow * 0.6, 0.2]; G.shaft = [-1, 0.6, 0]; }
    }); wield(e, C, 'sabre');
    e.drape('coat', 6, 0.125 * u, 0.5 * u, { oval: 0.1, out: 0.16 }); for (let i = 0; i < 3; i++) e.hang('cape' + i, (i - 1) * 0.13 * u, 0.19 * u, -0.1 * u, 1.25 * u, { out: -0.16, sway: 0.05, stiff: 1.1, phase: i * 0.8 });
    const a = Math.max(0, Math.sin(t * 5)), b = Math.max(0, -Math.sin(t * 5)), on = e.dead ? 0 : 1; e.bl.u.uA.value = a * on; e.rd.u.uA.value = b * on; e.md.u.uA.value *= 1.2; e.size('medals', !f.parts || has(f, 'medals') || f.open ? 1 : 0.8).size('armor', e.smooth('armor', f.stage === 1 ? 1 : 0, dt, 4)); const fl = f.state === 'designate'; e.size('flare', fl ? 1 : 0); e.fw.u.uA.value = fl ? 1.1 + Math.sin(t * 31) * 0.3 : 0; if (fl && e.every(dt, 30)) { const w = e.world('flare'); e.fx?.sparks?.(w.x, w.y + 0.2, w.z, 2, 3, null, [3, 0.7, 0.3]); e.fx?.smoke?.(w.x, w.y + 0.3, w.z, 0.2, 0.4, 0.25); }
    e.rage = e.smooth('rage', f.stage >= 2 ? 0.35 : 0, dt, 2);
  },
  // Il salue une dernière fois, puis bascule par-dessus sa tribune.
  die(e, dt, s) { if (s > 0.8) e.shed('sabre', [-1, 3, 2]); if (s > 1.5) e.shed('podium', [0.4, 1.6, 2], { spin: 2, floor: 0.1 }); if (s > 1.7) e.shed('pack', [0.6, 2.4, -1], { floor: 0.2 }); },
  reset(e) { e.fell = false; }
});
