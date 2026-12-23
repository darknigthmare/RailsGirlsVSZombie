// Couche d'écran des effets : air troublé par la chaleur et humeur de couleur (gel, silence). Elle se greffe sur l'étalonnage final, sans passe en plus.
// attachScreen(grade) ajoute deux uniformes au shader ; si sa forme change trop, la greffe est ignorée et l'image reste normale.
import * as T from 'three';

const MOST = 4, V = new T.Vector3();
export function attachScreen(grade) {
  const m = grade?.material ?? grade, s = m?.fragmentShader; if (!s || m.uniforms.uFxTint) return !!m?.uniforms?.uFxTint; const warp = 'void main(){vec2 uv=vUv,c=uv-.5;', color = /v=mix\(v,vec3\(1\.,\.95,\.98\),uWhite\);/;
  if (!s.includes(warp) || !color.test(s)) return false;
  m.uniforms.uFxTint = { value: new T.Vector4(1, 1, 1, 1) }; m.uniforms.uFxHeat = { value: Array.from({ length: MOST }, () => new T.Vector4(0, 0, 0, 0)) };
  m.fragmentShader = s.replace(warp, `uniform vec4 uFxTint,uFxHeat[${MOST}];${warp}for(int i=0;i<${MOST};i++){vec4 h=uFxHeat[i];if(h.w>.001){vec2 d=(uv-h.xy)*vec2(uAspect,.72);float k=smoothstep(1.,.15,length(d)/h.z)*h.w;uv+=(vec2(n2(uv*vec2(38.,24.)+vec2(0.,-uTime*3.4)),n2(uv*vec2(30.,20.)+vec2(7.,-uTime*2.9)))-.5)*.011*k;}}`)
    .replace(color, x => `{float fl=dot(v,vec3(.2126,.7152,.0722));v=max(mix(vec3(fl),v,uFxTint.w)*uFxTint.rgb,0.);}${x}`); m.needsUpdate = true; if (grade.uniforms && grade.uniforms !== m.uniforms) Object.assign(grade.uniforms, { uFxTint: m.uniforms.uFxTint, uFxHeat: m.uniforms.uFxHeat }); return true;
}
// À chaque image. heats : liste de fx.heats ; mood : { sat, tint } ou null ; motion : 0 coupe le trouble de l'air.
export function drawScreen(grade, camera, heats, mood, motion, dt) {
  const u = (grade?.material ?? grade)?.uniforms; if (!u?.uFxTint) return; const k = Math.min(1, dt * 5), t = u.uFxTint.value, c = mood?.tint ?? [1, 1, 1]; t.x += (c[0] - t.x) * k; t.y += (c[1] - t.y) * k; t.z += (c[2] - t.z) * k; t.w += ((mood?.sat ?? 1) - t.w) * k;
  for (let i = 0; i < MOST; i++) { const h = heats[heats.length - 1 - i], o = u.uFxHeat.value[i]; if (!h || !motion) { o.w = 0; continue; } V.set(h.x, h.y, h.z); const d = V.distanceTo(camera.position); V.project(camera); const q = h.t / h.seconds; o.set(V.x * 0.5 + 0.5, V.y * 0.5 + 0.5, h.r / (d * Math.tan(camera.fov * Math.PI / 360) * 2) * 1.25, V.z < 1 ? h.k * Math.min(1, q * 6) * (1 - q) * Math.min(1, motion) : 0); }
}
