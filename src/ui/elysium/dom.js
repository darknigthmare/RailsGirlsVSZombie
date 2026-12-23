// Fabrique d'éléments, déplacement du focus à la croix, icônes dessinées.
import { see, num } from '../text.js';
export function el(tag, props = {}, ...kids) {
  const [name, ...cls] = tag.split('.'), n = document.createElement(name || 'div'); if (cls.length) n.className = cls.join(' '); if (name === 'button') n.type = 'button';
  for (const [k, v] of Object.entries(props ?? {})) { if (v === undefined || v === null || v === false) continue; if (k.startsWith('on')) n.addEventListener(k.slice(2), v); else if (k === 'css') n.style.cssText = v; else if (k === 'text') n.textContent = v; else if (k === 'title' || k === 'aria-label' || k === 'placeholder') n.setAttribute(k, see(v)); else if (k === 'html') n.innerHTML = v; else n.setAttribute(k, v === true ? '' : v); }
  for (const c of kids.flat(3)) if (c !== null && c !== undefined && c !== false) n.append(see(c)); return n;
}
const PICK = 'button:not(:disabled),input,select,[tabindex="0"]';
export const focusables = root => [...root.querySelectorAll(PICK)].filter(e => e.offsetParent !== null || e.getClientRects().length);
// Va à l'élément le plus proche dans la direction demandée.
export function cross(root, dx, dy) {
  const list = focusables(root); if (!list.length) return false; const now = document.activeElement; if (!root.contains(now) || now === root) { list[0].focus(); return true; } const a = now.getBoundingClientRect(), x = a.left + a.width / 2, y = a.top + a.height / 2; let best = null, score = 1e9;
  for (const e of list) { if (e === now) continue; const b = e.getBoundingClientRect(), u = Math.max(b.left - x, x - b.right, 0) * Math.sign(b.left + b.width / 2 - x), v = Math.max(b.top - y, y - b.bottom, 0) * Math.sign(b.top + b.height / 2 - y), along = u * dx + v * dy, off = Math.abs(u * dy) + Math.abs(v * dx); if (along <= 2) continue; const s = along + off * 2.6; if (s < score) { score = s; best = e; } }
  if (!best) return false; best.focus(); best.scrollIntoView({ block: 'nearest', inline: 'nearest' }); return true;
}
const D = {
  pause: 'M8 5v14M16 5v14', moment: 'M12 3a9 9 0 1 0 .01 0M12 7v5l3 2', talk: 'M4 5h16v11h-9l-5 4v-4H4z', gift: 'M4 9h16v11H4zM12 9v11M4 13h16M12 9c-5 0-5-5-2-5 2 0 2 3 2 5 0-2 0-5 2-5 3 0 3 5-2 5', heart: 'M12 20 4 12a5 5 0 0 1 8-6 5 5 0 0 1 8 6z', star: 'm12 3 2.6 6 6.4.6-4.8 4.3 1.4 6.4L12 17l-5.6 3.3 1.4-6.4L3 9.6 9.4 9z',
  home: 'M3 11 12 4l9 7M6 9v11h12V9M10 20v-6h4v6', book: 'M4 5h7l1 1 1-1h7v14h-7l-1 1-1-1H4zM12 6v13', play: 'M7 4v16l13-8z', shop: 'M4 9h16l-1 11H5zM8 9a4 4 0 0 1 8 0', craft: 'm4 20 9-9M13 4l7 7-3 3-7-7zM4 20l2-4', lab: 'M9 3h6M10 3v6l-5 10h14L14 9V3M7 15h10', cross: 'M9 4h6v5h5v6h-5v5H9v-5H4V9h5z',
  cup: 'M7 4h10v6a5 5 0 0 1-10 0zM7 6H4c0 4 2 5 3 5M17 6h3c0 4-2 5-3 5M12 15v4M8 20h8', flag: 'M5 21V4h13l-3 4 3 4H5', moon: 'M20 14a8 8 0 1 1-9-10 7 7 0 0 0 9 10z', lock: 'M6 11h12v9H6zM8 11V8a4 4 0 0 1 8 0v3', duo: 'M8 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6M16 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6M2 20c0-7 12-7 12 0M12 15c4-4 10-1 10 5', up: 'M12 20V5M5 12l7-7 7 7', back: 'M20 12H5M11 5l-7 7 7 7', hanger: 'M12 8a2 2 0 1 0-2-2M12 8v2l9 7H3l9-7', film: 'M3 5h18v14H3zM7 5v14M17 5v14M3 10h4M3 14h4M17 10h4M17 14h4', fold: 'M4 6h6l2 2h8v11H4z', x: 'M5 5l14 14M19 5 5 19', check: 'm4 12 5 6L20 6'
};
export const icon = k => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('class', 'eico'); s.setAttribute('aria-hidden', 'true'); const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', D[k] ?? D.star); s.append(p); return s; };
export const button = (label, run, o = {}) => el(`button.ebtn${o.cls ? '.' + o.cls : ''}`, { onclick: run, disabled: o.off, title: o.title, 'aria-label': o.aria, 'data-first': o.first }, o.icon && icon(o.icon), el('span.bl', {}, label), o.note && el('small', {}, o.note), o.cost && el('span.cost', {}, o.cost));
const RES = { R01: '¢', R02: 'Fe', R03: '⚡', R04: '⚗', R05: '▣', R06: '◉', R07: '✦', R08: '✪' };
export const cost = c => Object.entries(c ?? {}).filter(([, v]) => v).map(([k, v]) => el(`i.res.${k}`, {}, `${num(v)} ${RES[k]}`));
export const bar = (v, max = 1) => el('span.ebar', {}, el('i', { css: `width:${Math.max(0, Math.min(100, v / max * 100))}%` }));
