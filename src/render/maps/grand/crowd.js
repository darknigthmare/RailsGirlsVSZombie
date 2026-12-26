// La foule au loin d'un Grand Siège : game.grand.crowd, dessinée en trois appels (corps proches, corps lointains, torches et poussière).
// Corps très simples, plus contrastés que les vrais et un peu plus grands que nature au loin (swell, la même règle que pour les tirs) : à cent mètres, seule la silhouette compte.
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { FOG, G, pbr } from '../../env.js';
import { NOISE } from '../../glsl.js';
import { swell } from '../../../sim/grand/horde.js';

const MAX = 960, AIR = 200, FAR = 88, O = new T.Object3D(), C = new T.Color(), CLOTH = [0x4c5468, 0x6e4a34, 0x3d5a55, 0x84704f, 0x5e2f35, 0x74767a, 0x2f3340, 0x59603a];
function body(far) {
  // [rayon, hauteur, x, y, z, pivot, sens du balancier, teinte 0 peau 1 tissu]
  const parts = [[0.115, 0.08, 0.02, 1.6, -0.1, 0, 0, 0], [0.2, 0.36, 0, 1.18, 0, 0, 0, 1], [0.09, 0.62, 0.11, 0.42, 0, 0.88, 1, 1], [0.09, 0.62, -0.11, 0.42, 0, 0.88, -1, 1], [0.065, 0.5, 0.28, 1.1, -0.08, 1.42, -1, 0], [0.065, 0.5, -0.28, 1.1, -0.1, 1.42, 1, 0], [0.5, 0, 0, 0.06, 0, 0, 0, 2]]; // la dernière : l'ombre au sol
  return mergeGeometries(parts.map(([r, h, x, y, z, pivot, dir, tone]) => { const g = (tone > 1 ? new T.CircleGeometry(r, far ? 5 : 7).rotateX(-Math.PI / 2) : far ? (r > 0.19 ? new T.CylinderGeometry(0.27, 0.15, h + r * 1.6, 5, 1, true).scale(1, 1, 0.68) : new T.CylinderGeometry(r * 0.8, r, h + r * 1.6, 4, 1, r < 0.1)) : new T.CapsuleGeometry(r, h, 2, 6)).toNonIndexed(), n = g.attributes.position.count; g.translate(x, y, z); g.deleteAttribute('uv'); g.setAttribute('uv', new T.BufferAttribute(new Float32Array(n * 2), 2)); const a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([pivot, dir, tone], i * 3); g.setAttribute('aLimb', new T.BufferAttribute(a, 3)); return g; }));
}
const carries = u => u % 17 === 3, dusty = u => u % 7 === 1;
export class Crowd {
  constructor(root, { rim = 1 } = {}) {
    const m = pbr({ color: 0xffffff, roughness: 0.92 }, { space: 'object', scale: 3, bump: 0.01, vary: 0.6, grime: 0.5, key: 'grandCrowd', uniforms: { uRim: this.rim = { value: rim } }, pars: 'uniform float uRim;varying float vUp;', emissive: '{float rm=pow(1.-abs(dot(normalize(normal),normalize(vViewPosition))),2.4);totalEmissiveRadiance+=(diffuseColor.rgb*.09+(uFogTint*.7+uFogSun*.25+.02)*rm*.42*smoothstep(.5,1.5,vUp))*step(vGait.w,1.5)*uNight*uRim;}', patch: s => {
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aLimb;attribute vec4 aGait;varying vec4 vGait;varying float vUp;').replace('#include <begin_vertex>', `#include <begin_vertex>
        vGait=vec4(aGait.yzw,aLimb.z);vUp=position.y;{float sw=sin(aGait.x)*.62*aLimb.y,cs=cos(sw),sn=sin(sw);if(aLimb.x>0.){vec2 q=vec2(transformed.y-aLimb.x,transformed.z);transformed.y=aLimb.x+q.x*cs-q.y*sn;transformed.z=q.x*sn+q.y*cs;}transformed.x+=sin(aGait.x)*.05*transformed.y;transformed.z-=max(0.,transformed.y-.9)*.22;transformed.y+=abs(cos(aGait.x))*.04;}`);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 vGait;').replace('#include <map_fragment>', '#include <map_fragment>\ndiffuseColor.rgb*=vGait.w>1.5?vec3(.02):mix(vec3(.3,.25,.17),vGait.xyz,vGait.w)*mix(1.,.38,vGait.w*smoothstep(1.,.86,vUp))*(.55+.45*smoothstep(0.,.5,fract(vUp*1.9+vGait.x*37.)))*mix(.13,.8,uNight);');
    } });
    this.sets = [false, true].map(far => { const n = far ? MAX : 420, q = new T.InstancedMesh(body(far), m, n), gait = new T.InstancedBufferAttribute(new Float32Array(n * 4), 4); gait.setUsage(T.DynamicDrawUsage); q.geometry.setAttribute('aGait', gait); q.instanceMatrix.setUsage(T.DynamicDrawUsage); q.count = 0; q.frustumCulled = false; q.castShadow = q.receiveShadow = false; q.name = far ? 'foule au fond' : 'foule lointaine'; q.userData.mirror = false; // dans les flaques, seules les torches comptent
       root.add(q); return { mesh: q, gait, n: 0, max: n }; }); this.mesh = this.sets[0].mesh;
    // Torches portées et poussière soulevée : panneaux face à la caméra. aPos : place et taille ; aKind : 0 torche, 1 poussière ; graine.
    const g = new T.InstancedBufferGeometry().copy(new T.PlaneGeometry(1, 1)); this.pos = new T.InstancedBufferAttribute(new Float32Array(AIR * 4), 4); this.kind = new T.InstancedBufferAttribute(new Float32Array(AIR * 2), 2); for (const a of [this.pos, this.kind]) a.setUsage(T.DynamicDrawUsage); g.setAttribute('aPos', this.pos); g.setAttribute('aKind', this.kind); g.instanceCount = 0;
    this.air = new T.Mesh(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, uniforms: { ...G },
      vertexShader: 'attribute vec4 aPos;attribute vec2 aKind;varying vec2 q,k;varying vec3 w;void main(){q=position.xy*2.;k=aKind;vec3 r=normalize(cross(vec3(0.,1.,0.),cameraPosition-aPos.xyz));float s=aPos.w;w=aPos.xyz+r*position.x*s*(k.x>.5?1.7:1.)+vec3(0.,position.y*s,0.);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);gl_Position.z-=.0006*gl_Position.w;}',
      fragmentShader: `varying vec2 q,k;varying vec3 w;uniform float uTime;${NOISE}${FOG}void main(){if(k.x>.5){float n=fbm2(q*1.3+k.y*9.+vec2(uTime*.1,-uTime*.16)),a=smoothstep(1.,.2,length(q)+(n-.5)*.8)*.3*k.x*smoothstep(-1.,-.4,q.y);vec3 c=airFog(vec3(.3,.25,.19)*(.12+.6*(1.-uNight))+uFogTint*.7,w,cameraPosition);gl_FragColor=vec4(c*a,a);return;}
        float n=n2(vec2(q.x*4.+k.y*30.,q.y*3.-uTime*6.)),f=smoothstep(.17,.02,length((q-vec2((n-.5)*.09*(q.y+.2),.04))*vec2(1.9,1.))),h=exp(-dot(q,q)*5.);float e=smoothstep(1.,.5,length(q));vec3 c=vec3(7.,2.7,.5)*f+vec3(1.,.36,.07)*h*(.12+.5*uNight)*(.85+.3*n)*e;gl_FragColor=vec4(c,f*.6);}` })); this.air.frustumCulled = false; this.air.renderOrder = 6; this.air.name = 'torches et poussière'; root.add(this.air);
    this.warm = new Float32Array(8192); this.turn = 0;
  }
  update(t, list = []) {
    const [near, back] = this.sets; near.n = back.n = 0; let a = 0; const torches = []; for (const f of list) if (carries(f.uid) && torches.length < 70) torches.push(f); this.turn++;
    this.t = t; for (const f of list) {
      const n = this.put(f, walkOf(f, t)), u = f.uid, k = this.k; if (n < 0) continue;
      if ((u + this.turn) % 10 === 0) { let v = 0; for (const q of torches) { const x = q.x - f.x, z = q.z - f.z, l = x * x + z * z; if (l < 60) v += 1 - l / 60; } this.warm[u & 8191] = Math.min(1.6, v); }
      if (a < AIR) { if (carries(u)) { this.pos.setXYZW(a, f.x + 0.3 * k, 2.15 * k, f.z - 0.1, 3.4 * k); this.kind.setXY(a++, 0, f.seed); } else if (dusty(u) && f.speed > 0.2) { this.pos.setXYZW(a, f.x, 1, f.z + 1.2, 5 + f.seed * 3); this.kind.setXY(a++, Math.min(1, f.speed / 3) * 0.5 + 0.5, f.seed); } }
    }
    this.flush(); this.air.geometry.instanceCount = a; this.air.visible = a > 0; if (a) { this.pos.needsUpdate = true; this.kind.needsUpdate = true; }
  }
  // Un corps de plus. Renvoie sa place, ou −1 si la série est pleine.
  put(f, walk, lie) {
    const [near, back] = this.sets, u = f.uid, s = -f.z > FAR && back.n < back.max ? back : near; if (s.n >= s.max) return -1; const n = s.n++, k = this.k = f.h / 1.8 * swell(-f.z), wide = Math.max(1, f.r / 0.42), h = this.warm[u & 8191];
    O.position.set(f.x, f.y ?? 0, f.z); O.rotation.set(0, (f.heading || 0) + Math.sin(this.t * 0.4 + u) * 0.12, 0); O.scale.set(k * (0.92 + (u * 0.37 % 1) * 0.2) * wide, k, k * wide); if (lie !== undefined) { O.position.y = lie + 0.2 * k; O.rotation.set(-1.5, f.seed * 6.28, 0, 'YXZ'); } else O.rotation.order = 'XYZ'; O.updateMatrix(); s.mesh.setMatrixAt(n, O.matrix); C.set(CLOTH[u % CLOTH.length]); s.gait.setXYZW(n, walk, C.r * (1 + h * 0.8), C.g * (1 + h * 0.3), C.b * (1 + h * 0.05)); return n;
  }
  flush() { for (const s of this.sets) { s.mesh.count = s.n; s.mesh.visible = s.n > 0; if (s.n) { s.mesh.instanceMatrix.needsUpdate = true; s.gait.needsUpdate = true; } } }
  // Vrais infectés trop petits à l'écran pour mériter leur maillage (src/render/stream/foes.js) : ajoutés à la foule de l'image en cours.
  join(list) { if (!list.length) return; for (const q of list) this.put(...q); this.flush(); }
}
// Phase de marche : sur place, un simple balancement ; en route, les jambes suivent la distance parcourue.
export const walkOf = (f, t) => (f.speed > 0.2 ? Math.hypot(f.x - f.x0, f.z - f.z0) * 3.6 + f.seed * 6 : Math.sin(t * (0.6 + f.seed * 0.5) + f.uid) * 0.35);
