// Infectés : corps sculptés, squelette, marche et chute procédurales, membres détachables.
import * as T from 'three';
import { sculpt, rig } from './sculpt.js';
import { pbr } from './env.js';
import { SHAPES } from '../sim/shapes.js';
import { BOSS_SPECIES } from './bosses.js';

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
const SPECIES = {
  Z001: { cell: 0.027, eyeColor: '1.,.42,.12', variants: [
    { h: 1.78, skin: 0x7d8468, top: 0x4b5563, legs: 0x23262e, hunch: 0.08 },
    { h: 1.74, skin: 0x8a7f6c, top: 0x7a2f28, legs: 0x3a3126, hunch: 0.12, girth: 1.12, belly: 0.03 },
    { h: 1.76, skin: 0x6f7c70, top: 0x8c8474, legs: 0x2a3340, hunch: 0.05, girth: 0.92, shoulder: 0.17, hip: 0.11 }] },
  Z002: { cell: 0.025, eyeColor: '1.,.75,.2', variants: [
    { h: 1.7, skin: 0x8d8a6e, top: 0x8d8a6e, legs: 0x31353d, hunch: 0.2, girth: 0.8, arm: 1.12, extra: [...[0, 1, 2, 3].flatMap(i => [-1, 1].map(s => ['chest', 0x79755c, [s * 0.02, 1.2 + i * 0.05, 0.13], [s * 0.1, 1.22 + i * 0.05, 0.075], 0.013, 0.009, 0.012]))] },
    { h: 1.66, skin: 0x7c8571, top: 0x9b4a1d, legs: 0x20242b, hunch: 0.17, girth: 0.82, arm: 1.1 }] },
  Z021: { cell: 0.042, eyeColor: '1.,.15,.05', variants: [
    { h: 2.65, skin: 0x7c6a58, top: 0x6d5a4b, legs: 0x23272c, hunch: 0.24, girth: 1.75, shoulder: 0.33, hip: 0.15, head: 0.085, arm: 1.22, belly: 0.05, hump: 0.2, k: 0.09, extra: [['foreR', 0x7c6a58, [0.5, 0.83, 0.17], [0.52, 0.7, 0.2], 0.13, 0.14], ['armR', 0x74604f, [0.38, 1.4, 0.1], [0.44, 1.2, 0.1], 0.15, 0.11], ...boils('chest', 0x8f4a3a, [[0.2, 1.55, 0, 0.09], [-0.18, 1.5, -0.14, 0.1], [0.05, 1.45, -0.2, 0.08]])] }] },
  Z022: { cell: 0.029, eyeColor: '.65,1.,.1', variants: [
    { h: 1.86, skin: 0x7f8a55, top: 0x59603f, legs: 0x2b2d25, hunch: 0.16, girth: 1.1, belly: 0.085, head: 0.095, extra: [...boils('head', 0xa4c43a, [[0.07, 1.5, 0.17, 0.07], [-0.075, 1.49, 0.17, 0.075], [0, 1.44, 0.18, 0.07]]), ...boils('spine', 0xa9c63c, [[0.09, 1.12, 0.14, 0.065], [-0.08, 1.05, 0.15, 0.075], [0.01, 1.2, 0.17, 0.05]]), ...boils('chest', 0xa9c63c, [[0.12, 1.38, -0.09, 0.075], [-0.1, 1.33, -0.12, 0.085]])] }] },
  B001: { cell: 0.05, eyeColor: '1.,.06,.03', variants: [
    { h: 3.6, skin: 0x5e4d42, top: 0x4a3c34, legs: 0x191a1e, shoes: 0x0c0c0e, hunch: 0.13, girth: 1.4, shoulder: 0.3, hip: 0.13, head: 0.1, arm: 1.12, hump: 0.12, extra: [
      ['head', 0x121114, [0, 1.68, 0.08], [0, 1.72, 0.1], 0.125, 0.115, 0.03], ['head', 0x121114, [0, 1.6, 0.07], [0, 1.46, 0.06], 0.11, 0.17, 0.05], ['head', 0x121114, [0, 1.8, 0.05], [0, 1.94, -0.02], 0.07, 0.015, 0.06],
      ['hips', 0x2a1a14, [0, 0.95, 0.12], [0, 0.5, 0.17], 0.1, 0.13, 0.05], ['hips', 0x55504a, [-0.17, 1.0, 0.02], [0.17, 1.0, 0.02], 0.085, 0.085, 0.03],
      ['chest', 0x46464b, [0.32, 1.47, 0.05], [0.38, 1.42, 0.05], 0.12, 0.1, 0.02], ['foreL', 0x46464b, [-0.4, 1.1, 0.07], [-0.44, 0.95, 0.09], 0.065, 0.055, 0.02], ['foreR', 0x46464b, [0.4, 1.1, 0.07], [0.44, 0.95, 0.09], 0.065, 0.055, 0.02]] }] }
};

export function flesh(eye, u, eyeColor, state) {
  const v = n => n.map(x => x.toFixed(4)).join(',');
  return pbr({ vertexColors: true, roughness: 0.72 }, {
    space: 'object', scale: 3.4 / u, bump: 0.02 * u, vary: 0.6, grime: 0.55, wet: 0.7, key: 'flesh' + v(eye), uniforms: { uState: { value: state } },
    pars: 'uniform vec4 uState;float gEye;',
    color: /* glsl */`
      vec3 e=vec3(${v(eye)});vec2 fd=vec2(abs(vO.x)-e.x,vO.y-e.y)/${(0.021 * u).toFixed(4)};float front=smoothstep(${(eye[2] - 0.045 * u).toFixed(4)},${(eye[2] - 0.01 * u).toFixed(4)},vO.z);
      float sock=smoothstep(2.,.6,length(fd*vec2(.8,1.)))*front;diffuseColor.rgb*=1.-.8*sock;gEye=smoothstep(.5,.2,length(fd))*front;
      vec2 mo=vec2(vO.x,vO.y-e.y+${(0.083 * u).toFixed(4)})/${(0.032 * u).toFixed(4)};float mouth=smoothstep(1.,.75,length(mo*vec2(1.,1.5)))*front;
      float teeth=step(.3,fract(vO.x*${(75 / u).toFixed(2)}))*step(.22,abs(mo.y))*step(abs(mo.y),.6);diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.05,.004,.004),vec3(.5,.44,.3),teeth),mouth);
      float gore=smoothstep(.56,.68,fbm3(vO*${(4.2 / u).toFixed(3)}+uState.w*31.));gore=max(gore,smoothstep(2.6,.8,length(mo*vec2(1.,.55)+vec2(0.,.5)))*front*.85);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.16,.008,.008)*(.5+gDetail),gore);
      float vein=smoothstep(.018,.0,abs(n3(vO*${(15 / u).toFixed(3)})-.5));diffuseColor.rgb*=1.-.35*vein;
      float ice=uState.x*smoothstep(.25,.6,gDetail+uState.x*.35);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.55,.78,.95),ice*.8);
      if(uState.z>0.&&gDetail<uState.z*1.25)discard;gWet=max(gWet,gore*.8);`,
    emissive: `totalEmissiveRadiance+=vec3(${eyeColor})*gEye*7.*uState.y+vec3(.03,.12,.2)*uState.x*.6;if(uState.z>0.)totalEmissiveRadiance+=vec3(3.,.5,.08)*smoothstep(.1,.0,gDetail-uState.z*1.25);`
  });
}

export const spec = id => SPECIES[id] ?? BOSS_SPECIES[id] ?? (id[0] === 'B' ? SPECIES.B001 : SPECIES.Z001);
const cache = new Map();
export function species(id, variant) {
  const key = id + variant;
  if (!cache.has(key)) {
    const s = spec(id), b = body(s.variants[variant]), names = Object.keys(b.J);
    const geometry = sculpt(b.parts, names, { cell: s.cell, noise: lump(0.008 * b.u, 14 / b.u) });
    const piece = prefix => { const list = b.parts.filter(p => prefix.includes(p.bone)); return sculpt(list, names, { cell: s.cell * 1.25 }); };
    cache.set(key, { ...b, geometry, eyeColor: s.eyeColor, limbs: id === 'B001' ? {} : { armL: piece(['armL', 'foreL']), armR: piece(['armR', 'foreR']), legL: piece(['legL', 'shinL']), legR: piece(['legR', 'shinR']) } });
  }
  return cache.get(key);
}

export class Horde {
  constructor(scene, fx, quality) {
    this.scene = scene; this.fx = fx; this.live = new Map(); this.pool = {}; this.corpses = []; this.pieces = [];
    this.maxCorpses = [14, 26, 40][quality]; this.gore = true; this.calm = false;
    this.pieceMaterial = pbr({ vertexColors: true, roughness: 0.6 }, { space: 'object', scale: 3.4, bump: 0.02, vary: 0.6, grime: 0.7, key: 'piece', color: 'diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.17,.008,.008),smoothstep(.4,.6,gDetail));' });
  }
  // game (facultatif) : ne prépare que les espèces que la partie peut faire venir.
  warmup() { for (const id of Object.keys(SPECIES)) SPECIES[id].variants.forEach((_, v) => species(id, v)); }

  // Un boss peut fournir tout son corps : make(horde, foe) renvoie au moins { holder }, avec en option reset() et dispose().
  make(id, variant, foe = null) {
    const key = id + variant, free = this.pool[key]?.pop(), own = BOSS_SPECIES[id];
    if (free) { free.reset?.(); return free; }
    if (own?.make) { const e = own.make(this, foe ?? { id, seed: 0.5, uid: -1 }); e.key = key; e.id = id; e.own = own; e.flinch = 0; return e; }
    const s = species(id, variant), r = rig(s.J), state = new T.Vector4(0, 1, 0, Math.random());
    const mesh = new T.SkinnedMesh(s.geometry, flesh(s.eye, s.u, s.eyeColor, state));
    mesh.add(r.root); mesh.bind(new T.Skeleton(r.list)); mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false;
    const holder = new T.Group(); holder.add(mesh);
    const rest = r.bones.hips.position.clone();
    const e = { key, id, s, own, mesh, holder, b: r.bones, state, rest };
    if (id === 'B001') this.arm(e);
    e.reset = () => { for (const b of r.list) { b.rotation.set(0, 0, 0); b.scale.setScalar(1); } r.bones.hips.position.copy(rest); holder.rotation.set(0, 0, 0); state.set(0, 1, 0, Math.random()); e.flinch = 0; };
    e.reset();
    return e;
  }
  // Hache d'Executioner : une porte de cellule taillée en lame.
  arm(e) {
    const g = new T.Group(), steel = pbr({ color: 0x6a6d74, roughness: 0.4, metalness: 0.9 }, { space: 'object', scale: 2, grime: 0.9, vary: 0.7, color: 'diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.14,.008,.006),smoothstep(.45,.62,fbm3(vO*2.3)));', key: 'axe' });
    const blade = new T.Shape(); blade.moveTo(0, -0.55); blade.quadraticCurveTo(0.75, -0.8, 1.05, -0.95); blade.quadraticCurveTo(1.25, 0, 1.05, 0.95); blade.quadraticCurveTo(0.75, 0.75, 0, 0.55); blade.closePath();
    for (const y of [-0.3, 0, 0.3]) { const h = new T.Path(); h.moveTo(0.2, y - 0.09); h.lineTo(0.72, y - 0.09); h.lineTo(0.72, y + 0.09); h.lineTo(0.2, y + 0.09); h.closePath(); blade.holes.push(h); }
    const b = new T.Mesh(new T.ExtrudeGeometry(blade, { depth: 0.07, bevelSize: 0.05, bevelThickness: 0.03, bevelSegments: 2 }), steel); b.position.set(0, 0, -0.035);
    const shaft = new T.Mesh(new T.CylinderGeometry(0.055, 0.065, 3.3, 10), steel); shaft.position.y = -1.1;
    g.add(b, shaft); b.castShadow = shaft.castShadow = true; g.position.set(0.08, -0.62, 0.15); g.rotation.set(1.35, 0, 0); g.children.forEach(c => { c.position.y += 0.9; });
    e.b.foreR.add(g); e.axe = g;
  }

  spawn(foe) {
    const n = spec(foe.id).variants?.length ?? 1, e = this.make(foe.id, Math.floor(foe.seed * n) % n, foe);
    e.foe = foe; e.walk = foe.seed * 20; e.lx = foe.x; e.lz = foe.z; e.fall = 0;
    if (!e.s) { this.scene.add(e.holder); this.live.set(foe.uid, e); return; } // corps fourni par un boss, déjà à l'échelle
    const scale = SHAPES[foe.id].h / (e.s.u * 1.78) * (0.95 + foe.seed * 0.09); e.holder.scale.setScalar(scale);
    this.scene.add(e.holder); this.live.set(foe.uid, e);
  }

  // pose(e, dt, t, api) d'un boss remplace tout ; api.base() applique d'abord la pose humanoïde commune.
  pose(e, dt, t) { if (e.own?.pose) e.own.pose(e, dt, t, { horde: this, fx: this.fx, base: () => this.poseHuman(e, dt, t) }); else this.poseHuman(e, dt, t); }
  poseHuman(e, dt, t) {
    const f = e.foe, b = e.b, u = e.s.u, move = Math.hypot(f.x - e.lx, f.z - e.lz); e.lx = f.x; e.lz = f.z;
    const run = f.id === 'Z002', heavy = f.id === 'Z021' || f.boss, stride = run ? 1.7 : heavy ? 1.9 : 1.05;
    e.walk += move / stride * Math.PI * 1; e.flinch = Math.max(0, (e.flinch ?? 0) - dt * 5);
    const w = e.walk, limp = f.id === 'Z001' ? 0.55 : 1, s = Math.sin(w), c = Math.cos(w), amp = run ? 0.95 : heavy ? 0.5 : 0.48, tw = f.seed * 6;
    b.legL.rotation.x = s * amp * limp; b.legR.rotation.x = -s * amp; b.shinL.rotation.x = Math.max(0, -c) * amp * 1.35 * limp + 0.08; b.shinR.rotation.x = Math.max(0, c) * amp * 1.35 + 0.08;
    b.hips.position.y = e.rest.y - Math.abs(s) * 0.035 * u - 0.012 * u; b.hips.rotation.set(run ? 0.22 : 0.05, s * 0.1, c * (heavy ? 0.06 : 0.05) + (f.id === 'Z001' ? 0.05 : 0));
    b.spine.rotation.set((run ? 0.3 : 0.12) - e.flinch * 0.5, -s * 0.14, Math.sin(t * 1.1 + tw) * 0.05); b.chest.rotation.set(0.06 - e.flinch * 0.35, -s * 0.12, (e.flinchSide ?? 0) * e.flinch * 0.3);
    b.head.rotation.set(-0.15 + Math.sin(t * 2.3 + tw) * 0.1 - e.flinch * 0.5, Math.sin(t * 0.9 + tw * 2) * 0.35 + (Math.sin(t * 7 + tw) > 0.94 ? 0.4 : 0), (f.seed - 0.5) * 0.6 + Math.sin(t * 1.7 + tw) * 0.12);
    const reach = run ? 0.3 : heavy ? 0.1 : 0.75 + f.seed * 0.55;
    b.armL.rotation.set(-reach - s * (run ? 0.9 : 0.16), 0, 0.12); b.armR.rotation.set(-reach * (0.4 + f.seed) + s * (run ? 0.9 : 0.16), 0, -0.12); b.foreL.rotation.x = -0.5 - (run ? 0.7 : 0.2); b.foreR.rotation.x = -0.35 - (run ? 0.7 : 0.2);
    if (f.attack && !f.boss) {
      const a = t * (heavy ? 4.2 : 7.5) + tw, k = Math.sin(a), k2 = Math.sin(a + 1.9);
      b.legL.rotation.x = 0.18; b.legR.rotation.x = -0.22; b.spine.rotation.x = 0.25 + Math.max(0, k) * 0.2;
      if (f.id === 'Z022') { const q = 1 - f.spit / 2; b.spine.rotation.x = -0.35 * q + (f.spit > 1.75 ? 0.6 : 0); b.head.rotation.x = -0.4 * q + (f.spit > 1.75 ? 0.5 : 0); }
      else { b.armL.rotation.x = -1.35 - k * 0.75; b.armR.rotation.x = -1.35 - k2 * 0.75; b.foreL.rotation.x = -0.35 - Math.max(0, -k) * 0.7; b.foreR.rotation.x = -0.35 - Math.max(0, -k2) * 0.7; }
    }
    if (f.crawl) { b.hips.position.y += (0.22 * u - b.hips.position.y); b.hips.rotation.x = 1.25; b.spine.rotation.x = 0.1; b.head.rotation.x = -0.95; b.armL.rotation.x = -2.5 - s * 0.5; b.armR.rotation.x = -2.5 + s * 0.5; b.legL.rotation.x = 0.1; b.legR.rotation.x = 0.15 + s * 0.12; if (f.lostLeg === undefined) f.lostLeg = f.side; }
    if (f.lostArm) b[f.side < 0 ? 'armL' : 'armR'].scale.setScalar(0.001);
    if (f.crawl) b[f.lostLeg < 0 ? 'legL' : 'legR'].scale.setScalar(0.001);
    if (f.boss) this.poseBoss(e, t);
    e.holder.position.set(f.x, f.y ?? 0, f.z); e.holder.visible = !f.hidden; e.holder.rotation.y = f.heading;
    e.state.x += ((f.slow > 0 ? 1 : 0) - e.state.x) * Math.min(1, dt * 7);
  }
  poseBoss(e, t) {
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

  flinch(foe, d) { const e = this.live.get(foe.uid); if (e) { e.flinch = Math.min(1, e.flinch + (foe.max > 500 ? 0.12 : 0.65)); e.flinchSide = Math.sign(d?.x || foe.seed - 0.5); } }

  sever(foe, limb, dir) {
    const e = this.live.get(foe.uid); if (!e) return;
    const side = foe.side < 0 ? 'L' : 'R'; if (limb === 'leg') foe.lostLeg = foe.side;
    this.piece(e, limb + side, dir);
  }
  piece(e, name, dir) {
    const g = e.s.limbs[name], bone = e.b[name]; if (!g || !this.gore) return;
    const origin = new T.Vector3(...e.s.J[name].slice(1)), m = new T.Mesh(g, this.pieceMaterial), at = bone.getWorldPosition(new T.Vector3());
    const pivot = new T.Group(); m.position.copy(origin).negate(); m.castShadow = true; pivot.add(m); pivot.position.copy(at); pivot.scale.copy(e.holder.scale); pivot.quaternion.copy(e.holder.quaternion);
    this.scene.add(pivot); this.pieces.push({ m: pivot, v: new T.Vector3((dir?.x ?? 0) * 2.5 + (Math.random() - 0.5) * 4, 2.5 + Math.random() * 2.5, (dir?.z ?? -1) * 2.5 + (Math.random() - 0.5) * 3), spin: new T.Vector3(Math.random() * 9, Math.random() * 5, Math.random() * 9), life: 9, drip: 0 });
    if (this.pieces.length > 40) this.scene.remove(this.pieces.shift().m);
  }
  die(foe, dir, zone, burn) {
    const e = this.live.get(foe.uid); if (!e) return; this.live.delete(foe.uid);
    e.dir = dir ?? { x: 0, z: -1 }; e.t = 0; e.burn = burn; e.spinY = (Math.random() - 0.5) * 1.2; e.back = Math.random() < 0.72; e.over = false; if (e.state) e.state.y = 0;
    this.corpses.push(e); if (this.corpses.length > this.maxCorpses) this.release(this.corpses.shift());
    if (e.own?.die) return;
    const strong = Math.random();
    if (this.gore && !burn) {
      if (zone === 'head' && foe.id !== 'B001') e.b.head.scale.setScalar(0.001);
      else if (strong > 0.55) { const n = ['armL', 'armR', 'legL', 'legR'][Math.floor(Math.random() * 4)]; this.piece(e, n, dir); e.b[n].scale.setScalar(0.001); }
    }
    e.start = {}; for (const [n, b] of Object.entries(e.b)) e.start[n] = b.rotation.clone(); e.y0 = e.b.hips.position.y; e.ry = e.holder.rotation.y;
    e.flop = Object.fromEntries(Object.keys(e.b).map(n => [n, [(Math.random() - 0.5) * 1.1, (Math.random() - 0.5) * 0.6, (Math.random() - 0.5) * 1.1]]));
  }
  release(e) { this.scene.remove(e.holder); (this.pool[e.key] ??= []).push(e); }

  update(dt, t) {
    for (const e of this.live.values()) this.pose(e, dt, t);
    for (const e of this.corpses) {
      e.t += dt;
      // die(e, dt) d'un boss joue sa chute image par image ; renvoyer true libère le corps.
      if (e.own?.die) { if (e.own.die(e, dt)) e.over = true; continue; }
      const dur = e.id === 'B001' ? 1.9 : 0.72, q = Math.min(1, e.t / dur), k = q * q, bounce = q >= 1 ? Math.exp(-(e.t - dur) * 7) * Math.sin((e.t - dur) * 22) * 0.05 : 0, r = Math.min(1, e.t / 0.3);
      const back = e.back ? -1 : 1, u = e.s.u;
      e.b.hips.position.y = e.y0 + (0.13 * u - e.y0) * k + bounce * u; e.b.hips.rotation.set(e.start.hips.x + (back * 1.5 - e.start.hips.x) * k, e.start.hips.y * (1 - k) + e.spinY * k * 0.3, e.start.hips.z * (1 - k));
      for (const n of Object.keys(e.b)) if (n !== 'hips') { const s = e.start[n], f = e.flop[n], fold = n.startsWith('leg') ? -back * 0.12 : n.startsWith('arm') ? (e.back ? -0.4 : 0.4) : 0; e.b[n].rotation.set(s.x + (f[0] * 0.55 + fold - s.x) * r, s.y + (f[1] - s.y) * r, s.z + (f[2] * (n.startsWith('leg') ? 0.4 : 0.9) - s.z) * r); }
      if (q < 1) { e.holder.position.x += e.dir.x * dt * 1.8; e.holder.position.z += Math.min(0, e.dir.z) * dt * 1.8 * (e.back ? 1 : -0.4); }
      if (e.burn) e.state.z = Math.min(1, e.t / 1.6); else if (e.t > 14 && e.id !== 'B001') e.holder.position.y = -(e.t - 14) * 0.12;
    }
    this.corpses = this.corpses.filter(e => { const gone = e.over || (!e.own?.die && e.burn && e.t > 1.7) || e.holder.position.y < -0.5; if (gone) { e.holder.position.y = 0; this.release(e); } return !gone; });
    for (const p of this.pieces) {
      p.life -= dt; p.v.y -= 11 * dt; p.m.position.addScaledVector(p.v, dt); p.m.rotation.x += p.spin.x * dt; p.m.rotation.y += p.spin.y * dt; p.m.rotation.z += p.spin.z * dt;
      if (p.v.length() > 2 && (p.drip -= dt) < 0) { p.drip = 0.04; this.fx.drip(p.m.position); }
      if (p.m.position.y < 0.09) { p.m.position.y = 0.09; p.v.y = Math.abs(p.v.y) * 0.28; p.v.x *= 0.6; p.v.z *= 0.6; p.spin.multiplyScalar(0.45); }
    }
    this.pieces = this.pieces.filter(p => p.life > 0 || (this.scene.remove(p.m), false));
  }
  clear() { for (const e of [...this.live.values(), ...this.corpses]) this.release(e); this.live.clear(); this.corpses = []; for (const p of this.pieces) this.scene.remove(p.m); this.pieces = []; }
}
