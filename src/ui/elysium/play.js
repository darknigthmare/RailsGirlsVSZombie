// Lecteur de scènes : événements, discussions, conversations à deux. Il lit le format de src/data/elysium/format.js.
import { el, button, focusables } from './dom.js';
import { lang } from '../text.js';
import { CAST, residentById, RESIDENTS, shown, offered } from '../../data/elysium/index.js';

const CALM = { Raven: 'Neutre', Akira: 'Assurance', Victoria: 'Neutre', Jillian: 'Concentration', Nyx: 'Malice', Morgan: 'Assurance', Scarlet: 'Dédain', Mei: 'Neutre', Freya: 'Calme', Iris: 'Doute', Bianca: 'Assurance', Yuki: 'Calme', Roxanne: 'Malice', Aurora: 'Neutre' };
const QUIT = Symbol('quitter'), known = n => !!CAST[n] || RESIDENTS.some(r => r.name === n);
// L'expression se lit dans la réplique : ponctuation et quelques mots suffisent, le reste vient du caractère de chacune. Les deux langues donnent le même visage.
const TONES = {
  fear: /peur|\b(?:afraid|scared|frightened|terrified)\b/, sad: /pardon|désolé|mort|perdu|je n’ai pas pu|\b(?:sorry|dead|died|death|lost)\b|i couldn't/, lost: /je ne sais pas|\bi don't know\b/,
  laugh: /ha !|haha|ahah|je ris|\bha!/, warm: /merci|tendre|content|reste|\b(?:thank|thanks|tender|glad|happy|stay)\b/, sly: /idiot|évidemment|bien sûr|\b(?:obviously|of course|naturally)\b/
};
export function faceOf(name, text, tender) {
  const t = text.toLowerCase(), is = k => TONES[k].test(t);
  if (is('fear')) return 'Doute'; if (is('sad')) return 'Tristesse'; if (/^…|^\.\.\./.test(text) || is('lost')) return tender ? 'Gêne' : 'Doute';
  if (is('laugh')) return 'Rire'; if (/[A-ZÉÈÀ]{4,}/.test(text)) return 'Surprise'; if (is('warm')) return 'Tendresse'; if (is('sly')) return 'Malice';
  if (text.includes('!')) return 'Joie'; if (text.includes('?')) return 'Doute'; return tender ? 'Tendresse' : CALM[name] ?? 'Sourire';
}
// Trois personnes au plus à l'image : l'héroïne d'abord, puis les plus bavardes.
export function castOf(steps, first) {
  const n = new Map(), go = l => { for (const s of l) { if (s.who && known(s.who)) n.set(s.who, (n.get(s.who) ?? 0) + 1); for (const o of s.options ?? []) go(o.steps); if (s.steps) go(s.steps); } }; go(steps);
  const rest = [...n.keys()].filter(k => !first.includes(k)).sort((a, b) => n.get(b) - n.get(a)); return [...first, ...rest].slice(0, 3);
}
export class Play {
  constructor(hub) { this.hub = hub; }
  // steps : étapes du scénario. Renvoie { choices } ou null si la scène a été quittée.
  async run({ title, sub, steps, first, where, set, flat, route = 'ami', memories = {}, tender }) {
    const { hub } = this, cast = castOf(steps, first), choices = [], adult = hub.app.options?.adult === true; this.over = false; this.stop = false; this.log = []; this.tender = tender; this.root = el('div.elayer'); this.talk = el('div.etalk', { role: 'dialog', 'aria-label': title });
    const quit = button('Quitter', () => this.leave(), { cls: 'slim', icon: 'x', aria: 'Quitter', title: 'Rien n’est dépensé, la scène reste à vivre' }), old = button('Relire', () => this.review(), { cls: 'slim', icon: 'book', aria: 'Relire' }), fast = button('Accélérer', () => { this.quick = !this.quick; fast.classList.toggle('on', this.quick); this.skip?.(); }, { cls: 'slim', icon: 'play', aria: 'Accélérer' });
    this.root.append(el('div.etitle', {}, el('div', {}, el('h2', {}, title), sub && el('p.dimt', {}, sub), lang() === 'en' && el('p.dimt', {}, 'Scène en français')), old, fast, quit), this.talk); this.quick = false;
    await hub.veil(true); hub.layer(this.root, this);
    try {
      if (flat) await hub.depot.visit('flat', flat.name, flat, JSON.stringify(flat)); else if (set) await hub.depot.visit('set', set); else hub.depot.leave(); await hub.depot.stage(cast, set || flat ? null : where); hub.sound(set ? null : where); await hub.veil(false);
      await this.go(steps, { route, memories, choices, adult });
    } catch (e) { if (e !== QUIT) throw e; this.over = true; }
    await hub.veil(true); hub.depot.unstage(); hub.depot.leave(); hub.layer(null); hub.veil(false); return this.over ? null : { choices };
  }
  async go(steps, c) {
    for (const s of steps) {
      if (this.stop) return; if (!shown(s, c.adult)) continue;
      if (s.when) { const m = c.memories[s.when.event]; if (!m || (m === s.when.key) === s.when.not) continue; }
      if (s.route) { if (s.route === c.route) await this.go(s.steps, c); } else if (s.options) { const o = await this.ask({ ...s, options: offered(s, c.adult) }); c.choices.push(o.key); await this.line('Vous', o.label); await this.go(o.steps, c); if (o.stop) this.stop = true; } else await this.line(s.who, s.text);
    }
  }
  line(who, text) {
    if (this.over) throw QUIT; const { hub } = this, tint = CAST[who]?.home.accent, box = el(`div.ebox${who ? '' : '.story'}`, { tabindex: 0, css: tint ? `--c:${tint}` : who === 'Vous' ? '--c:var(--mi)' : '' }), say = el('p.say'), more = el('i.more', { hidden: true }); this.log.push([who, text]);
    if (who) box.append(el('div.who', {}, who)); box.append(say, more); this.talk.replaceChildren(box); box.focus({ preventScroll: true }); if (who) hub.depot.say(who, faceOf(who, text, this.tender), this.tender); if (CAST[who]) hub.voice(who, text);
    return new Promise((ok, no) => {
      let i = 0, t; const chars = [...text], calm = (hub.app.options?.motion ?? 1) < 0.5 || hub.instant, finish = () => { clearInterval(t); t = null; say.textContent = text; more.hidden = false; if (this.quick) setTimeout(next, 260); }, next = () => { if (this.press !== press) return; this.press = null; ok(); };
      const press = this.press = () => { if (this.over) { clearInterval(t); this.press = null; no(QUIT); } else if (t) finish(); else next(); }; this.skip = press; box.addEventListener('click', press);
      if (calm || this.quick) finish(); else t = setInterval(() => { i += 2; if (i >= chars.length) finish(); else say.textContent = chars.slice(0, i).join(''); }, 24);
    });
  }
  ask(s) {
    if (this.over) throw QUIT; return new Promise((ok, no) => {
      this.quick = false; this.press = () => { if (this.over) { this.press = null; no(QUIT); } }; const list = s.options.map(o => button(o.label, () => { this.press = null; this.hub.play('ui'); ok(o); }, { note: o.hurt ? 'Cela la blessera' : o.stop ? 'Dire non. Rien n’est perdu.' : null })); this.talk.replaceChildren(el('div.easks', {}, s.ask && el('p', {}, s.ask), list)); list[0].focus({ preventScroll: true });
    });
  }
  review() { const old = this.talk.querySelector('.elog'); if (old) { old.remove(); return; } this.talk.prepend(el('div.elog', { tabindex: 0 }, this.log.slice(0, -1).map(([w, t]) => el('p', {}, w && el('b', {}, w + ' — '), t)))); const l = this.talk.querySelector('.elog'); l.scrollTop = l.scrollHeight; }
  leave() { this.over = true; const p = this.press; p?.(); }
  // Touche ou bouton de manette : A avance, B quitte.
  key(k) { if (k === 'back') { this.leave(); return true; } if (k === 'ok') { const a = document.activeElement; if (a?.matches('button') && this.root.contains(a)) a.click(); else this.skip?.(); return true; } return false; }
  first() { return focusables(this.talk)[0]; }
}
export { residentById };
