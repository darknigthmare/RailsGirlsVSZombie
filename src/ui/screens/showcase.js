// Vitrine : armes alternatives, skins d'armes et tenues Legends. Tout se regarde avant d'être gagné ; les listes viennent des données (meta/specials.js).
import { h, raw, button, tabs, meter } from '../dom.js';
import { t, say } from '../text.js';
import { head, ARMS, has, beside, price, offerOf, buy } from './common.js';
import { lookOf } from '../look.js';
import { bible } from '../../sim/core.js';
import { LINES, LEGENDS, SKIN_FAMILIES, skinById, skinFits, conditions, look, news } from '../../meta/specials.js';

const GUNS = () => ({ ...ARMS, ...bible.weapons }); // relu à chaque fois : la vitrine suit les données
const tight = s => s.replace(/« /g, '«\u00a0').replace(/ »/g, '\u00a0»'); // un guillemet ne reste jamais seul à la ligne
const skinFamily = f => SKIN_FAMILIES[f] ?? { name: f, text: '' };
export const TABS = ['weapons', 'skins', 'legends'], SHOW = ['all', 'toearn', 'mine'];
const css = c => (typeof c === 'number' ? '#' + c.toString(16).padStart(6, '0') : c), swatch = colors => h`<span class="swatch">${colors.filter(c => c != null).map(c => h`<i style="background:${css(c)}"></i>`)}</span>`;
const listed = (ui, p) => LINES[p.tab]().filter(o => p.show === 'all' || (p.show === 'mine') === has(ui, o.kind, o.id));
const picked = p => { const all = LINES[p.tab](), id = p.id?.[p.tab]; return all.find(o => o.id === id) ?? all[0] ?? null; };
// Arme qui porte le skin à l'essai : la sienne si elle s'y prête, sinon la première.
const bearer = (ui, p) => [p.weapon, ui.app.options.weapon, 'W001'].find(w => GUNS()[w] && skinFits(w));
const STATS = ['power', 'rate', 'control'];
// Le même barème que le garage, l'origine sous l'alternative : la barre claire dit l'écart.
const versus = (w, b) => h`<dl class="against">${STATS.filter(k => Number.isFinite(w[k]) && Number.isFinite(b[k])).map(k => { const d = w[k] - b[k]; return h`<div><dt>${t('stat.' + k)}</dt><dd><span><i style="width:${Math.min(100, w[k])}%"></i><i class="was" style="width:${Math.min(100, b[k])}%"></i></span><b>${w[k]}</b><small>${d ? `${d > 0 ? '+' : '−'}${Math.abs(d)}` : '='}<span class="sr"> ${t('show.against', { name: b.name, n: b[k] })}</span></small></dd></div>`; })}</dl>`;

export const showcase = {
  id: 'showcase', title: 'menu.showcase', cls: 'sides',
  enter(ui, p) { if (!p.lit) ui.app.sound?.play?.('showcase'); p.lit = true; p.tab ??= LINES.weapons().length ? 'weapons' : 'skins'; p.show ??= 'all'; p.id ??= {}; if (p.id[p.tab]) look(ui.app.profile, p.id[p.tab]); },
  stage(ui, p) {
    const o = picked(p), margin = beside(ui.app.options, 320); if (!o) return { kind: 'none', set: 'garage', margin };
    if (p.tab === 'legends') return { kind: 'pilot', set: 'dock', margin, viewKey: 'showpilot', glide: true, spin: true, view: { yaw: 0.35, pitch: 0.04, dist: 4.7, y: 1.05, fov: 32 }, list: [{ hero: o.hero, look: { ...lookOf(ui.app, o.hero), costume: o.id, colors: null } }] };
    const skin = p.tab === 'skins', weapon = skin ? bearer(ui, p) : p.origin && GUNS()[o.base] ? o.base : o.id;
    return { kind: 'turret', set: 'ink', margin, alone: true, viewKey: 'showgun', view: { yaw: 0.2, pitch: 0.12, dist: 4.7, y: 1.35, fov: 40 }, platform: 'T001', weapon, paint: skin ? o.id : null };
  },
  view(ui, p) {
    const prof = ui.app.profile, fresh = new Set(news(prof).map(o => o.id)), all = LINES[p.tab](), rows = listed(ui, p), now = picked(p), by = {}; for (const o of rows) (by[o.family ?? ''] ??= []).push(o);
    return h`${head(ui, t('menu.showcase'))}<div class="left">${tabs(t('menu.showcase'), TABS.map(k => { const l = LINES[k](); return [k, t('show.' + k), l.length ? `${l.filter(o => has(ui, k, o.id)).length} / ${l.length}` : null]; }), p.tab)}
      <div class="seg wide" role="radiogroup" aria-label="${t('show.filter')}">${SHOW.map(k => h`<button role="radio" aria-checked="${String(k === p.show)}" data-act="show" data-arg="${k}">${t('show.f.' + k)}</button>`)}</div>
      <div class="picks" data-scroll="${'show' + p.tab}">${Object.entries(by).map(([f, l]) => h`${f && h`<h3>${skinFamily(f).name}</h3>`}<div class="grid tight">${l.map(o => this.tile(ui, o, now?.id === o.id, fresh.has(o.id)))}</div>`)}
        ${!rows.length && h`<p class="note">${t(!all.length ? 'show.soon' : p.show === 'mine' ? 'show.none' : 'show.allmine')}</p>`}</div></div>
      <aside class="right"><div class="panel" data-scroll="showd">${now ? this[p.tab](ui, p, now) : h`<p class="note">${t('show.soon')}</p>`}</div></aside>`;
  },
  tile(ui, o, on, fresh) {
    return h`<button class="tile ${has(ui, o.kind, o.id) ? '' : 'locked'}" data-act="see" data-arg="${o.id}" aria-pressed="${String(on)}">${o.kind !== 'weapons' && swatch((o.kind === 'skins' ? skinById : LEGENDS)[o.id].colors.slice(0, 4))}<b>${o.name}</b>${o.hero && h`<small>${o.hero}</small>`}${fresh && h`<small class="special">${t('show.new')}</small>`}</button>`;
  },
  // Comment l'obtenir, et où on en est. Sans condition écrite dans les données, on le dit.
  gain(ui, kind, id) {
    if (has(ui, kind, id)) return h`<p class="ok">${t('show.mine')}</p>`; const list = conditions(ui.app.profile, kind, id), o = offerOf(ui, kind, id);
    return h`<h3>${t('show.how')}</h3>${list.length ? h`${list.length > 1 && h`<p class="note">${t('show.any')}</p>`}<ul class="plain">${list.map(c => h`<li>${tight(say(c.text))}${c.beaten !== undefined ? h`<br><b>${t('show.level', { now: c.now, goal: c.goal })}</b>, ${t(c.beaten ? 'show.boss.yes' : 'show.boss.no')}` : c.goal && h` <b>${c.now} / ${c.goal}</b>`}${c.goal && h`${meter(c.now / c.goal, say(c.text), 'rose')}`}</li>`)}</ul>` : h`<p class="note">${t('show.nohow')}</p>`}${o && !o.locked && button('buy', h`${t('buy')} ${price(o.cost)}`, { arg: `${kind}:${id}`, cls: 'go small', off: !ui.app.profile.canPay(o.cost) })}`;
  },
  weapons(ui, p, o) {
    const w = GUNS()[o.id], b = GUNS()[o.base], own = has(ui, 'weapons', o.id), on = ui.app.options.weapon === o.id;
    return h`<h2>${o.name}</h2><p class="note">${o.hero && t('show.of', { name: o.hero })}</p><p>${w.text}.</p>${w.tip && h`<p class="note">${w.tip}.</p>`}${this.gain(ui, 'weapons', o.id)}${own && button('equip', t(on ? 'equipped' : 'equip'), { arg: o.id, cls: 'go', off: on })}
      ${b && h`<h3>${t('show.from', { name: b.name })}</h3>${versus(w, b)}<p class="note">${t('show.equal')}</p>${button('origin', t(p.origin ? 'show.seealt' : 'show.seebase', { name: p.origin ? o.name : b.name }), { cls: `ghost small ${p.origin ? 'on' : ''}` })}`}
      ${w.evolutions?.length > 0 && h`<h3>${t('load.evolution')}</h3><ul class="plain">${w.evolutions.map((e, i) => h`<li><b>${e.name}</b>, ${e.text}. <small>${t('mastery', { n: [5, 10, 15][i] })}</small></li>`)}</ul>`}`;
  },
  skins(ui, p, o) {
    const s = skinById[o.id], f = skinFamily(s.family), w = bearer(ui, p), d = ui.app.profile.data, own = has(ui, 'skins', o.id), on = d.weapons[w]?.paint === o.id, guns = Object.values(GUNS()).filter(x => skinFits(x.id) && has(ui, 'weapons', x.id));
    return h`<h2>${s.name}</h2><p class="note">${f.name}</p>${swatch(s.colors)}<p>${s.text}</p><p class="note">${f.text}</p>${this.gain(ui, 'skins', o.id)}
      <label class="field"><span class="name">${t('show.on')}</span><select data-in="weapon">${guns.map(x => h`<option value="${x.id}" ${x.id === w ? raw('selected') : ''}>${x.name}</option>`)}</select></label>
      ${own && d.weapons[w] && button('wear', t(on ? 'show.strip' : 'show.put', { name: GUNS()[w].name }), { arg: on ? '' : o.id, cls: on ? 'ghost' : 'go' })}<p class="note">${t('show.nobonus')}</p>`;
  },
  legends(ui, p, o) {
    const l = LEGENDS[o.id], own = has(ui, 'legends', o.id) && has(ui, 'heroes', o.hero), on = ui.app.profile.data.heroes[o.hero]?.costume === o.id;
    return h`<h2>${l.name}</h2><p class="note">${t('show.for', { name: o.hero })}</p>${swatch(l.colors)}<p>${l.text}</p>${this.gain(ui, 'legends', o.id)}${own && button('dress', t(on ? 'show.worn' : 'show.dress', { name: o.hero }), { arg: o.id, cls: 'go', off: on })}
      <div class="row">${button('shoot', t('menu.photo'), { cls: 'ghost small' })}${button('fit', t('show.fit'), { cls: 'ghost small' })}</div><p class="note">${t('show.single')}</p><p class="note">${t('show.nobonus')}</p>`;
  },
  redo(ui, p) { ui.app.scene3d(this.stage(ui, p)); ui.draw(); },
  on: {
    tab(ui, k, el, p) { p.tab = k; p.origin = false; showcase.redo(ui, p); }, show(ui, k, el, p) { p.show = k; ui.draw(); }, buy(ui, arg) { buy(ui, arg); },
    see(ui, id, el, p) { p.id[p.tab] = id; p.origin = false; look(ui.app.profile, id); showcase.redo(ui, p); },
    origin(ui, a, el, p) { p.origin = !p.origin; showcase.redo(ui, p); },
    equip(ui, id, el, p) { if (ui.app.options.weapon !== id) ui.app.choose('evolution', null); ui.app.choose('weapon', id); ui.toast(t('equipped.x', { name: GUNS()[id].name }), 'good'); lend(ui, id); showcase.redo(ui, p); },
    wear(ui, id, el, p) { const w = bearer(ui, p), gun = ui.app.profile.data.weapons[w]; if (!gun || (id && !has(ui, 'skins', id))) return; gun.paint = id || null; ui.app.profile.save(); ui.app.arm(ui.app.options); ui.toast(t(id ? 'show.put.ok' : 'show.strip.ok', { name: GUNS()[w].name }), 'good'); showcase.redo(ui, p); },
    dress(ui, id, el, p) { const hero = LEGENDS[id].hero, rec = ui.app.profile.data.heroes[hero]; if (!rec?.unlocked || !has(ui, 'legends', id)) return; Object.assign(rec, { costume: id, colors: null }); ui.app.profile.save(); ui.app.dress(); ui.toast(t('dress.taken', { name: hero }), 'good'); ui.draw(); },
    shoot(ui, a, el, p) { const o = picked(p); ui.go('photo', { hero: o.hero, look: showcase.stage(ui, p).list[0].look }); }, fit(ui, a, el, p) { const o = picked(p); ui.go('wardrobe', { hero: o.hero, look: showcase.stage(ui, p).list[0].look }); },
    input(ui, k, v, el, p) { if (k === 'weapon') { p.weapon = v; showcase.redo(ui, p); } }
  }
};
