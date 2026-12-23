// Règles qui dépassent un seul infecté : auras, liens, cadavres, tirs qui frôlent. Posées une fois par partie, sous le groupe d'effets 'foes'.
import { gap, raise, MAX_CORPSES, elite } from './kit.js';
import { dark } from './milieux.js';

const spend = (s, f, c) => {
  const o = f.bond; if (o && o.hp > 0 && c.part?.id !== 'cord') { const half = c.value * 0.5; c.value = half; s.hurt(o, half, { source: 'link' }); }
  if (f.wardUntil > s.time && f.ward?.hp > 0 && c.element !== 'Gravité') { c.value *= 0.25; s.emit('ward', { foe: f, by: f.ward }); }
};
export function foeEffects(species, director) {
  return [{
    id: 'foes',
    stats: {
      foeSpeed: (s, c) => { const f = c?.foe; let k = 0; if (!f) return 0; if (f.rally > s.time && !(f.desync > 0)) k += 0.2; if (f.haste > s.time) k += f.hasteBy;
        if (s.slime && s.slime.some(o => Math.hypot(f.x - o.x, f.z - o.z) < o.r)) k += 0.2; return k; },
      foeDamage: (s, c) => (c?.foe?.fury > s.time ? 0.3 : 0),
      genDamage: (s, c) => (c?.gen?.acidUntil > s.time ? 0.25 : 0),
      lure: (s, c) => (s.order && s.order.gen === c?.gen && !(c.foe?.desync > 0) ? -0.8 : 0),
      railBrake: s => (s.slime?.some(o => gap(o, s.pilot) < o.r + 3.5) ? -0.6 : 0)
    },
    on: {
      // Le rayon part avant la balle : ceux qui lisent le tir ont le temps de bouger.
      shot(s, c) {
        const { o, d } = c.aim ?? {}; if (!o) return; let sure; const l = Math.hypot(d.x, d.z) || 1;
        for (const f of [...s.foes]) { const m = species[f.id]; if (!m?.aimed) continue; const x = f.x - o.x, z = f.z - o.z, along = (x * d.x + z * d.z) / l; if (along < 0) continue;
          const y = o.y + d.y / l * along - (f.y ?? 0); if (y < -1.5 || y > f.h + 1.2) continue; sure ??= s.trace(o, d)?.foe; m.aimed(s, f, Math.abs(x * d.z - z * d.x) / l, sure === f); }
      },
      hit(s, c) { if (c.foe.bond || c.foe.wardUntil) spend(s, c.foe, c); },
      kill(s, c) {
        const f = c.foe; if (f.decoy || f.larva || f.brood || f.noCorpse || f.id === 'Z033') return;
        const burnt = !!(c.burn || c.element === 'Feu' || c.element === 'Plasma'), corpse = { uid: f.uid, id: f.id, x: f.x, z: f.z, max: f.max, t: s.time, burnt, raised: !!f.raised,
          human: !f.boss && !elite(f) && f.kind === 'humanoid', taken: false };
        s.corpses.push(corpse); if (s.corpses.length > MAX_CORPSES) s.corpses.shift(); if (burnt || corpse.raised || !corpse.human) return;
        const o = s.foes.find(a => a.id === 'Z047' && a.hp > 0 && a.spores > 0 && gap(a, f) < 8); if (!o) return; o.spores--; corpse.taken = true;
          s.emit('foeSignal', { foe: o, kind: 'spores', seconds: 1.6 });
        s.telegraph({ kind: 'spores', x: f.x, z: f.z, r: 1, seconds: 1.6, silent: true, run: () => { if (o.hp > 0 && !corpse.burnt) raise(s, corpse, { ratio: 0.4 }); else corpse.taken = false;
          } });
      },
      step(s, { dt }) {
        s.revealing = s.reveal === true || s.sum('reveal') > 0 || s.sum('radar') > 0;
        s.slime = s.zones.filter(o => o.kind === 'slime'); if (!s.slime.length) s.slime = null; if (s.hudJam > 0) s.hudJam = Math.max(0, s.hudJam - dt);
        if (s.order && (s.time > s.order.until || !(s.order.gen.hp > 0) || !(s.order.by.hp > 0))) s.order = null;
        if (s.corpses.length && s.time - s.corpses[0].t > 30) s.corpses.shift();
        // Une zone brûlante sur un corps le rend inutilisable.
        for (const c of s.corpses) if (!c.burnt && s.zones.some(o => o.element === 'Feu' && Math.hypot(o.x - c.x, o.z - c.z) < o.r)) c.burnt = true;
        const horror = s.foes.find(f => f.id === 'Z066'); if (horror) { const now = dark(s); if (now && !s.flickering) s.emit('flicker', { seconds: 1, foe: horror }); s.flickering = now; }
        director(s, dt);
      }
    }
  }];
}
