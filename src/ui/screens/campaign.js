// Campagne : plan de l'Aorte (20 stations, cinq lignes), missions secondaires et briefing.
import { h, raw, button } from '../dom.js';
import { t, num } from '../text.js';
import { icon } from '../icons.js';
import { head, purse, price, crisisName } from './common.js';
import { bible, heroByName } from '../../sim/core.js';
import { meta } from '../meta.js';
import { portrait } from '../stage.js';
import { lookOf } from '../look.js';

// Position des stations sur le plan, en pour cent. Une ligne par acte.
export const STOPS = [[9, 26], [20, 14], [31, 26], [31, 44], [20, 56], [9, 70], [20, 84], [33, 84], [42, 68], [42, 48], [51, 34], [62, 22], [73, 12], [86, 20], [92, 37], [81, 50], [70, 60], [81, 76], [68, 87], [55, 74]];
const ACTS = [4, 8, 12, 16, 20];
// Angles à 45 degrés entre deux stations, comme sur un plan de métro.
const leg = ([a, b], [c, d]) => { const x = c - a, y = d - b, k = 1.0, s = Math.min(Math.abs(x), Math.abs(y)); return Math.abs(x) > Math.abs(y) ? `H${(c - Math.sign(x) * s * k).toFixed(1)}L${c} ${d}` : `V${(d - Math.sign(y) * s * k).toFixed(1)}L${c} ${d}`; };
export const line = (from, to) => `M${STOPS[from].join(' ')}` + STOPS.slice(from + 1, to + 1).map((p, i) => leg(STOPS[from + i], p)).join('');

export const reached = d => Math.max(1, d.campaign.chapter ?? 1);
const missionsOf = map => (meta('missions').MISSIONS ?? []).filter(m => m.map === map);
export const campaign = {
  id: 'campaign', title: 'menu.campaign',
  view(ui, p) {
    const d = ui.app.profile.data, open = reached(d), n = p.n ??= Math.min(20, open), c = bible.chapters[n - 1], map = bible.maps[c.map], done = !!d.campaign.done[n], civil = d.campaign.civilians, list = missionsOf(c.map);
    return h`${head(ui, t('menu.campaign'), purse(ui))}<div class="body two wide-left"><div class="plan"><div class="metro"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        ${ACTS.map((e, i) => { const s = i ? ACTS[i - 1] - 1 : 0; return h`<path class="way" d="${line(s, e - 1)}"/><path class="way act${i}${open > s ? ' lit' : ''}" d="${line(s, Math.min(e - 1, Math.max(s, open - 1)))}"/>`; })}</svg>
        ${STOPS.map(([x, y], i) => { const k = i + 1, ch = bible.chapters[i], lock = k > open; return h`<button class="stop ${d.campaign.done[k] ? 'done' : lock ? 'locked' : 'now'} ${x > 78 ? 'west' : ''}" style="left:${x}%;top:${y}%" data-act="stop" data-arg="${k}" aria-current="${String(k === n)}" ${k === n ? raw('data-focus') : ''}><i>${k}</i><span>${lock ? t('campaign.unknown') : bible.maps[ch.map].name}</span></button>`; })}</div>
        <p class="note">${t('campaign.civil', { saved: num(civil.saved), total: num(civil.total) })} ${t('campaign.archives', { n: d.campaign.archives.length })}</p></div>
      <aside class="panel detail" data-scroll="camp"><p class="note">${c.act}</p><h2>${n > open ? t('campaign.unknown') : c.name}</h2>${n > open ? h`<p>${t('campaign.locked', { n: n - 1 })}</p>` : h`<p class="lead">${c.situation}.</p>
        <dl class="facts"><div><dt>${t('map')}</dt><dd>${map.name}</dd></div><div><dt>${t('campaign.mechanic')}</dt><dd>${c.mechanic}</dd></div><div><dt>${t('campaign.boss')}</dt><dd>${done || n < open ? c.boss : t('campaign.boss.x')}</dd></div>
          <div><dt>${t('campaign.recruit')}</dt><dd>${c.recruits.join(', ') || t('none')}</dd></div>${done && h`<div><dt>${t('campaign.learned')}</dt><dd>${c.learned}</dd></div>`}</dl>
        <div class="row">${button('brief', done ? t('campaign.again') : t('campaign.brief'), { arg: n, cls: 'go' })}</div>
        <h3>${t('campaign.missions')}</h3>${!list.length && h`<p class="note">${t('campaign.nomissions')}</p>`}${list.map(m => h`<button class="item" data-act="mission" data-arg="${m.id}" ${done ? '' : raw('disabled')}><span><b>${m.name}</b><small>${m.type}. ${m.goal}</small></span>${d.campaign.missions[m.id] ? icon('check', 'ok') : price(m.reward)}</button>`)}${!done && list.length > 0 && h`<p class="note">${t('campaign.after')}</p>`}`}</aside></div>`;
  },
  on: { stop(ui, n, el, p) { p.n = Number(n); ui.draw(); }, brief: (ui, n) => ui.go('briefing', { chapter: Number(n) }), mission: (ui, id) => ui.go('briefing', { mission: id }) }
};

export const briefing = {
  id: 'briefing', title: 'brief.title', cls: 'side',
  stage(ui, p) { const hero = speaker(p); return { ...portrait(hero, lookOf(ui.app, hero)), set: 'library', margin: { left: Math.min(620, innerWidth * 0.52) }, viewKey: 'brief' + hero }; },
  view(ui, p) {
    const c = p.chapter && bible.chapters[p.chapter - 1], m = p.mission && meta('missions').missionById?.(p.mission), map = bible.maps[(c || m).map], hero = speaker(p), said = c && meta('campaign').briefing?.(p.chapter, ui.app.profile);
    const lines = said?.length ? said : [{ who: hero, text: c ? `${c.situation}.` : m.text }, ...(c ? [{ who: hero, text: t('brief.mechanic', { text: c.mechanic.toLowerCase() }) }] : [])];
    return h`${head(ui, (c || m).name)}<div class="column"><p class="note">${c ? c.act : m.type}</p><div class="talk">${lines.map(l => h`<p><b>${l.who}</b> ${l.text}</p>`)}</div>
      <dl class="facts"><div><dt>${t('map')}</dt><dd>${map.name}, ${map.light.toLowerCase()}</dd></div><div><dt>${t('brief.terrain')}</dt><dd>${map.effect}</dd></div><div><dt>${t('brief.use')}</dt><dd>${map.interaction}</dd></div><div><dt>${t('brief.weather')}</dt><dd>${map.weatherText}</dd></div><div><dt>${t('pause.goal')}</dt><dd>${m ? m.goal : t('brief.goal', { boss: c.boss })}</dd></div></dl>
      <div class="foot">${button('ready', t('brief.go'), { cls: 'go', focus: true })}</div></div>`;
  },
  on: {
    ready(ui, a, el, p) {
      const boss = n => Object.values(bible.bosses).find(b => b.name === n)?.id; if (p.mission) { const m = meta('missions').missionById(p.mission); ui.go('loadout', { config: { mode: 'MODE001', map: m.map, mission: structuredClone(m) }, title: m.name }); return; }
      const c = bible.chapters[p.chapter - 1]; ui.go('loadout', { config: meta('campaign').chapterConfig?.(p.chapter, ui.app.profile) ?? { mode: 'MODE002', chapter: p.chapter, map: c.map, boss: boss(c.boss) }, title: c.name });
    }
  }
};
function speaker(p) { const n = p.chapter ?? Number(meta('missions').missionById?.(p.mission)?.chapter ?? 1), own = meta('missions').missionById?.(p.mission)?.hero; if (own) return own; const names = bible.chapters[n - 1].recruits.filter(r => heroByName(r)); return names[0] ?? 'Victoria'; }
export { crisisName };
