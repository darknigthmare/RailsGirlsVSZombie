// Ombre de contact des corps qui bougent : une tache douce sous les pieds de chaque infecté, qui le pose au sol même en Basse, sans tampon ni passe. Un seul appel d'affichage.
//   new Contact(scene) ; update(foes, floor(x, z), force) ; dispose(). Les plus proches de la plateforme passent d'abord.
import * as T from 'three';

export const BLOBS = 64;
const M = new T.Matrix4(), Q = new T.Quaternion(), P = new T.Vector3(), S = new T.Vector3();
// Taille et force d'une tache : large et pâle quand le corps décolle, serrée et sombre quand il touche.
export function blob(foe, floor = 0) { const r = foe.r ?? 0.4, up = Math.max(0, (foe.y ?? 0) - floor); return up > 2.2 || foe.hidden ? null : { size: r * (2.1 + up * 0.9), k: Math.max(0, 1 - up / 2.2) ** 1.5 }; }

export class Contact {
  constructor(scene) {
    const g = new T.PlaneGeometry(2, 2).rotateX(-Math.PI / 2); this.k = new T.InstancedBufferAttribute(new Float32Array(BLOBS), 1); this.k.setUsage(T.DynamicDrawUsage); g.setAttribute('aK', this.k);
    this.force = { value: 0 }; const m = new T.ShaderMaterial({
      transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4, uniforms: { uForce: this.force },
      vertexShader: 'attribute float aK;varying vec2 vP;varying float vK;void main(){vP=position.xz;vec4 w=modelMatrix*instanceMatrix*vec4(position,1.);vK=aK*smoothstep(46.,26.,distance(w.xyz,cameraPosition));gl_Position=projectionMatrix*viewMatrix*w;}',
      fragmentShader: 'uniform float uForce;varying vec2 vP;varying float vK;void main(){float d=dot(vP,vP);if(d>1.)discard;float a=1.-d;gl_FragColor=vec4(0.,0.,0.,a*a*vK*uForce);}'
    });
    this.mesh = new T.InstancedMesh(g, m, BLOBS); this.mesh.name = 'ombres de contact'; this.mesh.frustumCulled = false; this.mesh.renderOrder = -2; this.mesh.count = 0; this.mesh.userData.noGI = true; scene.add(this.mesh);
  }
  update(foes, floor, force) {
    const m = this.mesh; this.force.value = force; let n = 0; if (force > 0.01) for (const f of foes) { if (n >= BLOBS) break; if (f.z < -44 || !(f.hp > 0)) continue; const y = floor(f.x, f.z, f.y ?? 0), b = blob(f, y); if (!b) continue; m.setMatrixAt(n, M.compose(P.set(f.x, y + 0.025, f.z), Q, S.set(b.size, 1, b.size))); this.k.array[n++] = b.k; }
    m.count = n; m.visible = n > 0; if (n) { m.instanceMatrix.needsUpdate = true; this.k.needsUpdate = true; } return n;
  }
  dispose() { this.mesh.removeFromParent(); this.mesh.geometry.dispose(); this.mesh.material.dispose(); this.mesh.dispose(); }
}
