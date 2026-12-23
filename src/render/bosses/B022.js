// Lazarus : cadavre de laboratoire qui revient à chaque mort, plus proche de vous. Votre arme, puis votre signature.
import * as T from 'three';
import { bible } from '../../sim/core.js';
import { p, lumps } from './body.js';
import { species, has, clamp, mix } from './actor.js';
import { aura } from './skin.js';
import { human, act, wield, skull } from './human.js';
import { guns, FAMILIES } from './guns.js';
import { box, cyl, ring, sphere, tube, cone, plate, rock } from './geo.js';

const SKIN = p(0x8d8f86), SCAR = p(0x4a1c22, 'gland'), TROU = p(0x5f6f70, 'cloth'), BAND = p(0xa39c88, 'cloth'), STEEL = p(0xa4a8b2, 'metal', { r: 0.3 }), CORE = p(0x8b5cf6, 'weak', { g: 1.2 }), VIOLET = p(0x8b5cf6, 'glow', { g: 0.9 }), CRYST = p(0x5a3a9a, 'gland', { r: 0.1 }), TUBE = p(0x9fb0a8, 'smooth'), BELT = p(0x2a221c, 'leather'), HAIR = p(0x1b1719, 'fur');
// Couleurs de signature de la page 12.
const SIGN = { Ashley: 0xff5ab0, Raven: 0xd01830, Akira: 0x49d6ff, Victoria: 0xffc040, Elena: 0xffa030, Jillian: 0xc8d2e6, Nyx: 0x9a50ff, Morgan: 0xff5a18, Rebecca: 0xfff0d0, Sasha: 0x50a0ff, Luna: 0xff80e0, Scarlet: 0xe02848, Mei: 0x60e0a0, Freya: 0xa8e4ff, Carmen: 0xe8b060, Iris: 0x60d890, Bianca: 0xf0f0ff, Yuki: 0xffa8c8, Roxanne: 0xff7040, Aurora: 0xa8c8ff };

export const B022 = species('B022', {
  h: 2.6, rage: 0x8b5cf6, open: 0xffb060, map: { rush: 'walk', claw: 'raise', corpse: 'corpse', revive: 'emerge', mirror: 'walk', aim: 'shoot', burst: 'shoot', reloading: 'stagger', signature: 'cast', unleash: 'roar', drained: 'kneel' },
  build(b) {
    human(b, { m: 0.98, sh: 0.2, hip: 0.092, hunch: 0.04, head: 0.094, waist: 0.82, skin: SKIN, top: SKIN, legs: TROU, boots: BAND, ribs: true, noise: lumps(0.004, 8), claws: 0.7, face: (q, H) => { skull(q, H, { skin: SKIN, eye: 0x8b5cf6, eyes: 1.2, nose: false, fangs: 0.7 }); const { y, z, r } = H; for (let i = 0; i < 9; i++) q.add(box(r * 0.05, r * 0.24, r * 0.05), 'head', STEEL, -r * 0.5 + i * r * 0.12, y + r * (0.72 + 0.32 * Math.sin(i * 0.4)), z + r * (0.62 - 0.05 * i), 0.5, 0, 0.3); q.f('head', SCAR, [-r * 0.55, y + r * 0.72, z + r * 0.6], [r * 0.5, y + r * 0.9, z + r * 0.1], r * 0.05); } });
    const { A, arm: { wr } } = b; b.bone('grow1', 'chest', 0, 1.3, 0).bone('grow2', 'chest', 0, 1.3, 0).bone('back', 'chest', 0, 1.3, -0.12);
    // Autopsie en Y, agrafée ; noyau violet sous le sternum.
    b.layer(0.008, { k: 0.01 }).f('chest', SCAR, [-0.14, A - 0.0, 0.085], [0, 1.31, 0.132], 0.014).f('chest', SCAR, [0.14, A - 0.0, 0.085], [0, 1.31, 0.132], 0.014).f('chest', SCAR, [0, 1.31, 0.13], [0, 1.14, 0.12], 0.014).ball('chest', CORE, [0, 1.285, 0.112], 0.045, { e: [1, 1.2, 0.8] }).f('hips', BELT, [-0.09, 0.98, 0], [0.09, 0.98, 0], 0.04, 0.04, { e: [1, 0.6, 3] });
    for (let i = 0; i < 12; i++) { const k = i < 4 ? -1 : i < 8 ? 1 : 0, j = i % 4; b.add(box(0.045, 0.007, 0.007), 'chest', STEEL, k ? k * (0.125 - j * 0.034) : 0, k ? A - 0.02 - j * 0.028 : 1.24 - j * 0.028, k ? 0.1 + j * 0.011 : 0.142 - j * 0.004, 0, 0, k ? -k * 0.9 : 0); }
    b.sym((k, n) => { for (let i = 0; i < 5; i++) b.add(ring(0.04 - i * 0.002, 0.009, 14), 'fore' + n, BAND, k * (b.arm.el[0] + 0.01 * i + 0.012), b.arm.el[1] - 0.07 - i * 0.026, 0.01 + i * 0.006, 1.57 + (i % 2) * 0.25); b.add(tube([[k * 0.06, 1.2, 0.12], [k * 0.17, 1.12, 0.12], [k * 0.19, 1.25, -0.03], [k * 0.1, 1.35, -0.13]], 0.008, 24), 'chest', TUBE); b.add(cyl(0.035, 0.035, 0.2, 14), 'back', p(0x8b5cf6, 'gland', { r: 0.1 }), k * 0.055, 1.28, -0.15).add(cyl(0.039, 0.039, 0.03, 14), 'back', STEEL, k * 0.055, 1.39, -0.15).add(cyl(0.039, 0.039, 0.03, 14), 'back', STEEL, k * 0.055, 1.17, -0.15); });
    // Première résurrection : cristaux de Genesis sur l'épaule ; seconde : couronne d'éclats dans le dos.
    for (let i = 0; i < 11; i++) b.add(cone(0.028 + (i % 3) * 0.008, 0.14 + (i % 4) * 0.05, 5), 'grow1', i % 4 ? CRYST : VIOLET, -0.2 - (i % 3) * 0.03, A + 0.05 + (i % 2) * 0.03, -0.07 + i * 0.013, -0.7 + i * 0.13, i, 0.5 + (i % 3) * 0.3);
    for (let i = 0; i < 9; i++) { const a = (i - 4) * 0.34; b.add(cone(0.026, 0.42 - Math.abs(i - 4) * 0.035, 4), 'grow2', i % 2 ? VIOLET : CRYST, Math.sin(a) * 0.34, 1.42 + Math.cos(a) * 0.3, -0.17, -0.1, 0, -a); }
    b.sym(k => { for (let i = 0; i < 4; i++) b.add(cone(0.018, 0.1, 5), 'grow2', CRYST, k * (0.09 + i * 0.03), 1.18 + i * 0.05, 0.1 - i * 0.02, 1.2, 0, -k * 0.6); });
    guns(b, 'handR', -wr[0], wr[1] - 0.06, wr[2], VIOLET, 0.85);
  },
  init(e) { e.cl = e.halo('chest', 0x8b5cf6, 1.2, 0, 0.05, 0.22); e.cloak3 = aura(0x8b5cf6, { power: 1.5, fill: 0.05 }); e.wings = new T.Mesh(new T.TorusGeometry(0.62, 0.022, 8, 64), e.cloak3); e.wing2 = new T.Mesh(new T.TorusGeometry(0.8, 0.012, 6, 64), e.cloak3); e.b.back.add(e.wings, e.wing2); e.wings.position.set(0, 0.35, -0.25); e.wing2.position.set(0, 0.35, -0.3); },
  pose(e, dt, t, f) {
    const u = e.u, lives = f.lives ?? 3 - Math.min(2, f.stage), W = bible.weapons[f.weapon ?? 'W001'] ?? bible.weapons.W001, gi = FAMILIES.indexOf(W.family), armed = lives <= 2 && !e.dead, col = SIGN[f.hero] ?? 0x8b5cf6, sig = lives <= 1;
    const C = act(e, dt, t, { w: lives === 3 ? 1.3 : 0.6, stride: 0.8, lean: lives === 3 ? 0.2 : 0.04, width: 0.12, spread: 0.3, arms: lives === 3 ? 'claw' : 'low' }, (G, { g, q, slow, sw, k }) => {
      if (lives === 3) { G.headR[2] += 0.25; G.hipsR[2] += sw * 0.12 * k; }
      if (armed && ['walk', 'idle'].includes(g)) { G.handR = [0.2, 1.05, 0.26]; G.handL = [-0.02, 1.1, 0.5]; G.shaft = [-0.25, 0.1, 1]; G.edge = [0, 1, 0]; }
      if (f.state === 'burst') { G.chestR[0] = -0.05 + Math.sin(t * 60) * 0.03; G.handR[2] = 0.38 + Math.sin(t * 60) * 0.03; }
      if (f.state === 'reloading') { G.shaft = [-0.5, 0.8, 0.5]; G.handL = [-0.1 + slow * 0.05, 0.95, 0.35]; G.handR = [0.2, 1.05, 0.3]; G.headR = [0.45, 0, 0]; G.spineR = [0.15, 0, 0]; G.chestR = [0.1, 0, 0]; }
      if (f.state === 'signature') { G.handL = [-0.5, 1.95, 0]; G.handR = [0.5, 1.95, 0]; G.headR = [-0.5, 0, 0]; G.chestR = [-0.25, 0, 0]; G.shaft = [0.2, 1, 0]; G.hips[1] += 0.05; }
      if (f.state === 'corpse') { const z = clamp(e.stateK * 1.6); G.hips = [0, mix(0.8, 0.13, z), -0.1]; G.hipsR = [-1.45 * z, 0.2, 0]; G.spineR = [-0.05, 0, 0.15]; G.chestR = [0, 0, 0.1]; G.headR = [0.1, 0.6, 0]; G.footR = [0.16, 0.05, 0.75]; G.footL = [-0.2, 0.05, 0.62]; G.toeR = [-1.2, 0.5]; G.toeL = [-1.2, -0.4]; G.handR = [0.62, 0.06, -0.5]; G.handL = [-0.5, 0.06, -0.8]; G.jaw = [0.4]; G.elbow = [1, 0, 0]; }
      if (f.state === 'revive') { G.chestR = [-0.5 * (1 - q), 0, Math.sin(t * 30) * 0.05]; G.headR = [-0.6 * (1 - q), Math.sin(t * 25) * 0.1, 0]; }
    });
    FAMILIES.forEach((_, i) => { e.size('gun' + i, armed && i === gi ? 1 : 0); }); if (armed) wield(e, C, 'gun' + gi); e.size('grow1', e.smooth('g1', lives <= 2 ? 1 : 0, dt, 2)).size('grow2', e.smooth('g2', sig ? 1 : 0, dt, 2));
    const s = e.smooth('sig', e.dead ? 0 : sig ? (['signature', 'unleash'].includes(f.state) ? 1 : 0.3) : 0, dt, 5); e.cloak3.uniforms.uC.value.setHex(col); e.cloak3.uniforms.uA.value = s * 1.6; e.cloak3.uniforms.uT.value = t; e.wings.visible = e.wing2.visible = s > 0.01; e.wings.rotation.z = t * 0.7; e.wing2.rotation.z = -t * 0.5; e.wing2.scale.setScalar(1 + 0.1 * Math.sin(t * 6)); if (f.state === 'signature' && e.every(dt, 25)) { const w = e.world('chest'), c = e.cloak3.uniforms.uC.value; e.fx?.sparks?.(w.x + (Math.random() - 0.5) * 2, w.y + Math.random(), w.z, 1, 2, null, [c.r * 3, c.g * 3, c.b * 3]); }
    e.beat = Math.pow(Math.max(0, Math.sin(t * (4 - lives) * 2.4)), 5); if (f.state === 'corpse') { e.uni.uState.value.y = Math.max(0, 1 - e.stateK * 2); e.beat = e.stateK > 1.2 ? Math.pow(Math.max(0, Math.sin(t * 5)), 8) : 0; } if (f.state === 'burst' && e.every(dt, 25)) { const w = e.world('gun' + gi), S = Math.sin(f.heading), K = Math.cos(f.heading); e.fx?.sparks?.(w.x + S * 1.2, w.y, w.z + K * 1.2, 3, 7, null, [3, 1.8, 0.7]); }
    e.rage = e.smooth('rage', [0, 0.9, 0.5, 0.12][Math.max(1, lives)], dt, 2); e.cl.u.uA.value = Math.max(e.openK * (has(f, 'core') || f.open ? 0.9 : 0), f.state === 'corpse' ? e.beat * 0.5 : 0);
  },
  // Cette fois il se défait en poussière violette.
  die(e, dt, s) { e.uni.uState.value.z = clamp((s - 1.4) / 3); if (s < 4 && e.every(dt, 20)) { const w = e.world('chest'); e.fx?.sparks?.(w.x, w.y, w.z, 2, 3, null, [1.3, 0.7, 3]); } },
  reset(e) { e.fell = false; }
});
