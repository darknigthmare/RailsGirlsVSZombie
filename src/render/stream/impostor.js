// Imposteurs : au loin, un infecté devient une image de lui-même, tournée vers la caméra. Chaque espèce est photographiée une fois sous huit angles et quatre temps de marche,
// en couleur (éclairage neutre) et en relief, puis toute la foule se dessine en un appel, éclairée par le vrai soleil et prise dans la vraie brume.
import * as T from 'three';
import { G, FOG } from '../env.js';
import { WAIT } from './schedule.js';
import { OMBRE, REFLET } from './layers.js';

export const YAWS = 8, STEPS = 4;
// Carte dressée face à celui qui regarde : caméra, miroir ou lumière. L'angle photographié se choisit ici, la même liste sert donc aux trois.
const CARD = `attribute vec4 aPos,aTile;attribute vec2 aLook;uniform vec2 uTile;varying vec2 t,cs,l;varying vec3 w;varying vec2 k;void main(){vec3 d=cameraPosition-aPos.xyz;d.y=0.;d=normalize(d+vec3(1e-5,0.,1e-5));vec3 r=cross(vec3(0.,1.,0.),d);
  w=aPos.xyz+(r*position.x+vec3(0.,position.y+.5,0.))*aPos.w*2.;float yaw=mod(floor((atan(d.x,d.z)-aTile.y)*${(YAWS / Math.PI / 2).toFixed(5)}+.5),${YAWS}.),s=floor(aTile.x),row=floor(s/${STEPS}.),st=s-row*${STEPS}.;
  t=(vec2(yaw+mod(st,2.)*${YAWS}.,row*2.+floor(st*.5))+uv)*uTile;k=aTile.zw;l=aLook;cs=r.xz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`;
const AIR = ['uFog', 'uSnow', 'uAsh', 'uSand', 'uCloud', 'uBank'], DITHER = 'fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))';
export class Impostors {
  // rows : espèces gardées en même temps ; tile : pixels d'une vignette. Une espèce occupe seize vignettes de large et deux de haut.
  constructor(renderer, scene, { tile = 80, rows = 14, max = 400 } = {}) {
    Object.assign(this, { renderer, tile, max }); const w = tile * YAWS * 2, h = tile * 2 * rows; this.slots = new Map(); this.free = Array.from({ length: rows }, (_, i) => i); this.tick = 0;
    this.color = new T.WebGLRenderTarget(w, h, { type: T.HalfFloatType }); this.relief = new T.WebGLRenderTarget(w, h); for (const t of [this.color, this.relief]) { t.scissorTest = true; t.texture.name = 'imposteurs'; }
    // Studio : lumière neutre de tous côtés, un peu plus forte d'en haut.
    this.studio = new T.Scene(); this.studio.add(new T.HemisphereLight(0xffffff, 0x9a9a9a, 3.1)); this.camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 40); this.normal = new T.MeshNormalMaterial();
    this.lists = [this.list(), this.list()]; this.a = this.lists[0].a; const g = this.lists[0].g;
    this.uniforms = { ...G, tColor: { value: this.color.texture }, tNormal: { value: this.relief.texture }, uTile: { value: new T.Vector2(tile / w, tile / h) }, uSunCol: { value: new T.Color(1, 1, 1) }, uUp: { value: new T.Color(0.4, 0.45, 0.6) }, uDown: { value: new T.Color(0.12, 0.1, 0.1) } };
    // aPos : pied, demi-hauteur ; aTile : ligne × 4 + temps de marche, cap, opacité du fondu, gel ; aLook : éclat du regard, embrasement.
    this.mesh = new T.Mesh(g, new T.ShaderMaterial({ uniforms: this.uniforms,
      vertexShader: CARD,
      fragmentShader: `uniform sampler2D tColor,tNormal;uniform vec3 uSunCol,uUp,uDown;varying vec2 t,cs,l;varying vec3 w;varying vec2 k;${FOG}
        void main(){vec4 c=texture2D(tColor,t);if(c.a<.5||${DITHER}>=k.x)discard;c.rgb/=c.a;vec3 n=texture2D(tNormal,t).xyz*2.-1.,r=vec3(cs.x,0.,cs.y),f=vec3(-cs.y,0.,cs.x);n=normalize(r*n.x+vec3(0.,n.y,0.)+f*n.z);
          vec3 shine=max(c.rgb-1.,0.)*l.x,a=min(c.rgb,1.);a=mix(a,vec3(.55,.78,.95)*(.4+.6*dot(a,vec3(.33))),k.y*.7);float rim=pow(1.-abs(dot(n,f)),2.);
          vec3 lit=mix(uDown,uUp,n.y*.5+.5)+uSunCol*(max(dot(n,uSunDir),0.)+rim*max(dot(-f,uSunDir),0.)*.5);gl_FragColor=vec4(airFog(a*lit+shine+vec3(3.,.5,.08)*l.y,w,cameraPosition),1.);}` }));
    this.mesh.frustumCulled = false; this.mesh.name = 'imposteurs'; this.mesh.visible = false; scene.add(this.mesh);
    // Doublures : toute la foule proche, une carte par corps. L'une ne se voit que dans les flaques, l'autre ne fait que porter ombre au-delà de la première cascade.
    const twin = (material, bit, name) => { const m = new T.Mesh(this.lists[1].g, material); m.frustumCulled = false; m.name = name; m.visible = false; m.layers.set(bit); m.userData.noGI = true; scene.add(m); return m; }; this.glass = twin(this.mesh.material, REFLET, 'imposteurs'); this.shade = twin(new T.MeshBasicMaterial({ side: T.DoubleSide }), OMBRE, 'imposteurs');
    this.shade.castShadow = true; this.shade.customDepthMaterial = new T.ShaderMaterial({ uniforms: this.uniforms, side: T.DoubleSide, vertexShader: CARD, fragmentShader: 'uniform sampler2D tColor;varying vec2 t,cs,l,k;varying vec3 w;void main(){if(texture2D(tColor,t).a<.5)discard;gl_FragColor=vec4(1.);}' });
  }
  list() { const g = new T.InstancedBufferGeometry().copy(new T.PlaneGeometry(1, 1)), a = {}; for (const [n, size] of [['aPos', 4], ['aTile', 4], ['aLook', 2]]) { a[n] = new T.InstancedBufferAttribute(new Float32Array(this.max * size), size); a[n].setUsage(T.DynamicDrawUsage); g.setAttribute(n, a[n]); } g.instanceCount = 0; return { g, a, n: 0 }; }
  get(key) { const s = this.slots.get(key); if (s) s.at = ++this.tick; return s?.done ? s : null; }
  // Photographie une vignette par image. pose(phase) met object dans la posture voulue ; il ne doit pas être dans la scène du jeu. À confier à la file de travail.
  *bake(key, object, pose, height) {
    if (this.slots.has(key)) return; let row = this.free.pop(); if (row === undefined) { const old = [...this.slots].filter(([, s]) => s.done).sort((a, b) => a[1].at - b[1].at)[0]; if (!old) return; this.slots.delete(old[0]); row = old[1].row; }
    const s = { row, half: height / 2 * 1.08, done: false, at: ++this.tick }; this.slots.set(key, s); const { renderer: R, camera: C, tile } = this; C.left = C.bottom = -s.half; C.right = C.top = s.half; const tint = new T.Color(), glow = new T.Color();
    for (let i = 0; i < STEPS * YAWS; i++) {
      const step = Math.floor(i / YAWS), yaw = i % YAWS, a = yaw / YAWS * Math.PI * 2; pose(step / STEPS); this.studio.add(object); object.updateMatrixWorld(true); C.left = C.bottom = -s.half; C.right = C.top = s.half; C.updateProjectionMatrix(); C.position.set(Math.sin(a) * 20, s.half, Math.cos(a) * 20); C.lookAt(0, s.half, 0); C.updateMatrixWorld();
      // L'air du jeu ne doit pas entrer dans la photo : on le coupe le temps d'un rendu.
      const keep = AIR.map(k => G[k].value), wet = G.uWet.value, front = G.uFront.value.w, old = R.getRenderTarget(), alpha = R.getClearAlpha(), auto = R.shadowMap.autoUpdate; glow.copy(G.uGlowCol.value); R.getClearColor(tint);
      for (const k of AIR) G[k].value = 0; G.uFront.value.w = 0; G.uWet.value = 0.1; G.uGlowCol.value.setRGB(0, 0, 0); R.shadowMap.autoUpdate = false; R.setClearColor(0, 0); const x = (yaw + (step & 1) * YAWS) * tile, y = (row * 2 + (step >> 1)) * tile;
      for (const [t, m] of [[this.color, null], [this.relief, this.normal]]) { t.viewport.set(x, y, tile, tile); t.scissor.set(x, y, tile, tile); this.studio.overrideMaterial = m; R.setRenderTarget(t); R.clear(); R.render(this.studio, C); }
      this.studio.overrideMaterial = null; R.setRenderTarget(old); R.setClearColor(tint, alpha); R.shadowMap.autoUpdate = auto; AIR.forEach((k, j) => { G[k].value = keep[j]; }); G.uFront.value.w = front; G.uWet.value = wet; G.uGlowCol.value.copy(glow); object.removeFromParent(); yield WAIT;
    } s.done = true;
  }
  // Une image de foule : begin(), put() pour chacun, end(). heading : cap de l'infecté ; walk : phase de marche en radians ; k : opacité du fondu.
  begin() { for (const l of this.lists) l.n = 0; }
  // which : 0, dessinée à l'écran ; 1, doublure de reflet et d'ombre.
  put(slot, x, y, z, scale, heading, walk, k = 1, ice = 0, eyes = 1, burn = 0, which = 0) {
    const l = this.lists[which]; if (l.n >= this.max) return; const step = ((Math.floor(walk / (Math.PI * 2) * STEPS) % STEPS) + STEPS) % STEPS, i = l.n++; l.a.aPos.setXYZW(i, x, y, z, slot.half * scale); l.a.aTile.setXYZW(i, slot.row * STEPS + step, heading, k, ice); l.a.aLook.setXY(i, eyes, burn);
  }
  get n() { return this.lists?.[0].n ?? 0; }
  end() { for (const l of this.lists) { l.g.instanceCount = l.n; if (l.n) for (const a of Object.values(l.a)) { a.clearUpdateRanges(); a.addUpdateRange(0, l.n * a.itemSize); a.needsUpdate = true; } } this.mesh.visible = this.lists[0].n > 0; this.glass.visible = this.shade.visible = this.lists[1].n > 0; }
  // Lumière du moment, prise aux lampes de la scène.
  light(sun, ambient, env = 1) { if (sun) this.uniforms.uSunCol.value.copy(sun.color).multiplyScalar(sun.intensity * 0.32); if (ambient) { const k = ambient.intensity * 0.32 + env * 0.12; this.uniforms.uUp.value.copy(ambient.color).multiplyScalar(k); this.uniforms.uDown.value.copy(ambient.groundColor ?? ambient.color).multiplyScalar(k * 0.8); } }
  get bytes() { return this.color.width * this.color.height * 20; }
  dispose() { for (const m of [this.mesh, this.glass, this.shade]) { m.removeFromParent(); m.geometry.dispose(); } this.shade.material.dispose(); this.shade.customDepthMaterial.dispose(); this.mesh.material.dispose(); this.color.dispose(); this.relief.dispose(); this.normal.dispose(); this.slots.clear(); }
}
// Foule de fond faite de vraies espèces : places = [[x, y, z, échelle], ...]. Elle piétine et avance lentement sur place. À appeler chaque image entre begin et end.
export function mill(impostors, slots, places, t) { places.forEach(([x, y, z, s = 1], i) => { const slot = slots[i % slots.length], q = i * 2.399; if (slot) impostors.put(slot, x + Math.sin(t * 0.3 + q) * 0.5, y, z + Math.cos(t * 0.23 + q * 3) * 0.6, s * (0.92 + (i * 0.618 % 1) * 0.16), Math.sin(q) * 0.7, t * (2.2 + Math.sin(q)) + q); }); }
