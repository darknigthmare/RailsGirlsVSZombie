// Étagère : un cache borné en octets pour ce qui coûte cher à fabriquer (corps, tenues, boss, armes, textures cuites). S'utilise comme une Map.
//
//   const models = shelf('infectés', { bytes: 96e6 });
//   models.get(clé) ; models.set(clé, valeur) ; models.has(clé)          // comme une Map : lire remet la clé en tête
//   const v = models.take(clé, () => fabriquer()) ; models.give(clé)     // compte les utilisateurs : une valeur prise n'est jamais jetée
//   keepOnly(clés) au changement de partie : tout le reste, s'il ne sert plus, est libéré tout de suite.
//
// La libération parcourt la valeur (géométries, matières, textures, objets 3D) ; free(valeur) la remplace si besoin.
import { geometryBytes, textureBytes } from './geometry.js';

// Tout ce qui, dans une valeur, occupe la carte graphique. Une ressource marquée userData.shared appartient à plusieurs : on n'y touche pas.
export function assets(v, out = new Set(), depth = 0, seen = new Set()) {
  if (!v || typeof v !== 'object' || seen.has(v) || depth > 6) return out; seen.add(v);
  if (v.isBufferGeometry || v.isTexture || v.isMaterial || v.isRenderTarget) { if (!v.userData?.shared) out.add(v); if (v.isMaterial) { for (const k in v) if (v[k]?.isTexture) assets(v[k], out, depth, seen); for (const u of Object.values(v.uniforms ?? {})) if (u?.value?.isTexture) assets(u.value, out, depth, seen); } return out; }
  if (v.isObject3D) { v.traverse(o => { assets(o.geometry, out, depth, seen); for (const m of [o.material].flat()) assets(m, out, depth, seen); if (o.skeleton?.boneTexture) out.add(o.skeleton.boneTexture); }); return out; }
  if (ArrayBuffer.isView(v)) return out; for (const x of v instanceof Map || v instanceof Set ? v.values() : Array.isArray(v) ? v : Object.values(v)) assets(x, out, depth + 1, seen); return out;
}
export const bytesOf = v => { let n = 0; for (const a of assets(v)) n += a.isBufferGeometry ? geometryBytes(a) : a.isTexture ? textureBytes(a) : a.isRenderTarget ? a.width * a.height * 8 : 2048; return n; };

// Portée : tout ce qu'un décor, un bloc ou un écran a créé, rendu d'un seul geste. Une ressource tenue par plusieurs portées ne part qu'avec la dernière.
//   const s = new Scope(); s.tree(groupe) ou s.own(texture) ; s.close()
const held = new Map();
export class Scope {
  constructor() { this.mine = new Set(); this.closed = false; }
  // Une ressource arrivée après la fermeture (Worker en retard) est rendue tout de suite, sauf si quelqu'un d'autre la tient.
  own(r) { if (!r?.dispose || r.userData?.shared || this.mine.has(r)) return r; if (this.closed) { if (!held.has(r)) r.dispose(); return r; } this.mine.add(r); held.set(r, (held.get(r) ?? 0) + 1); return r; }
  // materials : false laisse les matières et leurs textures à la carte.
  tree(root, materials = true) { root.traverse(o => { if (o.geometry) this.own(o.geometry); if (o.isInstancedMesh || o.isBatchedMesh) this.own(o); if (o.skeleton) this.own(o.skeleton); for (const m of [o.material].flat()) if (m && (materials || m.userData.own)) for (const a of assets(m)) this.own(a); }); return root; }
  close() { if (this.closed) return; this.closed = true; for (const r of this.mine) { const n = held.get(r) - 1; if (n > 0) held.set(r, n); else { held.delete(r); r.dispose(); } } this.mine.clear(); }
}

const all = new Map();
export class Shelf {
  constructor(name, { bytes = 64e6, free = v => { for (const a of assets(v)) a.dispose(); } } = {}) { Object.assign(this, { name, limit: bytes, free }); this.items = new Map(); this.used = 0; this.tick = 0; this.hits = 0; this.misses = 0; this.dropped = 0; }
  get size() { return this.items.size; }
  has(k) { return this.items.has(k); }
  keys() { return this.items.keys(); }
  *values() { for (const i of this.items.values()) yield i.v; }
  peek(k) { return this.items.get(k)?.v; }
  get(k) { const i = this.items.get(k); if (!i) { this.misses++; return undefined; } this.hits++; i.at = ++this.tick; return i.v; }
  set(k, v, bytes = null) { const old = this.items.get(k); if (old && old.v !== v) this.delete(k, true); const i = { v, bytes: 0, at: ++this.tick, users: old?.users ?? 0, fixed: bytes }; this.items.set(k, i); this.weigh(k); this.trim(k); return this; }
  // À rappeler quand une valeur grossit après coup (niveaux de détail ajoutés).
  weigh(k) { const i = this.items.get(k); if (!i) return; this.used -= i.bytes; i.bytes = i.fixed ?? bytesOf(i.v); this.used += i.bytes; }
  take(k, make) { if (!this.items.has(k)) this.set(k, make()); const i = this.items.get(k); i.users++; i.at = ++this.tick; return i.v; }
  give(k) { const i = this.items.get(k); if (i && i.users > 0) i.users--; this.trim(); }
  // Prises temporaires faites par le jeu lui-même : (clé) → vrai si l'objet est visible ou en réserve proche.
  busy = () => false;
  trim(except) { if (this.used <= this.limit) return; for (const [k, i] of [...this.items].sort((a, b) => a[1].at - b[1].at)) { if (this.used <= this.limit) break; if (k !== except && !i.users && !this.busy(k)) this.delete(k); } }
  delete(k, force = false) { const i = this.items.get(k); if (!i || (!force && i.users)) return false; this.items.delete(k); this.used -= i.bytes; this.dropped++; this.free(i.v, k); return true; }
  keepOnly(keys) { const want = keys instanceof Set ? keys : new Set(keys); let n = 0; for (const [k, i] of [...this.items]) if (!want.has(k) && !i.users && !this.busy(k) && this.delete(k)) n++; return n; }
  clear() { for (const k of [...this.items.keys()]) this.delete(k, true); }
}
export function shelf(name, opts) { let s = all.get(name); if (!s) all.set(name, s = new Shelf(name, opts)); return s; }
export const shelves = () => [...all.values()].map(s => ({ name: s.name, count: s.size, bytes: s.used, limit: s.limit, hits: s.hits, misses: s.misses, dropped: s.dropped }));
// Budget total réparti selon le niveau graphique (en octets).
export function shareBudget(tier) { const k = [0.4, 0.7, 1, 1.6][tier] ?? 1; for (const s of all.values()) { s.base ??= s.limit; s.limit = s.base * k; s.trim(); } }
