// Rend les moules demandés : par des Workers si possible, sinon un à la fois sur le fil principal. Les tableaux restent en mémoire entre deux visites.
const store = new Map();
export class Foundry {
  constructor() {
    this.wait = []; this.busy = new Map(); this.workers = []; this.dead = false;
    try {
      const n = Math.max(1, Math.min(3, (navigator.hardwareConcurrency ?? 4) - 1));
      for (let i = 0; i < n; i++) { const w = new Worker(new URL('./baker.js', import.meta.url), { type: 'module' }); w.onmessage = e => this.got(w, e.data); w.onerror = e => { e.preventDefault?.(); this.fail(w); }; this.workers.push(w); }
    } catch { this.workers = []; }
  }
  ask(job) { const old = store.get(job.key); if (old) return Promise.resolve(old); return new Promise(r => { this.wait[job.now ? 'unshift' : 'push']({ job, r }); this.next(); }); }
  next() {
    if (this.dead) return; if (!this.workers.length) { if (!this.timer && this.wait.length) this.timer = setTimeout(() => this.alone(), 0); return; }
    for (const w of this.workers) if (!this.busy.has(w) && this.wait.length) { const q = this.wait.shift(); this.busy.set(w, q); w.postMessage(q.job); }
  }
  async alone() { const { mould } = await import('./baker.js'), q = this.wait.shift(); this.timer = null; if (q) { const d = store.get(q.job.key) ?? mould({ ...q.job, rays: 5 }); store.set(q.job.key, d); q.r(d); } this.next(); }
  got(w, m) { const q = this.busy.get(w); this.busy.delete(w); if (m.error) console.error(m.error); else if (q) { store.set(q.job.key, m.d); q.r(m.d); } this.next(); }
  fail(w) { const q = this.busy.get(w); this.busy.delete(w); this.workers = this.workers.filter(x => x !== w); w.terminate(); if (q) this.wait.unshift(q); this.next(); }
  get left() { return this.wait.length + this.busy.size; }
  dispose() { this.dead = true; clearTimeout(this.timer); for (const w of this.workers) w.terminate(); this.wait = []; }
}
