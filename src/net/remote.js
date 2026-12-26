// Relie une séance à distance au jeu affiché : pendant la partie, quelques méthodes de l'application passent par la séance, puis reprennent leur forme d'origine. Aucune règle ici.
import { Session, running } from './session.js';
import { Rtc } from './rtc.js';
import { Overlay } from '../ui/mate.js';
import { cleanGear } from './config.js';
import { t } from '../ui/text.js';
import { lookOf } from '../ui/look.js';

const RUN = 'dead-siege-run', EDGES = ['reload', 'skill', 'ultimate', 'defend', 'super', 'duo', 'swap', 'dash', 'climb'], SWAPPED = ['advance', 'act', 'next', 'judge', 'pause', 'store', 'start', 'home', 'finish', 'watch'];
export const gearOf = o => cleanGear({ hero: o.hero, weapon: o.weapon, evolution: o.evolution, platform: o.platform, armor: o.armor, support: o.support, secondaries: o.secondaries, copy: o.copy, wear: o.wear });
export class Remote {
  // status(nom, détail) prévient l'écran d'invitation. resume : partie locale à deux, déjà commencée, sur laquelle inviter.
  constructor(app, { host, status = () => {}, helper = null, resume = null }) {
    Object.assign(this, { app, host, status, helper, input: null, note: '', said: 0, last: performance.now() }); const o = app.options;
    this.session = new Session({ host, gear: gearOf({ ...o, wear: lookOf(app, o.hero) }), config: { seed: 1 + Math.floor(Math.random() * 0xfffffffe), crisis: o.crisis, map: o.map, superweapon: o.superweapon }, sample: () => this.sample(), on: { start: (g, s) => this.begin(g, s), state: (k, d) => this.changed(k, d), act: (...a) => this.acted(...a), day: k => this.day(k), say: (s, n) => this.heard(s, n), pause: (s, on) => this.held(on), progress: v => this.status('replay', v), refused: w => this.status('refused', w) } });
    if (resume) this.session.take(resume.game, resume.journal); this.timer = setInterval(() => this.keep(), 100);
  }
  link() { this.rtc?.close(); this.rtc = new Rtc(this.helper); const r = this.rtc; r.ready.then(() => { if (this.rtc === r) { this.session.attach(r); this.status('open'); } }); r.onlink = s => { if (this.rtc === r && s === 'failed') this.status('failed'); }; return r; }
  invite() { return this.link().invite(); } answer(code) { return this.rtc.answer(code); } join(code) { return this.link().join(code); }
  // Une page cachée ne dessine plus : la séance continue de répondre, sinon l'autre attendrait pour rien.
  keep() { const n = performance.now(); if (n - this.last > 180) { const dt = Math.min(0.25, (n - this.last) / 1000); this.last = n; this.input = null; this.session.pump(dt); } }

  // --- Prise en main de l'application --------------------------------------------------------
  hook() {
    if (this.old) return; const a = this.app; a.local?.close(); a.local = null; this.old = Object.fromEntries(SWAPPED.map(k => [k, a[k]])); a.remote = this; this.overlay = new Overlay({ say: n => { if (performance.now() - this.said > 700) { this.said = performance.now(); this.session.act('$say', n); } } });
    Object.assign(a, { advance: dt => this.advance(dt), act: (n, ...v) => this.session.act(n, ...v), next: () => { a.sound.start({ quality: a.quality }); const me = this.session.ready[this.session.seat]; this.session.act(me === 'day' ? '$wait' : '$ready'); }, judge: () => this.session.act(this.session.ready[this.session.seat] === 'judge' ? '$wait' : '$judge'),
      pause: (on = !a.paused) => { if (on && this.session.stalled > 1.5) return void this.cut(); if (a.mode === 'fight' && on !== this.session.paused) this.session.act(on ? '$pause' : '$resume'); }, store: () => { if (this.host) this.old.store.call(a); }, watch: g => this.old.watch.call(a, g.source ?? g),
      start: (...v) => { if (!this.over) { a.ui.toast(t('coop.norestart')); return; } if (this.host) this.again(); else a.ui.toast(t('coop.hostagain')); }, home: () => { this.leave(); a.home(); },
      // La fin d'une partie efface la partie en cours : celle de l'invitée, commencée seule, n'a rien à voir avec celle-ci.
      finish: () => { let kept = null; if (!this.host) try { kept = localStorage.getItem(RUN); } catch { /* stockage indisponible */ } const r = this.old.finish.call(a); if (kept) try { localStorage.setItem(RUN, kept); } catch { /* stockage indisponible */ } a.savedRun = undefined; return r; } });
  }
  unhook() { if (!this.old) return; const a = this.app; for (const k of SWAPPED) { if (Object.getPrototypeOf(a)[k] === this.old[k]) delete a[k]; else a[k] = this.old[k]; } this.old = null; a.remote = null; this.overlay.close(); this.overlay = null; }
  leave() { clearInterval(this.timer); this.session.close(); this.rtc = null; this.unhook(); if (this.app.coop === this) this.app.coop = null; }
  // L'autre ne répond plus : aucun pas ne passe, donc aucune pause non plus. On propose de couper.
  async cut() { if (this.app.ui.modal) return; if (await this.app.ui.ask({ title: t('coop.cut'), text: t('coop.cut.x'), yes: t('coop.cut.yes'), no: t('coop.keep') }) && this.session.stalled > 0) this.session.drop(); }
  // L'autre ne revient pas : la partie de l'hôtesse continue ici, l'IA prend la deuxième tourelle.
  alone() { const { game, journal } = this.session, a = this.app; if (!this.host || !game) return false; this.leave(); a.game = game; game.viewer = 0; a.journal = journal; a.paused = a.mode === 'fight'; if (a.mode === 'fight') a.ui.pause(); else a.ui.shop(); a.store(); return true; }
  again() { const s = this.session; s.renew({ ...s.journal.config, seed: 1 + Math.floor(Math.random() * 0xfffffffe) }); }
  get over() { return ['victory', 'defeat'].includes(this.session.game?.phase); }

  async begin(view, s) {
    const a = this.app, fresh = !this.old || this.map !== view.map.id || a.game?.view !== view.view || this.over || view.phase === 'construction' && a.mode !== 'shop', config = { ...s.journal.config, ...(this.host ? {} : view.config) }; this.hook(); this.map = view.map.id; a.journal = this.host ? s.journal : null; this.input = null; this.status('play');
    if (fresh) { this.loading = true; a.gains = null; try { await a.launch(config, view); } finally { this.loading = false; } if (s.view !== view) return; } else { a.watch(view); a.game = view; a.horde.clear(); a.arm(view); }
    if (running(view)) { if (fresh) { for (const f of view.foes) a.horde.spawn(f); } if (a.mode !== 'fight') { a.ui.close(); a.setMode('fight'); a.controls.clear(); } this.held(s.paused); } else if (a.mode === 'fight') { a.later = null; a.setMode('shop'); a.ui.shop(); } else if (!fresh) a.ui.go(a.ui.now?.id === 'coop' ? 'shop' : a.ui.now?.id ?? 'shop', {}, { reset: true }); this.status('play');
  }

  // --- Boucle : même travail que App.advance, mais les pas viennent de la séance ------------------
  sample() { const i = this.input, a = this.app; if (!i || a.mode !== 'fight' || a.paused) return {}; const out = { ...i, ...a.pending }; a.pending = {}; for (const k of EDGES) i[k] = false; return out; }
  advance(real) {
    const a = this.app, s = this.session, g = a.game; this.last = performance.now(); a.dt = real; if (a.later && (a.later.t -= real) <= 0) { const run = a.later.run; a.later = null; run(); }
    if (a.mode === 'fight' && !a.paused && !this.loading) { this.input = a.input(); a.firingNow = !!this.input.fire && g.gun.ammo > 0 && !g.gun.locked && g.gun.reload <= 0 && ['combat', 'boss'].includes(g.phase); } else { this.input = null; a.firingNow = false; }
    a.stop = 0; s.pump(real); if (!this.old) return; if (a.game === s.view) a.consume(); if (!a.paused) a.time += real; this.panel();
  }
  panel() {
    const s = this.session, g = s.game, other = s.host ? g?.second : g?.lead, wait = s.stalled > 0.4 ? t('coop.waiting') : s.state === 'sync' ? t('coop.sync') : '', ready = g && !running(g) && !this.over ? s.ready : [null, null], me = ready[s.seat], them = ready[1 - s.seat], note = wait || (me && !them ? t('coop.ready.me') : them && !me ? t(them === 'judge' ? 'coop.judge.them' : 'coop.ready.them', { name: other?.hero }) : me && them ? t('coop.ready.split') : '');
    this.overlay.update(other, { link: s.rtt === null ? '' : t('coop.link', { ms: Math.round(s.rtt), n: s.lock?.delay ?? '–' }), note, visible: ['fight', 'shop'].includes(this.app.mode) && this.app.ui.now?.id !== 'coop' });
  }

  // --- Ce que la séance annonce ------------------------------------------------------------------
  day() { const a = this.app; a.later = null; a.ui.close(); a.setMode('fight'); a.controls.clear(); a.store(); }
  held(on) { const a = this.app; if (a.mode !== 'fight') return; a.paused = on; a.controls.clear(); a.pending = {}; if (on) { a.ui.pause(); a.renderer.domElement.style.cursor = ''; a.store(); } else { a.ui.close(); a.renderer.domElement.style.cursor = 'none'; } }
  acted(seat, name, args, ok) {
    const a = this.app, mine = seat === this.session.seat; if (a.mode === 'fight') return; const id = a.ui.now?.id; if (name[0] !== '$') { if (ok === false || ok === null) { if (mine) a.ui.toast(t('coop.late'), 'bad'); } else { if (!mine) a.sound.play(name === 'takeCard' ? 'card' : 'build'); a.store(); } }
    // La carte gratuite est à l'équipe : prise par l'une, elle mène les deux à la boutique.
    if (id === 'card' && a.game.cardTaken) return a.ui.go('shop', {}, { reset: true }); if (['shop', 'card', 'report'].includes(id) && !a.ui.modal) a.ui.draw();
  }
  heard(seat, n) { const a = this.app, g = this.session.game, who = seat === this.session.seat ? a.game.hero : seat ? g.second.hero : g.hero; if (a.mode === 'fight') a.ui.subtitle({ who, text: t('coop.say.' + n), seconds: 2.6 }); else a.ui.toast(`${who} : ${t('coop.say.' + n)}`); a.sound.play('ui'); }
  changed(k, d) {
    this.status(k, d); const a = this.app; if (!this.old || this.over) return; if (k === 'lost' || k === 'left' || k === 'refused') { if (a.mode === 'fight') { a.paused = true; a.controls.clear(); a.renderer.domElement.style.cursor = ''; } if (this.host) a.store(); a.ui.go('coop', { lost: k, why: d }, { reset: true }); }
  }
}
