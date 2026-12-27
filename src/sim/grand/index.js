// Grand Siège : le même siège, vu d'un rempart, contre une foule. Actif seulement avec config.scale === 'grand' ; sinon s.grand n'existe pas et rien ici ne tourne.
// La foule vit en quatre temps : au loin (s.grand.crowd, corps simplifiés), dans la plaine (s.foes), dans la pile au pied d'un bastion (f.pile), puis en haut (f.over).
// Lu par le rendu : s.grand.crowd, piles[], ladders[], gate, inside[]. Événements : 'farDeath', 'grand' { kind, x, y, z }, plus les 'notice' et 'incoming' habituels.
import { clamp, data, hitCapsule, hitSphere } from '../core.js';
import { INFECTED } from '../infected.js';
import { SHEETS } from './sheets.js';
import { BASTION, CREST, grandMap } from './place.js';
import { EFFECT, TUNING as T, level, old, tune } from './rules.js';
import { SUPERS } from '../supers.js';
import { body, swell, tide } from './horde.js';

export { SHEETS, grandMap, swell, tune, T as TUNING };
export { wantsGrand } from './rules.js';
const AIR = new Set(['fly', 'dive', 'leap']), light = f => f.cost <= T.mass.cost;
const WINGS = new Set(['Z034', 'Z035']); // chauves-souris et corbeaux : par petits vols, jamais toute la nuée à la fois
const special = id => INFECTED[id].cost >= 4;

// Ce qui dépasse devant un boss, en mètres, parmi ses parties plus hautes que `low` × sa taille.
const ahead = (b, low) => Math.max(b.r, ...(b.parts ?? []).filter(p => !p.off && p.y + p.r > b.h * low).map(p => p.z + p.r));

// Tête derrière un bouclier encore levé : ce boss attend de l'avoir baissé pour s'agripper, sinon rien ne serait à viser contre le mur.
const veiled = b => { const h = b.parts?.find(p => p.zone === 'head' && !p.off); return !!h && b.parts.some(p => p.zone === 'plate' && !p.off && p.z >= h.z && p.r > h.r * 1.5 && Math.hypot(p.x - h.x, p.y - h.y) < p.r); };

export class Grand {
  constructor(s) {
    this.s = s; this.map = s.map; this.sheet = s.map.grand; this.crowd = []; this.inside = []; this.ladders = []; this.falling = []; this.fallen = { mark: 0, list: [] }; this.wave = -1;
    this.piles = s.map.slots.map((o, slot) => ({ slot, x: o.x, level: 0, bodies: [], need: T.pile.need(s.map.H), told: false })); this.gate = { x: this.sheet.gate, hp: T.gate.hp, max: T.gate.hp, open: false, shown: false };
    const r = s.rules; r.days = r.days.map(T.days); r.creditsPerThreat = T.credits * level(s).pay; s.fx.set('grand', [EFFECT]);
  }
  tune(w) { return tune(w); }
  schedule() { return tide(this.s); }

  // --- Le jour ---------------------------------------------------------------------
  start() {
    const s = this.s, day = s.day; this.clear(); this.fallen = { mark: this.fallen.mark + 1, list: [] }; this.crowd = s.queue.map(e => body(s, e)); this.total = this.crowd.length; s.queue = []; this.wave = -1;
    const g = this.gate; g.shown = day >= T.gate.from; g.max = T.gate.hp + T.gate.step * day; g.hp = g.open ? g.max / 2 : g.max; g.open = false; g.half = false;
    if (day === T.gate.from) this.say('La porte', 'Au pied du mur : tenez-la, ou ils prendront l’escalier.', this.gateAt());
    this.plan = day < T.ladder.from ? [] : Array.from({ length: Math.min(4, 1 + Math.floor((day - T.ladder.from) / 2)) }, (_, i, a = 0) => s.left * (0.25 + 0.55 * (i + s.hordeRandom() * 0.7) / Math.min(4, 1 + Math.floor((day - T.ladder.from) / 2))));
  }
  clear() { this.crowd = []; this.inside = []; this.falling = []; for (const l of this.ladders) this.s.props = this.s.props.filter(p => p !== l.prop); this.ladders = []; for (const p of this.piles) Object.assign(p, { level: 0, bodies: [], told: false }); this.plan = []; }
  // Le boss arrive devant une foule qui regarde de loin : elle meurt sous les balles, mais n'avance pas.
  boss() { const s = this.s, W = this.sheet.width; this.crowd = Array.from({ length: T.watch }, () => body(s, { id: 'Z001', x: (s.hordeRandom() * 2 - 1) * W, z: -(this.map.foot + 85 + s.hordeRandom() * (this.sheet.depth - this.map.foot - 90)), at: Infinity, lane: 0, still: true })); }
  say(text, sub) { this.s.emit('notice', { text, sub }); } // le lieu est donné par marks(), pour ne pas empiler deux étiquettes
  gateAt() { return { x: this.gate.x, y: 0, z: this.map.line(this.gate.x) - this.map.foot }; }

  // --- Naissance d'un infecté complet ---------------------------------------------------
  // Avant le comportement de l'espèce : points de vie et portée à l'échelle de la foule.
  dress(f, more) {
    if (f.annexe) return; if (more.hp === undefined) { const k = (light(f) ? T.mass.hp : T.heavy.hp) * (this.tough ?? 1); f.hp = f.max = Math.max(1, Math.round(f.max * k)); f.armHp = f.legHp = f.hp * 0.35; }
    if (f.range > 5) f.range = T.spit;
  }
  born(f) { if (f.high) { f.y += this.map.H; f.high = f.y; } if (f.z > -this.map.foot && !f.boss && !f.annexe && !f.high) f.z = this.map.line(f.x) - this.map.foot - 1; }

  // --- Tir sur la foule --------------------------------------------------------------------
  trace(o, d, test, ignore) {
    for (const f of this.crowd) {
      const k = swell(-f.z), h = f.h * k, r = f.r * k, dx = f.x - o.x, dy = h * 0.5 - o.y, dz = f.z - o.z, t = dx * d.x + dy * d.y + dz * d.z; if (t < 0) continue; const l2 = dx * dx + dy * dy + dz * dz - t * t, R = h * 0.6 + r; if (l2 > R * R || ignore?.includes(f)) continue;
      test(hitSphere(o, d, f.x, h - f.head * k, f.z, f.head * k * 1.25), f, 'head'); test(hitCapsule(o, d, f.x, 0, h - f.head * k * 2, f.z, r), f, 'torso');
    }
  }
  // De si haut, une silhouette fait quelques pixels : un tir qui passe à moins de `margin` d'un corps, sans rien toucher d'autre, compte au torse.
  graze(o, d, test, ignore) {
    for (const f of [...this.s.foes, ...this.crowd]) { if (f.boss || f.parts || f.untouchable || ignore?.includes(f)) continue; const y = f.y ?? 0, dx = f.x - o.x, dy = y + f.h * 0.5 - o.y, dz = f.z - o.z, t = dx * d.x + dy * d.y + dz * d.z, R = f.h * 0.6 + f.r + T.margin; if (t < 14 || dx * dx + dy * dy + dz * dz - t * t > R * R) continue; test(hitCapsule(o, d, f.x, y, y + f.h * 0.9, f.z, f.r + T.margin), f, 'torso'); }
  }
  // Souffle, zones et armes de surface : la foule encaisse aussi.
  burst(x, z, r, damage, falloff = 0.5, source = 'main') { let n = 0; for (const f of [...this.crowd]) { const l = Math.hypot(f.x - x, f.z - z); if (l > r + f.r) continue; this.hit(f, 'torso', 1 - falloff * Math.min(1, l / r), { x: f.x, y: 1, z: f.z }, { x: (f.x - x) / (l || 1), y: 0.3, z: (f.z - z) / (l || 1) }, { damage, source }); n++; } return n; }
  hit(f, zone, power, p, d, { damage = this.s.base.damage, source = 'main' } = {}) {
    const s = this.s, main = source === 'main' || source === 'ricochet', c = { foe: f, zone, power, p, d, distance: 100, source, element: null, part: null, area: false };
    return this.hurt(f, damage * power * (main ? 1 + s.modules.power * data.modules.power.bonus : 1) * Math.max(0, 1 + s.sum('damage', c)) * (zone === 'head' ? data.headshotMultiplier : 1), c);
  }
  hurt(f, value, { zone = 'torso', p = { x: f.x, y: 1, z: f.z }, d = { x: 0, y: 0, z: -1 }, source = 'effect' } = {}) {
    if (f.hp <= 0) return 0; const s = this.s; f.hp -= value; s.stats.damage += Math.min(value, f.max); if (zone === 'head') s.stats.heads++; if (source !== 'tick') s.emit('hit', { foe: f, zone, p, d, value, source }); if (f.hp > 0) return value;
    const q = this.fallen; q.list[q.mark % 220] = { x: f.x, z: f.z, a: f.seed * 6.28, k: f.h / 1.8 }; q.mark++; this.crowd = this.crowd.filter(o => o !== f); s.stats.kills++; s.stats.killsBy[f.id] = (s.stats.killsBy[f.id] ?? 0) + 1; s.dayKills = (s.dayKills ?? 0) + 1; s.combo++; s.stats.bestCombo = Math.max(s.stats.bestCombo, s.combo); s.streak++; s.comboTime = 2.5 + s.sum('comboTime');
    const c = { foe: f, zone, p, d, source, far: true }; s.energy = Math.min(100, s.energy + f.cost * 1.1 * Math.max(0, 1 + s.sum('energy', c))); s.duo = Math.min(100, s.duo + f.cost * 0.4 * Math.max(0, 1 + s.sum('duoGain')));
    s.emit('farDeath', { foe: f, zone, p, dir: d, credits: s.phase === 'combat' ? s.earn(f.cost * s.rules.creditsPerThreat, c) : 0 }); return value;
  }

  // Une super-arme ouvre aussi une trouée dans la foule lointaine, deux fois par seconde, autour du point visé.
  super(dt) { const s = this.s, u = s.super; if (!u) return; if ((this.beat = (this.beat ?? 0) - dt) > 0) return; this.beat = 0.5; const r = SUPERS[u.id].radius; this.burst(s.beam.x, s.beam.z, clamp(r * 1.6, 9, 34), r > 20 ? 45 : 200, 0.6, 'super'); }

  // --- À chaque pas, après les infectés et le mode ---------------------------------------------
  step(dt, real) {
    const s = this.s, fight = s.phase === 'combat'; if (fight) { this.march(dt); this.lifts(dt); this.stairs(dt); } this.super(dt); this.holdAll(dt); this.fall(real); this.rise(dt); this.marks();
  }
  // La foule avance vers le bastion visé. À la ligne, elle devient réelle s'il reste de la place.
  march(dt) {
    const s = this.s, M = this.map, line = M.foot + T.line; let room = T.live - s.foes.length, types = null;
    for (const f of [...this.crowd]) {
      if (f.still) { if (f.at === Infinity && f.z < -line - 26 && f.z - f.z0 < T.creep.far && s.phase === 'combat') { f.speed = T.creep.v; f.z += f.speed * (0.6 + f.seed * 0.8) * dt; } else f.speed = 0; continue; } const goal = M.slots[f.lane], tx = clamp(goal.x + (f.seed - 0.5) * 34, -this.sheet.width, this.sheet.width), run = -f.z0 - line, lead = run / T.march, dx = tx - f.x, dz = -line - f.z, l = Math.hypot(dx, dz) || 1;
      if (s.dayTime < f.at - lead) { f.speed = 0; f.heading = Math.sin(f.seed * 40 + s.dayTime * 0.2) * 0.5; continue; }
      if (f.wave > this.wave) { this.wave = f.wave; s.emit('grand', { kind: 'maree', slot: f.lane, x: goal.x, y: M.B, z: goal.z }); if (f.wave && s.day > 1) this.say('Une marée se lève', 'Elle vise le bastion marqué.', { x: goal.x, z: goal.z }); this.aim = { slot: f.lane, left: 9 }; }
      if (f.z < -line) { const v = T.march * (0.85 + f.seed * 0.3); f.speed = v; f.heading = Math.atan2(dx, dz); f.x += dx / l * v * dt; f.z += dz / l * v * dt; continue; }
      f.speed = 0; if (room <= 0) continue;
      if (WINGS.has(f.id)) { if (s.foes.reduce((n, o) => n + WINGS.has(o.id), 0) >= T.wings(s.day)) continue; } if (special(f.id)) { types ??= new Set(s.foes.filter(o => special(o.id) && !o.free).map(o => o.id)); if (types.size >= 3 && !types.has(f.id)) continue; if (f.told === undefined) { f.told = s.dayTime; s.emit('incoming', { id: f.id, name: f.name, x: f.x, y: 0, z: f.z, seconds: 1.2 }); } if (s.dayTime - f.told < 1.2) continue; types.add(f.id); }
      room--; this.crowd = this.crowd.filter(o => o !== f); const g = s.gens.find(o => o.slot === f.lane && o.hp > 0); s.spawn(f.id, f.x, f.z, { hp: f.max, target: g ?? null, seed: f.seed, heading: f.heading, born: true }).hp = f.hp;
    }
  }
  // Un infecté au sol s'arrête au pied du mur : pile, échelle ou porte.
  holdAll(dt) {
    const s = this.s, M = this.map; for (const p of this.piles) p.bodies = p.bodies.filter(f => f.hp > 0 && s.foes.includes(f) && f.pile === p);
    for (const f of s.foes) {
      if (f.boss) { if (!f.grip?.k) this.wall(f, 0.4); continue; } if (f.hp <= 0 || f.aboard || f.drop) continue; const d = M.depth(f.x, f.z);
      if (f.annexe) { if (!f.high && !(f.y > 0 && d > M.foot)) f.y = Math.max(f.y ?? 0, M.floor(f.x, f.z)); continue; }
      if (AIR.has(f.state) || (f.high && f.state !== 'walk')) continue;
      if (!f.over && !f.pile && !f.rung && f.y > (M.bastion(f.x) ? M.B : M.H) - 1.5 && d < BASTION.front + 1) f.over = true;
      if (f.over) { this.top(f, d, dt); continue; } if (f.rung || f.door) { f.attack = false; continue; }
      if (f.pile) { f.attack = false; if (d > M.foot + 3 && !f.y) f.pile = null; continue; }
      if (d > M.foot + f.r) { if (d < M.foot + 6 && f.state === 'burrow') { f.state = 'walk'; f.y = 0; } continue; }
      f.z = M.line(f.x) - M.foot - f.r; if (f.state === 'burrow') { f.state = 'walk'; } if (f.y < 0) f.y = 0; f.attack = false; if (f.stun > 0) continue;
      const g = this.gate, door = g.shown && !g.open && Math.abs(f.x - g.x) < 16 && (f.cost >= 5 || f.seed < T.gate.share), l = this.ladders.find(o => o.up && Math.abs(o.x - f.x) < 13);
      if (g.open && Math.abs(f.x - g.x) < 14 && (f.seed < 0.45 || f.cost >= 5) || door) { f.door = true; continue; } if (l && f.cost < 7) { f.rung = l; f.climb = 0; l.queue.push(f); continue; }
      if (f.id === 'Z007') { f.rung = { solo: true, up: true, x: f.x, queue: [] }; s.emit('foeSignal', { foe: f, kind: 'climb', seconds: 1.7 }); continue; }
      const goal = f.target?.gen && f.target.hp > 0 ? f.target : null, p = goal ? this.piles[goal.slot] : this.piles.reduce((a, b) => (Math.abs(a.x - f.x) < Math.abs(b.x - f.x) ? a : b)); if (Math.abs(p.x - f.x) < 4.2) { f.pile = p; p.bodies.push(f); }
      else f.x += Math.sign(p.x - f.x) * Math.min(Math.abs(p.x - f.x), f.speed * dt * 0.6);
    }
  }
  // Un boss s'adosse au mur : il ne le traverse pas.
  wall(b, more) { const M = this.map, stop = M.line(b.x) - M.foot - b.r * more; if (b.z > stop) b.z = stop; }
  // En haut : le chemin de ronde et les bastions, rien d'autre. Repoussé d'un coup au-delà du bord, il tombe ; sinon il revient par le chemin de ronde.
  top(f, d, dt) {
    const M = this.map, was = f.top ?? f, on = M.bastion(f.x), edge = (on ? BASTION.front : CREST) - 0.2; if (d > edge && Math.hypot(f.x - was.x, f.z - was.z) > 1.5) { this.throwDown(f); return; }
    if (d > edge) { const home = on ?? M.bastion(was.x); if (!on && home) f.x = home.x + Math.sign(f.x - home.x) * (BASTION.half - 0.05); f.z = Math.max(f.z, on ? M.line(f.x) - edge : was.z + Math.max(1.4, f.speed) * dt); if (!on && !home) f.z = M.line(f.x) - edge; }
    f.x = clamp(f.x, -M.half - 1, M.half + 1); if (!AIR.has(f.state)) { const y = on && M.depth(f.x, f.z) > CREST - 0.1 ? M.B : M.H; f.y += clamp(y - f.y, -7 * dt, 3.4 * dt); } f.top = { x: f.x, z: f.z };
  }
  throwDown(f) { f.over = false; f.top = null; f.pile = f.rung = null; f.drop = 0.1; this.falling.push(f); }
  fall(dt) {
    const s = this.s, M = this.map; for (const f of this.falling) { f.drop += 14 * dt; f.y -= f.drop * dt; f.attack = false; f.stun = 0.2; f.z = Math.min(f.z, M.line(f.x) - M.foot - 0.4 + f.y / M.H * (M.foot - CREST)); if (f.y <= 0) { f.y = 0; f.drop = 0; f.stun = 0; if (s.foes.includes(f)) s.hurt(f, 9999, { zone: 'torso', source: 'chute' }); } }
    this.falling = this.falling.filter(f => f.drop > 0 && s.foes.includes(f));
  }
  rise(dt) {
    const s = this.s, M = this.map, H = M.B, deck = M.H; if (this.aim && (this.aim.left -= dt) <= 0) this.aim = null;
    for (const p of this.piles) {
      const n = p.bodies.length; let top = 0;
      p.bodies.forEach((f, i) => {
        // Le i-e corps se cale sur les précédents : la pile monte à vue d'œil, à vitesse limitée.
        const k = Math.min(1, i / (p.need - 1)), y = H * Math.pow(k, 0.85) * 0.97, wide = 3.6 * (1 - k * 0.75), x = p.x + Math.sin(i * 2.4) * wide * (0.35 + f.seed * 0.65), v = T.pile.rise * (f.slow > 0 ? 1 - f.slowBy : 1) * dt; if (f.stun > 0) return;
        f.y += clamp(y - f.y, -v * 3, v); f.x += clamp(x - f.x, -v, v); const front = M.foot + 0.4 - (M.foot - BASTION.front) * f.y / H; f.z = M.line(f.x) - front - 0.3; f.heading = 0; if (f.y > top) top = f.y; f.climb = (f.climb ?? 0) + dt;
        if (i >= p.need - 1 && f.y >= H * 0.95) f.over = true;
      });
      for (const f of p.bodies) if (f.over) { f.pile = null; f.climb = 0; f.y = H; f.z = M.line(f.x) - BASTION.front + 0.8; f.heading = 0; s.emit('grand', { kind: 'franchit', x: f.x, y: H, z: f.z }); } p.bodies = p.bodies.filter(f => f.pile);
      p.level = Math.min(1, Math.max(top / H, 0)); if (n >= p.need * 0.6 && !p.told) { p.told = true; s.emit('grand', { kind: 'pile', slot: p.slot, x: p.x, y: H * p.level, z: M.line(p.x) - M.foot }); this.say('Ils s’empilent', 'Brisez la pile avant qu’elle n’atteigne le bastion.', { x: p.x, z: M.line(p.x) - M.foot }); } if (n < p.need * 0.25) p.told = false;
    }
    for (const f of s.foes) if (f.rung) { const l = f.rung; if (!l.up) { f.rung = null; if (f.y > 2.5) this.throwDown(f); else f.y = 0; continue; } if (f.stun > 0) continue; const first = l.solo || f.y > 0 || (l.wait <= 0 && l.queue[0] === f), v = T.ladder.rise * dt; f.x += clamp(l.x - f.x, -v, v); f.heading = 0;
      if (first && Math.abs(f.x - l.x) < 0.4) { if (!f.y && !l.solo) { l.queue.shift(); l.wait = T.ladder.gap; } f.climb += dt; f.y = Math.min(deck, f.y + v * (l.solo ? 0.75 : 1)); f.z = M.line(f.x) - M.climb(f.y) - 0.35; if (f.y >= deck) { f.rung = null; f.climb = 0; f.over = true; f.z = M.line(f.x) - CREST + 0.8; s.emit('grand', { kind: 'franchit', x: f.x, y: deck, z: f.z }); } } }
  }

  // --- Échelles et monte-charges -------------------------------------------------------------
  lifts(dt) {
    const s = this.s, M = this.map, H = M.H; while (this.plan?.length && s.dayTime >= this.plan[0]) {
      this.plan.shift(); const busy = this.ladders.map(l => l.x), xs = M.slots.map(o => o.x).sort((a, b) => a - b), all = xs.slice(1).map((x, i) => (x + xs[i]) / 2).filter(x => !busy.some(b => Math.abs(b - x) < 12) && Math.abs(x - this.gate.x) > 6), near = this.aim ? M.slots[this.aim.slot].x : s.pilot.x; all.sort((a, b) => Math.abs(a - near) - Math.abs(b - near)); const x = all[Math.floor(s.hordeRandom() * Math.min(3, all.length))]; if (x === undefined) continue;
      this.ladders.push({ uid: s.nextId++, kind: this.sheet.lifts, x, z: M.line(x) - M.foot, t: -T.ladder.warn, up: false, queue: [], wait: 0 }); this.say(this.sheet.lifts === 'echelle' ? 'Une échelle !' : 'Un monte-charge !', 'Détruisez-le avant qu’ils ne montent.', { x, z: M.line(x) - M.foot }); s.emit('grand', { kind: 'echelle', x, y: H, z: M.line(x) - CREST });
    }
    for (const l of this.ladders) {
      l.t += dt; l.wait -= dt; l.queue = l.queue.filter(f => f.hp > 0 && f.rung === l && s.foes.includes(f)); if (!l.up && !l.done && l.t >= 0) { l.up = true; const mid = H * 0.62; l.prop = s.addProp({ id: 'echelle' + l.uid, kind: 'echelle', grand: l.kind, ladder: l, x: l.x, y: mid, z: M.line(l.x) - M.climb(mid) - 0.4, r: 1.3, hp: T.ladder.hp + T.ladder.step * s.day, label: l.kind === 'echelle' ? 'Échelle' : 'Monte-charge', on: () => this.breakLadder(l) }); }
      if (l.up && l.t > T.ladder.life && !l.queue.length && !s.foes.some(f => f.rung === l)) { l.up = false; l.done = 0.01; s.props = s.props.filter(p => p !== l.prop); s.emit('propOut', { prop: l.prop }); }
      if (l.done) l.done += dt;
    }
    this.ladders = this.ladders.filter(l => !(l.done > 1.6));
  }
  breakLadder(l) { l.up = false; l.done = 0.01; l.broken = true; this.s.emit('grand', { kind: 'coupee', x: l.x, y: this.map.H * 0.6, z: l.z }); }

  // --- La porte et l'escalier -------------------------------------------------------------------
  stairs(dt) {
    const s = this.s, M = this.map, g = this.gate, at = this.gateAt();
    for (const f of [...s.foes]) if (f.door) {
      if (f.hp <= 0 || f.stun > 0) continue; const x = g.x + (f.seed - 0.5) * 4, near = Math.abs(f.x - g.x) < 2.6; f.x += clamp(x - f.x, -1, 1) * Math.max(1.6, f.speed) * dt; f.y = 0; f.heading = near ? 0 : Math.sign(x - f.x) * 1.4; f.z = M.line(f.x) - M.foot - f.r - 0.3 - f.seed * 1.2; if (!near) continue;
      if (!g.open) { f.attack = true; g.hp = Math.max(0, g.hp - f.dps * dt * 2); g.hit = s.time; if (g.hp < g.max / 2 && !g.half) { g.half = true; this.say('La porte cède', 'Dégagez l’entrée.', at); } if (!g.hp) { g.open = true; s.emit('grand', { kind: 'porte', ...at }); this.say('La porte est tombée', 'Ils montent par l’escalier.', at); } }
      else { this.inside.push({ id: f.id, hp: f.hp, max: f.max, seed: f.seed, left: T.gate.delay + this.inside.length * 0.25 }); f.gone = true; s.foes = s.foes.filter(o => o !== f); s.emit('death', { foe: f, silent: true, inside: true, dir: { x: 0, y: 0, z: 1 } }); }
    }
    for (const e of this.inside) if ((e.left -= dt) <= 0 && s.foes.length < T.live + 10) { e.out = true; const f = s.spawn(e.id, g.x + (e.seed - 0.5) * 1.4, M.line(g.x) + 1.8, { hp: e.max, seed: e.seed, over: true, y: M.H, z: M.line(g.x) + 1.8 }); f.hp = e.hp; f.y = M.H; f.over = true; f.z = M.line(g.x) + 1.8; s.emit('grand', { kind: 'escalier', x: f.x, y: M.H, z: f.z }); }
    if (this.inside.some(e => e.out)) this.inside = this.inside.filter(e => !e.out);
  }
  marks() {
    const s = this.s, M = this.map, out = s.markers = (s.markers ?? []).filter(m => !m.grand); if (s.phase !== 'combat') return; const add = m => out.push({ grand: true, ...m });
    if (this.aim) add({ kind: 'marée', x: M.slots[this.aim.slot].x, y: M.B + 1.2, z: M.slots[this.aim.slot].z, text: 'Marée' });
    for (const p of this.piles) if (p.bodies.length >= p.need * 0.6) add({ kind: 'pile', x: p.x, y: M.B * p.level, z: M.line(p.x) - M.foot, text: 'Pile' });
    for (const l of this.ladders) if (l.up || l.t < 0) add({ kind: l.up ? 'tirer' : 'échelle', ref: l.prop, x: l.x, y: M.H * 0.62, z: M.line(l.x) - M.foot * 0.7, text: l.kind === 'echelle' ? 'Échelle' : 'Monte-charge' });
    const g = this.gate; if (g.shown && !g.open && s.time - (g.hit ?? -9) < 3) add({ kind: 'garder', ...this.gateAt(), text: `${Math.ceil(g.hp / g.max * 100)} %` });
  }

  // --- Boss à la taille du mur -------------------------------------------------------------------
  // Agrandi avant sa mise en place : assez haut pour poser les mains sur le chemin de ronde.
  scale(b) { const k = clamp(Math.min((this.map.H + T.boss.over) / b.h, T.boss.long / ahead(b, 0)), 1.3, T.boss.most); b.h *= k; b.r *= k; b.head *= k; b.giant = k; for (const key of ['parts', 'weak']) if (b[key]) b[key] = b[key].map(p => ({ ...p, x: p.x * k, y: p.y * k, z: p.z * k, r: p.r * k })); }
  // Distance au rail d'où tout se lit : le corps entier devant le mur, têtes et points faibles par-dessus les consoles des générateurs. Fixée une fois, pour que le boss ne saute pas quand une partie s'ouvre.
  sight(b) {
    const M = this.map, C = T.boss, low = [...(b.parts ?? []), ...(b.weak ?? [])].filter(p => p.zone === 'weak' || p.zone === 'head').map(p => (M.H + C.eye - p.y - p.r * 0.5) / C.slope - 4.2 + Math.max(0, p.z));
    return clamp(Math.max(0, ...low), M.foot + C.stand + b.r, M.foot + C.stand + Math.max(b.r, 24));
  }
  // À intervalles, un boss debout se hisse contre le mur et s'y agrippe quelques secondes : un décalage ajouté après sa pensée et retiré avant, sans effet sur ses attaques.
  // b.hold = { y, z, k } : hauteur et place du parapet, et force de la prise (lu par l'image).
  grasp(b, dt) {
    const M = this.map, was = old(this.s), C = was ? T.boss0 : T.boss, g = b.grip, free = b.hp > 0 && b.state !== 'enter' && !b.hidden && !b.untouchable && !b.stasis && b.y - g.y < 1.2;
    // Trop court pour ce mur, même dressé : contre lui, il disparaîtrait sous le parapet. Il reste à distance, bien en vue.
    g.short ??= b.h + Math.min(ahead(b, 0), 15) * 0.85 * (b.h < M.H) < M.H - 4;
    const start = C.every - C.hold, wait = !was && (g.short || veiled(b) && (g.t + dt) % C.every > start); if (free && !wait) g.t += dt; const hold = free && !wait && g.t % C.every > start; if (hold && !g.told) { g.told = true; this.say('Il s’agrippe au rempart', 'Visez la tête : elle est à votre hauteur.'); }
    g.k = clamp(g.k + (hold ? dt / C.rise : -dt / C.rise), 0, 1); const e = g.k * g.k * (3 - 2 * g.k), rear = g.rear ??= Math.asin(clamp((M.H + 1.5 - b.h * 0.9 - M.H * C.lift) / ahead(b, 0), 0, 0.85)), want = M.line(b.x) - (was ? Math.max(CREST + b.r * 0.9, M.foot * 0.5, CREST + 0.8 + ahead(b, 0.5) * Math.cos(rear) + b.h * Math.sin(rear) * 0.4) : Math.max(CREST + b.h * C.reach, C.clear + (ahead(b, 0.3) + (b.parts ? 0 : b.h * C.bow)) * Math.cos(rear) + b.h * Math.sin(rear) * 0.4)),
      low = clamp(1 - ((b.y ?? 0) - 1) / 4, 0, 1), rest = b.z + (was ? 0 : Math.min(0, M.line(b.x) - (g.far ??= this.sight(b)) - b.z) * low);
    // Un corps long et bas se dresse contre le mur ; les tirs suivent la même inclinaison (local, dans siege.js).
    b.rear = rear * e;
    g.z = was ? Math.max(0, want - b.z) * e : rest + Math.max(0, want - rest) * e - b.z; g.y = M.H * C.lift * e; b.z += g.z; b.y = (b.y ?? 0) + g.y; if (e) b.heading *= 1 - e;
    b.hold = { y: M.H + 0.5, z: M.line(b.x) - CREST - 0.1, k: e };
  }
  // B001 raisonne en coordonnées de rue : on lui prête son repère, décalé du pied du mur.
shift(b, run, dt) {
    const g = b.grip ??= { t: 0, k: 0, y: 0, z: 0 }, F = b.id === 'B001' ? this.map.foot : 0; b.z += F - g.z; b.y = (b.y ?? 0) - g.y; g.z = g.y = 0; run(); b.z -= F; this.wall(b, 0.4); if (b.hp > 0) this.grasp(b, dt);
  }
}
