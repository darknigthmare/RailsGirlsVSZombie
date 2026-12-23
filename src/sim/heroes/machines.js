// Celles qui commandent et comprennent : Victoria, Mei, Iris, Bianca, Aurora.
import { clamp } from '../core.js';
import { K, aimFoe, aimPoint, ahead, burst, elite, flyer, isMain, isSecondary, local, reveal, shield, signaturePower, skillPower, strike, targetable, threat } from '../cards/tools.js';
import { addDrone } from '../drones.js';
const shell = (s, p, r, damage, seconds, kind = 'shell', source = 'signature') => s.telegraph({ kind, friendly: true, x: p.x, z: p.z, r, seconds, run: (g, t) => burst(g, t, r, damage, { source, push: 1.5, kind }) });
export default {
  Victoria: {
    // Une cible touchée par une secondaire (ou par sa batterie) reste désignée 4 s.
    passive: { stats: { damage: (s, c) => (c?.area ? 0.1 : 0) + ((c?.foe?.ranged ?? 0) > s.time && isMain(c) ? 0.25 : 0) }, on: { hit: (s, c) => { if (isSecondary(c) || c.source === 'drone') c.foe.ranged = s.time + 4; } } },
    // Les secondaires tirent sur sa cible ; la batterie d'appui ajoute un obus léger par seconde.
    active: { seconds: 6, start: (s, input) => { s.focus = aimFoe(s, input); s.focusLeft = s.active.left; K(s).battery = 0.2; if (s.focus) s.emit('mark', { foe: s.focus, kind: 'order', seconds: s.active.left }); }, step: (s, dt) => {
      const k = K(s); if (!s.focus) { s.focus = threat(s); s.focusLeft = s.active.left; } if ((k.battery -= dt) > 0 || !s.focus) return; k.battery = 1; s.emit('launch', { projectile: { kind: 'shell', x: s.focus.x, y: 12, z: s.focus.z, vx: 0, vy: -30, vz: 0, life: 0.4 } }); burst(s, s.focus, 2, 75 * skillPower(s), { source: 'secondary', kind: 'shell' });
    } },
    signature: { seconds: 4, start: s => { K(s).shells = { left: 5, wait: 0 }; }, step: (s, dt, input) => { const k = K(s).shells; if (!k?.left || (k.wait -= dt) > 0) return; k.left--; k.wait = 0.7; shell(s, aimPoint(s, input), 4, 210 * signaturePower(s), 0.5); } },
    // La parade annule les coups pendant une seconde, puis vient la riposte.
    defense: { damage: 600, use: s => { s.ghost = Math.max(s.ghost ?? 0, s.time + 1); s.emit('shield', { target: s.pilot, points: 0, kind: 'parry' }); } }
  },
  Mei: {
    passive: { on: { setup: escort, dayStart: escort } },
    active: { seconds: 10, start: s => reveal(s, s.active.left * skillPower(s)), effect: { stats: { damage: (s, c) => (c?.foe && elite(c.foe) ? 0.1 : 0) } } },
    signature: { seconds: 12, start: s => { for (let i = 0; i < 8; i++) addDrone(s, 'gun', { life: s.signature, power: 0.42 * signaturePower(s) }); } },
    defense: { damage: 320, text: 'petit gardien qui écarte les envahisseurs 6 s', use: (s, f, p) => { addDrone(s, 'guard', { life: 6, power: p }); s.buff('guard', 6, { id: 'guard', stats: { noGrip: 1 } }); } }
  },
  Iris: {
    passive: { stats: { damage: (s, c) => (c?.foe && (s.stats.killsBy[c.foe.id] ?? 0) >= 50 ? 0.1 : 0) } },
    // Le relevé donne PV, résistances et faiblesse : les résistances ne protègent plus la cible analysée.
    active: { seconds: 8, start: s => { reveal(s, s.active.left); for (const f of targetable(s)) { f.scanned = s.time + s.active.left; } }, effect: { stats: { damage: s => 0.1 * skillPower(s) }, on: { hit: (s, c) => { const cut = c.element && c.foe.scanned > s.time ? c.foe.resist?.[c.element] ?? 0 : 0; if (cut > 0 && cut < 1) c.value /= 1 - cut; } } } },
    // Genesis est dans chaque corps : la rupture coupe mutations et réparation, et entame tout ce qui en vivait.
    signature: { seconds: 6, start: s => {
      s.emit('burst', { x: s.pilot.x, z: s.pilot.z, r: 40, element: 'Genesis', kind: 'breaker' });
      for (const f of targetable(s)) { f.mutation = null; f.noRegen = s.time + 30; f.regen = 0; strike(s, f, f.boss ? 500 : (elite(f) ? 0.2 : 0.45) * f.max * signaturePower(s), { source: 'signature' }); }
    }, effect: { stats: { foeDamage: -0.4 }, on: { spawn: (s, c) => { c.foe.mutation = null; } } } },
    defense: { damage: 340, text: 'désoriente l’envahisseur et ses voisins', use: (s, f, p) => burst(s, f, 4, 50 * p, { element: 'Genesis', source: 'defend', stun: 2 }) }
  },
  Bianca: {
    // Les volants sont annoncés deux secondes avant leur entrée (événement incoming).
    passive: { stats: { damage: (s, c) => (c?.foe && flyer(c.foe) ? 0.3 : 0) }, on: { step: s => { for (const q of s.queue) { if (q.at > s.dayTime + 2) break; if (!q.told && ['Z034', 'Z035'].includes(q.id)) { q.told = true; s.emit('incoming', { id: q.id, x: q.x, z: q.z, seconds: q.at - s.dayTime, flyer: true }); } } } } },
    // Une passe de mitrailleuse, du premier plan vers le fond, le long de la ligne visée.
    active: { seconds: 1.4, start: (s, input) => { const p = local(s, aimPoint(s, input)), a = Math.atan2(p.side, p.front); K(s).strafe = { a, last: -1 }; const at = n => { const q = ahead(s, Math.cos(a) * n, Math.sin(a) * n); return { x: q.x, y: 0, z: q.z }; }; s.emit('line', { a: at(4), b: at(40), width: 3, element: null, kind: 'strafe', seconds: s.active.left }); }, step: s => {
      const k = K(s).strafe; if (!k) return; const total = 1.4 * (1 + s.sum('skillDuration')), n = clamp(Math.floor((1 - s.active.left / total) * 9), 0, 8);
      while (k.last < n) { k.last++; const q = ahead(s, Math.cos(k.a) * (6 + k.last * 4), Math.sin(k.a) * (6 + k.last * 4)); burst(s, q, 2.6, 190 * skillPower(s), { source: 'skill', kind: 'strafe' }); }
    } },
    signature: { seconds: 6, start: s => { K(s).missiles = { left: 3, wait: 0 }; }, step: (s, dt, input) => {
      const k = K(s).missiles; if (!k) return; k.aim = aimPoint(s, input); if (!k.left || (k.wait -= dt) > 0) return; k.left--; k.wait = 1.6; const p = s.pilot, power = signaturePower(s);
      s.launch({ kind: 'missile', source: 'none', x: p.x, y: 6, z: p.z, vx: 0, vy: 4, vz: -14, r: 0.1, life: 4, damage: 0, struck: [], step: (g, m, h) => { const t = K(g).missiles?.aim ?? k.aim, dx = t.x - m.x, dy = 0.4 - m.y, dz = t.z - m.z, l = Math.hypot(dx, dy, dz) || 1, turn = Math.min(1, h * 7); m.vx += (dx / l * 24 - m.vx) * turn; m.vy += (dy / l * 24 - m.vy) * turn; m.vz += (dz / l * 24 - m.vz) * turn; if (l < 1) m.life = 0; }, onEnd: (g, m) => burst(g, m, 5, 330 * power, { source: 'signature', push: 2, kind: 'missile' }) });
    } },
    defense: { damage: 300, text: 'faucon mécanique qui fond sur sa proie', use: (s, f, p) => { addDrone(s, 'falcon', { life: 5, power: p }); s.push(f, 0, -5); } }
  },
  Aurora: {
    passive: { stats: { damage: (s, c) => (!c || isMain(c) ? 0.02 * (s.bondDays ?? 0) : 0) }, on: { dayStart: s => { const k = K(s); if (k.bond !== s.weapon) { k.bond = s.weapon; s.bondDays = 0; } }, dayEnd: s => { s.bondDays = (s.bondDays ?? 0) + 1; } } },
    // Chaque projectile bu refroidit le canon ; le champ protège aussi le générateur le plus exposé.
    active: { seconds: 3, start: s => { const g = s.gun; g.heat = Math.max(0, g.heat - 25); for (const o of s.gens) if (o.hp > 0) shield(s, o, 8 * skillPower(s), s.active.left + 3); burst(s, s.pilot, 6, 90 * skillPower(s), { element: 'Plasma', source: 'skill', push: 2 }); }, step: s => { for (const p of s.shotsInFlight) if (!p.dead && p.t > 0.35) { p.dead = true; s.gun.heat = Math.max(0, s.gun.heat - 15); s.emit('burst', { x: p.x, z: p.z, r: 0.8, element: 'Plasma', kind: 'absorb' }); } } },
    signature: { seconds: 6, start: () => {} },
    defense: { damage: 900, text: 'gantelet à plasma, souffle autour', use: (s, f, p) => burst(s, f, 3, 90 * p, { element: 'Plasma', source: 'defend', push: 2 }) }
  }
};
// Le Scout Drone de Mei la suit partout ; perdu, il est reconstruit le lendemain.
function escort(s) { if (!s.drones.some(d => d.kind === 'gun' && !d.temporary)) addDrone(s, 'gun').hero = s.hero; }
