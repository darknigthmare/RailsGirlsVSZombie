// Compression sans perte d'une tranche de journal : chaque commande est prédite d'après la précédente de la même joueuse, et seul l'écart est codé (codeur arithmétique binaire adaptatif).
// Une tranche se lit seule. Même entrée, même sortie, au bit près : la reprise dépend de cette exactitude. Aucune réserve de mémoire n'est faite d'après un nombre reçu sans borne.
const TOP = 0x1000000, ONE = 2048, MOVE = 5, TWO = 1 << 15, MAX = 16384;
const model = n => new Uint16Array(n).fill(ONE / 2);
class Writer {
  constructor() { this.low = 0; this.range = 0xffffffff; this.cache = 0; this.pend = 1; this.out = []; }
  shift() { if (this.low < 0xff000000 || this.low > 0xffffffff) { const up = this.low > 0xffffffff ? 1 : 0; do { this.out.push((this.cache + up) & 255); this.cache = 255; } while (--this.pend); this.cache = (this.low >>> 24) & 255; } this.pend++; this.low = (this.low & 0xffffff) * 256; }
  bit(m, i, b) { const cut = (this.range >>> 11) * m[i]; if (b) { this.low += cut; this.range = (this.range - cut) >>> 0; m[i] -= m[i] >>> MOVE; } else { this.range = cut >>> 0; m[i] += (ONE - m[i]) >>> MOVE; } while (this.range < TOP) { this.range = (this.range * 256) >>> 0; this.shift(); } return b; }
  raw(v, n) { while (n--) { this.range >>>= 1; if (v >>> n & 1) this.low += this.range; while (this.range < TOP) { this.range = (this.range * 256) >>> 0; this.shift(); } } }
  end() { for (let i = 0; i < 5; i++) this.shift(); return Uint8Array.from(this.out); }
}
class Reader {
  constructor(bytes) { this.b = bytes; this.at = 1; this.range = 0xffffffff; this.code = 0; for (let i = 0; i < 4; i++) this.code = (this.code * 256 + this.next()) >>> 0; }
  next() { if (this.at > this.b.length + 8) throw new Error('version'); return this.b[this.at++] ?? 0; }
  fill() { while (this.range < TOP) { this.range = (this.range * 256) >>> 0; this.code = (this.code * 256 + this.next()) >>> 0; } }
  bit(m, i) { const cut = (this.range >>> 11) * m[i]; let b = 0; if (this.code < cut) { this.range = cut >>> 0; m[i] += (ONE - m[i]) >>> MOVE; } else { this.code = (this.code - cut) >>> 0; this.range = (this.range - cut) >>> 0; m[i] -= m[i] >>> MOVE; b = 1; } this.fill(); return b; }
  raw(v, n) { let r = 0; while (n--) { this.range >>>= 1; const b = this.code >= this.range ? 1 : 0; if (b) this.code = (this.code - this.range) >>> 0; r = r * 2 + b; this.fill(); } return r; }
}
// Un écart signé : taille en bits (arbre), signe, deux bits de tête appris, le reste tel quel. Le contexte est la taille de l'écart précédent du même champ.
class Field {
  constructor() { this.tree = model(18 * 32); this.sign = model(18); this.high = model(18 * 4); this.last = 0; }
  size(io, n) { const base = this.last * 32; let k = 1; for (let i = 4; i >= 0; i--) k = k * 2 + io.bit(this.tree, base + k, n >> i & 1); return this.last = k - 32; }
  put(io, v) { const a = Math.abs(v), n = 32 - Math.clz32(a); this.size(io, n); if (!n) return; io.bit(this.sign, n, v < 0 ? 1 : 0); let k = 1, left = n - 1; for (let i = 0; i < 2 && left; i++) { left--; k = k * 2 + io.bit(this.high, n * 4 + k, a >> left & 1); } if (left) io.raw(a & ((1 << left) - 1), left); }
  get(io) { const n = this.size(io, 0); if (!n) return 0; if (n > 17) throw new Error('version'); const less = io.bit(this.sign, n); let a = 1, k = 1, left = n - 1; for (let i = 0; i < 2 && left; i++) { left--; const b = io.bit(this.high, n * 4 + k); k = k * 2 + b; a = a * 2 + b; } if (left) a = a * 2 ** left + io.raw(0, left); return less ? -a : a; }
}
// En lecture, la taille est demandée avec 0 : bit() du lecteur ignore la valeur proposée.
const clip = v => (v > 32767 ? 32767 : v < -32768 ? -32768 : v);
class Seat {
  constructor() { this.f = Array.from({ length: 9 }, () => new Field()); this.a = new Int32Array(9); this.b = new Int32Array(9); }
  // Point de vue : il glisse, on prolonge son mouvement. Direction : la dernière valeur ; sa profondeur se déduit des deux autres.
  guess(k, now) {
    const { a, b } = this; if (k < 2) return a[k]; if (k < 5) return clip(2 * a[k] - b[k]); if (k < 7) return a[k]; const rest = 32000 * 32000 - now[5] * now[5] - now[6] * now[6]; return now[5] || now[6] || a[7] ? (a[7] > 0 ? 1 : -1) * Math.round(Math.sqrt(Math.max(0, rest))) : 0;
  }
  keep(now) { this.b.set(this.a); this.a.set(now); }
}
const read = (v, at, now) => { now[0] = v.getUint16(at); now[1] = v.getInt8(at + 2); for (let i = 0; i < 6; i++) now[2 + i] = v.getInt16(at + 4 + i * 2); now[8] = v.getUint8(at + 3) - 1; };
const write = (v, at, now) => { v.setUint16(at, now[0]); v.setInt8(at + 2, now[1]); for (let i = 0; i < 6; i++) v.setInt16(at + 4 + i * 2, now[2 + i]); v.setUint8(at + 3, now[8] + 1); };
// Une commande à la fois, pour ne jamais peser sur une image : add(octets, début), puis end().
export class Packer {
  constructor() { this.io = new Writer(); this.seats = [new Seat(), new Seat()]; this.now = new Int32Array(9); this.who = this.n = 0; }
  add(v, at) { const { io, now } = this, s = this.seats[this.who]; read(v, at, now); for (let k = 0; k < 8; k++) s.f[k].put(io, now[k] - s.guess(k, now)); s.f[8].put(io, now[8]); s.keep(now); this.who = !this.who && now[0] & TWO ? 1 : 0; this.n++; }
  end() { const body = this.io.end(), out = new Uint8Array(body.length + 2); out[0] = this.n >> 8; out[1] = this.n & 255; out.set(body, 2); return out; }
}
export function squeeze(bytes) { const v = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength), p = new Packer(); for (let at = 0; at < bytes.length; at += 16) p.add(v, at); return p.end(); }
// Lève 'version' si la tranche est abîmée : trop longue, tronquée ou hors bornes.
export function expand(packed) {
  const n = packed[0] * 256 + packed[1]; if (!(n >= 1 && n <= MAX / 16)) throw new Error('version'); const io = new Reader(packed.subarray(2)), bytes = new Uint8Array(n * 16), v = new DataView(bytes.buffer), seats = [new Seat(), new Seat()], now = new Int32Array(9); let who = 0;
  for (let i = 0; i < n; i++) { const s = seats[who]; for (let k = 0; k < 8; k++) now[k] = s.guess(k, now) + s.f[k].get(io); now[8] = s.f[8].get(io); if (now[0] < 0 || now[0] > 65535 || Math.abs(now[1]) > 128 || now[8] < 0 || now[8] > 254) throw new Error('version'); write(v, i * 16, now); s.keep(now); who = !who && now[0] & TWO ? 1 : 0; }
  return bytes;
}
