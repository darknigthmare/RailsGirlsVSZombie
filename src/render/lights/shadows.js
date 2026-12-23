// Ombres : une seule texture de profondeur pour tout. Les tuiles 0 à 3 suivent la lumière principale, de plus en plus large ; un quart de texture accueille les lampes proches.
// La classe se fait passer pour l'ombre de la lumière principale : three.js dessine chaque tuile comme une face d'ombre ponctuelle, sans passe à nous.
import * as T from 'three';
import { U } from '../gi/inject.js';

const V = new T.Vector3(), W = new T.Vector3(), X = new T.Vector3(), M = new T.Matrix4(), BIAS = new T.Matrix4().set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1);
export const SPLITS = { 1: [40], 3: [9, 26, 85], 4: [7, 18, 46, 130] };

// Sphère qui contient la tranche de vue [near, far] : son rayon ne dépend pas de la rotation, l'ombre ne tremble donc pas quand la caméra tourne.
export function sliceSphere(near, far, tanX, tanY) { const k = tanX * tanX + tanY * tanY, c = Math.min(far, (near + far) * 0.5 * (1 + k)); return { center: c, radius: Math.sqrt((far - c) ** 2 + far * far * k) }; }

// Une ombre de lumière directionnelle ordinaire, dont on remplace la découpe.
function make(cfg) { const s = new T.DirectionalLight().shadow; Object.assign(s, { cfg, focus: new T.Vector3(), eye: null, spots: [] }); setup(s); return s; }
function setup(s) {
  const c = s.cfg, n = c.cascades, tiles = n + (c.locals ? 1 : 0), cols = tiles > 4 ? 3 : tiles > 1 ? 2 : 1, rows = tiles > cols ? 2 : 1; s.mapSize.set(c.map, c.map); s._frameExtents.set(cols, rows); s.tiles = [];
  for (let i = 0; i < n; i++) s.tiles.push(new T.Vector4(i % cols, Math.floor(i / cols), 1, 1)); const q = [n % cols, Math.floor(n / cols)]; for (let i = 0; i < c.locals; i++) s.tiles.push(new T.Vector4(q[0] + (i % 2) * 0.5, q[1] + (i >> 1) * 0.5, 0.5, 0.5));
  s.cams = s.tiles.map((_, i) => (i < n ? new T.OrthographicCamera(-1, 1, 1, -1, 0.5, 200) : new T.PerspectiveCamera(90, 1, 0.12, 26)));
  // Rendu réel de three.js plus texture de profondeur : c'est elle que lisent les matières, sans décodage.
  const w = c.map * cols, h = c.map * rows, depth = new T.DepthTexture(w, h, T.UnsignedIntType); depth.minFilter = depth.magFilter = T.NearestFilter; s.map = new T.WebGLRenderTarget(w, h, { depthTexture: depth, minFilter: T.NearestFilter, magFilter: T.NearestFilter }); s.map.texture.name = 'ombres';
  s.publish = () => { U.tGiShadow.value = depth; s.tiles.forEach((t, i) => (i < n ? U.uGiCsmRect.value[i] : U.uGiSpotRect.value[i - n]).set(t.x / cols, t.y / rows, t.z / cols, t.w / rows)); };
  s.getViewportCount = () => n + s.spots.length; s.getViewport = i => s.tiles[i]; s.updateMatrices = (light, i) => place(s, light, i); s.dispose = () => { s.map?.dispose(); depth.dispose(); s.map = null; };
}
function place(s, light, i) {
  const n = s.cfg.cascades, cam = s.camera = s.cams[i];
  if (i < n) {
    // Tranche de vue, ramenée à une grille de points d'ombre : une surface immobile garde exactement la même ombre.
    const far = SPLITS[n][i], near = i ? SPLITS[n][i - 1] * 0.8 : 0.1, eye = s.eye, q = eye ? sliceSphere(near, far, Math.tan(eye.fov * Math.PI / 360) * eye.aspect, Math.tan(eye.fov * Math.PI / 360)) : { center: far * 0.5, radius: far * 0.7 };
    const r = Math.min(Math.ceil(q.radius * 2) / 2, far), size = s.cfg.map; if (eye) { eye.getWorldDirection(V).multiplyScalar(q.center).add(W.setFromMatrixPosition(eye.matrixWorld)); } else V.copy(s.focus);
    const dir = W.setFromMatrixPosition(light.matrixWorld).sub(X.setFromMatrixPosition(light.target.matrixWorld)).normalize();
    cam.position.set(0, 0, 0); cam.up.set(0, 1, 0); cam.lookAt(-dir.x, -dir.y, -dir.z); cam.updateMatrixWorld(); const inv = M.copy(cam.matrixWorld).invert(), texel = 2 * r / size; V.applyMatrix4(inv); V.x = Math.round(V.x / texel) * texel; V.y = Math.round(V.y / texel) * texel; V.z = Math.round(V.z / 4) * 4; V.applyMatrix4(cam.matrixWorld);
    const back = 60 + r, depth = back + r + 12; cam.position.copy(V).addScaledVector(dir, back); cam.left = cam.bottom = -r; cam.right = cam.top = r; cam.near = 0.5; cam.far = depth; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); U.uGiCsmInfo.value[i].set(texel, depth - 0.5, 2 * r, r);
  } else {
    const e = s.spots[i - n], tan = Math.tan(e.half); cam.fov = e.half * 360 / Math.PI; cam.near = 0.12; cam.far = Math.max(2, e.range); cam.position.set(e.x, e.y, e.z); cam.up.set(0, Math.abs(e.sy) > 0.95 ? 0 : 1, Math.abs(e.sy) > 0.95 ? 1 : 0); cam.lookAt(e.x + e.sx, e.y + e.sy, e.z + e.sz); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); U.uGiSpotInfo.value[i - n].set(cam.near, cam.far, tan, e.radius);
  }
  M.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); s._frustum.setFromProjectionMatrix(M, cam.coordinateSystem, cam.reversedDepth); (i < n ? U.uGiCsm.value[i] : U.uGiSpot.value[i - n]).copy(BIAS).multiply(M);
}

export class Shadows {
  constructor(sun, cfg) { this.sun = sun; this.cfg = cfg; this.old = sun.shadow; if (cfg.cascades || cfg.locals) { this.shadow = make(cfg); sun.shadow = this.shadow; } sun.castShadow = !!this.shadow; this.kept = []; this.wait = 0; this.publish(); }
  // Rend la texture et ses tuiles aux matières, après une scène à part.
  publish() { this.shadow?.publish(); U.uGiShadows.value.set(this.cfg.cascades, U.uGiShadows.value.y, this.cfg.pcf, this.cfg.block); }
  // Choisit les lampes qui portent ombre : les plus fortes près de l'action, avec de l'inertie pour ne pas changer sans raison.
  pick(list, focus, dt) {
    const s = this.shadow; if (!s) return; s.focus.copy(focus); const n = this.cfg.locals; if (!n) { U.uGiShadows.value.y = 0; return; }
    this.wait -= dt; const alive = this.kept.filter(o => list.some(e => e.source === o)); if (this.wait <= 0 || alive.length < this.kept.length) {
      this.wait = 0.6; const score = e => (e.shadow === false ? 0 : (e.r + e.g + e.b) / (6 + (e.x - focus.x) ** 2 + (e.z - focus.z) ** 2) * (alive.includes(e.source) ? 1.4 : 1)); this.kept = list.map(e => [score(e), e.source]).filter(a => a[0] > 0.02).sort((a, b) => b[0] - a[0]).slice(0, n).map(a => a[1]);
    }
    // Une lampe garde sa tuile tant qu'elle est choisie.
    s.spots = this.kept.map(o => list.find(e => e.source === o)).filter(Boolean).map((e, i) => {
      e.slot = i; if (e.cos > -1.5) { e.sx = e.dx; e.sy = e.dy; e.sz = e.dz; e.half = Math.min(1.25, e.angle * 1.12); return e; }
      // Lampe ronde : un cône très ouvert tourné vers le sol et l'action ; hors du cône, pas d'ombre, avec un fondu.
      const x = focus.x - e.x, y = Math.min(-2.5, focus.y - e.y), z = focus.z - e.z, l = Math.hypot(x, z) || 1, k = Math.min(1, 5 / l), v = Math.hypot(x * k, y, z * k); e.sx = x * k / v; e.sy = y / v; e.sz = z * k / v; e.half = 1.12; return e;
    }); U.uGiShadows.value.y = s.spots.length;
  }
  dispose() { this.shadow?.dispose(); this.sun.shadow = this.old; }
}
