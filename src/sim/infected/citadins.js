// A — Citadins. Z001 et Z002 gardent exactement les chiffres du Classic Siege.
import { set, interrupt, go, gap, inReach, goalOf, summon, corpseNear, board, acted, clamp, face, floor, advance } from './kit.js';

export default {
  Z001: {},
  // Zigzague : l'écart latéral n'accélère ni ne ralentit son avance.
  Z002: { tick(s, f, dt) { if (!f.attack && !f.aboard && !(f.stun > 0)) f.x += Math.cos(f.age * 5 + f.seed * 6) * 1.5 * dt; } },
  // Rampe de naissance : sous les épaves, sous les autres, sous le tir.
  Z003: { floats: true, spawn(s, f) { f.crawl = true; f.y = 0.01; } },
  // Titube au hasard, puis hésite sur place : c'est là qu'il se tire.
  Z004: {
    spawn(s, f) { f.next = 0.5; f.veer = 0; },
    states: { sway(s, f) { if (f.t > 1.1) { set(f, 'walk'); f.next = 1.6 + s.hordeRandom() * 1.6; f.veer = (s.hordeRandom() - 0.5) * 2.6; } } },
    walk(s, f, dt) {
      if (inReach(s, f)) return false; if ((f.next -= dt) <= 0) { set(f, 'sway'); return true; }
      const g = goalOf(s, f), l = gap(g, f), k = clamp(l / 8, 0, 1) * f.veer; go(s, f, { x: g.x + (g.z - f.z) * k, z: g.z - (g.x - f.x) * k * 0.4 }, dt, 1.25); return true;
    }
  },
  // Lit le premier tir et s'écarte ; ensuite, il est comme les autres. Voir aimed : une balle qui l'approche suffit.
  Z005: {
    spawn(s, f) { f.dodge = 1; },
    aimed(s, f, near) { if (!f.dodge || f.stun > 0 || f.slow > 0 || near > f.r + 0.45) return; f.dodge = 0; f.veer = f.side; f.untouchable = true; set(f, 'spin'); acted(s, f, 'dodge'); },
    states: { spin(s, f, dt) { const c = Math.cos(f.heading), n = Math.sin(f.heading); f.x += f.veer * c * 7 * dt; f.z -= f.veer * n * 7 * dt; if (f.t > 0.16) f.untouchable = false;
      if (f.t > 0.28) { f.untouchable = false; set(f, 'walk'); } } }
  },
  // Sa flaque ronge ce qu'elle touche, accélère qui y glisse et ôte ses freins au rail.
  Z006: { death(s, f) { s.zone({ kind: 'slime', x: f.x, z: f.z, r: 1.7, life: 9, dps: 2, hostile: true, from: f }); } },
  // Gagne la façade la plus proche, la longe en hauteur, puis saute sur la plateforme.
  Z007: {
    spawn(s, f) { f.wall = (f.x || f.side) < 0 ? -1 : 1; },
    acts: { mount: { seconds: 0.8, wait: 5, first: 0, in: 'cling', when: (s, f) => gap(f, s.pilot) < 15, go(s, f) { f.from = { x: f.x, y: f.y, z: f.z }; set(f, 'leap'); } } },
    states: {
      climb(s, f, dt) { f.y += 2.4 * dt; if (f.y >= 4.2) set(f, 'cling'); },
      cling(s, f, dt) { const p = s.pilot, z = f.z; f.z += clamp(p.z - 3 - f.z, -1, 1) * f.speed * 1.2 * dt; face(f, p, dt);
        if (Math.abs(f.z - z) < 1e-3) f.x += clamp(p.x - f.x, -1, 1) * f.speed * dt; },
      leap(s, f) { const k = Math.min(1, f.t / 0.7), a = f.from, p = s.pilot; f.x = a.x + (p.x - a.x) * k; f.z = a.z + (p.z - 1 - a.z) * k;
        f.y = a.y + ((p.y ?? 0) - a.y) * k + Math.sin(k * Math.PI) * 1.2; if (k >= 1) { board(s, f); f.wall = f.x < 0 ? -1 : 1; } }
    },
    walk(s, f, dt) {
      const x = f.wall * (s.map.bounds.x - 0.5); if (Math.abs(x - s.pilot.x) > 24) { if (gap(f, s.pilot) < 6 && !f.crawl) set(f, 'cling'); else return go(s, f, s.pilot, dt) || true; return true;
        }
      if (Math.abs(f.x - x) < 1.2 || f.crawl) { if (f.crawl) return false; f.x = x; set(f, 'climb'); s.emit('foeSignal', { foe: f, kind: 'climb', seconds: 1.7 }); return true;
        } go(s, f, { x: x * 1.02, z: f.z + 4 }, dt, 1.1); return true;
    }
  },
  // Six Walkers par Screamer, pas un de plus. Un coup à la gorge, une forte douleur ou un étourdissement coupent le cri.
  Z008: {
    acts: { scream: { seconds: 1.2, wait: 9, first: 3.5, when: (s, f) => (f.summoned ?? 0) < 6 && gap(goalOf(s, f), f) < 24,
      go(s, f) { for (let i = 0; i < 6; i++) { const m = s.map.mouth(s.hordeRandom, s.day); summon(s, f, 'Z001', m.x, m.z, 6, { y: m.y ?? 0 }); } } } },
    walk(s, f, dt) { const g = goalOf(s, f); if ((f.summoned ?? 0) >= 6 || gap(g, f) > 11) return false; face(f, g, dt); return true; },
    hit(s, f, c) { if (!f.act) return; f.pain = (f.pain ?? 0) + c.value; if (c.zone === 'weak' || f.pain > f.max * 0.3) { f.pain = 0; interrupt(s, f); } }
  },
  // Cherche les corps, les dévore : +50 PV chacun, six au plus. Un corps brûlé ne se mange pas.
  Z009: {
    states: { eat(s, f) { if (!s.corpses?.includes(f.meal)) { f.meal = null; set(f, 'walk'); return; } if (f.t > 1.6) { s.corpses = s.corpses.filter(c => c !== f.meal); f.meal = null;
      f.fed = (f.fed ?? 0) + 1; f.hp += 50; f.max += 50; f.bulk = 1 + f.fed * 0.05; set(f, 'walk'); acted(s, f, 'fed'); } } },
    walk(s, f, dt) {
      if ((f.fed ?? 0) >= 6) return false; f.meal = s.corpses?.includes(f.meal) ? f.meal : corpseNear(s, f, 11); if (!f.meal) return false; f.meal.taken = false;
      if (gap(f.meal, f) < 1.1) { f.meal.taken = true; set(f, 'eat'); s.emit('foeSignal', { foe: f, kind: 'eat', seconds: 1.6 }); return true; } const a = f.range; f.range = 0.3;
        go(s, f, f.meal, dt); f.range = a; return true;
    }
  },
  // Couché parmi les morts. Ses doigts bougent une seconde avant qu'il se lève.
  Z010: {
    spawn(s, f) { if (f.raised) return; advance(s, f, 0.25 + s.hordeRandom() * 0.4); f.y = floor(s, f); f.crawl = true; f.wake = 3 + s.hordeRandom() * 6; set(f, 'sleep'); },
    acts: { wake: { seconds: 1, wait: 999, first: 0, in: 'sleep', when: (s, f) => f.t > f.wake || f.hp < f.max, go(s, f) { f.crawl = false; f.lie = 0.6; set(f, 'rise'); } } },
    // Sans coup de feu bruyant, ils dorment trois fois plus longtemps.
    states: { sleep(s, f, dt) { if (s.sum('quiet') > 0) f.wake += dt * 0.67; } }, hit(s, f, c) { if (f.state === 'sleep') c.value *= 1.5; }
  }
};
