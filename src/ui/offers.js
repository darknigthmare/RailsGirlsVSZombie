// Étals en anglais : la partie compose ses offres et ses avant/après en français, à partir de noms déjà traduits ; ces phrases se traduisent ici, à l'affichage.
import { lang } from './text.js';

const point = v => v.replace(',', '.'), RULES = [
  [/ Se range dans le râtelier : échangez-la en combat\./, ' Goes on the rack: swap to it in combat.'], [/, (\d+) coups? par Walker, (\d+) dégâts\/s$/, (m, n, d) => `, ${n} ${n === '1' ? 'hit' : 'hits'} per Walker, ${d} damage/s`],
  [/^Tire seule sur votre cible : /, 'Fires by itself at your target: '], [/^(\d+) arme secondaire$/, (m, n) => `${n} secondary ${n === '1' ? 'weapon' : 'weapons'}`], [/^(\d+), soit (\d+) dégâts\/s de plus : un Walker toutes les ([\d,]+) s$/, (m, n, d, s) => `${n}, or ${d} more damage/s: one Walker every ${point(s)} s`],
  [/^Aucun$/, 'None'], [/^Aucune protection$/, 'No protection'], [/^Puissance ([12])( : )?/, (m, n, more) => `Power ${n}${more ? ': ' : ''}`], [/^Puissance (\d+) %$/, 'Power $1%'], [/^Recharge ([\d,]+) s$/, (m, s) => `Cooldown ${point(s)} s`], [/^Alerte ([\d,]+) s$/, (m, s) => `Warning ${point(s)} s`],
  [/^Ressort trempé$/, 'Tempered spring'], [/^Tranchant neuf$/, 'Fresh edge'], [/^Capteur de rail$/, 'Rail sensor'], [/ : recharge −20 %$/, ': cooldown −20%'], [/ : puissance \+40 %$/, ': power +40%'], [/ : alerte d’invasion \+0,4 s$/, ': invasion warning +0.4 s'],
  [/^Non installée$/, 'Not installed'], [/^Demain sans$/, 'Tomorrow without it'], [/^Charge ([\d,]+) %$/, (m, n) => `Charge ${point(n)}%`], [/^(\d+) points d’intégrité$/, '$1 integrity points']
];
export const offerText = fr => (lang() === 'en' && typeof fr === 'string' ? RULES.reduce((s, [a, b]) => s.replace(a, b), fr) : fr);
