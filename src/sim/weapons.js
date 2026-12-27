// Armes : fiches de tir, natures de tir, évolutions. Règles pures ; le détail vit dans weapons/ :
//   table.js (identité de chaque arme), fire.js (une fonction par nature de tir), evolutions.js (180 évolutions), effect.js (effet permanent), tools.js (états et explosions).
//   alternates.js, alternatefire.js, alternateups.js : les mêmes trois rôles pour les armes alternatives W101 à W120, réunies ici aux autres.
//
// POUR LE RENDU — weaponStats(id, evolution) donne :
//   kind   nature de tir : bullet, pellets, shell, grenade, rocket, seeker, mortar, orb, blade, balls, cone, wave, beam, pulse, arc, lance, rail, hammer, bubble
//   style  façon de le dessiner : balle, laser, plombs, projectile, cloche, roquette, cône, faisceau, arc, onde, rail, mêlée
//   element, color (couleur de l'élément, sinon celle de l'arme), visual { shape, color, width?, length?, size? } ; range, angle, width, radius selon la nature.
// Événements : 'fire' { end, hit, weapon, kind } plus, selon la nature, ends[], arcs[] {a,b}, jets[], width, reach, angle, dir, side (±1), launched, beat, strong,
//   charging 0..1 (la lance se charge : ne dessiner aucun trait) puis released 0..1 et power. Un tir continu (cône, faisceau) émet un 'fire' par battement de base.interval.
//   'launch' { projectile } (projectile.kind = visual.shape, .weapon, .element, .blast), 'lob' { x, z, r, seconds } (chute annoncée), 'explosion', 'arc' { kind, element, a, b },
//   'wave' { from, dir, reach, angle }, 'hammer' { x, z, r, seconds }, 'intercept', 'freeze', 'tether', 'charm', 'guard', 'mint', 'quack', 'sample', 'scan', 'chargeStart', 'recoilJump', 'heal'.
// État utile : s.gun.spin 0..1 (rotatives), s.gun.lance { t }, s.gun.landing { x, z, r } (trajectoire affichée), s.gun.halo (angle de la lame en orbite), s.aimPoint, s.base.form (W060).
import { bible, data } from './core.js';
import { ELEMENT_COLORS } from './elements.js';
import { TABLE, OMEGA_FORMS, SECRETS } from './weapons/table.js';
import { EVOLUTIONS } from './weapons/evolutions.js';
import { FIRE } from './weapons/fire.js';
import { ARSENAL } from './weapons/effect.js';
import { ALT_FIRE } from './weapons/alternatefire.js';
import { ALT_EVOLUTIONS } from './weapons/alternateups.js';
Object.assign(FIRE, ALT_FIRE); for (const [id, o] of Object.entries(ALT_EVOLUTIONS)) Object.assign(EVOLUTIONS[id], o);
export { FIRE, EVOLUTIONS, OMEGA_FORMS };

// Par famille : recharge (s), durée d'un chargeur (s), chaleur par seconde de tir.
const FAMILY = { Mitrailleuses: [1.8, 11, 27], Rotatives: [2.4, 13, 42], Canons: [1.7, 8.5, 23], Précision: [1.8, 8, 22], 'Fusils à pompe': [1.9, 7, 25], Lanceurs: [2.2, 8, 24], Thermiques: [2, 10,
  36], Énergie: [1.6, 10, 33], Expérimentales: [1.9, 9, 28], Secrètes: [1.8, 9, 24] };
// Cadence → intervalle : courbe qui passe exactement par les trois armes de référence (40 → 0,35 s ; 70 → 0,11 s ; 95 → 0,065 s).
const SLICE = [[40, 0.35], [70, 0.11], [95, 0.065]];
export const intervalOf = rate => Math.exp(SLICE.reduce((n, [x, y], i) => n + Math.log(y) * SLICE.reduce((k, [o], j) => (i === j ? k : k * (rate - o) / (x - o)), 1), 0));
export const nominalDps = w => (200 + 2 * w.power) * (w.area ? 0.8 : 1);
// Contrôle → ouverture du cône de tir, 6° à 0,3°. Le moteur veut un demi-angle.
export const spreadOf = control => (6 - 5.7 * control / 100) / 2;
const LISTS = ['touch', 'after', 'shot', 'frozen', 'lost', 'departure', 'steps'];
const merge = (w, more) => { const out = { ...w, ...more }; for (const k of LISTS) if (w[k] && more[k]) out[k] = [...w[k], ...more[k]]; return out; };
export const SECRET_WEAPONS = Object.fromEntries(Object.entries(SECRETS).map(([id, w]) => [id, { id, name: w.name, family: w.family, power: w.power, rate: w.rate, control: w.control, text: w.text,
  evolutions: [], secret: true }]));

// Chiffres d'avant la D251, pour finir à l'identique une partie enregistrée plus tôt (config.arms : 3).
const BEFORE = { W009: { heat: 3 }, W017: { hoar: 0 }, W030: { power: 65, pattern: 4 }, W053: { full: 0.45, heat: 33 * intervalOf(30) }, W059: { rate: 20 } };
// Forme d'une arme pour le moteur. evolution : ses réglages (tune) sont déjà appliqués. day : forme du jour de W060.
export function weaponStats(id, evolution = null, day = 1, arms = 0) {
  const { rate: oldRate, power: oldPower, ...was } = (arms === 3 && BEFORE[id]) || {}, w = bible.weapons[id] ?? SECRET_WEAPONS[id] ?? bible.weapons.W001, power = oldPower ?? w.power, own = { ...(SECRETS[id] ?? TABLE[w.id] ?? TABLE.W001), ...(w.id === 'W060' ? OMEGA_FORMS[(day - 1) % OMEGA_FORMS.length] : null) };
  const { effect, hot = 1, ...form } = own, slice = data.weapons[w.id], rate = own.rate ?? oldRate ?? w.rate, [reload, seconds, heat] = FAMILY[w.family], interval = intervalOf(rate);
  let out = { id: w.id, name: w.name, family: w.family, element: null, slow: 0, spread: spreadOf(w.control), color: own.element ? ELEMENT_COLORS[own.element] : own.visual.color, interval,
    damage: nominalDps({ power, area: own.area }) * interval, magazine: Math.max(4, Math.round(seconds / interval)), reload, heat: heat * interval * hot, ...form, ...slice, ...was };
  if (own.interval) out.damage = nominalDps({ power, area: own.area }) * interval;
  const tune = EVOLUTIONS[evolution]; if (tune?.weapon === w.id && tune.tune) out = merge(out, tune.tune(out)); if (out.element && out.element !== own.element) out.color = ELEMENT_COLORS[out.element];
  return out;
}
// Project Omega prend la forme du jour au lever du jour ; ses chargeurs suivent.
const daily = s => { if (s.weapon !== 'W060') return; s.base = s.fit(weaponStats('W060', s.evolution, s.day, s.config.arms)); s.gun.ammo = s.magazine; s.emit('form', { form: s.base.form }); };
const OMEGA = { id: 'W060', on: { dayStart: daily, bossStart: daily } };
// Effets de l'arme en main, dans l'ordre : arsenal commun, identité, évolution.
export function weaponEffects(id, evolution) { const own = (SECRETS[id] ?? TABLE[id])?.effect, up = EVOLUTIONS[evolution]; return [ARSENAL, own && { id, ...own }, id === 'W060' && OMEGA,
  up?.weapon === id && up]; }
