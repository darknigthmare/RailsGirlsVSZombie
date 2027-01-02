// Deux séances face à face dans Node, reliées par un réseau simulé : latence, gigue, pertes, doublons, désordre. Horloge et hasard fixes.
import { Session } from '../src/net/session.js';
import { Robot } from '../tools/balance/robot.mjs';
export const chance = seed => () => { seed = Math.imul(seed ^ (seed >>> 15), 2246822519) + 0x6d2b79f5 | 0; return ((seed ^ (seed >>> 13)) >>> 0) / 4294967296; };
export class Wire {
  constructor({ latency = 40, jitter = 10, loss = 0, copies = 0, seed = 1 } = {}) { Object.assign(this, { latency, jitter, loss, copies, time: 0, queue: [], random: chance(seed), order: 0, sent: 0, bytes: 0, down: false }); }
  pair() { const a = {}, b = {}; for (const [x, y] of [[a, b], [b, a]]) { let last = 0; x.send = d => { this.sent++; this.bytes += d.length; for (let k = 0; k < 1 + (this.random() < this.copies ? 1 : 0); k++) if (!this.down && this.random() >= this.loss) this.push(this.latency + this.random() * this.jitter, () => y.onpacket?.(d.slice())); }; x.tell = m => { if (this.down) return; const s = JSON.stringify(m); last = Math.max(last, this.time + this.latency + this.random() * this.jitter); this.push(last - this.time, () => y.ontell?.(JSON.parse(s))); }; x.close = () => { x.closed = true; this.push(this.latency, () => { if (!y.closed) y.onclose?.(); }); }; } return [a, b]; }
  push(ms, run) { this.queue.push({ at: this.time + ms, n: this.order++, run }); }
  advance(ms) { const end = this.time + ms; for (;;) { this.queue.sort((a, b) => a.at - b.at || a.n - b.n); if (!this.queue.length || this.queue[0].at > end) break; const m = this.queue.shift(); this.time = Math.max(this.time, m.at); m.run(); } this.time = end; }
}
// Chaque joueuse est un robot, qui voit la partie par ses propres yeux.
export function player(host, wire, more = {}) {
  const log = []; let robot = null; const s = new Session({ host, now: () => wire.time, gear: host ? { hero: 'Ashley', weapon: 'W001' } : { hero: 'Raven', weapon: 'W009' }, wait: () => Promise.resolve(), lost: 8, sample: () => robot?.input() ?? {}, on: { start: v => { robot = new Robot(v); log.push('start'); }, state: (k, d) => log.push(d ? `${k}:${d}` : k), say: (seat, n) => log.push(`say:${seat}:${n}`), act: (seat, name, a, ok) => log.push(`${seat}:${name}:${!!ok}`), day: k => log.push('day:' + k), end: () => log.push('end') }, ...more }); s.log = log; return s;
}
export const breathe = () => new Promise(r => setImmediate(r));
// Fait tourner les deux séances. frame(side) : durée d'image en ms, pour deux machines de vitesses différentes.
export async function run(wire, list, seconds, { frame = [16.7, 16.7], each } = {}) { const next = list.map(() => wire.time), end = wire.time + seconds * 1000; let n = 0; while (wire.time < end) { wire.advance(2); for (const [i, s] of list.entries()) if (wire.time >= next[i]) { s.pump(frame[i] / 1000); next[i] += frame[i]; } if (++n % 40 === 0) await breathe(); if (each?.(n) === true) break; } }
