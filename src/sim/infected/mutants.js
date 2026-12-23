// C — Mutants. Z021 et Z022 gardent exactement leurs chiffres ; seuls leurs signaux s'ajoutent.
import { set, go, gap, goalOf, inReach, strike, summon, board, camp, face, front, block, heal, whole, floor, acted, crowd, pace, away, sink, shown } from './kit.js';

export default {
  // Les coups restent continus ; le signal rythme l'animation et le son du sol.
  Z021: { preferGen: g => (g.id === 'GEN02' ? 0.4 : 1), tick(s, f, dt) { if (!f.attack) { f.beat = 0.8; return; } const was = f.beat ?? 0.8; f.beat = was - dt;
    if (was > 0.7 && f.beat <= 0.7) s.emit('foeSignal', { foe: f, kind: 'slam', seconds: 0.7 }); if (f.beat <= 0) { f.beat = 2; acted(s, f, 'slam'); } } },
  Z022: {
    walk(s, f, dt) {
      f.attack = inReach(s, f); if (!f.attack || !f.target) return false; if (f.silenced > 0) { f.spit = 1; return true; } const was = f.spit ?? 1; f.spit = was - dt;
        if (was > 0.8 && f.spit <= 0.8) s.emit('foeSignal', { foe: f, kind: 'spit', seconds: 0.8 });
      if (f.spit <= 0) { f.spit = 2; acted(s, f, 'spit'); s.shoot(f, f.target, { kind: 'acid', damage: f.dps * 2, y: f.h * 0.85 }); s.emit('spit', { foe: f }); } return true;
    }
  },
  // Le corps gonfle encore 0,6 s, puis emporte ses voisins autant que le réseau.
  Z023: { death(s, f) { const { x, z } = f; f.noCorpse = true; s.emit('foeSignal', { foe: f, kind: 'burst', seconds: 0.6 });
    s.telegraph({ kind: 'burst', x, z, r: 3.8, seconds: 0.6, run: () => { acted(s, f, 'burst'); s.explode({ x, y: 0.8, z, r: 3.8, damage: 190, source: 'foe', kind: 'bloat' });
    camp(s, f, x, z, 3.8, 26, 10); } }); } },
  // Avance à reculons derrière sa carapace. Feu et corrosion ensemble la font céder ; il se retourne alors, plus vif.
  Z024: {
    spawn(s, f) { f.shell = 600; f.backward = true; f.course = 0; },
    walk(s, f, dt) { if (!f.backward) return false; f.heading = f.course; f.attack = s.walk(f, goalOf(s, f), dt); if (!f.attack) crowd(s, f, dt);
      else if (f.target) strike(s, f, f.target, f.dps * dt); else return false; f.course = f.heading; f.heading = f.course + Math.PI; return true; },
    hit(s, f, c) {
      if (!(f.shell > 0) || c.zone === 'leg' || front(f, c.d) > -0.2) return; const fire = c.element === 'Feu' || f.marks.Feu, acid = c.element === 'Corrosion' || f.marks.Corrosion;
      f.shell -= c.value * (fire && acid ? 6 : fire || acid ? 2 : 1) * (1 + s.sum('plateDamage', c)); if (s.sum('ignorePlates') > 0) return; c.value *= 0.12;
        s.emit('hit', { ...c, foe: f, zone: 'plate', value: 0, blocked: true });
      if (f.shell <= 0) { f.shell = 0; f.backward = false; f.speed *= 1.5; s.stun(f, 1); s.emit('plateBreak', { foe: f, part: 'shell', p: c.p }); }
    }
  },
  // Accroupi 0,7 s : c'est le moment. Ensuite il est à bord.
  Z025: {
    acts: { leap: { seconds: 0.7, wait: 6, first: 0.6, when: (s, f) => !f.crawl && gap(f, s.pilot) < 13, go(s, f) { f.from = { x: f.x, y: f.y ?? 0, z: f.z };
      f.to = { x: s.pilot.x + s.pilot.v * 0.4, z: s.pilot.z - 0.9 }; set(f, 'leap'); } } },
    states: { leap(s, f) { const k = Math.min(1, f.t / 0.75), a = f.from, b = f.to; f.x = a.x + (b.x - a.x) * k; f.z = a.z + (b.z - a.z) * k;
      f.y = a.y + ((s.pilot.y ?? 0) - a.y) * k + Math.sin(k * Math.PI) * 2.6; if (k >= 1) { if (Math.abs(f.x - s.pilot.x) < 2.6) board(s, f); else { set(f, 'stuck'); away(f, s.pilot, 3); } } },
      stuck(s, f) { f.y = floor(s, f); if (f.t > 1.2) set(f, 'walk'); } },
    walk(s, f, dt) { if (f.crawl) return false; if (gap(f, s.pilot) < 7) { away(f, s.pilot, pace(s, f) * dt); face(f, s.pilot, dt); return true; } go(s, f, s.pilot, dt); return true; },
      hit(s, f, c) { if (f.act?.kind === 'leap') c.value *= 1.4; }
  },
  // Un appendice long de six mètres tient le rail. Il se coupe, et ne repousse pas.
  Z026: {
    acts: { bind: { seconds: 0.9, wait: 7, first: 0, when: (s, f) => whole(f, 'tendril') && gap(f, s.pilot) <= 6.5, go(s, f) { set(f, 'bind'); s.emit('bind', { foe: f, seconds: 4 }); } } },
    states: { bind(s, f, dt) { face(f, s.pilot, dt); s.railJam = Math.max(s.railJam ?? 0, 0.12); if (f.t > 1.2 && s.time >= (f.lash ?? 0)) { f.lash = s.time + 1; s.hurtPilot(3, f);
      } if (f.t > 4) set(f, 'walk'); } },
    broke(s, f) { if (f.state === 'bind') set(f, 'walk'); s.railJam = 0; s.stun(f, 1.2); }, walk(s, f, dt) { if (!whole(f, 'tendril')) return false; if (gap(f, s.pilot) < 5.6) {
      face(f, s.pilot, dt); return true; } go(s, f, s.pilot, dt); return true; }
  },
  // Un seul coup assez fort l'écrase entier ; sinon il se déchire en deux.
  Z027: { death(s, f, c) { f.noCorpse = true; if (c.source !== 'self' && (f.last ?? 0) >= f.max * 0.35) return; s.emit('foeAct', { foe: f, kind: 'split', x: f.x, z: f.z });
    for (const k of [-1, 1]) { const o = summon(s, f, 'Z003', f.x + k * 0.5, f.z, 2); if (o) { o.speed *= 2.6; o.hp = o.max = 60; } } } },
  // Deux secondes sans dégât et il se referme : 25 PV par seconde. Une marque Genesis l'en empêche.
  Z028: { tick(s, f, dt) { const calm = s.time - (f.hurtAt ?? -9) > 2 && f.hp < f.max; if (calm && !f.regen) s.emit('foeSignal', { foe: f, kind: 'regen', seconds: 0.6 });
    f.regen = calm && heal(s, f, 25 * dt) > 0; } },
  // Un sillon court vers un générateur. Le monticule se tire ; sous terre il encaisse mieux.
  Z029: {
    spawn(s, f) { set(f, 'burrow'); sink(s, f, 1.2); f.crawl = false; },
    acts: { erupt: { seconds: 1, wait: 999, first: 0, in: 'burrow', when: (s, f) => gap(goalOf(s, f), f) < 2.4, go(s, f) { f.y = floor(s, f); f.lie = 0.5; camp(s, f, f.x, f.z, 2.4, f.dps * 3, 8);
      s.emit('slam', { x: f.x, z: f.z }); } } },
    states: { burrow(s, f, dt) { sink(s, f, 1.2); go(s, f, goalOf(s, f), dt, 1.35); } }, hit(s, f, c) { if (f.state === 'burrow' && !c.area) c.value *= 0.6; }
  },
  // Une caisse, ou un des nôtres, qui n'était pas là tout à l'heure. Son ombre ment.
  Z030: {
    spawn(s, f) { f.mask = f.seed < 0.5 ? 'crate' : 'ally'; f.spot = 7 + f.seed * 6; f.hold = 3 + f.seed * 4; },
    acts: { reveal: { seconds: 0.8, wait: 999, first: 0, in: 'disguise', when: (s, f) => shown(s, f) || f.t > f.hold || f.hp < f.max * 0.999, go(s, f) { f.mask = null; f.speed *= 1.9; } } },
    states: { disguise() {} }, walk(s, f, dt) { if (!f.mask || f.hp < f.max) { f.mask = null; return false; } if (gap(goalOf(s, f), f) < f.spot) { set(f, 'disguise'); return true;
      } go(s, f, goalOf(s, f), dt); return true; },
    hit(s, f, c) { if (f.state === 'disguise') c.value *= 1.6; }
  }
};
