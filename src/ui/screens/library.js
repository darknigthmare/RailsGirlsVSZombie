// Collections : garage, codex, records et dialogues.
import { rulesVersion } from '../../meta/rules.js';
import { h, raw, button, tabs, meter } from '../dom.js';
import { say, t, tr, num, dec } from '../text.js';
import { icon } from '../icons.js';
import { head, purse, bars, has, buyBox, buy, price, crisisName, mounts, ARMS, armsOf } from './common.js';
import { TUNING } from '../../sim/grand/rules.js';
import { bible, data } from '../../sim/core.js';
import { MODES } from '../../sim/modes/index.js';
import { meta } from '../meta.js';
import { portrait, WIDE } from '../stage.js';
import { lookOf } from '../look.js';
import { SKINS, SKIN_FAMILIES, skinById, skinFits, isSkin, isSpecial, look as seen } from '../../meta/specials.js';
import { phobia } from '../phobia.js';
import { CARDS, FUSIONS, cardById, textAt } from '../../sim/cards.js';
import { art, fusionArt } from '../cardart.js';
import { saying, lend } from '../said.js';
import { DATES, ANSWERS, THEME } from '../../data/elysium/monde.js';

const side = () => ({ left: Math.min(560, innerWidth * (innerHeight <= 520 ? 0.46 : 0.42)), right: innerWidth > 1100 ? 320 : innerWidth * 0.3 });
const count = (list, f) => list.filter(f).length;

// --- Garage ----------------------------------------------------------------------------------
const KINDS = { weapon: 'weapons', platform: 'platforms', armor: 'armors', superweapon: 'supers' };
// Grand texte sur écran bas : la fiche passe sous la liste, on y descend.
const showDetail = () => { const el = globalThis.document?.querySelector?.('.screen.sides > .right'); if (document.documentElement.dataset.big !== undefined && el?.offsetTop > innerHeight * 0.8) el.scrollIntoView({ block: 'start' }); };
export const garage = {
  id: 'garage', title: 'menu.garage', cls: 'sides',
  stage(ui, p) { const o = ui.app.options, weapon = p.tab === 'weapon' || p.tab === 'paint' ? p.id?.weapon ?? o.weapon : o.weapon, own = ui.app.profile.data.weapons[weapon], close = ['weapon', 'paint'].includes(p.tab ?? 'weapon'); return { kind: 'turret', set: 'garage', alone: close, margin: side(), viewKey: 'garage' + close, view: close ? { yaw: 2.4, pitch: 0.16, dist: 3.4, y: 1.5, fov: 34 } : { yaw: 2.5, pitch: 0.2, dist: 5.6, y: 1.1, fov: 36 }, platform: (p.tab === 'platform' && p.id?.platform) || o.platform, weapon, evolution: weapon === o.weapon ? o.evolution : null, paint: p.id?.paint ?? own?.paint, livery: p.id?.livery ?? ui.app.profile.data.livery }; },
  view(ui, p) {
    const tab = p.tab ??= 'weapon', o = ui.app.options, eco = meta('economy'), d = ui.app.profile.data, more = eco.PAINTS ? [['paint', t('garage.paint'), `${d.paints?.length ?? 0} / ${eco.PAINTS.length}`], ['livery', t('garage.livery'), `${d.liveries?.length ?? 0} / ${eco.LIVERIES.length}`]] : [];
    const list = Object.entries(KINDS).map(([k, kind]) => [k, t('load.' + k), `${count(Object.keys(bible[kind]), id => has(ui, kind, id))} / ${Object.keys(bible[kind]).length}`]).concat(more);
    return h`${head(ui, t('menu.garage'), purse(ui))}<div class="left">${tabs(t('menu.garage'), list, tab)}${this.sift(p, tab)}<div class="picks" data-scroll="${'g' + tab}">${this.list(ui, p, tab, o)}</div></div><aside class="right"><div class="panel" data-scroll="gd">${this.detail(ui, p, tab, o)}</div></aside>`;
  },
  // Armes et peintures : tout, les objets spéciaux seuls, ou ce qui reste à gagner. Un skin prend la place d'une peinture.
  sift(p, tab) { return ['weapon', 'paint'].includes(tab) ? h`<div class="filters">${[['special', 'show.special'], ['earn', 'dress.toearn']].map(([k, n]) => h`<label class="chip"><input type="checkbox" data-in="${'f:' + k}" ${p.f?.[k] ? raw('checked') : ''}>${t(n)}</label>`)}</div>` : ''; },
  keeps: (ui, p, kind, id) => (!p.f?.special || isSpecial(kind, id)) && (!p.f?.earn || !has(ui, kind, id)),
  list(ui, p, tab, o) {
    if (tab === 'paint' || tab === 'livery') { const kindOf = id => (isSkin(id) ? 'skins' : tab === 'paint' ? 'paints' : 'liveries'), all = (tab === 'paint' ? [...SKINS, ...meta('economy').PAINTS] : meta('economy').LIVERIES).filter(x => tab !== 'paint' || this.keeps(ui, p, kindOf(x.id), x.id)), by = {}; for (const x of all) (by[x.family ?? ''] ??= []).push(x); if (!all.length) return h`<p class="note">${t('show.allmine')}</p>`; return Object.entries(by).map(([f, l]) => h`${f && h`<h3>${SKIN_FAMILIES[f]?.name ?? f}</h3>`}<div class="grid tight">${l.map(x => h`<button class="tile ${has(ui, kindOf(x.id), x.id) ? '' : 'locked'}" data-act="see" data-arg="${x.id}" aria-pressed="${String(p.id?.[tab] === x.id)}"><span class="swatch">${x.colors.filter(Boolean).map(c => h`<i style="background:${c}"></i>`)}</span><b>${x.name}</b></button>`)}</div>`); }
    const kind = KINDS[tab], all = kind === 'weapons' ? armsOf(ui).filter(x => this.keeps(ui, p, kind, x.id)) : Object.values(bible[kind]), by = {}; if (!all.length) return h`<p class="note">${t(p.f?.special && !p.f.earn ? 'show.soon' : 'show.allmine')}</p>`; for (const x of all) (by[x.family ?? ''] ??= []).push(x);
    return Object.entries(by).map(([f, l]) => h`${f && h`<h3>${f}</h3>`}<div class="grid tight">${l.map(x => h`<button class="tile ${has(ui, kind, x.id) ? '' : 'locked'}" data-act="see" data-arg="${x.id}" aria-pressed="${String((p.id?.[tab] ?? o[tab]) === x.id)}"><b>${x.name}</b><small>${o[tab] === x.id ? t('equipped') : x.text ?? t('armor.x', { r: Math.round(x.resist * 100), m: Math.round(x.mobility * 100), e: x.energy })}</small></button>`)}</div>`);
  },
  detail(ui, p, tab, o) {
    const eco = meta('economy'), prof = ui.app.profile, d = prof.data;
    if (tab === 'paint' && isSkin(p.id?.paint)) { const x = skinById[p.id.paint], fits = skinFits(o.weapon); return h`<h2>${x.name}</h2><p class="note">${SKIN_FAMILIES[x.family].name}</p><p>${x.text}</p>${!fits ? h`<p class="note">${t('show.unfit', { name: ARMS[o.weapon].name })}</p>` : has(ui, 'skins', x.id) ? button('apply', t('garage.apply', { name: ARMS[o.weapon].name }), { arg: x.id, cls: 'go' }) : buyBox(ui, 'skins', x.id)}${d.weapons[o.weapon]?.paint && button('apply', t('garage.bare'), { arg: '' })}<p class="note">${t('show.nobonus')}</p>`; }
    if (tab === 'paint' || tab === 'livery') { const kind = tab === 'paint' ? 'paints' : 'liveries', x = (tab === 'paint' ? eco.PAINTS : eco.LIVERIES).find(q => q.id === p.id?.[tab]), own = x && has(ui, kind, x.id); return x ? h`<h2>${x.name}</h2>${x.text && h`<p>${x.text}</p>`}<p class="note">${x.source?.text ?? ''}</p>${own ? button('apply', t(tab === 'paint' ? 'garage.apply' : 'garage.dress', { name: ARMS[o.weapon].name }), { arg: x.id, cls: 'go' }) : buyBox(ui, kind, x.id)}${tab === 'paint' && d.weapons[o.weapon]?.paint && button('apply', t('garage.bare'), { arg: '' })}` : h`<p>${t('garage.choose')}</p>`; }
    const kind = KINDS[tab], id = p.id?.[tab] ?? o[tab], x = (kind === 'weapons' ? ARMS : bible[kind])[id], own = has(ui, kind, id), w = d.weapons[id], cost = kind === 'weapons' && own ? eco.craftCost?.(prof, id) : null, sell = own ? eco.sellValue?.(prof, kind, id) : null, need = meta('profile').weaponNeed?.(w?.level ?? 1) ?? 120 + 40 * (w?.level ?? 1), step = eco.CRAFT_STEPS?.[w?.upgrade ?? 0];
    return h`<h2>${x.name}</h2><p>${x.text ? `${x.text}.` : ''}</p>${x.power !== undefined ? bars([[t('stat.power'), x.power], [t('stat.rate'), x.rate], [t('stat.control'), x.control]]) : x.stats ? bars([[t('stat.mobility'), x.stats[0]], [t('stat.defense'), x.stats[1]], [t('stat.energy'), x.stats[2]], [t('stat.support'), x.stats[3]]]) : ''}${x.drawback && h`<p class="note">${x.drawback}. ${t('load.mounts.is', { n: mounts(id), v: String(x.speed).replace('.', ',') })}</p>`}
      ${w && h`<h3>${t('mastery', { n: w.level })}</h3>${meter(w.level >= 20 ? 1 : w.xp / need, t('mastery', { n: w.level }), 'rose')}<ul class="plain">${(x.evolutions ?? []).map((e, i) => h`<li class="${w.level >= [5, 10, 15][i] ? 'ok' : ''}"><b>${e.name}</b>, ${e.text}. <small>${t('mastery', { n: [5, 10, 15][i] })}</small></li>`)}</ul>`}
      ${own && h`<div class="row">${button('equip', t(o[tab] === id ? 'equipped' : 'equip'), { arg: id, cls: 'go', off: o[tab] === id })}</div>`}${cost && h`<h3>${t('garage.craft', { n: (w.upgrade ?? 0) + 1 })}</h3><p>${step?.text ?? ''}</p>${button('craft', h`${t('garage.craft.go')} ${price(cost)}`, { arg: id, cls: 'go small', off: !prof.canPay(cost) })}`}${w?.upgrade >= 10 && h`<p class="ok">${t('garage.max')}</p>`}
      ${sell && button('sell', h`${t('garage.sell')} ${price(sell)}`, { arg: id, cls: 'ghost small', off: o[tab] === id })}${buyBox(ui, kind, id)}`;
  },
  on: {
    tab(ui, k, el, p) { p.tab = k; refresh(ui, p, garage); }, see(ui, id, el, p) { (p.id ??= {})[p.tab] = id; if (p.tab === 'weapon') p.id.paint = null; seen(ui.app.profile, id); refresh(ui, p, garage); },
    input(ui, k, v, el, p) { (p.f ??= {})[k.slice(2)] = v; ui.draw(); }, buy(ui, arg) { buy(ui, arg); },
    equip(ui, id, el, p) { if (p.tab === 'weapon' && ui.app.options.weapon !== id) ui.app.choose('evolution', null); ui.app.choose(p.tab, id); ui.toast(t('equipped.x', { name: (p.tab === 'weapon' ? ARMS : bible[KINDS[p.tab]])[id].name }), 'good'); if (p.tab === 'weapon') lend(ui, id); refresh(ui, p, garage); },
    craft(ui, id, el, p) { const r = meta('economy').craft(ui.app.profile, id); if (r) { ui.app.sound.play('build'); ui.toast(r.text, 'good'); } refresh(ui, p, garage); },
    async sell(ui, id, el, p) { const kind = KINDS[p.tab]; if (!await ui.ask({ title: t('garage.sell'), text: t('garage.sell.x', { name: bible[kind][id].name }), yes: t('garage.sell'), danger: true })) return; meta('economy').sell(ui.app.profile, kind, id); refresh(ui, p, garage); },
    apply(ui, id, el, p) { const d = ui.app.profile.data; if (p.tab === 'paint') d.weapons[ui.app.options.weapon].paint = id || null; else d.livery = id; p.id = { ...p.id, [p.tab]: null }; ui.app.profile.save(); ui.app.arm(ui.app.options); refresh(ui, p, garage); }
  }
};
function refresh(ui, p, screen) { ui.app.scene3d(screen.stage(ui, p)); ui.draw(); }

// --- Codex -------------------------------------------------------------------------------------
const archives = () => { const m = meta('archives'), l = m.ARCHIVES ?? m.archives ?? []; return Array.isArray(l) ? l : Object.values(l); };
const met = (d, id) => !!(d.codex.bosses[id] || d.codex.lost[id]);
// Mission confiée par une faction alliée, ou ce qui l'ouvrira.
const envoy = (ui, id) => { const m = meta('campaign').factionMission?.(ui.app.profile, id); return !m ? '' : m.state === 'locked' ? h`<p class="note">${m.why === 'palier' ? t('codex.envoy.tier') : t('codex.envoy.chapter', { n: m.chapter })}</p>` : h`<button class="item" data-act="mission" data-arg="${m.id}"><span><b>${m.name}</b><small>${m.goal}</small></span>${m.state === 'done' ? icon('check', 'ok') : price(m.reward)}</button>`; };
const PAGES = ['infected', 'bosses', 'weapons', 'heroes', 'factions', 'archives', 'reactions', 'cards', 'world'];
export const codex = {
  id: 'codex', title: 'menu.codex', cls: 'sides',
  stage(ui, p) {
    const tab = p.tab ?? 'infected', id = p.id?.[tab], m = side(), known = ui.app.profile.data.codex; if (tab === 'infected' || tab === 'bosses') { const k = id ?? this.first(ui, tab); return !k || !(known[tab][k] || known.lost[k]) || phobia(k, ui.app.options) ? { kind: 'none', set: 'lab', margin: m } : { kind: 'creature', set: 'lab', margin: m, id: k, viewKey: k }; }
    if (tab === 'weapons') return { kind: 'turret', set: 'garage', alone: true, margin: m, viewKey: 'codexw', view: { yaw: 2.4, pitch: 0.16, dist: 3.4, y: 1.5, fov: 34 }, platform: 'T001', weapon: id ?? 'W001' }; if (tab === 'heroes') { const n = id ?? 'Ashley'; return { kind: 'pilot', set: 'dock', margin: m, viewKey: 'codexh', view: { yaw: 0.3, pitch: 0.03, dist: 4.2, y: 1, fov: 32 }, list: [{ hero: n, look: lookOf(ui.app, n) }] }; } return { kind: 'none', set: 'library', margin: m };
  },
  first: (ui, tab) => Object.keys(bible[tab]).find(k => ui.app.profile.data.codex[tab][k] || (tab === 'bosses' && ui.app.profile.data.codex.lost[k])),
  view(ui, p) {
    const tab = p.tab ??= 'infected', d = ui.app.profile.data, seen = { infected: Object.keys(d.codex.infected).length + ' / 80', bosses: Object.keys(d.codex.bosses).length + ' / 30', archives: `${d.campaign.archives.length} / 120` };
    return h`${head(ui, t('menu.codex'))}<div class="left">${tabs(t('menu.codex'), PAGES.map(k => [k, t('codex.' + k), seen[k]]), tab)}<div class="picks" data-scroll="${'c' + tab}">${this.list(ui, p, tab)}</div></div><aside class="right"><div class="panel" data-scroll="cd">${this[tab](ui, p.id?.[tab] ?? (['infected', 'bosses'].includes(tab) ? this.first(ui, tab) : null), p)}</div></aside>`;
  },
  list(ui, p, tab) {
    const d = ui.app.profile.data, tile = (id, name, sub, locked) => h`<button class="tile ${locked ? 'locked' : ''}" data-act="see" data-arg="${id}" aria-pressed="${String(p.id?.[tab] === id)}"><b>${name}</b><small>${sub}</small></button>`, group = (all, key, f) => { const by = {}; for (const x of all) (by[x[key]] ??= []).push(x); return Object.entries(by).map(([k, l]) => h`<h3>${k}</h3><div class="grid tight">${l.map(f)}</div>`); };
    if (tab === 'infected') return group(Object.values(bible.infected), 'family', x => tile(x.id, d.codex.infected[x.id] ? x.name : t('codex.unknown'), d.codex.infected[x.id] ? t('codex.killed', { n: num(d.codex.infected[x.id]) }) : x.id, !d.codex.infected[x.id]));
    if (tab === 'bosses') return h`<div class="grid tight">${Object.values(bible.bosses).map(x => tile(x.id, met(d, x.id) ? x.name : t('codex.unknown'), d.codex.bosses[x.id] ? t('codex.beaten', { n: d.codex.bosses[x.id] }) : met(d, x.id) ? t('train.open') : bible.maps[x.arena]?.name ?? x.arena, !met(d, x.id)))}</div>`;
    if (tab === 'weapons') return group(armsOf(ui), 'family', x => tile(x.id, x.name, x.text, !has(ui, 'weapons', x.id)));
    if (tab === 'heroes') return h`<div class="grid tight">${Object.values(bible.heroes).map(x => tile(x.name, x.name, x.job, !has(ui, 'heroes', x.name)))}</div>`;
    if (tab === 'factions') return h`<div class="grid tight">${Object.values(bible.factions).map(x => tile(x.id, x.name, x.leader))}</div>`;
    if (tab === 'cards') return h`${group(CARDS, 'family', x => h`<button class="tile pic" data-act="see" data-arg="${x.id}" aria-pressed="${String(p.id?.cards === x.id)}">${art(x, 'small')}<span><b>${x.name}</b><small>${say(x.rarity)}</small></span></button>`)}<h3>${t('deck.fusions')}</h3><div class="grid tight">${Object.values(FUSIONS).map(x => tile(x.id, x.name, x.needs.map(n => bible.cards[n].name).join(' + ')))}</div>`;
    if (tab === 'reactions') return h`<div class="grid tight">${bible.synergies ? Object.values(bible.synergies).map(x => tile(x.id, x.name, x.pair.join(' + '))) : ''}</div>`;
    if (tab === 'world') return h`<div class="grid tight">${['story', 'why', 'theme'].map(k => tile(k, t('codex.w.' + k), ''))}</div>`;
    const all = archives(); if (!all.length) return h`<p class="note">${t('codex.noarchives')}</p>`; const map = x => x.map ?? `M${String(Math.ceil((all.indexOf(x) + 1) / 6)).padStart(3, '0')}`; return Object.values(bible.maps).map(m => { const l = all.filter(x => map(x) === m.id); return l.length > 0 && h`<h3>${m.name}</h3><div class="grid tight">${l.map(x => { const own = d.campaign.archives.includes(x.id); return tile(x.id, own ? x.title ?? x.name : t('codex.missing'), x.kind ?? x.type ?? '', !own); })}</div>`; });
  },
  infected(ui, id) { const x = bible.infected[id], n = ui.app.profile.data.codex.infected[id]; return !x || !n ? h`<h2>${t('codex.unknown')}</h2><p>${t('codex.meet')}</p>` : h`<h2>${x.name}</h2><p class="note">${say(x.family)}</p><p>${x.text}.</p><dl class="facts"><div><dt>${t('codex.hp')}</dt><dd>${num(x.hp)}</dd></div><div><dt>${t('codex.speed')}</dt><dd>${String(x.speed).replace('.', ',')} m/s</dd></div><div><dt>${t('codex.threat')}</dt><dd>${x.cost}</dd></div><div><dt>${t('codex.kills')}</dt><dd>${num(n)}</dd></div></dl><h3>${t('codex.counter')}</h3><p>${x.counter}.</p>${phobia(id, ui.app.options) && h`<p class="note">${t('codex.phobia')}</p>`}`; },
  bosses(ui, id) { const x = bible.bosses[id], n = ui.app.profile.data.codex.bosses[id] ?? 0, open = x && meta('practice').canPractice?.(ui.app.profile, id); return !x || !(n || open) ? h`<h2>${t('codex.unknown')}</h2><p>${x ? t('codex.where', { map: bible.maps[x.arena]?.name ?? x.arena }) : t('codex.meet')}</p>` : h`<h2>${x.name}</h2><p>${x.ask}.</p>${!open && h`<h3>${t('codex.phases')}</h3><ol class="plain num">${x.phases.map(f => h`<li>${f}</li>`)}</ol>`}<dl class="facts"><div><dt>${t('codex.arena')}</dt><dd>${bible.maps[x.arena]?.name ?? x.arena}</dd></div><div><dt>${t('codex.wins')}</dt><dd>${n}</dd></div></dl>${open && h`<h3>${t('train.title')}</h3><p class="note">${t('train.x')}</p><div class="stack">${meta('practice').phasesOf(id).map((f, i) => h`<button class="item" data-act="train" data-arg="${id}:${i + 1}"><span><b>${t('train.phase', { n: i + 1 })}</b>${f && h`<small>${f}</small>`}</span></button>`)}</div>`}`; },
  weapons(ui, id = 'W001') { const x = ARMS[id ?? 'W001']; return h`<h2>${x.name}</h2><p class="note">${say(x.family)}</p><p>${x.text}.</p>${x.tip && h`<p class="note">${x.tip}.</p>`}${bars([[t('stat.power'), x.power], [t('stat.rate'), x.rate], [t('stat.control'), x.control]])}<h3>${t('load.evolution')}</h3><ul class="plain">${(x.evolutions ?? []).map(e => h`<li><b>${e.name}</b>, ${e.text}</li>`)}</ul>`; },
  world(ui, id) {
    const done = ui.app.profile.data.campaign.done; if (id === 'why') return ANSWERS.map(a => h`<h2>${a.ask}</h2><p>${a.text}</p>`); if (id === 'theme') return h`<h2>${THEME.title}</h2><p>${THEME.text}</p>`;
    return h`<h2>${t('codex.w.story')}</h2><dl class="facts tall">${DATES.map(d => h`<div><dt>${d.when}</dt><dd>${!d.after || done[d.after] ? d.text : h`<span class="note">${t('codex.w.later', { n: d.after })}</span>`}</dd></div>`)}</dl>`;
  },
  heroes(ui, n, p) {
    const x = Object.values(bible.heroes).find(z => z.name === (n ?? 'Ashley')), own = ui.app.profile.data.heroes[x.name], need = 100 + 20 * own.level, V = meta('economy').VARIANTS;
    return h`<h2>${x.name}</h2><p class="note">${t('hero.is', { age: x.age, height: x.height, job: x.job })}</p>${own.unlocked && h`<p class="quote">${saying(p, x.name)}</p>`}<p>${x.story}</p>${own.unlocked && h`<dl class="facts tall">${['wants', 'wrong', 'bond'].map(k => h`<div><dt>${t('hero.' + k)}</dt><dd>${x[k][0].toUpperCase() + x[k].slice(1)}</dd></div>`)}</dl>`}${own.unlocked && h`<h3>${t('hero.level', { n: own.level })}</h3>${meter(own.level >= 50 ? 1 : own.xp / need, t('hero.level', { n: own.level }), 'rose')}`}<h3>${x.passive.name}</h3><p>${x.passive.text}</p><h3>${x.active.name}</h3><p>${x.active.text}</p><h3>${x.signature.name}</h3><p>${x.signature.text}</p><p class="note">${x.defense}</p>
      ${V && own.unlocked && ['active', 'signature'].map(s => h`<h3>${t('variant.' + s)}</h3><div class="stack">${V[s].map(v => h`<button class="item" data-act="variant" data-arg="${`${x.name}:${s}:${v.id}`}" aria-pressed="${String((own.variants?.[s] ?? V[s][0].id) === v.id)}" ${own.level < v.level ? raw('disabled') : ''}><span><b>${v.name}</b><small>${v.text}${own.level < v.level ? `. ${t('hero.level', { n: v.level })}` : ''}</small></span></button>`)}</div>`)}`;
  },
  factions(ui, id) { const x = bible.factions[id ?? 'F01'], f = meta('factions').factions?.(ui.app.profile).find(o => o.id === x.id), D = meta('factions').DONATION, points = f?.points ?? ui.app.profile.data.factions[x.id] ?? 0; return h`<h2>${x.name}</h2><p class="note">${x.leader === '—' ? '' : x.leader}</p><p>${t('codex.wants', { text: x.wants.toLowerCase() })}</p>${envoy(ui, x.id)}<h3>${f?.tier.name ?? say(x.stance)}, ${points > 0 ? '+' : ''}${points}</h3><div class="rep" role="img" aria-label="${points}"><i style="left:${(points + 100) / 2}%"></i></div>${f?.effect && h`<p>${f.effect.text}</p>`}${f?.next && h`<p class="note">${t('codex.next', { name: f.next.name, n: f.next.from })}</p>`}${D && h`${button('donate', h`${t('codex.donate', { n: D.points })} ${price(D.cost)}`, { arg: x.id, cls: 'go small', off: points >= 100 || !ui.app.profile.canPay(D.cost) })}`}`; },
  reactions(ui, id) { const x = Object.values(bible.synergies).find(o => o.id === id) ?? Object.values(bible.synergies)[0]; return h`<h2>${x.name}</h2><p class="pair">${x.pair.map(e => h`<span>${icon(e)} ${say(e)}</span>`)}</p><p>${x.text}.</p><p class="note">${t('codex.reaction')}</p>`; },
  cards(ui, id) {
    const f = FUSIONS[id]; if (f) return h`<h2>${f.name}</h2>${fusionArt(f.needs, bible.cards)}<p>${f.text}</p><h3>${t('codex.needs')}</h3><ul class="plain">${f.needs.map(n => h`<li><b>${bible.cards[n].name}</b>, ${t('codex.ranks', { n: bible.cards[n].ranks })}</li>`)}</ul>`;
    const x = cardById[id ?? 'U001'], into = Object.values(FUSIONS).filter(o => o.needs.includes(x.id)); return h`<h2>${x.name}</h2>${art(x)}<p class="note">${tr('fam.' + x.family) ?? x.family}, ${say(x.rarity).toLowerCase()}</p><ol class="plain ranks">${Array.from({ length: x.ranks }, (_, i) => h`<li><small>${t('card.rank', { n: i + 1, max: x.ranks })}</small> ${textAt(x, i + 1)}</li>`)}</ol>${into.length > 0 && h`<h3>${t('deck.fusions')}</h3><ul class="plain">${into.map(o => h`<li><b>${o.name}</b>, ${o.text}</li>`)}</ul>`}`;
  },
  archives(ui, id) { const x = archives().find(o => o.id === id), own = ui.app.profile.data.campaign.archives.includes(id); return !x ? h`<h2>${t('codex.archives')}</h2><p>${t('codex.archives.x')}</p>` : !own ? h`<h2>${t('codex.missing')}</h2><p>${t('codex.where', { map: bible.maps[x.map]?.name ?? '' })}</p>` : h`<h2>${x.title ?? x.name}</h2><p class="note">${[x.kind ?? x.type, x.author ?? x.from, x.date].filter(Boolean).join(', ')}</p><div class="read">${String(x.text ?? '').split('\n').map(l => h`<p>${l}</p>`)}</div>`; },
  on: {
    tab(ui, k, el, p) { p.tab = k; refresh(ui, p, codex); }, mission: (ui, id) => ui.go('briefing', { mission: id }), see(ui, id, el, p) { (p.id ??= {})[p.tab] = id; refresh(ui, p, codex); showDetail(); },
    train(ui, arg) { const [id, n] = arg.split(':'); ui.go('loadout', { config: meta('practice').practice(id, Number(n)), title: t('train.of', { name: bible.bosses[id].name, n }) }); },
    donate(ui, id) { if (meta('factions').donate(ui.app.profile, id) !== null) ui.toast(t('codex.donated', { name: bible.factions[id].name }), 'good'); ui.draw(); }, variant(ui, arg) { const [n, s, id] = arg.split(':'); meta('economy').setVariant(ui.app.profile, n, s, id); ui.draw(); }
  }
};

// Boss Rush : meilleur temps et générateurs sauvés, par taille de série et par crise.
const clock = s => `${Math.floor(s / 60)} min ${String(Math.floor(s % 60)).padStart(2, '0')} s`;
function series(r) {
  const crises = Object.keys(data.crisis), at = (n, c, k, help) => r[`MODE005:${c}:s${n}:${k}${help}`], sizes = [5, 10, 20, 30].filter(n => crises.some(c => at(n, c, 'temps', '') || at(n, c, 'temps', ':aide'))); if (!sizes.length) return '';
  const cell = (n, c, help) => { const time = at(n, c, 'temps', help), saved = at(n, c, 'reseau', help); return time && h`<b>${clock(time.value)}</b> <small>${saved ? t('records.saved', { n: saved.value }) : ''}${help ? ` ${t('records.assisted')}` : ''}${time.rules !== rulesVersion() ? `, ${t('mode.former')}` : ''}</small> `; };
  return h`<table class="scores"><thead><tr><th>${bible.modes.MODE005.name}</th>${crises.map(c => h`<th>${crisisName(c)}</th>`)}</tr></thead><tbody>${sizes.map(n => h`<tr><th scope="row">${t('records.series', { n })}</th>${crises.map(c => { const a = cell(n, c, ''), b = cell(n, c, ':aide'); return h`<td>${a}${b}${!a && !b ? '–' : ''}</td>`; })}</tr>`)}</tbody></table>`;
}

// --- Records ----------------------------------------------------------------------------------------
export const records = {
  id: 'records', title: 'menu.records',
  view(ui, p) {
    const d = ui.app.profile.data, tab = p.tab ??= 'modes', T = meta('trophies').TROPHIES ?? [], crises = Object.keys(data.crisis), r = d.records;
    return h`${head(ui, t('menu.records'))}${tabs(t('menu.records'), [['modes', t('records.modes')], ['trophies', t('records.trophies'), `${d.trophies.length} / ${T.length}`], ['history', t('records.history'), d.history.length]], tab)}<div class="body" data-scroll="rec">${tab === 'modes' ? h`<table class="scores"><thead><tr><th>${t('menu.modes')}</th>${crises.map(c => h`<th>${crisisName(c)}</th>`)}</tr></thead><tbody>${[...Object.values(bible.modes).map(m => [m.name, m.id, '']), ...TUNING.modes.map(id => [`${bible.modes[id].name}, ${t('scale.grand')}`, id, ':grand'])].map(([name, id, big]) => h`<tr><th scope="row">${name}</th>${crises.map(c => { const show = (x, helped) => h`<b>${pts ? t('goals.points', { n: num(x.value) }) : dec(x.value)}</b> <small>${x.rank ?? ''} ${x.hero ?? ''}${helped ? ` ${t('records.assisted')}` : ''}${x.rules && x.rules !== rulesVersion() ? `, ${t('mode.former')}` : ''}</small>`, pts = MODES[id]?.scored && r[`${id}:${c}${big}:points`] ? ':points' : '', own = r[`${id}:${c}${big}${pts}`], aid = r[`${id}:${c}${big}${pts}:aide`]; return h`<td>${own ? show(own) : aid ? '' : '–'}${own && aid ? h`<br>` : ''}${aid ? show(aid, true) : ''}</td>`; })}</tr>`)}</tbody></table>
        ${series(r)}<dl class="facts">${['combo', 'eliminations', 'precision'].map(k => h`<div><dt>${t('records.' + k)}</dt><dd>${r[k] ? num(r[k].value) : '–'}</dd></div>`)}</dl>` : tab === 'trophies' ? (T.length ? h`<div class="grid trophies">${T.map(x => { const own = d.trophies.includes(x.id); return h`<div class="tile ${own ? 'own' : 'locked'}">${icon('star')}<b>${x.name}</b><small>${x.text}</small></div>`; })}</div>` : h`<p class="note">${t('records.none')}</p>`) : d.history.length ? h`<table class="scores"><thead><tr><th>${t('menu.modes')}</th><th>${t('map')}</th><th>${t('load.hero')}</th><th>${t('load.weapon')}</th><th>${t('result.day')}</th><th>${t('result.rank')}</th></tr></thead><tbody>${d.history.map(x => h`<tr class="${x.won ? 'ok' : ''}"><th scope="row">${bible.modes[x.mode]?.name ?? x.mode}</th><td>${bible.maps[x.map]?.name ?? ''}${x.scale === 'grand' ? `, ${t('scale.grand')}` : ''}</td><td>${x.hero}</td><td>${ARMS[x.weapon]?.name ?? ''}</td><td>${x.day}</td><td>${x.rank}, ${dec(x.score)}</td></tr>`)}</tbody></table>` : h`<p class="note">${t('records.empty')}</p>`}</div>`;
  },
  on: { tab(ui, k, el, p) { p.tab = k; ui.draw(); } }
};

// --- Dialogue : ui.go('dialogue', { set, lines: [{ who, text, pose, expression, choices: [{ text, value }] }], then(value) }) ---------------
export const dialogue = {
  id: 'dialogue', title: 'talk.title', cls: 'talking',
  stage(ui, p) { const l = p.lines[p.i ?? 0], who = bible.heroes[l.who]?.name ?? l.who, real = Object.values(bible.heroes).some(x => x.name === who); if (real) p.seen = who; const n = p.seen; return n ? { ...portrait(n, lookOf(ui.app, n), { pose: l.pose, expression: l.expression }), set: l.set ?? p.set ?? 'library', viewKey: 'talk' + n, margin: { left: 0, right: 0, bottom: innerHeight * 0.25 } } : { kind: 'none', set: p.set ?? 'library', ...WIDE }; },
  view(ui, p) { const l = p.lines[p.i ??= 0]; return h`<div class="speech">${l.who && h`<h2>${l.who}</h2>`}<p role="status">${l.text}</p>${l.choices ? h`<div class="stack">${l.choices.map((c, i) => button('choose', c.text, { arg: i, focus: !i }))}</div>` : h`<div class="row">${button('next', t(p.i < p.lines.length - 1 ? 'talk.next' : 'talk.end'), { cls: 'go', focus: true })}${p.lines.length > 2 && button('skip', t('talk.skip'))}<span class="note">${p.i + 1} / ${p.lines.length}</span></div>`}</div>`; },
  on: {
    next(ui, a, el, p) { if (p.i < p.lines.length - 1) { p.i++; refresh(ui, p, dialogue); ui.menu.querySelector('[data-focus]')?.focus(); } else end(ui, p); }, skip(ui, a, el, p) { const i = p.lines.findIndex((l, n) => n > p.i && l.choices); if (i < 0) end(ui, p); else { p.i = i; refresh(ui, p, dialogue); } },
    choose(ui, i, el, p) { const c = p.lines[p.i].choices[i]; p.value = c.value ?? i; if (c.lines) p.lines = [...p.lines.slice(0, p.i + 1), ...c.lines, ...p.lines.slice(p.i + 1)]; dialogue.on.next(ui, a0, el, p); }
  },
  back() {}
};
const a0 = null, end = (ui, p) => { const f = p.then; ui.pop(); f?.(p.value, ui); };
