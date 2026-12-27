// Last Train (M007) : on regarde vers l'arrière du convoi. Tunnels, forêt, viaduc et ville fuient vers l'horizon ; la bouche du tunnel recule dans la neige.
import { touch } from './touches.js';
import { DECK, LINE, regionAt } from '../../sim/maps/M007.js';
import { Place, T, G, NOISE, FOG, Kit, seeded, stock, pbr, glow, plumes, motes, shafts, halos, sign, text, beacon, beam, bar, pipe, railing, ladder, truss, barrel, sandbags, rock,
  cable, hose, suitcase, bundle } from './partsB.js';

// Rayons : l'astre entre les sapins ; dans le tunnel, le jour de la bouche qui s'éloigne.
const SHAFTS = { forest: [
      { from: [-21, 19, -46], to: [-6, 0, -17], r0: 0.8, r: 2.2, power: 0.07, when: 'astre', soft: 0.45 },
      { from: [-13, 20, -52], to: [0, 0, -22], r0: 0.7, r: 2, power: 0.075, when: 'astre', soft: 0.45 },
      { from: [8, 20, -54], to: [4, 0, -30], r0: 0.7, r: 2, power: 0.055, when: 'astre', soft: 0.45 },
      { from: [19, 19, -46], to: [9, 0, -18], r0: 0.8, r: 2.2, power: 0.065, when: 'astre', soft: 0.45 }], tunnel: [
      { from: [-1.5, 6, -60], to: [-3, 0, -14], r0: 1.6, r: 2.6, power: 0.06, when: 'astre', soft: 0.45 },
      { from: [1.5, 6.5, -60], to: [3.5, 0, -16], r0: 1.6, r: 2.6, power: 0.06, when: 'astre', soft: 0.45 }] };
// Longueur d'un tronçon de paysage, portée visible, niveau du ballast sous le wagon.
const CHUNK = 30, FAR = 240, LOW = -2.3, LOOP = LINE.reduce((n, [, l]) => n + l, 0);
// Plancher : tôle larmée, caillebotis d'axe, planches des bords, traces de bottes. Tout ce qui n'est pas wagon est découpé.
const DECKING = /* glsl */`
  float tz=vW.z-uTail;bool tail=vW.z<${DECK.cut.toFixed(1)}-.35;float lz=tail?tz:vW.z;
  if(abs(vW.x)>${DECK.half.toFixed(1)}||vW.z>${(DECK.front + 1.6).toFixed(1)}||(tail&&(tz<${DECK.back.toFixed(1)}||tz>${DECK.cut.toFixed(1)}-.35)))discard;
  vec2 dq=vec2(vW.x,lz);big=fbm2(dq*.13+4.);float grain=mix(.5,h21(floor(dq*90.)),smoothstep(.9,.25,fwidth(dq.x*90.)));float ax=abs(vW.x);
  vec2 pl=dq/vec2(2.77,3.6),pf=abs(fract(pl+vec2(.5,0.))-.5);float seam=max(smoothstep(.484,.494,pf.x),smoothstep(.487,.495,pf.y));vec2 rv=abs(pf-vec2(.455,.465));
    float rivet=smoothstep(.028,.016,length((fract(dq*2.8)-.5)*.36))*step(.43,max(pf.x,pf.y));
  vec2 tq=vec2(dq.x+dq.y,dq.x-dq.y)*3.4;vec2 tf=abs(fract(tq)-.5);
    float tread=smoothstep(.12,.07,mod(floor(tq.x)+floor(tq.y),2.)>.5?tf.x+max(0.,tf.y-.3)*2.:tf.y+max(0.,tf.x-.3)*2.)*smoothstep(.9,.2,fwidth(tq.x)*3.);
  diffuseColor.rgb=vec3(.135,.145,.155)*mix(.78,1.14,h21(floor(pl+vec2(.5,0.))))*(.6+.6*big+.18*grain);gDetail=.45+tread*.45+rivet*.6-seam*.6+(gDetail-.5)*.3;
    diffuseColor.rgb*=1.-seam*.6;diffuseColor.rgb+=tread*.03;gIron=.75;
  float rust=smoothstep(.5,.72,fbm2(dq*.55+13.)+seam*.12);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.16,.075,.035)*(.5+.8*grain),rust*.75);gIron*=1.-rust*.7;
  if(ax>6.9&&ax<8.05){float pk=lz/.32,id=floor(pk);float gp=smoothstep(.43,.49,abs(fract(pk)-.5));float w=n2(vec2(vW.x*3.,id*9.));
    diffuseColor.rgb=mix(vec3(.12,.075,.045),vec3(.21,.14,.085),w)*(.6+.5*h11(id*3.1))*(1.-gp*.8);gDetail=.4+w*.4-gp;gIron=0.;}
  float hz=step(8.05,ax)+step(abs(lz-(${(DECK.cut + 0.35).toFixed(2)})),.36)+step(lz,${(DECK.back + 0.6).toFixed(1)});float worn=smoothstep(.22,.55,fbm2(dq*2.5));
    diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.02),vec3(.66,.43,.03),step(.5,fract((vW.x+lz)*1.1))),clamp(hz,0.,1.)*worn*.9);
  float gut=step(abs(ax-4.55),.16);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.02)+.09*step(.5,fract(lz*6.)),gut);gDetail-=gut*step(fract(lz*6.),.5);
    ballast=step(abs(vW.z),1.5)*step(ax,8.05);diffuseColor.rgb*=1.-.35*ballast;`;
// Terrain qui défile : uS est la distance parcourue, d la position sur la ligne.
// La ville est sous la pluie : sa neige fond en plaques grises sur un sol trempé.
const [A, B] = (() => { let at = 0; for (const [kind, l] of LINE) { if (kind === 'town') return [at, at + l]; at += l; } })();
const LAND = /* glsl */`
  float d=vW.z+uS;if(d>uVia.x&&d<uVia.y)discard;float ld=mod(d,${LOOP.toFixed(1)}),thaw=smoothstep(${(A - 20).toFixed(1)},${A.toFixed(1)},ld)*(1.-smoothstep(${B.toFixed(1)},${(B + 20).toFixed(1)},ld));vec2 lp=vec2(vW.x,d);float bank=smoothstep(8.5,11.,abs(vW.x));float n=fbm2(lp*.16),m=n2(lp*2.1);
  vec3 stone=vec3(.095,.09,.088)*(.35+1.3*n2(lp*9.));vec3 snow=vec3(.60,.67,.80)*(.72+.35*n);float drift=smoothstep(.30+.34*thaw,.62+.3*thaw,n*.6+bank*.55+m*.12);snow*=1.-.42*thaw;diffuseColor.rgb=mix(stone,snow,drift);gWet=max(gWet,thaw*(1.-.6*drift));
    gDetail=mix(n2(lp*9.)*1.6,.5+(m-.5)*.5+n*.6,drift);
  float shrub=smoothstep(.66,.72,fbm2(lp*.8+31.))*bank;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.05,.045,.04),shrub*.7);`;

export default class LastTrain extends Place {
  zone() { return 'convoi'; }
  constructor(ctx) {
    super('M007', ctx); const R = this.random, k = new Kit(), s = new Kit(), q = this.quality;
    this.sky = {
      hours: [[1, { sun: [-0.2, 0.3, -1], sunColor: [0.9, 1.15, 1.7], zenith: [0.012, 0.026, 0.062], horizon: [0.10, 0.17, 0.30], night: 0.85 }], [6, {
        sun: [-0.05, 0.12, -1], sunColor: [2.4, 1.05, 0.6], zenith: [0.03, 0.05, 0.11], horizon: [0.46, 0.25, 0.22], night: 0.3 }], [10, {
        sun: [0.12, 0.2, -1], sunColor: [1.9, 1.45, 1.0], zenith: [0.07, 0.12, 0.22], horizon: [0.5, 0.46, 0.46], night: 0.05 }]],
      light: 1.15, fill: 0.55, fillColor: [0.6, 0.75, 1], ambient: 0.85, env: 1, fog: 0.4, fogTop: 22, city: 0, moon: true, stars: 1, genesis: 0, wind: 1.5, rays: 0.7, ground: 0,
        shadow: 24, frontFrom: [0, 1], floor: [0.06, 0.08, 0.12], shelter: [],
      look: { shadow: [0.94, 1.0, 1.1], light: [1.05, 1.0, 0.94], sat: 1.12, exposure: 1.15 }
    };
    this.view = { shop: { pos: [5.4, 3.4, 5.2], look: [-1.6, 1.8, -20] } }; this.open = { light: 1.15, fill: 0.55, ambient: 0.85, env: 1, fog: 0.4 };
    const M = this.M = stock({
      plate: 0x5b6468, green: ['plate', 0x3d4d46], silver: ['plate', 0x8a9297], steel: true, dark: true, rust: true, rubber: true, wood: 0x3a2c22, planks: 0x5a412d, hazard: true,
        grate: true, cloth: 0x5e5a45, coat: ['cloth', 0x743b2e], red: ['paint', 0x8c2018], yellow: ['paint', 0xb0790f],
      glass: true, concrete: 0x77787c, stone: ['blocks', 0x5e5f66], bricks: 0x5b3129, tiles: 0x6f6d68, rock: 0x4d4f57, slate: ['tiles', 0x2b3039], burnt: true
    }); M.rail = M.steel;
    const g = this.g = { warm: glow(0xffb25e, 4), window: glow(0xffa548, 2.3), red: glow(0xff2412, 5), cold: glow(0xb9d8ff, 3), green: glow(0x43f0a4, 3) };
    this.uS = { value: 0 }; this.uTail = { value: 0 }; this.uVia = { value: new T.Vector2(1e9, 1e9) }; this.inside = 0;

    // --- Wagons ------------------------------------------------------------------------------------
    this.floor(DECKING, { dirt: 0.25, size: 130, polish: 0.12, puddles: 0.55, roughness: 0.62 }, { head: 'uniform float uTail;float gIron=0.;', uniforms: {
      uTail: this.uTail }, metal: 'metalnessFactor=gIron;' }); this.rails(k, M, { sleeper: 0.9 });
    this.wagon(k, s, M, g, R); this.stories(k, s, M, g, R); touch('M007', this, s); this.build(k); this.build(s); this.tail(M, g, R); this.lever(M);

    // --- Paysage ------------------------------------------------------------------------------------
    const land = pbr({ color: 0xffffff, roughness: 0.9 }, { key: 'M007 terrain', color: LAND, bump: 0.05, vary: 0, grime: 0, pars: 'uniform float uS;uniform vec2 uVia;', uniforms: {
      uS: this.uS, uVia: this.uVia } }); this.land = this.mesh(new T.PlaneGeometry(420, 300).rotateX(-Math.PI / 2), land, 0, LOW - 0.35, -110); this.land.receiveShadow = true;
    this.trackway(M); this.tunnel(M, g, R); this.pools = { forest: this.pool(3, 3, (kit, i) => this.forest(kit, M, g, i)), viaduct: this.pool(2, 4, (kit, i) => this.viaduct(kit, M, g,
      i)), town: this.pool(3, 3, (kit, i) => this.town(kit, M, g, i)) }; this.horizon(M);

    // --- Lumières qui passent, fumée de la locomotive, neige soulevée -----------------------------------
    this.passing = [0, 1, 2].map(() => this.point(0xffa850, 0, 24, 0, 6, 0)); this.tailLight = this.point(0xff2a14, 60, 12, 0, 2.4, DECK.cut - 1.5);
      this.mastLight = [-1, 1].map(e => this.point(0xffc07a, 45, 18, e * 6.6, 4.6, -11.5));
    this.smoke = this.add(plumes([{ x: -3, y: 8.5, z: 12, r: 1.8, h: 5, n: q ? 26 : 14, dx: 4, dz: -95, lit: 0xff7a2e, power: 0.22, dark: 0x1c2029, speed: 0.17, grow: 3.4 }], {
      opacity: 0.42 })); this.add(motes({ count: q ? 150 : 70, at: [0, 5, -24], box: [22, 9, 70], size: 0.05, color: [1, 0.42, 0.1], power: 4.5, vel: [0.3, 0.2, -22], sway: 0.5,
      twinkle: 0.6 }));
    this.powder = this.add(motes({ count: q ? 420 : 200, at: [0, 0.2, -40], box: [44, 7, 110], size: 0.055, color: [0.7, 0.82, 1], power: 0.8, vel: [0.8, 0.1, -20], sway: 0.4 }));
    this.wake = this.add(plumes([-6.5, -2, 2, 6.5].map(x => ({ x, y: LOW + 0.2, z: DECK.back - 1, r: 1.2, h: 2.6, n: 8, dz: -34, dx: x * 0.5, dark: 0x5d6c84, speed: 0.4, grow: 3.2 })),
      { opacity: 0.32 })); this.cones = this.add(shafts([-1, 1].map(e => ({ from: [e * 6.6, 5, -11.5], to: [e * 3.4, 0, -17], r0: 0.12, r: 3.2, color: 0xffc78a, power: 2 }))));

    this.ticks.push((t, calm, dt, game, site) => {
      const S = site?.distance ?? 202 + (calm ? 0 : Math.sin(t * 0.25) * 6), here = regionAt(S); this.uS.value = ((S % LOOP) + LOOP) % LOOP; this.S = S; const base = S - this.uS.value;
        this.uTail.value = site?.tailZ ?? 0; this.tailCar.position.z = this.uTail.value; this.tailCar.visible = this.uTail.value > -FAR;
        this.tailLight.position.z = DECK.cut - 1.5 + this.uTail.value; this.tailLight.intensity = this.uTail.value > -60 ? 60 : 0;
      // Tronçons : chaque numéro reçoit le décor de sa région.
      const used = { forest: 0, viaduct: 0, town: 0 }; for (const p of Object.values(this.pools)) for (const o of p) o.visible = false; let via = null, tun = null;
        const first = Math.floor((S - FAR) / CHUNK), last = Math.floor((S + 24) / CHUNK);
      for (let n = first; n <= last; n++) { const r = regionAt(n * CHUNK + 1); if (r.kind === 'tunnel') { tun = r; continue; } if (r.kind === 'viaduct') via = r;
        const pool = this.pools[r.kind], v = pool.variants, want = ((n * 7) % v + v) % v; let o = pool.find(c => !c.visible && c.variant === want) ?? pool.find(c => !c.visible);
        if (!o) continue; o.visible = true; o.position.z = n * CHUNK - S; used[r.kind]++; }
      if (via) this.uVia.value.set(via.start - base, via.end - base); else this.uVia.value.set(1e9, 1e9); this.valley.visible = !!via;
      const T0 = this.tube; T0.visible = !!tun; if (tun) { const a = tun.start - S, b = tun.end - S; T0.position.z = b; T0.scale.z = tun.end - tun.start; this.gate.visible = b < 14;
        this.gate.position.z = b; this.back.visible = a > -FAR; this.back.position.z = a; this.sky.shelter = [[-12, a, 12, b, 10]]; const n0 = Math.ceil((tun.start + 0.1) / 5); for (let i = 0;
        i < this.ribs.count; i++) { const m = Math.floor((S - 175) / 5) + i, on = m >= n0 && m * 5 < tun.end - 0.5; this.hold.position.set(0, on ? 0 : -500, m * 5 - S);
        this.hold.updateMatrix(); this.ribs.setMatrixAt(i, this.hold.matrix); if (i < this.bulbs.count) {
        const w = Math.floor((S - 175) / 10) + i, lit = w * 10 > tun.start && w * 10 < tun.end - 1 && (w * 13) % 7 !== 3; this.hold.position.set(0, lit ? 0 : -500, w * 10 - S);
        this.hold.updateMatrix(); this.bulbs.setMatrixAt(i, this.hold.matrix); } } this.ribs.instanceMatrix.needsUpdate = this.bulbs.instanceMatrix.needsUpdate = true; } else {
        this.gate.visible = this.back.visible = false; if (this.sky.shelter.length) this.sky.shelter = []; }
      this.ribs.visible = this.bulbs.visible = !!tun; this.ties.position.z = -((S % 0.8) + 0.8) % 0.8;
      const in_ = here.kind === 'tunnel' ? 1 : 0; this.inside += (in_ - this.inside) * Math.min(1, dt * 5); const o = this.open, i = this.inside; Object.assign(this.sky, {
        shafts: i > 0.5 ? this.gate.visible ? SHAFTS.tunnel : [] : here.kind === 'forest' ? SHAFTS.forest : [], light: o.light * (1 - i * 0.9), fill: o.fill * (1 - i * 0.55), ambient: o.ambient * (1 - i * 0.6), env: o.env * (1 - i * 0.7), fog: o.fog * (1 + i * 0.5) });
        this.powder.visible = i < 0.6 && here.kind !== 'town';
      // Trois lumières courent d'une lampe à l'autre : la salle pulse au rythme du train.
      const gap = here.kind === 'tunnel' ? 10 : 30, lampAt = Math.floor((S + 6) / gap); this.passing.forEach((l, j) => {
        const D = (lampAt - j) * gap, r = regionAt(D), z = D - S, on = r.kind === 'tunnel' ? 120 : r.kind === 'town' ? 90 : r.kind === 'viaduct' ? 55 : 0;
        l.position.set(r.kind === 'tunnel' ? 0 : D % 60 ? 11 : -11, r.kind === 'tunnel' ? 8 : 4, z); l.intensity = on * Math.min(1, Math.max(0, (z + 42) / 14)); });
      // Le convoi vit : tangage des chaînes et des lampes, secousse aux changements de région.
      const j = calm ? 0 : (site?.jolt ?? 0), live = site ? (site.moving ? 1 : 0.15) : 1;
        for (const h of this.swing) h.rotation.z = Math.sin(t * 2.3 + h.position.z) * 0.07 * live + Math.sin(t * 19) * 0.22 * j; this.wake.visible = live > 0.5;
        g.red.color.setRGB(5, 0.4, 0.2).multiplyScalar(0.55 + 0.45 * Math.sin(t * 5)); this.warn(t, game);
    });
  }
  warn(t, game) { const on = (game?.telegraphs ?? []).some(o => o.kind === 'jolt'); this.alarmM.color.setRGB(5, 2.2, 0.2).multiplyScalar(on ? (Math.sin(t * 16) > 0 ? 1.1 : 0.1) : 0.08); }

  // Wagon de tête : longerons, ranchers et chaînes, mâts de lampes, deux abris, paroi blindée de la voiture des civils derrière la pilote.
  wagon(k, s, M, g, R) {
    const { half: H, front: F, cut: C } = DECK, L = F + 1.6 - C, mid = (F + 1.6 + C) / 2; k.box(M.dark, H * 2 - 0.1, 0.9, L - 0.1, 0, -0.52, mid, 0, 0, 0, 0.05);
      for (const e of [-1, 1]) { k.box(M.green, 0.24, 0.62, L, e * (H + 0.08), -0.24, mid, 0, 0, 0, 0.06); k.box(M.rust, 0.5, 0.12, L, e * (H - 0.05), 0.06, mid, 0, 0, 0, 0.03); }
    for (const z of [2, -4, -15, -21, -26.5]) for (const x of [-5.2, -2.2, 2.2, 5.2]) k.rod(M.steel, 0.52, 0.2, x, LOW + 0.55, z, 0, 0, Math.PI / 2, 0.52, 18); this.swing = [];
      this.alarmM = glow(0xffa020, 4);
    for (const e of [-1, 1]) { const zs = [6, 2, -2, -6, -10, -14, -18, -22, -26, -29.2]; zs.forEach((z, i) => { k.box(M.green, 0.2, 1.05, 0.2, e * (H - 0.02), 0.6, z, 0, 0, 0, 0.05);
      k.box(M.yellow, 0.24, 0.12, 0.24, e * (H - 0.02), 1.08, z, 0, 0, 0, 0.03); if (i && i !== 6) for (const y of [0.55, 0.98]) cable(s, M.steel, [e * (H - 0.02), y, zs[i - 1]],
      [e * (H - 0.02), y, z], 0.16, 0.022, 14); s.box(i % 2 ? g.red : g.warm, 0.06, 0.07, 0.12, e * (H + 0.22), -0.12, z, 0, 0, 0, 0); }); }
    // Mâts articulés et leurs projecteurs.
    for (const e of [-1, 1]) { k.box(M.green, 0.5, 0.3, 0.5, e * 7.5, 0.15, -11.5, 0, 0, 0, 0.05); k.rod(M.steel, 0.09, 5, e * 7.5, 2.6, -11.5, 0, 0, 0, 0.07, 10);
      bar(k, M.steel, [e * 7.5, 4.95, -11.5], [e * 6.3, 5.3, -11.5], 0.05, 8); const h = new T.Group(), b = new Kit(); b.box(M.dark, 0.6, 0.34, 0.4, 0, -0.3, 0, 0.5, 0, 0, 0.07);
      b.box(g.warm, 0.48, 0.24, 0.03, 0, -0.42, 0.16, 0.5 + Math.PI, 0, 0, 0); b.rod(M.steel, 0.02, 0.24, 0, -0.1, 0); this.build(b, h); h.position.set(e * 6.4, 5.28, -11.5);
      this.swing.push(this.add(h)); s.box(this.alarmM, 0.2, 0.16, 0.2, e * 7.5, 5.2, -11.5, 0, 0, 0, 0.04); cable(s, M.rubber, [e * 7.5, 4.8, -11.5], [e * 7.9, 1, -6], 0.5, 0.025); }
    // Abris : caisse de munitions bâchée, treuil de manœuvre.
    const [a, w] = this.map.obstacles; k.box(M.planks, 1.9, 1.1, 1.6, a.x, 0.56, a.z, 0, 0.12, 0, 0.04); k.box(M.planks, 1.2, 0.8, 1.2, a.x - 0.2, 1.52, a.z + 0.1, 0, -0.2, 0, 0.04);
      for (const d of [-0.75, 0.75]) k.box(M.dark, 0.09, 1.16, 1.68, a.x + d, 0.57, a.z - d * 0.12, 0, 0.12, 0, 0.02);
      k.box(M.cloth, 2, 0.07, 1.3, a.x + 0.1, 1.98, a.z, 0.06, -0.15, 0.05, 0.03); for (let i = 0; i < 5;
      i++) s.rod(M.yellow, 0.05, 0.36, a.x - 0.5 + i * 0.16, 2.2, a.z + 0.2, 0, 0, 0.05 * i);
    k.box(M.green, 2.1, 0.3, 1.7, w.x, 0.2, w.z, 0, 0, 0, 0.05); for (const e of [-0.85, 0.85]) k.rod(M.green, 0.85, 0.14, w.x + e, 1.05, w.z, 0, 0, Math.PI / 2, 0.85, 24);
      k.rod(M.dark, 0.55, 1.6, w.x, 1.05, w.z, 0, 0, Math.PI / 2, 0.55, 20); for (let i = 0; i < 9;
      i++) k.add(new T.TorusGeometry(0.6, 0.05, 6, 22), M.steel, w.x - 0.64 + i * 0.16, 1.05, w.z, 0, Math.PI / 2, 0); k.box(M.red, 0.5, 0.5, 0.7, w.x + 1.15, 1.1, w.z, 0, 0, 0, 0.06);
      hose(s, M.steel, [w.x - 0.2, w.z + 0.6], [0.3, C + 0.7], 0.035, R, 0.6);
    // Voiture des civils : paroi blindée, porte, hublots chauds, échelle, cheminée.
    const z = F + 2.4; k.box(M.green, H * 2 + 0.4, 4.6, 0.5, 0, 2.2, z, 0, 0, 0, 0.12);
      k.add(new T.CylinderGeometry(H + 0.2, H + 0.2, 0.5, 30, 1, false, -Math.PI / 2, Math.PI), M.green, 0, 4.4, z, Math.PI / 2, 0, 0, 1, 1, 0.24);
      k.box(M.dark, 1.7, 2.9, 0.2, 0, 1.45, z - 0.25, 0, 0, 0, 0.06); for (const x of [-6, -3.6, 3.6, 6]) { k.box(M.silver, 1.6, 1.3, 0.2, x, 2.5, z - 0.24, 0, 0, 0, 0.12);
      s.box(g.window, 1.2, 0.9, 0.05, x, 2.5, z - 0.35, 0, 0, 0, 0); for (const e of [-0.3, 0.3]) s.box(M.dark, 0.07, 0.94, 0.08, x + e, 2.5, z - 0.38, 0, 0, 0, 0);
      } ladder(s, M.steel, -7.6, 0, 5, z - 0.4); s.box(g.green, 0.5, 0.12, 0.06, 0, 3.15, z - 0.36, 0, 0, 0, 0); k.rod(M.dark, 0.3, 3, -3, 6.8, z + 1, 0, 0, 0, 0.36, 14);
    // Attelage et tuyaux de frein à la coupe.
    for (const x of [-2.6, 2.6]) { k.rod(M.steel, 0.32, 0.5, x, -0.35, C - 0.1, Math.PI / 2, 0, 0, 0.32, 16);
      s.tube(M.rubber, [[x + 0.6, -0.1, C], [x + 0.7, -0.5, C - 0.4], [x + 0.6, -0.1, C - 0.8]], 0.05, 12); } k.box(M.steel, 0.5, 0.24, 1.2, 0, -0.3, C - 0.3, 0, 0, 0, 0.06);
  }

  // Dernier wagon, qui peut partir seul : citerne basse, ridelles, feux rouges, drapeau de queue.
  tail(M, g, R) {
    const t = this.tailCar = new T.Group(), k = new Kit(), s = new Kit(), { half: H, cut: C, back: B } = DECK, a = C - 0.45, L = a - B, mid = (a + B) / 2; t.userData.chunk = true;
      k.box(M.dark, H * 2 - 0.1, 0.9, L, 0, -0.52, mid, 0, 0, 0, 0.05); for (const e of [-1, 1]) { k.box(M.rust, 0.24, 0.62, L, e * (H + 0.08), -0.24, mid, 0, 0, 0, 0.06);
      for (const z of [-31, -34, -37, -40, -42.6]) k.box(M.rust, 0.2, 1, 0.2, e * H, 0.5, z, 0, 0, 0, 0.05);
      for (const y of [0.5, 0.94]) cable(s, M.steel, [e * H, y, -31], [e * H, y, -42.6], 0.35, 0.022, 24); }
    for (const x of [-5.2, -2.2, 2.2, 5.2]) for (const z of [-33, -39.5]) k.rod(M.steel, 0.52, 0.2, x, LOW + 0.55, z, 0, 0, Math.PI / 2, 0.52, 18); const o = this.map.obstacles[2];
      barrel(k, M.red, M.dark, o.x - 0.35, 0.45, o.z, 0); barrel(k, M.rust, M.dark, o.x + 0.4, 0.45, o.z + 0.2, 1); barrel(k, M.red, M.dark, o.x, 1.32, o.z + 0.1, 2);
      barrel(k, M.rust, M.dark, o.x + 0.1, 0.45, o.z - 0.5, 1);
    for (const e of [-1, 1]) { k.box(M.dark, 0.3, 1.9, 0.3, e * 7.4, 0.95, B + 0.3, 0, 0, 0, 0.05); s.rod(g.red, 0.17, 0.12, e * 7.4, 1.75, B + 0.5, Math.PI / 2, 0, 0, 0.17, 14);
      s.rod(g.red, 0.17, 0.12, e * 7.4, 1.75, B + 0.1, Math.PI / 2, 0, 0, 0.17, 14); } k.box(M.yellow, 14.6, 0.14, 0.14, 0, 1.05, B + 0.3, 0, 0, 0, 0.03); for (let i = 0; i < 4;
      i++) k.box(M.planks, 1.2, 0.8, 1, -6 + (i % 2) * 1.35, 0.42 + (i / 2 | 0) * 0.82, -40.6 + (i / 2 | 0) * 0.2, 0, R() * 0.3, 0, 0.04); this.build(k, t); this.build(s, t);
    const p = sign(4.4, 0.8, (c, w, h) => { c.fillStyle = '#12161a'; c.fillRect(0, 0, w, h); text(c, w, h, 'DERNIÈRE VOITURE', { color: '#ffd9a0', y: 0.36, tall: 0.42 });
      text(c, w, h, 'après nous, plus personne ne passe', { color: '#ffd9a0', y: 0.76, tall: 0.22, font: '700 60px Arial' }); }, { power: 0.8, light: '#ffd9a0' });
      p.position.set(0, 1.5, B + 0.42); t.add(p); this.add(t);
  }
  lever(M) {
    const g = this.coupling = new T.Group(), b = new Kit(), l = new T.Group(), h = new Kit(), z = DECK.cut + 0.5; b.box(M.red, 0.9, 0.7, 0.55, 0, 0.35, 0, 0, 0, 0, 0.06);
      b.box(M.hazard, 0.94, 0.14, 0.58, 0, 0.1, 0, 0, 0, 0, 0.02); b.add(new T.TorusGeometry(0.34, 0.05, 8, 20, Math.PI), M.steel, 0, 0.72, 0, 0, Math.PI / 2, 0); this.build(b, g);
      h.rod(M.steel, 0.05, 1.1, 0, 0.55, 0); h.box(M.red, 0.12, 0.4, 0.12, 0, 1.12, 0, 0, 0, 0, 0.04); this.build(h, l); l.position.y = 0.6; l.rotation.x = 0.45; g.add(l);
      const c = beacon(this, 0xffb020, 0.12); c.position.set(0.55, 1.05, 0); g.add(c); g.position.set(0, 0, z); this.add(g);
    this.ticks.push((t, calm, dt, game) => { const on = this.alive(game, 'coupling'); c.visible = on; l.rotation.x += ((on ? 0.45 : -0.9) - l.rotation.x) * Math.min(1, dt * 8); });
  }

  // Les passagers ont laissé leurs affaires dehors : il fallait faire de la place dedans.
  stories(k, s, M, g, R) {
    for (const [x, z, f] of [[-6.4, 3.6, 0], [-6.9, 2.6, 1], [-6.2, 2, 0], [6.6, 3.8, 0], [6.9, 2.9, 1], [6.2, -4.6, 0], [-6.8, -16.4, 1], [5.9, -18, 0]]) suitcase(s,
      R() < 0.4 ? M.coat : R() < 0.5 ? M.cloth : M.dark, M.steel, x, z, R() * 6, !!f); for (const [x, z] of [[-5.6, 3], [6.9, 1.6], [-7, -5.4]]) bundle(s, M.coat, x, z, 0.32, R() * 6);
    k.box(M.wood, 0.5, 0.5, 0.5, -7.55, 0.26, -8.2, 0, 0.4, 0, 0.03); k.add(new T.SphereGeometry(0.17, 12, 9), M.coat, -7.55, 0.68, -8.2);
      k.add(new T.SphereGeometry(0.12, 12, 9), M.coat, -7.55, 0.92, -8.18); for (const e of [-0.09, 0.09]) k.add(new T.SphereGeometry(0.045, 8, 6), M.coat, -7.55 + e, 1.02, -8.18);
    sandbags(k, M.cloth, -5.6, -5.2, 0.1, 4, 3, R); sandbags(k, M.cloth, 5.8, -5.4, -0.1, 4, 3, R); barrel(k, M.burnt, M.rust, 6.9, 0.44, -25.4, 0);
      s.add(new T.SphereGeometry(0.24, 10, 6), g.window, 6.9, 0.82, -25.4, 0, 0, 0, 1, 0.5, 1); this.add(halos([{ x: 6.9, y: 1, z: -25.4, size: 1.6, color: 0xff8a30, power: 1.6 }]));
    const p = this.plaque(-5.2, 0.98, -20.98 + 0.96, 0.12, 1.5, 0.5, 'POUDRE SÈCHE', 'merci de ne pas fumer', '#ffd27a', { back: '#2a1d12', power: 0.7 }); p.position.x = -3.3;
      p.position.y = 0.6; this.plaque(0, 0.36, DECK.cut + 0.8, 0, 0.8, 0.24, 'TIRER = ADIEU', '', '#fff', { back: '#7d1710', power: 0.9, size: 192 });
  }

  // Quatre files de rails qui filent vers le point de fuite, traverses qui défilent.
  trackway(M) {
    const k = new Kit(); for (const x of [-5.92, -4.48, -2.92, -1.48, 1.48, 2.92, 4.48, 5.92]) { k.box(M.steel, 0.09, 0.09, 260, x, LOW + 0.04, -100, 0, 0, 0, 0);
      k.box(M.rust, 0.05, 0.14, 260, x, LOW - 0.06, -100, 0, 0, 0, 0); } this.build(k); const n = 250, m = this.ties = new T.InstancedMesh(new T.BoxGeometry(13.4, 0.16, 0.3), M.wood, n),
      o = new T.Object3D(); for (let i = 0; i < n; i++) { o.position.set(0, LOW - 0.2, 14 - i * 0.8); o.updateMatrix(); m.setMatrixAt(i, o.matrix); } m.receiveShadow = true;
      m.frustumCulled = false; this.add(m);
  }
  pool(variants, copies, make) { const list = []; list.variants = variants; for (let v = 0; v < variants; v++) { const kit = new Kit(); make(kit, v);
    const proto = kit.build(new T.Group()); this.luminous(kit, proto); for (let c = 0; c < copies; c++) { const g = c ? proto.clone() : proto; g.children.forEach((o, i) => {
    if (proto.children[i].userData.light) o.userData.light = proto.children[i].userData.light; }); g.variant = v; g.visible = false; g.userData.chunk = true; g.name = 'M007 tronçon';
    list.push(this.add(g)); } } return list; }

  // Forêt : sapins chargés de neige, congères, poteaux télégraphiques, signal, souches.
  forest(k, M, g, v) {
    const R = seeded(77 + v * 31), N = this.needles ??= pbr({ color: 0x1b2c27, roughness: 0.95 }, {
      scale: 2.2, bump: 0.05, vary: 0.8, color: `float sn=smoothstep(.15,.75,normalize(vWN).y+(n3(vW*1.7+vec3(0.,0.,0.))-.5)*.9);
      diffuseColor.rgb=mix(diffuseColor.rgb*(.4+gDetail),vec3(.62,.70,.84),sn*.9);`, key: 'sapin' }), snow = this.snowM ??= pbr({ color: 0xa9b8d2, roughness: 0.92 }, {
      scale: 0.7, bump: 0.04, vary: 0.2, grime: 0 });
    for (let i = 0; i < 30; i++) { const e = i % 2 ? 1 : -1, x = e * (11.5 + R() * R() * 50 + R() * 2), z = R() * CHUNK, h = 6 + R() * 9, r = h * 0.2, tiers = 6;
      k.rod(M.wood, 0.16 + h * 0.012, h * 0.4, x, LOW + h * 0.16, z, 0, 0, 0, 0.12, 6); for (let j = 0; j < tiers; j++) {
      const f = j / tiers, c = new T.ConeGeometry(r * (1.08 - f * 0.88), h * 0.27, 9, 2, true), p = c.attributes.position; for (let n = 0; n < p.count; n++) {
      const a = Math.atan2(p.getZ(n), p.getX(n)), low = 0.5 - p.getY(n) / (h * 0.27), w = 1 + Math.sin(a * 5 + j * 2 + i) * 0.17 * low; p.setX(n, p.getX(n) * w); p.setZ(n, p.getZ(n) * w);
      p.setY(n, p.getY(n) - Math.abs(Math.sin(a * 4.5 + j + i)) * 0.09 * h * low * 0.6); } c.computeVertexNormals();
      k.add(c, N, x + (R() - 0.5) * 0.1, LOW + h * (0.24 + f * 0.7), z, (R() - 0.5) * 0.06, R() * 6, 0); } }
    for (let i = 0; i < 9; i++) { const e = i % 2 ? 1 : -1; k.add(new T.SphereGeometry(1, 12, 7), snow, e * (10 + R() * 9), LOW - 0.5, R() * CHUNK, 0, R() * 3, 0, 2 + R() * 3,
      0.7 + R() * 0.9, 1.5 + R() * 3); } for (let i = 0; i < 6; i++) k.add(rock(1, i + v * 7, 2), i % 2 ? M.rock : snow, (i % 2 ? 1 : -1) * (12 + R() * 12), LOW, R() * CHUNK, 0, R() * 6, 0,
      0.8 + R() * 1.6);
    k.rod(M.wood, 0.14, 7.6, -10.4, LOW + 3.6, 15, 0, 0, 0.02, 0.1, 8); for (const y of [6.4, 7]) { k.box(M.wood, 2, 0.12, 0.12, -10.4, LOW + y, 15, 0, 0, 0, 0.02);
      for (const x of [-0.8, 0.8]) k.rod(M.glass, 0.06, 0.16, -10.4 + x, LOW + y + 0.12, 15);
      } for (const [x, y] of [[-11.2, 6.6], [-9.6, 6.6], [-11.2, 7.2], [-9.6, 7.2]]) for (const [a, b] of [[0, 15], [15, 30]]) { const f = z => LOW + y - (z === 15 ? 0 : 0.5);
      k.tube(M.rubber, [[x, f(a), a], [x, (f(a) + f(b)) / 2 - 0.12, (a + b) / 2], [x, f(b), b]], 0.018, 8); }
    if (v === 1) { k.rod(M.dark, 0.12, 5.6, 10.2, LOW + 2.8, 9, 0, 0, 0, 0.1, 8); k.box(M.dark, 0.6, 1.3, 0.3, 10.2, LOW + 5.6, 9, 0, 0, 0, 0.08);
      k.rod(g.red, 0.14, 0.08, 10.2, LOW + 5.95, 9.2, Math.PI / 2, 0, 0, 0.14, 12); k.rod(M.glass, 0.14, 0.08, 10.2, LOW + 5.4, 9.2, Math.PI / 2, 0, 0, 0.14, 12); } if (v === 2) {
      k.box(M.planks, 5, 3, 4, 17, LOW + 1.4, 20, 0, 0.3, 0, 0.04); for (const e of [-1, 1]) k.box(snow, 5.8, 0.3, 3, 17 + e * 0.35, LOW + 3.7, 20 + e * 1.15, e * 0.6, 0.3, 0, 0.1);
      k.box(g.window, 0.9, 0.9, 0.1, 14.9, LOW + 1.7, 21.4, 0, 0.3, 0, 0); k.box(M.bricks, 0.6, 1.8, 0.6, 18.4, LOW + 4.6, 20.4, 0, 0.3, 0, 0.03); }
  }
  // Viaduc : tablier de pierre, parapet crénelé, réverbères, piles qui plongent dans la vallée.
  viaduct(k, M, g, v) {
    const R = seeded(301 + v * 17); k.box(M.stone, 22, 1.6, CHUNK, 0, LOW - 1.1, CHUNK / 2, 0, 0, 0, 0); for (const e of [-1, 1]) {
      k.box(M.stone, 0.7, 1.1, CHUNK, e * 10.6, LOW + 0.3, CHUNK / 2, 0, 0, 0, 0.05); k.box(M.concrete, 1, 0.24, CHUNK, e * 10.6, LOW + 0.94, CHUNK / 2, 0, 0, 0, 0.06);
      k.box(M.stone, 1.1, 0.5, CHUNK, e * 11, LOW - 0.5, CHUNK / 2, 0, 0, 0, 0.08); for (let i = 0; i < 4; i++) { if (v === 1 && e > 0 && i === 2) continue; const z = 3.75 + i * 7.5;
      k.box(M.stone, 1.1, 1.6, 1.1, e * 10.6, LOW + 0.55, z, 0, 0, 0, 0.08); k.box(M.concrete, 1.3, 0.22, 1.3, e * 10.6, LOW + 1.44, z, 0, 0, 0, 0.06); }
      k.rod(M.dark, 0.09, 5, e * 10.6, LOW + 3.9, e > 0 ? 3.75 : 18.75, 0, 0, 0, 0.06, 8); k.box(M.dark, 1, 0.1, 0.1, e * 10.1, LOW + 6.4, e > 0 ? 3.75 : 18.75, 0, 0, 0, 0.02);
        k.add(new T.SphereGeometry(0.22, 12, 9), g.warm, e * 9.7, LOW + 6.15, e > 0 ? 3.75 : 18.75); }
    k.box(M.stone, 15, 44, 5, 0, LOW - 23, 15, 0, 0, 0, 0.1); k.box(M.stone, 18, 2, 6.6, 0, LOW - 4.2, 15, 0, 0, 0, 0.1); for (let i = 0; i < 9; i++) {
      const a = Math.PI * (i + 0.5) / 9; k.box(M.stone, 20, 1.2, 4.3, 0, LOW - 14.6 + Math.sin(a) * 12.4, 30 - Math.cos(a) * 12.4, a - Math.PI / 2, 0, 0, 0); } if (v === 1) for (let i = 0;
      i < 8; i++) k.add(rock(1, i + 3), M.stone, 9 + R() * 2.4, LOW - 0.1, 17 + R() * 4, R() * 6, R() * 6, 0, 0.3 + R() * 0.5);
  }
  // Ville abandonnée au bord des voies : façades serrées, quai couvert, château d'eau, quelques fenêtres encore chaudes.
  town(k, M, g, v) {
    const R = seeded(911 + v * 53), snow = this.slushM ??= pbr({ color: 0x76818f, roughness: 0.6 }, { scale: 0.7, bump: 0.04, vary: 0.2, grime: 0 });
    for (const e of [-1, 1]) { let z = 0.4; while (z < CHUNK - 5) { const w = 5 + R() * 4, h = 6 + R() * 7, d = 7 + R() * 4, x = e * (15.5 + R() * 2 + d / 2), m = [M.bricks, M.concrete,
      M.tiles, M.stone][R() * 4 | 0], c = z + w / 2, fx = x - e * d / 2; k.box(m, d, h, w - 0.3, x, LOW + h / 2 - 0.4, c, 0, 0, 0, 0.05);
      k.box(M.concrete, d + 0.5, 0.3, w, x, LOW + h - 0.4, c, 0, 0, 0, 0.05); k.box(snow, d + 0.6, 0.3, w + 0.1, x, LOW + h - 0.14, c, 0, 0, 0, 0.12); if (R() < 0.65) {
      for (const s of [-1, 1]) k.box(M.slate, d + 0.3, 0.2, w * 0.66, x, LOW + h + w * 0.17, c + s * w * 0.24, s * 0.65, 0, 0, 0.02);
      k.box(snow, d + 0.2, 0.18, w * 0.6, x, LOW + h + w * 0.2, c + w * 0.23, 0.65, 0, 0, 0.05); } k.box(M.bricks, 0.7, 2, 0.7, x, LOW + h + 1.4, c + w * 0.2, 0, 0, 0, 0.03);
      const nx = Math.max(2, w / 1.7 | 0), ny = Math.max(1, (h - 1.4) / 2.5 | 0); for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) {
        const wz = c + (i - (nx - 1) / 2) * w / (nx + 0.3), wy = LOW + 1.4 + j * 2.5; k.box(M.concrete, 0.2, 1.7, 1.15, fx, wy, wz, 0, 0, 0, 0.03);
        k.box(R() < 0.2 ? g.window : M.glass, 0.24, 1.4, 0.86, fx, wy, wz, 0, 0, 0, 0); k.box(M.dark, 0.27, 1.42, 0.05, fx, wy, wz, 0, 0, 0, 0);
        k.box(snow, 0.34, 0.09, 1.2, fx - e * 0.05, wy - 0.86, wz, 0, 0, 0, 0.03); } z += w; } }
    const e = v === 1 ? -1 : 1; if (v < 2) { k.box(M.concrete, 4, 1.1, CHUNK - 1, e * 11.4, LOW + 0.1, CHUNK / 2, 0, 0, 0, 0.06);
      k.box(snow, 3.4, 0.14, CHUNK - 1.4, e * 11.8, LOW + 0.7, CHUNK / 2, 0, 0, 0, 0.05); k.box(M.slate, 4.2, 0.16, CHUNK - 3, e * 11.9, LOW + 5, CHUNK / 2, 0, 0, e * 0.12, 0.03);
      k.box(snow, 4.1, 0.16, CHUNK - 3.2, e * 11.95, LOW + 5.15, CHUNK / 2, 0, 0, e * 0.12, 0.05); for (let i = 0; i < 5; i++) { const z = 3 + i * 6;
      k.rod(M.dark, 0.1, 4.3, e * 12.4, LOW + 2.8, z, 0, 0, 0, 0.08, 8); bar(k, M.dark, [e * 12.4, LOW + 4, z], [e * 11, LOW + 4.9, z], 0.05, 6);
      k.rod(g.warm, 0.17, 0.1, e * 11, LOW + 4.65, z, 0, 0, 0, 0.22, 12); } k.box(M.wood, 1.9, 0.08, 0.5, e * 12, LOW + 1.1, 9, 0, 1.57, 0, 0.02); }
    else { k.rod(M.rust, 2.1, 3.4, 12.8, LOW + 9.4, 15, 0, 0, 0, 2.1, 22); k.add(new T.ConeGeometry(2.4, 1.3, 22), snow, 12.8, LOW + 11.7, 15); for (let i = 0; i < 4; i++) {
      const a = i * 1.57 + 0.78; bar(k, M.rust, [12.8 + Math.cos(a) * 2, LOW, 15 + Math.sin(a) * 2], [12.8 + Math.cos(a) * 1.6, LOW + 7.7, 15 + Math.sin(a) * 1.6], 0.12, 6);
      } for (const y of [2.6, 5.2]) k.add(new T.TorusGeometry(1.9, 0.06, 5, 4), M.rust, 12.8, LOW + y, 15, Math.PI / 2, 0, 0.78); }
    for (let i = 0; i < 5; i++) k.add(new T.SphereGeometry(1, 12, 7), snow, (i % 2 ? 1 : -1) * (9.6 + R() * 3), LOW - 0.45, R() * CHUNK, 0, 0, 0, 1.4 + R() * 1.4, 0.7, 2 + R() * 2);
  }

  // Tunnel : gaine de briques suintantes, nervures, lampes ; bouche monumentale dans la roche, côté sortie.
  tunnel(M, g, R) {
    const shell = pbr({ color: 0x4a4542, roughness: 0.75, side: T.BackSide }, { key: 'M007 tunnel', bump: 0.05, vary: 0.4, grime: 0.6, pars: 'uniform float uS;', uniforms: {
      uS: this.uS }, color: `float an=atan(vW.y+2.6,vW.x)*11.4,d=vW.z+uS;vec2 bq=vec2(d/1.1,an/.5);bq.x+=.5*mod(floor(bq.y),2.);vec2 bf=abs(fract(bq)-.5);
      float mo=max(smoothstep(.44,.48,bf.x),smoothstep(.40,.46,bf.y));diffuseColor.rgb=vec3(.12,.10,.095)*(.55+.8*h21(floor(bq)))*(1.-mo*.55);
      float dr=smoothstep(.45,.8,n2(vec2(d*1.3,1.))*n2(vec2(d*4.,an*.12))*2.);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.03,.035,.035),dr*.7);gWet=max(gWet,dr*.8);
      gDetail=.5-mo*.6+dr*.2+h21(floor(bq))*.2;float ic=smoothstep(.72,.8,n2(vec2(d*.5,an*.2))+dr*.15);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.30,.38,.48),ic*.35);` });
    const geo = new T.CylinderGeometry(11.4, 11.4, 1, 36, 1, true, -Math.PI * 0.5 - 0.12, Math.PI + 0.24).rotateX(-Math.PI / 2).translate(0, 0, -0.5);
      const tube = this.tube = this.mesh(geo, shell, 0, LOW - 0.2, 0); tube.frustumCulled = false; tube.receiveShadow = true;
    const rib = new Kit(); for (let i = 0; i < 14; i++) { const a = Math.PI * (i + 0.5) / 14;
      rib.box(M.concrete, 2.6, 0.5, 0.7, -Math.cos(a) * 11.1, LOW - 0.2 + Math.sin(a) * 11.1, 0, 0, 0, Math.PI / 2 - a, 0.06); } for (const e of [-1, 1]) { for (let j = 0; j < 4;
      j++) rib.box(j % 2 ? M.rubber : M.concrete, 0.09, 0.09, 5, e * 10.72, 2.2 + j * 0.26, 2.5, 0, 0, 0, 0); } const inst = (kit, n) => {
      const src = kit.build(new T.Group()), out = new T.Group(); out.count = n; const list = src.children.map(m => { const i = new T.InstancedMesh(m.geometry, m.material, n);
      i.frustumCulled = false; i.receiveShadow = true; out.add(i); return i; }); out.setMatrixAt = (i, x) => list.forEach(l => l.setMatrixAt(i, x)); out.instanceMatrix = {
      set needsUpdate(v) { for (const l of list) l.instanceMatrix.needsUpdate = v; } }; return this.add(out); };
    this.ribs = inst(rib, 37); const bulb = new Kit(); for (const e of [-1, 1]) { bulb.box(M.dark, 0.5, 0.5, 1, e * 6.7, 6.5, 0, 0, 0, e * 0.7, 0.06);
      bulb.box(g.warm, 0.34, 0.12, 0.8, e * 6.52, 6.26, 0, 0, 0, e * 0.7, 0); } this.bulbs = inst(bulb, 19); this.hold = new T.Object3D(); this.luminous(bulb, this.bulbs);
    // Bouche : mur appareillé, voussoirs, date gravée, falaise enneigée au-dessus.
    const gate = this.gate = new T.Group(), k = new Kit(), snow = this.snowM = pbr({ color: 0xa9b8d2, roughness: 0.92 }, {
      scale: 0.7, bump: 0.04, vary: 0.2, grime: 0 }), r = 11.3, face = new T.Shape(); face.moveTo(-17, LOW - 1); face.lineTo(-17, 13.4); face.lineTo(-9, 14.6); face.lineTo(9, 14.6);
      face.lineTo(17, 13.4); face.lineTo(17, LOW - 1); face.lineTo(r, LOW - 1); face.absarc(0, LOW - 0.2, r, 0, Math.PI, false); face.lineTo(-r, LOW - 1); k.add(new T.ExtrudeGeometry(face, {
      depth: 1.6, bevelSize: 0.15, bevelThickness: 0.15, bevelSegments: 2, curveSegments: 32 }), M.stone, 0, 0, -1.6);
    for (let i = 0; i < 21; i++) { const a = Math.PI * (i + 0.5) / 21; k.box(M.concrete, 1.6, 1.7, 1, -Math.cos(a) * (r + 0.75), LOW - 0.2 + Math.sin(a) * (r + 0.75),
      0.25 + (i === 10 ? 0.25 : 0), 0, 0, Math.PI / 2 - a, 0.09); } for (const e of [-1, 1]) { k.box(M.stone, 2.6, 17.4, 2.8, e * 15.6, LOW + 7.6, 0, 0, 0, 0, 0.12);
      k.box(M.concrete, 3.2, 0.7, 3.4, e * 15.6, LOW + 16.6, 0, 0, 0, 0, 0.1); k.box(snow, 3, 0.4, 3.2, e * 15.6, LOW + 17.1, 0, 0, 0, 0, 0.18);
      k.box(M.dark, 0.5, 0.9, 0.5, e * 13.4, 4.4, 0.6, 0, 0, 0, 0.08); k.box(g.warm, 0.34, 0.6, 0.34, e * 13.4, 4.4, 0.72, 0, 0, 0, 0);
      } k.box(M.concrete, 19, 0.6, 2.2, 0, 14.8, 0, 0, 0, 0, 0.1); k.box(snow, 18.6, 0.45, 2, 0, 15.3, 0, 0, 0, 0, 0.2);
    const cliff = new T.PlaneGeometry(150, 52, 60, 26), p = cliff.attributes.position, cr = seeded(5), noise = (x,
      y) => Math.sin(x * 0.21 + 1.3) * 2.6 + Math.sin(x * 0.53 + y * 0.31) * 1.6 + Math.sin(y * 0.47 + x * 0.13) * 1.9; for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i) + 26, hole = Math.abs(x) < 17 && y < 17 ? 1 : 0, top = 30 + Math.sin(x * 0.09 + 2) * 7 + Math.sin(x * 0.27) * 3 - Math.abs(x) * 0.12,
      yy = y / 52 * top; p.setXYZ(i, x + (cr() - 0.5) * 1.2, LOW - 1 + yy, hole ? -4 : -2.4 - yy * 0.42 + noise(x, yy) * (Math.abs(x) < 20 && yy < 19 ? 0.15 : 0.9));
      } const idx = cliff.index.array, keep = []; for (let i = 0; i < idx.length; i += 3) {
      const [a, b, c] = [idx[i], idx[i + 1], idx[i + 2]], cx = (p.getX(a) + p.getX(b) + p.getX(c)) / 3, cy = (p.getY(a) + p.getY(b) + p.getY(c)) / 3;
      if (Math.abs(cx) > 14 || cy > 11.5) keep.push(a, b, c); } cliff.setIndex(keep); const flat = cliff.toNonIndexed(); flat.computeVertexNormals();
    const stone = pbr({ color: 0x4d4f57, roughness: 0.95 }, { scale: 0.5, bump: 0.08, vary: 0.8,
      color: 'float sn=smoothstep(.42,.72,normalize(vWN).y+(fbm3(vW*vec3(.5,.5,0.)+3.)-.5)*.8);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.62,.70,.84),sn);', key: 'falaise' });
      k.add(flat, stone); for (let i = 0; i < 16; i++) { const x = (cr() - 0.5) * 120, e = Math.sign(x), a = Math.abs(x) < 19 ? 19 + cr() * 10 : Math.abs(x);
      k.add(rock(1, i + 2, 2), stone, e * a, LOW + 0.4, 1 + cr() * 7, cr() * 6, cr() * 6, 0, 1.4 + cr() * 2.6); } this.build(k, gate);
    const pl = sign(5.2, 1, (c, w, h) => { c.fillStyle = '#4b4e55'; c.fillRect(0, 0, w, h); text(c, w, h, 'TUNNEL DU DERNIER SOIR', { color: '#14161a', y: 0.36, tall: 0.42 });
      text(c, w, h, '1 9 0 7', { color: '#14161a', y: 0.76, tall: 0.26 }); }, { power: 0.42 }); pl.position.set(0, 12.9, 0.24); gate.add(pl); this.add(gate); gate.userData.chunk = true;
    // Côté entrée, vu de l'intérieur : un disque de ciel qui rétrécit, cerclé de roche.
    const back = this.back = new T.Group(), b = new Kit(), ring = new T.Shape(); ring.moveTo(-60, -20); ring.lineTo(-60, 60); ring.lineTo(60, 60); ring.lineTo(60, -20);
      ring.lineTo(r, LOW - 1); ring.absarc(0, LOW - 0.2, r, 0, Math.PI, false); ring.lineTo(-r, LOW - 1); b.add(new T.ShapeGeometry(ring, 32), M.rock); this.build(b, back); this.add(back);
  }

  // Lointain : chaîne de montagnes en trois plans, vallée et rivière gelée sous le viaduc.
  horizon(M) {
    const m = pbr({ color: 0x2b3447, roughness: 1 }, { scale: 0.05, bump: 0.02, vary: 0.4, grime: 0,
      color: `float sn=smoothstep(.30,.62,normalize(vWN).y*.7+(fbm3(vW*.06)-.4)*.9+smoothstep(6.,46.,vW.y)*.25);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.55,.64,.82),sn);
      `, key: 'monts' }), k = new Kit(); for (const [z, h, seed] of [[-235, 34, 3], [-265, 56, 8], [-300, 84, 21]]) {
      const g = new T.PlaneGeometry(700, h, 110, 8), p = g.attributes.position, R = seeded(seed), ph = [R() * 9, R() * 9, R() * 9]; for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), f = p.getY(i) / h + 0.5,
      ridge = 0.42 + 0.3 * (1 - Math.abs(Math.sin(x * 0.017 + ph[0]))) + 0.2 * (1 - Math.abs(Math.sin(x * 0.041 + ph[1]))) + 0.08 * Math.sin(x * 0.13 + ph[2]);
      p.setXYZ(i, x, f * h * ridge * 1.15 - 6, -f * 34 + Math.sin(x * 0.09 + f * 7) * 7 * (1 - f)); } const n = g.toNonIndexed(); n.computeVertexNormals(); k.add(n, m, 0, 0, z);
      } this.mountains = this.build(k, this.add(new T.Group()));
    const floor = pbr({ color: 0xffffff, roughness: 0.9 }, { key: 'M007 vallée', bump: 0.02, vary: 0, grime: 0, pars: 'uniform float uS;', uniforms: {
      uS: this.uS }, color: `vec2 lp=vec2(vW.x,vW.z+uS);float river=abs(vW.x*.05+sin(lp.y*.03)*.6+fbm2(lp*.03)*2.-1.);float ice=smoothstep(.34,.26,river);
      float wood=smoothstep(.45,.62,fbm2(lp*.045))*smoothstep(.35,.6,n2(lp*.7));diffuseColor.rgb=mix(vec3(.50,.57,.70),vec3(.03,.045,.05),wood*.9);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.10,.17,.24),ice);gDetail=wood;` }); const bowl = new T.PlaneGeometry(1100, 330, 60, 30).rotateX(-Math.PI / 2), bp = bowl.attributes.position;
    // Cuvette fixe : le fond défile par la matière (uS), les bords remontent jusqu'au pied des montagnes.
    const up = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
    for (let i = 0; i < bp.count; i++) { const x = Math.abs(bp.getX(i)), z = 80 - bp.getZ(i); bp.setY(i, 46 * Math.max(up(120, 205, z), up(110, 330, x)) + Math.sin(x * 0.05 + z * 0.03) * 2.5); }
    bowl.computeVertexNormals(); this.valley = this.mesh(bowl, floor, 0, -44, -80);
      this.valley.visible = false;
  }
}
