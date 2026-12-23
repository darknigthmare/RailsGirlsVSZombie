// Jumelle d'une matière : même programme, mêmes uniformes maison, mais un objet à part. three.js change de programme chaque fois qu'une matière passe d'un maillage simple à un lot réuni ;
// avec une jumelle par sorte d'objet, il n'a plus rien à recalculer. Les réglages que les cartes animent (couleur, lueur, rugosité…) sont recopiés à chaque image.
const twins = new WeakMap(), PLAIN = ['roughness', 'metalness', 'emissiveIntensity', 'envMapIntensity', 'aoMapIntensity', 'opacity', 'visible', 'side', 'shadowSide'], TINT = ['color', 'emissive'], MAPS = ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'emissiveMap', 'envMap', 'alphaMap'];
export const clone = base => { const data = base.userData; base.userData = {}; const m = base.clone(); base.userData = data; m.userData = { ...data }; m.onBeforeCompile = base.onBeforeCompile; m.customProgramCacheKey = base.customProgramCacheKey; return m; };
export function twin(base, kind) {
  let t = twins.get(base); if (!t) { twins.set(base, t = {}); base.addEventListener('dispose', () => { for (const m of Object.values(t)) m.dispose(); twins.delete(base); }); } return t[kind] ??= clone(base);
}
export function follow(base, m) { for (const k of PLAIN) if (m[k] !== base[k]) m[k] = base[k]; for (const k of TINT) if (m[k] && !m[k].equals(base[k])) m[k].copy(base[k]); for (const k of MAPS) if (m[k] !== base[k]) { m[k] = base[k]; m.needsUpdate = true; } }
