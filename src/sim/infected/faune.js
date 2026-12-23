// D — Faune : la bête garde sa façon de chasser.
import { set, go, gap, goalOf, inReach, strike, camp, clamp, face, floor, rush, open, away, drop, nearest, allies, elite, leave, sink, loud } from './kit.js';

const FLY = { floats: true, spawn(s, f) { f.y = (f.y ?? 0) + 4 + f.seed * 2; f.high = f.y; set(f, 'fly'); f.orbit = f.seed * 6.28; } };
// Course en ligne : blesse chaque installation une fois par passage. Renvoie vrai quand la ligne est finie.
function sweep(s, f, dt, speed, damage, pilotDamage, length) {
  rush(s, f, speed, dt); f.run = (f.run ?? 0) + speed * dt; f.struck ??= [];
  for (const g of [...s.targets(), s.pilot]) if (!f.struck.includes(g) && gap(g, f) < f.r + 1.1) { f.struck.push(g); strike(s, f, g, g === s.pilot ? pilotDamage : damage);
    s.emit('slam', { x: f.x, z: f.z, small: true }); if (g === s.pilot) f.run = length; }
  for (const o of s.foes) if (o !== f && !o.boss && !o.heavy && !o.y && gap(o, f) < f.r + o.r + 0.2) { o.x += (o.x < f.x ? -1 : 1) * 3 * dt; }
  if (f.run < length) return false; f.run = 0; f.struck = null; return true;
}
export default {
  // La meute court plus vite ensemble : +8 % par compagnon à moins de 7 m.
  Z031: {
    acts: { pounce: { seconds: 0.6, wait: 3, first: 0.4, when: (s, f) => inReach(s, f, 2.5), go(s, f) { const g = goalOf(s, f), l = gap(g, f); if (l > 1.2) away(f, g, 1.2 - l);
      strike(s, f, g, f.dps * 2.4); } } },
    walk(s, f, dt) { if (inReach(s, f)) return false; const pack = f.desync > 0 ? 0 : s.foes.reduce((n, o) => n + (o !== f && o.id === 'Z031' && gap(o, f) < 7 ? 1 : 0), 0);
      go(s, f, goalOf(s, f), dt, 1 + Math.min(3, pack) * 0.08); return true; }
  },
  // Choisit le côté que la pilote ne regarde pas, passe derrière, puis revient de travers.
  Z032: {
    acts: { bite: { seconds: 0.7, wait: 3, first: 0.3, when: inReach, go(s, f) { if (inReach(s, f)) strike(s, f, goalOf(s, f), f.dps * 2.6); } } },
    walk(s, f, dt) {
      const g = goalOf(s, f), l = gap(g, f); if (l < 5 || f.round) return false; f.flank ??= s.pilot.x > 0.5 ? -1 : s.pilot.x < -0.5 ? 1 : f.side; const a = Math.atan2(f.x - g.x, f.z - g.z),
        b = f.flank * Math.PI * 0.5; const turn = Math.atan2(Math.sin(b - a), Math.cos(b - a));
      if (Math.abs(turn) < 0.35 || f.age > 9) { f.round = true; return false; } const t = a + clamp(turn, -0.5, 0.5), out = Math.max(6, l - 1.5);
        go(s, f, { x: clamp(g.x + Math.sin(t) * out, -s.map.bounds.x - 1, s.map.bounds.x + 1), z: g.z + Math.cos(t) * out }, dt, 1.1);
        if (l < 7 && Math.abs(f.x) > s.map.bounds.x - 1.5) f.round = true; return true;
    }
  },
  // Vingt rats, une seule cible. Une balle n'en tue que quelques-uns ; le feu et les zones prennent toute la nappe.
  Z033: { tick(s, f) { f.count = Math.max(1, Math.ceil(20 * f.hp / f.max)); for (let i = 0; i < f.parts.length; i++) f.parts[i].off = i >= f.count; }, hit(s, f, c) { if (c.area || c.element === 'Feu') c.value *= 2; else c.value = Math.min(c.value, f.max * 0.36); } },
  // Tourne en hauteur, pique sur la visière, remonte. Après trois piqués, il s'en prend au réseau.
  Z034: {
    ...FLY,
    acts: { dive: { seconds: 0.8, wait: 4, first: 1.5, in: 'fly', when: (s, f) => gap(f, f.dives >= 3 ? goalOf(s, f) : s.pilot) < 16, during(s, f, dt) { f.y += 0.6 * dt; },
      go(s, f) { f.prey = f.dives >= 3 ? goalOf(s, f) : s.pilot; set(f, 'dive'); } } },
    states: {
      fly(s, f, dt) { f.orbit += dt * 0.9 * f.side; const p = s.pilot, a = f.orbit, goal = { x: p.x + Math.sin(a) * 8, z: p.z - 9 + Math.cos(a) * 4 }; go(s, f, goal, dt);
        f.y += clamp(f.high + Math.sin(f.age * 2) * 0.4 - f.y, -1, 1) * 3 * dt; },
      dive(s, f, dt) { const g = f.prey, l = gap(g, f), goalY = (g.y ?? 0) + (g === s.pilot ? 1.7 : 1); face(f, g, dt, 14); const v = 11 * dt; if (l > 0.7) away(f, g, -Math.min(l, v));
        f.y += clamp(goalY - f.y, -1, 1) * Math.min(Math.abs(goalY - f.y), 9 * dt); if ((l <= 0.8 && Math.abs(goalY - f.y) < 0.4) || f.t > 3) { f.dives = (f.dives ?? 0) + 1;
        if (g === s.pilot) { strike(s, f, g, 3); s.emit('visor', { foe: f, seconds: 3 }); } else strike(s, f, g, 8); set(f, 'fly'); } }
    }
  },
  // S'oriente au bruit : le tir l'attire sur la pilote, le silence la rend lente et perdue.
  Z035: {
    ...FLY,
    acts: { latch: { seconds: 0.7, wait: 2.5, first: 0.5, in: 'fly', when: (s, f) => gap(f, f.prey ?? goalOf(s, f)) < 2.2, go(s, f) { const g = f.prey ?? goalOf(s, f);
      if (gap(g, f) < 3.4) strike(s, f, g, g === s.pilot ? 3 : 7); set(f, 'fly'); } } },
    states: { fly(s, f, dt) { if (loud(s)) f.heard = s.time; const near = s.time - (f.heard ?? -9) < 1.5; f.prey = near ? s.pilot : goalOf(s, f);
      f.orbit += dt * 3; go(s, f, { x: f.prey.x + Math.sin(f.orbit) * 1.1, z: f.prey.z - 0.8 + Math.cos(f.orbit * 1.7) * 0.8 }, dt, near ? 1.4 : 0.6);
      const y = gap(f, f.prey) < 5 ? 1.7 + (s.grand ? s.map.H : 0) : f.high; f.y += clamp(y + Math.sin(f.age * 7) * 0.35 - f.y, -1, 1) * 4 * dt; } },
    hit(s, f, c) { if (c.element === 'Sonique') { c.value *= 2; s.stun(f, 2); } }
  },
  // Gratte le sol une seconde, puis charge tout droit là où la plateforme se trouvait.
  Z036: {
    acts: { charge: { seconds: 1, wait: 3.5, first: 0.5, when: (s, f) => gap(f, s.pilot) < 24, go(s, f) { face(f, s.pilot, 1, 99); f.long = gap(f, s.pilot) + 1; set(f, 'charge'); } } },
    states: { charge(s, f, dt) { if (sweep(s, f, dt, f.speed * 2.4, 26, 12, f.long)) set(f, 'stuck'); }, stuck(s, f) { if (f.t > 1.8) { set(f, 'walk'); f.back = 2.2; } } },
    walk(s, f, dt) { if (f.back > 0) { f.back -= dt; const l = gap(f, s.pilot) || 1; go(s, f, { x: f.x + (f.x - s.pilot.x) / l * 6, z: f.z + (f.z - s.pilot.z) / l * 6 }, dt, 1.2); return true;
      } go(s, f, s.pilot, dt, 0.7); return true; }
  },
  // Dressé, il découvre son ventre une seconde. Le toucher là le fait retomber.
  Z037: {
    spawn(s, f) { f.heavy = true; }, acts: { maul: { seconds: 1.2, wait: 2.6, first: 0.4, when: inReach, during(s, f) { open(f, 'belly'); }, go(s, f) { open(f, 'belly', false);
      camp(s, f, f.x + Math.sin(f.heading) * 1.4, f.z + Math.cos(f.heading) * 1.4, 1.6, f.dps * 3.4, 14); s.emit('slam', { x: f.x, z: f.z }); } } },
    tick(s, f) { if (!f.act) open(f, 'belly', false); }, hit(s, f, c) { if (c.part?.id !== 'belly') return; f.gut = (f.gut ?? 0) + c.value * 2; if (f.gut > f.max * 0.2) { f.gut = 0;
      f.act = null; f.cool.maul = 2.6; s.stun(f, 1.2); set(f, 'walk'); } }
  },
  // Galope d'un bord à l'autre du réseau. Deux pattes brisées et il ne galope plus.
  Z038: {
    acts: { gallop: { seconds: 1, wait: 1.5, first: 0.3, when: (s, f) => gap(goalOf(s, f), f) < 26, go(s, f) { const g = goalOf(s, f); face(f, g, 1, 99); f.long = gap(g, f) + 5;
      set(f, 'gallop'); } } },
    states: { gallop(s, f, dt) { if (sweep(s, f, dt, f.speed * 1.8, 20, 10, f.long)) { set(f, 'walk'); f.back = 1.6; } } }, walk(s, f, dt) { if (f.broken >= 2) return false;
      if (f.back > 0) { f.back -= dt; const g = goalOf(s, f), l = gap(g, f) || 1; go(s, f, { x: f.x + (f.x - g.x) / l * 8, z: f.z + (f.z - g.z) / l * 8 }, dt); return true;
      } go(s, f, goalOf(s, f), dt); return true; },
    broke(s, f, p) { if (!p.id.startsWith('leg')) return; f.broken = (f.broken ?? 0) + 1; f.speed *= 0.7; f.act = null; f.run = 0; f.struck = null; s.stun(f, 1); set(f, 'walk');
      if (f.broken >= 2) { f.speed *= 0.35; f.cool.gallop = Infinity; set(f, 'fallen'); } }
  },
  // Entre deux eaux, seules des bulles le trahissent. Sa gueule ouverte est sa faiblesse.
  Z039: {
    spawn(s, f) { f.heavy = true; sink(s, f, 0.45); set(f, 'swim'); },
    acts: { surge: { seconds: 1, wait: 1, first: 0, in: 'swim', when: (s, f) => gap(goalOf(s, f), f) < 6, go(s, f) { const g = goalOf(s, f), l = gap(g, f); f.y = floor(s, f);
      if (l > 2) away(f, g, 2 - l);
      open(f, 'maw'); set(f, 'bite'); } } },
    states: { swim(s, f, dt) { sink(s, f, 0.45); go(s, f, goalOf(s, f), dt, 1.5); }, bite(s, f) { const g = goalOf(s, f); if (f.t > 0.7 && !f.bit) { f.bit = true;
      if (gap(g, f) < 3.4) strike(s, f, g, f.dps * 4.2); } if (f.t > 2.4) { f.bit = false; open(f, 'maw', false); if (gap(g, f) > 6) set(f, 'swim'); else set(f, 'gape'); } },
      gape(s, f, dt) { face(f, goalOf(s, f), dt); if (f.t > 1.4) { if (gap(goalOf(s, f), f) > 4) set(f, 'swim'); else { open(f, 'maw'); set(f, 'bite');
      s.emit('foeSignal', { foe: f, kind: 'surge', seconds: 0.7 }); } } } },
    hit(s, f, c) { if (f.state === 'swim') c.value *= 0.5; }
  },
  // Marche sur les murs, s'arrête à bonne distance et tire un fil qui colle le rail.
  Z040: {
    // Parasite nu : cherche un hôte à 12 m, s'y loge (+60 PV, plus vif), ou meurt au bout de six secondes.
    tick(s, f) { if (!f.larva || f.lie > 0) return; f.host = nearest(allies(s, f, 12).filter(o => !o.host && !o.larva && !o.decoy && !elite(o)), f);
      if (f.host && gap(f.host, f) < f.range + 0.6) { const o = f.host; o.max += 60; o.hp += 60; o.speed *= 1.15; o.host = true; s.emit('foeAct', { foe: o, kind: 'infest', x: o.x, z: o.z });
      leave(s, f, { silent: true }); } else if (f.age > 6.8) s.kill(f, 'torso', { x: f.x, y: 0.2, z: f.z }, { x: 0, y: 0, z: -1 }, 'self'); },
    floats: true, spawn(s, f) { f.wall = (f.x || f.side) < 0 ? -1 : 1; },
    acts: { web: { seconds: 0.8, wait: 5, first: 1.5, when: (s, f) => !f.larva && !f.brood && gap(f, s.pilot) < 22,
      go(s, f) { s.shoot(f, s.pilot, { kind: 'web', speed: 14, arc: 1, y: f.y + 0.5, onHit(o) { o.railJam = Math.max(o.railJam ?? 0, 0.7);
      o.buff('web', 2.5, { id: 'web', stats: { railSpeed: -0.4 } }); o.emit('web', { seconds: 2.5 }); } }); } } },
    walk(s, f, dt) {
      if (f.larva && f.host) { drop(s, f, dt); go(s, f, f.host, dt); return true; }
      const g = goalOf(s, f), x = f.wall * (s.map.bounds.x - 0.4), ahead = Math.sign(g.z - f.z);
      if (f.larva || f.brood || f.landed || gap(g, f) < 7 || Math.abs(x - g.x) > 26) { f.landed = true; if (f.state === 'cling') set(f, 'walk'); drop(s, f, dt, 4); return false; }
      if (f.state !== 'cling') { if (Math.abs(f.x - x) > 1.6) { go(s, f, { x, z: f.z + ahead }, dt); return true; } set(f, 'cling'); }
      f.y = Math.min(floor(s, f) + 3, f.y + 2.5 * dt); f.x += (x - f.x) * Math.min(1, dt * 4); go(s, f, { x, z: g.z - 4 * ahead }, dt); if (Math.abs(g.z - f.z) < 6.5) f.landed = true;
        return true;
    },
    hit(s, f, c) { if (c.element === 'Feu') c.value *= 1.6; }
  }
};
