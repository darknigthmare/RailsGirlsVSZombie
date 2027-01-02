// Ombre de contact : une tache douce sous chaque personne, étirée à l'opposé de la lampe la plus proche. Une seule maille pour tout le monde.
import * as T from 'three';
const MAX = 72, m = new T.Matrix4(), q = new T.Quaternion(), up = new T.Vector3(0, 1, 0), at = new T.Vector3(), size = new T.Vector3();
export class Contact {
  constructor(scene) {
    const g = new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), mat = new T.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4,
      vertexShader: 'varying vec2 vU;void main(){vU=uv*2.-1.;gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(position,1.);}',
      fragmentShader: 'varying vec2 vU;void main(){vec2 p=vU;float r=length(p),w=smoothstep(1.,.05,r),c=exp(-dot(p-vec2(-.42,0.),p-vec2(-.42,0.))*9.);gl_FragColor=vec4(0.,0.,0.,min(.62*w*w+.75*c,.9)*step(r,1.));}' });
    this.mesh = new T.InstancedMesh(g, mat, MAX); this.mesh.count = 0; this.mesh.frustumCulled = false; this.mesh.renderOrder = 1; scene.add(this.mesh); this.n = 0;
  }
  begin() { this.n = 0; }
  // x, y, z : pieds. sit : assis, la tache tombe sous le siège et les pieds. light : lampe principale, dans le même repère.
  add(x, y, z, light, sit, scale = 1) {
    if (this.n >= MAX) return; const dx = x - light.x, dz = z - light.z, far = Math.min(1, Math.hypot(dx, dz) / Math.max(0.8, light.y - y)), a = Math.atan2(-dz, dx), long = (sit ? 1.2 : 0.95 + far * 0.8) * scale, wide = (sit ? 1 : 0.72) * scale, off = long * 0.21;
    q.setFromAxisAngle(up, a); this.mesh.setMatrixAt(this.n++, m.compose(at.set(x + Math.cos(a) * off, y + 0.026, z - Math.sin(a) * off), q, size.set(long, 1, wide)));
  }
  end() { this.mesh.count = this.n; this.mesh.instanceMatrix.needsUpdate = true; }
  dispose() { this.mesh.removeFromParent(); this.mesh.geometry.dispose(); this.mesh.material.dispose(); this.mesh.dispose(); }
}
