// Le monde en une page (page 08 de la bible) : ce qui s'est passé, les trois questions que l'on pose toujours, et ce que raconte le jeu.
// after : chapitre qu'il faut avoir terminé pour que la ligne s'écrive. Une date ne révèle jamais ce que la campagne n'a pas encore dit.
export const DATES = [
  { id: 'D01', when: '2038', after: 0, text: 'Fondation d’Aeternum Corporation : énergie, biotechnologies, et de très belles brochures.' },
  { id: 'D02', when: '2041', after: 0, text: 'Genesis : un organisme qui répare les tissus en puisant dans un champ électrique.' },
  { id: 'D03', when: '2043', after: 12, text: 'Premiers essais humains. Iris signe.' },
  { id: 'D04', when: '2045', after: 7, text: 'Laboratoires souterrains, reliés par l’Aorte : un réseau ferré privé, sous la ville et dans la ville.' },
  { id: 'D05', when: '2046', after: 10, text: 'Souche G-OMEGA : les cellules se parlent d’un hôte à l’autre. Iris donne l’alerte. On la mute.' },
  { id: 'D06', when: '2047, jour J', after: 12, text: 'Rupture de confinement à Project Lazarus.' },
  { id: 'D07', when: 'J + 3', after: 0, text: 'La mégapole est touchée.' },
  { id: 'D08', when: 'J + 7', after: 0, text: 'Les institutions s’effondrent.' },
  { id: 'D09', when: 'J + 14', after: 0, text: 'Dernière évacuation. Terminal Zero ferme.' },
  { id: 'D10', when: 'J + 21', after: 0, text: 'Elena arme un wagon de maintenance. Les tourelles sur rail sont nées.' },
  { id: 'D11', when: 'J + 30', after: 0, text: 'Fondation d’Elysium, dans un dépôt de l’Aorte.' },
  { id: 'D12', when: 'J + 45', after: 0, text: 'Premiers mutants.' },
  { id: 'D13', when: 'J + 60', after: 0, text: 'L’escadron Valkyrie prend forme.' },
  { id: 'D14', when: 'J + 90', after: 0, text: 'Les colosses.' },
  { id: 'D15', when: 'J + 120', after: 0, text: 'Vous prenez le micro de la régulation. La campagne commence.' },
  { id: 'D16', when: 'J + 180', after: 19, text: 'Opération Omega.' }
];
export const ANSWERS = [
  { id: 'R01', after: 0, ask: 'Pourquoi des rails ?', text: 'L’Aorte relie tous les sites d’Aeternum. C’est le seul chemin praticable, et il mène aux coupables.' },
  { id: 'R02', after: 0, ask: 'Pourquoi des générateurs ?', text: 'Genesis se nourrit de champs électriques. Les générateurs attirent la horde et alimentent la riposte. On se bat donc toujours à côté de ce qui nous condamne.' },
  { id: 'R03', after: 0, ask: 'Pourquoi dix jours ?', text: 'Judgment est un satellite d’Aeternum. Sa fenêtre orbitale au-dessus d’un site dure dix jours, pas un de plus.' }
];
export const THEME = { id: 'T01', title: 'Tenir ensemble', text: 'En face, plus personne n’est seul, et plus personne ne choisit. Ici, on se dispute, on se trompe, et on reste. La question est la même à chaque arrêt : qu’est-ce qu’on accepte de perdre pour ne pas être seul ?' };
