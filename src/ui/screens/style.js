// Dressing et studio photo : les seuls écrans, avec la victoire et le QG, où l'image met les tenues en valeur.
import { h, raw, button, tabs, choice, download, embedded } from '../dom.js';
import { t, tr, lang, num, dec, say } from '../text.js';
import { studioName } from '../text/en/studio.js';
import { grave } from '../faces.js';
import { icon } from '../icons.js';
import { head, purse, has, buyBox, buy, beside } from './common.js';
import { bible } from '../../sim/core.js';
import { meta } from '../meta.js';
import { wearing, murmur } from '../said.js';
import { coverTag, covered } from './adult.js';
import { ahead, mature, costumes, poses, expressions, hairs, list, signatures, lookOf, levelFor, levelsFor } from '../look.js';
import { SETS } from '../sets.js';
import { FILTERS, filterOf } from '../filters.js';
import { DEFAULT_LIGHTS, boundView } from '../stage.js';
import { NAME, cleanName, drawn } from '../../meta/form.js';
import { calledIn } from './creator.js';
import { HUES, fabricsOf, huesOf } from '../../meta/hues.js';
import { FABRICS, composed, isComposed } from '../../render/pilots/compose.js';
import { atelier, atelierOn, clothName } from './atelier.js';
import { costumeOf, isLegend, legendFor, look as seen } from '../../meta/specials.js';

export const COLORS = ['primary', 'secondary', 'border', 'metal', 'pattern', 'glow'], SAVED = 20;
const SWATCH = ['#e8afd0', '#56603f', '#f4efe2', '#c9ccd2', '#403449', '#ffcc66'];
// Couleurs et matières d'une tenue : lues dans sa recette, jamais dans son nom. Les teintes changées comptent.
export const MATTERS = FABRICS;
const cache = new Map();
export function traits(id, colors = null) {
  const k = colors ? id + JSON.stringify(colors) : id; if (cache.has(k)) return cache.get(k); if (cache.size > 900) cache.clear();
  const c = dressOf(id), out = { hues: huesOf(c.recipe, c.colors, colors), matters: fabricsOf(c.recipe) }; cache.set(k, out); return out;
}
const dressOf = id => (isComposed(id) ? costumeOf(id) : costumes()[id]);
const store = ui => { const d = ui.app.profile.data; d.wardrobe ??= {}; d.wardrobe.fav ??= []; d.wardrobe.saved ??= []; return d.wardrobe; };
const SOURCE = ['shop', 'boss', 'chapter', 'mastery', 'affinity', 'minigame', 'festival', 'mission', 'event', 'chest'];
export function filtered(ui, p) {
  const f = p.f ?? {}, w = store(ui), sig = f.sig ? signatures(p.hero) : null, from = id => (meta('catalog').sourcesOf?.('costumes', id) ?? []).some(s => s.type === f.src);
  const mine = legendFor(p.hero), earn = id => !has(ui, 'costumes', id) && (isLegend(id) || (meta('catalog').sourcesOf?.('costumes', id) ?? []).some(s => !['shop', 'chest', 'start'].includes(s.type)));
  const made = w.saved.map((s, i) => ({ ...costumeOf(s.costume), at: i, colors: s.colors, hero: s.hero, name: s.name || costumeOf(s.costume)?.name })).filter(c => c.composed && c.hero === p.hero);
  return [...(mine ? [mine] : []), ...made, ...Object.values(bible.costumes)].filter(c => (!f.special || isLegend(c.id)) && (!f.earn || earn(c.id)) && (!f.q || c.name.toLowerCase().includes(f.q.toLowerCase())) && (!f.col || c.collection === f.col) && (!f.hue || traits(c.id, c.composed ? c.colors : null).hues.includes(f.hue)) && (!f.mat || traits(c.id).matters.includes(f.mat))
    && (!f.lv || (f.lv === 'adult') === mature(c.id)) && (!f.src || from(c.id)) && (!f.fav || w.fav.includes(c.id)) && (!f.own || has(ui, 'costumes', c.id)) && (!sig || sig.includes(c.id)));
}
const pick = (key, label, all, value, name = v => v) => h`<label class="pickone"><select data-in="${'f:' + key}" aria-label="${label}"><option value="">${label}</option>${all.map(v => h`<option value="${v}" ${v === value ? raw('selected') : ''}>${name(v)}</option>`)}</select></label>`;
const matter = clothName;
const open = (ui, p) => { const o = lookOf(ui.app, p.hero); p.look = { ...o, colors: o.colors ? { ...o.colors } : null }; };
const heroes = value => Object.values(bible.heroes).map(x => h`<option ${x.name === value ? raw('selected') : ''}>${x.name}</option>`);

export const wardrobe = {
  id: 'wardrobe', title: 'menu.wardrobe', cls: 'sides',
  enter(ui, p) { p.hero ??= ui.app.options.hero; if (!p.look) open(ui, p); else p.look = { ...p.look, form: lookOf(ui.app, p.hero).form }; }, // au retour du créateur, l'apparence a pu changer
  stage(ui, p) {
    const view = p.face ? { yaw: 0.25, pitch: 0.02, dist: 1.5, y: 1.5, fov: 34 } : { yaw: 0.3, pitch: 0.03, dist: 4.3, y: 1, fov: 32 };
    return { kind: 'pilot', set: p.set ?? 'theatre', margin: beside(ui.app.options, 320), viewKey: 'dress' + (p.face ? 'face' : ''), glide: true, view, list: [{ hero: p.hero, look: p.look, pose: p.pose ?? null, aim: !!p.drive }] };
  },
  view(ui, p) {
    const tab = p.tab ??= 'costume', w = store(ui), list = [['costume', t('dress.costume')], ['atelier', t('dress.atelier')], ['hair', t('dress.hair')], ['colors', t('dress.colors')], ['level', t('dress.level')], ['saved', t('dress.saved'), `${w.saved.length} / ${SAVED}`]];
    return h`${head(ui, t('menu.wardrobe'), purse(ui, ['R07', 'R01']))}<div class="left"><div class="row tight"><select data-in="hero" aria-label="${t('load.hero')}">${heroes(p.hero)}</select>
      ${button('drive', t('dress.drive'), { cls: `ghost small ${p.drive ? 'on' : ''}` })}${button('random', t('dress.random'), { cls: 'ghost small' })}</div>${tabs(t('menu.wardrobe'), list, tab)}${this[tab](ui, p, w)}</div>
      <aside class="right"><div class="panel">${this.sheet(ui, p, w)}</div></aside>`;
  },
  costume(ui, p, w) {
    const f = p.f ??= {}, all = filtered(ui, p);
    return h`<div class="filters"><input type="search" data-in="f:q" placeholder="${t('dress.search')}" aria-label="${t('dress.search')}" value="${f.q ?? ''}">${pick('col', t('dress.collection'), Object.values(bible.collections).map(c => c.name), f.col)}
      ${pick('hue', t('dress.hue'), HUES, f.hue, v => t('hue.' + v))}${pick('mat', t('dress.matter'), MATTERS, f.mat, matter)}${pick('lv', t('dress.lv'), ['open', 'adult'], f.lv, v => t('dress.lv.' + v))}${meta('catalog').sourcesOf && pick('src', t('dress.source'), SOURCE, f.src, v => t('src.' + v))}
      ${[['special', 'show.special'], ['earn', 'dress.toearn'], ['own', 'dress.owned'], ['fav', 'dress.fav'], ['sig', 'dress.sig']].map(([k, n]) => h`<label class="chip"><input type="checkbox" data-in="${'f:' + k}" ${f[k] ? raw('checked') : ''}>${t(n)}</label>`)}</div><p class="note" role="status">${t('dress.count', { n: all.length })}</p>
      <div class="picks" data-scroll="wear"><div class="grid tight">${all.map(c => h`<button class="tile ${has(ui, 'costumes', c.id) ? '' : 'locked'}" data-act="${c.composed ? 'load' : 'wear'}" data-arg="${c.composed ? c.at : c.id}" data-hover="${c.id}" aria-pressed="${String(p.look.costume === c.id)}"><b>${c.name}</b><small class="${isLegend(c.id) || c.composed ? 'special' : ''}">${c.composed ? t('dress.atelier') : c.collection}</small>${coverTag(ui, c.id)}${w.fav.includes(c.id) && icon('star', 'fav')}</button>`)}</div>
      ${!all.length && h`<p>${t('dress.nothing')} ${button('clear', t('dress.clear'), { cls: 'ghost small' })}</p>`}</div>`;
  },
  atelier,
  hair(ui, p) {
    return h`<div class="picks" data-scroll="hair"><div class="grid tight"><button class="tile" data-act="hair" data-arg="" aria-pressed="${String(!p.look.hair)}"><b>${t('dress.hair.own')}</b></button>
      ${list(hairs()).map(x => h`<button class="tile ${has(ui, 'hair', x.id) ? '' : 'locked'}" data-act="hair" data-arg="${x.id}" aria-pressed="${String(p.look.hair === x.id)}"><b>${bible.hair[x.id]?.name ?? x.name}</b></button>`)}</div></div>`;
  },
  colors(ui, p) {
    const base = dressOf(p.look.costume)?.colors, hex = v => (typeof v === 'number' ? '#' + v.toString(16).padStart(6, '0') : typeof v === 'string' && v[0] === '#' ? v : null), start = i => hex(p.look.colors?.[COLORS[i]] ?? (Array.isArray(base) ? base[i] : base?.[COLORS[i]])) ?? SWATCH[i];
    return h`<div class="picks"><p class="note">${t('dress.colors.x')}</p>${COLORS.map((k, i) => h`<label class="field"><span class="name">${t('color.' + k)}</span><input type="color" data-in="${'c:' + k}" value="${start(i)}"></label>`)}${button('plain', t('dress.colors.reset'))}</div>`;
  },
  level(ui) { return h`<div class="picks">${choice(t('set.level'), 'level', levelsFor(ui.app.options).map(v => [v, t(`val.level.${v}`), t(`val.level.${v}.x`)]), ui.app.options.level, 'rows')}<p class="note">${t('dress.level.x')}</p>${!ui.app.options.adult && h`<p class="note">${t('adult.more')}</p>${button('go', t('adult.see'), { arg: 'adult', cls: 'ghost small' })}`}</div>`; },
  saved(ui, p, w) {
    return h`<div class="picks" data-scroll="saved"><label class="stackin"><span>${t('creator.label')}</span><input type="text" data-in="label" maxlength="${NAME}" autocomplete="off" value="${p.label ?? ''}"></label>${button('keep', t('dress.keep'), { cls: 'go small', off: w.saved.length >= SAVED })}${w.saved.map((s, i) => h`<div class="field"><button class="item" data-act="load" data-arg="${i}"><span><b>${s.name || costumeOf(s.costume)?.name}</b>
      <small>${s.hero}${isComposed(s.costume) ? `, ${t('dress.atelier').toLowerCase()}` : ''}${s.hair ? `, ${bible.hair[s.hair]?.name}` : ''}</small></span></button>${button('drop', t('dress.drop'), { arg: i, cls: 'ghost small' })}</div>`)}${!w.saved.length && h`<p class="note">${t('dress.saved.x')}</p>`}</div>`;
  },
  sheet(ui, p, w) {
    const c = costumeOf(p.look.costume), own = has(ui, 'costumes', c.id), hair = p.look.hair, hairOk = !hair || has(ui, 'hair', hair), x = traits(c.id), made = c.composed && c.sources.filter(id => !has(ui, 'costumes', id)).map(id => bible.costumes[id].name), now = lookOf(ui.app, p.hero), key = l => JSON.stringify([l.costume, l.hair, l.colors]), same = key(now) === key(p.look), fav = w.fav.includes(c.id);
    return h`<h2>${c.name}</h2><p class="note">${c.collection}${x.matters.length ? `, ${x.matters.map(m => matter(m).toLowerCase()).join(', ')}` : ''}</p>${c.composed && h`<p>${t('dress.madeof', { name: '', names: c.sources.map(id => bible.costumes[id].name).join(', ') })}</p>`}${costumes()[c.id]?.text && h`<p>${costumes()[c.id].text}</p>`}${p.said?.id === c.id && p.said.hero === p.hero && h`<p class="quote" role="status">${p.said.text}</p>`}${hair && h`<p>${t('dress.withhair', { name: bible.hair[hair]?.name })}</p>`}${covered(ui, c.id) && h`<p class="note">${t('adult.covered.x')}</p>${button('go', t('adult.see'), { arg: 'adult', cls: 'ghost small' })}`}${drawn(p.look.form) && h`<p class="note">${t('creator.worn', { name: calledIn(p.hero, p.look.form) })}</p>`}<p class="note">${t('dress.nobonus')}</p>
      ${own && hairOk && has(ui, 'heroes', p.hero) ? button('take', t(same ? 'dress.worn' : 'dress.take', { name: p.hero }), { cls: 'go', off: same }) : h`<p class="warn">${made?.length ? t('atelier.missing', { names: made.join(', ') }) : t('dress.trying')}</p>`}
      <div class="row">${!c.composed && button('fav', h`${icon('star')} ${t(fav ? 'dress.unfav' : 'dress.dofav')}`, { arg: c.id, cls: `ghost small ${fav ? 'on' : ''}` })}${button('face', t(p.face ? 'dress.body' : 'dress.face'), { cls: 'ghost small' })}${button('shoot', t('menu.photo'), { cls: 'ghost small' })}${button('form', t('creator.link'), { cls: 'ghost small' })}</div>
      ${!own && !c.composed && buyBox(ui, 'costumes', c.id)}${hair && !hairOk && h`<h3>${bible.hair[hair]?.name}</h3>${buyBox(ui, 'hair', hair)}`}`;
  },
  // S'arrêter un instant sur une tenue suffit à la coudre : le clic la pose aussitôt.
  hover(ui, id, p) { clearTimeout(this.wait); if (id && id !== p.look.costume) this.wait = setTimeout(() => ahead(p.hero, { ...p.look, costume: id }, ui.app.options), 90); },
  // Dans l'atelier, « Retour » (Échap, bouton B) remonte d'abord de la pièce à la liste.
  back(ui, p) { ui.app.sound?.play?.('ui'); if (p.tab === 'atelier' && p.slot) this.on.slot(ui, '', null, p); else ui.pop(); },
  redo(ui, p) { ui.app.scene3d(this.stage(ui, p)); ui.draw(); },
  on: {
    ...atelierOn((ui, p) => wardrobe.redo(ui, p)), tab(ui, k, el, p) { p.tab = k; p.slot = p.no = p.also = null; ui.draw(); }, buy(ui, arg) { buy(ui, arg); }, clear(ui, a, el, p) { p.f = {}; ui.draw(); },
    wear(ui, id, el, p) { seen(ui.app.profile, id); p.past = []; p.slot = null; p.look = { ...p.look, costume: id, colors: null }; if (has(ui, 'heroes', p.hero)) { p.said = { id, hero: p.hero, text: wearing(p.hero, id) }; murmur(ui.app, p.hero, p.said.text); } wardrobe.redo(ui, p); }, hair(ui, id, el, p) { p.look = { ...p.look, hair: id || null }; wardrobe.redo(ui, p); }, plain(ui, a, el, p) { p.look = { ...p.look, colors: null }; wardrobe.redo(ui, p); },
    drive(ui, a, el, p) { p.drive = !p.drive; wardrobe.redo(ui, p); }, face(ui, a, el, p) { p.face = !p.face; wardrobe.redo(ui, p); },
    level(ui, v, el, p) { ui.app.option('level', v); wardrobe.redo(ui, p); },
    random(ui, a, el, p) { const all = filtered(ui, p), mine = all.filter(c => has(ui, 'costumes', c.id)), l = (mine.length > 1 ? mine : all).filter(c => c.id !== p.look.costume); if (l.length) wardrobe.on.wear(ui, l[Math.floor(Math.random() * l.length)].id, el, p); },
    fav(ui, id) { const l = store(ui).fav, i = l.indexOf(id); if (i < 0) l.push(id); else l.splice(i, 1); ui.app.profile.save(); ui.draw(); },
    keep(ui, a, el, p) { const w = store(ui); if (w.saved.length >= SAVED) return; w.saved.push({ hero: p.hero, costume: p.look.costume, hair: p.look.hair, colors: p.look.colors, ...(cleanName(p.label) && { name: cleanName(p.label) }) }); p.label = ''; ui.app.profile.save(); ui.toast(t('dress.kept'), 'good'); ui.draw(); },
    load(ui, i, el, p) { const s = store(ui).saved[i]; p.past = []; p.slot = null; p.hero = s.hero; p.look = { costume: s.costume, hair: s.hair, colors: s.colors, form: lookOf(ui.app, s.hero).form, level: levelFor(ui.app.options, s.costume) }; wardrobe.redo(ui, p); }, drop(ui, i) { store(ui).saved.splice(Number(i), 1); ui.app.profile.save(); ui.draw(); },
    take(ui, a, el, p) { Object.assign(ui.app.profile.data.heroes[p.hero], { costume: p.look.costume, hair: p.look.hair, colors: p.look.colors }); ui.app.profile.save(); ui.app.dress(); ui.toast(t('dress.taken', { name: p.hero }), 'good'); ui.draw(); },
    form(ui, a, el, p) { const { costume, hair, colors, level } = p.look; ui.go('creator', { hero: p.hero, outfit: { hero: p.hero, look: { costume, hair, colors, level } } }); },
    shoot(ui, a, el, p) { ui.go('photo', { hero: p.hero, look: p.look }); },
    input(ui, k, v, el, p) {
      const [a, b] = k.split(':'); if (a === 'code' || a === 'label') { p[a] = v; return; } if (a === 'hero') { p.hero = v; p.past = []; p.slot = null; open(ui, p); wardrobe.redo(ui, p); } else if (a === 'f') { p.f[b] = v; ui.draw(); }
      else if (a === 'c') { p.look = { ...p.look, colors: { ...p.look.colors, [b]: v } }; clearTimeout(wardrobe.wait); wardrobe.wait = setTimeout(() => { if (ui.now === wardrobe) ui.app.scene3d(wardrobe.stage(ui, p)); }, 120); }
    }
  }
};

// --- Studio photo --------------------------------------------------------------------------------------------
const SPOTS = [[[0, 0, 0]], [[-0.42, 0, 0.12], [0.42, 0, -0.12]], [[-0.8, 0, 0.18], [0, 0.15, 0], [0.8, 0, -0.18]], [[-1.15, 0, 0.2], [-0.4, 0.18, 0.05], [0.4, 0.18, -0.05], [1.15, 0, -0.2]]];
const place = p => p.list.forEach((e, i) => { const [x, z, turn] = SPOTS[p.list.length - 1][i]; Object.assign(e, { x: e.dx ?? x, z: e.dz ?? z, turn: e.dt ?? turn }); });
const DEG = 180 / Math.PI, VIEW = [['yaw', -180, 180, 1], ['pitch', -34, 68, 1], ['dist', 0.55, 7, 0.05], ['y', 0.95, 2.4, 0.01], ['x', -2, 2, 0.02], ['fov', 15, 75, 1]];
const slide = (id, label, a, b, s, v, unit = '') => h`<label class="field"><span class="name">${label}</span><span class="slide"><input type="range" min="${a}" max="${b}" step="${s}" value="${v}" data-in="${id}" data-unit="${unit}"><output>${dec(v)}${unit}</output></span></label>`;
const name = x => (typeof x.name === 'string' && lang() === 'en' ? studioName(x.name) ?? say(x.name) : x.name?.[lang()] ?? x.name);
const grid = (all, act, value, more = '') => h`<div class="grid tight">${more}${all.map(x => h`<button class="tile" data-act="${act}" data-arg="${x.id}" aria-pressed="${String(x.id === value)}"><b>${name(x)}</b>${x.kind && h`<small>${x.kind}</small>`}</button>`)}</div>`;
const radios = (label, act, all, value) => h`<div class="seg wide" role="radiogroup" aria-label="${label}">${all.map(([v, n]) => h`<button role="radio" aria-checked="${String(v === value)}" data-act="${act}" data-arg="${v}">${n}</button>`)}</div>`;
export const photo = {
  id: 'photo', title: 'menu.photo', cls: 'sides studio',
  enter(ui, p) {
    const hero = p.hero ?? ui.app.options.hero; p.list ??= [{ hero, look: p.look ?? lookOf(ui.app, hero), pose: null, expression: null }]; p.lights ??= structuredClone(DEFAULT_LIGHTS);
    for (const [k, v] of Object.entries({ at: 0, set: 'dock', filter: 'none', lamp: 'key', tab: 'group' })) p[k] ??= v; this.apply(p, ui);
  },
  leave(ui) { ui.app.renderer.domElement.style.filter = ''; document.querySelector('#over')?.remove(); },
  stage(ui, p) { place(p); return { kind: 'pilot', free: true, set: p.set, lights: p.tuned ? p.lights : null, list: p.list, margin: p.bare ? {} : { left: Math.min(440, innerWidth * 0.4) }, viewKey: 'photo', glide: true, view: { yaw: 0.2, pitch: 0.03, dist: 4.4, y: 1.05, x: 0, fov: 32 } }; },
  // Aperçu : le filtre d'image est posé par le navigateur, les surimpressions sur un calque.
  apply(p, ui) {
    const f = filterOf(p.filter), el = ui.app.renderer.domElement; el.style.filter = f.css === 'none' ? '' : f.css; let c = document.querySelector('#over'); if (!f.over) { c?.remove(); return; }
    if (!c) { c = document.createElement('canvas'); c.id = 'over'; c.setAttribute('aria-hidden', 'true'); el.after(c); } c.width = innerWidth; c.height = innerHeight; f.over(c.getContext('2d'), c.width, c.height);
  },
  view(ui, p) {
    if (p.bare) return h`<div class="bare">${button('bare', t('photo.show'), { cls: 'ghost small' })}${button('export', t('photo.export'), { cls: 'go small' })}</div>`;
    return h`${head(ui, t('menu.photo'), h`${button('bare', t('photo.hide'), { cls: 'ghost small' })}${button('export', t('photo.export'), { cls: 'go' })}`)}
      <div class="left">${tabs(t('menu.photo'), ['group', 'pose', 'face', 'set', 'light', 'frame', 'filter'].map(k => [k, t('photo.' + k)]), p.tab)}<div class="picks" data-scroll="${'p' + p.tab}">${this[p.tab](ui, p)}</div></div>`;
  },
  who(p) { return radios(t('photo.group'), 'at', p.list.map((e, i) => [i, e.hero]), p.at); },
  group(ui, p) {
    const e = p.list[p.at], made = [...new Set([e.look.costume, ...store(ui).saved.map(s => s.costume)])].filter(isComposed).map(costumeOf), mine = [...made, ...Object.values(bible.costumes), legendFor(e.hero)].filter(c => c).filter(c => has(ui, 'costumes', c.id) || c.id === e.look.costume), move = [['x', -1.8, 1.8, 0.02, e.x ?? 0, ' m'], ['z', -1.2, 1.2, 0.02, e.z ?? 0, ' m'], ['turn', -180, 180, 2, Math.round((e.turn ?? 0) * DEG), '°']];
    return h`${this.who(p)}<div class="row">${button('add', t('photo.add'), { cls: 'ghost small', off: p.list.length >= 4 })}${button('remove', t('photo.remove'), { cls: 'ghost small', off: p.list.length < 2 })}</div>
      <label class="field"><span class="name">${t('load.hero')}</span><select data-in="hero">${heroes(e.hero)}</select></label><label class="field"><span class="name">${t('dress.costume')}</span><select data-in="costume">${mine.map(c => h`<option value="${c.id}" ${c.id === e.look.costume ? raw('selected') : ''}>${c.name}${c.composed ? ` (${t('dress.atelier').toLowerCase()})` : ''}${covered(ui, c.id) ? ` (${t('adult.covered').toLowerCase()})` : ''}</option>`)}</select></label>
      ${move.map(([k, a, b, s, v, u]) => slide('s:' + k, t('photo.' + k), a, b, s, v, u))}`;
  },
  natural: (act, value) => h`<button class="tile" data-act="${act}" data-arg="" aria-pressed="${String(!value)}"><b>${t('photo.natural')}</b></button>`,
  pose(ui, p) { const all = poses(), v = p.list[p.at].pose; return h`${this.who(p)}${grid(all, 'pose', v, this.natural('pose', v))}${!all.length && h`<p class="note">${t('photo.none')}</p>`}`; },
  face(ui, p) { const all = expressions(), v = p.list[p.at].expression; return h`${this.who(p)}${grave(v) && h`<p class="note">${t('photo.grave')}</p>`}${grid(all, 'expression', v, this.natural('expression', v))}${!all.length && h`<p class="note">${t('photo.none')}</p>`}`; },
  set: (ui, p) => grid(SETS, 'set', p.set),
  filter: (ui, p) => grid(FILTERS, 'filter', p.filter),
  light(ui, p) {
    if (!p.tuned) p.lights = structuredClone(ui.app.stage?.set?.light ?? p.lights); const l = p.lights[p.lamp]; return h`${radios(t('photo.light'), 'lamp', ['key', 'fill', 'rim'].map(k => [k, t('lamp.' + k)]), p.lamp)}<label class="field"><span class="name">${t('lamp.color')}</span><input type="color" data-in="l:color" value="${l.color}"></label>
      ${slide('l:power', t('lamp.power'), 0, 6, 0.1, l.power)}${slide('l:angle', t('lamp.angle'), -180, 180, 2, l.angle, '°')}${slide('l:height', t('lamp.height'), 0.6, 4.5, 0.1, l.height, ' m')}${button('relight', t('photo.relight'))}`;
  },
  frame(ui, p) {
    const v = ui.app.stage.view, val = k => (k === 'yaw' ? Math.round((((v.yaw * DEG + 180) % 360) + 360) % 360 - 180) : k === 'pitch' ? Math.round(v.pitch * DEG) : +v[k].toFixed(2)), sizes = [['screen', t('photo.screen')], ['1920x1080', '1920 × 1080'], ['1080x1350', '1080 × 1350'], ['2160x2160', '2160 × 2160']];
    return h`<p class="note">${t('photo.frame.x')}</p>${VIEW.map(([k, a, b, s]) => slide('v:' + k, t('view.' + k), a, b, s, val(k), ['yaw', 'pitch', 'fov'].includes(k) ? '°' : ' m'))}<p class="note">${t('photo.knee')}</p>${choice(t('photo.size'), 'size', sizes, p.size ?? 'screen', 'inline')}`;
  },
  key(ui, e, p) { if (e.key.toLowerCase() !== 'h' || /^(INPUT|SELECT)$/.test(e.target.tagName)) return false; photo.on.bare(ui, null, null, p); return true; },
  redo(ui, p) { ui.app.scene3d(this.stage(ui, p)); ui.draw(); },
  on: {
    tab(ui, k, el, p) { p.tab = k; ui.draw(); }, at(ui, i, el, p) { p.at = Number(i); ui.draw(); }, bare(ui, a, el, p) { p.bare = !p.bare; photo.redo(ui, p); }, lamp(ui, k, el, p) { p.lamp = k; ui.draw(); }, set(ui, id, el, p) { p.set = id; photo.redo(ui, p); }, size(ui, v, el, p) { p.size = v; ui.draw(); },
    filter(ui, id, el, p) { p.filter = id; photo.apply(p, ui); ui.draw(); }, relight(ui, a, el, p) { p.tuned = false; photo.redo(ui, p); },
    add(ui, a, el, p) {
      if (p.list.length >= 4) return; const n = Object.values(bible.heroes).map(x => x.name).find(x => !p.list.some(e => e.hero === x)); for (const e of p.list) { delete e.dx; delete e.dz; delete e.dt; }
      p.list.push({ hero: n, look: lookOf(ui.app, n), pose: null, expression: null }); p.at = p.list.length - 1; photo.redo(ui, p);
    },
    remove(ui, a, el, p) { if (p.list.length < 2) return; p.list.splice(p.at, 1); p.at = 0; photo.redo(ui, p); }, pose(ui, id, el, p) { p.list[p.at].pose = id || null; photo.redo(ui, p); }, expression(ui, id, el, p) { p.list[p.at].expression = id || null; photo.redo(ui, p); },
    input(ui, k, v, el, p) {
      const [a, b] = k.split(':'), e = p.list[p.at], s = ui.app.stage, out = el.parentNode.querySelector('output'), n = Number(v); if (out) out.textContent = `${dec(v)}${el.dataset.unit ?? ''}`;
      if (a === 'hero') { e.hero = v; e.look = lookOf(ui.app, v); photo.redo(ui, p); } else if (a === 'costume') { e.look = { ...e.look, costume: v, colors: null }; photo.redo(ui, p); }
      else if (a === 'l') { p.tuned = true; p.lights[p.lamp][b] = b === 'color' ? v : n; s.lights(p.lights); } else if (a === 'v') s.view = boundView({ ...s.view, [b]: ['yaw', 'pitch'].includes(b) ? n / DEG : n }, true);
      else if (a === 's') { e[{ x: 'dx', z: 'dz', turn: 'dt' }[b]] = b === 'turn' ? n / DEG : n; place(p); const o = s.pilots[p.at].holder; o.position.set(e.x, 0, e.z); o.rotation.y = Math.PI + e.turn; }
    },
    export(ui, a, el, p) {
      if (ui.app.stage.waiting) { ui.toast(t('stage.wait', { name: p.list.map(e => e.hero).join(', ') })); return; }
      const k = Math.min(2, devicePixelRatio), [w, v] = !p.size || p.size === 'screen' ? [Math.round(innerWidth * k), Math.round(innerHeight * k)] : p.size.split('x').map(Number);
      ui.app.stage.shoot(w, v, filterOf(p.filter)).toBlob(b => { if (!b) { ui.toast(t('photo.failed'), 'bad'); return; } const file = `dead-siege-${p.list.map(e => e.hero.toLowerCase()).join('-')}.png`;
        if (embedded()) { if (ui.now === photo) ui.go('keepsake', { blob: b, name: file, names: p.list.map(e => e.hero).join(', '), w, h: v }); return; } download(file, b); ui.toast(t('photo.done', { w: num(w), h: num(v) }), 'good'); }, 'image/png');
    }
  }
};
