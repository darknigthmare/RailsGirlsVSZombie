// Corps simples partagés avec les boss : même description qu'aux premiers jours (proportions, couleurs, pièces en plus), sculptée d'un bloc, regard et bouche peints.
import * as T from 'three';
import { sculpt } from '../sculpt.js';
import { pbr } from '../env.js';
import { skinMaterial, uniforms } from './skin.js';

export const P = (bone, color, a, b, ra, rb = ra, k = 0.05, s = 1) => ({ bone, color, a, b, ra, rb, k, s });
export const lump = (amp, f) => (x, y, z) => amp * Math.sin(x * f + 1.3) * Math.sin(y * f * 1.1) * Math.sin(z * f + 0.7);

// Un corps se décrit par ses proportions ; toutes les espèces partagent les mêmes os.
export function body({ h, girth = 1, shoulder = 0.2, hip = 0.1, head = 0.105, hunch = 0, arm = 1, skin, top, legs, shoes = 0x14110f, belly = 0, hump = 0, extra = [], k = 0.05 }) {
  const u = h / 1.78, y = v => v * u, g = girth * u, zc = hunch * u;
  const J = { hips: [null, 0, y(0.93), 0], spine: ['hips', 0, y(1.06), 0], chest: ['spine', 0, y(1.24), zc * 0.4], head: ['chest', 0, y(1.5), zc * 0.9] };
  const sh = shoulder * u, hp = hip * u, ay = y(1.42) - (hunch * 0.15) * u;
  const el = [sh + 0.09 * u, ay - 0.27 * u * arm, zc * 0.4], wr = [sh + 0.13 * u, ay - 0.52 * u * arm, zc * 0.5 + 0.06 * u];
  for (const [n, s] of [['L', -1], ['R', 1]]) {
    J['arm' + n] = ['chest', s * sh, ay, zc * 0.4]; J['fore' + n] = ['arm' + n, s * el[0], el[1], el[2]];
    J['leg' + n] = ['hips', s * hp, y(0.9), 0]; J['shin' + n] = ['leg' + n, s * hp * 1.12, y(0.48), 0.012 * u];
  }
  const hy = y(1.655), parts = [
    P('hips', legs, [-hp * 0.55, y(0.93), 0], [hp * 0.55, y(0.93), 0], 0.115 * g, 0.115 * g, 0.08, 0.85),
    P('spine', top, [0, y(1.02), belly * 0.3 * u], [0, y(1.16), zc * 0.25 + belly * 0.3 * u], (0.115 + belly) * g, (0.12 + belly * 0.8) * g, 0.08, 0.85),
    P('chest', top, [-sh * 0.42, y(1.31), zc * 0.4], [sh * 0.42, y(1.31), zc * 0.4], 0.135 * g, 0.135 * g, 0.09, 0.8),
    P('chest', top, [-sh * 0.8, ay, zc * 0.4], [sh * 0.8, ay, zc * 0.4], 0.068 * g, 0.068 * g, 0.07),
    P('head', skin, [0, y(1.44), zc * 0.7], [0, y(1.56), zc * 0.9], 0.052 * g, 0.048 * u, 0.04),
    P('head', skin, [0, hy + 0.012 * u, zc * 0.9 - 0.012 * u], [0, hy + 0.03 * u, zc * 0.9 + 0.01 * u], head * u, head * 0.97 * u, 0.03),
    P('head', skin, [0, hy - 0.07 * u, zc * 0.9 + 0.03 * u], [0, hy - 0.1 * u, zc * 0.9 + 0.06 * u], 0.06 * u, 0.042 * u, 0.05),
    P('head', skin, [0, hy - 0.005 * u, zc * 0.9 + 0.1 * u], [0, hy - 0.03 * u, zc * 0.9 + 0.115 * u], 0.013 * u, 0.017 * u, 0.02)
  ];
  if (hump) parts.push(P('chest', top, [0, y(1.4), zc * 0.1 - 0.08 * u], [0, y(1.3), -0.05 * u], hump * u, hump * 0.8 * u, 0.1));
  for (const [n, s] of [['L', -1], ['R', 1]]) {
    const E = [s * el[0], el[1], el[2]], W = [s * wr[0], wr[1], wr[2]];
    parts.push(P('arm' + n, top, [s * sh, ay, zc * 0.4], [s * el[0] * 0.97, el[1] * 1.0 + 0.05 * u, el[2]], 0.056 * g, 0.045 * g, 0.03), P('arm' + n, skin, [s * el[0] * 0.95, el[1] + 0.06 * u, el[2]], E, 0.04 * g, 0.036 * g, 0.02));
    parts.push(P('fore' + n, skin, E, W, 0.038 * g, 0.026 * g, 0.02), P('fore' + n, skin, W, [W[0] + s * 0.005, W[1] - 0.07 * u, W[2] + 0.02 * u], 0.034 * g, 0.03 * g, 0.02, 0.6));
    for (let f = -1; f <= 2; f++) parts.push(P('fore' + n, skin, [W[0] + f * 0.013 * g, W[1] - 0.09 * u, W[2] + 0.025 * u], [W[0] + f * 0.02 * g, W[1] - 0.165 * u, W[2] + 0.055 * u], 0.0105 * g, 0.006 * g, 0.008));
    parts.push(P('leg' + n, legs, [s * hp, y(0.88), 0], [s * hp * 1.12, y(0.49), 0.012 * u], 0.086 * g, 0.057 * g, 0.03), P('shin' + n, legs, [s * hp * 1.12, y(0.48), 0.012 * u], [s * hp * 1.15, y(0.16), -0.01 * u], 0.056 * g, 0.043 * g, 0.03));
    parts.push(P('shin' + n, skin, [s * hp * 1.15, y(0.17), -0.01 * u], [s * hp * 1.15, y(0.09), -0.01 * u], 0.034 * g, 0.034 * g, 0.01), P('shin' + n, shoes, [s * hp * 1.15, y(0.055), -0.03 * u], [s * hp * 1.25, y(0.04), 0.14 * u], 0.046 * g, 0.037 * g, 0.03));
  }
  for (const e of extra) parts.push(P(e[0], e[1], e[2].map(v => v * u), e[3].map(v => v * u), e[4] * u, (e[5] ?? e[4]) * u, e[6] ?? 0.05));
  return { parts, J, u, eye: [0.04 * u, hy + 0.008 * u, zc * 0.9 + 0.088 * u] };
}

export const boils = (bone, color, list) => list.map(([x, y, z, r]) => [bone, color, [x, y, z], [x, y, z], r, r, 0.05]);
export const B001 = { cell: 0.05, eyeColor: '1.,.06,.03', variants: [
    { h: 3.6, skin: 0x5e4d42, top: 0x4a3c34, legs: 0x191a1e, shoes: 0x0c0c0e, hunch: 0.13, girth: 1.4, shoulder: 0.3, hip: 0.13, head: 0.1, arm: 1.12, hump: 0.12, extra: [
      ['head', 0x121114, [0, 1.68, 0.08], [0, 1.72, 0.1], 0.125, 0.115, 0.03], ['head', 0x121114, [0, 1.6, 0.07], [0, 1.46, 0.06], 0.11, 0.17, 0.05], ['head', 0x121114, [0, 1.8, 0.05], [0, 1.94, -0.02], 0.07, 0.015, 0.06],
      ['hips', 0x2a1a14, [0, 0.95, 0.12], [0, 0.5, 0.17], 0.1, 0.13, 0.05], ['hips', 0x55504a, [-0.17, 1.0, 0.02], [0.17, 1.0, 0.02], 0.085, 0.085, 0.03],
      ['chest', 0x46464b, [0.32, 1.47, 0.05], [0.38, 1.42, 0.05], 0.12, 0.1, 0.02], ['foreL', 0x46464b, [-0.4, 1.1, 0.07], [-0.44, 0.95, 0.09], 0.065, 0.055, 0.02], ['foreR', 0x46464b, [0.4, 1.1, 0.07], [0.44, 0.95, 0.09], 0.065, 0.055, 0.02]] }] };

// eye, u : regard et échelle du corps ; eyeColor : '1.,.42,.12' ou [r, g, b] ; state : Vector4 (givre, force des yeux, dissolution, graine).
export function flesh(eye, u, eyeColor, state) {
  const o = uniforms(); if (state) o.uState.value = state; o.uEye.value.set(eye[0] / u, eye[1] / u, eye[2] / u, u); o.uEyeC.value.setRGB(...(typeof eyeColor === 'string' ? eyeColor.split(',').map(Number) : eyeColor)); return skinMaterial(o);
}
const cache = new Map();
// Géométrie d'un corps simple. spec : { variants, cell, eyeColor }.
export function species(id, variant, spec) {
  const key = id + variant;
  if (!cache.has(key)) { const s = spec, b = body(s.variants[variant]), names = Object.keys(b.J); cache.set(key, { ...b, h: 1.78 * b.u, names, bones: b.J, geometry: sculpt(b.parts, names, { cell: s.cell, noise: lump(0.008 * b.u, 14 / b.u) }), eyeColor: s.eyeColor, limbs: {} }); }
  return cache.get(key);
}
// Hache d'Executioner : une porte de cellule taillée en lame.
export function cellAxe(e) {
    const g = new T.Group(), steel = pbr({ color: 0x6a6d74, roughness: 0.4, metalness: 0.9 }, { space: 'object', scale: 2, grime: 0.9, vary: 0.7, color: 'diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.14,.008,.006),smoothstep(.45,.62,fbm3(vO*2.3)));', key: 'axe' });
    const blade = new T.Shape(); blade.moveTo(0, -0.55); blade.quadraticCurveTo(0.75, -0.8, 1.05, -0.95); blade.quadraticCurveTo(1.25, 0, 1.05, 0.95); blade.quadraticCurveTo(0.75, 0.75, 0, 0.55); blade.closePath();
    for (const y of [-0.3, 0, 0.3]) { const h = new T.Path(); h.moveTo(0.2, y - 0.09); h.lineTo(0.72, y - 0.09); h.lineTo(0.72, y + 0.09); h.lineTo(0.2, y + 0.09); h.closePath(); blade.holes.push(h); }
    const b = new T.Mesh(new T.ExtrudeGeometry(blade, { depth: 0.07, bevelSize: 0.05, bevelThickness: 0.03, bevelSegments: 2 }), steel); b.position.set(0, 0, -0.035);
    const shaft = new T.Mesh(new T.CylinderGeometry(0.055, 0.065, 3.3, 10), steel); shaft.position.y = -1.1;
    g.add(b, shaft); b.castShadow = shaft.castShadow = true; g.position.set(0.08, -0.62, 0.15); g.rotation.set(1.35, 0, 0); g.children.forEach(c => { c.position.y += 0.9; });
  e.b.foreR.add(g); e.axe = g;
}
export function poseExecutioner(e, t) {
  const f = e.foe, b = e.b, k = Math.min(1, f.t), ease = k * k * (3 - 2 * k);
  b.armR.rotation.set(-0.35, 0, -0.18); b.foreR.rotation.x = -0.35; b.armL.rotation.x *= 0.4;
  if (f.state === 'raise') { const q = Math.min(1, f.t / 0.9); b.armR.rotation.x = -0.4 - q * 2.4; b.armL.rotation.x = -0.4 - q * 2.2; b.foreR.rotation.x = -0.5; b.spine.rotation.x = -0.3 * q; b.hips.position.y -= 0.05; }
  if (f.state === 'stuck') { b.spine.rotation.x = 0.75 + Math.sin(t * 9) * 0.05; b.armR.rotation.x = -1.15; b.armL.rotation.x = -1.2; b.foreR.rotation.x = -0.1; b.hips.rotation.x = 0.25; }
  if (f.state === 'drag') { b.armR.rotation.x = 0.45; b.spine.rotation.x = 0.3; b.head.rotation.set(-0.3, 0, 0); }
  if (f.state === 'charge') { b.spine.rotation.x = 0.45; b.armR.rotation.x = -1.9; b.foreR.rotation.x = -0.6; }
  if (f.state === 'kneel') { b.hips.position.y = e.rest.y - ease * 1.35; b.legL.rotation.x = -1.35 * ease; b.shinL.rotation.x = 1.5 * ease; b.legR.rotation.x = 0.2 * ease; b.shinR.rotation.x = 1.5 * ease; b.spine.rotation.x = 0.55 * ease; b.head.rotation.x = 0.35; }
  if (f.state === 'roar') { b.spine.rotation.x = -0.35; b.head.rotation.set(-0.55 + Math.sin(t * 40) * 0.04, 0, 0); b.armL.rotation.set(-0.7, 0, -0.9); b.armR.rotation.set(-0.7, 0, 0.9); }
  e.state.y = f.open ? 2.5 : 1;
}
