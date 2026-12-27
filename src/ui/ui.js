// Interface : registre d'écrans, navigation clavier/manette, dialogues. ui.go('garage', { tab: 'weapon' }), ui.back().
// Un écran : { id, title, cls?, stage?(ui, p), view(ui, p) → h``, on: { action(ui, arg, el, p) }, enter?, leave?, back? }. p garde l'état de l'écran tant qu'il est dans la pile.
import { h, $, $$ } from './dom.js';
import { t, setLang, onLang, lang } from './text.js';
import { Hud } from './hud.js';
import { bible } from '../sim/core.js';
import { SCREENS } from './screens/index.js';

const FOCUS = 'button:not(:disabled),input,select,textarea,summary,a[href],[tabindex="0"]';
export class UI {
  constructor(app) {
    this.app = app; this.menu = $('#menu'); this.stack = []; this.screens = SCREENS; setLang(app.options.lang); this.hud = new Hud(app, $('#hud'));
    this.menu.addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (!b || b.disabled) return; app.sound.start(); app.sound.play('ui'); this.act(b.dataset.act, b.dataset.arg, b); });
    for (const n of ['input', 'change']) this.menu.addEventListener(n, e => { const b = e.target.closest('[data-in]'); if (b && (n === 'input') === (b.type === 'range' || b.type === 'color' || b.type === 'search')) this.now?.on?.input?.(this, b.dataset.in, b.type === 'checkbox' ? b.checked : b.value, b, this.p); });
    for (const [n, k] of [['pointerover', 'hover'], ['focusin', 'hover']]) this.menu.addEventListener(n, e => { const b = e.target.closest('[data-hover]'); const v = b?.dataset.hover ?? null; if (v !== this.hovered) { this.hovered = v; this.now?.[k]?.(this, v, this.p); } });
    addEventListener('keydown', e => this.keydown(e)); this.settings();
    onLang(() => { if (!this.closed && this.now) this.draw(); }); // l'anglais du catalogue arrive après le premier affichage
  }
  // Applique thème, taille, contraste et palette à toute la page.
  settings() {
    const o = this.app.options, d = document.documentElement; if (o.lang !== lang()) setLang(o.lang); d.lang = o.lang; d.dataset.theme = o.theme; d.toggleAttribute('data-big', o.text >= 150); d.dataset.palette = o.palette; d.dataset.contrast = o.contrast ? 'high' : 'normal'; d.dataset.hud = o.hud; d.dataset.calm = o.calm; d.dataset.subbox = o.subtitleBox ? 'on' : 'off'; d.dataset.motion = o.motion < 1 ? 'less' : 'full';
    d.style.setProperty('--text', o.text / 100); d.style.setProperty('--thumb', o.touchSize + 'px'); d.style.setProperty('--thumb-a', o.touchOpacity / 100); d.style.setProperty('--sub', o.subtitleSize / 100); this.hud.settings();
    for (const [k, s] of [['left', '◀'], ['right', '▶'], ['up', '▲'], ['down', '▼']]) { const b = $(`[data-do=${k}]`); if (b) { b.textContent = s; b.setAttribute('aria-label', t('act.' + k)); } } for (const b of $$('#touch [data-do]')) { const k = b.dataset.do; b.setAttribute('aria-label', t('act.' + k)); if (!['left', 'right', 'up', 'down'].includes(k)) b.textContent = t('touch.' + k); }
    const r = $('#rotate'); if (r) r.textContent = t('rotate');
  }
  bible(kind, id) { return bible[kind]?.[id]; }

  // --- Navigation ------------------------------------------------------------
  get now() { return this.stack.at(-1)?.screen; }
  get p() { return this.stack.at(-1)?.p; }
  go(id, p = {}, { replace = false, reset = false } = {}) {
    const screen = this.screens[id]; if (!screen) { console.warn('écran inconnu', id); return; } this.leave(); if (reset) this.stack = []; else if (replace) this.stack.pop();
    this.stack.push({ screen, p: { ...p } }); this.enter();
  }
  back() { const s = this.now; if (s?.back) return s.back(this, this.p); this.app.sound.play('ui'); this.pop(); }
  pop() { if (this.stack.length < 2) return; this.leave(); this.stack.pop(); this.enter(); }
  leave() { const s = this.now; if (s && !this.closed) s.leave?.(this, this.p); }
  enter() { const { now: s, p } = this; this.closed = false; this.hovered = null; this.menu.hidden = false; this.app.sound?.scene?.(s.id); s.enter?.(this, p); if (this.now !== s) return; this.app.scene3d?.(s.stage ? s.stage(this, p) : null); this.draw(true); }
  // Ferme les menus pour laisser la place au combat.
  close() { this.leave(); this.stack = []; this.closed = true; this.menu.hidden = true; this.menu.replaceChildren(); this.app.scene3d?.(null); }
  hide() { this.close(); }
  // Redessine sans perdre ni le défilement, ni le point de lecture.
  draw(first = false) {
    const { now: s, p, menu } = this; if (!s || this.closed) return; const active = menu.contains(document.activeElement) ? document.activeElement : null, key = active && [active.dataset.act, active.dataset.arg, active.dataset.in], at = active ? $$(FOCUS, menu).indexOf(active) : -1;
    const scroll = first ? {} : Object.fromEntries($$('[data-scroll],.left', menu).map(n => [n.dataset.scroll ?? 'left', n.scrollTop])), top = menu.scrollTop, title = typeof s.title === 'function' ? s.title(this, p) : s.title && t(s.title);
    menu.className = 'screen ' + (s.cls ?? 'full') + ' s-' + s.id; menu.innerHTML = s.view(this, p).raw; menu.setAttribute('aria-label', title || 'Dead Siege');
    for (const n of $$('[data-scroll],.left', menu)) { const v = scroll[n.dataset.scroll ?? 'left']; if (v) n.scrollTop = v; } menu.scrollTop = first ? 0 : top; s.drawn?.(this, p, menu);
    if (first) { if (this.keys || document.activeElement === document.body) ($('[data-focus]:not(:disabled)', menu) ?? $('.go:not(:disabled)', menu) ?? $('.tabs [aria-selected=true]', menu) ?? $(FOCUS, menu))?.focus({ preventScroll: true }); if (title) this.tell(title); }
    else if (key) { const list = $$(FOCUS, menu); (list.find(n => (key[0] && n.dataset.act === key[0] && n.dataset.arg === key[1]) || (key[2] && n.dataset.in === key[2])) ?? $('[data-focus]:not(:disabled)', menu) ?? list[Math.min(at, list.length - 1)])?.focus({ preventScroll: true }); if (this.keys) document.activeElement.scrollIntoView?.({ block: 'nearest', inline: 'nearest' }); }
    this.rail();
  }
  // Le wagon rejoint l'élément choisi : c'est la seule animation des menus (120 ms).
  rail() { for (const r of $$('.tabs,.line', this.menu)) { const s = $('[aria-selected=true],[aria-current=true]', r); if (!s) continue; if (r.scrollWidth > r.clientWidth) r.scrollLeft = s.offsetLeft - 48; let w = $('.wagon', r); if (!w) { w = document.createElement('i'); w.className = 'wagon'; r.append(w); const b = this.wagon?.[r.className]; if (b) { w.style.cssText = b; void w.offsetWidth; } } w.style.cssText = `left:${s.offsetLeft}px;top:${s.offsetTop}px;width:${s.offsetWidth}px;height:${s.offsetHeight}px`; (this.wagon ??= {})[r.className] = w.style.cssText; } }
  act(name, arg, el) { const s = this.now; if (name === 'back') return this.back(); if (name === 'go') return this.go(arg); s?.on?.[name]?.(this, arg, el, this.p); }

  keydown(e) {
    if (this.closed || e.defaultPrevented || this.app.controls?.capture) return; this.keys = true; if (this.modal) { if (e.key === 'Escape') { e.preventDefault(); this.modal(false); } else if (e.key === 'Tab') this.trap(e, $('#dialog')); return; }
    if (e.key === 'Escape' && this.stack.length) { e.preventDefault(); this.back(); return; } if (this.now?.key?.(this, e, this.p)) { e.preventDefault(); return; }
    const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key], a = document.activeElement; if (!d || /^(SELECT|TEXTAREA)$/.test(a?.tagName) || (a?.tagName === 'INPUT' && (d[0] || a.type === 'number'))) return; e.preventDefault(); this.step(...d);
  }
  trap(e, root) { const l = $$(FOCUS, root), i = l.indexOf(document.activeElement); e.preventDefault(); l[(i + (e.shiftKey ? -1 : 1) + l.length) % l.length]?.focus(); }
  // Déplacement dans l'espace, pour les flèches et la manette : l'élément le plus proche dans la direction demandée.
  step(dx, dy) {
    const root = this.modal ? $('#dialog') : this.menu, list = $$(FOCUS, root).filter(n => n.offsetParent && n.checkVisibility?.() !== false), a = root.contains(document.activeElement) ? document.activeElement : null; if (!a) { list[0]?.focus(); return; } const r = a.getBoundingClientRect(), cx = r.x + r.width / 2, cy = r.y + r.height / 2; let best = null, least = Infinity;
    for (const n of list) { if (n === a) continue; const q = n.getBoundingClientRect(), x = q.x + q.width / 2 - cx, y = q.y + q.height / 2 - cy, along = x * dx + y * dy; if (along <= 3) continue; const gap = dx ? Math.max(0, q.top - r.bottom, r.top - q.bottom) : Math.max(0, q.left - r.right, r.left - q.right), side = Math.abs(dx ? y : x), score = along + gap * 4 + side * 0.4; if (score < least) { least = score; best = n; } }
    best?.focus(); best?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }
  padPress(list) {
    if (this.closed) return; for (const c of list) { this.keys = true; const d = { Pad12: [0, -1], Pad13: [0, 1], Pad14: [-1, 0], Pad15: [1, 0] }[c.replace('Stick', '')], a = document.activeElement; if (d) { if (d[0] && a?.type === 'range') { a[d[0] > 0 ? 'stepUp' : 'stepDown'](); a.dispatchEvent(new Event('input', { bubbles: true })); } else this.step(...d); } else if (c === 'Pad0') a?.click(); else if (c === 'Pad1') { if (this.modal) this.modal(false); else this.back(); } else if (c === 'Pad4' || c === 'Pad5') { const l = $$('.tabs [role=tab]', this.menu), i = l.findIndex(n => n.getAttribute('aria-selected') === 'true'); l[(i + (c === 'Pad5' ? 1 : -1) + l.length) % l.length]?.click(); } }
  }

  // --- Messages ------------------------------------------------------------------
  tell(text) { const n = $('#live'); if (n) n.textContent = text; }
  toast(text, kind = '') { const n = document.createElement('div'); n.className = 'toast ' + kind; n.textContent = text; $('#toasts').append(n); this.tell(text); setTimeout(() => n.classList.add('off'), 2800); setTimeout(() => n.remove(), 3000); }
  // Demande une confirmation. Rend une promesse vraie ou fausse.
  ask({ title, text, yes, no = t('cancel'), danger = false }) {
    const d = $('#dialog'), was = document.activeElement; d.hidden = false; d.innerHTML = h`<div role="alertdialog" aria-modal="true" aria-labelledby="dt" aria-describedby="dx"><h2 id="dt">${title}</h2><p id="dx">${text}</p><div class="row"><button class="${danger ? 'danger' : 'go'}" data-y>${yes}</button><button class="ghost" data-n>${no}</button></div></div>`.raw;
    return new Promise(done => { this.modal = v => { this.modal = null; d.hidden = true; d.replaceChildren(); was?.focus?.({ preventScroll: true }); done(v); }; $('[data-y]', d).onclick = () => this.modal(true); $('[data-n]', d).onclick = () => this.modal(false); $(danger ? '[data-n]' : '[data-y]', d).focus(); });
  }

  // --- Passerelle utilisée par le jeu (events.js) -------------------------------------
  cross(x, y) { this.hud.cross(x, y); }
  mark(kind) { this.hud.mark(kind); }
  say(text, sub, s) { this.hud.say(text, sub, s); }
  fly(p, text) { this.hud.fly(p, text); }
  arrow(p, text) { this.hud.arrow(p, text); }
  subtitle(o) { this.hud.subtitle(o); }
  event(e) { this.hud.event(e); }
  frame(game, dt) { this.hud.frame(game, dt); }
  title() { this.go('title', {}, { reset: true }); }
  // Soir de siège : bilan, carte, puis boutique. Avant le jour 1, la boutique seule.
  shop() { const g = this.app.game; this.go(g.phase === 'construction' ? 'shop' : 'report', {}, { reset: true }); }
  result(p = {}) { this.go('result', p, { reset: true }); }
  pause() { this.go('pause', {}, { reset: true }); }
}
