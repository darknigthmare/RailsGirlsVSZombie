// Suites des choix de campagne (page 08) : chaque décision revient plus tard, en allié, en ennemi, en météo, en prix ou en dernier service.
// Tout est tiré du chapitre, du jour et du choix : aucune chance, donc la même campagne donne toujours les mêmes suites.
// Petits effets : aucun ne décide d'une victoire. Les répliques sont dans src/meta/story.js et src/meta/endings.js, sous la même clé « choix:option ».
//
// Une suite : { kind: 'prix' | 'bonus' | 'allié' | 'ennemi' | 'météo', at: [chapitres] ou from: chapitre, text (affiché au briefing), stats?, days?, when? (part de la journée), run(s, e)?, weather?(jour) }.
// Événement : 'echo' { choice, option, kind, text }, en plus de 'notice'.
import { add, addAlly, dropProp, notice, prop, removeAlly, spot, thin } from './tools.js';

const alive = s => s.gens.filter(g => g.hp > 0), weakest = s => alive(s).reduce((a, g) => (!a || g.hp / g.max < a.hp / a.max ? g : a), null);
const nearest = (s, o, reach) => s.foes.reduce((a, f) => { if (f.boss || f.untouchable || f.hidden || f.aboard) return a; const l = Math.hypot(f.x - o.x, f.z - o.z); return l < reach && (!a || l < a.l) ? { f, l } : a; }, null)?.f ?? null;
// Un groupe allié debout près du réseau, du côté du terrain où l'on se bat. work(s, o, dt) : ce qu'il fait tant qu'il tient ; il repart au soir.
function crew(s, e, { name, kind, people, hp = 160, seconds = Infinity, work, side = 0 }) {
  const g = weakest(s); if (!g) return; const a = Math.atan2(g.x - s.pilot.x, g.z - s.pilot.z), k = side || 1;
  const o = addAlly(s, { kind, name, people, hp, r: 0.7, x: g.x + Math.cos(a) * 1.9 * k, z: g.z - Math.sin(a) * 1.9 * k }); s.echoes.crews.push({ o, work, left: seconds, by: e.key });
  notice(s, name, e.line, { x: o.x, z: o.z });
}
// Une troupe ennemie en plus, d'un seul côté, au milieu de la journée. Elle paie comme les autres.
const pack = list => (s, e) => { let at = 0; for (const [id, n, more] of list) { add(s, id, n, s.dayTime + 0.6 + at, { gap: 0.4, ...more }); at += 1.2; } const q = s.queue.find(o => o.id === list[0][0] && o.at > s.dayTime); notice(s, e.title, e.line, q ? { x: q.x, z: q.z } : {}); };
const crate = credits => (s, e) => {
  const at = spot(s, s.day % 2 ? -0.4 : 0.4, 0.2), p = prop(s, { id: 'colis', kind: 'caisse', label: 'Colis : à ouvrir d’un tir', ...at, y: 0.6, r: 0.8, hp: 60, on: () => { s.earn(credits); notice(s, `+${credits} crédits`, e.title); } }); s.echoes.props.push(p); notice(s, e.title, e.line, at);
};
const shells = (s, e) => { notice(s, e.title, e.line); for (let i = 0; i < 3; i++) s.echoes.plan.push({ at: s.dayTime + 0.8 + i * 1.6, run() {
  const f = s.foes.filter(o => !o.boss && !o.untouchable).map(o => ({ o, n: s.foes.filter(q => Math.hypot(q.x - o.x, q.z - o.z) < 4).length })).sort((a, b) => b.n - a.n || a.o.uid - b.o.uid)[0]?.o; if (!f) return; const x = f.x, z = f.z;
  s.telegraph({ kind: 'support', friendly: true, x, z, r: 4, seconds: 1, run: () => s.explode({ x, z, r: 4, damage: 320, source: 'allié', kind: 'crate', knock: 2 }) });
} }); };
const shoot = (damage, wait) => (s, o, dt) => { if ((o.wait = (o.wait ?? 1) - dt) > 0) return; o.wait = wait; const f = nearest(s, o, 24); if (!f) return; s.emit('arc', { kind: 'turret', a: { x: o.x, y: 1.4, z: o.z }, b: { x: f.x, y: (f.y ?? 0) + 1, z: f.z } }); s.hurt(f, damage, { source: 'allié' }); };
const mend = rate => (s, o, dt) => { const g = weakest(s); if (!g || g.hp >= g.max) return; s.healGen(g, rate * dt); o.sum = (o.sum ?? 0) + dt; if (o.sum >= 1) { o.sum = 0; s.emit('heal', { target: g, value: rate }); } };

const T = {
  'mall:stay': { name: 'La galerie est restée ouverte', list: [
    { kind: 'prix', from: 4, text: 'La galerie vend à prix d’ami : boutique −5 %.', stats: { shopPrice: -0.05 } },
    { kind: 'allié', at: [7, 12, 15], days: [3, 6], when: 0.15, text: 'Les habitants de la galerie envoient une équipe de dépannage, deux jours.', line: 'Elle répare le générateur le plus abîmé', run: (s, e) => crew(s, e, { name: 'Dépanneurs de la galerie', kind: 'dépannage', people: 2, seconds: 40, work: mend(0.8) }) }] },
  'mall:leave': { name: 'La galerie est vide', list: [
    { kind: 'bonus', from: 4, text: 'Des évacués travaillent au dépôt : crédits +5 %.', stats: { credits: 0.05 } },
    { kind: 'ennemi', at: [6, 11, 15], days: [3, 6], when: 0.4, text: 'La galerie vide est devenue un nid. Ceux qui y dormaient arrivent en groupe.', title: 'Un nid dans la galerie', line: 'Ils viennent du centre commercial', run: pack([['Z001', 5], ['Z002', 3]]) }] },
  'radio:open': { name: 'La fréquence publique', list: [
    { kind: 'bonus', from: 5, text: 'Des auditeurs signalent leurs trouvailles : une carte de plus au choix.', stats: { cardChoices: 1 } },
    { kind: 'allié', at: [8, 12, 16], days: [2, 5], when: 0.2, text: 'Quelqu’un écoute toujours : un colis attend au bord de la voie, deux jours.', title: 'Un auditeur a laissé un colis', line: 'Ouvrez-le d’un tir', run: crate(90) }] },
  'radio:closed': { name: 'Le canal militaire', list: [
    { kind: 'bonus', from: 5, text: 'Des ordres clairs : dégâts +4 %.', stats: { damage: 0.04 } },
    { kind: 'allié', at: [8, 12, 16], days: [4, 7], when: 0.45, text: 'Le canal chiffré guide trois obus de mortier, deux jours.', title: 'Tir de réglage', line: 'Mortier ami sur le plus gros groupe', run: shells }] },
  'cells:open': { name: 'L’aile C est dehors', list: [
    { kind: 'prix', from: 6, text: 'Le médecin et les mécanos de Blackgate travaillent : réparations −10 %.', stats: { repairPrice: -0.1 } },
    { kind: 'allié', at: [9, 13, 16], days: [3, 6], when: 0.35, text: 'L’incendiaire de l’aile C allume un contre-feu devant le réseau, deux jours.', title: 'Contre-feu', line: 'L’incendiaire de Blackgate tient parole', run: (s, e) => { for (const u of [-0.45, 0, 0.45]) { const at = spot(s, u, 0.4); s.zone({ kind: 'feu', ...at, r: 3, life: 18, dps: 28, element: 'Feu', source: 'allié' }); } notice(s, e.title, e.line, spot(s, 0, 0.4)); } }] },
  'cells:shut': { name: 'L’aile C est restée fermée', list: [
    { kind: 'bonus', from: 6, text: 'Le métal des cellules renforce le réseau : générateurs +5 %.', stats: { genHp: 0.05 } },
    { kind: 'ennemi', at: [9, 13, 17], days: [3, 6], when: 0.4, text: 'Les portes de l’aile C ont fini par céder, de l’intérieur.', title: 'Ceux de l’aile C', line: 'Ils portent l’uniforme de Blackgate', run: pack([['Z020', 5]]) }] },
  'truth:publish': { name: 'Tout le monde sait', list: [
    { kind: 'bonus', from: 11, text: 'La ville sait, et la ville aide : crédits +8 %.', stats: { credits: 0.08 } },
    { kind: 'allié', at: [14, 16], days: [2, 5], when: 0.2, text: 'Des dockers qui ont lu les archives déposent un colis, deux jours.', title: 'Un colis, avec un mot', line: '« On a tout lu. Merci. »', run: crate(110) },
    { kind: 'ennemi', at: [12, 18], days: [4, 7], when: 0.45, text: 'Aeternum efface ses traces : une équipe de confinement, infectée, a été lâchée sur vous.', title: 'Aeternum répond', line: 'Équipe de confinement', run: pack([['Z018', 3], ['Z013', 1]]) }] },
  'truth:trade': { name: 'Les archives sont chez Phoenix', list: [
    { kind: 'bonus', from: 11, text: 'Phoenix Research affine vos charges : dégâts élémentaires +8 %.', stats: { elementDamage: 0.08 } },
    { kind: 'allié', at: [12, 16, 18], days: [3, 6], when: 0.15, text: 'Phoenix Research envoie des soignants sur le quai, deux jours.', line: 'La plateforme récupère peu à peu', run: (s, e) => crew(s, e, { name: 'Soignants de Phoenix', kind: 'medic', people: 2, seconds: 40, work: (q, o, dt) => { q.healPilot(0.7 * dt); mend(0.35)(q, o, dt); } }) }] },
  'steel:sign': { name: 'La trêve tient', list: [
    { kind: 'bonus', from: 14, text: 'L’acier de la Brotherhood circule : générateurs +10 %.', stats: { genHp: 0.1 } },
    { kind: 'allié', at: [14, 17, 20], days: [3, 6, 14, 24], when: 0.05, text: 'Une section de l’Iron Brotherhood tire à vos côtés.', line: 'Colonel Steel paie ses dettes', run: (s, e) => crew(s, e, { name: 'Section de la Brotherhood', kind: 'soldats', people: 3, hp: 220, work: shoot(40, 1.1) }) }] },
  'steel:take': { name: 'La base est prise', list: [
    { kind: 'bonus', from: 14, text: 'Les munitions de la forteresse sont à vous : dégâts +6 %.', stats: { damage: 0.06 } },
    { kind: 'ennemi', at: [14, 17, 20], days: [3, 6, 14, 24], when: 0.4, text: 'La garnison en fuite n’est pas allée loin. Elle revient, infectée.', title: 'La garnison perdue', line: 'Ils marchent encore au pas', run: pack([['Z013', 2], ['Z011', 3]]) }] },
  'village:tell': { name: 'Le village sait', list: [
    { kind: 'bonus', from: 16, text: 'Le village partage ses récoltes : crédits +8 %.', stats: { credits: 0.08 } },
    { kind: 'allié', at: [16, 17, 20], days: [4, 7, 15, 25], when: 0.4, text: 'Des veilleurs du village apportent leur cloche : la horde ralentit quand elle sonne.', line: 'La cloche ralentit la horde', run: (s, e) => crew(s, e, { name: 'Veilleurs du village', kind: 'habitants-veilleurs', people: 2, seconds: 14, side: -1, work: (q, o, dt) => { if ((o.wait = (o.wait ?? 0.5) - dt) > 0) return; o.wait = 4; q.emit('echoBell', { x: o.x, z: o.z }); for (const f of q.foes) if (!f.boss) q.slow(f, 0.35, 3); } }) }] },
  'village:wait': { name: 'Le village attend', list: [
    { kind: 'bonus', from: 16, text: 'Le culte garde ses dociles au calme : infectés 4 % moins rapides.', stats: { foeSpeed: -0.04 } },
    { kind: 'ennemi', at: [17, 20], days: [4, 7, 15, 25], when: 0.4, text: 'Les fidèles de Father Ash ont rejoint leurs voisins muets. Ils marchent avec eux.', title: 'Les fidèles de Father Ash', line: 'Ils ne crient pas. Ils chantent', run: pack([['Z004', 4], ['Z005', 3]]) }] },
  'omega:refuse': { name: 'La porte est restée fermée', list: [
    { kind: 'bonus', at: [20], text: 'Vous savez pourquoi vous vous battez : dégâts +6 %.', stats: { damage: 0.06 } },
    { kind: 'météo', at: [20], text: 'Omega répond par le ciel : orage aux vagues 10, 20 et 30.', weather: day => (day % 10 === 0 ? 'MET05' : null) }] },
  'omega:accept': { name: 'La porte est ouverte', list: [
    { kind: 'bonus', at: [20], text: 'Le Collectif hésite encore à vous toucher : infectés 6 % moins rapides.', stats: { foeSpeed: -0.06 } },
    { kind: 'météo', at: [20], text: 'Le ciel se tait : temps calme sur toute la ville. À chaque dixième vague, une part de la horde s’écarte.', weather: () => 'MET03' },
    { kind: 'allié', at: [20], days: [10, 20, 30], when: 0, text: '', title: 'Ils s’écartent', line: 'Une part de la horde ne vient pas', run: (s, e) => { thin(s, 0.25); notice(s, e.title, e.line); } }] }
};
export const AFTERMATH = T;
const applies = (e, n) => (e.at ? e.at.includes(n) : n >= e.from);
const chosen = (choices, n) => Object.entries(choices ?? {}).flatMap(([choice, option]) => (T[`${choice}:${option}`]?.list ?? []).filter(e => applies(e, n)).map(e => ({ ...e, choice, option, key: `${choice}:${option}`, name: T[`${choice}:${option}`].name })));
// Pour les écrans : ce que les décisions passées changent dans ce chapitre. → [{ choice, option, name, kind, text }]
export const echoesOf = (choices, n) => chosen(choices, n).filter(e => e.text).map(({ choice, option, name, kind, text }) => ({ choice, option, name, kind, text }));
// Tout ce qu'une option changera, chapitre par chapitre.
export const futureOf = (choice, option) => (T[`${choice}:${option}`]?.list ?? []).filter(e => e.text).map(e => ({ kind: e.kind, text: e.text, chapters: e.at ?? Array.from({ length: 21 - e.from }, (_, i) => e.from + i) }));
export const consequences = (choices, n) => chosen(choices, n).filter(e => e.stats).map(e => ({ id: `choix-${e.choice}`, stats: e.stats }));
// Météo imposée par un choix, ou undefined.
export const echoWeather = (choices, n, day) => chosen(choices, n).map(e => e.weather?.(day)).find(Boolean);

export const aftermath = {
  setup(s) { s.echoes = { list: chosen(s.config.choices, s.rules.chapter), plan: [], crews: [], props: [] }; },
  start(s) {
    const x = s.echoes; x.plan = []; x.crews = []; x.props = [];
    for (const e of x.list) if (e.run && e.days.includes(s.day)) { const go = () => { s.emit('echo', { choice: e.choice, option: e.option, kind: e.kind, text: e.title ?? e.line }); e.run(s, e); }; if (e.when) x.plan.push({ at: s.left * e.when, run: go }); else go(); }
  },
  step(s, dt) {
    const x = s.echoes; for (const p of x.plan.filter(p => s.dayTime >= p.at)) { x.plan.splice(x.plan.indexOf(p), 1); p.run(); if (s.phase !== 'combat') return; }
    for (const c of [...x.crews]) { if (c.o.hp <= 0 || (c.left -= dt) <= 0 || !s.allies.includes(c.o)) { x.crews.splice(x.crews.indexOf(c), 1); removeAlly(s, c.o, c.o.hp > 0); if (c.o.hp <= 0) notice(s, `${c.o.name} : repliés`, 'Ils se sont mis à l’abri'); continue; } c.work?.(s, c.o, dt); }
  },
  end(s) { const x = s.echoes; for (const c of x.crews) removeAlly(s, c.o, true); for (const p of x.props) dropProp(s, p); x.crews = []; x.props = []; x.plan = []; }
};
