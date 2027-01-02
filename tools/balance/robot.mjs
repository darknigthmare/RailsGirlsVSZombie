// Robot tireur commun aux tests et aux mesures. Il lit les mêmes repères que le joueur (s.markers) et ne tire que sur ce qu'il voit.
import { Siege, STEP } from '../../src/sim/siege.js';
import { BOSSES } from '../../src/sim/bosses/index.js';
import { aimPoint, inDanger } from '../../src/sim/bosses/kit.js';
import { carry } from '../../src/sim/weapons/fire.js';
import { faceOf } from '../../src/sim/modes/tools.js';

export const SKILLS = { bon: { error: 0.8, wait: 0.22, head: 0.2, heat: 90 }, regulier: { error: 1.2, wait: 0.38, head: 0.14, heat: 92 }, debutant: { error: 1.7, wait: 0.55, head: 0.05, heat: 97 }, passif: null };
const rnd = seed => () => { seed = Math.imul(seed ^ (seed >>> 15), 2246822519) + 0x6d2b79f5 | 0; return ((seed ^ (seed >>> 13)) >>> 0) / 4294967296; };
const eye = p => ({ x: p.x + Math.sin(p.yaw) * 3.8, y: p.y + 2.4, z: p.z + Math.cos(p.yaw) * 3.8 });

export class Robot {
  constructor(s, skill = 'bon') { this.s = s; this.k = SKILLS[skill]; this.random = rnd(s.seed + 11); this.goal = null; this.wait = 0; this.off = { x: 0, y: 0 }; this.think = 0; }
  spend() {
    const s = this.s; if (s.phase === 'shop' && s.offers[0]) s.takeCard(s.offers[0].id); if (!this.k) return; s.repair();
    const launch = s.sum('launchEarly') > -1e6; if (launch && s.canLaunch) { while (s.buyModule('power')); return s.launchJudgment(); }
    const lost = () => s.gens.filter(g => g.hp <= 0).length; if (launch) { while (s.forecast() < 104 && this.raise('GEN04')); if (s.forecast() < 104 && s.day < s.lastDay - 1) { while (this.raise('GEN01')); if (s.freeSlots().length && (!s.grand || lost() || s.credits < 700)) return; } } else while (lost() && this.raise('GEN01'));
    while (s.buyModule('power') || s.buyModule('cooling')); if (!launch) while (s.credits > 1500 && this.raise('GEN02'));
  }
  // S'écarte d'une zone annoncée, en gardant son élan, et repart de l'autre côté au bout du rail.
  flee(z) { const p = this.s.pilot, t = this.s.track, away = Math.abs(p.v) > 0.3 ? Math.sign(p.v) : p.x >= z.x ? 1 : -1; if (!t.loop && (away > 0 ? t.max - p.u : p.u - t.min) < 1) return -away; return away; }
  front(o) { const p = this.s.pilot, e = eye(p), x = o.x - e.x, z = o.z - e.z, d = Math.hypot(x, z) || 1; return (-Math.sin(p.yaw) * x - Math.cos(p.yaw) * z) / d; }
  toward(o, near = 0) { const p = this.s.pilot, t = this.s.track, a = t.at(Math.min(t.max, p.u + 0.5)), b = t.at(Math.max(t.min, p.u - 0.5)), d = q => Math.hypot(q.x - o.x, (q.z ?? 0) - o.z), f = faceOf(this.s, o); if (f.track === p.track) { const l = t.max - t.min; let g = f.u - p.u; if (t.loop) g = ((g + l / 2) % l + l) % l - l / 2; return Math.abs(g) < 0.5 + near ? 0 : Math.sign(g); } 
    // Le repère est sur une autre voie : rejoindre l'aiguillage qui y mène, puis l'emprunter.
    const l = this.s.map.links?.find(k => k.track === p.track && k.to === f.track) ?? this.s.map.links?.find(k => k.track === p.track && k.to === 0); if (l && near === 0) { if (Math.abs(l.u - p.u) < 1.4) { this.climb = l.dir || 1; return 0; } return Math.sign(l.u - p.u); }
    return d(a) < d(b) ? 1 : -1; }
  aim(o, head) {
    const e = eye(this.s.pilot), part = o.parts?.find(p => !p.off && (p.zone === 'weak' || p.zone === 'head')) ?? o.parts?.find(p => !p.off), at = part ? this.s.local(o, part.x, part.y, part.z) : { x: o.x, z: o.z, y: (o.y ?? 0) + (o.h ? (o.crawl ? 0.4 : head ? o.h - o.head : o.h * 0.65) : 0) };
    const x = at.x - e.x, y = at.y - e.y, z = at.z - e.z, l = Math.hypot(x, y, z), k = Math.PI / 180, dx = x / l + this.off.x * k * (z / l), dy = y / l + this.off.y * k, dz = z / l - this.off.x * k * (x / l), m = Math.hypot(dx, dy, dz); return { o: e, d: { x: dx / m, y: dy / m, z: dz / m } };
  }
  // Face à un boss : viser ce qu'il demande (def.aim), avec le délai et l'erreur de la main, et quitter les places menacées.
  duel(b) {
    const s = this.s, p = s.pilot, def = BOSSES[b.id], t = s.track, bad = u => [-0.4, 0, 0.4].some(k => inDanger(s, u + k)), wish = def.stand?.(s, b), from = wish ?? p.u; let move = 0;
    if (!bad(from)) move = Math.abs(from - p.u) > 0.4 ? Math.sign(from - p.u) : 0; else find: for (let k = 0.4; k < 30; k += 0.4) for (const e of [Math.sign(p.v) || 1, -(Math.sign(p.v) || 1)]) { const u = p.u + e * k; if ((t.loop || (u >= t.min && u <= t.max)) && !bad(u)) { move = e; break find; } }
    const duty = s.view === 1 && s.foes.find(f => f.duty && f.hp > 0), goal = duty ? { foe: duty, part: duty.parts?.find(q => q.zone === 'weak' && !q.off) } : def.aim(s, b), key = goal && (goal.foe?.uid ?? 0) + ':' + (goal.part?.id ?? goal.prop?.id ?? ''); if (key !== this.key) { this.key = key; this.wait = this.k.wait; } this.wait -= STEP;
    if ((this.think -= STEP) <= 0) { this.think = 0.1; const a = this.random() * 6.283, r = Math.sqrt(-2 * Math.log(1 - this.random() * 0.98)) * this.k.error * 0.6; this.off = { x: Math.cos(a) * r, y: Math.sin(a) * r }; }
    const input = { move, skill: true, ultimate: s.energy >= 100, super: s.superCharge >= 100, ground: { x: b.x, z: b.z }, defend: s.invaders.some(i => i.t > 0.35) }; if (!goal) return input;
    const f = goal.foe, at = goal.head && f && !goal.part ? { x: f.x, y: (f.y ?? 0) + f.h - f.head, z: f.z } : f?.crawl && !goal.part ? { x: f.x, y: 0.4, z: f.z } : aimPoint(s, goal); input.aim = this.aim(at); input.fire = this.wait <= 0 && s.gun.heat < this.k.heat; return input;
  }
  // Entrées d'un pas de temps.
  input() {
    const s = this.s, p = s.pilot; if (!this.k) return {}; if (s.phase === 'boss' && s.boss?.hp > 0) return this.duel(s.boss); const marks = s.markers ?? [], input = { defend: s.invaders.some(i => i.t > 0.35), skill: true, ultimate: s.energy >= 100, super: s.superCharge >= 100 && s.foes.length > 6 };
    if ((this.think -= STEP) <= 0) {
      this.think = 0.1; const targets = s.targets(), near = f => Math.min(...targets.map(g => Math.hypot(g.x - f.x, g.z - f.z)), Math.hypot(p.x - f.x, p.z - f.z) + 2), calm = marks.filter(m => m.kind === 'épargner').map(m => m.ref);
      let best = null, top = Infinity; for (const f of s.foes) { if (f.docile || f.hidden || f.untouchable || f.aboard || calm.includes(f) || !s.seen(f)) continue; const v = near(f) - (f.boss ? 2 : 0) + (this.front(f) < 0.35 ? 60 : 0) + (s.covered(eye(p), { x: f.x, y: (f.y ?? 0) + f.h * 0.6, z: f.z }) ? 25 : 0) + (f === this.goal ? -1.5 : 0); const w = this.weigh(f, v); if (w < top) { top = w; best = f; } }
      const shoot = marks.find(m => m.kind === 'tirer' && this.front(m.ref) > 0.3), quarry = marks.find(m => m.kind === 'viser' && s.foes.includes(m.ref) && !m.ref.docile); if (quarry && top > 5) best = quarry.ref; if (shoot && s.props.includes(shoot.ref) && top > 7) { best = shoot.ref; top = 0; }
      // Sur une voie en boucle, la cible signalée peut être derrière : la main tourne vers elle quand rien ne presse.
      const back = s.track.loop && !shoot && top > 7 && marks.find(m => m.kind === 'tirer' && s.props.includes(m.ref)); if (back) { best = back.ref; top = 0; }
      if (best !== this.goal) { this.wait = this.k.wait; this.head = this.random() < this.k.head; } this.goal = best; this.threat = top; const a = this.random() * 6.283, r = Math.sqrt(-2 * Math.log(1 - this.random() * 0.98)) * this.k.error; this.off = { x: Math.cos(a) * r, y: Math.sin(a) * r };
    }
    this.wait -= STEP; const g = this.goal, side = s.waves?.[0]?.side ?? (s.boss?.state === 'raise' && s.boss.id !== 'Z076P' ? s.boss.side : 0), danger = s.telegraphs.find(t => !t.friendly && t.r && Math.hypot(t.x - p.x, t.z - p.z) < t.r + 0.6), go = marks.find(m => m.kind === 'aller');
    input.move = side ? (p.x * side < -1.6 ? 0 : -side) : danger ? this.flee(danger) : s.trial?.goal === 'drive' ? (this.way = p.u > s.track.max - 1 ? -1 : p.u < s.track.min + 1 ? 1 : this.way ?? 1) : go ? this.toward(go.ref) : g && this.front(g) < 0.35 ? this.toward({ x: g.x, z: g.z }, 0.01) : this.settle(g);
    if (this.climb) { input.climb = this.climb; this.climb = 0; } const noise = marks.some(m => m.kind === 'épargner' && s.task?.kind === 'study') && s.task.noise > 55 && this.threat > 3, scan = s.task?.kind === 'observe' && this.threat > 9 && marks.find(m => m.kind === 'viser');
    if (scan) { this.off = { x: 0, y: 0 }; input.aim = this.aim(scan.ref); return input; } if (!g) return input;
    input.aim = this.aim(g, this.head); const spare = s.task?.kind === 'observe' && s.foes.some(f => { if (!f.docile) return false; const { o, d } = input.aim, x = f.x - o.x, y = (f.y ?? 0) + f.h * 0.5 - o.y, z = f.z - o.z; return (x * d.x + y * d.y + z * d.z) / Math.hypot(x, y, z) > 0.9985; });
    input.fire = this.wait <= 0 && s.gun.heat < this.k.heat && !noise && !spare && this.ready(g); return input;
  }
  // Points d'appui d'un autre style de jeu : poids d'une cible, place à prendre, moment de tirer. Neutres ici.
  raise(id) { return this.s.build(id); }
  weigh(f, v) { return v; }
  settle() { return 0; }
  ready() { return true; }
}
// Le même tireur, qui joue selon son arme. Arme courte : il glisse en face de ce qui menace, prend ce qu'il peut atteindre, ne tire pas dans le vide et bâtit près du rail.
// Arme lente : il cherche les corps alignés et compte la chaleur du prochain coup. Arme à charge : il garde la gâchette en changeant de cible. Toujours : un cracheur déjà en train de tirer passe avant un marcheur en route.
export class AdaptedRobot extends Robot {
  get own() { return this.s.base.range ?? 99; }
  get reach() { return carry(this.s, this.own) - 0.4; }
  get piercing() { const w = this.s.base; return w.interval > 0.4 && (['lance', 'rail'].includes(w.kind) || w.pierce > 0); }
  get short() { return this.own < 30; }
  far(f, u = this.s.pilot.u) { const at = this.s.track.at(u); return Math.hypot(f.x - at.x, f.z - (at.z ?? 0)) - (f.r ?? 0); }
  // Place du rail la plus proche d'où la cible est à d mètres ; à défaut, celle qui en approche le plus.
  spot(f, d) { const { min, max } = this.s.track, p = this.s.pilot; let best = p.u, score = Infinity; for (let u = min; u <= max; u += 0.5) { const v = Math.max(0, this.far(f, u) - d) * 20 + Math.abs(u - p.u); if (v < score) { score = v; best = u; } } return best; }
  raise(id) { const s = this.s; if (!this.short) return s.build(id); const near = s.freeSlots().sort((a, b) => s.map.slots[b].z - s.map.slots[a].z)[0]; return s.build(id, near); }
  // Arme lente qui traverse : combien d'autres corps sur la même ligne ?
  row(f) { const p = this.s.pilot, x = f.x - p.x, z = f.z - 3.8, l = Math.hypot(x, z); let n = 0; for (const o of this.s.foes) { if (o === f || o.hidden) continue; const a = o.x - p.x, b = o.z - 3.8, t = (a * x + b * z) / l; if (t > 2 && t < l + 10 && Math.abs(a * z - b * x) / l < o.r * 0.8) n++; } return n; }
  weigh(f, v) { v -= f.attack && f.range > 3 ? f.range - 1 : 0; if (this.piercing) v -= Math.min(4, this.row(f)) * 1.5; if (!this.short) return v; const u = this.spot(f, this.own * 0.75), left = this.far(f, u) - this.reach; return v + Math.abs(u - this.s.pilot.u) * 0.35 + (left > 0 ? 25 + left : 0); }
  settle(g) { if (!g || !this.short) return 0; const gap = this.spot(g, this.own * 0.75) - this.s.pilot.u; return Math.abs(gap) < 0.4 ? 0 : Math.sign(gap); }
  ready(g) { const s = this.s; return this.far(g) <= this.reach && (s.gun.heat + s.heatPerShot < 100 || !!s.gun.lance); }
  input() { const input = super.input(); if (this.s.phase === 'combat' && this.s.gun.lance && this.goal && this.wait > 0) input.fire = true; return input; }
}
// Joue une partie jusqu'à sa fin. Renvoie la partie ; s.stuck si elle ne se termine pas.
export function play(config, { skill = 'bon', seconds = 4500, days = 0, check } = {}) {
  const s = new Siege(config), r = new Robot(s, skill); let n = 0, boss = 0;
  for (let t = 0; t < seconds; t += STEP) {
    if (s.phase === 'victory' || s.phase === 'defeat') { s.bossSeconds = boss; return s; } if (days && s.day > days) return s;
    if (s.phase === 'construction' || s.phase === 'shop') { r.spend(); if (s.phase !== 'judgment') s.startDay(); }
    s.step(STEP, r.input()); if (s.phase === 'boss') boss += STEP; if (++n % 30 === 0) { check?.(s); s.drain(); }
  }
  s.stuck = true; return s;
}
