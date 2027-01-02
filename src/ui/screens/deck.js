// « Vos cartes » : tout ce que la partie a déjà changé. Ouvert depuis la carte offerte, la boutique et la pause.
import { h, raw, button } from '../dom.js';
import { t, tr, say } from '../text.js';
import { head, ARMS } from './common.js';
import { bible } from '../../sim/core.js';
import { FUSIONS, cardById, fusionReady, textAt } from '../../sim/cards.js';
import { SUPPLIES, TECHS } from '../../sim/cards/goods.js';
import { DRONES } from '../../sim/drones.js';
import { ARMORS } from '../../sim/armors.js';
import { FAMILIES, art, fusionArt } from '../cardart.js';

export const pips = (rank, ranks, next = false) => h`<span class="pips" aria-label="${t('card.rank', { n: Math.min(ranks, rank + (next ? 1 : 0)), max: ranks })}">${Array.from({ length: ranks }, (_, n) => h`<i class="${n < rank ? 'had' : next && n === rank ? 'new' : ''}"></i>`)}</span>`;
export const owned = g => Object.keys(g.cards).filter(id => g.rank(id) > 0 && cardById[id]).map(id => cardById[id]);
// Fusions entamées, la plus avancée d'abord. id limite aux fusions qu'une carte nourrit.
export const brewing = (g, id) => Object.values(FUSIONS).filter(f => !g.fusions?.includes(f.id) && (id ? f.needs.includes(id) : f.needs.some(n => g.rank(n) > 0))).map(f => { const needs = f.needs.map(n => ({ id: n, name: bible.cards[n].name, rank: g.rank(n), ranks: bible.cards[n].ranks })); return { ...f, needs, part: needs.reduce((s, n) => s + Math.min(1, n.rank / n.ranks), 0) / needs.length, ready: fusionReady(g, f) }; }).sort((a, b) => b.part - a.part);
export const recipe = f => h`<ul class="recipe">${f.needs.map(n => h`<li class="${n.rank >= n.ranks ? 'ok' : ''}">${n.name} <b>${n.rank} / ${n.ranks}</b></li>`)}</ul>`;
export const deckButton = g => { const n = owned(g).length + (g.fusions?.length ?? 0); return n > 0 && button('go', t('deck.open', { n }), { arg: 'deck', cls: 'ghost small' }); };
const gear = g => [[t('deck.weapon'), [ARMS[g.weapon]?.name, g.stowed && ARMS[g.stowed.weapon]?.name]], [t('load.secondaries'), g.secondaries.map(s => ARMS[s.weapon]?.name)], [t('deck.drones'), g.drones.filter(d => !d.temporary).map(d => `${DRONES[d.kind]?.name}${d.power > 1 ? ` ×${d.power}` : ''}`)], [t('load.armor'), [ARMORS[g.armor]?.name]], [t('deck.techs'), (g.techs ?? []).map(id => TECHS.find(x => x.id === id)?.name)], [t('deck.supplies'), (g.supplies ?? []).map(id => SUPPLIES.find(x => x.id === id)?.name)]].map(([k, l]) => [k, l.filter(Boolean)]).filter(([, l]) => l.length);

export const deck = {
  id: 'deck', title: 'deck.title', cls: 'veil deck',
  view(ui) {
    const g = ui.app.game, mine = owned(g), brew = brewing(g), done = (g.fusions ?? []).map(id => FUSIONS[id]);
    return h`${head(ui, t('deck.title'))}<div class="body two wide-left"><div class="held" data-scroll="deck">${FAMILIES.map(f => { const l = mine.filter(c => c.family === f); return l.length > 0 && h`<h3>${tr('fam.' + f) ?? say(f)}</h3><div class="grid">${l.map(c => h`<article class="tile held1">${art(c, 'small')}<div><b>${c.name}</b>${pips(g.rank(c.id), c.ranks)}<small>${textAt(c, g.rank(c.id))}</small></div></article>`)}</div>`; })}${!mine.length && h`<p class="note">${t('deck.none')}</p>`}</div>
      <aside class="panel detail" data-scroll="deck2"><h2>${t('deck.fusions')}</h2>${done.map(f => h`<section class="fusion own">${fusionArt(f.needs, bible.cards)}<b>${f.name}</b><p>${f.text}</p></section>`)}${brew.map(f => h`<section class="fusion">${fusionArt(f.needs.map(n => n.id), bible.cards)}<b>${f.name}</b><p>${f.text}</p>${recipe(f)}${f.ready && h`<p class="ok">${t('deck.ready')}</p>`}</section>`)}${!brew.length && !done.length && h`<p class="note">${t('deck.nofusion')}</p>`}
        <h2>${t('deck.gear')}</h2><dl class="facts">${gear(g).map(([k, l]) => h`<div><dt>${k}</dt><dd>${l.join(', ')}</dd></div>`)}</dl></aside></div>`;
  },
  on: {}
};
