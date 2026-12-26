// Les trois objectifs de la semaine, écrits pareil dans la fiche du mode, en combat, en pause et au bilan.
import { h } from './dom.js';
import { t, num, say, pct } from './text.js';

// Objectif écrit dans src/sim : une phrase, ou { text, value, goal, unit }. À l'écran, il parle la langue du jeu.
export const aim = goal => say((typeof goal === 'string' ? goal : goal?.text) ?? '');

// Un objectif à compter montre son avancée ; un objectif de fin dit seulement où il en est.
export const count = o => (o.goal > 1 ? `${num(o.value)} / ${o.unit === '%' ? pct(o.goal) : num(o.goal)}` : '');
export const goalKey = list => list.map(o => `${o.id}${o.state}${o.value}`).join();
export const goalList = (list, cls = '') => h`<ul class="plain goals ${cls}">${list.map(o => h`<li class="g-${o.state ?? 'annonce'}"><span>${o.text}</span>${o.state && h` <b>${count(o)}</b> <small>${t('goals.' + o.state)}</small>`}</li>`)}</ul>`;
