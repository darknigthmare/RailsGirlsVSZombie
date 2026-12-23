// Annexes à forme humaine : officier, survivant, copie du Patient Zero, quart de roi, hôte parasité. Et les frères de Cerberus.
import { p, lumps } from './body.js';
import { clamp, ease, mix } from './actor.js';
import { human, act, skull, skirt, wield, visage } from './human.js';
import { mien } from './mien.js';
import { hound } from './hound.js';
import { houndPose } from './B011.js';
import { QUARTERS, crown } from './B008.js';
import { box, cyl, ring, sphere, cone, plate, tube, dome, cloth, links } from './geo.js';

const DEADSKIN = p(0x74705f), NAVY = p(0x18213a, 'cloth'), COAT = p(0x232a3e, 'cloth'), GOLD = p(0xa9812e, 'metal', { r: 0.32 }), BLACK = p(0x101116, 'leather'), STEEL = p(0x9fa4ae, 'metal', { r: 0.25 }), PLATE = p(0x4c5260, 'metal'), RED = p(0x6a1418, 'cloth'), LENS = p(0xff5030, 'eye', { g: 0.9 }), FLARE = p(0xff5030, 'glow', { g: 1.6 });
const LIVE = p(0xa8745a, 'living'), LIP = p(0x8c4a40, 'living'), HAIR = p(0x2a1c14, 'fur'), JACKET = p(0x9a6a1e, 'cloth'), JEAN = p(0x26364e, 'cloth'), SHIRT = p(0xaaa698, 'cloth'), SHOE = p(0x2a2320, 'leather'), PACK = p(0x3f4a34, 'cloth'), ARMBAND = p(0xd8d4c8, 'cloth');
const RAW = p(0x7c2620, 'gland'), PALE = p(0x9c8d80), VEIN = p(0x8b5cf6, 'glow', { g: 0.4 }), EYEV = p(0x8b5cf6, 'eye', { g: 0.8 }), THREAD = p(0x0e0a0a, 'leather'), ROBE = p(0x5a1820, 'cloth');
const PARA = p(0x8f3a2c, 'gland'), GLAND = p(0xffa030, 'weak', { g: 1.2 }), CHIT = p(0x2a1a18, 'smooth', { r: 0.25 }), WORK = p(0x6a5a3a, 'cloth'), VEST = p(0xb87a18, 'cloth'), STRIPE = p(0xc8ccc8, 'smooth');

const kepi = (b, H, q) => { const { y, z, r } = H; b.add(cyl(r * 1.02, r * 1.08, r * 0.75, 24), 'head', q, 0, y + r * 0.95, z - r * 0.05, -0.12).add(cyl(r * 1.1, r * 1.1, r * 0.16, 24, true), 'head', GOLD, 0, y + r * 0.66, z - r * 0.02, -0.1).add(plate([[-0.9, 0], [-0.7, 0.42], [-0.3, 0.7], [0, 0.76], [0.3, 0.7], [0.7, 0.42], [0.9, 0]].map(v => v.map(c => c * r)), 0.01, 0.004), 'head', BLACK, 0, y + r * 0.5, z + r * 0.75, 1.9).add(ring(r * 0.2, r * 0.05, 14), 'head', GOLD, 0, y + r * 1.0, z + r * 1.02); };

export const PEOPLE = {
  // Officier mort : capote cintrée, képi, sabre levé. Cuirasse en phase II ; jumelles et fusée s'il règle le tir.
  officier: {
    h: 2, rage: 0xff5020, map: {},
    build(b) {
      human(b, { m: 0.95, sh: 0.195, hip: 0.092, head: 0.094, waist: 0.86, skin: DEADSKIN, top: NAVY, arms: NAVY, fore: NAVY, hands: BLACK, legs: COAT, boots: BLACK, noise: lumps(0.004, 6), face: (q, H) => { skull(q, H, { skin: DEADSKIN, eye: 0xffa030, eyes: 0.8 }); kepi(q, H, NAVY); } });
      const { A, H, arm: { wr } } = b; skirt(b, 'coat', NAVY, { r: 0.122, len: 0.52, n: 6, y: 1.0, flare: 0.4, rag: 0.22 }); b.bone('sabre', 'handR', -wr[0], wr[1] - 0.06, wr[2]).bone('armor', 'chest', 0, 1.3, 0).bone('binoc', 'handL', wr[0], wr[1] - 0.06, wr[2]).bone('flare', 'handR', -wr[0], wr[1] - 0.06, wr[2]);
      b.layer(0.0095).f('neck', NAVY, [-0.06, A + 0.05, 0], [0.06, A + 0.05, 0], 0.042, 0.042, { e: [1, 1.5, 1.4] }).f('hips', BLACK, [-0.09, 1.0, 0], [0.09, 1.0, 0], 0.034, 0.034, { e: [1, 0.7, 3.4] }).f('chest', BLACK, [-0.16, A + 0.05, 0.06], [0.11, 1.04, 0.115], 0.016, 0.016, { e: [1.5, 1, 0.8] }); b.add(box(0.06, 0.05, 0.02), 'hips', GOLD, 0, 1.0, 0.123).add(box(0.09, 0.11, 0.05), 'hips', BLACK, 0.15, 0.95, 0.02).add(tube([[0.17, 1.0, 0], [0.2, 0.72, -0.06], [0.2, 0.45, -0.16]], 0.013), 'hips', BLACK);
      b.sym(k => { b.add(box(0.14, 0.024, 0.1), 'chest', GOLD, k * 0.195, A + 0.072, 0, 0, 0, -k * 0.2); for (let i = 0; i < 12; i++) { const a = i / 11 * 3.14 - 1.57; b.add(cyl(0.006, 0.004, 0.07, 5), 'chest', GOLD, k * (0.25 + Math.cos(a) * 0.02), A + 0.025, Math.sin(a) * 0.05, 0, 0, k * 0.18); } for (let i = 0; i < 4; i++) b.add(sphere(0.011, 8), 'chest', GOLD, k * 0.042, 1.38 - i * 0.075, 0.122 - i * 0.006); }); b.add(tube([[-0.19, A + 0.05, 0.05], [-0.12, 1.28, 0.15], [-0.02, 1.36, 0.13]], 0.008), 'chest', GOLD); for (let i = 0; i < 3; i++) b.add(cyl(0.006, 0.006, 0.03, 6), 'chest', RED, 0.09 + i * 0.022, 1.36, 0.12, 0, 0, 1.57);
      b.add(cyl(0.013, 0.015, 0.15, 8), 'sabre', BLACK, -wr[0], wr[1] - 0.06, wr[2]).add(ring(0.052, 0.007, 16, 3.3), 'sabre', GOLD, -wr[0], wr[1] - 0.05, wr[2] + 0.01, 0, 1.57, 1.57).add(plate([[-0.012, 0], [0.012, 0], [0.03, 0.4], [0.075, 0.82], [0.03, 0.7], [0.004, 0.4]], 0.006, 0.004), 'sabre', STEEL, -wr[0], wr[1] + 0.02, wr[2], 0, -1.57);
      b.add(dome(0.19, 1.5, { dent: 0.03, seed: 5 }), 'armor', PLATE, 0, 1.3, 0.015, 1.57, 0, 0, 0.98, 0.76, 1.08); b.sym(k => b.add(dome(0.085, 1.4, { dent: 0.03, seed: 7 }), 'armor', PLATE, k * 0.215, A + 0.03, 0, 0, 0, -k * 0.5).add(box(0.03, 0.14, 0.02), 'armor', BLACK, k * 0.1, A + 0.02, 0.1, -0.7)); for (let i = 0; i < 6; i++) b.add(sphere(0.011, 8), 'armor', STEEL, Math.sin(i * 1.047) * 0.15, 1.3 + Math.cos(i * 1.047) * 0.15, 0.115);
      for (const k of [-1, 1]) b.add(cyl(0.026, 0.034, 0.12, 14), 'binoc', BLACK, wr[0] + k * 0.036, wr[1] - 0.05, wr[2] + 0.04, 1.57).add(cyl(0.028, 0.028, 0.01, 14), 'binoc', LENS, wr[0] + k * 0.036, wr[1] - 0.05, wr[2] + 0.104, 1.57); b.add(cyl(0.016, 0.016, 0.2, 10), 'flare', RED, -wr[0], wr[1] - 0.02, wr[2]).add(sphere(0.036, 12), 'flare', FLARE, -wr[0], wr[1] + 0.1, wr[2]);
    },
    init(e) { e.fh = e.halo('flare', 0xff5a30, 1.4, 0, 0.18, 0); },
    pose(e, dt, t, f) {
      const sp = !!f.spotter, u = e.u, C = act(e, dt, t, { w: 0.7, stride: 0.75, lean: 0, width: 0.1 }, (G, { A, slow }) => { if (e.dead) return; if (sp) { G.handL = [-0.05, 1.62, 0.24]; G.handR = [0.4, 1.95 + 0.04 * slow, 0.1]; G.headR = [0, Math.sin(t * 0.8) * 0.25, 0]; G.shaft = [0.1, 1, 0]; } else if (f.attack) { const w = Math.sin(t * 3 + e.def.seed); G.handR = [0.3 + w * 0.06, 1.82 + w * 0.05, 0.2]; G.shaft = [0.05 + w * 0.15, 1, 0.25]; G.handL = [-0.2, 0.98, 0.02]; G.elbow = [1, -0.1, -0.5]; G.jaw = [0.5 + 0.4 * Math.sin(t * 9)]; G.chestR = [-0.1, 0, 0]; } else { G.handR = [0.26, A - 0.2, 0.22]; G.shaft = [0.1, 1, 0.1]; } });
      wield(e, C, 'sabre'); wield(e, C, 'flare'); e.size('sabre', sp ? 0 : 1); e.size('flare', sp ? 1 : 0); e.size('binoc', sp ? 1 : 0); e.fh.u.uA.value = sp && !e.dead ? 0.8 + 0.2 * Math.sin(t * 23) : 0; if (sp && !e.dead && e.every(dt, 14)) { const w = e.world('flare'); e.fx?.sparks?.(w.x, w.y + 0.1, w.z, 2, 2.5); } e.wear('armor', f.plate > 0, [0.5, 3, 3]); e.drape('coat', 6, 0.122 * u, 0.52 * u, { out: 0.15 });
    },
    die(e, dt, s) { if (s > 0.3) e.shed('sabre', [-1, 3, 2]); }, reset(e) { e.fell = false; }
  },
  // Survivant : un adulte vivant, bras levés, qui demande qu'on ne tire pas.
  survivant: {
    h: 1.75, open: 0x60c0ff, map: {},
    build(b) {
      human(b, { m: 0.92, sh: 0.185, hip: 0.092, head: 0.097, skin: LIVE, top: JACKET, arms: JACKET, fore: JACKET, hands: LIVE, legs: JEAN, boots: SHOE, solePaint: p(0xb0aca0, 'leather'), fist: false, hand: 0.95, noise: (x, y, z) => 0.0025 * Math.sin(y * 70 + Math.sin(x * 40) * 2) * Math.sin(z * 30 + x * 20), face: (q, H) => mien(q, H, { skin: LIVE, lip: LIP, hair: HAIR, open: 0.35, age: 0.6 }) }); const { A, arm: { el, wr } } = b;
      b.layer(0.0095).f('chest', SHIRT, [0, A + 0.02, 0.08], [0, 1.32, 0.104], 0.045, 0.02, { e: [1.1, 1, 0.5] }).f('spine', JACKET, [-0.09, 0.98, 0], [0.09, 0.98, 0], 0.075, 0.075, { e: [1, 0.7, 1.35] }).f('neck', JACKET, [-0.05, A + 0.05, -0.02], [0.05, A + 0.05, -0.02], 0.055, 0.055, { e: [1, 0.8, 1.1] }); b.sym((k, n) => { b.add(tube([[k * 0.05, A + 0.05, 0.075], [k * 0.05, 1.25, 0.125], [k * 0.055, 0.98, 0.115]], 0.007), 'chest', BLACK).add(box(0.022, 0.4, 0.012), 'chest', PACK, k * 0.115, 1.27, 0.112, 0.05).add(ring(0.044, 0.01, 16), 'fore' + n, JACKET, k * (wr[0] - 0.004), wr[1] + 0.045, wr[2], 1.57); }); b.add(box(0.27, 0.36, 0.15, 0.05), 'chest', PACK, 0, 1.24, -0.175).add(box(0.2, 0.15, 0.06, 0.025), 'chest', PACK, 0, 1.14, -0.27).add(cyl(0.05, 0.05, 0.32, 14), 'chest', RED, 0, 1.46, -0.17, 0, 0, 1.57).add(ring(0.062, 0.017, 18), 'armL', ARMBAND, el[0] - 0.02, el[1] + 0.12, el[2], 1.45, 0, 0.2);
    },
    pose(e, dt, t, f) {
      const down = f.dive ? 1 : 0; act(e, dt, t, { w: 0.5, stride: 0.72, lean: 0.05, width: 0.09 }, (G, { slow, tr, sw, k }) => {
        if (e.dead) return; if (down) { const c = Math.sin(t * 6); G.hips = [0, 0.2, -0.1]; G.hipsR = [1.35, 0, c * 0.1]; G.spineR = [0.02, 0, 0]; G.chestR = [-0.12, 0, 0]; G.headR = [-0.8, 0, 0]; G.handR = [0.22, 0.05, 0.9 + c * 0.15]; G.handL = [-0.22, 0.05, 0.9 - c * 0.15]; G.elbow = [1, 0.2, 0]; G.footR = [0.18, 0.04, -0.85 + c * 0.1]; G.footL = [-0.18, 0.04, -0.85 - c * 0.1]; G.toeR = G.toeL = [1.4, 0]; return; }
        const run = f.flee ? 1 : 0; G.handR = run ? [0.25, 1.0, 0.25 - sw * 0.25] : [0.27, 1.76 + 0.03 * slow + tr * 0.4, 0.14]; G.handL = run ? [-0.25, 1.0, 0.25 + sw * 0.25] : [-0.27, 1.74 - 0.03 * slow + tr * 0.4, 0.14]; G.elbow = [1, 0.1, -0.1]; G.headR = [0.02, Math.sin(t * 1.3) * 0.2, 0]; G.jaw = [0.1 + 0.12 * Math.abs(Math.sin(t * 5))]; G.hips[1] -= 0.02; });
    }, reset(e) { e.fell = false; }
  },
  // Copie : double inachevé du Patient Zero, moitié sans peau, visage pas encore formé.
  copie: {
    h: 2.1, rage: 0x8b5cf6, open: 0xc09bff, map: {},
    build(b) {
      human(b, { m: 0.82, sh: 0.18, hip: 0.09, arm: 1.12, hunch: 0.05, head: 0.095, waist: 0.75, skin: PALE, top: PALE, arms: RAW, fore: PALE, legs: RAW, boots: RAW, sole: false, fist: false, ribs: true, noise: lumps(0.009, 8), face: (q, { y, z, r }) => { q.ball('head', PALE, [0, y + r * 0.2, z], r * 0.98, { e: [0.85, 1.05, 1.02] }).f('head', PALE, [0, y - r * 0.4, z + r * 0.35], [0, y - r * 0.75, z + r * 0.45], r * 0.45, r * 0.25).cut(RAW, [-r * 0.33, y + r * 0.05, z + r * 1.1], [-r * 0.33, y + r * 0.05, z + r * 0.72], r * 0.16, r * 0.1, { k: 0.01 }).cut(RAW, [r * 0.1, y - r * 0.45, z + r * 1.05], [-r * 0.2, y - r * 0.55, z + r * 0.75], r * 0.14, r * 0.1, { k: 0.012 }).add(sphere(r * 0.11, 10), 'head', EYEV, -r * 0.33, y + r * 0.05, z + r * 0.78); for (let i = 0; i < 6; i++) q.f('head', RAW, [r * 0.2, y + r * (0.7 - i * 0.24), z + r * 0.85], [r * 0.75, y + r * (0.6 - i * 0.22), z + r * 0.35], r * 0.06, r * 0.04, { k: 0.008 }); } });
      b.chain('cord', 'chest', 14, [0, 0, 0], [0, 0, -3]).chain(['drip0', 'drip1', 'drip2'], 'chest', 6, [0, 0, 0], [0, -0.35, 0]); b.layer(0.013).f('@cord', RAW, [0, 0, 0], [0, 0, -3], 0.028, 0.05); for (let i = 0; i < 12; i++) b.add(sphere(0.024, 8), '@cord', VEIN, 0, 0.025 + i * 0.001, -0.2 - i * 0.23); b.layer(0.012).f('@drip0', RAW, [0, 0, 0], [0, -0.35, 0], 0.016, 0.022); b.layer(0.01, { k: 0.02 }); for (let i = 0; i < 5; i++) b.f('chest', RAW, [0.05 + i * 0.02, 1.4 - i * 0.07, 0.1], [0.14, 1.35 - i * 0.07, 0.04], 0.018, 0.012);
    },
    pose(e, dt, t) {
      const u = e.u; act(e, dt, t, { w: 0.6, stride: 0.6, lean: 0.12, width: 0.11, arms: 'front' }, (G, { slow, A }) => { if (e.dead) return; G.handR = [0.18, A - 0.1 + 0.05 * slow, 0.55]; G.handL = [-0.2, A - 0.05 - 0.05 * slow, 0.52]; G.headR = [-0.1, 0.1, 0.35 + 0.1 * slow]; G.jaw = [0.3]; }); const y = 0.1 * Math.sin(t); e.arc('cord', [0, -0.05 * u, -0.08 * u], [0, 0.1, -0.7], [0.4 * Math.sin(t * 0.7), (e.dead ? -1.2 : -0.6) * u + y, -3.2 * u], [0, -0.4, -1], { wave: 0.12, phase: -t * 5, size: v => 1 + 0.7 * Math.max(0, Math.sin(v * 14 + t * 7)) }); for (let i = 0; i < 3; i++) e.hang('drip' + i, (i - 1) * 0.09 * u, -0.18 * u, 0.1 * u, 0.32 * u, { phase: i * 2 }); e.rage = 0.5; if (!e.dead && e.every(dt, 4)) e.fx?.drip?.(e.world('handL'));
    }, die(e, dt, s) { e.uni.uState.value.z = clamp((s - 1.4) / 2.5) * 0.9; }, reset(e) { e.fell = false; }
  },
  // Quart du Split King : une teinte, un éclat de couronne et une couture ouverte pour chacun.
  morceau: {
    h: 2.9, rage: 0xff4a18, open: 0xffa838, map: {},
    build(b) {
      const q = QUARTERS[1]; human(b, { m: 1.12, sh: 0.225, hip: 0.11, belly: 0.03, hunch: 0.1, head: 0.092, skin: q, top: q, legs: ROBE, boots: q, claws: 0.9, noise: lumps(0.012, 3), skull: { eye: 0xffc030, eyes: 1.1 } }); const { H, A } = b;
      for (let i = 0; i < 3; i++) { b.bone('crown' + i, 'head', 0, H.y + 0.09, H.z); crown(b, 'crown' + i, 0, H.y + 0.085, H.z - 0.01, 0.092, 9, i * 3, i * 3 + 3 + (i === 2 ? 1 : 0)); }
      // Le flanc arraché : côtes nues, chair à vif, fils rompus ; un visage pas tout à fait détaché.
      b.layer(0.012, { k: 0.035 }).f('chest', RAW, [0.13, 1.42, 0.02], [0.13, 1.12, 0.03], 0.09, 0.08).f('hips', RAW, [0.1, 1.05, 0.02], [0.1, 0.94, 0.02], 0.075, 0.07); for (let i = 0; i < 6; i++) b.f('chest', p(0xc0ae84, 'bone'), [0.12, 1.42 - i * 0.052, -0.08], [0.22, 1.39 - i * 0.052, 0.07], 0.014, 0.01, { k: 0.01 }); visage(b, 'chest', -0.21, A + 0.06, 0.07, 0.07, { skin: QUARTERS[2], ry: -0.5, rz: 0.3, open: 1.5 }); for (let i = 0; i < 9; i++) b.add(tube([[0.1, 1.44 - i * 0.05, 0.12], [0.17, 1.43 - i * 0.05, 0.16], [0.21 + (i % 3) * 0.02, 1.38 - i * 0.05, 0.17]], 0.005, 8, 5), 'chest', THREAD); skirt(b, 'rags', ROBE, { r: 0.16, len: 0.4, n: 6, y: 0.97, rag: 0.5 }); b.chain('train', 'chest', 8, [0, A, -0.14], [0, -0.9, 0]).add(cloth(0.3, 0.95, { rag: 0.5, fold: 0.03, seed: 21, ny: 20 }), '@train', ROBE, 0, A, -0.14);
    },
    pose(e, dt, t, f) {
      const u = e.u, q = ((f.quarter ?? 1) - 1) % 3; act(e, dt, t, { w: 1.1, stride: 0.8, lean: 0.12, width: 0.15, spread: 0.42, arms: ['claw', 'wide', 'low'][q] }, (G, { slow }) => { if (!e.dead) { G.chestR[2] += [-0.12, 0.08, 0.02][q]; G.headR[2] += [0.2, -0.15, 0][q] + slow * 0.05; if (f.fury) G.headR = [-0.4, Math.sin(t * 20) * 0.12, 0]; if (f.attack) { const w = Math.max(0, Math.sin(t * 4)); G.handR = [0.15, mix(1.8, 0.7, w), mix(0, 0.7, w)]; } } }); for (let i = 0; i < 3; i++) if (!e.gone.has('crown' + i)) e.size('crown' + i, i === q ? 1 : 0); e.b.armL.scale.setScalar(q === 1 ? 1.18 : 1); e.b.armR.scale.setScalar(q === 0 ? 1.18 : 1); e.drape('rags', 6, 0.16 * u, 0.4 * u, { out: 0.18 }); e.hang('train', 0, 0.14 * u, -0.16 * u, 0.9 * u, { out: -0.15 }); e.rage = e.smooth('rage', f.lag ? 0.9 : f.fury ? 0.6 : 0.1, dt, 3); if (f.lag) e.openK = Math.max(e.openK, 0.55);
    }, reset(e) { e.fell = false; }
  },
  // Frères de Cerberus : muselière brisée. À terre, ils se relèvent.
  chien: {
    h: 2, rage: 0xff5a10, open: 0xffa030, map: {}, build(b) { hound(b, 1, { cell: 0.021 }); },
    pose(e, dt, t, f) { if (!e.dead) e.g = f.fallen ? 'down' : f.attack || f.crouch ? 'raise' : Math.abs(e.speed) > 6 ? 'slam' : 'run'; houndPose(e, dt, t, f); e.rage = e.smooth('rage', f.fallen ? 0.05 : 0.3, dt, 3); }, die(e, dt, s) { e.char = Math.min(1, s / 2); }, reset(e) { e.fell = false; }
  },
  // Hôte : une personne tenue par un parasite. Libérée, elle s'assoit et respire.
  hote: {
    h: 1.85, open: 0xffa030, map: {},
    build(b) {
      human(b, { m: 0.94, sh: 0.188, hip: 0.092, head: 0.094, skin: LIVE, top: WORK, arms: WORK, fore: WORK, hands: LIVE, legs: JEAN, boots: SHOE, fist: false, noise: lumps(0.003, 9), face: (q, H) => mien(q, H, { skin: LIVE, lip: LIP, hair: p(0x4a3420, 'fur'), hairdo: 'chignon', open: 0.5, age: 0.4 }) }); const { A, H } = b;
      b.layer(0.0095).f('chest', VEST, [-0.07, A - 0.03, 0.01], [0.07, A - 0.03, 0.01], 0.115, 0.115, { e: [1, 1, 0.92] }).f('chest', VEST, [0, 1.36, 0.01], [0, 1.08, 0.01], 0.135, 0.12, { e: [1.12, 1, 0.92] }); for (const y of [1.15, 1.27]) b.add(cyl(0.139, 0.139, 0.032, 34, true), 'chest', STRIPE, 0, y, 0.01, 0, 0, 0, 1.12, 1, 0.935); b.sym(k => b.add(box(0.03, 0.25, 0.012), 'chest', STRIPE, k * 0.085, 1.36, 0.118, -0.15)); b.add(box(0.1, 0.06, 0.01), 'chest', STRIPE, 0.08, 1.2, 0.137);
      // Parasite : corps bulbeux, pattes plantées dans les tempes et les épaules, aiguillon dans la nuque.
      b.bone('para', 'neck', 0, H.y + 0.06, H.z - 0.12); b.layer(0.0095, { k: 0.03 }).f('para', PARA, [0, H.y + 0.12, H.z - 0.12], [0, H.y - 0.1, H.z - 0.17], 0.095, 0.065).f('para', CHIT, [0, H.y + 0.16, H.z - 0.16], [0, H.y - 0.02, H.z - 0.24], 0.07, 0.05).ball('para', GLAND, [0, H.y + 0.19, H.z - 0.08], 0.058).ball('para', GLAND, [0.05, H.y + 0.1, H.z - 0.2], 0.038).f('para', PARA, [0, H.y - 0.1, H.z - 0.17], [0, A - 0.05, -0.13], 0.04, 0.015); b.sym((k, n) => { [[[0.12, 0.2, 0.04], [0.085, 0.08, 0.07]], [[0.16, 0.12, 0.0], [0.1, -0.03, 0.05]], [[0.2, 0.0, -0.1], [0.15, -0.17, 0.02]], [[0.17, -0.06, -0.2], [0.13, -0.24, -0.1]]].forEach(([K, E]) => { const P = v => [k * v[0], H.y + v[1], H.z + v[2]]; b.f('para', CHIT, [k * 0.05, H.y + 0.05, H.z - 0.13], P(K), 0.02, 0.014).f('para', CHIT, P(K), P(E), 0.013, 0.005); }); for (let i = 0; i < 3; i++) b.f('head', PARA, [k * 0.07, H.y + 0.06 - i * 0.04, H.z + 0.05], [k * 0.05, H.y + 0.05 - i * 0.045, H.z + 0.085], 0.005, 0.003, { k: 0.01 }); });
    },
    init(e) { e.gh = e.halo('para', 0xffa030, 0.9, 0, 0.12, 0.05); },
    pose(e, dt, t, f) {
      const free = f.freed ? 1 : 0; act(e, dt, t, { w: 0.8, stride: 0.6, lean: 0.12, width: 0.11 }, (G, { slow, sw, A }) => {
        if (free) { const w = Math.sin(t * 1.4); G.hips = [0, 0.13, -0.1]; G.hipsR = [-0.1, 0, 0]; G.spineR = [0.3 + w * 0.03, 0, 0]; G.chestR = [0.22 + w * 0.03, 0, 0]; G.headR = [0.15 + w * 0.05, 0.1, 0.1]; G.jaw = [0.12]; G.footR = [0.16, 0, 0.5]; G.footL = [-0.13, 0.0, 0.36]; G.handR = [0.12, 0.62, 0.32]; G.handL = [-0.3, 0.05, -0.15]; return; }
        if (e.dead) return; const j = Math.sin(t * 11) > 0.6 ? 1 : 0; G.headR = [0.3 - j * 0.25, 0.1, 0.35 * Math.sin(t * 2.3)]; G.chestR = [-0.2, 0, 0.12 * Math.sin(t * 3)]; G.handR = [0.4, 1.2 + 0.25 * Math.sin(t * 3.1), 0.2]; G.handL = [-0.35, 0.95 + 0.3 * Math.sin(t * 2.6 + 2), 0.3]; G.elbow = [1, 0.6, -0.4]; G.jaw = [0.3]; if (f.attack) { G.handR = [0.12, A - 0.15 + 0.2 * Math.sin(t * 9), 0.5]; G.handL = [-0.12, A - 0.15 - 0.2 * Math.sin(t * 9), 0.5]; } });
      e.wear('para', !free, [0.4, 3.5, -2.5]); if (!e.gone.has('para')) e.size('para', 1 + 0.07 * Math.max(0, Math.sin(t * 7))); e.gh.u.uA.value = free || e.dead ? 0 : 0.5 + 0.3 * Math.sin(t * 7); e.openK = free ? 0 : Math.max(e.openK, 0.35);
    }, reset(e) { e.fell = false; }
  }
};
