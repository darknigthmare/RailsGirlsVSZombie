// U001–U025 — Offensive.
import { K, elite, gap, isMain, mutant, seen, strike, targetable } from './tools.js';
export default {
  U001: { gun: 1, stats: { damage: 0.08 } },
  U002: { gun: 1, stats: { crit: 0.05 } },
  U003: { gun: 1, stats: { damage: (s, c, r) => (c?.zone === 'head' ? 0.1 * r : 0) } },
  U004: { gun: 1, stats: { limbs: 0.1 / 0.35 }, say: r => `Membres arrachés comme s’ils cédaient à ${35 + 10 * r} % au lieu de 35 %` },
  U005: { gun: 1, needs: s => !s.rank('U050'), on: { kill: (s, c, r) => { if (c.zone === 'head' && isMain(c)) s.gun.ammo = Math.min(s.magazine, s.gun.ammo + 3 * r); } }, say: r => `Une tête abattue rend ${3 * r} balles` },
  U006: { gun: 1, stats: { pierce: 1 } },
  U007: { gun: 1, stats: { ricochet: 0.15 } },
  U008: { gun: 1, on: { shot: (s, c, r) => { const k = K(s); if ((k.u008 = (k.u008 ?? 0) + 1) >= 15 - 3 * r) { k.u008 = 0; c.extra++; } } }, say: r => `Un tir sur ${15 - 3 * r} part en double` },
  U009: { gun: 1, stats: { damage: (s, c, r) => (c?.foe?.max > 500 ? 0.12 * r : 0) } },
  U010: { gun: 1, needs: s => seen(s, 'elite'), stats: { damage: (s, c, r) => (c?.foe && elite(c.foe) ? 0.15 * r : 0) } },
  U011: { gun: 1, stats: { execute: 0.08 } },
  U012: { gun: 1, stats: { damage: (s, c, r) => (c?.foe?.hp >= c?.foe?.max ? 0.2 * r : 0) } },
  U013: { gun: 1, needs: s => !s.rank('U050') && s.magazine > 1, on: { shot: (s, c) => { if (c.last) c.power *= 4; } } },
  U014: { gun: 1, needs: s => seen(s, 'plate'), stats: { plateDamage: 0.2 } },
  U015: { gun: 1, on: { kill: (s, c, r) => {
    const near = targetable(s).filter(f => f !== c.foe && gap(f, c.foe) < 5).sort((a, b) => gap(a, c.foe) - gap(b, c.foe)).slice(0, 4), a = { x: c.foe.x, y: c.foe.h * 0.6, z: c.foe.z };
    for (const f of near) { s.emit('arc', { kind: 'shard', a, b: { x: f.x, y: (f.y ?? 0) + f.h * 0.6, z: f.z } }); strike(s, f, s.base.damage * 0.25 * r, { from: c.foe }); }
  } } },
  U016: { gun: 1, on: { kill: (s, c, r) => { const k = K(s), list = k.u016 = [...(k.u016 ?? []), s.time].filter(t => s.time - t < 1.5); if (list.length >= 3) { k.u016 = []; s.buff('U016', 4, { id: 'U016', stats: { damage: 0.15 * r } }); } } } },
  U017: { gun: 1, stats: { damage: s => Math.min(0.3, Math.floor(s.combo / 5) * 0.01) } },
  U018: { gun: 1, stats: { damage: (s, c, r) => (c?.foe && mutant(c.foe) ? 0.15 * r : 0) } },
  U019: { gun: 1, stats: { damage: (s, c, r) => (c?.distance < 8 ? 0.15 * r : 0) } },
  U020: { gun: 1, stats: { damage: (s, c, r) => (c?.distance > 20 ? 0.15 * r : 0) } },
  U021: { gun: 1, needs: s => s.base.damage >= 80, on: { hit: (s, c, r) => { if (isMain(c) && c.value >= 80) s.stun(c.foe, 0.3 * r); } } },
  U022: { gun: 1, needs: s => !s.cards.U022 },
  U023: { gun: 1, needs: s => s.sum('crit') > 0 || s.hero === 'Jillian', stats: { crit: s => { const k = K(s); return k.critAt > s.time - 3 ? 0.05 * k.crits : 0; } }, on: { hit: (s, c) => { if (!c.critical) return; const k = K(s); k.crits = k.critAt > s.time - 3 ? Math.min(5, k.crits + 1) : 1; k.critAt = s.time; } } },
  U024: { gun: 1, stats: { damage: (s, c) => (c?.foe && c.foe.uid === K(s).deathMark ? 0.3 : 0) }, on: { step: s => {
    const k = K(s); if (s.time < (k.markAt ?? 0)) return; k.markAt = s.time + 0.5; const f = targetable(s).reduce((a, o) => (!a || o.hp > a.hp ? o : a), null);
    if (f && f.uid !== k.deathMark) { k.deathMark = f.uid; s.emit('mark', { foe: f, kind: 'death', seconds: 99 }); }
  } } },
  U025: { gun: 1, stats: { damage: 0.4, heat: 0.2 } }
};
