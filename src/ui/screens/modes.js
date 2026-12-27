// Les 24 modes et leurs options, puis l'équipement.
import { h, raw, button, choice, meter, tabs, facts } from '../dom.js';
import { t, tr, dec, num, lang, say, colon } from '../text.js';
import { icon } from '../icons.js';
import { head, energy, mounts, ORDERS, SUPPORTS, supportName, noSupport, bars, has, buyBox, buy, crisisName, ARMS, armsOf, beside } from './common.js';
import { bible, data } from '../../sim/core.js';
import { rulesVersion } from '../../meta/rules.js';
import { MODES, briefing, prepareConfig } from '../../sim/modes/index.js';
import { goalList } from '../goals.js';
import { SHEETS } from '../../sim/grand/sheets.js';
import { TUNING } from '../../sim/grand/rules.js';
import { PROFILES } from '../../sim/platforms.js';
import { VARIANTS } from '../../sim/supers.js';
import { duoFor } from '../../sim/duos.js';
import { duoProgress } from '../../meta/duos.js';
import { lookOf } from '../look.js';
import { PLAY_NOTHING } from '../meta.js';
import { saying, murmur, lend } from '../said.js';

export const modeText = m => tr('mode.' + m.id) ?? m.text;
export const valueOf = (o, conf) => conf[o.key] ?? o.value ?? (o.type === 'bool' ? false : o.values?.[0]);
// Une option de mode : { key, label, type, values, value, min, max, step }. type : bool, choice, range, group (values = sous-options), trial,
// une table du catalogue (hero, weapon, map, boss, weather, dayEvent, mutations…) ; une valeur de départ en tableau donne une liste à composer.
const TABLE = { weapon: 'weapons', map: 'maps', boss: 'bosses', weather: 'weather', platform: 'platforms', super: 'supers', dayEvent: 'dayEvents', mutations: 'mutations', foes: 'infected', generators: 'generators' };
const named = id => ARMS[id]?.name ?? bible.platforms[id]?.name ?? id;
const entries = o => (o.type === 'hero' ? Object.values(bible.heroes).map(x => [x.name, x.name]) : o.type === 'trial' ? o.values.map(id => [id, named(id)]) : TABLE[o.type] ? Object.entries(bible[TABLE[o.type]]).map(([id, x]) => [x.id ?? id, x.name])
  : (o.values ?? []).map(x => (Array.isArray(x) ? x : typeof x === 'object' ? [x.value ?? x.id, x.label ?? x.name] : [x, String(x)])));
export function modeOption(ui, o, conf, path = '') {
  if (o.type === 'group') return h`<section class="group"><h3>${tr('opt.' + o.key) ?? o.label}</h3>${o.values.map(x => modeOption(ui, x, conf[o.key] ?? {}, o.key + '.'))}</section>`;
  const v = valueOf(o, conf), id = path + o.key, label = tr('opt.' + id) ?? tr('opt.' + o.key) ?? o.label ?? o.key, name = h`<span class="name">${label}${o.text && h`<small>${o.text}</small>`}</span>`;
  if (o.type === 'bool') return h`<label class="field">${name}<input class="switch" type="checkbox" data-in="${id}" ${v ? raw('checked') : ''}></label>`;
  if (o.type === 'range' || o.type === 'number') return h`<label class="field">${name}<span class="slide"><input type="range" min="${o.min ?? 0}" max="${o.max ?? 100}" step="${o.step ?? 1}" value="${v ?? o.min ?? 0}" data-in="${id}"><output>${dec(v ?? o.min ?? 0)}</output></span></label>`;
  const list = entries(o), of = k => list.find(([a]) => a === k)?.[1] ?? k;
  if (Array.isArray(o.value)) return h`<div class="field tall">${name}<span class="chips">${v.map((k, i) => h`<button class="chip" data-act="drop" data-arg="${id}:${i}" aria-label="${t('opt.drop', { name: of(k) })}">${of(k)} <span aria-hidden="true">×</span></button>`)}<select data-in="${id}" aria-label="${t('opt.add')}"><option value="">${t('opt.add')}</option>${list.map(([a, b]) => h`<option value="${a}">${b}</option>`)}</select></span></div>`;
  if (list.length <= 4) return h`<div class="field" role="radiogroup" aria-label="${label}">${name}<span class="seg">${list.map(([a, b]) => h`<button role="radio" aria-checked="${String(String(a) === String(v))}" data-act="opt" data-arg="${id}:${a}">${b}</button>`)}</span></div>`;
  return h`<label class="field">${name}<select data-in="${id}">${o.value === null && h`<option value="">${t('none')}</option>`}${list.map(([a, b]) => h`<option value="${a}" ${String(a) === String(v) ? raw('selected') : ''}>${b}</option>`)}</select></label>`;
}
// Remet la valeur d'un champ dans le type attendu par le mode.
export function readOption(o, v, old) {
  if (o.type === 'bool') return !!v; if (o.type === 'range' || o.type === 'number') return Number(v); if (Array.isArray(o.value)) return v ? [...(old ?? o.value), v] : old ?? o.value; if (v === '' && o.value === null) return null;
  const hit = entries(o).map(([a]) => a).find(x => String(x) === String(v)); return hit ?? v;
}
// Retrouve l'option désignée par « groupe.clé » et l'endroit où ranger sa valeur.
export function place(mode, conf, id) { const [a, b] = id.split('.'), o = mode.options?.find(x => x.key === a); return b ? { o: o?.values.find(x => x.key === b), at: (conf[a] ??= {}), k: b } : { o, at: conf, k: a }; }

// Défi du jour et de la semaine : la date en temps universel donne la graine, donc le même défi partout.
export const today = (now = new Date()) => now.toISOString().slice(0, 10);
const dated = id => { const d = new Date(today() + 'T00:00:00Z'); if (id === 'MODE010') d.setUTCDate(d.getUTCDate() - (d.getUTCDay() + 6) % 7); return t(id === 'MODE010' ? 'mode.day.week' : 'mode.day.today', { d: d.toLocaleDateString(lang() === 'en' ? 'en-GB' : 'fr-FR', { day: 'numeric', month: 'long', timeZone: 'UTC' }) }); };
// Taille de la carte : normale, ou Grand Siège (src/sim/grand) dans les modes qui le permettent.
const canGrow = (id, map) => TUNING.modes.includes(id) && !!SHEETS[map] && !MODES[id].fixedMap;
const sizeOf = (id, conf, map) => (canGrow(id, map) && conf.scale === 'grand' ? 'grand' : 'normale');
const sizeOption = map => ({ key: 'scale', type: 'choice', value: 'normale', values: [['normale', t('scale.normale')], ['grand', t('scale.grand')]], text: t('scale.x', { place: say(SHEETS[map].place), h: SHEETS[map].height }) });

// Ce que la date impose à tout le monde : carte, taille, pilote, arme, contraintes et objectifs.
const imposed = id => briefing(prepareConfig({ mode: id, date: today() }));
const sheet = b => h`${facts([[t('map'), bible.maps[b.map].name], [t('opt.scale'), t(b.scale ? 'scale.grand' : 'scale.normale')], [t('load.hero'), b.hero], [t('load.partner'), b.partner ?? t('none')], [t('load.weapon'), ARMS[b.weapon].name], [t('goals.twists'), b.twists.map(x => `${x.name}${colon()}${x.text}`).join('. ')]])}${b.objectives.length > 0 && h`<h3>${t('goals.title')}</h3>${goalList(b.objectives)}`}`;

export const modes = {
  id: 'modes', title: 'menu.modes',
  view(ui, p) {
    const o = ui.app.options, id = p.id ??= bible.modes[o.mode] ? o.mode : 'MODE001', m = bible.modes[id], live = MODES[id], conf = (p.conf ??= {})[id] ??= {}, fixed = live?.dated && imposed(id), map = fixed ? fixed.map : conf.map ?? o.map, size = fixed ? fixed.scale ?? 'normale' : sizeOf(id, conf, map), best = Object.entries(ui.app.profile.data.records).filter(([k]) => k.startsWith(id + ':') && (live?.scored ? /:points$/.test(k) && k.includes(':grand') === (size === 'grand') : size === 'grand' ? /^[^:]+:[^:]+:grand$/.test(k) : k.split(':').length === 2));
    return h`${head(ui, t('menu.modes'))}<div class="body two wide-left"><div class="grid modes" data-scroll="modes">${Object.values(bible.modes).map(x => h`<button class="tile" data-act="pick" data-arg="${x.id}" aria-pressed="${String(x.id === id)}" ${x.id === id ? raw('data-focus') : ''}><b>${x.name}</b><small>${modeText(x)}</small></button>`)}</div>
      <aside class="panel detail" data-scroll="mode"><h2>${m.name}</h2><p class="lead">${modeText(m)}.</p><dl class="facts"><div><dt>${t('mode.goal')}</dt><dd>${tr('goal.' + id) ?? m.goal}</dd></div>${best.map(([k, r]) => h`<div><dt>${t('mode.best')}, ${crisisName(k.split(':')[1])}</dt><dd>${live?.scored ? t('goals.points', { n: num(r.value) }) : r.value}${r.rules && r.rules !== rulesVersion() ? h` <small>${t('mode.former')}</small>` : ''}</dd></div>`)}</dl>
        ${live?.note && h`<p class="note">${live.note}</p>`}${PLAY_NOTHING.includes(id) && h`<p class="note">${t('mode.nothing')}</p>`}${!live && h`<p class="note">${t('mode.missing')}</p>`}
        ${live?.dated && h`<p class="note">${dated(id)}</p>${sheet(fixed)}`}${(live?.options ?? []).map(x => modeOption(ui, x, conf))}${live?.fixedMap ? '' : modeOption(ui, { key: 'map', label: t('map'), type: 'map', value: o.map }, conf)}${canGrow(id, map) && modeOption(ui, sizeOption(map), conf)}
        <div class="foot">${button('ready', t('mode.go'), { cls: 'go', off: !live })}${id === 'MODE011' && button('go', t('coop.open'), { arg: 'coop' })}</div></aside></div>`;
  },
  on: {
    pick(ui, id, el, p) { p.id = id; ui.app.choose('mode', id); ui.draw(); }, opt(ui, arg, el, p) { const [k, v] = arg.split(':'); modes.on.input(ui, k, v, null, p); },
    input(ui, k, v, el, p) { const { o, at, k: key } = place(MODES[p.id], p.conf[p.id], k); at[key] = o ? readOption(o, v, at[key]) : v; if (k === 'map') ui.app.choose('map', v); if (el?.type === 'range') el.parentNode.querySelector('output').textContent = dec(v); else ui.draw(); },
    drop(ui, arg, el, p) { const [id, i] = arg.split(':'), { o, at, k } = place(MODES[p.id], p.conf[p.id], id); at[k] = valueOf(o, at).filter((x, n) => n !== Number(i)); ui.draw(); },
    ready(ui, a, el, p) { const live = MODES[p.id], fixed = live.dated && imposed(p.id), map = fixed ? fixed.map : p.conf[p.id].map ?? ui.app.options.map, conf = Object.fromEntries((live.options ?? []).map(o => [o.key, o.type === 'group' ? { ...p.conf[p.id][o.key] } : valueOf(o, p.conf[p.id])])); ui.go('loadout', { config: { map, ...conf, ...((fixed ? fixed.scale : sizeOf(p.id, p.conf[p.id], map)) === 'grand' && { scale: 'grand' }), mode: p.id, ...(live.dated ? { date: today() } : {}) }, title: bible.modes[p.id].name }); }
  }
};

// --- Équipement --------------------------------------------------------------------------------------
const TABS = ['hero', 'partner', 'weapon', 'secondaries', 'platform', 'support', 'armor', 'superweapon', 'crisis'];
const KIND = { weapon: 'weapons', platform: 'platforms', armor: 'armors', superweapon: 'supers' };
const LV = [5, 10, 15];
export const loadout = {
  id: 'loadout', title: 'load.title', cls: 'sides',
  enter(ui, p) { for (const [k, v] of Object.entries(p.config ?? {})) if (['hero', 'partner', 'weapon', 'platform', 'superweapon'].includes(k) && typeof v === 'string') p.config[k] = v; const o = ui.app.options, w = ui.app.profile.data; if (!w.heroes[o.hero]?.unlocked) o.hero = 'Ashley'; o.copy = copyOf(ui); for (const [k, kind] of Object.entries(KIND)) if (!has(ui, kind, o[k])) o[k] = { weapon: 'W001', platform: 'T001', armor: 'ARM02', superweapon: 'SW01' }[k]; o.secondaries = o.secondaries.filter(s => has(ui, 'weapons', s.weapon)); if (!SUPPORTS[o.support]) o.support = null;
    if (o.platform === 'T006' && o.secondaries.length > mounts('T006')) { ui.app.choose('secondaries', o.secondaries.slice(0, mounts('T006'))); ui.toast(t('load.trim', { name: bible.platforms.T006.name, n: mounts('T006') })); } },
  stage(ui, p) {
    const o = ui.app.options, k = p.look?.[p.tab], margin = beside(o, 300), hero = p.tab === 'partner' ? k ?? o.partner ?? o.hero : p.tab === 'hero' ? k ?? o.hero : null;
    if (!p.tab || p.tab === 'crisis' || p.tab === 'armor' || hero) { const n = hero ?? o.hero; return { kind: 'pilot', set: 'dock', margin, viewKey: 'pilot', view: { yaw: 0.35, pitch: 0.03, dist: 4.3, y: 1, fov: 32 }, list: [{ hero: n, look: lookOf(ui.app, n) }] }; }
    const weapon = (p.tab === 'weapon' || p.tab === 'secondaries' ? k : null) ?? o.weapon, view = p.tab === 'weapon' || p.tab === 'secondaries' ? { yaw: 2.4, pitch: 0.16, dist: 3.4, y: 1.5, fov: 34 } : { yaw: 2.5, pitch: 0.2, dist: 5.6, y: 1.1, fov: 36 };
    return { kind: 'turret', set: 'garage', margin, viewKey: 'turret' + p.tab, view, platform: (p.tab === 'platform' && k) || o.platform, weapon, evolution: o.evolution, paint: ui.app.profile.data.weapons[weapon]?.paint, secondaries: o.secondaries, support: geared(o).support };
  },
  view(ui, p) {
    const o = ui.app.options, tab = p.tab ??= 'hero', e = energy(geared(o)), max = mounts(o.platform), over = o.secondaries.length > max, training = p.config?.mode === 'MODE019' || p.config?.mode === 'MODE008';
    return h`${head(ui, p.title ?? t('load.title'))}<div class="left"><nav class="line tight" aria-label="${t('load.title')}">${TABS.map(k => h`<button class="stop" data-act="tab" data-arg="${k}" aria-current="${String(k === tab)}"><b>${t('load.' + k)}</b><small>${this.current(o, k)}</small></button>`)}</nav><div class="picks" data-scroll="${'pick' + tab}">${this[tab](ui, o, p)}</div></div>
      <aside class="right"><div class="panel" data-scroll="${'fiche' + tab}">${this.detail(ui, o, p)}</div></aside>
      <footer class="launch"><div class="power ${e.ok ? '' : 'bad'}"><span>${t('load.energy', { used: e.used, max: e.max })}</span><span class="bar"><i style="width:${Math.min(100, e.used / e.max * 100)}%"></i></span></div>${!e.ok && h`<p class="warn">${t('load.over')}</p>`}${over && h`<p class="warn">${t('load.mounts', { n: max })}</p>`}
        ${button('launch', t('load.go'), { cls: 'go big', off: ((!e.ok || over) && !training) || (p.config?.gone && [o.hero, o.partner].includes(p.config.gone)), focus: true })}</footer>`;
  },
  current(o, k) { return k === 'hero' ? o.hero : k === 'partner' ? o.partner ?? t('none') : k === 'support' ? supportName(noSupport(o.platform) ? null : o.support) : k === 'crisis' ? crisisName(o.crisis) : k === 'secondaries' ? o.secondaries.map(s => ARMS[s.weapon]?.name).join(', ') || t('none') : (k === 'weapon' ? ARMS : bible[KIND[k]])[o[k]]?.name ?? t('none'); },
  heroes(ui, o, act, value, more = []) { return h`<div class="grid tight" role="radiogroup">${more}${Object.values(bible.heroes).map(x => h`<button class="tile ${has(ui, 'heroes', x.name) ? '' : 'locked'}" role="radio" aria-checked="${String(x.name === value)}" data-act="${act}" data-arg="${x.name}" data-hover="${x.name}"><b>${x.name}</b><small>${x.verb}</small></button>`)}</div>`; },
  hero(ui, o, p) { const c = p.config ?? {}; return h`${c.gone && h`<p class="warn">${t('brief.gone', { name: c.gone })}</p>`}${c.needs && h`<p class="note">${t('load.needs', { name: c.needs })}</p>`}${this.heroes(ui, o, 'hero', o.hero)}`; },
  partner(ui, o) { return this.heroes(ui, o, 'partner', o.partner, [h`<button class="tile" role="radio" aria-checked="${String(!o.partner)}" data-act="partner" data-arg=""><b>${t('none')}</b><small>${t('load.alone')}</small></button>`]); },
  arms(ui, act, isOn) { const by = {}; for (const w of armsOf(ui)) (by[w.family] ??= []).push(w); return Object.entries(by).map(([f, l]) => h`<h3>${f}</h3><div class="grid tight" role="${act === 'weapon' ? 'radiogroup' : 'group'}">${l.map(w => h`<button class="tile ${has(ui, 'weapons', w.id) ? '' : 'locked'}" ${act === 'weapon' ? h`role="radio" aria-checked` : raw('aria-pressed')}="${String(isOn(w.id))}" data-act="${act}" data-arg="${w.id}" data-hover="${w.id}"><b>${w.name}</b><small>${w.text}</small></button>`)}</div>`); },
  weapon(ui, o) { return this.arms(ui, 'weapon', id => id === o.weapon); },
  secondaries(ui, o) {
    const max = mounts(o.platform); return h`<p class="note">${t('load.secondaries.x', { n: max })}</p>${o.secondaries.map((s, i) => h`<div class="field"><span class="name">${ARMS[s.weapon].name}</span><select data-in="order:${i}" aria-label="${t('load.order')}">${Object.entries(ORDERS).map(([x, say]) => h`<option value="${x}" ${x === s.order ? raw('selected') : ''}>${x}, ${(tr('order.' + x) ?? say).toLowerCase()}</option>`)}</select></div>`)}
      ${this.arms(ui, 'second', id => o.secondaries.some(s => s.weapon === id))}`;
  },
  list(ui, kind, key, o, text) { return h`<div class="grid tight" role="radiogroup">${Object.values(bible[kind]).map(x => h`<button class="tile ${has(ui, kind, x.id) ? '' : 'locked'}" role="radio" aria-checked="${String(o[key] === x.id)}" data-act="equip" data-arg="${key}:${x.id}" data-hover="${x.id}"><b>${x.name}</b><small>${text(x)}</small></button>`)}</div>`; },
  platform(ui, o) { return this.list(ui, 'platforms', 'platform', o, x => x.text); },
  support(ui, o) {
    const off = noSupport(o.platform); return h`<p class="note">${t(off ? 'support.cerberus' : 'support.x')}</p>${choice(t('load.support'), 'support', [['', t('none.m'), t('support.none')], ...Object.keys(SUPPORTS).map(k => [k, supportName(k), tr(`support.${k}.x`) ?? SUPPORTS[k].text, off])], off ? '' : o.support ?? '', 'rows')}`;
  },
  armor(ui, o) { return this.list(ui, 'armors', 'armor', o, x => t('armor.x', { r: Math.round(x.resist * 100), m: (x.mobility > 0 ? '+' : '') + Math.round(x.mobility * 100), e: x.energy })); },
  superweapon(ui, o) { return this.list(ui, 'supers', 'superweapon', o, x => x.text); },
  crisis(ui, o) { return h`${choice(t('load.crisis'), 'crisis', Object.entries(data.crisis).map(([k, v]) => [k, crisisName(k), t('crisis.x.' + k, { v: String(v).replace('.', ',') })]), o.crisis, 'rows')}<p class="note">${t('crisis.note')}</p>`; },
  detail(ui, o, p) {
    const k = p.look?.[p.tab], d = ui.app.profile.data;
    if (p.tab === 'hero' || p.tab === 'partner') {
      const n = k ?? (p.tab === 'hero' ? o.hero : o.partner); if (!n) return h`<h2>${t('none')}</h2><p>${t('load.alone')}</p>`; const x = Object.values(bible.heroes).find(z => z.name === n), duo = p.tab === 'partner' && duoFor(o.hero, n), kit = x.kit ?? {}, own = d.heroes[n];
      return h`<h2>${x.name}</h2><p class="note">${t('hero.is', { age: x.age, height: x.height, job: x.job })}</p>${own?.unlocked && h`<p class="quote">${saying(p, n)}</p>`}${own?.unlocked && h`<p class="note">${t('hero.level', { n: own.level })}</p>`}${bars([[t('stat.mobility'), x.stats[0]], [t('stat.defense'), x.stats[1]], [t('stat.energy'), x.stats[2]], [t('stat.support'), x.stats[3]]])}
        ${p.tab === 'hero' && n === 'Aurora' && o.hero === n && h`<h3>${t('load.copy')}</h3><p class="note">${t('load.copy.x')}</p>${choice(t('load.copy'), 'copy', copies(ui).map(z => [z.name, z.name, (z.signature ?? z.kit?.signature)?.name]), copyOf(ui), 'rows')}`}${['passive', 'active', 'signature'].map(s => { const a = x[s] ?? kit[s]; return a && h`<h3>${a.name ?? t('skill.' + s)}</h3><p>${a.text ?? (typeof a === 'string' ? a : '')}</p>`; })}${duo && h`<h3>${duo.name}</h3><p>${duo.text}</p>${this.bond(ui, o.hero, n)}`}${p.tab === 'partner' && !duo && h`<p class="note">${t('load.noduo')}</p>`}${!own?.unlocked && h`<p class="note">${t('hero.locked', { n: bible.chapters.find(c => c.recruits.includes(n))?.number ?? 1 })}</p>`}`;
    }
    if (p.tab === 'weapon' || p.tab === 'secondaries') {
      const id = k ?? (p.tab === 'weapon' ? o.weapon : o.secondaries[0]?.weapon) ?? 'W001', w = ARMS[id], own = d.weapons[id], level = own?.level ?? 0;
      return h`<h2>${w.name}</h2><p>${w.text}.</p>${w.tip && h`<p class="note">${w.tip}.</p>`}${bars([[t('stat.power'), w.power], [t('stat.rate'), w.rate], [t('stat.control'), w.control]])}${p.tab === 'weapon' && h`<h3>${t('load.evolution')}</h3>${evolutions(ui, id, 'evolve', o.weapon === id ? o.evolution : null, o.weapon === id)}`}${buyBox(ui, 'weapons', id)}`;
    }
    if (p.tab === 'support') { const e = energy(geared(o)), id = noSupport(o.platform) ? null : o.support; return h`<h2>${supportName(id)}</h2><p>${id ? tr(`support.${id}.x`) ?? SUPPORTS[id].text : t('support.none')}</p>${facts([[t('support.cost'), t('support.points', { n: id ? SUPPORTS[id].energy : 0 })], [t('support.free'), t('support.points', { n: Math.max(0, e.max - e.used) })]])}<p class="note">${t('support.weak')}</p>`; }
    const kind = KIND[p.tab]; if (!kind) return h`<h2>${crisisName(o.crisis)}</h2><p>${t('crisis.who.' + o.crisis)}</p><dl class="facts"><div><dt>${t('crisis.threat')}</dt><dd>×${dec(data.crisis[o.crisis])}</dd></div><div><dt>${t('crisis.gain')}</dt><dd>×${dec({ 0: 0.8, I: 1, II: 1.25, III: 1.6, IV: 2.2 }[o.crisis])}</dd></div></dl>`;
    const id = k ?? o[p.tab], x = bible[kind][id]; return h`<h2>${x.name}</h2>${x.text && h`<p>${x.text}.</p>`}${x.stats && bars([[t('stat.mobility'), x.stats[0]], [t('stat.defense'), x.stats[1]], [t('stat.energy'), x.stats[2]], [t('stat.support'), x.stats[3]]])}${x.drawback && h`<p class="note">${x.drawback}</p>`}${p.tab === 'platform' && h`<p class="note">${t('load.mounts.is', { n: mounts(id), v: String(x.speed).replace('.', ',') })}</p>`}
      ${p.tab === 'platform' && id === 'T005' && o.platform === id && h`<h3>${t('load.second')}</h3><select data-in="secondWeapon" aria-label="${t('load.second')}">${seconds(ui).map(w => h`<option value="${w.id}" ${w.id === secondOf(ui) ? raw('selected') : ''}>${w.name}</option>`)}</select><p class="note">${t('load.second.x', { key: ui.app.controls.key('swap') })}</p><h3>${t('load.second.evo')}</h3>${evolutions(ui, secondOf(ui), 'evolve2', secondEvo(ui))}`}
      ${p.tab === 'platform' && id === 'T020' && o.platform === id && h`<h3>${t('load.profile')}</h3>${choice(t('load.profile'), 'profile', [['', t('load.profile.turn')], ...Object.keys(PROFILES).map(k => [k, t('profile.' + k)])], o.profile ?? '', 'rows')}`}
      ${p.tab === 'platform' && ['T012', 'T016'].includes(id) && h`<p class="note">${t('load.dash', { key: ui.app.controls.key('dash') })}</p>`}
      ${p.tab === 'superweapon' && o.superweapon === id && h`<h3>${t('load.variant')}</h3>${choice(t('load.variant'), 'variant', [['', t('load.variant.none')], ...VARIANTS.map(k => [k, t('variant.' + k), t('variant.' + k + '.x')])], o.superVariant ?? '', 'rows')}`}
      ${p.tab === 'armor' && h`<p class="note">${t('armor.hidden')}</p>`}${buyBox(ui, kind, id)}`;
  },
  // Duo : ouvert, ou ce qu'il manque pour l'ouvrir. Les missions encore fermées disent leur chapitre.
  bond(ui, a, b) {
    const d = duoProgress(ui.app.profile, a, b); if (d.open) return h`<p class="note">${t('load.duo.open')}</p>`;
    return h`<p class="warn">${t('load.duo.locked')}</p><ul class="plain">${d.pilots.map(q => h`<li>${q.name} ${q.ok ? '✓ ' : ''}${meter(q.points / q.goal, t('load.duo.points', { n: q.points, max: q.goal }), 'rose')} <b>${t('load.duo.points', { n: q.points, max: q.goal })}</b></li>`)}</ul>
      <p class="note">${t('load.duo.mission')}</p><ul class="plain">${d.missions.map(m => h`<li>${m.name}${m.ready ? '' : `, ${t('load.duo.after', { n: m.chapter })}`}</li>`)}</ul>`;
  },
  // Survol : l'objet se montre en 3D et sa fiche s'ouvre, sans le choisir.
  hover(ui, v, p) { if (!v || p.look?.[p.tab] === v) return; (p.look ??= {})[p.tab] = v; clearTimeout(this.wait); this.wait = setTimeout(() => { if (ui.now !== this) return; ui.menu.querySelector('.right .panel').innerHTML = this.detail(ui, ui.app.options, p).raw; ui.app.scene3d(this.stage(ui, p)); }, 90); },
  on: {
    tab(ui, k, el, p) { p.tab = k; p.look = null; ui.app.scene3d(loadout.stage(ui, p)); ui.draw(); }, buy(ui, arg) { buy(ui, arg); },
    hero(ui, n, el, p) { if (!has(ui, 'heroes', n)) return refuse(ui, el, p, n); if (ui.app.options.partner === n) ui.app.choose('partner', null); ui.app.choose('hero', n); murmur(ui.app, n, saying(p, n, 'hello', true)); shown(ui, p, n); },
    partner(ui, n, el, p) { if (n && !has(ui, 'heroes', n)) return refuse(ui, el, p, n); ui.app.choose('partner', n && n !== ui.app.options.hero ? n : null); if (n) murmur(ui.app, n, saying(p, n, 'hello', true)); shown(ui, p, n || null); },
    weapon(ui, id, el, p) { if (!has(ui, 'weapons', id)) return refuse(ui, el, p, id); if (ui.app.options.weapon !== id) ui.app.choose('evolution', null); if (ui.app.options.weapon !== id) lend(ui, id); ui.app.choose('weapon', id); shown(ui, p, id); },
    evolve(ui, id, el, p) { ui.app.choose('evolution', ui.app.options.evolution === id ? null : id); ui.app.scene3d(loadout.stage(ui, p)); ui.draw(); },
    evolve2(ui, id) { ui.app.choose('secondWeapon', secondOf(ui)); ui.app.choose('secondEvolution', secondEvo(ui) === id ? null : id); ui.draw(); },
    second(ui, id, el, p) { const o = ui.app.options, i = o.secondaries.findIndex(s => s.weapon === id); if (i < 0 && !has(ui, 'weapons', id)) return refuse(ui, el, p, id); const list = [...o.secondaries]; if (i >= 0) list.splice(i, 1); else { if (list.length >= mounts(o.platform)) list.shift(); if (mounts(o.platform)) list.push({ weapon: id, order: 'Focus' }); } ui.app.choose('secondaries', list); shown(ui, p, id); },
    equip(ui, arg, el, p) { const [k, id] = arg.split(':'); if (!has(ui, KIND[k], id)) return refuse(ui, el, p, id); ui.app.choose(k, id); shown(ui, p, id); },
    support(ui, v, el, p) { if (v && noSupport(ui.app.options.platform)) { ui.toast(t('support.cerberus'), 'bad'); return; } ui.app.choose('support', v || null); ui.app.sound.play('build'); ui.app.scene3d(loadout.stage(ui, p)); ui.draw(); },
    crisis(ui, v) { ui.app.choose('crisis', v); ui.draw(); },
    copy(ui, n) { ui.app.choose('copy', n); ui.draw(); },
    variant(ui, v) { ui.app.choose('superVariant', v || null); ui.draw(); }, profile(ui, v) { ui.app.choose('profile', v || null); ui.draw(); },
    input(ui, k, v) { if (k === 'secondWeapon') { ui.app.choose(k, v); ui.app.choose('secondEvolution', null); ui.draw(); return; } const i = Number(k.split(':')[1]), l = structuredClone(ui.app.options.secondaries); l[i].order = v; ui.app.choose('secondaries', l); },
    launch(ui, a, el, p) { const { gone, needs, ...c } = p.config ?? {}, o = geared(ui.app.options); ui.app.start({ support: o.support, ...(o.platform === 'T005' && { secondWeapon: secondOf(ui), secondEvolution: secondEvo(ui) }), ...c }); }
  }
};
// Cerberus n'a pas de place pour un support : le choix reste en mémoire pour les autres plateformes.
const geared = o => (noSupport(o.platform) ? { ...o, support: null } : o);
// Évolutions d'une arme, ouvertes par la maîtrise.
const mastered = (ui, id, i) => { const own = ui.app.profile.data.weapons[id]; return !!own && (own.level >= LV[i] || !ui.app.profile.evolutions); };
const evolutions = (ui, id, act, chosen, on = true) => h`<div class="stack">${(ARMS[id].evolutions ?? []).map((e, i) => { const ok = mastered(ui, id, i); return h`<button class="item" data-act="${act}" data-arg="${e.id}" aria-pressed="${String(chosen === e.id)}" ${ok && on ? '' : raw('disabled')}><span><b>${e.name}</b><small>${e.text}${!ok ? `. ${t('mastery', { n: LV[i] })}` : ''}</small></span></button>`; })}</div>`;
// Twin Reaper : la deuxième arme choisie, sinon celle que la plateforme emporte d'office. Son évolution ne vaut que pour elle.
const spare = o => (o.weapon === 'W009' ? 'W001' : 'W009');
const seconds = ui => armsOf(ui).filter(w => w.id !== ui.app.options.weapon && (has(ui, 'weapons', w.id) || w.id === spare(ui.app.options)));
const secondOf = ui => { const o = ui.app.options; return seconds(ui).some(w => w.id === o.secondWeapon) ? o.secondWeapon : spare(o); };
const secondEvo = ui => { const id = secondOf(ui), i = (ARMS[id].evolutions ?? []).findIndex(e => e.id === ui.app.options.secondEvolution); return i >= 0 && mastered(ui, id, i) ? ui.app.options.secondEvolution : null; };
// Omega Protocol : les héroïnes recrutées, sauf Aurora ; sans choix valable, Ashley, comme dans les règles.
const copies = ui => Object.values(bible.heroes).filter(z => z.name !== 'Aurora' && (z.name === 'Ashley' || has(ui, 'heroes', z.name)));
const copyOf = ui => (copies(ui).some(z => z.name === ui.app.options.copy) ? ui.app.options.copy : 'Ashley');
function shown(ui, p, id) { (p.look ??= {})[p.tab] = id; ui.app.scene3d(loadout.stage(ui, p)); ui.draw(); }
function refuse(ui, el, p, id) { shown(ui, p, id); ui.toast(t('notyet')); }
export { icon };
