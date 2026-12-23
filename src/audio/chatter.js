// Quand une héroïne parle en combat. Une réplique suit le bruit qui l'a provoquée, attend la fin des alertes, et laisse toujours du silence derrière elle.
// situation : [chance, repos propre en secondes, retard, durée de validité]
const RULE = { day: [1, 5, 1.2, 6], boss: [1, 20, 1.6, 6], signature: [1, 4, 0.25, 2.5], skill: [0.5, 22, 0.25, 1.5], overheat: [0.6, 24, 0.5, 2], alert: [1, 16, 0.9, 3], hurt: [0.55, 14, 0.4, 1.5], reload: [0.22, 34, 0.3, 1.2], combo: [1, 25, 0.3, 2.5], kill: [0.05, 26, 0.2, 1], combat: [1, 38, 0, 3], victory: [1, 5, 1.2, 4], defeat: [1, 5, 0.6, 3] };
const RANK = ['combat', 'kill', 'reload', 'skill', 'overheat', 'combo', 'hurt', 'day', 'boss', 'signature', 'alert', 'defeat', 'victory'];
const FROM = { day: 'day', boss: 'boss', signature: 'signature', skill: 'skill', overheat: 'overheat', critical: 'alert', genDown: 'alert', pilotHit: 'hurt', reload: 'reload', death: 'kill', victory: 'victory', defeat: 'defeat' };
// Son bref sans parole, tout de suite : effort et choc.
const CRY = { dash: ['effort', 2.5], defend: ['effort', 1.5], pilotHit: ['hurt', 1.6] };
// Silence après une réplique : sept secondes, ou une et demie si la suite est urgente (alerte, boss, signature, début et fin).
const PAUSE = 7, BREATH = 1.5, STEPS = [25, 50, 100, 200];

export class Chatter {
  constructor(random = Math.random) { this.random = random; this.reset(); }
  reset() { this.wait = null; this.last = new Map(); this.free = -99; this.combo = 0; this.idle = null; }
  ask(situation, t) {
    const [chance, rest, delay, life] = RULE[situation], due = t + delay; if (t < (this.last.get(situation) ?? -99) + rest || this.random() >= chance) return false; const rank = RANK.indexOf(situation), urgent = rank >= RANK.indexOf('day');
    if (!urgent && t < this.free) return false; if (this.wait && this.wait.rank >= rank && t < this.wait.until) return false; this.wait = { situation, rank, due, until: due + life }; return true;
  }
  // Un événement de la partie : rend le cri à jouer, ou null.
  hear(e, t) { const s = FROM[e.type]; if (s && !(e.type === 'death' && (e.silent || e.foe?.boss))) this.ask(s, t); const c = CRY[e.type]; if (!c || t < (this.last.get('cry') ?? -99) + c[1]) return null; this.last.set('cry', t); return c[0]; }
  // À chaque image : paliers de combo et mots pour tenir quand rien ne se passe.
  watch(combo, fighting, t) { const n = STEPS.filter(s => combo >= s).length; if (n > this.combo) this.ask('combo', t); this.combo = n; if (!fighting) { this.idle = null; return; } this.idle ??= t + 14 + this.random() * 14; if (t > this.idle) { this.idle = t + 40 + this.random() * 25; this.ask('combat', t); } }
  // La situation à dire maintenant, ou null. L'appelant confirme avec spoke() si la phrase est partie.
  next(t, alertUntil) { const w = this.wait; if (!w || t < w.due || t < alertUntil || t < this.free - PAUSE + BREATH) { if (w && t > w.until) this.wait = null; return null; } if (t > w.until) { this.wait = null; return null; } return w.situation; }
  spoke(t, seconds) { const s = this.wait?.situation; this.wait = null; if (s) this.last.set(s, t); this.free = t + seconds + PAUSE; }
}
