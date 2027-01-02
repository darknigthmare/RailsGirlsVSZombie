// Atelier de moulage hors du fil principal : construit une salle, un appartement ou un décor, cuit sa lumière et renvoie des tableaux.
import { Mold } from './mold.js';
import { build } from './plans.js';
import { buildFlat } from './flats.js';
import { buildSet } from './sets.js';
import { EXTRAS } from './outside.js';
export function mould(job) { const m = new Mold(7 + (job.seed ?? 0)); if (job.kind === 'flat') buildFlat(m, job.data); else if (job.kind === 'set') buildSet(m, job.id); else if (job.kind === 'extra') EXTRAS[job.id](m); else build(m, job.id, job.open, job.age, job.fete); return m.bake(job.rays ?? 8).pack(); }
if (typeof WorkerGlobalScope !== 'undefined' && self instanceof WorkerGlobalScope) self.onmessage = e => { try { const d = mould(e.data), t = []; const add = o => { for (const v of Object.values(o)) if (ArrayBuffer.isView(v)) t.push(v.buffer); for (const s of o.spins ?? []) add(s.data); }; add(d); self.postMessage({ key: e.data.key, d }, t); } catch (err) { self.postMessage({ key: e.data.key, error: String(err?.stack ?? err) }); } };
