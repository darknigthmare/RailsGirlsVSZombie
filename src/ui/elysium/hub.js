// Le moyeu d'Elysium : relie le dépôt en volume, les règles de vie, les panneaux et les entrées (souris, doigt, clavier, manette).
import { Vector3 } from 'three';
import { Depot } from './scene.js';
import { CSS } from './style.js';
import { el, button, cost, cross, focusables, icon } from './dom.js';
import { Play } from './play.js';
import { VIEWS, SCENES, radio } from './panels.js';
import { SERVICES } from './services.js';
import * as life from './life.js';
import { FESTIVALS } from '../../meta/economy.js';
import { CAST, room, ROOMS } from '../../data/elysium/index.js';
import { PLAN, roomAt } from './plans.js';
import { ageOf } from './growth.js';
import { FETES } from './fetes.js';
import { settle } from './pins.js';
import { L } from '../text.js';
import { murmur } from '../said.js';

export const hubs = { now: null };
// La musique du festival joue partout où son décor est posé.
const FETED = new Set(Object.keys(FETES.FEST01));
const wait = ms => new Promise(r => setTimeout(r, ms));
export class Hub {
  constructor(app, onExit) { this.app = app; this.p = app.profile; this.onExit = onExit; this.stack = []; this.cards = { ...VIEWS, ...SERVICES }; this.held = {}; }
  async open() {
    hubs.now?.close(true); hubs.now = this; const { app } = this; this.style = el('style', { text: CSS }); document.head.append(this.style); this.root = el('div', { id: 'ely', tabindex: -1 }); this.pins = el('div.epins'); this.top = el('header.etop'); this.quick = el('nav.equick', { 'aria-label': 'Services d’Elysium' }); this.panel = el('div.epanel'); this.over = el('div.eover'); this.toasts = el('div.etoast', { role: 'status' }); this.shade = el('div.eveil');
    this.root.append(this.pins, this.top, this.quick, this.panel, this.over, this.toasts, this.shade); document.body.append(this.root); this.shade.classList.add('on');
    app.mode === 'hub' || app.setMode?.('hub'); this.before = { hud: this.hide('#hud'), menu: this.hide('#menu'), touch: this.hide('#touch') }; life.book(this.p); this.depot = new Depot(app);
    // Tant qu'Elysium est ouvert, c'est lui qui dessine ; en sortant, l'application retrouve sa propre méthode.
    app.draw = dt => this.frame(dt); app.resize = (...a) => { Object.getPrototypeOf(app).resize.apply(app, a); this.depot.resize(); }; this.bind(); this.party(); this.map(); await wait(60); this.shade.classList.remove('on'); this.root.focus(); return this;
  }
  hide(q) { const n = document.querySelector(q); if (!n) return null; const old = n.hidden; n.hidden = true; return [n, old]; }
  close(quiet) {
    if (this.closed) return; this.hush(); this.closed = true; this.app.sound?.scene?.('menu'); for (const [t, n, f, o] of this.ears) t.removeEventListener(n, f, o); delete this.app.draw; delete this.app.resize; this.app.resize?.(); this.gameNow?.stop?.(); this.depot.dispose(); this.root.remove(); this.style.remove(); for (const s of Object.values(this.before)) if (s) s[0].hidden = s[1]; this.p.save(); if (hubs.now === this) hubs.now = null; if (!quiet) this.onExit();
  }
  // Quitter pour lancer un siège : la sortie d'abord, la partie ensuite.
  async launch(config) { this.close(); await this.app.start?.(config); }

  // --- État ---------------------------------------------------------------------------------------------------
  refresh() {
    const { p } = this; this.depot.populate({ fete: life.book(p).festival ?? null, age: ageOf(life.chapter(p)), open: id => life.isOpen(p, id), slot: life.HOURS.indexOf(life.hour(p)), heroes: life.recruited(p).map(name => ({ name, room: life.whereIs(p, name) })), people: life.people(p), crowd: life.crowd(p) });
    const e = p.data.evening, r = p.data.resources; this.top.replaceChildren(el('div', {}, el('h2', {}, 'Elysium'), el('div.when', {}, L`Soirée ${e.count + 1}, ${life.hour(p)}`, el('span.dots', { title: L`${e.moments} moment${e.moments > 1 ? 's' : ''} ce soir`, role: 'img', 'aria-label': L`${e.moments} moments restants` }, [0, 1, 2].map(i => el(i < e.moments ? 'i.on' : 'i'))))), el('div.purse', {}, cost(r)));
    const go = (label, ic, view, ...a) => button(label, () => this.show(view, ...a), { icon: ic }); this.quick.replaceChildren(button('Partir', () => this.close(), { icon: 'back' }), go('Pilotes', 'heart', 'roster'), go('Salles', 'home', 'rooms'), go('Conversations', 'duo', 'duos'), go('Boutiques', 'shop', 'shops'), go('Atelier', 'craft', 'craft'), go('Recherche', 'lab', 'research'), go('Infirmerie', 'cross', 'clinic'), go('Garde-robe', 'hanger', 'wardrobe'), go('Mini-jeux', 'play', 'arcade'), go('Festivals', 'film', 'festivals'), go('Trophées', 'cup', 'trophies'), go('Dossiers', 'fold', 'files'), el('span.gap'), button(e.moments ? 'Laisser passer la nuit' : 'La nuit passe', () => this.night(), { icon: 'moon', cls: e.moments ? null : 'main' }));
  }
  async night() {
    if (this.busy) return; this.busy = true; await this.veil(true); const r = life.nextNight(this.p); this.map(); this.refresh(); await wait(350); await this.veil(false); this.busy = false;
    const news = [...r.research.map(x => L`Recherche achevée : ${x.name ?? x.id ?? x}`), ...(r.unlocks ?? []).map(u => L`Nouveau : ${u.name ?? u.id}`)]; if (news.length) this.show('morning', news); else { this.toast(L`Soirée ${r.evening + 1}. Trois moments devant vous.`); this.announce(radio(this.p)); }
  }
  // Le micro de Marcus, en bas de l'écran : il ne bloque rien et s'efface seul, ou d'un geste.
  announce(lines) {
    this.mike?.remove(); this.play('radio'); const n = this.mike = el('div.emike', { role: 'status', onclick: () => n.remove() }, el('img.eface.s', { src: this.depot.portrait('Marcus'), alt: '' }), el('div', {}, el('b', {}, 'Marcus, au micro'), lines.map(t => el('p', {}, t)))); this.root.append(n); setTimeout(() => n.remove(), 14000);
  }
  // Annonce le résultat d'un geste d'affinité.
  gain(name, r) { if (!r) return; this.toast(L`${name} : affinité ${r.gain > 0 ? '+' : '−'}${Math.abs(r.gain)}`); if (r.up) { this.play('levelUp'); this.toast(L`Nouveau palier avec ${name} : A${r.level}`); } this.refresh(); }
  toast(text) { const n = el('div', {}, text); this.toasts.append(n); setTimeout(() => n.remove(), 3600); while (this.toasts.children.length > 4) this.toasts.firstChild.remove(); }
  play(n) { this.app.sound?.play?.(n); }
  voice(name, text) { murmur(this.app, name, text); }
  // Festival en cours : sa musique remplace celle des onze pièces décorées et de la vue d'ensemble ; les autres salles gardent la leur.
  sound(id) { this.place = id ?? null; const fete = life.book(this.p).festival; this.app.sound?.scene?.(fete && (!id || FETED.has(id)) ? fete : id ?? 'hub'); }
  veil(on) { this.shade.classList.toggle('on', on); return wait(this.instant ? 0 : on ? 350 : 60); }

  // Change de décor derrière le voile. Rien ne répond avant la fin ; si l'on redemande entre-temps, seul le dernier choix est monté. Une erreur rend toujours la main.
  async curtain(run) {
    this.wanted = run; if (this.busy) return; this.busy = true;
    try { await this.veil(true); while (this.wanted && !this.closed) { const f = this.wanted; this.wanted = null; await f(); } } catch (e) { console.error(e); } finally { this.wanted = null; this.busy = false; this.veil(false); }
  }

  // --- Vues -------------------------------------------------------------------------------------------------------
  map() { this.stack = []; this.panel.replaceChildren(); this.quick.hidden = false; this.top.hidden = false; this.top.classList.remove('short'); this.sound(null); if (this.depot.away) this.depot.leave(); this.depot.unstage(); this.depot.overview(); }
  show(view, ...args) { if (this.busy) return; this.play('ui'); this.stack.push({ view, args }); this.draw(true); }
  swap(view, ...args) { this.stack.pop(); this.show(view, ...args); }
  back() { if (this.busy) return; this.play('ui'); const old = this.stack.pop(); this.cards[old?.view]?.leave?.(this); if (this.stack.length) this.draw(true); else { const c = this.depot.cam, near = this.home && old?.view === 'room'; this.map(); if (near) { this.depot.view(c.x, c.y, Math.min(this.depot.full, 17)); this.home = null; } } }
  draw(fresh) {
    const now = this.stack.at(-1); if (!now) return; const c = this.cards[now.view], scroll = this.panel.querySelector('.escroll,.eside')?.scrollTop ?? 0, key = document.activeElement?.dataset?.k; if (fresh) c.enter?.(this, ...now.args);
    const body = c.view(this, ...now.args), side = c.side; const close = el('button.eclose', { onclick: () => this.back(), 'aria-label': 'Retour' }, icon('back')); const root = side ? el(`aside.eside${side === 'wide' ? '.wide' : ''}`, {}, body) : el('section.efull', {}, body); const head = root.querySelector('.ehead'); if (head) head.append(close); else root.prepend(close);
    if (!fresh) root.style.animation = 'none'; this.panel.replaceChildren(root); this.quick.hidden = true; this.top.hidden = !side; this.top.classList.toggle('short', !!side); const sc = this.panel.querySelector('.escroll,.eside'); if (!fresh && sc) sc.scrollTop = scroll; (key && root.querySelector(`[data-k="${CSS_escape(key)}"]`) || root.querySelector('[data-first]') || focusables(root).find(b => !b.matches('.eclose')) || focusables(root)[0])?.focus({ preventScroll: true });
  }
  layer(node, owner) { this.over.replaceChildren(...(node ? [node] : [])); this.owner = node ? owner : null; this.panel.hidden = this.pins.hidden = !!node; this.top.hidden = !!node || (this.stack.length && !this.cards[this.stack.at(-1).view].side); this.quick.hidden = !!node || !!this.stack.length; }
  async scene(kind, ...args) { if (this.busy) return; this.busy = true; let r; try { r = await SCENES[kind](this, new Play(this), ...args); } finally { this.busy = false; } this.refresh(); if (this.stack.length) this.draw(true); else this.map(); return r; }

  // Décor de festival : guirlandes et lampions dans les salles communes.
  party() { this.refresh(); this.depot.festival(FESTIVALS.find(f => f.id === life.book(this.p).festival)?.decor.colors ?? null); this.sound(this.place); }

  // --- Entrées --------------------------------------------------------------------------------------------------------
  bind() {
    this.ears = []; this.hint = null; const on = (t, n, f, o) => { t.addEventListener(n, f, o); this.ears.push([t, n, f, o]); }, cv = this.app.renderer.domElement, touches = new Map(); let drag = null, pinch = 0; const ground = e => e.target === this.root || e.target === this.pins || e.target === this.panel || e.target === this.over;
    on(this.root, 'pointerdown', e => { this.hold(e.pointerType === 'mouse' ? 'key' : 'touch'); this.app.sound?.start?.(); if (this.owner || !ground(e)) return; touches.set(e.pointerId, e); drag = { x: e.clientX, y: e.clientY, far: 0 }; pinch = 0; });
    on(this.root, 'pointermove', e => { this.depot.drift = { x: e.clientX / innerWidth - 0.5, y: e.clientY / innerHeight - 0.5 }; if (this.owner) return; const was = touches.get(e.pointerId); if (was) { touches.set(e.pointerId, e); if (touches.size === 2) { const [a, b] = [...touches.values()], d = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY); if (pinch) this.depot.zoom(pinch / d, (a.clientX + b.clientX) / 2, (a.clientY + b.clientY) / 2); pinch = d; drag = null; } else if (drag) { drag.far += Math.hypot(e.clientX - was.clientX, e.clientY - was.clientY); if (drag.far > 9 && !this.stack.length) this.depot.pan(e.clientX - was.clientX, e.clientY - was.clientY); } } if (!touches.size && ground(e)) this.point(e.clientX, e.clientY); else if (!touches.size) this.depot.hover = null; });
    const up = e => { touches.delete(e.pointerId); if (drag && drag.far < 9 && e.type === 'pointerup') this.tap(e.clientX, e.clientY); drag = null; }; on(this.root, 'pointerup', up); on(this.root, 'pointercancel', up); on(this.root, 'wheel', e => { if (this.owner || !ground(e) || this.stack.length) return; e.preventDefault(); this.depot.zoom(Math.exp(e.deltaY * 0.0012), e.clientX, e.clientY); }, { passive: false });
    on(window, 'keydown', e => this.keydown(e), true); on(window, 'keyup', e => { if (this.gameNow) this.gameNow.keyup?.(e); e.stopImmediatePropagation(); }, true); cv.style.cursor = '';
  }
  point(x, y) { if (this.depot.away || this.depot.scenery) return; const k = this.depot.pick(x, y); this.depot.hover = k.room; this.over_ = k.name; this.root.style.cursor = k.name || k.room ? 'pointer' : ''; }
  tap(x, y) { if (this.busy) return; const k = this.depot.pick(x, y); if (this.stack.length > 1) return; if (k.name && (this.stack.length || this.depot.cam.h < 13)) { if (this.stack.length && this.stack[0].args[0] !== k.room) this.stack = []; this.person(k.name); } else if (k.room) { if (this.stack.at(-1)?.args[0] === k.room) return; this.stack = []; this.home = true; this.show('room', k.room); } else if (this.stack.length) this.back(); }
  person(name) { this.show(CAST[name] ? 'hero' : 'resident', name); }
  // Clavier sur le plan : les flèches vont de salle en salle.
  walk(dx, dy) { const list = Object.values(PLAN), a = PLAN[this.depot.hover] ?? PLAN.Q15; if (!this.depot.hover) { this.depot.hover = a.id; return; } let best = null, s0 = 1e9; for (const b of list) { if (b === a) continue; const u = (b.x - a.x) * dx + (a.y - b.y) * dy * 2.2, v = Math.abs((b.x - a.x) * dy) + Math.abs((a.y - b.y) * dx) * 6; if (u <= 0.5) continue; const s = u + v; if (s < s0) { s0 = s; best = b; } } if (best) { this.depot.hover = best.id; if (this.depot.cam.h < this.depot.full * 0.9) this.depot.view(best.x, best.y + 1.7, this.depot.aim.h); } }
  act(k) {
    const dir = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] }[k]; if (this.owner) { if (this.owner.key?.(k)) return true; if (dir) return cross(this.over, ...dir); return false; } if (this.busy) return true;
    if (dir) { if (this.stack.length) cross(this.panel, ...dir); else if (this.quick.contains(document.activeElement)) { if (k === 'up') { this.root.focus(); this.walk(0, 0); } else cross(this.quick, ...dir); } else this.walk(...dir); return true; }
    if (k === 'back') { if (this.stack.length) this.back(); else if (this.depot.aim.h < this.depot.full * 0.9) this.map(); else this.close(); return true; }
    if (k === 'ok') { const a = document.activeElement; if (a && a !== this.root && this.root.contains(a)) { a.click(); return true; } if (this.depot.hover) { this.home = false; this.show('room', this.depot.hover); } return true; }
    if (k === 'menu') { focusables(this.quick)[0]?.focus(); return true; } return false;
  }
  // Dernier appareil utilisé : l'aide de la manette n'apparaît que pour qui la tient.
  hold(d) { if (this.device === d) return; this.device = d; if (d === 'pad') { if (!this.hint) this.root.append(this.hint = el('div.ehint', {}, [['A', 'Ouvrir'], ['B', 'Retour'], ['Start', 'Services'], ['LT RT', 'Zoom']].map(([k, n]) => el('span', {}, el('kbd', {}, k), ' ', el('span', {}, n))))); } else if (this.hint) { this.hint.remove(); this.hint = null; } }
  keydown(e) {
    e.stopImmediatePropagation(); this.hold('key'); if (this.gameNow?.keydown?.(e)) return; const typing = e.target.matches?.('input,select'); if (typing && e.code !== 'Escape') return; if (e.ctrlKey || e.metaKey || e.altKey) return;
    const k = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down', Escape: 'back', Backspace: 'back', Enter: 'ok', Space: 'ok', KeyM: 'menu' }[e.code]; if (!k) return; if (e.repeat && !['left', 'right', 'up', 'down'].includes(k)) { e.preventDefault(); return; } if (this.act(k)) e.preventDefault();
  }
  pad(dt) {
    const g = navigator.getGamepads?.().find(q => q?.connected); if (!g) return; const b = i => !!g.buttons[i]?.pressed, x = g.axes[0] ?? 0, y = g.axes[1] ?? 0; if (this.gameNow?.pad) { this.gameNow.pad(g); }
    const now = { left: b(14) || x < -0.55, right: b(15) || x > 0.55, up: b(12) || y < -0.55, down: b(13) || y > 0.55, ok: b(0), back: b(1), menu: b(9) };
    if (Object.values(now).some(Boolean)) this.hold('pad'); if (this.hint) this.hint.hidden = !!this.stack.length || !!this.owner;
    for (const [k, v] of Object.entries(now)) { const h = this.held[k] ?? 0; this.held[k] = v ? h + dt : 0; if (v && (h === 0 || (h > 0.38 && ['left', 'right', 'up', 'down'].includes(k)))) { if (h > 0.38) this.held[k] = 0.26; if (!this.gameNow || !this.gameNow.running) this.act(k); } } const z = (g.buttons[7]?.value ?? 0) - (g.buttons[6]?.value ?? 0); if (Math.abs(z) > 0.1 && !this.stack.length && !this.owner) this.depot.zoom(1 - z * dt * 1.4);
  }

  // --- Image -------------------------------------------------------------------------------------------------------------
  frame(dt) {
    if (this.closed) return; this.pad(dt); if (this.closed) return; if (this.gameNow) { this.gameNow.frame(dt); } else { this.depot.update(dt); this.depot.render(dt); this.labels(); this.murmur(dt); }
    this.app.sound?.update?.({ mode: 'hub', playing: true, room: this.place ?? this.stack.find(s => s.view === 'room')?.args[0] ?? 'Q15', quality: this.app.quality });
  }
  labels() {
    const d = this.depot, list = []; if (d.away || d.scenery || this.owner) { if (this.pins.childNodes.length) this.pins.replaceChildren(); this.pinned = null; return; }
    if (d.hover && !this.stack.length) { const r = room(d.hover), q = PLAN[d.hover], n = life.present(this.p, r.id), who = [...n.heroes, ...n.people.map(x => x.name)]; list.push({ k: r.id, cls: '.room', at: () => d.project(v3(q.x, q.y + 3.72, 3)), make: () => [r.name, el('small', {}, life.isOpen(this.p, r.id) ? who.slice(0, 3).join(', ') + (who.length > 3 ? L` et ${who.length - 3} autres` : '') : L`chapitre ${r.open}`)] }); }
    const inside = this.stack[0]?.view === 'room' ? this.stack[0].args[0] : null; if (inside || d.cam.h < 13) for (const [name, a] of d.actors) { if (name.startsWith('civil') || (inside && a.room !== inside)) continue; const at = d.pin(name); if (at && at.x > 0 && at.x < innerWidth && at.y > 30 && at.y < innerHeight) list.push({ k: name, cls: '', c: CAST[name]?.home.accent, at: () => at, make: () => [name, CAST[name] && life.nextMoment(this.p, name) && icon('star')] }); }
    const key = list.map(l => l.k).join() + this.p.data.evening.moments; if (key !== this.pinned) { this.pinned = key; this.pins.replaceChildren(...list.map(l => el('div.pin' + l.cls, { css: l.c ? `--c:${l.c}` : '' }, l.make()))); this.sizes = [...this.pins.children].map(n => [n.offsetWidth, n.offsetHeight, null]); }
    // Une étiquette gênée glisse vers sa place au lieu d'y sauter ; un fil la relie à sa personne.
    const at = list.map(l => { const a = l.at(); return [a.x, Math.max(34, a.y)]; }), up = settle(at.map(([x, y], i) => ({ x, y, w: this.sizes[i][0], h: this.sizes[i][1] })));
    this.put = at.map(([x, y], i) => ({ x, y: y - up[i], w: this.sizes[i][0], h: this.sizes[i][1] })); at.forEach(([x, y], i) => { const n = this.pins.children[i], z = this.sizes[i]; z[2] = z[2] === null || Math.abs(up[i] - z[2]) < 0.6 ? up[i] : z[2] + (up[i] - z[2]) * 0.25; n.style.left = x.toFixed(1) + 'px'; n.style.top = (y - z[2]).toFixed(1) + 'px'; n.style.setProperty('--lift', z[2].toFixed(1) + 'px'); });
  }
  // Bavardages : quand on regarde une salle, on finit par entendre ce qui s'y dit. Une bulle au-dessus de la personne, jamais de fenêtre.
  hush() { if (this.bubble) { this.bubble.node.remove(); this.bubble = null; } if (this.lines) { this.lines = null; this.depot.chat(null); } }
  murmur(dt) {
    const d = this.depot, view = this.stack.at(-1), id = view?.view === 'room' ? view.args[0] : !view && d.cam.h < 13 ? roomAt(d.cam.x, d.cam.y) : null;
    if (id !== this.near || this.owner || d.away || d.scenery || this.gameNow) { this.hush(); this.near = id; this.pause = 2.2; if (this.owner || d.away || d.scenery || this.gameNow) return; } if (!id || !life.isOpen(this.p, id)) return;
    if (this.bubble) { const b = this.bubble, at = d.pin(b.name); b.left -= dt; if (!at || b.left <= 0) { b.node.remove(); this.bubble = null; this.pause = this.lines?.length ? 0.35 : 6; if (!this.lines?.length) { this.lines = null; d.chat(null); } } else { const w = b.w ??= b.node.offsetWidth / 2 + 8, side = this.panel.querySelector('.eside')?.getBoundingClientRect(), right = side && side.left > 200 ? side.left : innerWidth; b.node.hidden = at.y < 60 || at.x < 0 || at.x > right; const x = Math.max(w, Math.min(right - w, at.x)), y = Math.max(96, at.y - 38), h = b.h ??= b.node.offsetHeight + 10, all = [...(this.put ?? []), { x, y: y + 8, w: 2 * w - 16, h }]; b.node.style.left = x.toFixed(1) + 'px'; b.node.style.top = Math.max(h, y - settle(all).at(-1)).toFixed(1) + 'px'; } return; }
    if ((this.pause -= dt) > 0) return; if (!this.lines?.length) { this.said = (this.said ?? 0) + 1; this.lines = [...life.chatter(this.p, id, this.said)]; if (!this.lines.length) { this.pause = 8; return; } this.lines.cast = [...new Set(this.lines.map(l => l.who))]; }
    const l = this.lines.shift(), name = l.who ?? d.someone(id, this.said); if (!name || !d.pin(name)) { this.lines = null; this.pause = 4; return; } const to = this.lines?.cast?.find(w => w && w !== l.who) ?? null;
    d.chat(name, to, /[!]/.test(l.text) ? (l.text.length % 2 ? 'laugh' : 'wave') : /^…|[?]/.test(l.text) ? 'think' : l.text.length % 3 ? 'talk' : 'shrug'); const node = el('div.ebulle', { css: CAST[l.who] ? `--c:${CAST[l.who].home.accent}` : '', 'aria-hidden': 'true' }, l.text); this.pins.after(node); this.bubble = { node, name, left: 1.7 + l.text.length * 0.052 };
  }
  get free() { return ROOMS.filter(r => life.isOpen(this.p, r.id)); }
}
const point = new Vector3(), v3 = (x, y, z) => point.set(x, y, z);
const CSS_escape = s => globalThis.CSS?.escape ? globalThis.CSS.escape(s) : s;
