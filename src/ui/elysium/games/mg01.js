// MG01 — Beach Volley Girls : deux contre deux, placement et timing. Cinq terrains, dix défis.
import { Game, W, H, clamp, txt, box, disc, poly, fade, halo, header, person, look, crowd, LOOK } from './kit.js';
import { L } from '../../text.js';
const COURTS = [
  { name: 'Quai de midi', sky: ['#ffd9a0', '#ff9a78', '#c45a78'], sand: '#e6bf86', g: 9.4, wind: 0, slow: 1 }, { name: 'La citerne', sky: ['#1c4a5a', '#2a7a86', '#3aa0a0'], sand: '#cfc4a4', g: 9.4, wind: 0, slow: 1.08 },
  { name: 'Toit sous le vent', sky: ['#4a5a86', '#8a90b8', '#e0b8b0'], sand: '#b8a890', g: 9.2, wind: 1.1, slow: 1 }, { name: 'Dune de Red Desert', sky: ['#f0b860', '#e88a48', '#b8543a'], sand: '#d08a50', g: 9.4, wind: 0.4, slow: 0.8 }, { name: 'Nuit des lampions', sky: ['#12142c', '#2a2050', '#5a2f5e'], sand: '#a88a86', g: 8, wind: 0, slow: 1 }
];
const GOALS = [
  [0, 'Premier service', 'Première équipe à 5 points.', { to: 5 }], [0, 'Trois smashs', 'Gagner en marquant au moins trois smashs.', { to: 7, smash: 3 }], [1, 'Bain de pieds', 'Première équipe à 7 points.', { to: 7 }], [1, 'Mains propres', 'Gagner avec cinq touches parfaites.', { to: 7, perfect: 5 }], [2, 'Contre le vent', 'Il souffle, puis il change d’avis. 7 points.', { to: 7 }],
  [2, 'Remontée', 'Vous commencez avec trois points de retard.', { to: 7, late: 3 }], [3, 'Sable lourd', 'On court moins vite. 7 points.', { to: 7 }], [3, 'Long échange', 'Gagner après un échange de neuf touches.', { to: 7, rally: 9 }], [4, 'Balle de lune', 'La balle flotte. 7 points.', { to: 7 }], [4, 'Finale du festival', '11 points, avec quatre smashs.', { to: 11, smash: 4 }]
];
export const variants = GOALS.map(([c, name, text]) => ({ name, get text() { return L`${COURTS[c].name}. ${text}`; } }));
export const rules = 'Placez-vous sous la balle avec les flèches ou le doigt, touchez au moment où l’anneau se referme. La troisième touche part en smash.';
export const pads = [['left', '◀'], ['right', '▶'], ['ok', 'Touche']];
const X = m => W / 2 + m * 66, Y = m => 610 - m * 66, NET = 2.35, HALF = 8;
export class Play extends Game {
  setup() {
    const [c, , , goal] = GOALS[this.variant]; this.court = COURTS[c]; this.goal = goal; this.us = 0; this.them = goal.late ?? 0; this.smash = 0; this.perfect = 0; this.longest = 0; const mates = Object.keys(LOOK).filter(n => n !== this.who); this.names = [this.who, this.rnd.pick(mates), ...this.rnd.mix(mates).slice(0, 2)];
    this.men = [-1, -1, 1, 1].map((s, i) => ({ s, x: s * (i % 2 ? 2.4 : 5.4), home: s * (i % 2 ? 2.4 : 5.4), y: 0, vy: 0, hit: 0 })); this.wind = this.court.wind; this.serve(-1);
  }
  serve(side) { this.side = side; this.touches = 0; this.rally = 0; this.last = null; this.wait = 0.9; const m = this.men[side < 0 ? 0 : 2]; m.x = side * 7; this.ball = { x: m.x, y: 1.9, vx: 0, vy: 0 }; this.aimSide = side; }
  // Envoie la balle retomber en tx après être montée à top.
  send(tx, top) { const b = this.ball, g = this.court.g, up = Math.max(top, b.y + 0.4), vy = Math.sqrt(2 * g * (up - b.y)), t = vy / g + Math.sqrt(2 * up / g); b.vy = vy; b.vx = (tx - b.x) / t; this.land = tx; this.eta = t; }
  drive(tx) { const b = this.ball, t = Math.max(0.42, Math.abs(tx - b.x) / 15), g = this.court.g; b.vx = (tx - b.x) / t; b.vy = (-b.y + g * t * t / 2) / t; const n = Math.abs(b.x / b.vx), h = b.y + b.vy * n - g * n * n / 2; if (h < NET + 0.15) b.vy += (NET + 0.2 - h) / n; const d = b.vy * b.vy + 2 * g * b.y; this.eta = (b.vy + Math.sqrt(d)) / g; b.vx = (tx - b.x) / this.eta; this.land = tx; }
  runner(side) { const two = this.men.filter(m => m.s === side && m !== this.last); return two.sort((a, b) => Math.abs(a.x - this.land) - Math.abs(b.x - this.land))[0]; }
  touch(m, q, aim = 0) {
    this.touches++; this.rally++; this.last = m; m.hit = 0.35; const side = m.s, slip = (1 - q) * 2.6 * (this.rnd() - 0.5); this.sound(this.touches === 3 ? 'hit:perfect' : 'ball');
    if (this.touches >= 3) { const deep = 3 + 4.4 * clamp(0.5 + aim * 0.5, 0, 1), hard = this.ball.y > 2.3 && q > 0.45; if (hard) { this.drive(-side * (deep + slip)); this.strike = side; } else { this.send(-side * (deep + slip), 4.2); this.strike = 0; } this.cross = true; this.power = hard; } else { this.send(clamp(side * (this.touches === 1 ? 2.6 : 1.7) + slip, -7.6, 7.6), this.touches === 1 ? 4.6 : 5); this.strike = 0; if (Math.sign(this.land) !== side) this.land = side * 0.8; }
    if (this.touches >= 3) { this.side = -side; this.touches = 0; this.last = null; }
  }
  point(side, why) { if (side < 0) { this.us++; if (this.strike < 0) this.smash++; } else this.them++; this.longest = Math.max(this.longest, this.rally); this.pop(why, W / 2, 250, side < 0 ? '#7fd1b2' : '#ff9a90', 46); this.sound(side < 0 ? 'crowd' : 'whistle'); this.strike = 0; const { to, smash = 0, perfect = 0, rally = 0 } = this.goal; if (this.us >= to || this.them >= to) { const ok = this.us > this.them, side2 = this.smash >= smash && this.perfect >= perfect && this.longest >= rally; this.note = ok && !side2 ? 'Match gagné, mais le défi demandait autre chose.' : ''; this.finish(ok && side2 ? (this.us - this.them >= to / 2 ? 3 : this.us - this.them > 2 ? 2 : 1) : 0, this.us * 100 + this.smash * 60 + this.perfect * 30 + this.longest * 10); } else this.serve(side); }
  step(dt, input) {
    const b = this.ball, me = this.men[0], sp = [5.2, 5.6, 6][this.level - 1] * this.court.slow; this.wind = this.court.wind * Math.sin(this.t * 0.4) * 1.2; for (const m of this.men) { m.hit = Math.max(0, m.hit - dt); m.beat = Math.max(0, (m.beat ?? 0) - dt); m.y = Math.max(0, m.y + m.vy * dt); m.vy = m.y > 0 ? m.vy - 12 * dt : 0; }
    let dir = (input.hold.has('right') ? 1 : 0) - (input.hold.has('left') ? 1 : 0); if (!dir && input.x !== null && input.steer) { const d = (input.x - X(me.x)) / 66; dir = clamp(d * 3, -1, 1); } me.x = clamp(me.x + dir * sp * dt * 1.15, -HALF - 1, -0.5);
    if (this.wait > 0) { this.wait -= dt; b.y = 1.9 + Math.max(0, 0.5 - this.wait) * 1.6; if (this.wait <= 0) { this.touches = 0; const s = this.side; this.send(-s * (3 + 3.4 * this.rnd()), 4.6); this.side = -s; this.last = null; this.sound('ball'); } return; }
    b.vy -= this.court.g * dt; b.x += (b.vx + this.wind) * dt; b.y += b.vy * dt; this.eta -= dt; if (this.wind) this.land += this.wind * dt;
    // Filet.
    if (Math.abs(b.x) < 0.16 && b.y < NET && b.y > 0.1) { b.vx *= -0.25; this.land = b.x + b.vx * Math.max(0, this.eta); b.x = Math.sign(b.vx) * 0.17; }
    const side = this.side, must = this.runner(side), prime = this.touches === 2, zone = prime ? 2.75 : 1.35;
    for (const m of this.men) { if (m === me) continue; const chase = m === must && Math.sign(this.land) === m.s, goal = chase ? this.land - this.wind * 0 + (prime ? -m.s * 0.1 : 0) : m.home, v = (m.s > 0 ? [3.4, 4.3, 5.1][this.level - 1] : 5) * this.court.slow; m.x += clamp(goal - m.x, -v * dt, v * dt); }
    if (b.vy < 0 && b.y < zone + 0.5) for (const m of this.men) {
      if (m === me || m !== must || m.beat > 0 || Math.abs(m.x - b.x) > 0.95 || b.y > zone + 0.12 || Math.sign(b.x) !== m.s) continue; if (prime && !m.y) m.vy = 4.6; const foe = m.s > 0, q = foe ? this.rnd.span([0.25, 0.42, 0.6][this.level - 1], 1) : 0.9; if (Math.abs(this.land) > HALF + 0.1) continue; const hard = this.touches === 0 && this.strike === -m.s; if (this.rnd() < (foe ? [0.12, 0.07, 0.03][this.level - 1] + this.rally * 0.006 + (hard ? [0.5, 0.42, 0.34][this.level - 1] : 0) : hard ? [0.05, 0.14, 0.22][this.level - 1] : 0)) { m.beat = 0.7; continue; } this.touch(m, q, this.rnd() * 2 - 1); return;
    }
    // La touche du joueur : plus la balle est proche de la hauteur idéale, mieux elle part.
    this.mine = must === me && Math.sign(this.land) < 0; this.ring = this.mine ? clamp((b.y - zone) / 3, 0, 1) : null; const reach = side < 0 && this.last !== me && Math.abs(me.x - b.x) < 1.35 && b.y < zone + 1.1, press = input.press.has('ok') || (input.press.has('tap') && this.mine && reach); if (press && me.y === 0) me.vy = prime ? 4.8 : 1.6;
    if (press && reach) { const q = clamp(1.15 - Math.abs(b.y - zone) * [0.7, 0.95, 1.25][this.level - 1] - Math.abs(me.x - b.x) * 0.2, 0.1, 1); if (q > 0.82) { this.perfect++; this.pop('Parfait', X(b.x), Y(b.y) - 40); } this.touch(me, q, dir || this.rnd() - 0.5); return; }
    if (this.level === 1 && this.mine && side < 0 && b.y < 0.75 && b.vy < 0 && Math.abs(me.x - b.x) < 0.8) { this.touch(me, 0.35, 0); return; }
    if (b.y <= 0.12) { const s = Math.sign(b.x) || 1, out = Math.abs(b.x) > HALF; b.y = 0.12; if (out) this.point(this.side < 0 ? -1 : 1, 'Dehors'); else this.point(-s, this.power && this.strike === -s ? 'Smash' : 'Point'); }
  }
  auto() { const i = this.wait > 0 ? 0 : this.mine ? this.land - this.men[0].x : -5 - this.men[0].x, hold = new Set(); if (Math.abs(i) > 0.15) hold.add(i > 0 ? 'right' : 'left'); const zone = this.touches === 2 ? 2.75 : 1.35, press = new Set(this.mine && this.ball.vy < 0 && this.ball.y < zone + 0.12 ? ['ok'] : []); return { hold, press }; }
  draw(g) {
    const c = this.court, b = this.ball; fade(g, 0, 0, W, 470, c.sky); if (this.variant > 7) { disc(g, 1040, 130, 44, '#fff3d0'); halo(g, 1040, 130, 190, '#ffe6b0', 0.5); } else if (c !== COURTS[1]) { disc(g, 240, 190, 60, '#fff2cc'); halo(g, 240, 190, 260, '#ffd890', 0.55); }
    if (c === COURTS[1]) { for (let i = 0; i < 9; i++) box(g, i * 160, 60, 14, 380, '#123a46'); fade(g, 0, 350, W, 120, ['#5ae0d0', '#1f7a80']); for (let i = 0; i < 30; i++) box(g, (i * 97 + Math.sin(this.t + i) * 20) % W, 360 + (i * 31) % 100, 46, 3, '#c8fff050'); } else { for (let i = 0; i < 13; i++) { const h = 60 + (i * 67) % 150; box(g, i * 105 - 20, 430 - h, 74, h + 40, '#2a1d3459'); } }
    crowd(g, 446, 24, 5, this.t, ['#3a2440', '#4a2a44', '#2c1c34'], this.rally > 5 ? 12 : 4); for (let i = 0; i < 14; i++) { const x = i * 98 + 12, y = 92 + 26 * Math.sin(i * 1.3); disc(g, x, y, 13, ['#ff9a5a', '#ffd070', '#7fd1c0', '#ff8fb8'][i % 4]); halo(g, x, y, 52, '#ffc070', 0.35); } g.strokeStyle = '#2a1d2c'; g.lineWidth = 2; g.beginPath(); for (let i = 0; i < 14; i++) g.lineTo(i * 98 + 12, 78 + 26 * Math.sin(i * 1.3)); g.stroke();
    fade(g, 0, 462, W, 258, [c.sand, '#7a4f3c']); g.strokeStyle = '#fff6e4'; g.lineWidth = 5; g.beginPath(); g.moveTo(X(-HALF), 610); g.lineTo(X(-HALF) - 46, 676); g.lineTo(X(HALF) + 46, 676); g.lineTo(X(HALF), 610); g.closePath(); g.stroke(); for (let i = 0; i < 60; i++) disc(g, (i * 173) % W, 480 + (i * 59) % 230, 1.6, '#6a43304d');
    const pose = m => { const run = Math.sin(this.t * 11 + m.home) * (Math.abs(m.x - (m.px ?? m.x)) > 0.004 ? 0.5 : 0.05); m.px = m.x; return m.hit > 0 ? (m.y > 0.2 ? { aL: 2.9, eL: 0.2, aR: 2.4, eR: 0.3, lL: 0.3, kL: 0.8, lR: -0.2, kR: 0.7 } : { aL: 1.2, eL: 0.15, aR: 1.0, eR: 0.2, lean: 0.16, lL: 0.35, kL: 0.6, lR: -0.25, kR: 0.5 }) : { aL: 0.6 + run, eL: 0.7, aR: 0.4 - run, eR: 0.7, lean: 0.12, lL: 0.12 + run, kL: 0.3, lR: -0.12 - run, kR: 0.3 }; };
    this.men.forEach((m, i) => { const l = look(this.names[i]), x = X(m.x), y = 640 + (i % 2) * 14; disc(g, x, y, 34 - m.y * 5, '#3a20204d', null, 0, 0.25); person(g, x, y - m.y * 66, 158, { ...l, bare: true, shoe: l.skin, legs: shadeOf(l.top) }, pose(m), -m.s); if (!i) txt(g, '▼', x, y - 186 - m.y * 66, 20, '#ffcc66', 'center'); });
    box(g, W / 2 - 4, Y(NET), 8, 640 - Y(NET), '#e8e0d4'); g.strokeStyle = '#ffffffb0'; g.lineWidth = 1.5; for (let i = 0; i < 7; i++) { g.beginPath(); g.moveTo(W / 2 - 16, Y(NET) + i * 14); g.lineTo(W / 2 + 26, Y(NET) + i * 14 + 26); g.stroke(); } box(g, W / 2 - 16, Y(NET) - 6, 42, 8, '#ff7a90');
    disc(g, X(b.x), 648, clamp(20 - b.y * 2, 6, 20), '#3a202066', null, 0, 0.28); if (this.ring !== null && this.ring !== undefined && this.wait <= 0) { disc(g, X(this.land), 648, 28, null, '#ffcc66', 3, 0.3); disc(g, X(b.x), Y(b.y), 24 + this.ring * 90, null, this.ring < 0.1 ? '#7fd1b2' : '#ffffffa0', 4); }
    g.save(); g.translate(X(b.x), Y(b.y)); g.rotate(this.t * 5); disc(g, 0, 0, 19, '#fff4dc'); g.strokeStyle = '#ff7a90'; g.lineWidth = 4; g.beginPath(); g.arc(-10, 0, 17, -0.9, 0.9); g.moveTo(10, 14); g.arc(10, 0, 17, Math.PI - 0.9, Math.PI + 0.9); g.stroke(); g.restore();
    header(g, L`${this.names[0]} et ${this.names[1]}`, L`${this.us} à ${this.them}`); const o = this.goal; txt(g, [o.smash && L`Smashs ${this.smash}/${o.smash}`, o.perfect && L`Parfaites ${this.perfect}/${o.perfect}`, o.rally && L`Plus long échange ${this.longest}/${o.rally}`, L`Touche ${Math.min(3, this.touches + 1)} sur 3`].filter(Boolean).join('   '), 34, 74, 20, '#f6eff2'); if (this.court.wind) txt(g, this.wind > 0.2 ? 'Vent ▶' : this.wind < -0.2 ? '◀ Vent' : 'Vent calme', W / 2, 40, 20, '#f6eff2', 'center');
  }
}
const shadeOf = c => (c === '#ffffff' ? '#e0e0e0' : c);
