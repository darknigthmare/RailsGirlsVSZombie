// Project Lazarus (M012) : hall blanc du laboratoire, trois sas, et derrière la verrière la cuve de Genesis qui bat comme un cœur.
import { touch } from './touches.js';
import { WALL, DOORS } from '../../sim/maps/M012.js';
import { Place, T, G, NOISE, FOG, Kit, seeded, stock, glow, plumes, motes, shafts, halos, crowd, sign, text, beacon, beam, bar, pipe, railing, truss, cable, hose, suitcase, desk, chair,
  gurney } from './partsB.js';

const TANK = { x: 0, z: -49, r: 7.4, y0: 1.6, y1: 21 }, TOP = 12.5, SIDE = 20.5;
// Résine blanche, joints fins, lignes guides vers les sas, traînées sombres ; les veines de Genesis gagnent depuis le mur, jour après jour.
const SURFACE = /* glsl */`
  big=fbm2(vW.xz*.12+6.);float grain=mix(.5,h21(floor(vW.xz*110.)),smoothstep(.9,.25,fwidth(vW.x*110.)));
  vec2 tl=vW.xz/2.4,tf=abs(fract(tl)-.5);float joint=max(smoothstep(.488,.496,tf.x),smoothstep(.488,.496,tf.y));
  diffuseColor.rgb=vec3(.36,.39,.415)*mix(.9,1.05,h21(floor(tl)))*(.62+.42*big+.06*grain);gDetail=.5+(gDetail-.5)*.25-joint*.35;diffuseColor.rgb*=1.-joint*.45;
  // Chariots, semelles, produits renversés.
  float scuff=smoothstep(.60,.74,fbm2(vec2(vW.x*.9,vW.z*.22)+3.));diffuseColor.rgb*=1.-.38*scuff;float spill=smoothstep(.63,.67,fbm2(vW.xz*.42+21.));
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.10,.085,.075),spill*.55);
  float worn=smoothstep(.22,.5,fbm2(vW.xz*2.8));
  // Trois lignes guides : verte, bleue, orange, une par sas.
  for(int i=0;i<3;i++){float dx=float(i-1)*10.,off=float(i-1)*.36;float zt=-8.+float(i-1)*.36;
    float run=step(abs(vW.x-dx),.12)*step(vW.z,zt)*step(-24.,vW.z)+step(abs(vW.z-zt),.12)*step(min(dx,off),vW.x)*step(vW.x,max(dx,off))+step(abs(vW.x-off),.12)*step(zt,vW.z)*step(vW.z,-3.);
    diffuseColor.rgb=mix(diffuseColor.rgb,i==0?vec3(.02,.30,.20):i==1?vec3(.03,.16,.42):vec3(.55,.20,.03),clamp(run,0.,1.)*worn*.85);}
  float hz=step(abs(vW.z+21.7),.5)*step(abs(abs(abs(vW.x)-5.)-5.),3.);diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.02),vec3(.62,.42,.03),step(.5,fract((vW.x+vW.z)*1.1))),hz*worn*.9);
  float grid=step(abs(vW.z+5.2),.22)*step(abs(vW.x),13.);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.03)+.12*step(.5,fract(vW.x*9.)),grid);gDetail-=grid*step(fract(vW.x*9.),.5);
  ballast=step(abs(vW.z),1.5)*step(abs(vW.x),13.);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.11,.115,.12)*(.7+.5*grain),ballast);
  float far=smoothstep(-15.+uRoot*9.,-25.,vW.z+(fbm2(vW.xz*.35)-.5)*9.);vec2 rp=vW.xz*vec2(.62,.34);float rt=abs(fbm2(rp+fbm2(vW.xz*.9)*.9)-.48);float root=smoothstep(.030,.012,rt)*far;
    float skin=smoothstep(.075,.02,rt)*far;
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.045,.022,.05),max(root,skin*.7));gDetail+=root*.9+skin*.3;gRoot=smoothstep(.010,.0,rt)*far*(.35+.65*pow(.5+.5*sin(uTime*1.7+vW.z*.6),3.));`;

export default class Lazarus extends Place {
  constructor(ctx) {
    super('M012', ctx); const R = this.random, k = new Kit(), s = new Kit(), q = this.quality;
    this.sky = {
      hours: [[1, { sun: [0.25, 0.75, -0.6], sunColor: [1.15, 1.2, 1.3], zenith: [0.05, 0.055, 0.065], horizon: [0.16, 0.15, 0.19], night: 0.3 }]], indoor: true, room: {
        up: [0.24, 0.27, 0.32], side: [0.10, 0.095, 0.13], close: 1 },
      light: 0.5, fill: 0.3, fillColor: [0.85, 0.92, 1], ambient: 0.45, env: 0.7, fog: 0.18, fogTop: 8, fogColor: [0.07, 0.055, 0.115], fogMix: 0.8, moon: false, genesis: 0.6,
        shadow: 24, rays: 0.3, floor: [0.2, 0.2, 0.23],
      look: { shadow: [0.99, 0.97, 1.07], light: [1.0, 1.01, 1.02], sat: 1.14, exposure: 1.08 }
    };
    this.view = { shop: { pos: [-4.6, 3.1, 5.6], look: [2, 2.6, -14] } };
    const M = this.M = stock({
      clinic: 0x8f989f, blue: ['clinic', 0x36505e], concrete: 0x757b82, plate: 0x8b949c, white: ['paint', 0x8e979f], silver: ['plate', 0xa8b0b7], steel: true, dark: true,
        rust: 0x3f4348, rubber: true, glass: true,
      hazard: true, grate: true, cloth: 0xa9b0b2, coat: ['cloth', 0x3c464e], red: ['paint', 0x8a1c1a], orange: ['paint', 0xa8501a], wood: 0x4a4d52
    }); M.rail = M.steel; M.top = M.white; M.body = M.clinic;
    const lamp = this.lamp = glow(0xeaf4ff, 4.2), screen = glow(0x69d2ff, 1.7), violet = this.violet = glow(0xa24bff, 4), alarm = this.alarm = glow(0xff2a1c, 5);
    this.beat = { value: 0 }; this.root_ = { value: 0 }; this.lampColor = lamp.color.clone();

    // --- Sol ciré et voies encastrées ------------------------------------------------------------
    this.floor(SURFACE, { dirt: 0.15, size: 140, polish: 0.85, roughness: 0.4, puddles: 0.3 }, { head: 'uniform float uRoot;float gRoot=0.;', uniforms: {
      uRoot: this.root_ }, emissive: 'totalEmissiveRadiance+=gRoot*vec3(1.5,.22,3.);' });
    this.rails(k, M, { sleeper: 0.8 });

    this.wall(k, s, M, { lamp, violet, screen }, R); this.hall(k, s, M, { lamp, screen, alarm, violet }, R); this.chamber(k, s, M, { violet, lamp }, R); this.cryo(k, s, M, violet, R);
      this.stories(k, s, M, screen, R); touch('M012', this, s);
    for (const [m, l] of s.sets) k.sets.set(m, [...(k.sets.get(m) ?? []), ...l]); this.plain = new Set([M.steel, M.dark, M.rust, M.wood, M.coat, M.orange, M.red, M.plate, M.rubber]); this.build(k); this.doors(M); this.shutters(M);

    // --- Lumières ----------------------------------------------------------------------------------
    this.white = [[-9, -9], [9, -9], [0, -16]].map(([x, z]) => this.point(0xdcebff, 70, 26, x, 8.6, z)); this.glowing = this.point(0x8a2cff, 330, 46, 0, 8.5, -37);
      this.under = this.point(0xa64bff, 80, 24, 0, 2.4, -28); this.red = this.point(0xff2416, 0, 34, 0, 7.5, -5);
    this.add(motes({ count: q ? 260 : 120, at: [0, 4, -14], box: [38, 8, 30], size: 0.03, color: [0.9, 0.92, 1], power: 0.5, vel: [0.04, -0.03, 0.05], twinkle: 0.4 }));
    this.add(motes({ count: q ? 160 : 80, at: [0, 5, -34], box: [34, 10, 18], size: 0.06, color: [0.65, 0.25, 1], power: 2, vel: [0, 0.22, 0.06], sway: 0.7, twinkle: 0.7 }));
    const cones = DOORS.map(d => ({ from: [d.x * 0.7, 5.4, WALL - 7], to: [d.x * 1.06, 0.1, WALL + 11], r0: 1.4, r: 3.6, color: 0x9a45ff, power: 2 }));
      for (const x of [-7.5, 0, 7.5]) cones.push({ from: [x * 0.6, 14, -40], to: [x * 1.5, 0, -9], r0: 2.2, r: 5, color: 0x8b3dff, power: 1 });
    this.add(shafts(cones)); this.gas = this.add(plumes(Array.from({ length: 16 }, (_, i) => ({
      x: -16.5 + (i % 8) * 4.7, y: i < 8 ? 0.2 : 8.8, z: i < 8 ? -21.5 + (i % 3) * 5 : -10 - (i % 3) * 5, r: 1.3, h: i < 8 ? 2.6 : -8, n: 5, lit: 0xcfe0f0, dark: 0x7d8790, power: 0.25,
      speed: 0.2, grow: 2.2 })), { opacity: 0 }));
    this.jets = this.add(shafts(Array.from({ length: 8 }, (_, i) => { const x = -14 + (i % 4) * 9.3, z = i < 4 ? -8 : -17; return {
      from: [x, 11.6, z], to: [x, 0.2, z], r0: 0.15, r: 2, color: 0xdcecff, power: 0 }; })));
    this.add(plumes([-15, -5, 5, 15].map((x, i) => ({ x, y: 0.15, z: -29 - (i % 2) * 3, r: 1.6, h: 2.2, n: 6, lit: 0x7a30d8, power: 0.5, dark: 0x1a1022, speed: 0.06, grow: 2.4 })), {
      opacity: 0.35 }));

    this.ticks.push((t, calm, dt, game, site) => {
      const day = game?.day ?? 1, lock = site?.lock, b = calm ? 0.4 : Math.pow(0.5 + 0.5 * Math.sin(t * 1.7), 3) + 0.45 * Math.pow(0.5 + 0.5 * Math.sin(t * 1.7 - 0.9), 6);
        this.beat.value += (b - this.beat.value) * Math.min(1, dt * 8);
      this.root_.value += (Math.min(1, (day - 1) / 8) - this.root_.value) * Math.min(1, dt); this.red_ = (this.red_ ?? 0) + ((lock ? 1 : 0) - (this.red_ ?? 0)) * Math.min(1, dt * 3);
        const v = this.red_, warn = (game?.telegraphs ?? []).some(o => o.kind === 'lockdown') ? 0.5 + 0.5 * Math.sin(t * 12) : 0, r = Math.max(v, warn * 0.8);
      lamp.color.copy(this.lampColor).multiplyScalar(1 - r * 0.86); this.white.forEach((l, i) => {
        l.intensity = l.base * (1 - r * 0.85) * (day >= 7 && i === 1 ? 0.55 + 0.45 * Math.sign(Math.sin(t * 13) + Math.sin(t * 5.3) + 0.7) : 1); });
        this.red.intensity = r * 330 * (calm ? 0.6 : 0.6 + 0.4 * Math.sin(t * 6)); alarm.color.setRGB(5 * (0.12 + r), 0.25 * (0.2 + r), 0.12);
      this.glowing.intensity = this.glowing.base * (0.75 + 0.5 * this.beat.value); this.under.intensity = this.under.base * (0.75 + 0.5 * this.beat.value);
        violet.color.setRGB(1.6, 0.35, 4).multiplyScalar(0.6 + 0.6 * this.beat.value);
      const gas = site?.gas ?? 0; this.gas.material.uniforms.uO.value = gas * 0.55; this.gas.visible = gas > 0.02; this.jets.visible = gas > 0.02; if (gas > 0.02) for (let i = 0; i < 8;
        i++) this.jets.set(i, gas * 9);
      const e = this.heart; e.scale.setScalar(1 + this.beat.value * 0.05); e.rotation.y = Math.sin(t * 0.11) * 0.5; this.arm.rotation.y = Math.sin(t * 0.23) * 1.1;
        this.arm.children[1].rotation.z = 0.5 + Math.sin(t * 0.37) * 0.35; this.fans.forEach((f, i) => { f.rotation.y = t * (1.6 + i * 0.3); });
    });
  }

  // Le mur aux trois sas : soubassement clinique, encadrements, grande verrière qui donne sur la cuve.
  wall(k, s, M, g, R) {
    const z = WALL, low = 5.6, solid = [[-SIDE, -13.4], [-6.6, -3.4], [3.4, 6.6], [13.4, SIDE]];
    for (const [a, b] of solid) { k.box(M.clinic, b - a, low, 0.9, (a + b) / 2, low / 2, z, 0, 0, 0, 0.04); k.box(M.blue, b - a, 0.7, 0.96, (a + b) / 2, 0.35, z, 0, 0, 0, 0.03);
      k.box(M.steel, b - a, 0.09, 1.02, (a + b) / 2, 1.15, z, 0, 0, 0, 0.02); s.box(g.lamp, b - a - 0.5, 0.05, 0.06, (a + b) / 2, 4.95, z + 0.5, 0, 0, 0, 0); }
    k.box(M.white, SIDE * 2, 0.9, 1.3, 0, low + 0.1, z, 0, 0, 0, 0.08); k.box(M.white, SIDE * 2, 0.8, 1.2, 0, TOP - 0.3, z, 0, 0, 0, 0.08);
      s.box(g.violet, SIDE * 2, 0.05, 0.05, 0, low + 0.62, z + 0.6, 0, 0, 0, 0);
    // Montants biseautés de la verrière ; vitres teintées, deux sont tombées.
    for (let i = 0; i <= 10; i++) { if (i === 5) continue; const x = -SIDE + i * 4.1; k.box(M.white, 0.34, TOP - low, 0.9, x, (TOP + low) / 2, z, 0, 0, 0, 0.09);
      k.box(M.dark, 0.12, TOP - low, 0.98, x, (TOP + low) / 2, z, 0, 0, 0, 0); } for (const y of [8.1, 10.2]) for (const e of [-1, 1]) k.box(M.white, SIDE - 4.1, 0.16, 0.5, e * (SIDE + 4.1) / 2, y, z, 0, 0, 0, 0.04);
    const pane = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: G,
      vertexShader: 'varying vec3 w;void main(){w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}', fragmentShader: `varying vec3 w;
      uniform float uTime;${NOISE}void main(){float drip=smoothstep(.55,.9,n2(vec2(w.x*7.,w.y*.6+uTime*.03))*n2(vec2(w.x*19.,w.y*1.4))*2.4);float fog=smoothstep(8.6,5.8,w.y+fbm2(w.xy*.6)*2.);
      float gl=smoothstep(.02,.0,abs(fract((w.x+w.y*.6)*.09)-.5)-.09);gl_FragColor=vec4(vec3(.30,.26,.42)*(fog*.30+gl*.05)+vec3(.2,.12,.3)*drip*.2,fog*.22+drip*.12+.03);}` });
    const panes = new Kit(); for (let i = 0; i < 10; i++) if (i !== 4 && i !== 5) for (const [y, h] of [[6.95, 2.1], [9.15, 1.9], [11.1, 1.7]]) { if ((i === 7 && y > 9 && y < 10) || (i === 2 && y > 11)) continue;
      panes.add(new T.PlaneGeometry(3.7, h), pane, -SIDE + 2.05 + i * 4.1, y, z + 0.1); } // un seul dessin pour toute la verrière
    for (const p of this.build(panes, new T.Group()).children) { p.renderOrder = 4; p.castShadow = p.receiveShadow = false; this.add(p); }
    DOORS.forEach((d, i) => {
      for (const e of [-1, 1]) { k.box(M.steel, 0.7, 5.2, 1.7, d.x + e * 3.05, 2.6, z, 0, 0, 0, 0.12); k.box(M.hazard, 0.36, 4.6, 1.76, d.x + e * 2.86, 2.4, z, 0, 0, 0, 0.03);
        k.rod(M.silver, 0.13, 4.4, d.x + e * 3.05, 2.6, z + 0.95, 0, 0, 0, 0.13, 12); for (const y of [0.8, 2.6, 4.4]) k.box(M.dark, 0.5, 0.2, 0.24, d.x + e * 3.05, y, z + 0.95, 0, 0, 0, 0.03);
        }
      k.box(M.steel, 6.8, 0.75, 1.8, d.x, 5.05, z, 0, 0, 0, 0.12); k.box(M.grate, 5.4, 0.04, 1.8, d.x, 0.02, z, 0, 0, 0, 0);
      this.plaque(d.x, 6.35, z + 0.72, 0, 3, 0.86, 'SAS 0' + (i + 1), ['SUJETS — SENS UNIQUE', 'GENESIS — NIVEAU 5', 'LIVRAISONS'][i], '#e8f2ff', { back: '#16202a', power: 1.3 });
    });
    // Câbles arrachés et gaines qui passent par-dessus le mur.
    for (let i = 0; i < 7; i++) { const x = -17 + i * 5.4 + R(); cable(s, M.rubber, [x, TOP - 0.7, z + 0.7], [x + 2 + R() * 2, TOP - 0.7, z + 0.7], 1 + R() * 1.8, 0.035); }
  }

  // Le hall : parois à baies d'observation, plafond technique, obstacles, mobilier.
  hall(k, s, M, g, R) {
    for (const e of [-1, 1]) {
      const x = e * (SIDE + 0.4); k.box(M.clinic, 0.8, 4.4, 34, x, 2.2, -7, 0, 0, 0, 0); k.box(M.clinic, 0.8, 4.4, 34, x, 10.4, -7, 0, 0, 0, 0);
        k.box(M.blue, 0.86, 0.7, 34, x, 0.35, -7, 0, 0, 0, 0); k.box(M.steel, 0.94, 0.09, 34, x, 1.15, -7, 0, 0, 0, 0);
      // Baies d'observation : bureaux allumés, vides, à l'étage.
      for (let i = 0; i < 6; i++) { const z = -21 + i * 5.6; k.box(M.white, 1, 3.9, 0.5, x, 6.3, z - 2.8, 0, 0, 0, 0.08);
        k.box(M.clinic, 0.2, 3.9, 5.6, x + e * 4.5, 6.3, z, 0, 0, 0, 0); k.box(M.concrete, 4.6, 0.2, 5.6, x + e * 2.2, 4.4, z, 0, 0, 0, 0);
        s.box(i === 2 ? M.dark : g.lamp, 0.4, 0.05, 3.2, x + e * 2.4, 8.1, z, 0, 0, 0, 0); k.box(M.plate, 0.6, 1.9, 1, x + e * 3.9, 5.4, z + 1.4, 0, 0, 0, 0.04);
        s.box(g.screen, 0.02, 0.5, 0.9, x + e * 3.5, 6.2, z - 0.8, 0, 0, 0, 0); k.box(M.dark, 0.5, 1, 1.8, x + e * 1.6, 5, z - 0.6, 0, 0, 0, 0.03); }
      pipe(k, M.silver, [[x - e * 0.8, 9.3, 9], [x - e * 0.8, 9.3, -23]], 0.3, { flange: 3 }); pipe(k, M.orange, [[x - e * 0.7, 10.1, 9], [x - e * 0.7, 10.1, -23]], 0.12, {
        flange: 0 }); pipe(k, M.blue, [[x - e * 0.7, 10.5, 9], [x - e * 0.7, 10.5, -23]], 0.12, { flange: 0 });
      for (let i = 0; i < 11; i++) k.box(M.dark, 0.9, 0.08, 0.12, x - e * 0.7, 9, 8 - i * 3, 0, 0, 0, 0);
    }
    k.box(M.clinic, SIDE * 2, TOP, 0.8, 0, TOP / 2, 10, 0, 0, 0, 0); k.box(M.concrete, SIDE * 2 + 2, 0.4, 36, 0, TOP + 0.3, -7, 0, 0, 0, 0);
    // Plafond : poutres, dalles lumineuses, chemins de câbles, ventilateurs.
    for (let i = 0; i < 6; i++) { const z = 6 - i * 5.6; truss(k, M.white, [-SIDE, TOP - 0.7, z], [SIDE, TOP - 0.7, z], 0.8, { r: 0.05, step: 1.6 }); }
    for (const x of [-13, -4.4, 4.4, 13]) for (let i = 0; i < 5; i++) { const z = 3.2 - i * 5.6, hang = x === 4.4 && i === 3;
      k.box(M.white, 3.4, 0.16, 1.5, x, TOP - 1.05 - (hang ? 0.7 : 0), z, hang ? 0.35 : 0, 0, hang ? 0.24 : 0, 0.04);
      s.box((i * 7 + x * 3 | 0) % 6 === 1 ? M.dark : g.lamp, 3, 0.03, 1.1, x + (hang ? 0.02 : 0), TOP - 1.15 - (hang ? 0.7 : 0), z, hang ? 0.35 : 0, 0, hang ? 0.24 : 0, 0);
      if (hang) for (const e of [-1.4, 1.4]) bar(s, M.dark, [x + e, TOP - 0.2, z], [x + e, TOP - 1.7 + e * 0.24, z], 0.015, 4); }
    for (const x of [-8.7, 8.7]) { k.box(M.grate, 0.9, 0.05, 30, x, TOP - 1.7, -8, 0, 0, 0, 0); for (let j = 0; j < 5;
      j++) k.rod(j % 2 ? M.rubber : M.blue, 0.06, 30, x - 0.32 + j * 0.16, TOP - 1.6, -8, Math.PI / 2); k.box(M.silver, 1.2, 0.9, 30, x + Math.sign(x) * 1.9, TOP - 1.3, -8, 0, 0, 0, 0.08); }
    this.fans = [-11, 11].map(x => { const f = new T.Group(), b = new Kit(); b.rod(M.dark, 0.2, 0.3, 0, 0, 0); for (let i = 0; i < 5;
      i++) b.box(M.steel, 1.5, 0.03, 0.34, Math.cos(i * 1.2566) * 0.8, 0, -Math.sin(i * 1.2566) * 0.8, 0.35, i * 1.2566, 0, 0); this.build(b, f); f.position.set(x, TOP - 1.35, -19);
      k.add(new T.TorusGeometry(1.75, 0.12, 8, 28), M.white, x, TOP - 1.35, -19, Math.PI / 2, 0, 0); return this.add(f); });
    // Bras articulé suspendu, au-dessus de la salle.
    const arm = this.arm = new T.Group(), a = new Kit(), b = new Kit(), fore = new T.Group(); a.rod(M.white, 0.35, 1.2, 0, 0.3, 0, 0, 0, 0, 0.45, 20);
      a.box(M.white, 0.4, 0.4, 3, 0, -0.4, 1.5, 0, 0, 0, 0.12); a.rod(M.orange, 0.3, 0.6, 0, -0.4, 3, 0, 0, Math.PI / 2, 0.3, 18); this.build(a, arm);
      b.box(M.white, 0.3, 2.3, 0.34, 0, -1.2, 0, 0, 0, 0, 0.1); b.rod(M.dark, 0.16, 0.4, 0, -2.5, 0);
      for (const e of [-0.14, 0.14]) b.box(M.steel, 0.06, 0.6, 0.1, e, -2.95, 0, 0, 0, e, 0.02); b.box(g.screen, 0.05, 0.05, 0.05, 0, -2.6, 0.18, 0, 0, 0, 0); this.build(b, fore);
      fore.position.set(0, -0.4, 3); arm.add(fore); arm.position.set(-1.5, TOP - 1.8, -13); this.add(arm);
    // Deux cylindres d'examen : les seuls abris de la salle.
    for (const o of this.map.obstacles) {
      k.rod(M.white, o.r, 0.8, o.x, 0.4, o.z, 0, 0, 0, o.r * 0.94, 28); k.rod(M.white, o.r * 0.94, 0.9, o.x, 4, o.z, 0, 0, 0, o.r, 28);
        k.rod(M.steel, o.r * 1.02, 0.12, o.x, 0.86, o.z, 0, 0, 0, o.r * 1.02, 28); s.rod(g.lamp, o.r * 0.9, 0.05, o.x, 3.53, o.z, 0, 0, 0, o.r * 0.9, 28);
        k.rod(M.silver, 0.5, 6, o.x, 7.4, o.z, 0, 0, 0, 0.5, 18);
      for (let i = 0; i < 6; i++) { const an = i * 1.0472 + 0.5; k.box(M.white, 0.2, 2.7, 0.16, o.x + Math.sin(an) * o.r * 0.95, 2.2, o.z + Math.cos(an) * o.r * 0.95, 0, an, 0, 0.05);
        } k.rod(M.dark, 0.32, 0.9, o.x, 1.3, o.z, 0, 0, 0, 0.24, 16); k.add(new T.TorusGeometry(0.62, 0.04, 6, 28), M.steel, o.x, 2.3, o.z, 1.2, 0.3, 0);
        k.add(new T.TorusGeometry(0.5, 0.03, 6, 28), M.steel, o.x, 2.3, o.z, 0.2, 0.9, 0);
      const h = this.add(sign(1.2, 0.7, (c, w, H) => { c.fillStyle = '#04121b'; c.fillRect(0, 0, w, H); text(c, w, H, o.x < 0 ? 'POULS : 0' : 'POULS : 41', {
        color: o.x < 0 ? '#7fdcff' : '#ff8a7a', y: 0.35, tall: 0.34 }); c.strokeStyle = o.x < 0 ? '#7fdcff' : '#ff8a7a'; c.lineWidth = 4; c.beginPath(); c.moveTo(10, H * 0.75); for (let i = 0;
        i < 20; i++) c.lineTo(10 + i * w / 20, H * (0.75 - (o.x > 0 && i % 6 === 3 ? 0.2 : 0))); c.stroke(); }, { power: 1.5, size: 256, light: '#69d2ff' }));
        h.position.set(o.x, 1.9, o.z + o.r + 0.12);
    }
    for (let i = 0; i < 8; i++) { const x = -SIDE + 1 + i * 5.6; s.box(g.alarm, 0.5, 0.18, 0.3, x, TOP - 1.7, 3, 0, 0, 0, 0); s.box(g.alarm, 0.5, 0.18, 0.3, x, 5.45, WALL + 0.75, 0, 0, 0, 0); }
  }

  // Derrière la verrière : la salle de la cuve, passerelles, foule en marche, et la cuve elle-même.
  chamber(k, s, M, g, R) {
    const { x, z, r, y0, y1 } = TANK; k.box(M.concrete, 60, 30, 1, 0, 15, -66, 0, 0, 0, 0); for (const e of [-1, 1]) k.box(M.concrete, 1, 30, 44, e * 27, 15, -45, 0, 0, 0, 0);
      k.box(M.dark, 56, 0.6, 44, 0, 27, -45, 0, 0, 0, 0);
    k.rod(M.dark, r + 1.5, 1.6, x, 0.8, z, 0, 0, 0, r + 0.9, 40); k.rod(M.steel, r + 0.6, 0.7, x, y0, z, 0, 0, 0, r + 0.4, 40);
      k.rod(M.dark, r + 0.9, 3.4, x, y1 + 1.6, z, 0, 0, 0, r + 0.5, 40); for (const y of [6.4, 11.4, 16.4]) k.add(new T.TorusGeometry(r + 0.2, 0.26, 8, 48), M.steel, x, y, z, Math.PI / 2, 0,
      0);
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6 + 0.26; k.box(M.dark, 0.34, y1 - y0 + 2, 0.5, x + Math.sin(a) * (r + 0.3), (y0 + y1) / 2, z + Math.cos(a) * (r + 0.3), 0, a, 0, 0.06); }
    for (let i = 0; i < 9; i++) { const a = -1.3 + i * 0.325 * 1.0, sx = Math.sin(a), cz = Math.cos(a);
      pipe(k, i % 2 ? M.silver : M.dark, [[x + sx * (r + 1), 1, z + cz * (r + 1)], [x + sx * (r + 3.2), 0.5, z + cz * (r + 2.2)], [x + sx * 21, 0.5, z + cz * (r + 2)]], 0.24 + (i % 3) * 0.09,
      { flange: 2.6 }); }
    // Passerelles circulaires et ingénieurs qui n'en sont plus.
    for (const y of [7.6, 14.6]) { k.add(new T.RingGeometry(r + 0.8, r + 3.2, 48, 1), M.grate, x, y, z, -Math.PI / 2, 0, 0); const pts = []; for (let i = 0; i <= 24;
      i++) pts.push([x + Math.sin(i / 24 * 6.283) * (r + 3.1), y, z + Math.cos(i / 24 * 6.283) * (r + 3.1)]); railing(s, M.steel, pts, { step: 1.6 }); for (const e of [-1, 1]) {
      k.box(M.grate, 14, 0.06, 2, e * 18, y, z + 2, 0, 0, 0, 0); railing(s, M.steel, [[e * (r + 3), y, z + 3], [e * 26, y, z + 3]]); } }
    const people = []; for (let i = 0; i < 46; i++) people.push([(R() - 0.5) * 44, 0, -40.5 - R() * 3 + (Math.abs((R() - 0.5)) * 2), 0.95 + R() * 0.2]); for (let i = 0; i < 14; i++) {
      const a = -1.4 + R() * 2.8; people.push([x + Math.sin(a) * (r + 2), 7.65, z + Math.cos(a) * (r + 2), 1]); } this.add(crowd(people, { color: 0x07040b, rim: [0.45, 0.12, 0.9] }));
    // Contenu : lumière du liquide au fond, cœur racinaire, verre et bulles devant.
    const inner = new T.ShaderMaterial({ side: T.BackSide, uniforms: { ...G, uBeat: this.beat },
      vertexShader: 'varying vec3 w,o;void main(){o=position;w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}', fragmentShader: `varying vec3 w,o;
      uniform float uTime,uBeat;${NOISE}${FOG}void main(){float a=atan(o.x,-o.z),y=o.y;vec2 p=vec2(a*2.6,y*.28-uTime*.05);float n=fbm2(p+fbm2(p*1.7+uTime*.04)*1.4);
      float ray=.6+.5*n2(vec2(a*9.+n*2.,uTime*.12));float core=exp(-a*a*1.5);vec3 c=mix(vec3(.10,.012,.30),vec3(.85,.16,2.1),smoothstep(.25,.8,n))*ray;
      c+=vec3(2.6,.9,5.2)*core*(.45+.6*uBeat)*smoothstep(-10.,3.,y+4.);c*=.5+.55*uBeat;c*=smoothstep(-10.5,-6.,y)*.7+.5;gl_FragColor=vec4(airFog(c*1.15,w,cameraPosition),1.);}` });
    const h = y1 - y0; this.mesh(new T.CylinderGeometry(r, r, h, 48, 1, true), inner, x, (y0 + y1) / 2, z);
    const H = this.heart = new T.Group(), flesh = new T.ShaderMaterial({ uniforms: { ...G, uBeat: this.beat }, vertexShader: `varying vec3 n,w,o;uniform float uTime,uBeat;
      ${NOISE}void main(){o=position;vec3 p=position+normal*(n3(position*1.3+vec3(0.,uTime*.12,0.))-.5)*.28*(1.+uBeat*.8);n=mat3(modelMatrix)*normal;w=(modelMatrix*vec4(p,1.)).xyz;
      gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`, fragmentShader: `varying vec3 n,w,o;uniform float uTime,uBeat;
      ${NOISE}${FOG}void main(){vec3 v=normalize(cameraPosition-w),N=normalize(n);float rim=pow(1.-abs(dot(N,v)),2.2);float ve=abs(fbm3(o*.75+fbm3(o*1.6)*.8)-.48);
      float vein=smoothstep(.05,.0,ve);vec3 c=vec3(.028,.008,.05)*(.6+.8*fbm3(o*2.4));c+=vein*vec3(2.2,.35,3.6)*(.18+1.1*uBeat);c+=rim*vec3(.75,.16,1.5);
      gl_FragColor=vec4(airFog(c,w,cameraPosition),1.);}` });
    const core = new T.IcosahedronGeometry(2.9, q3(this.quality)), cp = core.attributes.position, V = new T.Vector3(); for (let i = 0; i < cp.count; i++) { V.fromBufferAttribute(cp, i);
      const l = 1 + 0.22 * Math.sin(V.x * 1.6 + 1) * Math.cos(V.y * 1.3) + 0.16 * Math.sin(V.z * 2.1 + V.y); V.multiplyScalar(l); V.y *= 1.25; V.x += V.y * 0.14; cp.setXYZ(i, V.x, V.y, V.z);
      } core.computeVertexNormals(); H.add(new T.Mesh(core, flesh));
    const rk = new Kit(), rr = seeded(41); for (let i = 0; i < 22; i++) { const a = i * 2.4 + rr(), up = i % 3 === 0, L = 5 + rr() * 4, pts = []; for (let j = 0; j <= 6; j++) {
      const t = j / 6, w = 0.7 + t * (1.4 + rr() * 2.6); pts.push(new T.Vector3(Math.sin(a + t * 0.9) * w * 1.1, (up ? 1 : -1) * (1.4 + t * L), Math.cos(a + t * 0.9) * w * 1.1));
      } const g2 = new T.TubeGeometry(new T.CatmullRomCurve3(pts), 22, 0.26, 7), gp = g2.attributes.position, c = new T.Vector3(), cv = new T.CatmullRomCurve3(pts); for (let j = 0; j <= 22;
      j++) { cv.getPoint(j / 22, c); const f = 1 - j / 22 * 0.82; for (let m = 0; m <= 7; m++) { const n = j * 8 + m;
      gp.setXYZ(n, c.x + (gp.getX(n) - c.x) * f, c.y + (gp.getY(n) - c.y) * f, c.z + (gp.getZ(n) - c.z) * f); } } rk.add(g2, flesh); } this.build(rk, H); H.position.set(x, 10.8, z);
      this.add(H);
    H.userData.light = { color: new T.Color(0x9a3cff), power: 260, radius: 40 };
    const front = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { ...G, uBeat: this.beat }, vertexShader: `varying vec3 n,w,o;
      void main(){o=position;n=mat3(modelMatrix)*normal;w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`, fragmentShader: `varying vec3 n,w,o;
      uniform float uTime,uBeat;${NOISE}void main(){float f=pow(1.-abs(dot(normalize(n),normalize(cameraPosition-w))),3.);float a=atan(o.x,o.z)*7.4;float b=0.;for(int i=0;i<3;
      i++){float s=.8+float(i)*.7;vec2 p=vec2(a*s,o.y*s-uTime*(.8+float(i)*.5));vec2 c=floor(p);float h=h21(c+float(i)*13.);vec2 e=fract(p)-.5-(vec2(h,fract(h*31.))-.5)*.6;float l=length(e);
      b+=step(.86,h)*(smoothstep(.13,.10,l)-smoothstep(.10,.05,l)*.8);}float hl=smoothstep(.06,.0,abs(fract(a*.05+.2)-.5))*.10;
      gl_FragColor=vec4(vec3(.62,.3,1.3)*(f*1.2+b*.75+hl)*(.7+.4*uBeat),1.);}` });
    const glass = this.mesh(new T.CylinderGeometry(r + 0.05, r + 0.05, h, 48, 1, true), front, x, (y0 + y1) / 2, z); glass.renderOrder = 3;
    this.add(halos([{ x, y: 10.5, z: z + r + 1, size: 17, color: 0x8a30ff, power: 0.7 }]));
    // Racines de Genesis qui ont percé le socle et grimpent au mur.
    for (let i = 0; i < 16; i++) { const a = (i / 16 - 0.5) * 2.6, sx = Math.sin(a), cz = Math.cos(a), pts = []; for (let j = 0; j <= 5;
      j++) pts.push([x + sx * (r + 1 + j * 2.7) + (R() - 0.5) * 1.6, 0.16 + (j === 5 ? 0.02 : R() * 0.5), z + cz * (r + 1 + j * 2.7) + (R() - 0.5) * 1.4]);
      k.tube(M.coat, pts, 0.14 + R() * 0.16, 30); }
    for (const [bx, up] of [[-6.1, 1], [3.9, 1], [14.6, 1], [-14.2, 1]]) for (let i = 0; i < 3; i++) { const pts = [[bx + (R() - 0.5) * 2, 0.1, WALL + 2.6 + R() * 2]]; for (let j = 1;
      j <= 5; j++) pts.push([bx + (R() - 0.5) * 1.8, up * j * (0.7 + R() * 0.35), WALL + 0.5 + (j < 2 ? 0.4 : 0.05)]); k.tube(M.coat, pts, 0.05 + R() * 0.08, 26); }
  }

  // Rangées de cuves cryogéniques le long des voies latérales : pleines, éteintes, ou ouvertes de l'intérieur.
  cryo(k, s, M, violet, R) {
    const liquid = this.liquid = new T.ShaderMaterial({ uniforms: { ...G, uBeat: this.beat },
      vertexShader: 'varying vec3 w,n;void main(){n=mat3(modelMatrix)*normal;w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',
      fragmentShader: `varying vec3 w,n;uniform float uTime,uBeat;${NOISE}${FOG}void main(){vec3 v=normalize(cameraPosition-w);float f=1.-abs(dot(normalize(n),v));float id=floor(w.z/3.4);
      float side=(w.x>0.?w.z:-w.z);vec2 q=vec2(f,w.y);float body=smoothstep(.62,.30,f+.18*n2(vec2(w.y*2.,id*9.)))*smoothstep(3.25,2.9,w.y+f)*smoothstep(.7,1.,w.y);
      float up=n2(vec2(w.y*3.-uTime*1.4+id*5.,w.z*6.));vec3 c=mix(vec3(.16,.04,.42),vec3(.65,.2,1.5),up*.6+f*.7)*(.7+.35*uBeat);c=mix(c,vec3(.018,.008,.03),body*.88);
      c+=pow(f,3.)*vec3(.5,.35,.9);gl_FragColor=vec4(airFog(c,w,cameraPosition),1.);}` });
    const cyl = new Kit(); for (const e of [-1, 1]) for (let i = 0; i < 6; i++) {
      const z = -21.2 + i * 3.4, x = e * 19.55, open = (i + (e > 0 ? 2 : 0)) % 5 === 3; k.rod(M.white, 0.95, 0.6, x, 0.3, z, 0, 0, 0, 0.86, 22);
        k.rod(M.white, 0.86, 0.7, x, 3.7, z, 0, 0, 0, 0.95, 22); k.rod(M.steel, 0.89, 0.1, x, 0.65, z, 0, 0, 0, 0.89, 22); k.box(M.white, 0.5, 3.4, 0.6, x + e * 0.75, 2, z, 0, 0, 0, 0.1);
      for (const d of [-0.5, 0.5]) pipe(s, M.silver, [[x, 4, z + d * 0.6], [x, 4.7, z + d * 0.6], [x + e * 0.9, 4.7, z + d * 0.6]], 0.07, { flange: 0 });
        if (!open) cyl.rod(liquid, 0.76, 2.7, x, 2, z, 0, 0, 0, 0.76, 22); else { for (let j = 0; j < 9;
        j++) s.box(M.glass, 0.24, 0.02, 0.3, x - e * (0.7 + R() * 1.4), 0.03, z + (R() - 0.5) * 2, R(), R() * 6, R() * 0.3, 0);
        k.box(M.glass, 0.03, 0.9, 0.5, x - e * 0.7, 1.1, z + 0.3, 0, 0.5, 0.1, 0); }
      s.box(open ? this.alarm : violet, 0.04, 0.12, 0.4, x - e * 0.94, 0.3, z, 0, 0, 0, 0);
        for (const d of [-1, 1]) hose(s, M.rubber, [x - e * 0.9, z + d * 0.4], [x - e * 0.4, z + d * 1.8], 0.04, R, 0.3);
    } this.build(cyl);
  }

  // Un pot de départ jamais fini, un tableau de garde, un brancard dont les sangles ont cédé.
  stories(k, s, M, screen, R) {
    for (const [x, z, ry] of [[-13.4, -13.4, 0.5], [-8.6, -21.4, 0.1], [10.4, -16.8, -0.3], [14.4, -20.8, -0.6]]) gurney(s, M, x, z, ry);
      for (const [x, z, ry, f] of [[-12, -11.2, 2, 1], [12.6, -11.4, 1, 0], [6.8, -21.6, 3, 1], [-3.2, -10.6, 0.4, 1]]) chair(s, { ...M, cloth: M.coat }, x, z, ry, !!f);
    desk(k, s, M, screen, -16.4, 6.4, Math.PI * 0.75); desk(k, s, M, screen, -6, 8.8, Math.PI); desk(k, s, M, screen, 6, 8.8, Math.PI); desk(k, s, M, null, 18.6, -8.6, 1.2);
      for (const x of [-6.2, 5.6]) chair(k, { ...M, cloth: M.coat }, x, 7.6, 0.3);
    for (let i = 0; i < 6; i++) { const x = 18.6 + (R() - 0.5) * 0.7, z = -8.6 + (R() - 0.5) * 1.2; s.rod(M.white, 0.035, 0.09, x, 0.84, z);
      } k.rod(M.white, 0.26, 0.14, 18.6, 0.86, -8.4, 0, 0, 0, 0.26, 20); k.rod(M.red, 0.18, 0.03, 18.6, 0.945, -8.4, 0, 0, 0, 0.18, 16);
    this.plaque(SIDE - 0.06, 3.1, -8.2, -Math.PI / 2, 4.4, 0.9, 'BONNE RETRAITE, DR VASSEUR !', 'signé : toute l’équipe de nuit', '#2a5a86', { back: '#dfe6ea', power: 0.62 });
      this.plaque(-SIDE + 0.06, 3.1, -8.2, Math.PI / 2, 4.2, 1.1, 'LAZARUS', 'ILS SE LÈVERONT', '#1d2a35', { back: '#d5dde2', power: 0.62 });
    this.plaque(-5, 3.2, WALL + 0.5, 0, 2.4, 1.2, 'JOUR 0', 'SUJETS DEBOUT : TOUS', '#c22a22', { back: '#dfe4e6', power: 0.7 });
      this.plaque(5, 3.2, WALL + 0.5, 0, 2.4, 1.2, 'NE PAS OUVRIR', 'MÊME S’ILS DISENT VOTRE NOM', '#c22a22', { back: '#dfe4e6', power: 0.7 });
      this.plaque(-17, 3.4, WALL + 0.5, 0, 3.2, 1, 'CONFINEMENT', 'LA PORTE NE CHOISIT PAS', '#e8f2ff', { back: '#8a1d18', power: 0.9 });
      this.plaque(17, 3.4, WALL + 0.5, 0, 3.2, 1, 'DÉPART DES NAVETTES', 'ANNULÉ  ANNULÉ  ANNULÉ', '#ffc36b', { back: '#12181d', power: 1.1 });
    for (const [x, z] of [[11.8, -7], [12.8, -7.7], [-10.4, -6.7]]) suitcase(s, R() < 0.5 ? M.red : M.coat, M.steel, x, z, R() * 6, R() < 0.4);
    // Papiers, éclats, capsules.
    const page = new T.BoxGeometry(0.21, 0.004, 0.29); this.scatter(page, M.cloth, 150, (o, r) => { o.position.set((r() - 0.5) * 36, 0.012 + r() * 0.01, -4 - r() * 19);
      o.rotation.set((r() - 0.5) * 0.1, r() * 6.3, 0); }, { cast: false });
    this.scatter(new T.BoxGeometry(0.16, 0.012, 0.12), M.glass, 170, (o, r) => { const a = [7, 2][r() * 2 | 0];
      o.position.set(-SIDE + 2 + a * 4.1 + (r() - 0.5) * 4, 0.02, WALL + 1 + r() * r() * 7); o.rotation.set(r(), r() * 6, r()); o.scale.setScalar(0.4 + r() * 1.4); });
    // Dalle de plafond et gaine qui tombent quand le décor cède.
    const g = new T.Group(), b = new Kit(); b.box(M.silver, 1.3, 1, 6.4, 0, 0, 0, 0, 0, 0, 0.08); b.box(M.white, 3.2, 0.12, 2.6, 1.7, -0.6, 1, 0.1, 0.2, 0.1, 0.03); for (let i = 0;
      i < 4; i++) b.tube(M.rubber, [[i * 0.3 - 0.5, 0.4, -3], [i * 0.3 - 0.4, 1.4, -3.6], [i * 0.4 - 0.7, 0.2 - i * 0.2, -4.4]], 0.035, 14); this.build(b, g);
      g.position.set(-13.4, TOP - 1.4, -14.5); this.add(g); this.stage(g, { crack: 4, fall: 7, run: (n, v) => { n.rotation.x = v * 0.55; n.rotation.z = -v * 0.22;
      n.position.y = TOP - 1.4 - v * 9.3; } });
  }

  // Vantaux des sas et commandes.
  doors(M) {
    this.leaves = DOORS.map((d, i) => {
      const lampM = glow(0x3dffb0, 3), pair = [-1, 1].map(e => { const g = new T.Group(), b = new Kit(); b.box(M.steel, 2.72, 4.5, 0.34, e * 1.36, 2.35, 0, 0, 0, 0, 0.06);
        b.box(M.white, 2.2, 3.7, 0.46, e * 1.36, 2.4, 0, 0, 0, 0, 0.08); b.box(M.hazard, 2.6, 0.3, 0.5, e * 1.36, 0.45, 0, 0, 0, 0, 0.03);
        b.box(M.dark, 0.7, 0.5, 0.5, e * 1.5, 3.2, 0, 0, 0, 0, 0.06); for (const y of [1.2, 2.4]) b.box(M.steel, 2.3, 0.14, 0.56, e * 1.36, y, 0, 0, 0, 0, 0.04); this.build(b, g);
        g.position.set(d.x + e * 2.6, 0, WALL); this.add(g); return g; });
      const l = new Kit(); l.box(lampM, 5.2, 0.1, 0.06, d.x, 4.72, WALL + 0.93, 0, 0, 0, 0);
        for (const e of [-1, 1]) l.box(lampM, 0.08, 4.2, 0.06, d.x + e * 2.62, 2.5, WALL + 0.9, 0, 0, 0, 0); this.build(l);
      const p = new T.Group(), c = new Kit(); c.box(M.white, 0.7, 1.15, 0.5, 0, 0.58, 0, 0, 0, 0, 0.09); c.box(M.dark, 0.8, 0.12, 0.62, 0, 1.2, 0.03, 0.45, 0, 0, 0.03);
        c.box(M.hazard, 0.72, 0.14, 0.52, 0, 0.12, 0, 0, 0, 0, 0.02); c.box(M.steel, 0.12, 0.9, 0.12, 0, 1.6, -0.2, 0, 0, 0, 0.03); this.build(c, p);
        const handle = new T.Group(), h = new Kit(); h.rod(M.steel, 0.045, 0.5, 0, 0.25, 0); h.box(M.red, 0.46, 0.13, 0.13, 0, 0.52, 0, 0, 0, 0, 0.04); this.build(h, handle);
        handle.position.set(0, 1.22, 0.06); p.add(handle);
      const face = sign(0.95, 0.6, x => { x.fillStyle = '#04121b'; x.fillRect(0, 0, 999, 999); }, { power: 1.7, size: 192, light: '#3dffb0' }); face.position.set(0, 2.1, -0.12);
        p.add(face); const b = beacon(this, 0xffb020, 0.1); b.position.set(0, 2.55, -0.15); p.add(b); p.position.set(d.x + 3.7, 0, WALL + 1.35); this.add(p); return {
        pair, lampM, handle, face, b, k: 0, seen: null };
    });
    // Purge d'un sas fermé : la vapeur brûlante qui blesse derrière (PURGE, murs.js) fuit au seuil et par-dessus les vantaux.
    this.purges = DOORS.map(d => this.add(plumes(Array.from({ length: 6 }, (_, n) => ({ x: d.x - 2.1 + (n % 3) * 2.1, y: n < 3 ? 0.1 : 4.9, z: WALL + (n < 3 ? 1.1 : -0.6), r: 0.5, h: n < 3 ? 1.5 : 2.6, n: 5, lit: 0xf2e6da, dark: 0x8a8078, power: 0.5,
      speed: 0.6, grow: 2.4 })), { opacity: 0 })));
    this.ticks.push((t, calm, dt, game, site) => this.leaves.forEach((o, i) => {
      const d = site?.doors?.[i] ?? { closed: 0, cool: 0 }, want = d.closed > 0 ? 1 : 0; o.k += Math.sign(want - o.k) * Math.min(Math.abs(want - o.k), dt * (want ? 4 : 1.4));
        const e = o.k * o.k * (3 - 2 * o.k); this.purges[i].visible = o.k > 0.02; this.purges[i].material.uniforms.uO.value = o.k * 0.5; o.pair.forEach((g, n) => { const side = n ? 1 : -1; g.position.x = DOORS[i].x + side * 2.62 * (1 - e); });
        const blink = want && d.closed < 2 ? 0.4 + 0.6 * Math.sign(Math.sin(t * 14)) : 1; o.lampM.color.setRGB(want ? 4.5 * blink : 0.25, want ? 0.25 : 2.6, want ? 0.15 : 1.6);
      const ready = this.alive(game, 'airlock' + i), n = want ? Math.ceil(d.closed) : ready ? 'TIRER' : Math.ceil(d.cool) + ' s'; o.b.visible = ready && !want;
        o.handle.rotation.x += ((ready && !want ? -0.5 : 0.9) - o.handle.rotation.x) * Math.min(1, dt * 9); if (o.seen !== n) { o.seen = n; o.face.redraw((x, w, h) => { x.fillStyle = '#04121b';
        x.fillRect(0, 0, w, h); text(x, w, h, String(n), { color: want ? '#ff7a68' : ready ? '#5dffc0' : '#6b8794' }); }); }
    }));
  }

  // Cloisons du confinement : elles tombent de part et d'autre de la plateforme.
  shutters(M) {
    this.cage = [0, 1].map(() => { const g = new T.Group(), b = new Kit(); b.box(M.hazard, 0.3, 0.3, 3.6, 0, 0.15, 0, 0, 0, 0, 0.04);
      b.box(M.hazard, 0.3, 0.3, 3.6, 0, 3.5, 0, 0, 0, 0, 0.04); for (const z of [-1.7, 1.7]) b.box(M.steel, 0.3, 3.6, 0.26, 0, 1.8, z, 0, 0, 0, 0.06); for (let i = 0; i < 6;
      i++) b.rod(M.steel, 0.05, 3.3, 0, 1.8, -1.3 + i * 0.52, 0, 0, 0, 0.05, 8); this.build(b, g); g.visible = false; this.add(g); return g; }); this.cageK = 0;
    this.ticks.push((t, calm, dt, game, site) => { const l = site?.lock; if (l) this.held = l; this.cageK += ((l ? 1 : 0) - this.cageK) * Math.min(1, dt * (l ? 9 : 2.5));
      this.cage.forEach((g, i) => { g.visible = this.cageK > 0.02 && !!this.held; if (!g.visible) return;
      const tr = this.map.tracks[this.held.track], u = i ? this.held.max + 1.9 : this.held.min - 1.9, end = Math.max(tr.min, Math.min(tr.max, u)), p = tr.at(end), o = u - end;
      g.position.set(p.x + Math.cos(p.yaw) * o, (p.y ?? 0) + (1 - this.cageK) * 11, p.z - Math.sin(p.yaw) * o); g.rotation.y = p.yaw; }); });
  }
}
const q3 = q => [3, 5, 6][q];
