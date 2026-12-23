// Panneaux de vie : une salle, une pilote, un habitant, un appartement, l'album, les cadeaux. Et les scènes qu'ils ouvrent.
import { bible } from '../../sim/core.js';
import { CAST, GIFTS, DUOS, sceneOf, RESIDENTS, ROOMS, room } from '../../data/elysium/index.js';
import { SHOPS } from '../../meta/economy.js';
import { missionConfig } from '../../meta/campaign.js';
import { el, button, cost, bar, icon } from './dom.js';
import { eventIndex } from './life.js';
import * as life from './life.js';
import { castOf } from './play.js';
import { L } from '../text.js';
import { saying } from '../said.js';
import { refuge } from '../../meta/refuge.js';

export const name = id => sceneOf(id)?.name ?? id, adult = h => h.app.options?.adult === true;
export const head = (title, sub, face, color) => el('div.ehead', { css: color ? `--c:${color}` : '' }, face && el('img.eface', { src: face, alt: '' }), el('div', {}, sub && el('small', {}, sub), el('h2', {}, title)));
const group = (title, ...kids) => { const k = kids.flat(3).filter(Boolean); return k.length ? el('div.egroup', {}, title && el('b', {}, title), k) : null; };
const c = n => CAST[n]?.home.accent, face = (h, n) => h.depot.portrait(n), none = p => p.data.evening.moments < 1, pay = { note: '1 moment' };
const GAMES = { Q01: ['MG10'], Q02: ['MG10'], Q04: ['MG09'], Q16: ['MG11'], Q17: ['MG06'], Q23: ['MG04'], Q24: ['MG01'], Q27: ['MG08'], Q28: ['MG07', 'MG06', 'MG12'], Q29: ['MG05'], Q30: ['MG02'], Q31: ['MG03'], Q32: ['MG12', 'MG06'] };
export const gameRooms = Object.entries(GAMES).reduce((o, [q, l]) => { for (const g of l) (o[g] ??= []).push(q); return o; }, {});
const REST = { Q25: ['Partager le spa', 'La vapeur fait le reste. Personne ne parle de travail avant la dixième minute.'], Q26: ['Écouter la source', 'L’eau est chaude depuis dix mille ans. Elle ne vous demande rien.'], Q33: ['Jardiner ensemble', 'Un rang de radis, deux paires de gants, et la terre sous les ongles.'], Q35: ['Regarder un film', 'La bobine saute à la même scène depuis toujours. Toute la salle récite.'] };

// Boutons propres à chaque salle.
function actions(h, id) {
  const p = h.p, out = [], go = (label, ic, view, ...a) => button(label, () => h.show(view, ...a), { icon: ic }); for (const s of SHOPS.filter(q => q.room === id)) out.push(go(L`Boutique : ${s.name}`, 'shop', 'shop', s.id));
  for (const g of GAMES[id] ?? []) out.push(go(bible.minigames[g].name, 'play', 'game', g));
  const more = { Q02: ['Voir le wagon et les plateformes', 'shop', 'shop', 'bruno'], Q03: ['Établi : améliorer une arme', 'craft', 'craft'], Q05: ['Ordres et campagne', 'flag', 'files', 'campagne'], Q06: ['Les dix factions', 'flag', 'files', 'factions'], Q09: ['Projets de recherche', 'lab', 'research'], Q10: ['Projets de robotique', 'lab', 'research', 'Robotique'], Q11: ['Soigner et préparer le wagon', 'cross', 'clinic'], Q12: ['Projets de recherche', 'lab', 'research'], Q14: ['Rendre visite', 'home', 'homes'], Q15: ['Nouvelles du dépôt', 'book', 'board'], Q17: ['Conversations du salon', 'duo', 'duos'], Q18: ['Archives', 'book', 'files', 'archives'], Q19: ['Ouvrir la garde-robe', 'hanger', 'wardrobe'], Q34: ['Voir les trophées', 'cup', 'trophies'], Q35: ['Festivals', 'film', 'festivals'], Q36: ['Écouter le réacteur', 'star', 'reactor'] }[id];
  if (more && !(id === 'Q02')) out.push(go(...more)); if (id === 'Q13') out.push(button('Dormir jusqu’à demain', () => h.night(), { icon: 'moon' }));
  if (REST[id]) out.push(...life.present(p, id).heroes.map(n => button(L`${REST[id][0]} avec ${n}`, () => { const r = life.activity(p, n); if (r) { h.toast(REST[id][1]); h.gain(n, r); h.draw(); } }, { icon: 'heart', off: !life.canAct(p, n), ...pay }))); return out;
}
const person = (h, n, small, star) => el('button.eperson', { onclick: () => h.person(n), css: c(n) ? `--c:${c(n)}` : '', 'data-k': n }, el('img.eface.s', { src: face(h, n), alt: '' }), el('span', {}, el('b', {}, n), el('small', {}, small)), star && icon('star'));

export const VIEWS = {
  room: {
    side: true, enter(h, id) { h.depot.leave(); h.depot.unstage(); h.depot.room(id, innerWidth > 760 ? 430 / innerWidth : 0); h.sound(id); },
    view(h, id) {
      const r = room(id), p = h.p, open = life.isOpen(p, id), level = String(r.level).replace('0', 'Surface'); if (!open) return [head(r.name, L`Chapitre ${r.open}`), el('p', {}, 'En travaux. Bruno a promis une date, puis a retiré la date.'), el('p.dimt', {}, L`Cette salle ouvre au chapitre ${r.open} de la campagne.`)];
      const w = life.present(p, id), duo = life.duosReady(p).find(d => d.place === id && !life.duoSeen(p, d.id));
      return [head(r.name, level === 'Surface' ? 'Surface' : ['', '−1 Commandement', '−2 Recherche', '−3 Résidences', '−4 Loisirs', '−5 Réacteur'][r.level]), el('p', {}, r.raw), el('p.dimt', {}, r.text), group(null, duo && button(L`Écouter ${L`${duo.pair[0]} et ${duo.pair[1]}`}`, () => h.scene('duo', duo.id), { icon: 'duo', cls: 'main', note: duo.title }), actions(h, id)),
        group('Ici ce soir', w.heroes.map(n => person(h, n, CAST[n] && bible.affinity[p.affinityLevel(n)].name, life.nextEvent(p, n))), w.people.map(q => person(h, q.name, q.role))), !w.heroes.length && !w.people.length && el('p.dimt', {}, 'Personne à cette heure. La lumière est restée allumée.')];
    }
  },
  resident: {
    side: true, view(h, n) {
      const r = RESIDENTS.find(q => q.name === n), p = h.p, shop = SHOPS.find(s => s.keeper === n); life.book(p).met[n] = true; const at = life.people(p).find(q => q.name === n)?.at;
      return [head(n, r.role, face(h, n)), el('p.dimt', {}, L`${r.age} ans, ${r.team.toLowerCase()}.${at ? L` En ce moment : ${room(at).name.toLowerCase()}.` : ''}`), el('p.quote', {}, life.lineOf(p, r)), group(null, shop && button(L`Boutique : ${shop.name}`, () => h.show('shop', shop.id), { icon: 'shop', first: true, cls: 'main' }), button('Autre chose ?', e => { const q = e.target.closest('.eside').querySelector('.quote'), i = r.lines.indexOf(q.textContent); q.textContent = r.lines[(i + 1) % r.lines.length]; h.play('ui'); }, { icon: 'talk', first: !shop }))];
    }
  },
  hero: {
    side: true, enter(h, n) { this.said = h.p.data.heroes[n].route === 'romance' && life.gone(h.p) !== n ? saying({}, n, 'flirt') : ''; h.voice(n, this.said); const at = life.whereIs(h.p, n); if (h.depot.away) h.depot.leave(); if (at && life.gone(h.p) !== n) { h.depot.room(at, innerWidth > 760 ? 430 / innerWidth : 0); const a = h.depot.actors.get(n); if (a?.spot && innerWidth > 760) { const t = h.depot.aim, k = h.depot.camera.aspect; t.h = 4.4; t.x = a.fig.mesh.position.x + 430 / innerWidth * t.h * k / 2; t.y = a.fig.mesh.position.y + 1.3; } h.sound(at); } },
    view(h, n) {
      const p = h.p, d = p.data.heroes[n], b = bible.heroes[n] ?? Object.values(bible.heroes).find(q => q.name === n), lv = p.affinityLevel(n), A = bible.affinity, next = life.nextMoment(p, n), seen = Object.keys(d.events).length, day = life.book(p).day, far = life.gone(p) === n;
      if (!d.unlocked) return [head(n, b.job, face(h, n), c(n)), el('p.quote', {}, b.wants), el('p.dimt', {}, 'Elle n’a pas encore rejoint Elysium. La campagne vous mènera à elle.')];
      const steps = el('div.esteps', { css: `--c:${c(n)}`, title: L`${d.affinity} points sur 100` }, [0, 1, 2, 3, 4].map(i => { const a = A[i].points, z = A[i + 1].points; return el('i', { css: `--v:${Math.max(0, Math.min(100, (d.affinity - a) / (z - a) * 100))}%` }); }));
      return [head(n, L`${b.job}, ${b.age} ans`, face(h, n), c(n)), el('div', {}, el('p', { css: 'display:flex;justify-content:space-between;margin-bottom:6px' }, el('b', {}, `A${lv} ${A[lv].name}`), el('span.dimt', {}, d.route ? (d.route === 'romance' ? 'Romance' : 'Amitié profonde') : L`${d.affinity} points`)), steps),
        this.said && el('p.quote', {}, this.said), far && el('p.warn', {}, 'Partie seule, au chapitre 19. Sa radio répond encore.'),
        next && group('Moment à vivre', button(name(next.id), () => h.scene('event', next.id), { icon: 'star', cls: 'main', off: none(p), first: true, ...pay })), !next && waiting(h, n),
        lv >= 4 && !d.route && button('Choisir : amitié ou romance', () => h.show('route', n), { icon: 'heart', cls: 'main' }),
        group('Ce soir', button(day.talked.includes(n) ? 'Vous avez déjà discuté ce soir' : 'Discuter', () => h.scene('talk', n), { icon: 'talk', off: !life.canTalk(p, n) || far, ...pay }), button('Jouer ensemble', () => h.show('arcade', n), { icon: 'play', off: !life.canAct(p, n) || far, ...pay }), button(day.gifted.includes(n) ? 'Cadeau déjà offert ce soir' : 'Offrir un cadeau', () => h.show('gifts', n), { icon: 'gift', off: day.gifted.includes(n) || far }), button('S’entraîner avec elle', () => { const r = life.train(p, n); if (r) { h.toast(L`${n} : ${r.xp} points d’expérience`); h.refresh(); h.draw(); } }, { icon: 'up', off: none(p) || far, ...pay })),
        group('Avec elle', button('Ce qu’elle cherche', () => h.show('aims', n), { icon: 'flag', note: ['Le début', 'En chemin', 'Trouvé'][life.stage(p, n)] }), button('Album de souvenirs', () => h.show('album', n), { icon: 'book', note: L`${seen} sur 11` }), button('Son appartement', () => h.show('flat', n), { icon: 'home', off: !life.isOpen(p, 'Q14'), note: life.isOpen(p, 'Q14') ? null : L`chapitre ${room('Q14').open}` }), d.route && button('Votre relation', () => h.show('route', n), { icon: 'heart' }))];
    }
  },
  // Son objectif à elle : ce qu'elle veut, où elle se trompe, à qui elle tient, et le chemin parcouru avec vous.
  aims: {
    side: true, view(h, n) {
      const p = h.p, b = Object.values(bible.heroes).find(q => q.name === n), way = life.path(p, n), cap = t => t[0].toUpperCase() + t.slice(1), seen = CAST[n].events.filter(e => p.data.heroes[n].events[e.id]).length;
      return [head('Ce qu’elle cherche', n, face(h, n), c(n)), el('dl.eaims', {}, el('dt', {}, 'Elle veut'), el('dd', {}, cap(b.wants)), el('dt', {}, 'Elle se trompe'), el('dd', {}, cap(b.wrong)), el('dt', {}, 'Son lien'), el('dd', {}, cap(b.bond))),
        el('div', {}, el('b', {}, 'Le chemin'), bar(seen, 10), el('p.dimt', {}, L`${seen} moments vécus sur 10`)), el('ol.epath', { css: `--c:${c(n)}` }, way.map((t, i) => el('li', { class: i === way.length - 1 ? 'on' : null }, t)), way.length < 3 && el('li.off', {}, 'La suite s’écrit avec vous.'))];
    }
  },
  // Les 36 salles, étage par étage : deux gestes suffisent pour aller n'importe où.
  rooms: { view(h) {
    const p = h.p, names = ['Surface', '−1 Commandement', '−2 Recherche', '−3 Résidences', '−4 Loisirs', '−5 Réacteur']; return [head('Les salles', L`${life.roomsReady(p)} ouvertes sur ${ROOMS.length}`), el('div.escroll', {}, names.map((t, level) => el('div.egroup', {}, el('b', {}, t), el('div.egrid', {}, ROOMS.filter(r => r.level === level).map(r => { const open = life.isOpen(p, r.id), w = open ? life.present(p, r.id) : null, n = w ? w.heroes.length + w.people.length : 0; return el('button.eperson.eroom', { onclick: () => h.show('room', r.id), disabled: !open, css: open ? `--c:${r.hue}` : 'opacity:.45', 'data-k': r.id }, el('span', {}, el('b', {}, r.name), el('small', {}, open ? (w.heroes.length ? w.heroes.join(', ') : n ? L`${n} ${n > 1 ? 'personnes' : 'personne'}` : 'Personne pour l’instant') : L`Ouvre au chapitre ${r.open}`))); })))))];
  } },
  route: {
    side: true, view(h, n) {
      const p = h.p, now = p.data.heroes[n].route, set = r => { life.setRoute(p, n, r); h.toast(r === 'romance' ? L`${n} et vous : c’est dit, doucement.` : r ? L`${n} et vous : une amitié pour de bon.` : 'Rien n’est décidé. Rien ne presse.'); h.refresh(); h.draw(); };
      return [head(L`${n} et vous`, 'Palier A4', face(h, n), c(n)), el('p', {}, 'Le même nombre de scènes, les mêmes récompenses. Ce choix se change quand vous voulez, sans rien perdre. Elle garde aussi le droit de poser ses conditions, et vous de refuser.'),
        group(null, button('Amitié', () => set('amitié'), { icon: 'duo', cls: now === 'amitié' ? 'on' : null, note: now === 'amitié' ? 'choisi' : null, first: true }), button('Romance', () => set('romance'), { icon: 'heart', cls: now === 'romance' ? 'on' : null, note: now === 'romance' ? 'choisi' : null }), now && button('Revenir à « pas encore »', () => set(null), { icon: 'back' }))];
    }
  },
  gifts: {
    side: 'wide', view(h, n) {
      const p = h.p, day = life.book(p).day; return [head(L`Un cadeau pour ${n}`, 'Un par soir', face(h, n), c(n)), el('div.cost', {}, cost({ R07: p.data.resources.R07 })), el('div.egrid', {}, GIFTS.map(g => { const k = life.known(p, n, g.id) && life.taste(n, g.id); return el('div.ecard', {}, el('h4', {}, g.name), el('p', {}, g.text), el('div.foot', {}, k ? el('span', { class: k === 'meh' ? 'dimt' : 'good' }, { love: 'Elle adore', like: 'Elle aime', meh: 'Poli, sans plus' }[k]) : el('span.dimt', {}, 'Goût inconnu'), button('Offrir', () => { const r = life.give(p, n, g.id); if (r) { h.back(); h.gain(n, r); h.toast(L`${n} : ${r.text}`); h.voice(n, r.text); } }, { cls: 'slim', off: day.gifted.includes(n) || !p.canPay(g.cost), cost: cost(g.cost), aria: L`Offrir : ${g.name}` }))); }))];
    }
  },
  album: {
    side: 'wide', view(h, n) {
      const p = h.p; return [head('Album', n, face(h, n), c(n)), el('div.egroup', {}, [...life.eventsOf(p, n, adult(h)), life.epilogueOf(p, n, adult(h))].map((e, i) => { const seen = e.state === 'vu'; return el('div.ecard', { class: seen ? 'ecard done' : e.state === 'ouvert' ? 'ecard' : 'ecard off' }, el('h4', {}, i > 9 ? L`La suite : ${name(e.id)}` : L`${i + 1}. ${name(e.id)}`), el('p', {}, seen ? e.memory : e.text), (seen || e.state === 'ouvert') && el('div.foot', {}, seen && e.mission ? el('span.dimt', {}, L`Mission : ${e.mission.name}`) : el('span'), seen && e.mission && button('Partir en mission', () => h.launch(missionConfig(e.mission.id, p)), { cls: 'slim', icon: 'flag' }), seen ? button('Revoir', () => h.scene('replay', e.id), { cls: 'slim', icon: 'play' }) : button('Vivre', () => h.scene('event', e.id), { cls: 'slim', icon: 'star', off: none(p), ...pay }))); }))];
    }
  },
  homes: { view(h) { const p = h.p, list = life.recruited(p); return [head('Résidences', 'Niveau −3'), el('div.escroll', {}, el('div.egrid', {}, list.map(n => { const o = CAST[n].decor.filter(d => life.hasDecor(p, d.id)).length; return el('button.eperson', { onclick: () => h.show('flat', n), css: `--c:${c(n)}` }, el('img.eface', { src: face(h, n), alt: '' }), el('span', {}, el('b', {}, n), el('small', {}, L`${CAST[n].home.style}, ${o} décor${o > 1 ? 's' : ''} sur 5`))); })))]; } },
  flat: {
    side: true, enter(h, n) { h.busy = true; h.veil(true).then(() => h.depot.visit('flat', n, ...flatOf(h.p, n))).then(() => { const s = h.depot.aim; if (innerWidth > 760) { s.x += 430 / innerWidth * s.h * h.depot.camera.aspect / 2; h.depot.cam = { ...s }; } else { h.depot.above(s.h); h.depot.cam = { ...s }; } if (life.whereIs(h.p, n) === 'Q14') h.depot.guest(n); h.busy = false; h.veil(false); }); h.sound('Q14'); }, leave(h) { h.depot.leave(); },
    view(h, n) {
      const p = h.p, k = CAST[n], got = life.objectsOf(p, n); return [head(n === 'Aurora' ? 'La pièce d’Aurora' : L`Chez ${n}`, k.home.style, null, c(n)), el('p', {}, k.home.text), el('div.cost', {}, cost({ R07: p.data.resources.R07 })), group('Décorer', k.decor.map(d => { const has = life.hasDecor(p, d.id); return el('div', { class: has ? 'ecard done' : 'ecard' }, el('h4', {}, d.name), el('p', {}, d.text), el('div.foot', {}, has ? el('span.good', {}, 'En place') : el('span'), !has && button('Installer', () => { if (life.buyDecor(p, d.id)) { h.play('buy'); h.toast(L`${d.name}, chez ${n}`); VIEWS.flat.enter(h, n); h.refresh(); h.draw(); } }, { cls: 'slim', cost: cost(d.cost), off: !p.canPay(d.cost), aria: L`Installer : ${d.name}` }))); })), got.length ? group('Ce qu’elle a gardé', got.map(o => el('div.ecard', {}, el('h4', {}, o.name), el('p', {}, o.text)))) : null];
    }
  },
  roster: { view(h) { const p = h.p, all = Object.keys(CAST), here = life.recruited(p), far = life.gone(p); return [head('Les pilotes', L`${here.length + (far ? 1 : 0)} sur 20`), el('div.escroll', {}, el('div.egrid', {}, all.map(n => { const d = p.data.heroes[n], ok = d.unlocked; return el('button.eperson', { onclick: () => h.show('hero', n), css: `--c:${c(n)};${ok ? '' : 'opacity:.5'}` }, el('img.eface', { src: face(h, n), alt: '' }), el('span', {}, el('b', {}, n), el('small', {}, !ok ? 'Pas encore recrutée' : far === n ? 'Partie, joignable par radio' : L`${room(life.whereIs(p, n)).name}. ${bible.affinity[p.affinityLevel(n)].name}`), ok && bar(d.affinity, 100)), ok && life.nextMoment(p, n) && icon('star')); })))]; } },
  duos: { view(h) { const p = h.p, ready = new Set(life.duosReady(p).map(d => d.id)); return [head('Conversations', 'À deux'), el('p.dimt', {}, 'Les écouter une première fois rapproche chacune de vous. Aucun moment n’est dépensé.'), el('div.escroll', {}, el('div.egrid', {}, DUOS.map((d, i) => { const again = DUOS.slice(0, i).filter(q => q.title === d.title).length, ok = ready.has(d.id), seen = life.duoSeen(p, d.id); return el('div', { class: `ecard${seen ? ' done' : ok ? '' : ' off'}` }, el('h4', {}, again ? L`${d.title}, la suite` : d.title), el('p', {}, L`${d.pair[0]} et ${d.pair[1]}, ${room(d.place)?.name ?? d.place}`), el('div.foot', {}, el('span.dimt', {}, seen ? 'Entendue' : ok ? '' : L`Toutes deux au palier A${d.level}`), ok && button(seen ? 'Réécouter' : 'Écouter', () => h.scene('duo', d.id), { cls: 'slim', icon: 'talk' }))); })))]; } },
  board: { side: true, view(h) { const p = h.p, n = p.data.campaign.civilians; return [head('Nouvelles du dépôt', 'Cantine'), el('p', {}, L`${life.crowd(p)} personnes dorment ici ce soir. Sur toute la ligne, ${n.saved ?? 0} vous doivent d’être en vie.`), helpers(p), group('Qui est où', life.people(p).map(r => person(h, r.name, room(r.at).name)))]; } },
  morning: { side: true, view: (h, news) => [head('Le matin', 'Pendant la nuit'), group(null, news.map(t => el('p', {}, t))), group('Marcus, au micro', radio(h.p).map(t => el('p.quote', {}, t))), button('Commencer la soirée', () => h.back(), { cls: 'main', first: true })] },
  reactor: { side: true, view(h) { const p = h.p, on = life.isOpen(p, 'Q36'), n = p.data.campaign.archives.length; return [head('Réacteur secret', '−5'), el('p.quote', {}, 'Il bat à cinquante-quatre coups par minute. Aurora dit que c’est lent, pour quelqu’un qui a peur.'), el('p', {}, on ? L`${n} archives sur 120 ont été remontées ici. Chacune ajoute un mot à ce que le réacteur essaie de dire.` : ''), button('Lire les archives', () => h.show('files', 'archives'), { icon: 'book' })]; } }
};
// Ce que Marcus dit au micro ce matin : trois trains, et la victoire de la veille si la dernière partie en est une.
export function radio(p) { const r = life.trains(p); return [...r.trains.map(t => t.text), r.last && L`Et la ligne de ${r.last} est rouverte depuis hier. Merci au wagon.`].filter(Boolean); }
// Ceux que le wagon a ramenés tiennent les services : leur nombre, leur aide, et le prochain palier.
function helpers(p) { const r = refuge(p); return group('Ils ont pris un poste', r.level ? r.trades.map(t => el('div.ecard', {}, el('h4', {}, `${t.name}, ${t.people}`), el('p', {}, t.texts.replace('{n}', t.percent)))) : el('p.dimt', {}, 'Personne encore. Ramenez du monde, et l’atelier, la pharmacie, le stand de tir et le mobilier y gagneront.'), r.next && el('p.dimt', {}, L`Prochaine étape à ${r.next} personnes sauvées.`)); }
function waiting(h, n) { const e = [...life.eventsOf(h.p, n), life.epilogueOf(h.p, n)].find(q => q.state !== 'vu'); return e ? el('p.dimt', {}, L`Prochain moment : ${name(e.id)}. ${e.text}.`) : el('p.good', {}, 'Vous avez vécu tous ses moments.'); }
// Données d'un appartement et clé de son moule : il change quand on y ajoute quelque chose.
export function flatOf(p, n) { const data = { name: n, home: CAST[n].home, decor: CAST[n].decor.map(d => life.hasDecor(p, d.id)), objects: life.objectsOf(p, n).map(o => [o.id, p.data.heroes[n].events[o.id].choice]) }; return [data, JSON.stringify([data.decor, data.objects])]; }

const place = (p, e) => { const flat = eventIndex(e.id) === 6 && e.place === 'Q14'; return flat ? { flat: flatOf(p, e.hero)[0] } : /^M/.test(e.place) ? { set: e.place } : { where: e.place }; };
const where = id => (/^M/.test(id) ? bible.maps[id].name : room(id).name);
export const SCENES = {
  async event(h, play, id) {
    const p = h.p, e = sceneOf(id), d = p.data.heroes[e.hero], route = life.ROUTES[d.route] ?? 'ami', r = await play.run({ title: name(id), sub: where(e.place), steps: e.steps, first: [e.hero], route, memories: life.memories(p, e.hero), tender: route === 'romance' && eventIndex(id) > 6, ...place(p, e) }); if (!r) return h.toast('La scène attendra. Rien n’a été dépensé.');
    const out = life.finishEvent(p, id, r.choices.at(-1)); if (out) { if (out.gain) h.gain(e.hero, out); h.toast(out.refused ? L`${e.hero} a entendu votre non. Votre amitié continue, et rien n’est perdu.` : L`Souvenir gardé : ${name(id)}`); }
  },
  async replay(h, play, id) { const e = sceneOf(id), p = h.p, m = p.data.heroes[e.hero].events[id]; await play.run({ title: name(id), sub: 'Souvenir', steps: life.replay(p, id, adult(h)), first: castOf(e.steps, [e.hero]).slice(0, 1), tender: m.route === 'romance', ...place(p, e) }); },
  async duo(h, play, id) { const d = DUOS.find(q => q.id === id), r = await play.run({ title: d.title, sub: L`${d.pair[0]} et ${d.pair[1]}, ${where(d.place)}`, steps: d.steps, first: d.pair, where: d.place }); if (r) for (const g of life.hearDuo(h.p, id) ?? []) h.gain(g.name, g); },
  async talk(h, play, n) {
    const t = life.talkOf(h.p, n), steps = [{ who: n, text: t.open }, { options: t.replies.map((r, i) => ({ key: String(i), label: r.label, steps: [{ who: n, text: r.text }] })) }], r = await play.run({ title: n, sub: room(life.whereIs(h.p, n)).name, steps, first: [n], where: life.whereIs(h.p, n) }); if (r) h.gain(n, life.finishTalk(h.p, n));
  }
};
export const everyRoom = ROOMS;
