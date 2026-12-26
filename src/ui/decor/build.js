// Atelier des décors hors combat : pièces biseautées, matières du jeu, tout ce qui est fixe réuni par matière (un appel de dessin chacune).
// Mètres ; la modèle est à l'origine, tournée vers +z ; le fond est vers −z. Une matière s'écrit ['wood', 0x5b3a26, { rough: 0.4 }].
import * as T from 'three';
import { matter, foliage, tubeNeon, bevelBox, bevelRod, lathe, tube, skinSheet, bolts, cable, bush, fern, tuft, ivy, litter, boulder, sow, scatter, dice, drape, bakeWear } from '../../render/matter/index.js';
import { G } from '../../render/env.js';
import { NOISE } from '../../render/glsl.js';
import { FLOOR, MIRROR, Mirror } from './mirror.js';

const V = new T.Vector3(), Q = new T.Quaternion(), E = new T.Euler(), S = new T.Vector3(1, 1, 1), H = Math.PI / 2;
const shade = (c, k) => new T.Color(c).multiplyScalar(k).getHex(), NATURAL = new Set(['wood', 'leather', 'velvet', 'satin', 'cotton', 'wool', 'canvas', 'plaster', 'paper', 'marble', 'tile', 'concrete', 'brick']);
// Tête de palmier : palmes arquées, nervure et folioles pendantes, plus courtes au bout.
export function palmHead({ n = 15, reach = 1.7, seed = 1 } = {}) {
  const R = dice(seed), P = [], N = [], C = [], A = [], U = [], I = [], up = new T.Vector3(0, 1, 0), quad = (a, b, w, tip, k) => { const d = b.clone().sub(a), s = new T.Vector3().crossVectors(d, up).normalize().multiplyScalar(w), nn = new T.Vector3().crossVectors(s, d).normalize(), i = P.length / 3, m = a.clone().lerp(b, 0.45).addScaledVector(nn, w * 0.5); for (const [p, t] of [[a, tip * 0.8], [m.clone().add(s), tip], [b, tip * 1.2], [m.clone().sub(s), tip]]) { P.push(p.x, p.y, p.z); N.push(nn.x, nn.y, nn.z); C.push(k, k, k); A.push(t); U.push(0, 0); } I.push(i, i + 1, i + 2, i, i + 2, i + 3); };
  for (let f = 0; f < n; f++) { const a = f * 2.39996, L = reach * (0.8 + 0.35 * R()), lift = 0.95 - f / n * 1.25, out = new T.Vector3(Math.cos(a), 0, Math.sin(a)), side = new T.Vector3(-out.z, 0, out.x), at = u => out.clone().multiplyScalar(L * u * (1 - 0.18 * u)).add(new T.Vector3(0, L * (lift * u - 0.95 * u * u), 0)), m = 26; for (let i = 0; i < m; i++) { const u = (i + 1) / m, p = at(u), q = at(Math.min(1.04, u + 0.05)), len = L * 0.34 * Math.sin(Math.min(1, u * 1.25 + 0.16) * 2.6) + 0.05, k = 0.75 + 0.4 * R(); quad(at(u - 1 / m), p, 0.012 * (1.4 - u), u * 0.5, 0.9); for (const s of [-1, 1]) quad(p, p.clone().addScaledVector(side, s * len * 0.78).add(q.clone().sub(p).multiplyScalar(1.6)).add(new T.Vector3(0, -len * (0.35 + 0.35 * u), 0)), 0.021, 0.3 + u * 0.7, k); } }
  const g = new T.BufferGeometry(); for (const [k, v, s] of [['position', P, 3], ['normal', N, 3], ['color', C, 3], ['aTip', A, 1], ['uv', U, 2], ['aWear', new Array(P.length).fill(0), 3]]) g.setAttribute(k, new T.Float32BufferAttribute(v, s)); g.setIndex(I); return g;
}
// Un contre-jour colore la modèle, pas la salle : les décors n'en gardent qu'un reste.
const RIM = s => { s.fragmentShader = s.fragmentShader.replace('directLight.color*=gShade;\n#endif', 'directLight.color*=gShade;\n#endif\n#if ( UNROLLED_LOOP_INDEX == NUM_DIR_LIGHTS - 1 )\ndirectLight.color*=.12;\n#endif'); }; RIM.rigid = true;
const cache = new Map();
export function stuff([name, color, more = {}]) {
  const key = JSON.stringify([name, color, more]); if (cache.has(key)) return cache.get(key); const o = { ...more }; if (color !== undefined && color !== null) { o.color = color; if (!o.tint) o.tint = [shade(color, 0.62), name === 'marble' ? 0.25 : 0.35]; if (NATURAL.has(name) && !o.edge) o.edge = { color: shade(color, 1.5), amount: 0.45 }; }
  const m = matter(name, { grime: 0.35, ...o, own: true, decals: false, cover: 0, wet: 0, patch: RIM, key: 'decor' + (more.key ?? '') }); cache.set(key, m); return m;
}
// Damier ou bandes, en mètres du monde : a et b multiplient la matière.
const rgb = c => { const k = new T.Color(c); return `vec3(${k.r.toFixed(4)},${k.g.toFixed(4)},${k.b.toFixed(4)})`; };
export const checker = (a, b, s = 0.6, joint = 0.006) => ({ key: `damier${a}${b}${s}`, glsl: `{vec2 cq=vW.xz/${s.toFixed(3)},cf=abs(fract(cq)-.5)*${s.toFixed(3)};float ck=mod(floor(cq.x)+floor(cq.y),2.),cj=1.-smoothstep(0.,${(joint + 0.002).toFixed(4)},${(s / 2).toFixed(4)}-max(cf.x,cf.y)),cv=h21(floor(cq));diffuseColor.rgb*=mix(${rgb(a)},${rgb(b)},ck)*(.88+.24*cv)*(1.-.6*cj);gRough=mix(gRough+(cv-.5)*.06,.8,cj);}` });
export const slabs = (w = 1.2, d = 0.6, joint = 0.008) => ({ key: `dalles${w}${d}`, glsl: `{vec2 cq=vW.xz/vec2(${w.toFixed(3)},${d.toFixed(3)});cq.x+=.5*mod(floor(cq.y),2.);vec2 cf=(.5-abs(fract(cq)-.5))*vec2(${w.toFixed(3)},${d.toFixed(3)});float cj=1.-smoothstep(0.,${joint.toFixed(4)},min(cf.x,cf.y)),cv=h21(floor(cq)+3.);diffuseColor.rgb*=(.84+.32*cv)*(1.-.65*cj);gRough=mix(gRough+(cv-.5)*.1,.85,cj);}` });

const uUnit = { value: 720 };
const airy = (uniforms, vertexShader, fragmentShader, more) => { const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, uniforms: { uTime: G.uTime, uUnit, ...uniforms }, vertexShader, fragmentShader, ...more }); m.userData.giOff = false; return m; };
const PASS = 'varying vec2 q;varying vec3 vN2,vV,vP;void main(){q=uv;vP=(modelMatrix*vec4(position,1.)).xyz;vec4 m=modelViewMatrix*vec4(position,1.);vV=-m.xyz;vN2=normalMatrix*normal;gl_Position=projectionMatrix*m;}', HEAD = 'varying vec2 q;varying vec3 vN2,vV,vP;uniform float uTime;';

export class Builder {
  constructor(group, seed, quality = 1) {  this.time = G.uTime; this.noise = NOISE; this.g = group; this.quality = quality; this.r = dice(seed); this.seed = seed; this.bins = new Map(); this.own = []; this.tex = []; this.moves = []; this.light = null; this.at = null; }
  // Pose une géométrie. rot : angles ; s : échelle. Dans b.place(x, y, z, lacet, f), tout ce que f pose est relatif à ce repère.
  put(geo, spec, x = 0, y = 0, z = 0, rot = [0, 0, 0], s = 1) {
    const m = new T.Matrix4().compose(V.set(x, y, z), Q.setFromEuler(E.set(...rot)), typeof s === 'number' ? S.setScalar(s) : S.set(...s)); if (this.at) m.premultiply(this.at); const key = JSON.stringify(spec); let bin = this.bins.get(key); if (!bin) this.bins.set(key, bin = { spec, list: [] }); bin.list.push([geo, m]); return this;
  }
  place(x, y, z, turn, f) { const old = this.at, m = new T.Matrix4().makeRotationY(turn).setPosition(x, y, z); this.at = old ? old.clone().multiply(m) : m; f(this); this.at = old; }
  world(x, y, z) { V.set(x, y, z); if (this.at) V.applyMatrix4(this.at); return [V.x, V.y, V.z]; }
  box(w, h, d, x, y, z, spec, { rot, bevel = Math.min(0.012, Math.min(w, h, d) * 0.22) } = {}) { return this.put(bevelBox(w, h, d, bevel), spec, x, y, z, rot); }
  rod(r, h, x, y, z, spec, { rot, r2, seg = 18 } = {}) { return this.put(bevelRod(r, h, { r2, seg }), spec, x, y, z, rot); }
  turn(points, x, y, z, spec, { rot, seg = 28, bevel } = {}) { return this.put(lathe(points, { seg, bevel }), spec, x, y, z, rot); }
  tube(points, r, spec, o) { return this.put(tube(points, r, o), spec); }
  cable(a, b, r = 0.012, slack = 0.08, spec = ['rubber', 0x16161a]) { return this.put(cable(a, b, { r, slack }), spec); }
  ball(r, x, y, z, spec, { s = 1, seg = 24 } = {}) { return this.put(new T.SphereGeometry(r, seg, Math.round(seg * 0.6)), spec, x, y, z, [0, 0, 0], s); }
  panel(w, h, x, y, z, spec, rot = [0, 0, 0]) { return this.put(new T.PlaneGeometry(w, h), spec, x, y, z, rot); }
  bolts(places, r, spec) { return this.put(bolts(places, r), spec); }
  rep(n, f) { for (let i = 0; i < n; i++) f(i, i - (n - 1) / 2); }
  // Rideau : plis réguliers, plus ouverts en bas. axe x, face +z.
  curtain(w, h, x, y, z, spec, { folds = 9, deep = 0.07, rot } = {}) { return this.put(skinSheet((u, v) => { const a = u * folds * 6.283; return [(u - 0.5) * w * (0.94 + 0.06 * (1 - v)) + Math.sin(a * 2) * 0.012, (v - 0.5) * h, Math.sin(a + Math.sin(u * 9) * 0.6) * deep * (1.15 - 0.55 * v)]; }, folds * 9, 6, 0.006), spec, x, y, z, rot); }
  cloth(o, spec, x = 0, y = 0, z = 0, rot) { return this.put(drape(o), spec, x, y, z, rot); }
  // Moulure : profil [avancée, hauteur] tiré sur la longueur w.
  mould(w, profile, x, y, z, spec, turn = 0) {
    const n = profile.length, pos = [], uv = [], ix = [], wear = []; for (let i = 0; i + 1 < n; i++) { const a = profile[i], b = profile[i + 1], k = pos.length / 3; for (const [p, e] of [[a, 1], [b, 1]]) for (const s of [-0.5, 0.5]) { pos.push(s * w, p[1], p[0]); uv.push(s * w, p[1] + p[0]); wear.push(0.35 * e, 0, 0); } ix.push(k, k + 1, k + 3, k, k + 3, k + 2); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setAttribute('aWear', new T.Float32BufferAttribute(wear, 3)); g.setIndex(ix); g.computeVertexNormals(); return this.put(g, spec, x, y, z, [0, turn, 0]);
  }
  // Salle : murs, plafond, plinthe et corniche. dado : { h, spec, rail } habille le bas.
  room({ w = 14, h = 3.6, back = -4, deep = 10, wall, ceil, skirt, dado, cornice = skirt, holes = [] }) {
    const side = [[0, back, 0, w], [-w / 2, back + deep / 2, H, deep], [w / 2, back + deep / 2, -H, deep], [0, back + deep, Math.PI, w]];
    for (const [i, [x, z, ry, l]] of side.entries()) this.place(x, 0, z, ry, () => {
      const cuts = i ? [] : holes, low = dado?.h ?? 0; let from = -l / 2;
      for (const c of [...cuts].sort((a, b) => a.x - b.x)) { const a = c.x - c.w / 2; this.panel(a - from, h, (from + a) / 2, h / 2, 0, wall); if (c.y > 0) this.panel(c.w, c.y, c.x, c.y / 2, 0, wall); this.panel(c.w, h - c.y - c.h, c.x, (h + c.y + c.h) / 2, 0, wall); from = c.x + c.w / 2; }
      this.panel(l / 2 - from, h, (from + l / 2) / 2, h / 2, 0, wall);
      if (dado) { this.box(l, low, 0.03, 0, low / 2, 0.012, dado.spec); if (dado.rail) this.mould(l, [[0.03, low - 0.03], [0.055, low - 0.02], [0.062, low], [0.05, low + 0.02], [0, low + 0.03]].reverse(), 0, 0, 0, dado.rail); if (dado.panels) this.rep(Math.floor(l / dado.panels), (k, c) => { const p = dado.panels, W = p - 0.16, Y = low * 0.52, K = low - 0.34; for (const [a, b, u, v] of [[W, 0.035, 0, K / 2], [W, 0.035, 0, -K / 2], [0.035, K, -W / 2, 0], [0.035, K, W / 2, 0]]) this.box(a, b, 0.022, c * p + u, Y + v, 0.034, dado.spec); }); }
      if (skirt) this.mould(l, [[0.055, 0], [0.055, 0.12], [0.04, 0.15], [0.03, 0.17], [0, 0.175]].reverse(), 0, 0, 0, skirt); if (cornice) this.mould(l, [[0, h - 0.24], [0.03, h - 0.23], [0.045, h - 0.17], [0.12, h - 0.08], [0.17, h - 0.05], [0.18, h]].reverse(), 0, 0, 0, cornice);
    });
    if (ceil) this.panel(w, deep, 0, h, back + deep / 2, ceil, [H, 0, 0]);
  }
  // Sol. shine (0 à 1) : reflet plan de la salle ; en Basse il s'éteint.
  floor(spec, { shine = 0, w = 40, d = 40, y = 0, z = 0 } = {}) {
    const g = new T.PlaneGeometry(w, d).rotateX(-H); this.own.push(g); let m;
    if (shine && this.quality > 0) { this.mirror = new Mirror(new T.Plane(new T.Vector3(0, 1, 0), -y), this.quality); const o = { ...spec[2], emissive: (spec[2]?.emissive ?? '') + FLOOR, pars: MIRROR, uniforms: { ...this.mirror.uniforms, uMirK: { value: shine } }, key: 'reflet' + (spec[2]?.key ?? '') }; m = this.special([spec[0], spec[1], o]); } else m = stuff(spec);
    const f = new T.Mesh(g, m); f.position.set(0, y, z); f.receiveShadow = true; this.g.add(f); if (this.mirror) this.mirror.owner = f; return f;
  }
  // Matière à soi, libérée avec le décor.
  special([name, color, o]) { const m = matter(name, { grime: 0.35, tint: [shade(color, 0.62), 0.3], decals: false, cover: 0, wet: 0, patch: RIM, ...o, color, own: true, key: 'decor' + (o.key ?? '') }); this.own.push(m); return m; }
  // Glace murale : reflet plan droit, dans le plan xy, face +z.
  looking(w, h, x, y, z) { const g = new T.PlaneGeometry(w, h); this.own.push(g); let m; if (this.quality > 0 && !this.mirror) { this.mirror = new Mirror(new T.Plane(new T.Vector3(0, 0, 1), -z), this.quality); m = this.special(['chrome', 0x8f979c, { emissive: `{vec4 mq=uMir*vec4(vW,1.);totalEmissiveRadiance+=textureLod(tMir,mq.xy/mq.w,.6).rgb*.82;diffuseColor.rgb*=.1;}`, pars: MIRROR, uniforms: this.mirror.uniforms, key: 'glace', rough: 0.3 }]); } else m = stuff(['chrome', 0xaebcc6]); const f = new T.Mesh(g, m); f.position.set(x, y, z); this.g.add(f); if (this.mirror) this.mirror.owner ??= f; }

  // --- Lumière ---
  // Humeur : lumières propres au lieu, reprises par l'atelier quand le studio photo n'impose pas les siennes. key, fill, rim : [couleur, force, angle, hauteur] ; soft : [ciel, sol, force].
  mood({ soft, ...l }) { this.light = Object.fromEntries(Object.entries(l).map(([k, [color, power, angle, height]]) => [k, { color, power, angle, height }])); this.soft = soft; }
  mesh(geo, material, x, y, z, rot, s) { const m = new T.Mesh(geo, material); m.position.set(...this.world(x, y, z)); if (rot) m.rotation.set(...rot); if (this.at) m.rotation.y += Math.atan2(this.at.elements[8], this.at.elements[0]); if (s) m.scale.set(...[].concat(s, s, s).slice(0, 3)); this.own.push(geo); if (!cache.has(material)) this.own.push(material); this.g.add(m); return m; }
  glowSpec(color, power = 1, map = null) { const m = new T.MeshBasicMaterial({ color: new T.Color(color).multiplyScalar(power), map }); return m; }
  // Pièces lumineuses, réunies elles aussi.
  lit(geo, color, power, x, y, z, rot, s) { const key = 'lit' + color + '/' + power; if (!this.bins.has(key)) this.bins.set(key, { glow: [color, power], list: [] }); const m = new T.Matrix4().compose(V.set(x, y, z), Q.setFromEuler(E.set(...(rot ?? [0, 0, 0]))), typeof s === 'number' ? S.setScalar(s) : S.set(...(s ?? [1, 1, 1]))); if (this.at) m.premultiply(this.at); this.bins.get(key).list.push([geo, m]); }
  glowBox(w, h, d, x, y, z, color, power, rot) { this.lit(new T.BoxGeometry(w, h, d), color, power, x, y, z, rot); }
  lamp(color, power, x, y, z, reach = 8, shadow) { const l = new T.PointLight(color, power, reach, 1.7); l.position.set(...this.world(x, y, z)); if (shadow !== undefined) l.userData.shadow = shadow; this.g.add(l); return l; }
  spot(color, power, from, to, { angle = 0.6, soft = 0.8, reach = 14, shadow } = {}) { const l = new T.SpotLight(color, power, reach, angle, soft, 1.5); l.position.set(...from); l.target.position.set(...to); if (shadow !== undefined) l.userData.shadow = shadow; this.g.add(l, l.target); l.target.updateMatrixWorld(); return l; }
  neon(points, color, r = 0.014, power = 5) { return this.mesh(tube(points, r, { sides: 8 }), tubeNeon(color, power), 0, 0, 0); }
  // Cône de lumière, pointe en (x, y, z), vers dir. Plus dense près de la lampe, brume qui dérive.
  cone(color, power, from, to, r1 = 0.08, r2 = 1) {
    const a = new T.Vector3(...from), d = new T.Vector3(...to).sub(a), L = d.length(), g = new T.CylinderGeometry(r1, r2, L, 36, 1, true).translate(0, -L / 2, 0), m = this.mesh(g, airy({ uC: { value: new T.Color(color).multiplyScalar(power) } }, PASS, `${HEAD}uniform vec3 uC;${NOISE}void main(){float f=pow(abs(dot(normalize(vN2),normalize(vV))),2.6),h=q.y;float n=.55+.9*n3(vP*1.1+vec3(uTime*.09,-uTime*.05,uTime*.06));gl_FragColor=vec4(uC*f*h*h*n*smoothstep(1.,.93,h)*.14,1.);}`), ...from); m.quaternion.setFromUnitVectors(new T.Vector3(0, -1, 0), d.normalize()); m.userData.air = true; return m;
  }
  // Nappe de jour tombant d'une fenêtre : lames croisées, bords fondus.
  shaft(color, power, w, h, from, to, n = 6) {
    const a = new T.Vector3(...from), d = new T.Vector3(...to).sub(a), L = d.length(), p = [], u = [], ix = []; for (let i = 0; i < n; i++) { const y = ((i + 0.5) / n - 0.5) * h, k = p.length / 3; p.push(-w / 2, y, 0, w / 2, y, 0, w / 2, y, L, -w / 2, y, L); const e = 1 - Math.abs((i + 0.5) / n * 2 - 1) * 0.5; u.push(0, e, 1, e, 1, e - 2, 0, e - 2); ix.push(k, k + 1, k + 2, k, k + 2, k + 3); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(u, 2)); g.setAttribute('normal', new T.Float32BufferAttribute(p.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3)); g.setIndex(ix);
    const m = this.mesh(g, airy({ uC: { value: new T.Color(color).multiplyScalar(power / n) }, uL: { value: L } }, 'varying vec2 q;varying vec3 vP;varying float l;void main(){q=uv;l=position.z;vP=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', `varying vec2 q;varying vec3 vP;varying float l;uniform float uTime,uL;uniform vec3 uC;${NOISE}void main(){float e=smoothstep(0.,.22,q.x)*smoothstep(1.,.78,q.x),t=l/uL;float n=.5+n3(vP*.9+vec3(uTime*.07,uTime*.03,0.));gl_FragColor=vec4(uC*e*n*pow(1.-t,1.3)*smoothstep(0.,.04,t),1.);}`), ...from); m.quaternion.setFromUnitVectors(new T.Vector3(0, 0, 1), d.normalize()); m.userData.air = true; return m;
  }
  // Poussière en suspension, éclairée : n grains dans la boîte [x0, y0, z0, x1, y1, z1].
  dust(n = 160, [x0, y0, z0, x1, y1, z1] = [-4, 0.2, -3.6, 4, 3, 1.6], color = '#ffe2b8', power = 0.5, { size = 1, fall = 0.02, drift = 0.05 } = {}) {
    const p = [], k = []; for (let i = 0; i < n; i++) { p.push(x0 + this.r() * (x1 - x0), y0 + this.r() * (y1 - y0), z0 + this.r() * (z1 - z0)); k.push(this.r()); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('aK', new T.Float32BufferAttribute(k, 1));
    const m = new T.Points(g, airy({ uC: { value: new T.Color(color).multiplyScalar(power) }, uS: { value: size }, uY: { value: new T.Vector4(y0, y1 - y0, fall, drift) } }, 'attribute float aK;uniform float uTime,uUnit,uS;uniform vec4 uY;varying float vA;void main(){vec3 p=position;p.y=uY.x+mod(p.y-uY.x-uTime*uY.z*(.4+aK),uY.y);p.x+=sin(uTime*.31*(.5+aK)+aK*40.)*uY.w*3.;p.z+=cos(uTime*.23*(.6+aK)+aK*70.)*uY.w*3.;vec4 m=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;float s=uS*(.0035+.009*aK*aK)*uUnit*1.6/max(.6,-m.z);gl_PointSize=max(1.5,s);float e=(p.y-uY.x)/uY.y;vA=(.35+.65*sin(uTime*(.6+aK)+aK*60.)*sin(uTime*.37+aK*20.))*min(1.,s/1.5)*smoothstep(0.,.1,e)*smoothstep(1.,.85,e)*smoothstep(.5,1.4,-m.z);}', 'uniform vec3 uC;varying float vA;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(uC*max(0.,vA)*pow(max(0.,1.-d),1.6),1.);}')); m.frustumCulled = false; this.own.push(g, m.material); m.userData.air = true; this.g.add(m); return m;
  }
  // Vapeur ou brume basse : voiles face à la caméra.
  mist(n, [x0, y0, z0, x1, y1, z1], color, power = 0.1, size = 1.6) {
    const p = [], c = [], k = [], ix = []; for (let i = 0; i < n; i++) { const a = [x0 + this.r() * (x1 - x0), y0 + this.r() * (y1 - y0), z0 + this.r() * (z1 - z0)], q = this.r(); for (const o of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { p.push(...a); c.push(...o); k.push(q); } ix.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('aC', new T.Float32BufferAttribute(c, 2)); g.setAttribute('aK', new T.Float32BufferAttribute(k, 1)); g.setIndex(ix);
    const m = this.mesh(g, airy({ uC: { value: new T.Color(color).multiplyScalar(power) }, uS: { value: size } }, 'attribute vec2 aC;attribute float aK;uniform float uTime,uS;varying vec2 q;varying float k;void main(){q=aC;k=aK;vec3 p=position;p.x+=sin(uTime*.11+aK*30.)*.5;vec4 m=modelViewMatrix*vec4(p,1.);m.xy+=aC*uS*(.6+.8*aK)*vec2(1.5,.8);gl_Position=projectionMatrix*m;}', `varying vec2 q;varying float k;uniform vec3 uC;uniform float uTime;${NOISE}void main(){float d=max(0.,1.-length(q));float n=fbm3(vec3(q*1.4+k*20.,uTime*.08+k*9.));gl_FragColor=vec4(uC*d*d*smoothstep(.25,.8,n)*1.6,1.);}`), 0, 0, 0); m.frustumCulled = false; m.userData.air = true; return m;
  }

  // --- Images peintes : affiches, étiquettes, écrans ---
  paint(w, h, f) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h, this.r); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; this.tex.push(t); return t; }
  picture(w, h, x, y, z, f, { rot, px = 256, rough = 0.6, glow = 0, coat = 0, round = false } = {}) { const map = this.paint(Math.round(px * Math.sqrt(w / h)), Math.round(px * Math.sqrt(h / w)), f), g = round ? new T.CircleGeometry(w / 2, 48) : new T.PlaneGeometry(w, h), m = glow ? new T.MeshBasicMaterial({ map, color: new T.Color(glow, glow, glow) }) : new T.MeshPhysicalMaterial({ map, roughness: rough, clearcoat: coat, clearcoatRoughness: 0.1 }); const o = this.mesh(g, m, x, y, z, rot); o.receiveShadow = !glow; return o; }
  // Enseigne en lettres de néon : cœur clair, bord coloré, halo sur le mur.
  sign(text, x, y, z, w, color, power = 2.4, { font = 'italic 700 120px Georgia,serif', rot } = {}) {
    const map = this.paint(1024, 256, (c, W, Hh) => { c.fillStyle = '#000'; c.fillRect(0, 0, W, Hh); c.font = font; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.filter = 'blur(16px)'; c.strokeStyle = '#380000'; c.lineWidth = 34; c.strokeText(text, W / 2, Hh / 2, W - 90); c.filter = 'none'; c.strokeStyle = '#ff0000'; c.lineWidth = 9; c.strokeText(text, W / 2, Hh / 2, W - 90); c.globalCompositeOperation = 'lighter'; c.strokeStyle = '#00ff00'; c.lineWidth = 3; c.strokeText(text, W / 2, Hh / 2, W - 90); }); map.colorSpace = T.NoColorSpace;
    const m = this.mesh(new T.PlaneGeometry(w, w / 4), airy({ tMap: { value: map }, uC: { value: new T.Color(color) }, uP: { value: power } }, PASS, `${HEAD}uniform sampler2D tMap;uniform vec3 uC;uniform float uP;void main(){vec2 t=texture2D(tMap,q).rg;float f=.96+.04*sin(uTime*47.);gl_FragColor=vec4((uC*t.r+vec3(.75)*t.g)*uP*f,1.);}`), x, y, z, rot); m.userData.air = true; return m;
  }
  // Ciel : dégradé, nuages, astre. stops de haut en bas ; sun { x, y, r, color, power }.
  sky(stops, { sun, clouds = 0.35, tint = '#ffffff', r = 24 } = {}) {
    const n = stops.length, u = { uS: { value: Array.from({ length: 6 }, (_, i) => new T.Color(stops[Math.min(n - 1, i)])) }, uN: { value: n - 1 }, uSun: { value: new T.Vector4(sun?.x ?? 0, sun?.y ?? 0, sun?.r ?? 0.04, sun?.power ?? 0) }, uSunC: { value: new T.Color(sun?.color ?? '#fff') }, uCl: { value: new T.Vector2(clouds, 0) }, uT: { value: new T.Color(tint) } };
    const m = new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, uniforms: { uTime: G.uTime, ...u }, vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec3 d;uniform vec3 uS[6],uSunC,uT;uniform vec4 uSun;uniform vec2 uCl;uniform float uN,uTime;${NOISE}
      void main(){vec3 k=normalize(d);float e=asin(clamp(k.y,-1.,1.)),a=atan(k.x,-k.z);float t=e>0.?clamp(1.-e/.62,0.,1.)*(uN-1.):uN-1.+min(1.,-e*7.);int i=int(min(t,uN-1.));vec3 c=mix(uS[i],uS[i+1],smoothstep(0.,1.,t-float(i)));
      float w=fbm2(vec2(a*2.2+uTime*.004,e*9.)+fbm2(vec2(a*4.,e*14.))*.7);float cl=smoothstep(.5,.78,w)*uCl.x*smoothstep(-.02,.12,e);vec2 s=vec2(a-uSun.x,e-uSun.y);float l=length(s);c=mix(c,uT*(.55+.6*uSunC*exp(-l*2.2)*step(.01,uSun.w)+c*.35),cl);
      c+=uSunC*uSun.w*(smoothstep(uSun.z,uSun.z*.88,l)*(1.-cl*.7)+.16*exp(-l*7.)+.05*exp(-l*2.4));gl_FragColor=vec4(c,1.);}` });
    const o = this.mesh(new T.SphereGeometry(r, 32, 24), m, 0, 0, 0); o.renderOrder = -5; o.frustumCulled = false; return o;
  }
  // Silhouette lointaine : plan découpé, peint au canevas.
  far(w, h, x, y, z, f, { px = 2048, rot } = {}) { const map = this.paint(px, Math.round(px * h / w), f), m = new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false }); const o = this.mesh(new T.PlaneGeometry(w, h), m, x, y, z, rot); o.renderOrder = -4; return o; }

  // --- Végétation ---
  plant(kind, x, z, { s = 1, y = 0, color = 0x4c6a34, ...o } = {}) { const g = { bush, fern, tuft, ivy, litter, palm: palmHead }[kind]({ seed: Math.floor(this.r() * 900) + 2, ...o }), [X, Y, Z] = this.world(x, y, z), m = foliage(color, { sway: 0.5, dry: 0.15 }), i = scatter(g, m, [[X, Y, Z, 0, this.at ? Math.atan2(this.at.elements[8], this.at.elements[0]) : this.r() * 6, 0, s]], { cast: kind === 'bush' }); this.own.push(g, m); this.g.add(i); return i; }
  sow(kind, n, place, { color = 0x4c6a34, cast, ...o } = {}) { const g = { bush, fern, tuft, ivy, litter }[kind](o), m = foliage(color, { sway: 0.6, dry: 0.2 }), i = sow(g, m, n, place, { seed: this.seed, cast }); this.own.push(g, m); this.g.add(i); return i; }
  stone(r, x, y, z, spec, seed = 1, s = 1) { return this.put(boulder({ r, detail: 3, seed }), spec, x, y, z, [0, seed, 0], s); }

  finish() {
    for (const b of this.bins.values()) { const g = merge(b.list), m = b.glow ? this.glowSpec(...b.glow) : stuff(b.spec), o = new T.Mesh(g, m); this.own.push(g); if (b.glow) this.own.push(m); else { o.castShadow = !m.transparent; o.receiveShadow = true; } this.g.add(o); } this.bins.clear(); return this;
  }
  dispose() { this.mirror?.dispose(); for (const o of new Set(this.own)) o.dispose?.(); for (const t of this.tex) t.dispose(); this.g.traverse(o => { if (o.isLight) o.dispose?.(); if (o.isInstancedMesh) o.dispose(); }); }
}
const N3 = new T.Matrix3();
function merge(list) {
  let n = 0, k = 0; for (const [g] of list) { n += g.attributes.position.count; k += g.index ? g.index.count : g.attributes.position.count; } const P = new Float32Array(n * 3), N = new Float32Array(n * 3), U = new Float32Array(n * 2), W = new Float32Array(n * 3), I = new Uint32Array(k); let v = 0, i = 0;
  for (const [g, m] of list) {
    const p = g.attributes.position, q = g.attributes.normal, u = g.attributes.uv, w = g.attributes.aWear, c = p.count, e = m.elements; N3.getNormalMatrix(m); const r = N3.elements;
    for (let j = 0; j < c; j++) { const x = p.getX(j), y = p.getY(j), z = p.getZ(j), a = (v + j) * 3; P[a] = e[0] * x + e[4] * y + e[8] * z + e[12]; P[a + 1] = e[1] * x + e[5] * y + e[9] * z + e[13]; P[a + 2] = e[2] * x + e[6] * y + e[10] * z + e[14]; const X = q.getX(j), Y = q.getY(j), Z = q.getZ(j), nx = r[0] * X + r[3] * Y + r[6] * Z, ny = r[1] * X + r[4] * Y + r[7] * Z, nz = r[2] * X + r[5] * Y + r[8] * Z, l = Math.hypot(nx, ny, nz) || 1; N[a] = nx / l; N[a + 1] = ny / l; N[a + 2] = nz / l; }
    if (u) U.set(u.array.length === c * 2 ? u.array : u.array.slice(0, c * 2), v * 2); if (w) W.set(w.array, v * 3); if (g.index) for (let j = 0; j < g.index.count; j++) I[i++] = g.index.getX(j) + v; else for (let j = 0; j < c; j++) I[i++] = v + j; v += c;
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 3)); g.setAttribute('uv', new T.BufferAttribute(U, 2)); g.setAttribute('aWear', new T.BufferAttribute(W, 3)); g.setIndex(new T.BufferAttribute(I, 1)); return g;
}
export const unit = h => { uUnit.value = h; };
export { bakeWear, H };
