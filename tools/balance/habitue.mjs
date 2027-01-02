// Robot « habitué » : la même main que robot.mjs, mais il se sert de ce qui fait la carte. Comparer les deux dit si la particularité d'une carte change quelque chose.
// Une ligne par carte dans TOOLS : ce qu'il vise, { prop, urgent } ; urgent : avant la horde, sinon seulement quand rien n'est à moins de CALM mètres du réseau.
import { Robot } from './robot.mjs';
import { faceOf } from '../../src/sim/modes/tools.js';
import { STEP } from '../../src/sim/siege.js';

const CALM = 4, crowd = (s, x, z, r) => s.foes.reduce((n, f) => n + (!f.boss && !f.docile && Math.hypot(f.x - x, f.z - z) < r ? f.cost : 0), 0);
const get = (s, id) => s.props.find(p => p.id === id), when = (ok, prop, urgent = true) => (ok && prop ? { prop, urgent } : null), first = list => list.find(Boolean) ?? null;
const best = list => list.filter(o => o.prop && o.v > 0).sort((a, b) => b.v - a.v)[0];
// Explosif ou piège : le meilleur de la liste, à partir de `least` points de menace dessous.
const trap = (s, ids, r, least, at = p => p) => { const o = best(ids.map(id => { const prop = get(s, id), c = prop && at(prop); return { prop, v: c ? crowd(s, c.x, c.z, r) : 0 }; })); return o && o.v >= least ? { prop: o.prop, urgent: true } : null; };
const wanted = s => Math.max(4, s.day);
// SANS=1 : le même robot, sans les objets de la carte. C'est le témoin de ce que vaut une particularité.
export const TOOLS = {
  M001: s => trap(s, ['bus'], 4.5, 10, () => ({ x: 10.6, z: -22.5 })),
  M002: s => when(s.decor.dark > 1, get(s, 'groupe')),
  M003: s => trap(s, ['lustre0', 'lustre1', 'lustre2'], 5, wanted(s) + 2) ?? trap(s, ['panneau0', 'panneau1', 'panneau2'], 6, wanted(s)),
  M004: s => trap(s, ['treuil0', 'treuil1', 'treuil2'], 14, wanted(s) + 2, p => [{ x: 0, z: -24 }, { x: -38, z: 7 }, { x: 38, z: 7 }][+p.id.at(-1)]),
  M005: s => best([0, 1, 2].map(i => ({ prop: get(s, 'commande' + i), v: s.queue.filter(q => q.cell !== undefined && Math.floor(q.cell / 3) === i && q.at < s.dayTime + 12).length - 1 }))) ?? null,
  M006: s => trap(s, ['camion0', 'camion1', 'camion2'], 5.5, wanted(s) + 3),
  M007: s => when(crowd(s, 0, -35, 8) >= wanted(s) + 4, get(s, 'coupling')),
  M008: s => trap(s, ['flare0', 'flare1', 'flare2'], 9, wanted(s), p => ({ x: p.x * 0.55, z: p.z + 2 })),
  M009: s => when(s.site.phase === 'high' || s.site.phase === 'warn' && s.site.t < 1, get(s, 'valve0') ?? get(s, 'valve1')),
  M010: s => first([0, 1, 2].map(i => when(s.site.fires[i].gas, get(s, 'valve' + i)))),
  M011: s => when(s.site.heat > 62, first([0, 1, 2].map(i => get(s, 'rods' + i)).filter(Boolean).sort((a, b) => Math.hypot(a.x - s.pilot.x, a.z - s.pilot.z) - Math.hypot(b.x - s.pilot.x, b.z - s.pilot.z)))),
  M012: s => s.site.lock ? null : trap(s, ['airlock0', 'airlock1', 'airlock2'], 5, wanted(s), p => ({ x: p.x - 3.7, z: -28 })),
  M013: s => when(true, get(s, 'hack0') ?? get(s, 'hack1') ?? get(s, 'hack2'), false),
  M014: s => { const c = s.site.crane; return when(c.phase === 'carry' && crowd(s, c.x, c.z, 3.4) >= 4, get(s, 'hook')); },
  M015: s => when(s.foes.reduce((n, f) => n + (!f.boss && !f.heavy && f.z > -18 && Math.hypot(f.x - 7.4, f.z + 20.6) < 16 ? f.cost : 0), 0) >= wanted(s), get(s, 'bell')),
  M016: s => trap(s, ['pyre0', 'pyre1', 'pyre2'], 5.5, wanted(s)) ?? when(s.site.fog > 0.5 && s.foes.length > 2, get(s, 'pyre2') ?? get(s, 'pyre0') ?? get(s, 'pyre1')),
  M017: s => first([0, 1, 2, 3].map(i => when(s.site.open[i] >= 1, get(s, 'seal' + i)))),
  M018: s => trap(s, ['crack0', 'crack1', 'crack2'], 4, wanted(s)) ?? when(s.site.frost[s.pilot.u < -4.8 ? 0 : s.pilot.u < 4.8 ? 1 : 2] > 0.5, get(s, 'heater' + (s.pilot.u < -4.8 ? 0 : s.pilot.u < 4.8 ? 1 : 2)), false),
  M019: s => trap(s, ['thumper0', 'thumper1', 'thumper2'], 14, wanted(s) + 3),
  M020: s => trap(s, ['sector0', 'sector1', 'sector2', 'sector3'], 7, wanted(s))
};
// Ce qui oblige à changer de voie : la rame folle de M008, annoncée 3,2 s avant. Rejoint l'aiguillage le plus proche et l'emprunte, puis revient : de la voie arrière, la horde est hors de vue.
const BRANCHES = ['M004', 'M006'];
const LEAVE = { M008: s => s.site.alarm?.track === s.pilot.track || s.site.train?.track === s.pilot.track && s.site.train.t < 0.4 || s.pilot.track === 1 && !s.site.train && !s.site.alarm };
export class MapRobot extends Robot {
  tool() {
    const s = this.s, w = !process.env.SANS && s.phase === 'combat' && !s.grand && TOOLS[s.map.id]?.(s); if (!w?.prop) return null; const o = w.prop, e = { x: s.pilot.x, y: s.pilot.y + 2.4, z: s.pilot.z };
    if (!w.urgent && this.threat < CALM) return null; if (this.front(o) < 0.3 || s.covered(e, o)) return null; return o;
  }
  // Sur une voie en boucle, robot.mjs finit tout ce qu'il a devant lui avant de se retourner, même si l'on démonte un générateur dans son dos. Ici, une cible de dos coûte le temps d'aller la prendre.
  weigh(f, v) {
    const s = this.s, p = s.pilot; if (!s.track.loop || s.grand || this.front(f) >= 0.35) return v; const at = faceOf(s, { x: f.x, z: f.z }); if (at.track !== p.track) return v;
    const l = s.track.max - s.track.min, gap = Math.abs(((at.u - p.u + l / 2) % l + l) % l - l / 2); return v - 60 + 2 + gap * 0.35;
  }
  input() {
    const input = super.input(); if (!this.k) return input; if ((this.look = (this.look ?? 0) - STEP) <= 0) { this.look = 0.25; const t = this.tool(); if (t !== this.aimed && t) this.hand = this.k.wait; this.aimed = t; }
    const p = this.s.pilot;
    if (this.s.phase === 'combat' && !this.s.grand && LEAVE[this.s.map.id]?.(this.s)) { const l = this.s.map.links.filter(k => k.track === p.track).sort((a, b) => Math.abs(a.u - p.u) - Math.abs(b.u - p.u))[0]; if (Math.abs(l.u - p.u) < 1.5) input.climb = l.dir || 1; input.move = Math.sign(l.u - p.u); }
    // M005 : la traverse coupe la cour en deux ; il la prend quand sa cible est de l'autre côté du poste.
    if (this.s.map.id === 'M005' && !this.s.grand && p.track === 0 && this.goal && this.front(this.goal) < 0) { const t = this.s.track, half = t.max, side = Math.abs(p.u) < half / 2, d = side ? p.u : half - Math.abs(p.u); if (Math.sign(this.goal.z - 6.5) === (side ? 1 : -1) && Math.abs(d) < 7) { if (Math.abs(d) < 0.7) input.climb = -1; input.move = side ? -Math.sign(p.u) : Math.sign(p.u) || 1; } }
    // Cartes à branches : robot.mjs ne prend un aiguillage que pour un repère, jamais pour une cible. Ici, il change de rail quand sa cible est dans son dos et qu'une autre voie lui fait face.
    // Le boss frappe un côté entier du terrain : du bout d'une branche, on ne peut pas esquiver. On revient sur la voie centrale dès qu'il entre.
    const home = BRANCHES.includes(this.s.map.id) && !this.s.grand && this.s.boss?.state && p.track !== 0 && this.s.map.links.find(k => k.track === p.track && k.to === 0);
    if (home) { if (Math.abs(home.u - p.u) < 1.4) input.climb = home.dir || 1; input.move = Math.sign(home.u - p.u); return input; }
    if (BRANCHES.includes(this.s.map.id) && !this.s.grand && !this.s.boss && this.s.phase === 'combat' && this.goal && this.front(this.goal) < 0.35) {
      const g = this.goal, ahead = t => Math.max(...[0.1, 0.3, 0.5, 0.7, 0.9].map(k => { const a = t.at(t.min + (t.max - t.min) * k), x = g.x - a.x, z = g.z - (a.z ?? 0); return (-Math.sin(a.yaw) * x - Math.cos(a.yaw) * z) / (Math.hypot(x, z) || 1); })), t = this.s.map.tracks.map(ahead), to = t.indexOf(Math.max(...t));
      const l = to !== p.track && (this.s.map.links.find(k => k.track === p.track && k.to === to) ?? this.s.map.links.find(k => k.track === p.track && k.to === 0)); if (l) { if (Math.abs(l.u - p.u) < 1.4) input.climb = l.dir || 1; input.move = Math.sign(l.u - p.u); }
    }
    if (!this.aimed || !this.s.props.includes(this.aimed)) return input; this.hand -= STEP; input.aim = this.aim(this.aimed); input.fire = this.hand <= 0 && this.s.gun.heat < this.k.heat; return input;
  }
}
