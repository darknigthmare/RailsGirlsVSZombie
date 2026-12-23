// Un ouvrier : reçoit { name, data }, exécute la tâche de jobs.js, rend les tableaux sans les copier.
import { JOBS, buffers } from './jobs.js';

self.onmessage = async ({ data: { name, data } }) => { const t = performance.now(); try { const result = await JOBS[name](data); self.postMessage({ result, ms: performance.now() - t }, buffers(result)); } catch (e) { self.postMessage({ error: String(e?.stack ?? e) }); } };
