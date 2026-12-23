// Instanciation automatique : des objets séparés qui partagent la même forme et la même matière deviennent un seul appel de dessin.
// Les originaux restent maîtres de leur place : ils sont masqués, et leurs matrices sont recopiées dès qu'elles bougent. Rien à changer dans la carte qui les anime.
import * as T from 'three';
import { fits, fixed } from './batch.js';
import { twin, follow } from './twin.js';

// Visible, et toujours rattaché à la racine.
const shown = (o, root) => { for (; o && o !== root; o = o.parent) if (!o.visible) return false; return !!o; };

// Deux géométries de même recette (BoxGeometry de mêmes cotes…) comptent comme une seule, même si elles ont été créées séparément.
const formOf = g => (g.parameters && g.type !== 'ExtrudeGeometry' && g.type !== 'TubeGeometry' && g.type !== 'ShapeGeometry' && g.type !== 'BufferGeometry' && !g.userData.edited ? `${g.type}${JSON.stringify(g.parameters)}:${g.attributes.position.count}` : g.uuid);
// Groupes d'au moins min objets semblables. Pur : testé sans rendu.
export function repeats(root, min = 4) { const sets = new Map(); fixed(root, o => { if (!fits(o) || !o.layers.mask) return; const k = `${formOf(o.geometry)}|${o.material.uuid}|${o.castShadow}${o.receiveShadow}|${o.renderOrder}`; if (!sets.has(k)) sets.set(k, []); sets.get(k).push(o); }); return [...sets.values()].filter(l => l.length >= min); }

const inv = new T.Matrix4(), rel = new T.Matrix4(), NONE = new T.Matrix4().makeScale(0, 0, 0);
export class LiveInstances {
  constructor(root) { this.root = root; this.sets = []; }
  // À appeler une fois la réunion des maillages fixes terminée : elle passe d'abord.
  scan() { for (const list of repeats(this.root)) { const o = list[0], m = new T.InstancedMesh(o.geometry, twin(o.material, 'série'), list.length), base = o.material; m.castShadow = o.castShadow; m.receiveShadow = o.receiveShadow; m.renderOrder = o.renderOrder; m.name = 'répétitions réunies'; m.userData.noGI = m.userData.keep = true; m.instanceMatrix.setUsage(T.DynamicDrawUsage); this.root.add(m); for (const q of list) q.layers.mask = 0; this.sets.push({ list, m, base, old: list.map(() => new Float32Array(16)) }); } }
  sync() {
    if (!this.sets.length) return; inv.copy(this.root.matrixWorld).invert();
    for (const s of this.sets) {
      follow(s.base, s.m.material); let moved = false; for (let i = 0; i < s.list.length; i++) { const o = s.list[i]; let on = shown(o, this.root); if (on && o.material !== s.base) { o.layers.mask = 1; on = false; } const e = on ? o.matrixWorld.elements : NONE.elements, q = s.old[i]; let same = true; for (let k = 0; k < 16; k++) if (Math.abs(q[k] - e[k]) > 1e-6) { same = false; break; } if (same) continue; q.set(e); s.m.setMatrixAt(i, on ? rel.multiplyMatrices(inv, o.matrixWorld) : NONE); moved = true; }
      if (moved) { s.m.instanceMatrix.needsUpdate = true; s.m.computeBoundingSphere(); }
    }
  }
  dispose() { for (const s of this.sets) { for (const o of s.list) o.layers.mask = 1; s.m.removeFromParent(); s.m.dispose(); } this.sets = []; }
}
