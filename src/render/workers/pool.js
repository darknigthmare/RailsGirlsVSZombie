// Travail lourd hors du fil principal. run(nom, données) → promesse ; les noms sont ceux de jobs.js.
// Sans Worker (navigateur ancien, page bridée, tests Node) ou si l'un d'eux échoue, la même fonction tourne ici : le résultat est identique, seul le temps change.
export class Pool {
  constructor(size = Math.max(1, Math.min(3, (globalThis.navigator?.hardwareConcurrency ?? 2) - 1))) { this.size = size; this.crew = []; this.wait = []; this.id = 0; this.done = 0; this.ms = 0; this.local = 0; this.dead = typeof Worker === 'undefined' || !size; }
  get busy() { return this.wait.length + this.crew.filter(w => w.job).length; }
  hire() {
    const w = new Worker(new URL('./worker.js', import.meta.url), { type: 'module' }); w.job = null; w.knows = new Set(); this.crew.push(w);
    w.onmessage = ({ data }) => { const j = w.job; w.job = null; if (j) { this.done++; this.ms += data.ms ?? 0; if (data.error) j.no(new Error(data.error)); else j.ok(data.result); } this.next(); };
    // Un Worker qui ne démarre pas rend son travail au fil principal, et on n'en crée plus.
    w.onerror = e => { e.preventDefault?.(); const j = w.job; w.job = null; this.crew = this.crew.filter(q => q !== w); w.terminate(); this.dead ||= !w.used; if (j) this.here(j); this.next(); };
    return w;
  }
  // À disponibilité égale, une tâche va à l'ouvrier qui en a déjà fait une du même nom : ses modules et ses patrons sont chauds.
  next() {
    if (this.dead) { for (const j of this.wait.splice(0)) this.here(j); return; }
    while (this.wait.length) { let k = 0; this.wait.forEach((j, i) => { if (j.rank < this.wait[k].rank) k = i; }); const free = this.crew.filter(q => !q.job); let w = free.find(q => q.knows.has(this.wait[k].name)) ?? free[0]; if (!w && this.crew.length < this.size) { try { w = this.hire(); } catch { this.dead = true; return this.next(); } } if (!w) return; const j = this.wait.splice(k, 1)[0]; w.job = j; w.knows.add(j.name); try { w.postMessage({ name: j.name, data: j.data }, j.move); w.used = true; } catch { w.job = null; this.here(j); } }
  }
  async here(j) { this.local++; try { const { JOBS } = await import('./jobs.js'); await new Promise(r => setTimeout(r, 0)); j.ok(await JOBS[j.name](j.data)); } catch (e) { j.no(e); } }
  // move : tampons cédés au Worker au lieu d'être copiés. rank : 0 urgent.
  run(name, data, { move = [], rank = 1 } = {}) { return new Promise((ok, no) => { this.wait.push({ name, data, move: this.dead ? [] : move, rank, ok, no }); this.next(); }); }
  close() { for (const w of this.crew) w.terminate(); this.crew = []; for (const j of this.wait.splice(0)) j.no(new Error('fermé')); }
}
export const pool = new Pool();
