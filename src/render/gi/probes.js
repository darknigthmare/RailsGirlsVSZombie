// Sondes d'irradiance : une grille de points autour du champ de bataille. À chaque image, quelques tranches relancent leurs rayons dans la scène simplifiée ;
// un rayon touche une surface (soleil ombré, lampes, matière lumineuse, rebond des sondes précédentes) ou part dans le ciel.
import * as T from 'three';
import { U } from './inject.js';
import { LIGHTS, PROBES, FIELD } from './glsl.js';
import { G } from '../env.js';
import { pass, draw, rt } from './pass.js';
import { Voxels } from './voxels.js';

const FIB = 'vec3 giRay(int i,float n){float y=1.-(2.*float(i)+1.)/n,r=sqrt(max(0.,1.-y*y)),a=2.39996323*float(i);return vec3(cos(a)*r,y,sin(a)*r);}';
export const VOLUME = { height: 14.4 };

export class Probes {
  constructor(renderer, cfg) {
    this.renderer = renderer; const [x, y, z] = this.n = cfg.probes; this.cfg = cfg; this.count = x * y * z; this.cursor = 0; this.rate = 0.34;
    // La scène simplifiée déborde un peu de la grille : une sonde du bord voit encore ses façades.
    const s = cfg.voxel, side = Math.min(144, Math.ceil(76 / s / 8) * 8), high = Math.ceil(24 / s / 4) * 4; this.voxels = new Voxels([side, high, side], s); this.box = new T.Vector3(side * s, high * s, side * s);
    this.step = new T.Vector3((this.box.x - 6) / (x - 1), VOLUME.height / (y - 1), (this.box.z - 6) / (z - 1)); this.min = new T.Vector3();
    const o = { type: T.HalfFloatType, depthBuffer: false, minFilter: T.LinearFilter, magFilter: T.LinearFilter }; this.sh = [0, 1].map(() => new T.WebGL3DRenderTarget(x, y, z * 3, o)); this.places = new Float32Array(this.count * 4);
    this.place = new T.DataTexture(this.places, x * y, z, T.RGBAFormat, T.FloatType); this.hits = rt(cfg.rays, x * y * cfg.slices, { minFilter: T.NearestFilter, magFilter: T.NearestFilter });
    this.sun = { dir: { value: new T.Vector3(0, 1, 0) }, color: { value: new T.Color() } }; this.skyGain = { value: 1 }; this.ground = { value: new T.Color(0.02, 0.02, 0.025) }; this.first = { value: 0 }; this.turn = { value: new T.Matrix3() }; this.layer = { value: 0 }; this.shift = { value: new T.Vector3() };
    const N = `const ivec3 N=ivec3(${x},${y},${z});const int S=${cfg.slices},R=${cfg.rays};`;
    const field = this.field = { tGiVox: { value: this.voxels.texture }, tGiSdf: { value: this.voxels.field }, uGiBox: { value: new T.Vector3() }, uGiBoxN: { value: new T.Vector4(side, high, side, s) } };
    const grid = { tGiLights: U.tGiLights, uGiGrid: U.uGiGrid, uGiLevels: U.uGiLevels }, sh = { tGiSH: U.tGiSH, uGiVol: U.uGiVol, uGiStep: U.uGiStep, uGiNum: U.uGiNum };
    this.trace = pass({ ...field, ...grid, ...sh, tPlace: this.place, uSH: G.uSH, uSkyGain: this.skyGain, uGround: this.ground, uFirst: this.first, uTurn: this.turn, uSun: this.sun.dir, uSunE: this.sun.color }, `${N}${FIB}${LIGHTS}${PROBES}${FIELD}
      uniform sampler2D tPlace;uniform vec3 uSH[9];uniform float uSkyGain;uniform vec3 uGround,uSun,uSunE;uniform int uFirst;uniform mat3 uTurn;
      // Le ciel de l'équipe ciel, en harmoniques : la même lumière que la brume et les nuages, à toute heure, sans bruit.
      vec3 sky(vec3 d){vec3 n=d,c=max(vec3(0.),uSH[0]*.282095+(uSH[1]*n.y+uSH[2]*n.z+uSH[3]*n.x)*.325735+(uSH[4]*n.x*n.y+uSH[5]*n.y*n.z+uSH[7]*n.x*n.z)*.273137+uSH[6]*.078848*(3.*n.z*n.z-1.)+uSH[8]*.136569*(n.x*n.x-n.y*n.y))*uSkyGain;return mix(uGround,c,smoothstep(-.06,.02,d.y));}
      void main(){ivec2 f=ivec2(gl_FragCoord.xy);int p=f.y%(N.x*N.y),z=(uFirst+f.y/(N.x*N.y))%N.z;vec4 at=texelFetch(tPlace,ivec2(p,z),0);if(at.w<.5){o=vec4(0.);return;}
        vec3 d=uTurn*giRay(f.x,float(R));float t=giMarch(at.xyz,d,60.,40);if(t<0.){o=vec4(sky(d),60.);return;}
        vec3 h=at.xyz+d*t,n=giGrad(h-d*uGiBoxN.w*.3);if(dot(n,d)>0.)n=-d;ivec3 c=ivec3((h-uGiBox)/uGiBoxN.w);vec4 m=texelFetch(tGiVox,c,0);if(m.a<.1){m=texelFetch(tGiVox,ivec3((h+d*uGiBoxN.w*.5-uGiBox)/uGiBoxN.w),0);}
        if(m.a<.1){o=vec4(0.,0.,0.,t);return;}if(m.a<.8){o=vec4(m.rgb*8.,t);return;}
        // Lumière reçue par la surface touchée.
        vec3 w=h+n*uGiBoxN.w*1.1,e=vec3(0.);float nl=dot(n,uSun);if(nl>0.&&dot(uSunE,vec3(1.))>.001&&giMarch(w,uSun,45.,26)<0.)e+=uSunE*nl;
        uvec4 ids=giCell(w);int seen=0;for(int k=0;k<12;k++){uint id=giId(ids,k);if(id==0u)break;vec3 q;float l;int s;vec3 a=giLamp(id,w,q,l,s);float g=max(dot(n,q),0.);a*=g*uintBitsToFloat(giFetch(int(uGiGrid.w*uGiGrid.w)*4+int(id)*4+3)).w;
          if(dot(a,vec3(1.))<.01)continue;if(seen<3){seen++;if(giMarch(w,q,l-uGiBoxN.w*1.6,12)>=0.)continue;}else a*=.6;e+=a;}
        vec3 b;float k=giProbe(w,n,b);e+=b*k;o=vec4(min(m.rgb*e*.3183,vec3(14.)),t);}`);
    this.gather = pass({ tHits: this.hits.texture, uLayer: this.layer, uTurn: this.turn }, `${N}${FIB}uniform sampler2D tHits;uniform vec3 uLayer;uniform mat3 uTurn;
      void main(){ivec2 f=ivec2(gl_FragCoord.xy);int y=f.x+N.x*f.y+int(uLayer.x)*N.x*N.y,c=int(uLayer.y);vec4 s=vec4(0.);for(int i=0;i<R;i++){float l=texelFetch(tHits,ivec2(i,y),0)[c];s+=l*vec4(uTurn*giRay(i,float(R)),1.);}o=s/float(R);}`,
    { blending: T.CustomBlending, blendEquation: T.AddEquation, blendSrc: T.ConstantAlphaFactor, blendDst: T.OneMinusConstantAlphaFactor, blendAlpha: 1 });
    this.move = pass({ tOld: { value: null }, uLayer: this.layer, uShift: this.shift }, `${N}uniform sampler3D tOld;uniform vec3 uLayer,uShift;void main(){ivec3 p=ivec3(ivec2(gl_FragCoord.xy),int(uLayer.x))+ivec3(uShift);p=clamp(p,ivec3(0),N-1);o=texelFetch(tOld,ivec3(p.xy,p.z+int(uLayer.y)*N.z),0);}`);
    this.layer.value = new T.Vector3(); this.ready = false; U.uGiNum.value.set(x, y, z); U.uGiStep.value.copy(this.step);
  }
  // Coin bas de la grille pour un point regardé, calé sur le pas des sondes : un déplacement est toujours un nombre entier de cases.
  corner(focus, base) { const s = this.step, v = new T.Vector3(focus.x - this.box.x / 2 + 3, base + 0.35, focus.z - this.box.z / 2 + 3); v.x = Math.round(v.x / s.x) * s.x; v.z = Math.round(v.z / s.z) * s.z; return v; }
  // Construit la scène simplifiée autour de focus. sync : tout de suite (chargement).
  aim(root, focus, base, sync) { this.root = root; this.goal = this.corner(focus, base); this.job = this.voxels.build(root, new T.Vector3(this.goal.x - 3, base - this.voxels.size * 1.5, this.goal.z - 3)); this.syncJob = sync; if (sync) { while (!this.job.next().done); this.publish(); } }
  publish() {
    this.job = null; const { n, step, goal } = this, moved = goal.clone().sub(this.min).divide(step).round(), jump = !this.ready || Math.abs(moved.x) >= n[0] || Math.abs(moved.z) >= n[2] || moved.y !== 0; this.field.uGiBox.value.copy(this.voxels.min); this.min.copy(goal);
    if (!jump) { this.shift.value.copy(moved); this.move.uniforms.tOld.value = this.sh[0].texture; for (let z = 0; z < n[2]; z++) for (let c = 0; c < 3; c++) { this.layer.value.set(z, c, 0); draw(this.renderer, this.move, this.sh[1], z + c * n[2]); } this.sh.reverse(); }
    U.tGiSH.value = this.sh[0].texture; U.uGiVol.value.copy(goal); let i = 0; const reach = [step.x, step.y, step.z];
    for (let z = 0; z < n[2]; z++) for (let y = 0; y < n[1]; y++) for (let x = 0; x < n[0]; x++) { const p = this.voxels.free(goal.x + x * step.x, goal.y + y * step.y, goal.z + z * step.z, reach); this.places.set(p ? [...p, 1] : [0, -99, 0, 0], i); i += 4; }
    this.place.needsUpdate = true; if (jump) this.settle(3); this.ready = true;
  }
  // Rend les textures et repères aux matières, après une scène à part.
  show() { U.tGiSH.value = this.sh[0].texture; U.uGiVol.value.copy(this.min); U.uGiNum.value.set(...this.n); U.uGiStep.value.copy(this.step); }
  // Remise à jour complète, plusieurs tours de suite : première image, changement brutal de ciel.
  settle(turns = 2) { const k = Math.ceil(this.n[2] / this.cfg.slices); if (!this.ready) { const r = this.renderer, c = r.getClearColor(new T.Color()), a = r.getClearAlpha(); r.setClearColor(0, 0); for (let i = 0; i < this.n[2] * 3; i++) { r.setRenderTarget(this.sh[0], i); r.clear(); } r.setClearColor(c, a); } for (let t = 0; t < turns; t++) for (let i = 0; i < k; i++) this.refresh(1 / (t + 1) ** 0.7); }
  refresh(rate = this.rate) {
    const { n, cfg } = this, e = Math.random(), a = Math.random() * 6.283, b = Math.acos(2 * e - 1), q = new T.Quaternion().setFromEuler(new T.Euler(b, a, Math.random() * 6.283)); this.turn.value.setFromMatrix4(new T.Matrix4().makeRotationFromQuaternion(q)); this.first.value = this.cursor; draw(this.renderer, this.trace, this.hits);
    this.gather.blendAlpha = rate; for (let s = 0; s < cfg.slices; s++) { const z = (this.cursor + s) % n[2]; for (let c = 0; c < 3; c++) { this.layer.value.set(s, c, 0); draw(this.renderer, this.gather, this.sh[0], z + c * n[2]); } } this.cursor = (this.cursor + cfg.slices) % n[2];
  }
  // budget : millisecondes permises pour rebâtir la scène simplifiée après un déplacement.
  update(focus, base, budget = 2.5) {
    if (!this.root) return; const g = this.job ? this.goal : this.min, c = this.corner(focus, base); if (!this.job && Math.hypot(c.x - g.x, c.z - g.z) > 9) this.aim(this.root, focus, base, false);
    if (this.job) { const t = performance.now(); let r; do r = this.job.next(); while (!r.done && performance.now() - t < budget); if (r.done) this.publish(); } this.refresh();
  }
  dispose() { for (const o of [...this.sh, this.hits, this.place, this.voxels, this.trace, this.gather, this.move]) o.dispose(); U.tGiSH.value = null; U.uGiOn.value.x = 0; }
}
