// Calques de rendu : ce que voient l'image, le reflet, les ombres et la sonde. Un objet ordinaire reste sur le calque 0 (image et ombres).
//   REFLET   ce qui se voit dans une flaque : grands volumes, lumières, doublures des infectés. Le miroir ne dessine que lui.
//   OMBRE    doublures qui ne font que porter ombre ; la caméra ne les regarde que pendant le calcul des ombres.
//   SONDE    décor et ciel, pour la photographie de l'environnement.
// Tant que rien n'est classé, LENS garde le calque 0 : le miroir et la sonde voient tout, comme sans streaming.
import * as T from 'three';

export const REFLET = 3, OMBRE = 4, SONDE = 5;
export const LENS = { mirror: 1, probe: 1, tick: 0 };
const S = new T.Vector3();

// Un miroir sur deux par image : chacun est donc refait une image sur deux. Le premier passage est toujours dessiné.
const seen = new WeakMap(); let turn = 0;
export function due(owner, tick = LENS.tick) {
  let e = seen.get(owner); if (!e) seen.set(owner, e = { last: -9, side: turn++ % 2 }); if (LENS.mirror === 1) return true;
  if (tick - e.last > 2 || (tick + e.side) % 2 === 0) { e.last = tick; return true; } return false;
}

// Assez grand, ou assez lumineux, pour compter dans un reflet.
export function reflects(o) {
  if (o.isLight) return true; if (o.isPoints || o.isLine) return false; if (o.isSprite) return true; if (o.userData.mirror !== undefined) return !!o.userData.mirror; if (o.isBatchedMesh) return true;
  const g = o.geometry; if (!g) return false; if (g.isInstancedBufferGeometry) return true; if (!g.boundingSphere) g.computeBoundingSphere(); const s = S.setFromMatrixScale(o.matrixWorld), r = g.boundingSphere.radius * Math.max(s.x, s.y, s.z); if (!(r >= 0)) return true;
  const m = [o.material].flat()[0], bright = m && (m.isMeshBasicMaterial || m.isShaderMaterial || m.blending === T.AdditiveBlending); return r > (bright ? 0.3 : o.isInstancedMesh ? 0.45 : 0.8);
}

// Classe une scène. skip : sous-arbres que d'autres rangent eux-mêmes (horde, héroïne). whole : corps en plusieurs pièces (boss), reflétés en entier. world : racines vues par la sonde.
export function sort(scene, { skip = new Set(), whole = new Set(), world = [] } = {}) {
  const walk = (o, probe, all) => {
    if (skip.has(o)) return; probe ||= world.includes(o); all ||= whole.has(o); const m = o.layers; if (o.isLight) { if (!o.isPointLight && !o.isSpotLight) { m.enable(REFLET); m.enable(SONDE); } }
    else if (m.mask & 1 && (o.isMesh || o.isPoints || o.isLine || o.isSprite)) { const on = all || reflects(o); m.set(0); if (on) { m.enable(REFLET); if (probe) m.enable(SONDE); } }
    for (const c of o.children) walk(c, probe, all);
  }; walk(scene, false, false); LENS.mirror = 1 << REFLET; LENS.probe = 1 << SONDE;
}
export function unsort() { LENS.mirror = LENS.probe = 1; }
