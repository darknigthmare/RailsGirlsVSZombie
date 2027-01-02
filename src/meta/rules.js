// Version des règles, tirée des nombres et des identifiants du jeu : changer un texte ou la langue ne la change pas, changer un chiffre si. Les records et la partie à distance la portent.
// Le catalogue anglais prend la place du français dans bible : tout ce qui n'est pas un identifiant est donc laissé de côté.
import { bible, data } from '../sim/core.js';
let known = null;
export function rulesVersion() {
  if (known) return known; let a = 0x811c9dc5; const t = JSON.stringify([data, Object.values(bible)], (k, v) => (typeof v === 'string' && !/^[A-Z]{1,5}\d+(-[A-Z]\d+)?$/.test(v) ? 0 : v)); for (let i = 0; i < t.length; i++) a = Math.imul(a ^ t.charCodeAt(i), 16777619); return (known = `${data.version ?? 1}-${(a >>> 0).toString(16)}`);
}
