// Chaîne d'image. La scène est dessinée une seule fois, dans plusieurs tampons (couleur, normale, vitesse, profondeur) ; tout le reste se calcule à partir d'eux.
// new Post(renderer, scene, camera, qualité 0 à 3, options.graphics) ; render(dt, t, direction du soleil, force des rayons) ; resize(w, h) ; focus : portrait ; grade.uniforms : étalonnage.
import * as T from 'three';
import { gi } from './gi/index.js';
import { U, state } from './gi/inject.js';
import { G } from './env.js';
import { draw, rt, counter } from './gi/pass.js';
import { Screen } from './gi/screen.js';
import { Volume } from './gi/volume.js';
import { raysPass, composePass, taaPass, exposurePass, blurPass, dofPass, downPass, upPass, gradePass } from './gi/image.js';

const halton = (i, b) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; }, near = { minFilter: T.NearestFilter, magFilter: T.NearestFilter };

export class Post {
  constructor(renderer, scene, camera, quality, graphics) {
    this.renderer = renderer; this.scene = scene; this.camera = camera; this.focus = null; this.hidden = []; this.frame = 0; this.jitter = new T.Vector2(); this.vp = new T.Matrix4(); this.old = new T.Matrix4(); this.grade = gradePass();
    this.setQuality(quality, graphics);
  }
  // Choix du joueur ou de la qualité adaptative, à chaud : paliers 0 à 3 du menu. Rien n'est reconstruit si le résultat est le même.
  choose(g) { if (JSON.stringify(gi.configure(g.tier, g)) !== JSON.stringify(this.cfg)) this.setQuality(g.tier, g); }
  setGraphics(g) { this.choose(g); }
  // Change de niveau en cours de partie : reconstruit les tampons et, si besoin, recompile les matières.
  setQuality(quality, graphics) {
    this.free(); const c = this.cfg = gi.configure(quality, graphics), r = this.renderer; this.scale = c.scale * (this.wish ?? 1); gi.use(c, this.scene);
    this.rays = c.godrays ? raysPass(c.godrays) : null; this.compose = c.mrt ? composePass() : null; this.taa = c.taa ? taaPass() : null; this.meter = c.exposure ? exposurePass() : null; this.blur = c.motionBlur ? blurPass(c.motionBlur) : null; this.dof = c.dof ? dofPass() : null; this.down = c.bloom ? downPass() : null; this.up = c.bloom ? upPass() : null;
    this.screen = c.mrt ? new Screen(r, c) : null; this.volume = c.volume ? new Volume(r, c, G) : null; if (this.meter) this.light = [0, 1].map(() => rt(1, 1, near)); this.lit = false;
    const u = this.grade.uniforms; u.uEdge.value = c.edge ? 1 : 0; u.uSharp.value = c.sharpen; u.uGrain.value = c.grain; u.uVignette.value = c.vignette; u.uAuto.value = c.exposure ? 1 : 0; u.uTone.value = c.tone === 'aces' ? 1 : 0; G.uLook.value.set(...c.look); G.uCausK.value.z = c.caustics; this.down?.uniforms.uGlow.value.set(...c.glow); const s = r.getDrawingBufferSize(new T.Vector2()); this.resize(s.x, s.y);
  }
  // Résolution adaptative, définition interne finale de 0,5 à 1 (palier du niveau × réduction, calculés par stream) : change la taille du rendu interne, pas celle de l'image. Sans effet quand la mise à l'échelle temporelle est coupée.
  setScale(v) { this.wish = v / this.cfg.scale; if (!this.cfg.taa) return false; v = Math.round(Math.max(0.5, Math.min(1, v)) * 100) / 100; if (v !== this.scale) { this.scale = v; this.resize(this.w, this.h); } return true; }
  // Autre scène, autre caméra (portrait, studio photo) avec la même chaîne.
  view(scene, camera) { this.scene = scene; this.camera = camera; }
  // Coupe franche : l'image d'avant ne sert plus.
  cut() { this.fresh = true; if (this.screen) this.screen.fresh = true; if (this.volume) this.volume.fresh = true; }
  resize(w, h) {
    this.w = w; this.h = h; const c = this.cfg, iw = this.iw = Math.max(16, Math.round(w * this.scale)), ih = this.ih = Math.max(16, Math.round(h * this.scale)); this.drop();
    const depth = new T.DepthTexture(iw, ih, T.UnsignedIntType), t = this.target = new T.WebGLRenderTarget(iw, ih, { type: T.HalfFloatType, samples: c.msaa, count: c.mrt ? 3 : 1, depthTexture: depth }); if (c.mrt) { Object.assign(t.textures[1], near, { type: T.UnsignedByteType }); Object.assign(t.textures[2], near, { type: T.HalfFloatType, format: T.RGFormat }); }
    this.half = c.godrays ? rt(iw / 2, ih / 2) : null; this.mixed = c.mrt ? rt(iw, ih) : null; this.past = c.taa ? [0, 1].map(() => rt(w, h)) : null; this.extra = c.motionBlur || c.dof ? [0, 1].map(() => rt(w, h)) : null; this.chain = []; for (let i = 0, a = w / 2, b = h / 2; i < c.bloom && b > 4; i++, a /= 2, b /= 2) this.chain.push([rt(a, b), rt(a, b)]);
    this.screen?.resize(iw, ih); this.volume?.resize(iw, ih); const u = this.grade.uniforms; u.uAspect.value = w / h; u.uTexel.value.set(1 / w, 1 / h); if (this.dof) this.dof.uniforms.uAspect.value = w / h; U.uGiView.value.set(iw, ih, 0, 0); this.cut();
  }

  render(dt, t, sunDir, rays = 0) {
    const { renderer: r, scene, camera, cfg: c, target } = this, tex = target.texture, g = this.grade.uniforms; if (this.drawn !== scene) { this.drawn = scene; this.cut(); } if (!gi.ticked) gi.update({ renderer: r, scene, camera, post: this }, dt); gi.ticked = false; const fog = this.volume && !gi.side; counter.passes = 0; this.frame++; r.shadowMap.enabled = c.cascades > 0; if (c.cascades && r.shadowMap.type !== T.PCFShadowMap) r.shadowMap.type = T.PCFShadowMap;
    // Décalage inférieur au point, différent à chaque image : c'est lui qui fabrique le détail de l'anticrénelage.
    camera.updateMatrixWorld(); const e = camera.projectionMatrix.elements, e8 = e[8], e9 = e[9], P = this.vp.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse), n = Math.round(8 / (this.scale * this.scale)), k = this.frame % n + 1, J = this.jitter; camera.userData.flat = (camera.userData.flat ?? new T.Matrix4()).copy(camera.projectionMatrix); if (this.fresh) this.old.copy(P);
    // Une coupe de caméra se voit à la distance parcourue : on repart d'une image neuve plutôt que de traîner l'ancienne.
    const at = (this.spot ??= new T.Vector3()), now = new T.Vector3().setFromMatrixPosition(camera.matrixWorld), look = camera.getWorldDirection(new T.Vector3()); if (!this.fresh && (at.distanceTo(now) > 2.5 || (this.dir ??= look.clone()).dot(look) < 0.8)) { this.cut(); this.old.copy(P); } at.copy(now); (this.dir ??= new T.Vector3()).copy(look);
    if (c.taa) { J.set((halton(k, 2) - 0.5) / this.iw, (halton(k, 3) - 0.5) / this.ih); e[8] -= J.x * 2; e[9] -= J.y * 2; camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert(); } else J.set(0, 0);
    U.uGiView.value.set(this.iw, this.ih, J.x, J.y); U.uGiPrev.value.copy(this.old); U.uGiInv.value.multiplyMatrices(camera.matrixWorld, camera.projectionMatrixInverse); U.uGiReproj.value.multiplyMatrices(this.old, U.uGiInv.value); const on = U.uGiOn.value, ok = this.screen?.ready && !this.fresh; on.y = ok && c.ssgi ? 1 : 0; on.z = ok && c.ssr ? 1 : 0; on.w = ok && c.contact ? 1 : 0;
    // La brume est éclairée par la grille : la lueur unique de la version simple s'efface.
    G.uAirCut.value.set(fog ? 0.9 : 0.5, 14, 0.25); if (fog) G.uGlowCol.value.setRGB(0, 0, 0); const focus = this.dof && this.focus?.amount > 0.01 ? this.focus : null; target.resolveDepthBuffer = c.mrt || !!focus;
    const auto = r.autoClear; r.autoClear = true; state.main = c.mrt; r.setRenderTarget(target); r.render(scene, camera); state.main = false; r.autoClear = auto; on.y = on.z = on.w = 0; this.calls = r.info.render.calls;
    e[8] = e8; e[9] = e9; camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert(); this.old.copy(P);
    let image = tex; const depth = target.depthTexture, [, g0, g1] = target.textures; if (this.screen) this.screen.render({ color: tex, depth, g0, g1 }, camera, gi.sunDir);
    // Rayons venus du ciel, seulement si l'astre est près du cadre.
    let shine = 0; if (this.rays) { const p = new T.Vector3().copy(sunDir).multiplyScalar(200).add(now).project(camera); shine = p.z < 1 ? rays * Math.max(0, 1 - Math.max(0, Math.hypot(p.x, p.y) - 1) * 0.75) * (fog ? 0.85 : 1) : 0; if (shine > 0.001) { this.rays.uniforms.uSun.value.set(p.x * 0.5 + 0.5, p.y * 0.5 + 0.5); this.rays.uniforms.uGiFrame.value = U.uGiFrame.value; this.rays.uniforms.tColor.value = tex; draw(r, this.rays, this.half); } }
    if (fog) this.volume.render(depth, camera, gi.sunE, rays);
    if (this.compose) { const u = this.compose.uniforms; u.tColor.value = tex; u.tBeam.value = fog ? this.volume.beam.texture : null; u.tRays.value = this.half?.texture ?? null; u.tDepth.value = depth; u.uClip.value.set(camera.near, camera.far); u.uBeam.value = fog ? 1 : 0; u.uRays.value = shine; draw(r, this.compose, this.mixed); image = this.mixed.texture; shine = 0; }
    if (this.meter) { const u = this.meter.uniforms; u.tHalf.value = this.screen.half[0].texture; u.tPast.value = this.light[0].texture; u.uStep.value = this.lit ? 1 - Math.exp(-dt / 1.6) : 1; u.uGiFrame.value = state.frame % 64; draw(r, this.meter, this.light[1]); this.light.reverse(); this.lit = true; g.tExposure.value = this.light[0].texture; }
    if (this.taa) { const u = this.taa.uniforms; u.tColor.value = image; u.tPast.value = this.past[0].texture; u.tG1.value = g1; u.tDepth.value = depth; u.uJit.value.copy(J); this.age = this.fresh ? 0 : Math.min(60, this.age + 1); u.uKeep.value = Math.min(0.91, this.age / (this.age + 1)); /* moyenne vraie sur les premières images : l'escalier disparaît plus vite */ draw(r, this.taa, this.past[1]); this.past.reverse(); image = this.past[0].texture; }
    if (this.blur && !this.fresh && !gi.still) { const u = this.blur.uniforms; u.tColor.value = image; u.tG1.value = g1; u.uAmt.value = 0.45 * Math.min(1.5, (1 / 60) / Math.max(dt, 1 / 240)); u.uGiFrame.value = U.uGiFrame.value; draw(r, this.blur, this.extra[0]); image = this.extra[0].texture; }
    if (focus) { const u = this.dof.uniforms; u.tColor.value = image; u.tDepth.value = depth; u.uClip.value.set(camera.near, camera.far); u.uAt.value = focus.at; u.uAmt.value = focus.amount; draw(r, this.dof, this.extra[1]); image = this.extra[1].texture; }
    if (this.down) {
      const n = this.chain.length, d = this.down.uniforms, u = this.up.uniforms; let from = image; for (let i = 0; i < n; i++) { d.tColor.value = from; d.uFirst.value = i ? 0 : 1; draw(r, this.down, this.chain[i][0]); from = this.chain[i][0].texture; }
      for (let i = n - 2; i >= 0; i--) { u.tColor.value = i === n - 2 ? this.chain[i + 1][0].texture : this.chain[i + 1][1].texture; u.tBase.value = this.chain[i][0].texture; u.uMix.value = 0.85; draw(r, this.up, this.chain[i][1]); } g.tBloom.value = this.chain[0][n > 1 ? 1 : 0].texture;
    }
    g.uBloom.value = this.down ? 0.55 * c.bloomPower : 0; g.tColor.value = image; g.tRays.value = this.half?.texture ?? null; g.uRays.value = shine; g.uTime.value = t % 1000; draw(r, this.grade, null); r.shadowMap.autoUpdate = true; this.fresh = false; this.passes = counter.passes;
  }
  drop() { for (const o of [this.target, this.target?.depthTexture, this.half, this.mixed, ...(this.past ?? []), ...(this.extra ?? []), ...(this.chain ?? []).flat()]) o?.dispose(); }
  free() { this.drop(); this.target = this.half = this.mixed = this.past = this.extra = this.chain = null; this.screen?.dispose(); this.volume?.dispose(); for (const o of this.light ?? []) o.dispose(); for (const k of ['rays', 'compose', 'taa', 'meter', 'blur', 'dof', 'down', 'up']) this[k]?.dispose(); }
  dispose() { this.free(); this.grade.dispose(); }
}
