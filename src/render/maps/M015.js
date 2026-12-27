// Forgotten Village (M015) : une rue de bois et de lampions dans la brume. Au bout, l'arbre aux vœux éclaire la horde par derrière ; la cloche met les habitants à l'abri.
import { emblem } from './emblemes.js';
import { HOMES, SHELTERS, BELL, LANTERNS } from '../../sim/maps/M015.js';
import { NEEDLE, NEEDLE_UV, pine } from './partsC.js';
import { Place, T, G, NOISE, FOG, Kit, seeded, stock, pbr, glow, plumes, motes, shafts, halos, sign, text, beacon, beam, bar, barrel, rock, cable, bundle, windy } from './partsB.js';

const TREE = { x: 0, z: -56 };
// Pavés ronds et mousse, ornières de charrettes, caniveaux, feuilles et pétales tombés ; dalles plus larges dans l'axe.
const SURFACE = /* glsl */`
  big=fbm2(vW.xz*.13+3.);vec2 wp=vW.xz+(vec2(n2(vW.xz*.7),n2(vW.xz*.7+9.))-.5)*.5;float axis=smoothstep(1.7,1.4,abs(wp.x))*step(wp.y,-3.);float sc=mix(2.3,1.05,axis);
    vec2 q=wp*sc,i0=floor(q),f0=fract(q);float d1=9.,d2=9.;vec2 id=vec2(0.);
  for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),o=g+.5+(vec2(h21(i0+g),h21(i0+g+31.))-.5)*.62-f0;float d=dot(o,o);if(d<d1){d2=d1;d1=d;id=i0+g;}else if(d<d2)d2=d;}
  float gap=smoothstep(.02,.16,sqrt(d2)-sqrt(d1)),st=h21(id),dome=1.-d1*1.5;float near=smoothstep(34.,10.,distance(cameraPosition,vW));
  diffuseColor.rgb=mix(vec3(.17,.155,.145),vec3(.10,.108,.12),st)*(.55+.7*big)*(.75+.4*st);diffuseColor.rgb*=mix(.32,1.,gap);gDetail=.35+gap*(.35+dome*.45)*mix(.5,1.,near)+(gDetail-.5)*.25;
  float moss=smoothstep(.45,.7,fbm2(vW.xz*.5+13.)+(1.-gap)*.22-smoothstep(7.,2.,abs(vW.x))*.12);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.045,.062,.022)*(.6+.8*n2(vW.xz*14.)),moss*.8);
  float earth=smoothstep(7.6,9.4,abs(vW.x)+(fbm2(vW.xz*.6)-.5)*2.4);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.085,.065,.045)*(.5+n2(vW.xz*7.)),earth);gDetail=mix(gDetail,n2(vW.xz*7.)*.8,earth);
  float rut=smoothstep(.34,.1,abs(abs(vW.x+sin(vW.z*.12)*.5)-1.05));diffuseColor.rgb*=1.-rut*.35;gDetail-=rut*.12;
  vec2 lc=vW.xz*2.6;vec2 li=floor(lc);float lh=h21(li);vec2 lo=fract(lc)-.5-(vec2(lh,fract(lh*37.))-.5)*.6;float an=lh*6.28;lo=vec2(lo.x*cos(an)-lo.y*sin(an),lo.x*sin(an)+lo.y*cos(an));
    float leaf=step(.70,lh)*smoothstep(.15,.11,length(lo*vec2(1.,2.2)))*smoothstep(30.,14.,distance(cameraPosition,vW));
    diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.36,.12,.03),vec3(.48,.24,.05),fract(lh*91.)),leaf*.85);gDetail+=leaf*.3;
  ballast=smoothstep(1.35,1.2,abs(length(vW.xz-vec2(0.,24.))-24.))*step(vW.z,6.);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.10,.085,.07)*(.35+1.3*n2(vW.xz*16.)),ballast);
    gDetail+=ballast*n2(vW.xz*16.)*1.2;`;

// Papier huilé : plus clair au cœur, nervures de bambou, capuchons sombres en haut et en bas.
function lantern(color = 0xffffff, power = 1) {
  const m = new T.MeshBasicMaterial({ fog: false }); m.color.set(color).multiplyScalar(power); m.customProgramCacheKey = () => 'lampion';
  m.onBeforeCompile = c => {
    c.vertexShader = c.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vL;varying float vE;').replace('#include <project_vertex>',
      '#include <project_vertex>\nvec3 ln=normal;\n#ifdef USE_INSTANCING\nln=mat3(instanceMatrix)*ln;\n#endif\nvL=uv;vE=abs(normalize(normalMatrix*ln).z);');
    c.fragmentShader = c.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vL;varying float vE;').replace('#include <opaque_fragment>',
      'float rib=.62+.38*smoothstep(.0,.22,abs(fract(vL.y*9.)-.5));outgoingLight*=rib*(.42+.85*vE*vE)*smoothstep(.02,.10,vL.y)*smoothstep(.98,.90,vL.y);\n#include <opaque_fragment>');
  };
  return m;
}

export default class ForgottenVillage extends Place {
  constructor(ctx) {
    super('M015', ctx); const R = this.random, k = new Kit(), s = new Kit(), q = this.quality;
    this.sky = {
      hours: [[1, { sun: [-0.22, 0.36, -1], sunColor: [0.85, 1.0, 1.25], zenith: [0.02, 0.035, 0.06], horizon: [0.12, 0.155, 0.20], night: 0.8 }], [10, {
        sun: [0.2, 0.14, -1], sunColor: [2.1, 1.25, 0.75], zenith: [0.06, 0.09, 0.14], horizon: [0.42, 0.32, 0.28], night: 0.15 }]],
      light: 0.9, fill: 0.42, fillColor: [1, 0.8, 0.6], ambient: 0.75, env: 0.85, fog: 0.4, fogTop: 7, fogColor: [0.10, 0.115, 0.135], fogMix: 0.4, city: 0, genesis: 0, moon: true,
        stars: 0.8, wind: 0.6, rays: 0.6, shadow: 24, floor: [0.03, 0.025, 0.018],
      look: { shadow: [0.94, 1.0, 1.08], light: [1.07, 1.0, 0.92], sat: 1.12, exposure: 1.25 }
    };
    this.view = { shop: { pos: [4.8, 3.0, 5.0], look: [-1.5, 2.8, -20] } };
    const M = this.M = stock({
      timber: ['wood', 0x3a2618], planks: 0x5b3f29, grey: ['planks', 0x5c544a], plaster: ['concrete', 0x9a8c74], stone: ['blocks', 0x605f5b], roof: ['slate', 0x3d444e],
        thatch: ['slate', 0x6a5433], steel: true, dark: true, rust: true, wood: 0x35261b, hazard: true, brass: ['steel', 0x9a6b2c], rock: 0x55534e,
      cloth: 0x5d6470, red: ['cloth', 0x7a2c22], blue: ['cloth', 0x2c4258], ochre: ['cloth', 0x8a6428], straw: ['wood', 0x8a7038], bark: ['rock', 0x33271f], moss: ['rock', 0x3a4426],
        paper: ['cloth', 0xd8c7a0]
    }); M.rail = M.steel;
    const g = this.g = { window: glow(0xffa246, 1.9), warm: glow(0xffb45e, 3.4) };

    this.floor(SURFACE, { puddles: 0.9 }); this.rails(k, M, { sleeper: 0.58 });
    this.street(k, s, M, g, R); this.belfry(k, M); this.wishes(k, s, M, R); this.woods(k, M, R); this.stories(k, s, M, g, R); emblem('M015', this, k); this.build(k); this.build(s); this.lights(M); this.people(M);

    this.add(plumes([[-9, -9], [8, -14], [-7, -22], [9, -27], [-3, -33], [4, -40], [-12, -34], [13, -36]].map(([x, z], i) => ({
      x, y: 0.1, z, r: 2.2, h: 1.3, n: 5, dx: 3 + i % 3, dark: 0x3c4552, speed: 0.035, grow: 2.2 })), { opacity: 0.32 }));
    this.add(plumes(this.chimneys.map(([x, y, z]) => ({ x, y, z, r: 0.35, h: 7, n: 8, dx: 3.4, dz: 1, lit: 0xff9a50, power: 0.05, dark: 0x3b414b, speed: 0.07, grow: 5 })), { opacity: 0.34 }));
    this.add(motes({ count: q ? 150 : 70, at: [0, 2.6, -20], box: [30, 5, 36], size: 0.05, color: [1, 0.72, 0.28], power: 3.2, vel: [0.1, 0.05, 0.03], sway: 1.1, twinkle: 1 }));
      this.petals = this.add(this.leaves(q ? 240 : 110));
    this.add(shafts([[-9, -44, -2], [0, -46, 1.5], [9, -44, 5]].map(([x, z, e]) => ({ from: [x * 0.6, 17, z - 10], to: [x + e, 0, z + 22], r0: 1, r: 4.6, color: 0xffb060, power: 1.6 }))));
    this.ticks.push((t, calm, dt, game, site) => { this.sway(t, calm, dt, site); this.walkers(t, dt, game, site); });
  }

  // Une maison : soubassement de pierre, colombages, toit à double pente débordant, auvent, volets. Façade tournée vers la rue.
  house(k, s, M, g, R, x, z, w, d, h, { roof = M.roof, wall = M.plaster, lit = 0.5, door = true, ry = 0, chimney = true } = {}) {
    const e = x < 0 ? 1 : -1, c = Math.cos(ry), n = Math.sin(ry), P = (u, v) => [x + c * u * e + n * v, z - n * u * e + c * v], box = (m, a, b, l, u, y, v, rz = 0, bevel = 0.03, rx = 0,
      kit = k) => { const [X, Z] = P(u, v); kit.box(m, a, b, l, X, y, Z, rx, ry, rz * e, bevel); }, F = d / 2, two = h > 4;
    box(M.stone, d + 0.3, 0.8, w + 0.3, 0, 0.4, 0, 0, 0.08); box(wall, d, h, w, 0, h / 2 + 0.3, 0, 0, 0.02); for (const v of [-w / 2, -w / 6, w / 6, w / 2]) {
      box(M.timber, 0.24, h, 0.24, F, h / 2 + 0.3, v, 0, 0.03); if (Math.abs(v) > w * 0.4) box(M.timber, 0.24, h, 0.24, -F, h / 2 + 0.3, v, 0, 0.03);
      } for (const y of two ? [0.9, 3, h + 0.2] : [0.9, h + 0.2]) { box(M.timber, 0.2, 0.22, w + 0.4, F + 0.02, y, 0, 0, 0.03);
      for (const v of [-w / 2, w / 2]) box(M.timber, d + 0.2, 0.2, 0.2, 0, y, v, 0, 0.03);
      } for (const v of [-w / 3, w / 3]) if (two) box(M.timber, 0.14, 2.3, 0.16, F + 0.03, 4, v, 0, 0.02, v > 0 ? 0.55 : -0.55);
    // Toit : deux pans épais, faîtage, arêtiers, chevrons visibles sous le débord.
    const over = 1.05, run = d / 2 + over, pitch = 0.62, sl = run / Math.cos(pitch), top = h + 0.35 + Math.tan(pitch) * d / 2; for (const a of [-1, 1]) {
      box(roof, sl, 0.22, w + 1.7, a * run / 2, top - Math.tan(pitch) * run / 2 + 0.12, 0, -a * pitch, 0.05);
      box(M.timber, sl, 0.13, 0.2, a * run / 2, top - Math.tan(pitch) * run / 2 - 0.03, w / 2 + 0.78, -a * pitch, 0.02);
      box(M.timber, sl, 0.13, 0.2, a * run / 2, top - Math.tan(pitch) * run / 2 - 0.03, -w / 2 - 0.78, -a * pitch, 0.02); for (let i = 0; i < w / 0.75;
      i++) box(M.timber, 0.9, 0.09, 0.1, a * (F + 0.62), h + 0.42 - Math.tan(pitch) * 0.62, -w / 2 + i * 0.75, -a * pitch, 0); } box(M.timber, 0.4, 0.3, w + 2, 0, top + 0.2, 0, 0, 0.06);
      for (let i = 0; i < 4; i++) box(M.timber, 0.16, 0.16, 0.9, 0, top + 0.42, -w / 2 + (i + 0.5) * w / 4, 0.5, 0.03);
    const tri = new T.Shape(); tri.moveTo(-d / 2, 0); tri.lineTo(d / 2, 0); tri.lineTo(0, Math.tan(pitch) * d / 2); for (const v of [-1, 1]) {
      const [X, Z] = P(0, v * (w / 2 - 0.05) - 0.06); k.add(new T.ExtrudeGeometry(tri, { depth: 0.12, bevelEnabled: false }), M.planks, X, h + 0.3, Z, 0, ry, 0); }
    // Ouvertures : cadre, croisillons, volets, lumière derrière le papier.
    const open = (v, y, a, b, on) => { box(M.timber, 0.16, b + 0.24, a + 0.24, F + 0.04, y, v, 0, 0.02); box(on ? g.window : M.dark, 0.1, b, a, F + 0.09, y, v, 0, 0, 0, on ? s : k);
      for (let i = 1; i < 3; i++) box(M.timber, 0.05, b, 0.04, F + 0.15, y, v - a / 2 + i * a / 3, 0, 0); box(M.timber, 0.05, 0.04, a, F + 0.15, y, v, 0, 0);
      if (on !== null) for (const q of [-1, 1]) box(M.grey, 0.06, b + 0.1, a * 0.46, F + 0.14, y, v + q * (a * 0.76), 0, 0.01, q * (R() < 0.15 ? 0.1 : 0)); };
    if (door) { box(M.timber, 0.2, 2.4, 1.35, F + 0.03, 1.5, 0, 0, 0.03); box(M.planks, 0.16, 2.15, 1.05, F + 0.09, 1.4, 0, 0, 0.02);
      box(M.stone, 0.9, 0.24, 1.6, F + 0.5, 0.12, 0, 0, 0.05); box(M.stone, 0.5, 0.46, 1.4, F + 0.3, 0.23, 0, 0, 0.05); box(roof, 1.3, 0.12, 2.2, F + 0.62, 2.95, 0, -0.32, 0.03);
      for (const v of [-0.9, 0.9]) box(M.timber, 1, 0.1, 0.1, F + 0.45, 2.7, v, 0.5, 0.02); } for (const v of [-w * 0.33, w * 0.33]) { open(v, 1.75, 1, 1.05, R() < lit);
      if (two) open(v, 4.1, 0.9, 0.95, R() < lit); } if (two) { open(0, 4.1, 0.9, 0.95, R() < lit); box(M.planks, 0.9, 0.08, w * 0.9, F + 0.45, 3.1, 0, 0, 0.02); for (let i = 0; i < 9;
      i++) box(M.timber, 0.05, 0.7, 0.05, F + 0.86, 3.45, -w * 0.43 + i * w * 0.1075, 0, 0); box(M.timber, 0.08, 0.08, w * 0.9, F + 0.86, 3.82, 0, 0, 0.02); }
    if (chimney) { const [X, Z] = P(-d * 0.2, w * 0.28); k.box(M.stone, 0.7, 2.2, 0.7, X, top + 0.2, Z, 0, ry, 0, 0.05);
      k.box(M.stone, 0.9, 0.18, 0.9, X, top + 1.35, Z, 0, ry, 0, 0.04); if (R() < 0.7) this.chimneys.push([X, top + 1.5, Z]); }
  }
  street(k, s, M, g, R) {
    this.chimneys = []; const H = (x, z, ...a) => this.house(k, s, M, g, R, x, z, ...a);
    // Les quatre maisons d'où partent les habitants, et les deux rangs qui ferment la rue.
    H(-14.6, HOMES[0][1], 6.4, 5.6, 5.4, { lit: 0.8 }); H(14.2, HOMES[1][1], 6.4, 5.6, 3, { roof: M.thatch, wall: M.planks, lit: 0.8 }); H(-14.4, HOMES[2][1], 6.2, 5.6, 3.1, {
      roof: M.thatch, wall: M.grey, lit: 0.8 }); H(14.4, HOMES[3][1], 7, 5.6, 5.6, { lit: 0.8 });
    H(-17, -9.4, 7, 6, 5.4, { lit: 0.4 }); H(17, -8, 7, 6, 3.2, { roof: M.thatch, wall: M.planks, lit: 0.4 }); H(-18.4, -0.6, 7, 6, 3.2, { wall: M.grey, lit: 0.3 });
      H(18.6, 1, 7, 6, 5.4, { lit: 0.3 }); H(-14.4, -39.5, 7, 6, 5.6, { lit: 0.6, ry: -0.25 }); H(14.4, -39.5, 7, 6, 5.6, { lit: 0.6, ry: 0.25 }); H(-23, -33, 7, 6, 3.4, {
      roof: M.thatch, lit: 0.5 }); H(23, -32, 7, 6, 3.4, { roof: M.thatch, lit: 0.5 }); H(-24, -20, 7, 6, 6, { lit: 0.5 }); H(24, -21, 7, 6, 6, { lit: 0.5 }); H(-22, -49, 8, 7, 6, {
      lit: 0.5, ry: -0.5 }); H(22, -49, 8, 7, 6, { lit: 0.5, ry: 0.5 });
    // Maisons derrière la voie, pour la boutique et les virages.
    for (const [x, z] of [[-13, 13], [-4, 15], [5, 15], [14, 13]]) { k.box(M.plaster, 8, 5.4, 5, x, 2.7, z, 0, 0, 0, 0.04); k.box(M.stone, 8.2, 0.9, 5.2, x, 0.45, z, 0, 0, 0, 0.06);
      for (const v of [-3.9, -1.3, 1.3, 3.9]) k.box(M.timber, 0.24, 5.4, 0.2, x + v, 2.7, z - 2.5, 0, 0, 0, 0.03);
      for (const a of [-1, 1]) k.box(M.roof, 9.4, 0.22, 4.6, x, 6.6, z + a * 1.8, a * 0.62, 0, 0, 0.05);
      for (const v of [-2.6, 2.6]) s.box(R() < 0.6 ? g.window : M.dark, 1, 1.1, 0.1, x + v, 2, z - 2.56, 0, 0, 0, 0); }
    // Abris : murets de pierre voûtés, volet de bois.
    for (const [x, z] of SHELTERS) { const e = Math.sign(x); k.box(M.stone, 2.6, 1.1, 0.6, x + e * 0.6, 0.55, z + 1.2, 0, 0, 0, 0.09);
      k.box(M.stone, 2.6, 1.1, 0.6, x + e * 0.6, 0.55, z - 1.2, 0, 0, 0, 0.09); k.box(M.stone, 0.6, 1.8, 3, x + e * 1.9, 0.9, z, 0, 0, 0, 0.09);
      k.box(M.timber, 3, 0.18, 3, x + e * 0.8, 1.9, z, 0, 0, e * 0.12, 0.04); k.box(M.moss, 3.1, 0.24, 3.1, x + e * 0.8, 2.08, z, 0, 0, e * 0.12, 0.1);
      for (const v of [-1.3, 1.3]) k.box(M.timber, 0.16, 1.3, 0.16, x - e * 0.5, 1.2, z + v, 0, 0, 0, 0.03); s.box(g.window, 0.05, 0.3, 0.9, x + e * 1.58, 1.3, z, 0, 0, 0, 0);
      this.plaque(x - e * 0.62, 2.3, z, x < 0 ? Math.PI / 2 : -Math.PI / 2, 1.5, 0.44, 'ABRI', '', '#ffdca0', { back: '#2a1c12', power: 0.8, size: 192 }); }
    // Les trois obstacles : fontaine, beffroi (à part), charrette renversée.
    const [f, , w] = this.map.obstacles; k.rod(M.stone, 0.85, 0.75, f.x, 0.38, f.z, 0, 0, 0, 0.78, 12); k.rod(M.dark, 0.66, 0.05, f.x, 0.72, f.z, 0, 0, 0, 0.66, 14);
      for (const e of [-0.7, 0.7]) k.box(M.timber, 0.14, 2.3, 0.14, f.x + e, 1.5, f.z, 0, 0, 0, 0.03); k.rod(M.timber, 0.09, 1.7, f.x, 2.2, f.z, 0, 0, Math.PI / 2, 0.09, 8);
      k.rod(M.dark, 0.012, 1.1, f.x + 0.1, 1.6, f.z); k.rod(M.planks, 0.17, 0.28, f.x + 0.1, 1, f.z, 0, 0, 0, 0.2, 12);
      for (const a of [-1, 1]) k.box(M.thatch, 1.3, 0.12, 2, f.x + a * 0.5, 2.85, f.z, 0, 0, a * -0.6, 0.04);
    { const X = w.x, Z = w.z, wheel = (x, y, z, rx, rz) => { k.add(new T.TorusGeometry(0.62, 0.06, 8, 22), M.timber, x, y, z, rx, 0, rz); for (let i = 0; i < 4;
      i++) k.add(new T.CylinderGeometry(0.03, 0.03, 1.2, 6), M.timber, x, y, z, rx, 0, rz + i * 0.785);
      k.add(new T.CylinderGeometry(0.12, 0.12, 0.24, 10).rotateX(Math.PI / 2), M.rust, x, y, z, rx, 0, rz); }; k.box(M.planks, 2.2, 0.12, 1.2, X, 0.95, Z, 0.15, 0.4, 1.05, 0.03);
      k.box(M.planks, 2.2, 0.6, 0.1, X + 0.2, 0.9, Z + 0.6, 0.15, 0.4, 1.05, 0.03); wheel(X + 0.5, 1.4, Z + 0.7, 0.2, 0.3); wheel(X - 0.9, 0.12, Z + 1.1, Math.PI / 2, 0); for (let i = 0;
      i < 7; i++) k.add(new T.SphereGeometry(0.2, 9, 7), [M.ochre, M.red, M.moss][i % 3], X - 0.6 + R() * 1.6, 0.16, Z + 0.9 + R() * 0.9, 0, 0, 0, 1, 0.85, 1);
      k.box(M.straw, 1.1, 0.5, 0.7, X + 0.7, 0.26, Z - 0.5, 0, 0.8, 0, 0.09); }
  }

  // Beffroi : quatre poteaux inclinés, cloche de bronze, petit toit relevé. La cloche balance quand elle sonne.
  belfry(k, M) {
    const { x, y, z } = BELL; k.box(M.stone, 2.7, 0.7, 2.7, x, 0.35, z, 0, 0, 0, 0.1);
      for (const a of [-1, 1]) for (const c of [-1, 1]) beam(k, M.timber, [x + a * 1.15, 0.6, z + c * 1.15], [x + a * 0.85, 6.5, z + c * 0.85], 0.26, 0.26, 0.04);
      for (const h of [2.2, 3.9]) { for (const c of [-1, 1]) { k.box(M.timber, 2.3, 0.16, 0.16, x, h, z + c * 1.02, 0, 0, 0, 0.03);
      k.box(M.timber, 0.16, 0.16, 2.3, x + c * 1.02, h, z, 0, 0, 0, 0.03); } } beam(k, M.timber, [x - 1, 2.3, z + 1.02], [x + 0.95, 3.8, z + 1.02], 0.12);
      beam(k, M.timber, [x + 1, 2.3, z - 1.02], [x - 0.95, 3.8, z - 1.02], 0.12); k.box(M.timber, 2.6, 0.24, 0.24, x, 6.35, z, 0, 0, 0, 0.04);
    for (const [r, h, yy] of [[2.5, 1.3, 7.1], [1.5, 1, 8]]) { const g = new T.ConeGeometry(r, h, 4, 5), p = g.attributes.position; for (let i = 0; i < p.count; i++) {
      const l = 0.5 - p.getY(i) / h; p.setY(i, p.getY(i) + l * l * 0.42 - l * 0.14); } g.computeVertexNormals(); k.add(g, M.roof, x, yy, z, 0, Math.PI / 4, 0);
      } k.rod(M.brass, 0.06, 1, x, 8.9, z, 0, 0, 0, 0.02, 8); k.add(new T.SphereGeometry(0.13, 10, 8), M.brass, x, 8.6, z);
    const b = this.bell = new T.Group(), kit = new Kit(), prof = [[0.05, 0.62], [0.24, 0.6], [0.34, 0.44], [0.38, 0.1], [0.46, -0.28], [0.62, -0.52], [0.58, -0.56], [0.4,
      -0.3]].map(([a, c]) => new T.Vector2(a, c)); kit.add(new T.LatheGeometry(prof, 28), M.brass, 0, -0.72, 0);
      for (const h of [-0.35, -0.95]) kit.add(new T.TorusGeometry(h > -0.5 ? 0.37 : 0.47, 0.025, 6, 28), M.brass, 0, h, 0, Math.PI / 2, 0, 0); kit.rod(M.dark, 0.03, 0.8, 0, -0.95, 0);
      kit.add(new T.SphereGeometry(0.1, 10, 8), M.dark, 0, -1.34, 0); kit.box(M.timber, 0.7, 0.18, 0.2, 0, 0, 0, 0, 0, 0, 0.03); this.build(kit, b); b.position.set(x, y + 0.82, z);
      this.add(b); const rope = new Kit(); rope.rod(M.straw, 0.025, 3.6, x + 0.3, 2.6, z + 0.9); this.build(rope); const c = this.bellLamp = beacon(this, 0xffb020, 0.12);
      c.position.set(x, 6.75, z + 1.15); this.add(c); this.ringing = this.add(halos([{ x, y: y + 0.2, z: z + 0.7, size: 3.4, color: 0xffd080, power: 0 }]));
  }

  // L'arbre aux vœux : tronc noueux, racines, des centaines de lampions et de rubans. Il se voit depuis toute la rue.
  wishes(k, s, M, R) {
    const { x, z } = TREE, tips = [], V = (a, b, c) => new T.Vector3(a, b, c); const limb = (a, dir, len, r, depth) => { const n = 6, pts = [a.clone()], d = dir.clone();
      let p = a.clone(); for (let i = 0; i < n; i++) { d.x += (R() - 0.5) * 0.42; d.z += (R() - 0.5) * 0.42; d.y += depth > 1 ? -0.06 : 0.05; d.normalize();
      p = p.clone().addScaledVector(d, len / n); pts.push(p); } const cv = new T.CatmullRomCurve3(pts), seg = 10, side = Math.max(4, 10 - depth * 2), g = new T.TubeGeometry(cv, seg, 1, side),
      q = g.attributes.position, c = V(0, 0, 0); for (let i = 0; i <= seg; i++) { cv.getPointAt(i / seg, c); const w = r * (1 - 0.55 * i / seg) * (depth ? 1 : 1 + 0.55 * Math.exp(-i * 0.8));
      for (let j = 0; j <= side; j++) { const m = i * (side + 1) + j, knot = depth < 2 ? 1 + Math.sin(j * 2.1 + i * 1.7) * 0.13 : 1;
      q.setXYZ(m, c.x + (q.getX(m) - c.x) * w * knot, c.y + (q.getY(m) - c.y) * w * knot, c.z + (q.getZ(m) - c.z) * w * knot); } } g.computeVertexNormals(); k.add(g, M.bark);
      if (depth === 3) { tips.push(p, pts[4]); return; } const kids = depth === 0 ? 7 : 3; for (let i = 0; i < kids; i++) {
      const at = cv.getPointAt(depth ? 0.5 + 0.5 * (i + R()) / kids : 0.55 + 0.45 * (i + 0.5) / kids), an = i * 6.283 / kids + R() * 1.3;
      limb(at, V(Math.cos(an) * (depth ? 0.8 : 1.05), 0.42 + R() * 0.35, Math.sin(an) * (depth ? 0.8 : 1.05)).add(d.clone().multiplyScalar(depth ? 0.7 : 0.25)).normalize(),
      len * (0.62 + R() * 0.16), r * (depth ? 0.5 : 0.46), depth + 1); } if (depth) tips.push(p); };
    limb(V(x, -0.4, z), V(0.05, 1, 0.03), 11, 1.9, 0); for (let i = 0; i < 11; i++) { const a = i * 0.571 + R() * 0.3, pts = []; for (let j = 0; j <= 5;
      j++) pts.push([x + Math.cos(a + j * 0.08) * (1 + j * 1.15), Math.max(-0.1, 1.3 - j * 0.42 + R() * 0.2), z + Math.sin(a + j * 0.08) * (1 + j * 1.15)]);
      k.tube(M.bark, pts, 0.34 - (i % 3) * 0.06, 16); }
    // Feuillage : bouquets de cartes ajourées, éclairés de l'intérieur.
    const leaf = new T.ShaderMaterial({ side: T.DoubleSide, uniforms: G, vertexShader: `varying vec2 q;varying vec3 w;varying float r;uniform float uTime;uniform vec3 uWind;
      void main(){q=uv*2.-1.;vec4 c=instanceMatrix[3];r=fract(c.x*7.3+c.z*3.1);vec4 p=instanceMatrix*vec4(position,1.);p.x+=(sin(uTime*1.1+c.x+c.y)*.11+uWind.z*.25)*(.4+uWind.x);
      p.y+=sin(uTime*1.7+c.z*2.)*.05;w=(modelMatrix*p).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`, fragmentShader: `varying vec2 q;varying vec3 w;varying float r;
      uniform float uTime;${NOISE}${FOG}void main(){vec2 p=q*4.2+r*40.;vec2 i=floor(p),f=fract(p)-.5;float h=h21(i),a=h*6.28;f-=(vec2(h,fract(h*53.))-.5)*.4;
      f=vec2(f.x*cos(a)-f.y*sin(a),f.x*sin(a)+f.y*cos(a));if(length(f*vec2(1.,2.1))>.42||length(q)+h*.35>1.05)discard;vec3 c=mix(vec3(.30,.075,.018),vec3(.62,.24,.03),fract(h*17.+r));
      float glow=smoothstep(17.,7.,w.y)*.5+.4;c*=glow*(.35+1.4*fract(h*31.));gl_FragColor=vec4(airFog(c,w,cameraPosition),1.);}` });
    const n = this.quality ? 620 : 320, L = new T.InstancedMesh(new T.PlaneGeometry(2.3, 2.3), leaf, n), o = new T.Object3D(); for (let i = 0; i < n; i++) {
      const p = tips[i % tips.length]; o.position.set(p.x + (R() - 0.5) * 3, p.y + (R() - 0.5) * 1.8, p.z + (R() - 0.5) * 3); o.rotation.set(R() * 6, R() * 6, R() * 6);
      o.scale.setScalar(0.7 + R() * 0.8); o.updateMatrix(); L.setMatrixAt(i, o.matrix); } L.frustumCulled = false; this.add(L);
    // Lampions suspendus et rubans de vœux.
    const body = [0.02, 0.16, 0.24, 0.26, 0.24, 0.16, 0.02].map((a, i) => new T.Vector2(a, -0.32 + i * 0.107)), hot = lantern(0xffa445, 3), count = this.quality ? 210 : 110,
      B = new T.InstancedMesh(new T.LatheGeometry(body, 9), hot, count), col = new T.Color(), spots = []; for (let i = 0; i < count; i++) {
      const p = tips[(i * 7) % tips.length], drop = 0.8 + R() * 3.4; o.position.set(p.x + (R() - 0.5) * 1.6, Math.max(2.6, p.y - drop), p.z + (R() - 0.5) * 1.6);
      o.rotation.set(0, R() * 6, 0); o.scale.setScalar(0.8 + R() * 1.1); o.updateMatrix(); B.setMatrixAt(i, o.matrix); B.setColorAt(i, col.setHSL(0.055 + R() * 0.05, 1, 0.42 + R() * 0.2));
      if (i % 6 === 0) spots.push({ x: o.position.x, y: o.position.y, z: o.position.z, size: 1.9, color: 0xff9a40, power: 1.1 });
      bar(s, M.dark, [o.position.x, o.position.y + 0.3, o.position.z], [p.x, p.y, p.z], 0.012, 3); } B.frustumCulled = false; this.add(B); this.add(halos(spots));
    for (let i = 0; i < 60; i++) { const p = tips[(i * 5) % tips.length]; s.box([M.red, M.paper, M.ochre][i % 3], 0.12, 1.1 + R(), 0.01, p.x + (R() - 0.5) * 2, Math.max(3,
      p.y - 1.6 - R() * 2), p.z + 1 + (R() - 0.5) * 2, 0, R() * 3, 0, 0); } const core = this.point(0xffa040, 520, 46, x, 8.6, z + 7); core.userData.light = {
      color: new T.Color(0xffa040), power: 520, radius: 46 }; this.heart = core;
    // Portique de pierre et de bois à l'entrée du parvis, escalier bas.
    for (const e of [-1, 1]) { k.rod(M.timber, 0.42, 8, e * 6, 4, -44.5, 0, 0, e * 0.03, 0.34, 14); k.rod(M.stone, 0.7, 0.9, e * 6, 0.45, -44.5, 0, 0, 0, 0.56, 12);
      } k.box(M.timber, 15.6, 0.55, 0.7, 0, 8, -44.5, 0, 0, 0, 0.09); k.box(M.roof, 16.6, 0.24, 1.3, 0, 8.45, -44.5, 0, 0, 0, 0.07);
      k.box(M.timber, 13, 0.4, 0.42, 0, 6.7, -44.5, 0, 0, 0, 0.06); for (const e of [-1, 1]) k.box(M.roof, 1.8, 0.24, 1.3, e * 8.9, 8.75, -44.5, 0, 0, e * 0.42, 0.07);
      this.plaque(0, 7.35, -44.1, 0, 1.9, 0.9, 'VŒUX', '', '#ffd08a', { back: '#2b1a10', power: 1.1, size: 256 }); for (let i = 0; i < 9;
      i++) s.box(M.paper, 0.2, 0.7, 0.01, -4.8 + i * 1.2, 6.1, -44.4, 0, 0, (R() - 0.5) * 0.2, 0);
    for (let i = 0; i < 3; i++) k.rod(M.stone, 9.4 - i * 0.9, 0.3, x, 0.12 + i * 0.26, z, 0, 0, 0, 9.4 - i * 0.9, 40);
  }

  // Sapins et collines autour, lanternes de pierre, haies : trois plans de profondeur.
  woods(k, M, R) {
    const N = windy(pbr({ color: 0x1b2f22, roughness: 0.92, side: T.DoubleSide }, { scale: 2, bump: 0.03, vary: 0.8, pars: NEEDLE_UV, color: NEEDLE, key: 'sapin nuit' }), 0.004), near = new Kit(), trunk = new T.CylinderGeometry(0.02, 0.24, 9.5, 7, 1).translate(0, 4.75, 0), tu = trunk.attributes.uv;
    // Le tronc garde uv au milieu d'une branche : la même matière ne le ronge pas.
    for (let i = 0; i < tu.count; i++) tu.setXY(i, 0.5, 0.35); near.add(pine(R, 9, 10).scale(9.5, 11.5, 9.5), N); near.add(trunk, N);
    const geo = near.build().children[0].geometry; const spot = (o, r) => { const a = (r() - 0.5) * 3.7, d = 40 + r() * r() * 60, x = Math.sin(a) * d, z = -Math.cos(a) * d * 0.95 - 10;
      o.position.set(Math.abs(x) < 26 && z > -72 ? Math.sign(x || 1) * (29 + r() * 14) : x, -0.4 + Math.max(0, d - 50) * 0.16, z); o.rotation.y = r() * 6; const v = 0.9 + r() * 1.3;
      o.scale.set(v, v * (0.9 + r() * 0.5), v); }; this.scatter(geo, N, this.quality ? 190 : 100, spot, { cast: false });
    const hill = pbr({ color: 0x1a2622, roughness: 1 }, { scale: 0.1, bump: 0.02, grime: 0, age: 0, key: 'colline boisée', color: `{vec2 h=vec2(atan(vW.x,-vW.z)*95.,vW.y*1.1);h.y+=n2(h*.3)*3.;float o=0.;for(int i=0;i<2;i++){vec2 q=h/(i==0?vec2(2.6,3.4):vec2(1.5,2.1))+float(i)*.4;q.x+=.5*mod(floor(q.y),2.);vec2 c=floor(q),f=fract(q);o=max(o,smoothstep(.0,.35,(1.-f.y)*.55-abs(f.x-.5+(h21(c)-.5)*.3))*(.4+.6*h21(c+7.)));}diffuseColor.rgb*=.35+1.5*o;gDetail=o;}` });
      for (const [x, z, w, h] of [[-70, -120, 90, 34], [60, -130, 110, 44], [0, -150, 160, 30], [-120, -60, 80, 40], [120, -60, 80, 36]]) k.add(new T.SphereGeometry(1, 28, 12, 0, 6.3, 0,
      1.57), hill, x, -2, z, 0, R() * 3, 0, w * 0.6, h, w * 0.5);
    for (const [x, z] of [[-4.6, -42.5], [4.6, -42.5], [-9.6, -31.6], [9.8, -31.6]]) { k.rod(M.stone, 0.34, 0.3, x, 0.15, z, 0, 0, 0, 0.28, 8);
      k.rod(M.stone, 0.15, 1.1, x, 0.8, z, 0, 0, 0, 0.13, 8); k.box(M.stone, 0.56, 0.14, 0.56, x, 1.4, z, 0, 0, 0, 0.04);
      for (const a of [-0.18, 0.18]) for (const c of [-0.18, 0.18]) k.box(M.stone, 0.1, 0.4, 0.1, x + a, 1.66, z + c, 0, 0, 0, 0.02);
      k.box(this.g.warm, 0.26, 0.3, 0.26, x, 1.64, z, 0, 0, 0, 0); k.add(new T.ConeGeometry(0.6, 0.44, 6), M.stone, x, 2.06, z); k.add(new T.SphereGeometry(0.1, 8, 6), M.stone, x, 2.32, z);
      } for (const e of [-1, 1]) for (let i = 0; i < 12; i++) k.add(new T.SphereGeometry(0.6, 9, 7), M.moss, e * (10.8 + R() * 0.6), 0.3, -10.5 - i * 0.35 + R() * 0.2 - (i > 5 ? 11 : 0), R(),
      R() * 6, 0, 0.8 + R() * 0.5, 0.7 + R() * 0.4, 0.8 + R() * 0.4);
  }

  // Ce que les habitants ont préparé pour la fête de ce soir.
  stories(k, s, M, g, R) {
    for (const [x, z, ry] of [[-8.9, -11.6, 0.2], [8.6, -11.8, -0.25]]) { const c = Math.cos(ry), d = Math.sin(ry); k.box(M.planks, 2.4, 0.08, 0.9, x, 0.86, z, 0, ry, 0, 0.02);
      for (const e of [-1.05, 1.05]) k.box(M.timber, 0.1, 0.84, 0.7, x + c * e, 0.42, z - d * e, 0, ry, 0, 0.02);
      for (const e of [-1.1, 1.1]) k.rod(M.timber, 0.05, 2.5, x + c * e - d * 0.4, 1.25, z - d * e - c * 0.4); k.box(x < 0 ? M.red : M.ochre, 2.7, 0.05, 1.5, x, 2.5, z, 0.22, ry, 0, 0.02);
      for (let i = 0; i < 9; i++) k.box(i % 2 ? M.paper : x < 0 ? M.red : M.ochre, 0.3, 0.3, 0.02, x - c * 1.2 + c * i * 0.3 + d * 0.72, 2.2, z + d * 1.2 - d * i * 0.3 + c * 0.72, 0, ry, 0,
      0); for (let i = 0; i < 10; i++) k.add(new T.SphereGeometry(0.1, 8, 6), [M.ochre, M.red, M.paper][i % 3], x - c * 0.9 + c * (i % 5) * 0.42, 0.98,
      z + d * 0.9 - d * (i % 5) * 0.42 + (i > 4 ? 0.2 : -0.1)); }
    for (const [x, z] of [[-10, -13.4], [10.2, -20.4], [-9.8, -23.4], [9.4, -28.4]]) { barrel(k, M.planks, M.rust, x, 0.44, z, R() * 6);
      if (R() < 0.6) barrel(k, M.planks, M.rust, x + 0.62, 0.44, z + 0.25, R() * 6); } for (const [x, z] of [[-9.6, -29.4], [10, -13.6], [-10.2, -7.6]]) for (let i = 0; i < 7;
      i++) k.rod(M.wood, 0.09, 1.1, x + (i % 4) * 0.2 - 0.3 + (i > 3 ? 0.1 : 0), 0.1 + (i > 3 ? 0.17 : 0), z, Math.PI / 2, 0, 0.02, 0.09, 8); for (let i = 0; i < 6;
      i++) bundle(s, [M.red, M.blue, M.ochre][i % 3], (i % 2 ? 1 : -1) * (7.6 + R() * 2), -8 - R() * 22, 0.2, R() * 6);
    for (const [x, z] of [[-10.2, -16], [10.4, -22.4]]) { for (const d of [0, -5]) k.rod(M.wood, 0.06, 2.7, x, 1.35, z + d, 0, 0, 0, 0.05, 7); cable(s, M.straw, [x, 2.5, z], [x, 2.5, z - 5], 0.3, 0.012); for (let i = 0; i < 5;
      i++) s.box([M.blue, M.paper, M.red, M.cloth, M.ochre][i], 0.02, 0.8 + (i % 2) * 0.25, 0.6, x, 1.85 - (i % 2) * 0.1, z - 0.7 - i * 0.9, 0, 0, 0.04, 0); }
    this.plaque(-11.2, 2.9, -23.1, Math.PI / 2, 2.6, 0.7, 'AUBERGE', 'complet depuis onze ans', '#ffdca0', { back: '#2a1c12' });
      this.plaque(11, 3.2, -12.6, -Math.PI / 2, 2.6, 0.7, 'CORDERIE', 'on tresse, on tient', '#ffdca0', { back: '#2a1c12' });
      this.plaque(-7.6, 1.75, -14.5 + 0.12, 0, 1.2, 0.5, 'EAU BONNE', 'goûtée ce matin', '#ffdca0', { back: '#2a1c12', size: 256 });
      k.box(M.timber, 0.14, 2.6, 0.14, 10.5, 1.3, -6.9, 0, 0, 0.05, 0.03); this.plaque(10.55, 2.2, -6.8, -0.2, 2, 0.75, 'FÊTE DES LAMPIONS', 'ce soir, si l’on est encore là', '#3a1d10', {
      back: '#e8c98c', power: 0.75 });
    this.scatter(rock(0.14, 3), M.rock, 170, (o, r) => { const e = r() < 0.5 ? -1 : 1; o.position.set(e * (6.6 + r() * 6), 0.02, -3 - r() * 38); const v = 0.3 + r() * 1.3;
      o.scale.set(v, v * 0.6, v); o.rotation.set(r() * 6, r() * 6, 0); });
    const tuft = new Kit(); for (let i = 0; i < 9; i++) { const b = new T.ConeGeometry(0.018, 0.42, 3, 1, true); b.translate(0, 0.2, 0);
      tuft.add(b, M.moss, Math.cos(i) * 0.05, 0, Math.sin(i) * 0.05, Math.cos(i * 2.3) * 0.5, 0, Math.sin(i * 1.7) * 0.5); } const herb = windy(pbr({
      color: 0x4a5426, roughness: 1, side: T.DoubleSide }, { scale: 6, vary: 0.7, key: 'herbe' }), 0.5);
      this.scatter(tuft.build().children[0].geometry, herb, this.quality ? 1500 : 600, (o, r) => { const e = r() < 0.5 ? -1 : 1; const w = r();
      o.position.set(e * (7.2 + w * w * 6), 0, 1 - r() * 45); o.rotation.y = r() * 6; const v = 0.5 + r() * 1.1; o.scale.set(v, v * (0.7 + r() * 0.7), v); }, { cast: false });
    // Un pan de toit glisse quand la rue a trop souffert.
    const t = new T.Group(), b = new Kit(); b.box(M.roof, 3.4, 0.24, 3.6, 0, 0, 0, 0, 0, 0, 0.05); for (let i = 0; i < 4;
      i++) b.box(M.timber, 3.6, 0.12, 0.14, 0, -0.18, -1.4 + i * 0.93, 0, 0, 0, 0.02); this.build(b, t); t.position.set(-11.4, 6.1, -10.4); this.add(t); this.stage(t, {
      crack: 4, fall: 7, run: (n, v) => { n.rotation.z = -0.62 - v * 0.5; n.position.set(-11.4 + v * 1.3, 6.1 - v * v * 5.2, -10.4); } });
  }

  // Les quatorze lampions de la rue, chacun s'éteint seul.
  lights(M) {
    const ribs = [0.04, 0.2, 0.29, 0.33, 0.33, 0.29, 0.2, 0.04].map((a, i) => new T.Vector2(a, -0.4 + i * 0.114)), hot = lantern(), n = LANTERNS.length, m = this.lampions = new T.InstancedMesh(new T.LatheGeometry(ribs, 16), hot, n), k = new Kit(); m.frustumCulled = false; this.add(m);
      this.lampK = LANTERNS.map(() => 1); this.lampPos = LANTERNS.map((l, i) => new T.Vector3(l.x, 3.3 + (i % 3) * 0.12, l.z)); this.lampHalo = this.add(halos(this.lampPos.map(p => ({
      x: p.x, y: p.y, z: p.z, size: 1.9, color: 0xff9238, power: 1.6 })))); this.lampMarks = this.lampPos.map(p => this.lume(0xff9a40, 32, 10, p.x, p.y, p.z));
    LANTERNS.forEach((l, i) => { const e = Math.sign(l.x), px = l.x + e * 1.1, y = this.lampPos[i].y; k.rod(M.timber, 0.08, 4.6, px, 2.3, l.z, 0, 0, 0, 0.06, 8);
      beam(k, M.timber, [px, 4.3, l.z], [l.x - e * 0.15, 4.45, l.z], 0.09); beam(k, M.timber, [px, 3.7, l.z], [px - e * 0.6, 4.36, l.z], 0.06);
      k.rod(M.dark, 0.01, 4.4 - y - 0.4, l.x, (4.4 + y + 0.4) / 2, l.z); k.box(M.stone, 0.4, 0.3, 0.4, px, 0.12, l.z, 0, 0, 0, 0.05); }); for (const z of [-13, -18, -23, -28, -33]) {
      cable(k, M.dark, [-7.3, 4.5, z], [7.3, 4.5, z], 0.75, 0.014, 26); for (let i = 1; i < 12; i++) { const x = -7.3 + i * 1.217, t = i / 12, y = 4.5 - 0.75 * 4 * t * (1 - t);
      k.box([M.red, M.paper, M.ochre, M.blue][(i + z) & 3], 0.26, 0.34, 0.012, x, y - 0.2, z, 0, 0, 0.06 * Math.sin(i), 0); } } this.build(k);
    this.pools = [[0, -11], [-6, -20], [6, -20], [-4, -31], [5, -31]].map(([x, z]) => this.point(0xff9a42, 45, 18, x, 3.6, z)); this.tmp = new T.Object3D(); this.tint = new T.Color();
  }
  sway(t, calm, dt, site) {
    const o = this.tmp; let sum = 0; LANTERNS.forEach((l, i) => { const on = site?.lanterns?.[i]?.on ?? true;
      this.lampK[i] += ((on ? 1 : 0) - this.lampK[i]) * Math.min(1, dt * (on ? 1.5 : 7)); const v = this.lampK[i],
      f = v * (calm ? 1 : 0.92 + 0.08 * Math.sin(t * 9 + i * 2.1) * Math.sin(t * 5.3 + i)); o.position.copy(this.lampPos[i]);
      o.rotation.set(Math.sin(t * 1.3 + i) * 0.05, i, Math.sin(t * 1.1 + i * 1.7) * 0.07); o.updateMatrix(); this.lampions.setMatrixAt(i, o.matrix);
      this.lampions.setColorAt(i, this.tint.setRGB(0.05 + 3.1 * f, 0.03 + 1.25 * f, 0.02 + 0.3 * f)); this.lampHalo.set(i, 1.15 * f); this.lampMarks[i].userData.light.power = 32 * f; sum += v;
      }); this.lampions.instanceMatrix.needsUpdate = true; this.lampions.instanceColor.needsUpdate = true;
    this.pools.forEach(p => { let a = 0, w = 0; LANTERNS.forEach((l, i) => { const d = 1 / (1 + ((l.x - p.position.x) ** 2 + (l.z - p.position.z) ** 2) * 0.06); a += this.lampK[i] * d;
      w += d; }); p.intensity = p.base * a / w; }); this.heart.intensity = this.heart.base * (0.94 + 0.06 * Math.sin(t * 1.4)); this.heart.userData.light.power = this.heart.intensity;
    const r = site?.ring ?? 0; this.swing = Math.max(r, (this.swing ?? 0) - dt * 0.25);
      this.bell.rotation.z = Math.sin(t * 5.4) * this.swing * 0.75 + (calm ? 0 : Math.sin(t * 0.9) * 0.02); this.ringing.set(0, r * 3 * (0.6 + 0.4 * Math.sin(t * 22)));
      this.ringing.visible = r > 0.01; this.bellLamp.visible = !site || site.cool <= 0;
  }
  leaves(n) { const g = new T.InstancedBufferGeometry(), b = new T.PlaneGeometry(1, 1); g.index = b.index; g.setAttribute('position', b.attributes.position);
    g.setAttribute('uv', b.attributes.uv); const a = new Float32Array(n * 4); for (let i = 0; i < a.length; i++) a[i] = this.random();
    g.setAttribute('aS', new T.InstancedBufferAttribute(a, 4)); const m = new T.Mesh(g, new T.ShaderMaterial({ side: T.DoubleSide, uniforms: G, vertexShader: `attribute vec4 aS;
    varying vec2 q;varying vec3 w;varying float h;uniform float uTime;void main(){q=uv*2.-1.;h=aS.w;float t=uTime*(.5+aS.w*.5);
    vec3 p=mod(aS.xyz*vec3(34.,11.,46.)+vec3(t*1.3+sin(t*1.7+aS.x*20.)*.8,-t*.75,t*.5+cos(t*1.4+aS.z*20.)*.6),vec3(34.,11.,46.))-vec3(17.,0.,44.);float a=t*3.+aS.y*20.,b=t*2.1+aS.z*9.;
    vec3 e=vec3(position.xy*.11*vec2(1.,.5),0.);e=vec3(e.x*cos(a)-e.y*sin(a),(e.x*sin(a)+e.y*cos(a))*cos(b),(e.x*sin(a)+e.y*cos(a))*sin(b));w=p+e;
    gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`, fragmentShader: `varying vec2 q;varying vec3 w;varying float h;${NOISE}${FOG}void main(){if(length(q*vec2(.8,1.))>.85)discard;
    vec3 c=mix(vec3(.30,.09,.02),vec3(.55,.27,.05),h);gl_FragColor=vec4(airFog(c*.8,w,cameraPosition),1.);}` })); m.frustumCulled = false; return m; }

  // Habitants : six adultes différents, articulés. Ils marchent, courent sous la cloche, s'accroupissent, ou se tiennent la jambe quand ils sont blessés.
  people(M) {
    const skin = [0xc99a78, 0x8a5b3d, 0xd8b090, 0x6b432c, 0xb98560, 0xe0bc9c].map(c => pbr({ color: c, roughness: 0.65 }, {
      space: 'object', scale: 3, bump: 0.002, vary: 0.12, grime: 0.12 })), hair = [0x15110f, 0x5c5650, 0x3a2416].map(c => pbr({ color: c, roughness: 0.8 }, {
      space: 'object', scale: 8 })), dress = [M.blue, M.red, M.ochre, M.cloth, M.straw, M.paper];
    this.folk = Array.from({ length: 12 }, (_, i) => {
      const look = i % 6, g = new T.Group(), hips = new T.Group(), kit = new Kit(), coat = dress[look], under = dress[(look + 3) % 6], tall = 0.96 + (look % 3) * 0.035, wide = [1, 1.08,
        0.94, 1.12, 0.98, 1.02][look], long = look % 2; g.add(hips); hips.position.y = 0.9;
      const torso = new T.LatheGeometry([[0.0, -0.06], [0.17, -0.05], [0.175, 0.08], [0.15, 0.2], [0.19, 0.38], [0.2, 0.48], [0.1, 0.56], [0.055, 0.6]].map(([a,
        b]) => new T.Vector2(a * wide, b)), 16); kit.add(torso, coat, 0, 0, 0, 0, 0, 0, 1, 1, 0.68);
        if (long) kit.add(new T.LatheGeometry([[0.3, -0.52], [0.25, -0.2], [0.18, 0.06]].map(([a, b]) => new T.Vector2(a * wide, b)), 16), under, 0, 0, 0, 0, 0, 0, 1, 1, 0.8);
        kit.add(new T.TorusGeometry(0.165 * wide, 0.03, 6, 18), under, 0, 0.12, 0, Math.PI / 2, 0, 0, 1, 0.7, 1); kit.rod(skin[look], 0.05, 0.12, 0, 0.62, 0);
        kit.add(new T.SphereGeometry(0.105, 16, 12), skin[look], 0, 0.76, 0.01, 0, 0, 0, 0.88, 1.15, 1); kit.add(new T.SphereGeometry(0.018, 6, 5), skin[look], 0, 0.75, 0.115);
        for (const e of [-1, 1]) kit.add(new T.SphereGeometry(0.012, 6, 5), M.dark, e * 0.036, 0.775, 0.1);
      if (look === 0 || look === 4) { kit.add(new T.ConeGeometry(0.34, 0.17, 18), M.straw, 0, 0.9, 0);
        } else kit.add(new T.SphereGeometry(0.116, 14, 9, 0, 6.3, 0, 1.75), hair[look % 3], 0, 0.785, -0.018, -0.28, 0, 0, 0.92, 1.08, 1);
        if (look === 1 || look === 3) kit.add(new T.SphereGeometry(0.055, 9, 7), hair[look % 3], 0, 0.9, -0.07);
        if (look === 5) kit.add(new T.TorusGeometry(0.11, 0.035, 6, 16), M.red, 0, 0.64, 0, 1.5, 0, 0); if (look === 2) kit.box(M.planks, 0.34, 0.4, 0.2, 0, 0.32, -0.23, 0, 0, 0, 0.05);
        this.build(kit, hips);
      const part = (m1, m2, r, l, x, y, foot) => { const a = new T.Group(), b = new T.Group(), u = new Kit(), v = new Kit(); u.rod(m1, r * 0.85, l, 0, -l / 2, 0, 0, 0, 0, r, 9);
        u.add(new T.SphereGeometry(r, 9, 7), m1, 0, 0, 0); v.rod(m2, r * 0.66, l, 0, -l / 2, 0, 0, 0, 0, r * 0.84, 9); v.add(new T.SphereGeometry(r * 0.85, 9, 7), m2, 0, 0, 0);
        if (foot) v.box(M.dark, 0.09, 0.07, 0.24, 0, -l, 0.05, 0, 0, 0, 0.03); else v.add(new T.SphereGeometry(0.043, 8, 7), skin[look], 0, -l - 0.02, 0, 0, 0, 0, 1, 1.3, 0.7);
        this.build(u, a); this.build(v, b); b.position.y = -l; a.add(b); a.position.set(x, y, 0); hips.add(a); return [a, b]; };
      const legs = [-1, 1].map(e => part(M.dark, M.dark, 0.075, 0.42, e * 0.09, -0.02, true)), arms = [-1, 1].map(e => part(coat, look % 2 ? coat : skin[look], 0.052, 0.27,
        e * 0.215 * wide, 0.46, false)); g.scale.setScalar(tall); g.visible = false; this.add(g); return { g, hips, legs, arms, look };
    });
  }
  // moving : 0 à 1, crouch : 0 à 1, hurt : assis au sol, une main sur la jambe.
  pose(o, t, moving, crouch, hurt) {
    const w = Math.sin(t), a = moving * 0.75, [L, R] = o.legs, [A, B] = o.arms; if (hurt) { const b = Math.sin(t * 0.4) * 0.04; o.hips.position.y = 0.13;
      o.hips.rotation.set(-0.42 + b, 0, 0.06); L[0].rotation.set(-1.15, 0, -0.12); L[1].rotation.x = 0.05; R[0].rotation.set(-1.75, 0, 0.16); R[1].rotation.x = 1.5;
      A[0].rotation.set(0.75, 0, -0.35); A[1].rotation.x = -0.1; B[0].rotation.set(-0.95, 0, 0.1); B[1].rotation.x = -0.5; return; }
    o.hips.position.y = 0.9 + Math.abs(Math.cos(t)) * 0.035 * moving - crouch * 0.46; o.hips.rotation.set(0.1 * moving + 0.5 * crouch, w * 0.06 * moving, 0);
      L[0].rotation.set(-w * a - crouch * 1.75, 0, 0); L[1].rotation.x = Math.max(0, Math.sin(t + 1.1)) * 1.1 * moving + crouch * 2.1; R[0].rotation.set(w * a - crouch * 1.55, 0, 0);
      R[1].rotation.x = Math.max(0, Math.sin(t + 4.24)) * 1.1 * moving + crouch * 2.1; A[0].rotation.set(w * a * 0.8 - crouch * 2.2, 0, -0.1);
      B[0].rotation.set(-w * a * 0.8 - crouch * 2.2, 0, 0.1); A[1].rotation.x = -0.35 - moving * 0.5 - crouch * 1.2; B[1].rotation.x = -0.35 - moving * 0.5 - crouch * 1.2;
  }
  walkers(t, dt, game, site) {
    for (const o of this.folk) o.used = false; const take = look => { const o = this.folk.find(f => !f.used && f.look === look) ?? this.folk.find(f => !f.used); if (o) { o.used = true;
      o.g.visible = true; } return o; };
    if (!site) IDLE.forEach(([x, z, ry, look, c], i) => { const o = take(look); o.g.position.set(x, 0, z); o.g.rotation.y = ry; this.pose(o, t * 0.8 + i * 2, 0.04, c, false); });
    else {
      for (const p of game?.props ?? []) { if (p.kind !== 'civil') continue; const o = take(p.look); if (!o) break; o.g.position.set(p.x, 0, p.z); o.g.rotation.y = p.heading;
        this.pose(o, p.age * p.speed * 3.1, p.hidden ? 0 : 1, p.hidden ? 1 : 0, false); }
      for (const h of site.hurt ?? []) { const o = take(h.look); if (!o) break; o.g.position.set(h.x, 0, h.z); o.g.rotation.y = h.heading; this.pose(o, t + h.x, 0, 0, true); }
      // Ceux qui sont déjà en sûreté regardent par-dessus le muret.
      if (!(game?.props ?? []).some(p => p.kind === 'civil') || site.saved > 0) for (let i = 0; i < Math.min(4, 1 + (site.saved ?? 0)); i++) {
        const [x, z] = SHELTERS[i % 2], o = take((i * 2 + 1) % 6); if (!o) break; o.g.position.set(x + Math.sign(x) * (0.7 + (i > 1 ? 0.5 : 0)), 0, z + (i > 1 ? 0.6 : -0.4));
        o.g.rotation.y = -Math.sign(x) * 1.9; this.pose(o, t * 0.7 + i, 0.03, site.hide > 0 ? 1 : 0.35, false); }
    }
    for (const o of this.folk) if (!o.used) o.g.visible = false;
  }
}
const IDLE = [[-10.6, -6.4, 1.9, 0, 0], [-11.5, -5, 1.2, 1, 0.3], [9.4, -12.9, -0.6, 3, 0], [-7, -15.6, 2.6, 2, 0], [10.7, -5.6, -1.6, 5, 0]];
