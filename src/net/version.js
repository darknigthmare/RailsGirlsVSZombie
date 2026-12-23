// Version des règles : deux pages ne jouent ensemble que si elles portent les mêmes chiffres et le même catalogue.
import { bible, data } from '../sim/core.js';
import { powerPrint } from './exact.js';
let known = null;
export function rulesPrint() { if (known) return known; let a = 0x811c9dc5; const t = JSON.stringify([data, Object.values(bible)]); for (let i = 0; i < t.length; i++) a = Math.imul(a ^ t.charCodeAt(i), 16777619); return (known = `${data.version ?? '1'}-${(a >>> 0).toString(16)}-${powerPrint()}`); }
