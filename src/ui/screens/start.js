// Démarrage : premier lancement, titre, menu principal, sauvegarde.
import { h, raw, button, choice, download, embedded } from '../dom.js';
import { t, num, setLang } from '../text.js';
import { purse, head, has } from './common.js';
import { LINES, news, toTell } from '../../meta/specials.js';
import { lookOf, standard, levelsFor } from '../look.js';
import { meta } from '../meta.js';
import { bible } from '../../sim/core.js';
import { bundle, copies, copy, drop, open, putRun, runOk, works } from '../../meta/vault.js';
import { VERSION } from '../../meta/profile.js';
import { VERSION as JOURNAL } from '../journal.js';
import { COMMANDS, MENU } from '../commands.js';
import { defaults, restore } from '../settings.js';

// Logo : lettres de pochoir coupées par un rail. Tracées à la main, donc identiques partout.
const GLYPH = {
  D: [80, 'M0 0H50L70 20V80L50 100H0ZM24 24V76H40L46 70V30L40 24Z'], E: [74, 'M0 0H64V24H24V38H56V62H24V76H64V100H0Z'], A: [80, 'M20 0H50L70 20V100H46V68H24V100H0V20ZM30 24 24 30V46H46V30L40 24Z'],
  S: [78, 'M16 0H66V24H24V38H52L68 54V84L52 100H0V76H44V62H16L0 46V16Z'], I: [34, 'M0 0H24V100H0Z'], G: [78, 'M18 0H68V24H30L24 30V70L30 76H44V62H36V44H68V84L52 100H18L0 82V18Z']
};
const word = (text, x, y) => [...text].map(c => { const p = raw(`<path fill-rule="evenodd" d="${GLYPH[c][1]}" transform="translate(${x} ${y})"/>`); x += GLYPH[c][0]; return p; });
export const logo = h`<svg class="logo" viewBox="0 0 400 222" role="img" aria-label="Dead Siege"><defs><mask id="cut"><rect width="400" height="222" fill="#fff"/><path d="M0 50H400M0 172H400" stroke="#000" stroke-width="3.5"/></mask></defs>
  <g mask="url(#cut)">${word('DEAD', 0, 0)}${word('SIEGE', 58, 122)}</g><path class="track" d="M0 111H400"/></svg>`;

export const first = {
  id: 'first', title: 'first.title', cls: 'side',
  stage: ui => ({ kind: 'pilot', set: 'dock', margin: { left: Math.min(680, innerWidth * 0.55) }, viewKey: 'first', view: { yaw: 0.25, pitch: 0.03, dist: 4.2, y: 1, fov: 32 }, list: [{ hero: 'Ashley', look: { ...lookOf(ui.app, 'Ashley'), costume: standard('Ashley'), level: ui.app.options.level }, pose: 0 }] }),
  view(ui) {
    const o = ui.app.options, set = (k, list) => choice(t('set.' + k), 'set', list.map(v => [k + ':' + v, t(`val.${k}.${v}`), t(`val.${k}.${v}.x`)]), k + ':' + o[k], 'cards4');
    return h`<div class="column"><h1>${t('first.title')}</h1><p class="lead">${t('first.lead')}</p>
      <section><h2>${t('set.lang')}</h2>${choice(t('set.lang'), 'set', [['lang:fr', 'Français'], ['lang:en', 'English']], 'lang:' + o.lang, 'inline')}</section>
      <section><h2>${t('set.gore')}</h2>${set('gore', [0, 1, 2, 3])}</section><section><h2>${t('set.level')}</h2>${set('level', levelsFor(o))}</section>
      <section><h2>${t('first.comfort')}</h2><div class="checks"><label><input type="checkbox" data-in="subtitles" ${o.subtitles ? h`checked` : ''}> ${t('set.subtitles')}</label><label><input type="checkbox" data-in="calm" ${o.calm ? h`checked` : ''}> ${t('set.calm')}</label></div><p class="note">${t('first.flash')}</p></section>
      <div class="foot">${button('start', t('first.go'), { cls: 'go', focus: true })}<p class="note">${t('first.later')}</p></div></div>`;
  },
  on: {
    set(ui, arg) { const [k, v] = arg.split(':'); ui.app.option(k, k === 'gore' ? Number(v) : v); if (k === 'level') ui.app.scene3d(first.stage(ui)); ui.draw(); },
    input(ui, k, v) { ui.app.option(k, v); }, start(ui) { ui.app.options.seen = true; ui.app.save(); if (ui.app.options.adultAsked) ui.title(); else ui.go('adult', { from: 'first' }, { reset: true }); }
  },
  back() {}
};

export const title = {
  id: 'title', title: 'title.name', cls: 'clear',
  view(ui) {
    const s = ui.app.saved; return h`<div class="front">${logo}<p class="motto">${t('title.motto')}</p>
      <nav class="stack">${s && button('resume', h`${t('resume')} <small>${t('resume.at', { name: s.name, day: s.day })}</small>`, { cls: 'go' })}${button('siege', t('title.play'), { cls: s ? 'ghost' : 'go' })}${button('go', t('menu.title'), { arg: 'menu' })}</nav></div>
      ${!ui.app.options.adultAsked && ui.app.options.heldLevel ? h`<aside class="notice"><p>${t('adult.held')}</p><div class="row">${button('go', t('adult.see'), { arg: 'adult', cls: 'ghost small' })}${button('hush', t('adult.keep'), { cls: 'ghost small' })}</div></aside>` : ui.app.profile.notice && h`<aside class="notice"><p>${t(ui.app.profile.notice)}</p><div class="row">${button('go', t('save.notice.see'), { arg: 'save', cls: 'ghost small' })}</div></aside>`}`;
  },
  on: { hush(ui) { ui.app.option('adultAsked', true); ui.draw(); }, resume: ui => ui.app.resume(), siege: ui => ui.go('loadout', { config: { mode: 'MODE001', map: 'M001' } }) }, back() {}
};

// Ce qu'on veut savoir de la recherche avant d'y descendre : en cours, puis achevé.
function labs(ui) { const { RESEARCH = [], researchState } = meta('research'); if (!researchState) return t('menu.research.x', { n: 0 }); const all = RESEARCH.map(r => researchState(ui.app.profile, r.id).state), run = all.filter(s => s === 'active').length; return run ? t('menu.research.run', { n: run }) : t('menu.research.x', { n: all.filter(s => s === 'done').length }); }

// Vitrine : ce qui vient d'être gagné, sinon le compte.
function shelf(ui) { const n = news(ui.app.profile).length, all = Object.values(LINES).flatMap(f => f()); return n ? t('menu.showcase.new', { n }) : t('menu.showcase.x', { n: all.filter(o => has(ui, o.kind, o.id)).length, m: all.length }); }
const ENTRIES = ['campaign', 'modes', 'elysium', 'research', 'garage', 'showcase', 'market', 'wardrobe', 'creator', 'photo', 'codex', 'records', 'options', 'save'];
export const menu = {
  id: 'menu', title: 'menu.title', cls: 'clear',
  // Une annonce, une seule fois, pour ce qui a été gagné depuis la dernière visite.
  enter(ui) { const l = toTell(ui.app.profile); if (l.length) { ui.toast(t(l.length > 1 ? 'show.won.n' : 'show.won', { name: l[0].name, n: l.length }), 'good'); ui.app.sound?.earned?.(l); } },
  view(ui, p) {
    const d = ui.app.profile.data, at = p.at ?? 'campaign', chapter = bible.chapters[Math.min(19, (d.campaign.chapter ?? 1) - 1)];
    const more = { campaign: t('menu.campaign.x', { n: chapter.number, name: chapter.name }), modes: t('menu.modes.x'), elysium: t('menu.elysium.x', { n: d.evening.moments }), research: labs(ui), garage: t('menu.garage.x', { n: Object.keys(d.weapons).length, m: Object.keys(bible.weapons).length }), wardrobe: t('menu.wardrobe.x', { n: d.costumes.filter(id => bible.costumes[id]).length }), showcase: shelf(ui), codex: t('menu.codex.x', { n: Object.keys(d.codex.infected).length }) };
    return h`<header class="head">${button('back', t('back'), { cls: 'back' })}<div class="grow"></div>${purse(ui)}</header><nav class="line" aria-label="${t('menu.title')}">
      ${ui.app.saved && button('resume', t('resume'), { cls: 'stop' })}${ENTRIES.map(k => h`<button class="stop" data-act="open" data-arg="${k}" data-hover="${k}" ${k === at ? h`aria-current="true" data-focus` : ''}><b>${t('menu.' + k)}</b><small>${more[k] ?? t(`menu.${k}.x`)}</small></button>`)}</nav>`;
  },
  hover(ui, k, p) { if (!k || k === p.at) return; p.at = k; for (const b of ui.menu.querySelectorAll('.stop')) { if (b.dataset.arg === k) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); } ui.rail(); },
  // La recherche vit dans Elysium : on y descend et le panneau s'ouvre tout de suite.
  on: { async open(ui, k) { if (k === 'elysium') ui.app.elysium(); else if (k === 'research') (await ui.app.elysium())?.show?.('research'); else ui.go(k); }, resume: ui => ui.app.resume() },
  back(ui) { ui.title(); }
};

// Le fichier porte la progression, la partie en cours et les options.
const pack = ui => bundle({ profile: ui.app.profile, options: ui.app.options, at: new Date().toISOString() });
// Remplace la progression, après confirmation. Rend vrai si c'est fait. L'accord sur le contenu adulte se donne sur chaque appareil : un fichier ne l'ouvre jamais.
async function bring(ui, text, name) {
  const o = open(text, { version: VERSION }), a = ui.app; if (o.why) { ui.toast(t('save.bad.' + o.why), 'bad'); return false; }
  const run = o.run && runOk(o.run, JOURNAL, [...MENU, ...Object.keys(COMMANDS)]) ? o.run : null;
  if (!await ui.ask({ title: t('save.import'), text: t(run ? 'save.import.sure.run' : 'save.import.sure', { name }), yes: t('save.import.yes') })) return false;
  try { a.profile.import(text); } catch (e) { ui.toast(t('save.bad.' + (e.why ?? 'broken')), 'bad'); return false; }
  putRun(run); a.savedRun = undefined;
  if (o.options) { const mine = a.options, next = restore({ ...o.options, adult: mine.adult, adultAsked: mine.adultAsked, heldLevel: mine.heldLevel }, defaults()); for (const k of Object.keys(next)) if (!['adult', 'adultAsked', 'heldLevel', 'seen'].includes(k) && JSON.stringify(next[k]) !== JSON.stringify(mine[k])) a.option(k, next[k], true); setLang(a.options.lang); a.save(); }
  a.dress(); ui.toast(t(o.run && !run ? 'save.imported.norun' : 'save.imported'), o.run && !run ? 'bad' : 'good'); ui.draw(); return true;
}
const about = c => (c.why === 'newer' ? t('save.copies.newer') : c.why ? t('save.copies.broken') : t('save.copies.x', { runs: num(c.runs ?? 0), n: c.chapter ?? 1 }));
export const save = {
  id: 'save', title: 'menu.save',
  view(ui, p) {
    const d = ui.app.profile.data, list = copies(VERSION); return h`${head(ui, t('menu.save'))}<div class="body narrow"><p class="lead">${t('save.lead')}</p>${ui.app.profile.notice && h`<p class="warn">${t(ui.app.profile.notice)}</p>`}${!works() && h`<p class="warn">${t('save.nostore')}</p>`}
      <dl class="facts"><div><dt>${t('save.runs')}</dt><dd>${num(d.stats.runs)}</dd></div><div><dt>${t('save.wins')}</dt><dd>${num(d.stats.wins)}</dd></div><div><dt>${t('save.kills')}</dt><dd>${num(d.stats.kills)}</dd></div></dl>
      <section class="panel"><h2>${t('save.export')}</h2><p>${t('save.export.x')}</p>${button('export', t('save.export'), { cls: 'go' })}${p.text && h`<p class="note">${t('save.copy.x')}</p><textarea readonly data-copy aria-label="${t('save.export')}">${p.text}</textarea>${button('copy', t('save.copy'))}`}</section>
      <section class="panel"><h2>${t('save.import')}</h2><p>${t('save.import.x')}</p><label class="ghost file">${t('save.pick')}<input type="file" accept=".json,application/json" data-in="file"></label> ${button('paste', t('save.paste'), { cls: 'ghost' })}${p.paste && h`<textarea data-paste placeholder="${t('save.paste.x')}" aria-label="${t('save.paste')}"></textarea>${button('use', t('save.import.yes'), { cls: 'go' })}`}</section>
      ${list.length > 0 && h`<section class="panel"><h2>${t('save.copies')}</h2><p>${t('save.copies.lead')}</p><ul class="plain copies">${list.map(c => h`<li><b>${t('save.copy.' + c.kind)}</b><small>${about(c)}</small><div class="row">${c.ok && button('restore', t('save.copies.use'), { arg: c.kind, cls: 'ghost small' })}${button('take', t('save.export'), { arg: c.kind, cls: 'ghost small' })}${c.kind !== 'precedente' && button('forget', t('save.copies.drop'), { arg: c.kind, cls: 'ghost small' })}</div></li>`)}</ul></section>`}
      <section class="panel"><h2>${t('save.erase')}</h2><p>${t('save.erase.x')}</p>${button('erase', t('save.erase'), { cls: 'danger' })}</section></div>`;
  },
  give(ui, p, text, name) { if (embedded()) { p.text = text; ui.draw(); ui.menu.querySelector('[data-copy]').select(); return; } download(name, new Blob([text], { type: 'application/json' })); ui.toast(t('save.exported'), 'good'); },
  on: {
    export(ui, a, el, p) { save.give(ui, p, pack(ui), 'dead-siege-sauvegarde.json'); }, take(ui, kind, el, p) { save.give(ui, p, copy(kind) ?? '', `dead-siege-${kind}.json`); },
    async restore(ui, kind) { const text = copy(kind); if (text) await bring(ui, text, t('save.copy.' + kind)); },
    async forget(ui, kind) { if (!await ui.ask({ title: t('save.copies.drop'), text: t('save.copies.sure', { name: t('save.copy.' + kind) }), yes: t('save.copies.drop'), danger: true })) return; drop(kind); ui.draw(); },
    async input(ui, k, v, el) {
      const file = el.files?.[0]; if (!file) return; const text = await file.text(); el.value = '';
      await bring(ui, text, file.name);
    },
    async copy(ui) { const n = ui.menu.querySelector('[data-copy]'); n.select(); let ok = false; try { await navigator.clipboard.writeText(n.value); ok = true; } catch { try { ok = document.execCommand('copy'); } catch { /* reste la sélection */ } } ui.toast(t(ok ? 'save.copied' : 'save.nocopy'), ok ? 'good' : 'bad'); },
    paste(ui, a, el, p) { p.paste = !p.paste; ui.draw(); ui.menu.querySelector('[data-paste]')?.focus(); },
    async use(ui, a, el, p) { const text = ui.menu.querySelector('[data-paste]').value.trim(); if (text && await bring(ui, text, t('save.pasted'))) { p.paste = false; ui.draw(); } },
    async erase(ui) { if (!await ui.ask({ title: t('save.erase'), text: t('save.erase.sure'), yes: t('save.erase.yes'), danger: true })) return; ui.app.profile.reset(); ui.app.abandon(); ui.toast(t('save.erased')); }
  }
};
