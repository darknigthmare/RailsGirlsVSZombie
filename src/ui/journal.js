// Journal d'une partie : graine, configuration, actions de menu et commandes de chaque pas. Rejoué, il redonne exactement la même partie.
// Chaque pas tient sur 16 octets, suivis de 16 autres quand une deuxième joueuse commande sa tourelle (input.input2). La simulation reçoit la valeur arrondie du journal, donc le direct et la reprise lisent les mêmes nombres.
// Une tranche finie est compressée (pack.js) et s'écrit « ~ » puis du base64 ; sans « ~ », c'est une tranche d'avant, telle quelle. Les deux se relisent.
import { Packer, squeeze, expand } from './pack.js';
const BITS = ['fire', 'precise', 'reload', 'skill', 'ultimate', 'defend', 'guard', 'super', 'duo', 'swap', 'dash', 'brake'], UP = 1 << 12, DOWN = 1 << 13, AIM = 1 << 14, TWO = 1 << 15, EDGE = 0b0111_1011_1100;
export const VERSION = 12, READS = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], LIMIT = 4_000_000; // 2 : parties d'avant les événements des jours 5 et 8 en Classic Siege ; 3 : avant les murs pleins (D245) et la Crise 0 à 0,6 (D250), et cinq armes retouchées (D251) ; 4 : avant D204 à D207 ; 5 : avant le coffre du ravitaillement (D272) ; 6 : avant les boss tenus à distance et les crises du Grand Siège (D268, D269) ; 7 : avant leur second réglage (D276) ; 8 : avant la brèche avancée des chapitres courts (D278) ; 9 : avant la Crise IV carte par carte (D277) ; 10 : avant la Crise III carte par carte (D277) ; 11 : avant le rythme des cartes en taille normale (D283 à D288)
// Une partie enregistrée sous d'anciennes règles garde les siennes jusqu'à sa fin (D194, D245, D250, D251, D269, D272, D276, D277, D278, D283 à D288).
const dated = d => (d.v > 11 ? d.config : { ...d.config, rhythm: false, ...(d.v < 11 && { rampart: d.v > 9 ? 3 : d.v > 7 ? 2 : d.v > 6 ? 1 : false }), ...(d.v < 9 && { breach: false }), ...(d.v < 6 && { crate: false }), ...(d.v < 5 && { gaps: false }), ...(d.v < 4 && { walls: false, threat0: 0.7, arms: 3 }), ...(d.v === 2 && { calendar: false }) });
const short = v => Math.max(-32768, Math.min(32767, Math.round(v)));
export function encode(view, at, i) {
  let flags = 0; BITS.forEach((k, n) => { if (i[k]) flags |= 1 << n; }); if (i.climb > 0) flags |= UP; if (i.climb < 0) flags |= DOWN; if (i.aim) flags |= AIM;
  view.setUint16(at, flags); view.setInt8(at + 2, Math.round((i.move ?? 0) * 100)); view.setUint8(at + 3, 1); const { o, d } = i.aim ?? { o: { x: 0, y: 0, z: 0 }, d: { x: 0, y: 0, z: 0 } };
  [o.x * 100, o.y * 100, o.z * 100, d.x * 32000, d.y * 32000, d.z * 32000].forEach((v, n) => view.setInt16(at + 4 + n * 2, short(v)));
}
export function decode(view, at, two = true) {
  const flags = view.getUint16(at), i = { move: view.getInt8(at + 2) / 100, climb: flags & UP ? 1 : flags & DOWN ? -1 : 0 }; BITS.forEach((k, n) => { i[k] = !!(flags & 1 << n); });
  if (flags & AIM) {
    const g = n => view.getInt16(at + 4 + n * 2), o = { x: g(0) / 100, y: g(1) / 100, z: g(2) / 100 }, dx = g(3), dy = g(4), dz = g(5), l = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1, d = { x: dx / l, y: dy / l, z: dz / l };
    const t = Math.min(60, d.y < -0.001 ? -o.y / d.y : 60); i.aim = { o, d }; i.ground = { x: o.x + d.x * t, z: o.z + d.z * t };
  }
  if (two && flags & TWO) i.input2 = decode(view, at + 16, false); return i;
}
const to64 = bytes => { let s = ''; for (let i = 0; i < bytes.length; i += 8192) s += String.fromCharCode(...bytes.subarray(i, i + 8192)); return btoa(s); };
const from64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
// Une tranche écrite, et ses octets. Lève une erreur si elle est abîmée.
const part64 = packed => '~' + to64(packed);
export const bytesOfPart = p => (p[0] === '~' ? expand(from64(p.slice(1))) : from64(p));
// Empreinte de l'état : si la reprise n'y arrive pas exactement, on refuse au lieu d'inventer une partie.
export const print = g => [g.phase, g.day, Math.round((g.time ?? 0) * 60), g.credits, +(g.charge ?? 0).toFixed(6), g.stats.shots, g.stats.kills, g.stats.hits, g.foes.length, g.gens.map(o => o.hp.toFixed(4)).join('/')].join('|');

export class Journal {
  constructor(config) { this.config = JSON.parse(JSON.stringify(config)); this.parts = []; this.size = 0; this.open(); } // size : ce que les tranches occupent une fois écrites, en caractères
  open() { this.pair = -1; this.bytes = new Uint8Array(16384); this.view = new DataView(this.bytes.buffer); this.at = this.done = 0; this.packer = new Packer(); }
  // Compresse au fil de l'eau tout ce qui ne changera plus : la dernière commande peut encore se répéter.
  pack(end) { for (; this.done < end; this.done += 16) this.packer.add(this.view, this.done); }
  push(part) { this.parts.push(part); this.size += part.length + 3; }
  close() { if (this.at) { this.pack(this.at); this.push(part64(this.packer.end())); } this.open(); }
  act(name, ...args) { this.close(); this.parts.push([name, ...args]); this.size += 40; }
  // Enregistre un pas et rend les commandes telles que la reprise les lira.
  step(input) {
    if (this.at + 32 > this.bytes.length) this.close(); const { view: v, at } = this; encode(v, at, input);
    if (input.input2) { this.pack(at); v.setUint16(at, v.getUint16(at) | TWO); encode(v, at + 16, input.input2); this.at += 32; this.pair = this.at; return decode(v, at); }
    if (at >= 16 && this.pair !== at && !(v.getUint16(at) & EDGE) && v.getUint8(at - 13) < 255 && v.getUint16(at) === v.getUint16(at - 16) && v.getInt8(at + 2) === v.getInt8(at - 14) && v.getUint32(at + 4) === v.getUint32(at - 12) && v.getUint32(at + 8) === v.getUint32(at - 8) && v.getUint32(at + 12) === v.getUint32(at - 4)) v.setUint8(at - 13, v.getUint8(at - 13) + 1);
    else { this.pack(at); this.at += 16; }
    return decode(v, at);
  }
  get full() { return this.size + this.packer.io.out.length * 4 / 3 > LIMIT; }
  get near() { return this.size > LIMIT * 0.85; } // la pause prévient avant
  text(game, extra = {}) { this.close(); return JSON.stringify({ v: VERSION, config: this.config, parts: this.parts, print: print(game), day: game.day, phase: game.phase, ...extra }); }
}
// Pas de jeu contenus dans une tranche.
const stepsOf = part => { const b = bytesOfPart(part), v = new DataView(b.buffer); let n = 0; for (let at = 0; at < b.length; at += v.getUint16(at) & TWO ? 32 : 16) n += v.getUint8(at + 3); return n; };
const clock = () => globalThis.performance?.now() ?? 0;
// Rejoue un journal ; progress(part du temps de jeu déjà rejoué, { day, days }) laisse l'écran respirer dix fois par seconde. Lève une erreur claire si l'état obtenu diffère.
// resolve(partie, valeur) redonne l'objet derrière un identifiant noté.
export async function replay(text, create, dt, progress = () => {}, resolve = (g, v) => v, commands = {}) {
  const d = JSON.parse(text); if (!READS.includes(d.v)) throw new Error('version'); d.config = dated(d); const game = create(d.config), journal = new Journal(d.config), total = Math.max(1, d.parts.reduce((n, p) => n + (Array.isArray(p) ? 0 : stepsOf(p)), 0)); let done = 0, last = -Infinity;
  for (const part of d.parts) {
    if (Array.isArray(part)) { const [name, ...args] = part; const run = commands[name] ?? (typeof game[name] === 'function' ? (g, ...a) => g[name](...a) : null); if (!run) throw new Error('version'); run(game, ...args.map(v => resolve(game, v))); journal.act(name, ...args); }
    else {
      const bytes = bytesOfPart(part), v = new DataView(bytes.buffer); journal.close(); journal.push(part[0] === '~' ? part : part64(squeeze(bytes)));
      for (let at = 0; at < bytes.length; at += v.getUint16(at) & TWO ? 32 : 16) { for (let n = v.getUint8(at + 3); n--; done++) game.step(dt, decode(v, at)); game.events.length = 0; if (clock() - last > 100) { await progress(done / total, { day: game.day, days: d.day }); last = clock(); } }
    }
    game.events.length = 0;
  }
  if (print(game) !== d.print) throw new Error('version'); return { game, journal, extra: d };
}
