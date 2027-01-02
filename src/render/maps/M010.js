// Inferno Refinery (M010) : raffinerie en feu, torchère géante derrière la horde, tours de distillation, racks de tuyaux, passerelle haute.
import { cab, wheel } from './vehicles.js';
import { touch } from './touches.js';
import { LEAKS, FIRE_MAX } from '../../sim/maps/M010.js';
import { LEAK } from '../../sim/maps/murs.js';
import { Place, T, G, Kit, stock, glow, flames, plumes, motes, shafts, halos, crowd, sign, text, beacon, beam, bar, pipe, railing, ladder, truss, barrel, sandbags, barrier, rock, cable,
  hose } from './partsB.js';

// Dalles de béton huileuses, joints, marquages, caniveaux ; le sol se calcine et rougeoie sous chaque incendie.
const SURFACE = /* glsl */`
  big=fbm2(vW.xz*.11+2.);float grain=mix(.5,h21(floor(vW.xz*80.)),smoothstep(.9,.25,fwidth(vW.x*80.)));
  vec2 sl=vW.xz/vec2(5.2,4.4),sf=abs(fract(sl)-.5);float joint=max(smoothstep(.485,.496,sf.x),smoothstep(.482,.495,sf.y));
  diffuseColor.rgb=vec3(.205,.185,.165)*mix(.72,1.12,h21(floor(sl)))*(.55+.6*big+.2*grain);gDetail=gDetail*.6+grain*.25-joint*1.1;diffuseColor.rgb*=1.-joint*.6;
  float cr=abs(fbm2(vW.xz*.5+fbm2(vW.xz*1.2)*1.7)-.47);float ck=smoothstep(.011,.0,cr);diffuseColor.rgb*=1.-.7*ck;gDetail-=ck*.45*smoothstep(26.,6.,distance(cameraPosition,vW));
  float oil=smoothstep(.56,.66,fbm2(vW.xz*.31+17.));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.018,.016,.018),oil*.85);gOil=oil;gDetail=mix(gDetail,.45,oil*.7);
  float worn=smoothstep(.3,.58,fbm2(vW.xz*2.4));float edge=step(abs(vW.z+4.1),.11)+step(abs(abs(vW.x)-13.2),.1)*step(vW.z,-4.);
  float zone=step(abs(vW.z+4.75),.42)*step(.5,fract((vW.x+vW.z)*1.05))*step(abs(vW.x),14.);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.62,.38,.04)*(.5+.5*grain),clamp(edge+zone,0.,1.)*worn*.85);
  float gut=step(abs(vW.x+6.3),.26)*step(vW.z,-5.6);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.03)+.08*step(.5,fract(vW.z*5.)),gut);gDetail-=gut*step(fract(vW.z*5.),.5)*1.4;
  ballast=step(abs(vW.z),1.7)*step(abs(vW.x),16.);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.15,.13,.12)*(.35+1.2*n2(vW.xz*17.)),ballast);gDetail+=ballast*n2(vW.xz*17.)*1.6;
  gEmber=0.;for(int i=0;i<3;i++){float R=uFire[i].z;if(R<.1)continue;float d=distance(vW.xz,uFire[i].xy)+(fbm2(vW.xz*.7+float(i)*9.)-.5)*2.6;float c=smoothstep(R+.7,R-1.,d);
    diffuseColor.rgb*=1.-.9*c;float v=smoothstep(.10,.0,abs(fbm2(vW.xz*1.35+3.)-.5));gEmber+=(c*v*.9+smoothstep(.55,.0,abs(d-R+.3))*.8)*(.55+.45*sin(uTime*3.+vW.x*2.+vW.z*3.));}`;

export default class Refinery extends Place {
  constructor(ctx) {
    super('M010', ctx); const R = this.random, k = new Kit(), s = new Kit(), q = this.quality;
this.sky = {
      // L'astre perce les fumées entre les cuves.
      shafts: [
      { from: [-36, 30, -78], to: [-9, 0, -20], r0: 1.2, r: 2.4, power: 0.1, color: 0xffa050, soft: 0.2 },
      { from: [-20, 33, -80], to: [-1, 0, -28], r0: 1, r: 2.2, power: 0.12, color: 0xffb060, soft: 0.2 },
      { from: [-2, 31, -80], to: [7, 0, -21], r0: 1.1, r: 2.3, power: 0.1, color: 0xffa050, soft: 0.2 },
      { from: [16, 30, -78], to: [15, 0, -27], r0: 1, r: 2.2, power: 0.09, color: 0xff9040, soft: 0.2 }],
       hours: [[1, { sun: [-0.13, 0.24, -1], sunColor: [2.8, 1.02, 0.3], zenith: [0.038, 0.024, 0.02], horizon: [0.66, 0.2, 0.05], night: 0.15 }]], light: 0.8, fill: 0.5,
  ambient: 0.6, env: 0.75, fog: 0.4, fogTop: 20, city: 0, stars: 0, moon: false, genesis: 0.12, rays: 0.55, clouds: { cover: 0.16, low: 0.3 }, look: {
  shadow: [1.02, 0.96, 0.98], light: [1.06, 0.99, 0.9], sat: 1.12, exposure: 1.02 } };
    this.view = { shop: { pos: [-6.5, 3.7, 7.5], look: [1.5, 3.4, -18] } };
    const M = this.M = stock({ concrete: 0x6b635c, blocks: 0x5d5650, plate: 0x6f665d, silver: ['plate', 0x9a9186], steel: true, dark: true, rust: true, rubber: true, wood: true,
      hazard: true, grate: true, burnt: true, cloth: true, red: ['paint', 0x7c1c12], yellow: ['paint', 0xb0720f], green: ['paint', 0x27473a], glass: true }); M.rail = M.steel;
    const lamp = glow(0xffa24a, 6), white = glow(0xfff0d8, 5), alarm = glow(0xff2a10, 5), hot = glow(0xff6a14, 4.5);

    // --- Sol, voies, passerelle de la voie haute ------------------------------------------
    this.fires = LEAKS.map(l => new T.Vector4(l.x, l.z, 0, 0)); this.floor(SURFACE, {}, {
      head: 'uniform vec4 uFire[3];float gEmber=0.,gOil=0.;', uniforms: { uFire: { value: this.fires } }, emissive: 'totalEmissiveRadiance+=gEmber*vec3(3.4,.62,.09);',
        metal: 'roughnessFactor=mix(roughnessFactor,.12,gOil*.8);'
    });
    this.rails(k, M, { sleeper: 0.7 });
    const deckY = 5.05, z0 = 3.4; k.box(M.grate, 21.4, 0.05, 3, 0, deckY, z0, 0, 0, 0, 0); for (const z of [z0 - 0.72, z0 + 0.72]) k.box(M.rust, 21.2, 0.14, 0.24, 0, deckY + 0.08, z, 0, 0, 0, 0); for (const z of [z0 - 1.5, z0 + 1.5]) k.box(M.yellow, 21.6, 0.28, 0.14, 0, deckY - 0.1, z);
    for (let x = -10.5; x <= 10.6; x += 1.75) k.box(M.dark, 0.1, 0.18, 3, x, deckY - 0.13, z0, 0, 0, 0, 0);
    for (const x of [-10.4, -4.6, 4.6, 10.4]) { k.box(M.rust, 0.34, 5.2, 0.34, x, 2.6, z0 + 5.4); k.box(M.concrete, 0.8, 0.4, 0.8, x, 0.2, z0 + 5.4);
      k.box(M.rust, 0.26, 0.34, 7, x, deckY - 0.34, z0 + 2); bar(k, M.rust, [x, 3.2, z0 + 5.4], [x, 4.7, z0 + 3], 0.07); }
    railing(s, M.yellow, [[-10.7, deckY, z0 + 1.5], [10.7, deckY, z0 + 1.5]]); railing(s, M.yellow, [[-10.7, deckY, z0 - 1.5], [-9.4, deckY, z0 - 1.5]]);
      railing(s, M.yellow, [[9.4, deckY, z0 - 1.5], [10.7, deckY, z0 - 1.5]]);
    // Deux monte-charges relient la voie basse à la passerelle.
    for (const x of [-8, 8]) { for (const e of [-1.25, 1.25]) { bar(s, M.steel, [x + e, 5, 5], [x + e, 0.1, 5], 0.02, 5); s.box(M.hazard, 0.3, 0.12, 0.3, x + e, 0.08, 5);
      } k.box(M.dark, 2.7, 0.22, 0.24, x, 4.75, 5); s.box(alarm, 0.14, 0.14, 0.1, x + 1.25, 5.35, 4.95); }
    // Plate-forme de la branche droite.
    k.box(M.concrete, 5.6, 0.12, 17, 18.3, 0.03, -7.6, 0, -0.29, 0); for (const [x, z] of [[21, -2.5], [22.3, -7], [23.8, -11.5]]) barrier(k, M.concrete, x, z, 1.28);

    // --- Racks de tuyaux, à gauche et à droite du champ ---------------------------------------
    const rack = (x, za, zb, side) => {
      for (let z = za; z >= zb; z -= 6) { for (const e of [0, 3.4]) k.box(M.rust, 0.26, 8.2, 0.26, x + side * e, 4.1, z); k.box(M.rust, 3.8, 0.28, 0.24, x + side * 1.7, 5.2, z);
        k.box(M.rust, 3.8, 0.28, 0.24, x + side * 1.7, 7.7, z); bar(k, M.rust, [x, 5.2, z], [x + side * 3.4, 7.6, z], 0.05); k.box(M.concrete, 0.7, 0.5, 0.7, x, 0.25, z); }
      const mats = [M.silver, M.steel, M.red, M.silver, M.green, M.yellow, M.rust]; for (let i = 0; i < 7; i++) {
        const r = [0.34, 0.2, 0.16, 0.42, 0.15, 0.13, 0.26][i], px = x + side * (0.35 + (i % 4) * 0.88), y = i < 4 ? 5.35 + r : 7.85 + r;
        pipe(k, mats[i], [[px, y, za + 3], [px, y, zb - 4]], r, { flange: 6, seg: 10 }); }
    };
    rack(-16.6, 8, -46, -1); rack(24.5, -14, -50, 1);
    pipe(k, M.silver, [[-17, 6, -9], [-15.2, 6, -9], [-15.2, 0.7, -9], [-15.2, 0.7, -15.4], [-13.6, 0.7, -16.4]], 0.24, { ring: M.steel });
      pipe(k, M.red, [[-17, 8, -21], [-14.4, 8, -21], [-14.4, 1, -21], [-13.2, 1, -17.6]], 0.17, { ring: M.steel });
    pipe(k, M.silver, [[24.8, 6, -20], [16.4, 6, -20.6], [16.4, 0.8, -20.6], [13.2, 0.8, -20.1]], 0.26, { ring: M.steel });
      pipe(k, M.yellow, [[3.5, 7.4, -34], [1.4, 7.4, -31], [1.4, 0.7, -30], [0.6, 0.7, -28.4]], 0.22, { ring: M.steel });
    // Pont de tuyaux au-dessus de l'arrivée : il encadre la horde.
    this.bridge = new T.Group(); this.bridge.position.set(0, 0, -34.5); const br = new Kit(); truss(br, M.rust, [-20, 8.6, 0], [20, 8.6, 0], 1.5, { r: 0.09, step: 1.9 });
      for (const [y, z, r, m] of [[9.55, -0.4, 0.3, M.silver], [9.5, 0.35, 0.22, M.red], [7.6, 0, 0.18, M.green]]) pipe(br, m, [[-21, y, z], [21, y, z]], r, { flange: 5, seg: 10 });
      this.build(br, this.bridge); this.add(this.bridge);
    for (const x of [-18, 18]) { truss(k, M.rust, [x, 0, -34.5], [x, 8, -34.5], 1.3, { r: 0.09, step: 1.4 }); k.box(M.concrete, 2.2, 0.7, 2.2, x, 0.35, -34.5); }
    this.stage(this.bridge, { crack: 5, fall: 9, run: (n, v) => { n.rotation.z = -v * 0.13; n.position.y = -v * 1.6; n.rotation.x = v * 0.06; } });

    // --- Tours de distillation, fours, sphères ------------------------------------------------
    const column = (kit, x, z, r, h, m = M.silver) => {
      kit.rod(m, r, h, x, h / 2 + 1, z, 0, 0, 0, r, 28); kit.add(new T.SphereGeometry(r, 24, 10, 0, 6.3, 0, 1.57), m, x, h + 1, z);
        kit.rod(M.concrete, r * 1.25, 1.2, x, 0.6, z, 0, 0, 0, r * 1.15, 20); for (let y = 4; y < h; y += 4.6) {
        kit.add(new T.TorusGeometry(r + 0.03, 0.07, 6, 28), M.dark, x, y, z, Math.PI / 2, 0, 0); kit.add(new T.RingGeometry(r, r + 1.05, 24, 1), M.grate, x, y + 0.5, z, -Math.PI / 2, 0, 0);
        for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283, c = Math.cos(a) * (r + 1), d = Math.sin(a) * (r + 1), a2 = a + 0.5236;
        bar(kit, M.yellow, [x + c, y + 0.5, z + d], [x + c, y + 1.55, z + d], 0.02, 4); bar(kit, M.yellow, [x + c, y + 1.5, z + d], [x + Math.cos(a2) * (r + 1), y + 1.5,
        z + Math.sin(a2) * (r + 1)], 0.022, 4); } if (R() < 0.8) kit.box(lamp, 0.24, 0.16, 0.16, x + (x < 0 ? 1 : -1) * (r + 0.9), y + 1.7, z + 0.5); }
      ladder(kit, M.dark, x + (x < 0 ? 1 : -1) * r * 0.7, 1, h, z + r + 0.1); pipe(kit, M.steel, [[x - r * 0.4, h + 1, z + r * 0.5], [x - r * 0.4, h + 2.4, z + r * 0.5], [x - r - 0.8,
        h + 2.4, z + r * 0.5], [x - r - 0.8, 3, z + r * 0.5]], 0.18, { flange: 4, seg: 10 });
    };
    column(k, -24.5, -23, 1.9, 23); column(k, -29, -31, 2.5, 30); column(k, -23.5, -40, 1.5, 19); column(k, 31, -30, 2.1, 26); column(k, 25.5, -52, 1.7, 21);
    // Colonne qui s'abat au jour 8.
    this.tower = new T.Group(); this.tower.position.set(-20.5, 0, -49); const tw = new Kit(); column(tw, 0, 0, 1.4, 17, M.burnt); this.build(tw, this.tower); this.add(this.tower);
      this.stage(this.tower, { crack: 5, fall: 8, run: (n, v) => { n.rotation.z = -v * v * 1.32; n.rotation.y = v * 0.2; } });
    for (const [x, z, r] of [[30, -10, 4.4], [34, -21, 4.4]]) { k.add(new T.SphereGeometry(r, 36, 20), M.silver, x, r + 2.6, z);
      k.add(new T.TorusGeometry(r + 0.05, 0.12, 6, 40), M.red, x, r + 2.6, z, Math.PI / 2, 0, 0); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283;
      bar(k, M.steel, [x + Math.cos(a) * r * 1.02, 0, z + Math.sin(a) * r * 1.02], [x + Math.cos(a) * r * 0.98, r + 2.6, z + Math.sin(a) * r * 0.98], 0.17, 8);
      } railing(s, M.yellow, [[x - 1.2, r * 2 + 2.5, z + 1.2], [x + 1.2, r * 2 + 2.5, z + 1.2]]); }
    // Four : fenêtres incandescentes, source chaude à gauche.
    k.box(M.blocks, 9, 7.5, 7.4, -24.6, 3.75, -6); k.box(M.rust, 9.4, 0.5, 7.8, -24.6, 7.6, -6); for (let i = 0; i < 3; i++) { const z = -8.4 + i * 2.4;
      k.box(M.dark, 0.3, 2.1, 1.7, -20.05, 2.6, z); s.box(hot, 0.12, 1.5, 1.1, -19.9, 2.6, z, 0, 0, 0, 0); for (let j = 0; j < 4;
      j++) s.box(M.dark, 0.1, 1.6, 0.07, -19.8, 2.6, z - 0.42 + j * 0.28, 0, 0, 0, 0); } for (const z of [-8, -4]) k.rod(M.rust, 0.8, 9, -25, 12, z, 0, 0, 0, 0.65, 16);
    // Horizon : réservoirs, tours de refroidissement, cheminées.
    for (const [x, z, r, h, burn] of [[-46, -74, 11, 12, 0], [-20, -88, 12, 11, 1], [14, -80, 10, 13, 0], [42, -76, 12, 12, 1], [68, -60, 12, 14, 0], [-70, -50, 12, 15, 0]]) {
      k.rod(burn ? M.burnt : M.plate, r, h, x, h / 2, z, 0, 0, 0, r, 36); if (!burn) k.add(new T.ConeGeometry(r * 1.02, 2.2, 36), M.plate, x, h + 1.1, z);
      k.add(new T.TorusGeometry(r + 0.1, 0.18, 6, 40), M.rust, x, h, z, Math.PI / 2, 0, 0); }
    for (const [x, z, h] of [[-58, -100, 46], [30, -110, 52], [56, -98, 40]]) { k.rod(M.concrete, 2.6, h, x, h / 2, z, 0, 0, 0, 1.7, 20); for (let i = 1; i < 4;
      i++) k.rod(M.red, 2.75 - i * 0.24, 2.4, x, h - i * 5, z, 0, 0, 0, 2.6 - i * 0.24, 20); s.box(alarm, 0.7, 0.7, 0.7, x, h + 0.4, z); }

    // --- Torchère : le repère, visible de partout --------------------------------------------------
    const fx = -8, fz = -66, fh = 20; truss(k, M.red, [fx, 0, fz], [fx, fh, fz], 2.4, { r: 0.12, step: 2.2 }); k.rod(M.steel, 0.55, fh + 2, fx, fh / 2 + 1, fz, 0, 0, 0, 0.55, 14);
      k.rod(M.dark, 0.75, 1.6, fx, fh + 2.2, fz, 0, 0, 0, 1.15, 16); for (const a of [0.5, 2.6, 4.7]) bar(k, M.dark, [fx, fh - 1, fz], [fx + Math.cos(a) * 16, 0, fz + Math.sin(a) * 12], 0.04,
      4);
    const F = [[fx, fh + 2.6, fz, 9, 17], [fx + 0.8, fh + 2.4, fz + 0.4, 6, 11], [fx - 0.9, fh + 2.4, fz + 0.6, 5, 9]];
      this.torch = this.point(0xff7a24, 1700, 120, fx + 1, fh + 9, fz + 4); this.halo = this.add(halos([{ x: fx, y: fh + 9, z: fz, size: 24, color: 0xff6a1c, power: 0.34 }]));

    // --- Vannes, bouches de fuite, mobilier -------------------------------------------------------------
    this.valves = LEAKS.map((l, i) => { const v = new Kit(), g = new T.Group(); g.position.set(l.vx, 0, l.vz); v.box(M.concrete, 1.3, 0.24, 0.9, 0, 0.12, 0);
      pipe(v, M.yellow, [[-0.8, 0.45, 0], [0.8, 0.45, 0]], 0.17, { ring: M.steel, flange: 0.8 }); v.rod(M.steel, 0.1, 0.8, 0, 0.9, 0); v.box(M.hazard, 1.25, 0.5, 0.06, 0, 0.98, -0.16);
      v.box(M.dark, 0.1, 1.9, 0.1, 0.66, 0.95, -0.16); this.build(v, g); const w = new Kit(), wheel = new T.Group(); wheel.position.set(0, 1.35, 0.12);
      w.add(new T.TorusGeometry(0.42, 0.055, 8, 26), M.red); for (let a = 0; a < 3; a++) w.box(M.red, 0.8, 0.05, 0.05, 0, 0, 0, 0, 0, a * Math.PI / 3, 0);
      w.rod(M.steel, 0.09, 0.14, 0, 0, 0, Math.PI / 2); this.build(w, wheel); g.add(wheel); const b = beacon(this, 0xffb020, 0.1); b.position.set(0.66, 2, -0.16); g.add(b); this.add(g);
      return { g, wheel, b, turn: 0 }; });
    for (const l of LEAKS) { k.box(M.concrete, 1.7, 0.5, 1.7, l.x, 0.2, l.z); k.rod(M.burnt, 0.36, 0.9, l.x, 0.75, l.z, 0, 0, 0.3, 0.5, 12); }
    const B = [[-9.2, -12.2], [-9.9, -12.6], [-9.4, -13], [9.7, -14.4], [10.4, -14.1], [15.2, -8.6], [-12.6, -6.4], [-13.2, -6], [12.6, -5.4], [-11.8, -29], [5, -21]];
      B.forEach(([x, z], i) => barrel(s, i % 3 ? M.red : M.yellow, M.dark, x, 0.44, z, R() * 6, 0)); barrel(s, M.red, M.dark, -8.4, 0.3, -12.4, 0.6, 1.57);
      barrel(s, M.rust, M.dark, 6.2, 0.3, -22, 1.6, 1.57);
    for (const [x, z, r, n] of [[-12.6, -2.6, 0.2, 5], [12.4, -3.2, -0.15, 5]]) sandbags(s, M.cloth, x, z, r, n, 3, R);
      for (const [x, z, r] of [[-10.8, -20.5, 0.5], [10, -24, -0.4], [3, -33, 0.1], [-4.2, -31.5, -0.2]]) barrier(k, M.concrete, x, z, r);
    // Cuves d'obstacle, camion-citerne éventré.
    for (const o of this.map.obstacles) { if (o.r > 2.3) continue; k.rod(M.plate, 1.75, 4.4, o.x, 2.5, o.z, 0, 0, 0, 1.75, 26);
      k.add(new T.SphereGeometry(1.75, 24, 8, 0, 6.3, 0, 1.57), M.plate, o.x, 4.7, o.z, 0, 0, 0, 1, 0.45, 1); k.rod(M.concrete, 2, 0.4, o.x, 0.2, o.z, 0, 0, 0, 2, 20);
      k.rod(M.hazard, 1.78, 0.5, o.x, 1.3, o.z, 0, 0, 0, 1.78, 26); ladder(s, M.dark, o.x, 0.4, 4.6, o.z + 1.8); s.box(lamp, 0.26, 0.16, 0.2, o.x + 0.9, 4.2, o.z + 1.55); }
    const tk = new Kit(), truck = new T.Group(); tk.rod(M.silver, 1.25, 7, 0, 1.95, 0, 0, 0, Math.PI / 2, 1.25, 24);
      tk.add(new T.SphereGeometry(1.25, 20, 10), M.silver, -3.5, 1.95, 0, 0, 0, 0, 0.35, 1, 1); tk.add(new T.SphereGeometry(1.25, 20, 10), M.silver, 3.5, 1.95, 0, 0, 0, 0, 0.35, 1, 1);
      tk.box(M.hazard, 6.6, 0.34, 0.05, 0, 1.6, 1.24); tk.box(M.dark, 9.6, 0.24, 1.6, 0.8, 0.66, 0); cab(tk, M, 6.4, M.red, { w: 2.3, base: 0.75, h: 1.95 });
      for (const e of [-1, 1]) { for (const wx of [-2.9, -1.8, 5.4]) {
      wheel(tk, M, wx, 0.5, e, 0.52, 0.34, { side: e }); } } this.build(tk, truck);
      truck.position.set(13.4, 0, -27.2); truck.rotation.set(0, 2.5, 0); this.add(truck);
    this.stage(truck, { crack: 3, fall: 6, run: (n, v) => { n.rotation.x = v * 0.42; n.position.y = v * 0.16; } });
    // Grillage du fond et portail arraché.
    for (const e of [-1, 1]) for (let i = 0; i < 6; i++) { const x = e * (9 + i * 3); bar(s, M.steel, [x, 0, -44], [x, 3.2, -44], 0.05, 5);
      if (i < 5) for (const y of [0.5, 1.7, 3.1]) bar(s, M.steel, [x, y, -44], [x + e * 3, y, -44], 0.02, 4); }
    const board = this.add(sign(7.4, 1.7, (x, w, h) => { x.fillStyle = '#8d1f0f'; x.fillRect(0, 0, w, h); x.fillStyle = '#0d0a09'; x.fillRect(8, 8, w - 16, h - 16);
      text(x, w, h, 'INFERNO · AETERNUM', { color: '#ff9a3d', y: 0.36, tall: 0.42 }); text(x, w, h, 'UNITÉ 07 — GAZ SOUS PRESSION', {
      color: '#ffcc66', y: 0.76, tall: 0.24, font: '700 60px Arial' }); }, { power: 1.5 })); board.position.set(0, 7.9, -33.4);
    this.stage(board, { crack: 5, fall: 9, run: (n, v) => { n.rotation.z = -v * 0.9; n.position.y = 7.9 - v * 2.4; } });
    for (const [x, z] of [[-14.6, -4], [24.4, -15.5], [-14.6, -27], [18.8, -31]]) { k.rod(M.dark, 0.1, 6.6, x, 3.3, z, 0, 0, 0, 0.07, 8);
      s.box(M.dark, 1.2, 0.2, 0.5, x - Math.sign(x) * 0.5, 6.6, z); s.box(lamp, 1, 0.05, 0.36, x - Math.sign(x) * 0.5, 6.49, z); }
    this.stories(k, s, M, alarm, R); touch('M010', this, s); this.build(k); this.build(s);
    this.scatter(rock(0.17, 3), M.concrete, 500, (o, r) => { const e = r() < 0.5 ? -1 : 1; o.position.set(r() < 0.5 ? e * (10 + r() * 6) : (r() - 0.5) * 30, 0.02, -2.4 - r() * 46);
      const v = 0.2 + Math.pow(r(), 5) * 2.4; o.scale.set(v * (0.6 + r()), v * 0.7, v); o.rotation.set(r() * 6, r() * 6, r() * 6); });
    this.scatter(new T.BoxGeometry(0.5, 0.02, 0.32), M.rust, 160, (o, r) => { o.position.set((r() - 0.5) * 30, 0.03, -2.4 - r() * 42);
      o.rotation.set((r() - 0.5) * 0.4, r() * 6, (r() - 0.5) * 0.4); o.scale.set(0.5 + r() * 1.6, 1, 0.5 + r() * 1.4); });

    // --- Feu, fumée, braises ------------------------------------------------------------------------------
    for (const [x, z] of [[-20, -88], [42, -76]]) for (let i = 0; i < 6; i++) F.push([x + (R() - 0.5) * 17, 10.6, z + (R() - 0.5) * 12, 6 + R() * 5, 8 + R() * 8]);
    for (let i = 0; i < 9; i++) F.push([-17 + R() * 34, 8.8, -34.4, 1 + R(), 1.2 + R() * 1.6]);
      for (const [x, y, z, w, h] of [[-23.5, 20.4, -40, 3, 5], [12.4, 2.6, -27.6, 2.6, 3.4], [15.2, 1.4, -26.4, 2, 2.4], [-20.5, 0.4, -49, 5, 7], [24, 5.8, -36, 2.4, 3], [-11.8, 0.7, -29,
      0.9, 1.4]]) F.push([x, y, z, w, h]);
    this.flames = this.add(flames(F));
    // Citerne percée : la nappe brûle derrière elle, là où elle blesse (LEAK, murs.js). Pas au premier jour.
    const S = []; for (let i = 0; i < 16; i++) { const d = Math.sqrt((i + 0.4) / 16) * LEAK.r * 0.92, a = i * 2.39996; S.push([LEAK.x + Math.cos(a) * d, 0, LEAK.z + Math.sin(a) * d, 2 + R() * 1.2, 4.6 + R() * 3]); }
    this.spill = this.add(flames(S, { speed: 1.1 })); this.spillJet = this.add(flames([[12.9, 1.5, -28.7, 1.3, 3.2]], { speed: 2.4 })); this.spillGlow = this.add(halos([{ x: LEAK.x, y: 3, z: LEAK.z, size: 9, color: 0xff6a1e, power: 0.6 }]));
    // Chaque incendie : un tapis de flammes qui s'allume du centre vers le bord.
    this.carpet = []; const C = []; for (let f = 0; f < 3; f++) for (let i = 0; i < 34; i++) { const d = Math.sqrt((i + 0.6) / 34), a = i * 2.39996 + f; const big = 1 - d * 0.5;
      C.push([LEAKS[f].x + Math.cos(a) * d * FIRE_MAX, 0, LEAKS[f].z + Math.sin(a) * d * FIRE_MAX, (1.5 + R() * 1.1) * big + 0.5, (2 + R() * 2.4) * big + 0.5]);
      this.carpet.push([f, d * FIRE_MAX]); }
    this.burn = this.add(flames(C, { speed: 1.15 })); this.jets = this.add(flames(LEAKS.map(l => [l.x, 1, l.z, 1.6, 5.4]), { speed: 2.4, hot: [3, 4, 6], mid: [4.4, 2, 0.6] }));
    this.fireLights = LEAKS.map(l => this.point(0xff6a1e, 0, 24, l.x, 2.6, l.z)); this.point(0xff7a2a, 80, 24, -18.4, 3, -6); if (q > 0) this.point(0xff8a3a, 70, 26, 8, 5.4, -30);
    const smoke = [{ x: fx, y: fh + 13, z: fz, r: 4.5, h: 50, n: 12, dx: 34, dz: 10, dark: 0x070505, lit: 0xff5a18, power: 0.7, speed: 0.03, grow: 3.4, n: 20 }];
      for (const [x, z] of [[-20, -88], [42, -76]]) smoke.push({ x, y: 17, z, r: 8, h: 60, n: 18, dark: 0x060505, dx: 40, dz: 14, lit: 0xff4a10, power: 0.7, speed: 0.028, grow: 2.6 });
      smoke.push({ x: 14, y: 3.4, z: -27, r: 0.9, h: 16, n: 10, dx: 9, dz: -5, lit: 0xff6a20, power: 0.5, speed: 0.08 }, {
      x: -20, y: 4, z: -49, r: 2, h: 26, n: 8, dx: 14, dz: -4, lit: 0xff5a18, power: 0.5, speed: 0.05 });
    this.add(plumes(smoke, { opacity: 0.85 })); this.fireSmoke = LEAKS.map(l => { const p = plumes([{
      x: l.x, y: 2.4, z: l.z, r: 1.5, h: 15, n: 9, dx: 8, dz: -7, lit: 0xff6a20, power: 0.45, speed: 0.09, grow: 2.4 }], { opacity: 0.01 }); return this.add(p); });
    this.add(motes({ count: q ? 380 : 200, at: [0, 6, -20], box: [44, 13, 44], size: 0.05, color: [1, 0.34, 0.06], power: 7, vel: [1.1, 1.5, 0.2], sway: 0.9, twinkle: 0.8 }));
    this.add(shafts([[-15.1, -4], [14.1, -13.5], [-15.1, -27]].map(([x, z]) => ({ from: [x + (x < 0 ? 1 : 0), 6.4, z], to: [x + (x < 0 ? 1 : 0), 0, z], r: 2.6, color: 0xffa04a, power: 1.6 }))));
    const far = []; for (let i = 0; i < (q ? 150 : 80); i++) far.push([(R() - 0.5) * 66, 0, -47 - R() * 26, 0.95 + R() * 0.25]); this.add(crowd(far, { color: 0x0b0706, rim: [1.1, 0.34, 0.07] }));

    this.ticks.push((t, calm, dt, game, site) => {
      const lit = !game?.map || (!!game.map.walls && game.day > 1); this.spill.visible = this.spillJet.visible = this.spillGlow.visible = lit;
      const n = calm ? 1 : 0.86 + 0.1 * Math.sin(t * 7.3) + 0.08 * Math.sin(t * 17.1 + 1); this.torch.intensity = this.torch.base * n; this.halo.set(0, 0.34 * n);
      LEAKS.forEach((l, i) => {
        const f = site?.fires?.[i], r = f?.r ?? (site ? 0 : [4.6, 0, 3][i]), v = this.valves[i], gas = f ? f.gas : r > 0; this.fires[i].set(l.x, l.z, r, 0);
          this.fireLights[i].intensity = Math.min(1, r / 3) * (55 + r * 17) * n; this.fireLights[i].position.y = 2 + r * 0.16;
        this.jets.set(i, gas ? 1 : 0); this.fireSmoke[i].material.uniforms.uO.value = Math.min(0.55, r * 0.12); const open = this.alive(game, 'valve' + i); v.b.visible = open;
          v.turn += ((open ? 0 : 4) - v.turn) * Math.min(1, dt * 4); v.wheel.rotation.z = v.turn;
      });
      this.carpet.forEach(([f, d], i) => { const r = this.fires[f].z, k = Math.max(0, Math.min(1, (r - d) * 0.8 + 0.25)); if (k !== this.carpet[i][2]) { this.carpet[i][2] = k;
        this.burn.set(i, r > 0.1 ? k : 0); } });
    });
  }
  // La nuit des pompiers : une lance encore branchée, une remorque ouverte, des bottes, un pique-nique d'équipe interrompu.
  stories(k, s, M, alarm, R) {
    k.rod(M.red, 0.2, 0.9, -13.6, 0.45, -8.2, 0, 0, 0, 0.17, 14); k.add(new T.SphereGeometry(0.19, 14, 8), M.red, -13.6, 0.95, -8.2);
      for (const e of [-1, 1]) k.rod(M.steel, 0.08, 0.2, -13.6 + e * 0.22, 0.6, -8.2, 0, 0, Math.PI / 2);
    hose(s, M.cloth, [-13.3, -8.2], [-7, -17.2], 0.06, R, 1.5); hose(s, M.red, [-13.4, -8.4], [-4.6, -12.4], 0.055, R, 1.3);
      k.rod(M.steel, 0.05, 0.6, -4.4, 0.08, -12.4, 0, 0.5, Math.PI / 2, 0.03); hose(s, M.rubber, [11.4, -6.6], [15.4, -13], 0.05, R); hose(s, M.yellow, [4, -30], [9.6, -17], 0.045, R, 1.8);
    // Remorque de secours, échelle posée, casques et bottes.
    k.box(M.red, 3.4, 1.3, 1.7, -12.2, 1.1, -23.6, 0, 0.5, 0, 0.08); k.box(M.steel, 3.5, 0.08, 1.8, -12.2, 1.8, -23.6, 0, 0.5, 0); for (const e of [-1, 1]) {
      k.add(new T.TorusGeometry(0.3, 0.13, 8, 18), M.rubber, -12.2 + e * 0.9 * Math.sin(0.5), 0.42, -23.6 + e * 0.9 * Math.cos(0.5), 0, 0.5, 0);
      k.rod(M.steel, 0.2, 0.12, -12.2 + e * 0.9 * Math.sin(0.5), 0.42, -23.6 + e * 0.9 * Math.cos(0.5), Math.PI / 2, 0, -0.5); } for (let i = 0; i < 5;
      i++) k.box(i % 2 ? M.yellow : M.dark, 0.5, 0.9, 0.03, -13.2 + i * 0.52, 1.1, -22.15 - i * 0.29, 0, 0.5, 0); s.box(alarm, 0.5, 0.16, 0.16, -12.2, 1.95, -23.6, 0, 0.5, 0, 0);
    for (const e of [-0.22, 0.22]) bar(s, M.steel, [-15 + e, 0.05, -13], [-15.6 + e, 5, -16.4], 0.03); for (let i = 1; i < 14; i++) { const t = i / 14;
      bar(s, M.steel, [-15.22 - 0.6 * t, 0.05 + 4.95 * t, -13 - 3.4 * t], [-14.78 - 0.6 * t, 0.05 + 4.95 * t, -13 - 3.4 * t], 0.016, 5); }
    for (const [x, z] of [[-12.4, -9.8], [-6.3, -16.4], [10.7, -10.8]]) { s.add(new T.SphereGeometry(0.19, 12, 7, 0, 6.3, 0, 1.6), M.yellow, x, 0.02, z, 0, R() * 6, 0.15);
      s.rod(M.yellow, 0.25, 0.02, x, 0.03, z, 0, 0, 0.15); for (const e of [0.35, 0.55]) { s.rod(M.rubber, 0.08, 0.34, x + e, 0.19, z + 0.2);
      s.box(M.rubber, 0.13, 0.1, 0.28, x + e, 0.06, z + 0.28); } }
    k.box(M.wood, 1.8, 0.07, 0.8, 22, 0.74, -14.2, 0, 0.3, 0); for (const e of [-0.7, 0.7]) k.box(M.wood, 0.08, 0.72, 0.7, 22 + e, 0.36, -14.2 - e * 0.3, 0, 0.3, 0);
      for (const e of [-0.62, 0.62]) k.box(M.wood, 1.8, 0.06, 0.26, 22 + e * 0.3, 0.44, -14.2 + e, 0, 0.3, 0); for (let i = 0; i < 5;
      i++) s.rod(i % 2 ? M.red : M.steel, 0.04, 0.13, 21.4 + i * 0.28, 0.84, -14.1 + (i % 2) * 0.24 - i * 0.08);
    // Câbles entre les racks, signalétique, chaînes.
    for (const [y, z, sag] of [[8.6, -12, 1.4], [9.4, -22, 2], [8.2, -29, 1.2], [9, -40, 1.6]]) cable(s, M.rubber, [-17, y, z], [24.4, y - 0.6, z - 2], sag, 0.04, 40); for (let i = 0;
      i < 6; i++) cable(s, M.rubber, [-16.6, 7.6, 6 - i * 6], [-16.6, 7.6, -i * 6], 0.7, 0.03);
    const plates = [[-16.4, 3.4, -10, 1.571, 'ZONE 07-B', 'ÉTINCELLES INTERDITES', '#ffcc66'], [-19.9, 5.4, -6, 1.571, 'FOUR 3', 'NE PLUS JAMAIS OUVRIR', '#ff9a3d'], [6.4, 3.2, -28.6,
      0, 'ÉVACUÉ 04:12', 'NEUF SORTIS SUR ONZE', '#f2ece0'], [24.2, 3.6, -20, -1.571, 'RASSEMBLEMENT', 'ATTENDRE LÉO ICI', '#9dffcf'], [-6.9, 3.1, -22.8, 0, 'BENZÈNE', 'VIDE ? NON.',
      '#ffcc66']];
    for (const [x, y, z, ry, big, small, c] of plates) { const o = this.add(sign(2.3, 0.95, (g, w, h) => { g.fillStyle = '#15100d'; g.fillRect(0, 0, w, h); g.strokeStyle = c;
      g.lineWidth = 10; g.strokeRect(12, 12, w - 24, h - 24); text(g, w, h, big, { color: c, y: 0.38, tall: 0.4 }); text(g, w, h, small, {
      color: c, y: 0.74, tall: 0.2, font: '700 60px Arial' }); }, { power: 0.7, size: 384, light: c })); o.position.set(x, y, z); o.rotation.y = ry; }
  }
}
