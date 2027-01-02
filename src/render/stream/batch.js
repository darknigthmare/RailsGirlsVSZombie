// Décor en un appel de dessin par matière, élagué morceau par morceau. Les maillages fixes d'une carte sont soudés, rangés par cellules, puis réunis par matière ;
// à chaque passe (image, ombres, reflet) on ne dessine que les plages visibles, au niveau de détail utile. Rien à changer dans les cartes.
//
// L'objet d'origine reste en place, simplement masqué (layers) : si la carte le cache, le déplace ou change sa matière, le décor suit.
import * as T from 'three';
import { attribute, sibling } from './geometry.js';
import { twin, follow } from './twin.js';
import { OMBRE } from './layers.js';

const frustum = new T.Frustum(), clip = new T.Matrix4(), ball = new T.Sphere(), eye = new T.Vector3(), SMALL = 0.35, IDENTITY = new T.Matrix4();
// Pixels couverts par un mètre à la distance d. Une caméra orthographique (ombres) a une échelle fixe.
export function pixelsPerMeter(camera, height) { return camera.isOrthographicCamera ? { flat: true, k: height * camera.zoom / (camera.top - camera.bottom) } : { flat: false, k: height * camera.projectionMatrix.elements[5] / 2 }; }

export class StaticBatch extends T.BatchedMesh {
  constructor(material, geometry, parts, used = geometry.index.count) {
    // Toutes les plages lisent la même matrice, l'identité : les deux textures sont remplies une fois pour toutes.
    super(parts.length, 3, 3, material); this._matricesTexture.image.data.set(IDENTITY.elements); this._matricesTexture.needsUpdate = this._indirectTexture.needsUpdate = true; this.geometry.dispose(); this.geometry = geometry; this._geometryInitialized = true; this.parts = parts; this.name = 'décor réuni'; this.userData.batch = this.userData.noGI = true; this.shown = 0; this.matrixAutoUpdate = false; this.height = 720; this.bias = 1; this.used = used; this.grow(parts.length);
    const b = new T.Box3(); for (const p of parts) b.expandByPoint(eye.set(p.x - p.r, p.y - p.r, p.z - p.r)).expandByPoint(eye.set(p.x + p.r, p.y + p.r, p.z + p.r)); this.boundingBox = b; this.boundingSphere = b.getBoundingSphere(new T.Sphere()); this.raycast = () => {};
  }
  grow(n) { this._multiDrawStarts = new Int32Array(n); this._multiDrawCounts = new Int32Array(n); }
  computeBoundingSphere() {} computeBoundingBox() {}
  // Choisit les plages à dessiner pour cette caméra. main : passe principale, la seule à profiter de l'occlusion et du niveau retenu d'une image à l'autre.
  select(camera, main, height, coarse = 1) {
    clip.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse).multiply(this.matrixWorld); frustum.setFromProjectionMatrix(clip, camera.coordinateSystem, camera.reversedDepth); eye.setFromMatrixPosition(camera.matrixWorld).sub(ball.center.setFromMatrixPosition(this.matrixWorld));
    const { flat, k } = pixelsPerMeter(camera, height), size = this.geometry.index.array.BYTES_PER_ELEMENT, S = this._multiDrawStarts, C = this._multiDrawCounts; let n = 0, tris = 0, end = -1;
    for (const p of this.parts) {
      if (p.off || (main && p.hidden)) continue; ball.center.set(p.x, p.y, p.z); ball.radius = p.r; if (!frustum.intersectsSphere(ball)) continue;
      const d = flat ? 1 : Math.max(0.5, Math.hypot(p.x - eye.x, p.y - eye.y, p.z - eye.z) - p.r), px = k / d; if (p.r * px < SMALL * coarse) continue;
      // Le niveau le plus grossier dont l'écart reste sous une fraction de pixel. Hystérésis : on ne remonte que si l'écart se voit vraiment.
      let level = 0; if (p.levels) { const cur = main ? p.level ?? 0 : 0; for (let i = p.levels.length; i > 0; i--) if (p.levels[i - 1].error * px < 0.8 * coarse * this.bias * (i <= cur ? 1.2 : 1)) { level = i; break; } if (main) p.level = level; }
      const q = level ? p.levels[level - 1] : p, start = q.start, count = q.count; if (!count) continue; tris += count;
      if (start === end) C[n - 1] += count; else { S[n] = start * size; C[n++] = count; } end = start + count; // les plages voisines se fondent
    }
    this._multiDrawCount = n; if (main) this.shown = tris / 3; this.tris = tris / 3;
  }
  // L'appel au prototype laisse passer les modules (lumière) qui s'y accrochent.
  onBeforeRender(renderer, scene, camera, ...more) { T.Object3D.prototype.onBeforeRender.call(this, renderer, scene, camera, ...more); this.select(camera, camera === this.eyeCamera, this.height, camera === this.eyeCamera ? 1 : 3); }
  onBeforeShadow(renderer, object, camera, shadow) { this.select(shadow, false, 1024, 1.5); }
  // Ajoute des niveaux calculés après coup, dans la place réservée en fin d'index : seule cette plage est renvoyée à la carte graphique.
  addLevels(lists) {
    const ix = this.geometry.index, first = this.used; lists.forEach((l, i) => { const keep = []; for (const q of l) { if (this.used + q.index.length > ix.array.length) break; ix.array.set(q.index, this.used); keep.push({ start: this.used, count: q.index.length, error: q.error }); this.used += q.index.length; } if (keep.length) this.parts[i].levels = keep; });
    if (this.used > first) { ix.addUpdateRange(first, this.used - first); ix.needsUpdate = true; }
  }
  dispose() { this.geometry.dispose(); this._matricesTexture?.dispose(); this._indirectTexture?.dispose(); this.dispatchEvent({ type: 'dispose' }); return this; }
}

// Ombre du décor réuni : une seule forme, sans couleur ni relief, pour toutes les matières. Chaque plage suit celle dont elle est la doublure (cachée, déplacée) sans rien recopier.
const plainCaster = b => b.castShadow && !b.material.alphaTest && !b.material.alphaMap && !b.material.alphaToCoverage;
export function shadeOf(batches) {
  const sides = new Map(), out = []; for (const b of batches) if (plainCaster(b)) { const k = `${b.material.shadowSide}|${b.material.side}`; if (!sides.has(k)) sides.set(k, []); sides.get(k).push(b); }
  for (const list of sides.values()) {
    if (list.length < 2) continue; let nv = 0, ni = 0; for (const b of list) { nv += b.geometry.attributes.position.count; ni += b.used; } const place = new Float32Array(nv * 3), index = new Uint32Array(ni), parts = []; let v = 0, i = 0;
    for (const b of list) { const from = i, src = b.geometry.index.array; place.set(b.geometry.attributes.position.array.subarray(0, b.geometry.attributes.position.count * 3), v * 3); for (let k = 0; k < b.used; k++) index[i++] = src[k] + v; for (const p of b.parts) parts.push(Object.assign(Object.create(p), { start: p.start + from, levels: p.levels?.map(l => ({ ...l, start: l.start + from })) })); v += b.geometry.attributes.position.count; }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(place, 3)); g.setIndex(new T.BufferAttribute(index, 1)); const m = new T.MeshBasicMaterial({ side: list[0].material.side }); m.shadowSide = list[0].material.shadowSide;
    const s = new StaticBatch(m, g, parts, ni); s.name = 'ombre du décor'; s.castShadow = true; s.receiveShadow = false; s.userData.keep = true; s.layers.set(OMBRE); s.customDepthMaterial = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking }); for (const b of list) b.castShadow = false; out.push(s);
  } return out;
}

const rel = new T.Matrix4(), inv = new T.Matrix4();
export const fits = o => o.isMesh && !o.isInstancedMesh && !o.isSkinnedMesh && !o.isBatchedMesh && !o.userData.keep && o.visible && !Array.isArray(o.material) && !!o.material && !o.material.transparent && o.material.visible && !o.morphTargetInfluences && o.geometry?.attributes.position?.isBufferAttribute
  && !o.geometry.isInstancedBufferGeometry && !o.material.isShaderMaterial && !o.customDepthMaterial && o.onBeforeRender === T.Object3D.prototype.onBeforeRender && !o.children.length && o.geometry.attributes.position.count >= 3 && o.frustumCulled;
const layout = o => Object.entries(o.geometry.attributes).map(([k, a]) => k + a.itemSize + a.array.constructor.name + !!a.normalized).sort().join() + '|' + o.material.uuid + '|' + o.castShadow + o.receiveShadow + '|' + o.renderOrder;

// Parcourt un décor sans entrer dans les blocs que ChunkStream pose et retire lui-même.
export function fixed(o, f) { if (o.userData.streamed) return; f(o); for (const c of o.children) fixed(c, f); }

export class Scenery {
  // root : groupe racine d'une carte. Les objets déjà à leur place (sans décalage par rapport à la racine) sont réunis ; les autres restent tels quels.
  constructor(root, pool, { cell = 12, camera, detail = true } = {}) { this.root = root; this.pool = pool; this.cell = cell; this.camera = camera; this.detail = detail; this.batches = []; this.shades = []; this.links = []; this.gone = false; this.state = 'attente'; }
  async build(report) {
    this.root.updateWorldMatrix(true, true); inv.copy(this.root.matrixWorld).invert(); const sets = new Map(); this.state = 'découpe';
    // Un état caché (décor intact, fissuré, détruit) est pris aussi : il s'affichera d'un coup, sans construction.
    fixed(this.root, o => { if (!fits(o)) return; rel.multiplyMatrices(inv, o.matrixWorld); if (rel.elements.some((v, i) => Math.abs(v - IDENTITY.elements[i]) > 1e-6)) return; const k = layout(o); if (!sets.has(k)) sets.set(k, []); sets.get(k).push(o); });
    let done = 0; const jobs = [...sets.values()].filter(l => l.length > 1 || l[0].geometry.attributes.position.count > 900);
    await Promise.all(jobs.map(async list => { await this.unite(list); report?.(++done / jobs.length); })); this.state = this.gone ? 'fermé' : 'prêt'; return this;
  }
  async unite(list) {
    // Bout à bout, puis soudure et rangement dans un Worker. offsets : quel maillage d'origine possède quel triangle.
    const names = Object.keys(list[0].geometry.attributes), cuts = await Promise.all(list.map(o => { const g = o.geometry, attributes = {}; for (const n of names) { const a = g.attributes[n]; attributes[n] = { array: a.array, size: a.itemSize, normalized: a.normalized }; } return this.pool.run('cut', { attributes, index: g.index?.array ?? null, cell: this.cell }); }));
    if (this.gone) return; let nv = 0, ni = 0; for (const c of cuts) { nv += c.attributes.position.array.length / 3; ni += c.index.length; }
    const attributes = {}, room = Math.ceil(ni * (this.detail ? 1.76 : 1)), index = nv > 65535 ? new Uint32Array(room) : new Uint16Array(room), parts = [], own = []; for (const n of names) { const a = cuts[0].attributes[n]; attributes[n] = { array: new a.array.constructor(nv * a.size), size: a.size, normalized: a.normalized }; }
    let v0 = 0, i0 = 0; cuts.forEach((c, k) => { for (const n of names) attributes[n].array.set(c.attributes[n].array, v0 * attributes[n].size); for (let i = 0; i < c.index.length; i++) index[i0 + i] = c.index[i] + v0; const first = parts.length; for (const p of c.parts) parts.push({ ...p, start: p.start + i0 }); own.push([first, parts.length, i0, c.index.length]); v0 += c.attributes.position.array.length / 3; i0 += c.index.length; });
    const g = new T.BufferGeometry(); for (const n of names) g.setAttribute(n, attribute(attributes[n])); g.setIndex(new T.BufferAttribute(index, 1));
    const o = list[0], b = new StaticBatch(twin(o.material, 'lot'), g, parts, ni); b.base = o.material; b.castShadow = o.castShadow; b.receiveShadow = o.receiveShadow; b.renderOrder = o.renderOrder; b.eyeCamera = this.camera; this.root.add(b); b.updateMatrixWorld(true); this.batches.push(b);
    list.forEach((m, k) => { const [a, z, start, count] = own[k], old = m.geometry; m.geometry = sibling(g, index.slice(start, start + count)); old.dispose(); this.links.push({ m, b, a, z, mask: m.layers.mask, on: null, material: m.material }); m.layers.mask = 0; }); this.sync();
  }
  // Niveaux de détail, calculés après l'affichage : par lots, pour ne pas bloquer un Worker longtemps.
  async refine(report) {
    if (!this.detail) return; const work = []; for (const b of this.batches) { const big = b.parts.map((p, i) => [p, i]).filter(([p]) => p.count > 540).map(([, i]) => i); for (let i = 0; i < big.length; i += 6) work.push([b, big.slice(i, i + 6)]); }
    const found = new Map(); let done = 0; await Promise.all(work.map(async ([b, ids]) => {
      if (this.gone) return; const ix = b.geometry.index.array, { attributes: A } = b.geometry, map = new Map(), back = []; let n = 0; for (const i of ids) n += b.parts[i].count; const index = new Uint32Array(n), parts = []; let at = 0;
      for (const i of ids) { const p = b.parts[i]; parts.push({ start: at, count: p.count }); for (let k = 0; k < p.count; k++) { const v = ix[p.start + k]; let q = map.get(v); if (q === undefined) { map.set(v, q = back.length); back.push(v); } index[at++] = q; } }
      const attributes = {}; for (const k of ['position', 'normal', 'color']) if (A[k]) { const s = A[k].itemSize, a = new Float32Array(back.length * s), src = A[k].array; back.forEach((v, q) => { for (let c = 0; c < s; c++) a[q * s + c] = src[v * s + c]; }); attributes[k] = { array: a, size: s }; }
      const lists = await this.pool.run('partLevels', { attributes, index, parts, steps: [{ ratio: 0.5, error: 0.02 }, { ratio: 0.2, error: 0.08 }, { ratio: 0.06, error: 0.3 }] }, { rank: 1.5, move: [index.buffer, ...Object.values(attributes).map(a => a.array.buffer)] });
      if (this.gone) return; if (!found.has(b)) found.set(b, []); lists.forEach((l, k) => { found.get(b)[ids[k]] = l.map(q => ({ index: q.index.map(v => back[v]), error: q.error })); }); report?.(++done / work.length);
    })); if (this.gone) return; this.ready = [...found].map(([b, l]) => [b, b.parts.map((_, i) => l[i] ?? [])]); this.fine = true;
  }
  // À appeler une fois par image, avant le rendu : suit la visibilité, la place et la matière des objets d'origine.
  sync() {
    if (this.ready?.length) { const [b, l] = this.ready.pop(); b.addLevels(l); } else if (this.fine) { this.fine = false; this.shades = shadeOf(this.batches); for (const s of this.shades) { this.root.add(s); s.updateMatrixWorld(true); } } // un lot par image : le renvoi des tampons ne fait pas d'à-coup
    for (const b of this.batches) follow(b.base, b.material); inv.copy(this.root.matrixWorld).invert(); const owners = new Map();
    for (const l of this.links) {
      if (l.free) continue; const { m } = l, o = m.parent; let on = !!o && m.visible;
      if (on) { if (!owners.has(o)) owners.set(o, this.watch(o)); const w = owners.get(o); on = w > 0; if (w < 0 || m.material !== l.material || m.position.lengthSq() > 1e-10 || Math.abs(m.quaternion.w) < 0.9999999 || m.scale.x !== 1) { this.release(l); continue; } }
      if (on !== l.on) this.toggle(l, on);
    }
  }
  // 1 : visible et à sa place ; 0 : caché ; -1 : déplacé, l'objet d'origine reprend la main.
  watch(o) { let p = o; for (; p && p !== this.root; p = p.parent) if (!p.visible) return 0; if (!p) return 0; if (o === this.root) return 1; o.updateWorldMatrix(true, false); rel.multiplyMatrices(inv, o.matrixWorld); for (let i = 0; i < 16; i++) if (Math.abs(rel.elements[i] - IDENTITY.elements[i]) > 1e-5) return -1; return 1; }
  toggle(l, on) { l.on = on; for (let i = l.a; i < l.z; i++) l.b.parts[i].off = !on; }
  release(l) { l.free = true; l.m.layers.mask = l.mask; this.toggle(l, false); }
  each(f) { for (const b of this.batches) for (const p of b.parts) f(p, b); }
  // Les originaux reprennent la main : quitter le streaming en cours de partie ne vide pas la rue.
  dispose() { this.gone = true; for (const l of this.links) l.m.layers.mask = l.mask; for (const b of this.batches) { b.removeFromParent(); b.dispose(); } for (const s of this.shades) { s.removeFromParent(); s.material.dispose(); s.customDepthMaterial.dispose(); s.dispose(); } this.shades = []; this.batches = []; this.links = []; this.ready = null; }
}
