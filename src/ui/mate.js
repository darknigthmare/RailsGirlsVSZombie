// Encart de la partie à deux : l'autre pilote, son état, la liaison et dix phrases toutes faites. Aucun texte libre ne circule entre les pages.
import { h, $ } from './dom.js';
import { t } from './text.js';
import { PHRASES } from '../net/frames.js';

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'];
export class Overlay {
  // say(n) : envoie une phrase. Absent quand les deux joueuses sont côte à côte.
  constructor({ say = null } = {}) {
    this.say = say; this.last = {}; const n = this.root = document.createElement('div'); n.id = 'mate'; n.innerHTML = h`<div class="mate-who"><b></b><span class="bar"><i></i></span><small></small></div><p role="status" hidden></p>${say && h`<button class="ghost small mate-open" data-open aria-expanded="false">${t('coop.talk')}</button><div class="mate-say" hidden>${Array.from({ length: PHRASES }, (_, i) => h`<button class="ghost small" data-say="${i}"><kbd>${KEYS[i]}</kbd> ${t('coop.say.' + i)}</button>`)}</div>`}`.raw; document.body.append(n);
    n.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.say !== undefined) { say(Number(b.dataset.say)); this.open(false); } else this.open($('.mate-say', n).hidden); b.blur(); });
    this.key = e => { if (!say || e.repeat || e.ctrlKey || e.metaKey || e.altKey || /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)) return; const i = /^Digit(\d)$/.exec(e.code)?.[1]; if (i !== undefined) say((Number(i) + 9) % 10); }; addEventListener('keydown', this.key);
  }
  open(on) { $('.mate-say', this.root).hidden = !on; $('.mate-open', this.root).setAttribute('aria-expanded', String(on)); }
  set(k, v, run) { if (this.last[k] !== v) { this.last[k] = v; run(v); } }
  // w : l'autre tourelle. note : ligne d'état, ou vide.
  update(w, { link = '', note = '', visible = true } = {}) {
    const [who, line] = this.root.children; this.set('on', visible && !!w, v => { this.root.hidden = !v; }); if (!w) return; this.set('name', w.hero, v => { who.children[0].textContent = v; }); this.set('hp', Math.round(w.hp / w.max * 100), v => { who.children[1].firstChild.style.width = v + '%'; }); this.set('link', link, v => { who.children[2].textContent = v; });
    const text = note || (w.down > 0 ? t('coop.down', { n: Math.ceil(w.down) }) : ''); this.set('note', text, v => { line.textContent = v; line.hidden = !v; }); this.set('down', w.down > 0, v => this.root.classList.toggle('down', v));
  }
  close() { removeEventListener('keydown', this.key); this.root.remove(); }
}
