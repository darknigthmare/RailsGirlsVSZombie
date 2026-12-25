// Les douze commerces d'Elysium : tout s'achète avec ce qu'on gagne en jouant, jamais avec de l'argent réel.
import { h, raw, button, tabs } from '../dom.js';
import { t, num } from '../text.js';
import { head, purse, price } from './common.js';
import { coverTag } from './adult.js';
import { meta } from '../meta.js';
import { bible } from '../../sim/core.js';

const PAGE = 60;
export const market = {
  id: 'market', title: 'menu.market',
  view(ui, p) {
    const eco = meta('economy'), prof = ui.app.profile, shops = eco.SHOPS ?? []; if (!shops.length) return h`${head(ui, t('menu.market'))}<p class="note">${t('photo.none')}</p>`;
    const s = shops.find(x => x.id === (p.shop ??= shops[0].id)), all = eco.stock(prof, s.id), list = p.all ? all : all.filter(o => !o.owned), seen = list.slice(0, p.n ??= PAGE), bag = prof.data.supplies ?? {}, packed = prof.data.packed ?? [];
    return h`${head(ui, t('menu.market'), purse(ui, Object.keys(bible.resources)))}${tabs(t('menu.market'), shops.map(x => [x.id, x.name]), s.id, 'shop')}<div class="body" data-scroll="market"><p class="lead"><b>${s.keeper}</b> « ${s.line} »</p>
      <div class="row"><label class="chip"><input type="checkbox" data-in="all" ${p.all ? raw('checked') : ''}>${t('market.all')}</label><span class="note" role="status">${t('market.count', { n: num(list.length) })}</span></div>
      ${s.sells.includes('supplies') && h`<p class="note">${t('market.packed', { n: packed.length })}</p>`}
      <div class="grid goods">${seen.map(o => h`<article class="stall ${o.owned ? 'sold' : ''}"><b>${o.name}</b>${o.kind === 'costumes' && coverTag(ui, o.id)}${o.text && h`<p>${o.text}</p>`}<div class="row">${o.owned ? h`<span class="ok">${t('market.owned')}</span>` : o.locked ? h`<span class="note">${o.locked}</span>` : button('buy', h`${t('buy')} ${price(o.cost)}`, { arg: `${o.kind}:${o.id}`, cls: o.affordable ? 'go small' : 'ghost small', off: !o.affordable })}
        ${o.kind === 'supplies' && bag[o.id] > 0 && button('pack', t(packed.includes(o.id) ? 'market.inbag' : 'market.pack', { n: bag[o.id] }), { arg: o.id, cls: 'ghost small', off: packed.includes(o.id) || packed.length >= 2 })}</div></article>`)}</div>
      ${!list.length && h`<p class="note">${t('market.empty')}</p>`}${list.length > seen.length && h`<div class="foot">${button('more', t('market.more', { n: num(list.length - seen.length) }))}</div>`}</div>`;
  },
  on: {
    shop(ui, id, el, p) { p.shop = id; p.n = PAGE; ui.draw(); }, more(ui, a, el, p) { p.n += PAGE; ui.draw(); }, input(ui, k, v, el, p) { p.all = v; ui.draw(); }, pack(ui, id) { meta('economy').packSupply(ui.app.profile, id); ui.draw(); },
    buy(ui, arg, el, p) { const [kind, id] = arg.split(':'), o = meta('economy').stock(ui.app.profile, p.shop).find(x => x.kind === kind && x.id === id), ok = meta('economy').buy(ui.app.profile, kind, id); ui.toast(ok ? t('bought', { name: o.name }) : t('cannotPay'), ok ? 'good' : 'bad'); if (ok) ui.app.sound.play('build'); ui.draw(); }
  }
};
