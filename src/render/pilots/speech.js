// Parole : quinze visèmes, une forme de bouche par famille de sons. Avec un texte, la bouche suit ses syllabes ; sans texte, elle suit une phrase tirée au sort.
// Forme : [ouverture, largeur, moue, dents, langue], ajoutée à l'expression du moment.
export const VISEMES = {
  repos: [0, 0, 0, 0, 0], PP: [0, -0.1, 0.35, 0, 0], FF: [0.12, 0.05, 0.1, 1, 0], TH: [0.22, 0.05, 0, 1, 1], DD: [0.26, 0.1, 0, 1, 0.6], KK: [0.3, 0.05, 0, 0.5, 0], CH: [0.2, -0.45, 0.8, 1, 0], SS: [0.1, 0.35, 0, 1, 0],
  NN: [0.2, 0.1, 0, 0.6, 0.8], RR: [0.3, -0.15, 0.2, 0.4, 0.3], AA: [0.8, 0.1, 0, 0.6, 0.7], EE: [0.48, 0.35, 0, 0.8, 0.5], II: [0.26, 0.6, 0, 1, 0.2], OO: [0.55, -0.5, 0.6, 0, 0.2], UU: [0.24, -0.75, 1, 0, 0]
};
const LETTERS = { b: 'PP', p: 'PP', m: 'PP', f: 'FF', v: 'FF', d: 'DD', t: 'DD', c: 'KK', k: 'KK', g: 'KK', q: 'KK', x: 'KK', j: 'CH', s: 'SS', z: 'SS', n: 'NN', l: 'NN', r: 'RR', a: 'AA', e: 'EE', i: 'II', y: 'II', o: 'OO', u: 'UU', w: 'UU' };
const PAIRS = { ch: 'CH', sh: 'CH', th: 'TH', ph: 'FF', ou: 'UU', oo: 'UU', au: 'OO', oi: 'AA', ai: 'EE', ei: 'EE', gn: 'NN', qu: 'KK' }, VOWEL = new Set(['AA', 'EE', 'II', 'OO', 'UU']);
// Suite de visèmes d'une phrase, chacun avec son poids : une voyelle dure plus qu'une consonne, la ponctuation ferme la bouche.
export function visemesOf(text) {
  const s = String(text).toLowerCase().replace(/œ/g, 'e').normalize('NFD').replace(/[\u0300-\u036f]/g, ''), out = []; const push = (n, w) => { const last = out.at(-1); if (last?.[0] === n) last[1] += w * 0.4; else out.push([n, w]); };
  for (let i = 0; i < s.length; i++) { const two = PAIRS[s.slice(i, i + 2)], n = two ?? LETTERS[s[i]]; if (two) i++; if (n) push(n, VOWEL.has(n) ? 1.3 : 0.7); else if (/[.,;:!?…]/.test(s[i])) push('repos', 2.2); else if (s[i] === ' ') { const last = out.at(-1); if (last) last[1] += 0.15; } }
  return out;
}
const BABBLE = ['on tient la ligne ensemble', 'regarde derriere toi', 'je m en occupe maintenant', 'encore une nuit comme ca', 'tu as vu le ciel ce soir', 'personne ne passe par ici', 'il faut refaire le plein', 'bien joue tout le monde'];
export class Speech {
  constructor() { this.list = null; this.now = [0, 0, 0, 0, 0]; this.level = 0; }
  say(seconds, text) { const list = visemesOf(text || BABBLE[Math.floor(Math.random() * BABBLE.length)]), sum = list.reduce((a, b) => a + b[1], 0); if (!list.length || !(seconds > 0)) { this.list = null; return; } const pace = text ? seconds / sum : 0.075; let t = 0; this.list = list.map(([n, w]) => ({ n, a: t, b: t += w * pace })); this.length = t; this.t = 0; this.left = seconds; }
  // Mélange deux formes voisines : les lèvres anticipent le son suivant d'un vingtième de seconde.
  step(d) {
    let to = VISEMES.repos, on = 0; if (this.list) { this.t += d; this.left -= d; if (this.left <= 0) this.list = null; else { const t = (this.t + 0.05) % this.length, at = this.list.find(v => t < v.b) ?? this.list.at(-1); to = VISEMES[at.n]; on = 1; } }
    const k = 1 - Math.exp(-d * 24); this.level += (on - this.level) * Math.min(1, d * 12); for (let i = 0; i < 5; i++) this.now[i] += (to[i] - this.now[i]) * k; return this.level > 0.01 ? this.now : null;
  }
}
