// Patient Zero : le premier malade. Un survivant en blouse d'hôpital, jusqu'à ce que son visage se fende et que sa cage thoracique s'ouvre.
import * as T from 'three';
import { p, lumps } from './body.js';
import { species, has, mix, clamp, ease } from './actor.js';
import { human, act, skirt } from './human.js';
import { cone, sphere, cloth, box, cyl, tube, ring, teeth } from './geo.js';

const PALE = p(0x9c8d80), CALM = p(0xb79a86), GOWN = p(0x8fa7a6, 'cloth'), PANTS = p(0x5f7674, 'cloth'), STEEL = p(0x9aa0a4, 'metal', { r: 0.3 }), INK = p(0x3c5a6e, 'cloth'), GUMP = p(0xc8ccc4, 'smooth', { r: 0.5 }), LEAD = p(0x24282c, 'smooth'), BAND = p(0xb6ad98, 'cloth'), RAW = p(0x7a2020, 'gland'), DEEP = p(0x2c0709, 'gland'), HEART = p(0xb02a30, 'weak', { g: 0.9 }), RIB = p(0xb3a383, 'bone'), HAIR = p(0x241c17, 'fur'), VEIN = p(0x8b5cf6, 'glow', { g: 0.35 }), EYE = p(0x8b5cf6, 'eye', { g: 0.8 }), TAG = p(0xc9c4b0, 'smooth'), TUBE = p(0x9fb0a8, 'smooth');

function face(b, H) {
  const { y, z, r } = H;
  // Sous le masque : une gueule verticale bordée de dents.
  b.ball('head', PALE, [0, y + r * 0.2, z - r * 0.15], r * 0.95, { e: [0.85, 1.02, 1.05] }).cut(DEEP, [0, y + r * 0.7, z + r * 0.9], [0, y - r * 0.7, z + r * 0.9], r * 0.3, r * 0.3, { k: 0.01 }).f('head', RAW, [0, y + r * 0.5, z + r * 0.3], [0, y - r * 0.5, z + r * 0.35], r * 0.2, r * 0.24); b.f('jaw', PALE, [0, y - r * 0.7, z + r * 0.1], [0, y - r * 0.8, z + r * 0.4], r * 0.2);
  b.add(sphere(r * 0.13, 10), 'head', EYE, 0, y + r * 0.35, z + r * 0.52).add(sphere(r * 0.09, 10), 'head', EYE, 0.012, y - r * 0.05, z + r * 0.55).add(sphere(r * 0.07, 10), 'head', EYE, -0.01, y - r * 0.32, z + r * 0.56);
  b.bone('faceL', 'head', 0.055, y, z + 0.02).bone('faceR', 'head', -0.055, y, z + 0.02);
  // Deux moitiés d'un visage paisible d'adulte.
  b.sym((k, n) => { const q = 'face' + n; b.layer(r * 0.055, { k: 0.012 }); b.ball(q, CALM, [k * r * 0.42, y + r * 0.22, z + r * 0.42], r * 0.6, { e: [0.72, 1.12, 0.86] }).f(q, CALM, [k * r * 0.18, y - r * 0.55, z + r * 0.62], [k * r * 0.42, y - r * 0.3, z + r * 0.52], r * 0.24, r * 0.3).f(q, CALM, [k * r * 0.09, y + r * 0.1, z + r * 0.92], [k * r * 0.09, y - r * 0.2, z + r * 1.04], r * 0.07, r * 0.1).f(q, HAIR, [k * r * 0.18, y + r * 0.98, z + r * 0.5], [k * r * 0.62, y + r * 0.72, z + r * 0.18], r * 0.2, r * 0.26).f(q, HAIR, [k * r * 0.16, y + r * 0.26, z + r * 0.92], [k * r * 0.45, y + r * 0.26, z + r * 0.8], r * 0.035).f(q, p(0x7a4a42), [k * r * 0.03, y - r * 0.44, z + r * 0.86], [k * r * 0.2, y - r * 0.42, z + r * 0.8], r * 0.05, r * 0.03).cut(p(0x2a1c18, 'gland'), [k * r * 0.3, y + r * 0.08, z + r * 1.05], [k * r * 0.3, y + r * 0.08, z + r * 0.88], r * 0.1, r * 0.09, { k: 0.008 }); b.add(sphere(r * 0.095, 12), q, p(0xb8b2a6, 'smooth'), k * r * 0.3, y + r * 0.08, z + r * 0.86).add(sphere(r * 0.045, 8), q, p(0x20303a, 'smooth'), k * r * 0.3, y + r * 0.08, z + r * 0.945); b.add(teeth(9, r * 0.12, r * 0.2, { arc: 0.4, seed: k + 4 }), q, RIB, k * r * 0.08, y + r * 0.1, z + r * 0.6, 0, 0, k * 1.57, 5, 1, 1); });
}
export const B005 = species('B005', {
  h: 2.5, rage: 0x8b5cf6, open: 0xffa050, map: { disguised: 'walk', fooled: 'roar', reveal: 'stagger', lunge: 'slam', exposed: 'stagger', vents: 'kneel', recoil: 'down', closed: 'cast', heartOpen: 'stagger' },
  build(b) {
    human(b, { m: 0.86, sh: 0.18, hip: 0.09, arm: 1.12, hunch: 0.06, head: 0.096, waist: 0.72, skin: PALE, top: PALE, legs: PANTS, boots: BAND, fist: false, claws: 1.1, ribs: true, noise: lumps(0.004, 9), face, cell: 0.0115 });
    const { A } = b; skirt(b, 'gown', GOWN, { r: 0.108, len: 0.55, n: 5, y: 1.08, flare: 0.5, rag: 0.24 }); b.bone('gownF', 'chest', 0, 1.3, 0).bone('heart', 'chest', 0.02, 1.27, 0.06).bone('cageL', 'chest', 0.115, 1.27, 0.03).bone('cageR', 'chest', -0.115, 1.27, 0.03);
    b.chain(['limb0', 'limb1', 'limb2', 'limb3', 'limb4', 'limb5'], 'chest', 13, [0, 0, 0], [0, -1.7, 0]).chain(['iv0', 'iv1'], 'foreL', 7, [0, 0, 0], [0, -0.7, 0]).chain('sash', 'chest', 6, [0, 0, 0], [0, -0.6, 0]);
    // Blouse fendue sur le devant.
    b.layer(0.01, { k: 0.02 }).sym((k, n) => { b.f('chest', GOWN, [k * 0.13, A + 0.05, -0.01], [k * 0.15, 1.12, -0.01], 0.055, 0.05, { e: [1, 1, 1.5] }).f('chest', GOWN, [k * 0.09, A + 0.07, 0.0], [k * 0.19, A + 0.0, 0.0], 0.055, 0.075).f('arm' + n, GOWN, [k * 0.19, A + 0.004, 0.01], [k * 0.222, A - 0.12, 0.008], 0.055, 0.057); }).f('chest', GOWN, [0, A + 0.02, -0.07], [0, 1.1, -0.07], 0.1, 0.09, { e: [1.2, 1, 0.5] });
    b.f('gownF', GOWN, [0, A + 0.0, 0.045], [0, 1.06, 0.06], 0.125, 0.13, { e: [1.25, 1, 0.85] }).f('gownF', GOWN, [0, 1.08, 0.03], [0, 0.72, 0.03], 0.135, 0.17, { e: [1.1, 1, 0.8] });
    // Manches déchirées, encolure à lacets, bandes et capteurs, perfusion arrachée, drains : l'hôpital ne l'a jamais laissé partir.
    b.sym((k, n) => { b.add(cloth(0.47, 0.2, { rag: 0.35, fold: 0.008, wrap: 0.074, nx: 22, ny: 8, seed: 7 + k }), 'arm' + n, GOWN, k * 0.194, A + 0.03, 0.084, 0, 0, k * 0.24);
      b.add(tube([[k * 0.06, A + 0.09, 0.05], [k * 0.1, A + 0.03, 0.12], [k * 0.13, A - 0.06, 0.12], [k * 0.14, A - 0.15, 0.12]].map(q => { const s = b.skin([k * 0.03, q[1], 0], [q[0] - k * 0.03, 0, q[2]]); return [s[0], s[1], s[2] + 0.002]; }), 0.005, 24), 'chest', INK);
      for (let i = 0; i < 7; i++) if ((i * 3 + (k > 0 ? 1 : 0)) % 5 !== 2) b.add(ring(0.054 - i * 0.0016, 0.0095, 18), 'shin' + n, BAND, k * 0.112, 0.4 - i * 0.032, 0.006, 1.57 + (i % 2 ? 0.16 : -0.14), 0, 0, 1, 1, 1.5); b.add(cloth(0.035, 0.24, { rag: 0.4, fold: 0.012, nx: 3, ny: 8, seed: 4 + k }), 'shin' + n, BAND, k * 0.155, 0.36, -0.01, 0.1, k * 1.2);
      for (let i = 0; i < 6; i++) b.add(ring(0.04 - i * 0.001, 0.0065, 14), 'arm' + n, BAND, k * (0.236 + i * 0.004), A - 0.17 - i * 0.017, 0.004, 1.57 + (i % 2 ? 0.2 : -0.15), 0, 0, 1, 1, 1.5); });
    for (const [x, y, z] of [[0.13, 1.41, 0.088], [-0.135, 1.36, 0.09], [0.125, 1.2, 0.088]]) b.add(sphere(0.02, 12), 'chest', GUMP, x, y, z, 0, 0, 0, 1, 1, 0.45).add(sphere(0.008, 8), 'chest', STEEL, x, y, z + 0.01).add(tube([[x, y, z + 0.012], [x * 1.25, y - 0.06, z + 0.05], [x * 1.45, y - 0.18, z - 0.01], [x * 1.1, 1.08, -0.09]], 0.0032, 22, 5), 'chest', LEAD);
    b.add(box(0.075, 0.11, 0.035, 0.008), 'hips', LEAD, -0.145, 0.95, 0.02, 0, -1.2).add(box(0.05, 0.035, 0.006), 'hips', p(0x7fd8a0, 'glow', { g: 0.5 }), -0.166, 0.975, 0.03, 0, -1.2); b.add(ring(0.125, 0.008, 26), 'hips', INK, 0, 1.0, 0.005, 1.57, 0, 0, 1.05, 0.85, 1).add(tube([[0.02, 1.0, 0.115], [0.035, 0.93, 0.135], [0.03, 0.84, 0.13]], 0.005, 14), 'hips', INK);
    b.add(box(0.055, 0.035, 0.004, 0.002), 'chest', TAG, 0.12, 1.33, 0.098, -0.05, 0.3).add(tube([[0.06, A + 0.1, 0.0], [0.09, A + 0.16, -0.04], [0.14, A + 0.1, -0.1], [0.12, 1.2, -0.13]], 0.008, 24, 7), 'chest', TUBE).add(cyl(0.012, 0.012, 0.05, 12), 'chest', STEEL, 0.06, A + 0.095, 0.005, 0.4);
    // Cavité : deux battants de côtes, un cœur.
    b.layer(0.008, { k: 0.018 }).ball('chest', DEEP, [0, 1.27, 0.055], 0.098, { e: [0.95, 1.35, 0.62] }).f('heart', HEART, [0.01, 1.31, 0.09], [0.03, 1.22, 0.115], 0.058, 0.036).f('heart', HEART, [-0.02, 1.32, 0.09], [0.0, 1.28, 0.1], 0.042, 0.04).f('heart', RAW, [0.0, 1.34, 0.08], [0.03, 1.42, 0.05], 0.022, 0.016).f('heart', RAW, [-0.02, 1.34, 0.08], [-0.05, 1.4, 0.05], 0.018, 0.013);
    b.sym((k, n) => { b.layer(0.0075, { k: 0.014 }).f('cage' + n, PALE, [k * 0.095, 1.38, 0.09], [k * 0.09, 1.17, 0.095], 0.034, 0.03, { e: [1.3, 1, 0.5] }).f('cage' + n, PALE, [k * 0.04, 1.36, 0.128], [k * 0.04, 1.19, 0.13], 0.024, 0.022, { e: [1.4, 1, 0.5] }); for (let i = 0; i < 6; i++) b.f('cage' + n, RIB, [k * 0.115, 1.385 - i * 0.042, 0.055], [k * 0.02, 1.37 - i * 0.042, 0.145 - i * 0.003], 0.0125, 0.01).add(cone(0.009, 0.05, 6), 'cage' + n, RIB, k * 0.0, 1.368 - i * 0.042, 0.146 - i * 0.003, 0, 0, k * 1.57); });
    // Appendices : bras sans fin, trois phalanges au bout.
    b.layer(0.0105, { k: 0.03 }).f('@limb0', RAW, [0, 0, 0], [0, -0.6, 0], 0.05, 0.034).f('@limb0', PALE, [0, -0.5, 0], [0, -1.1, 0], 0.038, 0.03).f('@limb0', PALE, [0, -1.0, 0], [0, -1.5, 0], 0.032, 0.022); for (let i = 0; i < 9; i++) b.ball('@limb0', i % 3 ? RAW : VEIN, [Math.sin(i * 2.4) * 0.03, -0.12 - i * 0.15, Math.cos(i * 2.4) * 0.03], 0.018 - i * 0.0008); for (let i = 0; i < 4; i++) { const a = i / 4 * 6.283; b.f('@limb0', PALE, [Math.sin(a) * 0.012, -1.48, Math.cos(a) * 0.012], [Math.sin(a) * 0.075, -1.58, Math.cos(a) * 0.075], 0.013, 0.009).f('@limb0', PALE, [Math.sin(a) * 0.075, -1.58, Math.cos(a) * 0.075], [Math.sin(a) * 0.035, -1.7, Math.cos(a) * 0.035], 0.009, 0.003); }
    b.add(tube([[0, 0, 0], [0.01, -0.35, 0], [0, -0.7, 0]], 0.007, 20), '@iv0', TUBE).add(cloth(0.06, 0.6, { rag: 0.3, fold: 0.01, nx: 4, ny: 14 }), '@sash', BAND); b.sym((k, n) => { for (let i = 0; i < 4; i++) b.add(ring(0.037 - i * 0.002, 0.009, 14), 'fore' + n, BAND, k * (b.arm.el[0] + 0.012 * i + 0.012), b.arm.el[1] - 0.06 - i * 0.022, 0.012 + i * 0.004, 1.57 + i * 0.15); }); b.add(box(0.035, 0.018, 0.02), 'foreL', TAG, b.arm.wr[0], b.arm.wr[1] + 0.03, b.arm.wr[2] + 0.02);
  },
  init(e) {
    e.hl = e.halo('heart', 0xff5a40, 1.3, 0, 0, 0.12);
    // Seul indice du déguisement : une ombre qui a trop de bras.
    const m = new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false }), g = tube([[0, 0, 0], [0.5, 0.25, 0], [0.85, -0.1, 0.05], [1.15, 0.25, 0]], 0.05, 20, 5); e.shade = new T.Group(); for (let i = 0; i < 6; i++) { const s = new T.Mesh(g, m); s.castShadow = true; s.rotation.set(0, i % 2 ? Math.PI : 0, (i < 2 ? 0.7 : i < 4 ? 0.1 : -0.4) * (i % 2 ? 1 : 1)); s.position.y = 1.7 - Math.floor(i / 2) * 0.12; e.shade.add(s); } e.holder.add(e.shade);
  },
  pose(e, dt, t, f) {
    const u = e.u, fake = f.disguise ?? (f.state === 'disguised'), show = e.smooth('show', fake ? 0 : 1, dt, 3), heart = f.state === 'heartOpen' || f.state === 'exposed' || has(f, 'heart') && f.open ? 1 : 0, cage = e.smooth('cage', e.dead ? 1 : heart, dt, 9), II = f.stage >= 1;
    act(e, dt, t, { w: 0.7, stride: 0.7, lean: 0.1, width: 0.11, spread: 0.3, arms: 'claw' }, (G, { g, q, slow, sw, k }) => {
      if (fake) { G.handL = [-0.26, 1.72 + Math.sin(t * 6) * 0.1, 0.12]; G.handR = [0.26, 1.72 - Math.sin(t * 6) * 0.1, 0.12]; G.spineR = [0.02, 0, sw * 0.08]; G.chestR = [0, 0, 0]; G.headR = [0.02, Math.sin(t * 1.4) * 0.15, 0.04]; G.jaw = [0]; }
      if (f.state === 'reveal') { G.headR = [-0.5 * q, Math.sin(t * 28) * 0.12, 0.2]; G.handL = [-0.12, 1.55, 0.22]; G.handR = [0.12, 1.55, 0.22]; }
      if (f.state === 'fooled') { G.headR = [-0.5, Math.sin(t * 13) * 0.12, 0]; G.chestR[0] = -0.25 + Math.sin(t * 13) * 0.08; }
      if (f.state === 'heartOpen' || f.state === 'exposed') { G.handL = [-0.6, 1.12, -0.12]; G.handR = [0.6, 1.12, -0.12]; G.chestR = [-0.42, 0, 0]; G.headR = [-0.55, 0.2, 0.2]; }
      if (f.state === 'closed') { G.handL = [-0.1, 1.28, 0.24]; G.handR = [0.1, 1.24, 0.26]; G.chestR = [0.35, 0, 0]; G.spineR = [0.3, 0, 0]; G.elbow = [1, -0.1, -0.3]; }
    });
    const split = e.smooth('split', fake ? 0 : f.state === 'reveal' ? clamp(e.stateK * 1.2) : 1, dt, 7) * (0.8 + 0.2 * Math.sin(t * 3)); e.b.faceL.rotation.set(0, split * 1.15, -split * 0.25); e.b.faceR.rotation.set(0, -split * 1.15, split * 0.25); e.b.faceL.position.x = (0.055 + split * 0.02) * u; e.b.faceR.position.x = -(0.055 + split * 0.02) * u;
    const beat = Math.pow(Math.max(0, Math.sin(t * 6.5)), 6) + 0.6 * Math.pow(Math.max(0, Math.sin(t * 6.5 - 0.9)), 6); e.beat = beat * (0.4 + cage * 0.6); e.b.cageL.rotation.y = cage * 1.7; e.b.cageR.rotation.y = -cage * 1.7; e.size('heart', 1 + beat * 0.14 + cage * 0.18); e.hl.u.uA.value = cage * (0.5 + beat * 0.8) * (e.dead ? Math.max(0, 1 - e.dt) : 1); e.shade.visible = show < 0.5;
    // Six bras : repliés, déployés, ou enfoncés dans la bouche d'aération.
    const vent = f.state === 'vents', L = 1.7 * u; for (let i = 0; i < 6; i++) { const s = i % 2 ? -1 : 1, r = Math.floor(i / 2), on = show * (i < 4 || II ? 1 : 0), w = Math.sin(t * (1.5 + r * 0.3) + i * 1.9), hy = [1.5, 1.32, 1.16][r] * u - 1.24 * u, tip = e.dead ? [s * (0.7 + r * 0.25) * u, -1.0 * u, (0.4 - r * 0.4) * u] : vent ? [s * 0.2 * u, -1.05 * u, (0.75 + r * 0.1) * u] : [s * (0.75 + 0.2 * w + cage * 0.25 - r * 0.12) * u, (0.55 - r * 0.45 + w * 0.12) * u, (0.35 + 0.25 * Math.sin(t * 1.1 + i)) * u]; e.arc('limb' + i, [s * 0.05 * u, hy, -0.07 * u], [s * 0.35 * u, 0.55 * u, -0.45 * u], tip, [s * 0.1 * u, -0.45 * u, 0.3 * u], { size: v => on * mix(1, 0.85, v), wave: 0.05 * u, freq: 1.5, phase: t * 3 + i, up: 1, side: 0.5 }); }
    e.size('gownF', 1 - show);
    e.drape('gown', 5, 0.108 * u, 0.55 * u, { out: 0.14 }); e.hang('iv0', 0.0, -0.1 * u, 0.02 * u, 0.7 * u, { phase: 1 }); e.hang('iv1', 0.01 * u, -0.16 * u, 0.02 * u, 0.5 * u, { phase: 3 }); e.hang('sash', 0, -0.14 * u, -0.11 * u, 0.6 * u, { out: -0.1 });
    const s = (f.h ?? 2.5) / 2.5 * mix(0.76, 1, ease(show)); e.holder.scale.setScalar(s); e.rage = e.smooth('rage', f.stage >= 2 ? 0.7 : II ? 0.3 : 0, dt, 2);
  },
  die(e, dt, s) { e.uni.uState.value.z = clamp((s - 3) / 4) * 0.75; if (s > 1.2 && !e.pop) { e.pop = true; const w = e.world('heart'); e.fx?.blood?.({ x: w.x, y: w.y, z: w.z }, { x: 0, y: 0, z: 1 }, 40, 1.6); } },
  reset(e) { e.fell = e.pop = false; if (e.shade) e.shade.visible = false; }
});
