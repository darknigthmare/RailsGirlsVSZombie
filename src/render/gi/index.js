// Lumière globale : lampes en grille, ombres, sondes d'irradiance, sonde de reflets, rebond et reflets écran, volumes.
//
// Pour les autres modules, il n'y a rien à brancher : importer ce fichier suffit, toutes les matières de three.js reçoivent la lumière (voir inject.js).
//   userData.light sur un objet   → une lampe (format dans src/render/lights/grid.js). Les PointLight et SpotLight ordinaires sont prises aussi.
//   material.userData.albedo      → couleur moyenne [r, g, b] d'une matière dessinée par du code, pour ses rebonds.  material.userData.emit → elle éclaire.
//   object.userData.noGI = true   → objet absent de la scène simplifiée (il bouge, ou il est minuscule).
//   gi.add({ x, y, z, color: [r, g, b], range })   → une lampe pour cette image seulement (tir, étincelle).
//   gi.chunk, gi.uniforms         → pour une ShaderMaterial : vec3 giLight(vec3 position, vec3 normale) donne tout l'éclairement local et indirect, en unité de couleur diffuse.
import { BUDGET } from '../stream/limits.js';
import * as T from 'three';
import { G } from '../env.js';
import { U, state, track } from './inject.js';
import { LIGHTS, PROBES, NOISE1, SHADOWS } from './glsl.js';
import { resolve } from './quality.js';
import { LightGrid } from '../lights/grid.js';
import { Shadows } from '../lights/shadows.js';
import { Probes } from './probes.js';
import { Reflection } from './reflection.js';

const V = new T.Vector3(), F = new T.Vector3();
export const gi = {
  uniforms: U, state, track, cfg: resolve(1), grid: null, shadows: null, probes: null, reflection: null, sunE: new T.Color(), sunDir: new T.Vector3(0, 1, 0), ticked: false, sunGain: 1,
  chunk: /* glsl */`
${NOISE1}${LIGHTS}${PROBES}${SHADOWS}uniform vec4 uGiOn;
vec3 giLight(vec3 w,vec3 n){vec3 e=vec3(0.);float k=0.;if(uGiOn.x>0.){k=giProbe(w,n,e)*uGiOn.x;e*=k;}uvec4 ids=giCell(w);for(int i=0;i<16;i++){uint id=giId(ids,i);if(id==0u)break;vec3 d;float l;int s;vec3 c=giLamp(id,w,d,l,s);e+=c*max(dot(n,d)*.8+.2,0.);}return e*.31831;}
`,
  // Niveau et choix du joueur → réglages complets. Chaque Post garde les siens ; update() reprend ceux du Post qui dessine.
  configure: resolve,
  // Prend les réglages d'un Post. Les matières ne sont recompilées qu'entre Basse et les autres niveaux ; sondes, ombres et reflets ne sont refaits que si leur propre réglage a changé.
  use(c, scene) { if (state.mrt !== c.mrt) { state.mrt = c.mrt; scene?.traverse(o => { for (const m of [o.material].flat()) if (m) m.needsUpdate = true; }); } },
  build(renderer, c) {
    const fresh = this.renderer !== renderer, sign = k => JSON.stringify(k.map(n => c[n])), keep = (name, keys) => { const s = sign(keys); if (!fresh && this[`${name}Of`] === s) return true; this[`${name}Of`] = s; this[name]?.dispose(); this[name] = null; return false; };
    this.renderer = renderer; this.cfg = c; this.grid ??= new LightGrid(); keep('shadows', ['cascades', 'locals', 'map', 'pcf', 'block']);
    if (!keep('probes', ['probes', 'rays', 'slices', 'voxel'])) { this.root = null; if (c.probes) this.probes = new Probes(renderer, c); } if (!keep('reflection', ['env']) && c.env) this.reflection = new Reflection(renderer);
  },
  add(l) { this.grid?.extra.push({ x: l.x, y: l.y, z: l.z, r: l.color[0], g: l.color[1], b: l.color[2], range: l.range ?? 12, radius: l.radius ?? 0.15 }); },
  // Point regardé : l'action se passe devant la plateforme.
  focus(app) { const c = app.carrier; if (c) { const y = c.rotation.y; return F.set(c.position.x - Math.sin(y) * 14, c.position.y + 1, c.position.z - Math.cos(y) * 14); } app.camera.getWorldDirection(V); return F.setFromMatrixPosition(app.camera.matrixWorld).addScaledVector(V, 10); },
  // Une fois par image, avant les reflets et le dessin. app : { renderer, scene, camera, post } au moins ; sun, sky, fx, carrier, world et options sont utilisés s'ils existent.
  update(app, dt = 1 / 60) {
    const { renderer, scene, camera } = app, c = app.post?.cfg ?? this.cfg, side = !app.world && !app.sun; this.use(c, scene); this.ticked = true; this.side = side; this.still = app.options?.blur === false; state.frame++; state.gl = renderer.getContext(); U.uGiFrame.value = c.taa ? state.frame % 64 : 0;
    scene.updateMatrixWorld(); camera.updateMatrixWorld(); if (side) { this.aside(renderer, scene, camera, c, dt); return; } if (this.cfg !== c || this.renderer !== renderer) this.build(renderer, c);
    const sun = app.sun ?? this.findSun(scene), focus = this.focus(app), base = app.carrier?.position.y ?? 0, t = app.time ?? state.frame / 60; if (sun && sun !== this.shadows?.sun) { this.shadows?.dispose(); this.shadows = new Shadows(sun, c); }
    if (sun) { sun.getWorldPosition(this.sunDir).sub(sun.target.getWorldPosition(V)).normalize(); this.sunE.copy(sun.color).multiplyScalar(sun.intensity * this.sunGain); U.uGiSoft.value = 0.011 + 0.05 * Math.max(0, 1 - (app.air?.dull ?? 1)) + (app.air?.fog ?? 0) * 0.3; }
    for (const l of [app.fx?.light, app.fx?.boom, ...(app.fx?.lights?.lamps ?? [])]) if (l?.isLight) l.userData.transient = true;
    this.grid.base = base; const list = this.grid.update(scene, focus, t); if (this.shadows) { this.shadows.publish(); if (this.shadows.shadow) { const s = this.shadows.shadow; s.eye = s.view = camera; s.renderer = renderer; s.toSun.copy(this.sunDir); const last = app.stream?.last; s.limit = app.mode === 'fight' || app.mode === 'shop' ? BUDGET[Math.min(BUDGET.length - 1, app.graphics?.tier ?? app.quality ?? 1)] : null; s.rest = last && s.end ? { calls: Math.max(0, last.calls - s.end.calls), triangles: Math.max(0, last.triangles - s.end.triangles) } : null; } this.shadows.pick(list, focus, dt); } this.grid.flush();
    // Une seule mise à jour des ombres par image, faite par l'image principale ; le reflet du sol lit celles de l'image d'avant.
    if (this.shadows?.shadow) { renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = true; }
    if (this.probes) {
      const p = this.probes, root = app.world?.root ?? app.world?.group ?? scene, sky = app.sky; p.sun.dir.value.copy(this.sunDir); this.slow ??= this.sunE.clone(); this.slow.lerp(this.sunE, this.root === root ? Math.min(1, dt * 1.5) : 1); p.sun.color.value.copy(this.slow); p.skyGain.value = scene.environmentIntensity ?? 1; const g = sky?.floor?.material.color; if (g) p.ground.value.copy(g);
      p.show(); if (this.root !== root) { this.root = root; p.ready = false; U.uGiOn.value.x = 0; p.aim(root, focus, base, true); this.reflection && (this.reflection.age = 1e9); } p.update(focus, base); U.uGiOn.value.x = 1;
      // Ciel changé d'un coup (nouvelle partie, atelier) : les sondes suivent tout de suite.
      const h = G.uSH.value[0], key = h.x + h.y + h.z + this.slow.r * 0.5; if (this.skyKey !== undefined && Math.abs(key - this.skyKey) > 0.25 + this.skyKey * 0.35) p.settle(2); this.skyKey = key;
    } else U.uGiOn.value.x = 0;
    this.under(app); U.uGiKeep.value.set(this.probes ? 0.3 : 1, this.probes ? 0.4 : 1, 1 + 0.4 * G.uLook.value.y, sun?.shadow?.intensity ?? 1);
    if (this.reflection) { V.set(focus.x, base + 2.4, focus.z); const skip = [app.carrier, app.precip?.root, ...(app.fx?.hidden ?? []), ...(app.fx?.hot ? [app.fx.hot.mesh] : [])]; this.reflection.update(scene, V, base, dt, { skip, voxels: this.probes?.voxels, every: c.level >= 2 ? 4 : 8, sync: !this.reflection.env && !!app.sky }); }
  },
  // Dessous de la plateforme et pieds de l'héroïne. Les mesures ne sont refaites que quand la carrosserie change.
  under(app) {
    const [a, b, c] = U.uGiUnder.value, hull = app.turret?.hull, body = app.pilot?.root, mark = hull?.children[0]?.uuid; b.w = c.w = 0;
    if (mark && hull.visible) {
      if (this.hullOf !== mark) { this.hullOf = mark; const box = this.hullBox ??= new T.Box3(), one = new T.Box3(), back = hull.matrixWorld.clone().invert(), m = new T.Matrix4(); box.makeEmpty(); hull.traverse(o => { if (!o.isMesh || !o.geometry.attributes.position) return; o.geometry.boundingBox ?? o.geometry.computeBoundingBox(); box.union(one.copy(o.geometry.boundingBox).applyMatrix4(m.multiplyMatrices(back, o.matrixWorld))); }); }
      const x = this.hullBox, e = hull.matrixWorld.elements, s = Math.hypot(e[0], e[2]) || 1; if (!x.isEmpty()) { x.getCenter(V).setY(x.min.y + 0.35).applyMatrix4(hull.matrixWorld); a.set(V.x, V.z, e[0] / s, -e[2] / s); b.set((x.max.x - x.min.x) / 2, (x.max.z - x.min.z) / 2, V.y, 0.85); }
    }
    if (body?.visible) { body.getWorldPosition(V); c.set(V.x, V.y, V.z, 0.7); }
  },
  // Scène à part (essayage, studio photo, Elysium) : ses lampes et l'ombre de sa lampe principale, sans toucher aux sondes ni aux cascades de la partie.
  sides: new WeakMap(),
  aside(renderer, scene, camera, c, dt) {
    this.grid ??= new LightGrid(); let s = this.sides.get(scene); if (!s) { const sun = new T.DirectionalLight(0x000000, 0); sun.name = 'ombre des lampes'; scene.add(sun, sun.target); this.sides.set(scene, s = { sun, shadows: null }); }
    const want = c.locals > 0 && c.map; if (s.of !== want) { s.of = want; s.shadows?.dispose(); s.shadows = want ? new Shadows(s.sun, { ...c, cascades: 0, locals: 1 }) : null; s.sun.castShadow = !!want; }
    U.uGiOn.value.x = 0; U.uGiUnder.value[1].w = U.uGiUnder.value[2].w = 0; U.uGiKeep.value.set(1, 1, 1, 1); U.uGiEnvPos.value.w = 0; this.sunE.setRGB(0, 0, 0); camera.getWorldDirection(V); F.setFromMatrixPosition(camera.matrixWorld).addScaledVector(V, 3); this.grid.base = 0; this.grid.wait = -1; const list = this.grid.update(scene, F, state.frame / 60);
    this.sunDir.set(0, 1, 0); if (list[0]) this.sunDir.set(list[0].x - F.x, list[0].y - F.y, list[0].z - F.z).normalize(); if (s.shadows) { s.shadows.shadow.renderer = renderer; s.shadows.publish(); s.shadows.pick(list, F, dt); } else U.uGiShadows.value.x = U.uGiShadows.value.y = 0; this.grid.flush(); renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = true;
    if (this.reflection) this.reflection.away = true;
  },
  findSun(scene) { let s = null; scene.traverse(o => { if (!s && o.isDirectionalLight && o.castShadow) s = o; }); return s; },
  // Le décor a changé (mur détruit, porte ouverte) : reconstruit la scène simplifiée, par petites tranches.
  rebuild(app) { if (this.probes && this.root) this.probes.aim(this.root, this.focus(app), app.carrier?.position.y ?? 0, false); },
  dispose() { this.probes?.dispose(); this.reflection?.dispose(); this.shadows?.dispose(); this.grid?.dispose(); this.probes = this.reflection = this.shadows = this.grid = null; this.renderer = null; }
};
