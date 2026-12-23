// Éclairs ramifiés, en vraie 3D : un trait brisé descend du nuage, se divise, et passe derrière les immeubles. Un seul maillage, réécrit à chaque coup.
import * as T from 'three';

const MAX = 900;
export class Bolts {
  constructor(scene) {
    const g = this.geo = new T.BufferGeometry(); this.a = new Float32Array(MAX * 6 * 3); this.b = new Float32Array(MAX * 6 * 3); this.c = new Float32Array(MAX * 6 * 3); g.setAttribute('position', new T.BufferAttribute(this.a, 3)); g.setAttribute('aTo', new T.BufferAttribute(this.b, 3)); g.setAttribute('aInfo', new T.BufferAttribute(this.c, 3)); g.setDrawRange(0, 0);
    this.power = { value: 0 }; this.grow = { value: 1 };
    this.mesh = new T.Mesh(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, blending: T.AdditiveBlending, side: T.DoubleSide, uniforms: { uPower: this.power, uGrow: this.grow },
      vertexShader: 'attribute vec3 aTo,aInfo;varying float s,k,f;void main(){vec3 d=normalize(aTo-position+1e-5),r=normalize(cross(d,cameraPosition-position));s=aInfo.x;k=aInfo.y;f=aInfo.z;float l=distance(cameraPosition,position);vec3 p=position+r*s*(.10+l*.0052)*(.35+k);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',
      fragmentShader: 'varying float s,k,f;uniform float uPower,uGrow;void main(){float e=abs(s),core=smoothstep(.22,.05,e),halo=pow(max(0.,1.-e),2.6);gl_FragColor=vec4((vec3(2.6,2.9,3.6)*core*3.2+vec3(.38,.50,1.15)*halo*.85)*k*uPower*step(f,uGrow),1.);}' }));
    this.mesh.frustumCulled = false; this.mesh.visible = false; this.mesh.renderOrder = 4; scene.add(this.mesh); this.scene = scene;
  }
  segment(p, q, k, at) { if (this.n >= MAX) return; const o = this.n++ * 18, set = (i, a, b, side) => { this.a.set(a, o + i * 3); this.b.set(b, o + i * 3); this.c.set([side, k, at], o + i * 3); }, far = [2 * q[0] - p[0], 2 * q[1] - p[1], 2 * q[2] - p[2]]; set(0, p, q, -1); set(1, p, q, 1); set(2, q, far, 1); set(3, p, q, -1); set(4, q, far, 1); set(5, q, far, -1); }
  // Descente par pas, avec des écarts à deux échelles ; chaque pas peut lancer une branche plus courte et plus faible.
  path(p, end, k, depth, at, R) {
    const n = Math.max(5, Math.round((p[1] - end[1]) / (depth ? 6 : 5))), side = [R() - 0.5, R() - 0.5]; let a = p, ox = 0, oz = 0;
    for (let i = 1; i <= n && this.n < MAX; i++) {
      const u = i / n, fade = depth ? 1 - u * 0.75 : 1; ox = ox * 0.86 + (R() - 0.5) * 7 * (depth ? 0.8 : 1); oz = oz * 0.86 + (R() - 0.5) * 7; const bend = Math.sin(u * Math.PI) * 14, b = [p[0] + (end[0] - p[0]) * u + ox * (1 - u * (depth ? 0 : 0.9)) + side[0] * bend, p[1] + (end[1] - p[1]) * u, p[2] + (end[2] - p[2]) * u + oz * (1 - u * (depth ? 0 : 0.9)) + side[1] * bend];
      const t = at + u * (1 - at) * (depth ? 0.5 : 1); this.segment(a, b, k * fade, t); if (depth < 3 && u > 0.08 && u < 0.86 && R() < [0.24, 0.17, 0.08][depth]) { const l = (b[1] - end[1]) * (0.25 + R() * 0.45), w = (R() - 0.5) * 1.7; this.path(b, [b[0] + l * w, b[1] - l, b[2] + (R() - 0.5) * l * 0.8], k * 0.52, depth + 1, t, R); } a = b;
    }
  }
  // ground : point d'impact. top : hauteur du nuage. cloud : éclair qui reste dans le nuage (il s'étale au lieu de toucher le sol).
  strike(x, z, { top = 170, ground = 0, cloud = false, random = Math.random } = {}) { this.n = 0; const lean = (random() - 0.5) * 70; if (cloud) for (const s of [-1, 1]) this.path([x, top, z], [x + s * (70 + random() * 80), top - 18 - random() * 34, z + (random() - 0.5) * 60], 0.75, 1, 0, random); else this.path([x + lean, top, z - 20], [x, ground, z], 1, 0, 0, random); this.geo.setDrawRange(0, this.n * 6); for (const k of ['position', 'aTo', 'aInfo']) this.geo.attributes[k].needsUpdate = true; this.age = 0; }
  update(dt, flash, calm) { if (this.age === undefined) return; this.age += dt; this.grow.value = Math.min(1.01, 0.15 + this.age * 14); const re = calm ? 0 : 0.6 * Math.exp(-(((this.age - 0.36) / 0.05) ** 2)); this.power.value = (Math.exp(-this.age * 7.5) + re) * (calm ? 0.5 : 1); this.mesh.visible = this.power.value > 0.01 && this.age < 1.4; }
  dispose() { this.mesh.removeFromParent(); this.geo.dispose(); this.mesh.material.dispose(); }
}
