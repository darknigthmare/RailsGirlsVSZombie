// À plusieurs, un boss donne plus à faire, pas plus à encaisser (page 07) : une cible de plus par équipière, pendant que le combat continue.
// Un appendice sort près d'un générateur et l'annonce longtemps à l'avance ; abattu à temps, il ne frappe pas. Seule en jeu, rien ne change : aucun tirage, aucun objet.
import { alive, annexe, annexes, dismiss, pick, place, segment, strike, strikeGen, world, local, wound } from './kit.js';

export const DUTY = { first: 8, every: 17, warn: 10, hp: 600, harm: 30, hurt: 24, prize: 0.008 };
// Le temps passé sur l'appendice n'est pas perdu : l'abattre blesse le boss d'autant. Sans cela, le chronomètre du boss punissait l'équipe qui jouait bien (B017).
const repay = (s, b) => { if (s.boss !== b || b.hp <= 0) return; if (b.def?.limits) wound(s, b, DUTY.prize); else s.hurt(b, DUTY.prize * 0.75 * b.max, { zone: 'torso', source: 'mecanique', p: { x: b.x, y: (b.y ?? 0) + b.h * 0.6, z: b.z }, d: { x: 0, y: 0, z: -1 } }); };
// config.duties : posé au départ de toute partie neuve. Une partie commencée avant cette règle ne le porte pas et se finit sans appendices, donc sa sauvegarde reste jouable.
export const RULE = 2;
export const duties = s => (s.config.mode === 'MODE011' && s.config.duties === RULE ? Math.max(0, Math.min(3, (Number(s.config.crew) || 1) - 1)) : 0);
// Maître des appendices : le boss, sous un autre numéro, pour que ses propres règles ne les comptent ni ne les effacent.
const master = b => (b.errands ??= { wait: DUTY.first, told: false, owner: Object.create(b, { uid: { value: `${b.uid}-duo` }, k: { value: 1 } }) });
function rise(s, b, d, g, i) {
  const at = g ? (() => { const l = local(s, g.x, g.z); return world(s, l.u, l.d + 2.6); })() : place(s, b, i % 2 ? -0.6 : 0.6, 9), f = annexe(s, d.owner, 'appendice', at, { hp: DUTY.hp, max: DUTY.hp, duty: true, goal: g?.uid ?? null, onDeath: () => repay(s, b) });
  const o = { seconds: DUTY.warn, cancel: () => f.hp <= 0, run: () => { s.foes = s.foes.filter(x => x !== f); f.gone = true; s.emit('death', { foe: f, silent: true, dir: { x: 0, y: 0, z: -1 } }); } };
  if (g) strikeGen(s, d.owner, g, { harm: DUTY.harm, ...o }); else strike(s, d.owner, { kind: 'mark', ...segment(s, s.pilot.u, 3), hurt: DUTY.hurt, ...o });
  if (!d.told) { d.told = true; s.emit('notice', { text: 'Un bras sort de terre', sub: 'Que l’une l’abatte pendant que l’autre tient le boss.', x: at.x, z: at.z }); }
}
export function stepDuties(s, b, dt) {
  const n = duties(s); if (!n) return; const d = master(b); if ((d.wait -= dt) > 0) return; d.wait = DUTY.every; const free = alive(s).filter(g => !annexes(s, d.owner).some(f => f.goal === g.uid));
  for (let i = 0; i < n; i++) { const g = free.length ? pick(s, free) : null; if (g) free.splice(free.indexOf(g), 1); rise(s, b, d, g, i); }
}
export function endDuties(s, b) { if (b.errands) { const { owner } = b.errands; s.telegraphs = s.telegraphs.filter(t => t.owner !== owner.uid); dismiss(s, owner); } }
