// Rassemble tous les textes d'Elysium : héroïnes, événements, discussions, duos, habitants, cadeaux.
import { bible } from '../../sim/core.js';
import { parse, talks, typo } from './format.js';
import { duoScenes } from './duos.js';
import Ashley from './ashley.js'; import Raven from './raven.js'; import Akira from './akira.js'; import Victoria from './victoria.js'; import Elena from './elena.js';
import Jillian from './jillian.js'; import Nyx from './nyx.js'; import Morgan from './morgan.js'; import Rebecca from './rebecca.js'; import Sasha from './sasha.js';
import Luna from './luna.js'; import Scarlet from './scarlet.js'; import Mei from './mei.js'; import Freya from './freya.js'; import Carmen from './carmen.js';
import Iris from './iris.js'; import Bianca from './bianca.js'; import Yuki from './yuki.js'; import Roxanne from './roxanne.js'; import Aurora from './aurora.js';
import { EPILOGUES as LATER, TITLES } from './epilogues.js';
export { walk, typo, shown, offered } from './format.js';
export { GIFTS, giftById } from './gifts.js';
export { RESIDENTS, residentById } from './residents.js';
export { ROOMS, LEVELS, room } from './rooms.js';

const RAW = { Ashley, Raven, Akira, Victoria, Elena, Jillian, Nyx, Morgan, Rebecca, Sasha, Luna, Scarlet, Mei, Freya, Carmen, Iris, Bianca, Yuki, Roxanne, Aurora };
export const NAMES = Object.values(bible.heroes).map(h => h.name);
export const bibleHero = Object.fromEntries(Object.values(bible.heroes).map(h => [h.name, h]));
export const CAST = Object.fromEntries(NAMES.map(name => {
  const r = RAW[name], events = parse(r.events, name).map(e => ({ ...e, name: bible.events[e.id].name }));
  return [name, {
    name, love: r.love, like: r.like, thanks: Object.fromEntries(Object.entries(r.thanks).map(([k, v]) => [k, typo(v)])), haunts: r.haunts, home: { ...r.home, text: typo(r.home.text) },
    decor: r.decor.map(([n, price, text], i) => ({ id: `${name}-D${i + 1}`, name: typo(n), cost: { R07: price }, text: typo(text) })), objects: r.objects ?? null, events, talks: talks(r.talks, name)
  }];
}));
export const EVENTS = Object.fromEntries(NAMES.flatMap(n => CAST[n].events.map(e => [e.id, e])));
// « La suite » : une scène de plus par héroïne, après la dixième. Elle ne compte pas parmi les 200 événements de la bible.
export const EPILOGUES = Object.fromEntries(parse(LATER, '').map((e, i) => { const hero = NAMES[i], own = l => { for (const s of l) { if (s.who === '') s.who = hero; for (const o of s.options ?? []) own(o.steps); if (s.steps) own(s.steps); } }; own(e.steps); return [e.id, { ...e, hero, name: TITLES[hero] }]; }));
export const sceneOf = id => EVENTS[id] ?? EPILOGUES[id];
export const DUOS = duoScenes(bible.duos);
