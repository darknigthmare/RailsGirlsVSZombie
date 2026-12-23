// H — Élites : chacune change la règle du combat tant qu'elle est debout. Signaux d'une seconde au moins.
import { set, gap, goalOf, inReach, strike, allies, summon, camp, face, nearest, rush, open, whole, shielded, live, resize, shown } from './kit.js';

const slam = (s, f, k, r = 1.8) => { const x = f.x + Math.sin(f.heading) * 1.3, z = f.z + Math.cos(f.heading) * 1.3; camp(s, f, x, z, r, f.dps * k, 12); s.emit('slam', { x, z }); };
export default {
  // Aura : les Walkers à 10 m vont 20 % plus vite. Son hurlement les lance deux secondes.
  Z071: {
    tick(s, f) { for (const o of s.foes) if (o.id === 'Z001' && gap(o, f) <= 10) o.rally = s.time + 0.25; },
    acts: { howl: { seconds: 1, wait: 9, first: 3, when: (s, f) => allies(s, f, 10).some(o => o.id === 'Z001'), go(s, f) { for (const o of allies(s, f, 10)) if (o.id === 'Z001') {
      o.haste = s.time + 2; o.hasteBy = 0.6; } } }, claw: { seconds: 1, wait: 3, first: 1, when: inReach, go(s, f) { slam(s, f, 2.2); } } }
  },
  // Plus il saigne, plus il court : jusqu'au double de sa vitesse, et ses coups avec.
  Z072: { tick(s, f) { f.rage = 1 - f.hp / f.max; f.haste = s.time + 0.1; f.hasteBy = f.rage; }, acts: { smash: { seconds: 1, wait: 2.6, first: 0.5, when: inReach,
    go(s, f) { slam(s, f, 1.8 + f.rage * 1.8); } } } },
  // Bras levé, il désigne un générateur ; toute la horde s'y tourne six secondes. Toucher ce bras brise l'ordre.
  Z073: {
    acts: { order: { seconds: 1.2, wait: 10, first: 2, when: s => s.gens.some(live) && allies(s, { x: 0, z: 0 }, 99).length > 1, during(s, f) { open(f, 'raised'); },
      go(s, f) { const alive = s.gens.filter(live); if (!alive.length) return; const g = alive.reduce((a, b) => (b.charge * b.hp > a.charge * a.hp ? b : a)); s.order = { gen: g, by: f,
      until: s.time + 6 }; for (const o of s.foes) if (o.target?.gen) o.target = null; s.emit('order', { foe: f, gen: g, seconds: 6 }); } } },
    tick(s, f) { open(f, 'raised', f.act?.kind === 'order' || s.order?.by === f); }, hit(s, f, c) { if (c.part?.id !== 'raised') return; if (s.order?.by === f) { s.order = null;
      s.emit('orderEnd', { foe: f }); } f.act = null; f.cool.order = 9; s.stun(f, 0.8); set(f, 'walk'); },
    walk(s, f, dt) { if (gap(goalOf(s, f), f) > 13 || allies(s, f, 60).length < 2) return false; face(f, goalOf(s, f), dt); return true; }, death(s, f) { if (s.order?.by === f) { s.order = null;
      s.emit('orderEnd', { foe: f }); } }
  },
  // Son bouclier couvre cinq alliés à 7 m : un quart des dégâts passe. La gravité le fait plier quatre secondes.
  Z074: {
    spawn(s, f) { f.heavy = true; f.shield = 900; }, hit(s, f, c) { if (c.element === 'Gravité') { f.bent = s.time + 4; s.emit('ward', { foe: f, down: true }); } shielded(s, f, c); },
    tick(s, f, dt) { if ((f.beat = (f.beat ?? 0) - dt) > 0) return; f.beat = 0.25; if (s.time < (f.bent ?? 0) || !(f.shield > 0)) return;
      const list = allies(s, f, 7).filter(o => o.id !== 'Z074').sort((a, b) => gap(a, f) - gap(b, f)).slice(0, 5); for (const o of list) { o.ward = f; o.wardUntil = s.time + 0.35;
      } f.covered = list.length; },
    acts: { bash: { seconds: 1, wait: 4, first: 1, when: inReach, go(s, f) { slam(s, f, 1.8); } } }
  },
  // Triple dégâts sur tout ce qui est construit.
  Z075: { tick(s, f, dt) { if (f.attack && f.target) strike(s, f, f.target, f.dps * 2 * dt); }, stats: { dps: 6 }, acts: { rend: { seconds: 1, wait: 4, first: 0.8, when: inReach,
    go(s, f) { slam(s, f, 3, 1.4); } } } },
  // Invisible. Son cœur bat plus vite à mesure qu'il approche ; un coup ou un son le dévoile.
  Z076: {
    tick(s, f, dt) {
      const seen = f.act || f.attack || f.marks.Sonique || shown(s, f) || s.time - (f.hurtAt ?? -9) < 1.5; f.fade = Math.min(0.97, Math.max(0, (f.fade ?? 0.97) + (seen ? -4 : 1.2) * dt));
        f.hidden = f.fade > 0.95;
      const l = gap(goalOf(s, f), f); if ((f.pulse = (f.pulse ?? 0) - dt) <= 0) { f.pulse = Math.min(1.4, Math.max(0.45, l / 18)); s.emit('heartbeat', { foe: f, near: Math.max(0, 1 - l / 30) });
        }
    },
    acts: { ambush: { seconds: 1, wait: 3.5, first: 0, when: inReach, go(s, f) { if (inReach(s, f, 1)) strike(s, f, goalOf(s, f), f.dps * 3); } } }
  },
  // Plaques partout. La corrosion les ronge, la charge finie montre son dos.
  Z077: {
    spawn(s, f) { f.heavy = true; f.plate = 1100; },
    hit(s, f, c) { if (c.part?.id === 'back' || !(f.plate > 0)) return; if (c.element === 'Corrosion') f.plate = Math.max(0.01, f.plate - c.value * 3);
      if (c.zone === 'torso' || s.sum('ignorePlates') > 0) return; const eaten = c.value * 0.7; f.plate -= eaten * (1 + s.sum('plateDamage', c)); c.value -= eaten;
      if (f.plate <= 0) { f.plate = 0; s.emit('plateBreak', { foe: f, p: c.p }); } },
    acts: { charge: { seconds: 1.2, wait: 7, first: 1.5, when: (s, f) => !f.crawl && gap(goalOf(s, f), f) < 20 && gap(goalOf(s, f), f) > 3, go(s, f) { face(f, goalOf(s, f), 1, 99);
      f.long = gap(goalOf(s, f), f) - 1; f.run = 0; set(f, 'charge'); } }, crush: { seconds: 1, wait: 4, first: 1, when: inReach, go(s, f) { slam(s, f, 1.8); } } },
    states: { charge(s, f, dt) { const v = 6.5; rush(s, f, v, dt); f.run += v * dt; const wall = s.targets().some(g => gap(g, f) < f.r + 0.9); if (wall || f.run >= f.long) {
      camp(s, f, f.x, f.z, 1.8, 45, 14); s.emit('slam', { x: f.x, z: f.z }); set(f, 'stuck'); f.spun = f.heading + Math.PI; } }, stuck(s, f, dt) { const a = f.spun - f.heading;
      f.heading += Math.atan2(Math.sin(a), Math.cos(a)) * Math.min(1, dt * 4); if (f.t > 2.6) set(f, 'walk'); } }
  },
  // Arrache un générateur en deux secondes et demie, puis le jette sur un autre. Assez de dégâts pendant l'effort l'en empêchent.
  Z078: {
    spawn(s, f) { f.heavy = f.noStun = true; },
    acts: {
      uproot: { seconds: 2.5, wait: 14, first: 3, when: (s, f) => !!f.target?.gen && inReach(s, f), during(s, f) { f.grip ??= f.hp; if (f.grip - f.hp > f.max * 0.12) { f.act = null;
        f.grip = null; f.cool.uproot = 9; set(f, 'stuck'); s.emit('foeCut', { foe: f, kind: 'uproot' }); } }, go(s, f) { const g = f.target; f.grip = null;
        if (!g?.gen || !(g.hp > 0) || !inReach(s, f, 1)) return; s.hurtGen(g, g.hp * 5 + 1, f); const o = nearest(s.gens.filter(live), f);
        if (g.hp <= 0 && o) s.shoot(f, o, { kind: 'gen', damage: 25, speed: 9, y: 4, arc: 4 }); } },
      stomp: { seconds: 1.2, wait: 5, first: 1, when: inReach, go(s, f) { slam(s, f, 1.4, 2.6); } }
    }, states: { stuck(s, f) { if (f.t > 2) set(f, 'walk'); } }
  },
  // Quatre rejetons toutes les huit secondes, seize en tout. Chaque poche crevée en retire.
  Z079: {
    spawn(s, f) { f.heavy = true; f.pouches = 3; }, broke(s, f, p) { if (p.id.startsWith('pouch')) { f.pouches--; s.stun(f, 0.8); s.emit('splash', { x: f.x, y: 1, z: f.z, kind: 'brood' }); } },
    acts: { spawnlings: { seconds: 1.2, wait: 6.8, first: 2, when: (s, f) => f.pouches > 0 && (f.summoned ?? 0) < 16, go(s, f) { for (let i = 0; i < Math.ceil(4 * f.pouches / 3); i++) {
      const a = f.heading + (i - 1.5) * 0.7, o = summon(s, f, 'Z040', f.x + Math.sin(a) * 1.8, f.z + Math.cos(a) * 1.8, 16, { brood: true, hp: 45 }); if (o) { resize(o, 0.62); o.dps = 2;
      o.cost = 0; o.name = 'Rejeton'; } } } } }
  },
  // Coordonne trois familles à la fois : l'une court, l'autre frappe, la troisième vise le générateur le plus faible. Sans couronne, il n'est plus que lourd.
  Z080: {
    spawn(s, f) { f.heavy = true; },
    acts: {
      command: { seconds: 1.2, wait: 9, first: 2, when: (s, f) => whole(f, 'crown') && allies(s, f, 60).length > 2, go(s, f) { const list = allies(s, f, 60),
        families = [...new Set(list.map(o => o.tags[0]))].slice(0, 3), weak = s.gens.filter(live).sort((a, b) => a.hp - b.hp)[0]; for (const o of list) { const i = families.indexOf(o.tags[0]);
        if (i === 0) { o.haste = s.time + 6; o.hasteBy = 0.25; } else if (i === 1) o.fury = s.time + 6; else if (i === 2 && weak && o.target?.gen) o.target = weak;
        } s.emit('coordinate', { foe: f, families, seconds: 6 }); } },
      spores: { seconds: 1, wait: 12, first: 6, when: (s, f) => whole(f, 'crown') && (f.summoned ?? 0) < 9,
        go(s, f) { for (const [i, id] of ['Z001', 'Z002', 'Z047'].entries()) summon(s, f, id, f.x + (i - 1) * 2.2, f.z - 1.5, 9); } }, crush: { seconds: 1, wait: 4, first: 1, when: inReach,
        go(s, f) { slam(s, f, 1.6, 2.2); } }
    }, broke(s, f) { s.stun(f, 2.5); s.emit('orderEnd', { foe: f }); }
  }
};
