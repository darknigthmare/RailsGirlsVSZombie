// Caméra de jeu, dans le repère de la plateforme (app.carrier) : arrière classique en combat, portrait à l'écran titre.
import * as T from 'three';

export function updateCamera(app, dt, step) {
  const { view: v, camera: c, carrier, options, pointer } = app, t = app.time, p = app.game.pilot, portrait = innerWidth < innerHeight; let pos, look, fov = 55;
  if (app.title) { const a = Math.sin(t * 0.12) * 0.16; pos = [0.35 + Math.sin(a) * 2.4, 1.42, 4.4]; look = portrait ? [1.1, 1.3, 1.9] : [0.5, 1.22, 1.9]; fov = 42; }
  else if (app.mode === 'fight') { const f = (pointer.x / innerWidth - 0.5) * 2, h = pointer.y / innerHeight - 0.5; pos = [0.66, 2.7, 3.55]; look = [0.4 + f * 1.8, 1.55 - h * 0.9, -14]; }
  else { const a = t * 0.05; pos = [Math.sin(a) * 9 - p.x, 4.6, 6]; look = [Math.sin(a) * 4 - p.x, 1.5, -14]; }
  const key = app.title ? 't' : app.mode, k = app.cut === key ? 1 - Math.exp(-dt * 9) : 1; app.cut = key; v.pos.lerp(carrier.localToWorld(new T.Vector3(...pos)), k); v.look.lerp(carrier.localToWorld(new T.Vector3(...look)), k);
  c.position.copy(v.pos); c.lookAt(v.look); if (c.fov !== fov) { c.fov = fov; c.updateProjectionMatrix(); }
  const s = app.shake * app.shake * options.motion; app.shake = Math.max(0, app.shake - step * 2.6); c.position.x += Math.sin(t * 71) * 0.05 * s; c.position.y += Math.sin(t * 83 + 1) * 0.05 * s; c.rotation.z += Math.sin(t * 57) * 0.011 * s + (app.mode === 'fight' ? -p.v * 0.0016 * options.motion : 0); c.updateMatrixWorld();
}
