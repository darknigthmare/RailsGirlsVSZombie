// Commandes : clavier, souris, manette, tactile. Tout passe par des actions remappables ; read() donne l'intention du joueur, sans règle de jeu.
import { bindingsOf, keyName } from './settings.js';
import { $$, clamp } from './dom.js';

const dead = v => (Math.abs(v) < 0.18 ? 0 : v), HELD = ['fire', 'precise', 'guard'], MODE = { fire: 'holdFire', precise: 'holdAim', guard: 'holdGuard' };
export class Controls {
  constructor(options) { this.o = options; this.down = new Set(); this.hits = new Set(); this.latched = {}; this.pointer = { x: innerWidth / 2, y: innerHeight * 0.45 }; this.padWas = new Set(); this.touches = new Map(); this.device = 'mouse'; this.rebind(); }
  rebind() { this.map = bindingsOf(this.o); }
  key(action) { const list = this.map[action] ?? [], pad = this.device === 'pad'; return keyName(list.find(c => c?.startsWith('Pad') === pad) ?? list[0], this.o.layout); }
  clear() { this.down.clear(); this.hits.clear(); this.latched = {}; for (const id of this.touches.keys()) this.touches.delete(id); this.finger = null; }
  press(code) { if (!this.down.has(code)) this.hits.add(code); this.down.add(code); }
  release(code) { this.down.delete(code); }
  is(action) { return this.map[action].some(c => c && this.down.has(c)); }
  hit(action) { return this.map[action].some(c => c && this.hits.has(c)); }

  // canvas : zone de tir. active() dit si le combat est en cours ; onPause est appelé même hors combat.
  bind(canvas, { active, onPause, onMove }) {
    const move = e => { this.pointer.x = e.clientX; this.pointer.y = e.clientY; onMove(e.clientX, e.clientY); };
    canvas.addEventListener('pointermove', e => { if (e.pointerType === 'touch') { this.drag(e, onMove); return; } this.device = 'mouse'; move(e); });
    canvas.addEventListener('pointerdown', e => {
      if (e.pointerType === 'touch') { this.device = 'touch'; const now = performance.now(); if (now - (this.tap ?? 0) < 280) this.latched.precise = !this.latched.precise; this.tap = now; this.finger ??= { id: e.pointerId, x: e.clientX, y: e.clientY }; try { canvas.setPointerCapture(e.pointerId); } catch { /* pointeur déjà relevé */ } return; }
      this.device = 'mouse'; move(e); if (active()) { this.press('Mouse' + e.button); try { canvas.setPointerCapture(e.pointerId); } catch { /* pointeur simulé */ } }
    });
    for (const n of ['pointerup', 'pointercancel']) canvas.addEventListener(n, e => { if (this.finger?.id === e.pointerId) this.finger = null; if (e.pointerType !== 'touch') for (const b of n === 'pointerup' ? [e.button] : [0, 1, 2, 3, 4]) this.release('Mouse' + b); });
    canvas.addEventListener('lostpointercapture', e => { if (e.pointerType !== 'touch' && !e.buttons) for (const b of [0, 1, 2]) this.release('Mouse' + b); });
    canvas.addEventListener('contextmenu', e => e.preventDefault());
    canvas.addEventListener('wheel', e => { if (active()) this.hits.add(e.deltaY < 0 ? 'WheelUp' : 'WheelDown'); }, { passive: true });
    addEventListener('keydown', e => {
      if (this.capture) { e.preventDefault(); e.stopPropagation(); this.capture(e.code); return; }
      if (e.repeat || /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName) && e.code !== 'Escape') return; if (this.map.pause.includes(e.code)) { if (onPause(e.code)) e.preventDefault(); return; }
      if (!active()) return; this.device = 'keys'; this.press(e.code); if (e.code === 'Space' || e.code.startsWith('Arrow') || e.code === 'Tab') e.preventDefault();
    }, true);
    addEventListener('keyup', e => this.release(e.code));
    for (const b of $$('[data-do]')) {
      const code = 'Touch:' + b.dataset.do; b.addEventListener('pointerdown', e => { e.preventDefault(); this.device = 'touch'; try { b.setPointerCapture(e.pointerId); } catch { /* pointeur simulé */ } if (b.dataset.do === 'pause') onPause(); else this.press(code); });
      for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(n, () => this.release(code));
    }
  }
  drag(e, onMove) { const f = this.finger; if (!f || f.id !== e.pointerId) return; this.pointer.x = clamp(this.pointer.x + (e.clientX - f.x) * 1.5, 0, innerWidth); this.pointer.y = clamp(this.pointer.y + (e.clientY - f.y) * 1.5, 0, innerHeight); f.x = e.clientX; f.y = e.clientY; onMove(this.pointer.x, this.pointer.y); }

  // Lit la manette. En menu, renvoie les appuis pour naviguer ; en combat, ils deviennent des actions.
  pad(dt, onMove) {
    const pad = navigator.getGamepads?.().find?.(Boolean); if (!pad) { this.axes = null; return []; } const now = new Set(), fresh = []; pad.buttons.forEach((b, i) => { if (b.pressed || b.value > 0.4) now.add('Pad' + i); });
    if (now.has('Pad10') && now.has('Pad11')) now.add('Pad10+11'); for (const c of now) if (!this.padWas.has(c)) { fresh.push(c); this.press(c); this.device = 'pad'; } for (const c of this.padWas) if (!now.has(c)) this.release(c); this.padWas = now;
    const [x, y, rx, ry] = pad.axes.map(dead); this.axes = { x, y }; const tilt = Math.abs(y) > 0.6 ? (y < 0 ? 'Pad12' : 'Pad13') : Math.abs(x) > 0.6 ? (x < 0 ? 'Pad14' : 'Pad15') : null; if (tilt && tilt !== this.tilt) fresh.push('Stick' + tilt); this.tilt = tilt;
    if (rx || ry) { this.device = 'pad'; const v = this.o.padSpeed / 100 * dt; this.pointer.x = clamp(this.pointer.x + rx * Math.abs(rx) * innerWidth * 1.15 * v, 0, innerWidth); this.pointer.y = clamp(this.pointer.y + ry * Math.abs(ry) * innerHeight * 1.35 * v, 0, innerHeight); onMove(this.pointer.x, this.pointer.y); } return fresh;
  }
  // Maintien ou bascule, selon le réglage de chaque action.
  held(name, action = name) { const touch = this.down.has('Touch:' + action), on = this.is(action) || touch; if (this.o[MODE[name]] === 'toggle') { if (this.hit(action) || this.hits.has('Touch:' + action)) this.latched[name] = !this.latched[name]; return !!this.latched[name]; } return on || (name === 'precise' && !!this.latched.precise); }
  // Intention de l'image en cours. aboard : un infecté est monté à bord.
  read({ aboard = false } = {}) {
    const { o } = this, any = a => this.hit(a) || this.hits.has('Touch:' + a), on = a => this.is(a) || this.down.has('Touch:' + a), i = {}; let move = (on('right') ? 1 : 0) - (on('left') ? 1 : 0) || this.axes?.x || 0;
    i.climb = any('up') || this.tilt === 'Pad12' ? 1 : any('down') || this.tilt === 'Pad13' ? -1 : 0; for (const n of HELD) i[n] = this.held(n, n === 'guard' ? 'defend' : n);
    for (const a of ['reload', 'skill', 'defend', 'super', 'duo', 'swap', 'dash', 'order']) i[a] = any(a); i.ultimate = any('signature'); i.brake = on('brake');
    if (o.oneHand === 'mouse') {
      // Une main, souris seule : les bords de l'écran déplacent la plateforme ; clic droit, molette et clic central font le reste.
      const x = this.pointer.x / innerWidth; move = move || (x < 0.16 ? -(0.16 - x) / 0.1 : x > 0.84 ? (x - 0.84) / 0.1 : 0); i.precise = false; i.auto = true; if (this.hits.has('Mouse2')) i.skill = true; if (this.hits.has('Mouse1')) i.ultimate = true;
      if (this.hits.has('WheelDown')) i.reload = true; if (this.hits.has('WheelUp')) i.duo = i.super = true; if (this.hits.has('Mouse0') && aboard) i.defend = true;
    } else if (o.oneHand === 'keys') { i.auto = i.lock = true; } else if (this.hits.has('WheelUp') || this.hits.has('WheelDown')) i.swap = true;
    if (o.autoFire) i.auto = true; i.move = i.brake ? 0 : clamp(move, -1, 1); this.hits.clear(); return i;
  }
}
