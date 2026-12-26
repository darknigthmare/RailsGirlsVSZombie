// Météo : tirage de la veille, effets de règles et portée de vue. s.rules.weather active les effets (coupés dans le Classic Siege de référence).
import { bible, clamp } from './core.js';

export const CLEAR = 99; // portée de vue par temps clair, en mètres
const NEUTRAL = ['MET01', 'MET02', 'MET03'], SIGHT = { MET06: 20, MET08: 25, MET09: 25 };
const byElement = table => (s, c, rank) => (table[c?.element] ?? 0) * rank;

// Foudre : annoncée 2 s avant, elle frappe tout le monde, infectés compris.
export function strike(s, x, z, r = 3) {
  return s.telegraph({ kind: 'lightning', x, z, r, seconds: 2, run: () => {
    s.emit('lightning', { x, z, r });
    for (const f of s.inRadius(x, z, r)) { s.element(f, 'Électricité', { source: 'lightning', area: true }); s.hurt(f, f.boss ? 300 : 500, { source: 'lightning', element: 'Électricité', area: true }); }
    for (const o of s.targets()) if (Math.hypot(o.x - x, o.z - z) <= r) s.hurtTarget(o, 15);
    if (Math.hypot(s.pilot.x - x, s.pilot.z - z) <= r) s.hurtPilot(20);
  } });
}
function storm(s, { dt }) {
  s.bolt = (s.bolt ?? 8) - dt; if (s.bolt > 0) return; s.bolt = 9 + s.weatherRandom() * 8;
  const r = s.weatherRandom(), b = s.map.bounds, gens = s.gens.filter(g => g.hp > 0), f = s.foes[Math.floor(s.weatherRandom() * s.foes.length)];
  const at = r < 0.5 && f ? f : r < 0.7 && gens.length ? gens[Math.floor(s.weatherRandom() * gens.length)] : r < 0.85 ? s.pilot : { x: (s.weatherRandom() * 2 - 1) * b.x, z: b.far + s.weatherRandom() * (b.near - b.far) };
  strike(s, at.x + (s.weatherRandom() - 0.5) * 2, at.z + (s.weatherRandom() - 0.5) * 2);
}
// Cryo Protection adoucit la glace qui prend sur le rail, d'où qu'elle vienne.
export const grip = s => Math.max(0, 1 + s.sum('chill'));
// Rail gelé : s.frost de 0 à 1. Rester immobile gèle, rouler casse la glace et l'arme chaude la fait fondre.
export function freeze(s, dt, pace = 1) {
  const before = s.frost ?? 0; s.frost = clamp(before + dt * (0.055 * pace - (Math.abs(s.pilot.v) > 0.5 ? 0.09 : 0) - s.gun.heat / 100 * 0.12), 0, 1);
  if (before < 0.6 && s.frost >= 0.6) s.emit('railFrost', { frost: s.frost }); if (before > 0.2 && s.frost <= 0.2) s.emit('railThaw');
}
export const FROZEN_RAIL = { id: 'rail-gele', stats: { railSpeed: s => -0.7 * (s.frost ?? 0) * grip(s) } };

export const WEATHER_EFFECTS = {
  MET01: { id: 'MET01' }, MET02: { id: 'MET02' }, MET03: { id: 'MET03' },
  MET04: { id: 'MET04', stats: { elementDamage: byElement({ Électricité: 0.25, Feu: -0.25 }) } },
  MET05: { id: 'MET05', stats: { elementDamage: byElement({ Électricité: 0.25, Feu: -0.25 }) }, on: { step: storm } },
  MET06: { id: 'MET06' },
  MET07: { id: 'MET07', stats: { elementDamage: byElement({ Glace: 0.15 }), cooling: 0.1 } },
  MET08: { id: 'MET08', stats: { elementDamage: byElement({ Glace: 0.15 }), cooling: 0.1, ...FROZEN_RAIL.stats }, on: { dayStart: s => { s.frost = 0; }, step: (s, c) => freeze(s, c.dt) } },
  MET09: { id: 'MET09', stats: { heat: 0.1 } },
  MET10: { id: 'MET10', stats: { elementDamage: byElement({ Feu: 0.15 }), cooling: -0.1 } }
};

// Le temps du jour, parmi ceux de la carte. Certains n'arrivent que par un événement (« 04 et 06 par événement »).
// Règles coupées : on préfère un ciel neutre, pour ne jamais montrer une pluie qui ne compte pas.
export function rollWeather(s, day) {
  const map = bible.maps[s.map.id] ?? {}, rare = [...(map.weatherText ?? '').matchAll(/(\d\d) et (\d\d) par événement/g)].flatMap(m => ['MET' + m[1], 'MET' + m[2]]);
  let list = (map.weather ?? []).filter(id => !rare.includes(id)); const calm = list.filter(id => NEUTRAL.includes(id));
  if (!s.rules.weather && calm.length) list = calm;
  const roll = s.weatherRandom(); if (!list.length) return 'MET02'; // sous terre : aucun effet
  const fresh = list.length > 3 && day > 1 ? list.filter(id => id !== s.weather && id !== s.nextWeather) : list;
  return fresh[Math.floor(roll * fresh.length)];
}

// --- Vue --------------------------------------------------------------------------------
// s.visibility : portée en mètres. s.sight est une limite passagère posée par un événement ou un chapitre.
export const visibility = s => Math.min(s.rules.sight ?? CLEAR, s.sight ?? CLEAR, s.rules.weather || ['EVH01', 'EVH05'].includes(s.dayEvent) ? SIGHT[s.weather] ?? CLEAR : CLEAR);
// Une cible est visible si elle est proche, éclairée (lampe, fusée, générateur allumé) ou si ses yeux luisent.
export function seen(s, f) {
  const far = visibility(s) * (s.grand ? 2.6 : 1), p = s.pilot, d = Math.hypot(f.x - p.x, f.z - p.z); if (d <= far || f.boss && !f.hidden || s.eyes) return true;
  if (s.lamp && lit(s.lamp, f)) return true;
  return (s.lights ?? []).some(l => Math.hypot(l.x - f.x, l.z - f.z) <= l.r) || s.gens.some(g => g.hp > 0 && !g.off && Math.hypot(g.x - f.x, g.z - f.z) <= 4);
}
const lit = (l, f) => { const x = f.x - l.x, z = f.z - l.z, d = Math.hypot(x, z) || 1; return d <= l.range && (x * l.dx + z * l.dz) / d >= l.cos; };
// Lampe de la tourelle : elle suit la visée avec un léger retard.
export function stepLamp(s, dt, input) {
  const p = s.pilot, l = s.lamp ??= { x: p.x, z: p.z, dx: -Math.sin(p.yaw), dz: -Math.cos(p.yaw), range: s.grand ? 90 : 36, cos: 0.95 }; l.x = p.x; l.z = p.z;
  // La visée part de la caméra : on éclaire le point visé, vu de la plateforme.
  if (input.aim) { const { o, d } = input.aim, far = s.grand ? 90 : 40, t = d.y < -0.02 ? Math.min(far, -o.y / d.y) : far, x = o.x + d.x * t - p.x, z = o.z + d.z * t - p.z, n = Math.hypot(x, z) || 1, k = Math.min(1, dt * 5); l.dx += (x / n - l.dx) * k; l.dz += (z / n - l.dz) * k; const m = Math.hypot(l.dx, l.dz) || 1; l.dx /= m; l.dz /= m; }
}
export function stepLights(s, dt) { if (!s.lights?.length) return; for (const l of s.lights) l.left -= dt; s.lights = s.lights.filter(l => l.left > 0); }
