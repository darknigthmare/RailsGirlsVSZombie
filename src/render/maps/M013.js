// Iron Fortress (M013) : la cour d'armes de la Brotherhood sous les lampes au sodium. Trois batteries lourdes, et la tour de commandement qui balaie les nuages.
import { BATTERIES } from '../../sim/maps/M013.js';
import { Place, T, G, NOISE, FOG, Kit, stock, pbr, glow, flames, plumes, motes, shafts, halos, crowd, sign, text, beacon, beam, bar, pipe, railing, ladder, truss, barrel, sandbags,
  barrier, rock, cable, hose, desk, chair, windy } from './partsB.js';

const RED = [5, 0.35, 0.15], MINT = [0.35, 4.2, 2.3];
// Grandes dalles d'armes : numéros au pochoir, traces de chenilles, boue, flaques d'huile, couronne de fer peinte au centre.
const SURFACE = /* glsl */`
  big=fbm2(vW.xz*.1+7.);float grain=mix(.5,h21(floor(vW.xz*85.)),smoothstep(.9,.25,fwidth(vW.x*85.)));
  vec2 sl=(vW.xz+vec2(3.,1.))/vec2(6.,5.),sf=abs(fract(sl)-.5);float joint=max(smoothstep(.486,.495,sf.x),smoothstep(.483,.494,sf.y));
  diffuseColor.rgb=vec3(.19,.19,.195)*mix(.74,1.12,h21(floor(sl)))*(.55+.6*big+.2*grain);gDetail=gDetail*.6+grain*.25-joint*1.1;diffuseColor.rgb*=1.-joint*.6;
  float cr=abs(fbm2(vW.xz*.45+fbm2(vW.xz*1.2)*1.7)-.47);float ck=smoothstep(.010,.0,cr);diffuseColor.rgb*=1.-.65*ck;gDetail-=ck*.45*smoothstep(26.,6.,distance(cameraPosition,vW));
  // Chenilles : deux passages, l'un droit, l'autre en courbe.
  float c1=vW.x-9.2+sin(vW.z*.09)*1.4,c2=vW.x+7.4+sin(vW.z*.07+2.)*3.2;float tr=0.;for(int i=0;i<2;i++){float c=i==0?c1:c2;float band=smoothstep(.36,.28,abs(abs(c)-1.05));
    tr=max(tr,band*(.45+.55*step(.35,fract(vW.z*3.+step(0.,c)*.5))));}tr*=step(vW.z,-3.2)*smoothstep(.2,.5,fbm2(vW.xz*.6+4.));
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.075,.06,.045)*(.6+.7*grain),tr*.8);gDetail-=tr*.35;float mud=smoothstep(.56,.7,fbm2(vW.xz*.24+19.));
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.09,.072,.052)*(.6+.8*grain),mud*.7);
  float worn=smoothstep(.28,.55,fbm2(vW.xz*2.3));vec2 e=vW.xz-vec2(0.,-15.);float r=length(e),a=atan(e.x,-e.y);
    float crown=step(abs(r-5.4),.13)+step(abs(r-5.9),.05)+step(r,4.3)*step(2.2+1.9*abs(fract(a*1.1141)-.5)*2.,r)*step(1.7,r);
  float lines=step(abs(abs(vW.x)-13.4),.12)*step(vW.z,-3.6)+step(abs(vW.z+4.1),.12)*step(abs(vW.x),13.5)+step(abs(vW.z+4.8),.4)*step(.5,fract((vW.x+vW.z)*.9))*step(abs(vW.x),13.5);
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.46,.44,.40)*(.5+.5*grain),clamp(crown,0.,1.)*worn*.75);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.60,.34,.03)*(.5+.5*grain),clamp(lines,0.,1.)*worn*.85);
  ballast=step(abs(vW.z),1.7)*step(abs(vW.x),16.5);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.15,.14,.13)*(.35+1.2*n2(vW.xz*17.)),ballast);gDetail+=ballast*n2(vW.xz*17.)*1.6;`;

export default class IronFortress extends Place {
  constructor(ctx) {
    super('M013', ctx); const R = this.random, k = new Kit(), s = new Kit(), q = this.quality;
    this.sky = {
      hours: [[1, { sun: [0.25, 0.34, -1], sunColor: [1.05, 1.1, 1.3], zenith: [0.018, 0.022, 0.036], horizon: [0.17, 0.13, 0.11], night: 0.8 }], [10, {
        sun: [-0.2, 0.12, -1], sunColor: [2.3, 1.1, 0.55], zenith: [0.05, 0.06, 0.09], horizon: [0.42, 0.24, 0.15], night: 0.2 }]],
      light: 0.95, fill: 0.45, fillColor: [1, 0.78, 0.55], ambient: 0.7, env: 0.85, fog: 0.8, fogTop: 20, fogColor: [0.17, 0.105, 0.055], fogMix: 0.4, clouds: {
        cover: 0.3, low: 0.35 }, city: 0.8, cityColor: [0.42, 0.21, 0.06], genesis: 0, moon: false, rays: 0.6, shadow: 30, floor: [0.05, 0.035, 0.02],
      look: { shadow: [0.95, 0.99, 1.07], light: [1.06, 1.0, 0.92], sat: 1.08, exposure: 1.15 }
    };
    this.view = { shop: { pos: [-5.4, 3.3, 5.0], look: [2.4, 3.2, -18] } };
    const M = this.M = stock({
      concrete: 0x6d6e70, blocks: 0x5a5c60, plate: 0x565c62, armor: ['plate', 0x43494a], silver: ['plate', 0x8b9196], steel: true, dark: true, rust: true, rubber: true, wood: 0x4b3a2a,
        planks: true, hazard: true, grate: true, cloth: 0x5c5a48, olive: ['paint', 0x3a4032], red: ['paint', 0x7a1b16], yellow: ['paint', 0xa8700e], glass: true, burnt: true
    }); M.rail = M.steel; M.top = M.plate; M.body = M.olive;
    const g = this.g = { sodium: glow(0xff9a2e, 6), window: glow(0xffa347, 1.8), red: glow(0xff2412, 5), white: glow(0xfff1dc, 5) };

    this.floor(SURFACE, { puddles: 1 }); this.rails(k, M, { sleeper: 0.7 });
    this.rampart(k, s, M, g, R); this.walls(k, s, M, g, R); this.yard(k, s, M, g, R); this.keep(k, s, M, g, R); this.stories(k, s, M, g, R); this.build(k); this.build(s); this.weeds();
      this.guns(M); this.flags(M);

    // --- Lampes au sodium, projecteurs, braseros, vapeur --------------------------------------------------
    this.lamps = MASTS.map(([x, z]) => this.point(0xff9430, 300, 30, x - Math.sign(x) * 1.2, 8.4, z)); this.gate = this.point(0xffa040, 620, 40, 0, 7, -52);
      this.muzzle = this.point(0xffc890, 0, 60, 0, 8, -34);
    const cones = MASTS.map(([x, z]) => ({ from: [x - Math.sign(x) * 1.4, 9, z], to: [x - Math.sign(x) * 5, 0, z + 1.5], r0: 0.3, r: 5, color: 0xff9a38, power: 2 })); for (let i = 0;
      i < 4; i++) cones.push({ from: [0, 30, -80], to: [0, 90, -120], r0: 0.8, r: 9, color: 0xffe2b8, power: 5 }); for (const x of [-9, 9]) cones.push({
      from: [x * 1.5, 11, -58], to: [x * 0.7, 0, -26], r0: 0.6, r: 5, color: 0xffb060, power: 3 }); this.beams = this.add(shafts(cones));
    this.fire = this.add(flames([[-14.2, 0.9, -8.6, 0.8, 1.2], [14.6, 0.9, -11.2, 0.8, 1.1], [-8.6, 0.2, -36, 1.6, 2.2]])); this.brazier = this.point(0xff7a24, 60, 13, -14.2, 1.8, -8.6);
    this.add(plumes([{ x: -8.6, y: 1.6, z: -36, r: 0.7, h: 12, n: 12, dx: 5, lit: 0xff6a20, power: 0.5, dark: 0x100d0c, speed: 0.08, grow: 5 }, {
      x: 24, y: 13, z: -50, r: 2, h: 22, n: 12, dx: 12, lit: 0xff8a30, power: 0.15, dark: 0x241d18, speed: 0.04, grow: 4 }, {
      x: -26, y: 15, z: -62, r: 2.4, h: 26, n: 12, dx: 14, lit: 0xff8a30, power: 0.15, dark: 0x241d18, speed: 0.035, grow: 4 }, ...[-19.4, 19.4].map(x => ({
      x, y: 0.2, z: -26, r: 0.6, h: 4, n: 7, dark: 0x4a4038, speed: 0.16, grow: 3.5 }))], { opacity: 0.45 }));
    this.add(motes({ count: q ? 220 : 110, at: [0, 5, -18], box: [44, 10, 44], size: 0.04, color: [1, 0.55, 0.2], power: 1.6, vel: [0.5, 0.15, 0.2], twinkle: 0.6 }));
      this.smoke = this.add(plumes(BATTERIES.map(b => ({ x: b.x, y: 9, z: b.z + 5, r: 1.3, h: 6, n: 7, dx: 5, lit: 0xffb070, power: 0.4, dark: 0x3a342e, speed: 0.3, grow: 4 })), {
      opacity: 0 }));

    this.ticks.push((t, calm, dt, game, site) => {
      const day = game?.day ?? 1; this.lamps.forEach((l, i) => { const dying = day >= 6 && i === 2;
        l.intensity = l.base * (dying && !calm ? 0.45 + 0.55 * Math.sign(Math.sin(t * 17) + Math.sin(t * 7.1) + 0.6) : 0.97 + 0.03 * Math.sin(t * 40 + i)); this.beams.set(i, l.intensity / 150);
        });
      for (let i = 0; i < 4; i++) { const a = t * (calm ? 0.05 : 0.16) * (i % 2 ? 1 : -1) + i * 1.7, x = [-8, 8, -30, 30][i], z = [-74, -74, -58, -58][i], y = i < 2 ? 38 : 16;
        this.beams.aim(MASTS.length + i, [x, y, z], [x + Math.sin(a) * 55, y + 62, z - 12 + Math.cos(a) * 24]);
        } this.brazier.intensity = 60 * (0.8 + 0.2 * Math.sin(t * 11) * Math.sin(t * 7.3));
      let kick = 0; this.batteries.forEach((o, i) => this.aimGun(o, site?.batteries?.[i], BATTERIES[i], t, dt, game, i)); for (const o of this.batteries) if (o.shot > kick) {
        kick = o.shot; this.muzzle.position.set(o.g.position.x, 9, o.g.position.z + 4); } this.muzzle.intensity = kick * 2600; this.puff = Math.max(kick, (this.puff ?? 0) - dt * 0.4);
        this.smoke.material.uniforms.uO.value = this.puff * 0.6; this.smoke.visible = this.puff > 0.02;
    });
  }

  // Le rempart de la voie haute, derrière la pilote : casemates, parapet, monte-charges.
  rampart(k, s, M, g, R) {
    k.box(M.grate, 27.4, 0.06, 3, 0, 4.45, 5.8, 0, 0, 0, 0); for (const z of [4.35, 7.3]) k.box(M.yellow, 27.6, 0.26, 0.14, 0, 4.36, z, 0, 0, 0, 0.03); for (let x = -13; x <= 13.1;
      x += 1.86) k.box(M.dark, 0.12, 0.2, 3, x, 4.3, 5.8, 0, 0, 0, 0); k.box(M.blocks, 46, 9, 1.4, 0, 4.5, 11.4, 0, 0, 0, 0.1); k.box(M.concrete, 46, 4.3, 3.6, 0, 2.15, 9.2, 0, 0, 0, 0.1);
    for (const x of [-12.8, -6.4, 0, 6.4, 12.8]) { k.box(M.concrete, 0.8, 4.2, 0.9, x, 2.1, 7.4, 0, 0, 0, 0.08); beam(k, M.rust, [x, 2.9, 7.2], [x, 4.2, 4.8], 0.16, 0.2);
      s.box(g.sodium, 0.6, 0.1, 0.16, x, 3.9, 6.9, 0, 0, 0, 0); } for (let i = 0; i < 15; i++) k.box(M.concrete, 1.9, 1.1, 1, -21 + i * 3, 9.5, 11.4, 0, 0, 0, 0.09);
      for (const x of [-9.6, -3.2, 3.2, 9.6]) { k.box(M.dark, 2.6, 2.6, 0.2, x, 1.6, 7.36, 0, 0, 0, 0.04); s.box(g.window, 1.4, 0.22, 0.05, x, 2.3, 7.24, 0, 0, 0, 0); }
    for (const x of [-10.5, 10.5]) { for (const e of [-1.3, 1.3]) { bar(s, M.steel, [x + e, 0, 7.1], [x + e, 7.4, 7.1], 0.06, 8);
      } k.box(M.dark, 2.9, 0.3, 0.4, x, 7.5, 7.1, 0, 0, 0, 0.05); s.box(g.red, 0.2, 0.16, 0.16, x, 7.76, 7.1, 0, 0, 0, 0);
      } for (const e of [-1, 1]) railing(s, M.yellow, [[e * 13.6, 4.5, 4.4], [e * 13.6, 4.5, 7.2]]);
  }

  // Courtine : talus de béton, créneaux d'acier, contreforts, baraquements encastrés, mâts d'éclairage.
  walls(k, s, M, g, R) {
    for (const e of [-1, 1]) {
      const x = e * 22; k.box(M.blocks, 2, 10, 60, x + e * 0.6, 5, -22, 0, 0, e * -0.06, 0.1); k.box(M.concrete, 3, 2, 60, x, 1, -22, 0, 0, e * 0.35, 0.1);
        k.box(M.armor, 2.6, 0.5, 60, x + e * 0.4, 10.2, -22, 0, 0, 0, 0.08); for (let i = 0; i < 17; i++) { k.box(M.concrete, 1.4, 1.3, 2, x + e * 0.5, 11, 6 - i * 3.5, 0, 0, 0, 0.12);
        if (i % 2) k.box(M.armor, 0.2, 1, 0.5, x - e * 0.3, 11, 6 - i * 3.5, 0, 0, 0, 0.03); }
      for (let i = 0; i < 7; i++) { const z = 3 - i * 8; k.box(M.concrete, 2.4, 10.4, 1.6, x - e * 0.5, 5.2, z, 0, 0, e * -0.1, 0.16);
        k.box(M.armor, 0.4, 5, 1.7, x - e * 1.6, 2.6, z, 0, 0, e * -0.1, 0.06); for (const y of [1, 2.6, 4.2]) k.rod(M.steel, 0.1, 0.12, x - e * 1.86, y, z + 0.5, 0, 0, Math.PI / 2, 0.1, 8); }
      // Baraquements : portes d'acier, meurtrières chaudes, conduits.
      for (let i = 0; i < 6; i++) { const z = -1 - i * 8; k.box(M.armor, 0.7, 3.2, 2.2, x - e * 1, 1.7, z, 0, 0, 0, 0.08);
        k.box(M.dark, 0.8, 2.6, 1.5, x - e * 1.05, 1.4, z, 0, 0, 0, 0.05); s.box(i % 3 === 1 ? g.red : g.sodium, 0.14, 0.12, 0.7, x - e * 1.5, 3.1, z, 0, 0, 0, 0);
        for (const d of [-2.4, 2.4]) { k.box(M.dark, 0.5, 0.7, 1.7, x - e * 0.7, 5.6, z + d, 0, 0, 0, 0.05);
        if ((i * 3 + d) % 4 > 0.5) s.box(g.window, 0.1, 0.26, 1.3, x - e * 0.98, 5.6, z + d, 0, 0, 0, 0); } }
      pipe(k, M.rust, [[x - e * 1.4, 7.4, 6], [x - e * 1.4, 7.4, -50]], 0.22, { flange: 4 }); pipe(k, M.silver, [[x - e * 1.3, 8.1, 6], [x - e * 1.3, 8.1, -50]], 0.13, { flange: 4 });
        for (let i = 0; i < 9; i++) cable(s, M.rubber, [x - e * 1.5, 7, 4 - i * 6], [x - e * 1.5, 7, -2 - i * 6], 0.5 + R() * 0.4, 0.035);
      // Barbelés en spirale sur la crête.
      const coil = []; for (let i = 0; i <= 260; i++) coil.push([x + e * 0.4 + Math.cos(i * 0.8) * 0.45, 12.1 + Math.sin(i * 0.8) * 0.45, 7 - i * 0.222]);
        s.add(new T.TubeGeometry(new T.CatmullRomCurve3(coil.map(p => new T.Vector3(...p))), 700, 0.018, 3), M.steel);
    }
    for (const [x, z] of MASTS) { const e = Math.sign(x); k.box(M.concrete, 1, 0.9, 1, x, 0.45, z, 0, 0, 0, 0.08); truss(k, M.dark, [x, 0.8, z], [x, 9.6, z], 0.42, {
      r: 0.035, step: 0.9 }); k.box(M.dark, 2.3, 0.16, 0.3, x - e * 0.8, 9.6, z, 0, 0, 0, 0.03); for (const d of [0.4, 1.4]) {
      k.box(M.dark, 0.7, 0.4, 0.6, x - e * d, 9.4, z, 0, 0, e * 0.35, 0.08); s.box(g.sodium, 0.54, 0.06, 0.46, x - e * d - e * 0.06, 9.19, z, 0, 0, e * 0.35, 0);
      } } this.add(halos(MASTS.map(([x, z]) => ({ x: x - Math.sign(x), y: 9.1, z, size: 2.6, color: 0xff9430, power: 1.7 }))));
    // Mirador qui se couche quand la place cède.
    for (const [x, z, fall] of [[-17.2, -39, 0], [17.2, -39, 1]]) { const t = new T.Group(), b = new Kit();
      for (const [a, c] of [[-1.3, -1.3], [1.3, -1.3], [1.3, 1.3], [-1.3, 1.3]]) beam(b, M.rust, [a * 1.35, 0, c * 1.35], [a, 9, c], 0.18);
      for (const y of [2, 4.6, 7.2]) for (const [a, c] of [[0, 1.5], [0, -1.5]]) b.box(M.rust, 3, 0.12, 0.1, a, y, c, 0, 0, 0, 0); b.box(M.armor, 3.6, 0.24, 3.6, 0, 9.1, 0, 0, 0, 0, 0.05);
      b.box(M.armor, 3.5, 1.3, 0.16, 0, 9.8, 1.7, 0, 0, 0, 0.04); b.box(M.armor, 3.5, 1.3, 0.16, 0, 9.8, -1.7, 0, 0, 0, 0.04);
      for (const e of [-1, 1]) b.box(M.armor, 0.16, 1.3, 3.5, e * 1.7, 9.8, 0, 0, 0, 0, 0.04);
      for (const [a, c] of [[-1.6, -1.6], [1.6, -1.6], [1.6, 1.6], [-1.6, 1.6]]) b.box(M.dark, 0.14, 1.5, 0.14, a, 11.1, c, 0, 0, 0, 0);
      b.add(new T.ConeGeometry(3.1, 1.3, 4), M.armor, 0, 12.4, 0, 0, Math.PI / 4, 0); b.box(g.sodium, 0.7, 0.4, 0.2, 0, 10.9, 1.8, 0, 0, 0, 0); ladder(b, M.steel, 0, 0, 9, 1.75);
      this.build(b, t); t.position.set(x, 0, z); this.add(t); if (fall) this.stage(t, { crack: 4, fall: 8, run: (n, v) => { n.rotation.z = -v * 1.35; n.rotation.x = v * 0.2;
      n.position.y = v * 0.6; } }); }
  }

  // La cour : casemates hexagonales, hérissons, blindé éventré, caisses, sacs, tranchées de câbles.
  yard(k, s, M, g, R) {
    const o = this.map.obstacles; for (const b of o.slice(0, 2)) { k.rod(M.concrete, 1.75, 1.5, b.x, 0.75, b.z, 0, 0.3, 0, 1.55, 6);
      k.rod(M.dark, 1.4, 0.36, b.x, 1.6, b.z, 0, 0.3, 0, 1.4, 6); k.rod(M.concrete, 1.8, 0.5, b.x, 2, b.z, 0, 0.3, 0, 1.3, 6); k.rod(M.armor, 0.6, 0.3, b.x, 2.35, b.z, 0, 0, 0, 0.5, 14);
      s.box(g.red, 0.7, 0.07, 0.05, b.x, 1.6, b.z + 1.32, 0, 0, 0, 0); sandbags(k, M.cloth, b.x, b.z + 2.1, 0, 5, 3, R); }
    const hedge = (x, z, a) => { for (const [rx, ry, rz] of [[0.95, a, 0], [-0.6, a + 0.6, 0.95], [-0.6, a - 0.6, -0.95]]) {
      k.box(M.rust, 0.16, 2.6, 0.16, x, 0.85, z, rx, ry, rz, 0.02); k.box(M.rust, 0.3, 2.6, 0.04, x, 0.85, z, rx, ry, rz, 0); } }; for (const b of o.slice(2)) { hedge(b.x, b.z, 0.4);
      hedge(b.x + 0.7, b.z + 0.4, 1.7); } for (const [x, z] of [[-9.6, -31], [9.4, -33], [-14.6, -14.6], [15.4, -27]]) hedge(x, z, R() * 3);
    // Blindé hors d'usage contre le mur ouest : caisse inclinée, tourelle ouverte, chenille déroulée.
    { const X = -17.2, Z = -15.4, ry = 0.24, c = Math.cos(ry), d = Math.sin(ry), at = (m, w, h, l, x, y, z, b = 0.08, rx = 0, rz = 0) => k.box(m, w, h, l, X + c * x + d * z, y,
      Z - d * x + c * z, rx, ry, rz, b); at(M.olive, 2.5, 0.9, 5.4, 0, 1.05, 0, 0.14); at(M.olive, 2.5, 0.12, 1.7, 0, 1.2, 3, 0.03, 0.6); at(M.armor, 3.4, 0.14, 5.7, 0, 1.36, 0, 0.04);
      at(M.olive, 1.9, 0.7, 2.3, 0, 1.85, -0.3, 0.2, 0, 0.05); at(M.dark, 0.7, 0.1, 0.7, 0.3, 2.28, -0.5, 0.05, 0.9);
      k.rod(M.dark, 0.1, 3, X + d * 2.2, 2.1, Z + c * 2.2, Math.PI / 2 - 0.12, ry, 0, 0.085, 12); for (const e of [-1.38, 1.38]) for (let i = 0; i < 6; i++) { const z = -2.1 + i * 0.84;
      k.rod(M.dark, 0.4, 0.32, X + c * e + d * z, 0.44, Z - d * e + c * z, 0, ry, Math.PI / 2, 0.4, 16);
      k.rod(M.rust, 0.16, 0.38, X + c * e + d * z, 0.44, Z - d * e + c * z, 0, ry, Math.PI / 2, 0.16, 8); } for (const e of [-1.38, 1.38]) { at(M.rubber, 0.44, 0.07, 5.2, e, 0.88, 0, 0.02);
      at(M.rubber, 0.44, 0.07, 4.6, e, 0.05, 0, 0.02); } for (let i = 0; i < 14; i++) at(M.rubber, 0.44, 0.06, 0.24, 1.5 + i * 0.05, 0.05, 2.9 + i * 0.29, 0.01);
      at(M.burnt, 1.4, 0.05, 1.4, 0.2, 1.46, -2, 0.02); }
    // Caisses d'obus, râteliers, fûts.
    for (const [x, z, n, ry] of [[15.4, -8.2, 4, 0.2], [-14.8, -24.4, 3, -0.2], [16.4, -20.4, 5, 0.5]]) for (let i = 0; i < n; i++) {
      const X = x + (i % 2) * 1.5, y = 0.42 + (i / 2 | 0) * 0.8, z2 = z + (i % 3) * 0.12; k.box(M.olive, 1.4, 0.72, 0.9, X, y, z2, 0, ry + (R() - 0.5) * 0.2, 0, 0.04);
      k.box(M.dark, 1.44, 0.06, 0.94, X, y + 0.2, z2, 0, ry, 0, 0); } for (let i = 0; i < 9; i++) { const x = 14.2 + (i % 5) * 0.34, y = 0.17 + (i > 4 ? 0.3 : 0);
      k.rod(M.yellow, 0.15, 0.9, x + (i > 4 ? 0.17 : 0), y, -6.2, Math.PI / 2, 0, 0, 0.15, 12);
      k.add(new T.ConeGeometry(0.15, 0.36, 12), M.silver, x + (i > 4 ? 0.17 : 0), y, -5.57, Math.PI / 2); }
    for (const [x, z] of [[-14.2, -8.6], [14.6, -11.2]]) { barrel(k, M.burnt, M.rust, x, 0.44, z, 0); for (let i = 0; i < 5;
      i++) s.box(M.wood, 0.07, 0.6, 0.07, x + (R() - 0.5) * 0.25, 0.95, z + (R() - 0.5) * 0.25, (R() - 0.5) * 0.7, 0, (R() - 0.5) * 0.7, 0); } sandbags(k, M.cloth, -6.8, -6.2, 0.1, 6, 3, R);
      sandbags(k, M.cloth, 7, -6, -0.1, 6, 3, R); for (const [x, z, ry] of [[-17.4, -30, 0.3], [17.6, -31, -0.4], [-6.8, -33.6, 0.9], [6.2, -35.4, -0.7]]) barrier(k, M.concrete, x, z, ry);
    for (let i = 0; i < 7; i++) hose(s, M.rubber, [BATTERIES[i % 2].tx + R(), -28.4], [BATTERIES[i % 2].x + (R() - 0.5) * 3, -30.4], 0.05, R, 0.7);
      this.scatter(rock(0.17, 3), M.concrete, 340, (n, r) => { n.position.set((r() - 0.5) * 38, 0.02, -3 - r() * 44); const v = 0.2 + r() ** 5 * 3.2; n.scale.set(v * (0.6 + r()), v * 0.6, v);
      n.rotation.set(r() * 6, r() * 6, r() * 6); }); this.scatter(new T.CylinderGeometry(0.03, 0.034, 0.17, 7), M.yellow, 220, (n, r) => { const e = r() < 0.5 ? -1 : 1;
      n.position.set(e * (5 + r() * 9), 0.035, -4.5 - r() * r() * 14); n.rotation.set(Math.PI / 2, 0, r() * 6); }, { cast: false });
  }

  // Le donjon : brèche dans la porte, bastions, et la tour couronnée qui domine tout.
  keep(k, s, M, g, R) {
    for (const e of [-1, 1]) { k.box(M.blocks, 9, 13, 5, e * 19, 6.5, -54, 0, 0, 0, 0.2); k.box(M.armor, 9.6, 0.8, 5.6, e * 19, 13.2, -54, 0, 0, 0, 0.1);
      k.rod(M.blocks, 3.4, 15, e * 12.6, 7.5, -53.4, 0, 0, 0, 2.9, 10); k.rod(M.armor, 3.3, 1.2, e * 12.6, 15.4, -53.4, 0, 0, 0, 3.5, 10); for (let i = 0; i < 8; i++) { const a = i * 0.785;
      k.box(M.concrete, 0.9, 1.1, 0.6, e * 12.6 + Math.sin(a) * 3.1, 16.4, -53.4 + Math.cos(a) * 3.1, 0, a, 0, 0.08);
      } for (const y of [5, 9]) s.box(g.window, 0.24, 1.3, 0.1, e * 12.6 - e * 0.2, y, -50.18, 0, 0, 0, 0);
      const leaf = new Kit(); k.box(M.armor, 5.6, 10, 0.6, e * 8.4, 4.6, -51 + e * 1.6, e > 0 ? 0.16 : 0, e * 0.9, e * -0.12, 0.1);
        for (const y of [2, 5, 8]) k.box(M.rust, 5.7, 0.34, 0.8, e * 8.4, y, -51 + e * 1.6, e > 0 ? 0.16 : 0, e * 0.9, e * -0.12, 0.05);
        } k.box(M.armor, 24, 1.6, 2.4, 0, 14.6, -54, 0, 0, 0.02, 0.16); for (let i = 0; i < 12; i++) k.box(M.rust, 0.24, 1.8, 0.3, -11 + i * 2, 13.2, -53.2, 0.1, 0, (R() - 0.5) * 0.3, 0.02);
    // Tour de commandement : fût nervuré, passerelles, couronne de fer dont chaque pointe est une antenne.
    const X = 0, Z = -84, H = 40, prof = [[13, 0], [11.5, 3], [8.6, 5], [7.4, 18], [6.6, 30], [8.8, 33], [9.4, 36], [8.2, 37], [7.8, H]].map(([a, b]) => new T.Vector2(a, b));
      k.add(new T.LatheGeometry(prof, 12), M.armor, X, 0, Z); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6 + 0.26;
      beam(k, M.rust, [X + Math.sin(a) * 9.2, 4, Z + Math.cos(a) * 9.2], [X + Math.sin(a) * 6.9, 31, Z + Math.cos(a) * 6.9], 0.7, 0.9, 0.08); for (let j = 0; j < 6; j++) if (R() < 0.62) {
      const y = 8 + j * 3.9, r = 7.95 - y * 0.036, b = a + 0.26; s.box(g.window, 1.1, 0.5, 0.14, X + Math.sin(b) * r, y, Z + Math.cos(b) * r, 0, b, 0, 0);
      } const c = a + 0.26, tall = i % 2 ? 7 : 11; k.add(new T.ConeGeometry(1, tall, 4), M.armor, X + Math.sin(c) * 8, H + tall / 2 - 0.6, Z + Math.cos(c) * 8, 0, c, 0);
      s.add(new T.SphereGeometry(0.28, 8, 6), g.red, X + Math.sin(c) * 8, H + tall - 0.4, Z + Math.cos(c) * 8);
      s.box(g.sodium, 3, 0.24, 0.2, X + Math.sin(c) * 9.35, 34.6, Z + Math.cos(c) * 9.35, 0, c, 0, 0); } for (const y of [12, 22]) {
      k.add(new T.TorusGeometry(8.4 - y * 0.03, 0.5, 6, 12), M.dark, X, y, Z, Math.PI / 2, 0, 0.26); }
    const seal = this.add(sign(9, 9, (x, w, h) => { x.clearRect(0, 0, w, h); x.fillStyle = '#ff9a3a'; x.strokeStyle = '#ff9a3a'; x.lineWidth = w * 0.035; x.beginPath();
      x.arc(w / 2, h / 2, w * 0.44, 0, 7); x.stroke(); x.beginPath(); x.moveTo(w * 0.2, h * 0.66); x.lineTo(w * 0.2, h * 0.3); x.lineTo(w * 0.35, h * 0.48); x.lineTo(w * 0.5, h * 0.2);
      x.lineTo(w * 0.65, h * 0.48); x.lineTo(w * 0.8, h * 0.3); x.lineTo(w * 0.8, h * 0.66); x.closePath(); x.fill(); x.fillRect(w * 0.2, h * 0.7, w * 0.6, h * 0.07); }, {
      power: 1.6, additive: true, light: '#ff9a3a' })); seal.position.set(0, 26, Z + 8.4); seal.userData.light.power = 300; seal.userData.light.radius = 30;
    // Usines d'armes et cheminées à l'horizon.
    for (const [x, z, w, h] of [[-46, -84, 26, 13], [48, -90, 30, 16], [-70, -110, 34, 20], [76, -112, 30, 18]]) { k.box(M.blocks, w, h, 18, x, h / 2, z, 0, 0, 0, 0); for (let i = 0;
      i < 5; i++) k.box(M.armor, w / 5 - 0.4, 3, 18, x - w / 2 + (i + 0.5) * w / 5, h + 0.6, z, 0, 0, 0.5, 0); for (let i = 0; i < 8;
      i++) if (R() < 0.7) s.box(g.window, 1.6, 1.1, 0.2, x - w / 2 + (i + 0.6) * w / 8, h * 0.6, z + 9.1, 0, 0, 0, 0);
      k.rod(M.blocks, 2, h + 18, x + w * 0.3, (h + 18) / 2, z - 4, 0, 0, 0, 1.4, 14); s.add(new T.SphereGeometry(0.4, 8, 6), g.red, x + w * 0.3, h + 18.4, z - 4); }
    const list = []; for (let i = 0; i < 64; i++) list.push([(R() - 0.5) * 18, 0, -44.5 - R() * 14, 0.95 + R() * 0.2]);
      this.add(crowd(list.filter(p => Math.hypot(p[0], p[2] + 47) > 4.6), { color: 0x090706, rim: [0.75, 0.36, 0.1] }));
  }

  // La vie de garnison, arrêtée en plein tour de garde.
  stories(k, s, M, g, R) {
    const back = '#17140f'; this.plaque(-20.1, 5.4, -9, Math.PI / 2, 5.4, 1.5, 'LA FRATERNITÉ VEILLE', 'en trois équipes de huit heures', '#ffb04a', { back, power: 0.9 });
      this.plaque(20.1, 5.4, -9, -Math.PI / 2, 5.4, 1.5, 'OBÉIR, C’EST SURVIVRE', 'dessous, à la craie : « on a obéi »', '#ffb04a', { back, power: 0.9 });
      this.plaque(-20.1, 5, -25, Math.PI / 2, 4, 1.2, 'CANTINE', 'mardi : comme lundi', '#e9e2d4', { back });
      this.plaque(20.1, 5, -25, -Math.PI / 2, 4, 1.2, 'ARMURERIE 3', 'signer avant, pas après', '#e9e2d4', { back });
      this.plaque(0, 13.2, -52.4, 0, 9, 1.5, 'PORTE DE FER', 'JAMAIS FRANCHIE', '#ffb04a', { back, power: 1, size: 512 });
    // Table de cartes sous un filet, partie en cours, gamelles.
    k.box(M.wood, 1.9, 0.08, 1.1, 17, 0.76, -14.4, 0, 0.3, 0, 0.02); for (const e of [-0.8, 0.8]) k.box(M.wood, 0.08, 0.74, 0.9, 17 + e, 0.37, -14.4 - e * 0.3, 0, 0.3, 0, 0);
      for (let i = 0; i < 14; i++) s.box(M.silver, 0.09, 0.004, 0.13, 16.6 + R() * 0.9, 0.806 + i * 0.001, -14.7 + R() * 0.6, 0, R() * 6, 0, 0);
      for (const [x, z, f] of [[15.9, -13.8, 0], [18, -15.2, 1], [16.6, -15.6, 0]]) chair(s, M, x, z, R() * 6, !!f); for (let i = 0; i < 3;
      i++) s.rod(M.steel, 0.08, 0.07, 16.4 + i * 0.5, 0.84, -14.1, 0, 0, 0, 0.09, 12);
    for (const [x, z] of [[16.9, -14.4]]) { for (const [a, b] of [[-1.8, -1.6], [1.8, -1.6], [1.8, 1.6], [-1.8, 1.6]]) k.rod(M.wood, 0.05, 2.9, x + a, 1.45, z + b);
      const net = new T.PlaneGeometry(4.4, 4, 12, 10).rotateX(-Math.PI / 2), p = net.attributes.position; for (let i = 0; i < p.count;
      i++) p.setY(i, 2.85 - 0.35 * Math.cos(p.getX(i) * 0.7) * Math.cos(p.getZ(i) * 0.8) + R() * 0.06); net.computeVertexNormals(); const camo = this.net = pbr({
      color: 0x4a4d38, roughness: 1, side: T.DoubleSide }, { key: 'filet', scale: 2, vary: 0.9,
      color: 'vec2 nq=abs(fract(vW.xz*5.+fbm2(vW.xz*3.))-.5);if(max(nq.x,nq.y)<.40&&n2(vW.xz*2.6)<.56)discard;' }); k.add(net, camo, x, 0, z); }
    for (const e of [-1, 1]) { k.rod(M.dark, 0.06, 5, e * 18.8, 2.5, -3.4); for (const a of [-0.7, 0.7]) k.add(new T.CylinderGeometry(0.34, 0.1, 0.5, 14, 1, true), M.silver,
      e * 18.8 + a * 0.4, 4.9, -3.4 + a * 0.5, 1.2, a, 0); }
  }

  // Herbes sèches : elles poussent où personne ne marche, au pied des murs et dans les joints.
  weeds() {
    const m = windy(pbr({ color: 0x6b5a34, roughness: 1, side: T.DoubleSide }, { scale: 6, vary: 0.7, key: 'herbe' }), 0.35), k = new Kit(); for (let i = 0; i < 8; i++) {
      const b = new T.ConeGeometry(0.013, 0.5, 3, 1); b.translate(0, 0.24, 0); k.add(b, m, Math.cos(i) * 0.05, 0, Math.sin(i) * 0.05, Math.cos(i * 2.3) * 0.5, 0, Math.sin(i * 1.7) * 0.5); }
    this.scatter(k.build().children[0].geometry, m, this.quality ? 700 : 300, (o, r) => { const e = r() < 0.5 ? -1 : 1, wall = r() < 0.7;
      o.position.set(wall ? e * (18.4 + r() * r() * 1.4 - 0.4) : Math.round((r() - 0.5) * 6) * 6 - 3 + (r() - 0.5) * 0.12, 0, 3 - r() * 50); o.rotation.y = r() * 6;
      o.scale.setScalar((wall ? 0.7 : 0.35) + r() * 0.8); }, { cast: false });
  }

  // Une batterie : socle, tourelle blindée biseautée, deux tubes de neuf mètres, chargeur, feux d'état.
  guns(M) {
    this.batteries = BATTERIES.map((b, i) => {
      const g = new T.Group(), base = new Kit(), top = new T.Group(), h = new Kit(), cradle = new T.Group(), c = new Kit(), lampM = glow(0xffffff, 1); lampM.color.setRGB(...RED);
        base.rod(M.concrete, 4.2, 0.9, 0, 0.45, 0, 0, 0, 0, 3.7, 12); base.rod(M.dark, 3.2, 0.4, 0, 1.1, 0, 0, 0, 0, 3.2, 28); for (let j = 0; j < 12;
        j++) base.box(M.hazard, 0.9, 0.3, 0.3, Math.sin(j * 0.5236) * 3.75, 0.95, Math.cos(j * 0.5236) * 3.75, 0, j * 0.5236, 0, 0.03); ladder(base, M.steel, 1.6, 0, 1.4, 4);
        this.build(base, g);
      h.rod(M.armor, 2.9, 0.5, 0, 1.55, 0, 0, 0, 0, 2.7, 24); const body = new T.Shape(); body.moveTo(-3, 0); body.lineTo(-2.7, 2.2); body.lineTo(-1.2, 2.9); body.lineTo(1, 2.7);
        body.lineTo(2.6, 1.3); body.lineTo(2.9, 0); for (const e of [-1, 1]) { const x = new T.ExtrudeGeometry(body, { depth: 1.1, bevelSize: 0.12, bevelThickness: 0.12, bevelSegments: 2 });
        h.add(x, M.olive, e * 1.75 + 0.55, 1.8, 0, 0, -Math.PI / 2, 0); h.box(M.armor, 0.3, 1.3, 2.4, e * 2.5, 2.9, -0.4, 0, 0, 0, 0.06); for (let j = 0; j < 4;
        j++) h.rod(M.steel, 0.09, 0.1, e * 2.68, 2.5 + (j % 2) * 0.8, -1.2 + (j / 2 | 0) * 1.6, 0, 0, Math.PI / 2, 0.09, 8); h.box(lampM, 0.08, 0.12, 3.6, e * 2.42, 4, 0, 0, 0, 0, 0);
        } h.box(M.olive, 2.6, 2, 2.2, 0, 2.8, -2.2, 0, 0, 0, 0.14); h.box(M.dark, 1.4, 1.5, 0.2, 0, 2.7, -3.36, 0, 0, 0, 0.05); h.rod(M.armor, 0.5, 0.6, 0.8, 4.1, -2, 0, 0, 0, 0.4, 14);
        h.box(lampM, 0.5, 0.14, 0.08, 0, 3.6, -3.36, 0, 0, 0, 0); h.rod(M.dark, 0.03, 3, -1, 5.2, -2.6);
        railing(h, M.yellow, [[-2.2, 4.5, -2.8], [-2.2, 4.5, -3.2], [2.2, 4.5, -3.2], [2.2, 4.5, -2.8]], { h: 0.8 }); this.build(h, top);
      for (const e of [-0.62, 0.62]) { c.rod(M.dark, 0.36, 2.8, e, 0, 1, Math.PI / 2, 0, 0, 0.36, 18); c.rod(M.armor, 0.27, 5.4, e, 0, 4.6, Math.PI / 2, 0, 0, 0.22, 18);
        c.rod(M.dark, 0.34, 0.9, e, 0, 7.5, Math.PI / 2, 0, 0, 0.34, 18); for (let j = 0; j < 4; j++) c.box(M.dark, 0.8, 0.12, 0.09, e, 0, 7.2 + j * 0.2, 0, 0, j % 2 ? 0 : 1.57, 0);
        for (const z of [2.6, 4.2, 5.8]) c.rod(M.steel, 0.3, 0.16, e, 0, z, Math.PI / 2, 0, 0, 0.3, 18); c.rod(M.silver, 0.1, 3, e, 0.46, 1.6, Math.PI / 2, 0, 0, 0.1, 10);
        } c.box(M.armor, 1.9, 1.1, 1.5, 0, 0, -0.4, 0, 0, 0, 0.14); c.box(M.yellow, 1.5, 0.12, 0.5, 0, 0.56, 0.6, 0, 0, 0, 0.03); this.build(c, cradle); cradle.position.set(0, 3.5, 0.3);
        top.add(cradle); g.add(top); g.position.set(b.x, i === 2 ? 1.1 : 0, b.z); g.userData.chunk = true; if (i === 2) { const p = new Kit();
        p.box(M.concrete, 9, 1.2, 9, 0, -0.6, 0, 0, 0, 0, 0.14); for (const e of [-1, 1]) p.box(M.hazard, 0.3, 0.3, 9, e * 4.5, -0.05, 0, 0, 0, 0, 0.03); this.build(p, g); } this.add(g);
      const flash = this.add(halos([{ x: b.x, y: 8, z: b.z + 5, size: 7, color: 0xffd0a0, power: 0 }]));
      // Terminal : pupitre blindé, écran d'état, antenne.
      const t = new T.Group(), q = new Kit(); q.box(M.armor, 1, 1.1, 0.7, 0, 0.55, 0, 0, 0, 0, 0.08); q.box(M.dark, 1.05, 0.12, 0.8, 0, 1.14, 0.04, 0.4, 0, 0, 0.03);
        q.box(M.hazard, 1.04, 0.16, 0.74, 0, 0.14, 0, 0, 0, 0, 0.02); for (const e of [-0.56, 0.56]) q.box(M.armor, 0.1, 1.4, 0.14, e, 1.7, -0.22, 0, 0, 0, 0.03);
        q.rod(M.steel, 0.02, 1.6, 0.5, 3, -0.25); for (let j = 0; j < 8; j++) q.box(j % 3 ? lampM : M.steel, 0.09, 0.04, 0.08, -0.36 + (j % 4) * 0.24, 1.2, (j / 4 | 0) * 0.16, 0.4, 0, 0, 0);
        this.build(q, t); const face = sign(1.02, 0.7, x => { x.fillStyle = '#080605'; x.fillRect(0, 0, 999, 999); }, { power: 1.8, size: 256, light: '#ff5030' });
        face.position.set(0, 1.95, -0.14); t.add(face); const light = beacon(this, 0xffb020, 0.1); light.position.set(0.5, 3.8, -0.25); t.add(light); t.position.set(b.tx, 0, b.tz); this.add(t);
      return { g, top, cradle, lampM, flash, face, light, yaw: 0, pitch: 0.35, shot: 0, was: 0, state: null };
    });
  }
  aimGun(o, b, at, t, dt, game, i) {
    const hacked = b?.state === 'hacked', aim = b?.aim, want = aim ? Math.atan2(aim.x - at.x, aim.z - at.z) : Math.sin(t * 0.12 + i * 2) * 0.35 - at.x * 0.02,
      up = aim ? 0.95 : 0.38 + Math.sin(t * 0.17 + i) * 0.06; o.yaw += Math.atan2(Math.sin(want - o.yaw), Math.cos(want - o.yaw)) * Math.min(1, dt * 4);
      o.pitch += (up - o.pitch) * Math.min(1, dt * 6); o.top.rotation.y = o.yaw; o.cradle.rotation.x = -o.pitch;
    const f = b?.flash ?? 0; if (f > o.was + 0.2) o.shot = 1; o.was = f; o.shot = Math.max(0, o.shot - dt * 3.2); o.cradle.position.z = 0.3 - o.shot * o.shot * 0.9;
      const L = 8.2, y = o.g.position.y + 3.5 + Math.sin(o.pitch) * L, h = Math.cos(o.pitch) * L; o.flash.move(0, at.x + Math.sin(o.yaw) * h, y, at.z + Math.cos(o.yaw) * h);
      o.flash.set(0, o.shot * 14); o.flash.visible = o.shot > 0.02;
    const c = hacked ? MINT : RED, pulse = aim ? 0.35 + 0.65 * Math.sign(Math.sin(t * 13)) ** 2 * (0.5 + 0.5 * Math.sin(t * 13)) : 0.7; o.lampM.color.setRGB(...c).multiplyScalar(pulse);
      const ready = this.alive(game, 'hack' + i); o.light.visible = ready && !hacked; if (o.state !== hacked) { o.state = hacked; o.face.redraw((x, w, H) => {
      x.fillStyle = hacked ? '#03140d' : '#160504'; x.fillRect(0, 0, w, H); text(x, w, H, hacked ? 'PIRATÉE' : 'HOSTILE', { color: hacked ? '#5dffc0' : '#ff6a50', y: 0.36, tall: 0.4 });
      text(x, w, H, 'BATTERIE ' + 'ABC'[i], { color: hacked ? '#5dffc0' : '#ff6a50', y: 0.75, tall: 0.22 }); }); }
  }

  // Bannières déchirées : tissu animé par la carte graphique, emblème peint.
  flags(M) {
    const cloth = pbr({ color: 0xffffff, roughness: 1, side: T.DoubleSide }, { key: 'bannière', scale: 2, vary: 0.5,
      color: `vec2 u=vec2(vO.x/2.2+.5,vO.y/6.5+1.);if(u.y<.10+.16*n2(vec2(u.x*7.,3.))+.05*n2(vec2(u.x*23.,1.)))discard;float ho=n2(u*vec2(5.,9.)+vW.xz);if(ho>.86)discard;
        vec2 c=(u-vec2(.5,.62))*vec2(2.2,6.5);float crown=step(abs(c.x),.72)*step(-.42,c.y)*step(c.y,-.05+.55*abs(fract(c.x/.72*1.+.5)-.5)*2.)+step(abs(c.x),.72)*step(abs(c.y+.6),.07);
        diffuseColor.rgb=mix(vec3(.20,.022,.018),vec3(.62,.36,.10),clamp(crown,0.,1.)*.9)*(.6+.6*gDetail);diffuseColor.rgb*=1.-.5*step(.44,abs(u.x-.5));` });
         const old = cloth.onBeforeCompile; cloth.onBeforeCompile = c => { old(c);
         c.vertexShader = c.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\nfloat fl=-position.y/6.5;
        transformed.z+=(sin(uFl*2.1+position.y*1.3+position.x*.9)*.42+uWind.z*.5)*fl*(.45+.55*length(uWind.xy));transformed.x+=sin(uFl*1.3+position.y*.8)*.14*fl;
        `).replace('#include <common>', `#include <common>\nuniform float uFl;${/uniform vec3 uWind/.test(c.vertexShader) ? '' : 'uniform vec3 uWind;'}`); c.uniforms.uFl = G.uTime;
         c.uniforms.uWind = G.uWind; };
    const geo = new T.PlaneGeometry(2.2, 6.5, 6, 20).translate(0, -3.25, 0); for (const [x, y, z, ry] of [[-20.2, 9.9, -13, 1.571], [-20.2, 9.9, -29, 1.571], [20.2, 9.9, -13, -1.571],
      [20.2, 9.9, -29, -1.571], [-12.6, 13.6, -49.9, 0], [12.6, 13.6, -49.9, 0]]) { const m = this.mesh(geo, cloth, x, y, z, true); m.rotation.y = ry;
      const b = this.mesh(new T.CylinderGeometry(0.05, 0.05, 2.6, 8).rotateZ(Math.PI / 2), M.steel, x, y, z, true); b.rotation.y = ry; }
  }
}
const MASTS = [[-17.6, -6.5], [17.6, -6.5], [-17.8, -22], [17.8, -22]];
