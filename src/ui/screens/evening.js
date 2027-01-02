// Le soir d'un siège : bilan, carte gratuite, boutique sur le plan de la carte, puis résultat final.
import { RUSH } from '../../sim/modes/field.js';
import { ARMORS, armorRepairCost } from '../../sim/armors.js';
import { PROFILES, nextProfile } from '../../sim/platforms.js';
import { h, raw, button, meter, download } from '../dom.js';
import { say, t, tr, num, dec, lang, pct } from '../text.js';
import { icon } from '../icons.js';
import { amount, crisisName, ARMS } from './common.js';
import { bible, data } from '../../sim/core.js';
import { GENERATORS, CELL, footprint, onSale, placement, reach } from '../../sim/generators.js';
import { art } from '../cardart.js';
import { brewing, deckButton, pips, recipe } from './deck.js';
import { lookOf } from '../look.js';
import { goalList } from '../goals.js';
import { spread } from '../plan.js';
import { offerText } from '../offers.js';
import { recordKind, recordName } from '../records.js';
import { LINES, lineOf, toTell } from '../../meta/specials.js';
import { dual } from '../../sim/cards/energy.js';
import * as Cards from '../../sim/cards.js';
import * as Shop from '../../sim/shop.js';
import { coverTag } from './adult.js';
import { meta } from '../meta.js';
import { scene, tellEnding } from './campaign.js';
import { SUPERS } from '../../sim/supers.js';
import * as Modes from '../../sim/modes/index.js';

const pc = v => Math.round(v * 100), comma = (v, n = 1) => { const s = v.toFixed(n).replace(/\.?0+$/, ''); return t('comma') === ',' ? s.replace('.', ',') : s; };
const state = g => (g.hp <= 0 ? 'dead' : g.hp / g.max < 0.25 ? 'crit' : g.hp / g.max < 0.6 ? 'hurt' : 'fine');
const calls = f => ({ target: f.rules.chargeTarget, charge: f.rules.chargeTarget < 1e6 && f.rules.gens.length > 0 && f.rules.noCharge !== true && !f.rush });
// Boss Rush : pas de jours, pas de charge. On annonce le boss suivant.
const coming = g => g.rush && !g.config.training && g.rush.index < g.rush.total ? { i: g.rush.index + 1, n: g.rush.total, name: bible.bosses[RUSH[g.rush.index]].name } : null;
export const steps = (now, g) => h`<ol class="steps">${['report', ...(g.rules.freeCard ? ['card'] : []), 'shop'].map(k => h`<li ${k === now ? raw('aria-current="step"') : ''}>${t('step.' + k)}</li>`)}</ol>`;
// Barre de charge : acquis, gagné ce soir, prévision au dernier jour.
export const chargeBar = (s, gained = 0, extra = 0) => { const T = s.rules.chargeTarget, a = Math.max(0, s.charge - gained) / T, b = s.charge / T, f = s.forecast(extra) / T; return h`<div class="charge" role="img" aria-label="${t('hud.charge', { n: Math.floor(b * 100) })}"><i class="want" style="width:${Math.min(100, f * 100)}%"></i><i class="have" style="width:${b * 100}%"></i><i class="new" style="left:${a * 100}%;width:${(b - a) * 100}%"></i></div>`; };
// La phrase qui décide : charge, prévision, manque.
export function forecast(s, extra = 0) { const T = s.rules.chargeTarget, now = Math.floor(s.charge / T * 100), end = Math.floor(s.forecast(extra) / T * 100 + 1e-6); if (now >= 100) return t('forecast.full'); return t('forecast', { now, end, day: s.lastDay }) + ' ' + (end >= 100 ? t('forecast.ok') : t('forecast.miss', { n: 100 - end })); }

export const report = {
  id: 'report', title: 'report.title', cls: 'veil',
  view(ui) {
    const g = ui.app.game, r = g.report ?? { gained: 0, kills: 0, income: 0, intact: 0 }, l = g.ledger ?? { gens: {}, foes: {} }, foes = Object.entries(l.foes).sort((a, b) => b[1] - a[1]), total = foes.reduce((n, [, v]) => n + v, 0), worst = [...g.gens].sort((a, b) => (l.gens[b.uid] ?? 0) - (l.gens[a.uid] ?? 0)), c = calls(g), found = g.found?.length ?? 0;
    return h`<div class="evening">${steps('report', g)}<h1>${coming(g) ? t('hud.downed', { i: g.bossesDown ?? 0, n: g.rush.total }) : t('report.done', { n: g.day })}</h1><p class="lead">${total < 1 ? t('report.clean') : t('report.cost', { who: name(foes[0][0]), n: Math.round(foes[0][1] / total * 100), gen: worst[0]?.name ?? '', side: side(worst[0]) })}</p>
      <div class="two"><section class="panel"><h2>${t('report.network')}</h2><ul class="network">${[...g.gens].sort((a, b) => a.x - b.x).map(o => h`<li class="${state(o)}"><b>${say(o.name)}</b>${meter(o.hp / o.max, say(o.name), state(o))}<span>${o.hp <= 0 ? t('gen.dead') : `${pc(o.hp / o.max)} %`}</span><small>${(l.gens[o.uid] ?? 0) > 0.5 ? t('report.lost', { n: Math.round(l.gens[o.uid]) }) : t('report.intact')}</small></li>`)}</ul></section>
      <section class="panel"><h2>${t('report.day')}</h2>${c.charge && h`${chargeBar(g, r.gained)}<p><b>${t('report.charge', { n: comma(r.gained), total: comma(g.charge) })}</b></p>`}
        <dl class="facts"><div><dt>${t('report.kills')}</dt><dd>${r.kills}</dd></div><div><dt>${t('report.income')}</dt><dd>+${num(r.income)}</dd></div><div><dt>${t('credits')}</dt><dd>${num(g.credits)}</dd></div>${found > 0 && h`<div><dt>${t('report.chests')}</dt><dd>${found}</dd></div>`}</dl>
        ${total > 1 && h`<h3>${t('report.who')}</h3><ul class="share">${foes.slice(0, 4).map(([n, v]) => h`<li><span>${name(n)}</span>${meter(v / total, n, 'blood')}<b>${pct(pc(v / total))}</b></li>`)}</ul>`}</section></div>
      <div class="foot">${button('next', t(g.rules.freeCard && !g.cardTaken ? 'report.next' : 'report.shop'), { cls: 'go', focus: true })}</div></div>`;
  },
  on: { next(ui) { const g = ui.app.game; ui.go(g.cardTaken || !g.offers.length ? 'shop' : 'card', {}, { reset: true }); } }, back() {}
};
const name = n => (n === 'other' ? t('report.other') : say(n)), side = g => (!g ? '' : t(g.x < -2 ? 'side.left' : g.x > 2 ? 'side.right' : 'side.mid'));

// Avant et après, avec les mêmes unités : la carte se juge sur la partie en cours.
const describe = (c, g) => Cards.describe?.(c, g) ?? { rank: g.rank(c.id), ranks: c.ranks, text: c.text, before: g.rank(c.id) ? t('card.rank', { n: g.rank(c.id), max: c.ranks }) : t('card.none'), after: t('card.rank', { n: g.rank(c.id) + 1, max: c.ranks }), lines: [], fusions: [] };
const lines = d => (d.lines?.length ? h`<table class="compare"><thead class="sr"><tr><th></th><th>${t('before')}</th><th>${t('after')}</th></tr></thead>${d.lines.map(l => h`<tr><th scope="row">${l.label}</th><td>${l.before}</td><td><b>${l.after}</b></td></tr>`)}</table>` : h`<dl class="compare2"><div><dt>${t('before')}</dt><dd>${d.before}</dd></div><div><dt>${t('after')}</dt><dd><b>${d.after}</b></dd></div></dl>`);
// Illustration facultative : la pilote de la partie, dans la tenue qu'elle porte, à côté des cartes. Sa pose suit la famille visée. Rien ne change dans les règles.
const POSE = { Offensive: ['Poings aux hanches', 'Assurance'], Cadence: ['Disco basse', 'Joie'], Éléments: ['Main tendue', 'Malice'], Défense: ['Bras croisés', 'Assurance'], Mobilité: ['Prête au départ', 'Détermination'], Énergie: ['Vers le ciel', 'Joie'], Économie: ['Pouce levé', 'Clin d’œil'], Synergies: ['Cœur des doigts', 'Sourire'] };
const posing = ui => ui.app.options.cardArt === 'pilot' && innerWidth >= 1000;
export const card = {
  id: 'card', title: 'card.title', cls: 'veil',
  stage(ui, p) { if (!posing(ui)) return null; const g = ui.app.game, c = g.offers.find(o => o.id === p.on) ?? g.offers[0], [pose, expression] = POSE[c?.family] ?? POSE.Synergies; return { kind: 'pilot', set: 'dock', margin: { left: 0, right: innerWidth * 0.7 }, viewKey: 'card', glide: true, view: { yaw: 0.25, pitch: 0.03, dist: 4.2, y: 1, fov: 32 }, list: [{ hero: g.hero, look: lookOf(ui.app, g.hero), pose, expression }] }; },
  drawn(ui, p, menu) { menu.classList.toggle('posing', posing(ui)); },
  hover(ui, id, p) { if (!id || p.on === id) return; p.on = id; if (posing(ui)) ui.app.scene3d(this.stage(ui, p)); },
  view(ui) {
    const g = ui.app.game; return h`<div class="evening">${steps('card', g)}<h1>${t('card.title')}</h1><p class="lead">${t('card.lead')}</p><div class="cards">${g.offers.map((c, i) => { const d = describe(c, g); return h`<button class="card r-${rarity(c)}" data-act="take" data-arg="${c.id}" data-hover="${c.id}" ${i ? '' : raw('data-focus')}>
      ${art(c)}<span class="rar">${t('rar.' + rarity(c))}${pips(d.rank, d.ranks, true)}</span><b class="name">${c.name}</b><small>${tr('fam.' + c.family) ?? c.family}</small><span class="text">${d.text}</span>${lines(d)}${brewing(g, c.id).slice(0, 1).map(f => h`<div class="fuse"><small>${t('card.fusion', { name: f.name })}</small>${recipe(f)}</div>`)}</button>`; })}</div>
      <div class="foot">${button('reroll', h`${t('reroll')} <span class="cr">${g.rerollPrice}</span>`, { off: g.credits < g.rerollPrice })}${deckButton(g)}<span class="purse"><span class="cr">${num(g.credits)}</span></span></div></div>`;
  },
  on: { take(ui, id) { if (!ui.app.act('takeCard', id)) return; ui.app.sound.play('card'); ui.toast(t('card.taken', { name: bible.cards[id].name }), 'good'); ui.go('shop', {}, { reset: true }); }, reroll(ui) { if (ui.app.act('reroll')) ui.app.sound.play('card'); ui.draw(); } }, back() {}
};
const rarity = c => ({ commune: 'common', 'peu commune': 'uncommon', rare: 'rare', épique: 'epic', légendaire: 'legend' })[c.rarity] ?? 'common';

// --- Boutique ------------------------------------------------------------------------------
const BRANCH = ['production', 'resistance', 'utility'];
// Plan vu du ciel : rails, emplacements, générateurs et arrivée de la horde, tirés des positions réelles de la carte.
function plan(g, p) {
  const pts = [...g.map.slots, ...g.map.tracks.flatMap(k => [0, 0.25, 0.5, 0.75, 1].map(u => k.at(k.min + (k.max - k.min) * u)))], xs = pts.map(o => o.x), zs = pts.map(o => o.z ?? 0), x0 = Math.min(...xs) - 3, x1 = Math.max(...xs) + 3, z0 = Math.min(...zs) - 5, z1 = Math.max(...zs) + 3, w = x1 - x0, k = z1 - z0, X = x => ((x - x0) / w * 100).toFixed(2), Z = z => ((z - z0) / k * 100).toFixed(2);
  const way = tr => Array.from({ length: 33 }, (_, i) => { const a = tr.at(tr.min + (tr.max - tr.min) * i / 32); return `${i ? 'L' : 'M'}${X(a.x)} ${Z(a.z ?? 0)}`; }).join(''), price = p.id ? g.genPrice(p.id) : 0, pcx = v => (v / w * 100).toFixed(2) + '%', pcz = v => (v / k * 100).toFixed(2) + '%', spots = spread(g.map.slots.map(o => ({ x: (o.x - x0) / w * 100, y: ((o.z ?? 0) - z0) / k * 100 }))).map(o => `left:${o.x.toFixed(2)}%;top:${o.y.toFixed(2)}%`);
  // Emprise et portée du générateur en cours de pose, à l'échelle du plan. La flèche montre sa façade.
  const ghost = () => { const [a, b] = footprint(p.id, p.turn), r = reach(g, { id: p.id, rank: 0 }), at = spots[p.at]; return h`${r > 0 && h`<i class="reach" style="${at};width:${pcx(2 * r)};height:${pcz(2 * r)}"></i>`}<i class="ghostgen ${placement(g, p.id, p.at, p.turn).ok ? '' : 'no'}" style="${at};width:${pcx(a)};height:${pcz(b)}"><b style="transform:rotate(${-90 * (p.turn ?? 0)}deg)">▼</b></i>`; };
  return h`<div class="mapplan" style="aspect-ratio:${(w / k).toFixed(3)}"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${g.map.tracks.map(tr => h`<path class="bed" d="${way(tr)}"/><path class="steel" d="${way(tr)}"/>`)}</svg><span class="horde">${t('shop.horde')}</span>${p.id && p.at != null && ghost()}
    ${g.map.slots.map((s, i) => { const at = spots[i], o = g.gens.find(q => q.slot === i && q.hp > 0), was = g.gens.find(q => q.slot === i && q.hp <= 0); if (o) return h`<button class="slot gen ${state(o)}" style="${at}" data-act="gen" data-arg="${o.uid}" aria-pressed="${String(p.gen === o.uid)}" aria-label="${t('shop.gen', { name: say(o.name), n: pc(o.hp / o.max), i: i + 1 })}"><i style="height:${pc(o.hp / o.max)}%"></i><b>${pc(o.hp / o.max)}</b>${o.rank > 0 && h`<u>${'I'.repeat(o.rank)}</u>`}</button>`; return h`<button class="slot free ${p.id ? (placement(g, p.id, i).ok ? 'open' : 'barred') : ''} ${was ? 'ruin' : ''} ${p.id && p.at === i ? 'here' : ''}" style="${at}" data-act="slot" data-arg="${i}" data-hover="${'slot:' + i}" ${p.id && g.credits < price ? raw('disabled') : ''} aria-label="${t(was ? 'shop.ruin' : 'shop.free', { i: i + 1 })}">${p.id && p.at === i ? '' : was ? '✕' : '+'}</button>`; })}</div>`;
}
// Infection Outbreak : le plan des quartiers, avec le nombre et la hauteur de l'infection, pas seulement une couleur.
const outbreak = ({ outbreak: o }) => h`<h2>${t('outbreak.title')}</h2><p class="note">${t('outbreak.x')}</p><div class="cells" style="grid-template-columns:repeat(${o.size},1fr)">${o.cells.map((c, i) => (i === o.core ? h`<span class="core">${t('outbreak.core')}</span>` : h`<button data-act="cell" data-arg="${i}" aria-pressed="${String(i === o.target)}" aria-label="${t('outbreak.cell', { i: i + 1, n: c.level })}" ${c.level > 0 ? '' : raw('disabled')}><i style="height:${c.level / 3 * 100}%"></i><b>${c.level || ''}</b></button>`))}</div>`;
// Une protection s'écrit avec les textes de l'interface, pour suivre la langue choisie ; les autres offres gardent leur aperçu.
const guard = a => (a ? `${a.name}: ${t('armor.x', { r: num(a.resist * 100), m: `${a.mobility > 0 ? '+' : ''}${num(a.mobility * 100)}`, e: a.energy })}` : '');
const seen = (g, o) => { const a = ARMORS[o.item]; if (lang() === 'en' && !a) { const q = o.preview?.(g) ?? o, [text, before, after] = [q.text ?? o.text, q.before, q.after].map(offerText); return { ...q, text, before, after }; } return lang() !== 'en' ? o.preview?.(g) ?? o : { text: `${a.text}. ${t('armor.hidden')}`, before: guard(ARMORS[g.armor]) || '–', after: guard(a), lines: [] }; };
export const shop = {
  id: 'shop', title: 'shop.title', cls: 'veil shop',
  view(ui, p) {
    const g = ui.app.game, first = g.phase === 'construction', c = calls(g), gen = p.gen && g.gens.find(o => o.uid === p.gen && o.hp > 0), cost = g.repairCost, last = g.day >= g.lastDay && !first, builds = Object.values(GENERATORS).filter(x => onSale(g, x.id));
    return h`<header class="head">${first ? h`<h1>${t(coming(g) ? 'shop.rush' : 'shop.first')}</h1>` : steps('shop', g)}<div class="grow"></div>${deckButton(g)}<span class="purse"><span class="cr" id="s-cr">${num(g.credits)}</span></span></header>
      ${c.charge && h`<div class="forecast">${chargeBar(g)}<p id="s-fc" role="status">${forecast(g)}</p></div>`}${this.lesson(ui, g)}
      <div class="stage3"><section class="ground"><h2>${t('shop.network')}</h2>${plan(g, p)}${p.id && p.at != null && this.site(g, p)}
        <div class="row">${g.rules.repair ? button('repair', cost ? h`${t(cost > g.credits ? 'shop.repair.part' : 'shop.repair')} <span class="cr">${num(Math.min(cost, g.credits))}</span>` : t('shop.repaired'), { cls: cost ? 'go small' : 'ghost', off: !cost || !g.credits }) : h`<p class="note">${t('shop.norepair')}</p>`}${g.rules.repair && this.armor(g)}</div>
        ${g.rank('U148') > 0 && !gen && dual(g) && h`<p class="note">${t('dual.now', { name: dual(g).name })}</p>`}
        ${gen ? this.genCard(g, gen) : g.rules.build ? h`<h3>${t('shop.build')}</h3><p class="note">${p.id ? t('shop.place', { name: GENERATORS[p.id].name }) : t('shop.pick')}</p><div class="builds">${builds.map(x => h`<button class="item" data-act="pick" data-arg="${x.id}" data-hover="${'gen:' + x.id}" aria-pressed="${String(p.id === x.id)}" ${g.credits < g.genPrice(x.id) || !g.freeSlots().length ? raw('disabled') : ''}><span><b>${x.name}</b><small>${t('gen.x', { hp: x.hp, c: comma(x.charge) })}${x.text && x.text !== 'Aucun' ? `. ${x.text}` : ''}</small></span><span class="cr">${num(g.genPrice(x.id))}</span></button>`)}</div>` : h`<p class="note">${t('shop.nobuild')}</p>`}</section>
      <section class="trade">${g.outbreak && outbreak(g)}<h2>${t('shop.modules')}</h2><div class="mods">${['power', 'cooling'].map(k => { const v = g.modulePrice(k), n = g.modules[k]; return h`<button class="item" data-act="module" data-arg="${k}" ${v === null || g.credits < v ? raw('disabled') : ''}><span><b>${t('module.' + k)}</b><small>${v === null ? t('module.max') : moduleGain(g, k).map(l => h`<span class="gainline">${l}</span>`)}</small><span class="pips">${Array.from({ length: data.modules[k].max }, (_, i) => h`<i class="${i < n ? 'had' : i === n ? 'new' : ''}"></i>`)}</span></span>${v !== null && h`<span class="cr">${num(v)}</span>`}</button>`; })}</div>
        ${this.profile(g, first)}${!first && h`<div class="split"><h2>${t('shop.stalls')}</h2><div class="grow"></div>${Shop.shopLevel(g) >= 8 && g.stalls.length > 1 && button('versus', t(p.versus ? 'shop.stalls.back' : 'shop.versus'), { cls: `ghost small ${p.versus ? 'on' : ''}` })}${button('reroll', h`${t('reroll')} <span class="cr">${g.rerollPrice}</span>`, { cls: 'ghost small', off: g.credits < g.rerollPrice || !g.stalls.length || Shop.canReroll?.(g) === false })}</div>${p.versus && Shop.shopLevel(g) >= 8 ? this.versus(g) : g.stalls.length ? h`<div class="stalls">${g.stalls.map(o => this.stall(g, o))}</div>` : h`<p class="note">${t('shop.empty')}</p>`}`}
        ${g.bench?.length > 0 && h`<p class="note">${t('shop.bench')}</p>`}</section></div>
      <footer class="launch"><p class="tomorrow">${this.tomorrow(g, first)}${g.decor?.notice && h` <b class="warn">${icon('blast')}${say(g.decor.notice)}</b>`}</p>${!first && g.canLaunch && button('judge', t('shop.judge', { name: SUPERS[g.superweapon]?.name ?? 'Judgment' }), { cls: 'go big' })}${!last && button('next', coming(g) ? t('shop.boss', coming(g)) : t(first ? 'shop.start' : 'shop.next', { n: first ? 1 : g.day + 1 }), { cls: g.canLaunch && !first ? 'ghost' : 'go big', focus: true })}</footer>`;
  },
  // Poser, tourner, valider : la fiche du chantier. Un refus dit pourquoi.
  site(g, p) {
    const x = GENERATORS[p.id], at = placement(g, p.id, p.at, p.turn), r = reach(g, { id: p.id, rank: 0 }), price = g.genPrice(p.id), poor = g.credits < price; return h`<div class="panel site"><h3>${t('site.title', { name: x.name, i: p.at + 1 })}</h3><p>${t('site.size', { size: x.cells })}${r > 0 ? ` ${t('site.reach', { n: Math.round(r / CELL) })}` : ''} ${at.ok ? '' : h`<span class="warn">${say(at.reason)}.</span>`}</p>
      <div class="row">${button('turn', h`${t('site.turn')} <kbd>R</kbd>`, { cls: 'ghost small' })}${button('raise', h`${t('site.ok')} <span class="cr">${num(price)}</span>`, { cls: 'go small', off: !at.ok || poor })}${button('unsite', t('site.cancel'), { cls: 'ghost small' })}</div></div>`;
  },
  // Les deux dernières leçons du premier soir : réparer, puis construire. Chacune s'efface quand le geste est fait.
  lesson(ui, g) {
    const o = ui.app.options; if (!o.hints || !g.rules.gens.length) return ''; const cheap = Math.min(...Object.keys(GENERATORS).map(id => g.genPrice(id) || Infinity)), id = !o.learned.repair && g.phase === 'shop' && g.rules.repair && g.repairCost > 0 && g.credits > 0 ? 'repair' : !o.learned.build && g.rules.build && calls(g).charge && g.freeSlots().length && g.credits >= cheap && g.forecast() < g.rules.chargeTarget ? 'build' : null;
    const said = id ? 'hint.' + id : g.phase === 'shop' && g.day <= 2 ? 'ground.' + (g.grand ? 'grand' : g.map.id) : null;
    return said && h`<p class="lesson" role="status">${t(said)}</p>`;
  },
  // Comparateur, ouvert au niveau 8 de la boutique : toutes les offres du soir sur les mêmes lignes.
  versus(g) {
    const list = g.stalls.filter(o => !o.sold); return h`<table class="compare versus"><thead><tr><th>${t('versus.offer')}</th><th>${t('versus.price')}</th><th>${t('versus.change')}</th><th>${t('versus.left')}</th><th></th></tr></thead><tbody>${list.map(o => { const q = seen(g, o), ok = g.credits >= o.price && o.useful?.(g) !== false; return h`<tr class="r-${rarity(o)}"><th scope="row"><b>${offerText(o.name)}</b><small>${tr('stall.' + o.kind) ?? o.kind}, ${t('rar.' + rarity(o)).toLowerCase()}</small></th><td><span class="cr">${num(o.price)}</span></td><td>${q.lines?.length ? h`<ul class="plain">${q.lines.map(l => h`<li>${l.label} <s>${l.before}</s> <b class="${l.better ? 'ok' : ''}">${l.after}</b></li>`)}</ul>` : q.after}</td><td>${g.credits >= o.price ? num(g.credits - o.price) : '–'}</td><td>${button('stall', t('buy'), { arg: o.id, cls: ok ? 'go small' : 'ghost small', off: !ok })}</td></tr>`; })}</tbody></table>`;
  },
  // Omega change de profil entre deux journées, jamais pendant.
  profile(g, first) {
    if (g.platform !== 'T020' || g.rules.normalized || (g.day >= g.lastDay && !first)) return ''; const own = g.config.profile ?? null, next = nextProfile(g, first ? 1 : g.day + 1), row = (id, name, text) => h`<button class="item" data-act="profile" data-arg="${id}" aria-pressed="${String((own ?? '') === id)}"><span><b>${name}</b><small>${text}</small></span></button>`;
    return h`<h2>${t('profile.title')}</h2><p class="note">${t('profile.x')}</p><div class="mods profiles">${row('', t('profile.auto'), t('profile.auto.x', { name: t('profile.' + next) }))}${Object.keys(PROFILES).map(id => row(id, t('profile.' + id), t(`profile.${id}.x`)))}</div>`;
  },
  // L'armure se répare en une fois, au prix plein : le bouton est grisé si elle est intacte ou si les crédits manquent.
  armor(g) {
    if (!g.armor) return ''; const cost = armorRepairCost(g), hp = Math.floor(g.armorHp ?? 100);
    return button('armor', cost ? h`${t('shop.armor', { n: hp })} <span class="cr">${num(cost)}</span>` : t('shop.armor.ok'), { cls: cost && cost <= g.credits ? 'go small' : 'ghost', off: !cost || cost > g.credits, title: ARMORS[g.armor]?.name });
  },
  stall(g, o) {
    const p = seen(g, o), ok = !o.sold && g.credits >= o.price && o.useful?.(g) !== false; return h`<article class="stall r-${rarity(o)} ${o.sold ? 'sold' : ''}"><small>${tr('stall.' + o.kind) ?? Shop.KINDS?.[o.kind] ?? o.kind}, ${t('rar.' + rarity(o)).toLowerCase()}</small><b>${offerText(o.name)}</b><p>${p.text ?? o.text}</p>${!o.sold && lines({ ...p, lines: Shop.shopLevel(g) >= 8 ? p.lines : p.lines?.slice(0, 3) })}
      <div class="row">${button('stall', o.sold ? t('shop.sold') : o.useful?.(g) === false ? t('shop.useless') : h`${t('buy')} <span class="cr">${num(o.price)}</span>`, { arg: o.id, cls: ok ? 'go small' : 'ghost small', off: !ok })}${g.lockStall && !o.sold && h`<button class="ghost small" data-act="lock" data-arg="${o.id}" aria-pressed="${String(!!o.locked)}">${icon('lock')} ${t(o.locked ? 'shop.locked' : 'shop.lock')}</button>`}</div></article>`;
  },
  genCard(g, o) {
    const x = GENERATORS[o.id]; return h`<div class="panel gencard"><div class="split"><h3>${say(o.name)}</h3>${button('gen', t('close'), { arg: o.uid, cls: 'ghost small' })}</div><p>${t('gen.now', { hp: Math.ceil(o.hp), max: Math.round(o.max), c: comma(g.genCharge(o), 2) })}${x.text && x.text !== 'Aucun' ? ` ${x.text}.` : ''}</p>
      ${g.upgradeGen ? h`<div class="stack">${BRANCH.map(b => { const v = g.upgradePrice(o, b), other = o.branch && o.branch !== b; return h`<button class="item" data-act="upgrade" data-arg="${b}" data-hover="${'up:' + b}" ${v == null || g.credits < v ? raw('disabled') : ''}><span><b>${t('branch.' + b)}</b><small>${other ? t('branch.other') : o.rank >= 3 ? t('branch.max') : t('branch.x.' + b, { n: o.rank + 1 })}</small></span>${v != null && h`<span class="cr">${num(v)}</span>`}</button>`; })}</div>` : ''}
      ${g.rank('U148') > 0 && (dual(g) === o ? h`<p class="note">${t(g.dual === o.uid ? 'dual.here' : 'dual.auto')}</p>` : '')}${g.rank('U148') > 0 && g.dual !== o.uid && h`<div class="row">${button('dual', t('dual.pick'), { cls: 'go small' })}</div>`}
      ${g.sellGen && g.sellPrice(o) != null && button('sell', h`${t('shop.sell')} <span class="cr">+${num(g.sellPrice(o))}</span>`, { cls: 'ghost small' })}</div>`;
  },
  tomorrow(g, first) { const b = coming(g); if (b) return t('shop.rival', b); const w = bible.weather[first ? g.weather : g.nextWeather], e = !first && g.nextEvent && bible.dayEvents[g.nextEvent]; if (!first && g.day >= g.lastDay) return t('shop.last'); return h`${t(first ? 'shop.today' : 'shop.tomorrow', { w: t('MET.' + w.id).toLowerCase() })}${g.rules.weather && w.text && !/^Aucun/.test(w.text) ? ` ${w.text}.` : ''}${e && h` <b>${t(e.weight === 'Majeur' ? 'event.major' : 'event.minor')}, ${tr('EVH.' + e.id) ?? e.name}</b> : ${tr('EVHx.' + e.id) ?? e.text}. ${t('shop.answer', { text: e.answer.toLowerCase() })}`}`; },
  // Survol d'un générateur : la phrase de charge montre tout de suite ce que l'achat changerait.
  hover(ui, v, p) {
    const n = document.querySelector('#s-fc'), g = ui.app.game; if (!n) return; const [k, id] = (v ?? (p.id && p.at != null ? 'gen:' + p.id : '')).split(':'); let extra = 0; if (k === 'gen') extra = GENERATORS[id].charge * (1 + g.sum('charge', { gen: { id } })); else if (k === 'slot' && p.id) extra = GENERATORS[p.id].charge * (1 + g.sum('charge', { gen: { id: p.id } })); else if (v === 'up:production') { const o = g.gens.find(q => q.uid === p.gen); if (o) extra = GENERATORS[o.id].charge * 0.1; }
    n.textContent = forecast(g, extra); n.classList.toggle('try', extra > 0); const w = document.querySelector('.forecast .want'); if (w) w.style.width = Math.min(100, g.forecast(extra) / g.rules.chargeTarget * 100) + '%';
  },
  drawn(ui, p, menu) { if (!p.id || p.at == null) return; this.hover(ui, 'gen:' + p.id, p); if (p.shown !== p.at) { p.shown = p.at; menu.querySelector('.site')?.scrollIntoView?.({ block: 'nearest' }); } },
  key(ui, e, p) { if (e.key.toLowerCase() !== 'r' || !p.id || p.at == null) return false; shop.on.turn(ui, null, null, p); return true; },
  on: {
    pick(ui, id, el, p) { p.id = p.id === id ? null : id; p.gen = null; p.at = null; p.turn = 0; ui.draw(); if (p.id) ui.menu.querySelector('.slot.free')?.focus({ preventScroll: true }); },
    slot(ui, i, el, p) { if (!p.id) { ui.toast(t('shop.pick')); return; } if (p.at === Number(i)) { shop.on.raise(ui, null, el, p); return; } p.at = Number(i); ui.app.sound.play('ui'); ui.draw(); },
    turn(ui, a, el, p) { p.turn = ((p.turn ?? 0) + 1) % 4; ui.draw(); }, unsite(ui, a, el, p) { p.at = null; ui.draw(); }, versus(ui, a, el, p) { p.versus = !p.versus; ui.draw(); },
    raise(ui, a, el, p) { const g = ui.app.game, why = placement(g, p.id, p.at, p.turn); if (ui.app.act('buildTurned', p.id, p.at, p.turn ?? 0)) { ui.app.sound.play('build'); ui.toast(t('shop.built', { name: GENERATORS[p.id].name }), 'good'); ui.app.options.learned.build = 1; p.at = null; p.turn = 0; } else ui.toast(why.ok ? t('shop.refused') : say(why.reason), 'bad'); if (g.credits < g.genPrice(p.id)) p.id = null; done(ui); },
    profile(ui, id) { if (ui.app.act('setProfile', id || null)) ui.app.sound.play('ui'); done(ui); },
    armor(ui) { if (ui.app.act('repairArmor')) ui.app.sound.play('repair'); done(ui); },
    gen(ui, uid, el, p) { p.gen = p.gen === Number(uid) ? null : Number(uid); p.id = p.at = null; ui.draw(); }, repair(ui) { if (ui.app.act('repair')) { ui.app.sound.play('repair'); ui.app.options.learned.repair = 1; } done(ui); },
    cell(ui, i) { ui.app.act('chooseCell', Number(i)); done(ui); }, module(ui, k) { if (ui.app.act('buyModule', k)) ui.app.sound.play('build'); done(ui); }, stall(ui, id) { if (ui.app.act('buyStall', id)) ui.app.sound.play('build'); done(ui); }, lock(ui, id) { if (!ui.app.act('lockStall', id)) ui.toast(t('shop.nolock'), 'bad'); ui.draw(); }, reroll(ui) { if (ui.app.act('reroll')) ui.app.sound.play('card'); done(ui); },
    dual(ui, a, el, p) { if (ui.app.act('chooseDual', ui.app.game.gens.find(o => o.uid === p.gen))) ui.app.sound.play('build'); done(ui); },
    upgrade(ui, b, el, p) { if (ui.app.act('upgradeGen', ui.app.game.gens.find(o => o.uid === p.gen), b)) ui.app.sound.play('build'); done(ui); }, async sell(ui, a, el, p) { const o = ui.app.game.gens.find(q => q.uid === p.gen); if (!await ui.ask({ title: t('shop.sell'), text: t('shop.sell.x', { name: say(o.name) }), yes: t('shop.sell') })) return; ui.app.act('sellGen', o); p.gen = null; done(ui); },
    next: ui => ui.app.next(), judge: ui => ui.app.judge()
  },
  async back(ui) { if (await ui.ask({ title: t('pause.quit'), text: t('pause.quit.x'), yes: t('pause.quit') })) { ui.app.store(); ui.app.home(); } }
};
// Un achat change la partie : l'image suit, la sauvegarde aussi.
function done(ui) { ui.app.consume(); ui.app.store(); ui.draw(); }
// Ce que le prochain rang d'un module change vraiment sur l'arme en main, cartes comprises : la valeur d'aujourd'hui, puis la suivante. Une ligne qui ne bouge pas ne se montre pas.
const GAIN = { power: [['module.damage', g => Cards.shotDamage(g)], ['module.walker', g => Cards.shotsToKill(g)]], cooling: [['module.heat', g => g.cooling]] };
export function moduleGain(g, k) {
  const read = () => GAIN[k].map(([, f]) => dec(Number(f(g).toFixed(1)))), random = g.combatRandom; g.combatRandom = () => 1; let a, b; try { a = read(); g.modules[k]++; try { b = read(); } finally { g.modules[k]--; } } finally { g.combatRandom = random; }
  return GAIN[k].flatMap(([key], i) => (a[i] === b[i] ? [] : [t(key, { a: a[i], b: b[i] })]));
}

// --- Résultat ---------------------------------------------------------------------------------
// Même partie, nouvelle graine, avec la progression d'aujourd'hui.
const again = ui => { const { seed, basis, calendar, walls, threat0, arms, gaps, crate, rampart, breach, rhythm, ...c } = ui.app.config; return c; };
// L'épitaphe vient du profil, en français. En anglais on la redit à partir des mêmes conditions.
const told = (g, x, rank) => { const down = g.gens.filter(o => o.hp <= 0).length; return lang() === 'fr' || g.phase !== 'victory' ? (lang() === 'fr' && x.epitaph) || t('result.x') : t('told.' + (rank.startsWith('S') ? 'best' : !down && g.gens.length ? 'whole' : down >= 4 ? 'dark' : 'home'), { hero: g.hero }); };
const clock = s => `${Math.floor(s / 60)} min ${String(Math.floor(s % 60)).padStart(2, '0')} s`, mark = (o, v) => ({ points: num, temps: clock, boss: clock }[recordKind(o.id)] ?? comma)(v);
const drill = ui => { const g = ui.app.game; return g.phase === 'defeat' && g.boss?.hp > 0 && !g.config.training && !!meta('practice').canPractice?.(ui.app.profile, g.boss.id); };
export const result = {
  id: 'result', title: 'result.title', cls: 'veil',
  enter(ui, p) { p.gain = ui.app.finish(); const won = toTell(ui.app.profile); p.won = won.map(o => o.id); ui.app.sound?.earned?.(won); },
  view(ui, p) {
    const g = ui.app.game, won = g.phase === 'victory', r = g.result ?? {}, x = p.gain ?? {}, rank = r.rank ?? x.rank ?? '–', score = r.score ?? x.score, parts = r.parts, st = g.stats, tip = won ? null : g.stats.shots && st.hits / st.shots < 0.45 ? 'aim' : g.reason === 'charge' ? 'charge' : g.reason === 'enrage' ? 'boss' : g.modules.power < 2 ? 'power' : 'repair', c = x.chapter, m = x.mission, more = [...(x.unlocks ?? []), ...(c?.unlocks ?? []), ...(m?.unlocks ?? [])].filter(u => !p.won?.includes(u.id)), fact = [...(c?.factions ?? []), ...(m?.factions ?? [])].filter(f => f.points), next = c?.won ? c : null;
    const rush = g.rush && !g.config.training; return h`<div class="evening ${won ? 'won' : 'lost'}"><h1>${t(g.config.training ? (won ? 'train.won' : 'train.lost') : won ? (g.rush ? 'result.rush' : 'result.won') : 'result.lost')}</h1><p class="lead">${r.text && !won && lang() === 'fr' ? r.text : tr('reason.' + g.reason) ?? told(g, x, rank)}</p>${won && x.epitaph && tr('reason.' + g.reason) && h`<p class="quote">${told(g, x, rank)}</p>`}${p.said && h`<p class="note">${p.said.name}${lang() === 'fr' ? ' : ' : ': '}${p.said.text}</p>`}${tip && h`<p class="note">${t('tip.' + tip)}</p>`}
      <div class="two"><section class="panel"><div class="rank"><b>${rank}</b><span>${score != null ? t('result.score', { n: comma(score) }) : ''}${r.medal && h`<small>${t('medal.' + r.medal)}</small>`}</span></div>${parts && h`<ul class="share">${Object.entries(parts).filter(([, v]) => v !== null).map(([k, v]) => { const max = { network: 40, accuracy: 25, early: 20, boss: 15 }[k]; return h`<li><span>${t('part.' + k)}</span>${meter(v / max, t('part.' + k), 'rose')}<b>${Math.round(v)} / ${max}</b></li>`; })}</ul>`}
        ${r.goals && h`<h3>${t('goals.title')}</h3>${goalList(r.goals)}`}<dl class="facts">${g.mode.scored && r.points != null && h`<div><dt>${t('goals.score')}</dt><dd>${num(r.points)}</dd></div>`}${rush ? h`<div><dt>${t('result.bosses')}</dt><dd>${g.bossesDown ?? 0} / ${g.rush.total}</dd></div><div><dt>${t('result.time')}</dt><dd>${clock(g.rush.time)}</dd></div>` : h`<div><dt>${t('result.day')}</dt><dd>${g.day}</dd></div>`}<div><dt>${t('result.kills')}</dt><dd>${num(st.kills)}</dd></div><div><dt>${t('result.accuracy')}</dt><dd>${pct(st.shots ? Math.round(st.hits / st.shots * 100) : 0)}</dd></div><div><dt>${t('result.heads')}</dt><dd>${num(st.heads)}</dd></div><div><dt>${t('result.combo')}</dt><dd>${st.bestCombo}</dd></div><div><dt>${t('result.gens')}</dt><dd>${g.gens.filter(o => o.hp > 0).length} / ${g.gens.length}</dd></div>${r.civilians?.total > 0 && h`<div><dt>${t('result.civil')}</dt><dd>${r.civilians.saved} / ${r.civilians.total}</dd></div>`}<div><dt>${t('load.crisis')}</dt><dd>${crisisName(g.crisis)}</dd></div></dl></section>
      <section class="panel"><h2>${t('result.gains')}</h2>${Object.values(x.resources ?? {}).some(Boolean) ? h`<div class="purse wrap">${Object.entries(x.resources).filter(([, n]) => n > 0).map(([id, n]) => h`<span>${amount(id, n)}<small>${bible.resources[id].name}</small></span>`)}</div>` : h`<p class="note">${t(g.config.training ? 'train.nothing' : 'result.nothing')}</p>`}
        ${x.craftDeal > 0 && h`<p class="ok">${t('result.craft', { n: Math.round(x.craftDeal * 100) })}</p>`}${Object.entries(x.xp ?? {}).length > 0 && h`<ul class="plain">${Object.entries(x.xp).map(([k, v]) => h`<li>${ARMS[k]?.name ?? k} <b>+${num(v)} XP</b></li>`)}${(x.levels ?? []).map(l => h`<li class="ok">${t('result.level', { name: l.name, n: l.to })}</li>`)}</ul>`}
        ${p.won?.length > 0 && h`<h3>${t('menu.showcase')}</h3><ul class="plain">${p.won.map(id => ({ id, kind: lineOf(id) })).map(o => LINES[o.kind]().find(q => q.id === o.id)).map(o => h`<li><b>${o.name}</b>${o.hero ? `, ${o.hero}` : ''} <small class="special">${t('show.' + o.kind)}</small> ${button('shelf', t('show.see'), { arg: o.id, cls: 'ghost small' })}</li>`)}</ul>`}${x.loot?.length > 0 && h`<h3>${t('result.loot')}</h3><ul class="plain">${x.loot.map(l => h`<li><b>${l.name ?? t('result.coupons', { n: l.amount })}</b>${l.collection ? `, ${l.collection}` : ''} ${l.id && coverTag(ui, l.id)}${!next && l.id && bible.costumes[l.id] && button('try', t('result.try'), { arg: l.id, cls: 'ghost small' })}</li>`)}</ul>`}${more.length > 0 && h`<h3>${t('result.unlocks')}</h3><ul class="plain">${more.slice(0, 6).map(u => h`<li><b>${u.name}</b>${u.reason ? `, ${say(u.reason)}` : ''}</li>`)}${more.length > 6 && h`<li>${t('result.more', { n: more.length - 6 })}</li>`}</ul>`}
        ${c?.recruits.length > 0 && h`<h3>${t('campaign.recruit')}</h3><p>${c.recruits.join(', ')}</p>`}${m?.won && h`<h3>${m.mission.name}</h3><div class="purse">${Object.entries(m.reward).filter(([, n]) => n > 0).map(([id, n]) => amount(id, n))}</div>`}
        ${c?.civilians && h`<p>${t('campaign.civil', { saved: num(c.civilians.saved), total: num(c.civilians.total) })}</p>`}${x.archives?.length > 0 && h`<h3>${t('codex.archives')}</h3><ul class="plain">${x.archives.map(a => h`<li>${a.title}</li>`)}</ul>`}${fact.length > 0 && h`<h3>${t('codex.factions')}</h3><ul class="plain">${fact.map(f => h`<li>${f.name} <b>${f.points > 0 ? '+' : ''}${f.points}</b>${f.tier ? `, ${f.tier}` : ''}</li>`)}</ul>`}
        ${x.records?.length > 0 && h`<h3>${t('result.records')}</h3><ul class="plain">${x.records.map(o => h`<li>${recordName(o.id)} <b>${mark(o, o.value)}</b>${o.previous != null ? ` (${t('result.before', { v: mark(o, o.previous) })})` : ''}</li>`)}</ul>`}${x.ranked === false || ui.app.assisted ? h`<p class="note">${t('set.assisted')}</p>` : ''}</section></div>
      <div class="foot">${next ? button('story', t('result.story'), { cls: 'go', focus: true }) : button('again', t('result.again'), { cls: 'go', focus: true })}${next && button('again', t('result.again'))}${button('change', t('result.change'))}${drill(ui) && button('train', t('train.retry', { n: Math.min(g.boss.stage ?? 0, 8) + 1 }))}${g.lab && Modes.exportLab && button('measures', t('lab.export'))}${won && button('photo', t('menu.photo'))}${button('home', t('menu.title'))}</div></div>`;
  },
  on: {
    again: ui => ui.app.start(again(ui)),
    // Perdu face à un boss : reprendre à la phase qui a bloqué.
    train: ui => { const b = ui.app.game.boss, n = (b.stage ?? 0) + 1; ui.app.home(); ui.go('menu', {}, { reset: true }); ui.go('loadout', { config: meta('practice').practice(b.id, n), title: t('train.of', { name: bible.bosses[b.id].name, n }) }); },
    change: ui => { const c = again(ui); ui.app.home(); ui.go('menu', {}, { reset: true }); ui.go('loadout', { config: c }); },
    // Après une victoire de campagne : la scène, le choix du chapitre, la fin s'il y en a une, puis la carte.
    story(ui, a, el, p) {
      const c = p.gain.chapter, n = c.chapter, map = () => { ui.go('menu', {}, { reset: true }); ui.go('campaign', { n: Math.min(20, n + 1) }); }, end = () => { map(); if (c.ending) tellEnding(ui, c.ending); };
      const ask = c.choices[0], lines = [...c.scenes.outro, ...(ask ? [{ who: ask.who, text: ask.question, choices: ask.options.map(o => ({ value: o.id, text: `${o.name}. ${o.text}` })) }] : [])]; ui.app.home(); ui.go('menu', {}, { reset: true });
      scene(ui, lines, { set: 'terminal', then: v => { if (ask && v !== undefined) meta('campaign').choose(ui.app.profile, ask.id, v); end(); } });
    },
    measures: ui => { download('dead-siege-mesures.json', new Blob([Modes.exportLab(ui.app.game)], { type: 'application/json' })); ui.toast(t('save.exported'), 'good'); },
    shelf: (ui, id) => { ui.app.home(); ui.go('menu', {}, { reset: true }); ui.go('showcase', { tab: lineOf(id), id: { [lineOf(id)]: id } }); },
    try: (ui, id) => { const hero = ui.app.config.hero; ui.app.home(); ui.go('menu', {}, { reset: true }); ui.go('wardrobe', { hero, look: { ...lookOf(ui.app, hero), costume: id, colors: null } }); },
    photo: ui => { const hero = ui.app.config.hero; ui.app.home(); ui.go('menu', {}, { reset: true }); ui.go('photo', { hero }); }, home: ui => { ui.app.home(); ui.go('menu', {}, { reset: true }); }
  },
  back(ui) { ui.app.home(); }
};
