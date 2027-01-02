// Les trains que Marcus lit chaque matin au micro. Trois par jour, dans l'ordre : il faut huit matins pour entendre toute la grille.
const T = (id, text) => ({ id, text });
export const TRAINS = [
  T('G01', 'Le 7 h 42 pour Terminal Zero, voie 1. Il a deux ans de retard. On le lit quand même.'),
  T('G02', 'L’Aubépine, direct pour la côte, voie 3. Voiture-bar fermée, cafetière ouverte.'),
  T('G03', 'L’omnibus de 8 h 10, voie 2. Il s’arrêtait partout, et personne ne s’en plaignait assez.'),
  T('G04', 'Le Merle, départ 6 h 05. Les ouvriers du port y dormaient debout. Le Merle attendait qu’ils se réveillent.'),
  T('G05', 'La Navette de Mercy, toutes les vingt minutes. Rebecca la prenait à 5 h 40, côté fenêtre.'),
  T('G06', 'Le 9 h 00 pour nulle part, voie 5. C’est le wagon d’Elena. Il est à l’heure.'),
  T('G07', 'Le Grand Cormoran, train de nuit, douze voitures. Onze sont rentrées. On garde la voie libre.'),
  T('G08', 'Le 20 h 26 des cours du soir, pour les élèves adultes de Martha. Terminus : le jardin.'),
  T('G09', 'La Tortue, fret lent, voie 6. Conserves, sable, et un piano que personne n’a commandé.'),
  T('G10', 'Le Vif-Argent de 7 h 15. Il n’a jamais été en avance. Il aimait qu’on le croie.'),
  T('G11', 'Le 11 h 11 pour le mont Blackwood, arrêt facultatif. Faites signe au conducteur. Il répondra peut-être.'),
  T('G12', 'La Marguerite, voiture unique, ligne 14. Son conducteur roule encore. Salut à lui.'),
  T('G13', 'Le Postal de 4 h 50. Deux cents lettres à bord, dont une sans adresse. On la garde ici.'),
  T('G14', 'L’Étoile polaire, tous les jeudis. Freya confirme qu’un quai l’attend toujours là-bas.'),
  T('G15', 'Le 12 h 30 des amoureux, voie 4. C’était son surnom. L’horaire officiel disait « mixte ».'),
  T('G16', 'La Rame grise, sans numéro. Elle passait la nuit, sans feux. Nous savons maintenant pour qui.'),
  T('G17', 'Le Tisserand, trois correspondances. Si vous en ratez une, attendez. Quelqu’un attendra avec vous.'),
  T('G18', 'Le 6 h 58 de Precinct 13. Toujours plein, toujours silencieux. Lisez-le debout.'),
  T('G19', 'La Baleine, convoi citerne, voie 7. Ne pas fumer sur le quai. Morgan, je parle à tout le monde.'),
  T('G20', 'Le Dernier Métro, 0 h 47. Il part après le générique, c’est promis au cinéma.'),
  T('G21', 'Le 7 h 03 des nouveaux. Personne n’est jamais né ici, mais tout le monde y est arrivé un matin.'),
  T('G22', 'L’Hirondelle, aller simple devenu aller-retour. Merci à celle qui a changé la plaque.'),
  T('G23', 'Le 8 h 47, supprimé. Motif : fin du monde. Réclamations au guichet 2, avec le sourire.'),
  T('G24', 'Et le vôtre. Il n’a pas de numéro, pas d’horaire, et il part quand vous voulez. Bonne journée, Elysium.')
];
