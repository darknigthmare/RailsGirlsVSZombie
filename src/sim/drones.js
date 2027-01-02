// Drones du joueur : s.drones = [{ uid, kind, x, y, z, power, left, card? }]. Ils volent, agissent vraiment, et disparaissent à la fin de leur durée.
import { K, alive, every, gap, heal, strike, targetable, threat, weakest } from './cards/tools.js';
export const DRONES = {
  repair: { name: 'Drone réparateur', text: 'Rend 1 point par seconde au générateur le plus faible' }, gun: { name: 'Drone de tir', text: 'Tire sur l’infecté le plus proche du réseau (25 % d’une arme)' },
  harvest: { name: 'Drone de récolte', text: 'Ramasse +10 % de crédits' }, medical: { name: 'Drone médical', text: 'Soigne la plateforme de 1 point par seconde et rend 10 % de protection par jour' },
  neon: { name: 'Tourelle néon', text: 'Arme secondaire fantôme à pleine puissance' }, falcon: { name: 'Falcon Drone', text: 'Fond sur sa proie' }, guard: { name: 'Pocket Guardian', text: 'Écarte les envahisseurs' }
};
const HIT = { gun: { every: 0.5, damage: 38 }, neon: { every: 0.2, damage: 40 }, falcon: { every: 0.4, damage: 60 }, guard: { every: 0.6, damage: 30 } };
// Un drone lié à une carte (card) suit son rang.
export function addDrone(s, kind, { power = 1, life = Infinity, card = null, temporary = life < Infinity } = {}) {
  const d = { uid: s.nextId++, kind, x: s.pilot.x, y: deck(s) + 3, z: s.pilot.z - 1, power, left: life * (1 + (life < Infinity ? s.sum('supportTime') : 0)), card, temporary, t: 0, cooldown: 0.3 };
  s.drones.push(d); s.emit('drone', { drone: d, act: 'in' }); return d;
}
// Une tourelle néon compte comme une arme secondaire (statistique secondaryPower).
const deck = s => s.grand?.map.H ?? 0; // Grand Siège : les drones volent à hauteur du chemin de ronde.
export const dronePower = (s, d) => d.power * (d.kind === 'neon' ? 1 + s.sum('secondaryPower') : 1) * (1 + s.sum('drones')) * (d.card ? Math.max(1, s.rank(d.card)) : 1);
export const harvestBonus = s => { let n = 0; for (const d of s.drones) if (d.kind === 'harvest') n += 0.1 * dronePower(s, d); return n; };
export function stepDrones(s, dt) {
  if (!s.drones.length) return; let ended = false;
  s.drones.forEach((d, i) => {
    if (!DRONES[d.kind]) return; // Drone tenu par une plateforme : elle le pilote elle-même.
    d.t += dt; if ((d.left -= dt) <= 0) { ended = true; s.emit('drone', { drone: d, act: 'out' }); return; }
    const a = d.t * 0.7 + i * 2.4, rest = { x: s.pilot.x + Math.cos(a) * 2.4, z: s.pilot.z - 1.5 + Math.sin(a) * 1.2, y: deck(s) + 3 + (i % 3) * 0.4 }; let goal = rest;
    const go = HIT[d.kind], power = dronePower(s, d);
    if (go) {
      const f = s.focus?.hp > 0 && s.foes.includes(s.focus) ? s.focus : d.goal?.hp > 0 && s.foes.includes(d.goal) && d.t % 1 > dt ? d.goal : (d.goal = threat(s, targetable(s)));
      if (f) goal = d.kind === 'falcon' ? { x: f.x, y: (f.y ?? 0) + f.h, z: f.z } : { x: rest.x + (f.x - rest.x) * 0.35, y: rest.y, z: rest.z + (f.z - rest.z) * 0.35 };
      // Le Scout Drone de Mei reste un éclaireur : il ne tire pas au-delà de 18 m.
      if (f && !(d.hero && gap(f, s.pilot) > 18) && (d.cooldown -= dt) <= 0) { d.cooldown += go.every; if (d.cooldown < 0) d.cooldown = 0; s.emit('drone', { drone: d, act: 'shoot', a: { x: d.x, y: d.y, z: d.z }, b: { x: f.x, y: (f.y ?? 0) + f.h * 0.6, z: f.z } }); strike(s, f, go.damage * power, { source: d.kind === 'neon' ? 'secondary' : 'drone', from: d }); }
    } else if (d.kind === 'repair') {
      const g = weakest(s); if (g && g.hp < g.max) { goal = { x: g.x, y: (s.map.B ?? deck(s)) + 2.6, z: g.z }; if (gap(d, g) < 2.5) { s.healGen(g, power * dt); if (every(s, 'drone' + d.uid, 1, dt)) s.emit('drone', { drone: d, act: 'heal', target: g }); } }
    } else if (d.kind === 'harvest') { const at = K(s).lastKill; if (at && s.time - at.t < 2) goal = { ...at, y: (at.y ?? 0) + 1.2 }; }
    else if (d.kind === 'medical' && s.pilot.hp < s.pilot.max) { goal = { x: s.pilot.x + 0.8, y: deck(s) + 2.2, z: s.pilot.z }; s.healPilot(power * dt); if (every(s, 'drone' + d.uid, 1, dt)) s.emit('drone', { drone: d, act: 'heal', target: s.pilot }); }
    const l = Math.hypot(goal.x - d.x, goal.y - d.y, goal.z - d.z) || 1, v = Math.min(1, (d.kind === 'falcon' ? 16 : 7) * dt / l); d.x += (goal.x - d.x) * v; d.y += (goal.y - d.y) * v; d.z += (goal.z - d.z) * v;
  });
  if (ended) s.drones = s.drones.filter(d => !(d.left <= 0));
}
// Au bilan : les drones médicaux rendent de la protection, les provisoires rentrent.
export function restDrones(s) {
  for (const d of s.drones) if (d.kind === 'medical') { s.armorHp = Math.min(100, (s.armorHp ?? 100) + 10 * dronePower(s, d)); heal(s, s.pilot, 10); }
  s.drones = s.drones.filter(d => !d.temporary);
}
export const hasDrones = s => s.drones.some(d => !d.temporary) && alive(s).length > 0;
