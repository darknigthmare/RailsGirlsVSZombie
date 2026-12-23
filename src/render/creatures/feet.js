// Appuis au sol : chaque pied porteur reste planté là où il s'est posé, aucun ne s'enfonce ni ne flotte. Cinématique inverse à deux os, appliquée après la pose.
import * as T from 'three';
const V = () => new T.Vector3(), H = V(), K = V(), A = V(), G = V(), N = V(), ax = V(), bend = V(), u = V(), w = V(), qh = new T.Quaternion(), ql = new T.Quaternion(), qs = new T.Quaternion(), d1 = new T.Quaternion(), d2 = new T.Quaternion(), inv = new T.Quaternion();
const PAIR = [['L', 0], ['R', 1]], FOUR = [['FL', 0], ['FR', 1], ['BL', 2], ['BR', 3]], ON = { walk: 1, windup: 1, charge: 1, gallop: 1, stuck: 1, brace: 1, sway: 1, bind: 1, drink: 1, eat: 1, gape: 1, bite: 1, still: 1, spin: 1, husk: 1, fallen: 0, rise: 1 };

export function plant(e, dt) {
  const f = e.foe, b = e.b, four = !!b.legFL, set = four ? FOUR : PAIR; if (!four && !(b.legL && b.shinL && b.footL)) return; const on = ON[f.state ?? 'walk'] && !f.crawl && e.S.gait.always !== 'crawl' && !(f.y > 0.05) && !(f.y < -0.05) && b.hips.position.y > 0.45, lock = e.feet ??= set.map(() => ({ on: false, x: 0, z: 0, ox: 0, oz: 0 }));
  if (!on || dt <= 0) { for (const l of lock) { l.on = false; l.ox = l.oz = 0; } return; }
  const hips = b.hips, J = e.s.J, scale = e.holder.scale.x || 1, c = Math.cos(e.holder.rotation.y), s = Math.sin(e.holder.rotation.y), fast = four && e.speed > (e.S.gait.trot ?? 1.6), limb = [];
  // 1. Où sont les pieds dans la pose ? Les pattes avant suivent le poitrail, les autres le bassin.
  let low = 9, all = 0; for (const [n, i] of set) {
    const leg = b['leg' + n], shin = b['shin' + n], foot = b['foot' + n]; if (!foot || shin.scale.x < 0.5 || leg.scale.x < 0.5) { limb[i] = null; continue; } const chain = []; for (let p = leg.parent; p?.isBone; p = p.parent) chain.push(p);
    const o = limb[i] ??= { q: new T.Quaternion(), h: V(), k: V(), a: V() }; o.q.identity(); o.h.copy(leg.position); for (const p of chain) { o.h.applyQuaternion(p.quaternion).add(p.position); o.q.premultiply(p.quaternion); }
    ql.copy(o.q).multiply(leg.quaternion); o.k.copy(shin.position).applyQuaternion(ql).add(o.h); qs.copy(ql).multiply(shin.quaternion); o.a.copy(foot.position).applyQuaternion(qs).add(o.k); o.rest = J['foot' + n][2]; o.up = o.a.y - o.rest; low = Math.min(low, o.up); all++; o.leg = leg; o.shin = shin; o.foot = foot;
  }
  if (!all) return;
  // 2. Si tous flottent, le bassin descend, sauf pendant la suspension du galop.
  const drop = fast ? 0 : Math.max(0, Math.min(0.3, low)); hips.position.y -= drop;
  for (const [, i] of set) {
    const o = limb[i]; if (!o) continue; const l = lock[i], up = o.up - drop, bears = up < 0.028 && !fast; o.h.y -= drop; o.k.y -= drop; o.a.y -= drop; G.copy(o.a); if (up < 0) G.y = o.rest;
    // 3. Pied porteur : son point d'appui reste fixe dans le monde, puis se relâche en douceur.
    const wx = e.holder.position.x + (o.a.x * c + o.a.z * s) * scale, wz = e.holder.position.z + (-o.a.x * s + o.a.z * c) * scale;
    if (bears) { if (!l.on) { l.on = true; l.x = wx - l.ox; l.z = wz - l.oz; } let dx = l.x - wx, dz = l.z - wz; const m = Math.hypot(dx, dz), max = 0.17 * scale; if (m > max) { dx *= max / m; dz *= max / m; l.x = wx + dx; l.z = wz + dz; } l.ox = dx; l.oz = dz; } else { l.on = false; const k = Math.exp(-dt * 9); l.ox *= k; l.oz *= k; }
    G.x += (l.ox * c - l.oz * s) / scale; G.z += (l.ox * s + l.oz * c) / scale; if (G.distanceToSquared(o.a) < 1e-6) continue; solve(o, G);
  }
}
// Hanche h, genou k, cheville a : replie la jambe pour que la cheville atteigne g ; le genou garde son plan, le pied son orientation.
function solve(o, g) {
  H.copy(o.h); K.copy(o.k); A.copy(o.a); const a = H.distanceTo(K), b = K.distanceTo(A); ax.subVectors(g, H); let d = ax.length(); if (d < 1e-3) return; ax.divideScalar(d); d = Math.min(a + b - 1e-3, Math.max(Math.abs(a - b) + 1e-3, d)); const along = (a * a - b * b + d * d) / (2 * d);
  bend.subVectors(K, H); bend.addScaledVector(ax, -bend.dot(ax)); if (bend.lengthSq() < 1e-6) bend.set(0, 0, 1).addScaledVector(ax, -ax.z); bend.normalize(); N.copy(H).addScaledVector(ax, along).addScaledVector(bend, Math.sqrt(Math.max(0, a * a - along * along)));
  d1.setFromUnitVectors(u.subVectors(K, H).normalize(), w.subVectors(N, H).normalize()); u.subVectors(A, K).normalize().applyQuaternion(d1); w.copy(H).addScaledVector(ax, d).sub(N).normalize(); d2.setFromUnitVectors(u, w);
  // Rotations ramenées dans le repère du parent : leg' = P⁻¹·d1·P·leg, shin' = L'⁻¹·d2·L'·shin.
  qh.copy(o.q); ql.copy(qh).multiply(o.leg.quaternion); qs.copy(ql).multiply(o.shin.quaternion); const foot = qs.clone().multiply(o.foot.quaternion); ql.premultiply(d1); o.leg.quaternion.copy(inv.copy(qh).invert()).multiply(ql); qs.premultiply(d1).premultiply(d2); o.shin.quaternion.copy(inv.copy(ql).invert()).multiply(qs); o.foot.quaternion.copy(inv.copy(qs).invert()).multiply(foot);
}
