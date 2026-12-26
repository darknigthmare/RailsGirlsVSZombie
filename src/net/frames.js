// Trames du pas verrouillé : chaque pas de simulation, une joueuse envoie 16 octets de commandes et, parfois, des actions de menu.
// Tout ce qui arrive du réseau passe par readPacket : taille, type et bornes contrôlés, sinon null. Rien n'est exécuté ni affiché tel quel.
import { bible } from '../sim/core.js';
import { GENERATORS } from '../sim/generators.js';
import { ORDERS } from '../sim/secondaries.js';
import { PROFILES } from '../sim/platforms.js';
import { encode, decode } from '../ui/journal.js';

export const PROTOCOL = 2, MAX_PACKET = 8192, MAX_FRAMES = 120, MAX_ACTS = 4, WINDOW = 900, PHRASES = 10;
const int = (v, a, b) => Number.isInteger(v) && v >= a && v <= b, own = (o, k) => typeof k === 'string' && Object.hasOwn(o, k), one = (...l) => v => l.includes(v), stall = v => typeof v === 'string' && /^S\d{1,7}$/.test(v);
const gen = v => !!v && typeof v === 'object' && !Array.isArray(v) && Object.keys(v).length === 1 && int(v.$gen, 1, 1e7);
// Actions permises et contrôle de chaque argument. Une action commençant par $ s'adresse à la séance : prête, tir final, pause, reprise, phrase toute faite.
const ACTS = {
  takeCard: [v => own(bible.cards, v)], reroll: [], build: [v => own(GENERATORS, v), v => int(v, 0, 63)], buildTurned: [v => own(GENERATORS, v), v => int(v, 0, 63), v => int(v, 0, 3)], repair: [], repairArmor: [], buyModule: [one('power', 'cooling')], buyStall: [stall], lockStall: [stall],
  upgradeGen: [gen, one('production', 'resistance', 'utility')], sellGen: [gen], chooseDual: [gen], chooseCell: [v => int(v, 0, 399)], setOrder: [v => int(v, 0, 3), v => own(ORDERS, v)], setProfile: [v => v === null || own(PROFILES, v)],
  $ready: [], $judge: [], $wait: [], $pause: [], $resume: [], $say: [v => int(v, 0, PHRASES - 1)]
};
export const validAct = a => { if (!Array.isArray(a) || typeof a[0] !== 'string' || !Object.hasOwn(ACTS, a[0])) return false; const test = ACTS[a[0]]; return a.length === test.length + 1 && test.every((f, i) => f(a[i + 1])); };
// Actions qu'un journal reçu peut contenir : les mêmes, plus le départ du jour et le tir final, au nom de l'une ou de l'autre.
export const validStep = a => { if (!Array.isArray(a)) return false; const b = a[0] === 'second' ? a.slice(1) : a; return validAct(b) ? !b[0].startsWith('$') : b.length === 1 && ['startDay', 'launchJudgment'].includes(b[0]); };

export const bytesOf = input => { const b = new Uint8Array(16); encode(new DataView(b.buffer), 0, input ?? {}); return b; };
export const inputOf = bytes => { const i = decode(new DataView(bytes.buffer, bytes.byteOffset, 16), 0, false); i.move = Math.max(-1, Math.min(1, i.move)); return i; };
const text = new TextEncoder(), read = new TextDecoder('utf-8', { fatal: true });
// packet : { epoch, ack, first, frames: [{ bytes, acts }] }. ack est le prochain pas attendu de l'autre côté.
export function writePacket({ epoch, ack, first, frames }) {
  const list = []; let size = 16; for (const f of frames.slice(0, MAX_FRAMES)) { const acts = f.acts.map(a => text.encode(JSON.stringify(a))), n = 17 + acts.reduce((s, a) => s + 2 + a.length, 0); if (size + n > MAX_PACKET) break; size += n; list.push([f.bytes, acts]); }
  const out = new Uint8Array(size), v = new DataView(out.buffer); v.setUint16(0, 0x4453); v.setUint8(2, PROTOCOL); v.setUint8(3, 1); v.setUint16(4, epoch); v.setUint32(6, ack); v.setUint32(10, first); v.setUint8(14, list.length); let at = 16;
  for (const [bytes, acts] of list) { out.set(bytes, at); at += 16; out[at++] = acts.length; for (const a of acts) { v.setUint16(at, a.length); at += 2; out.set(a, at); at += a.length; } } return out;
}
export function readPacket(data) {
  if (!(data instanceof ArrayBuffer) && !ArrayBuffer.isView(data)) return null; const b = data instanceof ArrayBuffer ? new Uint8Array(data) : new Uint8Array(data.buffer, data.byteOffset, data.byteLength); if (b.length < 16 || b.length > MAX_PACKET) return null;
  const v = new DataView(b.buffer, b.byteOffset, b.byteLength); if (v.getUint16(0) !== 0x4453 || v.getUint8(2) !== PROTOCOL || v.getUint8(3) !== 1) return null; const n = v.getUint8(14), p = { epoch: v.getUint16(4), ack: v.getUint32(6), first: v.getUint32(10), frames: [] }; if (n > MAX_FRAMES || p.first > 1e8 || p.ack > 1e8) return null; let at = 16;
  for (let i = 0; i < n; i++) {
    if (at + 17 > b.length) return null; const bytes = b.slice(at, at + 16); at += 16; const count = b[at++], acts = []; if (count > MAX_ACTS) return null;
    for (let k = 0; k < count; k++) { if (at + 2 > b.length) return null; const l = v.getUint16(at); at += 2; if (l > 200 || at + l > b.length) return null; let a; try { a = JSON.parse(read.decode(b.subarray(at, at + l))); } catch { return null; } at += l; if (!validAct(a)) return null; acts.push(a); }
    p.frames.push({ bytes, acts });
  }
  return at === b.length ? p : null;
}
