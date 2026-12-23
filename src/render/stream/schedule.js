// File de travail étalée : chaque tâche est un générateur qu'on avance par petits morceaux, avec un budget de temps par image.
//   work.add(function* () { ...; yield; ...; return résultat; }, { key, rank }) → promesse du résultat
//   rank : 0 visible maintenant, 1 bientôt visible, 2 confort. near : distance ; à rang égal, le plus proche passe d'abord. Une même key n'est jamais faite deux fois en même temps.
const clock = () => performance.now();
export const WAIT = Symbol('attente');
// Attend une promesse depuis un générateur : const v = yield* until(promesse).
export function* until(p) { let state = 0, v; p.then(x => { v = x; state = 1; }, e => { v = e; state = 2; }); while (!state) yield WAIT; if (state === 2) throw v; return v; }

export class Work {
  constructor() { this.list = []; this.keys = new Map(); this.spent = 0; this.longest = 0; this.turn = 0; }
  get size() { return this.list.length; }
  add(make, { key = null, rank = 1, near = 0 } = {}) {
    const old = key !== null && this.keys.get(key); if (old) { old.rank = Math.min(old.rank, rank); old.near = near; return old.promise; }
    const job = { key, rank, near, turn: this.turn++, it: null, make }; job.promise = new Promise((ok, no) => { job.ok = ok; job.no = no; }); this.list.push(job); if (key !== null) this.keys.set(key, job); return job.promise;
  }
  raise(key, rank, near) { const j = this.keys.get(key); if (j) { j.rank = Math.min(j.rank, rank); if (near !== undefined) j.near = near; } }
  has(key) { return this.keys.has(key); }
  cancel(key) { const j = this.keys.get(key); if (!j) return; this.keys.delete(key); this.list = this.list.filter(q => q !== j); j.it?.return?.(); j.ok(undefined); }
  close(j, how, v) { this.list = this.list.filter(q => q !== j); if (j.key !== null) this.keys.delete(j.key); j[how](v); }
  one(j) {
    const t = clock();
    try { j.it ??= j.make(); if (typeof j.it?.next !== 'function') { this.close(j, 'ok', j.it); } else { const r = j.it.next(); if (r.done) this.close(j, 'ok', r.value); else j.asleep = r.value === WAIT; } } catch (e) { this.close(j, 'no', e); }
    this.longest = Math.max(this.longest, clock() - t);
  }
  // Avance la file pendant ms millisecondes. Au moins un pas par appel, pour qu'une machine lente progresse quand même.
  // Un générateur qui rend WAIT attend autre chose (Worker, carte graphique) : il laisse son tour jusqu'à l'appel suivant.
  run(ms) {
    const t = clock(); let n = 0; for (const q of this.list) q.asleep = false;
    while (!n || clock() - t < ms) { let j = null; for (const q of this.list) if (!q.asleep && (!j || (q.rank - j.rank || q.near - j.near || q.turn - j.turn) < 0)) j = q; if (!j) break; this.one(j); n++; } this.spent = clock() - t; return n;
  }
  // Termine tout de suite une tâche précise (ou toutes celles d'un rang) : réservé aux écrans de chargement.
  finish(key) { const j = this.keys.get(key); while (j && this.list.includes(j)) this.one(j); }
  async drain(report, slice = 30) { let top = this.list.length; while (this.list.length) { this.run(slice); top = Math.max(top, this.list.length); report?.(1 - this.list.length / top); await new Promise(r => setTimeout(r, 0)); } }
  clear() { for (const j of [...this.list]) this.cancel(j.key ?? undefined), this.list = this.list.filter(q => q !== j), j.ok(undefined); this.keys.clear(); }
}

// Budget de l'image suivante : ce qui reste avant l'échéance, entre 0,5 et 6 ms. À l'arrêt (menu, pause), on travaille davantage.
export function budgetFor(cpuMs, goalFps = 60, idle = false) { return Math.max(0.5, Math.min(idle ? 10 : 6, (1000 / goalFps - cpuMs) * (idle ? 0.8 : 0.45))); }
