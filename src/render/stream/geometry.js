// Passage entre les tableaux bruts des Workers et three.js, et mesures de mémoire.
import * as T from 'three';
export { plain } from '../workers/jobs.js';

export const attribute = ({ array, size, normalized }) => new T.BufferAttribute(array, size, normalized);
export const indexOf = (array, count) => new T.BufferAttribute(count <= 65535 && array.BYTES_PER_ELEMENT > 2 ? Uint16Array.from(array) : array, 1);
export function toGeometry({ attributes, index, groups }) { const g = new T.BufferGeometry(); let n = 0; for (const [k, a] of Object.entries(attributes)) { g.setAttribute(k, attribute(a)); n = a.array.length / a.size; } if (index) g.setIndex(indexOf(index, n)); for (const q of groups ?? []) g.addGroup(q.start, q.count, q.materialIndex); return g; }
// Même maillage vu par un autre index : les tampons de sommets restent communs, un niveau de plus ne coûte que ses triangles.
export function sibling(g, index) { const s = new T.BufferGeometry(); for (const [k, a] of Object.entries(g.attributes)) s.setAttribute(k, a); s.setIndex(indexOf(index, g.attributes.position.count)); s.boundingSphere = g.boundingSphere; s.boundingBox = g.boundingBox; return s; }

const seen = new Set();
const FORMAT = { [T.HalfFloatType]: 2, [T.FloatType]: 4, [T.UnsignedByteType]: 1, [T.UnsignedInt248Type]: 4, [T.UnsignedIntType]: 4 }, CHANNELS = { [T.RedFormat]: 1, [T.RGFormat]: 2, [T.DepthFormat]: 1, [T.DepthStencilFormat]: 1 };
export const geometryBytes = g => { let n = g.index?.array.byteLength ?? 0; for (const a of Object.values(g.attributes)) n += (a.data?.array ?? a.array).byteLength; return n; };
export function textureBytes(t) { const i = t.image ?? {}, w = i.width ?? i.videoWidth ?? 0, h = i.height ?? i.videoHeight ?? 0, n = w * h * (i.depth ?? 1) * (CHANNELS[t.format] ?? 4) * (FORMAT[t.type] ?? 1) * (t.isCubeTexture ? 6 : 1); return n * (t.generateMipmaps && !t.isRenderTargetTexture ? 1.333 : 1); }
// Mémoire estimée d'une scène, en octets. Chaque tampon partagé n'est compté qu'une fois. Les cibles de rendu s'ajoutent par targets.
export function measure(root, targets = []) {
  seen.clear(); const out = { geometry: 0, texture: 0, target: 0, geometries: 0, textures: 0, materials: 0 }, once = o => o && !seen.has(o) && seen.add(o);
  const texture = t => { if (t?.isTexture && once(t)) { if (t.isRenderTargetTexture) return; out.texture += textureBytes(t); out.textures++; } };
  root.traverse(o => {
    const g = o.geometry; if (g && once(g)) { out.geometries++; for (const a of [...Object.values(g.attributes), g.index]) if (once(a?.data ?? a)) out.geometry += (a.data ?? a).array?.byteLength ?? 0; } if (o.instanceMatrix && once(o.instanceMatrix)) out.geometry += o.instanceMatrix.array.byteLength;
    if (o.skeleton?.boneTexture) texture(o.skeleton.boneTexture); for (const m of [o.material].flat()) if (once(m)) { out.materials++; for (const k in m) if (m[k]?.isTexture) texture(m[k]); for (const u of Object.values(m.uniforms ?? {})) for (const v of [u?.value].flat()) texture(v); }
  });
  for (const t of targets) if (once(t)) { const px = t.width * t.height * (t.depth ?? 1), ms = Math.max(1, t.samples), list = t.textures ?? [t.texture]; for (const x of list) out.target += px * (CHANNELS[x.format] ?? 4) * (FORMAT[x.type] ?? 1) * (ms > 1 ? ms + 1 : 1); if (t.depthBuffer) out.target += px * 4 * ms; }
  out.total = out.geometry + out.texture + out.target; return out;
}
