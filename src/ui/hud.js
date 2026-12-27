// Interface de combat. Tout ce qui concerne la seconde en cours tient dans 80 px autour du réticule ; le reste vit sur les bords.
import { h, $, $$, clamp } from './dom.js';
import { say, t, num, tr, lang, dec, colon } from './text.js';
import { icon, foeIcon, PATHS } from './icons.js';
import { announcement } from '../game/announce.js';
import { Tutorial } from './tutorial.js';
import { duoOf } from '../sim/duos.js';
import { dashOf, modulesOf, stowOf, touchKeys, vaultOf } from './equip.js';
import { bible } from '../sim/core.js';
import { heroId } from '../audio/lines.js';
import { meta } from './meta.js';
import { tempoOf } from '../audio/space.js';
import { place } from './spread.js';
import { fit, halo, lowBox, merge, touching } from './room.js';
import { captionFor } from '../audio/captions.js';
import { goalList, goalKey, aim } from './goals.js';
import { drawScan } from './scan.js';

const ring = (id, r, extra = '') => `<circle id="${id}" r="${r}" pathLength="100" ${extra}/>`, TAU = Math.PI * 2;
// Formes du réticule. Chacune garde un centre net.
const RETICLE = { cross: 'M-11 0H-4M4 0H11M0-11V-4M0 4V11', dot: 'M-1.5 0h3', circle: 'M0-7a7 7 0 1 0 .01 0M-1 0h2', chevron: 'M-9 8 0 0 9 8M-1 0h2' };
// Sons montrés par le radar et légendés : seulement ce qui renseigne (table dans audio/captions.js).
const GROAN = { fr: 'râle', en: 'groan', kind: 'horde', tone: 'enemy' }; // cris de fond sans légende propre
const WARN = { spit: 1, warn: 1 };

// Marque de touche. La tête garde la croix, en rose ; le point faible est un losange ambre : la forme suffit à les distinguer.
export const MARKS = { hit: 'M-21-21-10-10M21-21 10-10M-21 21-10 10M21 21 10 10', weak: 'M-6-20 0-26 6-20M20-6 26 0 20 6M6 20 0 26-6 20M-20 6-26 0-20-6' };
export class Hud {
  constructor(app, root) {
    this.app = app; this.root = root; this.last = {}; this.alerts = []; this.sounds = []; this.subs = []; this.saidMap = new Map(); this.mapSounds = new Set(); this.waiting = null; this.clock = this.sayLeft = this.sayAge = 0; this.tutorial = new Tutorial(app, this); this.x = innerWidth / 2; this.y = innerHeight / 2;
    root.innerHTML = `<canvas id="marks" aria-hidden="true"></canvas>
    <header class="h-top"><div class="h-day"><span id="h-d"></span><b id="h-t"></b><small id="h-w"></small></div>
      <div class="h-mid"><div class="h-charge" id="h-c"><span></span><div class="bar"><i></i></div></div><div class="h-goal" id="h-goal" hidden></div>
        <div class="h-boss" id="h-boss" hidden><b></b><div class="bar"><i></i></div><small></small></div></div>
      <div class="h-cr"><span id="h-cr"></span><small id="h-crl"></small><b id="h-co"></b></div></header>
    <div id="h-say" role="status"></div><div id="h-low"><div id="h-hint" role="status"></div><div id="h-subs"></div></div><div id="h-edge" aria-hidden="true"></div>
    <div class="h-gens" id="h-gens" role="list"></div><div class="h-skills" id="h-skills"></div>
    <div id="cross" aria-hidden="true"><svg viewBox="-90 -90 180 180" fill="none">
      ${ring('x-back', 31)}${ring('x-heat', 31, 'transform="rotate(-90)"')}${ring('x-win', 31, 'transform="rotate(-90)"')}<g id="x-aim"></g><path id="x-lock" d="M-21-21 21 21"/><path id="x-mark" d="M-21-21-10-10M21-21 10-10M-21 21-10 10M21 21 10 10"/>
      <g id="x-pips"></g><g id="x-dirs"></g><g id="x-sound"></g><g id="x-tempo" hidden><path class="rail" d="M-30-46H30"/><path class="window" d="M-10.8-46H10.8"/><path class="groove" d="M0-41H0"/><path class="tick"/></g><g id="x-grip" hidden>${ring('x-grip-t', 17, 'transform="rotate(-90)"')}<text text-anchor="middle" dy="6"></text></g></svg><div id="x-ammo"></div></div>`;
    this.marks = $('#marks'); this.ctx = this.marks.getContext('2d'); this.el = Object.fromEntries($$('[id]', root).map(n => [n.id, n]));
  }
  settings() {
    const o = this.app.options, e = this.el; if (!e['x-aim']) return; e['x-aim'].innerHTML = `<path d="${RETICLE[o.reticle]}" style="stroke:${o.reticleColor}" transform="scale(${o.reticleSize / 100})"/>`; this.last = {}; this.held = null; for (const a of this.alerts) a.w = 0; e['h-crl'].textContent = t('credits'); this.root.dataset.density = o.hud;
  }
  set(id, v) { if (this.last[id] !== v) { this.last[id] = v; this.el[id].textContent = v; } }
  html(id, key, make) { if (this.last[id] !== key) { this.last[id] = key; const v = make(); this.el[id].innerHTML = v.raw ?? v; } }
  cross(x, y) { this.x = x; this.y = y; this.el.cross.style.transform = `translate(${x}px,${y}px)`; }
  mark(kind) { const m = this.el['x-mark']; m.classList.remove('on', 'head', 'kill', 'plate', 'weak'); void m.getBoundingClientRect(); m.setAttribute('d', MARKS[kind] ?? MARKS.hit); m.classList.add('on', kind); }
  // Un avis ordinaire n'efface pas un danger affiché depuis moins d'une seconde : il prend la place d'attente, sauf si un autre danger l'occupe.
  say(text, sub = '', s = 1.8, danger = false) {
    if (!danger && this.sayThreat && this.sayAge < 1 && this.sayLeft > 0) { if (!this.waiting?.danger) this.waiting = { title: text, text: sub, seconds: s, danger: false, left: 5 }; return; }
    this.sayThreat = danger; text = say(text); sub = sub && say(sub); const n = this.el['h-say']; n.innerHTML = h`${danger && icon('blast')}${text}${sub && h`<small>${sub}</small>`}`.raw; n.classList.toggle('threat', danger); n.classList.add('on'); this.sayLeft = s; this.sayAge = 0; this.lowT = 0; clearTimeout(this.sayT); this.sayT = setTimeout(() => n.classList.remove('on'), s * 1000);
  }
  // Annonces des cartes. Une seule place d'attente, jamais de file : un danger prend celle d'une information, une plus récente celle d'une plus ancienne.
  // Un danger coupe le message en cours après une seconde ; une information attend son tour, et s'efface si elle attend trop.
  announce(e) {
    const n = announcement(e, this.app.game); if (!n?.title) return; const o = this.app.options, last = this.saidMap.get(n.title); if (o.hud === 'minimal' && !n.danger) return;
    if (n.sound) this.mapSounds.add(n.sound); if (n.marked) this.mapSounds.add('telegraph'); if (last != null && this.clock - last < (n.danger ? 6 : 14)) return; this.saidMap.set(n.title, this.clock);
    if (n.placed && !n.marked) this.alert({ kind: n.danger ? 'blast' : 'event', x: n.x, z: n.z ?? 0, seconds: 2.4, level: n.danger ? 'danger' : 'warn' });
    if (!this.waiting || n.danger || !this.waiting.danger) this.waiting = { ...n, left: n.danger ? 3 : 5 };
  }
  waited(dt) {
    this.clock += dt; this.sayLeft -= dt; this.sayAge += dt; this.mapSounds.clear(); const n = this.waiting; if (!n) return; if (this.sayLeft > 0 && !(n.danger && this.sayAge >= 1)) { if ((n.left -= dt) <= 0) this.waiting = null; return; }
    this.waiting = null; this.say(n.title, this.app.options.hud === 'full' || n.danger || n.seconds ? n.text : '', n.seconds ?? (n.text ? 3 : 2.2), n.danger);
  }
  // Le crédit gagné part de l'infecté et file au compteur, qui ne monte et ne réagit qu'à son arrivée. Mouvement réduit : la somme s'affiche sous le compteur, rien ne se déplace.
  fly(p, text) {
    if (!p || p.behind || this.app.options.hud === 'minimal') return; const v = Number(text) || 0, c = this.el['h-cr'], calm = this.app.options.motion < 0.5, now = performance.now();
    const land = () => { this.due = Math.max(0, (this.due ?? 0) - v); if (!c.isConnected) return; c.classList.remove('got'); void c.offsetWidth; c.classList.add('got'); };
    if (calm) { land(); const o = this.gain; if (o?.n.isConnected && now < o.until) { o.v += v; o.n.textContent = '+' + o.v; o.until = now + 900; return; } const n = document.createElement('i'), g = this.gain = { n, v, until: now + 900 }; n.className = 'gain'; n.textContent = text; c.after(n); const wait = () => { const left = g.until - performance.now(); if (left > 0) setTimeout(wait, left + 5); else n.remove(); }; wait(); return; }
    if ((this.flying ?? 0) >= 14) { land(); return; } if (!this.spot || now > this.spot.until) { const r = c.getBoundingClientRect(); this.spot = { x: r.left + r.width / 2, y: r.top + r.height / 2, until: now + 500 }; }
    const n = document.createElement('div'), of = this.trip ?? 0; n.className = 'fly'; n.textContent = text; n.style.cssText = `left:${p.x}px;top:${p.y}px;--dx:${Math.round(this.spot.x - p.x)}px;--dy:${Math.round(this.spot.y - p.y)}px`; this.root.append(n); this.flying = (this.flying ?? 0) + 1; this.due = (this.due ?? 0) + v;
    setTimeout(() => { n.remove(); if (of !== (this.trip ?? 0)) return; this.flying--; land(); }, 720);
  }
  reset() { this.waiting = null; this.sayLeft = this.sayAge = 0; this.trip = (this.trip ?? 0) + 1; this.flying = this.due = 0; this.alerts = []; this.sounds = []; this.subs = []; this.last = {}; this.el['h-edge'].replaceChildren(); this.el['h-subs'].replaceChildren(); this.el['h-say'].classList.remove('on'); $$('.fly, .gain', this.root).forEach(n => n.remove()); }

  // --- Alertes : une flèche au bord, un repère court contre le réticule ------------------------------
  alert({ kind = 'event', label = '', x, y = 2, z, foe = null, seconds = 1.8, level = 'warn' }) {
    if (foe && this.alerts.some(a => a.foe === foe)) return; if (this.alerts.length > 6) this.drop(this.alerts[0]);
    const n = document.createElement('div'); n.className = 'edge ' + (level === 'danger' ? 'alarm' : level); n.innerHTML = h`${icon(kind)}<span>${label}</span><em></em>`.raw; this.el['h-edge'].append(n); this.alerts.push({ kind, label, x, y, z, foe, left: seconds, n, level });
  }
  drop(a) { a.n.remove(); this.alerts = this.alerts.filter(o => o !== a); }
  // Ancienne porte d'entrée, gardée pour les autres modules : ignorée si l'événement vient d'être annoncé.
  arrow(p, text) { if (this.warned) return; const n = document.createElement('div'); n.className = 'edge warn'; n.textContent = text; n.style.transform = `translate(${clamp(p.x, 90, innerWidth - 90)}px,${clamp(p.y, 120, innerHeight * 0.6)}px)`; this.el['h-edge'].append(n); setTimeout(() => n.remove(), 1700); }
  // Angle à l'écran entre le réticule et un point du monde ; les points derrière la caméra sont ramenés sur le côté.
  angle(p) { const q = this.app.project(p.x, p.y, p.z), x = q.behind ? innerWidth - q.x : q.x, y = q.behind ? innerHeight + 200 : q.y; return { q: { x, y, behind: q.behind }, a: Math.atan2(y - this.y, x - this.x) }; }
  side(x) { const p = this.app.game.pilot, d = (x - p.x) * Math.cos(p.yaw) - 0; return d < -2.5 ? 'left' : d > 2.5 ? 'right' : 'front'; }

  // --- Sous-titres et radar des sons -------------------------------------------------------------------
  subtitle({ who = '', text, x = null, seconds = Math.max(2, text.length * 0.065) }) {
    if (!this.app.options.subtitles || !text) return; const last = this.subs.at(-1); if (last && last.text === text && last.left > 0.3) return; const n = document.createElement('p'), dir = x == null ? '' : { left: '◀ ', right: '', front: '' }[this.side(x)], end = x != null && this.side(x) === 'right' ? ' ▶' : '';
    n.innerHTML = h`${dir}${who && h`<b>${who}</b> `}${text}${end}`.raw; n.className = 'wait'; this.el['h-subs'].append(n); this.subs.push({ text, left: seconds, n }); this.lowT = 0; while (this.subs.length > 3) this.subs.shift().n.remove();
  }
  heard(name, x = 0) {
    const s = captionFor(name, this.app.game?.boss?.id) ?? (/growl|scream|moan|hiss|howl|^groan$/.test(name) ? GROAN : null); if (!s) return; if (this.app.options.soundRadar) { const old = this.sounds.find(o => o.kind === s.kind && Math.abs(o.x - x) < 5); if (old) old.left = 1; else this.sounds.push({ kind: s.kind, tone: s.tone, x, z: (this.app.game?.pilot?.z ?? 0) - 14, left: 1 }); }
    // Le son d'une annonce déjà écrite à l'écran n'a pas besoin de légende.
    if (this.mapSounds?.has(name)) return;
    // Une légende à la fois, jamais deux fois la même en six secondes ; un danger passe devant le reste.
    const o = this.app.options, now = performance.now(), told = this.told ??= new Map(); if (!o.subtitles || o.soundCaptions === false || now < (told.get(s.fr) ?? -1e9) + 6000 || (now < (this.captionAt ?? 0) && !(s.tone === 'danger' && this.captionTone !== 'danger'))) return;
    told.set(s.fr, now); this.captionAt = now + 1500; this.captionTone = s.tone; this.subtitle({ text: '[' + s[lang()] + ']', x: Math.abs(x) > 1 ? x : null, seconds: 1.8 });
  }
  // Événements de la simulation : ce que l'interface doit dire, sans toucher au jeu.
  event(e) {
    const g = this.app.game; this.warned = false; this.tutorial.event(e);
    switch (e.type) {
      case 'warn': { const f = e.foe; this.alert({ kind: foeIcon(f ?? { id: e.kind }), label: f?.name ?? bible.infected[e.kind]?.name ?? '', x: e.x, z: e.z ?? -38, foe: f, seconds: 2.4 }); this.warned = true; break; }
      case 'telegraph': this.alert({ kind: e.kind && PATHS[e.kind] ? e.kind : 'zone', label: e.label ? say(e.label) : '', x: e.x ?? (e.side ?? 0) * 7, z: e.z ?? 0, y: 0.5, seconds: e.seconds + 0.2, level: 'danger' }); break;
      // Le boss tombé, ce qu'il annonçait n'arrivera plus.
      case 'death': if (e.foe?.boss) this.alerts.filter(a => a.level === 'danger').forEach(a => this.drop(a)); break;
      case 'critical': this.alert({ kind: 'gen', label: t('hud.critical'), x: e.gen.x, z: e.gen.z, level: 'danger' }); break;
      case 'genDown': this.alert({ kind: 'cross', label: t('hud.genDown', { name: say(e.gen.name) }), x: e.gen.x, z: e.gen.z, level: 'danger', seconds: 2.5 }); break;
      case 'genOff': this.alert({ kind: 'gen', label: t('hud.genOff', { n: Math.ceil(e.seconds) }), x: e.gen.x, z: e.gen.z }); break;
      case 'board': this.alert({ kind: 'grip', label: t('hud.board'), x: g.pilot.x + (e.foe.side ?? 1) * 4, z: g.pilot.z, level: 'danger', seconds: e.seconds, foe: e.foe }); break;
      case 'propIn': if (e.prop.kind === 'chest') this.alert({ kind: 'chest', label: e.prop.label ?? '', x: e.prop.x, y: e.prop.y, z: e.prop.z, seconds: 3, level: 'good' }); break;
      case 'loot': this.app.ui.toast(t('hud.loot'), 'good'); break;
      case 'objective': this.say(e.line, '', 1.6); break;
      case 'day': { this.reset(); this.radio = (g.config.chapter ? meta('story').storyOf?.(g.config.chapter, this.app.profile).radio ?? [] : []).filter(r => r.day === g.day).map((r, i) => ({ ...r, at: 9 + i * 7 })); const ev = bible.dayEvents[e.event], w = bible.weather[e.weather], notes = [ev && `${tr('EVH.' + ev.id) ?? ev.name}${colon()}${tr('EVHx.' + ev.id) ?? ev.text}`, g.rules.weather && w && w.text && !/^Aucun/.test(w.text) && `${t('MET.' + w.id)}${colon()}${w.text}`].filter(Boolean); if (notes.length) this.notes = { left: 6, list: notes }; if (ev) this.say(`${t('day', { n: g.day })}, ${tr('EVH.' + ev.id) ?? ev.name}`, `${t(ev.weight === 'Majeur' ? 'event.major' : 'event.minor')}${colon()}${tr('EVHx.' + ev.id) ?? ev.text}`, 4); break; }
      case 'pilotHit': if (e.value > 0) this.hurtAt = 0.8; break;
      case 'notice': this.say(e.text, e.sub ?? '', 2.4); if (e.x != null) this.alert({ kind: 'event', label: say(e.text), x: e.x, z: e.z ?? 0 }); break;
      case 'map': this.announce(e); break;
      case 'voice': this.subtitle({ who: e.who, text: e.text, x: e.x }); break;
    }
  }

  // --- Image par image ---------------------------------------------------------------------------------------
  frame(s, dt = 1 / 60) {
    const { app, el } = this, o = app.options, g = s.gun, boss = s.phase === 'boss' && s.boss, less = o.hud !== 'full'; if (this.app.paused) return; this.waited(dt);
    const left = boss ? Math.max(0, s.rules.enrage - s.bossTime) : s.rush?.wait > 0 ? s.rush.wait : s.left ?? 0, sec = Math.ceil(left); this.set('h-d', s.rush && !s.config.training ? (boss ? t('hud.rush', { i: s.rush.index, n: s.rush.total }) : t('hud.relay')) : boss ? t('hud.final') : s.phase === 'judgment' ? '' : t('day', { n: s.day })); this.set('h-t', s.phase === 'judgment' ? '' : `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`); el['h-t'].classList.toggle('low', left < 10);
    if (this.notes && (this.notes.left -= dt) <= 0) this.notes = null; this.set('h-w', this.notes ? this.notes.list.join('  ') : t('MET.' + (s.site?.sky ?? s.weather)) + (s.dayEvent ? ', ' + (tr('EVH.' + s.dayEvent) ?? bible.dayEvents[s.dayEvent]?.name) : ''));
    for (const r of this.radio ?? []) if (!r.said && s.phase === 'combat' && s.dayTime >= r.at) { r.said = true; this.subtitle({ who: r.who, text: r.text }); }
    const goal = s.mission ? { text: s.mission.line, value: s.mission.progress, goal: s.mission.need, hot: s.mission.noise >= 60 } : s.rush && !s.config.training ? { text: `${boss ? '' : t('hud.next') + '. '}${t('hud.downed', { i: s.bossesDown ?? 0, n: s.rush.total })}`, value: s.bossesDown ?? 0, goal: s.rush.total } : s.mode.objective?.(s), target = s.rules.chargeTarget; this.meter(s, goal, target); this.set('h-cr', num(Math.max(0, s.credits - (this.due ?? 0)))); this.set('h-co', s.combo > 2 ? `×${s.combo}` : ''); el['h-co'].style.setProperty('--c', clamp(s.comboTime / (2.5 + s.sum('comboTime')), 0, 1));
    this.boss(boss, s); this.gun(s, g); this.gens(s); this.skills(s, less); this.low(dt); this.edges(dt); this.radar(dt); this.grip(s); this.tempo(s); this.overlay(s); this.stakes(s); this.tutorial.frame(s, dt);
    for (const u of [...this.subs]) if ((u.left -= dt) <= 0) { u.n.remove(); this.subs = this.subs.filter(v => v !== u); }
  }
  meter(s, goal, target) {
    const list = goal?.list; if (list) goal = null; const { el } = this, c = el['h-c'], fill = goal?.progress ?? (goal?.goal > 0 ? (goal.value ?? 0) / goal.goal : null), showCharge = target < 1e6 && s.rules.noCharge !== true && s.rules.gens.length && s.phase !== 'boss'; if (showCharge && goal?.goal === 100 && goal.unit === '%' && Math.abs(goal.value - s.charge / target * 100) <= 1.5) goal = null; // la jauge de charge le dit déjà
    c.hidden = !showCharge && fill === null; c.classList.toggle('hot', !showCharge && !!goal?.hot);
    if (showCharge) { this.text(c.children[0], t('hud.charge', { n: Math.floor(s.charge / target * 100) })); c.querySelector('i').style.width = clamp(s.charge / target, 0, 1) * 100 + '%'; }
    if (list) { el['h-goal'].hidden = false; this.html('h-goal', goalKey(list) + lang(), () => goalList(list)); return; }
    const text = goal ? (typeof goal === 'string' ? aim(goal) : `${aim(goal)}${goal.goal > 0 && !/\d/.test(goal.text ?? '') ? `${colon()}${num(goal.value ?? 0)} / ${num(goal.goal)}${goal.unit ? ' ' + say(goal.unit) : ''}` : ''}`) : ''; if (goal && !showCharge && fill !== null) { this.text(c.children[0], text); c.querySelector('i').style.width = clamp(fill, 0, 1) * 100 + '%'; el['h-goal'].hidden = true; } else { el['h-goal'].hidden = !text; this.text(el['h-goal'], text); }
  }
  // Les défaites s'annoncent avant d'arriver : dernier générateur debout, dernier jour sans assez de charge. L'enrage du boss a déjà son annonce, trente secondes avant.
  stakes(s) {
    if (s.phase !== 'combat' || s.config.training) return; const key = s.day; if (this.stake?.of !== s || this.stake.day !== key) this.stake = { of: s, day: key, last: false, window: false }; const k = this.stake, up = s.gens.filter(g => g.hp > 0), T = s.rules.chargeTarget;
    if (!k.last && up.length === 1 && s.gens.length > 1) { k.last = true; this.say(t('stake.gen'), t('stake.gen.x'), 3); this.alert({ kind: 'gen', label: t('stake.gen'), x: up[0].x, z: up[0].z, level: 'danger', seconds: 5 }); }
    if (!k.window && s.day >= s.lastDay && s.dayTime > 3.4 && T < 1e6 && s.rules.noCharge !== true && !s.rush) { k.window = true; const need = Math.max(0, T - s.sum('launchEarly') - s.charge); if (need > 0) { const most = up.reduce((n, g) => n + s.genCharge(g), 0), pc = v => dec(Math.round(v / T * 1000) / 10); this.say(t(most >= need ? 'stake.window' : 'stake.short', { n: pc(need) }), t(most >= need ? 'stake.window.x' : 'stake.short.x', { n: pc(most) }), 4.5); } }
  }
  text(n, v) { if (n.textContent !== v) n.textContent = v; }
  boss(b, s) {
    const n = this.el['h-boss']; n.hidden = !b; if (!b) return; const phases = b.phases ?? bible.bosses[b.id]?.phases ?? [], count = Math.max(1, phases.length); if (n.dataset.id !== b.id + count) { n.dataset.id = b.id + count; n.style.setProperty('--n', count); }
    this.text(n.children[0], b.name + (phases[b.stage] ? ` – ${phases[b.stage]}` : '')); n.querySelector('i').style.width = clamp(b.hp / b.max, 0, 1) * 100 + '%'; n.classList.toggle('open', !!b.open); this.text(n.children[2], b.shield > 0 ? t('hud.shield') : b.open ? t('hud.open') : b.hint ?? t('hud.closed'));
  }
  gun(s, g) {
    const { el, app } = this, heat = el['x-heat'], reload = g.reload > 0, v = reload ? 1 - g.reload / (g.reloadFull || s.reloadTime) : g.heat / 100; heat.style.strokeDasharray = `${clamp(v, 0, 1) * 100} 100`; const cls = reload ? 'reload' : g.locked || g.heat > 80 ? 'hot' : g.heat > 50 ? 'warm' : ''; if (cls !== this.last.heat) { this.last.heat = cls; heat.setAttribute('class', cls); }
    const half = 0.1 * (1 + s.sum('perfectWindow')) / (g.reloadFull || 1); el['x-win'].style.strokeDasharray = reload ? `0 ${50 - half * 100} ${half * 200} 100` : '0 100'; const inside = reload && Math.abs(v - 0.5) <= half; el['x-win'].classList.toggle('now', inside);
    el['x-lock'].style.visibility = g.locked || s.jam > 0 || s.aimPoint?.barred ? 'visible' : 'hidden'; const low = g.ammo <= s.magazine * 0.2; const text = reload ? (inside ? t('hud.now', { key: app.controls.key('reload') }) : t('hud.reload')) : g.locked ? t('hud.hot') : s.jam > 0 ? t('hud.jam') : `${g.ammo} / ${s.magazine}`; this.set('x-ammo', text); el['x-ammo'].classList.toggle('low', low && !reload);
    const duo = duoOf(s) && !s.duoUsed, pips = [['E', s.active.cooldown <= 0, 0], ['X', s.energy >= 100, 1], ['C', duo && s.duo >= 100, 2], ['F', s.rules.superCharge && s.superCharge >= 100, 3]], key = pips.map(p => (p[1] ? 1 : 0)).join('');
    this.html('x-pips', key, () => pips.map(([, on, i]) => (on ? `<path class="p${i}" d="M-4 0 0-4 4 0 0 4z" transform="translate(${-21 + i * 14} 64)"/>` : '')).join(''));
  }
  gens(s) {
    const list = [...s.gens].sort((a, b) => a.x - b.x || a.z - b.z), key = list.map(o => `${o.uid}:${Math.ceil(o.hp)}:${o.off > 0 ? 1 : 0}`).join();
    this.html('h-gens', key, () => list.map(o => { const p = Math.ceil(o.hp / o.max * 100), c = p <= 0 ? 'dead' : p < 25 ? 'crit' : p < 60 ? 'hurt' : 'fine'; return `<div class="gen ${c}${o.off > 0 ? ' off' : ''}" role="listitem" aria-label="${o.name} ${p} %"><i style="height:${Math.max(0, p)}%"></i><b>${p <= 0 ? '✕' : p}</b><s>${p > 0 && p < 25 ? '!' : o.off > 0 ? '‖' : ''}</s></div>`; }).join(''));
  }
  skills(s, less) {
    const c = this.app.controls, hero = s.kit, list = [['skill', hero.active.name, s.active.left > 0 ? 1 : 1 - s.active.cooldown / hero.active.cooldown, s.active.left > 0], ['signature', hero.signature.name, s.signature > 0 ? 1 : s.energy / 100, s.signature > 0]];
    if (s.defendCooldown != null || s.guard != null) list.push(['defend', t('act.defend'), 1 - (s.defendCooldown ?? 0) / (s.defendFull ?? 8)]); const duo = duoOf(s); if (duo && !s.duoUsed) list.push(['duo', duo.name, s.duo / 100, s.duoLeft > 0]); if (s.rules.superCharge) list.push(['super', bible.supers[s.superweapon].name, s.superCharge / 100, !!s.super]);
    // Équipement : ces lignes n'existent que si la pilote a de quoi s'en servir.
    const dash = dashOf(s), rack = stowOf(s), vault = vaultOf(s), worn = modulesOf(s); if (dash) list.push(['dash', dash.max > 1 ? t('hud.dash.n', { n: dash.n, max: dash.max }) : t('act.dash'), dash.fill]); if (rack) list.push(['swap', t('hud.rack', { name: rack.name }), rack.ammo / rack.max, false, true]);
    const key = list.map(l => l[1] + l[0] + Math.round(clamp(l[2], 0, 1) * 50) + (l[3] ? 'a' : '')).join() + Math.ceil(s.pilot.hp) + (s.secondaries?.length ?? 0) + c.device + s.weapon + (vault ? `v${Math.floor(vault.kept)}/${vault.size}${vault.ready}` : '') + worn.map(m => m.module + m.state); this.html('h-skills', key, () => h`${list.map(([a, name, v, on, calm]) => h`<div class="skill ${v >= 1 && !calm ? 'ready' : ''} ${on ? 'on' : ''}"><span>${less ? '' : name}</span><div class="bar"><i style="width:${clamp(v, 0, 1) * 100}%"></i></div><kbd>${c.key(a)}</kbd></div>`)}
      <div class="skill armor ${s.pilot.hp < s.pilot.max * 0.35 ? 'low' : ''}"><span>${less ? '' : t('hud.armor')}</span><div class="bar"><i style="width:${s.pilot.hp / s.pilot.max * 100}%"></i></div><b>${Math.ceil(s.pilot.hp)}</b></div>${worn.length > 0 && h`<div class="worn" role="status">${worn.map(m => h`<span class="w${m.state}"><i aria-hidden="true">${['✕', '!!', '!'][m.state]}</i> ${t('mod.' + m.module)}<em class="sr"> ${t('mod.state.' + m.state)}</em></span>`)}</div>`}${vault && h`<div class="skill keep ${vault.ready ? 'ready' : ''}"><span>${t(vault.ready ? 'hud.vault.go' : 'hud.vault')}</span><div class="bar"><i style="width:${clamp(vault.kept / 10, 0, 1) * 100}%"></i></div>${vault.ready ? h`<kbd>${c.key('super')}</kbd>` : h`<b>${t('hud.vault.n', { n: Math.floor(vault.kept), max: Math.max(10, vault.size) })}</b>`}</div>`}`);
    this.touch(s);
  }
  // Tactile : « Arme » et « Esquive » apparaissent dès qu'elles servent, y compris après un achat ou une carte.
  touch(s) {
    const [swap, dash] = this.keys ??= ['swap', 'dash'].map(n => $(`#touch [data-do=${n}]`)); if (!swap || !dash) return; const k = touchKeys(s), n = k.charges === null ? '' : String(k.charges);
    if (swap.hidden === k.swap) swap.hidden = !k.swap; if (dash.hidden === k.dash) dash.hidden = !k.dash; dash.classList.toggle('spent', k.spent); if (dash.dataset.n !== n) dash.dataset.n = n;
  }
  // Flèches au bord de l'écran, puis repères à 66 px du réticule quand la menace est hors du regard.
  // Messages à ne jamais recouvrir. Relevés cinq fois par seconde : lire la mise en page à chaque image coûterait trop.
  blocks(dt) {
    if ((this.blockT = (this.blockT ?? 0) - dt) > 0 && this.held) return this.held; this.blockT = 0.2;
    return (this.held = [...this.boxes('#h-say.on, #h-hint:not(.wait), #h-c, #h-boss, #h-goal, #h-gens, #h-skills'), ...this.boxes('#h-subs p:not(.wait), #touch.on button:not([hidden]), #mate, .toast')]);
  }
  boxes(query) { return $$(query).map(n => n.getBoundingClientRect()).filter(r => r.width && r.height).map(r => ({ x: r.x, y: r.y, w: r.width, h: r.height })); }
  // Aide, sous-titres et annonces : une seule pile, sous le viseur, entre les panneaux du bas. Ce qui n'y tient pas attend son tour au lieu de recouvrir.
  low(dt) {
    if ((this.lowT = (this.lowT ?? 0) - dt) > 0) return; this.lowT = 0.2; const { el } = this, w = innerWidth, k = innerHeight, say = el['h-say'], hint = el['h-hint'], on = say.classList.contains('on');
    // Le viseur suit la main : la pile se règle sur sa hauteur, sans jamais descendre sous le milieu de l'écran. S'il passe sur elle, elle s'efface à moitié.
    const eye = halo(this.x, Math.min(this.y, k * 0.5), k), roof = Math.max(...this.boxes('#h-c, #h-boss, #h-goal').map(r => r.y + r.h), 0) + 8, box = lowBox(w, k, eye.y + eye.h + 6, this.boxes('#h-gens, #h-skills, #touch.on button:not([hidden]), .toast'), { want: 640 * this.app.options.text / 100 }) ?? { x: 12, w: w - 24, bottom: k - 12, top: eye.y + eye.h };
    const low = el['h-low'], sky = on && lowBox(w, eye.y - 6, roof, this.boxes('#h-skills, #touch.on button:not([hidden]), .h-day, .h-cr'), { want: 704 * this.app.options.text / 100, margin: 0, need: 30 }); let up = false;
    // L'annonce tient au-dessus du viseur si elle y a la place, sans mordre sur les panneaux du haut ; sinon elle passe en tête de la pile.
    if (on) { if (say.parentNode !== this.root) this.root.prepend(say); say.classList.remove('under'); if (sky) { say.style.left = sky.x + sky.w / 2 + 'px'; say.style.width = sky.w + 'px'; up = say.offsetHeight <= sky.bottom - sky.top; } } low.style.left = box.x + 'px'; low.style.width = box.w + 'px'; low.style.bottom = k - box.bottom + 'px'; if (on) { const home = up ? this.root : low; if (say.parentNode !== home) home.prepend(say); say.classList.toggle('under', !up); if (up) say.style.top = sky.bottom - say.offsetHeight + 'px'; else { say.style.width = ''; say.style.left = ''; } }
    // Place trop courte sous le viseur : l'annonce garde son titre et perd sa seconde ligne.
    say.classList.remove('brief'); if (on && !up && say.offsetHeight > box.bottom - box.top) say.classList.add('brief');
    const got = fit(box.bottom - box.top, { say: on && !up ? say.offsetHeight : 0, hint: hint.textContent ? hint.offsetHeight : 0, subs: this.subs.map(u => u.n.offsetHeight) }); hint.classList.toggle('wait', !got.hint); this.subs.forEach((u, i) => u.n.classList.toggle('wait', !got.subs[i])); this.held = null;
    const mine = halo(this.x, this.y, k); low.classList.toggle('faint', [...this.boxes('#h-low > :not(.wait):not(#h-subs), #h-subs p:not(.wait)')].some(r => touching(r, mine)));
  }
  edges(dt) {
    const dirs = [], shown = []; for (const a of [...this.alerts]) {
      if ((a.left -= dt) <= 0 || (a.foe && a.foe.hp <= 0)) { this.drop(a); continue; } const at = a.foe ? { x: a.foe.x, y: (a.foe.y ?? 0) + (a.foe.h ?? 2), z: a.foe.z } : a, { q, a: angle } = this.angle(at), off = q.behind || q.x < 70 || q.x > innerWidth - 70 || q.y < 90 || q.y > innerHeight - 110;
      a.n.classList.toggle('off', off); a.n.classList.toggle('flip', q.x > innerWidth / 2); const x = clamp(q.x, 70, innerWidth - 70), y = clamp(q.y - (off ? 0 : 30), 96, innerHeight - 120); if (!a.w || a.view !== innerWidth) { a.w = a.n.offsetWidth; a.high = a.n.offsetHeight; a.view = innerWidth; } shown.push({ a, px: x, x: q.x > innerWidth / 2 ? x + 16 - a.w : x - 16, y: y - 16, w: a.w, h: a.high, danger: a.level === 'danger', key: a.kind + a.label, side: a.kind === 'grip' && a.foe?.side ? Math.sign(a.foe.side) : Math.sign(q.x - this.x) || 1 }); if (a.kind === 'grip') { const o = shown.at(-1); o.key += o.side; o.pack = true; } if (off || a.level === 'danger' || Math.hypot(q.x - this.x, q.y - this.y) > innerWidth * 0.25) dirs.push({ level: a.level, deg: angle * 180 / Math.PI });
    }
    // Deux alertes de même sens qui se touchent n'en font qu'une, avec leur nombre.
    if (shown.length) { const one = merge(shown), list = one.map(o => shown[o.i]); for (const o of shown) if (!list.includes(o)) o.a.n.classList.add('tucked'); place(list, this.blocks(dt), { top: 80, bottom: innerHeight - 80, clear: halo(this.x, this.y, innerHeight), width: innerWidth }).forEach((p, i) => { const { a, px, x, y } = list[i], n = one[i].n; a.n.classList.toggle('tucked', !p); if (a.count !== n) { a.count = n; a.n.lastChild.textContent = n > 1 ? `×${n}` : ''; a.w = 0; } a.n.style.transform = `translate(${px + (p ? p.x - x : 0)}px,${(p ? p.y : y) + 16}px)`; }); }
    const seen = []; const svg = dirs.sort((a, b) => (b.level === 'danger') - (a.level === 'danger')).filter(o => { const far = seen.every(v => Math.abs(((o.deg - v + 540) % 360) - 180) > 14); if (far) seen.push(o.deg); return far; }).map(o => `<path class="${o.level}" d="M58-7 72 0 58 7z" transform="rotate(${o.deg.toFixed(0)})${Math.sin(o.deg * Math.PI / 180) > 0.62 ? ' translate(14)' : ''}"/>`).join(''); // vers le bas, la flèche passe sous les munitions
    this.html('x-dirs', svg, () => svg);
  }
  radar(dt) { const list = []; for (const s of [...this.sounds]) { if ((s.left -= dt) <= 0) { this.sounds = this.sounds.filter(o => o !== s); continue; } const { a } = this.angle({ x: s.x, y: 1.5, z: s.z }), w = 0.26, r = 80, p = k => `${(Math.cos(a + k) * r).toFixed(1)} ${(Math.sin(a + k) * r).toFixed(1)}`; list.push(`<path class="${s.tone}" style="opacity:${s.left.toFixed(1)}" d="M${p(-w)}A${r} ${r} 0 0 1 ${p(w)}"/>`); } this.html('x-sound', list.join(''), () => list.join('')); }
  grip(s) {
    const i = s.invaders?.[0], n = this.el['x-grip']; if (!i) { n.setAttribute('hidden', ''); return; } n.removeAttribute('hidden'); const side = (i.foe.side ?? 1) > 0 ? 1 : -1; n.setAttribute('transform', `translate(${side * 60} -26)`); n.querySelector('circle').style.strokeDasharray = `${clamp(1 - i.t / i.limit, 0, 1) * 100} 100`; this.text(n.querySelector('text'), this.app.options.oneHand === 'mouse' ? '●' : this.app.controls.key('defend')); n.classList.toggle('guard', !!s.guarding);
  }
  // Tempo : deux traits glissent vers le centre et s'y rejoignent sur le temps. Tant qu'ils touchent le repère, le tir compte. Rien ne clignote : seule la position change, y compris avec « réduire les flashs ».
  // La ligne du dessous montre le bonus de Luna. Le Hive Heart a son propre cœur : on suit ici la règle de la pilote, pas la sienne.
  tempo(s) {
    const n = this.el['x-tempo'], c = tempoOf(Object.create(s, { boss: { value: null } })); if (!c) { if (!n.hasAttribute('hidden')) n.setAttribute('hidden', ''); return; } if (n.hasAttribute('hidden')) n.removeAttribute('hidden');
    const late = c.phase < 0.5 ? c.phase : c.phase - 1, x = Math.abs(late) * 60, on = Math.abs(late) < 0.18, [, , groove, tick] = n.children; tick.setAttribute('d', `M${(-x).toFixed(1)}-51v10M${x.toFixed(1)}-51v10`); n.classList.toggle('on', on);
    const g = heroId(s.hero) === 'H011' ? clamp(s.groove ?? 0, 0, 1) * 30 : 0; groove.setAttribute('d', `M${(-g).toFixed(1)}-38H${g.toFixed(1)}`);
  }
  // Points faibles, élites et objets à ramasser : dessinés sur un seul calque.
  overlay(s) {
    const { ctx, marks: c, app } = this, w = innerWidth, k = innerHeight; if (c.width !== w || c.height !== k) { c.width = w; c.height = k; } else ctx.clearRect(0, 0, w, k); const t0 = app.time, pulse = 0.65 + 0.35 * Math.sin(t0 * 7), css = this.colors ??= getComputedStyle(document.documentElement); ctx.lineWidth = 2;
    const point = (x, y, z, draw) => { const p = app.project(x, y, z); if (!p.behind) draw(p); }, diamond = (p, r, color) => { ctx.strokeStyle = '#000a'; ctx.lineWidth = 4; for (let i = 0; i < 2; i++) { ctx.beginPath(); ctx.moveTo(p.x, p.y - r); ctx.lineTo(p.x + r, p.y); ctx.lineTo(p.x, p.y + r); ctx.lineTo(p.x - r, p.y); ctx.closePath(); ctx.stroke(); ctx.strokeStyle = color; ctx.lineWidth = 2; } };
    const amber = css.getPropertyValue('--amber').trim(), mint = css.getPropertyValue('--mint-t').trim(), rose = css.getPropertyValue('--rose').trim(), size = (f, r) => clamp(innerHeight * r / Math.max(2, Math.hypot(f.x - app.camera.position.x, f.z - app.camera.position.z)), 6, 42);
    for (const f of s.foes) {
      const parts = f.parts ?? f.weak; if (parts && (!f.boss || f.open !== false || f.weakAlways)) for (const p of parts) if (p.zone === 'weak' && !p.off) { const q = s.local(f, p.x, p.y, p.z); point(q.x, q.y, q.z, v => { ctx.globalAlpha = pulse; diamond(v, size(f, p.r * 1.4), amber); ctx.globalAlpha = 1; }); }
      if (f.tags?.includes('Élites')) point(f.x, (f.y ?? 0) + f.h + 0.35, f.z, v => { ctx.fillStyle = rose; ctx.fillRect(v.x - 15, v.y, 30 * clamp(f.hp / f.max, 0, 1), 3); diamond({ x: v.x, y: v.y - 9 }, 5, rose); });
    }
    for (const p of s.props) if (p.kind === 'chest' || p.goal || p.kind === 'objective' || p.kind === 'beacon') point(p.x, p.y + 0.8, p.z, v => diamond({ x: v.x, y: v.y - 8 * pulse }, 7, p.kind === 'chest' ? rose : amber));
    drawScan(ctx, s, (x, y, z) => app.project(x, y, z), { x: this.x, y: this.y, width: w, height: k, text: app.options.text, font: css.getPropertyValue('--ui'), ink: css.getPropertyValue('--txt').trim(), line: mint });
    // Repères du mode : à abattre, à rejoindre, à garder ou à épargner. La forme et le mot disent quoi faire.
    ctx.font = `700 ${13 * this.app.options.text / 100}px ${css.getPropertyValue('--ui')}`; ctx.textAlign = 'center'; for (const m of s.markers ?? []) point(m.x, (m.y ?? 0) + 1.6, m.z, v => { const save = m.kind === 'épargner' || m.kind === 'garder', color = save ? mint : amber; if (save) { ctx.strokeStyle = color; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(v.x, v.y, 8, 0, TAU); ctx.stroke(); } else diamond(v, 8, color); if (m.text) { ctx.lineWidth = 4; ctx.strokeStyle = '#000c'; ctx.strokeText(say(m.text), v.x, v.y - 15); ctx.fillStyle = '#fff'; ctx.fillText(say(m.text), v.x, v.y - 15); } });
    if (s.super || s.phase === 'judgment') { const b = s.beam; if (b) point(b.x, 0.1, b.z, v => { ctx.strokeStyle = rose; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(v.x, v.y, 46, 16, 0, 0, TAU); ctx.stroke(); }); }
  }
}
export { WARN };
