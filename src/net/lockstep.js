// Pas verrouillé : un pas ne se joue que lorsque les commandes des deux joueuses sont là. Le délai (en pas) cache la latence : une commande lue maintenant sert dans « delay » pas.
// Les paquets peuvent se perdre, doubler ou arriver en désordre : chacun recopie tout ce que l'autre n'a pas encore confirmé.
import { bytesOf, writePacket, readPacket, MAX_ACTS, MAX_FRAMES, WINDOW } from './frames.js';

export const DELAY = { min: 1, max: 20, start: 4 };
export class Lockstep {
  constructor({ epoch = 1, delay = DELAY.start, apply }) { Object.assign(this, { epoch, apply, tick: 0, made: 0, acked: 0, mine: new Map(), theirs: new Map(), acts: [], newest: 0, stalls: 0 }); this.delay = delay; }
  set delay(v) { this.d = Math.max(DELAY.min, Math.min(DELAY.max, Math.round(v) || DELAY.start)); } get delay() { return this.d; }
  act(a) { if (this.acts.length < 64) this.acts.push(a); }
  // Joue un pas si possible. sample() rend les commandes du moment ; elle n'est appelée que pour une trame qui part vraiment.
  step(sample) {
    while (this.made <= this.tick + this.d) { const early = this.made < this.d && this.tick === 0; this.mine.set(this.made++, { bytes: bytesOf(early ? {} : sample()), acts: early ? [] : this.acts.splice(0, MAX_ACTS) }); }
    const a = this.mine.get(this.tick), b = this.theirs.get(this.tick); if (!b) { this.stalls++; return false; } this.theirs.delete(this.tick); const t = this.tick++; this.clean(); this.apply(t, a, b); return true;
  }
  clean() { for (const k of this.mine.keys()) { if (k >= this.acked || k >= this.tick) break; this.mine.delete(k); } }
  // Avance de l'autre, en pas déjà reçus : sert à rattraper un retard.
  get buffered() { return this.newest - this.tick; }
  packet() { const frames = []; for (let k = this.acked; k < this.made && frames.length < MAX_FRAMES; k++) frames.push(this.mine.get(k)); let ack = this.tick; while (this.theirs.has(ack)) ack++; return writePacket({ epoch: this.epoch, ack, first: this.acked, frames }); }
  // Rend false si le message est refusé.
  receive(data) {
    const p = data?.frames ? data : readPacket(data); if (!p) return false; if (p.epoch !== this.epoch) return true; if (p.ack > this.made) return false; if (p.ack > this.acked) { this.acked = p.ack; this.clean(); }
    p.frames.forEach((f, i) => { const k = p.first + i; if (k >= this.tick && k < this.tick + WINDOW && !this.theirs.has(k)) { this.theirs.set(k, f); if (k + 1 > this.newest) this.newest = k + 1; } }); return true;
  }
}
