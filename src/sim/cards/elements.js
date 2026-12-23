// U051–U075 — Éléments. sources(s) dit quels éléments l'équipement sait déjà produire : une carte qui en dépend ne sort pas sans eux.
import { ELEMENTS } from '../core.js';
import { weaponStats } from '../weapons.js';
import { K, arc, burst, chill, every, freeze, frozen, gap, ignite, isMain, nearest, proc, roll, seen, shove, strike, targetable } from './tools.js';
const FROM_CARD = { U051: 'Feu', U054: 'Glace', U057: 'Électricité', U059: 'Électricité', U060: 'Corrosion', U061: 'Corrosion', U062: 'Corrosion', U064: 'Plasma', U066: 'Gravité', U068: 'Gravité', U069: 'Sonique' };
const FROM_HERO = { Akira: 'Électricité', Nyx: 'Corrosion', Morgan: 'Feu', Sasha: 'Électricité', Luna: 'Sonique', Roxanne: 'Sonique', Freya: 'Glace', Scarlet: 'Corrosion', Aurora: 'Plasma' };
const FROM_PLATFORM = { T007: 'Feu', T008: 'Électricité', T009: 'Glace' };
export function sources(s) {
  const all = [s.base.element, s.stowed?.base.element, FROM_HERO[s.hero], FROM_PLATFORM[s.platform], ...(s.secondaries ?? []).map(o => weaponStats(o.weapon).element), ...Object.entries(FROM_CARD).filter(([id]) => s.rank(id)).map(([, e]) => e)];
  if (s.rank('U075')) all.push(...ELEMENTS); return new Set(all.filter(Boolean));
}
const has = (...list) => s => { const o = sources(s); return list.every(e => o.has(e)); };
export const BURN = 24, ARC = s => Math.max(30, s.base.damage * 0.6);
const onMain = (chance, run) => ({ hit: (s, c, r) => { if (isMain(c) && !K(s).busy && roll(s, chance * r)) proc(s, () => run(s, c, r)); } });
export default {
  U051: { gun: 1, on: onMain(0.12, (s, c) => ignite(s, c.foe, BURN, 3)) },
  // Un corps en feu embrase ses voisins une seule fois.
  U052: { needs: has('Feu'), on: { step: (s, { dt }, r) => {
    if (!every(s, 'U052', 0.5, dt)) return;
    for (const f of targetable(s)) if (f.burn && !f.burn.spread) { const near = targetable(s).filter(o => !o.burn && gap(o, f) < 3).sort((a, b) => gap(a, f) - gap(b, f)).slice(0, r); if (near.length) { f.burn.spread = true; for (const o of near) ignite(s, o, f.burn.dps, 3, { spread: true }); } }
  } } },
  U053: { needs: has('Feu'), stats: { burn: 0.4 } },
  U054: { gun: 1, on: onMain(0.12, (s, c) => chill(s, c.foe, 0.25, 1.5)) },
  U055: { needs: has('Glace'), on: { chill: (s, c) => count(s, c.foe), hit: (s, c) => { if (c.element === 'Glace') count(s, c.foe); } } },
  U056: { gun: 1, needs: has('Glace'), stats: { damage: (s, c, r) => (c?.foe && frozen(s, c.foe) ? 0.3 * r : 0) } },
  U057: { gun: 1, on: onMain(0.12, (s, c) => arc(s, c.foe, { damage: ARC(s) })) },
  U058: { needs: has('Électricité'), stats: { arcJumps: (s, c, r) => (s.reacting ? 0 : r) } },
  U059: { on: { step: (s, { dt }, r) => { if (!every(s, 'U059', 10, dt)) return; const f = targetable(s).reduce((a, o) => (!a || o.hp > a.hp ? o : a), null); if (!f) { K(s).U059 = 9.5; return; } s.emit('lightning', { x: f.x, z: f.z }); strike(s, f, 250 * r, { element: 'Électricité' }); } }, say: r => `Toutes les 10 s, foudre de ${250 * r} dégâts sur la cible la plus forte` },
  U060: { gun: 1, needs: s => seen(s, 'plate'), on: onMain(0.12, (s, c, r) => { const f = c.foe; s.element(f, 'Corrosion', { source: 'card' }); if (f.plate > 0) { f.plate = Math.max(0, f.plate - 60 * r); if (!f.plate) s.emit('plateBreak', { foe: f, p: c.p }); } }) },
  U061: { on: { kill: (s, c, r) => { if (s.zones.length < 24) s.zone({ kind: 'toxic', x: c.foe.x, z: c.foe.z, r: 1.6, life: 2, dps: 18 * r, element: 'Corrosion', source: 'card' }); } }, say: r => `Nuage de 2 s à la mort, ${18 * r} dégâts/s` },
  U062: { on: { step: (s, { dt }) => {
    const k = K(s), d = k.day; if (d.rain === undefined && (targetable(s).length >= 7 || s.phase === 'boss')) { d.rain = 6; s.emit('rain', { seconds: 6, element: 'Corrosion' }); }
    if (!(d.rain > 0)) return; d.rain -= dt; if (!every(s, 'U062', 0.5, dt)) return;
    for (const f of targetable(s)) { s.element(f, 'Corrosion', { source: 'card', area: true }); if (f.plate > 0) f.plate = Math.max(0, f.plate - 10); s.hurt(f, 9 * (f.boss && !f.open ? 0.4 : 1), { source: 'tick', element: 'Corrosion' }); }
  } } },
  // Dégâts nets : ni résistance ni plaque.
  U063: { needs: has('Plasma'), on: { hit: (s, c, r) => { if (c.element === 'Plasma' && c.foe.hp > 0) c.foe.plasma = { dps: 15 * r, left: 3 }; }, step: (s, { dt }) => { if (every(s, 'U063', 0.25, dt)) for (const f of targetable(s)) if (f.plasma?.left > 0) { f.plasma.left -= 0.25; s.hurt(f, f.plasma.dps * 0.25, { source: 'tick', element: 'Plasma' }); } } }, say: r => `Le plasma brûle 3 s, ${15 * r} dégâts/s, insensible aux résistances` },
  U064: { gun: 1, needs: s => s.sum('crit') > 0 || s.hero === 'Jillian', on: { hit: (s, c, r) => { const k = K(s); if (c.critical && isMain(c) && !k.busy && !(k.plasmaAt > s.time)) { k.plasmaAt = s.time + 0.3; proc(s, () => burst(s, c.foe, 2, Math.max(25, s.base.damage * 0.5) * r, { element: 'Plasma' })); } } }, say: r => `Explosion de 2 m sur critique, ${50 * r} % d’un tir` },
  U065: { needs: s => ['Électricité', 'Plasma'].some(e => sources(s).has(e)), on: { hit: (s, c, r) => { const f = c.foe; if (['Électricité', 'Plasma'].includes(c.element)) f.ion = s.time + 4; if (f.ion > s.time && f.shield > 0) f.shield -= c.value * 0.2 * r; } } },
  U066: { on: { kill: (s, c, r) => { for (const f of targetable(s)) { const l = gap(f, c.foe); if (f !== c.foe && l < 2 * r + f.r && l > 0.6) { shove(s, f, c.foe, -Math.min(l - 0.5, 1.2)); if (f.marks) f.marks.Gravité = 4; } } } } },
  U067: { gun: 1, stats: { damage: (s, c, r) => { if (!c?.foe) return 0; let n = 0; for (const f of s.foes) if (f !== c.foe && f.hp > 0 && gap(f, c.foe) < 2.5) n++; return Math.min(0.24, 0.04 * n) * r; } } },
  U068: { gun: 1, on: { step: (s, { dt }) => { K(s).well = (K(s).well ?? 0) + dt; }, hit: (s, c) => { const k = K(s); if (isMain(c) && k.well >= 20) { k.well = 0; s.zone({ kind: 'well', x: c.foe.x, z: c.foe.z, r: 3.5, life: 2, pull: 3.5, element: 'Gravité', source: 'card', onEnd: (g, o) => { if (g.fusions?.includes('F04')) burst(g, o, 4, 260, { element: 'Plasma', kind: 'blacksun' }); } }); } } } },
  U069: { needs: s => !s.rank('U050'), on: { reloaded: (s, c, r) => {
    const g = nearest(s.gens.filter(o => o.hp > 0), s.pilot), spots = g ? [s.pilot, g] : [s.pilot], done = new Set();
    for (const p of spots) { s.emit('burst', { x: p.x, z: p.z, r: 5, element: 'Sonique', kind: 'pulse' }); for (const f of s.inRadius(p.x, p.z, 5)) if (!done.has(f)) { done.add(f); shove(s, f, s.pilot, 1.5 * r); if (f.marks) f.marks.Sonique = 4; } }
  } }, say: r => `Chaque recharge repousse de ${fix(1.5 * r)} m, à 5 m de la plateforme et du générateur proche` },
  U070: { needs: s => seen(s, 'cast') && (sources(s).has('Sonique') || s.rank('U021') || s.gens.some(g => g.id === 'GEN08')), on: { interrupt: (s, c, r) => strike(s, c.foe, 100 * r, { element: 'Sonique' }) } },
  // Lues par elements.js : SYN001 passe à +50 %, SYN008 saute à trois cibles, 1,2 s entre deux réactions.
  U071: { needs: has('Feu', 'Glace'), stats: { shock: 0.15 } },
  U072: { needs: has('Glace', 'Électricité'), stats: { arcJumps: s => (s.reacting ? 2 : 0) } },
  U073: { needs: has('Feu', 'Corrosion'), on: { step: (s, { dt }) => { if (!every(s, 'U073', 0.25, dt)) return; for (const o of s.zones) if (o.element === 'Corrosion' || /toxic|acid|spore/.test(o.kind)) if (s.inRadius(o.x, o.z, o.r).some(f => f.burn)) { o.life = 0; burst(s, o, o.r + 1, 120, { element: 'Feu' }); } } } },
  U074: { needs: s => sources(s).size > 1, stats: { reactionCooldown: -0.8 } },
  U075: { gun: 1, on: { hit: (s, c) => { if (!isMain(c) || c.element || K(s).busy) return; proc(s, () => { const e = ELEMENTS[Math.floor(s.combatRandom() * ELEMENTS.length)]; if (e === 'Feu') ignite(s, c.foe, BURN, 3); else if (e === 'Glace') chill(s, c.foe, 0.25, 1.5); else s.element(c.foe, e, { source: 'card' }); }); } } }
};
function fix(v) { return String(v).replace('.', ','); }
function count(s, f) { if (f.boss || s.time < (f.thaw ?? 0)) return; f.chills = (f.chills ?? 0) + 1; if (f.chills >= 3) { f.chills = 0; f.thaw = s.time + 3; freeze(s, f, 1); } }
