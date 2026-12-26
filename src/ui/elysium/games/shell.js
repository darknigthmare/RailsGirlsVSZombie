// Coque des mini-jeux : toile, commandes (clavier, souris, doigt, manette), pause, micro, musique et résultats.
import { bible } from '../../../sim/core.js';
import { el, button, icon } from '../dom.js';
import * as life from '../life.js';
import { W, H, blank } from './kit.js';
import { L, num } from '../../text.js';
import { remark } from '../../said.js';
import { keyName } from '../../settings.js';
const KEYS = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down', Space: 'ok', Enter: 'ok', NumpadEnter: 'ok', ShiftLeft: 'alt', ShiftRight: 'alt' }, LANES = { 4: ['KeyD', 'KeyF', 'KeyJ', 'KeyK'], 6: ['KeyS', 'KeyD', 'KeyF', 'KeyJ', 'KeyK', 'KeyL'] };
const BUZZ = { dart: [35, 0.4], ball: [35, 0.4], claw: [70, 0.5], camera: [40, 0.3], coin: [25, 0.25], no: [90, 0.7], win: [160, 0.7], crowd: [120, 0.5], superReady: [90, 0.5], reload: [30, 0.3] };
const EDGE = 96;
const wait = ms => new Promise(r => setTimeout(r, ms)), coarse = () => !!globalThis.matchMedia?.('(pointer:coarse)').matches;
// Ce que fait chaque bouton, selon ce que la personne tient en main : clavier, manette ou écran. Les noms viennent des touches à l'écran du jeu.
const NAMED = { key: { ok: 'Espace', alt: 'Maj', reload: 'R', zoomin: 'E', zoomout: 'A', tiltl: 'Q', tiltr: 'W', up: '↑', down: '↓', left: '←', right: '→' }, pad: { ok: 'A', alt: 'X', reload: 'Y', zoomin: 'RT', zoomout: 'LT', tiltl: 'LB', tiltr: 'RB', up: 'RT', down: 'LT', left: '←', right: '→' } }, ARROW = /^[◀▶▲▼]$/;
// Une touche se nomme d'après le clavier réglé : la même place porte Q sur l'un et A sur l'autre.
export function controls(mod, device, level = 1, layout = 'azerty') {
  const own = Object.fromEntries(Object.entries(mod.extraKeys ?? {}).map(([c, k]) => [k, keyName(c, layout)])), named = k => (device === 'key' && own[k]) || NAMED[device][k];
  if (device === 'touch') return [['Au doigt', 'touchez l’image ou les boutons du bas']]; const out = [], pads = mod.pads ?? [];
  if (mod.lanesFor) { const n = mod.lanesFor(level); return [[device === 'pad' ? (n === 4 ? '← ↑ X A' : '← ↑ → X Y B') : (n === 4 ? 'D F J K' : 'S D F J K L'), 'Pistes'], [device === 'pad' ? 'Start' : 'Échap', 'Pause']]; }
  if (!pads.length || pads.some(([, n]) => ARROW.test(n)) || device === 'pad') out.push([device === 'pad' ? 'Stick ou croix' : 'Flèches', 'Se déplacer']); if (!pads.some(([k]) => k === 'ok') && !mod.lanesFor && !pads.some(([k]) => k === 'up')) out.push([NAMED[device].ok, 'Choisir']);
  for (const [k, n] of pads) if (!ARROW.test(n)) out.push([named(k), n]); out.push([device === 'pad' ? 'Start' : 'Échap', 'Pause']); return out;
}
export class Shell {
  constructor(hub, id, mod, { variant = 0, level = 1, partner = null } = {}) {
    Object.assign(this, { hub, id, mod, variant, level, partner }); this.device = hub.device ?? (coarse() ? 'touch' : 'key'); this.who = partner ?? life.recruited(hub.p)[0] ?? 'Ashley'; this.keys = { ...KEYS, ...(mod.extraKeys ?? {}) }; if (mod.lanesFor) LANES[mod.lanesFor(level)].forEach((k, i) => { this.keys[k] = 'l' + i; });
    this.canvas = el('canvas', { 'aria-label': `${bible.minigames[id].name}, ${mod.variants[variant].name}` }); this.g = this.canvas.getContext('2d'); this.cover = el('div.gcover', { hidden: true }); this.pads = el('div.gpad', { hidden: !coarse() }, [true, false].map(way => el('div', {}, (mod.pads ?? []).filter(([, n]) => (n.length === 1) === way).map(([k, name]) => this.padKey(k, name)))));
    this.root = el('div.egame', {}, this.canvas, this.pads, el('div.gbar', {}, mod.mic && navigator.mediaDevices?.getUserMedia ? this.micro = button('Micro', () => this.listen(), { cls: 'slim', icon: 'talk', aria: 'Micro' }) : null, button('Pause', () => this.pause(), { cls: 'slim', icon: 'pause', aria: 'Pause' }), button('Quitter', () => this.stop(), { cls: 'slim', icon: 'x', aria: 'Quitter' })), this.cover);
    this.owner = { key: k => this.key(k) }; hub.toasts.replaceChildren(); hub.layer(this.root, this.owner); this.pointers = new Map(); this.bind(); this.resize(); this.begin();
  }
  padKey(k, name) { const b = button(name, () => {}, { aria: name }); b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); b.setPointerCapture?.(e.pointerId); this.down(k); }); for (const n of ['pointerup', 'pointercancel']) b.addEventListener(n, () => this.up(k)); return b; }
  bind() {
    const c = this.canvas, at = e => { const r = c.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; }, i = () => this.input;
    c.addEventListener('pointerdown', e => { this.device = this.hub.device = e.pointerType === 'mouse' ? 'key' : 'touch'; if (!this.running) return; e.preventDefault(); c.setPointerCapture?.(e.pointerId); if (e.pointerType !== 'mouse' && this.mod.pads?.length) this.pads.hidden = false; const [x, y] = at(e); Object.assign(i(), { x, y, moved: true, steer: true, mouse: e.pointerType === 'mouse' }); const lane = this.play.touch?.(x, y) ?? null; this.pointers.set(e.pointerId, { x, y, lane }); this.down(lane ?? 'tap'); });
    c.addEventListener('pointermove', e => { if (!this.running) return; const [x, y] = at(e), p = this.pointers.get(e.pointerId); if (p && !p.lane) { const d = i().drag ??= { x: 0, y: 0 }; d.x += x - p.x; d.y += y - p.y; p.x = x; p.y = y; } if (p || e.pointerType === 'mouse') Object.assign(i(), { x, y, moved: true, steer: true, mouse: e.pointerType === 'mouse' }); });
    for (const n of ['pointerup', 'pointercancel']) c.addEventListener(n, e => { const p = this.pointers.get(e.pointerId); this.pointers.delete(e.pointerId); if (p) this.up(p.lane ?? 'tap'); if (e.pointerType !== 'mouse') i().steer = this.pointers.size > 0; });
    c.addEventListener('wheel', e => { e.preventDefault(); i().wheel = (i().wheel ?? 0) + e.deltaY; }, { passive: false }); this.blur = () => { if (this.running) this.pause(); }; addEventListener('blur', this.blur);
  }
  down(k) { const i = this.input; if (!i) return; if (!i.hold.has(k)) i.press.add(k); i.hold.add(k); if (['left', 'right', 'up', 'down'].includes(k)) i.steer = false; }
  up(k) { this.input?.hold.delete(k); this.input?.free.add(k); }
  keydown(e) { this.device = this.hub.device = 'key'; if (e.ctrlKey || e.metaKey || e.altKey) return false; if (!this.running) return this.loading ? (e.code === 'Escape' && this.stop(), true) : false; if (e.code === 'Escape' || e.code === 'KeyP') { e.preventDefault(); this.pause(); return true; } const k = this.keys[e.code]; if (!k) return e.code !== 'Tab'; e.preventDefault(); if (!e.repeat) this.down(k); return true; }
  keyup(e) { const k = this.keys[e.code]; if (k) this.up(k); }
  // Manette : croix et stick, A action, X seconde action ; sur les pistes, gauche, haut, X, Y, B, A.
  pad(g) {
    const b = i => !!g.buttons[i]?.pressed, x = g.axes[0] ?? 0, y = g.axes[1] ?? 0, n = this.mod.lanesFor?.(this.level), now = n ? Object.fromEntries((n === 4 ? [14, 12, 2, 0] : [14, 12, 15, 2, 3, 1]).map((q, i) => ['l' + i, b(q)])) : { left: b(14) || x < -0.4, right: b(15) || x > 0.4, up: b(12) || y < -0.4 || (this.id === 'MG10' && b(7)), down: b(13) || y > 0.4 || (this.id === 'MG10' && b(6)), ok: b(0), alt: b(6) || b(2), reload: b(3), zoomin: b(7), zoomout: b(6), tiltl: b(4), tiltr: b(5) };
    now.menu = b(9) || b(8); const was = this.was ?? {}; for (const [k, v] of Object.entries(now)) if (v !== !!was[k]) { this.device = 'pad'; if (k === 'menu') { if (v && this.running) this.pause(); } else if (v) { if (this.running) this.down(k); } else this.up(k); } this.was = now;
  }
  // Touches quand la partie est arrêtée : tout passe par les boutons du panneau.
  key(k) { if (this.running) return true; const f = document.activeElement; if (k === 'back') { this.over ? this.stop() : this.resume(); return true; } if (k === 'ok' && f && this.cover.contains(f)) { f.click(); return true; } return false; }
  async begin() {
    const M = this.mod; this.input = blank(); this.over = false; this.running = false; this.loading = true; this.play = new M.Play({ level: this.level, variant: this.variant, seed: 1 + Math.floor(Math.random() * 1e6), who: this.who }); this.paint(); const word = this.line('start'), run = this.run = Symbol('partie'), r = this.hub.app.sound?.rhythm, song = M.music?.(this.variant, this.level); this.tuned = false;
    if (song && r) { this.show(el('p', {}, 'Les musiciens s’accordent…'), word); try { this.tuned = !!(await Promise.race([r.play(song.rhythm, 2.6), wait(12000)])) || r.playing(); } catch { this.tuned = false; } if (this.run !== run || this.gone) return; if (!this.tuned) r.stop(); }
    const own = !this.tuned && !this.hub.instant && this.play.count > 0; if (own) this.play.count = 0; if (!this.tuned && !(await this.count(run, word))) return; if (own) this.hub.play('whistle'); this.loading = false; this.show(null); this.running = true; this.canvas.focus?.();
  }
  // Trois temps avant de jouer, avec les commandes sous les yeux. En musique, l'intro du morceau en tient lieu.
  async count(run, word) {
    if (this.hub.instant) return true; const n = el('div.big', { role: 'status' }), v = this.mod.variants[this.variant]; this.show(el('h2', {}, v.name), n, word, this.legend()); this.cover.classList.add('light');
    for (const s of [3, 2, 1]) { n.textContent = String(s); this.hub.play('ui'); await wait(620); if (this.run !== run || this.gone) { this.cover.classList.remove('light'); return false; } } this.cover.classList.remove('light'); return true;
  }
  // Celle qui joue le dit à voix haute : au départ, puis selon le résultat.
  line(kind) { const text = remark(this.who, kind); if (!text) return null; this.hub.voice(this.who, text); return el('p.gsaid', {}, el('b', {}, this.who), ' ', text); }
  legend() { return el('div.gkeys', {}, controls(this.mod, this.device, this.level, this.hub.app.options?.layout).map(([k, n]) => el('span', {}, el('kbd', {}, k), ' ', el('span', {}, n)))); }
  // Un petit choc dans la manette ou le téléphone, sauf si les mouvements sont réduits.
  buzz(ms = 40, force = 0.4) { if ((this.hub.app.options?.motion ?? 1) < 0.5) return; if (this.device === 'touch') navigator.vibrate?.(Math.round(ms / 2)); else if (this.device === 'pad') { const g = navigator.getGamepads?.().find(q => q?.connected); g?.vibrationActuator?.playEffect?.('dual-rumble', { duration: ms, strongMagnitude: force, weakMagnitude: Math.min(1, force * 1.4) })?.catch?.(() => {}); } }
  show(...kids) { this.cover.replaceChildren(...kids.filter(Boolean)); this.cover.hidden = !kids.some(Boolean); this.cover.querySelector('[data-first],button')?.focus(); }
  // Pendant la pause, le contexte sonore est suspendu : la musique et le jeu repartent ensemble.
  pause() { if (!this.running || this.play.done) return; this.running = false; this.input = blank(); this.freeze(true); this.show(el('h2', {}, 'Pause'), el('p', {}, this.mod.rules), this.legend(), button('Reprendre', () => this.resume(), { cls: 'main', icon: 'play', first: true }), button('Recommencer', () => { this.freeze(false); this.hush(); this.begin(); }, { icon: 'back' }), button('Quitter la partie', () => this.stop(), { icon: 'x' })); }
  async resume() { if (this.loading) return; const run = this.run; this.loading = true; const go = await this.count(run); if (this.run !== run || this.gone) return; this.loading = false; if (!go) return; this.freeze(false); this.show(null); this.running = true; }
  freeze(on) { const c = this.hub.app.sound?.c; if (this.tuned && c) on ? c.suspend?.() : c.resume?.(); }
  hush() { if (this.mod.music) this.hub.app.sound?.rhythm?.stop(); }
  // Le micro ne sert que de jauge de volume : ni enregistrement, ni envoi, et le flux s'arrête avec la partie.
  async listen() {
    if (this.stream) { this.mute(); return; } try { const s = this.stream = await navigator.mediaDevices.getUserMedia({ audio: true }); if (this.gone) { this.mute(); return; } const C = globalThis.AudioContext ?? globalThis.webkitAudioContext, c = this.ear = new C(), a = this.meter = c.createAnalyser(); a.fftSize = 512; this.wave = new Float32Array(512); c.createMediaStreamSource(s).connect(a); this.micro.classList.add('on'); this.hub.toast('Micro ouvert : seul le volume est lu, rien n’est gardé'); } catch { this.mute(); this.hub.toast('Pas de micro : Espace chante pour vous'); }
  }
  mute() { this.stream?.getTracks().forEach(t => t.stop()); this.ear?.close?.(); this.stream = this.ear = this.meter = null; this.micro?.classList.remove('on'); }
  frame(dt) {
    if (this.gone) return; this.resize(); const p = this.play, i = this.input; if (this.running && !p.done) { const r = this.hub.app.sound?.rhythm; i.music = this.tuned && r ? r.time() : null; if (i.music < 0) i.music = null; i.voice = null; if (this.meter) { this.meter.getFloatTimeDomainData(this.wave); let s = 0; for (const v of this.wave) s += v * v; i.voice = Math.min(1, Math.sqrt(s / 512) * 6); }
      let left = Math.min(0.1, dt); while (left > 1e-5 && !p.done) { const q = Math.min(1 / 60, left); left -= q; p.tick(q, i); i.press.clear(); i.free.clear(); i.moved = false; i.drag = null; i.wheel = 0; } for (const n of p.sounds.splice(0)) { this.hub.play(n); if (BUZZ[n]) this.buzz(...BUZZ[n]); } if (p.done) { this.hush(); setTimeout(() => this.result(), 900); } } else if (p.done) for (const f of p.fx) f.t = Math.min(1.1, f.t + dt); this.paint();
  }
  paint() { const g = this.g, k = this.canvas.width / W; g.setTransform(k, 0, 0, k, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; this.play.draw(g); this.play.effects(g); }
  // À l'écran large, les touches prennent les deux marges, sous les pouces, et l'image se serre un peu : rien du jeu n'est couvert.
  resize() { const w = innerWidth, h = innerHeight, side = !this.pads.hidden && this.pads.querySelector('button') && w > h * 1.4, s = Math.min((w - (side ? 2 * EDGE : 0)) / W, h / H), r = Math.min(globalThis.devicePixelRatio || 1, this.hub.app.quality ? 2 : 1.25), cw = Math.round(W * s), ch = Math.round(H * s), key = `${w} ${h} ${r} ${!!side}`; if (key === this.size) return; this.size = key; this.root.classList.toggle('sides', !!side); Object.assign(this.canvas.style, { width: cw + 'px', height: ch + 'px' }); this.canvas.width = Math.round(cw * r); this.canvas.height = Math.round(ch * r); if (this.play) this.paint(); }
  result() {
    if (this.gone || this.over) return; this.over = true; this.running = false; const { hub, play: p, id, variant, level, partner } = this, r = hub.p.minigame(id, { score: p.score, won: p.won, level }), gain = partner && !this.shared ? life.activity(hub.p, partner) : null; this.shared = true; life.keepScore(hub.p, id, variant, level, p); const news = p.prizes?.() ?? [], box = life.book(hub.p).claw, fresh = news.filter(n => !box.includes(n)); box.push(...new Set(fresh)); hub.p.save(); hub.refresh();
    const coins = Object.entries(r.resources).filter(([, v]) => v).map(([k, v]) => `${v} ${bible.resources[k].name}`).join(', '), next = this.mod.variants[variant + 1];
    this.show(el('div.stars', { role: 'img', 'aria-label': L`${p.stars} étoiles sur 3` }, [1, 2, 3].map(n => { const s = icon('star'); if (n <= p.stars) s.classList.add('on'); return s; })), el('h2', {}, ['Presque', 'Réussi', 'Très bien', 'Magistral'][p.stars]), this.line(r.record && p.stars ? 'record' : p.stars ? 'win' : 'lose'), el('div.big', {}, num(p.score)), r.record ? el('p.warn', {}, 'Nouveau record') : null, el('p', {}, coins ? L`Gagné : ${coins}.` : ''), fresh.length ? el('p.good', {}, L`${fresh.length} objet${fresh.length > 1 ? 's' : ''} de plus dans la collection, ${box.length} sur 40.`) : null, gain ? el('p.good', {}, L`${partner} : affinité +${gain.gain}`) : null, button('Rejouer', () => this.begin(), { cls: 'main', icon: 'play', first: true }), next ? button(L`Suivant : ${next.name}`, () => { this.variant++; this.begin(); }, { icon: 'flag' }) : null, button('Retour', () => this.stop(), { icon: 'back' }));
    if (gain?.up) hub.toast(L`Nouveau palier avec ${partner} : A${gain.level}`); for (const u of r.unlocks ?? []) hub.toast(L`Nouveau : ${u.name ?? u.id}`);
  }
  stop() { if (this.gone) return; this.gone = true; this.running = false; this.run = null; removeEventListener('blur', this.blur); this.freeze(false); this.hush(); this.mute(); this.play?.end?.(); if (this.hub.gameNow === this) this.hub.gameNow = null; if (!this.hub.closed) { this.hub.layer(null); this.hub.draw(); } }
}
