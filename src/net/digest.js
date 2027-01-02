// Somme de contrôle de l'état d'une partie : bits exacts des nombres, sans arrondi. Deux machines d'accord ont la même ; un seul écart la change.
const f = new Float64Array(1), u = new Uint32Array(f.buffer);
export function digest(s) {
  let a = 0x811c9dc5, b = 0x1b873593; const add = v => { f[0] = typeof v === 'number' ? v + 0 : v ? 1 : 0; a = Math.imul(a ^ u[0], 16777619); a = Math.imul(a ^ u[1], 16777619); b = Math.imul(b ^ (a >>> 7), 2246822519) + u[0] | 0; };
  const text = t => { for (let i = 0; i < t.length; i++) add(t.charCodeAt(i)); }, body = p => { add(p.x); add(p.z); add(p.hp); }, seat = (p, g, more) => { body(p); add(p.u); add(p.v); add(g.ammo); add(g.heat); add(g.reload); more.forEach(add); };
  text(s.phase); for (const v of [s.day, s.time, s.left ?? 0, s.credits, s.charge, s.nextId, s.superCharge, s.stats.shots, s.stats.hits, s.stats.kills, s.stats.damage, s.queue.length, s.shotsInFlight.length, s.zones.length, s.telegraphs.length]) add(v);
  seat(s.pilot, s.gun, [s.energy, s.signature, s.active.cooldown]); if (s.second) { const o = s.second.own; seat(o.pilot, o.gun, [o.energy, o.signature, o.active.cooldown, s.second.down, s.lead.down]); }
  for (const g of s.gens) { add(g.uid); body(g); add(g.rank); } for (const o of s.foes) { add(o.uid); body(o); add(o.heading); } for (const p of s.projectiles) body({ ...p, hp: p.t }); for (const [k, n] of Object.entries(s.cards)) { text(k); add(n); } for (const o of s.stalls) { add(o.price); add(o.sold); } for (const o of s.offers) text(o.id);
  return (a >>> 0).toString(16).padStart(8, '0') + (b >>> 0).toString(16).padStart(8, '0');
}
