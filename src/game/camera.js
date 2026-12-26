// Caméra de jeu, dans le repère de la plateforme (app.carrier). Six cadrages au choix (app.options.camera), tir précis à 1,4×, et quelques plans courts :
// titre, boutique, arrivée du boss, victoire. La visée se calcule sur app.view, sans la secousse : le tremblement ne dévie jamais le tir.
import * as T from 'three';

// Position et regard pour la plateforme à l'arrêt ; fov vertical. Le pont est à 0,72 m : 2,7 m donne les 1,9 m de la page 03.
export const CAMERAS = {
  CAM001: { name: 'Arrière classique', pos: [0.66, 2.7, 3.55], look: [0.4, 1.55, -14], fov: 55, sway: 1.8 },
  CAM002: { name: 'Proche', pos: [0.6, 2.5, 2.65], look: [0.35, 1.5, -14], fov: 50, sway: 2 },
  CAM003: { name: 'Tactique large', pos: [0.2, 4.1, 5.5], look: [0.1, 0.9, -14], fov: 70, sway: 1.3 },
  CAM004: { name: 'Épaule droite', pos: [1.35, 2.45, 2.3], look: [1.1, 1.6, -14], fov: 52, sway: 2 },
  CAM005: { name: 'Épaule gauche', pos: [-1.35, 2.45, 2.3], look: [-1.1, 1.6, -14], fov: 52, sway: 2 },
  CAM006: { name: 'Première personne', pos: [0, 2.12, 0.62], look: [0, 1.7, -14], fov: 65, sway: 3 }
};
const near = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k, zoomed = (fov, z) => 2 * Math.atan(Math.tan(fov * Math.PI / 360) / z) * 180 / Math.PI, V = new T.Vector3();

export function updateCamera(app, dt, step) {
  const { view: v, camera: c, carrier, options, pointer } = app, t = app.time, g = app.game, p = g.pilot, portrait = innerWidth < innerHeight, own = app.world?.view ?? {}, still = options.motion < 0.5, fight = app.mode === 'fight';
  let pos, look, fov = 55, pace = 9, focus = null, key = app.title ? 't' : app.mode; const won = app.mode === 'end' && g.phase === 'victory';
  if (won) {
    // Victoire : la caméra s'élève et découvre la ville derrière elle.
    app.wonAt ??= t; const q = Math.min(1, (t - app.wonAt) / 14), e = still ? 0 : q * q * (3 - 2 * q), a = -0.5 + e * 0.75;
    pos = own.victory?.pos ?? [0.9 + Math.sin(a) * 2.5, 1.5 + e * 0.9, 4.3 + e * 1.3]; look = own.victory?.look ?? [0.5, 1.3 + e * 0.5, 1.9 - e * 5]; fov = 42 + e * 8; focus = { at: Math.hypot(pos[0] - 1.15, pos[2] - 1.95), amount: 0.75 * (1 - e * 0.6) }; key = 'v';
  } else if (app.title) { const a = Math.sin(t * 0.12) * 0.16 * (still ? 0 : 1); pos = own.title?.pos ?? [0.35 + Math.sin(a) * 2.4, 1.42, 4.4]; look = own.title?.look ?? (portrait ? [1.1, 1.3, 1.9] : [0.5, 1.22, 1.9]); fov = 42; focus = { at: Math.hypot(pos[0] - 1.15, pos[2] - 1.95), amount: 0.8 }; }
  else if (fight) {
    const m = CAMERAS[options.camera] ?? CAMERAS.CAM001, f = (pointer.x / innerWidth - 0.5) * 2, h = pointer.y / innerHeight - 0.5, z = app.precise ? 1 : 0; app.zoom = (app.zoom ?? 0) + (z - (app.zoom ?? 0)) * (still ? 1 : 1 - Math.exp(-dt * 14));
    pos = [...m.pos]; look = [m.look[0] + f * m.sway, m.look[1] - h * 0.9, m.look[2]]; fov = zoomed(portrait ? Math.min(78, m.fov * 1.25) : m.fov, 1 + 0.4 * app.zoom); pace = 12;
    // Grand Siège : la caméra domine la plateforme et plonge ; le haut de l'image garde l'horizon, le milieu montre la foule. Réticule bas : elle passe par-dessus la tourelle et regarde le pied du mur.
    if (g.grand) { const lean = Math.max(0, Math.min(1, (h - 0.02) / 0.42)), e = lean * lean * (3 - 2 * lean), first = m === CAMERAS.CAM006, up = first ? 0.5 : 2.5; pos = [m.pos[0] * 1.25, m.pos[1] + up + e * (first ? 0.4 : 0.9), m.pos[2] + (first ? -0.3 : 0.55) - e * (first ? 1.6 : 4.3)]; look = [look[0] * 1.15, pos[1] - 5 - h * 5 - e * 13, m.look[2] + e * 3]; fov = zoomed(portrait ? 84 : m.fov + 9, 1 + 0.4 * app.zoom); }
    // Le boss entre : 1,8 s de regard vers lui, sans jamais prendre la main au joueur. Coupé en mouvements réduits.
    const b = g.boss, k = !still && g.phase === 'boss' && b && g.bossTime < 1.8 ? Math.sin(Math.min(1, g.bossTime / 1.8) * Math.PI) : 0;
    if (k > 0.001) { const w = carrier.worldToLocal(V.set(b.x, (b.y ?? 0) + (b.h ?? 3.4) * 0.6, b.z)), d = Math.hypot(w.x, w.z) || 1; look = look.map((n, i) => n + ([w.x / d * 14, 1.5 + (w.y - 1.5) * 14 / d, w.z / d * 14][i] - n) * k * 0.75); fov -= 13 * k; }
  } else { const a = still ? 0.6 : t * 0.05; pos = own[app.mode]?.pos ?? own.shop?.pos ?? [Math.sin(a) * 9 - (own.free ? 0 : p.x * Math.cos(p.yaw)), 4.6, 6]; look = own[app.mode]?.look ?? own.shop?.look ?? [Math.sin(a) * 4 - (own.free ? 0 : p.x * Math.cos(p.yaw)), 1.5, -14]; if (own.shop?.sway && !still) { pos = [pos[0] + Math.sin(a * 2) * own.shop.sway, pos[1], pos[2]]; } }
  if (!won) app.wonAt = null;
  // Deux lissages : le cadrage dans le repère de la plateforme, et la plateforme elle-même. Une courbe ou un changement d'étage ne fait pas décrocher la visée.
  const cut = app.cut !== key || !v.base; app.cut = key; const k = cut ? 1 : 1 - Math.exp(-dt * pace); v.base ??= { p: new T.Vector3(), yaw: 0, a: new T.Vector3(), b: new T.Vector3() }; const B = v.base, far = B.p.distanceTo(carrier.position);
  const follow = cut || far > 40 ? 1 : 1 - Math.exp(-dt * (far > 3 ? 6 : 16)); B.p.lerp(carrier.position, follow); B.yaw = near(B.yaw, carrier.rotation.y, cut || far > 40 ? 1 : 1 - Math.exp(-dt * 11)); B.a.lerp(V.set(...pos), k); B.b.lerp(V.set(...look), k);
  const cy = Math.cos(B.yaw), sy = Math.sin(B.yaw), world = (o, l) => o.set(B.p.x + l.x * cy + l.z * sy, B.p.y + l.y, B.p.z - l.x * sy + l.z * cy); world(v.pos, B.a); world(v.look, B.b);
  c.position.copy(v.pos); c.lookAt(v.look); v.fov = cut ? fov : (v.fov ?? fov) + (fov - (v.fov ?? fov)) * (1 - Math.exp(-dt * 14)); if (Math.abs(c.fov - v.fov) > 0.01) { c.fov = v.fov; c.updateProjectionMatrix(); }
  if (app.post) app.post.focus = focus;
  const s = app.shake * app.shake * options.motion * (1 - 0.5 * (app.zoom ?? 0)); app.shake = Math.max(0, app.shake - step * 2.6); c.position.x += Math.sin(t * 71) * 0.05 * s; c.position.y += Math.sin(t * 83 + 1) * 0.05 * s; c.rotation.z += Math.sin(t * 57) * 0.011 * s + (fight && !still ? -p.v * 0.0016 * options.motion : 0); c.updateMatrixWorld();
}
