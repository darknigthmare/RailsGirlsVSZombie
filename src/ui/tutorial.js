// Le jour 1 enseigne tout, en contexte et sans pause. Chaque aide ne paraît qu'une fois et s'efface dès que l'action est faite.
import { t } from './text.js';
const STEPS = [
  { id: 'aim', when: s => s.foes.length > 0, done: s => s.stats.hits >= 3 },
  { id: 'reload', when: s => s.gun.ammo <= s.magazine * 0.15 || s.gun.reload > 0, done: (s, e) => e?.type === 'reloaded' },
  { id: 'perfect', when: s => s.gun.reload > 0, done: (s, e) => e?.type === 'reloaded' },
  { id: 'move', when: s => s.foes.some(f => Math.abs(f.x - s.pilot.x) > 8 && f.z > -26), done: (s, e, m) => Math.abs(s.pilot.travelled - m.travelled) > 3 },
  { id: 'heat', when: s => s.gun.heat > 78, done: s => s.gun.heat < 45 },
  { id: 'defend', when: s => s.invaders.length > 0, done: s => !s.invaders.length },
  { id: 'skill', when: s => s.day > 1 && s.active.cooldown <= 0 && s.foes.length > 5, done: s => s.active.cooldown > 0 },
  { id: 'signature', when: s => s.energy >= 100, done: s => s.energy < 100 },
  { id: 'climb', when: s => s.map.links?.some(l => l.track === s.pilot.track && Math.abs(l.u - s.pilot.u) < 2), done: (s, e) => e?.type === 'switch' },
  { id: 'chest', when: s => s.props.some(p => p.kind === 'chest'), done: s => !s.props.some(p => p.kind === 'chest') }
];
// repair et build se donnent à la boutique : voir lesson() dans screens/evening.js.
export const LESSONS = [...STEPS.map(s => s.id), 'repair', 'build'];
export class Tutorial {
  constructor(app, hud) { this.app = app; this.hud = hud; this.now = null; }
  get learned() { return this.app.options.learned; }
  event(e) { if (this.now?.step.done(this.app.game, e, this.now.memo)) this.finish(); }
  finish() { this.learned[this.now.step.id] = 1; this.app.save(); this.now = null; this.show(''); }
  show(text) { const n = this.hud.el['h-hint']; n.textContent = text; n.classList.toggle('on', !!text); n.classList.toggle('wait', !!text); this.hud.lowT = 0; }
  frame(s, dt) {
    if (!this.app.options.hints || (s.mission?.kind === 'hush' && s.phase === 'combat') /* approche discrète : ne pas conseiller de tirer */ || !['combat', 'boss'].includes(s.phase)) { if (this.now) { this.now = null; this.show(''); } return; }
    if (this.now) { this.now.left -= dt; if (this.now.step.done(s, null, this.now.memo)) this.finish(); else if (this.now.left <= 0) { this.now = null; this.show(''); this.wait = 6; } return; }
    if ((this.wait = (this.wait ?? 0) - dt) > 0) return; const step = STEPS.find(o => !this.learned[o.id] && o.when(s)); if (!step) return;
    const c = this.app.controls; this.now = { step, left: 9, memo: { travelled: s.pilot.travelled } }; this.show(t('hint.' + step.id + ((c.device === 'touch' || document.body.classList.contains('touching')) && step.id !== 'heat' ? '.touch' : ''), { left: c.key('left'), right: c.key('right'), reload: c.key('reload'), defend: c.key('defend'), skill: c.key('skill'), signature: c.key('signature'), up: c.key('up'), down: c.key('down') }));
  }
}
