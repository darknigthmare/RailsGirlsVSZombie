// Cerberus : trois chiens de garde de l'enfer, puis un seul corps cousu de braises, trois têtes et six épaules.
import { species, has, part, mix } from './actor.js';
import { prowl } from './creature.js';
import { hound, houndHead, FUR, RAWD, BONE, IRON, STEEL, EMBER, STRAP } from './hound.js';
import { cone, ring, cyl, box, sphere } from './geo.js';

export const houndPose = (e, dt, t, f, more) => { const C = prowl(e, dt, t, { w: 0.8 }, more), s = Math.sin(t * 3.4); e.arc('tail', [0, 0.16, -0.28], [0, 0.12, -0.4], [s * 0.35, e.dead || f.fallen ? -0.4 : 0.55 + 0.1 * s, -1.05], [s * 0.2, 0.1, -0.4], { wave: 0.05, phase: t * 4 }); e.hang('leash', 0, -0.12, 0.35, 0.7, { sway: 0.08, stiff: 0.8 }); if (e.every(dt, e.dead ? 0 : 5)) { const w = e.world('jaw'); e.fx?.sparks?.(w.x, w.y, w.z, 1, 1.2, null, [3, 1.1, 0.25]); } return C; };
export const B011 = species('B011', {
  h: 2.2, rage: 0xff5a10, open: 0xffa030, map: { prowl: 'run', crouch: 'raise', pounce: 'slam', packDown: 'down', merged: 'run', bite: 'raise', dazed: 'kneel' },
  build(b) {
    hound(b, 0);
    // Les deux frères : cous, têtes, épaules et côtes soudés aux flancs, nuls tant qu'ils courent seuls.
    b.sym((k, n) => {
      const z = 1.4, y = 1.75; b.bone('side' + n, 'chest', k * 0.35, 1.35, 0.45).bone('sideHead' + n, 'side' + n, k * 0.74, 1.72, 1.1).bone('sideJaw' + n, 'sideHead' + n, k * 0.76, 1.66, 1.22);
      b.layer(0.02, { k: 0.12 }).f('side' + n, FUR, [k * 0.35, 1.25, 0.5], [k * 0.74, 1.7, 1.1], 0.36, 0.29).f('side' + n, RAWD, [k * 0.42, 1.1, 0.4], [k * 0.72, 1.55, 1.15], 0.24, 0.17).ball('side' + n, FUR, [k * 0.55, 1.2, 0.35], 0.33).f('side' + n, FUR, [k * 0.68, 1.15, 0.3], [k * 0.85, 0.75, 0.5], 0.17, 0.1).f('side' + n, FUR, [k * 0.85, 0.75, 0.5], [k * 0.8, 0.5, 0.85], 0.09, 0.06);
      b.layer(0.0187, { k: 0.05 }); houndHead(b, 'sideHead' + n, 'sideJaw' + n, k * 0.8, y, z, 0.34, k > 0 ? 1 : 2);
      for (let i = 0; i < 8; i++) b.add(ring(0.05, 0.016, 10, 4.2), 'side' + n, STEEL, k * (0.28 + i * 0.03), 1.62 - i * 0.09, 0.66 - i * 0.07, 0, k * 0.8, 0.4); b.add(ring(0.33, 0.05, 26), 'side' + n, STRAP, k * 0.62, 1.55, 0.9, 0.7, k * 0.5, 0, 1, 1.1, 1.6);
    });
    b.bone('collar', 'neck', 0, 1.25, 1.12).add(sphere(0.13, 18), 'collar', EMBER, 0, 1.12, 1.36).add(ring(0.16, 0.03, 20), 'collar', IRON, 0, 1.12, 1.4); for (let i = 0; i < 6; i++) b.add(cone(0.03, 0.14, 6), 'collar', STEEL, Math.sin(i * 1.047) * 0.2, 1.12 + Math.cos(i * 1.047) * 0.2, 1.4, 0, 0, -i * 1.047);
  },
  init(e) { e.ch = e.halo('collar', 0xff8020, 1.4, 0, -0.13, 0.35); },
  pose(e, dt, t, f) {
    const M = f.merged || f.stage >= 2 ? 1 : 0, m = e.smooth('merge', M, dt, 2.5); if (e.base === undefined) e.base = e.holder.scale.x; e.holder.scale.setScalar(e.base * (f.size ? 1 : mix(1, 1.7, m)));
    houndPose(e, dt, t, f, (G, { slow }) => { if (M) { G.neckR[1] *= 0.5; G.handL[0] += 0.12; G.handR[0] += 0.12; } });
    for (const [n, k, ph] of [['L', 1, 1.3], ['R', -1, 3.1]]) { const s = part(f, 'sideHead' + n), stun = s?.stun > 0 || e.dead, H = e.b['sideHead' + n]; e.size('side' + n, m); H.rotation.x = e.smooth('sx' + n, stun ? 0.9 : f.state === 'bite' ? -0.3 : 0.1 * Math.sin(t * 1.9 + ph), dt, 8); H.rotation.y = k * 0.25 + 0.25 * Math.sin(t * 1.1 + ph); H.rotation.z = stun ? k * 0.4 : 0; e.b['side' + n].rotation.y = 0.12 * Math.sin(t * 1.4 + ph); e.b['sideJaw' + n].rotation.x = e.smooth('sj' + n, f.state === 'bite' || f.state === 'roar' ? 0.8 : 0.2 + 0.15 * Math.abs(Math.sin(t * 4 + ph)), dt, 9); }
    if (part(f, 'head')?.stun > 0) { e.b.head.rotation.x += 0.7; e.b.head.rotation.z += 0.3; }
    const o = has(f, 'collar') || e.openK > 0.5 ? 1 : 0; e.size('collar', 0.55 + 0.45 * e.smooth('col', o, dt, 8)); e.rage = e.smooth('rage', M ? 0.85 : f.stage ? 0.4 : 0.12, dt, 2); e.beat = Math.max(0, Math.sin(t * 6)) * m;
  },
  // Il se consume de l'intérieur.
  die(e, dt, s) { e.char = Math.min(1, s / 2.5); e.rage = Math.max(0, 1 - s / 4); if (s < 3 && e.every(dt, 22)) { const w = e.world(['head', 'hips', 'chest'][Math.floor(Math.random() * 3)]); e.fx?.sparks?.(w.x, w.y, w.z, 5, 4, null, [3, 1.1, 0.25]); } },
  reset(e) { e.fell = false; e.base = undefined; }
});
