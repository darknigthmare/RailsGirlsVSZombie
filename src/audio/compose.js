// Compose un morceau mesure par mesure à partir de sa ligne dans tracks.js. Fonction pure : même entrée, mêmes notes.
import { SCALES, GROOVES, FIGURES, TRACKS, songOf } from './tracks.js';
import { rng, hash } from './dsp.js';
import { noteKey, sample } from './instruments.js';

export const LAYERS = ['pouls', 'basse', 'batterie', 'guitare', 'voix'], PHRASE = 32;
// Le thème de Dead Siege : quatre notes, une par mesure. La cinquième manque, jusqu'à la toute fin.
export const THEME = [0, 3, 7, 5], MISSING = 12;
const pitch = (tr, degree) => { const s = SCALES[tr.scale], n = s.length, o = Math.floor(degree / n); return s[degree - o * n] + 12 * o; };
const fold = d => (d > 3 ? d - 7 : d < -3 ? d + 7 : d), into = (m, lo, hi) => { while (m < lo) m += 12; while (m > hi) m -= 12; return m; };
const digit = c => (c >= 'a' ? c.charCodeAt(0) - 87 : Number(c)), fit = (text, n) => { let s = text; while (s.length < n) s += text; return s.slice(0, n); };
// Lit une figure : [pas, degré, durée en pas].
function figure(name, steps) { const s = fit(FIGURES[name] ?? FIGURES.croches, steps), out = []; for (let i = 0; i < steps; i++) if (s[i] !== '.' && s[i] !== '-') { let n = 1; while (s[i + n] === '-' && i + n < steps) n++; out.push([i, digit(s[i]), n]); } return out; }

// La mélodie sur huit mesures : le motif, sa réponse, un détour (renversé ou à rebours), puis une cadence.
function melody(tr) {
  if (tr.line) return tr.line; const R = rng(hash(tr.id + tr.title)), S = tr.steps, bars = Array.from({ length: 8 }, () => []), turn = Math.floor(R() * 3), lift = R() < 0.5 ? 2 : 1;
  for (let part = 0; part < 4; part++) {
    let m = tr.motif, shift = fold(tr.chords[part * 2 % tr.chords.length]); if (part === 2) m = turn === 0 ? m.map(([d, n]) => [d === null ? null : 4 - d, n]) : turn === 1 ? [...m].reverse() : m.map(([d, n], i) => [d === null ? null : d + (i % 2 ? lift : 0), n]), shift += lift;
    let at = 0; m.forEach(([d, n], i) => { if (at < S * 2 && d !== null) { const last = i >= m.length - 1, bar = part * 2 + Math.floor(at / S), chord = tr.chords[bar % tr.chords.length], to = last && part % 2 ? fold(chord) + (part === 3 ? 0 : 4) : d + shift; bars[bar].push([at % S, to, Math.min(n, S * 2 - at)]); } at += n; });
  }
  return tr.line = bars;
}
// Le motif d'une héroïne, chanté dans la tonalité et sur les accords d'un autre morceau.
const inKey = (tr, hero) => { const song = songOf(hero); return song && song !== tr ? ((tr.guests ??= {})[hero] ??= { ...tr, title: tr.title + hero, motif: song.motif, line: undefined, voice: song.voice, lead: song.pulse[0] }) : null; };
// Notes d'une mesure : { at (secondes), layer, inst, midi, long (secondes), v } ; percussions : { at, layer, kit, piece, v }.
export function bar(tr, index, { ending = false, hero = null, quote = tr.kind === 'carte' || tr.kind === 'boss' || tr.kind === 'fin' || tr.id === 'N01' } = {}) {
  const S = tr.steps, beat = 60 / tr.bpm, s16 = beat / 4, out = [], swing = ['lofi', 'brush', 'trap'].includes(tr.kit) ? 0.16 : 0, time = i => (i + (i % 2 ? swing : 0)) * s16, b = index % 8, phrase = Math.floor(index / 8), last = b === 7, bridge = phrase % 4 === 2;
  const sour = midi => (tr.sour ? { cents: midi % 2 ? tr.sour : -tr.sour } : {}), degree = tr.chords[(bridge ? b + 2 : b) % tr.chords.length], root = tr.key + pitch(tr, degree), push = (layer, inst, midi, step, n, v) => out.push({ at: time(step), layer, inst, midi, ...(inst === 'organ' ? sour(midi) : {}), long: Math.max(0.09, n * s16 * 0.94), v });
  for (const [i, d, n] of figure(tr.pulse[1], S)) push(0, tr.pulse[0], into(tr.key + pitch(tr, degree + d + (phrase % 2 && d ? 2 : 0)) + 24, 57, 88), i, n, 0.62 + (i % 4 ? 0 : 0.25));
  for (const [i, d, n] of figure(tr.bass[1], S)) push(1, tr.bass[0], into(tr.key + pitch(tr, degree + d), 28, 52), i, n, i % 4 ? 0.8 : 1);
  const [k, s, h, p] = GROOVES[tr.groove], hit = (piece, step, v) => out.push({ at: time(step), layer: 2, kit: tr.kit, piece, v });
  for (let i = 0; i < S; i++) { if (k[i] === 'x') hit('k', i, i ? 0.85 : 1); if (last && i >= S - 4 && phrase % 2) continue; if (s[i] === 'x') hit('s', i, i % 4 ? 0.5 : 0.95); if (h[i] === 'x') hit(last && i === S - 2 ? 'o' : 'h', i, i % 4 ? 0.6 : 0.95); if (p[i] === 'x' && (phrase % 2 || b % 2)) hit('p', i, 0.7); }
  if (last && phrase % 2) hit('f', S - 4, 0.9); if (b === 0) hit('c', 0, phrase % 2 ? 0.5 : 0.8);
  const low = into(root, 38, 49), lead = tr.guitar[0] === 'scream'; for (const [i, d, n] of figure(tr.guitar[1], S)) push(3, tr.guitar[0], ['power', 'mute'].includes(tr.guitar[0]) ? into(tr.key + pitch(tr, degree + d), 38, 52) : into(tr.key + pitch(tr, degree + d) + 12, lead ? 57 : 50, lead ? 78 : 71), i, n, i % 4 ? 0.75 : 0.95);
  // Cordes : elles ouvrent le morceau et soutiennent la guitare. Accord posé, renversé pour rester groupé.
  for (const d of [0, 2, 4]) push(3, tr.strings, into(low + 12 + pitch(tr, degree + d) - pitch(tr, degree), 52, 70), d === 4 && ['stacc', 'pizz', 'chip', 'bell'].includes(tr.strings) ? Math.floor(S / 2) : 0, S, d ? 0.34 : 0.42);
  // Voix. Une phrase sur quatre cite le thème : quatre notes, une par mesure, puis le vide là où la cinquième devrait être.
  const fin = tr.kind === 'fin', guest = phrase % 4 === 1 && !fin ? inKey(tr, hero) : null; if (quote && (phrase % 4 === 3 || (fin && phrase === 1))) { const base = into(tr.key + 24, 60, 71); if (b < 4) push(4, tr.voice === 'hey' ? 'aah' : tr.voice, base + THEME[b], 0, S - 1, 1); else if (b === 4 && (fin ? tr.id !== 'F01' : ending)) { push(4, 'choir', base + MISSING, 0, S, 1.2); push(4, 'aah', base + MISSING, 0, S, 1.2); } }
  // Une phrase sur quatre porte le motif de la pilote : sa voix, doublée tout bas par son instrument dans la couche qui joue toujours.
  else if (guest) for (const [i, d, n] of melody(guest)[b]) { const m = into(tr.key + 24 + pitch(tr, d), 58, 81); push(4, guest.voice, m, i, n, 0.9); push(0, guest.lead, m, i, n, 0.6); }
  else for (const [i, d, n] of melody(tr)[b]) push(4, tr.voice, into(tr.key + 24 + pitch(tr, d), 58, 81), i, n, 0.9);
  return out.sort((x, y) => x.at - y.at);
}
// Le combo ajoute ses propres parties, par-dessus les cinq couches : une par palier, chacune dans son registre pour s'entendre même quand tout joue déjà.
// 1 : charley ouvert à contretemps et percussion ; 2 : arpège une octave au-dessus ; 3 : cuivres en contrechant ; 4 : chœur, voix scandées et cymbale.
export const COMBO = [10, 25, 50, 100], tierOf = combo => COMBO.filter(n => combo >= n).length;
export function comboBar(tr, index) {
  const S = tr.steps, s16 = 15 / tr.bpm, b = index % 8, bridge = Math.floor(index / 8) % 4 === 2, degree = tr.chords[(bridge ? b + 2 : b) % tr.chords.length], out = [], tone = (d, lo, hi) => into(tr.key + pitch(tr, degree + d), lo, hi), arp = ['saw8', 'pulse'].includes(tr.pulse[0]) ? 'marimba' : 'saw8';
  const push = (tier, inst, midi, step, n, v) => out.push({ at: step * s16, layer: 4 + tier, tier, inst, midi, long: Math.max(0.09, n * s16 * 0.94), v }), hit = (tier, piece, step, v, kit = tr.kit) => out.push({ at: step * s16, layer: 4 + tier, tier, kit, piece, v }), soft = tr.kit === 'brush';
  // Les balais frottent déjà partout : leur palier prend une petite peau à la place.
  for (let i = 0; i < S; i++) { if (i % 4 === 2) hit(1, 'o', i, soft ? 1.9 : 1); if (i % 8 === 3 || i % 8 === 6) hit(1, 'p', i, soft ? 1.2 : 0.8, soft ? 'latin' : tr.kit); }
  for (let i = 0; i < S; i += 2) push(2, arp, tone([0, 2, 4, 7, 4, 2][(i / 2) % 6], 74, 95), i, 2, i % 4 ? 0.8 : 1);
  const half = S > 12 ? S / 2 : S; for (let i = 0; i < S; i += half) { push(3, 'brass', tone(i ? 2 : 4, 60, 72), i, half - 1, 1); push(3, 'brass', tone(i ? 4 : 0, 55, 67), i, half - 1, 0.7); }
  push(4, 'choir', tone(0, 64, 76), 0, S, 1); push(4, 'choir', tone(4, 64, 76), 0, S, 0.8); for (let i = 4; i < S; i += 8) push(4, 'hey', tone(0, 64, 76), i, 2, 1); if (b % 2 === 0) hit(4, 'c', 0, 0.8);
  return out;
}
export const barTime = tr => tr.steps * 60 / tr.bpm / 4;
export const keyOf = n => (n.kit ? `d:${n.kit}:${n.piece}` : noteKey(n.inst, n.midi, n.long)), rateOf = n => (n.kit ? 1 : 2 ** ((n.midi - sample(n.midi) + (n.cents ?? 0) / 100) / 12));
// Prises nécessaires, dans l'ordre où l'oreille en a besoin : d'abord les couches du bas.
export function keysOf(tr, count = PHRASE, options) { const seen = new Map(); for (let i = 0; i < count; i++) for (const n of bar(tr, i, options)) { const k = keyOf(n); if (!seen.has(k) || seen.get(k) > n.layer) seen.set(k, n.layer); } return [...seen].sort((a, b) => a[1] - b[1]).map(e => e[0]); }

// Prises des parties du combo, du premier palier au dernier.
export const comboKeys = tr => { const seen = new Map(); for (let i = 0; i < PHRASE; i++) for (const n of comboBar(tr, i)) { const k = keyOf(n); if (!(seen.get(k) <= n.tier)) seen.set(k, n.tier); } return [...seen].sort((a, b) => a[1] - b[1]).map(e => e[0]); };

// ——— Rythme : arrangement complet et partition.
// Sections : [mesures, couches présentes].
const FORM = [[4, [1, 1, 0, 0, 0]], [8, [1, 1, 1, 0, 1]], [8, [1, 1, 1, 1, 1]], [4, [1, 0, 0, 1, 1]], [8, [1, 1, 1, 1, 1]], [4, [1, 1, 1, 1, 0]], [8, [1, 1, 1, 1, 1]], [4, [1, 1, 0, 1, 1]]];
export function arrangement(tr) { const goal = 78 / barTime(tr), out = []; for (let i = 0; out.length < goal; i++) { const [n, on] = FORM[i % FORM.length]; for (let k = 0; k < n; k++) out.push(on); } return out.slice(0, Math.max(16, Math.round(goal / 4) * 4)); }
// Densité visée par difficulté : [notes par seconde, écart minimal en secondes, grille en pas].
const LEVELS = { easy: [1.1, 0.34, 4], normal: [2, 0.19, 2], hard: [3.4, 0.1, 1] };
function chart(tr, lanes, level) {
  const [rate, gap, grid] = LEVELS[level], form = arrangement(tr), B = barTime(tr), s16 = 60 / tr.bpm / 4, notes = [], held = Array(lanes).fill(-1); let lane = Math.floor(lanes / 2), before = null, turn = 0, owed = 0;
  form.forEach((on, i) => {
    // La voix d'abord, puis la batterie, l'arpège, la basse, le charley : on ajoute jusqu'à la densité voulue, toujours sur une note qu'on entend.
    const rank = n => (n.layer === 4 ? 0 : n.piece === 's' ? 1 : n.piece === 'k' ? 2 : n.layer === 0 ? 3 : n.layer === 1 ? 4 : n.piece === 'h' ? 5 : 9), all = bar(tr, i, { quote: false }).filter(n => on[n.layer] && rank(n) < 9).sort((a, b) => rank(a) - rank(b) || a.at - b.at), picked = []; owed = Math.min(rate * B * 1.6, owed + rate * B);
    for (const strict of [grid, Math.min(2, grid)]) for (const n of all) { if (picked.length >= Math.floor(owed)) break; const step = Math.round(n.at / s16 + 0.01); if (step % strict || step >= tr.steps || picked.some(p => Math.abs(p.step - step) * s16 < gap - 1e-6)) continue; picked.push({ n, step }); } owed -= picked.length;
    for (const { n, step } of picked.sort((a, b) => a.step - b.step)) {
      const t = i * B + step * s16; if (n.midi !== undefined) { lane += before === null || n.midi === before ? turn++ % 3 - 1 : Math.sign(n.midi - before) * (Math.abs(n.midi - before) > 4 ? 2 : 1); before = n.midi; } else lane += turn++ % 2 ? 1 : -2;
      lane = (lane % lanes + lanes) % lanes; for (let k = 0; k < lanes && held[lane] > t - 0.12; k++) lane = (lane + 1) % lanes; const length = n.layer === 4 && n.long > Math.max(0.7, 240 / tr.bpm * 0.3) ? Math.min(2.4, n.long * 0.7) : 0; if (length) held[lane] = t + length; notes.push({ t: +t.toFixed(4), lane, length: +length.toFixed(3) });
    }
  });
  return notes;
}
// Partitions prêtes pour les mini-jeux. notes : quatre pistes, difficulté normale ; charts.easy et charts.hard (six pistes) sont calculées à la demande.
export const RHYTHM_TRACKS = Object.values(TRACKS).filter(t => t.kind === 'rythme').map(tr => ({ id: tr.id, title: tr.title, titre: tr.title, bpm: tr.bpm, lanes: 4, seconds: +(arrangement(tr).length * barTime(tr)).toFixed(2), notes: chart(tr, 4, 'normal'), charts: { get easy() { return chart(tr, 4, 'easy'); }, get normal() { return chart(tr, 4, 'normal'); }, get hard() { return chart(tr, 6, 'hard'); } } }));
