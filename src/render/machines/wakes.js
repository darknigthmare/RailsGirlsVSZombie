// Feux et traînées des drones, pour les vues de haut (Grand Siège) : un point de lumière qui bat, un cercle fin qui le détoure quand il s'éloigne (de près, il gênerait la visée) et dix points de sillage. Un seul appel pour tous.
import * as T from 'three';
import { G } from '../env.js';
const TAIL = 10, MAX = 12, N = MAX * (TAIL + 1), TINT = { repair: 0x6dffa8, medical: 0x6dffa8, harvest: 0xffc94a, neon: 0xff6ab8, guard: 0x8ad4ff, falcon: 0xffa040, gun: 0x66e4ff }, C = new T.Color();
export class Wakes {
  constructor(scene) {
    const g = new T.InstancedBufferGeometry().copy(new T.PlaneGeometry(1, 1)); this.at = new T.InstancedBufferAttribute(new Float32Array(N * 4), 4); this.tint = new T.InstancedBufferAttribute(new Float32Array(N * 4), 4); for (const a of [this.at, this.tint]) a.setUsage(T.DynamicDrawUsage); g.setAttribute('aAt', this.at); g.setAttribute('aTint', this.tint); g.instanceCount = 0;
    this.mesh = new T.Mesh(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { ...G },
      vertexShader: 'attribute vec4 aAt,aTint;varying vec2 q;varying vec4 c;void main(){q=position.xy*2.;c=aTint;vec4 m=viewMatrix*vec4(aAt.xyz,1.);float d=-m.z;m.xy+=position.xy*aAt.w*mix(.4,1.15,smoothstep(8.,40.,d));c*=vec4(vec3(mix(.55,1.,smoothstep(8.,24.,d))),smoothstep(11.,24.,d)*.6);m.z-=.3;gl_Position=projectionMatrix*m;}',
      fragmentShader: 'varying vec2 q;varying vec4 c;void main(){float r=length(q),a=exp(-r*r*9.)*.9+c.a*smoothstep(.07,.02,abs(r-.86))*.8;gl_FragColor=vec4(c.rgb*a*smoothstep(1.,.9,r),1.);}' }));
    this.mesh.frustumCulled = false; this.mesh.renderOrder = 6; this.mesh.name = 'feux des drones'; this.mesh.visible = false; this.mesh.userData.mirror = false; scene.add(this.mesh); this.trails = new Map();
  }
  // items : Map(uid → { x, y, z, kind }). Le sillage garde une place tous les 0,06 s.
  update(items, t) {
    let n = 0; for (const [id, i] of items) {
      if (n > N - TAIL - 1) break; let q = this.trails.get(id); if (!q) this.trails.set(id, q = { last: t, list: [] }); if (t - q.last > 0.06 || t < q.last) { q.last = t; q.list.unshift([i.x, i.y, i.z]); q.list.length = Math.min(q.list.length, TAIL); }
      C.set(TINT[i.sort] ?? 0x66e4ff); const beat = 1.5 + 0.6 * Math.sin(t * 6 + i.phase); this.at.setXYZW(n, i.x, i.y, i.z, 2.3); this.tint.setXYZW(n++, C.r * beat, C.g * beat, C.b * beat, 1);
      q.list.forEach(([x, y, z], j) => { const k = 1 - j / TAIL; this.at.setXYZW(n, x, y, z, 0.95 * k); this.tint.setXYZW(n++, C.r * k * 0.9, C.g * k * 0.9, C.b * k * 0.9, 0); });
    }
    for (const id of this.trails.keys()) if (!items.has(id)) this.trails.delete(id); this.mesh.geometry.instanceCount = n; this.mesh.visible = n > 0; if (n) { this.at.needsUpdate = true; this.tint.needsUpdate = true; }
  }
  dispose() { this.mesh.removeFromParent(); this.mesh.geometry.dispose(); this.mesh.material.dispose(); }
}
