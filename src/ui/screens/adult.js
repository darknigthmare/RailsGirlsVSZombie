// Contenu adulte (D65) : une page claire, une confirmation d'âge, une coupure immédiate. Tout passe par gate(), pour que chaque écran change au même moment.
import { h, raw, button } from '../dom.js';
import { t } from '../text.js';
import { head } from './common.js';
import { adultOn, adultOff } from '../settings.js';
import { mature } from '../look.js';

// Pose les réglages l'un après l'autre : le niveau vient en dernier, c'est lui qui rhabille la pilote.
export function gate(ui, on) { const next = (on ? adultOn : adultOff)(ui.app.options); for (const [k, v] of Object.entries(next).sort(([a], [b]) => (a === 'level') - (b === 'level'))) ui.app.option(k, v); ui.toast(t(on ? 'adult.on' : 'adult.off'), on ? 'good' : ''); }
// Une tenue montrée dans sa version couverte le dit, partout de la même façon.
export const covered = (ui, id) => !ui.app.options.adult && mature(id);
export const coverTag = (ui, id) => covered(ui, id) && h`<small class="cover">${t('adult.covered')}</small>`;

const items = keys => h`<ul class="points">${keys.map(k => h`<li><b>${t(`adult.${k}`)}</b><span>${t(`adult.${k}.x`)}</span></li>`)}</ul>`;
export const adult = {
  id: 'adult', title: 'set.adult', cls: 'full',
  enter(ui, p) { p.sure = false; },
  view(ui, p) {
    const first = p.from === 'first'; return h`${first ? h`<header class="head"><h1>${t('set.adult')}</h1></header>` : head(ui, t('set.adult'))}<div class="body gate" data-scroll="adult"><p class="lead">${t(first ? 'adult.ask' : 'adult.lead')}</p>
      <div class="two"><section><h2>${t('adult.changes')}</h2>${items(['outfits', 'levels', 'romance'])}</section><section class="never"><h2>${t('adult.never')}</h2>${items(['nudity', 'sex', 'violence', 'score'])}</section></div></div>
      <footer class="launch pledge"><label class="chip"><input type="checkbox" data-in="sure" ${p.sure ? raw('checked') : ''}><span>${t('adult.sure')}</span></label><span class="grow"></span>${button('keep', t(first ? 'adult.skip' : 'adult.keep'), { cls: 'ghost', focus: true })}${button('open', t('adult.open'), { cls: 'go', off: !p.sure })}</footer>`;
  },
  on: {
    input(ui, k, v, el, p) { p.sure = v; ui.draw(); },
    open(ui, a, el, p) { if (!p.sure) return; gate(ui, true); leave(ui, p); },
    // « Garder coupé » répond aussi à la question du premier lancement : elle ne revient pas.
    keep(ui, a, el, p) { ui.app.option('adultAsked', true); leave(ui, p); }
  },
  back(ui, p) { if (p.from === 'first') return adult.on.keep(ui, null, null, p); ui.app.sound.play('ui'); ui.pop(); }
};
function leave(ui, p) { if (p.from === 'first') ui.title(); else ui.pop(); }
