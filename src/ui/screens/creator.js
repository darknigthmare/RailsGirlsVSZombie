// Créateur : l'apparence d'une héroïne, retouchée ou remplacée par une recrue. Aperçu en direct, apparences gardées, code court à partager.
// Rien ici ne touche aux règles du jeu ; les bornes adultes sont celles du modèle (render/pilots/creator.js).
import { h, raw, button, tabs } from '../dom.js';
import { t, lang } from '../text.js';
import { EN_GROUPS, EN_SLIDERS, EN_TINTS } from '../text/creator.js';
import { head, has, beside } from './common.js';
import { ahead, lookOf } from '../look.js';
import { bible } from '../../sim/core.js';
import { SLIDERS, TINTS, formOf, randomLook } from '../../render/pilots/creator.js';
import { RECRUIT_AGE, OLDEST, NAME, LOOKS, cleanForm, cleanName, cleanAge, complexion, sameForm, toCode, fromCode } from '../../meta/form.js';

const words = text => new Set(text.split(' ')), SIMPLE = words('taille epaules hanches buste bras machoire longueur pommettes nez levres inclinaison ouverture sourcilEpais blush peau longueurs iris levres');
const DETAILED = words('jambes cou ceinture cuisses mollets angle mentonLarge menton joues maturite nezLarge arete pointe boucheLarge cupidon coins ecart yeuxLarge cils pli sourcilHaut sourcilPente arche fard racines meches sourcils ongles');
export const DETAILS = ['simple', 'detailed', 'expert'], TABS = { body: ['Proportions', 'Silhouette'], face: ['Visage', 'Nez', 'Bouche'], eyes: ['Yeux', 'Sourcils'], colors: ['Maquillage', 'Cheveux'], mine: [] };
export const within = (id, detail) => detail === 'expert' || SIMPLE.has(id) || (detail === 'detailed' && DETAILED.has(id));
const name = s => (lang() === 'en' ? EN_SLIDERS[s.id] : s.name), group = g => (lang() === 'en' ? EN_GROUPS[g] : g), shade = id => (lang() === 'en' ? EN_TINTS[id] : TINTS[id][0]);
const blank = () => ({ off: false, sliders: {}, colors: {}, recruit: null }), copyOf = f => ({ ...blank(), ...structuredClone(f ?? {}) }), percent = v => { const n = Math.round((v ?? 0) * 100); return n ? `${n > 0 ? '+' : '−'}${Math.abs(n)}` : '0'; };
const hex = n => '#' + n.toString(16).padStart(6, '0'), tint = (hero, id) => { const [, key, at] = TINTS[id], v = formOf(hero)[key]; return at === undefined ? v : v[at]; };
const looks = ui => { const d = ui.app.profile.data; d.wardrobe ??= {}; return (d.wardrobe.looks ??= []); }, count = SLIDERS.length + Object.keys(TINTS).length;
const mode = f => (f.recruit ? 'recruit' : f.off ? 'origin' : 'retouched'), radios = (label, act, list, value) => h`<div class="seg wide" role="radiogroup" aria-label="${label}">${list.map(v => h`<button role="radio" aria-checked="${String(v === value)}" data-act="${act}" data-arg="${v}">${t('creator.' + v)}</button>`)}</div>`;
// Un curseur tiré à zéro ne compte pas comme un réglage.
const chance = () => cleanForm(randomLook())?.sliders ?? {};
export const calledIn = (hero, form) => (form?.recruit && !form.off ? form.recruit.name || t('creator.unnamed') : hero);

export const creator = {
  id: 'creator', title: 'menu.creator', cls: 'sides',
  enter(ui, p) { p.hero ??= ui.app.options.hero; p.tab ??= 'face'; p.detail ??= 'simple'; p.past ??= []; if (!p.form) p.form = copyOf(ui.app.profile.data.heroes[p.hero]?.form); },
  leave(ui, p) { clearTimeout(this.wait); p.typing = false; },
  look(ui, p) { return { ...lookOf(ui.app, p.hero), ...(p.outfit?.hero === p.hero && p.outfit.look), form: p.form }; },
  stage(ui, p) {
    const far = p.far ?? p.tab === 'body', view = far ? { yaw: 0.3, pitch: 0.03, dist: 4.3, y: 1, fov: 32 } : { yaw: 0.25, pitch: 0.02, dist: 1.5, y: 1.5, fov: 34 };
    return { kind: 'pilot', set: 'rose', margin: beside(ui.app.options, 320), viewKey: 'creator' + far, glide: true, view, list: [{ hero: p.hero, look: this.look(ui, p) }] };
  },
  // Un seul essayage à la fois : pendant qu'un visage se prépare, seul le dernier réglage demandé attend son tour.
  show(ui, p, delay = 0) { this.want = p; clearTimeout(this.wait); this.wait = setTimeout(() => { if (this.busy) this.again = true; else this.turn(ui); }, delay); },
  async turn(ui) {
    this.busy = true; try { do { this.again = false; await ahead(this.want.hero, this.look(ui, this.want), ui.app.options); } while (this.again); } finally { this.busy = false; }
    if (ui.now === this) ui.app.scene3d(this.stage(ui, ui.p));
  },
  // Retient l'état d'avant, puis change et montre.
  change(ui, p, make) { p.past.push(JSON.stringify([p.hero, p.form])); if (p.past.length > 30) p.past.shift(); p.typing = false; make(); this.show(ui, p); ui.draw(); },
  view(ui, p) {
    const f = p.form, all = Object.values(bible.heroes);
    return h`${head(ui, t('menu.creator'))}<div class="left"><div class="casting"><select data-in="hero" aria-label="${t('load.hero')}">${all.map(x => h`<option ${x.name === p.hero ? raw('selected') : ''}>${x.name}</option>`)}</select>${radios(t('creator.who'), 'mode', ['origin', 'retouched', 'recruit'], mode(f))}</div>
      ${tabs(t('menu.creator'), Object.keys(TABS).map(k => [k, t('creator.' + k), k === 'mine' ? looks(ui).length || null : null]), p.tab)}<div class="picks" data-scroll="${'cr' + p.tab}">${p.tab === 'mine' ? this.mine(ui, p) : f.off && !f.recruit ? h`<p class="note">${t('creator.origin.x', { name: p.hero })}</p>` : this.settings(ui, p)}</div></div>
      <aside class="right"><div class="panel">${this.sheet(ui, p)}</div></aside>`;
  },
  settings(ui, p) {
    const f = p.form, rows = TABS[p.tab].map(g => [g, SLIDERS.filter(s => s.group === g && within(s.id, p.detail))]), tints = p.tab === 'colors' ? Object.keys(TINTS).filter(id => within(id, p.detail)) : [], shown = SLIDERS.filter(s => within(s.id, p.detail)).length + Object.keys(TINTS).filter(id => within(id, p.detail)).length;
    const zero = (id, label, off) => button('zero', h`<span aria-hidden="true">↺</span><span class="sr">${t('creator.zero', { name: label })}</span>`, { arg: id, cls: 'ghost small nil', off });
    return h`${radios(t('creator.detail'), 'detail', DETAILS, p.detail)}<p class="note dialnote">${t(shown === count ? 'creator.all' : 'creator.shown', { n: shown, all: count })}</p>
      ${tints.length > 0 && h`<h3>${t('creator.colors')}</h3><p class="note">${t('creator.colors.x')}</p>${tints.map(id => h`<div class="field dial"><label><span class="name">${shade(id)}</span><input type="color" data-in="${'c:' + id}" value="${hex(f.colors[id] ?? tint(p.hero, id))}"></label>${zero('c:' + id, shade(id), f.colors[id] === undefined)}</div>`)}`}
      ${rows.filter(r => r[1].length).map(([g, list]) => h`<h3>${group(g)}</h3>${list.map(s => { const v = f.sliders[s.id] ?? 0; return h`<div class="field dial"><label><span class="name">${name(s)}</span><span class="slide"><input type="range" min="-100" max="100" step="${p.detail === 'expert' ? 1 : 5}" value="${Math.round(v * 100)}" data-in="${'s:' + s.id}" aria-valuetext="${v ? percent(v) : t('creator.neutral')}"><output>${percent(v)}</output></span></label>${zero('s:' + s.id, name(s), !v)}</div>`; })}`)}`;
  },
  mine(ui, p) {
    const all = looks(ui), form = cleanForm({ ...p.form, off: false });
    return h`<label class="field"><span class="name">${t('creator.label')}</span><input type="text" data-in="label" maxlength="${NAME}" autocomplete="off" value="${p.label ?? ''}"></label>${button('keep', t('creator.keep'), { cls: 'go small', off: !form || all.length >= LOOKS })}${!form ? h`<p class="note">${t('creator.empty')}</p>` : all.length >= LOOKS && h`<p class="note">${t('creator.full')}</p>`}
      ${all.map((e, i) => h`<div class="field"><button class="item" data-act="load" data-arg="${i}"><span><b>${e.name || calledIn(e.hero, e.form)}</b><small>${e.hero}, ${t('creator.' + mode(e.form)).toLowerCase()}</small></span></button>${button('drop', h`${t('creator.drop')}<span class="sr"> ${e.name || e.hero}</span>`, { arg: i, cls: 'ghost small' })}</div>`)}${!all.length && h`<p class="note">${t('creator.none')}</p>`}
      <h3>${t('creator.code')}</h3><p class="note">${t('creator.code.x')}</p>${form && h`<label class="stackin"><span>${t('creator.mycode')}</span><textarea class="keycode" readonly data-copy rows="3">${toCode(p.hero, form)}</textarea></label>${button('copy', t('creator.copy'))}`}
      <label class="stackin"><span>${t('creator.paste')}</span><input type="text" class="keycode" data-in="code" data-code maxlength="400" autocomplete="off" autocapitalize="off" spellcheck="false" value="${p.code ?? ''}" ${p.why ? raw('aria-invalid="true"') : ''}></label>${p.why && h`<p class="warn" role="alert">${t('creator.why.' + p.why)}</p>`}${button('use', t('creator.use'))}`;
  },
  sheet(ui, p) {
    const f = p.form, m = mode(f), mine = has(ui, 'heroes', p.hero), same = sameForm(f, ui.app.profile.data.heroes[p.hero]?.form), far = p.far ?? p.tab === 'body';
    return h`<h2>${calledIn(p.hero, f)}</h2><p class="note">${t(`creator.${m}.x`, { name: p.hero })}</p>${m === 'recruit' && h`<label class="field"><span class="name">${t('creator.name')}</span><input type="text" data-in="name" maxlength="${NAME}" autocomplete="off" value="${f.recruit.name}"></label><label class="field"><span class="name">${t('creator.age', { a: RECRUIT_AGE, b: OLDEST })}</span><input type="number" data-in="age" min="${RECRUIT_AGE}" max="${OLDEST}" value="${f.recruit.age}"></label>`}
      ${mine ? button('take', t(same ? 'creator.same' : 'creator.take'), { cls: 'go', off: same }) : h`<p class="warn">${t('creator.locked', { name: p.hero })}</p>`}
      <div class="row">${button('random', t('creator.random'), { cls: 'ghost small' })}${button('undo', t('creator.undo'), { cls: 'ghost small', off: !p.past.length })}${button('far', t(far ? 'dress.face' : 'dress.body'), { cls: 'ghost small' })}</div>${button('reset', t('creator.reset'), { cls: 'ghost small', off: !Object.keys(f.sliders).length && !Object.keys(f.colors).length })}
      <p class="note">${t('creator.norules')}</p>`;
  },
  on: {
    tab(ui, k, el, p) { p.tab = k; delete p.far; p.why = null; ui.app.scene3d(creator.stage(ui, p)); ui.draw(); }, detail(ui, k, el, p) { p.detail = k; ui.draw(); }, far(ui, a, el, p) { p.far = !(p.far ?? p.tab === 'body'); ui.app.scene3d(creator.stage(ui, p)); ui.draw(); },
    // Passer d'un mode à l'autre garde les réglages : on compare sans rien perdre.
    mode(ui, m, el, p) { if (m === mode(p.form)) return; creator.change(ui, p, () => { const f = p.form; if (m === 'recruit') { p.form = { ...f, off: false, recruit: p.who ?? { name: '', age: RECRUIT_AGE } }; if (!Object.keys(f.sliders).length) p.form.sliders = chance(); } else { if (f.recruit) p.who = f.recruit; p.form = { ...f, off: m === 'origin', recruit: null }; } }); },
    zero(ui, id, el, p) { const [a, k] = id.split(':'); creator.change(ui, p, () => { p.form = copyOf(p.form); delete p.form[a === 's' ? 'sliders' : 'colors'][k]; }); },
    reset(ui, a, el, p) { creator.change(ui, p, () => { p.form = { ...p.form, sliders: {}, colors: {} }; }); },
    random(ui, a, el, p) { creator.change(ui, p, () => { p.form = { ...p.form, off: false, sliders: chance() }; }); },
    undo(ui, a, el, p) { const was = p.past.pop(); if (!was) return; [p.hero, p.form] = JSON.parse(was); p.typing = false; creator.show(ui, p); ui.draw(); },
    take(ui, a, el, p) { const d = ui.app.profile.data.heroes[p.hero]; if (!d?.unlocked) return; d.form = cleanForm(p.form); ui.app.profile.save(); ui.app.dress(); ui.toast(t('creator.taken', { name: p.hero }), 'good'); ui.draw(); },
    keep(ui, a, el, p) { const l = looks(ui), form = cleanForm({ ...p.form, off: false }); if (!form || l.length >= LOOKS) return; l.push({ hero: p.hero, name: cleanName(p.label), form }); p.label = ''; ui.app.profile.save(); ui.toast(t('creator.kept'), 'good'); ui.draw(); },
    load(ui, i, el, p) { const e = looks(ui)[i]; if (e) creator.change(ui, p, () => { p.hero = e.hero; p.form = copyOf(cleanForm(e.form)); }); }, drop(ui, i) { looks(ui).splice(Number(i), 1); ui.app.profile.save(); ui.draw(); },
    async copy(ui) { const n = ui.menu.querySelector('[data-copy]'); n.select(); let ok = false; try { await navigator.clipboard.writeText(n.value); ok = true; } catch { try { ok = document.execCommand('copy'); } catch { /* reste la sélection */ } } ui.toast(t(ok ? 'save.copied' : 'save.nocopy'), ok ? 'good' : 'bad'); },
    use(ui, a, el, p) { p.code = ui.menu.querySelector('[data-code]')?.value ?? p.code ?? ''; const r = fromCode(p.code); p.why = r.why ?? null; if (r.why) { ui.draw(); return; } p.code = ''; creator.change(ui, p, () => { p.hero = r.hero; p.form = copyOf(r.form); }); ui.toast(t('creator.used'), 'good'); },
    input(ui, k, v, el, p) {
      const [a, id] = k.split(':'); if (a === 'hero') { creator.change(ui, p, () => { p.hero = v; p.form = copyOf(ui.app.profile.data.heroes[v]?.form);}); return; } if (a === 'label' || a === 'code') { p[a] = v; return; }
      if (a === 'name' || a === 'age') { if (!p.form.recruit) return; p.form.recruit = { ...p.form.recruit, [a]: a === 'name' ? cleanName(v) : cleanAge(v) }; ui.draw(); return; }
      // Un glissement entier compte pour un seul pas en arrière.
      if (p.typing !== k) { p.past.push(JSON.stringify([p.hero, p.form])); if (p.past.length > 30) p.past.shift(); p.typing = k; } const f = p.form = copyOf(p.form), nil = el.closest('.dial')?.querySelector('.nil');
      if (a === 's') { const n = Math.min(100, Math.max(-100, Math.round(Number(v)))) / 100; if (n) f.sliders[id] = n; else delete f.sliders[id]; const out = el.parentNode.querySelector('output'); if (out) out.textContent = percent(n); el.setAttribute('aria-valuetext', n ? percent(n) : t('creator.neutral')); if (nil) nil.disabled = !n; }
      else if (a === 'c' && /^#[\da-f]{6}$/i.test(v)) { const n = parseInt(v.slice(1), 16); f.colors[id] = id === 'peau' ? complexion(n) : n; if (nil) nil.disabled = false; }
      const panel = ui.menu.querySelector('.right .panel'); if (panel) panel.innerHTML = creator.sheet(ui, p).raw; creator.show(ui, p, 90);
    }
  }
};
