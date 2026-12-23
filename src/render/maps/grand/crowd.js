// La foule au loin d'un Grand Siège : game.grand.crowd, dessinée en un appel. Dès que le streaming a photographié une espèce (src/render/stream/foes.js),
// ses images prennent la place de ces corps simples ; `pictured` dit lesquelles.
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { pbr } from '../../env.js';

export const pictured = new Set();
const MAX = 420, O = new T.Object3D(), C = new T.Color(), CLOTH = [0x646a78, 0x7a6350, 0x52686a, 0x92806a, 0x6c5260, 0x8a8c90];
function body() {
  // [rayon, hauteur, x, y, z, pivot, sens du balancier, teinte 0 peau 1 tissu]
  const parts = [[0.115, 0.1, 0, 1.62, -0.05, 0, 0, 0], [0.19, 0.38, 0, 1.2, 0, 0, 0, 1], [0.085, 0.62, 0.11, 0.42, 0, 0.88, 1, 1], [0.085, 0.62, -0.11, 0.42, 0, 0.88, -1, 1], [0.06, 0.5, 0.27, 1.1, -0.08, 1.42, -1, 0], [0.06, 0.5, -0.27, 1.1, -0.1, 1.42, 1, 0], [0.5, 0, 0, 0.06, 0, 0, 0, 2]]; // la dernière : l'ombre au sol
  return mergeGeometries(parts.map(([r, h, x, y, z, pivot, dir, tone]) => { const g = (tone > 1 ? new T.CircleGeometry(r, 7).rotateX(-Math.PI / 2) : new T.CapsuleGeometry(r, h, 2, 6)).toNonIndexed(), n = g.attributes.position.count; g.translate(x, y, z); g.deleteAttribute('uv'); g.setAttribute('uv', new T.BufferAttribute(new Float32Array(n * 2), 2)); const a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([pivot, dir, tone], i * 3); g.setAttribute('aLimb', new T.BufferAttribute(a, 3)); return g; }));
}
export class Crowd {
  constructor(root) {
    const m = pbr({ color: 0xffffff, roughness: 0.92 }, { space: 'object', scale: 3, bump: 0.01, vary: 0.6, grime: 0.6, key: 'grandCrowd', emissive: '{float rm=pow(1.-abs(dot(normalize(normal),normalize(vViewPosition))),1.6);totalEmissiveRadiance+=(diffuseColor.rgb*.34+(uFogTint*.8+uFogSun*.3+.06)*rm*1.1)*step(vGait.w,1.5)*uNight;}', patch: s => {
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aLimb;attribute vec4 aGait;varying vec4 vGait;').replace('#include <begin_vertex>', `#include <begin_vertex>
        vGait=vec4(aGait.yzw,aLimb.z);{float sw=sin(aGait.x)*.62*aLimb.y,cs=cos(sw),sn=sin(sw);if(aLimb.x>0.){vec2 q=vec2(transformed.y-aLimb.x,transformed.z);transformed.y=aLimb.x+q.x*cs-q.y*sn;transformed.z=q.x*sn+q.y*cs;}transformed.x+=sin(aGait.x)*.05*transformed.y;transformed.z-=max(0.,transformed.y-.9)*.22;transformed.y+=abs(cos(aGait.x))*.04;}`);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 vGait;').replace('#include <map_fragment>', '#include <map_fragment>\ndiffuseColor.rgb*=vGait.w>1.5?vec3(.02):mix(vec3(.3,.27,.2),vGait.xyz,vGait.w)*mix(.34,1.,uNight);');
    } });
    this.mesh = new T.InstancedMesh(body(), m, MAX); this.gait = new T.InstancedBufferAttribute(new Float32Array(MAX * 4), 4); this.gait.setUsage(T.DynamicDrawUsage); this.mesh.geometry.setAttribute('aGait', this.gait); this.mesh.instanceMatrix.setUsage(T.DynamicDrawUsage); this.mesh.count = 0; this.mesh.frustumCulled = false; this.mesh.castShadow = false; this.mesh.receiveShadow = false; this.mesh.name = 'foule lointaine'; root.add(this.mesh);
  }
  update(t, list = []) {
    let n = 0; for (const f of list) {
      if (n >= MAX || pictured.has(f.id)) continue; const u = f.uid, k = f.h / 1.8; O.position.set(f.x, f.y, f.z); O.rotation.set(0, (f.heading || 0) + Math.sin(t * 0.4 + u) * 0.12, 0); O.scale.set(k * (0.92 + (u * 0.37 % 1) * 0.2) * Math.max(1, f.r / 0.42), k, k * Math.max(1, f.r / 0.42)); O.updateMatrix(); this.mesh.setMatrixAt(n, O.matrix);
      C.set(CLOTH[u % CLOTH.length]); this.gait.setXYZW(n, walkOf(f, t), C.r, C.g, C.b); n++;
    }
    this.mesh.count = n; this.mesh.visible = n > 0; if (n) { this.mesh.instanceMatrix.needsUpdate = true; this.gait.needsUpdate = true; }
  }
}
// Phase de marche : sur place, un simple balancement ; en route, les jambes suivent la distance parcourue.
export const walkOf = (f, t) => (f.speed > 0.2 ? Math.hypot(f.x - f.x0, f.z - f.z0) * 3.6 + f.seed * 6 : Math.sin(t * (0.6 + f.seed * 0.5) + f.uid) * 0.35);
