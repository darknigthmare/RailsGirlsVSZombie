// Signes visibles des états et des mutations : givre, braises, bulles, arcs, champignons, veines, traînée, plus les liens entre infectés.
import * as T from 'three';
import { Model, M } from './build.js';
import * as G from './gear.js';

const near = (a, v, k) => a + (v - a) * k, rnd = a => (Math.random() - 0.5) * 2 * a, V = new T.Vector3();
// Particule du module d'effets, sans dépendre de ses détails.
export function puff(h, hot, kind, x, y, z, o) { const fx = h.fx; if (fx?.p) fx.p(hot ? fx.hot : fx.soft, kind, x, y, z, o); }

// Greffons posés sur le dos et les épaules (un par mutation, géométrie partagée).
const GRAFT = {
  MUT03: m => { for (const [x, y, z, n, s] of [[-0.19, 0.2, 0, 5, 0.17], [0.2, 0.18, 0.02, 5, 0.15], [0, 0.08, -0.13, 6, 0.2]]) G.crystals(m, 'root', [x, y, z], { n, size: s, dir: [x * 3, 1, z * 5], spread: 0.5, seed: 5 + n * 3 + x * 10 }); },
  MUT04: m => G.rock(m, 'root', [[-0.17, 0.19, 0, 0.07], [0.18, 0.18, -0.02, 0.075], [0.05, 0.1, -0.14, 0.085], [-0.07, 0, -0.14, 0.07], [0.1, -0.08, -0.12, 0.05]], 0x1a1412),
  MUT05: m => G.boils(m, 'root', [[-0.17, 0.2, 0.03, 0.075], [-0.1, 0.16, -0.12, 0.09], [0.12, 0.2, -0.08, 0.07], [0.2, 0.14, 0.05, 0.055], [0.04, 0.02, -0.15, 0.08], [0.1, -0.02, 0.13, 0.045], [-0.09, 0.04, 0.12, 0.05]], 0x8fd030, { base: 0x4a5a20 }),
  MUT06: m => { G.spikes(m, 'root', [[-0.18, 0.18, 0, -0.5, 1, -0.2, 0.3], [0.19, 0.18, 0, 0.5, 1, -0.2, 0.3], [0, 0.12, -0.13, 0, 0.8, -1, 0.26], [-0.08, 0, -0.13, -0.3, 0.4, -1, 0.2], [0.09, -0.02, -0.13, 0.3, 0.4, -1, 0.2]], 0x3c3a34, 0.09); for (const [x, y, z] of [[-0.31, 0.43, -0.05], [0.32, 0.43, -0.05], [0, 0.3, -0.31]]) m.hard('root', 'bead', 0xffe066, [x, y, z], 0, 0.03, M.PULSE); },
  MUT07: m => G.mushrooms(m, 'root', [[-0.18, 0.19, 0, 0.11, 0, 0.4], [0.17, 0.2, -0.04, 0.09, 0, -0.35], [0.24, 0.12, 0.03, 0.055, 0.2, -0.9], [-0.05, 0.1, -0.13, 0.1, -0.9], [0.09, -0.02, -0.13, 0.08, -1.1], [-0.11, -0.07, -0.12, 0.06, -1.2], [-0.25, 0.1, 0.06, 0.05, 0.4, 0.9]], { cap: 0xc27a45 })
};
const grafts = {};
export function graft(id) { if (!GRAFT[id]) return null; if (!grafts[id]) { const m = new Model(); m.bone('root', null, 0, 0, 0); GRAFT[id](m); grafts[id] = m.geometry(); } return grafts[id]; }

// --- Terre, remous, liens --------------------------------------------------------------------------
let mound = null;
export function moundGeometry() {
  if (mound) return mound; const m = new Model(); m.bone('root', null, 0, 0, 0); m.flesh(0.055, [{ bone: 'root', color: 0x4a3626, a: [0, -0.12, 0.1], b: [0, -0.2, -0.5], ra: 0.44, rb: 0.3, k: 0.1, s: 1, m: [0, 0, 0.3, 0] }], { noise: (x, y, z) => 0.035 * Math.sin(x * 17 + 2) * Math.sin(y * 19) * Math.sin(z * 14) });
  for (let i = 0; i < 26; i++) { const a = i * 2.4, r = 0.22 + (i % 5) * 0.075; m.hard('root', 'rock', [0x4a3626, 0x3a2a1c, 0x5c5348][i % 3], [Math.sin(a) * r, 0.28 - r * 0.55 + (i % 3) * 0.02, Math.cos(a) * r * 1.1 - 0.05 - (i > 18 ? (i - 18) * 0.14 : 0)], [i, i * 2, 0], 0.035 + (i % 4) * 0.017, [0, 0, 0.3, 0]); }
  return (mound = m.geometry());
}
let rippleGeo = null, rippleMat = null;
export function ripple() {
  rippleGeo ??= new T.PlaneGeometry(2.6, 2.6).rotateX(-Math.PI / 2);
  rippleMat ??= new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uT: { value: 0 } }, vertexShader: 'varying vec2 q;void main(){q=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 q;uniform float uT;void main(){float r=length(q*vec2(1.,.8)),w=sin(r*26.-uT*7.)*.5+.5;float a=smoothstep(1.,.35,r)*smoothstep(.08,.2,r)*pow(w,3.)*.5+smoothstep(.22,.12,r)*.35;gl_FragColor=vec4(mix(vec3(.03,.05,.05),vec3(.55,.66,.68),w),a);}' });
  const m = new T.Mesh(rippleGeo, rippleMat); m.renderOrder = 3; m.userData.mat = rippleMat; return m;
}

export class Links {
  constructor(scene) {
    this.o = new T.Object3D(); this.c = new T.Color();
    this.chain = new T.InstancedMesh(new T.TorusGeometry(0.055, 0.016, 5, 9).scale(0.8, 1.35, 1), new T.MeshStandardMaterial({ color: 0x77726a, metalness: 0.9, roughness: 0.5 }), 260);
    this.cord = new T.InstancedMesh(new T.SphereGeometry(0.06, 8, 6), new T.MeshStandardMaterial({ color: 0x7c2430, emissive: 0xff3a30, emissiveIntensity: 1.4, roughness: 0.3 }), 220);
    for (const m of [this.chain, this.cord]) { m.count = 0; m.frustumCulled = false; m.castShadow = true; scene.add(m); }
  }
  begin() { this.chain.count = this.cord.count = 0; }
  // Guirlande qui pend entre deux points.
  hang(mesh, a, b, t, sag = 0.5) {
    const l = a.distanceTo(b), n = Math.min(70, Math.max(3, Math.round(l / (mesh === this.chain ? 0.13 : 0.085)))), o = this.o; if (l > 14) return; let px = a.x, py = a.y, pz = a.z;
    for (let i = 1; i <= n && mesh.count < mesh.instanceMatrix.count; i++) { const u = i / n, y = Math.max(0.05, a.y + (b.y - a.y) * u - Math.sin(u * Math.PI) * sag * Math.min(1, 3 / l + 0.2)), x = a.x + (b.x - a.x) * u, z = a.z + (b.z - a.z) * u; o.position.set((x + px) / 2, (y + py) / 2, (z + pz) / 2); o.lookAt(x, y, z); if (mesh === this.chain) { o.rotateX(Math.PI / 2); o.rotateY(i % 2 * Math.PI / 2); o.scale.setScalar(1); } else o.scale.setScalar(0.8 + 0.5 * Math.max(0, Math.sin(u * 14 - t * 7))); o.updateMatrix(); mesh.setMatrixAt(mesh.count++, o.matrix); px = x; py = y; pz = z; }
    mesh.instanceMatrix.needsUpdate = true;
  }
  dispose() { for (const m of [this.chain, this.cord]) { m.removeFromParent(); m.geometry.dispose(); m.material.dispose(); m.dispose(); } }
}

// --- Réglages de la peau et particules, image par image ----------------------------------------------
export function signs(e, dt, t, h) {
  const f = e.foe, u = e.u, S = e.S, k = Math.min(1, dt * 6), m = f.mutation, fx = S.fx ?? {}, burn = f.burn ? 1 : 0, sg = u.uSign.value, st = u.uState.value, mo = u.uMore.value;
  st.x = near(st.x, Math.max(f.slow > 0 ? 1 : 0, m === 'MUT03' ? 0.72 : 0, fx.frost ?? 0), k); st.y = near(st.y, e.flare ?? 1, Math.min(1, dt * 14));
  sg.x = near(sg.x, Math.max(burn * 0.85, m === 'MUT04' ? 0.75 : 0, fx.embers ?? 0), k); sg.y = near(sg.y, Math.max(m === 'MUT08' ? 1 : 0, fx.genesis ?? 0, f.raised ? 0.5 : 0), k); sg.z = near(sg.z, Math.max(m === 'MUT06' ? 0.8 : 0, fx.arcs ?? 0), k); sg.w = near(sg.w, Math.max(m === 'MUT05' ? 0.9 : 0, fx.toxic ?? 0), k);
  const cloak = f.fade ?? (S.cloak && f.hidden ? 1 : 0); mo.x = near(mo.x, Math.min(0.97, cloak), Math.min(1, dt * 5)); mo.w = Math.max(0, e.flinch - 0.35) * 0.5; e.mesh.castShadow = mo.x < 0.5 && !(S.noShadow && f.state === 'disguise');
  if (f.blink !== undefined) st.y = f.blink * 4;
  if (f.state === 'sand') { st.z = Math.min(0.62, st.z + dt * 1.6); u.uEdge.value.setRGB(0.6, 0.45, 0.24); } else if (st.z > 0) { st.z = Math.max(0, st.z - dt * 1.6); }
  // Greffon de mutation.
  if (m !== e.grafted) { e.graft?.removeFromParent(); e.graft = null; e.grafted = m; const g = graft(m), at = e.s.mount; if (g && at && e.b[at[0]]) { const n = e.graft = new T.Mesh(g, h.pieceMaterial), J = e.s.J[at[0]]; n.position.set(at[1] - J[1], at[2] - J[2], at[3] - J[3]); n.scale.setScalar(at[4] ?? 1); n.castShadow = true; e.b[at[0]].add(n); } }
  if (f.hidden || mo.x > 0.6 || e.far > 34) return;
  // Particules : un seul lancer par image et par corps, plus rare au loin.
  const rate = dt * (e.far > 18 ? 0.45 : 1), hit = r => Math.random() < r * rate, H = f.h ?? 1.8, y0 = (f.y ?? 0), at = (a = 0.5, b = 0.9) => V.set(f.x + rnd(f.r ?? 0.3), y0 + H * (f.crawl ? 0.25 : a + Math.random() * (b - a)), f.z + rnd(f.r ?? 0.3) * 0.7);
  const flame = Math.max(burn ? 9 : 0, m === 'MUT04' ? 2 : 0, fx.flames ?? 0); if (flame && hit(flame)) { const p = at(0.1, 1.02); h.fx.fire?.(p.x, p.y, p.z, 0.55 * H / 1.8); if (Math.random() < 0.3) puff(h, true, 'spark', p.x, p.y, p.z, { vx: rnd(0.4), vy: 1.5 + Math.random(), vz: rnd(0.4), w: 0.8, life: 0.9, s0: 0.035, s1: 0.01, r: 3, gr: 1, b: 0.2 }); if (Math.random() < 0.12) h.fx.smoke?.(p.x, p.y + 0.3, p.z, 0.3, 0.5, 0.03); }
  if (m === 'MUT01' && e.speed > 0.2 && hit(26)) { const p = at(0.2, 0.95); puff(h, true, 'spark', p.x, p.y, p.z - 0.15, { vx: -e.vx * 0.25, vy: 0.05, vz: -e.vz * 0.25, life: 0.4, s0: 0.05, s1: 0.02, stretch: 0.9, r: 0.55, gr: 0.6, b: 0.62, a: 0.7 }); }
  if ((m === 'MUT05' || fx.bubbles) && hit(6)) { const p = at(0.4, 1); puff(h, false, 'goo', p.x, p.y, p.z, { vy: 0.5, life: 0.8, s0: 0.03, s1: 0.09, r: 0.25, gr: 0.6, b: 0.05, a: 0.8 }); }
  if (fx.gas && hit(fx.gas.rate ?? 4)) { const p = at(0.5, 1.05), c = fx.gas.color; puff(h, false, 'smoke', p.x, p.y, p.z, { vx: rnd(0.3), vy: 0.35, vz: rnd(0.3), w: 0.4, drag: 0.5, life: 2.2, s0: 0.3, s1: 1.5, a: fx.gas.a ?? 0.22, r: c[0], gr: c[1], b: c[2] }); }
  if ((m === 'MUT03' || fx.mist) && hit(4)) { const p = at(0.05, 0.6); puff(h, false, 'smoke', p.x, p.y, p.z, { vy: -0.12, w: 0.2, life: 1.5, s0: 0.25, s1: 0.9, a: 0.14, r: 0.5, gr: 0.62, b: 0.75 }); }
  if ((m === 'MUT06' || fx.arcs) && hit(5)) { const p = at(0.2, 1); puff(h, true, 'spark', p.x, p.y, p.z, { vx: rnd(3), vy: rnd(3), vz: rnd(3), life: 0.14, s0: 0.05, s1: 0.03, stretch: 0.5, r: 3, gr: 2.6, b: 0.8 }); }
  if ((m === 'MUT07' || fx.spores) && hit(fx.spores ?? 3)) { const p = at(0.6, 1.1); puff(h, true, 'spark', p.x, p.y, p.z, { vx: rnd(0.3), vy: 0.15 + Math.random() * 0.25, vz: rnd(0.3), w: 0.5, life: 2.4, s0: 0.03, s1: 0.02, r: 0.9, gr: 0.75, b: 0.35 }); }
  if (fx.drip && h.gore && hit(2.4)) { const p = at(0.3, 0.75), c = fx.drip; puff(h, false, 'goo', p.x, p.y, p.z, { g: 9, life: 0.7, s0: 0.06, s1: 0.04, r: c[0], gr: c[1], b: c[2] }); }
  if (fx.breath && (t + f.seed * 3) % 2.2 < 0.5 && hit(16)) puff(h, false, 'smoke', f.x + Math.sin(f.heading) * 0.25, y0 + H * 0.92, f.z + Math.cos(f.heading) * 0.25, { vx: Math.sin(f.heading) * 0.8 + rnd(0.1), vy: 0.15, vz: Math.cos(f.heading) * 0.8, drag: 1, life: 1.1, s0: 0.07, s1: 0.5, a: 0.22, r: 0.75, gr: 0.8, b: 0.85 });
  if (fx.dust && e.speed > 0.2 && hit(fx.dust)) puff(h, false, 'smoke', f.x + rnd(0.3), y0 + 0.15 + Math.random() * 0.8, f.z, { vx: rnd(0.3), vy: 0.2, w: 0.8, life: 1.3, s0: 0.12, s1: 0.8, a: 0.2, r: 0.45, gr: 0.34, b: 0.2 });
}
