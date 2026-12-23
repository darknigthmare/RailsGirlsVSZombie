// Lecteur de musique : enchaîne les mesures de compose.js, ouvre et ferme les cinq couches, change de morceau à la barre de mesure.
import { TRACKS, trackFor } from './tracks.js';
import { bar, barTime, keyOf, rateOf, keysOf, arrangement, PHRASE } from './compose.js';

const MIX = [0.62, 0.95, 0.9, 0.62, 0.95];
// Morceaux calmes : les couches respirent par phrase de huit mesures.
const CALM = [[1, 1, 0, 1, 0], [1, 1, 1, 1, 0], [1, 1, 1, 1, 1], [1, 0, 0, 1, 1]];
export const layersFor = n => MIX.map((_, i) => (i < n ? 1 : 0));

export class Player {
  constructor(mixer, bank) { this.m = mixer; this.bank = bank; this.c = mixer.c; this.deck = null; this.old = []; this.want = null; this.pressure = 1; this.held = 1; this.quiet = 0; this.ending = false; }
  // Prépare un morceau : ses prises passent dans la file de cuisson.
  load(id, first = false) { const tr = TRACKS[id]; if (!tr) return []; const keys = tr.keys ??= keysOf(tr, PHRASE, { ending: true }); for (const k of first ? [...keys].reverse() : keys) if (!this.bank.has(k)) this.bank.want(k, { first }); return keys; }
  ready(id, all) { const keys = this.load(id, all), missing = keys.filter(k => !this.bank.has(k)).length; return all ? !missing : missing <= keys.length * 0.35; }
  set(id) { id = id && trackFor(id); if (id === this.want) return; this.want = id; if (id) this.load(id); }
  open(id, at, form = null) {
    const c = this.c, out = c.createGain(), pump = c.createGain(), layers = MIX.map((v, i) => { const g = c.createGain(); g.gain.value = 0; g.connect(i === 1 || i === 3 ? pump : out); return g; }); pump.connect(out); out.connect(this.m.bus.music);
    return this.deck = { tr: TRACKS[id], out, pump, layers, bar: 0, at, start: at, queue: [], form, on: MIX.map(() => -1) };
  }
  close(d, fade = 0.5) { if (!d) return; const t = this.c.currentTime; d.out.gain.cancelScheduledValues(t); d.out.gain.setTargetAtTime(0, Math.max(t, d.until ?? t), fade / 3); d.dead = Math.max(t, d.until ?? t) + fade + 5; this.old.push(d); if (this.deck === d) this.deck = null; }
  sweep(all) { const t = this.c.currentTime; this.old = this.old.filter(d => { if (!all && t < d.dead) return true; for (const n of [...d.layers, d.pump, d.out]) n.disconnect(); return false; }); }
  // Couches de la mesure à venir. La pression monte tout de suite et ne redescend qu'après quatre mesures calmes.
  layersAt(d) { if (d.form) return d.form[d.bar]; const k = d.tr.kind; if (k === 'menu' || k === 'elysium' || k === 'rythme') return CALM[Math.floor(d.bar / 8) % 4]; const p = Math.max(1, Math.min(5, this.pressure)); if (p >= this.held) { this.held = p; this.quiet = 0; } else if (++this.quiet >= 4) { this.held--; this.quiet = 2; } return layersFor(this.held); }
  tick(ahead = 0.28) {
    const c = this.c, now = c.currentTime; if (this.old.length) this.sweep(); let d = this.deck;
    if (!d) { if (this.want && !this.rhythm && this.ready(this.want)) d = this.open(this.want, now + 0.06); else return; }
    for (let guard = 0; guard < 8; guard++) {
      if (d.at < now - 0.25 && !d.form) { d.at = now + 0.05; d.queue = []; }
      while (d.queue.length && d.queue[0].when < now + ahead) this.note(d, d.queue.shift());
      if (d.queue.length || d.at > now + ahead) break;
      // Barre de mesure : le seul endroit où l'on change de morceau ou de couches.
      if (d.form && d.bar >= d.form.length) { d.until = d.at; this.close(d, 1.2); this.rhythm = null; return; }
      if (!d.form && this.want !== d.tr.id) { if (!this.want) { d.until = d.at; this.close(d, 1.5); return; } if (this.ready(this.want)) { d.until = d.at; this.close(d, 0.45); d = this.open(this.want, d.at); } }
      const on = this.layersAt(d), length = barTime(d.tr); on.forEach((v, i) => { if (v !== d.on[i]) { d.layers[i].gain.setTargetAtTime(v * MIX[i], d.at, v ? 0.02 : 0.22); d.on[i] = v; } });
      d.queue = bar(d.tr, d.bar % PHRASE, { ending: this.ending, ...(d.form ? { quote: false } : {}) }).filter(n => on[n.layer]).map(n => ({ ...n, when: d.at + n.at })); d.bar++; d.at += length;
    }
  }
  note(d, n) {
    const buffer = this.bank.get(keyOf(n)); if (!buffer) { this.bank.want(keyOf(n)); return; } const when = Math.max(this.c.currentTime, n.when), low = !this.m.quality; if (low && ((n.piece === 'h' && n.v < 0.8) || (n.layer === 3 && n.v < 0.4 && n.v !== 0.34 * 1))) return;
    this.m.start(buffer, { bus: 'music', out: d.layers[n.layer], at: when, gain: n.v, rate: rateOf(n), long: n.kit ? undefined : n.long, release: n.layer === 3 || n.layer === 4 ? 0.12 : 0.03, prio: n.layer === 2 && n.piece !== 'h' ? 5 : 4, key: keyOf(n) });
    if (n.piece === 'k') { const g = d.pump.gain; g.setTargetAtTime(0.55, when, 0.008); g.setTargetAtTime(1, when + 0.05, 0.08); }
  }
  // Mini-jeu : le morceau entier, avec son arrangement. Attend que tout soit cuit pour partir juste.
  async play(id, delay = 0.6) {
    const tr = TRACKS[trackFor(id)]; if (!tr) return null; const ticket = this.rhythm = { id: tr.id }; this.close(this.deck, 0.4);
    while (this.rhythm === ticket && !this.ready(tr.id, true)) { this.bank.idle(12); await new Promise(r => setTimeout(r, 25)); } if (this.rhythm !== ticket) return null;
    ticket.deck = this.open(tr.id, this.c.currentTime + delay, arrangement(tr)); ticket.start = ticket.deck.start; return ticket;
  }
  stop() { if (this.rhythm?.deck && this.rhythm.deck === this.deck) this.close(this.deck, 0.3); this.rhythm = null; }
  time() { return this.rhythm?.start === undefined ? -1 : this.c.currentTime - this.rhythm.start - (this.c.outputLatency || this.c.baseLatency || 0); }
  beat() { const d = this.deck; if (!d) return null; const b = Math.max(0, (this.c.currentTime - d.start) * d.tr.bpm / 60); return { id: d.tr.id, bpm: d.tr.bpm, beat: b, phase: b % 1 }; }
}
