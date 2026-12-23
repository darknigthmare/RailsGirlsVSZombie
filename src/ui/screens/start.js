// Démarrage : premier lancement, titre, menu principal, sauvegarde.
import { h, button, choice, download } from '../dom.js';
import { t, num } from '../text.js';
import { purse, head } from './common.js';
import { LEVELS } from '../settings.js';
import { lookOf, standard } from '../look.js';
import { bible } from '../../sim/core.js';

// Logo : pochoir coupé par un rail. Dessiné, donc identique partout.
export const logo = h`<svg class="logo" viewBox="0 0 640 250" role="img" aria-label="Dead Siege"><defs><mask id="cut"><rect width="640" height="250" fill="#fff"/><path d="M0 121H640M0 135H640" stroke="#000" stroke-width="5"/><path d="M96 0V250M236 0V250M377 0V250M517 0V250" stroke="#000" stroke-width="4"/></mask></defs>
  <g mask="url(#cut)"><text x="0" y="112" textLength="470">DEAD</text><text x="64" y="232" textLength="570">SIEGE</text></g><path class="track" d="M0 128H640"/></svg>`;

export const first = {
  id: 'first', title: 'first.title', cls: 'side',
  stage: ui => ({ kind: 'pilot', set: 'dock', margin: { left: Math.min(680, innerWidth * 0.55) }, viewKey: 'first', view: { yaw: 0.25, pitch: 0.03, dist: 4.2, y: 1, fov: 32 }, list: [{ hero: 'Ashley', look: { ...lookOf(ui.app, 'Ashley'), costume: standard('Ashley'), level: ui.app.options.level }, pose: 0 }] }),
  view(ui) {
    const o = ui.app.options, set = (k, list) => choice(t('set.' + k), 'set', list.map(v => [k + ':' + v, t(`val.${k}.${v}`), t(`val.${k}.${v}.x`)]), k + ':' + o[k], 'cards4');
    return h`<div class="column"><h1>${t('first.title')}</h1><p class="lead">${t('first.lead')}</p>
      <section><h2>${t('set.lang')}</h2>${choice(t('set.lang'), 'set', [['lang:fr', 'Français'], ['lang:en', 'English']], 'lang:' + o.lang, 'inline')}</section>
      <section><h2>${t('set.gore')}</h2>${set('gore', [0, 1, 2, 3])}</section><section><h2>${t('set.level')}</h2>${set('level', LEVELS)}</section>
      <section><h2>${t('first.comfort')}</h2><div class="checks"><label><input type="checkbox" data-in="subtitles" ${o.subtitles ? h`checked` : ''}> ${t('set.subtitles')}</label><label><input type="checkbox" data-in="calm" ${o.calm ? h`checked` : ''}> ${t('set.calm')}</label></div><p class="note">${t('first.flash')}</p></section>
      <div class="foot">${button('start', t('first.go'), { cls: 'go', focus: true })}<p class="note">${t('first.later')}</p></div></div>`;
  },
  on: {
    set(ui, arg) { const [k, v] = arg.split(':'); ui.app.option(k, k === 'gore' ? Number(v) : v); if (k === 'level') ui.app.scene3d(first.stage(ui)); ui.draw(); },
    input(ui, k, v) { ui.app.option(k, v); }, start(ui) { ui.app.options.seen = true; ui.app.save(); ui.title(); }
  },
  back() {}
};

export const title = {
  id: 'title', title: 'title.name', cls: 'clear',
  view(ui) {
    const s = ui.app.saved; return h`<div class="front">${logo}<p class="motto">${t('title.motto')}</p>
      <nav class="stack">${s && button('resume', h`${t('resume')} <small>${t('resume.at', { name: s.name, day: s.day })}</small>`, { cls: 'go' })}${button('siege', t('title.play'), { cls: s ? 'ghost' : 'go' })}${button('go', t('menu.title'), { arg: 'menu' })}</nav></div>
      ${ui.app.profile.notice && h`<p class="notice">${ui.app.profile.notice}</p>`}`;
  },
  on: { resume: ui => ui.app.resume(), siege: ui => ui.go('loadout', { config: { mode: 'MODE001', map: 'M001' } }) }, back() {}
};

const ENTRIES = ['campaign', 'modes', 'elysium', 'garage', 'market', 'wardrobe', 'photo', 'codex', 'records', 'options', 'save'];
export const menu = {
  id: 'menu', title: 'menu.title', cls: 'clear',
  view(ui, p) {
    const d = ui.app.profile.data, at = p.at ?? 'campaign', chapter = bible.chapters[Math.min(19, (d.campaign.chapter ?? 1) - 1)];
    const more = { campaign: t('menu.campaign.x', { n: chapter.number, name: chapter.name }), modes: t('menu.modes.x'), elysium: t('menu.elysium.x', { n: d.evening.moments }), garage: t('menu.garage.x', { n: Object.keys(d.weapons).length }), wardrobe: t('menu.wardrobe.x', { n: d.costumes.length }), codex: t('menu.codex.x', { n: Object.keys(d.codex.infected).length }) };
    return h`<header class="head">${button('back', t('back'), { cls: 'back' })}<div class="grow"></div>${purse(ui)}</header><nav class="line" aria-label="${t('menu.title')}">
      ${ui.app.saved && button('resume', t('resume'), { cls: 'stop' })}${ENTRIES.map(k => h`<button class="stop" data-act="open" data-arg="${k}" data-hover="${k}" ${k === at ? h`aria-current="true" data-focus` : ''}><b>${t('menu.' + k)}</b><small>${more[k] ?? t(`menu.${k}.x`)}</small></button>`)}</nav>`;
  },
  hover(ui, k, p) { if (!k || k === p.at) return; p.at = k; for (const b of ui.menu.querySelectorAll('.stop')) { if (b.dataset.arg === k) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); } ui.rail(); },
  on: { open(ui, k) { if (k === 'elysium') ui.app.elysium(); else ui.go(k); }, resume: ui => ui.app.resume() },
  back(ui) { ui.title(); }
};

export const save = {
  id: 'save', title: 'menu.save',
  view(ui) {
    const d = ui.app.profile.data; return h`${head(ui, t('menu.save'))}<div class="body narrow"><p class="lead">${t('save.lead')}</p>
      <dl class="facts"><div><dt>${t('save.runs')}</dt><dd>${num(d.stats.runs)}</dd></div><div><dt>${t('save.wins')}</dt><dd>${num(d.stats.wins)}</dd></div><div><dt>${t('save.kills')}</dt><dd>${num(d.stats.kills)}</dd></div></dl>
      <section class="panel"><h2>${t('save.export')}</h2><p>${t('save.export.x')}</p>${button('export', t('save.export'), { cls: 'go' })}</section>
      <section class="panel"><h2>${t('save.import')}</h2><p>${t('save.import.x')}</p><label class="ghost file">${t('save.pick')}<input type="file" accept=".json,application/json" data-in="file"></label></section>
      <section class="panel"><h2>${t('save.erase')}</h2><p>${t('save.erase.x')}</p>${button('erase', t('save.erase'), { cls: 'danger' })}</section></div>`;
  },
  on: {
    export(ui) { download('dead-siege-sauvegarde.json', new Blob([ui.app.profile.export()], { type: 'application/json' })); ui.toast(t('save.exported'), 'good'); },
    async input(ui, k, v, el) {
      const file = el.files?.[0]; if (!file) return; const text = await file.text(); el.value = '';
      if (!await ui.ask({ title: t('save.import'), text: t('save.import.sure', { name: file.name }), yes: t('save.import.yes') })) return;
      try { ui.app.profile.import(text); ui.app.dress(); ui.toast(t('save.imported'), 'good'); } catch { ui.toast(t('save.bad'), 'bad'); } ui.draw();
    },
    async erase(ui) { if (!await ui.ask({ title: t('save.erase'), text: t('save.erase.sure'), yes: t('save.erase.yes'), danger: true })) return; ui.app.profile.reset(); ui.app.abandon(); ui.toast(t('save.erased')); }
  }
};
