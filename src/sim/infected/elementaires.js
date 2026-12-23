// E — Élémentaires : chacun porte son élément, et le contraire du sien.
import { go, gap, goalOf, inReach, strike, summon, camp, face, nearest, leave, acted, live, resize, block } from './kit.js';

const pain = (element, k) => (s, f, c) => { if (c.element === element) c.value *= k; };
export default {
  // Vient à 4,5 m de la plateforme et la chauffe : +10 par seconde.
  Z041: {
    spawn(s, f) { f.immune = ['Feu']; }, hit: pain('Glace', 1.8),
    tick(s, f, dt) { f.burn = null; const near = gap(f, s.pilot) < 5; if (near && !f.warm) s.emit('foeSignal', { foe: f, kind: 'heat', seconds: 0.6 }); f.warm = near ? (f.warm ?? 0) + dt : 0;
      if (f.warm > 0.6) s.gun.heat = Math.min(99, s.gun.heat + 10 * dt); },
    walk(s, f, dt) { const g = goalOf(s, f); if (f.target && gap(g, f) < 2.4 && !(gap(f, s.pilot) < 12)) return false; if (gap(f, s.pilot) < 4.5) { face(f, s.pilot, dt);
      for (const o of s.targets()) if (gap(o, f) < 2.6) strike(s, f, o, f.dps * dt); return true; } go(s, f, s.pilot, dt); return true; }
  },
  // Sa carapace de glace fond au feu. Tué autrement, il éclate en éclats.
  Z042: {
    spawn(s, f) { f.immune = ['Glace']; f.plate = 130; }, tick(s, f) { f.slow = 0; }, hit(s, f, c) { if (c.element === 'Feu') { c.value *= 1.5;
      if (f.plate > 0) f.plate = Math.max(0.01, f.plate - c.value * 1.5); f.melted = true; } },
    death(s, f, c) { if (c.burn || c.element === 'Feu') return; f.noCorpse = true; const { x, z } = f; acted(s, f, 'shards');
      s.explode({ x, y: 0.9, z, r: 2.6, damage: 70, element: 'Glace', source: 'foe', kind: 'ice' }); camp(s, f, x, z, 2.6, 9, 5); }
  },
  // Son nuage le suit et reste après lui : entre lui et le canon, on vise à l'aveugle.
  Z043: { spawn(s, f) { f.cloud = 2.6; f.immune = ['Corrosion']; }, tick(s, f, dt) { for (const g of s.targets()) if (gap(g, f) < f.cloud) strike(s, f, g, 1.5 * dt);
    if (gap(f, s.pilot) < 7) veil(s, f); },
    death(s, f, c) { if (!c.burn) s.zone({ kind: 'toxic', x: f.x, z: f.z, r: 3, life: 6, dps: 2, hostile: true, from: f, step: (o, zone) => { if (gap(zone, o.pilot) < 7) veil(o, zone); } }); } },
  Z044: { spawn(s, f) { f.immune = ['Électricité']; }, hit: pain('Corrosion', 1.6), acts: { discharge: { seconds: 1, wait: 9, first: 0, when: (s, f) => !!f.target?.gen && inReach(s, f),
    go(s, f) { if (f.target?.gen && inReach(s, f, 1)) { s.disableGen(f.target, 4);
    s.emit('arc', { kind: 'électrique', a: { x: f.x, y: 1.2, z: f.z }, b: { x: f.target.x, y: 1, z: f.target.z } }); } } } } },
  // Le compteur s'affole : plus il est près, plus tout s'use, y compris les plaques de ses semblables.
  Z045: {
    tick(s, f, dt) { for (const g of s.targets()) if (gap(g, f) < 4.5) strike(s, f, g, 2.5 * dt);
      for (const o of s.foes) if (o.plate > 0 && gap(o, f) < 4.5) o.plate = Math.max(0.01, o.plate - 12 * dt); const l = gap(f, s.pilot); if (l < 6) s.hurtPilot(2 * dt, f);
      if ((f.click = (f.click ?? 0) - dt) <= 0) { f.click = l < 12 ? 0.6 : 1.4; s.emit('geiger', { foe: f, near: Math.max(0, 1 - l / 25) }); } }
  },
  // Cherche d'abord les tourelles et les murs posés ; ce qu'il touche prend un quart de dégâts en plus.
  Z046: {
    spawn(s, f) { f.immune = ['Corrosion']; }, hit: pain('Sonique', 1.8), tick(s, f, dt) { const a = nearest(s.allies.filter(live), f); if (a && gap(a, f) < 20) f.target = a;
      if (f.attack && f.target && !f.target.gen) strike(s, f, f.target, f.dps * 2 * dt); },
    acts: { spray: { seconds: 0.8, wait: 5, first: 0.5, when: inReach, go(s, f) { if (!f.target || !inReach(s, f, 1)) return; f.target.acidUntil = s.time + 5; strike(s, f, f.target, f.dps * 1.5);
      s.emit('splash', { x: f.target.x, y: 0.9, z: f.target.z, kind: 'acid' }); } } }
  },
  // Quatre relèves autour de lui. Un corps brûlé ne se relève pas. Voir effects.js : la spore part à la mort du voisin.
  Z047: { spawn(s, f) { f.spores = 4; }, hit: pain('Feu', 1.5) },
  // Le parasite saute de l'hôte mort et court vers le suivant. Six secondes sans hôte et il meurt.
  Z048: {
    death(s, f) { const o = summon(s, f, 'Z040', f.x, f.z, 1, { larva: true, hp: 40 }); if (!o) return; resize(o, 0.55); o.speed = 3.6; o.dps = 1; o.cost = 0; o.name = 'Parasite';
      s.emit('foeSignal', { foe: o, kind: 'parasite', seconds: 0.8 }); o.lie = 0.8; }
  },
  // Lasers et plasma reviennent vers le tireur, un renvoi par demi-seconde au plus.
  Z049: {
    hit(s, f, c) {
      if (c.element === 'Sonique') { c.value *= 2.2; return; } if (c.element !== 'Plasma' && c.weapon?.family !== 'Énergie') return;
      if (s.time > (f.shine ?? -1)) { f.shine = s.time + 0.5; s.emit('arc', { kind: 'reflect', a: c.p, b: { x: s.pilot.x, y: (s.pilot.y ?? 0) + 1.8, z: s.pilot.z } });
        if (c.source === 'main') s.hurtPilot(2, f); } block(s, f, c);
    }
  },
  // Clignote de plus en plus vite. Tué à distance, il n'emporte que les siens.
  Z050: {
    tick(s, f) { f.blink = Math.min(1, Math.max(0.1, 1.2 - gap(goalOf(s, f), f) / 16)); },
    acts: { fuse: { seconds: 0.9, wait: 9, first: 0, when: (s, f) => inReach(s, f, 0.6), during(s, f) { f.blink = 1; }, go(s, f) { const { x, z } = f; f.noCorpse = true; leave(s, f);
      s.explode({ x, y: 0.9, z, r: 3, damage: 90, source: 'foe', kind: 'volatile' }); camp(s, f, x, z, 3, 34, 15); } } },
    death(s, f) { f.noCorpse = true; s.explode({ x: f.x, y: 0.9, z: f.z, r: 2.2, damage: 110, source: 'foe', kind: 'volatile' }); }
  }
};
function veil(s, from) { if (s.time < (s.veiled ?? 0)) return; s.veiled = s.time + 1; s.emit('veil', { foe: from, seconds: 1.4 }); }
