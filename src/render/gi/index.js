// Lumière globale : lampes en grille, ombres, sondes d'irradiance, sonde de reflets, rebond et reflets écran, volumes.
//
// Pour les autres modules, il n'y a rien à brancher : importer ce fichier suffit, toutes les matières de three.js reçoivent la lumière (voir inject.js).
//   userData.light sur un objet   → une lampe (format dans src/render/lights/grid.js). Les PointLight et SpotLight ordinaires sont prises aussi.
//   material.userData.albedo      → couleur moyenne [r, g, b] d'une matière dessinée par du code, pour ses rebonds.  material.userData.emit → elle éclaire.
//   object.userData.noGI = true   → objet absent de la scène simplifiée (il bouge, ou il est minuscule).
//   gi.add({ x, y, z, color: [r, g, b], range })   → une lampe pour cette image seulement (tir, étincelle).
//   gi.chunk, gi.uniforms         → pour une ShaderMaterial : vec3 giLight(vec3 position, vec3 normale) donne tout l'éclairement local et indirect, en unité de couleur diffuse.
import * as T from 'three';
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
#define GI_PCF 4
#define GI_BLOCK 0
${NOISE1}${LIGHTS}${PROBES}${SHADOWS}uniform vec4 uGiOn;
vec3 giLight(vec3 w,vec3 n){vec3 e=vec3(0.);float k=0.;if(uGiOn.x>0.){k=giProbe(w,n,e)*uGiOn.x;e*=k;}uvec4 ids=giCell(w);for(int i=0;i<16;i++){uint id=giId(ids,i);if(id==0u)break;vec3 d;float l;int s;vec3 c=giLamp(id,w,d,l,s);e+=c*max(dot(n,d)*.8+.2,0.);}return e*.31831;}
`,
  // À appeler avant la première compilation, puis à chaque changement de qualité. Renvoie true si les matières doivent être recompilées.
  configure(level, graphics) { const c = resolve(level, graphics), key = [c.mrt, c.pcf, c.block].join(), changed = this.key !== undefined && this.key !== key; this.key = key; this.cfg = c; state.mrt = c.mrt; state.pcf = c.pcf; state.block = c.block; if (changed) state.version++; this.dirty = true; return changed; },
  // Reconstruit ce qui dépend du niveau.
  build(renderer) {
    this.dirty = false; this.probes?.dispose(); this.reflection?.dispose(); this.shadows?.dispose(); this.probes = this.reflection = this.shadows = null; this.root = null; this.renderer = renderer; this.grid ??= new LightGrid(); const c = this.cfg;
    if (c.probes) this.probes = new Probes(renderer, c); if (c.env) this.reflection = new Reflection(renderer, c.env);
  },
  add(l) { this.grid?.extra.push({ x: l.x, y: l.y, z: l.z, r: l.color[0], g: l.color[1], b: l.color[2], range: l.range ?? 12, radius: l.radius ?? 0.15 }); },
  // Point regardé : l'action se passe devant la plateforme.
  focus(app) { const c = app.carrier; if (c) { const y = c.rotation.y; return F.set(c.position.x - Math.sin(y) * 14, c.position.y + 1, c.position.z - Math.cos(y) * 14); } app.camera.getWorldDirection(V); return F.setFromMatrixPosition(app.camera.matrixWorld).addScaledVector(V, 10); },
  // Une fois par image, avant les reflets et le dessin. app : { renderer, scene, camera } au moins ; sun, sky, fx, carrier, world et fill sont utilisés s'ils existent.
  update(app, dt = 1 / 60) {
    const { renderer, scene, camera } = app, c = this.cfg; if (this.dirty || this.renderer !== renderer) this.build(renderer); this.ticked = true; state.frame++; state.gl = renderer.getContext(); U.uGiFrame.value = c.taa ? state.frame % 64 : 0; scene.updateMatrixWorld(); camera.updateMatrixWorld();
    const sun = app.sun ?? this.findSun(scene), focus = this.focus(app), base = app.carrier?.position.y ?? 0, t = app.time ?? state.frame / 60; if (sun && sun !== this.shadows?.sun) { this.shadows?.dispose(); this.shadows = new Shadows(sun, c); }
    if (sun) { sun.getWorldPosition(this.sunDir).sub(sun.target.getWorldPosition(V)).normalize(); this.sunE.copy(sun.color).multiplyScalar(sun.intensity * this.sunGain); U.uGiSoft.value = 0.011 + 0.05 * Math.max(0, 1 - (app.air?.dull ?? 1)) + (app.air?.fog ?? 0) * 0.3; }
    for (const l of [app.fx?.light, app.fx?.boom]) if (l) l.userData.transient = true;
    this.grid.base = base; const list = this.grid.update(scene, focus, t); if (this.shadows) { if (this.shadows.shadow) this.shadows.shadow.eye = camera; this.shadows.pick(list, focus, dt); } this.grid.flush();
    // Une seule mise à jour des ombres par image, partagée par le reflet du sol et l'image principale.
    if (this.shadows?.shadow) { renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = true; }
    if (this.probes) {
      const p = this.probes, root = app.world?.root ?? app.world?.group ?? scene, sky = app.sky; p.sun.dir.value.copy(this.sunDir); this.slow ??= this.sunE.clone(); this.slow.lerp(this.sunE, this.root === root ? Math.min(1, dt * 1.5) : 1); p.sun.color.value.copy(this.slow); p.sky.value = sky?.target?.texture ?? null; p.skyGain.value = scene.environmentIntensity ?? 1; const g = sky?.floor?.material.color; if (g) p.ground.value.copy(g);
      if (this.root !== root) { this.root = root; p.ready = false; U.uGiOn.value.x = 0; p.aim(root, focus, base, true); this.reflection && (this.reflection.age = 1e9); } p.update(focus, base); U.uGiOn.value.x = 1;
      // Ciel changé d'un coup (nouvelle partie, atelier) : les sondes suivent tout de suite.
      const h = sky?.uniforms?.uHorizon?.value, key = h ? h.x + h.y + h.z + this.slow.r * 0.5 : this.slow.r; if (this.skyKey !== undefined && Math.abs(key - this.skyKey) > 0.25 + this.skyKey * 0.35) p.settle(2); this.skyKey = key;
    } else U.uGiOn.value.x = 0;
    U.uGiKeep.value.set(this.probes ? 0.3 : 1, this.probes ? 0.4 : 1, 1, 0);
    if (this.reflection) { V.set(focus.x, base + 2.4, focus.z); const skip = [app.carrier, app.precip?.root, ...(app.fx?.hidden ?? []), ...(app.fx?.hot ? [app.fx.hot.mesh] : [])]; this.reflection.update(scene, V, base, dt, { skip, voxels: this.probes?.voxels, every: c.level >= 2 ? 4 : 8, sync: !this.reflection.env && !!app.sky }); }
  },
  findSun(scene) { let s = null; scene.traverse(o => { if (!s && o.isDirectionalLight && o.castShadow) s = o; }); return s; },
  // Le décor a changé (mur détruit, porte ouverte) : reconstruit la scène simplifiée, par petites tranches.
  rebuild(app) { if (this.probes && this.root) this.probes.aim(this.root, this.focus(app), app.carrier?.position.y ?? 0, false); },
  dispose() { this.probes?.dispose(); this.reflection?.dispose(); this.shadows?.dispose(); this.grid?.dispose(); this.probes = this.reflection = this.shadows = this.grid = null; this.renderer = null; this.dirty = true; }
};
