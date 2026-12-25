// Voie ferrée qui suit track.at(u) : rails, traverses, éclisses et heurtoirs. Ajoute tout au Kit fourni. open : bouts sans heurtoir ('min', 'max'), là où la voie rejoint un aiguillage.
import * as T from 'three';

export function railKit(kit, track, { rail, rust, wood, hazard }, { sleeper = 0.65, margin = 1.6, random = Math.random, open = [] } = {}) {
  const from = track.min - (track.loop ? 0 : margin), to = track.max + (track.loop ? 0 : margin), at = u => { const k = Math.max(track.min, Math.min(track.max, u)), p = track.at(k), o = u - k; return { x: p.x + Math.cos(p.yaw) * o, y: p.y ?? 0, z: p.z - Math.sin(p.yaw) * o, yaw: p.yaw }; };
  const steps = Math.ceil((to - from) / 0.8);
  for (let i = 0; i < steps; i++) {
    const a = at(from + (to - from) * i / steps), b = at(from + (to - from) * (i + 1) / steps), l = Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z) + 0.02, yaw = Math.atan2(-(b.z - a.z), b.x - a.x), tilt = Math.atan2(b.y - a.y, Math.hypot(b.x - a.x, b.z - a.z)), x = (a.x + b.x) / 2, y = (a.y + b.y) / 2, z = (a.z + b.z) / 2;
    for (const s of [-0.72, 0.72]) { const ox = Math.sin(yaw) * s, oz = Math.cos(yaw) * s; for (const [m, h, w, dy] of [[rail, 0.05, 0.075, 0.235], [rust, 0.12, 0.03, 0.16], [rust, 0.03, 0.17, 0.1]]) { const g = new T.BoxGeometry(l, h, w); g.rotateZ(tilt); g.rotateY(yaw); g.translate(x + ox, y + dy, z + oz); kit.add(g, m); } }
  }
  for (let u = from; u <= to; u += sleeper) { const p = at(u); kit.box(wood, 0.24, 0.12, 2.15, p.x, p.y + 0.05, p.z, 0, p.yaw + (random() - 0.5) * 0.05, 0); }
  if (!track.loop && hazard) for (const e of [from - 0.3, to + 0.3]) { if (open.includes(e < from ? 'min' : 'max')) continue; const p = at(e); kit.box(hazard, 0.45, 0.85, 1.9, p.x, p.y + 0.45, p.z, 0, p.yaw, 0); }
}
