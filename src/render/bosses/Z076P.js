// Stalker Prime : chasseur de l'Underground, peau noire qui boit la lumière. On ne voit de lui que son cœur, jusqu'à ce qu'il bondisse.
import { p, lumps } from './body.js';
import { species, clamp, mix } from './actor.js';
import { human, act } from './human.js';
import { cone, sphere, teeth, ring } from './geo.js';

const HIDE = p(0x15161c, 'gland', { r: 0.12 }), SPINE = p(0x3a3d48, 'bone', { r: 0.25 }), PALE = p(0x54505c, 'gland'), HEART = p(0xff2a30, 'weak', { g: 1.2 }), EYE = p(0xff3830, 'eye', { g: 1.2 }), GUM = p(0x4a0d14, 'gland'), TOOTH = p(0xbdb59c, 'bone'), HOT = p(0xff2a30, 'glow', { g: 0.5 });

function face(b, H) {
  const { y, z, r } = H;
  // Crâne allongé sans front, quatre paires d'yeux, mâchoire fendue en trois.
  b.f('head', HIDE, [0, y + r * 0.1, z + r * 0.5], [0, y + r * 0.75, z - r * 2.1], r * 0.72, r * 0.42, { e: [0.95, 0.9, 1] }).f('head', HIDE, [0, y - r * 0.1, z + r * 0.6], [0, y - r * 0.35, z + r * 1.5], r * 0.55, r * 0.32).cut(GUM, [0, y - r * 0.75, z + r * 1.8], [0, y - r * 0.6, z + r * 0.4], r * 0.27, r * 0.22, { k: 0.01 });
  for (let i = 0; i < 6; i++) b.add(cone(r * 0.12, r * (0.55 + i * 0.09), 6), 'head', SPINE, 0, y + r * (0.75 + i * 0.12), z + r * (0.1 - i * 0.42), -0.9);
  b.sym(k => { for (let i = 0; i < 4; i++) b.add(sphere(r * (0.13 - i * 0.018), 8), 'head', EYE, k * r * (0.3 + i * 0.13), y + r * (0.02 + i * 0.14), z + r * (1.12 - i * 0.28)); }); b.add(teeth(12, r * 0.28, r * 0.42, { arc: 2.6, seed: 2, depth: 2.4, thick: 0.22 }), 'head', TOOTH, 0, y - r * 0.55, z + r * 0.95);
  b.layer(r * 0.055, { k: 0.012 }).sym((k, n) => { b.bone('mand' + n, 'jaw', k * r * 0.35, y - r * 0.45, z + r * 0.2).f('mand' + n, HIDE, [k * r * 0.4, y - r * 0.5, z + r * 0.1], [k * r * 0.22, y - r * 0.85, z + r * 1.35], r * 0.2, r * 0.12).f('mand' + n, GUM, [k * r * 0.25, y - r * 0.55, z + r * 0.3], [k * r * 0.12, y - r * 0.75, z + r * 1.2], r * 0.12, r * 0.08); for (let i = 0; i < 6; i++) b.add(cone(r * 0.07, r * 0.34, 6), 'mand' + n, TOOTH, k * r * (0.3 - i * 0.03), y - r * (0.5 + i * 0.03), z + r * (0.45 + i * 0.17), 0.15, 0, -k * 0.35); });
}
export const Z076P = species('Z076P', {
  h: 2.8, rage: 0xff2030, open: 0xff7050, map: { stalk: 'stalk', lurk: 'stalk', strike: 'raise', pounce: 'charge', lit: 'stagger', winded: 'stuck', vanish: 'stalk' },
  build(b) {
    human(b, { m: 0.92, sh: 0.2, hip: 0.1, arm: 1.42, hunch: 0.22, head: 0.095, waist: 0.62, skin: HIDE, top: HIDE, legs: HIDE, boots: HIDE, sole: false, fist: false, claws: 2.6, hand: 1.25, ribs: true, noise: lumps(0.005, 9), face, cell: 0.0115 });
    const { A } = b; b.chain('tail', 'hips', 16, [0, 0.96, -0.1], [0, 0, -1.5]);
    b.layer(0.008, { k: 0.012 }).ball('chest', HEART, [0.065, 1.285, 0.165], 0.05, { e: [1, 1.2, 0.7] }); for (let i = 0; i < 9; i++) b.add(cone(0.026 - i * 0.001, 0.17 - Math.abs(i - 3) * 0.014, 5), i < 6 ? 'chest' : 'spine', SPINE, 0, A + 0.06 - i * 0.052, 0.02 - i * 0.012 - 0.09, -1.2 - i * 0.06);
    b.sym((k, n) => { for (let i = 0; i < 4; i++) b.add(cone(0.017, 0.14 - i * 0.02, 5), 'fore' + n, SPINE, k * (b.arm.el[0] + i * 0.012), b.arm.el[1] - i * 0.06, b.arm.el[2] - 0.05 + i * 0.01, -2.2); for (let i = 0; i < 3; i++) b.add(cone(0.02, 0.12, 5), 'foot' + n, TOOTH, k * (0.115 + (i - 1) * 0.026), 0.03, 0.2, 1.57); b.f('chest', PALE, [k * 0.05, 1.36, 0.16], [k * 0.12, 1.24, 0.11], 0.014, 0.01).f('chest', PALE, [k * 0.045, 1.31, 0.165], [k * 0.12, 1.19, 0.1], 0.014, 0.01); });
    b.layer(0.011, { k: 0.02 }).f('@tail', HIDE, [0, 0.96, -0.1], [0, 0.96, -1.5], 0.062, 0.012); for (let i = 0; i < 12; i++) b.add(cone(0.02 - i * 0.001, 0.1, 5), '@tail', SPINE, 0, 1.01 - i * 0.002, -0.2 - i * 0.1, -0.7); b.add(cone(0.03, 0.26, 4), '@tail', TOOTH, 0, 0.96, -1.62, -1.57);
  },
  init(e) { e.ht = e.halo('chest', 0xff2a30, 1.3, 0.1, 0.07, 0.36); e.vis = 0; },
  pose(e, dt, t, f) {
    const u = e.u, hid = ['stalk', 'lurk', 'vanish'].includes(f.state) || f.state === 'enter' || f.state === 'walk', cloak = e.dead ? 0 : f.cloak ?? (hid ? 1 : f.state === 'strike' ? 0.45 : 0), ph = t * (f.open ? 7 : 4.4), beat = Math.pow(Math.max(0, Math.sin(ph)), 9) + 0.6 * Math.pow(Math.max(0, Math.sin(ph - 0.75)), 9); e.beat = beat;
    act(e, dt, t, { w: 0.5, stride: 1.05, lean: 0.34, width: 0.16, spread: 0.34, arms: 'claw' }, (G, { g, q, sw, k, slow }) => {
      if (g === 'stalk' || g === 'raise' || g === 'idle') { G.hips[1] = 0.66 + slow * 0.01; G.spineR = [0.5, sw * 0.12, 0]; G.chestR = [0.3, sw * 0.1, 0]; G.headR = [-0.75, Math.sin(t * 0.8) * 0.35, Math.sin(t * 0.5) * 0.2]; G.handR = [0.34, 0.3 + Math.max(0, sw) * 0.16 * k, 0.5 - sw * 0.24 * k]; G.handL = [-0.34, 0.3 + Math.max(0, -sw) * 0.16 * k, 0.5 + sw * 0.24 * k]; }
      if (g === 'raise') { G.hips[1] = 0.55; G.hips[2] = -0.12; G.handR = [0.55, 1.15, 0.15]; G.handL = [-0.55, 1.15, 0.15]; G.headR = [-0.7, 0, 0]; G.jaw = [0.6]; }
      if (g === 'charge') { G.hipsR = [1.0, 0, 0]; G.spineR = [0.1, 0, 0]; G.headR = [-1.1, 0, 0]; G.handR = [0.3, 1.1, 1.1]; G.handL = [-0.3, 1.1, 1.1]; G.footR = [0.14, 0.5, -0.75]; G.footL = [-0.14, 0.4, -0.85]; G.toeR = G.toeL = [1.2, 0]; G.jaw = [0.8]; }
      if (f.state === 'lit') { G.handR = [0.12, 1.62, 0.38]; G.handL = [-0.16, 1.55, 0.36]; G.headR = [0.2, 0.7, 0.2]; G.spineR = [-0.25, -0.3, 0]; }
      if (f.state === 'winded') { G.handR = [0.3, 0.1, 0.62]; G.handL = [-0.3, 0.1, 0.7]; G.elbow = [1, 0.3, -0.3]; }
    });
    const o = 0.25 + 0.5 * (e.C.jaw?.[0] ?? 0) + 0.05 * Math.sin(t * 5); e.b.mandL.rotation.y = o * 0.9; e.b.mandR.rotation.y = -o * 0.9; const sw = Math.sin(t * 1.8); e.arc('tail', [0, 0.02 * u, -0.1 * u], [0, 0.1 * u, -0.5 * u], [sw * 0.45 * u, (e.dead ? -0.85 : 0.25 + 0.15 * Math.sin(t * 1.3)) * u, -1.25 * u], [sw * 0.3 * u, 0.35 * u, -0.25 * u], { wave: 0.04 * u, phase: t * 3 });
    e.cloak = e.smooth('cloak', clamp(cloak) * 0.965, dt, f.state === 'vanish' ? 2.5 : 9); e.mesh.castShadow = e.cloak < 0.5; e.uni.uState.value.y *= 1 - e.cloak * 0.75; e.ht.u.uA.value = (e.dead ? Math.max(0, 1 - e.dt) : 1) * beat * mix(0.7, 0.42, e.cloak) + e.openK * 0.5; e.rage = e.smooth('rage', f.stage >= 2 ? 0.6 : 0, dt, 2);
    if (e.step === 1) e.fx?.ring?.(f.x, f.z, 1.3, [0.25, 0.32, 0.42], 0.9, 0.06);
  },
  // Le feu qui le portait s'échappe d'un coup : il reste une carcasse de charbon.
  die(e, dt, s, f) { if (s < 1.4 && e.every(dt, 40)) { const w = e.world('chest'); e.fx?.fire?.(w.x, w.y, w.z, 1.1); } if (s > 1.4 && !e.pop) { e.pop = true; const w = e.world('chest'); e.fx?.explosion?.(w.x, w.y, w.z, 0.7); e.fx?.ring?.(f.x, f.z, 5, [2.2, 0.9, 0.2], 0.6); } e.char = clamp(s / 1.4); },
  reset(e) { e.pop = false; e.heads = 0; e.fell = false; }
});
