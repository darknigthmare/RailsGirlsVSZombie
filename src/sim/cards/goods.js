// Technologies (toute la partie) et ravitaillement (la journée suivante) vendus à la boutique.
import { alive, burst, charging, daily, heal, mending, once, shield, targetable, threat } from './tools.js';
export const TECHS = [
  { id: 'TEC01', name: 'Relais de charge', text: '+6 % de charge', price: 1300, rarity: 'rare', useful: charging, stats: { charge: 0.06 } },
  { id: 'TEC02', name: 'Calculateur de tir', text: '+8 % de critique', price: 1000, rarity: 'rare', stats: { crit: 0.08 } },
  { id: 'TEC03', name: 'Servomoteurs de rail', text: '+12 % de vitesse, freinage +30 %', price: 500, rarity: 'peu commune', stats: { railSpeed: 0.12, railBrake: 0.3 } },
  { id: 'TEC04', name: 'Treillis de blindage', text: 'Générateurs −12 % de dégâts', price: 1100, rarity: 'rare', stats: { genDamage: -0.12 } },
  { id: 'TEC05', name: 'Condensateur de signature', text: 'Jauge de signature +25 %', price: 900, rarity: 'rare', stats: { energy: 0.25 } },
  { id: 'TEC06', name: 'Canon à double paroi', text: 'Chaleur −15 %', price: 700, rarity: 'peu commune', stats: { heat: -0.15 } },
  { id: 'TEC07', name: 'Horloge tactique', text: 'Compétences : recharge −15 %', price: 800, rarity: 'peu commune', stats: { skillCooldown: -0.15 } },
  { id: 'TEC08', name: 'Alliage Omega', text: '+20 % de dégâts, +15 % de cadence', price: 2500, rarity: 'épique', stats: { damage: 0.2, fireRate: 0.15 } }
];
const hurtGens = s => mending(s) && alive(s).some(g => g.hp < g.max - 1);
export const SUPPLIES = [
  { id: 'SUP01', name: 'Trousse de soudure', text: 'Rend 40 points à chaque générateur debout, tout de suite', price: 200, useful: hurtGens, now: s => { for (const g of alive(s)) heal(s, g, 40); }, before: s => `${Math.round(alive(s).reduce((n, g) => n + g.hp, 0))} points d’intégrité`, after: s => `${Math.round(alive(s).reduce((n, g) => n + Math.min(g.max, g.hp + 40), 0))} points d’intégrité` },
  { id: 'SUP02', name: 'Caisse de munitions', text: 'Demain : chargeur +40 %, recharge −20 %', price: 100, useful: s => !s.rank('U050'), stats: { magazine: 0.4, reload: -0.2 }, on: { dayStart: s => { s.gun.ammo = s.magazine; } } },
  { id: 'SUP03', name: 'Liquide de refroidissement', text: 'Demain : refroidissement +35 %', price: 120, useful: () => true, stats: { cooling: 0.35 } },
  { id: 'SUP04', name: 'Barrage programmé', text: 'Demain : huit obus dès que la horde se masse', price: 300, useful: daily, on: { step: s => { if (targetable(s).length >= 7 && once(s, 'SUP04')) for (let i = 0; i < 8; i++) { const f = targetable(s)[i] ?? threat(s); if (f) s.telegraph({ kind: 'shell', friendly: true, x: f.x, z: f.z, r: 3, seconds: 0.3 + i * 0.2, run: (g, t) => burst(g, t, 3, 160, { push: 1, kind: 'shell' }) }); } } } },
  { id: 'SUP05', name: 'Batterie de campagne', text: '+2 % de charge, tout de suite', price: 350, useful: charging, now: s => { s.charge = Math.min(s.rules.chargeTarget, s.charge + 2); s.emit('surge', { charge: 2 }); }, before: s => `Charge ${s.charge.toFixed(1).replace('.', ',')} %`, after: s => `Charge ${Math.min(100, s.charge + 2).toFixed(1).replace('.', ',')} %` },
  { id: 'SUP06', name: 'Plaques d’appoint', text: 'Demain : bouclier de 30 points sur chaque générateur', price: 250, useful: () => true, on: { dayStart: s => { for (const g of alive(s)) shield(s, g, 30); } } },
  { id: 'SUP07', name: 'Fumigènes', text: 'Demain : horde ralentie de 25 % pendant 20 s', price: 150, useful: daily, stats: { foeSpeed: s => (s.dayTime < 20 ? -0.25 : 0) } },
  { id: 'SUP08', name: 'Double ration', text: 'Demain : la jauge de signature part à 60', price: 180, useful: s => s.energy < 60, on: { dayStart: s => { s.energy = Math.max(60, s.energy); } } }
];
