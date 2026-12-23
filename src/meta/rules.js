// Version des règles, tirée des nombres du jeu : changer un texte ne la change pas, changer un chiffre si. Les records la portent.
import { bible, data } from '../sim/core.js';
let known = null;
export function rulesVersion() {
  if (known) return known; let a = 0x811c9dc5; const t = JSON.stringify([data, Object.values(bible)], (k, v) => (typeof v === 'string' && /\s/.test(v) ? undefined : v)); for (let i = 0; i < t.length; i++) a = Math.imul(a ^ t.charCodeAt(i), 16777619); return (known = `${data.version ?? 1}-${(a >>> 0).toString(16)}`);
}
