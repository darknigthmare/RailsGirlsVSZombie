// À deux sur la même machine : clavier et souris pour la première, manette pour la deuxième. Même écran, deux réticules.
// Sans manette branchée, l'IA de coop.js tient la deuxième tourelle ; elle la rend dès qu'une manette répond.
import { Overlay } from '../ui/mate.js';
import { assistAim } from '../ui/aim.js';
import { t } from '../ui/text.js';

const dead = v => (Math.abs(v) < 0.18 ? 0 : v), PAD = { reload: 2, skill: 5, defend: 1, super: 0, swap: 14, dash: 15 };
export class Local {
  constructor(app) {
    this.app = app; this.was = new Set(); this.hits = {}; this.at = { x: innerWidth * 0.62, y: innerHeight * 0.45 }; const n = this.cross = document.createElement('div'); n.id = 'cross2'; n.setAttribute('aria-hidden', 'true'); document.body.append(n); this.overlay = new Overlay();
    this.pad = app.controls.pad; this.input = app.input; app.controls.pad = (dt, move) => this.read(dt, move); app.input = () => { const i = this.input.call(app), two = this.live && app.game.second ? this.two() : null; if (two) i.input2 = two; return i; };
  }
  get playing() { return this.app.mode === 'fight' && !this.app.paused && !!this.app.game?.second; }
  // En combat, la manette appartient à la deuxième pilote. Dans les menus, elle sert à tout le monde.
  read(dt, move) {
    if (!this.playing) return this.pad.call(this.app.controls, dt, move); const pad = navigator.getGamepads?.().find?.(Boolean); this.live = !!pad; if (!pad) return []; const now = new Set(); pad.buttons.forEach((b, i) => { if (b.pressed || b.value > 0.4) now.add(i); });
    for (const [k, i] of Object.entries(PAD)) if (now.has(i) && !this.was.has(i)) this.hits[k] = true; if (now.has(10) && now.has(11)) this.hits.ultimate = true; if (now.has(9) && !this.was.has(9)) this.app.pause(true); this.was = now; this.app.controls.padWas = new Set([...now].map(i => 'Pad' + i));
    const [x, y, rx, ry] = pad.axes.map(dead), v = this.app.options.padSpeed / 100 * dt; this.move = x; const climb = y < -0.6 ? 1 : y > 0.6 ? -1 : 0; if (climb && climb !== this.climb) this.hits.climb = climb; this.climb = climb; this.at.x = Math.min(innerWidth, Math.max(0, this.at.x + rx * Math.abs(rx) * innerWidth * 1.15 * v)); this.at.y = Math.min(innerHeight, Math.max(0, this.at.y + ry * Math.abs(ry) * innerHeight * 1.35 * v)); this.fire = now.has(7); this.guard = now.has(1); this.brake = now.has(4); return [];
  }
  two() {
    const { app } = this, p = app.pointer, x = p.x, y = p.y; p.x = this.at.x; p.y = this.at.y; const a = app.aim(); p.x = x; p.y = y; app.aim(); a.d = assistAim(a.o, a.d, app.game.foes, Math.max(0.35, app.options.aimAssist / 100));
    // Les appuis brefs restent en attente jusqu'au pas suivant, comme ceux de la première joueuse.
    const i = { move: this.brake ? 0 : this.move ?? 0, fire: !!this.fire, guard: !!this.guard, aim: a, ...this.hits }; if (app.stop <= 0 && app.acc + app.dt >= 1 / 60) this.hits = {}; return i;
  }
  frame() { const w = this.app.game?.second, on = this.playing && this.live; this.cross.hidden = !on; if (on) this.cross.style.transform = `translate(${this.at.x}px,${this.at.y}px)`; this.overlay.update(w, { note: w && !this.live ? t('coop.nopad') : '', visible: this.app.mode === 'fight' }); }
  close() { this.app.controls.pad = this.pad; this.app.input = this.input; this.cross.remove(); this.overlay.close(); }
}
