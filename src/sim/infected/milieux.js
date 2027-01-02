// G — Milieux : le lieu les cache, le lieu les trahit.
import { set, go, gap, goalOf, inReach, strike, board, camp, away, advance, mutate, resize, clamp, drop, floor, acted, sink, shown } from './kit.js';
import { notice, prop } from '../modes/tools.js';

// Une seule galerie par jour. La refermer écrase celui qui s'y trouve encore. Les pierres qui la bouchent encaissent un tir ; une explosion compte triple.
function dig(s, f) {
  const at = { x: f.x, y: 0, z: f.z, r: f.r, h: f.h }; advance(s, at, 0.4);
  s.gallery = { day: s.day, prop: prop(s, { id: 'galerie', kind: 'galerie', label: 'Galerie', x: at.x, y: 0.5, z: at.z, r: 1, hp: 420, blast: 3, big: 1.5, daily: true, on() {
    for (const o of s.foes.filter(o => o.dug === s.gallery.prop)) s.damage(o, 'torso', 1, { x: o.x, y: 0.4, z: o.z }, { x: 0, y: -1, z: 0 }, 5, { damage: 900, source: 'map' });
    notice(s, 'Galerie bouchée', 'Les suivants viendront du fond', { x: at.x, z: at.z }); } }) }; notice(s, 'Une galerie s’ouvre', 'Une explosion la referme', { x: at.x, z: at.z });
}

export default {
  // Nage sous la surface jusqu'à six mètres de sa cible. L'électricité traverse l'eau.
  Z061: {
    spawn(s, f) { sink(s, f, 1.35); set(f, 'swim'); }, acts: { emerge: { seconds: 0.8, wait: 999, first: 0, in: 'swim', when: (s, f) => gap(goalOf(s, f), f) < 6, go(s, f) { set(f, 'rise'); } } },
    states: { swim(s, f, dt) { sink(s, f, 1.35); go(s, f, goalOf(s, f), dt, 1.3); }, rise(s, f, dt) { if (drop(s, f, dt, 3)) set(f, 'walk'); } },
    hit(s, f, c) { if (c.element === 'Électricité') { c.value *= 2; if (f.state === 'swim') { f.act = null; set(f, 'rise'); s.stun(f, 1.2); } } }
  },
  // Une balle qui le frôle sans le toucher le défait en sable ; il se reforme trois mètres plus loin.
  Z062: {
    aimed(s, f, near, sure) { if (sure || near > 1.3 || f.state === 'sand' || s.time < (f.dust ?? 0) || f.aboard) return; f.dust = s.time + 4; f.act = null; f.untouchable = f.hidden = true;
      f.veer = s.hordeRandom() < 0.5 ? -1 : 1; set(f, 'sand'); acted(s, f, 'sand'); },
    states: { sand(s, f, dt) { f.hidden = !shown(s, f); const c = Math.cos(f.heading), n = Math.sin(f.heading); f.x += (f.veer * c + n * 0.8) * 3 * dt; f.z += (c * 0.8 - f.veer * n) * 3 * dt;
      if (f.t > 1.1) { f.untouchable = f.hidden = false; set(f, 'walk'); } } }
  },
  // Blanc sur blanc : seule sa buée se voit au loin. Le feu le découvre et le blesse.
  Z063: {
    tick(s, f, dt) { const seen = shown(s, f) || f.burn || f.marks.Feu || f.act || gap(f, s.pilot) < 11 || s.time - (f.hurtAt ?? -9) < 0.8;
      f.fade = clamp((f.fade ?? 0.85) + (seen ? -2.5 : 0.8) * dt, 0, 0.85);
      if ((f.breath = (f.breath ?? 0) - dt) <= 0) { f.breath = 1.7; s.emit('breath', { foe: f }); } }, hit(s, f, c) { if (c.element === 'Feu') c.value *= 1.7; },
    acts: { pounce: { seconds: 0.8, wait: 4, first: 0.5, when: (s, f) => gap(goalOf(s, f), f) < 6, go(s, f) { const g = goalOf(s, f), l = gap(g, f); if (l > 1.4) away(f, g, 1.4 - l);
      strike(s, f, g, f.dps * 2.8); } } }
  },
  // Attend dans les branches, descend sans bruit, puis se laisse tomber. Seules des feuilles le trahissent.
  Z064: {
    spawn(s, f) { advance(s, f, 0.3 + s.hordeRandom() * 0.35); f.y = floor(s, f) + 6.5; f.hold = 1 + s.hordeRandom() * 3; set(f, 'perch'); },
    acts: { rustle: { seconds: 0.8, wait: 999, first: 0, in: 'perch', when: (s, f) => f.t > f.hold || f.hp < f.max, go(s, f) { set(f, 'descend'); } }, leap: { seconds: 0.7, wait: 6, first: 2,
      when: (s, f) => gap(f, s.pilot) < 8 && !f.crawl, go(s, f) { f.from = { x: f.x, y: f.y, z: f.z }; set(f, 'leap'); } } },
    states: { perch() {}, descend(s, f, dt) { if (drop(s, f, dt, f.hp < f.max * 0.6 ? 7 : 2.2)) set(f, 'walk'); }, leap(s, f) { const k = Math.min(1, f.t / 0.7), a = f.from, p = s.pilot;
      f.x = a.x + (p.x - a.x) * k; f.z = a.z + (p.z - 0.9 - a.z) * k; f.y = a.y + ((p.y ?? 0) - a.y) * k + Math.sin(k * Math.PI) * 2.2; if (k >= 1) board(s, f); } },
    walk(s, f, dt) { if (f.crawl || f.seed < 0.4) return false; go(s, f, s.pilot, dt); return true; }
  },
  // Frappe les étais : des pierres tombent là où il l'a décidé, annoncées au sol. En Grand Siège, il faut d'abord être en haut : depuis la plaine, il brisait des générateurs à 10 m au-dessus de lui (D277). rampart : partie enregistrée avant.
  // Une galerie s'ouvre à mi-chemin : tous ceux du jour en sortent. Une explosion ou un tir soutenu la referme, et les suivants viennent du fond.
  Z065: {
    spawn(s, f) {
      f.crawl = true; f.low = true; if (s.grand || s.config.gaps === false || f.free || s.phase !== 'combat') return; if (s.gallery?.day !== s.day) dig(s, f);
      const p = s.gallery.prop; if (s.props.includes(p)) { f.x = p.x + (f.seed - 0.5) * 1.2; f.z = p.z; f.dug = p; set(f, 'emerge'); }
    },
    states: { emerge(s, f) { if (f.t > 1.6) { f.dug = null; set(f, 'walk'); } } },
    acts: { rocks: { seconds: 1, wait: 7, first: 2, when: (s, f) => (f.over || !s.grand || s.config.rampart !== undefined) && gap(goalOf(s, f), f) < 18, go(s, f) { const g = s.hordeRandom() < 0.35 ? s.pilot : goalOf(s, f), x = g.x, z = g.z;
      s.telegraph({ kind: 'rocks', x, z, r: 2, seconds: 1.1, run: () => { camp(s, f, x, z, 1.6, 20, 10); s.emit('slam', { x, z }); } }); } } }
  },
  // Ne bouge que lorsque la lumière vacille. Un faisceau braqué sur lui le fige. Voir effects.js : le vacillement est le même pour tous.
  Z066: {
    aimed(s, f, near) { if (near < 1.6) { f.lit = true; f.litUntil = s.time + 0.8; } }, tick(s, f) { if (f.lit && s.time > f.litUntil) f.lit = false; },
    states: { still(s, f, dt) { if (dark(s) && !f.lit) set(f, 'blink'); else if (inReach(s, f)) strike(s, f, f.target, f.dps * dt); }, blink(s, f, dt) { if (!dark(s) || f.lit) { set(f, 'still');
      return; } if (go(s, f, goalOf(s, f), dt, 3.2)) { if (f.target) strike(s, f, f.target, f.dps * 1.6 * dt); else if (!f.boarded) f.boarded = board(s, f); } } }, spawn(s, f) { set(f, 'still');
      }, walk(s, f) { set(f, 'still'); return true; }
  },
  // À mi-vie, il devient autre chose. L'abattre d'un trait l'en empêche.
  Z067: { acts: { mutate: { seconds: 1.1, wait: 1e9, first: 0, when: (s, f) => !f.mutated && f.hp <= f.max / 2, go(s, f) { f.mutated = true; const k = f.hp; mutate(s, f);
    f.hp = Math.max(f.hp, k); f.speed *= 1.3; f.dps *= 1.6; resize(f, 1.18); f.crawl = false; f.legHp = f.max; } }, claw: { seconds: 0.7, wait: 3, first: 1,
    when: (s, f) => f.mutated && inReach(s, f), go(s, f) { if (inReach(s, f)) strike(s, f, goalOf(s, f), f.dps * 2); } } } },
  // Un rang entier sort de terre, bien plus près que la rue.
  Z068: { spawn(s, f) { if (f.raised) return; advance(s, f, 0.42); sink(s, f, 1.7); set(f, 'rise'); s.emit('foeSignal', { foe: f, kind: 'rise', seconds: 1.4 }); },
    states: { rise(s, f, dt) { if (drop(s, f, dt, 1.2)) set(f, 'walk'); } } },
  // Un bras long comme une rame. Il guette les bouts du rail : le centre est hors d'atteinte.
  Z069: {
    spawn(s, f) { sink(s, f, 1.1); set(f, 'swim'); f.edge = (f.x || f.side) < 0 ? -1 : 1; },
    acts: { grab: { seconds: 0.9, wait: 5, first: 1, in: 'swim', when: (s, f) => gap(f, s.pilot) < 7.5, go(s, f) { if (gap(f, s.pilot) < 8.5) { set(f, 'bind');
      s.emit('bind', { foe: f, seconds: 3 }); f.held = f.hp; } else set(f, 'swim'); } } },
    states: {
      swim(s, f, dt) { sink(s, f, 1.1); const t = s.track, end = t.at(f.edge > 0 ? t.max : t.min), goal = t.loop || f.age > 30 ? goalOf(s, f) : { x: end.x + f.edge * 0.5, z: (end.z ?? 0) - 4 };
        if (go(s, f, goal, dt, 1.2) && goal.hp > 0) set(f, 'rise'); },
      bind(s, f, dt) { drop(s, f, dt, 2); s.railJam = Math.max(s.railJam ?? 0, 0.12); s.hurtPilot(3 * dt, f); if (f.t > 3 || f.held - f.hp > f.max * 0.2 || gap(f, s.pilot) > 9.5) {
        if (f.held - f.hp > f.max * 0.2) s.stun(f, 1); s.railJam = 0; set(f, 'swim'); } }, rise(s, f, dt) { if (drop(s, f, dt, 3)) set(f, 'walk'); }
    }
  },
  // Va droit au générateur qui rapporte le plus et boit la charge : 0,2 point par seconde. Rien d'autre n'est aussi urgent.
  Z070: {
    preferGen: g => 1.5 / (0.5 + g.charge), tick(s, f, dt) { if (!f.attack || !f.target?.gen || f.silenced > 0) { if (f.state === 'drink') set(f, 'walk'); f.sip = 0; return;
      } if (!f.sip) s.emit('foeSignal', { foe: f, kind: 'drink', seconds: 0.8 }); f.sip += dt; if (f.sip < 0.8) return; if (f.state !== 'drink') { set(f, 'drink');
      s.emit('drain', { foe: f, gen: f.target }); } s.charge = Math.max(0, s.charge - 0.2 * dt); }
  }
};
// Vacillement commun : 1,5 s de lumière, 1 s de noir. Une carte sans lumière (s.map.dark) les laisse libres.
export const dark = s => s.map.dark === true || s.decor?.dark > 0 || s.time % 2.5 > 1.5;
