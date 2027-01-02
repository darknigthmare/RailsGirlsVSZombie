// Réglages communs du Grand Siège. Tous « à confirmer » (D80). Le Classic Siege de référence n'en lit aucun.
import { SHEETS } from './sheets.js';
export const TUNING = {
  modes: ['MODE001', 'MODE003', 'MODE006', 'MODE009'], // siège, sans fin, nuit noire à la lampe, défi du jour ; pas la campagne, dont chaque chapitre a son propre terrain
  sight: 260, // portée utile des tirs, en mètres
  margin: 0.45, // un tir qui frôle un corps de si près compte (m) ; jamais sur un boss
  live: 110, // infectés complets en même temps ; au-delà, la foule attend au loin
  line: 38, // la foule devient réelle à cette distance du pied du mur
  sea: [150, 380], // taille de la foule, premier et dernier jour
  march: 5.6, rush: 1.9, stride: 1.1, // vitesse de la foule lointaine, puis élan ajouté en plaine aux petits et aux gros (m/s)
  days: d => Math.round(d + 16), credits: 3,
  bodies: threat => 54 + threat * 1.1, // budget du jour avant densité et crise
  // Au-delà de 260 corps, la foule grossit cinq fois moins vite et s'endurcit : elle doit rester lisible et tenir le budget d'affichage.
  crowd: raw => (raw < 260 ? raw : 260 + (raw - 260) * 0.2), tough: raw => 1 + Math.max(0, raw / TUNING.crowd(raw) - 1) * 0.12,
  // Par crise (D269, D276) : points de vie de la foule ; dégâts des infectés aux générateurs et à la pilote, et charge des générateurs, ajoutés aux allègements d'EFFECT ; `pay`, part des crédits par mort (D276).
  level: { 0: { hp: 1.95, gen: 0.35, pilot: 0.16, charge: -0.05, pay: 1 }, I: { hp: 1.42, gen: 0.2, pilot: 0.11, charge: -0.08, pay: 0.55 }, II: { hp: 1.43, gen: 0.2, pilot: 0.115, charge: -0.1, pay: 0.75 }, III: { hp: 1.45, gen: 0.2, pilot: 0.125, charge: -0.15, pay: 1 }, IV: { hp: 1.9, gen: 0.4, pilot: 0.25, charge: -0.3, pay: 1 } },
  first: { 0: { hp: 1.95, gen: 0.35, pilot: 0.16, charge: -0.05, pay: 1 }, I: { hp: 1.4, gen: 0.2, pilot: 0.1, charge: -0.04, pay: 1 }, II: { hp: 1.42, gen: 0.2, pilot: 0.11, charge: -0.09, pay: 1 }, III: { hp: 1.45, gen: 0.2, pilot: 0.125, charge: -0.15, pay: 1 }, IV: { hp: 1.9, gen: 0.4, pilot: 0.25, charge: -0.3, pay: 1 }, calm: { M002: 1.35, M004: 0.65, M006: 1.25, M008: 0.4, M010: 1.1, M013: 0.75, M015: 0.65, M018: 1.7, M019: 0.5, M020: 2 } }, // entre D269 et D276 : parties enregistrées
  before: { 0: { hp: 1, gen: 0, pilot: 0, charge: 0, pay: 1 }, I: { hp: 1, gen: 0, pilot: 0, charge: 0, pay: 1 }, II: { hp: 1.225, gen: 0.1, pilot: 0.0625, charge: -0.075, pay: 1 }, III: { hp: 1.45, gen: 0.2, pilot: 0.125, charge: -0.15, pay: 1 }, IV: { hp: 1.9, gen: 0.4, pilot: 0.25, charge: -0.3, pay: 1 } }, // avant D269 : parties enregistrées
  four: { M008: { peak: 0.4, surge: 0.36 } }, // Crise IV avant la correction de Z065 (D277) : parties enregistrées
  reserve: day => Math.min(780, 560 + day * 22), creep: { v: 0.45, far: 22 }, watch: 300, // foule visible dès l'aube ; la réserve avance à petits pas ; spectateurs du boss
  boss: { over: 3, most: 9, long: 15, every: 15, hold: 7, rise: 1.4, lift: 0.05, stand: 6, reach: 0.5, clear: 9, bow: 0.2, eye: 5.2, slope: 0.79 }, // dépasse du chemin de ronde de `over` mètres, grandi au plus `most` fois et sans avancer de plus de `long` mètres ; toutes les `every` s il se hisse de `lift` x H et s'agrippe `hold` s
  boss0: { over: 3, most: 9, long: 15, every: 15, hold: 7, rise: 1.4, lift: 0.16 }, // avant D268 : parties enregistrées
  // Place à l'image : hors prise, il reste à `stand` m du pied du mur, ou plus loin si une tête ou un point faible bas se cachait derrière les consoles (œil à H + `eye`, pente `slope` par-dessus leur bord). Agrippé, il tend les bras : `reach` x sa taille depuis le parapet, et rien de lui à moins de `clear` m du rail ; un boss sans sphères (B001) se voûte de `bow` x sa taille.
  mass: { cost: 2, share: 0.74, hp: 0.28, dps: 0.8 }, heavy: { hp: 0.62 },
  pile: { need: H => Math.round(Math.min(20, 11 + H * 0.4)), rise: 2.6 },
  ladder: { from: 3, hp: 260, step: 30, warn: 2.6, life: 20, rise: 2.4, gap: 0.6 },
  gate: { from: 2, hp: 1100, step: 110, share: 0.2, delay: 4, warn: 0.4 },
  wings: day => Math.min(5, 3 + Math.floor(day / 4)), // volants réels en même temps
  spit: 40
};
// Nage, dort ou guette sur place : ces espèces n'ont pas de sens en plaine sous un mur.
export const ABSENT = new Set(['Z010', 'Z030', 'Z039', 'Z055', 'Z061', 'Z064', 'Z069']);
// Une arme vue d'en haut : même dégâts, portée et vitesse à l'échelle du terrain.
export function tune(w) {
  const o = { ...w, reach: TUNING.sight, far: 200, life: Math.max(8, w.life ?? 4) };
  if (w.range) o.range = w.range * 2.3; if (w.radius) o.radius = w.radius * 1.35; if (w.speed) o.speed = w.speed * 2; if (w.falloff) o.falloff = [w.falloff[0] * 3, w.falloff[1] * 3, w.falloff[2]]; if (w.pierce !== undefined || w.kind === 'bullet') o.pierce = (w.pierce ?? 0) + 2;
  return o;
}
// Sans fin : après le jour 10, tout durcit de 20 % par jour, sinon la partie ne finirait jamais.
export const weary = s => (s.lastDay > 100 ? 1.2 ** Math.max(0, s.day - 10) - 1 : 0);
// Les réglages de la crise en cours. rampart: false dans une partie enregistrée avant D268 et D269 : elle garde ses règles.
export const old = s => s.config.rampart === false;
// rampart: 1, partie enregistrée entre D269 et D276 : premiers réglages.
const first = s => s.config.rampart === 1;
// `firm` (sheets.js) : part du durcissement que prennent les Crises I et II, là où le lieu expose déjà. Plus haut, le robot régulier y passait sous 75 %.
export const level = s => {
  const k = s.config.crisis in TUNING.level ? s.config.crisis : 'I', was = TUNING.before[k]; if (old(s)) return was; if (first(s)) return k !== '0' && TUNING.first.calm[s.config.map] < 1 ? was : TUNING.first[k];
  const now = TUNING.level[k], c = k === '0' ? 1 : s.map.grand.firm ?? 1; return c === 1 ? now : Object.fromEntries(Object.keys(now).map(n => [n, was[n] + (now[n] - was[n]) * c]));
};
// Corrections des Crises III (`three`) et IV (`four`), carte par carte (D277). rampart, partie enregistrée : 3 avant celles de la Crise III, 2, 1 ou false avant les deux.
const own = s => { const k = s.config.crisis, r = s.config.rampart; return k === 'IV' && (r === undefined || r === 3) ? (r && TUNING.four[s.config.map]) || s.map.grand.four : k === 'III' && r === undefined ? s.map.grand.three : null; };
// Correction propre au lieu (`calm`, sheets.js), sur la vie de la foule. Sous 1, elle ne vaut qu'en Crise 0 et allège aussi les coups au réseau. Au-dessus de 1, elle monte encore en Crise I, retombe à moitié en II et disparaît ensuite. Les Crises III et IV ont les leurs, voir own().
export const calm = s => {
  const k = s.config.crisis, c = (first(s) ? TUNING.first.calm[s.config.map] : s.map.grand.calm) ?? 1; if (old(s)) return 1; if (k === 'III' || k === 'IV') return own(s)?.peak ?? 1; if (c <= 1) return k === '0' ? c : 1;
  return k === '0' ? c : k === 'II' ? (1 + c) / 2 : first(s) ? c : c ** 1.5;
};
// Charge en plus de chaque générateur, `surge` : là où le bon robot tenait dix jours sans jamais finir la charge (D277).
export const surge = s => own(s)?.surge ?? 0;
export const EFFECT = { id: 'grand', stats: {
  railSpeed: 0.55, pilotDamage: (s, c) => (c?.from?.over ? -0.78 : c?.from?.high ? -0.86 : -0.66) + level(s).pilot + weary(s) * 0.25, genDamage: (s, c) => (c?.from?.over ? -0.7 : -0.78) + level(s).gen * Math.min(1, calm(s)) + weary(s) * 0.4, charge: s => 0.22 + (SHEETS[s.config.map]?.charge ?? 0) + level(s).charge + surge(s) - weary(s) * 0.3, magazine: 0.5, heat: -0.2, energy: -0.6, duoGain: -0.6,
  foeSpeed: (s, c) => (c?.foe && !c.foe.boss && !c.foe.over && !c.foe.annexe && s.map.depth(c.foe.x, c.foe.z) > s.map.foot + 7 ? (c.foe.cost > TUNING.mass.cost ? TUNING.stride : TUNING.rush) / c.foe.speed : 0)
} };
// Le Grand Siège n'est ouvert qu'aux modes essayés, jamais à la campagne ni aux missions.
export const wantsGrand = c => c?.scale === 'grand' && TUNING.modes.includes(c.mode) && !c.chapter && !c.mission && !!SHEETS[c.map];
