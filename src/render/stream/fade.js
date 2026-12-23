// Fondu par trame : deux versions d'un objet se croisent pixel par pixel, sans transparence ni tri. La matière ordinaire n'est jamais modifiée :
// une copie qui jette des pixels ne sert que pendant le tiers de seconde du passage, pour garder le rejet précoce des pixels cachés le reste du temps.
import * as T from 'three';
import { clone } from './twin.js';

export const NOISE_CUT = 'uniform vec2 uFade;void main(){{float fn=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));if(uFade.y>0.?fn>=uFade.x:fn<uFade.x)discard;}';
// Une matière déjà en fondu peut être reprise (mise en route pendant un passage) : la coupe n'est posée qu'une fois.
const inject = s => { if (!s.fragmentShader.includes('uniform vec2 uFade;')) s.fragmentShader = s.fragmentShader.replace(/void\s+main\s*\(\s*\)\s*\{/, NOISE_CUT); };
export function fadeOf(base) {
  const m = clone(base), u = { value: new T.Vector2(1, 1) }; m.onBeforeCompile = (s, r) => { base.onBeforeCompile(s, r); s.uniforms.uFade = u; inject(s); }; m.customProgramCacheKey = () => base.customProgramCacheKey() + '|fondu'; m.userData.fade = u.value;
  if (base.isShaderMaterial) { m.uniforms = { ...base.uniforms, uFade: u }; } return m;
}
// Réserve : le même objet qui passe et repasse un seuil reprend sa copie.
export class Fades {
  constructor(max = 24) { this.pool = new Map(); this.live = new Set(); this.max = max; }
  room(n = 1) { return this.live.size + n <= this.max; }
  // Fait apparaître (dir = 1) ou disparaître (dir = -1) mesh en seconds secondes. done() est appelé à la fin. Rend false si trop de fondus sont déjà en cours : l'appelant change alors net.
  run(mesh, dir, seconds = 0.3, done = null) {
    if (this.live.size >= this.max || Array.isArray(mesh.material)) return false; for (const f of this.live) if (f.mesh === mesh) this.stop(f); const base = mesh.material, m = this.pool.get(base)?.pop() ?? fadeOf(base); if (m.color && base.color) m.color.copy(base.color); if (m.emissive && base.emissive) m.emissive.copy(base.emissive);
    m.userData.fade.set(dir > 0 ? 0 : 0, dir); mesh.material = m; this.live.add({ mesh, base, m, k: 0, dir, seconds, done }); return true;
  }
  stop(f) { this.live.delete(f); if (f.mesh.material === f.m) f.mesh.material = f.base; if (!this.pool.has(f.base)) this.pool.set(f.base, []); this.pool.get(f.base).push(f.m); f.done?.(); }
  step(dt) { for (const f of [...this.live]) { f.k += dt / f.seconds; f.m.userData.fade.x = Math.min(1, f.k); if (f.k >= 1) this.stop(f); } }
  // Matières jamais reprises (changement de carte).
  clear() { for (const f of [...this.live]) this.stop(f); for (const l of this.pool.values()) for (const m of l) m.dispose(); this.pool.clear(); }
}
