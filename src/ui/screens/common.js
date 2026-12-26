// Morceaux partagés par les écrans : en-tête, bourse, prix, disponibilité, budget d'énergie.
import { h, button } from '../dom.js';
import { t, tr, num } from '../text.js';
import { icon, RESOURCE_ICON } from '../icons.js';
import { bible } from '../../sim/core.js';
import * as Arms from '../../sim/secondaries.js';
import { SECRET_WEAPONS } from '../../sim/weapons.js';
import { meta } from '../meta.js';
import { conditions, isLegend } from '../../meta/specials.js';

export const head = (ui, title, more = '') => h`<header class="head">${ui.stack.length > 1 && button('back', t('back'), { cls: 'back' })}<h1>${title}</h1><div class="grow"></div>${more}</header>`;
export const amount = (id, n) => h`<span class="res" title="${bible.resources[id].name}">${icon(RESOURCE_ICON[id])}<b>${num(n)}</b><span class="sr"> ${bible.resources[id].name}</span></span>`;
export const purse = (ui, ids = ['R01', 'R02', 'R05', 'R07']) => h`<div class="purse">${ids.map(id => amount(id, ui.app.profile.data.resources[id] ?? 0))}</div>`;
export const price = cost => h`<span class="price">${Object.entries(cost ?? {}).map(([id, n]) => amount(id, n))}</span>`;
// Armes du catalogue et quatre armes secrètes, montrées seulement une fois trouvées.
export const ARMS = { ...bible.weapons, ...SECRET_WEAPONS };
// Une tenue Legends se range à part des trois cents, mais se demande comme une tenue.
export const has = (ui, kind, id) => ui.app.profile.has(kind === 'weapons' && SECRET_WEAPONS[id] ? 'secrets' : kind === 'costumes' && isLegend(id) ? 'legends' : kind, id);
export const armsOf = ui => Object.values(ARMS).filter(w => !SECRET_WEAPONS[w.id] || has(ui, 'weapons', w.id));
// Comment obtenir un objet : phrases du catalogue, ou rien si le module manque.
export const sources = (kind, id) => (meta('catalog').sourcesOf?.(kind, id) ?? []).map(s => s.text).filter(Boolean);
export const offerOf = (ui, kind, id) => meta('economy').offer?.(ui.app.profile, kind, id) ?? null;
export function buyBox(ui, kind, id) {
  if (has(ui, kind, id)) return ''; const o = offerOf(ui, kind, id), from = kind === 'skins' || isLegend(id) ? conditions(ui.app.profile, kind, id).map(c => c.goal ? `${c.text} (${c.now} / ${c.goal})` : c.text) : sources(kind, id);
  return h`<div class="get">${from.length > 0 && h`<ul class="plain">${from.map(s => h`<li>${s}</li>`)}</ul>`}
    ${o && !o.locked && button('buy', h`${t('buy')} ${price(o.cost)}`, { arg: `${kind}:${id}`, cls: 'go small', off: !ui.app.profile.canPay(o.cost) })}
    ${o?.locked && h`<p class="note">${o.locked}</p>`}${!o && !from.length && h`<p class="note">${t('locked')}</p>`}</div>`;
}
export function buy(ui, arg) {
  const [kind, id] = arg.split(':'), ok = meta('economy').buy?.(ui.app.profile, kind, id);
  ui.toast(ok ? t('bought', { name: bible[kind]?.[id]?.name ?? id }) : t('cannotPay'), ok ? 'good' : 'bad'); if (ok) ui.app.sound.play('build'); ui.draw();
}
// Trois barres d'indices, avec leur valeur écrite.
export const bars = list => h`<dl class="bars">${list.map(([k, v]) => h`<div><dt>${k}</dt><dd><i style="width:${Math.min(100, v)}%"></i><b>${v}</b></dd></div>`)}</dl>`;
export const crisisName = c => t('crisis.' + c);
export const medal = v => v && h`<span class="medal ${v}">${t('medal.' + v)}</span>`;

// Budget d'énergie et supports d'une plateforme : l'arsenal décide ; à défaut, la règle de base de la page 05.
const LIGHT = ['T003', 'T004', 'T010', 'T012', 'T013', 'T016'];
export const mounts = platform => Arms.secondarySlots?.(platform) ?? (LIGHT.includes(platform) ? 1 : ['T006', 'T018'].includes(platform) ? 3 : 2);
export function energy(c) {
  const r = Arms.energyBudget?.(c); if (r) return { ...r, max: r.total, ok: r.ok ?? r.used <= r.total };
  const max = 100 + (c.platform === 'T006' ? 30 : c.platform === 'T015' ? -15 : 0), used = 40 + 20 * (c.secondaries?.length ?? 0) + (c.platform === 'T018' ? 0 : 5); return { used, max, ok: used <= max };
}
// Supports de tourelle (D64) : écrits par les règles. Le nom et l'effet se traduisent ici.
export const SUPPORTS = Arms.SUPPORTS ?? {};
export const supportName = id => (SUPPORTS[id] ? tr('support.' + id) ?? SUPPORTS[id].name : t('none.m'));
export const noSupport = platform => platform === 'T018';
export const ORDERS = Arms.ORDERS ?? { Focus: 'Ma cible', Guardian: 'Près des générateurs', Crowd: 'Les groupes', Elite: 'Les élites et les boss', Interceptor: 'Projectiles et volants', Manual: 'Suit mon réticule et ma gâchette' };

// Place laissée à la scène 3D entre les colonnes. En grand texte sur un écran bas, la fiche passe sous les choix (style.css) : tout le côté droit est à la scène.
// Écran bas : la colonne des choix y prend 44 % de la largeur, plus sa marge.
export const beside = (o, right) => (o.text >= 150 && innerHeight <= 800 ? { left: innerWidth * 0.62, right: 0 } : { left: Math.min(560, innerWidth * (innerHeight <= 520 ? 0.46 : 0.42)), right: innerWidth > 1100 ? right : innerWidth * 0.3 });
