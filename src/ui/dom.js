// Petits outils HTML : gabarit qui échappe tout, composants communs (rail d'onglets, choix, jauges).
export const raw = s => ({ raw: String(s) });
const MAP = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const esc = s => String(s).replace(/[&<>"']/g, c => MAP[c]);
const put = v => (v == null || v === false || v === true ? '' : Array.isArray(v) ? v.map(put).join('') : v.raw !== undefined ? v.raw : esc(v));
// h`<b>${texte}</b>` : chaque valeur est échappée, sauf un autre h`` ou raw().
export const h = (s, ...v) => raw(s.map((x, i) => x + (i < v.length ? put(v[i]) : '')).join(''));
export const $ = (s, root = document) => root.querySelector(s);
export const $$ = (s, root = document) => [...root.querySelectorAll(s)];
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

// Voie d'onglets : le wagon rose glisse sous l'onglet choisi.
export const tabs = (label, list, value, act = 'tab') => h`<div class="tabs" role="tablist" aria-label="${label}">${list.map(([v, name, note]) =>
  h`<button role="tab" aria-selected="${String(v === value)}" data-act="${act}" data-arg="${v}">${name}${note != null && h`<small>${note}</small>`}</button>`)}</div>`;
// Groupe à choix unique. list : [valeur, titre, note, verrouillé].
export const choice = (label, act, list, value, cls = '') => h`<div class="choice ${cls}" role="radiogroup" aria-label="${label}">${list.map(([v, name, note, locked]) =>
  h`<button role="radio" aria-checked="${String(String(v) === String(value))}" data-act="${act}" data-arg="${v}" class="${locked ? 'locked' : ''}">
    <b>${name}</b>${note && h`<small>${note}</small>`}</button>`)}</div>`;
export const meter = (v, label, cls = '') => h`<span class="meter ${cls}" role="meter" aria-label="${label}" aria-valuemin="0" aria-valuemax="100"
  aria-valuenow="${Math.round(clamp(v, 0, 1) * 100)}"><i style="width:${(clamp(v, 0, 1) * 100).toFixed(1)}%"></i></span>`;
export const button = (act, text, { arg = '', cls = 'ghost', off = false, focus = false, title = '' } = {}) =>
  h`<button class="${cls}" data-act="${act}" data-arg="${arg}" ${off ? raw('disabled') : ''} ${focus ? raw('data-focus') : ''} ${title ? h`title="${title}"` : ''}>${text}</button>`;
export const facts = list => h`<dl class="facts">${list.filter(Boolean).map(([k, v, cls]) => h`<div class="${cls ?? ''}"><dt>${k}</dt><dd>${v}</dd></div>`)}</dl>`;
// Télécharge un fichier créé dans le navigateur.
export function download(name, blob) {
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
// Page intégrée dans une autre : le navigateur peut y bloquer les téléchargements sans rien dire. On montre alors le fichier au lieu de l'annoncer enregistré.
export const embedded = () => { try { return window.self !== window.top; } catch { return true; } };
