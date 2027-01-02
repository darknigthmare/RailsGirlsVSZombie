// Campagne : plan de l'Aorte (20 stations, cinq lignes), missions secondaires et briefing.
import { h, raw, button, facts } from '../dom.js';
import { say, t, num } from '../text.js';
import { icon } from '../icons.js';
import { head, purse, price, crisisName } from './common.js';
import { bible, heroByName } from '../../sim/core.js';
import { meta } from '../meta.js';
import { portrait, WIDE } from '../stage.js';
import { lookOf } from '../look.js';

// Position des stations sur le plan, en pour cent. Une ligne par acte.
export const STOPS = [[9, 26], [20, 14], [31, 26], [31, 44], [20, 56], [9, 70], [17, 84], [35, 84], [42, 68], [42, 50], [51, 35], [62, 22], [73, 12], [86, 20], [92, 37], [81, 50], [70, 60], [81, 76], [68, 87], [55, 74]];
const ACTS = [4, 8, 12, 16, 20];
// Angles à 45 degrés entre deux stations, comme sur un plan de métro.
const leg = ([a, b], [c, d]) => { const x = c - a, y = d - b, k = 1.0, s = Math.min(Math.abs(x), Math.abs(y)); return Math.abs(x) > Math.abs(y) ? `H${(c - Math.sign(x) * s * k).toFixed(1)}L${c} ${d}` : `V${(d - Math.sign(y) * s * k).toFixed(1)}L${c} ${d}`; };
export const line = (from, to) => `M${STOPS[from].join(' ')}` + STOPS.slice(from + 1, to + 1).map((p, i) => leg(STOPS[from + i], p)).join('');

const act = c => c.act.replace(' — ', ' : ');
// La fiche écrit « MET01, 02, 03 » : on montre les noms.
const skies = s => s.replace(/(MET)?(?<!\d)(0\d|10)\b/g, (_, m, n) => (at => at ? (m ? at.name : at.name.toLowerCase()) : n)(bible.weather['MET' + n]));
export const reached = d => Math.max(1, d.campaign.chapter ?? 1);
const missionsOf = (ui, map) => meta('campaign').missionsOf?.(ui.app.profile, map) ?? [];
export const campaign = {
  id: 'campaign', title: 'menu.campaign',
  view(ui, p) {
    const d = ui.app.profile.data, open = reached(d), n = p.n ??= Math.min(20, open), c = bible.chapters[n - 1], map = bible.maps[c.map], done = !!d.campaign.done[n], civil = d.campaign.civilians, echoes = n <= open ? meta('campaign').chapters?.(ui.app.profile)[n - 1].echoes ?? [] : [], list = missionsOf(ui, c.map), pick = done && (meta('campaign').CHOICES ?? []).find(x => x.chapter === n), ends = done && n === 20 ? meta('campaign').endingsOpen?.(ui.app.profile) ?? [] : [];
    return h`${head(ui, t('menu.campaign'), purse(ui))}<div class="body two wide-left"><div class="plan"><div class="metro"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        ${ACTS.map((e, i) => { const s = i ? ACTS[i - 1] - 1 : 0; return h`<path class="way" d="${line(s, e - 1)}"/><path class="way act${i}${open > s ? ' lit' : ''}" d="${line(s, Math.min(e - 1, Math.max(s, open - 1)))}"/>`; })}</svg>
        ${STOPS.map(([x, y], i) => { const k = i + 1, ch = bible.chapters[i], lock = k > open; return h`<button class="stop ${d.campaign.done[k] ? 'done' : lock ? 'locked' : 'now'} ${x > 78 ? 'west' : ''}" style="left:${x}%;top:${y}%" data-act="stop" data-arg="${k}" aria-current="${String(k === n)}" ${k === n ? raw('data-focus') : ''}><i>${k}</i><span class="${lock ? 'sr' : ''}">${lock ? t('campaign.unknown') : bible.maps[ch.map].name}</span></button>`; })}</div>
        <p class="note">${civil.total > 0 && t('campaign.civil', { saved: num(civil.saved), total: num(civil.total) })} ${t('campaign.archives', { n: d.campaign.archives.length })}</p></div>
      <aside class="panel detail" data-scroll="camp"><p class="note">${act(c)}</p><h2>${n > open ? t('campaign.unknown') : c.name}</h2>${n > open ? h`<p>${t('campaign.locked', { n: n - 1 })}</p>` : h`<p class="lead">${c.situation}.</p>
        <dl class="facts"><div><dt>${t('map')}</dt><dd>${map.name}</dd></div><div><dt>${t('campaign.mechanic')}</dt><dd>${c.mechanic}</dd></div><div><dt>${t('campaign.boss')}</dt><dd>${done || n < open ? c.boss : t('campaign.boss.x')}</dd></div>
          <div><dt>${t('campaign.recruit')}</dt><dd>${c.recruits.join(', ') || t('none')}</dd></div>${done && h`<div><dt>${t('campaign.learned')}</dt><dd>${c.learned}</dd></div>`}</dl>
        ${echoes.length > 0 && h`<h3>${t('campaign.echoes')}</h3><dl class="facts">${echoes.map(e => h`<div><dt>${e.name}</dt><dd>${e.text}</dd></div>`)}</dl>`}
        ${pick && h`<h3>${t('campaign.choice')}</h3><p>${pick.question}</p><div class="stack">${pick.options.map(x => h`<button class="item" data-act="choose" data-arg="${pick.id}:${x.id}" aria-pressed="${String(d.campaign.choices[pick.id] === x.id)}"><span><b>${x.name}</b><small>${x.text}</small></span></button>`)}</div>`}
        ${ends.length > 0 && h`<h3>${t('campaign.endings')}</h3><div class="stack">${ends.map(e => h`<button class="item" data-act="ending" data-arg="${e.id}" ${e.open ? '' : raw('disabled')}><span><b>${e.secret && !e.seen ? t('campaign.secret') : e.name}</b><small>${e.secret && !e.seen ? '' : e.condition}</small></span>${e.seen && icon('check', 'ok')}</button>`)}</div>`}
        <div class="row">${button('brief', done ? t('campaign.again') : t('campaign.brief'), { arg: n, cls: 'go' })}</div>
        <h3>${t('campaign.missions')}</h3>${!list.length && h`<p class="note">${t('campaign.nomissions')}</p>`}${list.map(m => h`<button class="item" data-act="mission" data-arg="${m.id}" ${m.state === 'locked' ? raw('disabled') : ''}><span><b>${m.name}</b><small>${say(m.type)}. ${m.goal}${done && m.state === 'locked' && m.hero ? `. ${t('campaign.need', { name: m.hero })}` : ''}</small></span>${m.state === 'done' ? icon('check', 'ok') : price(m.reward)}</button>`)}${!done && list.length > 0 && h`<p class="note">${t('campaign.after')}</p>`}`}</aside></div>`;
  },
  on: {
    choose(ui, arg) { const [id, x] = arg.split(':'), r = meta('campaign').choose(ui.app.profile, id, x); if (r?.name) ui.toast(t('campaign.chosen', { name: r.name }), 'good'); ui.draw(); }, ending(ui, id) { const e = meta('campaign').seeEnding(ui.app.profile, id); if (e) tellEnding(ui, e); },
    stop(ui, n, el, p) { p.n = Number(n); ui.draw(); }, brief: (ui, n) => ui.go('briefing', { chapter: Number(n) }), mission: (ui, id) => ui.go('briefing', { mission: id })
  }
};

export const briefing = {
  id: 'briefing', title: 'brief.title', cls: 'side',
  stage(ui, p) { const hero = speaker(p); return { ...portrait(hero, lookOf(ui.app, hero)), set: 'library', margin: { left: Math.min(620, innerWidth * 0.52) }, viewKey: 'brief' + hero }; },
  view(ui, p) {
    const c = p.chapter && bible.chapters[p.chapter - 1], m = p.mission && meta('missions').missionById?.(p.mission), map = bible.maps[(c || m).map], hero = speaker(p), said = c && meta('story').storyOf?.(p.chapter, ui.app.profile).briefing, gone = c && meta('campaign').absent?.(ui.app.profile, p.chapter);
    const lines = said?.length ? said : [{ who: hero, text: c ? `${c.situation}.` : m.text }, ...(c ? [{ who: hero, text: t('brief.mechanic', { text: c.mechanic.toLowerCase() }) }] : [])];
    return h`${head(ui, (c || m).name)}<div class="column"><p class="note">${c ? act(c) : say(m.type)}</p><div class="talk">${lines.map(l => h`<p>${l.who && h`<b>${l.who}</b> `}${l.text}</p>`)}</div>${gone && h`<p class="warn">${t('brief.gone', { name: gone })}</p>`}
      <dl class="facts"><div><dt>${t('map')}</dt><dd>${map.name}, ${map.light.toLowerCase()}</dd></div><div><dt>${t('brief.terrain')}</dt><dd>${map.effect}</dd></div><div><dt>${t('brief.use')}</dt><dd>${map.interaction}</dd></div><div><dt>${t('brief.weather')}</dt><dd>${skies(map.weatherText)}</dd></div><div><dt>${t('pause.goal')}</dt><dd>${m ? m.goal : t('brief.goal', { boss: c.boss })}</dd></div></dl>
      <div class="foot">${button('ready', t('brief.go'), { cls: 'go', focus: true })}</div></div>`;
  },
  on: {
    ready(ui, a, el, p) {
      const m = p.mission && meta('missions').missionById(p.mission), c = p.chapter && bible.chapters[p.chapter - 1];
      ui.go('loadout', { title: (m || c).name, config: m ? { mode: 'MODE001', map: m.map, mission: { id: m.id }, ...(m.hero && { needs: m.hero }) } : { mode: 'MODE002', chapter: p.chapter, map: c.map, gone: meta('campaign').absent?.(ui.app.profile, p.chapter) ?? null } });
    }
  }
};
// Les scènes d'une fin, puis son générique. e vient de seeEnding().
export const tellEnding = (ui, e) => { ui.app.sound?.scene?.('end:' + e.id); scene(ui, e.scenes, { set: 'terminal', then: () => ui.go('ending', { ending: { name: e.name, image: e.image } }) }); };
// La fin de l'histoire : son nom, son image, ce que la joueuse a traversé, et ce qu'il reste à voir.
export const ending = {
  id: 'ending', title: 'end.title', cls: 'ending', stage: () => ({ kind: 'none', set: 'terminal', ...WIDE }),
  view(ui, p) {
    const d = ui.app.profile.data, c = d.campaign, all = meta('campaign').endingsOpen?.(ui.app.profile) ?? [], seen = all.filter(e => e.seen).length, people = Object.values(d.heroes).filter(o => o.unlocked).length, { name = '', image = '' } = p.ending ?? {};
    return h`<div class="closing"><h1>${name}</h1><p class="quote">${image}.</p><ol class="terminus" aria-label="${t('end.seen', { n: seen, all: all.length })}">${all.map(e => h`<li class="${e.seen ? 'seen' : ''} ${e.name === name ? 'here' : ''}"><i></i><span>${e.seen ? e.name : t('end.unseen')}</span></li>`)}</ol>
      ${facts([[t('end.people'), `${people} / 20`], c.civilians.total > 0 && [t('result.civil'), `${num(c.civilians.saved)} / ${num(c.civilians.total)}`], [t('codex.archives'), `${c.archives.length} / 120`], [t('save.kills'), num(d.stats.kills)]])}
      <p class="note">${t(seen < all.length ? 'end.more' : 'end.all')}</p><div class="foot">${button('done', t('end.back'), { cls: 'go', focus: true })}${button('photo', t('menu.photo'))}</div></div>`;
  },
  on: { done: ui => ui.pop(), photo: ui => ui.go('photo') }, back(ui) { ui.pop(); }
};
// Joue une suite de répliques, puis rend la main.
export const scene = (ui, lines, { set, then } = {}) => { if (lines?.length) ui.go('dialogue', { lines, set, then }); else then?.(undefined, ui); };
function speaker(p) { const first = p.chapter && meta('story').STORY?.[p.chapter]?.briefing.find(l => heroByName(l.who) && !l.if)?.who; if (first) return first; const n = p.chapter ?? Number(meta('missions').missionById?.(p.mission)?.chapter ?? 1), own = meta('missions').missionById?.(p.mission)?.hero; if (own) return own; const names = bible.chapters[n - 1].recruits.filter(r => heroByName(r)); return names[0] ?? 'Victoria'; }
export { crisisName };
