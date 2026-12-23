// Les dix fusions : deux ou trois cartes au rang maximal. Elles s'ajoutent, elles ne remplacent rien. Jetons dans s.fusions.
import { bible } from '../core.js';
import { K, burst, every, freeze, frozen, gap, targetable } from './tools.js';
import { addDrone } from '../drones.js';
const EFFECTS = {
  F01: { on: { step: (s, { dt }) => {
    if (!every(s, 'F01', 1, dt)) return; const fire = targetable(s).filter(f => f.burn);
    for (const f of fire) { const near = fire.filter(o => gap(o, f) < 3.5); if (near.length < 3 || s.time < (K(s).column ?? 0)) continue; K(s).column = s.time + 4; s.zone({ kind: 'column', x: f.x, z: f.z, r: 2.4, life: 3.5, dps: 80, element: 'Feu', source: 'card' }); break; }
  } } },
  F02: { on: { kill: (s, c) => { if (frozen(s, c.foe)) burst(s, c.foe, 3, 110, { element: 'Feu', kind: 'thermal' }); } } },
  F03: { on: { arcEnd: (s, c) => freeze(s, c.foe, 1) } },
  F04: {}, F05: {}, F07: {}, F08: {}, F09: {}, // Portées par U068, U078, U043, U175 et U125.
  F06: { taken: s => { addDrone(s, 'gun'); addDrone(s, 'repair', { power: 2 }); } },
  // Une seule jauge : tout la remplit, n'importe laquelle des trois la vide.
  F10: { taken: s => { s.duoUsed = false; }, on: { signature: s => empty(s), step: (s, { dt, input }) => {
    const k = K(s), standing = s.gens.filter(g => g.hp > 0 && !g.off).length; if (s.duoUsed) { s.duoUsed = false; empty(s); }
    if (s.super && !k.fired) empty(s); k.fired = !!s.super; if (!s.rules.superCharge) k.trickle = standing * 0.12 * dt; const level = Math.min(100, Math.max(s.energy, s.duo, s.superCharge) + (k.trickle ?? 0)); s.energy = s.duo = s.superCharge = level;
    if (input.super && level >= 100 && !s.super && !s.rules.superCharge) s.fireSuper();
  } } }
};
const empty = s => { if (!K(s).free) s.energy = s.duo = s.superCharge = 0; };
export const FUSIONS = Object.fromEntries(Object.values(bible.fusions).map(f => [f.id, { ...f, ...EFFECTS[f.id] }]));
export const fusionReady = (s, f) => !s.fusions?.includes(f.id) && f.needs.every(id => s.rank(id) >= bible.cards[id].ranks);
export function takeFusion(s, id) { s.fusions = [...(s.fusions ?? []), id]; s.fx.set('fusions', s.fusions.map(i => FUSIONS[i])); FUSIONS[id].taken?.(s); s.emit('fusion', { id }); }
// Progression affichée sous une carte : quelles fusions elle nourrit.
export const fusionsWith = (s, id) => Object.values(FUSIONS).filter(f => f.needs.includes(id) && !s.fusions?.includes(f.id)).map(f => ({ id: f.id, name: f.name, text: f.text, needs: f.needs.map(n => ({ id: n, name: bible.cards[n].name, rank: s.rank(n), ranks: bible.cards[n].ranks })), ready: fusionReady(s, f), next: f.needs.every(n => s.rank(n) + (n === id ? 1 : 0) >= bible.cards[n].ranks) }));
