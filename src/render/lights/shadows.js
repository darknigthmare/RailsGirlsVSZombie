// Ombres : une seule texture de profondeur pour tout. Les tuiles 0 à 3 suivent la lumière principale, de plus en plus large ; un quart de texture accueille les lampes proches.
// La classe se fait passer pour l'ombre de la lumière principale : three.js dessine chaque tuile comme une face d'ombre ponctuelle, sans passe à nous.
import * as T from 'three';
import { U } from '../gi/inject.js';
import { OMBRE } from '../stream/layers.js';

const V = new T.Vector3(), W = new T.Vector3(), X = new T.Vector3(), X4 = new T.Vector4(), M = new T.Matrix4(), BIAS = new T.Matrix4().set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1);
export const SPLITS = { 1: [40], 3: [9, 26, 85], 4: [7, 18, 46, 130] };

// Sphère qui contient la tranche de vue [near, far] : son rayon ne dépend pas de la rotation, l'ombre ne tremble donc pas quand la caméra tourne.
export function sliceSphere(near, far, tanX, tanY) { const k = tanX * tanX + tanY * tanY, c = Math.min(far, (near + far) * 0.5 * (1 + k)); return { center: c, radius: Math.sqrt((far - c) ** 2 + far * far * k) }; }

// Tuiles à refaire cette image. La première cascade suit chaque image ; les suivantes, larges et lointaines, une sur deux puis une sur quatre, à tour de rôle ; les lampes se partagent une tuile sur trois.
// Une tuile laissée garde sa matrice avec son dessin : l'ombre reste juste, elle a seulement quelques images d'âge. stale : tuiles à refaire tout de suite.
const EVERY = [[1, 0], [2, 0], [4, 1], [4, 3]];
export function dueTiles(cascades, spots, frame, stale = []) { const out = []; for (let i = 0; i < cascades; i++) { const [n, at] = EVERY[i]; if (stale[i] || frame % n === at) out.push(i); } const n = Math.max(3, spots); for (let i = 0; i < spots; i++) if (!cascades || stale[cascades + i] || frame % n === i) out.push(cascades + i); return out; }

// Garde sous le budget de l'image les tuiles qui peuvent attendre : room { calls, triangles } est ce qui reste, cost[i] le prix de la tuile la dernière fois, age[i] son retard en images.
// La première cascade et les tuiles périmées passent toujours. La plus en retard passe d'abord ; après douze images, elle passe quoi qu'il arrive, une par image.
export function fitTiles(due, { cost = [], age = [], room, must = [] }) {
  const out = []; let calls = room.calls, triangles = room.triangles, forced = false; const pay = i => { out.push(i); calls -= cost[i]?.calls ?? 0; triangles -= cost[i]?.triangles ?? 0; };
  for (const i of due) if (i === 0 || must[i]) pay(i);
  for (const i of due.filter(i => i !== 0 && !must[i]).sort((a, b) => (age[b] ?? 0) - (age[a] ?? 0))) { const fits = (cost[i]?.calls ?? 0) <= calls && (cost[i]?.triangles ?? 0) <= triangles; if (fits) pay(i); else if (!forced && (age[i] ?? 0) > 12) { forced = true; pay(i); } }
  return out.sort((a, b) => a - b);
}

// Une ombre de lumière directionnelle ordinaire, dont on remplace la découpe.
function make(cfg) { const s = new T.DirectionalLight().shadow; Object.assign(s, { cfg, focus: new T.Vector3(), toSun: new T.Vector3(0, 1, 0), eye: null, spots: [] });
  // three.js remet needsUpdate à faux quand la texture est finie : la caméra cesse alors de voir les doublures d'ombre.
  delete s.needsUpdate; Object.defineProperty(s, 'needsUpdate', { get: () => false, set: v => { if (!v && s.busy) { s.busy = false; tally(s, -1); const n = s.renderer?.info.render; s.end = n ? { calls: n.calls, triangles: n.triangles } : null; s.view?.layers.disable(OMBRE); s.onTile?.(-1, false); } } }); setup(s); return s; }
function setup(s) {
  const c = s.cfg, n = c.cascades, tiles = n + (c.locals ? 1 : 0), cols = tiles > 4 ? 3 : tiles > 1 ? 2 : 1, rows = tiles > cols ? 2 : 1; s.mapSize.set(c.map, c.map); s._frameExtents.set(cols, rows); s.tiles = [];
  for (let i = 0; i < n; i++) s.tiles.push(new T.Vector4(i % cols, Math.floor(i / cols), 1, 1)); const q = [n % cols, Math.floor(n / cols)]; for (let i = 0; i < c.locals; i++) s.tiles.push(new T.Vector4(q[0] + (i % 2) * 0.5, q[1] + (i >> 1) * 0.5, 0.5, 0.5));
  s.cams = s.tiles.map((_, i) => (i < n ? new T.OrthographicCamera(-1, 1, 1, -1, 0.5, 200) : new T.PerspectiveCamera(90, 1, 0.12, 26)));
  // Rendu réel de three.js plus texture de profondeur : c'est elle que lisent les matières, sans décodage.
  const w = c.map * cols, h = c.map * rows, depth = new T.DepthTexture(w, h, T.UnsignedIntType); depth.minFilter = depth.magFilter = T.NearestFilter; s.map = new T.WebGLRenderTarget(w, h, { depthTexture: depth, minFilter: T.NearestFilter, magFilter: T.NearestFilter }); s.map.texture.name = 'ombres';
  s.publish = () => { U.tGiShadow.value = depth; s.tiles.forEach((t, i) => (i < n ? U.uGiCsmRect.value[i] : U.uGiSpotRect.value[i - n]).set(t.x / cols, t.y / rows, t.z / cols, t.w / rows)); };
  // three.js vide toute la texture avant de dessiner : une découpe vide l'en empêche, et chaque tuile n'efface qu'elle-même.
  s.map.scissorTest = true; s.map.scissor.set(0, 0, 0, 0); s.frame = 0; s.kept = s.tiles.map(() => null); s.due = []; s.busy = false;
  s.cost = []; s.done = s.tiles.map(() => 0); s.open = -1;
  s.getViewportCount = () => { /* l'astre avance sans cesse : ses ombres ne le suivent que par pas d'un quart de degré, sinon leurs bords fourmillent */ if (!(s.held?.dot(s.toSun) > 0.99999)) s.held = s.toSun.clone(); const must = stale(s), f = s.frame++, want = new Set(dueTiles(n, s.spots.length, f, must)); for (const i of s.late ?? []) if (i < n + s.spots.length) want.add(i);
    s.due = [...want].sort((a, b) => a - b); const info = s.renderer?.info.render; if (s.limit && s.rest && info) { const all = s.due; s.due = fitTiles(all, { cost: s.cost, age: s.done.map(d => f - d), must, room: { calls: s.limit.calls * 0.95 - s.rest.calls - info.calls, triangles: s.limit.triangles - s.rest.triangles - info.triangles } }); s.late = all.filter(i => !s.due.includes(i)); } for (const i of s.due) s.done[i] = f; s.view?.layers.enable(OMBRE); s.busy = true; return s.due.length; }; s.getViewport = i => s.tiles[s.due[i] ?? i];
  s.updateMatrices = (light, i) => { const k = s.due[i] ?? i, t = s.tiles[k], r = s.renderer; tally(s, k); if (r) { r.state.setScissorTest(true); r.state.scissor(X4.copy(t).multiplyScalar(c.map)); r.clear(); r.state.setScissorTest(false); } place(s, light, k); s.kept[k] = mark(s, k); s.onTile?.(k, k < n); };
  s.dispose = () => { s.map?.dispose(); depth.dispose(); s.map = null; };
}
// Prix de chaque tuile, relevé quand la suivante commence.
function tally(s, next) { const n = s.renderer?.info.render; if (n && s.open >= 0) s.cost[s.open] = { calls: n.calls - s.from.calls, triangles: n.triangles - s.from.triangles }; s.open = next; if (n) s.from = { calls: n.calls, triangles: n.triangles }; }
// Ce qui oblige à refaire une tuile sans attendre : jamais dessinée, caméra qui a sauté, lumière qui a tourné, lampe remplacée.
function centre(s, i, out) { const n = s.cfg.cascades, eye = s.eye; if (!eye) return out.copy(s.focus); const far = SPLITS[n][i], near = i ? SPLITS[n][i - 1] * 0.8 : 0.1, tan = Math.tan(eye.fov * Math.PI / 360); return out.set(0, 0, -1).transformDirection(eye.matrixWorld).multiplyScalar(sliceSphere(near, far, tan * eye.aspect, tan).center).add(X.setFromMatrixPosition(eye.matrixWorld)); }
const mark = (s, i) => (i < s.cfg.cascades ? { at: centre(s, i, new T.Vector3()), sun: (s.held ?? s.toSun).clone() } : { source: s.spots[i - s.cfg.cascades]?.source });
// L'astre avance d'un quart de degré à la fois : chaque cascade le suit à son tour, sinon toutes se refont dans la même image et le nombre de triangles bondit. Au-delà d'un degré et demi, on n'attend plus.
const TURN = Math.cos(1.5 * Math.PI / 180);
const stale = s => s.kept.map((k, i) => { const n = s.cfg.cascades; if (!k) return true; if (i >= n) return k.source !== s.spots[i - n]?.source; return k.sun.dot(s.held) < TURN || centre(s, i, V).distanceTo(k.at) > SPLITS[n][i] * 0.12; });
function place(s, light, i) {
  const n = s.cfg.cascades, cam = s.camera = s.cams[i];
  if (i < n) {
    // Tranche de vue, ramenée à une grille de points d'ombre : une surface immobile garde exactement la même ombre.
    const far = SPLITS[n][i], near = i ? SPLITS[n][i - 1] * 0.8 : 0.1, eye = s.eye, q = eye ? sliceSphere(near, far, Math.tan(eye.fov * Math.PI / 360) * eye.aspect, Math.tan(eye.fov * Math.PI / 360)) : { center: far * 0.5, radius: far * 0.7 };
    const r = Math.min(Math.ceil(q.radius * 2) / 2, far), size = s.cfg.map; if (eye) { eye.getWorldDirection(V).multiplyScalar(q.center).add(W.setFromMatrixPosition(eye.matrixWorld)); } else V.copy(s.focus);
    const dir = s.held ? W.copy(s.held) : W.setFromMatrixPosition(light.matrixWorld).sub(X.setFromMatrixPosition(light.target.matrixWorld)).normalize();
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
