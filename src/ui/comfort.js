// Aides visuelles posées sur l'image du jeu : contours d'infectés et formes simplifiées pour les phobies. Ne touche ni aux règles ni aux points de vie.
import * as T from 'three';
import { bible } from '../sim/core.js';
const LAYER = 9, INSECT = /spider|insect|wasp|hornet|roach|larva|maggot|mantis|moth|fly\b|beetle|worm|centipede|mosquito|swarm|hive|arach|parasite|araign|insect|ver\b|larve|essaim/i, RAT = /\brat|rodent|rongeur/i;
export const phobia = (id, o) => { const z = bible.infected[id] ?? bible.bosses[id]; if (!z) return false; const s = `${z.name} ${z.text ?? ''}`; return (o.phobiaInsects && INSECT.test(s)) || (o.phobiaRats && RAT.test(s)); };
export class Comfort {
  constructor(app) { this.app = app; this.stand = new Map(); this.geo = new T.CapsuleGeometry(1, 1, 4, 12); this.mat = new T.MeshStandardMaterial({ color: 0x8a8f98, roughness: 0.8 }); this.eye = new T.MeshBasicMaterial({ color: 0xffcc66 }); }
  option(k, v) { if (k === 'outlineColor' && this.edge) this.edge.uniforms.uColor.value.set(v); if (k === 'outline' && !v) this.free(); if (k.startsWith('phobia')) this.dirty = true; }
  resize(w, h) { this.target?.setSize(w, h); this.edge?.uniforms.uPx.value.set(1.6 / w, 1.6 / h); }
  free() { this.target?.dispose(); this.edge?.dispose(); this.target = this.edge = null; }
  // Infectés vivants : le rendu de la horde range chaque corps sous un holder.
  live() { return [...(this.app.horde.live?.entries?.() ?? [])]; }
  frame({ options: o, game: g }) {
    if (!o.phobiaInsects && !o.phobiaRats && !this.stand.size) return; const live = new Map(this.live());
    for (const [uid, s] of this.stand) if (!live.has(uid) || !phobia(s.id, o)) { s.mesh.removeFromParent(); if (live.get(uid) === s.e) for (const c of s.hid) c.visible = true; this.stand.delete(uid); }
    for (const f of g.foes) { const e = live.get(f.uid); if (!e?.holder || this.stand.has(f.uid) || !phobia(f.id, o)) continue; const hid = e.holder.children.filter(c => c.visible); hid.forEach(c => { c.visible = false; }); const mesh = new T.Group(), body = new T.Mesh(this.geo, this.mat), r = Math.min(0.5, f.r ?? 0.3), h = Math.min(2.4, f.h ?? 1), lamp = new T.Mesh(this.geo, this.eye); body.scale.set(r, h / 3, r); body.position.y = h / 2; body.castShadow = true; lamp.scale.setScalar(0.06); lamp.position.set(0, h * 0.75, r); mesh.add(body, lamp); e.holder.add(mesh); this.stand.set(f.uid, { id: f.id, e, hid, mesh }); }
  }
  // Contour vrai : silhouette dans une petite image à part, puis bord posé par-dessus le résultat final.
  draw(app) {
    if (!app.options.outline || app.mode !== 'fight') return; const { renderer: r, scene, camera } = app; if (!this.target) this.build(app); const list = this.live(); if (!list.length) return;
    for (const [, e] of list) if (e.holder && !e.holder.userData.outlined) { e.holder.traverse(n => n.layers.enable(LAYER)); e.holder.userData.outlined = true; }
    const keep = [scene.overrideMaterial, scene.background, scene.environment, r.autoClear, r.shadowMap.autoUpdate, camera.layers.mask, r.getClearAlpha()]; scene.overrideMaterial = this.mask; scene.background = null; camera.layers.set(LAYER); r.shadowMap.autoUpdate = false; r.setRenderTarget(this.target); r.setClearAlpha(0); r.clear(); r.render(scene, camera);
    [scene.overrideMaterial, scene.background, scene.environment] = keep; camera.layers.mask = keep[5]; r.shadowMap.autoUpdate = keep[4]; r.setRenderTarget(null); r.autoClear = false; r.render(this.quad, this.flat); r.autoClear = keep[3]; r.setClearAlpha(keep[6]);
  }
  build(app) {
    const s = app.renderer.getDrawingBufferSize(new T.Vector2()); this.target = new T.WebGLRenderTarget(s.x, s.y); this.mask = new T.MeshBasicMaterial({ color: 0xffffff }); this.flat = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.edge = new T.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, uniforms: { tMask: { value: this.target.texture }, uColor: { value: new T.Color(app.options.outlineColor) }, uPx: { value: new T.Vector2(1.6 / s.x, 1.6 / s.y) } }, vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader: 'varying vec2 vUv;uniform sampler2D tMask;uniform vec3 uColor;uniform vec2 uPx;void main(){float c=texture2D(tMask,vUv).r,m=0.;for(int i=0;i<8;i++){float a=float(i)*.7854;m=max(m,texture2D(tMask,vUv+vec2(cos(a),sin(a))*uPx).r);}float e=clamp(m-c,0.,1.);if(e<.05)discard;gl_FragColor=vec4(pow(uColor,vec3(1./2.2)),e);}' });
    this.quad = new T.Scene(); this.quad.add(new T.Mesh(new T.PlaneGeometry(2, 2), this.edge));
  }
}
