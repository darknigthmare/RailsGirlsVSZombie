// Second canon : une arme principale achetée à la boutique attend dans le râtelier. input.swap l'échange avec celle en main.
import * as weapons from './weapons.js';
const { weaponStats, EVOLUTIONS } = weapons, effects = (id, evolution) => weapons.weaponEffects?.(id, evolution) ?? [EVOLUTIONS[evolution]];
const fresh = base => ({ ammo: base.magazine, heat: 0, reload: 0, reloadFull: 0, cooldown: 0, locked: false, spin: 0, firing: 0 });
// Le Twin Reaper (T005) range lui-même sa seconde arme : on lui indique seulement laquelle.
export function stow(s, weapon, evolution = null) { if (s.platform === 'T005') { s.config.secondWeapon = weapon; s.config.secondEvolution = evolution; } const base = s.fit(weaponStats(weapon, evolution, 1, s.config.arms)); s.stowed = { weapon, evolution, base, gun: fresh(base) }; }
export function swapWeapon(s) {
  const next = s.stowed; if (!next || s.swapping > s.time) return false;
  s.stowed = { weapon: s.weapon, evolution: s.evolution, base: s.base, gun: { ...s.gun, reload: 0, firing: 0 }, away: 0 };
  Object.assign(s, { weapon: next.weapon, evolution: next.evolution, base: next.base }); s.gun = { ...next.gun, firing: 0 }; s.fx.set('weapon', effects(s.weapon, s.evolution));
  const wait = 0.6 * Math.max(0, 1 + s.sum('swapTime')); s.gun.ammo = Math.min(s.gun.ammo, s.magazine); s.gun.cooldown = wait; s.swapping = s.time + wait; s.emit('swap', { weapon: s.weapon, stowed: s.stowed.weapon }); s.fx.run('swap', { weapon: s.weapon }); return true;
}
// L'arme rangée refroidit ; Auto Loader la recharge en 4 s.
export function stepStowed(s, dt) {
  const w = s.stowed; if (!w || w.asked) return; w.away = (w.away ?? 0) + dt; w.gun.heat = Math.max(0, w.gun.heat - s.cooling * dt); if (w.gun.locked && w.gun.heat <= 35) w.gun.locked = false;
  if (s.rank('U035') && w.gun.ammo < w.base.magazine) { w.gun.ammo = Math.min(w.base.magazine, w.gun.ammo + w.base.magazine * dt / 4); if (w.gun.ammo >= w.base.magazine) s.emit('stowedReady', { weapon: w.weapon }); }
}
