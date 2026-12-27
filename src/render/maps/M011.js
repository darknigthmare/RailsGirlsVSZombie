// Reactor Meltdown (M011) : hall circulaire éventré, piscine Tcherenkov sous les passerelles, pont polaire, tours de refroidissement.
import { gravel } from './street.js';
import { emblem } from './emblemes.js';
import { Water } from '../water.js';
import { POOL, PANELS } from '../../sim/maps/M011.js';
import { polar } from '../../sim/maps/toolsB.js';
import { Place, T, G, NOISE, FOG, Kit, stock, glow, plumes, motes, shafts, halos, crowd, sign, text, beacon, beam, bar, pipe, railing, ladder, truss, barrel, sandbags, rock, cable,
  hose, bundle, suitcase } from './partsB.js';
import { pbr } from './aged.js';
import { Paint, litter, placed, rag, shroud, windy } from './story.js';

const RAD = Math.PI / 180, WALLR = 44;
// Enceinte : béton banché, soubassement peint et liseré à la couleur du secteur, coulures ; les appliques lavent le mur, la piscine y fait danser ses reflets.
const WALL = /* glsl */`{float an=atan(vW.x,-vW.z),u=an*44.,y=vW.y,face=smoothstep(45.6,44.8,length(vW.xz)),far=smoothstep(.12,.02,fwidth(y));
  vec2 pn=vec2(u/1.92,y/1.6),pf=abs(fract(pn)-.5);float joint=smoothstep(.482,.496,max(pf.x,pf.y))*far,hole=smoothstep(.075,.045,length((pf-vec2(.3,.27))*vec2(1.92,1.6)))*far;
  vec3 c=vec3(.33,.35,.355)*mix(.78,1.14,h21(floor(pn)))*(.55+.75*a);gDetail-=joint*.6+hole*.9;c*=1.-.5*joint-.6*hole;
  float sec=mod(floor(an/1.0471976+6.),6.);vec3 hue=sec<.5?vec3(.62,.27,.04):sec<1.5?vec3(.6,.46,.06):sec<2.5?vec3(.1,.38,.4):sec<3.5?vec3(.5,.08,.05):sec<4.5?vec3(.55,.56,.53):vec3(.09,.25,.5);
  float chip=smoothstep(.36,.42,n3(vW*1.3)*.6+n3(vW*5.)*.4-.12*smoothstep(1.2,.0,y)-.1*uDamage),low=step(y,3.2),bar=step(3.2,y)*step(y,3.62)+step(12.55,y)*step(y,13.1);
  c=mix(c,vec3(.27,.36,.35)*(.75+.4*b),low*chip);c=mix(c,hue*(.75+.4*b),bar*chip);gDetail+=(low+bar)*chip*.12;
  float run=n2(vec2(u*2.6,y*.11))*n2(vec2(u*9.,y*.3+4.)),wet=smoothstep(.3,.62,run*1.5*(.55+.45*fract(1.-y/8.)));c=mix(c,vec3(.13,.068,.034),wet*.62);
  c*=mix(1.,.5+.5*smoothstep(0.,1.4,y),.8);float soot=smoothstep(.55,.8,fbm2(vec2(u*.09+3.,y*.1)))*smoothstep(5.,12.,y);c*=1.-.6*soot;diffuseColor.rgb=mix(diffuseColor.rgb*.8,c,face);
  float k=an/.1308997,n=floor(k+.5),du=(k-n)*5.76,off=abs(mod(n*7.5+390.,60.)-30.),id=mod(n+48.,48.),on=step(6.,off)*step(.5,mod(id,5.))*(id==13.||id==37.?step(.35,n2(vec2(uTime*9.,id))):1.),dy=y-5.3;
  gLamp=face*on*exp(-du*du*.24)*(dy<0.?exp(dy*.42):exp(-dy*1.1))*vec3(.95,1.02,1.1)*1.5;
  float w1=n2(vec2(u*.8+uTime*.5,y*.7-uTime*.35)),w2=n2(vec2(u*1.3-uTime*.4,y*1.1+uTime*.5)),net=pow(1.-abs(w1-w2),9.);gLamp+=face*net*exp(-y*.13)*(.22+uHeat*1.3)*vec3(.05,.62,1.5);}`;
// Tôles en couronne, marquages, caillebotis des passerelles ; le vide de la piscine est découpé.
const SURFACE = /* glsl */`
  float r0=length(vW.xz),an=atan(vW.x,-vW.z);big=fbm2(vW.xz*.13+4.);float grain=mix(.5,h21(floor(vW.xz*80.)),smoothstep(.9,.25,fwidth(vW.x*80.)));
  float sect=an/1.0471976,ks=abs(sect-floor(sect+.5))*1.0471976*r0;float inPool=step(18.2,r0)*step(r0,30.),walk=step(ks,2.5);
  if(inPool>.5&&walk<.5)discard;
  float ring_=r0/3.1,seg=floor(max(1.,r0*.52))*6.;vec2 pl=vec2(an/6.2831853*seg,ring_);vec2 pf=abs(fract(pl)-.5);float joint=max(smoothstep(.485,.497,pf.x),smoothstep(.478,.495,pf.y));
  float rv=smoothstep(.05,.03,length((abs(pf)-vec2(.44,.42))*vec2(1.6,1.)));
  diffuseColor.rgb=vec3(.15,.165,.18)*mix(.72,1.16,h21(floor(pl)))*(.55+.6*big+.2*grain);gDetail=gDetail*.5+grain*.2-joint*.5+rv*.4;diffuseColor.rgb*=1.-joint*.55;gPlate=.55;
  float rub=smoothstep(.42,.62,fbm2(vW.xz*.5+8.));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.17,.12,.085)*(.6+.6*grain),rub*.35);
  float worn=smoothstep(.28,.55,fbm2(vW.xz*2.2));
    float lines=step(abs(r0-10.4),.09)+step(abs(r0-17.4),.32)*step(.5,fract(an*17.2))+step(abs(r0-30.8),.32)*step(.5,fract(an*28.6))+step(abs(ks-2.9),.07)*step(10.6,r0)*(1.-inPool);
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.66,.42,.05)*(.5+.5*grain),clamp(lines,0.,1.)*worn*.9);
  gBlue=0.;if(inPool>.5){vec2 g=vW.xz*7.;vec2 gf=abs(fract(g)-.5);float w=fwidth(g.x)+fwidth(g.y);float hole=step(max(gf.x,gf.y),.34);if(hole>.5&&w<.9)discard;
    float edge=smoothstep(2.1,2.5,ks);diffuseColor.rgb=mix(vec3(.10,.11,.12)*(.6+.6*grain),vec3(.55,.34,.04),step(2.2,ks)*step(.5,fract(r0*1.4)));gBlue=.42*smoothstep(.5,1.2,w)*(1.-edge);
    ballast=1.;gPlate=.8;}
  if(abs(r0-7.)<1.5){ballast=1.;diffuseColor.rgb*=.5+.3*step(.5,fract(an*40.));}`;

// Ajouts au rendu commun de l'eau : assemblages de combustible et lueur en volume, vus par réfraction.
const RODS = /* glsl */`uniform float uHeat,uRods;
  vec3 cherenkov(vec3 v,vec3 n,vec3 w){vec3 d=refract(-v,normalize(mix(vec3(0.,1.,0.),n,.6)),.752);float t=5.2/max(-d.y,.14);vec2 h=w.xz+d.xz*t;
    vec2 c=floor(h/1.35),e=abs(fract(h/1.35)-.5),s=abs(fract(h/1.35*6.)-.5);float id=h21(c),b=smoothstep(.41,.35,max(e.x,e.y))*(.4+.6*smoothstep(.42,.18,length(s)))*step(.16,id);
    float beat=.8+.2*sin(uTime*(1.4+uHeat*5.)+id*6.),power=(.85+uHeat*1.1)*(1.-uRods*.72);vec3 col=b*beat*power*vec3(.12,1.7,4.8)*exp(-t*.07)*2.;float m=0.;for(int i=1;i<4;
      i++)m+=.3+.5*n2((w.xz+d.xz*t*float(i)*.25)*.5+uTime*.12);return col+m*.33*power*vec3(.006,.36,1.05)*(1.-exp(-t*.16));}`;

export default class Reactor extends Place {
  zone(c) { const r = Math.hypot(c.x, c.z); return r < 17 ? 'coeur' : (r > 60 ? 'tour ' : 'secteur ') + Math.round(Math.atan2(c.x, -c.z) / (Math.PI / 3) + 6) % 6; }
  // Baie éventrée : montants, traverses et quelques vitres encore en place.
  windows(k, M, p, ry, w, low, R) {
    const c = Math.cos(ry), d = Math.sin(ry), h = 16 - low;
    for (const e of [-2, -0.7, 0.6, 1.9]) k.box(M.rust, 0.12, h, 0.16, p.x + c * e, low + h / 2, p.z - d * e, 0, ry, 0, 0);
    for (const y of [0.33, 0.7]) k.box(M.rust, w, 0.12, 0.16, p.x, low + h * y, p.z, 0, ry, 0, 0);
    for (let j = 0; j < 12; j++) if (R() < 0.62) { const e = -2.6 + (j % 4) * 1.3; k.box(M.glass, 1.2, h * 0.31, 0.04, p.x + c * e, low + h * [0.17, 0.51, 0.85][j / 4 | 0], p.z - d * e,
      0, ry, 0, 0); }
  }
  get basin() { return this.pool; }
  splash(x, z, force, kind) { const r = Math.hypot(x, z); if (r > POOL.inner && r < POOL.outer) this.pool.splash(x, z, force, kind); }
  dispose() { this.pool.dispose(); super.dispose(); }
  constructor(ctx) {
    super('M011', ctx); const R = this.random, k = new Kit(), s = new Kit(), q = this.quality;
    this.sky = { hours: [[1, { sun: [-0.4, 0.55, -1], sunColor: [0.75, 1.0, 1.35], zenith: [0.03, 0.05, 0.075], horizon: [0.14, 0.2, 0.25], night: 0.35 }], [10, {
      sun: [0.3, 0.5, -1], sunColor: [1.4, 1.1, 0.8], zenith: [0.05, 0.06, 0.075], horizon: [0.3, 0.25, 0.2], night: 0.1 }]], light: 0.75, fill: 0.35, fillColor: [0.4, 0.65, 1], ambient: 0.5,
      env: 0.7, fog: 0.55, fogTop: 14, fogColor: [0.018, 0.06, 0.095], fogMix: 0.75, city: 0.2, moon: false, genesis: 0, shadow: 30, rays: 0.6, floor: [0.004, 0.03, 0.07], look: {
      shadow: [0.9, 1.0, 1.12], light: [1.02, 1.01, 0.98], sat: 1.1, exposure: 1.2 } };
    this.view = { shop: { pos: [0.5, 5.4, 4.5], look: [0, 0.6, -14] } };
    const M = this.M = stock({ concrete: 0x6c7276, blocks: 0x5f666b, plate: 0x5c666e, silver: ['plate', 0x98a2aa], steel: true, dark: true, rust: 0x5a4030, rubber: true, wood: 0x34373b,
      hazard: true, grate: true, yellow: ['paint', 0xb27a12], red: ['paint', 0x7c1c18], cloth: 0x55594e, glass: true, clinic: 0x4c5a62 }); M.rail = M.steel; this.heat = { value: 0.3 };
    const wall = pbr({ color: 0x5f666b, roughness: 0.82 }, { scale: 1.2, bump: 0.02, grime: 0.5, vary: 0.3, crack: 1, key: 'enceinte', pars: 'uniform float uHeat;vec3 gLamp=vec3(0.);', color: WALL, emissive: 'totalEmissiveRadiance+=diffuseColor.rgb*gLamp;', uniforms: { uHeat: this.heat } });
    const lamp = glow(0xd7ecff, 5), blue = this.blue = glow(0x35b6ff, 5), alarm = this.alarm = glow(0xff2a14, 5), door = glow(0xffa055, 1.1); this.rodsIn = { value: 0 };

    // --- Sol, piscine, passerelles ------------------------------------------------------------
    this.floor(SURFACE, { dirt: 0.4, size: 92 }, { head: 'float gBlue=0.,gPlate=0.;', emissive: 'totalEmissiveRadiance+=gBlue*vec3(.02,.35,.95);',
      metal: 'metalnessFactor=gPlate;roughnessFactor=min(roughnessFactor,.62);' });
    const pool = this.pool = new Water({ parent: this.scene, root: this.root, renderer: this.renderer, quality: q, kind: 'black', y: -0.62, size: [62, 62], depth: '5.',
      share: this.ground, tint: [0, 0.3, 0.8], flow: [0.05, 0.03] }); pool.u.uHeat = this.heat; pool.u.uRods = this.rodsIn; pool.u.uFoam.value = 0.12;
    pool.material.fragmentShader = pool.material.fragmentShader.replace('float depthAt(', `${RODS}float depthAt(`).replace('float fr=clamp(', 'below+=cherenkov(v,n,vW);float fr=clamp(');
    this.mesh(new T.RingGeometry(POOL.inner - 0.5, POOL.outer + 0.5, 60).rotateX(-Math.PI / 2), M.dark, 0, -6.2, 0);
    const lip = (r, side) => { const g = new T.CylinderGeometry(r, r, 1.3, 72, 1, true); if (side < 0) { g.scale(-1, 1, 1); g.computeVertexNormals(); } return g; };
    k.add(lip(POOL.inner, 1), M.clinic, 0, -0.66, 0); const outer = new T.CylinderGeometry(POOL.outer, POOL.outer, 1.3, 72, 1, true); { const i = outer.index.array; for (let n = 0;
      n < i.length; n += 3) [i[n], i[n + 1]] = [i[n + 1], i[n]]; const nn = outer.attributes.normal; for (let n = 0; n < nn.count; n++) nn.setXYZ(n, -nn.getX(n), 0, -nn.getZ(n));
      } k.add(outer, M.clinic, 0, -0.66, 0);
    for (let a = 0; a < 360; a += 5) for (const r of [POOL.inner - 0.1, POOL.outer + 0.1]) { const off = Math.abs(((a + 30) % 60) - 30) * RAD * r; if (off < 2.9) continue;
      const p = polar(a, r), w = r * 5 * RAD + 0.05; k.box(M.concrete, w, 0.2, 0.34, p.x, 0.08, p.z, 0, -a * RAD, 0, 0.03); }
    // Garde-corps de la piscine, ouverts devant chaque passerelle, et ceux des passerelles.
    for (let n = 0; n < 6; n++) for (const r of [POOL.inner - 0.15, POOL.outer + 0.15]) { const edge = Math.asin(2.9 / r) / RAD, pts = []; for (let i = 0; i <= 8; i++) {
      const p = polar(n * 60 + edge + (60 - edge * 2) * i / 8, r); pts.push([p.x, 0.1, p.z]); } railing(s, M.yellow, pts, { step: 1.8 }); }
    for (let n = 0; n < 6; n++) { const a = n * 60 * RAD, c = Math.cos(a), d = Math.sin(a), at = (u, r) => [u * c + d * r, 0, u * d - c * r]; for (const e of [-2.55, 2.55]) {
      const A = at(e, POOL.inner), B = at(e, POOL.outer); railing(s, M.steel, [A, B], { step: 1.95 }); beam(k, M.yellow, [A[0], -0.14, A[2]], [B[0], -0.14, B[2]], 0.14, 0.34);
      for (const r of [21, 24.1, 27.2]) { const p = at(e, r); s.box(blue, 0.09, 0.12, 0.09, p[0], 0.3, p[2], 0, 0, 0, 0); } } for (const r of [21, 24, 27]) {
      const A = at(-2.5, r), B = at(2.5, r); beam(k, M.dark, [A[0], -0.2, A[2]], [B[0], -0.2, B[2]], 0.16, 0.24); for (const e of [-1.8, 1.8]) { const p = at(e, r);
      k.rod(M.steel, 0.14, 5, p[0], -2.7, p[2], 0, 0, 0, 0.14, 8); } } }
    this.rails(k, M, { sleeper: 0.55 });
    // Colonne des barres, au centre du réseau : elle respire dans le dos de la pilote.
    k.rod(M.plate, 1.35, 1.6, 0, 0.8, 0, 0, 0, 0, 1.1, 24); k.rod(M.silver, 0.95, 24, 0, 13, 0, 0, 0, 0, 0.95, 24); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283;
      s.box(blue, 0.07, 15, 0.05, Math.sin(a) * 0.96, 10, -Math.cos(a) * 0.96, 0, -a, 0, 0); } for (let y = 3; y < 22;
      y += 3.2) k.add(new T.TorusGeometry(1.1, 0.13, 8, 28), M.dark, 0, y, 0, Math.PI / 2, 0, 0);

    // --- Mur d'enceinte, six portes, galerie haute --------------------------------------------------
    for (let i = 0; i < 48; i++) {
      const a = i * 7.5, off = Math.abs(((a + 30) % 60) - 30), p = polar(a, WALLR + 0.6), ry = -a * RAD, w = 5.95; if (off < 4) {
        k.box(wall, w * 1.5, 8, 1.2, p.x, 12, p.z, 0, ry, 0, 0); continue; } if (off < 8) { k.box(wall, w, 16, 1.2, p.x, 8, p.z, 0, ry, 0, 0); } else {
        const low = [16, 16, 13.5, 16, 11.8, 16][i % 6]; k.box(wall, w, low, 1.2, p.x, low / 2, p.z, 0, ry, 0, 0); if (low < 16) this.windows(k, M, p, ry, w, low, R); }
      const f = polar(a + 3.75, WALLR - 0.35); if (off < 20 || off > 3) { k.box(M.concrete, 0.9, 16.6, 1.1, f.x, 8.3, f.z, 0, -(a + 3.75) * RAD, 0, 0.06); } if (off > 6) {
        const l = polar(a, WALLR - 0.35); s.box(i % 5 ? lamp : M.dark, 1.5, 0.12, 0.16, l.x, 5.4, l.z, 0, ry, 0, 0); s.box(M.dark, 1.7, 0.2, 0.3, l.x, 5.55, l.z, 0, ry, 0, 0); }
    }
    for (const [r, y, h] of [[WALLR - 0.5, 7.6, 0.5], [WALLR - 0.2, 16.4, 0.9]]) k.add(new T.TorusGeometry(r, h * 0.5, 4, 72), M.concrete, 0, y, 0, Math.PI / 2, 0, 0);
    { const g = new T.RingGeometry(WALLR - 3.4, WALLR - 0.4, 72, 1); k.add(g, M.grate, 0, 8, 0, -Math.PI / 2, 0, 0); const pts = []; for (let i = 0; i <= 48; i++) {
      const p = polar(i * 7.5, WALLR - 3.4); pts.push([p.x, 8, p.z]); } railing(s, M.yellow, pts, { step: 3 }); for (let i = 0; i < 24; i++) {
      const p = polar(i * 15 + 7.5, WALLR - 3.2), o = polar(i * 15 + 7.5, WALLR - 0.6); bar(k, M.dark, [p.x, 7.95, p.z], [o.x, 5.9, o.z], 0.07, 5); } }
    // Tuyauteries de refroidissement qui font le tour.
    for (const [r, y, w, m] of [[WALLR - 1.3, 9.6, 0.46, M.silver], [WALLR - 1.1, 10.8, 0.26, M.red], [WALLR - 1.1, 11.7, 0.2, M.yellow], [WALLR - 1.4, 1.1, 0.5,
      M.silver]]) for (let n = 0; n < 6; n++) { const from = n * 60 + (y < 7 ? 8 : 0), arc = (y < 7 ? 44 : 60) * RAD, g = new T.TorusGeometry(r, w, 10, 18, arc); g.rotateX(-Math.PI / 2);
      g.rotateY(-(from - 90) * RAD - arc * 0); k.add(g, m, 0, y, 0); }
    // Les portes : lumière chaude derrière la horde, contre-jour partout où l'on regarde.
    for (let n = 0; n < 6; n++) {
      const a = n * 60, ry = -a * RAD, c = Math.cos(a * RAD), d = Math.sin(a * RAD), at = (u, y, r) => [u * c + d * r, y, u * d - c * r], put = (kit, m, w, h, dd, u, y, r,
        b = 0.03) => { const p = at(u, y, r); kit.box(m, w, h, dd, ...p, 0, ry, 0, b); };
      for (const e of [-1, 1]) { put(k, M.hazard, 0.7, 7.8, 1.7, e * 3.6, 3.9, WALLR); put(k, M.plate, 1.7, 7.2, 0.6, e * (3 + (n % 3) * 0.25), 3.6, WALLR + 1.2);
        put(s, alarm, 0.3, 0.3, 0.3, e * 3.6, 8.2, WALLR - 0.6); } put(k, M.hazard, 8, 0.8, 1.7, 0, 8, WALLR); put(s, door, 6.6, 7.4, 0.1, 0, 3.6, WALLR + 9, 0);
        for (const e of [-1, 1]) put(k, M.blocks, 0.6, 8, 9, e * 3.7, 4, WALLR + 5); put(k, M.dark, 8, 0.4, 9, 0, 7.8, WALLR + 5); put(k, M.concrete, 8, 0.1, 9, 0, -0.03, WALLR + 5);
      // Sas en profondeur : trois arceaux et une grille devant la lumière.
      for (const r of [3.4, 6.2, 8.6]) { for (const e of [-2.95, 2.95]) put(k, M.dark, 0.5, 7.6, 0.4, e, 3.8, WALLR + r); put(k, M.dark, 6.4, 0.6, 0.4, 0, 7.1, WALLR + r); }
      for (const e of [-1.5, 0, 1.5]) put(k, M.dark, 0.12, 7.4, 0.1, e, 3.7, WALLR + 8.9, 0); for (const y of [2.4, 4.8]) put(k, M.dark, 6.6, 0.12, 0.1, 0, y, WALLR + 8.9, 0);
      const b = this.add(sign(2.2, 1.1, (x, w, h) => { x.fillStyle = '#04141d'; x.fillRect(0, 0, w, h); text(x, w, h, 'SAS ' + 'ABCDEF'[n], {
        color: '#8fe3ff', font: '900 150px Arial' }); }, { power: 1.6, size: 256 })); const p = at(0, 9.4, WALLR - 0.9); b.position.set(...p); b.rotation.y = ry;
    }
    const people = []; for (let n = 0; n < 6; n++) for (let i = 0; i < 9; i++) { const p = polar(n * 60 + (R() - 0.5) * 6.4, WALLR + 0.5 + R() * 7);
      people.push([p.x, 0, p.z, 0.95 + R() * 0.2]); } this.add(crowd(people, { color: 0x05080b, rim: [0.8, 0.5, 0.3] }));

    // --- Galerie : pompes, armoires, gravats -------------------------------------------------------------
    for (let n = 0; n < 6; n++) {
      const a = n * 60 + 30; for (const e of [-9, 9]) { const p = polar(a + e, 36.6), ry = -(a + e) * RAD; k.box(M.concrete, 3.2, 0.4, 2.6, p.x, 0.2, p.z, 0, ry, 0);
        k.rod(M.silver, 1, 1.8, p.x, 1.3, p.z, 0, 0, 0, 1, 20); k.add(new T.SphereGeometry(1, 20, 8, 0, 6.3, 0, 1.57), M.silver, p.x, 2.2, p.z, 0, 0, 0, 1, 0.6, 1);
        k.rod(M.red, 0.55, 1.6, p.x, 3.4, p.z, 0, 0, 0, 0.5, 16); for (let i = 0; i < 6; i++) k.box(M.dark, 0.08, 1.2, 0.2, p.x + Math.cos(i * 1.047) * 0.56, 3.4,
        p.z + Math.sin(i * 1.047) * 0.56, 0, -i * 1.047, 0, 0); const o = polar(a + e, WALLR - 1.6); pipe(k, M.silver, [[p.x, 1.1, p.z], [o.x, 1.1, o.z]], 0.34, { flange: 2 }); }
      for (let i = -2; i <= 2; i++) { const p = polar(a + i * 2.4, 41.6), ry = -(a + i * 2.4) * RAD; k.box(M.plate, 1.6, 2.5, 0.9, p.x, 1.25, p.z, 0, ry, 0, 0.03);
        const f = polar(a + i * 2.4, 41.1); for (let j = 0; j < 4; j++) s.box((i + j + n) % 5 ? blue : alarm, 0.1, 0.06, 0.04, f.x + Math.cos(-ry) * (j - 1.5) * 0.3, 2.1 - (j % 2) * 0.2,
        f.z + Math.sin(-ry) * (j - 1.5) * 0.3, 0, ry, 0, 0); }
      const b = polar(a + 14, 33.4); barrel(s, M.yellow, M.dark, b.x, 0.44, b.z, R() * 6); barrel(s, M.yellow, M.dark, b.x + 0.7, 0.44, b.z + 0.3, R() * 6);
        const t = polar(n * 60 + 13, 16.2); sandbags(s, M.cloth, t.x, t.z, -(n * 60 + 13) * RAD, 4, 3, R);
    }
    // Pupitres des barres de contrôle, tournés vers la voie.
    this.panels = PANELS.map((p, i) => { const g = new T.Group(), b = new Kit(), lever = new T.Group(); g.position.set(p.x, 0, p.z); g.rotation.y = -p.a * RAD;
      b.box(M.plate, 1.9, 1.05, 0.8, 0, 0.52, 0, 0, 0, 0, 0.04); b.box(M.dark, 1.9, 0.1, 0.95, 0, 1.08, 0.05, 0.35); b.box(M.hazard, 1.96, 0.18, 0.86, 0, 0.16, 0);
      b.box(M.dark, 0.12, 1.5, 0.12, -0.85, 1.7, -0.25); b.box(M.dark, 0.12, 1.5, 0.12, 0.85, 1.7, -0.25); for (let j = 0; j < 6;
      j++) b.box(j % 2 ? blue : lamp, 0.12, 0.05, 0.12, -0.7 + j * 0.28, 1.16, 0.12, 0.35, 0, 0, 0); this.build(b, g); const l = new Kit(); l.rod(M.steel, 0.05, 0.8, 0, 0.4, 0);
      l.box(M.red, 0.5, 0.16, 0.16, 0, 0.82, 0, 0, 0, 0, 0.04); this.build(l, lever); lever.position.set(0, 1.12, 0.05); g.add(lever);
      const screen = sign(1.7, 0.95, (x, w, h) => { x.fillStyle = '#03131c'; x.fillRect(0, 0, w, h); }, { power: 1.7, size: 256 }); screen.position.set(0, 2.2, -0.22); g.add(screen);
        const c = beacon(this, 0xffb020, 0.11); c.position.set(0.85, 2.55, -0.25); g.add(c); this.add(g); return { g, lever, screen, c, k: 0 }; });

    // --- Pont polaire, coupole éventrée, tours --------------------------------------------------------------
    const crane = this.crane = new T.Group(), ck = new Kit(); for (const e of [-1.6, 1.6]) truss(ck, M.yellow, [-WALLR + 2, 14.2, e], [WALLR - 2, 14.2, e], 1.3, { r: 0.1, step: 2.4 });
      ck.box(M.yellow, 5, 1.4, 4.6, 24, 15.3, 0, 0, 0, 0, 0.1); ck.box(M.dark, 2.2, 1.6, 2, -20, 13, 0);
      for (const e of [-0.5, 0.5]) bar(ck, M.dark, [24 + e, 14.6, 0], [24 + e, 8.4, 0], 0.035, 5); ck.box(M.red, 1.6, 0.7, 0.7, 24, 8.1, 0, 0, 0, 0, 0.08);
      ck.rod(M.silver, 0.9, 3.4, 24, 5.8, 0, 0, 0, 0, 0.9, 20); for (const y of [4.6, 5.8, 7]) ck.rod(M.hazard, 0.95, 0.24, 24, y, 0, 0, 0, 0, 0.95, 20);
      ck.box(blue, 0.5, 0.12, 0.5, 24, 4.05, 0, 0, 0, 0, 0); this.build(ck, crane); this.add(crane); k.add(new T.TorusGeometry(WALLR - 2, 0.3, 6, 72), M.steel, 0, 13.4, 0, Math.PI / 2, 0, 0);
    const arcs = 16, dome = (a, t) => { const p = polar(a, WALLR * Math.cos(t * 1.25)); return [p.x, 16.6 + Math.sin(t * 1.25) * 26, p.z]; }; for (let i = 0; i < arcs; i++) {
      const a = i * 360 / arcs; for (let j = 0; j < 6; j++) { bar(k, M.rust, dome(a, j / 6), dome(a, (j + 1) / 6), 0.2, 6);
      if (j < 5) bar(k, M.rust, dome(a, (j + 1) / 6), dome(a + 360 / arcs, (j + 1) / 6), 0.1, 5); } }
    const plates = new Kit(); for (let i = 0; i < arcs; i++) for (let j = 0; j < 6; j++) { if (R() < 0.42 + (j < 2 ? 0.12 : 0)) continue;
      const a = i * 360 / arcs, d = 360 / arcs, P = [dome(a, j / 6), dome(a + d, j / 6), dome(a + d, (j + 1) / 6), dome(a, (j + 1) / 6)], g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute([0, 1, 2, 0, 2, 3, 0, 2, 1, 0, 3, 2].flatMap(n => P[n]), 3)); g.computeVertexNormals(); plates.add(g, M.plate);
      } this.build(plates);
    // Panneau de coupole qui pend, puis tombe dans la piscine.
    const slab = new T.Group(), sk = new Kit(); sk.box(M.plate, 9, 0.24, 7, 0, -3.5, 0, 0.1, 0, 0.05); sk.box(M.rust, 9, 0.3, 0.3, 0, -3.3, -3);
      bar(sk, M.rust, [-3, 0, 0], [-3, -3.4, 0], 0.05, 5); bar(sk, M.rust, [3, 0, 0], [3, -3.4, 0], 0.05, 5); this.build(sk, slab); const sp = polar(30, 25);
      slab.position.set(sp.x, 22, sp.z); this.add(slab); this.stage(slab, { crack: 4, fall: 7, run: (n, v) => { n.rotation.z = v < 0.3 ? v * 1.2 : 0.3 + v * 0.6;
      n.position.y = 22 - Math.max(0, v - 0.18) / 0.82 * 19.6; } });
    for (const [a, r, h] of [[18, 120, 74], [-38, 135, 80], [96, 125, 76], [-104, 130, 72], [168, 128, 78]]) { const p = polar(a, r), prof = []; for (let i = 0; i <= 12; i++) {
      const t = i / 12; prof.push(new T.Vector2(24 * (0.62 + 0.55 * Math.pow(t - 0.68, 2) * 1.8), t * h)); } k.add(new T.LatheGeometry(prof, 32), M.concrete, p.x, 0, p.z);
      for (const y of [0.55, 0.8]) k.add(new T.TorusGeometry(15.4, 0.5, 4, 32), M.red, p.x, h * y + 6, p.z, Math.PI / 2, 0, 0); }
    this.sectors(k, s, M, { lamp, blue, alarm, R }); this.stories(k, s, M, lamp, R); emblem('M011', this, k); this.build(k); this.build(s);
    this.scatter(rock(0.18, 5), M.concrete, 380, (o, r) => { const a = r() * 6.283, rr = r() < 0.35 ? 10 + r() * 7.6 : 31 + r() * 12;
      o.position.set(Math.sin(a) * rr, 0.02, -Math.cos(a) * rr); const v = 0.2 + Math.pow(r(), 5) * 3; o.scale.set(v * (0.6 + r()), v * 0.7, v); o.rotation.set(r() * 6, r() * 6, r() * 6); });

    // --- Lumières, vapeur, rideau bleu ------------------------------------------------------------------------
    this.pools = [0, 1, 2, 3, 4, 5].slice(0, q ? 6 : 4).map(i => { const p = polar(i * (q ? 60 : 90) + 30, 24); return this.point(0x1f9dff, 420, 27, p.x, 0.6, p.z); });
      this.surge = this.point(0x9fe0ff, 0, 40, 0, 4, 0);
    const curtain = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.CustomBlending, blendSrc: T.OneFactor,
      blendDst: T.OneMinusSrcAlphaFactor, uniforms: { ...G, uHeat: this.heat, uRods: this.rodsIn },
      vertexShader: 'varying vec2 q;varying vec3 w;void main(){q=uv;w=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec2 q;
      varying vec3 w;uniform float uTime,uHeat,uRods;${NOISE}void main(){float a=q.x*60.;float n=n2(vec2(a,q.y*2.-uTime*.35))*.6+n2(vec2(a*2.7+9.,q.y*4.-uTime*.7))*.4;
      float f=pow(1.-q.y,2.6)*smoothstep(.2,.9,n+.25);gl_FragColor=vec4(vec3(.012,.24,.62)*f*(.34+uHeat*.75)*(1.-uRods*.7),0.);}` });
    for (const [r, h] of [[POOL.inner + 1.2, 3.4], [(POOL.inner + POOL.outer) / 2, 4.6], [POOL.outer - 1, 3.6]]) {
      const c = this.mesh(new T.CylinderGeometry(r, r, h, 60, 1, true), curtain, 0, h / 2 - 1.1, 0); c.renderOrder = 3; }
    const puffs = []; for (let i = 0; i < 12; i++) { const p = polar(i * 30 + 15, 21 + (i % 3) * 3.4); puffs.push({
      x: p.x, y: -0.9, z: p.z, r: 1.1, h: 7, n: 5, lit: 0x1f8fe0, power: 0.35, dark: 0x0a1a26, speed: 0.1, grow: 2 });
      } for (const [a, r, h] of [[18, 120, 74], [-38, 135, 80], [96, 125, 76], [-104, 130, 72], [168, 128, 78]]) { const p = polar(a, r); puffs.push({
      x: p.x, y: h - 2, z: p.z, r: 13, h: 46, n: 7, dx: 26, dz: 8, dark: 0x39444c, speed: 0.03, grow: 1.6, o: 1.5 }); } this.add(plumes(puffs, { opacity: 0.4 }));
    this.add(motes({ count: q ? 300 : 150, at: [0, 5, 0], box: [70, 11, 70], size: 0.045, color: [0.25, 0.7, 1], power: 1.8, vel: [0.1, 0.35, 0.1], sway: 0.6, twinkle: 0.5 }));
    const cones = []; for (let n = 0; n < 6; n++) { const a = polar(n * 60, WALLR + 6), b = polar(n * 60, 31); cones.push({
      from: [a.x, 6, a.z], to: [b.x, 0.5, b.z], r0: 1.6, r: 4.6, color: 0xffc58c, power: 1.5 }); } for (const [a, r] of [[12, 22], [-70, 26], [140, 20]]) {
      const p = polar(a, r), o = polar(a - 8, r + 12); cones.push({ from: [o.x, 34, o.z], to: [p.x, -1, p.z], r0: 1.6, r: 5, color: 0x9fd4ff, power: 1.6 }); } this.add(shafts(cones));
    this.spin = this.add(shafts([0, 1, 2, 3, 4, 5].map(n => { const p = polar(n * 60 + 4.7, WALLR - 1.2); return {
      from: [p.x, 8.2, p.z], to: [p.x, 8.2, p.z + 1], r0: 0.1, r: 2.6, color: 0xff2410, power: 0 }; })));

    this.ticks.push((t, calm, dt, game, site) => {
      // Un corps ou une balle qui touche la piscine : gerbe et rides.
      pool.wade((game?.foes ?? []).filter(f => { const r = Math.hypot(f.x, f.z); return r > POOL.inner && r < POOL.outer && !f.y && Math.abs(Math.sin(Math.atan2(f.x,
        -f.z) * 3)) * r / 3 > POOL.half; })); pool.swell = 1 + this.heat.value * 1.6; pool.u.uShot.value.setRGB(0.02, 0.5 + this.heat.value, 1.5 + this.heat.value * 2); pool.update(t, dt);
        if (this.heat.value > 0.6 && Math.random() < dt * 9 * this.heat.value) { const a = Math.random() * 6.283, r = 20 + Math.random() * 8.6;
        pool.splash(Math.sin(a) * r, -Math.cos(a) * r, 0.7, 'fire'); }
      const h = Math.min(1, (site?.heat ?? 34) / 100), rods = site?.rods ?? 0; this.heat.value += (h - this.heat.value) * Math.min(1, dt * 3);
        this.rodsIn.value += (rods - this.rodsIn.value) * Math.min(1, dt * 4); const e = this.heat.value, pulse = calm ? 1 : 1 + 0.12 * Math.sin(t * (1.6 + e * 6));
      for (const l of this.pools) l.intensity = (210 + e * 440) * (1 - this.rodsIn.value * 0.65) * pulse;
        this.blue.color.setRGB(0.25, 1.5, 4.4).multiplyScalar((0.5 + e) * (1 - this.rodsIn.value * 0.5)); crane.rotation.y = t * 0.018 + 0.6;
      const hot = e > 0.7 ? 1 : 0; this.alarm.color.setRGB(5, 0.5, 0.16).multiplyScalar(hot ? (calm ? 0.8 : 0.3 + 0.7 * Math.abs(Math.sin(t * 4))) : 0.12);
      for (let n = 0; n < 6; n++) { const p = polar(n * 60 + 4.7, WALLR - 1.2), a = t * 2.4 + n; this.spin.set(n, hot * 2.2);
        if (hot) this.spin.aim(n, [p.x, 8.2, p.z], [p.x + Math.cos(a) * 11, 6.4, p.z + Math.sin(a) * 11]); }
      this.surge.intensity = (site?.surge ?? 0) * 900; if (site?.at) this.surge.position.set(site.at.x, 3, site.at.z);
      const shown = Math.round(e * 100); this.panels.forEach((p, i) => { const up = this.alive(game, 'rods' + i); p.c.visible = up; p.k += ((up ? 0 : 1) - p.k) * Math.min(1, dt * 5);
        p.lever.rotation.x = -0.5 + p.k * 1.5; if (p.shown !== shown || p.up !== up) { p.shown = shown; p.up = up; p.screen.redraw((x, w, hh) => {
        x.fillStyle = shown > 74 ? '#2a0503' : '#03131c'; x.fillRect(0, 0, w, hh); const c = shown > 74 ? '#ff5a3a' : shown > 50 ? '#ffcc66' : '#7fdcff'; text(x, w, hh, shown + ' %', {
        color: c, y: 0.36, tall: 0.5 }); x.fillStyle = '#0d2a38'; x.fillRect(w * 0.08, hh * 0.72, w * 0.84, hh * 0.13); x.fillStyle = c;
        x.fillRect(w * 0.08, hh * 0.72, w * 0.84 * shown / 100, hh * 0.13); if (!up) text(x, w, hh, 'BARRES INSÉRÉES', { color: '#8fe3ff', y: 0.6, tall: 0.12 }); }); } });
    });
  }
  // Ce qui distingue les six secteurs : ventilation, vannes, labo, brèche, vestiaire, câbles ; gaines jusqu'à la coupole, salle de commande au-dessus de la piscine.
  sectors(k, s, M, { lamp, blue, alarm, R }) {
    const face = (kit, a, y = 0, out = 0) => { const p = polar(a, WALLR - 0.02 - out); return placed(kit, p.x, y, p.z, -a * RAD); }, P = new Paint(), amber = glow(0xffb765, 1.5), pale = glow(0x9fdcff, 0.9), ember = glow(0xff5a1c, 1.6), pit = M.dark;
    const kinds = {
      fan: (g, h) => { g.box(M.steel, 4.1, 3.3, 0.24, 0, 3.5, 0.12, 0, 0, 0, 0.04); h.add(new T.CircleGeometry(1.46, 32), pit, 0, 3.5, 0.26); h.add(new T.TorusGeometry(1.5, 0.12, 8, 36), M.yellow, 0, 3.5, 0.3); h.rod(M.steel, 0.3, 0.3, 0, 3.5, 0.42, Math.PI / 2, 0, 0, 0.24, 14);
        for (let i = 0; i < 7; i++) { const a = i * 0.898 + 0.2; if (i === 4) continue; g.box(M.silver, 0.46, 1.1, 0.03, Math.sin(a) * 0.86, 3.5 + Math.cos(a) * 0.86, 0.36, 0, 0.55, -a, 0); } for (let i = -2; i <= 2; i++) h.box(M.dark, 0.035, Math.sqrt(2.2 - (i * 0.5) ** 2) * 2, 0.035, i * 0.5, 3.5, 0.6, 0, 0, 0, 0); for (const y of [2.9, 4.1]) h.box(M.dark, 2.7, 0.035, 0.035, 0, y, 0.6, 0, 0, 0, 0); for (const e of [-1.8, 1.8]) for (const y of [2.1, 4.9]) h.rod(M.dark, 0.07, 0.1, e, y, 0.27, Math.PI / 2, 0, 0, 0.07, 6); },
      valves: (g, h) => { for (let i = 0; i < 4; i++) { const x = (i - 1.5) * 1.05, m = [M.red, M.silver, M.silver, M.yellow][i]; g.rod(m, 0.2, 5.6, x, 4.4, 0.45, 0, 0, 0, 0.2, 14); for (const y of [2.1, 3.1, 4.7]) g.rod(M.dark, 0.29, 0.12, x, y, 0.45, 0, 0, 0, 0.29, 14); const y = 2.6 + (i % 2) * 1.3; g.box(M.dark, 0.5, 0.5, 0.5, x, y, 0.5, 0, 0, 0, 0.1); g.rod(M.steel, 0.05, 0.5, x, y, 0.9, Math.PI / 2, 0, 0, 0.05, 8); h.add(new T.TorusGeometry(0.34, 0.045, 7, 22), M.red, x, y, 1.12); for (let j = 0; j < 3; j++) h.box(M.red, 0.64, 0.05, 0.04, x, y, 1.12, 0, 0, j * 1.047, 0); h.rod(M.silver, 0.17, 0.07, x + 0.1, 3.95 - (i % 2) * 1.55, 0.7, Math.PI / 2, 0, 0, 0.17, 16); h.rod(lamp, 0.13, 0.02, x + 0.1, 3.95 - (i % 2) * 1.55, 0.745, Math.PI / 2, 0, 0, 0.13, 16); } },
      lab: (g, h) => { g.box(M.dark, 4.3, 2.5, 0.2, 0, 3.55, 0.02); g.box(pale, 4, 2.2, 0.03, 0, 3.55, 0.13, 0, 0, 0, 0); for (const x of [-2, -0.7, 0.7, 2]) g.box(M.steel, 0.12, 2.4, 0.2, x, 3.55, 0.22, 0, 0, 0, 0.02); for (const y of [2.42, 4.68]) g.box(M.steel, 4.3, 0.14, 0.26, 0, y, 0.22, 0, 0, 0, 0.02); // meubles et patères à contre-jour
        for (const [x, w, y, t] of [[-1.5, 0.7, 2.95, 0.9], [-0.2, 0.9, 2.75, 0.5], [0.35, 0.16, 3.2, 1.2], [1.4, 0.5, 3.1, 1.2]]) g.box(M.dark, w, t, 0.03, x, y, 0.16, 0, 0, 0, 0); g.box(M.dark, 0.7, 0.9, 0.04, -0.35, 4, 0.17, 0, 0, 0.3, 0); g.box(M.wood, 1.7, 0.28, 0.05, 1.35, 3.8, 0.36, 0, 0, 0.32, 0); g.box(M.wood, 1.7, 0.28, 0.05, 1.35, 3.2, 0.36, 0, 0, -0.24, 0); },
      breach: (g, h) => { const n = 13, v = Array.from({ length: n }, (_, i) => { const a = i / n * 6.283, q = 0.8 + R() * 0.5; return [Math.cos(a) * 1.75 * q, 3.7 + Math.sin(a) * 1.35 * q]; }), sh = new T.Shape(); v.forEach(([x, y], i) => (i ? sh.lineTo(x, y) : sh.moveTo(x, y))); g.add(new T.ShapeGeometry(sh), pit, 0, 0, 0.05); v.forEach(([x, y], i) => { g.add(gravel(R, 0.34 + R() * 0.2), M.concrete, x, y, 0.06, R() * 6, R() * 6, 0, 1, 1, 0.55); if (i % 2) h.tube(M.rust, [[x * 0.98, y, 0.1], [x * 0.7, 3.7 + (y - 3.7) * 0.7, 0.35 + R() * 0.3], [x * 0.5, 3.7 + (y - 3.7) * 0.45 - 0.2, 0.7 + R() * 0.4]], 0.025, 8); });
        g.box(ember, 0.9, 0.05, 0.02, -0.2, 3.1, 0.08, 0, 0, 0.3, 0); g.box(ember, 0.5, 0.04, 0.02, 0.5, 3.4, 0.08, 0, 0, -0.5, 0); for (let i = 0; i < 16; i++) g.add(gravel(R, 0.16 + R() * 0.42), M.concrete, (R() - 0.5) * 3.6, 0.14, 1.9 + R() * 1.6, R() * 6, R() * 6, 0, 1, 0.8, 1); },
      lockers: (g, h) => { g.box(M.dark, 4.3, 0.12, 0.7, 0, 1.85, 0.35); for (let i = 0; i < 7; i++) { const x = (i - 3) * 0.6, open = i === 2 || i === 5; g.box(M.clinic, 0.56, 2.2, 0.55, x, 3.02, 0.3, 0, 0, 0, 0.02); if (open) { g.box(M.dark, 0.46, 2, 0.02, x, 3.02, 0.585, 0, 0, 0, 0); h.box(M.clinic, 0.54, 2.1, 0.03, x + 0.42, 3.02, 0.78, 0, -1.1, 0, 0); } else for (let j = 0; j < 3; j++) h.box(M.dark, 0.3, 0.025, 0.02, x, 3.75 - j * 0.09, 0.585, 0, 0, 0, 0); } // deux tenues de radioprotection, vides, à leur cintre
        for (const x of [-1.05, 0.72]) { h.rod(M.steel, 0.02, 0.6, x, 4.55, 0.95, 0, 0, Math.PI / 2, 0.02, 5); g.box(M.yellow, 0.54, 0.9, 0.18, x, 4, 0.95, 0, 0, 0.04, 0.08); for (const e of [-1, 1]) { g.box(M.yellow, 0.17, 0.85, 0.15, x + e * 0.36, 3.95, 0.95, 0, 0, e * 0.12, 0.06); g.box(M.yellow, 0.22, 0.95, 0.16, x + e * 0.14, 3.15, 0.95, 0, 0, e * 0.05, 0.06); } } },
      cables: (g, h) => { for (const y of [2.3, 3.3, 4.3]) { h.box(M.steel, 4.8, 0.05, 0.5, 0, y, 0.3, 0, 0, 0, 0); for (let i = 0; i < 6; i++) h.tube(i % 3 ? M.rubber : M.red, [[-2.4, y + 0.07, 0.12 + i * 0.07], [0, y + 0.09 + R() * 0.05, 0.14 + i * 0.065], [2.4, y + 0.07, 0.12 + i * 0.07]], 0.04, 6); } g.box(M.plate, 1.1, 2.2, 0.4, 1.2, 3.4, 0.6, 0, 0, 0, 0.03); g.box(alarm, 0.12, 0.12, 0.04, 1.5, 4.2, 0.82, 0, 0, 0, 0); g.box(blue, 0.3, 0.05, 0.03, 1.05, 4.2, 0.82, 0, 0, 0, 0); for (let i = 0; i < 5; i++) h.tube(M.rubber, [[-1.6 + i * 0.2, 4.3, 0.55], [-1.7 + i * 0.3, 3, 0.8 + R() * 0.3], [-1.9 + i * 0.36, 1.9 + R() * 0.5, 0.7]], 0.035, 10); }
    };
    // a : milieu du secteur ; travées de 7,5 degrés entre deux contreforts.
    const plan = [['lab', 'fan'], ['valves', 'breach'], ['fan', 'cables'], ['lockers', 'valves'], ['breach', 'lab'], ['fan', 'valves']], big = ['A', 'B', 'C', 'D', 'E', 'F'];
    plan.forEach((two, n) => { const a = n * 60 + 30; two.forEach((id, i) => kinds[id](face(k, a + (i ? 15 : -15)), face(s, a + (i ? 15 : -15))));
      // Gaines verticales du soubassement à la coupole, avec leurs brides ; une sur trois a perdu un tronçon.
      for (const e of [-1, 1]) { const g = face(k, a + e * 22.5), cut = (n + (e > 0 ? 1 : 0)) % 3 === 0; g.box(M.silver, 1.5, cut ? 5.6 : 13.6, 0.95, 1 * e, cut ? 4.6 : 8.6, 0.5, 0, 0, 0, 0.05); if (cut) { g.box(M.silver, 1.5, 3.4, 0.95, e, 13.9, 0.5, 0, 0, 0, 0.05); g.box(M.dark, 1.3, 0.05, 0.75, e, 7.42, 0.5, 0, 0, 0, 0); g.box(M.dark, 1.3, 0.05, 0.75, e, 12.18, 0.5, 0, 0, 0, 0); } for (let y = 2.2; y < 15.6; y += 1.65) if (!cut || y < 7.4 || y > 12.2) g.box(M.steel, 1.66, 0.1, 1.08, e, y, 0.5, 0, 0, 0, 0); g.box(M.dark, 1.2, 0.7, 0.06, e, 3, 0.99, 0, 0, 0, 0); for (let j = 0; j < 4; j++) g.box(M.steel, 1.2, 0.04, 0.1, e, 2.74 + j * 0.17, 1.02, 0.5, 0, 0, 0); }
      const p = polar(a - 7.5, WALLR - 0.06); P.put(big[n] + (n + 1), 4.4, 2.6, p.x, 14.7, p.z, -(a - 7.5) * RAD, { color: '#c9c4b2', px: 34 });
    });
    const say = (a, y, w, h, text, o) => { const p = polar(a, WALLR - (o.out ?? 0.08)); P.put(text, w, h, p.x, y, p.z, -a * RAD, o); };
    say(-37.5, 6.6, 4.2, 1.1, ['ON A OUVERT', 'LES VANNES À LA MAIN'], { color: '#b8321f', drip: true }); say(22.5, 6.6, 4, 1, 'IL EN RESTE À LA COMMANDE', { color: '#d9d2bd', drip: true }); say(97.5, 6.6, 4, 1, 'LÉO, SAS D, 05:00', { color: '#d9d2bd' }); say(157.5, 6.6, 4.2, 1.1, ['LE BLEU EST BEAU', 'NE RESTEZ PAS'], { color: '#7db4c4' }); say(-97.5, 6.6, 4, 0.9, '31 SORTIS / 9 RESTÉS', { color: '#b8321f', drip: true }); say(-157.5, 6.6, 4, 0.9, 'MERCI L’ÉQUIPE DE NUIT', { color: '#d9d2bd' });
    // Salle de commande accrochée au-dessus de la galerie, et son pendant éteint de l'autre côté.
    for (const [a, on] of [[36, 1], [-150, 0]]) { const p = polar(a, WALLR - 1.5), g = placed(k, p.x, 8.1, p.z, -a * RAD); g.box(M.plate, 9.4, 1.1, 2.7, 0, 0.55, 0, 0, 0, 0, 0.05); g.box(M.plate, 9.8, 0.5, 3, 0, 4, 0, 0, 0, 0, 0.06); g.box(M.hazard, 9.44, 0.18, 0.06, 0, 1, 1.36, 0, 0, 0, 0); g.box(on ? amber : M.glass, 9, 2.6, 0.05, 0, 2.45, 0.3, 0, 0, 0, 0); for (let i = 0; i <= 6; i++) g.box(M.dark, 0.14, 2.7, 0.14, (i - 3) * 1.52, 2.45, 1.26, 0.14, 0, 0, 0); g.box(M.dark, 9.2, 0.1, 0.12, 0, 2.7, 1.24, 0, 0, 0, 0);
      for (let i = 0; i < 5; i++) { g.box(M.dark, 1.1, 0.8, 0.3, (i - 2) * 1.7, 1.5, 0.7, 0, 0, 0, 0.03); if (i % 2 === 0) g.box(M.dark, 0.7, 0.5, 0.06, (i - 2) * 1.7, 2.2, 0.62, -0.1, 0, 0, 0); } if (on) for (const [x, h] of [[-2.6, 1.05], [1.1, 0.92]]) { g.box(M.dark, 0.44, h, 0.2, x, 1.2 + h / 2, 0.45, 0, 0, 0, 0.09); g.add(new T.SphereGeometry(0.15, 10, 8), M.dark, x, 1.4 + h, 0.45); } for (const e of [-3.6, 0, 3.6]) g.box(M.dark, 0.16, 1.4, 0.16, e, -0.6, 0.5, 0.7, 0, 0, 0); g.box(M.dark, 0.9, 0.5, 0.7, 3, 4.5, -0.4); g.rod(M.steel, 0.03, 2.2, -3.8, 5.3, 0, 0, 0, 0, 0.02, 5); }
    // Bâches de confinement déchirées, pendues à la main courante haute ; draps le long du mur ; papiers du dernier quart.
    const cloth = windy(0x8f9a94, 0.16), rags = new Kit(); [[8.5, 3.4, 4.6], [-13, 2.8, 3.8], [51, 3, 5], [77, 3.4, 4.2], [-66, 2.6, 5], [132, 3.2, 4.4], [-118, 3, 4], [170, 2.8, 4.6]].forEach(([a, w, h], i) => { const p = polar(a, WALLR - 3.48); rag(rags, cloth, w, h, p.x, 8.9 - h / 2, p.z, -a * RAD, { ragged: 0.55, seed: i + 1 }); }); this.build(rags);
    for (const [a, r, t] of [[21, 39.4, 0.2], [22.6, 39.6, 0.1], [24.2, 39.4, -0.1], [-158, 39.4, 0.2], [-156, 39.6, 0]]) { const p = polar(a, r); shroud(placed(k, p.x, 0.02, p.z, -a * RAD + Math.PI / 2 + t), M.cloth); }
    P.done(this); litter(this, { box: [0, 0, 22, 22], count: 40, y: 0.03, windward: 0.25 });
  }
  // Le dernier quart : un poste de garde abandonné en pleine relève, une file d'évacuation, un pari écrit au feutre.
  stories(k, s, M, lamp, R) {
    const at = (a, r, y = 0) => { const p = polar(a, r); return [p.x, y, p.z]; }, desk = (a, r) => { const [x, , z] = at(a, r), ry = -a * RAD;
      k.box(M.plate, 2.4, 0.08, 1, x, 0.78, z, 0, ry, 0); for (const e of [-1.05, 1.05]) k.box(M.dark, 0.08, 0.76, 0.9, x + Math.cos(ry) * e, 0.38, z - Math.sin(ry) * e, 0, ry, 0);
      for (const e of [-0.6, 0.15]) { k.box(M.dark, 0.6, 0.42, 0.06, x + Math.cos(ry) * e, 1.12, z - Math.sin(ry) * e, -0.1, ry, 0);
      s.box(lamp, 0.5, 0.02, 0.02, x + Math.cos(ry) * e, 0.86, z - Math.sin(ry) * e, 0, ry, 0, 0); } s.rod(M.clinic, 0.05, 0.11, x + Math.cos(ry) * 0.9, 0.88, z - Math.sin(ry) * 0.9); };
    for (const a of [38, -78, 158]) { desk(a, 33.6); const [x, , z] = at(a + 4, 34.6); k.rod(M.dark, 0.03, 0.4, x, 0.25, z); k.box(M.cloth, 0.5, 0.09, 0.5, x, 0.48, z, 0, 0.6, 0);
      k.box(M.cloth, 0.48, 0.55, 0.08, x + 0.2, 0.8, z + 0.15, 0.1, 0.9, 0); }
    for (const [a, r, f] of [[14, 32.6, 0], [15.6, 33.1, 1], [17, 32.4, 0], [-46, 34, 0], [-44.6, 34.8, 1], [104, 33.2, 0], [106, 34, 1]]) { const [x, , z] = at(a, r);
      suitcase(s, R() < 0.5 ? M.red : M.dark, M.steel, x, z, R() * 6, !!f); const [u, , v] = at(a + 1.3, r + 0.8); bundle(s, M.cloth, u, v, 0.3, R() * 6); }
    for (let i = 0; i < 14; i++) { const a = R() * 360, [x, , z] = at(a, 31 + R() * 9), [u, , v] = at(a + 6 + R() * 8, 31 + R() * 9);
      hose(s, i % 3 ? M.rubber : M.yellow, [x, z], [u, v], 0.045 + R() * 0.03, R); }
    for (let i = 0; i < 18; i++) { const a = i * 20 + 6; cable(s, M.rubber, at(a, WALLR - 0.8, 13.4 - R() * 2), at(a + 9 + R() * 6, WALLR - 0.8, 12 - R() * 3), 1.4 + R() * 1.6, 0.045);
      if (i % 3 === 0) cable(s, M.rubber, at(a, WALLR - 3, 15.8), at(a + 40, 20 + R() * 10, 21), 3, 0.05, 28); }
    const notes = [[30, 'PILOTE UNIQUEMENT', 'PRODUCTION MAX : 6', '#ffcc66'], [150, 'QUI A POUSSÉ À 9 ?', 'RELÈVE 04:10 — PAS VENUE', '#e9eef0'], [-90, 'NE PAS PLONGER',
      'MÊME POUR UN PARI', '#7fdcff'], [90, 'SORTIE PAR LE SAS D', 'NE COUREZ PAS', '#9dffcf'], [-30, 'PISCINE N° 2', 'PROFONDEUR 9 M', '#ffcc66'], [-150, 'CASQUE OBLIGATOIRE',
      '412 JOURS SANS INCIDENT', '#e9eef0']];
    for (const [a, big, small, c] of notes) { const o = this.add(sign(4.6, 1.5, (x, w, h) => { x.fillStyle = '#0b1318'; x.fillRect(0, 0, w, h); x.strokeStyle = c; x.lineWidth = 8;
      x.strokeRect(12, 12, w - 24, h - 24); text(x, w, h, big, { color: c, y: 0.36, tall: 0.36 }); text(x, w, h, small, { color: c, y: 0.7, tall: 0.2, font: '700 60px Arial' }); }, {
      power: 0.8, light: c })); o.position.set(...at(a, WALLR - 0.75, 3.6)); o.rotation.y = -a * RAD; }
  }
}
