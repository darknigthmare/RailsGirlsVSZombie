// Outils communs des décors : groupe racine, kits par état d'usure, enseignes, lampes, objets interactifs, flammes, fumées et foule lointaine.
// Une carte hérite de Decor, remplit this.k (gros volumes) et this.s (détails), puis appelle this.finish().
// Pour la lumière globale, tout ce qui éclaire porte userData.light = { color, power, radius } (lampes, enseignes, feux, repères posés par glowAt).
// Pour le streaming, finish() range les pièces par zone (this.zoneOf) dans des groupes marqués userData.chunk = true ; userData.zone donne leur nom.
import { fuse, tinted } from './fuse.js';
import * as T from 'three';
import { G, FOG, lightCone } from '../env.js';
import { pbr } from './aged.js';
import { NOISE } from '../glsl.js';
import { Ground } from '../ground.js';
import { Kit, seeded } from '../kit.js';
import { materials, neon } from './stuff.js';
import { bakery } from '../matter/bake.js';

// Flammes et fumées fixes du décor : un seul appel de dessin pour toutes. list : [x, y, z, taille, fumée ? 1 : 0, éteinte au départ ? 1 : 0].
export class Flames {
  constructor(root, list) {
    const n = list.length, g = new T.InstancedBufferGeometry().copy(new T.PlaneGeometry(1, 1).translate(0, 0.5, 0)), a = new Float32Array(n * 4), b = new Float32Array(n * 2); list.forEach(([x, y, z, s, smoke = 0, later = 0], i) => { a.set([x, y, z, s], i * 4); b.set([smoke, later ? 0 : 1], i * 2); });
    g.setAttribute('aPos', new T.InstancedBufferAttribute(a, 4)); this.info = new T.InstancedBufferAttribute(b, 2); g.setAttribute('aInfo', this.info); g.instanceCount = n;
    this.mesh = new T.Mesh(g, new T.ShaderMaterial({
      transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, uniforms: { ...G },
      vertexShader: 'attribute vec4 aPos;attribute vec2 aInfo;uniform vec3 uWind;varying vec2 q;varying vec3 w;varying vec2 k;varying float id;void main(){q=position.xy;k=aInfo;id=aPos.x*3.1+aPos.z;w=aPos.xyz;vec3 r=normalize(cross(vec3(0.,1.,0.),cameraPosition-w));float s=aPos.w;vec2 d=k.x>.5?vec2(1.,3.4):vec2(1.,1.5);w+=r*position.x*s*d.x*(1.+k.x*position.y*1.6)+vec3(uWind.x,0.,uWind.y)*position.y*position.y*s*(.2+k.x*1.1)+vec3(0.,position.y*s*d.y,0.);gl_Position=k.y>.01?projectionMatrix*viewMatrix*vec4(w,1.):vec4(0.,0.,9.,1.);}',
      fragmentShader: `varying vec2 q,k;varying vec3 w;varying float id;uniform float uTime;${NOISE}${FOG}
        void main(){float t=uTime+id*7.;if(k.x>.5){float n=fbm2(vec2(q.x*2.6+id,q.y*4.-t*.35)),f=smoothstep(.5,.12,abs(q.x)+(n-.5)*.5)*smoothstep(0.,.08,q.y)*smoothstep(1.,.25,q.y);float a=f*(.25+.75*n)*.62*k.y;vec3 c=mix(vec3(.03),vec3(1.2,.42,.1),exp(-q.y*7.))*(.5+n)+uFogTint*.35;gl_FragColor=vec4(airFog(c,w,cameraPosition)*a,a);return;}
        float n=fbm2(vec2(q.x*3.2+id,q.y*2.6-t*1.9)),m=fbm2(vec2(q.x*7.,q.y*5.-t*3.));float e=(abs(q.x)*2.1+(n-.5)*1.1*(.25+q.y))/max(.05,1.-q.y*.92);float f=smoothstep(.95,.1,e)*smoothstep(0.,.06,q.y)*smoothstep(1.,.35,q.y+(m-.5)*.5);
        vec3 c=mix(vec3(3.,.42,.04),vec3(6.5,3.,.75),smoothstep(.25,.9,f)*(1.-q.y*.7));gl_FragColor=vec4(c*f*k.y,f*.35*k.y);}`
    })); this.mesh.frustumCulled = false; this.mesh.renderOrder = 6; root.add(this.mesh);
  }
  set(i, on) { if (this.info.getY(i) !== on) { this.info.setY(i, on); this.info.needsUpdate = true; } }
}
// Kit posé ailleurs : tout ce qu'on y ajoute est dessiné autour de l'origine, puis placé en (x, y, z) et tourné de ry.
export function placed(kit, x, y, z, ry = 0) { const m = new T.Matrix4().makeRotationY(ry).setPosition(x, y, z), o = Object.create(kit); o.add = (g, mat, ...r) => { kit.add(g, mat, ...r); kit.sets.get(mat).at(-1).applyMatrix4(m); return o; }; return o; }
// Foule lointaine : silhouettes hors de portée, animées par la carte graphique. place(i, random) → [x, y, z].
export function crowd(root, count, place, seed = 77) {
  // Deux triangles par silhouette : la foule grossit avec la qualité, jusqu'aux 2 000 de la page 19.
  count = Math.min(2000, Math.round(count * [1, 1.6, 2.9][Math.min(2, bakery.quality)]));
  const R = seeded(seed), g = new T.InstancedBufferGeometry().copy(new T.PlaneGeometry(1.1, 2).translate(0, 1, 0)), a = new Float32Array(count * 4); for (let i = 0; i < count; i++) a.set([...place(i, R), R()], i * 4); g.setAttribute('aPos', new T.InstancedBufferAttribute(a, 4)); g.instanceCount = count;
  const m = new T.Mesh(g, new T.ShaderMaterial({ side: T.DoubleSide, uniforms: { ...G },
    vertexShader: 'attribute vec4 aPos;uniform float uTime;varying vec2 q;varying vec3 w;varying float s;void main(){s=aPos.w;q=position.xy;float t=uTime*(.7+s*.6)+s*60.;vec3 r=normalize(cross(vec3(0.,1.,0.),cameraPosition-aPos.xyz));float h=.88+.24*fract(s*17.);w=aPos.xyz+r*(position.x+sin(t)*.09*position.y)*h+vec3(0.,position.y*h+abs(sin(t))*.05,0.)+vec3(sin(t*.31),0.,cos(t*.27))*.5;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',
    fragmentShader: `varying vec2 q;varying vec3 w;varying float s;uniform float uTime;${FOG}float cap(vec2 p,vec2 a,vec2 b,float r){vec2 d=b-a;return length(p-a-d*clamp(dot(p-a,d)/dot(d,d),0.,1.))-r;}
      void main(){float t=uTime*(1.4+s*1.2)+s*120.,l=sin(t)*.13;vec2 p=q;p.x+=.05*sin(s*40.)*p.y;float d=length((p-vec2(.03*sin(s*70.),1.68))*vec2(1.15,1.))-.12;d=min(d,cap(p,vec2(0.,1.42),vec2(0.,.95),.17));d=min(d,cap(p,vec2(-.07,.9),vec2(-.1-l,.05),.075));d=min(d,cap(p,vec2(.07,.9),vec2(.1+l,.05),.075));
      float k=fract(s*31.);d=min(d,cap(p,vec2(-.2,1.4),vec2(-.27-l*.6,.86+k*.35),.05));d=min(d,cap(p,vec2(.2,1.4),vec2(.3+l*.5,.9+.45*step(.7,k)),.05));if(d>0.)discard;
      float rim=smoothstep(-.07,.0,d);gl_FragColor=vec4(airFog(vec3(.012,.012,.016)+uFogSun*rim*.35,w,cameraPosition),1.);}` }));
  m.frustumCulled = false; root.add(m); return m;
}

export class Decor {
  // ground : options de Ground (surface, color, roughness, size, y), ou null.
  constructor({ scene, renderer, quality }, { seed = 91, ground = {} } = {}) {
    this.scene = scene; this.renderer = renderer; this.quality = quality; this.root = new T.Group(); scene.add(this.root); this.R = seeded(seed); this.M = materials();
    this.k = new Kit(); this.s = new Kit(); this.states = [new Kit(), new Kit(), new Kit()]; this.signs = []; this.points = []; this.items = []; this.fires = []; this.cones = [];
    if (ground) this.ground = new Ground({ parent: scene, root: this.root, renderer, quality, ...ground });
  }
  add(o) { this.root.add(o); return o; }
  // Lampe ponctuelle. min : qualité minimale où elle existe (chaque lampe coûte sur toutes les surfaces).
  point(color, intensity, distance, x, y, z, min = 0) { if (this.quality < min) return { intensity: 0, color: new T.Color(), position: new T.Vector3() }; const l = new T.PointLight(color, intensity, distance, 1.7); l.position.set(x, y, z); l.userData.full = intensity; l.userData.light = { color: l.color.getHex(), power: intensity, radius: distance }; this.points.push(l); return this.add(l); }
  cone(color, x, y, z, length, radius, opt) { const c = lightCone(color, length, radius, opt); c.position.set(x, y, z); this.cones.push(c); return this.add(c); }
  // Repère de lumière pour une surface qui brille (tube, écran, vitre) : aucun coût de rendu direct.
  glowAt(color, power, radius, x, y, z) { const o = new T.Object3D(); o.position.set(x, y, z); o.userData.light = { color, power, radius }; return this.add(o); }
  // Enseigne au néon. rate : tendance à grésiller.
  sign(text, color, w, h, x, y, z, ry = 0, opt = {}) { const m = neon(text, color, w, h, opt); m.position.set(x, y, z); m.rotation.y = ry; const s = { m, rate: opt.rate ?? 0.1, on: 1, now: 1 };
    m.userData.light = { color, power: opt.power ?? 5, radius: Math.max(w, h) * 1.6, on: () => s.now }; this.signs.push(s); return this.add(m); }
  // Petites pièces peintes : plusieurs couleurs unies tiennent dans une seule matière, la teinte passe dans les sommets. Un appel au lieu d'un par couleur.
  // this.small : matières fondues dans les pièces répétées et mobiles. this.plain : matières fondues aussi dans les zones. À remplir avant de dessiner. this.bake : jusqu'à combien de copies une pièce répétée se fond dans sa zone.
  fuse(kit, list) { return fuse(kit, list, this.tinted ??= tinted()); }
  // Pièce répétée : fill(kit) la dessine une fois, places donne [x, y, z, ry, échelle, rx, rz] pour chaque copie. Une matière = un appel de dessin.
  many(fill, places, { cast = true } = {}) {
    if (!places.length) return []; const k = new Kit(), g = new T.Group(); fill(k); this.fuse(k, this.small).build(g); const o = new T.Object3D();
    // Peu de copies, toutes peintes : elles rejoignent la pièce fondue de leur zone, un appel de moins par passe.
    if (cast && this.bake && this.k && places.length <= this.bake) for (const c of [...g.children]) if (c.material === this.tinted) { const l = this.k.sets.get(c.material) ?? []; for (const [x, y, z, ry = 0, s = 1, rx = 0, rz = 0] of places) { o.position.set(x, y, z); o.rotation.set(rx, ry, rz, 'YXZ'); o.scale.setScalar(s); o.updateMatrix(); l.push(c.geometry.clone().applyMatrix4(o.matrix)); } this.k.sets.set(c.material, l); g.remove(c); }
    return g.children.map(c => { const m = new T.InstancedMesh(c.geometry, c.material, places.length); places.forEach(([x, y, z, ry = 0, s = 1, rx = 0, rz = 0], i) => { o.position.set(x, y, z); o.rotation.set(rx, ry, rz, 'YXZ'); o.scale.setScalar(s); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); m.castShadow = cast && c.castShadow; m.receiveShadow = c.receiveShadow; m.computeBoundingSphere(); const c0 = m.boundingSphere.center; this.zone(c0.x, c0.z).add(m); return m; });
  }
  // Objet mobile ou qui disparaît : groupe à part. when(game) décide s'il est visible.
  item(fill, { at = [0, 0, 0], ry = 0, when = null } = {}) { const k = new Kit(), g = new T.Group(); fill(k); this.fuse(k, this.small).build(g); g.position.set(...at); g.rotation.y = ry; if (when) this.items.push({ g, when }); return this.add(g); }
  // Objet interactif des règles : visible tant que la simulation le garde dans game.props. Un voyant ambre pulse dessus.
  prop(id, fill, at, ry = 0) { return this.item(fill, { at, ry, when: g => g.props?.some(p => p.id === id) }); }
  // Zones de streaming : le champ de bataille et le fond par défaut. Une carte peut donner les siennes.
  zoneOf(x, z) { return z < -48 ? 'fond' : 'champ'; }
  zone(x, z) { const name = this.zoneOf(x, z), all = this.zones ??= new Map(); if (!all.has(name)) { const g = this.add(new T.Group()); g.userData.chunk = true; g.userData.zone = name; all.set(name, g); } return all.get(name); }
  sort(kit) {
    const out = new Map(); for (const [m, list] of kit.sets) for (const g of list) { g.computeBoundingBox(); const b = g.boundingBox, z = this.zone((b.min.x + b.max.x) / 2, (b.min.z + b.max.z) / 2); if (!out.has(z)) out.set(z, new Kit()); const k = out.get(z); if (!k.sets.has(m)) k.sets.set(m, []); k.sets.get(m).push(g); }
    for (const [z, k] of out) this.fuse(k, this.plain).build(z);
  }
  finish() {
    for (const [m, list] of this.s.sets) this.k.sets.set(m, [...(this.k.sets.get(m) ?? []), ...list]); this.sort(this.k); this.s = this.k = null; this.state = this.states.map(k => { const g = new T.Group(); this.fuse(k, this.plain).build(g); g.visible = false; return this.add(g); }); this.state[0].visible = true; this.root.updateMatrixWorld(true); this.lighten(); this.ground?.contact?.(...(this.contact ?? []));
    for (const [x, y, z, size, smoke, later] of this.fires) if (!smoke && !later) this.glowAt(0xff7a2a, size * 9, size * 6, x, y + size * 0.5, z);
    if (this.fires.length) this.flames = new Flames(this.root, this.fires);
  }
  // État du décor : 0 intact, 1 fissuré, 2 détruit.
  get wear() { return G.uDamage.value < 0.33 ? 0 : G.uDamage.value < 0.72 ? 1 : 2; }
  update(t, calm, dt, game) {
    const w = this.wear; this.state.forEach((g, i) => { g.visible = i === w; }); for (const i of this.items) i.g.visible = !!i.when(game ?? {});
    for (const s of this.signs) { const n = Math.sin(t * 13.7 + s.rate * 90) * Math.sin(t * 5.1 + s.rate * 20) * Math.sin(t * 31); s.dip = (s.dip ?? 0) + ((!calm && n > 0.62 + (1 - Math.min(1, s.rate * 2)) * 0.2 ? 0.3 : 0) - (s.dip ?? 0)) * Math.min(1, dt * 6); s.now = s.on * (1 - s.dip); /* un néon fatigué faiblit en douceur, il ne clignote pas */ s.m.material.color.copy(s.m.userData.power).multiplyScalar(s.now); }
    this.tick?.(t, calm, dt, game ?? {});
  }
  // Reflet : sans les cônes, l'herbe, les papiers ni les pièces rasantes, qu'on n'y verrait pas.
  reflect(camera, hidden) { this.ground?.reflect(camera, [...hidden, ...(this.flat ?? [])]); }
  // Trie les pièces : ce qui rase le sol sort du reflet, ce qui est minuscule ou très loin ne porte pas d'ombre.
  lighten() {
    const box = new T.Box3(), size = new T.Vector3(); this.flat = [...this.cones, ...(this.still ?? [])]; const y = this.ground?.mesh.position.y ?? 0;
    this.root.traverse(o => { if (!o.isMesh || o === this.ground?.mesh || this.cones.includes(o) || o.frustumCulled === false) return; if (o.isInstancedMesh) o.computeBoundingBox(); else o.geometry.computeBoundingBox(); box.copy(o.isInstancedMesh ? o.boundingBox : o.geometry.boundingBox).applyMatrix4(o.matrixWorld); box.getSize(size); if (box.max.y - y < 0.75 || (o.isInstancedMesh && !o.castShadow)) this.flat.push(o); if (box.max.z < -58 || Math.max(size.x, size.y, size.z) < 0.35 || box.max.y - y < 0.3) o.castShadow = false; });
  }
  dispose() { this.scene.remove(this.root); this.ground?.dispose(); this.root.traverse(o => { o.geometry?.dispose(); if (o.isInstancedMesh || o.isLight) o.dispose?.(); for (const m of [o.material].flat()) { m?.map?.dispose(); m?.dispose?.(); } }); }
}
