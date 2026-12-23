// Aides à la visée, sans DOM : assistance réglable et tir automatique.
const DEG = Math.PI / 180;
export function foePoint(f) {
  const weak = f.open !== false && (f.parts ?? f.weak ?? []).find?.(p => p.zone === 'weak' && !p.off);
  if (weak) { const c = Math.cos(f.heading ?? 0), s = Math.sin(f.heading ?? 0); return { x: f.x + weak.x * c + weak.z * s, y: (f.y ?? 0) + weak.y, z: f.z - weak.x * s + weak.z * c }; }
  return { x: f.x, y: (f.y ?? 0) + (f.crawl ? 0.4 : (f.h ?? 1.8) * 0.66), z: f.z };
}
// amount 0..1. À 1, la visée se cale sur la cible la plus proche du réticule (cône de 14°) ; en dessous, elle n'est que tirée vers elle.
export function assistAim(o, d, foes, amount) {
  if (!(amount > 0)) return d; const limit = (3 + 11 * amount) * DEG; let best = null, least = limit;
  for (const f of foes) {
    if (f.hp <= 0 || f.hidden || f.untouchable || f.aboard) continue; const p = foePoint(f), x = p.x - o.x, y = p.y - o.y, z = p.z - o.z, l = Math.hypot(x, y, z) || 1;
    const dot = (x * d.x + y * d.y + z * d.z) / l, a = Math.acos(Math.min(1, dot)); if (a < least) { least = a; best = { x: x / l, y: y / l, z: z / l }; }
  }
  if (!best) return d; const k = amount >= 1 ? 1 : amount * (1 - (least / limit) ** 2), v = { x: d.x + (best.x - d.x) * k, y: d.y + (best.y - d.y) * k, z: d.z + (best.z - d.z) * k }, l = Math.hypot(v.x, v.y, v.z);
  return { x: v.x / l, y: v.y / l, z: v.z / l };
}
// Le tir automatique part quand la ligne touche un infecté ou passe à moins d'un degré et demi.
export function onTarget(o, d, foes) {
  return foes.some(f => {
    if (f.hp <= 0 || f.hidden || f.untouchable) return false; const p = foePoint(f), x = p.x - o.x, y = p.y - o.y, z = p.z - o.z, along = x * d.x + y * d.y + z * d.z;
    return along > 0 && Math.hypot(x - d.x * along, y - d.y * along, z - d.z * along) < (f.r ?? 0.3) * 1.3 + along * 0.02;
  });
}
// Cible choisie seule, pour jouer au clavier d'une main : la plus proche du réseau.
export const nearest = (foes, pilot) => foes.filter(f => f.hp > 0 && !f.hidden && !f.untouchable && !f.aboard)
  .reduce((m, f) => { const l = Math.hypot(f.x - pilot.x, f.z - pilot.z) - (f.tags?.includes('Élites') || f.boss ? 6 : 0); return !m || l < m.l ? { f, l } : m; }, null)?.f ?? null;
