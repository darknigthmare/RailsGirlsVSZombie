// Banque de sons : une clé (texte) → une recette → des échantillons, gardés tant qu'ils servent. La cuisson se fait dans un worker ; sans worker, sur place.
import { render, SR } from './dsp.js';
import { weaponSpec, handleSpec } from './weapons.js';
import { foeSpec } from './foes.js';
import { bossSpec } from './bosses.js';
import { fxSpec, elementSpec, reactionSpec, superSpec, genSpec, heroSpec, duoSpec, fallbackSpec } from './effects.js';
import { bedSpec, eventSpec, impulse } from './ambience.js';
import { noteSpec, drumSpec } from './instruments.js';
import { voiceSpec } from './voice.js';
import { afterSpec } from './alternates.js';
import { matterSpec, caseSpec } from './matter.js';

const RECIPE = {
  w: (id, part = 'shot', n = 0) => weaponSpec(id, part, +n), h: (act, family) => handleSpec(act, family), alt: kind => afterSpec(kind), foe: (id, act, n = 0) => foeSpec(id, act, +n), boss: (id, state) => bossSpec(id, state), fx: (...n) => fxSpec(n.join(':')), el: (e, kind) => elementSpec(e, kind), syn: id => reactionSpec(id), super: id => superSpec(id), gen: (id, state) => genSpec(id, state),
  hero: (id, kind) => heroSpec(id, kind), duo: id => duoSpec(id), bed: (n, d) => bedSpec(n, d), ev: (p, i) => eventSpec(p, +i), n: (i, m, s) => noteSpec(i, +m, s), d: (k, p) => drumSpec(k, p), voc: (id, kind, n = 0) => voiceSpec(id, kind, +n),
  imp: (matter, n = 0) => matterSpec(matter, +n), case: (calibre, floor, n = 0) => caseSpec(calibre, floor, +n),
};
export const recipe = key => { const [kind, ...rest] = key.split(':'); return RECIPE[kind]?.(...rest) ?? fallbackSpec(key); };
export function cook(key) { if (key.startsWith('ir:')) { const [, place, rate, short] = key.split(':'); return { rate: +rate, channels: impulse(place, +rate, short === '1') }; } return { rate: SR, channels: render(recipe(key), key) }; }

export class Bank {
  constructor(context, { worker = true, budget = 110e6 } = {}) {
    this.c = context; this.budget = budget; this.map = new Map(); this.bytes = 0; this.queue = []; this.waiting = new Map(); this.busy = 0; this.cooked = 0; this.worst = 0;
    if (worker && typeof Worker !== 'undefined') try { this.worker = new Worker(new URL('./worker.js', import.meta.url), { type: 'module' }); this.worker.onmessage = e => this.arrive(e.data); this.worker.onerror = () => { this.worker = null; this.busy = 0; }; } catch { this.worker = null; }
  }
  store(key, { rate, channels }) {
    const b = this.c.createBuffer(channels.length, channels[0].length, rate); channels.forEach((d, i) => b.copyToChannel(d, i)); const size = b.length * channels.length * 4; this.map.set(key, { b, size }); this.bytes += size; this.cooked++;
    // Les plus anciens partent d'abord ; un son en cours de lecture garde sa mémoire tant qu'il joue.
    for (const [k, o] of this.map) { if (this.bytes <= this.budget || k === key) break; this.map.delete(k); this.bytes -= o.size; } return b;
  }
  has(key) { return this.map.has(key); }
  get(key) { const o = this.map.get(key); if (!o) return null; this.map.delete(key); this.map.set(key, o); return o.b; }
  now(key) { const ready = this.get(key); if (ready) return ready; const t = performance.now(), b = this.store(key, cook(key)); this.worst = Math.max(this.worst, performance.now() - t); return b; }
  // Demande une cuisson. first : passe devant. then : appelé avec le son prêt.
  want(key, { first = false, then } = {}) {
    if (this.map.has(key)) { then?.(this.get(key)); return; } if (then) (this.waiting.get(key) ?? this.waiting.set(key, []).get(key)).push(then); const i = this.queue.indexOf(key); if (i >= 0) { if (!first) return; this.queue.splice(i, 1); } else if (this.flying === key) return; first ? this.queue.unshift(key) : this.queue.push(key); this.pump();
  }
  pump() { if (!this.worker || this.busy) return; const key = this.queue.shift(); if (key === undefined) return; if (this.map.has(key)) { this.pump(); return; } this.busy = 1; this.flying = key; this.worker.postMessage(key); }
  arrive({ key, rate, channels }) { this.busy = 0; this.flying = null; const b = channels ? this.store(key, { rate, channels }) : null, list = this.waiting.get(key); this.waiting.delete(key); if (b) list?.forEach(f => f(b)); this.pump(); }
  // Sans worker : quelques millisecondes de cuisson à chaque passage.
  idle(ms = 6) { if (this.worker) { this.pump(); return; } const t = performance.now(); while (this.queue.length && performance.now() - t < ms) { const key = this.queue.shift(); if (this.map.has(key)) continue; const b = this.now(key), list = this.waiting.get(key); this.waiting.delete(key); list?.forEach(f => f(b)); } }
  dispose() { this.worker?.terminate(); this.map.clear(); this.waiting.clear(); this.queue = []; this.bytes = 0; }
}
