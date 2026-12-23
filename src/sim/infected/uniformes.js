// B — Uniformes : ce qu'ils portaient les protège encore.
import { set, go, gap, goalOf, inReach, strike, allies, raise, shielded, block, camp, face, interrupt, whole, elite, mutate, nearest, pace } from './kit.js';

export default {
  // Sa radio appelle les uniformes voisins : ils pressent le pas quatre secondes.
  Z011: { spawn(s, f) { f.plate = 60; }, acts: { radio: { seconds: 0.8, wait: 11, first: 3, when: (s, f) => !inReach(s, f, 3) && allies(s, f, 12).some(o => o.tags.includes('Uniformes')),
    go(s, f) { for (const o of [f, ...allies(s, f, 12)]) if (o.tags.includes('Uniformes')) { o.hasteBy = 0.25; o.haste = s.time + 4; } } } } },
  // Rien ne passe de face. Restent les pieds, les explosions et le flanc.
  Z012: { spawn(s, f) { f.shield = 320; }, hit: shielded, acts: { baton: { seconds: 0.7, wait: 3.5, first: 1, when: inReach, go(s, f) { if (inReach(s, f)) strike(s, f, goalOf(s, f), f.dps * 3);
    } } } },
  // Avance par bonds et s'abrite derrière sa plaque entre deux.
  Z013: {
    spawn(s, f) { f.plate = 150; f.next = 2; },
    states: { brace(s, f, dt) { face(f, goalOf(s, f), dt); if (f.t > 1) { set(f, 'walk'); f.next = 1.8 + s.hordeRandom(); } } },
      hit(s, f, c) { if (f.state === 'brace' && f.plate > 0 && c.zone === 'torso') c.value *= 0.5; },
    walk(s, f, dt) { if (inReach(s, f)) return false; if ((f.next -= dt) <= 0 && f.plate > 0) { set(f, 'brace'); return true; } go(s, f, goalOf(s, f), dt, 1.3); return true; }
  },
  // La visière s'allume, puis il change de couloir. Gelé, il ne peut plus.
  Z014: {
    spawn(s, f) { f.plate = 160; },
    acts: { dash: { seconds: 0.6, wait: 3, first: 1.5, move: true, state: 'walk', when: (s, f) => !(f.slow > 0) && !inReach(s, f, 3),
      go(s, f) { f.veer = Math.abs(f.x) > s.map.bounds.x * 0.7 ? -Math.sign(f.x) : s.hordeRandom() < 0.5 ? -1 : 1; set(f, 'spin'); } } },
    states: { spin(s, f, dt) { const v = pace(s, f) * 3.4; f.x += f.veer * v * dt; f.z += v * 0.35 * dt; if (f.t > 0.4 || f.slow > 0) set(f, 'walk'); } }
  },
  Z015: { spawn(s, f) { f.immune = ['Feu']; }, tick(s, f) { f.burn = null; }, acts: { axe: { seconds: 0.9, wait: 3.6, first: 0.6, when: inReach,
    go(s, f) { if (inReach(s, f)) { strike(s, f, goalOf(s, f), f.dps * 3.2); s.emit('slam', { x: f.x, z: f.z, small: true }); } } } } },
  // Le premier tir de tête fait sauter le casque.
  Z016: { spawn(s, f) { f.helmet = 1; }, hit(s, f, c) { if (f.helmet && c.zone === 'head') { f.helmet = 0; s.emit('plateBreak', { foe: f, part: 'helmet', p: c.p }); block(s, f, c); } } },
  // Trois fioles. La casser dans sa main l'arrose lui-même.
  Z017: {
    spawn(s, f) { f.vials = 3; },
    acts: { vial: { seconds: 0.9, wait: 6, first: 2.5, when: (s, f) => f.vials > 0 && allies(s, f, 7).some(o => !o.mutation && !elite(o) && o.id !== 'Z017'),
      go(s, f) { const o = nearest(allies(s, f, 9).filter(a => !a.mutation && !elite(a) && a.id !== 'Z017'), f); if (o && mutate(s, o)) { f.vials--;
      s.emit('splash', { x: o.x, y: 1, z: o.z, kind: 'vial' }); } } } },
    hit(s, f, c) { if (c.part?.id === 'vial' && f.act?.kind === 'vial') { interrupt(s, f); f.vials = 0; s.zone({ kind: 'toxic', x: f.x, z: f.z, r: 1.8, life: 3, dps: 30, element: 'Corrosion' });
      } },
    walk(s, f, dt) { const g = goalOf(s, f); if (!f.vials || gap(g, f) > 9 || !allies(s, f, 12).length) return false; face(f, g, dt); return true; }
  },
  // La bouteille dépasse de l'épaule : elle emporte tout ce qui l'entoure, lui compris.
  Z018: { spawn(s, f) { f.immune = ['Corrosion']; }, broke(s, f) { f.noCorpse = true; s.explode({ x: f.x, y: 1.4, z: f.z, r: 3.4, damage: 260, source: 'foe', kind: 'bottle' });
    camp(s, f, f.x, f.z, 2.4, 12); } },
  // Trois relèves en tout. Un relevé ne se relève pas deux fois et ne rapporte rien.
  Z019: {
    spawn(s, f) { f.kits = 3; },
    acts: { revive: { seconds: 1.3, wait: 4, first: 1, when: (s, f) => f.kits > 0 && !!body(s, f, 2.2), go(s, f) { const c = body(s, f, 3); if (c && raise(s, c, { ratio: 0.6 })) f.kits--; } } },
    walk(s, f, dt) { const c = f.kits > 0 && body(s, f, 14); if (!c) return false; if (gap(c, f) < 1.8) { face(f, c, dt); return true; } go(s, f, c, dt, 1.2); return true; }
  },
  // Deux forçats, une chaîne de 2,4 m. L'un tire l'autre, et le mort pèse au pied du vivant.
  Z020: {
    tick(s, f, dt) {
      if (whole(f, 'chain') && !f.link && !f.loose) { const o = nearest(s.foes.filter(a => a !== f && a.id === 'Z020' && a.hp > 0 && !a.link && !a.loose && gap(a, f) < 7), f);
        if (o) { f.link = o; o.link = f; } }
      const o = f.link; if (!o) return; if (o.hp <= 0 || !s.foes.includes(o)) { f.link = null; f.loose = true; f.drag = true; f.speed *= 0.55; return; }
      const l = gap(o, f); if (l > 2.4 && !f.aboard) { const k = Math.min(1, dt * 4) * (l - 2.4) / l * 0.5; f.x += (o.x - f.x) * k; f.z += (o.z - f.z) * k; }
    },
    acts: { yank: { seconds: 0.8, wait: 6, first: 3, when: (s, f) => !!f.link && !f.link.act && f.link.state === 'walk' && gap(f.link, goalOf(s, f)) > gap(f, goalOf(s, f)) + 0.4 && !inReach(s,
      f, 2), go(s, f) { const o = f.link; if (!o) return; o.haste = s.time + 1; o.hasteBy = 1.6; } } },
    broke(s, f) { const o = f.link; if (f.drag) { f.drag = false; f.speed /= 0.55; } f.link = null; f.loose = true; s.stun(f, 1.6); if (o) { o.link = null; o.loose = true;
      for (const p of o.weak ?? []) p.off = p.gone = true; s.stun(o, 1.6); } }
  }
};
const body = (s, f, r) => { const list = (s.corpses ?? []).filter(c => c.human && !c.raised && !c.burnt && !c.taken && gap(c, f) <= r); return nearest(list, f); };
