// Équipages : tout ce qui bouge par pièces rigides (plateforme, armes, générateurs, engins du décor) tient en un appel par matière dans l'image, et en un seul par tuile d'ombre.
// Les pièces d'origine restent maîtres de leur place et de leur matière : elles sont masquées, leurs matrices sont recopiées à chaque image avec celles de l'image d'avant (flou et anticrénelage justes).
import * as T from 'three';
import { fixed, pixelsPerMeter } from './batch.js';
import { clone, follow } from './twin.js';
import { levelsOf } from './lod.js';
import { OMBRE, REFLET, SONDE } from './layers.js';

const frustum = new T.Frustum(), clip = new T.Matrix4(), ball = new T.Sphere(), eye = new T.Vector3(), IDENTITY = new T.Matrix4();
// Matière sans retouche, ou retouchée par env.js sans toucher aux sommets : elle se dessine aussi bien réunie.
const hookOf = m => { const f = m.onBeforeCompile; return 'giOf' in f ? f.giOf : f === T.Material.prototype.onBeforeCompile ? null : f; };
const safe = m => { const f = hookOf(m); return f ? f === m.userData.hook : !m._giKey; }, glows = m => m.isMeshBasicMaterial && !m.map && !m.alphaMap && !m.alphaTest && !m.vertexColors;
const fits = o => o.isMesh && !o.isInstancedMesh && !o.isSkinnedMesh && !o.isBatchedMesh && !o.userData.keep && !o.userData.solo && !Array.isArray(o.material) && !!o.material && !o.material.transparent && !o.material.isShaderMaterial && !o.material.wireframe && !o.morphTargetInfluences && !o.customDepthMaterial
  && o.geometry?.attributes.position?.isBufferAttribute && !o.geometry.isInstancedBufferGeometry && !o.geometry.morphAttributes.position && o.onBeforeRender === T.Object3D.prototype.onBeforeRender && o.frustumCulled && safe(o.material);
// Une matière réunit ses pièces ; les lueurs unies, elles, se réunissent toutes ensemble : leur couleur voyage avec chaque pièce.
export const keyOf = o => { const m = o.material; return (glows(m) ? `lueur|${m.side}${m.fog}${m.toneMapped}${m.depthWrite}${m.blending}` : m.uuid) + `|${o.receiveShadow}|${o.renderOrder}`; };
// Pièces d'une racine qu'on peut réunir. held : celles qu'on tient déjà (masquées par nous, pas par le décor réuni).
export function members(root, held = new Map()) { const out = []; fixed(root, o => { if ((o.layers.mask || held.has(o)) && fits(o)) out.push(o); }); return out; }

// Un seul jeu de tampons pour toutes les pièces : chaque forme n'y est qu'une fois, suivie de ses niveaux de détail.
export function pack(geometries) {
  const names = new Map(); let nv = 0, ni = 0; const levels = new Map(); for (const g of geometries) { nv += g.attributes.position.count; ni += g.index?.count ?? g.attributes.position.count; const L = levelsOf(g, { rank: 1.6 }); /* après les corps et le décor, qui pèsent plus */ levels.set(g, L); for (const l of L.list) ni += l.index.count; for (const [k, a] of Object.entries(g.attributes)) { const e = names.get(k), t = a.array.constructor; if (!e) names.set(k, { size: a.itemSize, type: t, normalized: a.normalized }); else { e.size = Math.max(e.size, a.itemSize); if (e.type !== t || e.normalized !== a.normalized) { e.type = Float32Array; e.normalized = false; } } } }
  const out = new T.BufferGeometry(), index = new Uint32Array(ni), forms = new Map(); for (const [k, e] of names) out.setAttribute(k, new T.BufferAttribute(new e.type(nv * e.size), e.size, e.normalized)); let v = 0, i = 0;
  for (const g of geometries) {
    const n = g.attributes.position.count; for (const [k, a] of Object.entries(g.attributes)) { const to = out.attributes[k]; if (to.itemSize === a.itemSize && to.array.constructor === a.array.constructor && !a.isInterleavedBufferAttribute) to.array.set(a.array.subarray(0, n * a.itemSize), v * a.itemSize); else for (let q = 0; q < n; q++) for (let c = 0; c < a.itemSize; c++) to.setComponent(v + q, c, a.getComponent(q, c)); }
    const add = (src, count) => { const start = i; if (src) for (let q = 0; q < count; q++) index[i++] = src[q] + v; else for (let q = 0; q < count; q++) index[i++] = v + q; return { start, count }; }, L = levels.get(g), base = add(g.index?.array, g.index?.count ?? n);
    if (!g.boundingSphere) g.computeBoundingSphere(); forms.set(g, { ...base, center: g.boundingSphere.center, r: g.boundingSphere.radius, levels: L.list.map((l, q) => ({ ...add(l.index.array, l.index.count), error: L.errors[q] })), open: L.state === 'calcul', bare: !g.index }); v += n;
  }
  out.setIndex(new T.BufferAttribute(index, 1)); return { geometry: out, forms };
}

class Lot extends T.BatchedMesh {
  constructor(rigs, material, parts) {
    super(1, 3, 3, material); this._matricesTexture.dispose(); this._indirectTexture.dispose(); this.geometry.dispose(); this.geometry = rigs.geometry; this._geometryInitialized = true; this.rigs = rigs; this.parts = parts; this.name = 'équipage réuni'; this.userData.batch = this.userData.noGI = this.userData.keep = true; this.frustumCulled = false; this.matrixAutoUpdate = false; this.boundingSphere = new T.Sphere(); this.raycast = () => {};
    const n = parts.length, side = Math.ceil(Math.sqrt(n)), ids = new Uint32Array(side * side); parts.forEach((p, i) => { ids[i] = p.id * 2; }); this._matricesTexture = rigs.matrices; this._indirectTexture = new T.DataTexture(ids, side, side, T.RedIntegerFormat, T.UnsignedIntType); this._indirectTexture.needsUpdate = true; this._multiDrawStarts = new Int32Array(n); this._multiDrawCounts = new Int32Array(n);
  }
  computeBoundingSphere() {} computeBoundingBox() {}
  // La liste des dessins ne change pas d'ordre : une pièce hors du champ compte zéro triangle, les textures ne sont donc jamais renvoyées pour une question de cadrage.
  select(camera, height, coarse, main) {
    clip.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse); frustum.setFromProjectionMatrix(clip, camera.coordinateSystem, camera.reversedDepth); eye.setFromMatrixPosition(camera.matrixWorld); const { flat, k } = pixelsPerMeter(camera, height), S = this._multiDrawStarts, C = this._multiDrawCounts; let last = 0;
    this.parts.forEach((p, i) => {
      C[i] = 0; if (!p.on) return; ball.center.set(p.x, p.y, p.z); ball.radius = p.r; if (!frustum.intersectsSphere(ball)) return; const px = flat ? k : k / Math.max(0.5, ball.center.distanceTo(eye) - p.r); if (p.r * px < 0.6 * coarse) return;
      const f = p.form; let level = 0; /* pièce nue : ses niveaux ignorent l'usure peinte aux arêtes, ils ne servent qu'aux ombres et aux reflets */ for (let l = main && f.bare ? 0 : f.levels.length; l > 0; l--) if (f.levels[l - 1].error * p.s * px < 0.6 * coarse * (main && l <= p.level ? 1.2 : 1)) { level = l; break; } if (main) p.level = level; const q = level ? f.levels[level - 1] : f; S[i] = q.start * 4; C[i] = q.count; last = i + 1;
    }); this._multiDrawCount = last;
  }
  onBeforeRender(renderer, scene, camera, ...more) { T.Object3D.prototype.onBeforeRender.call(this, renderer, scene, camera, ...more); const main = camera === this.rigs.camera; this.select(camera, 720, main ? 1 : 3, main); }
  onBeforeShadow(renderer, object, camera, shadow) { this.select(shadow, 1024, 1.5, false); }
  dispose() { this._indirectTexture.dispose(); this._matricesTexture = this._indirectTexture = null; this.dispatchEvent({ type: 'dispose' }); return this; }
}

const drop = lots => { for (const l of lots ?? []) { l.material.dispose(); l.customDepthMaterial?.dispose(); l.dispose(); } return null; };
export class Rigs {
  // roots : fonction qui donne les racines à parcourir. reflect : visible dans les flaques ; probe : dans la sonde.
  constructor(scene, camera, roots, { probe = false, min = 2 } = {}) { Object.assign(this, { scene, camera, roots, probe, min }); this.lots = []; this.parts = []; this.held = new Map(); this.sign = ''; this.group = new T.Group(); this.group.name = 'équipages'; this.group.matrixAutoUpdate = false; scene.add(this.group); }
  // Relit la composition ; ne reconstruit que si une pièce est apparue, a disparu ou a changé de matière. À appeler de temps en temps.
  scan() {
    const held = this.held, list = this.roots().filter(Boolean).flatMap(r => members(r, held)), sets = new Map(); for (const o of list) { const k = keyOf(o); if (!sets.has(k)) sets.set(k, []); sets.get(k).push(o); }
    const kept = [...sets.values()].filter(l => l.length >= this.min || l.some(o => o.castShadow || held.get(o)?.cast)), sign = kept.map(l => l.map(o => o.id).join()).join('|'), late = this.parts.some(p => p.form.open && levelsOf(p.o.geometry).state !== 'calcul'); if (sign === this.sign && !late) return false; this.build(kept, sign); return true;
  }
  build(sets, sign) {
    const before = this.held, old = this.lots; this.clear(true); this.sign = sign; if (!sets.length) { drop(old); return; } const all = sets.flat(), { geometry, forms } = pack(new Set(all.map(o => o.geometry))); this.geometry = geometry;
    const texels = all.length * 8, side = Math.max(4, Math.ceil(Math.sqrt(texels) / 4) * 4), data = this.data = new Float32Array(side * side * 4); this.matrices = new T.DataTexture(data, side, side, T.RGBAFormat, T.FloatType); this.matrices.needsUpdate = true; const cs = Math.ceil(Math.sqrt(all.length * 2)), tint = this.tint = new Float32Array(cs * cs * 4).fill(1); this.colors = new T.DataTexture(tint, cs, cs, T.RGBAFormat, T.FloatType); this.colors.needsUpdate = true;
    let id = 0; this.parts = all.map(o => { const was = before.get(o), p = { o, id: id++, form: forms.get(o.geometry), base: o.material, level: 0, on: false, x: 0, y: 0, z: 0, r: 0, s: 1, mask: was ? was.mask : o.layers.mask, fresh: true }; if (was?.m) { data.set(was.m, p.id * 32); data.set(was.m, p.id * 32 + 16); p.fresh = false; } return p; }); const of = this.held = new Map(this.parts.map(p => [p.o, p]));
    for (const l of sets) {
      const parts = l.map(o => of.get(o)), o = l[0], m = o.material, glow = glows(m); if (l.length < this.min) { parts[0].alone = true; continue; } const t = clone(m); t.defines = { ...t.defines, RIG: '' }; const lot = new Lot(this, t, parts); lot.base = m; lot.glow = glow; if (glow) { lot._colorsTexture = this.colors; t.color.setRGB(1, 1, 1); parts.forEach(p => { p.glow = true; }); }
      lot.receiveShadow = o.receiveShadow; lot.renderOrder = o.renderOrder; lot.layers.enable(REFLET); if (this.probe) lot.layers.enable(SONDE); this.group.add(lot); this.lots.push(lot); for (const p of parts) p.o.layers.mask = 0;
    }
    // Doublures d'ombre : la profondeur se moque de la couleur, toutes les matières tiennent dans un appel. Deux au plus, selon les faces portantes.
    const sides = new Map(); for (const p of this.parts) if (p.o.castShadow) { const s = `${p.base.shadowSide}|${p.base.side}`; if (!sides.has(s)) sides.set(s, []); sides.get(s).push(p); }
    for (const parts of sides.values()) { const m = new T.MeshBasicMaterial({ side: parts[0].base.side }); m.shadowSide = parts[0].base.shadowSide; const lot = new Lot(this, m, parts); lot.name = 'ombre des équipages'; lot.castShadow = lot.shade = true; lot.customDepthMaterial = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking }); lot.layers.set(OMBRE); this.group.add(lot); this.lots.push(lot); for (const p of parts) { p.o.castShadow = false; p.cast = true; } } 
    // Branches à remettre à jour avant de copier : l'enfant direct de la racine qui porte la pièce.
    const roots = new Set(this.roots()); this.tops = new Set(this.parts.map(p => { let q = p.o; while (q.parent && !roots.has(q) && !roots.has(q.parent)) q = q.parent; return q; })); this.sync();
    // Les anciennes matières ne partent qu'ensuite : leurs programmes servent aux nouvelles, rien n'est recompilé.
    this.last = drop(this.last); this.last = old;
  }
  // Une fois par image, avant tout rendu : places, visibilité, couleurs. Rend vrai si une pièce a changé de matière.
  sync() {
    if (!this.parts.length) return; const D = this.data; let moved = false, tinted = false, lost = false; for (const r of this.tops) r.updateWorldMatrix(true, true);
    for (const p of this.parts) {
      const { o } = p; let on = true; for (let q = o; q !== this.scene; q = q.parent) if (!q || !q.visible) { on = false; break; } if (o.material !== p.base) { lost = true; on = false; } p.on = on; if (!on) { p.fresh = true; continue; }
      const e = o.matrixWorld.elements, at = p.id * 32; let same = !p.fresh; for (let i = 0; i < 16; i++) { const old = D[at + i]; if (old !== D[at + 16 + i]) { D[at + 16 + i] = old; moved = true; } if (Math.fround(e[i]) !== old) { D[at + i] = e[i]; same = false; moved = true; } } if (p.fresh) { for (let i = 0; i < 16; i++) D[at + 16 + i] = e[i]; p.fresh = false; moved = true; }
      // r nul : pièce reprise d'une composition précédente, sa sphère reste à calculer même si elle n'a pas bougé.
      if (!same || !p.r) { const c = p.form.center; p.s = o.matrixWorld.getMaxScaleOnAxis(); p.r = p.form.r * p.s; p.x = e[0] * c.x + e[4] * c.y + e[8] * c.z + e[12]; p.y = e[1] * c.x + e[5] * c.y + e[9] * c.z + e[13]; p.z = e[2] * c.x + e[6] * c.y + e[10] * c.z + e[14]; }
      if (p.glow) { const c = p.base.color, i = p.id * 8, C = this.tint; if (C[i] !== Math.fround(c.r) || C[i + 1] !== Math.fround(c.g) || C[i + 2] !== Math.fround(c.b)) { C[i] = c.r; C[i + 1] = c.g; C[i + 2] = c.b; tinted = true; } if (!p.base.visible) p.on = false; }
    }
    if (moved) this.matrices.needsUpdate = true; if (tinted) this.colors.needsUpdate = true; for (const l of this.lots) if (!l.shade && !l.glow) follow(l.base, l.material); if (lost) { this.clear(); this.scan(); }
  }
  // Rend les pièces à elles-mêmes. swap : simple reconstruction, les places connues servent encore.
  clear(swap) { for (const p of this.parts) { if (p.o.layers.mask === 0) p.o.layers.mask = p.mask || 1; if (p.cast) p.o.castShadow = true; if (swap && this.data) p.m = this.data.slice(p.id * 32, p.id * 32 + 16); } for (const l of this.lots) l.removeFromParent(); if (!swap) { drop(this.lots); this.last = drop(this.last); } this.geometry?.dispose(); this.matrices?.dispose(); this.colors?.dispose(); this.geometry = this.matrices = this.colors = this.data = null; this.lots = []; if (!swap) { this.parts = []; this.held = new Map(); this.sign = ''; } }
  dispose() { this.clear(); this.group.removeFromParent(); }
}
