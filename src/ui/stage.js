// Plateau 3D des menus : essayage, studio photo, dialogues, garage et codex. Une seule scène à part, rendue par la même chaîne d'image que le jeu.
import * as T from 'three';
import { G } from '../render/env.js';
import { Pilot } from '../render/pilot.js';
import { Turret, Generators } from '../render/machines.js';
import { Horde } from '../render/infected.js';
import { SHAPES } from '../sim/shapes.js';
import { bible } from '../sim/core.js';
import { buildSet } from './sets.js';
import { unit } from './decor/build.js';
import { wear } from './look.js';
import { grave } from './faces.js';
import { LEVELS } from './settings.js';
import { clamp } from './dom.js';
import { heroByName } from '../sim/core.js';
import { t as text } from './text.js';

// Butée basse : l'objectif ne descend jamais sous le genou (0,5 m), et il vise toujours au-dessus de la taille.
// Vue large du décor seul : sans elle, un écran sans personnage garderait l'angle de l'écran précédent.
export const WIDE = { viewKey: 'decor', view: { yaw: 0.2, pitch: 0.03, dist: 4.4, y: 1.3, x: 0, fov: 40 } };
export const KNEE = 0.5;
export function boundView(v, free = false) {
  const o = { ...v, dist: clamp(v.dist, free ? 0.55 : 0.9, 7), fov: clamp(v.fov, 15, 75), y: clamp(v.y, free ? 0.95 : 0.3, 2.4), x: clamp(v.x ?? 0, -2, 2), pitch: clamp(v.pitch, -0.6, 1.2) };
  const low = free ? KNEE : 0.12, high = o.y + Math.sin(o.pitch) * o.dist; if (high < low) o.pitch = Math.asin(clamp((low - o.y) / o.dist, -1, 1)); return o;
}
export const DEFAULT_LIGHTS = { key: { color: '#ffe9d6', power: 1.25, angle: -40, height: 2.6 }, fill: { color: '#a9b8ff', power: 0.8, angle: 55, height: 1.8 }, rim: { color: '#ff9ccb', power: 2.4, angle: 160, height: 2.8 } };
// Arme seule sur son pied : une lampe de face plus large, un contre-jour net.
export const GUN_LIGHTS = { key: { color: '#fff1e0', power: 2.6, angle: -30, height: 3.2 }, fill: { color: '#c4d0ff', power: 2.2, angle: 50, height: 1.6 }, rim: { color: '#ffd9b8', power: 2.6, angle: 165, height: 3 } };
const PLINTH = 1.35; // hauteur du centre de l'arme
// Recul et ouverture pour qu'un objet qui tourne sur lui-même (rayon r, demi-hauteur h) tienne dans la zone libre. free : part de la largeur, tall : part de la hauteur.
export function frameGun(r, h, aspect, free, tall = 0.8) {
  const dist = clamp(Math.max(r, h) * 3.4, 2.6, 5), near = dist - r, half = Math.max(r / Math.sqrt(dist * dist - r * r) / (aspect * free), h / near / tall) * 1.08;
  return { dist, fov: clamp(2 * Math.atan(half) * 180 / Math.PI, 15, 75) };
}
const SHOW = { pilot: 'showPilots', turret: 'showTurret', gen: 'showGen', creature: 'showFoe' }, FACE = { h: 1.52, dist: 1.5 };

export class Stage {
  constructor(app) {
    this.app = app; this.scene = new T.Scene(); this.camera = new T.PerspectiveCamera(32, innerWidth / innerHeight, 0.05, 80); this.pilots = []; this.view = { yaw: 0.25, pitch: 0.05, dist: 3.6, y: 1.05, x: 0, fov: 32 }; this.at = { ...this.view }; this.time = 0; this.scene.background = new T.Color(0x12131a);
    this.key = new T.SpotLight(0xffffff, 0, 14, 0.7, 0.7, 1.2); this.key.castShadow = true; this.key.shadow.mapSize.setScalar(1024); this.key.shadow.bias = -0.0008; this.key.shadow.normalBias = 0.02; this.fill = new T.DirectionalLight(0xffffff, 1); this.rim = new T.DirectionalLight(0xffffff, 1); this.soft = new T.HemisphereLight(0xdfe4ff, 0x6a5a62, 0.5);
    // Tourner autour du sujet : glisser, molette, et clic droit pour monter ou descendre.
    const el = app.renderer.domElement, drop = () => { this.held = null; }; addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
    el.addEventListener('pointerdown', e => { if (this.on) this.held = e.button === 2 ? 'lift' : 'turn'; }); el.addEventListener('wheel', e => { if (this.on) this.zoom(e.deltaY > 0 ? 1.08 : 0.93); }, { passive: true });
    el.addEventListener('pointermove', e => { if (!this.on || !this.held) return; if (this.held === 'lift') this.lift(e.movementY * 0.004); else this.orbit(e.movementX, e.movementY); });
    this.scene.add(this.key, this.key.target, this.fill, this.fill.target, this.rim, this.rim.target, this.soft); this.lights(DEFAULT_LIGHTS); this.models = new T.Group(); this.scene.add(this.models); this.margin = { left: 0, right: 0 };
  }
  // La chaîne d'image récente (elle a un cfg) étalonne plus clair : les lampes de l'atelier s'y adaptent.
  get gain() { return this.app.post?.cfg ? 0.45 : 1; }
  lights(l) { const s = this.set?.soft; this.soft.color.set(s?.[0] ?? 0xdfe4ff); this.soft.groundColor.set(s?.[1] ?? 0x6a5a62); this.soft.intensity = (s?.[2] ?? 0.5) * this.gain; this.lamp = l; for (const k of ['key', 'fill', 'rim']) { const o = l[k], a = o.angle * Math.PI / 180, n = this[k]; n.color.set(o.color); n.intensity = o.power * (k === 'key' ? 16 : 1) * this.gain; n.position.set(Math.sin(a) * 4, o.height, Math.cos(a) * 4); n.target.position.set(0, 1.1, 0); n.target.updateMatrixWorld(); } }
  // want : { kind: 'pilot' | 'turret' | 'creature' | 'gen', set, list, view, margin, ... }. Ne reconstruit que ce qui change.
  show(want) {
    if (!this.on) { this.saved = { fog: G.uFog.value, wet: G.uWet.value, rain: G.uRain.value, scorch: G.uScorch.value.w }; this.on = true; } this.want = want; this.margin = { left: 0, right: 0, ...want.margin }; this.free = !!want.free;
    this.decor(want.set ?? 'ink'); if (want.view && this.viewKey !== want.viewKey) { this.viewKey = want.viewKey; Object.assign(this.view, want.view); if (!want.glide) this.at = boundView(this.view, this.free); }
    this.lights(want.lights ?? (want.alone ? GUN_LIGHTS : this.set?.light) ?? DEFAULT_LIGHTS); if (want.kind === 'none') this.only('none'); this[SHOW[want.kind]]?.(want); this.scene.environment = this.app.scene.environment; this.scene.environmentIntensity = 0.5 * this.gain; this.settle();
  }
  // Trois décors restent prêts : passer du quai au garage et revenir ne reconstruit rien.
  decor(id) { const q = this.app.post?.cfg?.level ?? 1, all = this.sets ??= []; if (this.set?.id === id && this.set.quality === q) return; let s = all.find(o => o.id === id && o.quality === q); if (s) all.splice(all.indexOf(s), 1); else { s = this.build(id, q); this.scene.add(s.group); } all.unshift(s); while (all.length > 3) all.pop().dispose(); for (const o of all) o.group.visible = o === s; this.set = s; }
  build(id, q) { return buildSet(id, q); }
  hide() { if (!this.on) return; this.on = false; G.uFog.value = this.saved.fog; G.uWet.value = this.saved.wet; G.uRain.value = this.saved.rain; G.uScorch.value.w = this.saved.scorch; this.swap(this.app.scene, this.app.camera); for (const e of this.pilots) e.holder.visible = false; this.foe?.clear(); this.last = null; this.viewKey = null; this.settle(); }
  only(kind) { for (const e of this.pilots) e.holder.visible = kind === 'pilots'; if (this.mount) this.mount.visible = kind === 'turret'; if (this.genBox) this.genBox.visible = kind === 'gen'; if (kind !== 'foe' && this.last) { this.foe.clear(); this.last = null; } this.kindNow = kind; }
  crew(n) { while (this.pilots.length < n) { const holder = new T.Group(); this.models.add(holder); this.pilots.push({ holder, pilot: new Pilot(holder) }); } }
  // Une tenue se coud en tâche de fond. Tant que la pilote demandée n'est pas cousue, le modèle porte encore l'ancienne : on le cache et on dit qui se prépare, plutôt que de montrer une autre héroïne.
  static fits(e) { return !!e.want && (!heroByName(e.want.hero) || e.pilot.hero === e.want.hero); }
  settle() {
    const late = []; if (this.on && this.kindNow === 'pilots') for (const e of this.pilots) { const ok = Stage.fits(e); e.holder.visible = ok; if (e.want && !ok) late.push(e.want.hero); }
    const say = late.length ? text('stage.wait', { name: late.join(', ') }) : ''; if (say === (this.said ?? '')) { if (say) this.place(); return; } this.said = say;
    if (!this.note) { if (!say || typeof document === 'undefined') return; this.note = document.createElement('div'); this.note.id = 'prep'; this.note.setAttribute('role', 'status'); document.querySelector('#menu').before(this.note); }
    this.note.textContent = say; this.note.hidden = !say; if (say) this.place();
  }
  place() { const s = this.note?.style; if (s) { s.left = `${this.margin.left}px`; s.right = `${this.margin.right}px`; } }
  // Vrai quand toutes les pilotes demandées sont à l'écran. La photo s'en sert avant d'exporter.
  get waiting() { return this.kindNow === 'pilots' && this.pilots.some(e => e.want && !Stage.fits(e)); }
  // list : [{ hero, look, pose, expression, x, z, turn, aim }]
  showPilots({ list }) { this.crew(list.length); this.only('pilots'); this.pilots.forEach((e, i) => { const w = list[i]; e.want = w ?? null; e.holder.visible = !!w; if (!w) return; wear(e.pilot, w.hero, w.look, grave(w.expression) ? { ...this.app.options, level: LEVELS[0] } : this.app.options); e.pilot.pose?.(w.pose ?? null); e.pilot.expression?.(w.expression ?? null); e.holder.position.set(w.x ?? 0, 0, w.z ?? 0); e.holder.rotation.y = Math.PI + (w.turn ?? 0); }); }
  showTurret({ platform, weapon, evolution, paint, livery, secondaries = [], support = null }) {
    if (!this.mount) { this.mount = new T.Group(); this.scene.add(this.mount); this.machine = new Turret(this.mount); } this.only('turret'); this.machine.platform?.(platform, livery); this.machine.weapon(weapon, { evolution, paint }); this.machine.secondaries?.(secondaries); this.machine.support?.(support); if (this.want.alone && !this.sized) this.machine.root.rotation.y = 2.2; this.solo();
  }
  // alone : l'arme seule, sans plateforme, poste ni bouclier devant elle. C'est elle qui tourne, pas l'objectif : aucun meuble ne passe devant.
  solo() {
    const m = this.machine, on = this.kindNow === 'turret' && !!this.want.alone; for (const o of m.root.children) if (o !== m.gun) o.visible = !on; if (this.stand) this.stand.visible = on;
    if (!on) { m.root.rotation.y = 0; m.root.position.set(0, 0, 0); this.sized = null; return; }
    if (!this.stand) { this.stand = new T.Mesh(new T.CylinderGeometry(0.035, 0.05, 1, 20), new T.MeshStandardMaterial({ color: 0x23252b, metalness: 0.7, roughness: 0.42 })); const foot = new T.Mesh(new T.CylinderGeometry(0.28, 0.32, 0.05, 40), this.stand.material); this.foot = foot; foot.receiveShadow = this.stand.castShadow = true; this.mount.add(this.stand); this.stand.add(foot); }
    if (this.sized?.key !== m.key) {
      const turn = m.root.rotation.y; m.root.rotation.y = 0; m.root.position.set(0, 0, 0); m.gun.rotation.set(0, 0, 0); m.root.updateMatrixWorld(true);
      const box = new T.Box3().setFromObject(m.gun, true), c = box.getCenter(new T.Vector3()), v = new T.Vector3(); let r = 0.1; m.gun.traverse(o => { const a = o.isMesh && o.visible && o.geometry.attributes.position; if (a) for (let i = 0; i < a.count; i++) { v.fromBufferAttribute(a, i).applyMatrix4(o.matrixWorld); r = Math.max(r, Math.hypot(v.x - c.x, v.z - c.z)); } }); this.sized = { key: m.key, c, r, h: (box.max.y - box.min.y) / 2 }; m.root.rotation.y = turn; this.framed = null;
    }
    const { c, r, h } = this.sized, y = m.root.rotation.y, q = [this.margin.left, this.margin.right, innerWidth, innerHeight, m.key].join(); m.root.position.set(-(c.x * Math.cos(y) + c.z * Math.sin(y)), PLINTH - c.y, c.x * Math.sin(y) - c.z * Math.cos(y));
    const tall = Math.max(0.2, PLINTH - Math.min(h, 0.12)); this.stand.scale.y = tall; this.stand.position.y = tall / 2; this.foot.scale.y = 1 / tall; this.foot.position.y = -0.5 + 0.025 / tall;
    if (this.framed !== q) { const first = this.framed === null; this.framed = q; Object.assign(this.view, { y: PLINTH, x: 0, yaw: 0.2, pitch: 0.12 }, frameGun(r, h, innerWidth / innerHeight, Math.max(0.2, 1 - (this.margin.left + this.margin.right) / innerWidth))); if (first) this.at = { ...this.view }; }
  }
  showGen({ id }) { this.gens ??= new Generators(this.genBox = new T.Group(), this.app.fx); if (!this.genBox.parent) this.scene.add(this.genBox); this.only('gen'); this.genShown = [{ id, uid: 'stage' + id, slot: 0, x: 0, y: 0, z: 0, hp: 100, max: 100, off: 0, rank: 0 }]; }
  showFoe({ id, state = 'walk', mutation = null }) {
    this.only('foe'); const key = id + state + mutation; if (this.last === key) return; this.foe ??= new Horde(this.scene, this.app.fx, this.app.quality); this.foe.clear(); this.last = key; const boss = id[0] === 'B';
    this.body = { ...SHAPES[id], uid: 'stage', id, name: (boss ? bible.bosses : bible.infected)[id].name, x: 0, y: 0, z: 0, hp: 1, max: boss ? 3000 : bible.infected[id].hp, side: 1, seed: 0.37, heading: 0.35, boss, state, t: 0.8, stage: 0, attack: state === 'attack', crawl: false, slow: 0, stun: 0, spit: 1, marks: {}, tags: [], age: 0, mutation, speed: 1, open: true }; this.foe.gore = false; this.foe.spawn(this.body);
    const h = SHAPES[id].h ?? 2, r = Math.max(SHAPES[id].r ?? 0.3, ...(SHAPES[id].parts ?? []).map(p => Math.abs(p.x) + p.r)); Object.assign(this.view, { yaw: 0.2, pitch: 0.06, y: clamp(h * 0.5, 0.3, 2.4), dist: clamp(Math.max(h * 2.1, r * 5), 2, 7), fov: h > 3.5 || r > 1.6 ? 55 : 34 }); this.at = { ...this.view };
  }
  orbit(dx, dy) { if (this.kindNow === 'turret' && this.want.alone) this.machine.root.rotation.y += dx * 0.006; else this.view.yaw -= dx * 0.006; this.view.pitch += dy * 0.004; this.view = boundView(this.view, this.free); }
  zoom(k) { this.view.dist *= k; this.view = boundView(this.view, this.free); }
  lift(d) { this.view.y += d; this.view = boundView(this.view, this.free); }
  swap(scene, camera) { const { post } = this.app; if (post.view) { post.view(scene, camera); return; } post.camera = camera; for (const p of post.composer?.passes ?? []) if (p.scene && p.camera) { p.scene = scene; p.camera = camera; } }
  frame(dt, t) {
    const { app } = this, a = this.at, v = this.view, k = 1 - Math.exp(-dt * 10); this.time += dt; for (const n in v) a[n] += (v[n] - a[n]) * k; Object.assign(a, boundView(a, this.free));
    this.settle(); if (this.want.spin && !this.held) this.view.yaw += dt * 0.12;
    G.uFog.value = 0; G.uWet.value = 0; G.uRain.value = 0; G.uTime.value = t % 3600; G.uScorch.value.w = 0; if (this.kindNow === 'pilots') for (const e of this.pilots) if (e.holder.visible) e.pilot.update(dt, t, { idle: !e.want.aim, wind: this.want.wind ?? 0.12, firing: false, aimX: 0, aimY: 0 });
    if (this.kindNow === 'turret') { this.machine.update(dt, 0, { x: 0, y: this.want.alone ? 1.62 : 1.3, z: -20 }, false, 0, false, app.game); if (this.want.alone) { if (!this.held) this.machine.root.rotation.y += dt * 0.35; } else if (!this.held) this.view.yaw += dt * 0.12; this.solo(); } if (this.kindNow === 'gen') this.gens.update(this.genShown, dt, t, true); if (this.kindNow === 'foe' && this.body) { this.body.age = t; this.foe.update(dt, t); this.body.x = this.body.z = 0; }
    const c = this.camera, cp = Math.cos(a.pitch); c.position.set(a.x + Math.sin(a.yaw) * cp * a.dist, a.y + Math.sin(a.pitch) * a.dist, Math.cos(a.yaw) * cp * a.dist); c.lookAt(a.x, a.y, 0); c.fov = a.fov; c.aspect = innerWidth / innerHeight;
    // Le sujet reste au centre de la zone libre, à côté des panneaux.
    const w = innerWidth, h = innerHeight, off = (this.margin.right - this.margin.left) / 2, up = (this.margin.bottom ?? 0) / 2; c.setViewOffset(w, h, off, up, w, h); c.updateProjectionMatrix(); c.updateMatrixWorld();
  }
  draw(dt, t) { this.frame(dt, t); unit(this.app.post.ih ?? innerHeight); this.set?.mirror?.render(this.app.renderer, this.scene, this.camera); this.swap(this.scene, this.camera); this.app.post.grade.uniforms.uLens.value = 0; this.app.post.render(dt, t, G.uSunDir.value, 0); this.swap(this.app.scene, this.app.camera); }
  // Export : rend l'image à la taille voulue, sans marge de panneau, et rend le canevas avec le filtre appliqué.
  shoot(w, h, filter) {
    const { app } = this, m = this.margin, r = app.renderer, ratio = r.getPixelRatio(); this.margin = { left: 0, right: 0 }; r.setPixelRatio(1); r.setSize(w, h, false); app.post.resize(w, h); const c = this.camera, real = [innerWidth, innerHeight]; this.frame(0, app.time); c.aspect = w / h; c.clearViewOffset(); c.updateProjectionMatrix();
    this.set?.mirror?.render(r, this.scene, c); this.swap(this.scene, c); app.post.render(0, app.time, G.uSunDir.value, 0); const out = document.createElement('canvas'); out.width = w; out.height = h; const x = out.getContext('2d'); x.filter = filter.css; x.drawImage(r.domElement, 0, 0, w, h); x.filter = 'none'; filter.over?.(x, w, h); this.swap(app.scene, app.camera); r.setPixelRatio(ratio); r.setSize(...real); this.margin = m; app.resize(); return out;
  }
}
export const portrait = (hero, look, more = {}) => ({ kind: 'pilot', list: [{ hero, look, ...more }], view: { yaw: 0.22, pitch: 0.02, dist: FACE.dist, y: FACE.h, fov: 34 } });
