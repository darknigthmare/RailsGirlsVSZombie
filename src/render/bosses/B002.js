// Warden : gardien-chef de Blackgate, porte de cellule en guise de bouclier, casquette fondue au crâne, projecteur sur l'épaule.
import { p, lumps } from './body.js';
import { species, has, mix } from './actor.js';
import { human, act, wield, skull, skirt } from './human.js';
import { box, cyl, plate, rect, join, links, ring, sphere, dome, dented } from './geo.js';

const SKIN = p(0x6f6a62), COAT = p(0x232a38, 'cloth'), TRIM = p(0x8d6a2c, 'metal'), LEATHER = p(0x0f0f12, 'leather'), STEEL = p(0x7d838e, 'metal'), DARK = p(0x33363d, 'metal'), RUST = p(0x5a463a, 'metal', { r: 0.7 }), BOOT = p(0xa34a16, 'weak'), LAMP = p(0xffd884, 'glow', { g: 0.9 }), ARC = p(0xfff0b0, 'glow', { g: 1.1 }), YELLOW = p(0x9a7414, 'metal', { m: 0.3 });

function face(b, H) {
  skull(b, H, { skin: SKIN, eye: 0xffc040, eyes: 1.1, ears: false }); const { y, z, r } = H;
  b.add(cyl(r * 1.12, r * 1.02, r * 0.42, 24), 'head', LEATHER, 0, y + r * 0.62, z, -0.1).add(cyl(r * 1.5, r * 1.12, r * 0.4, 28), 'head', COAT, 0, y + r * 1.0, z - r * 0.06, -0.14).add(cyl(r * 1.1, r * 1.5, r * 0.22, 28), 'head', COAT, 0, y + r * 1.3, z - r * 0.1, -0.14);
  b.add(plate([[-0.9, 0], [-0.75, 0.35], [-0.35, 0.62], [0, 0.7], [0.35, 0.62], [0.75, 0.35], [0.9, 0]].map(q => q.map(v => v * r)), 0.012, 0.006), 'head', LEATHER, 0, y + r * 0.42, z + r * 0.8, 1.95).add(sphere(r * 0.24, 10), 'head', TRIM, 0, y + r * 0.98, z + r * 1.34, 0, 0, 0, 1, 1.3, 0.5).add(cyl(r * 1.14, r * 1.14, r * 0.08, 24, true), 'head', TRIM, 0, y + r * 0.78, z, -0.1);
}
export const B002 = species('B002', {
  fit: false,
  h: 3.3, rage: 0xff8a1a, open: 0xffb040, map: { advance: 'walk', bash: 'raise', unlock: 'cast', combo: 'slam', winded: 'kneel' },
  build(b) {
    human(b, { m: 1.22, sh: 0.25, hip: 0.115, hunch: 0.05, head: 0.098, skin: SKIN, top: COAT, arms: COAT, fore: COAT, hands: LEATHER, legs: p(0x1a1e28, 'cloth'), boots: BOOT, noise: lumps(0.006, 5), face });
    const { A, H, arm: { wr } } = b; skirt(b, 'coat', COAT, { r: 0.165, len: 0.62, n: 6, y: 1.02, flare: 0.3 });
    b.bone('baton', 'handR', -wr[0], wr[1] - 0.06, wr[2]).bone('door', 'root', 0, 0.98, 0.55).bone('keys', 'handR', -wr[0], wr[1] - 0.08, wr[2]).bone('lamp', 'chest', -0.24, A + 0.1, 0);
    b.layer(0.01).f('neck', COAT, [-0.1, A + 0.04, 0.0], [0.1, A + 0.04, 0.0], 0.05, 0.05, { e: [1, 1.6, 1.4] }).f('hips', LEATHER, [-0.12, 1.02, 0], [0.12, 1.02, 0], 0.05, 0.05, { e: [1, 0.55, 3.0] });
    b.add(box(0.1, 0.07, 0.03), 'hips', TRIM, 0, 1.02, 0.155); for (let i = 0; i < 4; i++) for (const k of [-1, 1]) b.add(sphere(0.013, 8), 'chest', TRIM, k * 0.05, 1.36 - i * 0.075, 0.155 - i * 0.008);
    b.sym(k => { b.add(dome(0.115, 1.35, { dent: 0.02, seed: 3 }), 'chest', DARK, k * 0.245, A + 0.0, 0.02, 0, 0, -k * 0.5).add(box(0.13, 0.02, 0.09), 'chest', TRIM, k * 0.2, A + 0.105, 0.02, 0, 0, -k * 0.25); for (let i = 0; i < 6; i++) b.add(cyl(0.006, 0.004, 0.06, 5), 'chest', TRIM, k * (0.255 + 0.01 * i), A + 0.05, 0.065 - i * 0.018); });
    b.add(cyl(0.07, 0.05, 0.12, 18), 'lamp', DARK, -0.25, A + 0.19, 0.03, 1.57).add(cyl(0.062, 0.062, 0.012, 18), 'lamp', LAMP, -0.25, A + 0.19, 0.095, 1.57).add(cyl(0.012, 0.012, 0.12), 'lamp', DARK, -0.25, A + 0.11, 0.02);
    // Matraque électrique.
    const B = [-wr[0], wr[1] - 0.06, wr[2]]; b.add(cyl(0.018, 0.018, 0.2), 'baton', LEATHER, B[0], B[1], B[2]).add(ring(0.024, 0.01, 12), 'baton', DARK, B[0], B[1] + 0.1, B[2], 1.57).add(cyl(0.022, 0.026, 0.56), 'baton', DARK, B[0], B[1] + 0.38, B[2]); for (let i = 0; i < 5; i++) b.add(ring(0.03, 0.008, 14), 'baton', i > 1 ? ARC : TRIM, B[0], B[1] + 0.26 + i * 0.095, B[2], 1.57);
    b.add(ring(0.11, 0.008, 24), 'keys', TRIM, B[0], B[1] - 0.12, B[2], 0, 1.57); for (let i = 0; i < 9; i++) { const a = i * 0.7; b.add(join([[cyl(0.007, 0.007, 0.11, 6), 0, -0.05, 0], [ring(0.018, 0.006, 10), 0, 0.01, 0], [box(0.03, 0.02, 0.006), 0.016, -0.09, 0], [box(0.022, 0.012, 0.006), 0.012, -0.065, 0]]), 'keys', i % 3 ? TRIM : p(0xffd060, 'weak'), B[0], B[1] - 0.12 - Math.cos(a) * 0.115, B[2] + Math.sin(a) * 0.115, a, 0, 0); }
    // Porte de cellule : cadre, barreaux, guichet, verrou, numéro peint.
    const D = (g, q, x, y, z = 0, rx = 0, ry = 0, rz = 0) => b.add(g, 'door', q, x, 0.98 + y, 0.55 + z, rx, ry, rz), W = 0.72, T = 1.52;
    D(plate(rect(0, 0, W, T), 0.045, 0.014, [rect(0, 0.45, W - 0.16, 0.44)]), RUST, 0, 0); for (const k of [-1, 1]) { D(box(0.075, T + 0.04, 0.09), DARK, k * W / 2, 0); D(box(W, 0.075, 0.09), DARK, 0, k * T / 2); D(box(0.07, 0.12, 0.13), DARK, 0.36, k * 0.5); }
    for (let i = 0; i < 6; i++) D(cyl(0.015, 0.015, 0.5, 10), STEEL, -0.235 + i * 0.094, 0.45); D(box(W - 0.1, 0.035, 0.05), DARK, 0, 0.45, 0.01); D(box(0.32, 0.11, 0.04), DARK, 0, 0.02, 0.035); D(box(0.28, 0.025, 0.05), STEEL, 0, 0.05, 0.055); D(box(0.13, 0.2, 0.09), STEEL, -0.27, -0.06, 0.03); D(cyl(0.028, 0.028, 0.06, 14), TRIM, -0.27, -0.03, 0.08, 1.57);
    D(box(W - 0.1, 0.03, 0.035), YELLOW, 0, -0.17, 0.03); D(box(W - 0.1, 0.03, 0.035), YELLOW, 0, -0.66, 0.03); D(join([[box(0.035, 0.22, 0.012), -0.1, 0], [box(0.13, 0.035, 0.012), 0.06, 0.095], [box(0.13, 0.035, 0.012), 0.06, 0], [box(0.13, 0.035, 0.012), 0.06, -0.095], [box(0.035, 0.1, 0.012), 0.01, 0.05], [box(0.035, 0.1, 0.012), 0.11, -0.05]]), YELLOW, 0, -0.42, 0.034); for (let i = 0; i < 14; i++) D(sphere(0.014, 6), STEEL, (i % 2 ? 1 : -1) * W / 2, -0.68 + Math.floor(i / 2) * 0.225, 0.045);
  },
  init(e) { e.fl = e.halo('footL', 0xff7a20, 1.1, 0, 0, 0.2); e.fr = e.halo('footR', 0xff7a20, 1.1, 0, 0, 0.2); e.k = e.halo('keys', 0xffd060, 1.2, 0, -0.25, 0); },
  pose(e, dt, t, f) {
    const III = f.stage >= 2, door = !III && (!f.parts || has(f, 'shieldM')), keys = has(f, 'keys') || f.state === 'unlock', u = e.u;
    const C = act(e, dt, t, { w: 1.2, stride: III ? 0.95 : 0.6, lean: 0.05, width: 0.16, spread: 0.36 }, (G, { g, q }) => {
      if (!III && (g === 'walk' || g === 'idle')) { G.handL = [-0.16, 1.12, 0.42]; G.handR = [0.24, 1.0, 0.4]; G.shaft = [0.2, 1, 0.3]; }
      if (f.state === 'unlock') { G.handR = [0.42, 1.92, 0.1]; G.handL = [-0.2, 1.05, 0.44]; G.headR = [-0.35, -0.4, 0]; G.jaw = [0.5]; }
      if (f.state === 'bash') { G.handL = [-0.2, 1.75, 0.3]; G.handR = [0.2, 1.75, 0.3]; }
      if (f.state === 'combo') { const c = Math.sin(e.stateK * 9); G.spineR = [0.2, c * 0.6, 0]; G.handR = [0.1 + c * 0.5, 1.15 + c * 0.35, 0.72]; G.shaft = [c, 0.5, 1]; G.headR = [-0.2, -c * 0.4, 0]; }
      e.doorT = !door && !III ? [0.62, 0.78, 0.2, 0.35, 1.1, 0.25] : f.state === 'planted' ? [0.2, 0.74, 0.55, 0.45, 0.4, 0] : f.state === 'bash' ? [0, 1.62, 0.42, -0.5, 0, 0] : [0, 1.0 + (e.sw ?? 0) * 0.02, 0.5, 0.05, 0, (e.sw ?? 0) * 0.03];
    }); wield(e, C, 'baton'); e.wear('door', !III, [2.5, 3, 2]); if (!e.gone.has('door')) { const D = e.D ??= e.doorT.slice(), k = 1 - Math.exp(-dt * 9), d = e.b.door; for (let i = 0; i < 6; i++) D[i] = mix(D[i], e.doorT[i], k); d.position.set(D[0] * u, D[1] * u, D[2] * u); d.rotation.set(D[3], D[4], D[5]); }
    e.size('keys', keys ? 1 : 0).size('baton', keys ? 0 : 1); e.b.keys.rotation.set(Math.sin(t * 5) * 0.2, 0, Math.sin(t * 4) * 0.2); e.k.u.uA.value = keys ? 0.9 : 0; e.b.lamp.rotation.y = Math.sin(t * 0.8) * 0.5;
    e.drape('coat', 6, 0.165 * u, 0.62 * u, { oval: 0.12, out: 0.2 }); e.rage = e.smooth('rage', III ? 0.45 : 0, dt, 2);
    if (III && !e.dead && e.every(dt, 9)) { const w = e.world('baton'); e.fx?.sparks?.(w.x, w.y, w.z, 2, 3, null, [2.6, 2.2, 1]); }
  },
  // Porte lâchée, clés semées, lampe qui claque : la prison s'ouvre avec lui.
  die(e, dt, s) { if (s > 0.2) e.shed('door', [0.4, 1.5, 3], { spin: 2, floor: 0.08 }); if (s > 0.55) e.shed('keys', [-2.4, 4, 2]); if (s > 0.7) e.shed('baton', [-2.5, 3, 1]); if (s > 1.5 && !e.pop) { e.pop = true; const w = e.world('lamp'); e.fx?.sparks?.(w.x, w.y, w.z, 14, 4); e.shed('lamp', [-1, 2, 2]); } },
  reset(e) { e.pop = false; e.heads = 0; e.D = null; e.fell = false; }
});
