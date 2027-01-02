// Options, touches et pause.
import { h, button, tabs, meter } from '../dom.js';
import { t, tr } from '../text.js';
import { head, crisisName } from './common.js';
import { goalList, aim } from '../goals.js';
import { gate } from './adult.js';
import { deckButton } from './deck.js';
import { levelsFor } from '../look.js';
import { PAGES, valueOf, ACTIONS, bindingsOf, keyName, assisted } from '../settings.js';
import { bible } from '../../sim/core.js';

const label = (f, v) => tr(`val.${f.k}.${v}`) ?? (v === 'auto' ? t('val.quality.auto') : f.sub === 'scale' ? `${v} %` : f.sub === 'fps' ? t('val.fps', { n: v }) : tr(`val.quality.${v}`)) ?? String(v);
function field(f, o) {
  const v = valueOf(o, f), id = 'o-' + f.k, x = tr(`set.${f.k}.x`), name = h`<span class="name">${t('set.' + f.k)}${x && h`<small id="${id}-x">${x}</small>`}</span>`;
  if (f.kind === 'flag') return h`<label class="field">${name}<input type="checkbox" class="switch" data-in="${f.k}" ${v ? h`checked` : ''}></label>`;
  // Couper se fait d'un geste ; activer passe toujours par la page de confirmation.
  if (f.kind === 'gate') return h`<label class="field">${name}<input type="checkbox" class="switch" data-in="${f.k}" ${v ? h`checked` : ''}></label>`;
  if (f.kind === 'color') return h`<label class="field">${name}<input type="color" data-in="${f.k}" value="${v}"></label>`;
  if (f.kind === 'range') { const s = f.scale ?? 1; return h`<label class="field">${name}<span class="slide"><input type="range" min="${f.min}" max="${f.max}" step="${f.step}" value="${Math.round(v * s)}" data-in="${f.k}" aria-valuetext="${Math.round(v * s)} ${f.unit}"><output>${Math.round(v * s)} ${f.unit}</output></span></label>`; }
  const list = f.k === 'level' ? levelsFor(o) : f.list;
  if (f.list.length > 4) return h`<label class="field">${name}<select data-in="${f.k}">${f.list.map((q, i) => h`<option value="${i}" ${q === v ? h`selected` : ''}>${label(f, q)}</option>`)}</select></label>`;
  return h`<div class="field" role="radiogroup" aria-label="${t('set.' + f.k)}">${name}<span class="seg">${list.map((q, i) => h`<button role="radio" aria-checked="${String(q === v)}" data-act="pick" data-arg="${f.k}:${i}">${label(f, q)}</button>`)}</span></div>`;
}
const find = k => Object.values(PAGES).flat().find(f => f.k === k);
export const options = {
  id: 'options', title: 'menu.options',
  view(ui, p) {
    const o = ui.app.options, tab = p.tab ??= 'game', keys = tab === 'controls';
    return h`${head(ui, t('menu.options'))}${tabs(t('menu.options'), Object.keys(PAGES).map(k => [k, t('page.' + k)]), tab)}<div class="body fields" data-scroll="opt">${tab === 'content' && h`<p class="note">${t('page.content.x')}</p>`}${tab === 'view' && this.sample(o)}
      ${PAGES[tab].map(f => field(f, o))}${tab === 'image' && h`<p class="note" role="status">${t('page.image.now', { ...ui.app.imageNow() })}</p>${ui.app.needsReload && h`<p class="warn">${t('page.image.x')}</p>${button('reload', t('page.image.reload'), { cls: 'go small' })}`}`}${keys && this.keys(ui, o, p)}${assisted(o) && h`<p class="note">${t('set.assisted')}</p>`}<div class="foot">${button('reset', t('set.reset'))}</div></div>`;
  },
  sample: o => h`<div class="sample" aria-hidden="true"><svg viewBox="-40 -40 80 80"><circle r="31" class="ring"/><path d="${{ cross: 'M-11 0H-4M4 0H11M0-11V-4M0 4V11', dot: 'M-1.5 0h3', circle: 'M0-7a7 7 0 1 0 .01 0M-1 0h2', chevron: 'M-9 8 0 0 9 8M-1 0h2' }[o.reticle]}" stroke="${o.reticleColor}" transform="scale(${o.reticleSize / 100})"/></svg><span class="gen fine"><i style="height:100%"></i><b>100</b></span><span class="gen hurt"><i style="height:52%"></i><b>52</b></span><span class="gen crit"><i style="height:18%"></i><b>18</b><s>!</s></span></div>`,
  keys(ui, o, p) {
    const map = bindingsOf(o); return h`<h2>${t('keys.title')}</h2><p class="note">${t('keys.x')}</p><div class="keys">${Object.keys(ACTIONS).map(a => h`<div class="key"><span>${t('act.' + a)}</span>${[0, 1].map(i => h`<button data-act="bind" data-arg="${a}:${i}" class="${p.wait === a + ':' + i ? 'wait' : ''}">${p.wait === a + ':' + i ? t('keys.press') : keyName(map[a][i], o.layout)}</button>`)}</div>`)}</div>`;
  },
  on: {
    tab(ui, k, el, p) { p.tab = k; ui.draw(); },
    pick(ui, arg, el, p) { const [k, i] = arg.split(':'); ui.app.option(k, find(k).list[i]); ui.draw(); },
    input(ui, k, v, el) {
      const f = find(k); if (f.kind === 'gate') { if (v) ui.go('adult', { from: 'options' }); else { gate(ui, false); ui.draw(); } return; }
       if (f.kind === 'pick') v = f.list[v]; if (f.kind === 'range') { v = Number(v) / (f.scale ?? 1); const out = el.parentNode.querySelector('output'); out.textContent = `${el.value} ${f.unit}`; el.setAttribute('aria-valuetext', out.textContent); } ui.app.option(k, v); if (k === 'hints' && v) ui.app.option('learned', {}); if (f.kind !== 'range' && f.kind !== 'color') ui.draw(); },
    // Une touche déjà prise change de place avec l'ancienne : aucune action ne se retrouve muette.
    bind(ui, arg, el, p) {
      const [action, i] = arg.split(':'), c = ui.app.controls, o = ui.app.options; p.wait = arg; ui.draw(); ui.tell(t('keys.press'));
      const end = code => { c.capture = null; removeEventListener('pointerdown', mouse, true); clearInterval(poll); p.wait = null; if (code && code !== 'Escape' || (code === 'Escape' && action === 'pause')) { const map = bindingsOf(o), old = map[action][i] ?? null, next = Object.fromEntries(Object.entries(map).map(([a, l]) => [a, [...l]])); for (const l of Object.values(next)) l.forEach((v, n) => { if (v === code) l[n] = old; }); next[action][i] = code; ui.app.option('bindings', next); } setTimeout(() => ui.draw(), 0); };
      const mouse = e => { e.preventDefault(); e.stopPropagation(); const stop = x => { x.preventDefault(); x.stopPropagation(); }; for (const n of ['click', 'contextmenu', 'auxclick']) addEventListener(n, stop, { capture: true, once: true }); setTimeout(() => { for (const n of ['click', 'contextmenu', 'auxclick']) removeEventListener(n, stop, true); }, 300); end('Mouse' + e.button); };
      const poll = setInterval(() => { const pad = navigator.getGamepads?.().find?.(Boolean), n = pad?.buttons.findIndex(b => b.pressed) ?? -1; if (n >= 0) end('Pad' + n); }, 60); c.capture = end; setTimeout(() => addEventListener('pointerdown', mouse, true), 0);
    },
    reload: ui => { ui.app.store(); location.reload(); },
    async reset(ui, a, el, p) { if (!await ui.ask({ title: t('set.reset'), text: t('set.reset.x'), yes: t('set.reset') })) return; ui.app.resetOptions(PAGES[p.tab].map(f => f.k).concat(p.tab === 'controls' ? ['bindings'] : [])); ui.draw(); }
  }
};

export const pause = {
  id: 'pause', title: 'pause.title', cls: 'veil',
  view(ui) {
    const { app } = ui, g = app.game, goal = g.mode.objective?.(g), text = aim(goal), c = app.controls, keys = ['fire', 'reload', 'skill', 'signature', 'defend', 'swap', 'duo', 'super'];
    return h`<div class="column"><h1>${t('pause.title')}</h1><p class="lead">${bible.modes[g.mode.id]?.name}, ${bible.maps[g.map.id]?.name}. ${t('crisis.is', { name: crisisName(g.crisis) })}</p>
      <nav class="row">${button('resume', t('pause.resume'), { cls: 'go', focus: true })}${button('go', t('menu.options'), { arg: 'options' })}${deckButton(g)}${!app.remote && button('restart', t('pause.restart'))}${g.second && button('go', t(app.remote ? 'coop.now' : 'coop.invite'), { arg: 'coop' })}${button('quit', t('pause.quit'))}</nav>
      <section class="panel"><h2>${t('pause.goal')}</h2><p>${text || t(g.phase === 'boss' ? 'pause.boss' : 'pause.charge')}</p>${goal?.list && goalList(goal.list)}${g.rules.chargeTarget < 1e6 && g.rules.gens.length > 0 && g.phase !== 'boss' && h`${meter(g.charge / g.rules.chargeTarget, t('charge'), 'rose')}<p class="note">${t('hud.charge', { n: Math.floor(g.charge / g.rules.chargeTarget * 100) })}</p>`}</section>
      ${c.device !== 'touch' && !(app.touch && c.device === 'mouse') && h`<section class="panel"><h2>${t('keys.title')}</h2><div class="keys small">${keys.map(k => h`<div class="key"><span>${t('act.' + k)}</span><kbd>${c.key(k)}</kbd></div>`)}</div></section>`}${app.tooLong && h`<p class="note">${t('resume.long')}</p>`}${!app.tooLong && app.journal?.near && h`<p class="note">${t('resume.near')}</p>`}</div>`;
  },
  on: {
    resume: ui => ui.app.pause(false),
    async restart(ui) { if (await ui.ask({ title: t('pause.restart'), text: t('pause.restart.x'), yes: t('pause.restart') })) { const { calendar, walls, threat0, arms, gaps, crate, rampart, breach, rhythm, ...c } = ui.app.config; ui.app.start(c); } },
    async quit(ui) { if (await ui.ask({ title: t('pause.quit'), text: t('pause.quit.x'), yes: t('pause.quit') })) { ui.app.store(); ui.app.home(); } }
  },
  back(ui) { ui.app.pause(false); }
};
