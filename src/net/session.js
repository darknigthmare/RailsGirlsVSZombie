// Séance à deux à distance. Les deux pages font tourner la même partie et n'échangent que des commandes ; ce fichier ne connaît ni l'écran ni WebRTC.
// link : { send(octets) sans garantie, tell(objet) sûr et ordonné, close(), onpacket, ontell, onclose }. L'hôtesse pilote la première place (seat 0), l'invitée la deuxième (seat 1).
// Même chemin pour débuter, se resynchroniser et se retrouver après une coupure : l'hôtesse envoie son journal, l'invitée le rejoue, les deux empreintes sont comparées, puis le compteur repart à zéro.
import { Siege, STEP } from '../sim/siege.js';
import { seatView } from '../sim/modes/seats.js';
import { Journal, replay } from '../ui/journal.js';
import { COMMANDS, perform } from '../ui/commands.js';
import { Lockstep, DELAY } from './lockstep.js';
import { inputOf } from './frames.js';
import { digest } from './digest.js';
import { cleanConfig, cleanGear, cleanJournal } from './config.js';
import { EXACT, mathPrint } from './exact.js';
import { RULE } from '../sim/bosses/coop.js';
import { rulesPrint } from './version.js';
import { cleanLook } from './look.js';

// Le dernier message doit partir avant la fermeture.
const shut = l => { if (l) { l.onclose = null; setTimeout(() => l.close(), 300); } };
export const HASH_EVERY = 120, PART = 12000, LOST = 30;
export const running = g => ['combat', 'boss', 'judgment'].includes(g.phase);
const unpack = (g, v) => (v?.$gen !== undefined ? g.gens.find(o => o.uid === v.$gen) : v), int = (v, a, b) => Number.isInteger(v) && v >= a && v <= b, hex = (v, n) => typeof v === 'string' && v.length <= n && /^[0-9a-f]+$/.test(v);
// Messages sûrs : forme exacte de chacun. Tout champ en trop ou hors bornes fait refuser le message.
const plain = v => !!v && typeof v === 'object' && !Array.isArray(v), epoch = v => int(v, 1, 65535);
const FORM = {
  hello: { rules: v => typeof v === 'string' && /^[\w.-]{1,60}$/.test(v), math: v => hex(v, 8), gear: plain }, refuse: { why: v => ['rules', 'full', 'bad'].includes(v) },
  setup: { epoch, parts: v => int(v, 1, 600), exact: v => typeof v === 'boolean', hash: v => hex(v, 16), paused: v => typeof v === 'boolean', ready: v => Array.isArray(v) && v.length === 2 && v.every(x => [null, 'day', 'judge'].includes(x)) },
  part: { epoch, i: v => int(v, 0, 599), text: v => typeof v === 'string' && v.length <= PART }, look: { epoch, look: plain }, synced: { epoch, hash: v => hex(v, 16) }, go: { epoch }, hash: { epoch, tick: v => int(v, 0, 1e8), h: v => hex(v, 16) }, resync: { epoch }, ping: { n: v => int(v, 0, 1e9) }, pong: { n: v => int(v, 0, 1e9) }, bye: {}
};
export const validTell = m => { if (!plain(m) || typeof m.t !== 'string' || !Object.hasOwn(FORM, m.t)) return false; const f = FORM[m.t], keys = Object.keys(m); return keys.length === Object.keys(f).length + 1 && Object.entries(f).every(([k, ok]) => Object.hasOwn(m, k) && ok(m[k])); };
const NATIVE = Object.fromEntries(Object.keys(EXACT).map(k => [k, Math[k]]));

export class Session {
  // on : { start(game, session), state(nom, détail), act(seat, nom, args, résultat), day(), end(), say(seat, n), pause(seat), refused(why) }
  constructor({ host, gear, config = {}, sample = () => ({}), look = () => null, now = () => performance.now(), on = {}, lost = LOST, wait = () => new Promise(r => setTimeout(r, 0)) }) {
    Object.assign(this, { host, seat: host ? 0 : 1, gear: cleanGear(gear), wish: config, sample, look, now, on, wait, lost, state: 'idle', epoch: 0, game: null, journal: null, lock: null, paused: false, ready: [null, null], acc: 0, stalled: 0, rtt: null, auto: true, bad: 0, resyncs: 0, theirs: null, sums: new Map(), other: new Map(), idle: 0 });
  }
  set(state, detail) { if (this.state === state) return; this.state = state; this.on.state?.(state, detail); }
  attach(link) {
    this.link?.close?.(); this.link = link; this.bad = 0; this.theirs = null; this.shown = 0; this.lock = null; this.pinged = null; this.set('hello'); link.onpacket = d => { if (this.link === link) this.packet(d); }; link.ontell = m => { if (this.link === link) this.tellIn(m); }; link.onclose = () => { if (this.link === link) this.drop(); };
    this.tell({ t: 'hello', rules: rulesPrint(), math: mathPrint(NATIVE), gear: this.gear });
  }
  tell(m) { try { this.link?.tell(m); } catch { this.drop(); } }
  drop() { if (this.state === 'over' || this.state === 'refused') return; const l = this.link; this.link = null; this.lock = null; l?.close?.(); this.set('lost'); }
  close() { this.tell({ t: 'bye' }); const l = this.link; this.link = null; this.lock = null; this.set('over'); shut(l); this.native(); }
  native() { if (this.exact) { Object.assign(Math, NATIVE); this.exact = false; } }
  // Un message refusé est ignoré ; trop de refus ferment la connexion.
  reject() { if (++this.bad > 40) this.drop(); }

  // --- Messages sûrs -------------------------------------------------------------------
  tellIn(m) { if (!validTell(m)) return this.reject(); this['in_' + m.t](m); }
  in_hello(m) {
    if (m.rules !== rulesPrint()) { if (this.host) this.tell({ t: 'refuse', why: 'rules' }); return this.refuse('rules'); } if (!this.host) return;
    if (!this.game) { const c = cleanConfig({ ...this.wish, ...this.gear, second: m.gear, duties: RULE }); this.exactFor(m.math); this.take(new Siege(structuredClone(c)), new Journal(c)); } else { this.exactFor(m.math); this.paused = running(this.game); } this.sync();
  }
  exactFor(math) { const need = math !== mathPrint(NATIVE); if (need && !this.exact) { Object.assign(Math, EXACT); this.exact = true; } }
  refuse(why) { this.set('refused', why); this.on.refused?.(why); shut(this.link); this.link = null; this.lock = null; this.native(); } in_refuse(m) { this.refuse(m.why); }
  in_bye() { const l = this.link; this.link = null; this.lock = null; l?.close?.(); this.set(this.game && !['victory', 'defeat'].includes(this.game.phase) ? 'left' : 'over'); }
  in_ping(m) { this.tell({ t: 'pong', n: m.n }); }
  in_pong(m) { if (this.pinged?.n !== m.n) return; const v = this.now() - this.pinged.at; this.pinged = null; this.rtt = this.rtt === null ? v : this.rtt * 0.7 + v * 0.3; if (this.auto && this.lock) { const want = Math.ceil(this.rtt / 2 / (STEP * 1000)) + 2; if (want > this.lock.delay || want < this.lock.delay - 1) this.lock.delay = want; } }
  // Reprend une partie déjà commencée (sauvegarde locale), pour inviter quelqu'un dessus.
  take(game, journal) { this.game = game; this.journal = journal; game.viewer = this.seat; this.paused = false; this.ready = [null, null]; this.view = this.host ? game : seatView(game); }

  // Nouvelle partie avec la même équipe, sans refaire les codes.
  renew(config) { if (!this.host || !this.link) return; const c = cleanConfig({ ...config, duties: RULE }); this.resyncs = 0; this.take(new Siege(structuredClone(c)), new Journal(c)); this.sync(); }

  // --- Synchronisation -------------------------------------------------------------------
  sync() {
    this.epoch = this.epoch % 65535 + 1; this.lock = null; this.set('sync'); const text = this.journal.text(this.game), n = Math.ceil(text.length / PART); this.sums.clear(); this.other.clear();
    this.tell({ t: 'setup', epoch: this.epoch, parts: n, exact: !!this.exact, hash: digest(this.game), paused: this.paused, ready: this.ready }); for (let i = 0; i < n; i++) this.tell({ t: 'part', epoch: this.epoch, i, text: text.slice(i * PART, (i + 1) * PART) });
  }
  in_setup(m) { if (this.host) return this.reject(); this.lock = null; this.epoch = m.epoch; this.pack = { ...m, got: [], n: 0 }; this.set('sync'); }
  async in_part(m) {
    const p = this.pack; if (this.host || !p || m.epoch !== p.epoch || m.i >= p.parts || p.got[m.i] !== undefined) return this.reject(); p.got[m.i] = m.text; if (++p.n < p.parts) return; const link = this.link, clean = cleanJournal(p.got.join('')); this.pack = null; if (!clean) return this.fail('bad');
    if (p.exact && !this.exact) { Object.assign(Math, EXACT); this.exact = true; }
    try { const { game, journal } = await replay(clean.text, c => new Siege(structuredClone(c)), STEP, v => { this.on.progress?.(v); return this.wait(); }, unpack, COMMANDS); if (this.link !== link || this.epoch !== p.epoch) return; if (digest(game) !== p.hash) return this.fail('rules'); this.take(game, journal); this.paused = p.paused; this.ready = [...p.ready]; this.tell({ t: 'synced', epoch: p.epoch, hash: digest(game) }); }
    catch (e) { console.warn('séance', e); this.fail('rules'); }
  }
  fail(why) { this.tell({ t: 'refuse', why }); this.refuse(why); }
  in_synced(m) { if (!this.host || m.epoch !== this.epoch || this.state !== 'sync') return; if (m.hash !== digest(this.game)) return this.fail('rules'); this.tell({ t: 'go', epoch: m.epoch }); this.go(); }
  in_go(m) { if (this.host || m.epoch !== this.epoch || this.state !== 'sync' || !this.game) return; this.go(); }
  go() { this.lock = new Lockstep({ epoch: this.epoch, delay: this.lag ?? (this.rtt === null ? DELAY.start : Math.ceil(this.rtt / 2 / (STEP * 1000)) + 2), apply: (tick, a, b) => this.play(tick, a, b) }); this.acc = 0; this.stalled = 0; this.set('play'); this.show(); this.on.start?.(this.view, this); }
  // Apparence de l'autre pilote : une image, jamais lue par la partie ni notée au journal. Une seule annonce par synchronisation ; une annonce fausse laisse l'héroïne d'origine.
  show() { const o = this.look(this.view.hero); if (o) this.tell({ t: 'look', epoch: this.epoch, look: o }); }
  in_look(m) { if (m.epoch !== this.epoch) return; const g = this.game, hero = g && (this.host ? g.second : g.lead ?? g)?.hero, look = this.shown !== m.epoch && hero ? cleanLook(m.look, hero) : null; if (!look) return this.reject(); this.shown = m.epoch; if (JSON.stringify(look) !== JSON.stringify(this.theirs)) this.theirs = look; }
  in_hash(m) { if (m.epoch !== this.epoch || !this.lock) return; const mine = this.sums.get(m.tick); if (mine === undefined) { if (this.other.size < 50) this.other.set(m.tick, m.h); return; } this.sums.delete(m.tick); if (mine !== m.h) this.apart(); }
  // Les deux états diffèrent : l'hôtesse renvoie son journal. L'invitée ne fait que le demander.
  apart() { this.resyncs++; this.lock = null; if (this.resyncs > 5) return this.fail('rules'); this.on.state?.('apart'); if (this.host) this.sync(); else { this.set('sync'); this.tell({ t: 'resync', epoch: this.epoch }); } }
  in_resync(m) { if (this.host && m.epoch === this.epoch && this.state === 'play') { this.resyncs++; this.sync(); } }

  // --- Jeu ----------------------------------------------------------------------------------
  packet(d) { if (this.lock && !this.lock.receive(d)) this.reject(); }
  act(name, ...args) { this.lock?.act([name, ...args.map(v => (v?.gen && v.uid !== undefined ? { $gen: v.uid } : v))]); return !!this.lock; }
  play(tick, mine, theirs) {
    const pair = this.host ? [mine, theirs] : [theirs, mine], g = this.game; pair.forEach((f, seat) => { for (const a of f.acts) this.order(seat, a); });
    if (running(g) && !this.paused) { const input = inputOf(pair[0].bytes); input.input2 = inputOf(pair[1].bytes); g.step(STEP, this.journal.step(input)); if (['victory', 'defeat'].includes(g.phase)) this.on.end?.(); }
    if ((tick + 1) % HASH_EVERY === 0) { const h = digest(g), o = this.other.get(tick); this.tell({ t: 'hash', epoch: this.epoch, tick, h }); this.other.delete(tick); if (o === undefined) this.sums.set(tick, h); else if (o !== h) this.apart(); if (this.sums.size > 40) this.sums.delete(this.sums.keys().next().value); }
  }
  order(seat, [name, ...args]) {
    const g = this.game, shop = ['construction', 'shop'].includes(g.phase); if (name === '$say') return this.on.say?.(seat, args[0]); if (name === '$pause' || name === '$resume') { const on = name === '$pause'; if (this.paused !== on && (!on || running(g))) { this.paused = on; this.on.pause?.(seat, on); } return; }
    if (name === '$wait') { this.ready[seat] = null; return this.on.act?.(seat, name, args, true); }
    if (name === '$ready' || name === '$judge') {
      if (!shop) return; const want = name === '$ready' ? 'day' : 'judge'; if (want === 'judge' && (g.phase !== 'shop' || !g.canLaunch)) return; this.ready[seat] = want; this.on.act?.(seat, name, args, true); if (this.ready[0] !== this.ready[1]) return; this.ready = [null, null]; const run = want === 'day' ? 'startDay' : 'launchJudgment'; if (g[run]() !== false) { this.journal.act(run); this.on.day?.(want); } return;
    }
    if (!shop && name !== 'setOrder') return; const list = args.map(v => unpack(g, v)); if (list.includes(undefined)) return this.on.act?.(seat, name, args, false);
    const ok = seat ? COMMANDS.second(g, name, ...list) : perform(g, name, list); if (ok !== false && ok !== null) this.journal.act(...(seat ? ['second'] : []), name, ...args); this.on.act?.(seat, name, args, ok);
  }
  // À appeler souvent, avec le temps réel écoulé. Rend le nombre de pas joués.
  pump(dt) {
    if (!this.link) return 0; const t = this.now(); if (this.state !== 'idle' && (!this.pinged || t - this.pinged.at > 3000) && t - (this.pingAt ?? -1e9) > 1000) { this.pingAt = t; this.pinged = { n: this.pings = ((this.pings ?? 0) + 1) % 1e9, at: t }; this.tell({ t: 'ping', n: this.pinged.n }); }
    const l = this.lock; if (!l) return 0; let n = 0; this.acc = Math.min(this.acc + dt, 0.25); if (l.buffered > l.delay + 4) this.acc += STEP;
    while (this.acc >= STEP && this.lock === l) { if (!l.step(this.sample)) { this.stalled += dt; this.acc = Math.min(this.acc, STEP); break; } this.acc -= STEP; this.stalled = 0; n++; }
    if (this.lock === l && ((this.idle += dt) >= 0.03 || n > 1)) { this.idle = 0; this.link?.send(l.packet()); } if (this.stalled > this.lost) this.drop(); return n;
  }
}
