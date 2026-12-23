// Jouer à deux : même machine, ou à distance par un code d'invitation et un code de réponse.
import { h, raw, button, embedded } from '../dom.js';
import { t, tr } from '../text.js';
import { head, has, ARMS } from './common.js';
import { bible } from '../../sim/core.js';
import { available } from '../../net/rtc.js';
import { helperOf } from '../../net/signal.js';
import { DELAY } from '../../net/lockstep.js';

const STEP = 1000 / 60, load = () => import('../../net/remote.js');
const area = (p, k, label) => h`<textarea data-code="${k}" aria-label="${label}" spellcheck="false" autocomplete="off">${p[k] ?? ''}</textarea>`, keep = (ui, p) => { for (const n of ui.menu.querySelectorAll('[data-code]')) p[n.dataset.code] = n.value; const v = ui.menu.querySelector('[data-helper]'); if (v) p.helper = v.value; };
const given = (p, title) => h`<section class="panel"><h2>${title}</h2>${p.code ? h`<textarea readonly data-mine aria-label="${t('coop.code')}">${p.code}</textarea><div class="row">${button('copy', t('coop.copy'), { cls: 'go', focus: true })}</div>` : h`<p class="note">${t(p.err ? 'coop.err.' + p.err : 'coop.making')}</p>`}</section>`;
const status = p => h`<p id="coop-now" role="status" class="${p.err ? 'warn' : 'note'}">${p.err ? t('coop.err.' + p.err) : p.now ? t(p.now, p.with) : ''}</p>`;
const delay = r => { const s = r?.session, v = s?.auto !== false ? 'auto' : String(s.lag); return h`<label class="field"><span class="name">${t('coop.delay')}<small>${t('coop.delay.x')}</small></span><select data-in="delay"><option value="auto">${t('coop.auto')}</option>${[2, 3, 4, 5, 6, 8, 10, 12, 15, DELAY.max].map(n => h`<option value="${n}" ${v === String(n) ? raw('selected') : ''}>${t('coop.steps', { n, ms: Math.round(n * STEP) })}</option>`)}</select></label>`; };
export const coop = {
  id: 'coop', title: 'coop.title',
  enter(ui, p) { p.hero ??= ui.app.options.hero === 'Raven' ? 'Ashley' : 'Raven'; p.weapon ??= 'W009'; p.step ??= p.lost ? 'lost' : ui.app.remote ? 'play' : 'choose'; if (p.step === 'lost') p.err = p.why; },
  view(ui, p) {
    const o = ui.app.options, top = head(ui, t('coop.title')), r = ui.app.coop, wrap = v => h`${top}<div class="body narrow coop" data-scroll="coop">${v}</div>`, warn = h`<ul class="plain"><li>${t('coop.net')}</li><li>${t('coop.ip')}</li></ul>`;
    if (p.step === 'play') return wrap(h`<section class="panel"><h2>${t('coop.now')}</h2><p>${t('coop.now.x')}</p>${delay(r)}</section><div class="foot">${button('back', t('back'), { cls: 'go', focus: true })}</div>`);
    if (p.step === 'lost') { const host = r?.host; return wrap(h`<h2>${t('coop.lost.' + p.lost)}</h2><p class="lead">${p.why ? t('coop.err.' + p.why) : t(host ? 'coop.lost.host' : 'coop.lost.guest')}</p><nav class="stack">${p.why ? '' : button(host ? 'host' : 'guest', t(host ? 'coop.host' : 'coop.guest'), { cls: 'go', focus: true })}${host && button('alone', t('coop.alone'))}${button('quit', t('coop.leave'))}</nav>`); }
    if (p.step === 'host') return wrap(h`${given(p, t('coop.host.1'))}<section class="panel"><h2>${t('coop.host.2')}</h2>${area(p, 'reply', t('coop.host.2'))}<div class="row">${button('paste', t('coop.paste'), { arg: 'reply' })}${button('connect', t('coop.connect'), { cls: 'go', off: !p.code })}${button('host', t('coop.restart'))}</div></section>${status(p)}${warn}`);
    if (p.step === 'guest') return wrap(h`<section class="panel"><h2>${t('coop.guest.1')}</h2>${area(p, 'offer', t('coop.guest.1'))}<div class="row">${button('paste', t('coop.paste'), { arg: 'offer', focus: !p.code })}${button('reply', t('coop.reply'), { cls: 'go' })}</div></section>${p.code && given(p, t('coop.guest.2'))}${status(p)}${warn}`);
    const no = !available() ? 'missing' : null, seated = ui.app.local && ui.app.game?.second, weapons = Object.keys(bible.weapons).filter(id => has(ui, 'weapons', id));
    return wrap(h`<p class="lead">${t('coop.lead')}</p>${!seated && h`<section class="panel"><h2>${t('coop.here')}</h2><p>${t('coop.here.x')}</p>
      <label class="field"><span class="name">${t('coop.hero')}</span><select data-in="hero">${Object.values(bible.heroes).filter(x => has(ui, 'heroes', x.name)).map(x => h`<option value="${x.name}" ${x.name === p.hero ? raw('selected') : ''}>${x.name}</option>`)}</select></label>
      <label class="field"><span class="name">${t('coop.weapon')}</span><select data-in="weapon">${weapons.map(id => h`<option value="${id}" ${id === p.weapon ? raw('selected') : ''}>${ARMS[id]?.name ?? id}</option>`)}</select></label><div class="foot">${button('here', t('coop.here.go'), { cls: 'go', focus: true })}</div></section>`}
      <section class="panel"><h2>${t('coop.far')}</h2><p>${t('coop.far.x')}</p>${warn}${!seated && h`<p>${t('coop.gear', { hero: o.hero, weapon: ARMS[o.weapon]?.name ?? '' })} ${t('coop.fair')}</p>`}${ui.app.saved && !seated && h`<p class="warn">${t('coop.replace')}</p>`}${no && h`<p class="warn">${t('coop.err.missing')}</p>`}${!no && embedded() && h`<p class="warn">${t('coop.err.blocked')}</p>`}
        <div class="foot">${button('host', t(seated ? 'coop.invite' : 'coop.host'), { cls: 'go', off: !!no, focus: !!seated })}${!seated && button('guest', t('coop.guest'), { off: !!no })}${!seated && button('go', t('coop.change'), { arg: 'loadout' })}</div>
        <details><summary>${t('coop.helper')}</summary><p class="note">${t('coop.helper.x')}</p><input type="text" data-helper value="${p.helper ?? ''}" placeholder="stun:…" aria-label="${t('coop.helper')}" spellcheck="false" autocomplete="off"></details></section>`);
  },
  // Suivi de la connexion : seule la ligne d'état change, pour ne pas effacer un code en cours de collage.
  tell(ui, p, now, more, err = null) { p.now = now; p.with = more; p.err = err; if (ui.now !== coop || ui.p !== p) return; const n = ui.menu.querySelector('#coop-now'); if (n) { n.outerHTML = status(p).raw; ui.tell(err ? t('coop.err.' + err) : t(now, more)); } else if (err) ui.draw(); },
  async make(ui, p, host) {
    keep(ui, p); const helper = helperOf(p.helper); if (p.helper?.trim() && !helper) { ui.toast(t('coop.helper.bad'), 'bad'); return null; } const { Remote } = await load(), a = ui.app; let r = a.coop;
    const status = (k, d) => { const q = r.page; if (k === 'failed') coop.tell(ui, q, null, null, 'failed'); else if (k === 'refused') coop.tell(ui, q, null, null, d ?? 'bad'); else if (k === 'hello') coop.tell(ui, q, 'coop.joining'); else if (k === 'sync') coop.tell(ui, q, 'coop.sync'); else if (k === 'replay') coop.tell(ui, q, 'coop.replay', { n: Math.round(d * 100) }); };
    if (!r || r.host !== host || r.session.state === 'refused') { r?.leave(); const seated = host && a.local && a.game?.second ? { game: a.game, journal: a.journal } : null; r = a.coop = new Remote(a, { host, helper, status, resume: seated }); } r.helper = helper; r.page = p; return r;
  },
  on: {
    input(ui, k, v, el, p) { if (k === 'delay') { const s = ui.app.coop?.session; if (!s) return; s.auto = v === 'auto'; s.lag = v === 'auto' ? undefined : Number(v); if (s.lock && s.lag) s.lock.delay = s.lag; } else p[k] = v; },
    here(ui, a, el, p) { ui.app.start({ mode: 'MODE011', partner: null, second: { hero: p.hero, weapon: p.weapon, platform: 'T001', armor: 'ARM02' } }); },
    async host(ui, a, el, p) { const r = await coop.make(ui, p, true); if (!r) return; Object.assign(p, { step: 'host', code: null, reply: '', err: null, now: null }); ui.draw(true); try { p.code = await r.invite(); p.now = 'coop.waitreply'; } catch (e) { p.err = tr('coop.err.' + e.code) ? e.code : 'blocked'; } if (ui.p === p) ui.draw(true); },
    guest(ui, a, el, p) { keep(ui, p); Object.assign(p, { step: 'guest', code: null, offer: '', err: null, now: null }); ui.draw(true); },
    async reply(ui, a, el, p) { keep(ui, p); const r = await coop.make(ui, p, false); if (!r) return; coop.tell(ui, p, 'coop.making'); try { p.code = await r.join(p.offer); p.err = null; p.now = 'coop.waithost'; } catch (e) { p.code = null; p.err = tr('coop.err.' + e.code) ? e.code : 'blocked'; } if (ui.p === p) ui.draw(true); },
    async connect(ui, a, el, p) { keep(ui, p); try { await ui.app.coop.answer(p.reply); coop.tell(ui, p, 'coop.joining'); } catch (e) { coop.tell(ui, p, null, null, tr('coop.err.' + e.code) ? e.code : 'broken'); } },
    async copy(ui) { const n = ui.menu.querySelector('[data-mine]'); n.select(); let ok = false; try { await navigator.clipboard.writeText(n.value); ok = true; } catch { try { ok = document.execCommand('copy'); } catch { /* reste la sélection */ } } ui.toast(t(ok ? 'coop.copied' : 'coop.nocopy'), ok ? 'good' : 'bad'); },
    async paste(ui, k, el, p) { const n = ui.menu.querySelector(`[data-code="${k}"]`); try { n.value = (await navigator.clipboard.readText()).slice(0, 2000); keep(ui, p); } catch { ui.toast(t('coop.nopaste'), 'bad'); } n.focus(); },
    alone(ui) { ui.app.coop.alone(); }, quit(ui) { const r = ui.app.coop; r?.leave(); ui.app.home(); }
  },
  back(ui, p) { if (p.step === 'lost') return; if (p.step === 'host' || p.step === 'guest') { const r = ui.app.coop; if (r && !r.old) r.leave(); if (r?.old) Object.assign(p, { step: 'lost', err: null }); else p.step = 'choose'; ui.draw(true); return; } ui.pop(); }
};
