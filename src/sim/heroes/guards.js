// Celles qui tiennent la ligne : Raven, Elena, Rebecca, Sasha, Freya.
import { dist } from '../core.js';
import { K, aimGen, aimPoint, alive, burst, chill, every, freeze, gap, heal, local, shield, shove, signaturePower, skillPower, strike, targetable, threat, weakest } from '../cards/tools.js';
export default {
  Raven: {
    passive: { on: { genHit: (s, c) => { if (dist(s.pilot, c.gen) < 9.5 && Math.abs(s.pilot.x - c.gen.x) < 6) c.value *= 0.85; } } },
    // Le blindage se déploie d'un coup : il renvoie ce qui touchait déjà le réseau, puis couvre les générateurs. À l'abri, elle tire mieux.
    active: { seconds: 4, start: s => { const f = threat(s); if (f) burst(s, f, 6, 260 * skillPower(s), { source: 'skill', push: 4, stun: 0.6, kind: 'bulwark' }); }, effect: { stats: { noGrip: 1, damage: 0.5, cooling: 0.3 }, on: { pilotHit: (s, c) => { c.value *= 0.3; }, genHit: (s, c) => { c.value *= 0.5; } } } },
    signature: { seconds: 5, effect: { stats: { pierce: 2, fullPierce: 1, ignorePlates: 1, damage: (s, c) => (!c || c.source === 'main' ? 3.3 * signaturePower(s) - 1 : 0) } } },
    // Le carreau traverse tout ce qui suit l'envahisseur.
    defense: { damage: 900, use: (s, f, p) => { const at = local(s, f), l = Math.hypot(at.front, at.side) || 1; s.emit('line', { a: { x: s.pilot.x, y: 1.5, z: s.pilot.z }, b: { x: f.x, y: 1.2, z: f.z }, width: 0.2, element: null, kind: 'bolt' }); for (const o of targetable(s)) { const b = local(s, o), along = (b.front * at.front + b.side * at.side) / l, off = Math.abs(b.front * at.side - b.side * at.front) / l; if (o !== f && along > 0 && along < 30 && off < 0.8 + o.r) strike(s, o, 400 * p, { source: 'defend' }); } } }
  },
  Elena: {
    passive: { stats: { repairPrice: -0.15 } },
    // Le tour de clé profite aussi au canon : mieux réglé pendant 8 s.
    active: { start: (s, input) => { const g = aimGen(s, input); if (g) heal(s, g, g.max * 0.15 * skillPower(s)); s.buff('H005-T', 8, { id: 'H005-T', stats: { damage: 0.85, cooling: 0.4 } }); } },
    // Un seul miracle par partie. Ensuite, ou si rien n'est détruit, elle resserre les boulons de tout le réseau.
    signature: { seconds: 1, start: s => {
      const lost = s.gens.filter(g => g.hp <= 0).sort((a, b) => b.charge - a.charge)[0];
      if (lost && !K(s).miracle) { K(s).miracle = true; lost.hp = lost.max * Math.min(1, 0.4 * signaturePower(s)); s.lostToday = Math.max(0, (s.lostToday ?? 0) - 1); s.emit('revive', { gen: lost }); }
      else for (const g of alive(s)) heal(s, g, g.max * 0.18 * signaturePower(s));
      s.buff('H005-S', 8, { id: 'H005-S', stats: { fireRate: 0.8 } });
    } },
    defense: { damage: 480, text: 'clé à choc qui resserre aussi la plateforme', use: (s, f, p) => { heal(s, s.pilot, 6 * p); s.stun(f, 0.8); } }
  },
  Rebecca: {
    passive: { on: { genHit: (s, c) => { if (c.gen === weakest(s)) c.value *= 0.8; } } },
    active: { start: (s, input) => { const g = aimGen(s, input); if (!g) return; shield(s, g, 60 * skillPower(s), 15); burst(s, g, 6, 110 * skillPower(s), { source: 'skill', push: 4, stun: 1, kind: 'ward' }); } },
    signature: { seconds: 6, effect: { on: { genDown: (s, c) => { if (!c.saved) { c.saved = true; c.gen.hp = 1; } } } }, start: s => s.emit('shield', { target: s.pilot, points: 0, kind: 'angel' }), step: (s, dt) => { if (every(s, 'angel', 1, dt)) for (const g of alive(s)) burst(s, g, 4.5, 60 * signaturePower(s), { source: 'signature', push: 2, kind: 'ward' }); for (const g of alive(s)) s.healGen(g, 3 * signaturePower(s) * dt); } },
    defense: { damage: 0, use: (s, f, p) => { for (const o of s.inRadius(s.pilot.x, s.pilot.z, 5)) shove(s, o, s.pilot, 6 * p); shield(s, s.pilot, 15 * p, 3); } }
  },
  Sasha: {
    passive: { stats: { charge: 0.1 } },
    active: { seconds: 4, effect: { stats: { fireRate: 0.2 } }, start: s => { const f = threat(s); if (f) burst(s, f, 5, 180 * skillPower(s), { element: 'Électricité', source: 'skill', stun: 0.6, kind: 'pulse' }); const g = s.gun; g.ammo = s.magazine; if (g.reload > 0) { g.reload = 0; s.emit('reloaded', { perfect: false }); } } },
    // Chaque générateur debout se relie à ses deux voisins ; tout ce qui traverse un arc est foudroyé.
    signature: { seconds: 7, step: (s, dt) => {
      if (!every(s, 'reactor', 0.5, dt)) return; const gens = alive(s), links = new Map();
      if (gens.length === 1) links.set('solo', [gens[0], gens[0]]);
      for (const g of gens) for (const o of gens.filter(i => i !== g).sort((a, b) => gap(a, g) - gap(b, g)).slice(0, 2)) links.set(Math.min(g.uid, o.uid) + '-' + Math.max(g.uid, o.uid), [g, o]);
      const hit = new Set(); for (const [a, b] of links.values()) { s.emit('arc', { kind: 'reactor', a: { x: a.x, y: 2.4, z: a.z }, b: { x: b.x, y: 2.4, z: b.z } }); for (const f of targetable(s)) if (away(f, a, b) < 3 + f.r) hit.add(f); }
      for (const f of hit) { strike(s, f, 95 * signaturePower(s), { element: 'Électricité', source: 'signature' }); s.stun(f, 0.15); s.fx.run('arc', { foe: f }); }
    } },
    defense: { damage: 480, text: 'poing chargé, étourdit autour', use: (s, f, p) => burst(s, f, 3, 50 * p, { element: 'Électricité', source: 'defend', stun: 2 }) }
  },
  Freya: {
    passive: { stats: { damage: (s, c) => (c?.foe?.slow > 0 || (c?.foe?.frozenUntil ?? 0) > s.time ? 0.15 : 0) } },
    active: { start: (s, input) => { const p = aimPoint(s, input); burst(s, p, 5, 25 * skillPower(s), { element: 'Glace', source: 'skill', kind: 'frost', each: f => freeze(s, f, 1.2 * skillPower(s)) }); } },
    signature: { seconds: 8, start: s => s.emit('rain', { seconds: s.signature, element: 'Glace' }), step: (s, dt) => { if (every(s, 'storm', 0.5, dt)) for (const f of targetable(s)) { chill(s, f, 0.6, 0.8); s.hurt(f, 3 * signaturePower(s), { source: 'tick', element: 'Glace' }); } } },
    defense: { damage: 800, text: 'hache qui fend et givre', use: (s, f, p) => burst(s, f, 3, 60 * p, { element: 'Glace', source: 'defend', each: o => freeze(s, o, 1.5) }) }
  }
};
// Distance d'un point au segment a–b.
function away(p, a, b) { const dx = b.x - a.x, dz = b.z - a.z, l = dx * dx + dz * dz, t = l ? Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.z - a.z) * dz) / l)) : 0; return Math.hypot(p.x - a.x - dx * t, p.z - a.z - dz * t); }
