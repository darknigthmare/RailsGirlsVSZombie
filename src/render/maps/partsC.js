// Outils des décors C : base commune, matières, foules d'objets, brume, halos, particules d'ambiance, arbres, pierres, conteneurs.
import * as T from 'three';
import { G, FOG, glow } from '../env.js';
import { pbr, relief } from './aged.js';
import { dims } from '../soil.js';
import { NOISE } from '../glsl.js';
import { Kit, seeded } from '../kit.js';
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { railKit } from './rail.js';

const TAU = Math.PI * 2;
export const hex = (c, k = 1) => new T.Color(c).multiplyScalar(k);
// Gravier : cellules irrégulières (x : bombé 0-1, y : teinte propre au caillou). À passer dans `pars`.
export const PEBBLE = 'vec2 pebble(vec2 p){vec2 i=floor(p),f=fract(p);float d=9.,e=9.,id=0.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),c=i+g;vec2 o=vec2(h21(c),h21(c+17.3));float q=length(g+.15+.7*o-f);if(q<d){e=d;d=q;id=h21(c+5.1);}else e=min(e,q);}return vec2(smoothstep(.02,.42,e-d),id);}';
export const rgb = c => new T.Color(c).toArray();
// Briques, moellons et tôle nervurée, en coordonnées du monde.
const UV = 'vec3 an=abs(normalize(vWN));vec2 u=an.y>.6?vW.xz:an.x>an.z?vW.zy:vW.xy;';
const BRICK = `{${UV}vec2 b=vec2(u.x/.5,u.y/.17);b.x+=.5*mod(floor(b.y),2.);vec2 e=abs(fract(b)-.5);float m=max(smoothstep(.38,.48,e.y),smoothstep(.45,.49,e.x)),r=h21(floor(b)),aa=smoothstep(.7,.15,max(fwidth(u.x)*2.,fwidth(u.y)*5.9));m*=aa;r=mix(.5,r,aa);diffuseColor.rgb*=.6+.75*r;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.09,.09,.08),m*.8);gDetail=mix(gDetail+r*.35*aa,-.05,m*aa);diffuseColor.rgb*=1.-.45*smoothstep(.3,.65,n2(vec2(u.x*3.,u.y*.16))*n2(vec2(u.x*9.,u.y*.35))*2.);}`;
const BLOCKS = `{${UV}vec2 b=vec2(u.x/1.15,u.y/.52);b.x+=.5*mod(floor(b.y),2.)+.12*h11(floor(b.y));vec2 e=abs(fract(b)-.5);float m=max(smoothstep(.44,.495,e.y),smoothstep(.475,.497,e.x)),r=h21(floor(b)),aa=smoothstep(.6,.12,max(fwidth(u.x),fwidth(u.y)*2.));m*=.3+.7*aa;diffuseColor.rgb*=.72+.5*r;diffuseColor.rgb*=1.-.6*m;gDetail=mix(gDetail+r*.2*aa,-.5,m*aa);diffuseColor.rgb*=1.-.5*smoothstep(.3,.65,n2(vec2(u.x*3.,u.y*.16))*n2(vec2(u.x*9.,u.y*.35))*2.);}`;
const MOSS = '{float mo=smoothstep(.48,.66,fbm3(vW*.9)*.75+normalize(vWN).y*.22);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.055,.085,.028)*(.5+gDetail),mo);gDetail+=mo*n3(vW*24.)*.6;}';
const BARK = '{float a=atan(vO.x,vO.z),r=n2(vec2(a*7.+n2(vO.yy*2.)*1.5,vO.y*1.3)),k=smoothstep(.25,.6,r);diffuseColor.rgb*=.35+.95*k;gDetail=k+gDetail*.35;}';
const RIBS = `{${UV}float s=an.y>.6?.5:abs(fract(u.x*2.9)-.5)*2.;float aa=smoothstep(.45,.12,max(fwidth(u.x),fwidth(u.y))*2.9);s=mix(.5,smoothstep(.25,.75,s),aa);gDetail=gDetail*.3+s*2.2*aa;diffuseColor.rgb*=.72+.36*s;float ru=smoothstep(.58,.76,fbm3(vW*1.1)*.8+n2(vec2(u.x*6.,u.y*.5))*.28);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.16,.065,.03)*(.5+gDetail*.4),ru);}`;
const PLANK = `{${UV}float p=fract(u.x/.24),e=smoothstep(.44,.5,abs(p-.5)),r=h11(floor(u.x/.24)+3.),aa=smoothstep(.5,.12,max(fwidth(u.x),fwidth(u.y))*4.2);e*=aa;diffuseColor.rgb*=(.6+.7*r)*(1.-.75*e);gDetail=gDetail*.5+n2(vec2(u.x*40.,u.y*1.5))*.6-e*1.4;}`;
export const GLSL = { UV, BRICK, BLOCKS, MOSS, BARK, RIBS, PLANK };

// Aiguilles : le bord de chaque branche est rongé en rameaux, plus clair au bout qu'au cœur, où il fait nuit.
const NEEDLE = `{vec2 q=vec2(abs(vUvM.x-.5)*2.,vUvM.y);float e=1.-abs(q.y-.5)*2.,rib=q.y*13.+q.x*4.5,tw=abs(fract(rib)-.5)*2.,id=h11(floor(rib)+floor(vO.y*9.)),far=smoothstep(.25,.9,fwidth(rib));float edge=q.x-e*(1.15-mix(tw*(.35+.4*id),.3,far));if(edge>0.)discard;
  float h=mix(1.-tw,.5,far);diffuseColor.rgb*=(.4+.75*q.y+.45*q.x)*(.62+.7*h);gDetail=gDetail*.4+h*.7;}`;
export const NEEDLE_UV = ''; // vUvM vient désormais du morceau commun, à toutes les qualités (relief cuit dès la Basse)
export { NEEDLE };
const RECIPES = {
  stone: () => pbr({ color: 0x6f6d6a, roughness: 0.92 }, { scale: 1.3, bump: 0.035, grime: 0.6, grain: 'rock' }),
  blocks: () => pbr({ color: 0x73706b, roughness: 0.92 }, { scale: 1.3, bump: 0.035, grime: 0.5, color: BLOCKS }),
  mossy: () => pbr({ color: 0x66655f, roughness: 0.95 }, { scale: 1.5, bump: 0.04, grime: 0.6, color: MOSS, grain: 'rock' }),
  brick: () => pbr({ color: 0x6d4032, roughness: 0.9 }, { scale: 1, bump: 0.03, grime: 0.6, color: BRICK }),
  concrete: () => pbr({ color: 0x77756f, roughness: 0.9 }, { scale: 1.1, bump: 0.03, grime: 0.55 }),
  dark: () => pbr({ color: 0x25272c, roughness: 0.58, metalness: 0.6 }, { scale: 3, bump: 0.006 }),
  steel: () => pbr({ color: 0x8d9096, roughness: 0.38, metalness: 0.95 }, { scale: 4, bump: 0.004, grime: 0.6 }),
  rust: () => pbr({ color: 0x74402a, roughness: 0.88, metalness: 0.3 }, { scale: 2.4, bump: 0.02, vary: 0.85, grime: 0.8 }),
  copper: () => pbr({ color: 0xa5623a, roughness: 0.42, metalness: 0.85 }, { scale: 2, bump: 0.01, grime: 0.6, color: 'diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.12,.3,.24),smoothstep(.5,.72,fbm3(vW*1.3)));' }),
  rubber: () => pbr({ color: 0x101113, roughness: 0.92 }, { scale: 5, bump: 0.01 }),
  glass: () => pbr({ color: 0x0a0d12, roughness: 0.08, metalness: 0.7 }, { bump: 0.001, vary: 0.1, grime: 0.4 }),
  wood: () => pbr({ color: 0x5a3d26, roughness: 0.92 }, { scale: 2.5, bump: 0.02, vary: 0.8 }),
  planks: () => pbr({ color: 0x6b4c32, roughness: 0.9 }, { scale: 2, bump: 0.02, vary: 0.6, color: PLANK, flake: 0 }),
  bark: () => pbr({ color: 0x4a3a2e, roughness: 0.97 }, { space: 'object', scale: 2.2, bump: 0.05, color: BARK, key: 'bark' }),
  leaf: () => pbr({ color: 0x1e3a24, roughness: 0.85, side: T.DoubleSide }, { scale: 3, bump: 0.02, vary: 0.9, grime: 0.2, leaf: 0.8 }),
  needle: () => pbr({ color: 0x24442b, roughness: 0.88, side: T.DoubleSide }, { scale: 3, bump: 0.02, vary: 0.7, grime: 0.1, color: NEEDLE, pars: NEEDLE_UV, key: 'aiguilles' }),
  frosted: () => pbr({ color: 0x20382c, roughness: 0.9, side: T.DoubleSide }, { scale: 3, bump: 0.02, vary: 0.15, grime: 0, pars: NEEDLE_UV, color: `${NEEDLE}{float sn=smoothstep(.42,.62,n3(vO*vec3(9.,5.,9.))*.55+(1.-abs(vUvM.x-.5)*2.)*.32+.12);if(gl_FrontFacing)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.62,.69,.79),sn);gDetail=mix(gDetail,.7,sn);}`, key: 'aiguilles givre' }),
  dead: () => pbr({ color: 0x3a3029, roughness: 0.98 }, { space: 'object', scale: 3, bump: 0.03, vary: 0.8 }),
  cloth: () => pbr({ color: 0x6a6048, roughness: 1, side: T.DoubleSide }, { scale: 6, bump: 0.02 }),
  bone: () => pbr({ color: 0xb9ad92, roughness: 0.8 }, { scale: 4, bump: 0.01, grime: 0.7 }),
  bronze: () => pbr({ color: 0x54503a, roughness: 0.5, metalness: 0.7 }, { scale: 2, bump: 0.012, color: 'diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.10,.22,.18),smoothstep(.45,.7,fbm3(vW*1.6)));' }),
  gold: () => pbr({ color: 0xb98a3a, roughness: 0.35, metalness: 0.9 }, { scale: 3, bump: 0.006, grime: 0.6 }),
  boxRed: () => pbr({ color: 0x7d2418, roughness: 0.6, metalness: 0.35 }, { scale: 1.2, bump: 0.02, grime: 0.7, color: RIBS }),
  boxBlue: () => pbr({ color: 0x1f4358, roughness: 0.6, metalness: 0.35 }, { scale: 1.2, bump: 0.02, grime: 0.7, color: RIBS }),
  boxOchre: () => pbr({ color: 0x9a5c1f, roughness: 0.6, metalness: 0.35 }, { scale: 1.2, bump: 0.02, grime: 0.7, color: RIBS }),
  boxGreen: () => pbr({ color: 0x2c4a38, roughness: 0.6, metalness: 0.35 }, { scale: 1.2, bump: 0.02, grime: 0.7, color: RIBS }),
  boxGrey: () => pbr({ color: 0x8b8d8c, roughness: 0.6, metalness: 0.35 }, { scale: 1.2, bump: 0.02, grime: 0.7, color: RIBS }),
  hazard: () => pbr({ color: 0xffffff, roughness: 0.6, metalness: 0.2 }, { color: 'diffuseColor.rgb=mix(vec3(.025),vec3(.75,.42,.02),step(.5,fract((vW.x+vW.y+vW.z)*2.2)))*(.55+.5*gDetail);', key: 'hz' }),
  red: () => pbr({ color: 0x7a1a16, roughness: 0.5, metalness: 0.4 }, { grime: 0.7, vary: 0.5 }),
  yellow: () => pbr({ color: 0xb97b14, roughness: 0.5, metalness: 0.2 }, { grime: 0.8, vary: 0.5 }),
  white: () => pbr({ color: 0xb6b8b6, roughness: 0.55, metalness: 0.2 }, { grime: 0.6, vary: 0.35, bump: 0.01 }),
  snow: () => pbr({ color: 0xcfdbe8, roughness: 0.82 }, { age: 0, scale: 0.7, bump: 0.05, vary: 0.12, grime: 0 }),
  ice: () => pbr({ color: 0x7fb4c8, roughness: 0.12, metalness: 0.1, transparent: true, opacity: 0.86 }, { age: 0, scale: 1.6, bump: 0.03, vary: 0.5, grime: 0, color: 'diffuseColor.rgb+=.25*smoothstep(.06,.0,abs(fbm3(vW*1.7)-.5));', key: 'glace' }),
  sand: () => pbr({ color: 0xb98a52, roughness: 0.96 }, { age: 0, scale: 0.6, bump: 0.05, vary: 0.25, grime: 0.15 }),
  sandstone: () => pbr({ color: 0xa87a4c, roughness: 0.95 }, { scale: 0.9, bump: 0.045, grime: 0.3, color: '{float s=n2(vec2(vW.y*3.2+n2(vW.xz*.4)*1.6,.5));diffuseColor.rgb*=.65+.6*s;gDetail=gDetail*.6+s*.7;}' + relief('rock', { size: 9, k: 1.2, tone: 0.7 }) + relief('rock', { size: 2.6, k: 0.5, tone: 0.35 }), flake: 0, key: 'gres' }),
  warm: () => dims(glow(0xffb469, 7)), cold: () => dims(glow(0xbfd8ff, 6)), redGlow: () => glow(0xff1c10, 5), amber: () => glow(0xffa22c, 6), green: () => glow(0x6bffa0, 4), violet: () => glow(0x8b5cf6, 5)
};

function quarters(kit) {
  const out = [0, 1, 2, 3].map(() => new Kit()), c = new T.Vector3();
  for (const [m, list] of kit.sets) for (const g of list) { g.computeBoundingBox(); g.boundingBox.getCenter(c); const q = out[(Math.round(Math.atan2(c.x, -c.z) / (Math.PI / 2)) + 4) % 4]; if (!q.sets.has(m)) q.sets.set(m, []); q.sets.get(m).push(g); }
  return out.filter(k => k.sets.size);
}
const quad = () => new T.PlaneGeometry(1, 1);
const BILL = 'vec3 rr=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]),uu=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]);';

// Base d'un décor : tout vit sous this.root et repart avec dispose().
export class Decor {
  constructor({ scene, renderer, quality = 1 }, seed = 1) {
    this.scene = scene; this.renderer = renderer; this.quality = quality; this.root = new T.Group(); scene.add(this.root); this.R = seeded(seed * 7919 + 13); this.kits = new Map(); this.ticks = []; this.own = []; this.mirrorOff = []; this.waters = []; this.props = new Map(); this.gore = true;
    const made = {}; this.M = new Proxy(made, { get: (o, k) => (o[k] ??= RECIPES[k]?.()), set: (o, k, v) => { o[k] = v; return true; } });
  }
  rnd(a, b) { return a + this.R() * (b - a); }
  pick(list) { return list[Math.floor(this.R() * list.length)]; }
  // Un lot regroupe ses pièces par matière. mirror:false : absent des reflets ; cast:false : pas d'ombre portée.
  kit(name = 'main', opt = {}) { if (!this.kits.has(name)) this.kits.set(name, Object.assign(new Kit(), { opt })); return this.kits.get(name); }
  // ring : découpe le lot en quatre quartiers autour du centre, pour ne dessiner que ceux que la caméra regarde (cartes circulaires).
  bake() {
    for (const k of this.kits.values()) for (const part of k.opt.ring ? quarters(k) : [k]) { const g = new T.Group(); part.build(g, k.opt); g.userData.chunk = true; this.root.add(g); if (k.opt.mirror === false) this.mirrorOff.push(g); }
    this.kits.clear();
  }
  // Pièce mobile : construite à part, renvoyée comme groupe.
  piece(make, parent = this.root, opt) { const k = new Kit(), g = new T.Group(); make(k); k.build(g, opt); parent.add(g); return g; }
  rail(track, opt = {}) { const M = this.M; railKit(this.kit('rail', { mirror: false }), track, { rail: M.steel, rust: M.rust, wood: opt.wood ?? M.wood, hazard: opt.hazard === false ? null : M.hazard }, { random: this.R, ...opt }); }
  // list : [x, y, z, sx, sy, sz, ry, rx, rz] ou Matrix4.
  many(geometry, material, list, { cast = true, receive = true, mirror = false, color } = {}) {
    if (!list.length) return null; const m = new T.InstancedMesh(geometry, material, list.length), o = new T.Object3D();
    list.forEach((e, i) => { if (e.isMatrix4) m.setMatrixAt(i, e); else { const [x, y, z, sx = 1, sy = sx, sz = sx, ry = 0, rx = 0, rz = 0] = e; o.position.set(x, y, z); o.scale.set(sx, sy, sz); o.rotation.set(rx, ry, rz, 'YXZ'); o.updateMatrix(); m.setMatrixAt(i, o.matrix); } if (color) m.setColorAt(i, color(i)); });
    m.castShadow = cast; m.receiveShadow = receive; this.root.add(m); if (!mirror) this.mirrorOff.push(m); return m;
  }
  point(color, intensity, distance, x, y, z, decay = 1.7) { const l = new T.PointLight(color, intensity, distance, decay); l.position.set(x, y, z); l.userData.i = intensity; l.userData.light = { color, power: intensity, radius: distance }; this.root.add(l); return l; }
  tick(f) { this.ticks.push(f); }
  // Trois états de décor : la pièce n'existe qu'entre deux degrés d'usure (G.uDamage : 0 intact, 0,5 fissuré, 1 détruit).
  stage(from, to, make) { const g = this.piece(make); g.visible = from <= 0; this.tick(() => { const d = G.uDamage.value; g.visible = d >= from && d < to; }); return g; }
  // Nappe ou filet d'eau qui tombe : [x, y haut, z, largeur, hauteur, rotation y].
  falls(list, { color = 0xbfd4cf, power = 1 } = {}) {
    this.fallMat ??= new T.ShaderMaterial({ uniforms: { ...G, uC: { value: hex(color, power) } }, transparent: true, depthWrite: false, side: T.DoubleSide, vertexShader: 'varying vec2 q;varying vec3 w;void main(){q=uv;vec3 p=position;p.z+=(1.-uv.y)*(1.-uv.y)*.0;w=(modelMatrix*vec4(p,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}', fragmentShader: `varying vec2 q;varying vec3 w;uniform float uTime;uniform vec3 uC;${NOISE}${FOG}void main(){float v=1.-q.y,s=w.x+w.z;float n=fbm2(vec2(s*3.4,w.y*.55+uTime*(2.6+v*1.4))),m=n2(vec2(s*13.,w.y*1.1+uTime*5.));float e=smoothstep(0.,.22,q.x)*smoothstep(1.,.78,q.x);float a=e*(.25+.75*smoothstep(.3,.7,n))*(.55+.45*m)*(.55+.45*v);vec3 c=uC*(uFogTint*3.+uFogSun*.7+.03+uFlashLight*.5)*(.55+.9*smoothstep(.45,.8,n));gl_FragColor=vec4(airFog(c,w,cameraPosition),a*.85);}` });
    for (const [x, y, z, w, h, ry = 0, tilt = 0] of list) { const m = new T.Mesh(new T.PlaneGeometry(w, h, 1, 6), this.fallMat), p = m.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const k = 0.5 - p.getY(i) / h; p.setZ(i, tilt * Math.sqrt(Math.max(0, k))); } m.position.set(x, y - h / 2, z); m.rotation.y = ry; m.renderOrder = 3; this.root.add(m); }
  }

  // Relief : height(x, z) en mètres, normales douces.
  terrain(height, material, { size = [160, 160], seg = [130, 130], x = 0, z = 0, warp = 1.4 } = {}) {
    const g = new T.PlaneGeometry(...size, ...seg).rotateX(-Math.PI / 2), p = g.attributes.position, [w, d] = size;
    for (let i = 0; i < p.count; i++) { const a = p.getX(i) / w * 2, b = p.getZ(i) / d * 2, X = x + Math.sign(a) * Math.abs(a) ** warp * w / 2, Z = z + Math.sign(b) * Math.abs(b) ** warp * d / 2; p.setXYZ(i, X, height(X, Z), Z); }
    g.computeVertexNormals(); const m = new T.Mesh(g, material); m.receiveShadow = true; this.root.add(m); return m;
  }
  // Halos ronds toujours face à la caméra : [x, y, z, taille, couleur, force, clignotement].
  halos(list) {
    const g = new T.InstancedBufferGeometry().copy(quad()), a = new Float32Array(list.length * 4), b = new Float32Array(list.length * 4), c = new T.Color();
    list.forEach(([x, y, z, s, col, k = 1, blink = 0], i) => { c.set(col); a.set([x, y, z, s], i * 4); b.set([c.r * k, c.g * k, c.b * k, blink], i * 4); });
    g.setAttribute('aA', new T.InstancedBufferAttribute(a, 4)); g.setAttribute('aB', new T.InstancedBufferAttribute(b, 4)); g.instanceCount = list.length;
    const m = new T.Mesh(g, new T.ShaderMaterial({ uniforms: G, transparent: true, depthWrite: false, blending: T.AdditiveBlending, vertexShader: `attribute vec4 aA,aB;uniform float uTime;varying vec2 q;varying vec3 c;void main(){q=position.xy*2.;${BILL}float b=aB.w>0.?.55+.45*sin(uTime*aB.w+aA.x):1.;c=aB.rgb*b;vec3 p=aA.xyz+normalize(cameraPosition-aA.xyz)*.35;gl_Position=projectionMatrix*viewMatrix*vec4(p+(rr*position.x+uu*position.y)*aA.w,1.);}`, fragmentShader: 'varying vec2 q;varying vec3 c;uniform float uFog,uRain;void main(){float r=length(q),a=pow(max(1.-r,0.),2.6)+.35*pow(max(1.-r,0.),9.);gl_FragColor=vec4(c*a*(.30+min(uFog,.05)*9.+uRain*.14),1.);}' }));
    m.frustumCulled = false; m.renderOrder = 6; this.root.add(m); m.userData.b = g.attributes.aB; return m;
  }
  // Cônes de lumière dans la brume : [x, y, z, longueur, rayon, couleur, force, inclinaison x, inclinaison z].
  beams(list) {
    const g = new T.InstancedBufferGeometry().copy(new T.CylinderGeometry(0.06, 1, 1, 28, 1, true).translate(0, -0.5, 0)), n = list.length, mat = new Float32Array(n * 16), col = new Float32Array(n * 3), o = new T.Object3D(), c = new T.Color();
    list.forEach(([x, y, z, l, r, color, k = 1, rx = 0, rz = 0], i) => { o.position.set(x, y, z); o.scale.set(r, l, r); o.rotation.set(rx, 0, rz); o.updateMatrix(); o.matrix.toArray(mat, i * 16); c.set(color); col.set([c.r * k, c.g * k, c.b * k], i * 3); });
    const im = new T.InstancedBufferAttribute(mat, 16); g.setAttribute('aC', new T.InstancedBufferAttribute(col, 3));
    const m = new T.InstancedMesh(g, new T.ShaderMaterial({ uniforms: G, transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, vertexShader: 'attribute vec3 aC;varying vec3 c,n2v,v;varying float h;void main(){c=aC;h=1.+position.y;mat4 m=modelViewMatrix*instanceMatrix;vec4 p=m*vec4(position,1.);v=-p.xyz;n2v=mat3(m)*(normal/vec3(dot(instanceMatrix[0].xyz,instanceMatrix[0].xyz),dot(instanceMatrix[1].xyz,instanceMatrix[1].xyz),dot(instanceMatrix[2].xyz,instanceMatrix[2].xyz)));gl_Position=projectionMatrix*p;}', fragmentShader: 'varying vec3 c,n2v,v;varying float h;uniform float uFog,uRain;void main(){float f=pow(abs(dot(normalize(n2v),normalize(v))),2.4);gl_FragColor=vec4(c*f*h*h*(.055+min(uFog,.05)*2.4+uRain*.08)*smoothstep(.0,3.,length(v)),1.);}' }), n);
    m.instanceMatrix = im; m.frustumCulled = false; m.renderOrder = 5; this.root.add(m); return m;
  }
  // Nappes de brume couchées ou dressées : [x, y, z, largeur, hauteur, couleur, densité, debout].
  mist(list, { speed = 1 } = {}) {
    const g = new T.InstancedBufferGeometry().copy(new T.PlaneGeometry(1, 1)), n = list.length, a = new Float32Array(n * 4), b = new Float32Array(n * 4), s = new Float32Array(n * 2), c = new T.Color();
    list.forEach(([x, y, z, w, h, color, k = 0.5, up = 1], i) => { c.set(color); a.set([x, y, z, up], i * 4); b.set([c.r, c.g, c.b, k], i * 4); s.set([w, h], i * 2); });
    g.setAttribute('aA', new T.InstancedBufferAttribute(a, 4)); g.setAttribute('aB', new T.InstancedBufferAttribute(b, 4)); g.setAttribute('aS', new T.InstancedBufferAttribute(s, 2)); g.instanceCount = n;
    const u = { ...G, uK: { value: 1 }, uV: { value: speed } }, m = new T.Mesh(g, new T.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, side: T.DoubleSide, vertexShader: `attribute vec4 aA,aB;attribute vec2 aS;varying vec2 q;varying vec4 c;varying vec3 w;varying float up;void main(){q=position.xy*2.;c=aB;up=aA.w;vec3 d=cameraPosition-aA.xyz;vec3 r=normalize(vec3(d.z,0.,-d.x));w=aA.xyz+(aA.w>.5?r*position.x*aS.x+vec3(0.,position.y*aS.y,0.):vec3(position.x*aS.x,0.,position.y*aS.y));gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
      fragmentShader: `varying vec2 q;varying vec4 c;varying vec3 w;varying float up;uniform float uTime,uK,uV;${NOISE}${FOG}void main(){vec2 p=up>.5?vec2(w.x+w.z,w.y*1.8):w.xz;float n=fbm2(p*.16+vec2(uTime*.05*uV,uTime*.012))*fbm2(p*.37-vec2(uTime*.035*uV,0.))*2.6;float e=(1.-smoothstep(.35,1.,abs(q.x)))*(1.-smoothstep(up>.5?.0:.35,1.,abs(q.y)));float a=c.a*uK*e*smoothstep(.18,.9,n)*smoothstep(1.,6.,distance(cameraPosition,w));if(a<.004)discard;gl_FragColor=vec4(airFog(c.rgb*(uFogTint*3.+uFogSun*.5+.02+uFlashLight*.4),w,cameraPosition),a);}` }));
    m.frustumCulled = false; m.renderOrder = 7; this.root.add(m); this.mirrorOff.push(m); m.userData.u = u; return m;
  }
  // Poussières, neige, braises, lucioles... box : [x, y, z, lx, ly, lz]. vel : vitesse m/s. follow : le volume suit la caméra.
  motes({ box, count, color, size = 0.04, vel = [0, 0, 0], sway = 0.3, blink = 0, stretch = 0, add = true, follow = false, fall = false, power = 1, clip = '' }) {
    count = Math.round(count * [0.45, 1, 1.6][this.quality]); const g = new T.InstancedBufferGeometry().copy(quad()), s = new Float32Array(count * 4); for (let i = 0; i < s.length; i++) s[i] = this.R(); g.setAttribute('aS', new T.InstancedBufferAttribute(s, 4)); g.instanceCount = count; const c = new T.Color(color).multiplyScalar(power);
    const u = { ...G, uC: { value: c }, uO: { value: new T.Vector3(box[0], box[1], box[2]) }, uB: { value: new T.Vector3(box[3], box[4], box[5]) }, uVel: { value: new T.Vector3(...vel) }, uOn: { value: 1 }, uSize: { value: size } };
    const m = new T.Mesh(g, new T.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, blending: add ? T.AdditiveBlending : T.NormalBlending,
      vertexShader: `attribute vec4 aS;uniform float uTime,uSize,uOn;uniform vec3 uO,uB,uVel;varying vec2 q;varying float a;varying vec3 w;void main(){q=position.xy*2.;vec3 b=aS.xyz*uB+uVel*uTime*(.7+.6*aS.w);b+=vec3(sin(uTime*(.5+aS.w)+aS.x*40.),sin(uTime*(.7+aS.x)+aS.y*40.)*.6,cos(uTime*(.6+aS.y)+aS.z*40.))*${sway.toFixed(3)};vec3 o=uO-uB*.5${follow ? '+vec3(cameraPosition.x,0.,cameraPosition.z)' : ''};vec3 p=o+mod(b-${follow ? 'o' : '0.'},uB);w=p;
        ${BILL}float s=uSize*(.5+aS.w);${stretch ? `vec3 d=normalize(uVel);rr=normalize(cross(d,cameraPosition-p));uu=d*${stretch.toFixed(2)};` : ''}float dist=distance(p,cameraPosition);a=smoothstep(.6,2.5,dist)*uOn*step(aS.w,1.);vec3 e=abs(p-uO${follow ? '-vec3(cameraPosition.x,0.,cameraPosition.z)' : ''})/uB*2.;a*=smoothstep(1.,.8,max(e.x,max(e.y,e.z)));${blink ? `a*=pow(max(0.,sin(uTime*(${blink.toFixed(2)}*(.5+aS.x))+aS.y*60.)),2.);` : ''}${clip}gl_Position=projectionMatrix*viewMatrix*vec4(p+(rr*position.x+uu*position.y)*s,1.);}`,
      fragmentShader: `varying vec2 q;varying float a;varying vec3 w;uniform vec3 uC;${FOG}void main(){float r=length(q),k=pow(max(1.-r,0.),1.6)*a;if(k<.003)discard;${add ? 'gl_FragColor=vec4(uC*k,1.);' : 'gl_FragColor=vec4(airFog(uC*(uFogTint*3.2+uFogSun*.5+.03+uFlashLight*.5),w,cameraPosition),min(1.,k*1.6));'}}` }));
    m.frustumCulled = false; m.renderOrder = 9; this.root.add(m); this.mirrorOff.push(m); m.userData.u = u; return m;
  }
  // Oiseaux, chauves-souris, mouettes : battement et trajectoire sur la carte graphique.
  flock({ count, center, radius, color = 0x07070a, size = 0.5, speed = 0.4, flap = 9, height = 4 }) {
    const g = new T.InstancedBufferGeometry(), v = [0, 0, -0.35, 1, 0, 0.05, 0, 0, 0.3, 0, 0, -0.35, 0, 0, 0.3, -1, 0, 0.05]; g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); const s = new Float32Array(count * 4); for (let i = 0; i < s.length; i++) s[i] = this.R(); g.setAttribute('aS', new T.InstancedBufferAttribute(s, 4)); g.instanceCount = count;
    const u = { ...G, uC: { value: new T.Color(color) }, uO: { value: new T.Vector3(...center) } }, m = new T.Mesh(g, new T.ShaderMaterial({ uniforms: u, side: T.DoubleSide, vertexShader: `attribute vec4 aS;uniform float uTime;uniform vec3 uO;varying vec3 w;void main(){float a=aS.x*6.283+uTime*${speed.toFixed(3)}*(.6+aS.y*.7)*(aS.w>.5?1.:-1.),r=${radius.toFixed(1)}*(.45+.6*aS.z)*(1.+.25*sin(uTime*.31+aS.y*30.));vec3 c=uO+vec3(sin(a)*r,(aS.y-.5)*${height.toFixed(1)}+sin(uTime*.8+aS.z*20.)*.8,cos(a)*r);float h=a+(aS.w>.5?1.57:-1.57)+.2*sin(uTime+aS.z*9.);vec3 p=position*${size.toFixed(3)}*(.7+.6*aS.z);p.y+=abs(position.x)*sin(uTime*${flap.toFixed(1)}*(.8+aS.x*.5)+aS.y*50.)*.55*${size.toFixed(3)};p.xz=mat2(cos(h),-sin(h),sin(h),cos(h))*p.xz;w=c+p;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`, fragmentShader: `varying vec3 w;uniform vec3 uC;${FOG}void main(){gl_FragColor=vec4(airFog(uC,w,cameraPosition),1.);}` }));
    m.frustumCulled = false; this.root.add(m); this.mirrorOff.push(m); return m;
  }
  // Grand halo de contre-jour derrière la horde.
  backlight(x, y, z, w, h, color, power = 1) {
    const u = { ...G, uC: { value: new T.Color(color).multiplyScalar(power) } }, m = new T.Mesh(quad(), new T.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, vertexShader: 'varying vec2 q;void main(){q=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec2 q;uniform vec3 uC;uniform float uTime;${NOISE}void main(){float r=length(q),a=pow(max(1.-r,0.),2.);a*=.8+.4*fbm2(q*2.+uTime*.03);gl_FragColor=vec4(uC*a,1.);}` }));
    m.position.set(x, y, z); m.scale.set(w, h, 1); m.renderOrder = 4; this.root.add(m); m.userData.c = u.uC.value; m.userData.light = { color, power: power * 20, radius: Math.max(w, h) }; return m;
  }
  // Feu : lames croisées animées. Renvoie un groupe, allumé par visible et power.
  flame(x, y, z, s = 1, color = [1, 0.42, 0.1]) {
    this.flameGeo ??= quad().translate(0, 0.5, 0); const u = { uTime: G.uTime, uS: { value: this.R() * 9 }, uK: { value: 1 }, uC: { value: new T.Vector3(...color) } }, m = new T.Mesh(this.flameGeo, new T.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, vertexShader: 'varying vec2 q;void main(){q=uv;vec4 o=modelMatrix*vec4(0.,0.,0.,1.);float sx=length(modelMatrix[0].xyz),sy=length(modelMatrix[1].xyz);vec3 r=vec3(viewMatrix[0][0],0.,viewMatrix[2][0]);gl_Position=projectionMatrix*viewMatrix*vec4(o.xyz+normalize(r)*position.x*sx+vec3(0.,position.y*sy,0.),1.);}', fragmentShader: `varying vec2 q;uniform float uTime,uS,uK;uniform vec3 uC;${NOISE}void main(){vec2 p=vec2(q.x*2.-1.,q.y);float n=fbm2(vec2(p.x*2.2+uS*7.,p.y*2.6-uTime*2.3+uS)),w=fbm2(vec2(p.x*5.,p.y*5.-uTime*3.6)+uS);float d=abs(p.x+(n-.5)*.9*p.y)/(.95-.62*p.y);float f=smoothstep(1.,.15,d+n*.55)*smoothstep(1.,.25,p.y+w*.45)*smoothstep(0.,.1,q.y);gl_FragColor=vec4((uC*2.4+vec3(1.2,1.,.55)*pow(f,3.)*2.)*f*uK,1.);}` }));
    m.position.set(x, y, z); m.scale.set(s, s * 1.7, s); m.renderOrder = 8; this.root.add(m); m.userData.k = u.uK; m.userData.light = { color: new T.Color(...color).getHex(), power: 60 * s, radius: 7 * s }; return m;
  }
  // Objet lié à un prop de la simulation : show(prop présent, prop, t, dt).
  bind(id, group, show) { this.props.set(id, { group, show, k: 0 }); return group; }
  stepProps(game, t, dt) { const live = game?.site ? new Map((game.props ?? []).filter(p => p.map).map(p => [p.id, p])) : null; for (const [id, b] of this.props) { const p = live?.get(id), on = live ? !!p : true; b.k += ((on ? 1 : 0) - b.k) * Math.min(1, dt * 5); b.show(on, b.k, p, t, dt); } }

  // Reçoit les événements de la partie : les balles, coups et zones touchent l'eau.
  event(e, game) {
    if (e.type === 'fire') { for (const w of this.waters) w.flash(0.9, 0.55, 0.22); this.shot = 1; if (e.end?.miss && e.end.ground) this.splash(e.end.x, e.end.z, 1, 'bullet'); if (e.end && game?.base?.element) this.wet(e.end.x, e.end.z, game.base.element); }
    else if (e.type === 'hit' && !e.area && e.foe) { if (Math.random() < 0.5) this.splash(e.foe.x + (e.d?.x ?? 0) * 0.6, e.foe.z + (e.d?.z ?? 0) * 0.6, 0.7, 'blood'); if (e.element) this.wet(e.foe.x, e.foe.z, e.element); }
    else if (e.type === 'explosion') { this.splash(e.x, e.z, Math.min(2.4, e.r * 0.5), 'body'); if (e.element) this.wet(e.x, e.z, e.element, Math.min(2, e.r * 0.5)); }
    else if (e.type === 'zone' && e.zone?.element) this.wet(e.zone.x, e.zone.z, e.zone.element, Math.min(2, e.zone.r * 0.5));
  }
  wet(x, z, element, force = 1) { const kind = { Électricité: 'shock', Plasma: 'shock', Glace: 'cryo', Feu: 'fire' }[element]; if (kind && Math.random() < 0.5) this.splash(x, z, force, kind); }
  // Vrai seulement si le point est dans l'eau : chaque carte précise inWater.
  splash(x, z, force = 1, kind = 'bullet') { for (const w of this.waters) { w.gore = this.gore; if (this.inWater?.(x, z, w) ?? true) w.splash(x, z, force, kind); } }
  update(t, calm, dt = 0.016, game = null) {
    this.calm = calm; this.shot = (this.shot ?? 0) * Math.exp(-dt * 12); if (game?.gun?.firing > 0) for (const w of this.waters) w.flash(0.5, 0.3, 0.12);
    this.stepProps(game, t, dt); for (const f of this.ticks) f(t, dt, game, calm); for (const w of this.waters) { w.weather = game?.weather ?? null; w.wade((game?.foes ?? []).filter(o => this.inWater?.(o.x, o.z, w) ?? true)); w.update(t, dt); }
  }
  reflect(camera, hidden = []) { const shared = this.waters.filter(w => w.share), off = [...this.mirrorOff, ...shared.map(w => w.mesh), ...shared.map(w => w.spray)], vis = off.map(o => o.visible), all = hidden; off.forEach(o => { o.visible = false; }); this.ground?.reflect(camera, all); for (const w of this.waters) w.reflect(camera, all); off.forEach((o, i) => { o.visible = vis[i]; }); }
  dispose() {
    this.scene.remove(this.root); for (const w of this.waters) w.dispose(); this.ground?.dispose(); const seen = new Set();
    this.root.traverse(o => { o.geometry?.dispose(); if (o.isInstancedMesh) o.dispose(); for (const m of [o.material].flat()) if (m && !seen.has(m)) { seen.add(m); m.map?.dispose(); for (const v of Object.values(m.uniforms ?? {})) if (v?.value?.isTexture && this.own.includes(v.value)) v.value.dispose(); m.dispose?.(); } }); for (const o of this.own) o.dispose?.();
  }
}

// --- Géométries partagées -----------------------------------------------------------------------------
// Rocher : boule bosselée, taillée de quelques plans.
export function rock(R, r = 1, detail = 2) { let g = new T.IcosahedronGeometry(r, detail + 1); g.deleteAttribute('uv'); g.deleteAttribute('normal'); g = mergeVertices(g, 1e-3); const p = g.attributes.position, v = new T.Vector3(), a = R() * 9, b = R() * 9, cuts = [0, 1, 2, 3, 4, 5].map(i => { const t = i * 2.4 + R(), c = R() * 1.6 - 0.8, l = Math.sqrt(1 - c * c); return [Math.cos(t) * l, c, Math.sin(t) * l, 0.72 + R() * 0.2]; }), h = q => Math.sin(q.x * 2.1 + a) * Math.sin(q.y * 2.6 + b) * Math.sin(q.z * 2.3 + a * b); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const k = 1 + h(v.clone().multiplyScalar(1 / r)) * 0.28 + h(v.clone().multiplyScalar(2.7 / r)) * 0.1; v.multiplyScalar(k); for (const [x, y, z, d] of cuts) { const o = v.x * x + v.y * y + v.z * z - d * r; if (o > 0) { v.x -= x * o; v.y -= y * o; v.z -= z * o; } } v.y *= 0.72; p.setXYZ(i, v.x, v.y, v.z); } g.computeVertexNormals(); return g; }
// Arbre : tronc et branches en tubes effilés. Renvoie { wood, tips } ; tips = points où poser le feuillage.
export function tree(kit, material, x, y, z, { R, h = 9, r = 0.3, lean = 0.1, levels = 3, branches = 6, spread = 0.9, droop = 0, sides = 7, from = 0.35, gnarl = 0.34, round = 3 } = {}) {
  // round : nombre de pans des rameaux ; au-dessus de 3, les brindilles se courbent au lieu de se briser et finissent en pointe fine.
  const bend = round > 3 ? 0.45 : 0, tips = [], limb = (a, d, l, r0, depth) => {
    const n = 5, pts = [a.clone()], dir = d.clone(), arc = bend && depth ? new T.Vector3(Math.sin(a.x * 9 + a.y * 5), 0.55 * Math.sin(a.y * 7 + a.z * 3) + 0.25, Math.sin(a.z * 9 + a.y * 4)).multiplyScalar(0.3) : null; let p = a.clone(); for (let i = 1; i <= n; i++) { dir.x += (R() - 0.5) * gnarl / (1 + depth * bend); dir.z += (R() - 0.5) * gnarl / (1 + depth * bend); dir.y += depth ? 0.06 - droop * 0.2 : 0.05; if (arc) dir.add(arc); dir.normalize(); p = p.clone().addScaledVector(dir, l / n); pts.push(p); }
    const curve = new T.CatmullRomCurve3(pts), seg = depth ? 5 : 10, side = Math.max(round, sides - depth * 2), g = new T.TubeGeometry(curve, seg, 1, side), pos = g.attributes.position, c = new T.Vector3(); for (let i = 0; i <= seg; i++) { curve.getPointAt(i / seg, c); const k = i / seg, rr = r0 * (bend && depth ? 0.78 : 1) * (1 - k * (depth ? (bend ? 0.93 : 0.85) : 0.72)) * (depth || k > 0.12 ? 1 : 1 + (0.12 - k) * 6); for (let j = 0; j <= side; j++) { const q = i * (side + 1) + j; pos.setXYZ(q, c.x + (pos.getX(q) - c.x) * rr, c.y + (pos.getY(q) - c.y) * rr, c.z + (pos.getZ(q) - c.z) * rr); } } g.computeVertexNormals(); kit.add(g, material);
    if (depth >= levels - 1) { tips.push(p); return; } const m = depth ? 3 : branches; for (let i = 0; i < m; i++) { const k = depth ? 0.45 + 0.5 * (i + R()) / m : from + (0.97 - from) * (i + R() * 0.6) / m, at = curve.getPointAt(Math.min(1, k)), an = i * 2.4 + R() * 1.2, up = depth ? 0.35 : 0.45 + k * 0.5, v = new T.Vector3(Math.cos(an) * spread, up - droop, Math.sin(an) * spread).normalize(); limb(at, v, l * (depth ? 0.5 : 0.58 * (1.15 - k * 0.6)), r0 * (depth ? 0.5 : 0.42 * (1.2 - k * 0.6)), depth + 1); }
    if (depth) tips.push(p);
  };
  limb(new T.Vector3(x, y, z), new T.Vector3((R() - 0.5) * lean * 2, 1, (R() - 0.5) * lean * 2).normalize(), h, r, 0); return tips;
}
// Sapin, pour l'instanciation : des branches tombantes en étages inégaux, pliées sur leur nervure. uv : u en travers, v de la base à la pointe ; avec M.needle, les bords se découpent en aiguilles.
export function pine(R, tiers = 7, sides = 8) {
  const pos = [], uv = [], nor = [], tri = (...q) => { for (const [p, t, n] of q) { pos.push(...p); uv.push(...t); nor.push(...n); } }, rows = tiers + 2;
  for (let i = 0; i < rows; i++) {
    const k = i / (rows - 1), y0 = 0.1 + k * 0.84, n = Math.max(3, Math.round(sides * (1 - k * 0.55))), reach = 0.27 * (1 - k) ** 0.8 + 0.025;
    for (let j = 0; j < n; j++) {
      const an = (j + (R() - 0.5) * 0.6 + i * 0.5) / n * TAU, l = reach * (0.68 + R() * 0.5), w = TAU * reach / n * (0.62 + R() * 0.25), y = y0 + (R() - 0.5) * 0.03, dy = l * (0.34 + R() * 0.3), c = Math.cos(an), s = Math.sin(an);
      // Quatre points : attache, deux ailes qui pendent, pointe qui se relève à peine.
      const at = (d, e, h) => [c * d - s * e, y + h, s * d + c * e], up = (d, e) => { const v = [c * 0.55 - s * e, 0.75, s * 0.55 + c * e], q = Math.hypot(...v); return v.map(x => x / q); };
      const root = [at(0.004, 0, 0.055 * (1 - k * 0.5)), [0.5, 0], up(0, 0)], mid = [at(l * 0.55, 0, -dy * 0.32), [0.5, 0.55], up(0, 0)], tip = [at(l, 0, -dy), [0.5, 1], up(0, 0)], L = [at(l * 0.5, -w / 2, -dy * 0.8), [0, 0.5], up(0, -0.6)], Q = [at(l * 0.5, w / 2, -dy * 0.8), [1, 0.5], up(0, 0.6)];
      tri(root, mid, L); tri(root, Q, mid); tri(mid, tip, L); tri(mid, Q, tip);
    }
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); return g;
}
// Touffe d'herbe ou de roseaux : lames croisées.
export function tuft(R, blades = 9, h = 0.5, w = 0.035, spread = 0.18) { const p = []; for (let i = 0; i < blades; i++) { const a = R() * TAU, x = (R() - 0.5) * spread * 2, z = (R() - 0.5) * spread * 2, l = h * (0.5 + R() * 0.6), bx = Math.cos(a) * l * 0.45, bz = Math.sin(a) * l * 0.45, sx = -Math.sin(a) * w, sz = Math.cos(a) * w; p.push(x - sx, 0, z - sz, x + sx, 0, z + sz, x + bx * 0.4 + sx * 0.6, l * 0.62, z + bz * 0.4 + sz * 0.6, x - sx, 0, z - sz, x + bx * 0.4 + sx * 0.6, l * 0.62, z + bz * 0.4 + sz * 0.6, x + bx * 0.4 - sx * 0.6, l * 0.62, z + bz * 0.4 - sz * 0.6, x + bx * 0.4 - sx * 0.6, l * 0.62, z + bz * 0.4 - sz * 0.6, x + bx * 0.4 + sx * 0.6, l * 0.62, z + bz * 0.4 + sz * 0.6, x + bx, l, z + bz); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.computeVertexNormals(); return g; }
// Conteneur maritime, posé sur son centre bas.
export function container(kit, M, material, x, y, z, ry = 0, { l = 6.06, open = false, rz = 0 } = {}) {
  const c = Math.cos(ry), s = Math.sin(ry), at = (a, b, d) => [x + a * c + d * s, y + b, z - a * s + d * c]; kit.box(material, l, 2.5, 2.4, ...at(0, 1.32, 0), 0, ry, rz, 0.03);
  for (const a of [-1, 1]) for (const d of [-1, 1]) { kit.box(M.dark, 0.18, 2.62, 0.18, ...at(a * (l / 2 - 0.05), 1.32, d * 1.15), 0, ry, rz, 0.02); } for (const d of [-1, 1]) { kit.box(M.dark, l, 0.14, 0.12, ...at(0, 0.08, d * 1.18), 0, ry, rz, 0.01); kit.box(M.dark, l, 0.1, 0.12, ...at(0, 2.58, d * 1.18), 0, ry, rz, 0.01); }
  for (const d of [-0.75, -0.28, 0.28, 0.75]) kit.rod(M.steel, 0.022, 2.3, ...at(l / 2 + 0.04, 1.32, d), 0, 0, 0, 0.022, 5); if (open) kit.box(material, 0.06, 2.4, 1.15, ...at(l / 2 + 0.45, 1.3, 1.5), 0, ry + 1.1, 0, 0.01);
}
// Silhouettes au loin : bande de cimes ou de crêtes découpée sur le ciel, tout autour. cut : GLSL qui donne la hauteur (0 à 1) selon a, l'angle en radians.
export function skyline(d, { r = 80, h = 20, y = 0, color = 0x05070a, lights = '', cut = '.5+.3*n2(vec2(a*9.,1.))' } = {}) {
  // lights : GLSL qui ajoute à c (fenêtres, enseignes). userData.lit : lueur qui filtre entre les fûts, au ras du sol (incendie derrière la lisière). Les cimes restent noires.
  const m = new T.Mesh(new T.CylinderGeometry(r, r, h, 64, 1, true).translate(0, h / 2 + y, 0), new T.ShaderMaterial({ side: T.BackSide, uniforms: { ...G, uC: { value: new T.Color(color) }, uL: { value: new T.Color(0) } }, vertexShader: 'varying vec3 w;varying vec2 q;void main(){q=uv;w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}', fragmentShader: `varying vec3 w;varying vec2 q;uniform vec3 uC,uL;uniform float uTime;${NOISE}${FOG}void main(){float a=atan(w.x,-w.z);float top=${cut};if(q.y>top)discard;float low=pow(max(0.,1.-q.y/top),3.),gap=smoothstep(.42,.75,n2(vec2(a*230.,q.y*5.)))*(.5+.8*n2(vec2(a*22.,uTime*1.3)));vec3 c=uC*(1.+uFlashLight);${lights}gl_FragColor=vec4(airFog(c,w,cameraPosition)+uL*low*gap*smoothstep(.75,.2,abs(a)),1.);}` }));
  m.frustumCulled = false; m.userData.lit = m.material.uniforms.uL.value; d.root.add(m); return m;
}
export const chain = (kit, m, a, b, sag = 0.4, r = 0.03) => kit.tube(m, [a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - sag, (a[2] + b[2]) / 2], b], r, 14);
export const wall = (kit, m, a, b, h, d, y = 0) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); kit.box(m, l, h, d, (a[0] + b[0]) / 2, y + h / 2, (a[1] + b[1]) / 2, 0, -Math.atan2(b[1] - a[1], b[0] - a[0]), 0, 0.02); };
// Tube lumineux écrit : enseigne dessinée dans un canevas.
export function neon(text, color, w, h, { font = '900 150px Arial', power = 4, frame = false } = {}) {
  const c = document.createElement('canvas'); c.width = 512; c.height = Math.max(32, Math.round(512 * h / w)); const x = c.getContext('2d'); x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.font = font; const fit = Math.min(1, 460 / x.measureText(text).width, c.height * 0.8 / 150); x.translate(256, c.height / 2); x.scale(fit, fit); for (const [lw, a] of [[30, 0.06], [18, 0.14], [8, 1]]) { x.lineWidth = lw; x.strokeStyle = `rgba(255,255,255,${a})`; x.strokeText(text, 0, 0); } x.setTransform(1, 0, 0, 1, 0, 0); if (frame) { x.lineWidth = 5; x.strokeStyle = 'rgba(255,255,255,.9)'; x.strokeRect(12, 12, 488, c.height - 24); }
  const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), color: hex(color, power), transparent: true, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, fog: false })); m.userData.power = m.material.color.clone(); return m;
}
export { T, G, pbr, glow, Kit, NOISE, FOG };
