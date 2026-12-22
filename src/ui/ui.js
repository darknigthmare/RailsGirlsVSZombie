// Interface : HUD de combat et écrans. Lit l'état de la partie, n'en modifie rien hors des méthodes publiques.
import { data, SLOTS } from '../sim/siege.js';
import { OUTFITS } from '../render/pilot.js';

const $ = s => document.querySelector(s), fr = n => Math.round(n).toLocaleString('fr-FR');
export const WEATHER = { MET01: 'Ciel clair', MET02: 'Couvert', MET03: 'Crachin', MET04: 'Pluie', MET05: 'Orage', MET06: 'Brouillard' };
const WEAPONS = { W001: ['M60 Classic', 'Régulière, pardonne tout'], W009: ['Minigun Classic', 'Rafales, chauffe vite'], W017: ['Cryo Cannon', 'Frappe fort, ralentit'] };
const CRISES = { 0: ['Initiation', 'Première partie'], I: ['Alerte', 'Joueur régulier'], II: ['Brèche', 'Bon joueur'], III: ['Effondrement', 'Expert'] };
const GENS = { GEN01: 'Fiable', GEN02: 'Très solide, attire les Brutes', GEN04: 'Charge ×2, fragile', GEN05: 'Protège ses voisins', GEN06: 'Répare ses voisins' };
const LOST = { reseau: 'Le réseau s’est éteint : tous les générateurs ont été détruits.', charge: 'Dix jours tenus, mais la charge n’a pas atteint 100 %. Il fallait produire davantage.', pilote: 'La plateforme a cédé. Changez de côté dès que le rail rougit.', enrage: 'L’arène s’est refermée avant la mort d’Executioner. Gardez vos tirs pour ses moments de faiblesse.' };
const RAR = { commune: '#cfc6d0', 'peu commune': '#6fe0a8', rare: '#6cb8ff', épique: '#d58bff', légendaire: '#ffc247' };

export class UI {
  constructor(app) {
    this.app = app; this.menu = $('#menu'); this.hud = $('#hud'); this.last = {};
    this.hud.innerHTML = `<div class="top"><div class="day"><span id="d"></span><b id="t"></b><small id="w"></small></div><div class="charge"><span id="c"></span><div class="bar"><i id="cb"></i></div></div><div class="credits"><span id="cr"></span> <small>crédits</small><span class="combo" id="co"></span></div></div>
    <div id="boss" hidden>EXECUTIONER<div class="bar"><i></i></div><small></small></div><div id="say"></div><div class="gens"></div>
    <div class="skills"><div class="skill" id="s1"><span></span><div class="bar"><i></i></div><kbd>E</kbd></div><div class="skill" id="s2"><span></span><div class="bar"><i></i></div><kbd>X</kbd></div><div class="skill" id="s3"><span>Blindage</span><div class="bar"><i></i></div></div></div>
    <div id="cross"><svg viewBox="-60 -60 120 120" fill="none"><circle r="25" stroke="#fff4" stroke-width="3"/><circle id="heat" r="25" stroke="#fff" stroke-width="3" stroke-dasharray="157" stroke-dashoffset="157" transform="rotate(-90)"/><path d="M-10 0H-4M4 0H10M0-10V-4M0 4V10" stroke="#fff" stroke-width="2"/><circle r="1.4" fill="#fff"/><path id="lock" d="M-18-18 18 18" stroke="#ff4433" stroke-width="4" visibility="hidden"/><path id="mark" d="M-19-19-9-9M19-19 9-9M-19 19-9 9M19 19 9 9" stroke="#fff" stroke-width="3.4"/></svg><div id="ammo"></div></div>`;
    this.menu.addEventListener('click', e => { const b = e.target.closest('button'); if (b && !b.disabled) app.sound.play('ui'); });
  }
  set(id, v) { if (this.last[id] !== v) { this.last[id] = v; $('#' + id).textContent = v; } }
  cross(x, y) { const c = $('#cross'); c.style.left = x + 'px'; c.style.top = y + 'px'; }
  mark(kind) { const m = $('#mark'); m.classList.remove('on'); void m.getBoundingClientRect(); m.setAttribute('stroke', kind === 'head' ? '#ff6fb0' : kind === 'kill' ? '#ffcc66' : kind === 'plate' ? '#9fb4c8' : '#fff'); m.classList.add('on'); }
  say(text, sub = '', s = 1.8) { const n = $('#say'); n.textContent = text; if (sub) { const m = document.createElement('small'); m.textContent = sub; n.append(m); } n.classList.add('on'); clearTimeout(this.sayT); this.sayT = setTimeout(() => n.classList.remove('on'), s * 1000); }
  fly(p, text) { if (!p || p.behind) return; const n = document.createElement('div'); n.className = 'fly'; n.textContent = text; n.style.left = p.x + 'px'; n.style.top = p.y + 'px'; this.hud.append(n); setTimeout(() => n.remove(), 800); }
  arrow(p, text) { const n = document.createElement('div'); n.className = 'arrow'; const x = Math.max(80, Math.min(innerWidth - 80, p.x)); n.textContent = (p.x < 80 ? '◀ ' : '') + text + (p.x > innerWidth - 80 ? ' ▶' : ''); n.style.left = x + 'px'; n.style.top = Math.max(120, Math.min(innerHeight * 0.6, p.y - 34)) + 'px'; this.hud.append(n); setTimeout(() => { n.style.opacity = 0; }, 1300); setTimeout(() => n.remove(), 1700); }

  frame(s) {
    const g = s.gun; this.set('d', s.phase === 'boss' ? 'ASSAUT FINAL' : 'JOUR ' + s.day); const left = s.phase === 'boss' ? Math.max(0, data.boss.enrageSeconds - s.bossTime) : s.left ?? 0; this.set('t', `${Math.floor(Math.ceil(left) / 60)}:${String(Math.ceil(left) % 60).padStart(2, '0')}`); this.set('w', WEATHER[s.weather]); this.set('c', `CHARGE ${Math.floor(s.charge)} %`); $('#cb').style.width = s.charge + '%'; this.set('cr', fr(s.credits)); this.set('co', s.combo > 2 ? `×${s.combo}` : '');
    this.set('ammo', g.reload > 0 ? 'Recharge' : g.locked ? 'Surchauffe' : `${g.ammo} / ${s.magazine}`); const h = $('#heat'); h.setAttribute('stroke-dashoffset', 157 * (1 - (g.reload > 0 ? 1 - g.reload / s.reloadTime : g.heat / 100))); h.setAttribute('stroke', g.reload > 0 ? '#e8afd0' : g.heat > 80 || g.locked ? '#ff4433' : g.heat > 50 ? '#ffcc66' : '#fff'); $('#lock').setAttribute('visibility', g.locked ? 'visible' : 'hidden');
    const gs = [...s.gens].sort((a, b) => a.x - b.x), key = gs.map(o => o.id + o.slot + Math.ceil(o.hp)).join(); if (key !== this.last.gens) { this.last.gens = key; $('.gens').innerHTML = gs.map(o => { const p = Math.ceil(o.hp / o.max * 100); return `<div class="gen ${p <= 0 ? 'dead' : p < 25 ? 'low' : ''}" style="--c:${p > 50 ? '#54d8a4' : p > 25 ? '#ffcc66' : '#e0413f'}">${p > 0 ? p + (p < 25 ? ' !' : '') : '✕'}</div>`; }).join(''); }
    const hero = this.app.heroes[s.hero], bar = (id, name, v) => { const n = $('#' + id); n.children[0].textContent = name; n.querySelector('i').style.width = Math.min(100, v * 100) + '%'; n.classList.toggle('ready', v >= 1); }; bar('s1', hero.active.name, 1 - s.active.cooldown / hero.active.cooldown); bar('s2', hero.signature.name, s.signature > 0 ? s.signature / hero.signature.seconds : s.energy / 100); bar('s3', 'Blindage', s.pilot.hp / s.pilot.max);
    const b = $('#boss'); b.hidden = s.phase !== 'boss'; if (s.phase === 'boss') { b.querySelector('i').style.width = Math.max(0, s.boss.hp / s.boss.max * 100) + '%'; b.querySelector('small').textContent = s.boss.shield > 0 ? 'Brisez son bouclier' : s.boss.open ? 'À découvert, tirez !' : ''; }
  }

  show(html, mode = 'dim') { this.menu.hidden = false; this.menu.className = mode; this.menu.innerHTML = `<div class="panel">${html}</div>`; this.menu.scrollTop = 0; }
  hide() { this.menu.hidden = true; this.menu.innerHTML = ''; }
  on(sel, fn) { this.menu.querySelectorAll(sel).forEach(b => { b.onclick = () => fn(b); }); }

  title() {
    const { app } = this, o = app.options, pick = (name, list, value) => `<div class="pick" data-set="${name}">${list.map(([v, a, b]) => `<button data-v="${v}" aria-pressed="${String(v) === String(value)}"><b>${a}</b>${b ? `<small>${b}</small>` : ''}</button>`).join('')}</div>`;
    this.show(`<h1>Dead<br>Siege</h1><p class="lead">Dix jours pour charger une arme orbitale. La horde veut éteindre la lumière.</p>
    <h3>Pilote</h3>${pick('hero', [['Ashley', 'Ashley', 'Cadence et sang-froid'], ['Raven', 'Raven', 'Encaisser, traverser']], o.hero)}
    <h3>Arme</h3>${pick('weapon', Object.entries(WEAPONS).map(([k, v]) => [k, ...v]), o.weapon)}
    <h3>Tenue</h3>${pick('outfit', Object.keys(OUTFITS).map(k => [k, k]), o.outfit)}
    <h3>Crise</h3>${pick('crisis', Object.entries(CRISES).map(([k, v]) => [k, ...v]), o.crisis)}
    <div class="row" style="margin-top:26px"><button class="go">Commencer le siège</button><button class="ghost" data-options>Options</button></div>`, 'left');
    this.on('.pick button', b => { app.choose(b.parentElement.dataset.set, b.dataset.v); b.parentElement.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); });
    this.on('.go', () => app.begin()); this.on('[data-options]', () => this.options(() => this.title()));
  }
  options(back) {
    const o = this.app.options, sel = (k, list) => `<select data-k="${k}">${list.map(([v, t]) => `<option value="${v}" ${String(o[k]) === String(v) ? 'selected' : ''}>${t}</option>`).join('')}</select>`, rng = k => `<input type="range" min="0" max="100" value="${o[k] * 100}" data-r="${k}">`;
    this.show(`<h2>Options</h2><div class="opts" style="margin:18px 0 26px"><label>Qualité d’image (recharge la page) ${sel('quality', [['auto', 'Automatique'], [0, 'Légère'], [1, 'Haute'], [2, 'Ultra']])}</label><label>Mouvements ${sel('motion', [[1, 'Normaux'], [0.35, 'Réduits'], [0, 'Désactivés']])}</label><label>Gore <input type="checkbox" data-c="gore" ${o.gore ? 'checked' : ''}></label><label>Flashs réduits <input type="checkbox" data-c="calm" ${o.calm ? 'checked' : ''}></label><label>Pluie et brume réduites <input type="checkbox" data-c="clear" ${o.clear ? 'checked' : ''}></label><label>Volume général ${rng('master')}</label><label>Musique ${rng('music')}</label><label>Effets sonores ${rng('sfx')}</label></div><button class="go">Retour</button>`);
    this.menu.querySelectorAll('select').forEach(n => { n.onchange = () => { this.app.option(n.dataset.k, n.value === 'auto' ? 'auto' : Number(n.value)); if (n.dataset.k === 'quality') location.reload(); }; }); this.menu.querySelectorAll('[data-c]').forEach(n => { n.onchange = () => this.app.option(n.dataset.c, n.checked); }); this.menu.querySelectorAll('[data-r]').forEach(n => { n.oninput = () => this.app.option(n.dataset.r, n.value / 100); }); this.on('.go', back);
  }
  pause() { this.show(`<h2>Pause</h2><p>Q/D ou flèches : se déplacer. Souris : viser et tirer. R : recharger. E : compétence. X : signature.</p><div class="row"><button class="go">Reprendre</button><button class="ghost" data-o>Options</button><button class="ghost" data-q>Abandonner</button></div>`); this.on('.go', () => this.app.pause(false)); this.on('[data-o]', () => this.options(() => this.pause())); this.on('[data-q]', () => this.app.home()); }

  shop() {
    const s = this.app.game, first = s.phase === 'construction', f = s.forecast(), miss = Math.ceil(100 - f), ready = s.charge >= 100;
    const line = ready ? 'Charge : 100 %. <b>Judgment est prêt.</b>' : `Charge : ${Math.floor(s.charge)} %. À ce rythme : <b>${Math.floor(f)} %</b> au jour 10. ${miss > 0 ? `Il manque ${miss} %.` : 'C’est suffisant, si le réseau tient.'}`;
    const free = s.freeSlots().length, mod = (k, n, t) => { const p = s.modulePrice(k); return `<button class="item" data-mod="${k}" ${p === null || s.credits < p ? 'disabled' : ''}><b>${n}</b><small>${t} · rang ${s.modules[k]}/${data.modules[k].max}</small><span class="price">${p === null ? 'Maximum' : fr(p)}</span></button>`; };
    this.show(`<h2>${first ? 'Préparez le réseau' : `Jour ${s.day} tenu`}</h2><p class="lead">${line}</p>${first ? '' : `<p>${s.report.kills} éliminations, ${fr(s.report.income)} crédits gagnés, +${s.report.gained.toFixed(1).replace('.', ',')} % de charge.</p>`}
    ${first ? '' : `<h3>Une carte gratuite</h3><div class="cards">${s.offers.map(c => `<button class="item card ${s.taken === c.id ? 'got' : ''}" style="--r:${RAR[c.rarity]}" data-card="${c.id}" ${s.cardTaken ? 'disabled' : ''}><b>${c.name}</b><small>${c.text}</small><em>${c.rarity} · rang ${Math.min(c.ranks, s.rank(c.id) + (s.cardTaken ? 0 : 1))}/${c.ranks}</em></button>`).join('')}</div>${s.cardTaken ? '' : `<button class="ghost" style="margin-top:10px" data-reroll ${s.credits < s.rerollPrice ? 'disabled' : ''}>Renouveler (${s.rerollPrice} crédits)</button>`}`}
    <h3>Atelier — ${fr(s.credits)} crédits</h3><div class="shop"><button class="item" data-repair ${s.repairCost && s.credits >= 1 ? '' : 'disabled'}><b>Réparer le réseau</b><small>2 crédits par point, sans résurrection</small><span class="price">${s.repairCost ? fr(s.repairCost) : 'Intact'}</span></button>${mod('power', 'Puissance', '+12 % de dégâts')}${mod('cooling', 'Refroidissement', '+15 %')}</div>
    <h3>Générateurs — ${free} emplacement${free > 1 ? 's' : ''} libre${free > 1 ? 's' : ''}</h3><div class="shop">${Object.entries(data.generators).map(([id, g]) => `<button class="item" data-gen="${id}" ${free && s.credits >= g.price ? '' : 'disabled'}><b>${g.name}</b><small>${GENS[id]} · +${String(g.charge).replace('.', ',')} %/jour · ${g.hp} PV</small><span class="price">${fr(g.price)}</span></button>`).join('')}</div>
    <div class="row" style="margin-top:26px">${ready ? '<button class="go" data-judge>Tirer Judgment</button>' : ''}${s.day < 10 || first ? `<button class="${ready ? 'ghost' : 'go'}" data-next>${first ? 'Lancer le jour 1' : `Jour ${s.day + 1} · ${WEATHER[s.nextWeather]}`}</button>` : ''}</div>`);
    const act = (ok) => { this.app.sound.play(ok ? 'buy' : 'no'); const y = this.menu.scrollTop; this.shop(); this.menu.scrollTop = y; };
    this.on('[data-card]', b => { s.taken = b.dataset.card; act(s.takeCard(b.dataset.card)); }); this.on('[data-reroll]', () => act(s.reroll())); this.on('[data-repair]', () => act(s.repair())); this.on('[data-mod]', b => act(s.buyModule(b.dataset.mod))); this.on('[data-gen]', b => act(s.build(b.dataset.gen))); this.on('[data-next]', () => { s.taken = null; this.app.next(); }); this.on('[data-judge]', () => this.app.judge());
  }
  result() {
    const s = this.app.game, w = s.phase === 'victory', t = s.stats; this.show(`<h2>${w ? 'La ville respire' : 'Le siège a cédé'}</h2><p class="lead">${w ? 'Executioner est tombé. Le réseau tient encore.' : LOST[s.reason]}</p><div class="stats"><div><b>${s.day}</b><span>jours tenus</span></div><div><b>${t.kills}</b><span>éliminations</span></div><div><b>${t.shots ? Math.round(t.hits / t.shots * 100) : 0} %</b><span>précision</span></div><div><b>${t.heads}</b><span>tirs à la tête</span></div></div><div class="row"><button class="go" data-a>Rejouer</button><button class="ghost" data-h>Changer de pilote</button></div>`, w ? 'left' : 'dim'); this.on('[data-a]', () => this.app.begin()); this.on('[data-h]', () => this.app.home());
  }
}
