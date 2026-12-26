// Lecteur de musique : enchaîne les mesures de compose.js, ouvre et ferme les cinq couches et les quatre parties du combo, change de morceau à la barre de mesure.
import { trackOf, trackFor } from './tracks.js';
import { bar, barTime, keyOf, rateOf, keysOf, arrangement, comboBar, comboKeys, PHRASE } from './compose.js';

const MIX = [0.62, 0.95, 0.9, 0.62, 0.95];
// Morceaux calmes : les couches respirent par phrase de huit mesures.
const CALM = [[1, 1, 0, 1, 0], [1, 1, 1, 1, 0], [1, 1, 1, 1, 1], [1, 0, 0, 1, 1]];
// Niveau de chaque partie du combo : réglé à la mesure, pour qu'un palier monte d'au moins 3 dB dans une bande du spectre même quand les cinq couches jouent.
export const COMBO_MIX = [2.6, 1.5, 1.25, 2.1];
const FIGHT = new Set(['carte', 'boss']);
export const layersFor = n => MIX.map((_, i) => (i < n ? 1 : 0));

export class Player {
  constructor(mixer, bank) { this.m = mixer; this.bank = bank; this.c = mixer.c; this.deck = null; this.old = []; this.want = null; this.pressure = 1; this.held = 1; this.quiet = 0; this.ending = false; this.stage = 0; this.tier = 0; this.sync = null; this.hero = null; }
  // Prépare un morceau : ses prises passent dans la file de cuisson.
  load(id, first = false) { const tr = trackOf(id); if (!tr) return []; const keys = tr.keys ??= keysOf(tr, PHRASE, { ending: true }); this.guest(tr); for (const k of first ? [...keys].reverse() : keys) if (!this.bank.has(k)) this.bank.want(k, { first }); this.crowd(tr); return keys; }
  // Les prises du motif de l'héroïne : elles arrivent après celles du morceau, sans retarder son départ.
  guest(tr) { if (!this.hero || tr.kind === 'fin' || tr.kind === 'rythme') return; for (const k of (tr.lent ??= {})[this.hero] ??= keysOf(tr, PHRASE, { hero: this.hero })) if (!this.bank.has(k)) this.bank.want(k); }
  // Les parties du combo passent après le motif : dix éliminations laissent le temps de les cuire.
  crowd(tr) { if (FIGHT.has(tr?.kind)) for (const k of tr.spree ??= comboKeys(tr)) if (!this.bank.has(k)) this.bank.want(k); }
  star(hero) { if (hero === this.hero) return; this.hero = hero; if (this.want) this.guest(trackOf(this.want)); }
  ready(id, all) { const keys = this.load(id), missing = keys.filter(k => !this.bank.has(k)).length; return all ? !missing : missing <= keys.length * 0.35; }
  set(id) { id = id && trackFor(id); if (id === this.want) return; this.want = id; if (id) this.load(id, true); }
  open(id, at, form = null) {
    const c = this.c, out = c.createGain(), pump = c.createGain(), layers = MIX.map((v, i) => { const g = c.createGain(); g.gain.value = 0; g.connect(i === 1 || i === 3 ? pump : out); return g; }), spree = FIGHT.has(trackOf(id)?.kind) && !form ? COMBO_MIX.map((_, i) => { const g = c.createGain(); g.gain.value = 0; g.connect(i === 2 ? pump : out); return g; }) : []; pump.connect(out); out.connect(this.m.bus.music);
    return this.deck = { tr: trackOf(id), out, pump, layers, spree, tier: 0, bar: 0, at, start: at, queue: [], form, lift: 1, marks: [], beats: 0, on: MIX.map(() => -1) };
  }
  close(d, fade = 0.5) { if (!d) return; const t = this.c.currentTime; d.out.gain.cancelScheduledValues(t); d.out.gain.setTargetAtTime(0, Math.max(t, d.until ?? t), fade / 3); d.dead = Math.max(t, d.until ?? t) + fade + 5; this.old.push(d); if (this.deck === d) this.deck = null; }
  sweep(all) { const t = this.c.currentTime; this.old = this.old.filter(d => { if (!all && t < d.dead) return true; for (const n of [...d.layers, ...d.spree, d.pump, d.out]) n.disconnect(); return false; }); }
  // Couches de la mesure à venir. La pression monte tout de suite et ne redescend qu'après quatre mesures calmes.
  layersAt(d) { if (d.form) return d.form[d.bar]; const k = d.tr.kind; if (k === 'menu' || k === 'elysium' || k === 'rythme' || k === 'fin' || k === 'fete') return CALM[Math.floor(d.bar / 8) % 4]; const p = Math.max(1, Math.min(5, this.pressure)); if (p >= this.held) { this.held = p; this.quiet = 0; } else if (++this.quiet >= 4) { this.held--; this.quiet = 2; } return layersFor(this.held); }
  // Combo : un palier s'ouvre au temps suivant, avec une cymbale ; quand le combo tombe, les parties se retirent une par temps, la dernière arrivée d'abord.
  climb(d, when) {
    const want = Math.max(0, Math.min(4, this.tier)); if (want === d.tier) return; const set = (i, v, k) => d.spree[i].gain.setTargetAtTime(v, Math.max(this.c.currentTime, when), k);
    if (want < d.tier) { set(--d.tier, 0, 0.12); return; } while (d.tier < want) set(d.tier, COMBO_MIX[d.tier++], 0.008); this.note(d, { kit: d.tr.kit, piece: 'c', v: 0.45, layer: 4 + d.tier, tier: d.tier, when });
  }
  // Vitesse d'une mesure. Une règle au tempo (sync : { bpm, phase, at }) prend la main : le morceau joue à ce tempo ou à son octave la plus proche, et rattrape la phase de 3 % par mesure au plus. Sinon, chaque phase de boss presse de 3 %.
  pace(d) {
    const plain = barTime(d.tr); if (d.form) return { k: 1, shift: 0 }; const s = this.sync; if (!s) return { k: 1 + 0.03 * this.stage, shift: 0 }; let r = s.bpm / d.tr.bpm; while (r > 1.415) r /= 2; while (r < 0.7075) r *= 2;
    const beat = 60 / s.bpm, off = ((d.at - s.at) / beat + s.phase) % 1, late = off > 0.5 ? off - 1 : off, most = plain / r * 0.03; return { k: r, shift: Math.max(-most, Math.min(most, -late * beat)) };
  }
  tick(ahead = 0.28) {
    const c = this.c, now = c.currentTime; if (this.old.length) this.sweep(); let d = this.deck;
    if (!d) { if (this.want && !this.rhythm && this.ready(this.want)) d = this.open(this.want, now + 0.06); else return; }
    for (let guard = 0; guard < 8; guard++) {
      if (d.at < now - 0.25 && !d.form) { d.at = now + 0.05; d.queue = []; }
      while (d.queue.length && d.queue[0].when < now + ahead) { const n = d.queue.shift(); if (n.beat) this.climb(d, n.when); else if (!n.tier || n.tier <= d.tier) this.note(d, n); }
      if (d.queue.length || d.at > now + ahead) break;
      // Barre de mesure : le seul endroit où l'on change de morceau ou de couches.
      if (d.form && d.bar >= d.form.length) { d.until = d.at; this.close(d, 1.2); this.rhythm = null; return; }
      if (!d.form && this.want !== d.tr.id) { if (!this.want) { d.until = d.at; this.close(d, 1.5); return; } if (this.ready(this.want)) { d.until = d.at; this.close(d, 0.45); d = this.open(this.want, d.at); } }
      const on = this.layersAt(d), { k, shift } = this.pace(d), plain = barTime(d.tr), length = plain / k + shift, slow = length / plain; d.lift = d.form ? 1 : 2 ** (this.stage / 12); d.marks.push({ at: d.at, beats: d.beats, bpm: d.tr.bpm / slow }); if (d.marks.length > 3) d.marks.shift(); d.beats += d.tr.steps / 4; on.forEach((v, i) => { if (v !== d.on[i]) { d.layers[i].gain.setTargetAtTime(v * MIX[i], d.at, v ? 0.02 : 0.22); d.on[i] = v; } });
      const spree = d.spree.length ? comboBar(d.tr, d.bar % PHRASE) : [], beats = d.spree.length ? Array.from({ length: Math.ceil(d.tr.steps / 4) }, (_, i) => ({ beat: true, at: i * 60 / d.tr.bpm })) : [];
      d.queue = [...beats, ...bar(d.tr, d.bar % PHRASE, { ending: this.ending, ...(d.form ? { quote: false } : { hero: this.hero }) }).filter(n => on[n.layer]), ...spree].sort((a, b) => a.at - b.at).map(n => ({ ...n, long: n.long && n.long * slow, when: d.at + n.at * slow })); d.bar++; d.at += length;
    }
  }
  note(d, n) {
    const buffer = this.bank.get(keyOf(n)); if (!buffer) { this.bank.want(keyOf(n)); return; } const when = Math.max(this.c.currentTime, n.when), low = !this.m.quality; if (low && n.piece === 'h' && n.v < 0.8) return;
    this.m.start(buffer, { bus: 'music', out: n.tier ? d.spree[n.tier - 1] : d.layers[n.layer], at: when, gain: n.v, rate: n.kit ? 1 : rateOf(n) * d.lift, long: n.kit ? undefined : n.long, release: n.layer >= 3 && !n.kit ? 0.12 : 0.03, prio: n.tier || (n.layer === 2 && n.piece !== 'h') ? 5 : 4, key: keyOf(n) });
    if (n.piece === 'k') { const g = d.pump.gain; g.setTargetAtTime(0.55, when, 0.008); g.setTargetAtTime(1, when + 0.05, 0.08); }
  }
  // Mini-jeu : le morceau entier, avec son arrangement. Attend que tout soit cuit pour partir juste.
  async play(id, delay = 0.6) {
    const tr = trackOf(trackFor(id)); if (!tr) return null; const ticket = this.rhythm = { id: tr.id }; this.close(this.deck, 0.4);
    while (this.rhythm === ticket && !this.ready(tr.id, true)) { this.bank.idle(12); await new Promise(r => setTimeout(r, 25)); } if (this.rhythm !== ticket) return null;
    ticket.deck = this.open(tr.id, this.c.currentTime + delay, arrangement(tr)); ticket.start = ticket.deck.start; return ticket;
  }
  stop() { if (this.rhythm?.deck && this.rhythm.deck === this.deck) this.close(this.deck, 0.3); this.rhythm = null; }
  time() { return this.rhythm?.start === undefined ? -1 : this.c.currentTime - this.rhythm.start - (this.c.outputLatency || this.c.baseLatency || 0); }
  beat() { const d = this.deck; if (!d) return null; const now = this.c.currentTime, m = d.marks.findLast(o => o.at <= now) ?? { at: d.start, beats: 0, bpm: d.tr.bpm }, b = m.beats + Math.max(0, (now - m.at) * m.bpm / 60); return { id: d.tr.id, bpm: m.bpm, beat: b, phase: b % 1 }; }
}
