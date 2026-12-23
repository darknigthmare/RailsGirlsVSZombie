// Couche d'écran des effets : air troublé par la chaleur et humeur de couleur (gel, silence). Le calcul vit dans l'étalonnage final (gradePass, gi/image.js) ; ici, on remplit ses deux réglages.
// attachScreen(grade) dit si l'étalonnage les connaît. Un étalonnage qui ne les a pas garde une image normale.
import * as T from 'three';

const V = new T.Vector3(), uniformsOf = grade => (grade?.material ?? grade)?.uniforms;
export const attachScreen = grade => { const u = uniformsOf(grade); return !!(u?.uFxTint && u.uFxHeat); };
// À chaque image. heats : liste de fx.heats ; mood : { sat, tint } ou null ; motion : 0 coupe le trouble de l'air.
export function drawScreen(grade, camera, heats, mood, motion, dt) {
  if (!attachScreen(grade)) return; const u = uniformsOf(grade), k = Math.min(1, dt * 5), t = u.uFxTint.value, c = mood?.tint ?? [1, 1, 1], tan = Math.tan(camera.fov * Math.PI / 360) / (camera.zoom || 1); t.x += (c[0] - t.x) * k; t.y += (c[1] - t.y) * k; t.z += (c[2] - t.z) * k; t.w += ((mood?.sat ?? 1) - t.w) * k;
  u.uFxHeat.value.forEach((o, i) => { const h = heats[heats.length - 1 - i]; if (!h || !motion) { o.w = 0; return; } V.set(h.x, h.y, h.z); const d = Math.max(0.1, V.distanceTo(camera.position)); V.project(camera); const q = h.t / h.seconds; o.set(V.x * 0.5 + 0.5, V.y * 0.5 + 0.5, h.r / (d * tan * 2) * 1.25, V.z < 1 ? h.k * Math.min(1, q * 6) * Math.max(0, 1 - q) * Math.min(1, motion) : 0); });
}
