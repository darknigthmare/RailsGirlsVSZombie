// Boîte à outils des cartes M007 à M015 : classe de base, matières, feu, fumée, cônes de lumière, tuyaux, passerelles, foule lointaine.
import * as T from 'three';
import { MAPS } from '../../sim/maps/index.js';
import { G, FOG, pbr, glow } from '../env.js';
import { NOISE } from '../glsl.js';
import { Kit, seeded } from '../kit.js';
import { railKit } from './rail.js';
import { Ground } from '../ground.js';

export { T, G, FOG, NOISE, Kit, seeded, pbr, glow, railKit };
const obj = new T.Object3D(), DAMP = (a, b, k) => a + (b - a) * k;
// Additif quand alpha vaut 0, fumée quand il monte : une seule règle de mélange pour tous les effets.
const PREMUL = { transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor };
const HAZARD = 'diffuseColor.rgb=mix(vec3(.025),vec3(.75,.42,.02),step(.5,fract((vW.x+vW.y+vW.z)*2.2)))*(.55+.5*gDetail);';
const GRATE = 'vec2 gq=abs(fract(vec2(vW.x*9.,vW.z*9.))-.5);if(normalize(vWN).y>.5||normalize(vWN).y<-.5){if(max(gq.x,gq.y)<.36)discard;}';
// Tôle : bandes, rivets, coulures.
const PLATE = `float su=abs(vWN.x)>.6?vW.z:vW.x;vec2 pq=vec2(su/2.2,vW.y/1.6);vec2 pf=abs(fract(pq)-.5);float seam=max(smoothstep(.48,.495,pf.x),smoothstep(.475,.495,pf.y));
  float riv=smoothstep(.035,.02,length((fract(vec2(su,vW.y)*3.2)-.5)*.32))*smoothstep(.40,.46,max(pf.x,pf.y));diffuseColor.rgb*=mix(.8,1.12,h21(floor(pq)))*(1.-seam*.55);
  gDetail+=riv*.8-seam*.7;float run=smoothstep(.45,.8,n2(vec2(su*5.,vW.y*.35))*n2(vec2(su*13.,vW.y*.6))*2.2);
  diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.55,.36,.26),run*.7);`;
const BLOCKS = `float su=abs(vWN.x)>.6?vW.z:vW.x;vec2 pq=vec2(su/2.4,vW.y/1.2);vec2 pf=abs(fract(pq)-.5);
  float seam=max(smoothstep(.484,.497,pf.x),smoothstep(.47,.495,pf.y))*step(abs(vWN.y),.5);diffuseColor.rgb*=mix(.86,1.1,h21(floor(pq)))*(1.-seam*.5);gDetail-=seam*.9;
  float hole=smoothstep(.05,.03,length((abs(fract(pq)-.5)-vec2(.3,.3))*vec2(2.4,1.2)))*step(abs(vWN.y),.5);diffuseColor.rgb*=1.-.6*hole;gDetail-=hole;
  float run=smoothstep(.4,.8,n2(vec2(su*2.6,vW.y*.2))*n2(vec2(su*9.,vW.y*.5))*2.2);diffuseColor.rgb*=1.-.5*run;`;
const BRICKS = `float su=abs(vWN.x)>.6?vW.z:vW.x;vec2 bq=vec2(su/.44,vW.y/.15);bq.x+=.5*mod(floor(bq.y),2.);vec2 bf=abs(fract(bq)-.5);
  float mo=max(smoothstep(.40,.48,bf.y),smoothstep(.45,.49,bf.x));diffuseColor.rgb*=mix(mix(.7,1.25,h21(floor(bq))),1.5,mo*.5);gDetail-=mo*.7;`;
// Toiture d'ardoises ou de bardeaux : rangs qui se chevauchent, pièces inégales, mousse au bas de chaque rang. Le faîte suit z ou x.
const ROOF = `float ru=abs(vWN.x)>abs(vWN.z)?vW.z:vW.x,rr=vW.y/.17,ri=floor(rr),rf=fract(rr);float rs=ru/.36+.5*mod(ri,2.)+h21(vec2(ri,3.))*.3,ra=h21(vec2(floor(rs),ri));
  float re=smoothstep(.0,.2,rf-ra*.12)*smoothstep(.49,.44,abs(fract(rs)-.5));diffuseColor.rgb*=(.55+.75*ra)*mix(.3,1.,re);gDetail=.3+re*(.6-.35*rf)+ra*.12;
  float rm=smoothstep(.5,.75,fbm2(vec2(ru,vW.y)*.8+7.)+(1.-rf)*.14);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.05,.065,.022)*(.6+.8*n2(vW.xz*17.)),rm*.7);`;
const TILES = `float su=abs(vWN.x)>.6?vW.z:vW.x;vec2 tq=vec2(su/.32,vW.y/.16);tq.x+=.5*mod(floor(tq.y),2.);vec2 tf=abs(fract(tq)-.5);
  float mo=max(smoothstep(.44,.48,tf.y),smoothstep(.47,.49,tf.x));float lost=step(.955,h21(floor(tq)+3.))*step(.42,n3(vW*.5));
  diffuseColor.rgb=mix(diffuseColor.rgb*mix(.86,1.08,h21(floor(tq))),vec3(.16,.14,.12),max(mo*.7,lost));gDetail=gDetail*.4+.3-mo*.6-lost;
  float run=smoothstep(.42,.8,n2(vec2(su*2.2,vW.y*.25))*n2(vec2(su*8.,vW.y*.5))*2.3);diffuseColor.rgb*=1.-vec3(.42,.5,.6)*run;`;
const PLANKS = `float pu=abs(vWN.x)>.6?vW.z:vW.x;vec2 kq=vec2(pu/.24,vW.y*.35);float kid=floor(kq.x);float gap=smoothstep(.44,.49,abs(fract(kq.x)-.5));
  float gr=n2(vec2(pu*26.,vW.y*1.6+kid*7.));diffuseColor.rgb*=mix(.7,1.2,h11(kid*3.7))*(.7+.5*gr)*(1.-gap*.75);gDetail+=gr*.5-gap;`;

// Pied des murs : la crasse et l'ombre remontent sur un bon mètre, de façon irrégulière. Sans effet en étage ni sous le niveau zéro.
const FOOT = `float fo=smoothstep(1.25,.0,vW.y+(n3(vW*vec3(1.7,.9,1.7))-.5)*.7)*step(-.25,vW.y)*step(abs(normalize(vWN).y),.7);diffuseColor.rgb*=mix(vec3(1.),vec3(.50,.47,.44),fo);`;
// Même ombre côté sol : carte vue de dessus, calculée une fois à partir de tout ce qui est bâti près du sol.
const MAP = 128, CELLS = 384, SHADE = /* glsl */`{vec2 fu=vW.xz/${MAP}.+.5;float ft=texture2D(tFeet,fu).r;float fe=ft*(.75+.5*n2(vW.xz*3.1));diffuseColor.rgb*=1.-.62*fe;
  diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.05,.93,.78),fe*.6);gDetail+=(n2(vW.xz*11.)-.5)*.35*smoothstep(.15,.6,ft);}`;
const SWAY = 'vec4 gp=vec4(0.,0.,0.,1.);\n#ifdef USE_INSTANCING\ngp=instanceMatrix*gp;\n#endif\nfloat gh=max(position.y,0.),' +
  'gk=sin(uTime*1.7+gp.x*.35+gp.z*.27)*.6+sin(uTime*3.9+gp.x*1.3-gp.z)*.25+uWind.z*.8;transformed.xz+=uWind.xy*gk*gh*gh*';
// Végétation : toute la carte plie sous le même vent, du bas vers le haut.
export function windy(m, k = 0.02) {
  const old = m.onBeforeCompile, key = m.customProgramCacheKey;
  m.onBeforeCompile = c => {
    old.call(m, c); c.uniforms.uWind = G.uWind; c.uniforms.uTime = G.uTime;
    const time = /uniform float uTime/.test(c.vertexShader) ? '' : 'uniform float uTime;', wind = /uniform vec3 uWind/.test(c.vertexShader) ? '' : 'uniform vec3 uWind;';
    c.vertexShader = c.vertexShader.replace('#include <common>', `#include <common>\n${time}${wind}`).replace('#include <begin_vertex>', `#include <begin_vertex>\n${SWAY}${k.toFixed(4)};`);
  };
  m.customProgramCacheKey = () => key.call(m) + 'vent' + k; return m;
}

// Matières communes. stock('steel', 'rust') ne crée que ce qui sert ; tint change la teinte sans nouveau programme.
const STOCK = {
  concrete: c => pbr({ color: c ?? 0x77736f, roughness: 0.9 }, { scale: 1.1, bump: 0.03, grime: 0.55, crack: 0.8, color: FOOT, key: 'béton' }), blocks: c => pbr({
    color: c ?? 0x6e6d6b, roughness: 0.92 }, { scale: 0.9, bump: 0.03, grime: 0.5, color: BLOCKS + FOOT, crack: 1, key: 'blocks' }),
  slate: c => pbr({ color: c ?? 0x3a4048, roughness: 0.86 }, { scale: 0.8, bump: 0.03, grime: 0.2, wet: 0.45, cover: 1, color: ROOF,
    rough: 'roughnessFactor=max(roughnessFactor,.46);', key: 'ardoises' }),
  bricks: c => pbr({ color: c ?? 0x5a2f25, roughness: 0.92 }, { scale: 0.8, bump: 0.03, grime: 0.6, color: BRICKS + FOOT, crack: 1, key: 'bricks' }), tiles: c => pbr({
    color: c ?? 0xa9a698, roughness: 0.28 }, { scale: 0.8, bump: 0.012, grime: 0.7, color: TILES + FOOT, crack: 0.8, key: 'tiles' }),
  plate: c => pbr({ color: c ?? 0x6c7076, roughness: 0.5, metalness: 0.75 }, { scale: 1.2, bump: 0.02, grime: 0.55, color: PLATE + FOOT, key: 'plate' }), steel: c => pbr({
    color: c ?? 0x8d9096, roughness: 0.38, metalness: 0.95 }, { scale: 4, bump: 0.004, grime: 0.6 }),
  dark: c => pbr({ color: c ?? 0x27282d, roughness: 0.6, metalness: 0.6 }, { scale: 3, bump: 0.006 }), rust: c => pbr({ color: c ?? 0x6d3b22, roughness: 0.85, metalness: 0.35 }, {
    scale: 3, bump: 0.02, vary: 0.8, grime: 0.8 }),
  paint: c => pbr({ color: c ?? 0x6b1718, roughness: 0.42, metalness: 0.3 }, { grime: 0.75, vary: 0.45 }), rubber: c => pbr({ color: c ?? 0x101113, roughness: 0.92 }, {
    scale: 5, bump: 0.01 }), glass: c => pbr({ color: c ?? 0x0a0d12, roughness: 0.08, metalness: 0.7 }, { bump: 0.001, vary: 0.1, grime: 0.5 }),
  wood: c => pbr({ color: c ?? 0x5a3d26, roughness: 0.92 }, { scale: 2.5, bump: 0.02, vary: 0.8 }), planks: c => pbr({ color: c ?? 0x57402d, roughness: 0.9 }, {
    scale: 1.6, bump: 0.02, vary: 0.6, grime: 0.6, color: PLANKS + FOOT, key: 'planks' }), cloth: c => pbr({ color: c ?? 0x6a6048, roughness: 1 }, { scale: 6, bump: 0.02 }),
  hazard: () => pbr({ color: 0xffffff, roughness: 0.6, metalness: 0.2 }, { color: HAZARD, key: 'hz' }), grate: c => pbr({
    color: c ?? 0x3f4248, roughness: 0.55, metalness: 0.85, side: T.DoubleSide }, { scale: 3, bump: 0.004, color: GRATE, key: 'grate' }), burnt: c => pbr({
    color: c ?? 0x1d1a19, roughness: 0.95, metalness: 0.3 }, { scale: 2.4, bump: 0.03, vary: 0.9, grime: 0.9 }),
  rock: c => pbr({ color: c ?? 0x5c5a58, roughness: 0.95 }, { scale: 0.8, bump: 0.05, vary: 0.7, grime: 0.6 }), clinic: c => pbr({ color: c ?? 0xc9ced2, roughness: 0.32 }, {
    scale: 1.2, bump: 0.004, vary: 0.12, grime: 0.35, color: `float su=abs(vWN.x)>.6?vW.z:vW.x;vec2 pf=abs(fract(vec2(su/1.9,vW.y/2.4))-.5);
    float seam=max(smoothstep(.488,.496,pf.x),smoothstep(.49,.496,pf.y))*step(abs(vWN.y),.5);diffuseColor.rgb*=1.-seam*.65;gDetail-=seam;`, crack: 0.9, key: 'clinic' })
};
export function stock(spec) { const M = {}; for (const [k, v] of Object.entries(spec)) { const [name, tint] = Array.isArray(v) ? v : [k, v === true ? undefined : v];
  M[k] = STOCK[name](tint); } return M; }
export const HOLD = new T.MeshBasicMaterial({ visible: false });

export class Place {
  constructor(id, { scene, renderer, quality }) {
    this.id = id; this.map = MAPS[id]; this.scene = scene; this.renderer = renderer; this.quality = quality; this.root = new T.Group(); scene.add(this.root); this.ticks = [];
      this.trash = []; this.stages = []; this.chunks = new Map(); this.random = seeded(1000 + Number(id.slice(1)) * 77);
  }
  add(o) { this.root.add(o); return o; }
  mesh(g, m, x = 0, y = 0, z = 0, shadow = false) { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = shadow; return this.add(o); }
  // Un ensemble posé à la racine est découpé en zones (streaming) ; ses pièces lumineuses sont signalées à la lumière globale.
  build(k, parent = this.root, opts) {
    this.luminous(k, parent); if (parent !== this.root) { const g = k.build(new T.Group(), opts); parent.add(g); return g; }
    this.footprint(k); const zones = new Map(), c = new T.Vector3(); for (const [m, list] of k.sets) for (const g of list) { g.computeBoundingBox(); g.boundingBox.getCenter(c);
      const z = this.zone(c, g.boundingBox); if (!zones.has(z)) zones.set(z, new Kit()); const s = zones.get(z).sets; if (!s.has(m)) s.set(m, []); s.get(m).push(g); }
    for (const [name, kit] of zones) { if (!this.chunks.has(name)) { const g = new T.Group(); g.name = `${this.id} ${name}`; g.userData.chunk = true; this.chunks.set(name, this.add(g));
      } kit.build(this.chunks.get(name), opts); }
  }
  // Sol de la carte : la surface propre à la carte, puis l'ombre au pied de ce qui est bâti.
  floor(surface, opts, { head = '', uniforms = {}, metal = '', emissive = '' } = {}) {
    this.feet = new Float32Array(CELLS * CELLS); this.footTex = new T.DataTexture(new Uint8Array(CELLS * CELLS), CELLS, CELLS, T.RedFormat);
      this.footTex.magFilter = this.footTex.minFilter = T.LinearFilter; this.trash.push(this.footTex);
    const g = this.ground = new Ground({ parent: this.scene, root: this.root, renderer: this.renderer, quality: this.quality, surface: `{${surface}}${SHADE}`, key: this.id, ...opts }),
      m = g.mesh.material, old = m.onBeforeCompile;
    m.onBeforeCompile = c => {
      Object.assign(c.uniforms, uniforms, { tFeet: { value: this.footTex } }); old.call(m, c);
      c.fragmentShader = c.fragmentShader.replace('float gDetail,', `uniform sampler2D tFeet;${head}float gDetail,`).replace('#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>\n${emissive}`).replace('#include <metalnessmap_fragment>', `#include <metalnessmap_fragment>\n${metal}`);
    }; return g;
  }
  // Relève les arêtes basses des pièces : seules comptent celles qui touchent le sol et montent au-dessus du genou.
  footprint(k, dx = 0, dz = 0) {
    if (!this.feet) return; const F = this.feet, S = CELLS / MAP; this.footDirty = true;
    for (const [m, list] of k.sets) { if (m.isMeshBasicMaterial || m.transparent) continue; for (const g of list) {
      g.computeBoundingBox(); const b = g.boundingBox; if (b.min.y > 0.3 || b.max.y < 0.32 || b.max.x - b.min.x > 100) continue; const p = g.attributes.position.array, n = p.length;
      for (let i = 0; i < n; i += 9) for (let j = 0; j < 3; j++) { const a = i + j * 3, c = i + (j + 1) % 3 * 3; if (p[a + 1] > 0.6 || p[c + 1] > 0.6) continue;
        const x0 = p[a] + dx, z0 = p[a + 2] + dz, ex = p[c] + dx - x0, ez = p[c + 2] + dz - z0, steps = Math.min(400, Math.ceil(Math.hypot(ex, ez) * S) + 1); for (let q = 0; q <= steps; q++) {
        const u = Math.floor((x0 + ex * q / steps) * S + CELLS / 2), v = Math.floor((z0 + ez * q / steps) * S + CELLS / 2); if (u >= 0 && v >= 0 && u < CELLS && v < CELLS) F[v * CELLS + u] = 1;
        } }
    } }
  }
  // Deux flous superposés : un trait serré au contact, une ombre large autour.
  bakeFeet() {
    this.footDirty = false; const N = CELLS, blur = (src, r) => { let a = src; for (const step of [1, N]) { const out = new Float32Array(N * N); for (let l = 0; l < N; l++) {
      const at = step === 1 ? l * N : l; let sum = 0; for (let i = -r; i < N; i++) { if (i + r < N) sum += a[at + (i + r) * step]; if (i - r - 1 >= 0) sum -= a[at + (i - r - 1) * step];
      if (i >= 0) out[at + i * step] = sum / (2 * r + 1); } } a = out; } return a; };
    const near = blur(this.feet, 1), wide = blur(blur(this.feet, 3), 3), d = this.footTex.image.data; for (let i = 0; i < d.length;
      i++) d[i] = Math.min(255, (near[i] * 0.75 + Math.min(1, wide[i] * 3.2) * 0.62) * 255); this.footTex.needsUpdate = true;
  }
  // Zone d'une pièce, d'après son centre. Une carte circulaire la redéfinit par secteurs.
  zone(c) { return c.z < -58 || Math.abs(c.x) > 46 ? 'horizon' : c.z < -33 ? 'fond' : c.x < -15 ? 'ouest' : c.x > 15 ? 'est' : c.z > -5 ? 'voie' : 'champ'; }
  // Source de lumière pour l'éclairage global : { color, power, radius } sur un repère vide. power suit l'échelle des PointLight.
  lume(color, power, radius, x, y, z, parent = this.root) { const o = new T.Object3D(); o.position.set(x, y, z); o.userData.light = { color: new T.Color(color), power, radius };
    parent.add(o); return o; }
  luminous(k, parent) {
    const cells = new Map(), c = new T.Vector3(), e = new T.Vector3();
    for (const [m, list] of k.sets) { if (!m.isMeshBasicMaterial || m === HOLD) continue;
      const top = Math.max(m.color.r, m.color.g, m.color.b, 1e-3), hue = m.color.clone().multiplyScalar(1 / top); for (const g of list) { g.computeBoundingBox(); g.boundingBox.getCenter(c);
      g.boundingBox.getSize(e); const area = (e.x * e.y + e.y * e.z + e.x * e.z) / 1.5, key = [m.uuid, Math.round(c.x / 2.5), Math.round(c.y / 2.5), Math.round(c.z / 2.5)].join();
      const o = cells.get(key) ?? { hue, power: 0, n: 0, at: new T.Vector3() }; o.power += top * (0.4 + area * 2.2); o.n++; o.at.add(c); cells.set(key, o); } }
    for (const o of cells.values()) { const p = Math.min(120, o.power * 1.6); o.at.multiplyScalar(1 / o.n);
      this.lume(o.hue, p, Math.min(20, 2.5 + Math.sqrt(p) * 1.5), o.at.x, o.at.y, o.at.z, parent); }
  }
  point(color, intensity, range, x, y, z, parent = this.root) { const l = new T.PointLight(color, intensity, range, 1.7); l.position.set(x, y, z); l.base = intensity; parent.add(l); return l; }
  rails(k, M, opts) { for (const t of this.map.tracks) railKit(k, t, M, { random: this.random, ...opts }); }
  scatter(geometry, material, count, place, { cast = true } = {}) { const m = new T.InstancedMesh(geometry, material, count); for (let i = 0; i < count; i++) {
    obj.position.set(0, 0, 0); obj.rotation.set(0, 0, 0); obj.scale.setScalar(1); place(obj, this.random, i); obj.updateMatrix(); m.setMatrixAt(i, obj.matrix); } m.castShadow = cast;
    m.receiveShadow = true; m.frustumCulled = false; return this.add(m); }
  // Plaque écrite : gros titre, petite ligne, cadre. back : couleur du fond.
  plaque(x, y, z, ry, w, h, big, small, color = '#e9eef0', { back = '#0b1318', power = 0.8, size = 384, light = color } = {}) {
    const o = sign(w, h, (c, W, H) => {
      c.fillStyle = back; c.fillRect(0, 0, W, H); c.strokeStyle = color; c.lineWidth = W / 48; c.strokeRect(W / 32, W / 32, W - W / 16, H - W / 16);
      text(c, W, H, big, { color, y: small ? 0.37 : 0.5, tall: 0.38 }); if (small) text(c, W, H, small, { color, y: 0.73, tall: 0.19, font: '700 60px Arial' });
    }, { power, size, light });
    o.position.set(x, y, z); o.rotation.y = ry; return this.add(o);
  }
  // Pièce qui cède : jour où elle se fissure, jour où elle tombe. fall(node, k) reçoit l'avancement 0..1.
  stage(node, { crack = 4, fall = 7, run }) { this.stages.push({ node, crack, fall, run, k: null }); return node; }
  // Un objet interactif reste visible tant qu'il existe dans la partie ; à l'atelier il n'y a pas de partie, on le montre.
  alive(game, id) { return !game?.site || !!game.props?.some(p => p.id === id); }
  // Lumière d'ambiance propre à un intérieur, faite de quelques panneaux lumineux : [couleur, puissance, x, y, z, largeur, hauteur].
  indoor(panels, base = 0x060708, intensity = 1) {
    const s = new T.Scene(), pm = new T.PMREMGenerator(this.renderer), box = new T.Mesh(new T.BoxGeometry(60, 30, 60), new T.MeshBasicMaterial({ color: base, side: T.BackSide })); s.add(box);
    for (const [c, p, x, y, z, w, h] of panels) { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({
      color: new T.Color(c).multiplyScalar(p), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); }
    const rt = pm.fromScene(s, 0.03, 0.1, 100); pm.dispose(); s.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); }); this.trash.push(rt); this.envMap = rt.texture;
      this.envPower = intensity;
  }
  // À appeler en fin de construction : applique la lumière d'intérieur à toutes les matières du décor.
  seal() { if (!this.envMap) return; this.lit = []; this.root.traverse(o => { for (const m of [o.material].flat()) if (m?.isMeshStandardMaterial && !m.envMap) { m.envMap = this.envMap;
    m.envMapIntensity = this.envPower; this.lit.push(m); } }); }
  ambient(k) { for (const m of this.lit ?? []) m.envMapIntensity = this.envPower * k; }
  update(t, calm, dt = 1 / 60, game = null) {
    if (this.footDirty) this.bakeFeet(); this.time = t; const day = game?.day ?? 1; for (const s of this.stages) { const want = day >= s.fall ? 1 : day >= s.crack ? 0.18 : 0;
      if (s.k === null) s.k = want; if (s.k !== want || !s.done) { s.k = Math.abs(want - s.k) < 0.002 ? want : DAMP(s.k, want, Math.min(1, dt * 1.6)); s.done = s.k === want;
      s.run(s.node, s.k); } }
    for (const f of this.ticks) f(t, calm, Math.min(dt, 0.1), game, game?.site);
  }
  reflect(camera, hidden) { this.ground?.reflect(camera, hidden); }
  dispose() {
    this.scene.remove(this.root); this.ground?.dispose(); for (const o of this.trash) o.dispose();
    this.root.traverse(o => { o.geometry?.dispose(); if (o.isInstancedMesh) o.dispose(); if (o.isLight) o.dispose?.(); for (const m of [o.material].flat()) { if (!m) continue;
      m.map?.dispose(); for (const u of Object.values(m.uniforms ?? {})) if (u.value?.isTexture && u.value !== this.ground?.mirror?.texture) u.value.dispose(); m.dispose(); } });
      this.ticks = []; this.stages = [];
  }
}

// --- Effets ----------------------------------------------------------------------
function instanced(geometry, data) { const g = new T.InstancedBufferGeometry(); g.index = geometry.index;
  for (const k of ['position', 'uv', 'normal']) if (geometry.attributes[k]) g.setAttribute(k, geometry.attributes[k]);
  for (const [k, [size, array]] of Object.entries(data)) g.setAttribute(k, new T.InstancedBufferAttribute(new Float32Array(array), size)); g.instanceCount = Infinity; return g; }
const board = () => new T.PlaneGeometry(1, 1);
function sheet(g, m, order = 4) { const o = new T.Mesh(g, m); o.frustumCulled = false; o.renderOrder = order; return o; }

// Flammes : list = [x, y, z, largeur, hauteur]. set(i, 0..1) règle chacune.
export function flames(list, { hot = [6, 3.4, 1.1], mid = [4.2, 1.15, 0.16], low = [1.1, 0.12, 0.03], speed = 1 } = {}) {
  const pos = [], dim = []; list.forEach(([x, y, z, w, h], i) => { pos.push(x, y, z); dim.push(w, h, (i * 0.618) % 1, 1); });
  const g = instanced(board(), { aPos: [3, pos], aDim: [4, dim] }), v = a => ({ value: new T.Vector3(...a) });
  const o = sheet(g, new T.ShaderMaterial({ ...PREMUL, uniforms: { ...G, uHot: v(hot), uMid: v(mid), uLow: v(low), uSpeed: { value: speed } },
    vertexShader: `attribute vec3 aPos;attribute vec4 aDim;varying vec2 q;varying float s,on;varying vec3 w;void main(){q=vec2(uv.x*2.-1.,uv.y);s=aDim.z;on=aDim.w;
      vec3 r=normalize(vec3(viewMatrix[0][0],0.,viewMatrix[2][0]));w=aPos+r*position.x*aDim.x*(.5+.5*on)+vec3(0.,(position.y+.42)*aDim.y*on,0.);
      gl_Position=on>.01?projectionMatrix*viewMatrix*vec4(w,1.):vec4(0.,0.,9.,1.);}`,
    fragmentShader: `varying vec2 q;varying float s,on;varying vec3 w;uniform float uTime,uSpeed;uniform vec3 uHot,uMid,uLow;${NOISE}${FOG}void main(){float y=q.y,t=uTime*uSpeed;
      float x=q.x+(n2(vec2(y*2.4-t*1.7,s*40.))-.5)*.9*y;float n=n2(vec2(x*2.4+s*31.,y*2.6-t*2.3))*.62+n2(vec2(x*5.6+s*17.,y*6.-t*4.1))*.38;float b=1.-abs(x)*(1.15+.9*y)-y*.92;
      float f=smoothstep(.06,.62,b+(n-.52)*1.35*smoothstep(0.,.35,y))*smoothstep(0.,.08,y);vec3 c=mix(uLow,uMid,smoothstep(.08,.5,f));c=mix(c,uHot,smoothstep(.55,1.,f*(1.1-y*.55)));
      float d=exp(-length(w-cameraPosition)*uFog*.5);gl_FragColor=vec4(c*f*d,f*.35);}`
  }), 5); o.set = (i, k) => { g.attributes.aDim.setW(i, k); g.attributes.aDim.needsUpdate = true; }; o.move = (i, x, y, z) => { g.attributes.aPos.setXYZ(i, x, y, z);
    g.attributes.aPos.needsUpdate = true; }; return o;
}
// Panaches : { x, y, z, r, h, n, dx, dz, lit, dark, speed, grow, power }. lit : couleur venue d'en bas.
export function plumes(list, { opacity = 0.6, order = 3 } = {}) {
  const a = [], b = [], c = [], d = [], e = []; for (const p of list) for (let i = 0; i < (p.n ?? 14); i++) { a.push(p.x, p.y, p.z, p.r);
    b.push(p.h, p.dx ?? 0, p.dz ?? 0, (i + 0.37 * ((i * 7) % 3)) / (p.n ?? 14)); const l = new T.Color(p.lit ?? 0x000000), k = new T.Color(p.dark ?? 0x0b0a0b);
    c.push(l.r * (p.power ?? 1), l.g * (p.power ?? 1), l.b * (p.power ?? 1), p.speed ?? 0.05); d.push(k.r, k.g, k.b, p.grow ?? 3); e.push(p.o ?? 1); }
  const o = sheet(instanced(board(), { aA: [4, a], aB: [4, b], aC: [4, c], aD: [4, d], aO: [1, e] }), new T.ShaderMaterial({ ...PREMUL, uniforms: { ...G, uO: { value: opacity } },
    vertexShader: `attribute vec4 aA,aB,aC,aD;attribute float aO;varying vec2 q;varying float p,s,al;varying vec3 w,lit,dk;uniform float uTime;void main(){p=fract(uTime*aC.w+aB.w);
      s=aB.w;q=uv*2.-1.;lit=aC.rgb;dk=aD.rgb;al=aO;float r=aA.w*(1.+aD.w*p);
      vec3 X=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]),Y=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]);float an=s*20.+p*1.3;
      vec2 k=vec2(q.x*cos(an)-q.y*sin(an),q.x*sin(an)+q.y*cos(an));float wob=sin(s*50.+p*9.)*aA.w*.5*p;
      w=aA.xyz+vec3(aB.y*pow(p,1.35)+wob,aB.x*pow(p,.86),aB.z*pow(p,1.35)+wob)+(X*k.x+Y*k.y)*r;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
    fragmentShader: `varying vec2 q;varying float p,s,al;varying vec3 w,lit,dk;uniform float uTime,uO;${NOISE}${FOG}void main(){float l=length(q);if(l>1.)discard;
      float n=fbm2(q*1.7+s*40.+vec2(0.,-uTime*.12));float a=smoothstep(1.,.15,l+(n-.5)*.9)*smoothstep(0.,.08,p)*smoothstep(1.,.45,p)*uO*al;
      vec3 c=dk*(.5+n*1.1)+lit*pow(1.-p,2.4)*(.35+.9*smoothstep(.35,.75,n))+dk*max(0.,q.y)*.4;c=airFog(c,w,cameraPosition);gl_FragColor=vec4(c*a,a);}`
  }), order); return o;
}
// Poussière, vapeur, braises dans une boîte fixe.
export function motes({ count = 200, at = [0, 3, -14], box = [30, 6, 30], size = 0.04, color = [1, 0.9, 0.7], power = 1, vel = [0.1, 0.05, 0], sway = 0.4, twinkle = 0, random = seeded(5) }) {
  const s = []; for (let i = 0; i < count * 4; i++) s.push(random());
  return sheet(instanced(board(), { aS: [4, s] }), new T.ShaderMaterial({ ...PREMUL, uniforms: { ...G, uAt: { value: new T.Vector3(...at) }, uBox: {
    value: new T.Vector3(...box) }, uVel: { value: new T.Vector3(...vel) }, uC: { value: new T.Vector3(...color).multiplyScalar(power) }, uP: {
    value: new T.Vector3(size, sway, twinkle) } },
    vertexShader: `attribute vec4 aS;varying vec2 q;varying float a;uniform vec3 uAt,uBox,uVel,uP;uniform float uTime;void main(){q=uv*2.-1.;float ph=aS.w*60.+uTime*(.4+aS.x);
      vec3 p=mod(aS.xyz*uBox+uVel*uTime*(.6+aS.w*.8)+vec3(sin(ph),sin(ph*1.3)*.5,cos(ph*.9))*uP.y,uBox);vec3 e=min(p,uBox-p);
      a=smoothstep(0.,.6,min(e.x,min(e.y,e.z)))*mix(1.,.5+.5*sin(uTime*(3.+aS.x*6.)+aS.y*50.),uP.z);p+=uAt-uBox*.5;vec4 m=viewMatrix*vec4(p,1.);a*=smoothstep(.6,2.,-m.z);
      m.xy+=position.xy*uP.x*(.5+aS.y);gl_Position=projectionMatrix*m;}`,
    fragmentShader: 'varying vec2 q;varying float a;uniform vec3 uC;void main(){float f=smoothstep(1.,0.,length(q));gl_FragColor=vec4(uC*f*f*a,0.);}' }), 6);
}
// Cônes de lumière : { from:[x,y,z], to:[x,y,z], r, r0, color, power }. set(i, power), aim(i, from, to).
export function shafts(list, { dust = 0.6 } = {}) {
  const g = new T.CylinderGeometry(1, 1, 1, 28, 1, true); g.translate(0, -0.5, 0); g.rotateX(-Math.PI / 2); // de l'origine vers −z… puis orienté
  const a = [], b = [], c = [], d = []; for (const s of list) { a.push(...s.from, s.r0 ?? 0.12); b.push(...s.to, s.r); const k = new T.Color(s.color ?? 0xffffff); c.push(k.r, k.g, k.b);
    d.push(s.power ?? 1); }
  const geo = instanced(g, { aA: [4, a], aB: [4, b], aC: [3, c], aP: [1, d] }), o = sheet(geo, new T.ShaderMaterial({ ...PREMUL, side: T.DoubleSide, uniforms: { ...G, uD: { value: dust } },
    vertexShader: `attribute vec4 aA,aB;attribute vec3 aC;attribute float aP;varying vec3 n,v,c,w;varying float h;void main(){vec3 ax=aB.xyz-aA.xyz;float L=length(ax);ax/=L;
      vec3 X=normalize(cross(abs(ax.y)>.9?vec3(1.,0.,0.):vec3(0.,1.,0.),ax)),Y=cross(ax,X);h=-position.z;float r=mix(aA.w,aB.w,h);vec2 e=position.xy;w=aA.xyz+ax*L*h+(X*e.x+Y*e.y)*r;
      n=mat3(viewMatrix)*(X*e.x+Y*e.y);vec4 m=viewMatrix*vec4(w,1.);v=-m.xyz;c=aC*aP;gl_Position=projectionMatrix*m;}`,
    fragmentShader: `varying vec3 n,v,c,w;varying float h;uniform float uTime,uFog,uRain,uD;${NOISE}void main(){float f=pow(abs(dot(normalize(n),normalize(v))),2.4);
      float k=(1.-h)*(1.-h)*.85+.15*(1.-h);float dn=.55+.9*n3(w*.55+vec3(uTime*.15,-uTime*.08,0.));gl_FragColor=vec4(c*f*k*dn*(.05*uD+uFog*1.4+uRain*.05)*smoothstep(.0,.04,h),0.);}` }), 5);
  o.set = (i, k) => { geo.attributes.aP.setX(i, k); geo.attributes.aP.needsUpdate = true; }; o.aim = (i, f, t) => { geo.attributes.aA.setXYZ(i, ...f); geo.attributes.aB.setXYZ(i, ...t);
    geo.attributes.aA.needsUpdate = geo.attributes.aB.needsUpdate = true; }; return o;
}
// Halos de lampes : { x, y, z, size, color, power }.
export function halos(list) {
  const a = [], c = []; for (const s of list) { a.push(s.x, s.y, s.z, s.size ?? 1); const k = new T.Color(s.color); c.push(k.r, k.g, k.b, s.power ?? 1); }
  const g = instanced(board(), { aA: [4, a], aC: [4, c] }), o = sheet(g, new T.ShaderMaterial({ ...PREMUL, uniforms: G, vertexShader: `attribute vec4 aA,aC;varying vec2 q;
    varying vec3 c;varying float d;void main(){q=uv*2.-1.;c=aC.rgb*aC.a;vec4 m=viewMatrix*vec4(aA.xyz,1.);d=-m.z;m.xy+=position.xy*aA.w*2.;m.z+=.25;gl_Position=projectionMatrix*m;
    }`, fragmentShader: `varying vec2 q;varying vec3 c;varying float d;uniform float uFog;void main(){float r=length(q);if(r>1.)discard;float f=.22*pow(1.-r,2.)+.9*pow(max(0.,1.-r),9.);
    gl_FragColor=vec4(c*f*(.5+uFog*14.)*exp(-d*uFog*.6),0.);}` }), 6);
  o.set = (i, k) => { g.attributes.aC.setW(i, k); g.attributes.aC.needsUpdate = true; }; o.move = (i, x, y, z) => { g.attributes.aA.setXYZ(i, x, y, z); g.attributes.aA.needsUpdate = true; }; return o;
}
// Foule lointaine, hors de portée : silhouettes à contre-jour qui piétinent. list = [x, y, z, taille].
export function crowd(list, { color = 0x0c0a0c, rim = [0.3, 0.12, 0.06] } = {}) {
  const k = new Kit(), m = HOLD, add = (g, ...a) => k.add(g, m, ...a), leg = (x, r) => add(new T.CylinderGeometry(0.075, 0.055, 0.85, 5), x, 0.43, r * 0.4, r, 0, 0);
  leg(-0.1, 0.22); leg(0.12, -0.18); add(new T.CylinderGeometry(0.2, 0.15, 0.62, 7), 0, 1.13, 0.02, 0.14, 0, 0.05, 1, 1, 0.7);
    add(new T.SphereGeometry(0.115, 7, 6), 0.03, 1.58, 0.1, 0.4, 0, 0, 1, 1.2, 1); add(new T.CylinderGeometry(0.05, 0.035, 0.62, 5), -0.25, 1.06, 0.14, 0.5, 0, -0.18);
    add(new T.CylinderGeometry(0.05, 0.035, 0.6, 5), 0.27, 1.05, -0.02, -0.12, 0, 0.2);
  const geo = k.build().children[0].geometry, a = [], b = []; list.forEach(([x, y, z, s], i) => { a.push(x, y, z, s ?? 1); b.push((i * 0.618) % 1, ((i * 0.377) % 1 - 0.5) * 1.6); });
  const o = sheet(instanced(geo, { aA: [4, a], aB: [2, b] }), new T.ShaderMaterial({ uniforms: { ...G, uC: { value: new T.Color(color) }, uR: { value: new T.Vector3(...rim) } },
    vertexShader: `attribute vec4 aA;attribute vec2 aB;varying vec3 w,n;uniform float uTime;void main(){float t=uTime*(1.1+aB.x)+aB.x*40.;vec3 p=position;float h=clamp(p.y/1.7,0.,1.);
      p.x+=sin(t)*.09*h;p.z+=sin(t*.7+2.)*.07*h+sin(t+p.x*9.)*.09*(1.-h)*step(p.y,.9);p.y+=abs(sin(t))*.03;float c=cos(aB.y),s=sin(aB.y);
      p=vec3(p.x*c+p.z*s,p.y,p.z*c-p.x*s)*aA.w*(.9+.2*fract(aB.x*7.));w=p+aA.xyz;n=vec3(normal.x*c+normal.z*s,normal.y,normal.z*c-normal.x*s);
      gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
    fragmentShader: `varying vec3 w,n;uniform vec3 uC,uR;${FOG}void main(){vec3 v=normalize(cameraPosition-w);float r=pow(1.-abs(dot(normalize(n),v)),2.5);
      gl_FragColor=vec4(airFog(uC*(.6+.5*max(n.y,0.))+uR*r,w,cameraPosition),1.);}` }), 0); return o;
}
// Panneau dessiné : écran, enseigne, plaque. draw(contexte, largeur, hauteur).
export function sign(w, h, draw, { power = 1, size = 512, additive = false, side = T.FrontSide, light = null } = {}) {
  const c = document.createElement('canvas'); c.width = size; c.height = Math.max(8, Math.round(size * h / w)); const x = c.getContext('2d'); draw(x, c.width, c.height);
    const map = new T.CanvasTexture(c); map.anisotropy = 8; map.colorSpace = T.SRGBColorSpace;
  const m = new T.MeshBasicMaterial({ map, color: new T.Color(1, 1, 1).multiplyScalar(power), fog: false, side, ...(additive ? {
    transparent: true, blending: T.AdditiveBlending, depthWrite: false } : {}) }); m.power = power; const o = new T.Mesh(new T.PlaneGeometry(w, h), m); if (light) o.userData.light = {
    color: new T.Color(light), power: power * w * h * 1.5, radius: 3 + Math.max(w, h) }; o.redraw = f => { f(x, c.width, c.height); map.needsUpdate = true; }; return o;
}
export function text(x, w, h, value, { color = '#fff', back = null, font = '900 150px Arial', y = 0.5, glow: halo = 0, fit = 0.88, tall = 0.7 } = {}) {
  if (back) { x.fillStyle = back; x.fillRect(0, 0, w, h); } x.save(); x.font = font; x.textAlign = 'center'; x.textBaseline = 'middle';
    const px = parseFloat(font.match(/([\d.]+)px/)[1]), s = Math.min(w * fit / x.measureText(value).width, h * tall / px); x.translate(w / 2, h * y); x.scale(s, s); if (halo) {
    x.shadowColor = color; x.shadowBlur = halo; } x.fillStyle = color; x.fillText(value, 0, px * 0.04); x.restore();
}
// Lampe de signalement des objets interactifs : elle respire, on la voit de loin.
export function beacon(place, color = 0xffb020, r = 0.09) { const m = glow(color, 5), o = new T.Mesh(new T.SphereGeometry(r, 12, 8), m); o.userData.light = {
  color: new T.Color(color), power: 6, radius: 5 }; const base = m.color.clone(); place.ticks.push((t, calm) => {
  m.color.copy(base).multiplyScalar(calm ? 0.8 : 0.45 + 0.55 * Math.pow(0.5 + 0.5 * Math.sin(t * 4.2), 2)); }); return o; }

// --- Constructions ----------------------------------------------------------------
const V = p => new T.Vector3(...p), UP = new T.Vector3(0, 1, 0);
export function beam(k, m, a, b, w = 0.15, h = w, bevel = 0) { const p = V(a), q = V(b), d = q.clone().sub(p), l = d.length(),
  e = new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(UP, d.normalize())); p.add(q).multiplyScalar(0.5);
  return k.box(m, w, l, h, p.x, p.y, p.z, e.x, e.y, e.z, bevel); }
export function bar(k, m, a, b, r = 0.03, seg = 6) { const p = V(a), q = V(b), d = q.clone().sub(p), l = d.length(),
  e = new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(UP, d.normalize())); p.add(q).multiplyScalar(0.5); return k.rod(m, r, l, p.x, p.y, p.z, e.x, e.y, e.z, r, seg);
  }
// Tuyau à coudes francs, brides régulières.
export function pipe(k, m, points, r = 0.2, { seg = 12, flange = 3.5, ring = m } = {}) {
  points.forEach((p, i) => { if (i && i < points.length - 1) k.add(new T.SphereGeometry(r * 1.06, seg, 8), m, ...p); if (!i) return;
    const a = V(points[i - 1]), b = V(p), l = a.distanceTo(b); bar(k, m, points[i - 1], p, r, seg); if (flange) for (let d = Math.min(l * 0.5, 0.6); d < l; d += flange) {
    const c = a.clone().lerp(b, d / l), e = a.clone().lerp(b, Math.min(1, (d + 0.09) / l)); bar(k, ring, c.toArray(), e.toArray(), r * 1.38, seg); } });
}
export const cable = (k, m, a, b, sag = 1, r = 0.025, seg = 20) => k.tube(m, [a, [a[0] * 0.75 + b[0] * 0.25, (a[1] * 3 + b[1]) / 4 - sag * 0.75, a[2] * 0.75 + b[2] * 0.25],
  [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - sag, (a[2] + b[2]) / 2], [a[0] * 0.25 + b[0] * 0.75, (a[1] + b[1] * 3) / 4 - sag * 0.75, a[2] * 0.25 + b[2] * 0.75], b], r, seg);
// Tuyau souple ou câble qui serpente au sol.
export function hose(k, m, a, b, r = 0.05, R = Math.random, wild = 1.2) { const p = [], n = 7; for (let i = 0; i <= n; i++) { const t = i / n, w = Math.sin(t * Math.PI) * wild;
  p.push([a[0] + (b[0] - a[0]) * t + (R() - 0.5) * 2 * w, r * 0.8, a[1] + (b[1] - a[1]) * t + (R() - 0.5) * 2 * w]); } return k.tube(m, p, r, 44); }
// Vêtement ou sac abandonné, casque, valise : les traces de ceux qui étaient là.
export function bundle(k, m, x, z, s = 0.3, ry = 0) { k.add(new T.SphereGeometry(s, 9, 7), m, x, s * 0.5, z, 0, ry, 0.2, 1.15, 0.62, 0.85);
  k.add(new T.TorusGeometry(s * 0.45, s * 0.07, 5, 12, 3.6), m, x, s * 0.95, z, 0, ry, 0); }
export function suitcase(k, m, trim, x, z, ry = 0, flat = false) { if (flat) { k.box(m, 0.72, 0.22, 0.5, x, 0.12, z, 0, ry, 0, 0.05); return;
  } k.box(m, 0.62, 0.46, 0.2, x, 0.27, z, 0, ry, 0.03, 0.06); k.add(new T.TorusGeometry(0.09, 0.016, 5, 10, 3.14), trim, x, 0.5, z, 0, ry, 0);
  for (const e of [-0.2, 0.2]) k.box(trim, 0.04, 0.48, 0.22, x + Math.cos(ry) * e, 0.27, z - Math.sin(ry) * e, 0, ry, 0.03, 0); }
export function railing(k, m, points, { h = 1.05, step = 1.5, r = 0.022 } = {}) { points.forEach((p, i) => { if (!i) return;
  const a = points[i - 1], n = Math.max(1, Math.round(Math.hypot(p[0] - a[0], p[1] - a[1], p[2] - a[2]) / step)); for (let j = 0; j <= n; j++) {
  const f = j / n, q = a.map((v, c) => v + (p[c] - v) * f); bar(k, m, q, [q[0], q[1] + h, q[2]], r, 5);
  } for (const y of [h, h * 0.52]) bar(k, m, [a[0], a[1] + y, a[2]], [p[0], p[1] + y, p[2]], r, 5); }); }
export function ladder(k, m, x, y0, y1, z, ry = 0) { const c = Math.cos(ry), s = Math.sin(ry);
  for (const e of [-0.24, 0.24]) k.rod(m, 0.025, y1 - y0, x + c * e, (y0 + y1) / 2, z - s * e, 0, 0, 0, 0.025, 5); for (let y = y0 + 0.2; y < y1;
  y += 0.32) k.box(m, 0.48, 0.025, 0.025, x, y, z, 0, ry, 0, 0); }
// Poutre treillis entre deux points.
export function truss(k, m, a, b, size = 0.7, { r = 0.045, step = 1.2 } = {}) {
  const A = V(a), B = V(b), d = B.clone().sub(A), l = d.length(); d.normalize(); const X = new T.Vector3().crossVectors(Math.abs(d.y) > 0.9 ? new T.Vector3(1, 0, 0) : UP,
    d).normalize(), Y = new T.Vector3().crossVectors(d, X), c = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => X.clone().multiplyScalar(u * size / 2).addScaledVector(Y,
    v * size / 2));
  for (const o of c) bar(k, m, A.clone().add(o).toArray(), B.clone().add(o).toArray(), r, 5); const n = Math.max(1, Math.round(l / step)); for (let i = 0; i < n; i++) {
    const p = A.clone().addScaledVector(d, l * i / n), q = A.clone().addScaledVector(d, l * (i + 1) / n);
    c.forEach((o, j) => bar(k, m, (i % 2 ? p : q).clone().add(o).toArray(), (i % 2 ? q : p).clone().add(c[(j + 1) % 4]).toArray(), r * 0.6, 4)); }
}
export function barrel(k, m, ring, x, y, z, ry = 0, rz = 0) { const c = Math.sin(rz), up = Math.cos(rz); k.rod(m, 0.29, 0.86, x, y, z, 0, ry, rz, 0.29, 16);
  for (const d of [-0.42, -0.14, 0.14, 0.42]) k.add(new T.TorusGeometry(0.292, 0.014, 5, 18), ring, x - c * d * Math.cos(ry), y + d * up, z + c * d * Math.sin(ry), Math.PI / 2, 0, 0); }
export function sandbags(k, m, x, z, ry, n = 6, rows = 4, R = Math.random) { for (let row = 0; row < rows; row++) for (let i = 0; i < n - (row > 1 ? row - 1 : 0); i++) {
  const o = (i - (n - 1 - (row > 1 ? row - 1 : 0)) / 2 + (row % 2) * 0.25) * 0.58; k.add(new T.SphereGeometry(0.32, 9, 6), m, x + Math.cos(ry) * o, 0.14 + row * 0.23,
  z - Math.sin(ry) * o, 0, ry + (R() - 0.5) * 0.25, (R() - 0.5) * 0.1, 1.05, 0.5, 0.66); } }
// Barrière en béton.
export function barrier(k, m, x, z, ry, l = 2.4) { const s = new T.Shape(); s.moveTo(-0.32, 0); s.lineTo(-0.32, 0.12); s.lineTo(-0.13, 0.36); s.lineTo(-0.09, 0.9); s.lineTo(0.09, 0.9);
  s.lineTo(0.13, 0.36); s.lineTo(0.32, 0.12); s.lineTo(0.32, 0); const g = new T.ExtrudeGeometry(s, { depth: l, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 1 });
  g.translate(0, 0, -l / 2); k.add(g, m, x, 0.01, z, 0, ry + Math.PI / 2, 0); }
export const rock = (r = 1, seed = 1, detail = 1) => { const g = new T.IcosahedronGeometry(r, detail), p = g.attributes.position, h = seeded(seed * 97 + 13), map = new Map();
  for (let i = 0; i < p.count; i++) { const key = [p.getX(i), p.getY(i), p.getZ(i)].map(v => v.toFixed(3)).join(); if (!map.has(key)) map.set(key, 0.72 + h() * 0.5);
  const f = map.get(key); p.setXYZ(i, p.getX(i) * f, p.getY(i) * f * 0.8, p.getZ(i) * f); } g.computeVertexNormals(); return g; };
// Mobilier : bureau à deux écrans, chaise à roulettes, brancard.
export function desk(k, s, M, glowing, x, z, ry = 0, w = 2.2) {
  const c = Math.cos(ry), d = Math.sin(ry), at = (m, sw, sh, sd, u, y, v, b = 0.015, rx = 0) => k.box(m, sw, sh, sd, x + c * u + d * v, y, z - d * u + c * v, rx, ry, 0, b);
  at(M.top, w, 0.06, 0.9, 0, 0.76, 0); at(M.body, 0.5, 0.7, 0.8, w / 2 - 0.3, 0.37, 0, 0.03); at(M.dark, 0.06, 0.74, 0.8, -w / 2 + 0.06, 0.37, 0);
    for (const y of [0.2, 0.42, 0.62]) at(M.dark, 0.16, 0.02, 0.03, w / 2 - 0.3, y, 0.41, 0);
  for (const e of [-0.45, 0.22]) { at(M.dark, 0.58, 0.38, 0.04, e, 1.1, -0.2, 0.012); at(M.dark, 0.08, 0.16, 0.06, e, 0.86, -0.22, 0);
    if (glowing) s.box(glowing, 0.52, 0.32, 0.01, x + c * e + d * -0.174, 1.1, z - d * e + c * -0.174, 0, ry, 0, 0); at(M.dark, 0.44, 0.025, 0.15, e, 0.8, 0.16, 0.008); }
}
export function chair(k, M, x, z, ry = 0, fallen = false) {
  if (fallen) { k.box(M.cloth, 0.5, 0.09, 0.48, x, 0.3, z, 0, ry, 1.5, 0.03); k.box(M.cloth, 0.5, 0.6, 0.08, x + 0.35 * Math.cos(ry), 0.26, z - 0.35 * Math.sin(ry), 0, ry + 1.3, 1.5,
    0.03); k.rod(M.dark, 0.03, 0.42, x - 0.2, 0.3, z, 0, ry, 1.5); return; }
  k.rod(M.dark, 0.03, 0.4, x, 0.27, z); for (let i = 0; i < 5; i++) { const a = i * 1.2566 + ry;
    k.box(M.dark, 0.3, 0.035, 0.05, x + Math.cos(a) * 0.15, 0.08, z - Math.sin(a) * 0.15, 0, a, 0, 0);
    k.add(new T.SphereGeometry(0.035, 6, 5), M.dark, x + Math.cos(a) * 0.3, 0.035, z - Math.sin(a) * 0.3); }
  k.box(M.cloth, 0.5, 0.09, 0.48, x, 0.49, z, 0, ry, 0, 0.04); k.box(M.cloth, 0.46, 0.56, 0.08, x + Math.sin(ry) * 0.24, 0.88, z + Math.cos(ry) * 0.24, 0.12, ry, 0, 0.04);
}
export function gurney(k, M, x, z, ry = 0, sheet = M.cloth) {
  const c = Math.cos(ry), d = Math.sin(ry), P = (u, y, v) => [x + c * u + d * v, y, z - d * u + c * v];
  k.box(M.steel, 0.72, 0.05, 1.95, x, 0.72, z, 0, ry, 0); k.box(sheet, 0.68, 0.11, 1.4, ...P(0, 0.8, 0.22), 0, ry, 0, 0.05);
    k.box(sheet, 0.68, 0.11, 0.62, ...P(0, 0.93, -0.72), -0.5, ry, 0, 0.05); k.box(sheet, 0.05, 0.42, 0.9, ...P(0.37, 0.62, 0.3), 0, ry, 0.06, 0.02);
  for (const u of [-0.3, 0.3]) for (const v of [-0.8, 0.8]) { bar(k, M.steel, P(u, 0.7, v), P(u, 0.12, -v * 0.85), 0.018, 5);
    k.add(new T.TorusGeometry(0.07, 0.025, 6, 12), M.dark, ...P(u, 0.09, v), 0, ry + 1.57, 0); }
  bar(k, M.steel, P(-0.3, 0.72, -0.9), P(-0.3, 1.9, -0.9), 0.014, 5); k.box(sheet, 0.14, 0.22, 0.05, ...P(-0.3, 1.74, -0.86), 0, ry, 0, 0.02);
}
