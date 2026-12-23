// U026–U050 — Cadence.
import { K, elite, isSecondary, once, roll } from './tools.js';
const endless = s => s.rank('U050') > 0, reloads = s => !endless(s);
export default {
  U026: { gun: 1, stats: { fireRate: 0.06 } },
  U027: { gun: 1, needs: reloads, stats: { reload: -0.1 } },
  U028: { gun: 1, needs: reloads, stats: { magazine: 0.15 } },
  U029: { needs: s => !!s.stowed, stats: { swapTime: -1 } },
  U030: { gun: 1, stats: { heat: -0.06 } },
  U031: { gun: 1, stats: { cooling: 0.12 } },
  U032: { gun: 1, needs: reloads, on: { reloaded: (s, c) => { if (c.perfect) K(s).freeAmmo = s.time + 2; }, shot: (s, c) => { if (K(s).freeAmmo > s.time) c.ammo = 0; } } },
  U033: { gun: 1, needs: reloads, on: { shot: (s, c, r) => { if (roll(s, 0.1 * r)) c.ammo = 0; } } },
  U034: { gun: 1, needs: reloads, stats: { perfectWindow: 0.5 }, say: r => `Fenêtre de recharge parfaite ×${1 + 0.5 * r}`.replace('.', ',') },
  U035: { needs: s => !!s.stowed },
  U036: { gun: 1, needs: s => s.base.family === 'Rotatives', stats: { fireRate: (s, c, r) => (s.base.family === 'Rotatives' && s.gun.firing > 1.5 ? 0.1 * r : 0) } },
  U037: { gun: 1, needs: s => s.base.spread > 0, stats: { spread: -0.12 } },
  U038: { gun: 1, needs: s => s.base.family === 'Fusils à pompe', stats: { spread: (s, c, r) => (s.base.family === 'Fusils à pompe' ? -0.15 * r : 0) } },
  U039: { gun: 1, stats: { fireRate: 0.15, heat: 0.1 } },
  U040: { gun: 1, needs: reloads, on: { reload: (s, c) => { if (c.empty && once(s, 'U040')) c.seconds = 0; } } },
  U041: { gun: 1, needs: s => reloads(s) && s.base.family === 'Lanceurs', stats: { magazine: (s, c, r) => (s.base.family === 'Lanceurs' ? 0.25 * r : 0) } },
  U042: { gun: 1, needs: s => !!s.stowed, on: { swapped: (s, c, r) => s.buff('U042', 4, { id: 'U042', stats: { fireRate: 0.12 * r } }) } },
  // La rampe retombe dès que la détente est relâchée, sauf avec Infinite Barrage.
  U043: { gun: 1, stats: { damage: (s, c, r) => (c && c.source !== 'main' ? 0 : Math.min(0.18, 0.03 * (K(s).ramp ?? 0)) * r) }, on: { step: (s, { dt }) => { const k = K(s); k.ramp = s.gun.firing > 0 ? Math.min(6, (k.ramp ?? 0) + dt) : s.fusions?.includes('F07') ? k.ramp ?? 0 : 0; } } },
  U044: { gun: 1, stats: { damage: (s, c, r) => (s.gun.heat > 60 ? 0.12 * r : 0) } },
  U045: { gun: 1, on: { cooled: (s, c, r) => s.buff('U045', 3, { id: 'U045', stats: { fireRate: 0.25 * r } }) } },
  U046: { gun: 1, on: { shot: (s, c, r) => { if (roll(s, 0.05 * r)) c.power *= 3; } } },
  U047: { needs: s => s.secondaries?.length > 0, stats: { damage: (s, c, r) => (isSecondary(c) && s.gun.firing > 0 ? 0.2 * r : 0) } },
  U048: { gun: 1, needs: s => K(s).seen.has('elite'), on: { kill: (s, c) => { if (!elite(c.foe)) return; const g = s.gun; g.ammo = s.magazine; g.reload = 0; g.heat = 0; g.locked = false; s.active.cooldown = 0; for (const o of s.secondaries) o.cooldown = 0; if (s.stowed) s.stowed.gun.ammo = s.stowed.base.magazine; } } },
  U049: { gun: 1, needs: reloads, stats: { fireRate: s => (s.gun.ammo < 0.3 * s.magazine ? 0.3 : 0) } },
  U050: { gun: 1, stats: { heat: 0.4 }, on: { reload: (s, c) => { c.seconds = 0; } } }
};
