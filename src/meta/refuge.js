// Ceux qu'on a sauvés travaillent au dépôt (page 11 de la bible) : civils, techniciens, médecins et gardes améliorent ses services.
// Rien de tout cela n'entre dans un siège : pas un point de dégât, seulement des prix plus doux et un entraînement mieux tenu.
export const HELP_STEPS = [100, 400, 900, 1500];
const T = (id, name, share, room, per, texts) => ({ id, name, share, room, per, texts });
export const TRADES = [
  T('techs', 'Techniciens', 0.07, 'Q03', { craft: -0.03 }, 'Atelier : améliorer une arme coûte {n} % de moins'),
  T('medics', 'Médecins', 0.03, 'Q11', { supplies: -0.05 }, 'Pharmacie : fournitures {n} % moins chères'),
  T('guards', 'Gardes', 0.1, 'Q04', { training: 0.1 }, 'Stand de tir : entraînement {n} % plus formateur'),
  T('civils', 'Civils', 0.8, 'Q14', { furniture: -0.05 }, 'Mobilier : {n} % moins cher, tout le monde rabote')
];
export const savedPeople = profile => profile.data.campaign.civilians.saved ?? 0;
export const helpLevel = profile => HELP_STEPS.filter(n => savedPeople(profile) >= n).length;
// Une règle : craft, supplies, furniture (part du prix) ou training (part d'expérience).
export const helpRule = (profile, key) => { const t = TRADES.find(o => key in o.per); return t ? Math.round(t.per[key] * helpLevel(profile) * 100) / 100 || 0 : 0; };
export const refuge = profile => { const level = helpLevel(profile), saved = savedPeople(profile); return { level, saved, next: HELP_STEPS[level] ?? null, trades: TRADES.map(t => ({ ...t, people: Math.round(saved * t.share), percent: Math.round(Math.abs(Object.values(t.per)[0]) * level * 100) })) }; };
