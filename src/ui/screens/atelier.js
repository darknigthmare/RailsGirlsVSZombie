// Atelier de tenue, onglet du dressing : partir d'une tenue, changer des pièces parmi celles des tenues possédées, et leurs matières. L'aperçu, les couleurs, les tenues enregistrées et « Porter » restent ceux du dressing.
import { h, raw, button } from '../dom.js';
import { t } from '../text.js';
import { has } from './common.js';
import { bible } from '../../sim/core.js';
import { isLegend } from '../../meta/specials.js';
import { toCode, fromCode } from '../../meta/atelier.js';
import { SLOTS, SOURCES, dye, fabricAt, fabricsShown, held, idOf, open, piecesAt, sourceAt, swap } from '../../render/pilots/compose.js';

const CLOTH = { coton: 'Coton', denim: 'Denim', cuir: 'Cuir', latex: 'Latex', vinyle: 'Vinyle', satin: 'Satin', dentelle: 'Dentelle', maille: 'Maille', tactique: 'Tactique', composite: 'Composite', metal: 'Métal', holo: 'Holographique', velours: 'Velours', fourrure: 'Fourrure' };
export const clothName = f => t('mat.' + CLOTH[f]);
const list = pieces => [...new Set(pieces.map(a => t('piece.' + a.kind)))].join(', '), cap = s => s.charAt(0).toUpperCase() + s.slice(1), name = id => bible.costumes[id].name;
// La phrase d'un refus, dans la langue du jeu.
export const reason = no => t('atelier.why.' + no.why, { a: no.a && t('piece.' + no.a), b: no.b && t('piece.' + no.b), zone: no.zone !== undefined && t('zone.' + no.zone) });
// Pièces proposées pour un emplacement : une ligne par coupe différente, celles qui se portent d'abord.
export function choices(ui, c, slot) {
  const seen = new Set([held(c, slot).map(a => a.text).join()]), out = []; if (sourceAt(c, slot) !== c.base) { const own = piecesAt(c.base, slot); if (own.length) { seen.add(own.map(a => a.text).join()); out.push({ id: c.base, own: true, pieces: own, ...swap(c, slot, c.base) }); } }
  for (const id of Object.keys(SOURCES)) { if (!has(ui, 'costumes', id)) continue; const pieces = piecesAt(id, slot), k = pieces.map(a => a.text).join(); if (!pieces.length || seen.has(k)) continue; seen.add(k); out.push({ id, pieces, ...swap(c, slot, id) }); }
  return out.sort((a, b) => !!a.no - !!b.no || !!b.own - !!a.own);
}
const now = p => open(p.look.costume), show = (ui, p, c, colors = p.look.colors) => { (p.past ??= []).push({ costume: p.look.costume, colors: p.look.colors }); if (p.past.length > 30) p.past.shift(); p.look = { ...p.look, costume: typeof c === 'string' ? c : idOf(c), colors }; p.no = null; };
const code = (ui, p) => h`<details class="share" ${p.code || p.codeWhy ? raw('open') : ''}><summary>${t('atelier.code')}</summary><p class="note">${t('atelier.code.x')}</p><label class="stackin"><span>${t('atelier.mycode')}</span><input type="text" class="keycode" readonly data-copy value="${toCode(p.look.costume, p.look.colors)}"></label>${button('copycode', t('atelier.copy'), { cls: 'ghost small' })}
  <label class="stackin"><span>${t('atelier.paste')}</span><input type="text" class="keycode" data-in="code" data-code maxlength="400" autocomplete="off" autocapitalize="off" spellcheck="false" value="${p.code ?? ''}" ${p.codeWhy ? raw('aria-invalid="true"') : ''}></label>${p.codeWhy && h`<p class="warn" role="alert">${t('atelier.code.' + p.codeWhy)}</p>`}${button('usecode', t('atelier.use'), { cls: 'small' })}</details>`;
export function atelier(ui, p) {
  if (isLegend(p.look.costume)) return h`<div class="picks"><p>${t('atelier.legend')}</p></div>`; const c = now(p); if (!c) return h`<div class="picks"><p class="note">${t('atelier.why.base')}</p></div>`;
  const changed = idOf(c) !== c.base || !!p.look.colors, tools = h`<div class="row tools">${p.slot && button('slot', t('atelier.back'), { cls: 'ghost small', arg: '' })}${button('origin', t('atelier.reset'), { cls: 'small', off: !changed })}${button('unpick', t('atelier.undo'), { cls: 'ghost small', off: !p.past?.length })}</div>${p.no && h`<p class="warn" role="alert">${p.no}</p>`}${p.also && h`<p class="note" role="status">${p.also}</p>`}`;
  if (!p.slot) return h`${tools}<div class="picks" data-scroll="slots"><p class="note">${t('atelier.intro')}</p><div class="grid tight">${SLOTS.map(s => { const l = held(c, s), from = sourceAt(c, s), f = c.mats[s]; return h`<button class="tile ${l.length ? '' : 'bare1'}" data-act="slot" data-arg="${s}" ${p.last === s ? raw('data-focus') : ''}><b>${t('part.' + s)}</b><small>${l.length ? cap(list(l)) : t('atelier.empty')}</small>${l.length > 0 && from !== c.base && h`<small class="special">${t('atelier.from', { name: name(from) })}</small>`}${f && h`<small class="special">${clothName(f)}</small>`}</button>`; })}</div>${code(ui, p)}</div>`;
  const s = p.slot, all = choices(ui, c, s), cloths = fabricsShown(c, s), on = fabricAt(c, s), l = held(c, s), out = l.length ? swap(c, s, null) : null, tile = (o, label, sub) => h`<button class="tile ${o.no ? 'cannot' : ''}" data-act="piece" data-arg="${o.id ?? ''}" aria-pressed="false"><b>${label}</b><small>${sub}</small>${o.no && h`<small class="why">${t('atelier.cannot')}</small>`}</button>`;
  return h`${tools}<div class="picks" data-scroll="${'slot' + s}"><h3>${t('part.' + s)}</h3>
    ${cloths.length > 0 ? h`<div class="chips fabrics" role="radiogroup" aria-label="${t('atelier.fabric')}">${cloths.map(f => h`<button role="radio" class="chip" aria-checked="${String(f === on)}" data-act="cloth" data-arg="${f}">${clothName(f)}</button>`)}</div>` : l.length > 0 && h`<p class="note">${t('atelier.fixed')}</p>`}
    <h3>${t('atelier.pieces')}</h3><div class="grid tight">${l.length > 0 && h`<button class="tile" data-act="slot" data-arg="${s}" aria-pressed="true" data-focus><b>${cap(list(l))}</b><small>${name(sourceAt(c, s))}</small></button>`}${out && s !== 'chaussures' && tile({ ...out, id: '' }, t('atelier.none'), t('part.' + s))}${all.map(o => tile(o, cap(list(o.pieces)), o.own ? h`${t('atelier.original')}, ${name(o.id)}` : name(o.id)))}</div>${!all.length && !l.length && h`<p class="note">${t('atelier.nothing')}</p>`}</div>`;
}
const put = (ui, p, r, redo) => { p.also = null; if (r.no) { p.no = reason(r.no); ui.app.sound?.play?.('error'); ui.draw(); return; } show(ui, p, r.c); if (r.also.length) p.also = t('atelier.also', { slots: [p.slot, ...r.also].map(s => t('part.' + s).toLowerCase()).join(', ') }); redo(ui, p); };
export const atelierOn = redo => ({
  slot(ui, s, el, p) { p.last = p.slot ?? p.last; p.slot = SLOTS.includes(s) ? s : null; p.no = p.also = null; ui.draw(); if (!ui.keys) return; const n = ui.menu?.querySelector('[data-focus]') ?? ui.menu?.querySelector('.picks button:not(.cannot)') ?? ui.menu?.querySelector('[data-act=slot]'); n?.focus({ preventScroll: true }); n?.scrollIntoView({ block: 'nearest' }); },
  piece(ui, id, el, p) { put(ui, p, swap(now(p), p.slot, id || null), redo); },
  cloth(ui, f, el, p) { const c = now(p); if (fabricAt(c, p.slot) !== f) { const plain = dye(c, p.slot, null); put(ui, p, fabricAt(plain.c, p.slot) === f ? plain : dye(c, p.slot, f), redo); } },
  origin(ui, a, el, p) { show(ui, p, now(p).base, null); p.also = null; redo(ui, p); },
  unpick(ui, a, el, p) { const was = p.past?.pop(); if (!was) return; p.look = { ...p.look, ...was }; p.no = p.also = null; redo(ui, p); },
  async copycode(ui) { const n = ui.menu.querySelector('[data-copy]'); n.select(); let ok = false; try { await navigator.clipboard.writeText(n.value); ok = true; } catch { try { ok = document.execCommand('copy'); } catch { /* reste la sélection */ } } ui.toast(t(ok ? 'save.copied' : 'save.nocopy'), ok ? 'good' : 'bad'); },
  usecode(ui, a, el, p) { p.code = ui.menu.querySelector('[data-code]')?.value ?? p.code ?? ''; const r = fromCode(p.code); p.codeWhy = r.why ?? null; if (r.why) { ui.draw(); return; } p.code = ''; show(ui, p, r.id, r.colors); p.also = null; ui.toast(t('atelier.used'), 'good'); redo(ui, p); }
});
