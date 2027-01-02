// Underground (M008) : grande station voûtée plongée dans le noir. L'horloge arrêtée, l'escalier d'où vient un jour froid, une rame déraillée encore allumée.
import { emblem } from './emblemes.js';
import { Water } from '../water.js';
import { HALF, PILLARS, FLARE } from '../../sim/maps/M008.js';
import { Place, T, G, NOISE, FOG, Kit, stock, glow, plumes, motes, shafts, halos, crowd, sign, text, beacon, beam, bar, pipe, cable, hose, bundle, suitcase, barrel, sandbags,
  rock } from './partsB.js';

const SIDE = 22.5, BACK = -41, NAVE = 8, SPRING = 5.4;
// Dallage de pierre usé par les foules, bande d'éveil au bord du quai, étoile de laiton sous l'horloge, voies en creux.
const SURFACE = /* glsl */`
  big=fbm2(vW.xz*.12+5.);float grain=mix(.5,h21(floor(vW.xz*100.)),smoothstep(.9,.25,fwidth(vW.x*100.)));
  vec2 st=vW.xz/1.35;st.x+=.5*mod(floor(st.y),2.);vec2 sf=abs(fract(st)-.5);float joint=max(smoothstep(.478,.492,sf.x),smoothstep(.478,.492,sf.y));float id=h21(floor(st));
  float vein=smoothstep(.05,.0,abs(fbm2(vW.xz*1.4+id*30.)-.5));diffuseColor.rgb=mix(vec3(.235,.215,.185),vec3(.115,.125,.12),step(.72,id))*(.55+.6*big+.12*grain)*(.9+.25*id)+vein*.03;
    diffuseColor.rgb*=1.-joint*.6;gDetail=.5+(gDetail-.5)*.35-joint*.5;
  float path=smoothstep(7.,2.,abs(vW.x))*.35;diffuseColor.rgb*=1.-path*.3;float dirt=smoothstep(.5,.72,fbm2(vW.xz*.33+11.));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.055,.047,.04),dirt*.65);
  vec2 sp=vW.xz-vec2(0.,-24.);float sr=length(sp),sa=atan(sp.x,sp.y);float star=step(sr,3.6*(.45+.55*pow(abs(cos(sa*4.)),4.)))+step(abs(sr-3.95),.12)+step(abs(sr-4.4),.04);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.42,.27,.09)*(.6+.5*big),clamp(star,0.,1.)*.85);
  float worn=smoothstep(.25,.5,fbm2(vW.xz*2.6));float alert=step(abs(vW.z+2.75),.32);vec2 kn=fract(vW.xz*7.)-.5;
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.58,.40,.05)*(.5+.5*grain),alert*worn);gDetail+=alert*smoothstep(.34,.2,length(kn))*.8;
  float bed=smoothstep(2.25,2.15,abs(vW.z))+smoothstep(2.25,2.15,abs(vW.z-5.6));bed=clamp(bed,0.,1.);ballast=bed;
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.10,.088,.078)*(.3+1.3*n2(vW.xz*15.)),bed);gDetail+=bed*n2(vW.xz*15.)*1.7;`;

export default class Underground extends Place {
  constructor(ctx) {
    super('M008', ctx); const R = this.random, k = new Kit(), s = new Kit(), q = this.quality;
    this.sky = {
      hours: [[1, { sun: [0.1, 0.55, -1], sunColor: [0.5, 0.75, 1.15], zenith: [0.012, 0.017, 0.026], horizon: [0.05, 0.075, 0.11], night: 0.7 }]], indoor: true, room: {
        up: [0.016, 0.019, 0.026], side: [0.022, 0.026, 0.036], close: 1 },
      light: 0.12, fill: 0.16, fillColor: [0.6, 0.75, 1], ambient: 0.36, env: 0.35, fog: 0.3, fogTop: 9, fogColor: [0.016, 0.026, 0.042], fogMix: 0.9, moon: false, genesis: 0, city: 0,
        rays: 0.2, dust: 0.1, floor: [0.02, 0.018, 0.016],
      look: { shadow: [0.92, 1.0, 1.1], light: [1.05, 1.0, 0.95], sat: 1.12, exposure: 1.05 }
    };
    this.view = { shop: { pos: [4.6, 2.9, 5.2], look: [-3, 2.2, -14] } };
    const M = this.M = stock({
      tiles: 0xb4ab94, green: ['tiles', 0x1f4a40], bricks: 0x4a2c24, concrete: 0x5d5a55, plate: 0x5b6266, silver: ['plate', 0x949ba0], train: ['paint', 0xa9adb0], livery: ['paint',
        0x8c2a1c], ghost: ['paint', 0x59636b], steel: true, dark: true, rust: true, rubber: true, wood: 0x3c2f26,
      bench: ['planks', 0x6b4526], glass: true, hazard: true, grate: true, cloth: 0x454b52, coat: ['cloth', 0x5a3a34], red: ['paint', 0x8a1c14], brass: ['steel', 0xb5853c], rock: 0x54504b
    }); M.rail = M.steel;
    const g = this.g = { warm: glow(0xffb765, 3.6), cold: glow(0xa9d4ff, 2.6), red: glow(0xff2412, 5), green: glow(0x36e09a, 2.6), neon: glow(0xeaf3ff, 4) };

    this.floor(SURFACE, { dirt: 0.5, size: 150, polish: 0.6, roughness: 0.5, puddles: 1 });
    this.rails(k, M, { sleeper: 0.62 }); for (const z of [0, 5.6]) for (const e of [-1, 1]) {
      for (const d of [-0.72, 0.72]) k.box(M.steel, 26, 0.13, 0.08, e * 27.5, 0.19, z + d, 0, 0, 0, 0); for (let i = 0; i < 30;
      i++) k.box(M.wood, 0.24, 0.12, 2.15, e * (15 + i * 0.85), 0.05, z, 0, 0, 0, 0); }
    this.vault(k, s, M, g, R); this.stairs(k, s, M, g, R); this.wreck(k, s, M, g, R); this.shops(k, s, M, g, R); emblem('M008', this, k); this.build(k); this.build(s); this.boxes(M); this.phantom(M);

    // Eau infiltrée le long du mur est : le plafond y goutte depuis des semaines.
    const pond = this.pond = new Water({ parent: this.scene, root: this.root, renderer: this.renderer, quality: q, kind: 'sewer', y: 0.03, size: [8.5, 26], x: 18.2, z: -19, seg: 40,
      depth: '(fbm2(p*.23+3.)-.40)*.7-.25*smoothstep(16.5,14.2,p.x)', share: this.ground, soft: true, flow: [0, 0.03] }); pond.u.uFoam.value = 0.05; this.drip = 0;

    // --- Lumières : jour froid de l'escalier, rame échouée, frontale, fusées. -------------------------------
    this.exit = this.point(0x8fc4ff, 170, 44, 0, 9.5, -44); this.wreckLight = this.point(0xffb066, 55, 20, -15.6, 2.4, -20);
      this.clockLight = this.point(0xffd9a0, 36, 22, 0, 8, -32.4); this.signal = this.point(0xff2010, 0, 22, 0, 2.4, 0);
    const lamp = this.lamp = new T.SpotLight(0xeaf3ff, 300, 46, 0.5, 0.55, 1.5); lamp.target.position.set(0, 1, -20); this.root.add(lamp, lamp.target); this.lampDir = new T.Vector3();
    this.torch = [0, 1, 2].map(() => this.point(0xff3a1c, 0, FLARE.r * 2.6, 0, 5, -18)); this.torchHalo = this.add(halos(this.torch.map(() => ({
      x: 0, y: -50, z: 0, size: 2.6, color: 0xff5a30, power: 0 })))); this.torchCore = this.torch.map(() => {
      const m = this.mesh(new T.SphereGeometry(0.09, 10, 8), glow(0xffc0a0, 9), 0, -50, 0); m.userData.light = { color: new T.Color(0xff3a1c), power: 0, radius: FLARE.r }; return m; });
    this.torchSmoke = this.torch.map(() => { const p = plumes([{ x: 0, y: 0, z: 0, r: 0.22, h: 3.4, n: 9, dx: 0.7, dz: 0.4, lit: 0xff4a24, power: 1.1, dark: 0x141012, speed: 0.22,
      grow: 5 }], { opacity: 0.4 }); p.visible = false; return this.add(p); });
    const beamAt = [[-3.7, 1.3], [0, 1.6], [3.7, 1.3]].map(([x, p]) => ({ from: [x, 10.5, -53], to: [x * 1.8, 0, -22], r0: 1.2, r: 4.4, color: 0x7fb6ff, power: p * 2.6 }));
      beamAt.push({ from: [0, 2.7, 0], to: [0, 1.4, -20], r0: 0.1, r: 4.4, color: 0xdcecff, power: 0.9 }); beamAt.push({
      from: [30, 2, 0], to: [-6, 1.4, 0], r0: 0.5, r: 3, color: 0xffe9c0, power: 0 }, { from: [30, 2, 0], to: [-6, 1.4, 0], r0: 0.5, r: 3, color: 0xffe9c0, power: 0 });
      this.cones = this.add(shafts(beamAt));
    this.add(motes({ count: q ? 340 : 160, at: [0, 4, -16], box: [40, 8, 44], size: 0.032, color: [0.75, 0.85, 1], power: 0.75, vel: [0.12, -0.03, 0.06], twinkle: 0.5 }));
    this.add(plumes([[-12.5, -29], [12.5, -29], [0, -37], [-4, -5], [9, -4]].map(([x, z], i) => ({
      x, y: 0.1, z, r: 1.4, h: 2, n: 5, dark: i < 3 ? 0x26384c : 0x15191d, speed: 0.05, grow: 2.6, dx: 1.2 })), { opacity: 0.3 }));

    this.ticks.push((t, calm, dt, game, site) => {
      const p = game?.pilot, yaw = p?.yaw ?? 0, px = p?.x ?? 0, pz = p?.z ?? 0, py = (p?.y ?? 0) + 2.7, a = game?.aim, dir = this.lampDir.set(-Math.sin(yaw), -0.05, -Math.cos(yaw));
        if (a && Number.isFinite(a.x) && Number.isFinite(a.z)) { dir.set(a.x - px, (a.y ?? 1.2) - py, a.z - pz); if (dir.lengthSq() < 4) dir.set(0, -0.05, -1); dir.normalize(); }
      lamp.position.set(px, py, pz - 0.6); lamp.target.position.copy(lamp.position).addScaledVector(dir, 20); lamp.target.updateMatrixWorld();
        this.cones.aim(3, lamp.position.toArray(), lamp.target.position.toArray());
      const cut = !calm && Math.sin(t * 0.7) + Math.sin(t * 1.9) > 1.7 ? 0.35 + 0.65 * Math.sign(Math.sin(t * 31)) ** 2 * (0.5 + 0.5 * Math.sin(t * 23)) : 1;
        g.warm.color.setRGB(3.6, 1.75, 0.55).multiplyScalar(cut); this.wreckLight.intensity = this.wreckLight.base * cut;
      // Fusées : sans partie en cours, une seule brûle pour montrer la salle.
      const flares = site?.flares ?? DEMO; this.torch.forEach((l, i) => { const f = flares[i], on = f ? Math.min(1,
        (FLARE.life - f.t) / 1.5) * (calm ? 1 : 0.86 + 0.14 * Math.sin(t * 37 + i) * Math.sin(t * 23)) : 0; l.intensity = 620 * on; const c = this.torchCore[i], sm = this.torchSmoke[i];
        sm.visible = !!f; c.userData.light.power = 620 * on; this.torchHalo.set(i, on * 5); if (!f) { c.position.y = -50; return; } l.position.set(f.x, f.y, f.z); c.position.copy(l.position);
        sm.position.copy(l.position); this.torchHalo.move(i, f.x, f.y, f.z); });
      // Rame folle : les phares arrivent avant elle, les feux de quai clignotent.
      const al = site?.alarm, tr = site?.train, w = tr ?? al, blink = w ? (Math.sin(t * 14) > 0 ? 1 : 0.15) : 0.06; g.red.color.setRGB(5 * blink, 0.4 * blink, 0.2 * blink);
        this.signal.intensity = w ? 160 * blink : 0; const zt = w ? this.map.tracks[w.track].at(0).z : 0; if (w) this.signal.position.set(0, 3, zt - 2.6);
      this.ghost.visible = !!tr; if (tr) { this.ghost.position.set(tr.x, 0, zt); this.ghost.rotation.y = tr.side > 0 ? 0 : Math.PI; } const near = al ? 1 : tr ? 1 : 0; for (let i = 0;
        i < 2; i++) { this.cones.set(4 + i, near * 7); if (w) { const sx = -w.side * (tr ? Math.max(-47, Math.min(47, 47 - tr.t * 42 - 22)) : 34), z = zt + (i ? 0.8 : -0.8);
        this.cones.aim(4 + i, [sx, 1.5, z], [sx + w.side * 34, 0.9, z]); } }
      const cr = this.clock; cr.rotation.z = Math.sin(t * 0.5) * 0.012; this.second.rotation.z = -Math.floor(t % 2) * 0.1; pond.update(t, dt); if ((this.drip -= dt) < 0) {
        this.drip = 0.25 + Math.random() * 0.8; pond.splash(16.8 + Math.random() * 4, -28 + Math.random() * 17, 0.45);
        } this.steps.position.set(0, (t * 0.32 % 0.4) * 0.5, -(t * 0.32 % 0.4) * 0.866);
    });
  }
  get basin() { return this.pond; }
  splash(x, z, force, kind) { if (x > 15.5 && z < -8 && z > -31) this.pond.splash(x, z, force, kind); }
  dispose() { this.pond.dispose(); super.dispose(); }

  // Trois nefs carrelées : piliers galbés, arcs doubleaux, voûte crevée au centre, mur du fond.
  vault(k, s, M, g, R) {
    for (const p of PILLARS) {
      k.rod(M.green, 0.72, 1.3, p.x, 0.65, p.z, 0, 0, 0, 0.68, 8); k.rod(M.tiles, 0.62, 3.6, p.x, 3, p.z, 0, 0, 0, 0.58, 8); k.rod(M.brass, 0.7, 0.1, p.x, 1.34, p.z, 0, 0, 0, 0.7, 8);
        k.rod(M.green, 0.62, 0.7, p.x, 5.1, p.z, 0, 0, 0, 1.05, 8); k.box(M.concrete, 2.2, 0.35, 2.2, p.x, 5.6, p.z, 0, 0, 0, 0.08);
      const e = Math.sign(p.x); s.rod(M.brass, 0.03, 0.7, p.x - e * 0.9, 4.3, p.z, 0, 0, Math.PI / 2);
        s.add(new T.SphereGeometry(0.2, 14, 10), (p.z * 3) % 2 ? g.warm : M.glass, p.x - e * 1.25, 4.2, p.z);
        s.add(new T.TorusGeometry(0.21, 0.02, 5, 18), M.brass, p.x - e * 1.25, 4.2, p.z, 1.57, 0, 0);
    }
    // Voûtes : arcs extrudés, puis intrados en carreaux.
    const arch = (cx, r, z0, z1, m, holes = 0) => { const n = 14, depth = z1 - z0, rows = Math.round(depth / 3.5); for (let i = 0; i < n; i++) for (let j = 0; j < rows; j++) {
      if (holes && i > 4 && i < 10 && R() < holes) continue; const a = Math.PI * (i + 0.5) / n, w = Math.PI * r / n + 0.06;
      k.box(m, w, 0.3, depth / rows, cx - Math.cos(a) * (r + 0.15), 5.7 + Math.sin(a) * (r + 0.15), z0 + (j + 0.5) * depth / rows, 0, 0, Math.PI / 2 - a, 0); } };
    arch(0, NAVE - 0.7, BACK, -2, M.tiles, 0.12); for (const e of [-1, 1]) arch(e * 15.2, 6.5, BACK, -2, M.bricks);
    for (const z of [-2.4, -6, -13, -20, -27, -34, -40.6]) { for (const [cx, r] of [[0, 7.1], [-15.2, 6.35], [15.2, 6.35]]) { const pts = []; for (let i = 0; i <= 16; i++) {
      const a = Math.PI * i / 16; pts.push([cx - Math.cos(a) * r, 5.7 + Math.sin(a) * r]); } for (let i = 0; i < 16; i++) { const [a, b] = [pts[i], pts[i + 1]];
      k.box(cx ? M.concrete : M.green, Math.hypot(b[0] - a[0], b[1] - a[1]) + 0.08, 0.42, 0.7, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, z, 0, 0, Math.atan2(b[1] - a[1], b[0] - a[0]), 0.05);
      } } }
    // Nef des voies : plafond plat à poutrelles, bas, d'où pendent câbles et panneaux.
    k.box(M.concrete, 90, 0.5, 14, 0, 9.6, 5, 0, 0, 0, 0); for (let i = 0; i < 15; i++) k.box(M.rust, 0.24, 0.5, 14, -21 + i * 3, 9.15, 5, 0, 0, 0, 0.02);
      k.box(M.concrete, 46, 3.8, 0.9, 0, 11.4, -2, 0, 0, 0, 0); k.box(M.bricks, 60, 10, 0.8, 0, 5, 11.2, 0, 0, 0, 0); k.box(M.green, 60, 1.2, 0.9, 0, 0.6, 11.2, 0, 0, 0, 0);
    for (let i = 0; i < 9; i++) cable(k, M.rubber, [-22 + i * 5, 9, 3.2], [-17 + i * 5, 9, 3.2], 0.4 + R() * 0.6, 0.045); for (let i = 0; i < 4;
      i++) pipe(k, [M.silver, M.rust, M.red, M.rust][i], [[-23, 8.4 - i * 0.1, 8.4 + i * 0.6], [23, 8.4 - i * 0.1, 8.4 + i * 0.6]], 0.16 + (i % 2) * 0.08, { flange: 4 });
    // Murs latéraux, tunnels des voies.
    for (const e of [-1, 1]) {
      k.box(M.tiles, 0.6, 6.5, 39, e * (SIDE - 0.4), 3.25, -21.5, 0, 0, 0, 0); k.box(M.green, 0.66, 1.3, 39, e * (SIDE - 0.4), 0.65, -21.5, 0, 0, 0, 0);
        k.box(M.brass, 0.7, 0.07, 39, e * (SIDE - 0.4), 1.33, -21.5, 0, 0, 0, 0); k.box(M.green, 0.66, 0.4, 39, e * (SIDE - 0.4), 5.1, -21.5, 0, 0, 0, 0);
      for (const z of [0, 5.6]) for (let j = 0; j < 9; j++) for (let i = 0; i < 9; i++) { const a = Math.PI * (i + 0.5) / 9;
        k.box(M.bricks, 1.02, 0.4, 2.9, e * (SIDE + 1 + j * 2.8), 2.2 + Math.sin(a) * 2.7, z - Math.cos(a) * 2.7, 0, Math.PI / 2, 0, 0);
        } k.box(M.bricks, 0.8, 5, 1.2, e * SIDE, 7.6, 2.8, 0, 0, 0, 0); k.box(M.concrete, 1, 9.4, 0.8, e * SIDE, 4.7, -2.4, 0, 0, 0, 0.06);
        k.box(M.concrete, 1, 5, 0.6, e * SIDE, 2.5, 2.8, 0, 0, 0, 0.06);
      for (const z of [-2, 2.8]) { s.box(M.dark, 0.3, 1, 0.4, e * (SIDE - 0.7), 3.1, z, 0, 0, 0, 0.06); s.add(new T.SphereGeometry(0.12, 10, 8), g.red, e * (SIDE - 0.9), 3.35, z);
        s.add(new T.SphereGeometry(0.12, 10, 8), M.glass, e * (SIDE - 0.9), 2.95, z); }
      // Galeries latérales d'où sortent les infectés à partir du troisième jour.
      const x = e * 14.6; for (let i = 0; i < 9; i++) { const a = Math.PI * (i + 0.5) / 9;
        k.box(M.green, 1.3, 0.5, 1, x - Math.cos(a) * 3.3, 3 + Math.sin(a) * 1.9, BACK + 0.4, 0, 0, Math.PI / 2 - a, 0.06);
        } for (const d of [-3.4, 3.4]) k.box(M.green, 0.6, 3.2, 1, x + d, 1.6, BACK + 0.4, 0, 0, 0, 0.06); k.box(M.tiles, 4.4, 6.6, 0.6, e * 9.3, 3.3, BACK, 0, 0, 0, 0);
        k.box(M.tiles, 4.4, 6.6, 0.6, e * 20.3, 3.3, BACK, 0, 0, 0, 0); k.box(M.tiles, 14.4, 7.6, 0.6, e * 15.2, 8.9, BACK, 0, 0, 0, 0);
        s.box(g.cold, 5.6, 0.08, 0.08, x, 4.3, BACK - 4, 0, 0, 0, 0); k.box(M.dark, 8, 6, 0.4, x, 3, BACK - 9, 0, 0, 0, 0);
      this.plaque(x, 5.75, BACK + 0.55, 0, 5.4, 0.9, e < 0 ? 'LIGNE 4  ·  PORT' : 'LIGNE 9  ·  ARSENAL', e < 0 ? 'service interrompu' : 'service interrompu, définitivement', '#f1ead6',
        { back: '#123a33', power: 0.9 });
    }
    // Pan de voûte qui pend au centre, puis s'écrase dans la nef.
    const chunk = new T.Group(), b = new Kit(); b.box(M.tiles, 3.4, 0.4, 3, 0, 0, 0, 0.1, 0.2, 0.05, 0.06); b.box(M.concrete, 2.8, 0.7, 2.4, 0.2, 0.4, 0.1, 0.1, 0.35, 0, 0.1);
      for (let i = 0; i < 6; i++) b.tube(M.rust, [[-1.2 + i * 0.5, 0.5, 0.3], [-1.2 + i * 0.5, 1.2, 0.1], [-1 + i * 0.6, 1.8, -0.3 + (i % 2) * 0.5]], 0.025, 8); this.build(b, chunk);
      chunk.position.set(4.2, 11.7, -17); this.add(chunk); this.stage(chunk, { crack: 4, fall: 7, run: (n, v) => { n.rotation.z = -0.55 + v * 0.9; n.rotation.x = v * 0.5;
      n.position.y = 11.7 - Math.max(0, v - 0.18) / 0.82 * 11.4; } });
  }

  // Le fond : trois escaliers mécaniques qui montent vers le jour, et la grande horloge arrêtée. C'est le contre-jour de la horde.
  stairs(k, s, M, g, R) {
    const Z = BACK + 1, up = [0, 9.2, -16]; const dayM = new T.ShaderMaterial({ uniforms: G,
      vertexShader: 'varying vec3 w;varying vec2 q;void main(){q=uv;w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',
      fragmentShader: `varying vec3 w;varying vec2 q;uniform float uTime;${NOISE}void main(){float c=fbm2(q*vec2(3.,2.)+uTime*.02);
      vec3 k=mix(vec3(.35,.72,1.35),vec3(1.05,1.5,2.1),q.y*.7+c*.5);k*=.55+.6*c;float bars=step(.06,abs(fract(q.x*6.)-.5))*step(.05,abs(fract(q.y*3.)-.5));
      gl_FragColor=vec4(k*mix(.12,1.25,bars),1.);}` });
    const sky = this.mesh(new T.PlaneGeometry(17, 9), dayM, 0, 12, -61); sky.userData.light = { color: new T.Color(0x8fc4ff), power: 900, radius: 40 };
    for (const e of [-1, 1]) k.box(M.tiles, 0.6, 22, 22, e * 7.4, 9, -51, 0, 0, 0, 0); k.box(M.concrete, 15, 0.6, 24, 0, 14.6, -51.5, 0.5, 0, 0, 0);
      k.box(M.concrete, 15, 0.4, 5, 0, 9, -60, 0, 0, 0, 0);
    for (const x of [-4.6, 0, 4.6]) { // caisson, garde-corps vitrés, mains courantes, lampes de plinthe
      const L = 18.6, a = Math.atan2(9.2, 16); k.box(M.dark, 3, 0.5, L, x, 4.4, Z - 8.4, a, 0, 0, 0);
      for (const e of [-1.35, 1.35]) { k.box(M.silver, 0.34, 0.9, L, x + e, 5.05, Z - 8.4, a, 0, 0, 0.05); k.box(M.glass, 0.05, 0.8, L - 1, x + e, 5.75, Z - 8.7, a, 0, 0, 0);
        k.box(M.rubber, 0.2, 0.12, L, x + e, 6.2, Z - 8.9, a, 0, 0, 0.04); s.box(g.cold, 0.05, 0.06, L - 2, x + e * 0.86, 5.1, Z - 8.4, a, 0, 0, 0);
        k.add(new T.TorusGeometry(0.42, 0.09, 8, 16, Math.PI), M.rubber, x + e, 0.75, Z + 0.35, 0, Math.PI / 2, -Math.PI / 2); k.box(M.silver, 0.36, 0.7, 1.2, x + e, 0.35, Z, 0, 0, 0, 0.1);
        } k.box(M.hazard, 2.4, 0.03, 0.4, x, 0.03, Z + 0.7, 0, 0, 0, 0);
    }
    const st = new T.InstancedMesh(new T.BoxGeometry(2.3, 0.2, 0.4), M.silver, 135), o = new T.Object3D(); let n = 0; for (const x of [-4.6, 0, 4.6]) for (let i = 0; i < 45; i++) {
      o.position.set(x, 0.1 + i * 0.4 * 0.5, Z - 0.3 - i * 0.4 * 0.866); o.updateMatrix(); st.setMatrixAt(n++, o.matrix); } st.receiveShadow = true; st.frustumCulled = false;
      this.steps = this.add(st);
    const list = []; for (let i = 0; i < 26; i++) { const c = [-4.6, 0, 4.6][i % 3], u = 1 + R() * 16;
      list.push([c + (R() - 0.5) * 1.4, 0.3 + u * 0.5, Z - 0.3 - u * 0.866, 0.95 + R() * 0.15]); } for (const e of [-1, 1]) for (let i = 0; i < 7;
      i++) list.push([e * 14.6 + (R() - 0.5) * 5, 0, BACK - 2.5 - R() * 5, 1]); this.add(crowd(list, { color: 0x04060a, rim: [0.18, 0.34, 0.6] }));
    // L'horloge : deux mètres et demi de verre laiteux, cerclée de laiton, arrêtée à 3 h 12.
    const c = this.clock = new T.Group(), b = new Kit(), r = 2.35; b.add(new T.TorusGeometry(r, 0.2, 10, 48), M.brass, 0, 0, 0);
      b.add(new T.TorusGeometry(r + 0.42, 0.07, 8, 48), M.brass, 0, 0, 0); b.rod(M.dark, r, 0.34, 0, 0, -0.06, Math.PI / 2, 0, 0, r, 48); for (let i = 0; i < 12; i++) {
      const a = i * Math.PI / 6; b.box(M.brass, 0.1, 0.5, 0.12, Math.sin(a) * (r + 0.22), Math.cos(a) * (r + 0.22), 0, 0, 0, -a, 0.02);
      } for (const e of [-1.6, 1.6]) bar(b, M.brass, [e, r, 0], [e * 0.8, r + 2.6, 0], 0.05, 8); b.box(M.brass, 5.4, 0.12, 0.4, 0, -r - 0.62, 0, 0, 0, 0, 0.03); this.build(b, c);
    const face = sign(r * 2, r * 2, (x, w, h) => { x.fillStyle = '#000'; x.fillRect(0, 0, w, h); const gr = x.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w / 2);
      gr.addColorStop(0, '#ffeecb'); gr.addColorStop(0.75, '#f3cf92'); gr.addColorStop(1, '#b07a3a'); x.fillStyle = gr; x.beginPath(); x.arc(w / 2, h / 2, w / 2, 0, 7); x.fill();
      x.fillStyle = '#1b120a'; for (let i = 0; i < 60; i++) { x.save(); x.translate(w / 2, h / 2); x.rotate(i * Math.PI / 30);
      x.fillRect(i % 5 ? -2 : -7, -w * 0.46, i % 5 ? 4 : 14, i % 5 ? 14 : 44); x.restore(); } x.save(); x.translate(w / 2, h / 2); for (const [a, l, t] of [[96, 0.26, 17], [72, 0.39, 11]]) {
      x.save(); x.rotate(a * Math.PI / 180); x.fillRect(-t / 2, -w * l, t, w * (l + 0.06)); x.restore(); } x.beginPath(); x.arc(0, 0, 17, 0, 7); x.fill(); x.font = '900 44px Georgia';
      x.textAlign = 'center'; x.fillText('MÉRIDIEN', 0, h * 0.24); x.restore(); x.strokeStyle = '#2a1c10'; x.lineWidth = 3; x.beginPath(); x.moveTo(w * 0.66, h * 0.1);
      x.lineTo(w * 0.6, h * 0.3); x.lineTo(w * 0.72, h * 0.42); x.lineTo(w * 0.68, h * 0.6); x.moveTo(w * 0.6, h * 0.3); x.lineTo(w * 0.44, h * 0.34); x.stroke(); }, {
      power: 1.5, light: '#ffd9a0' }); face.material.transparent = true; face.position.z = 0.15; face.geometry.dispose(); face.geometry = new T.CircleGeometry(r - 0.1, 48); c.add(face);
    const hand = this.second = new T.Group(), hk = new Kit(); hk.box(g.red, 0.035, 1.9, 0.02, 0, 0.75, 0.2, 0, 0, 0, 0); this.build(hk, hand); c.add(hand);
      c.position.set(0, 9.5, -33.6); this.add(c); this.add(halos([{ x: 0, y: 9.5, z: -33.2, size: 6, color: 0xffc070, power: 1.1 }]));
    this.plaque(0, 6.1, -33.4, 0, 6, 1.05, 'MÉRIDIEN', 'SORTIES — PLACE DU TRIBUNAL', '#fff3d8', { back: '#123a33', power: 1.2 });
  }

  // La rame échouée le long du mur ouest, de travers, portes ouvertes, lumières encore vivantes.
  car(k, s, M, body, stripe, lights, place, { L = 17, blind = 0, R = Math.random } = {}) {
    const A = (m, w, h, d, x, y, z, b = 0.04, kit = k) => { const g = new Kit(); g.box(m, w, h, d, x, y, z, 0, 0, 0, b); const [[, [q]]] = g.sets; q.applyMatrix4(place);
      if (!kit.sets.has(m)) kit.sets.set(m, []); kit.sets.get(m).push(q); };
    A(M.dark, 2.5, 0.5, L - 0.8, 0, 0.62, 0); A(body, 2.8, 0.95, L, 0, 1.28, 0, 0.1); A(stripe, 2.86, 0.22, L - 0.1, 0, 1.62, 0, 0.02); A(body, 2.8, 0.42, L, 0, 3.02, 0, 0.12);
      A(M.silver, 2.4, 0.3, L - 0.4, 0, 3.34, 0, 0.12); for (const z of [-L / 3, 0, L / 3]) A(M.dark, 1.7, 0.26, 1.9, 0, 3.55, z, 0.06); const n = Math.round(L / 1.7);
    for (let i = 0; i <= n; i++) for (const e of [-1, 1]) A(body, 0.16, 1.2, i % 3 === 1 ? 0.36 : 0.22, e * 1.32, 2.3, -L / 2 + 0.14 + i * (L - 0.28) / n, 0.02); for (let i = 0; i < n;
      i++) for (const e of [-1, 1]) { const z = -L / 2 + 0.14 + (i + 0.5) * (L - 0.28) / n; if (i % 3 === 1) { A(M.silver, 0.06, 2, 0.62, e * 1.4, 1.85, z - 0.45, 0.02);
      A(M.glass, 0.07, 0.9, 0.4, e * 1.41, 2.2, z - 0.45, 0); } if (R() > blind) A(lights, 0.02, 0.98, (L - 0.28) / n - 0.3, e * 0.55, 2.32, z, 0, s);
      A(M.livery, 0.5, 0.45, 1.1, e * 0.95, 1.95, z, 0.06); }
    for (const e of [-1, 1]) { A(body, 2.7, 2.1, 0.3, 0, 2.05, e * L / 2, 0.1); A(M.glass, 2, 0.85, 0.34, 0, 2.45, e * L / 2, 0.05);
      for (const x of [-0.95, 0.95]) A(e < 0 ? M.glass : lights, 0.34, 0.2, 0.36, x, 1.2, e * L / 2, 0, e < 0 ? k : s); A(M.dark, 0.4, 0.3, 0.8, 0, 0.7, e * (L / 2 + 0.2), 0.04);
      for (const z of [-0.9, 0.9]) for (const x of [-0.75, 0.75]) { const g = new Kit(); g.rod(M.steel, 0.42, 0.14, x, 0.42, e * L * 0.33 + z, 0, 0, Math.PI / 2, 0.42, 18);
      const [[, [q]]] = g.sets; q.applyMatrix4(place); if (!k.sets.has(M.steel)) k.sets.set(M.steel, []); k.sets.get(M.steel).push(q); } }
  }
  wreck(k, s, M, g, R) {
    const at = (x, y, z, rx, ry, rz) => new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), new T.Vector3(1, 1, 1));
      this.car(k, s, M, M.train, M.livery, g.warm, at(-18.9, 0.12, -13.4, 0, 0.06, 0.09), { R, blind: 0.15 });
      this.car(k, s, M, M.train, M.livery, g.warm, at(-19.3, 0.25, -31.2, 0.02, -0.14, -0.13), { R, blind: 0.45 });
    for (let i = 0; i < 46; i++) { const z = -4 - R() * 36, v = 0.2 + R() * R() * 0.9;
      k.add(rock(1, i % 7 + 1), i % 3 ? M.rock : M.tiles, -16.8 + (R() - 0.5) * 1.6, v * 0.3, z, R() * 6, R() * 6, 0, v, v * 0.6, v);
      } for (const e of [-0.72, 0.72]) k.tube(M.steel, [[-18.4 + e, 0.1, -4], [-18 + e, 0.3, -14], [-17.2 + e, 1.1, -21], [-18 + e, 0.4, -27]], 0.06, 30);
    this.plaque(-17.42, 3.35, -6.6, Math.PI / 2 + 0.06, 2.2, 0.5, '4  PORT', '', '#ffb65c', { back: '#140d06', power: 1.4 });
  }

  // Côté est : kiosque, distributeurs, bancs, plan du réseau, campement des derniers voyageurs.
  shops(k, s, M, g, R) {
    const X = 20.4; k.box(M.green, 2.6, 0.3, 5, X, 3.2, -12, 0, 0, 0, 0.06); k.box(M.dark, 2.4, 3, 0.2, X, 1.5, -14.4, 0, 0, 0, 0); k.box(M.dark, 2.4, 3, 0.2, X, 1.5, -9.6, 0, 0, 0, 0);
      k.box(M.wood, 0.6, 1, 4.6, X - 1, 0.5, -12, 0, 0, 0, 0.03); s.box(g.warm, 0.06, 0.1, 4.2, X - 1.1, 3, -12, 0, 0, 0, 0); for (let i = 0; i < 24;
      i++) s.box([M.cloth, M.coat, M.tiles, M.red][i % 4], 0.03, 0.32, 0.24, X + 0.9, 1.3 + (i % 3) * 0.5, -14 + (i / 3 | 0) * 0.55, 0, 0, 0.1, 0);
    this.plaque(X - 1.34, 3.2, -12, -Math.PI / 2, 4.4, 0.5, 'JOURNAUX · TABAC · BONNE CHANCE', '', '#ffdf9e', { back: '#0e2a25', power: 1.3 });
    for (let i = 0; i < 4; i++) { const z = -18.4 - i * 1.5; k.box(i % 2 ? M.red : M.silver, 0.8, 2, 1.1, X + 1, 1, z, 0, 0, i === 2 ? 0.12 : 0, 0.06);
      s.box(i === 2 ? M.dark : i % 2 ? g.neon : g.green, 0.04, i % 2 ? 1.1 : 0.4, i % 2 ? 0.7 : 0.5, X + 0.58, 1.35, z, 0, 0, i === 2 ? 0.12 : 0, 0); }
    for (const [x, z, ry] of [[-11.8, -16.5, 1.57], [11.8, -16.5, 1.57], [11.8, -23.5, 1.57], [-10.6, -5.4, 0.5], [15, -5.4, 0.3]]) { const c = Math.cos(ry), d = Math.sin(ry);
      for (let i = 0; i < 4; i++) k.box(M.bench, 2, 0.06, 0.12, x + d * (i * 0.15 - 0.22), 0.48, z + c * (i * 0.15 - 0.22), 0, ry, 0, 0.015); for (let i = 0; i < 3;
      i++) k.box(M.bench, 2, 0.12, 0.05, x - d * 0.34, 0.68 + i * 0.17, z - c * 0.34, -0.15, ry, 0, 0.015);
      for (const e of [-0.8, 0.8]) k.box(M.dark, 0.08, 0.5, 0.6, x + c * e, 0.24, z - d * e, 0, ry, 0, 0.02); }
    // Le campement : couvertures, réchaud, valises, mots collés au pilier.
    for (const [x, z] of [[11, -10.6], [12.6, -11.4], [-11.4, -21.8]]) { k.box(M.coat, 0.8, 0.1, 1.9, x, 0.08, z, 0, R() * 2, 0, 0.05);
      bundle(s, M.cloth, x + 0.3, z - 0.8, 0.22, R() * 6); } for (const [x, z] of [[10.2, -9.2], [13.6, -9.8], [-10.4, -20.2], [5.6, -28.8], [-3.2, -17.6], [2.4, -13.2], [-5.5,
      -33]]) suitcase(s, R() < 0.5 ? M.coat : M.cloth, M.brass, x, z, R() * 6, R() < 0.4); barrel(k, M.rust, M.dark, 12, 0.44, -8.8, 0); sandbags(k, M.cloth, -10.6, -8.6, 0.2, 5, 3, R);
      sandbags(k, M.cloth, 10.6, -7.6, -0.2, 4, 2, R);
    for (let i = 0; i < 30; i++) { const p = PILLARS[[2, 3, 5][i % 3]], a = (R() - 0.5) * 1.6;
      s.box([M.tiles, M.cloth, M.bench][i % 3], 0.17, 0.22, 0.004, p.x + Math.sin(a) * 0.63, 1.6 + R() * 1.5, p.z + Math.cos(a) * 0.63, 0, a, (R() - 0.5) * 0.3, 0); }
    const map = this.add(sign(3.6, 2.4, (x, w, h) => { x.fillStyle = '#e4dcc6'; x.fillRect(0, 0, w, h); x.lineWidth = 9; x.lineJoin = 'round';
      for (const [c, p] of [['#b8352a', [[20, 60], [160, 60], [250, 150], [490, 150]]], ['#1f6b57', [[40, 300], [180, 300], [250, 220], [250, 20]]], ['#22508f', [[20, 180], [200, 180], [330,
      300], [490, 300]]], ['#c98a1e', [[90, 330], [90, 120], [400, 40]]]]) { x.strokeStyle = c; x.beginPath(); p.forEach(([a, b], i) => x[i ? 'lineTo' : 'moveTo'](a, b)); x.stroke();
      for (const [a, b] of p) { x.fillStyle = '#fff'; x.beginPath(); x.arc(a, b, 9, 0, 7); x.fill(); x.lineWidth = 4; x.stroke(); x.lineWidth = 9; } } x.strokeStyle = '#c11'; x.lineWidth = 6;
      for (const [a, b] of [[250, 150], [180, 300], [330, 300], [90, 120]]) { x.beginPath(); x.moveTo(a - 16, b - 16); x.lineTo(a + 16, b + 16); x.moveTo(a + 16, b - 16);
      x.lineTo(a - 16, b + 16); x.stroke(); } x.fillStyle = '#c11'; x.font = '900 34px Arial'; x.fillText('ICI, ON TIENT', 275, 215); }, { power: 0.75, light: '#fff0d0' }));
      map.position.set(SIDE - 0.76, 2.9, -26.5); map.rotation.y = -Math.PI / 2;
    this.plaque(-SIDE + 0.8, 4, -39, Math.PI / 2, 2, 0.8, 'ATTENTION', 'À LA MARCHE. À TOUT.', '#ffd27a', { power: 0.9 });
      this.plaque(0, 7.6, -1.5, 0, 9, 1, 'VOIE 1     MÉRIDIEN     VOIE 2', 'PROCHAIN TRAIN : MAINTENANT', '#ffb347', { back: '#0c0906', power: 1.3, size: 768 }); this.point(0xffb866, 60, 15, 0, 6.9, 0.4); // l'afficheur éclaire la draisine
    for (const e of [-3.8, 3.8]) bar(s, M.dark, [e, 8.1, -1.6], [e, 9.4, -1.6], 0.025, 5); for (let i = 0; i < 16; i++) { const x = (R() - 0.5) * 13, z = -5 - R() * 32;
      cable(s, M.rubber, [x, 11.6 - Math.abs(x) * 0.25, z], [x + 1 + R(), 11.2 - Math.abs(x) * 0.25, z - 1], 1 + R() * 2, 0.02); }
    this.scatter(rock(0.16, 9), M.rock, 300, (o, r) => { o.position.set((r() - 0.5) * 34, 0.02, -3.6 - r() * 36); const v = 0.2 + r() ** 5 * 3; o.scale.set(v * (0.6 + r()), v * 0.6, v);
      o.rotation.set(r() * 6, r() * 6, r() * 6); }); this.scatter(new T.BoxGeometry(0.21, 0.004, 0.29), M.tiles, 170, (o, r) => {
      o.position.set((r() - 0.5) * 34, 0.012 + r() * 0.012, -3.4 - r() * 34); o.rotation.set(0, r() * 6.3, (r() - 0.5) * 0.12); }, { cast: false });
  }

  // Caisses de fusées, posées là où la partie les place.
  boxes(M) {
    this.crates = [[-8, -20.0 + 0.85], [8, -20.0 + 0.85], [0, -30]].map(([x, z], i) => { const g = new T.Group(), b = new Kit(), tip = glow(0xff3a1c, 2.4);
      b.box(M.red, 1.1, 0.7, 0.7, 0, i < 2 ? 1 : 0.95, 0, 0, 0, 0, 0.05); b.box(M.dark, 1.16, 0.1, 0.76, 0, 0.72, 0, 0, 0, 0, 0.02); b.box(M.dark, 0.9, 0.62, 0.55, 0, 0.32, 0, 0, 0, 0, 0.04);
      b.box(M.red, 1.1, 0.08, 0.7, 0, 1.62, -0.42, -1.1, 0, 0, 0.02); for (let j = 0; j < 7; j++) {
      b.rod(M.coat, 0.04, 0.44, -0.42 + j * 0.14, 1.46, (j % 2) * 0.14 - 0.05, 0.1, 0, (j % 3 - 1) * 0.12);
      b.rod(tip, 0.043, 0.07, -0.42 + j * 0.14, 1.7, (j % 2) * 0.14 - 0.03, 0.1, 0, (j % 3 - 1) * 0.12); } this.build(b, g); const l = sign(0.9, 0.4, (c, w, h) => text(c, w, h, 'FUSÉES', {
      color: '#fff', back: '#7d1710' }), { power: 0.9, size: 192 }); l.position.set(0, 1, 0.36); g.add(l); const n = beacon(this, 0xff4a20, 0.08); n.position.set(0.46, 1.75, 0.1); g.add(n);
      g.position.set(x, 0, z); return this.add(g); });
    this.ticks.push((t, calm, dt, game) => this.crates.forEach((g, i) => { g.visible = this.alive(game, 'flare' + i); }));
  }

  // La rame folle : deux voitures aveugles, tôles ouvertes, phares crevés sauf deux.
  phantom(M) {
    const g = this.ghost = new T.Group(), k = new Kit(), s = new Kit(), hot = glow(0xffe2b0, 7), dim = glow(0xff5a2a, 1.6), at = x => new T.Matrix4().compose(new T.Vector3(x, 0, 0),
      new T.Quaternion().setFromEuler(new T.Euler(0, Math.PI / 2, 0)), new T.Vector3(1, 1, 1)); for (const x of [-11, 11]) this.car(k, s, M, M.ghost, M.rust, dim, at(x), {
      L: 21.4, blind: 0.35, R: this.random });
    for (const e of [-0.8, 0.8]) { s.rod(hot, 0.2, 0.1, 21.9, 1.25, e, 0, 0, Math.PI / 2, 0.2, 16); s.rod(hot, 0.12, 0.1, -21.9, 1.25, e, 0, 0, Math.PI / 2, 0.12, 12); } for (let i = 0;
      i < 9; i++) k.box(M.rust, 0.9, 0.03, 0.5, -20 + i * 5, 1.5 + (i % 3) * 0.6, 1.5, 0.6, 0.2 * i, 0.3, 0); this.build(k, g); this.build(s, g); g.visible = false; this.add(g);
  }
}
const DEMO = [{ x: -3.4, y: 5.4, z: -17, t: 4 }];
