// Les 36 salles. open : chapitre où la salle est vraiment aménagée ; avant, on voit le chantier (raw).
// do : ce qu'on y fait (service ou mini-jeu). hue : couleur dominante, lamp : couleur de la lampe.
const r = (id, name, level, open, w, lamp, hue, act, raw, text) => ({ id, name, level, open, w, lamp, hue, act, raw, text });
export const LEVELS = ['Surface', '−1 Commandement', '−2 Recherche', '−3 Résidences', '−4 Loisirs', '−5 Réacteur'];
export const ROOMS = [
  r('Q01', 'Hangar', 0, 1, 10, '#ffd9a0', '#5b6470', null, 'Un quai, des bâches et une cafetière.', 'Les convois arrivent ici. Le premier wagon armé y garde sa place, même quand il gêne.'),
  r('Q02', 'Garage', 0, 1, 8, '#ffb45e', '#7a5a3a', 'shop:garage', 'Une fosse, un cric, Bruno.', 'Bruno vend les plateformes et refuse de vendre celles qui « ne sont pas prêtes à vous rencontrer ».'),
  r('Q03', 'Atelier', 0, 3, 8, '#ff9a4d', '#6a5648', 'craft', 'Un établi sauvé des eaux.', 'Tout s’améliore de +0 à +10, sans échec ni casse. Elena y tient plus qu’à ses gants.'),
  r('Q04', 'Stand de tir', 0, 1, 8, '#ffe2b8', '#4c5a55', 'game:MG09', 'Trois bouteilles sur une rambarde.', 'Cinq épreuves, des cibles en tôle et un tableau que Raven nettoie elle-même.'),
  r('Q05', 'Commandement', 1, 1, 10, '#ffcf8a', '#3f4c66', 'campaign', 'Une table, une carte, le micro de Marcus.', 'Marcus y lit chaque matin les noms des trains, même de ceux qui ne passent plus.'),
  r('Q06', 'Salle tactique', 1, 2, 8, '#9fd2ff', '#2f4a62', 'factions', 'Un drap et des punaises.', 'Une table lumineuse où la ville tient en modèle réduit. Victoria y déplace les pions du bout des doigts.'),
  r('Q07', 'Armurerie', 1, 3, 8, '#ffd08a', '#545048', 'shop:arsenal', 'Des caisses empilées, un cadenas.', 'Vincent connaît l’histoire de chaque arme et le prix de son silence.'),
  r('Q08', 'Entrepôt', 1, 3, 8, '#ffe0b0', '#6b5d48', 'shop:rare', 'Des palettes et beaucoup d’optimisme.', 'Dimitri y tient son marché rare, entre deux colonnes de conserves.'),
  r('Q09', 'Laboratoire biologique', 2, 9, 8, '#bff5dc', '#2f5a50', 'shop:labo', 'Une porte condamnée. On entend un frigo.', 'Le Dr Weiss y étudie Genesis derrière trois vitres et un ficus.'),
  r('Q10', 'Laboratoire robotique', 2, 11, 8, '#c5ffe6', '#3b6a60', null, 'Des caisses marquées « bras, gauche ».', 'Les drones de Mei s’y réparent entre eux quand elle dort. Elle fait semblant de ne pas le savoir.'),
  r('Q11', 'Infirmerie', 2, 2, 8, '#e4fbff', '#5f8d92', 'clinic', 'Quatre lits de camp et Alice.', 'Rebecca, Alice, Nadia, Thomas et Gabriel s’y relaient. Une chaise est réservée à qui ne veut pas dire pourquoi il vient.'),
  r('Q12', 'Recherche', 2, 4, 8, '#ffe9b5', '#3c5d58', 'research', 'Un tableau noir sans craie.', 'Soixante projets, six branches, jamais d’attente. Un tableau pour les idées, un autre pour les idées de Mei.'),
  r('Q13', 'Dortoir', 3, 1, 7, '#ffc98f', '#5a4a52', null, 'Des lits superposés et des rideaux de fortune.', 'Il y a toujours un lit fait d’avance. C’est la règle de Martha.'),
  r('Q14', 'Résidences', 3, 4, 8, '#ffd7a8', '#6a4c5c', 'homes', 'Un couloir de compartiments vides.', 'Vingt portes, vingt noms. Certaines s’ouvrent plus vite que d’autres.'),
  r('Q15', 'Cantine', 3, 1, 8, '#ffd694', '#7a6040', 'board', 'Une cafetière et onze tasses.', 'Le tableau noir y annonce le menu et l’humeur du jour. Le menu est plus fiable.'),
  r('Q16', 'Cuisine', 3, 2, 7, '#ffe1a8', '#8a6a4a', 'game:MG11', 'Un réchaud, une casserole, une dispute.', 'Vingt recettes, sept casseroles et une liste de volontaires pour la vaisselle, toujours blanche.'),
  r('Q17', 'Salon', 3, 1, 8, '#ffbe8a', '#7a4656', 'duos', 'Un canapé tiré d’un wagon de première classe.', 'On y parle à deux, à trois, ou pas du tout. Le canapé a une place que personne ne réclame.'),
  r('Q18', 'Bibliothèque', 3, 4, 7, '#ffcf80', '#5c3f33', 'archives', 'Un carton de romans mouillés.', 'Les archives d’Aeternum, les romans de Scarlet, et le registre des prêts tenu à la plume.'),
  r('Q19', 'Dressing', 4, 3, 7, '#ffc4d8', '#8a4a68', 'wardrobe', 'Une barre et trois cintres.', 'Trois cents tenues, un seul miroir honnête.'),
  r('Q20', 'Boutique', 4, 3, 7, '#ffd0b8', '#94506a', 'shop:glamour', 'Une valise ouverte sur un tapis.', 'Rose y vend de l’élégance. « La fin du monde n’excuse pas l’ourlet. »'),
  r('Q21', 'Coiffure', 4, 6, 6, '#ffe0c8', '#7c5a78', 'shop:hair', 'Une chaise, des ciseaux, une promesse.', 'Hana coupe, tresse et écoute, dans cet ordre ou dans un autre.'),
  r('Q22', 'Beauté', 4, 6, 6, '#ffd2dc', '#90506e', 'shop:beauty', 'Un miroir fêlé, bien éclairé.', 'Ruby prétend qu’un rouge à lèvres se choisit comme un calibre.'),
  r('Q23', 'Studio photo', 4, 7, 7, '#fff0dc', '#4e4a5a', 'game:MG04', 'Un drap blanc et deux lampes de chantier.', 'Trente défis au mur. On y cadre les gens comme ils voudraient qu’on se souvienne d’eux.'),
  r('Q24', 'Piscine', 4, 7, 9, '#bff2ff', '#2b8a98', 'game:MG01', 'Une citerne et une échelle.', 'Une ancienne citerne d’eau claire, du sable de fret et un filet de volley.'),
  r('Q25', 'Spa', 4, 11, 6, '#ffcba0', '#6a5a50', 'rest', 'Une baignoire en fonte, très demandée.', 'La règle du spa tient en un mot, affiché en huit langues : chut.'),
  r('Q26', 'Sources thermales', 4, 13, 7, '#ffd0a0', '#4d6a68', 'rest', 'De la vapeur sort d’une fissure.', 'De l’eau chaude depuis le réacteur, dit-on. Iris a vérifié deux fois.'),
  r('Q27', 'Fitness', 4, 5, 7, '#fff0a8', '#4a5f86', 'game:MG08', 'Deux bidons et une barre.', 'Sasha y affiche un programme par personne. Celui de Luna est surtout dessiné.'),
  r('Q28', 'Arcade', 4, 1, 8, '#ff9fd0', '#4a2f5a', 'shop:arcade', 'Une borne qui marche une fois sur deux.', 'Six bornes, une pince honnête et Mia, qui échange les jetons contre des lots.'),
  r('Q29', 'Karaoké', 4, 8, 7, '#ff8fb8', '#5a2f4e', 'game:MG05', 'Un micro sans fil. Au sens propre : le fil manque.', 'Rien n’y est enregistré. C’est écrit sur la porte, et sur le micro.'),
  r('Q30', 'Nightclub', 4, 9, 8, '#ff7fb0', '#2f3a66', 'game:MG02', 'Une boule à facettes dans du papier journal.', 'Le sol s’allume au rythme de la musique. Roxanne règle les basses au ressenti, la main sur l’enceinte.'),
  r('Q31', 'Maid café', 4, 12, 7, '#ffdcb0', '#8a5a5a', 'game:MG03', 'Trois tables et une nappe à carreaux.', 'Lola dirige la salle comme une scène. Les concours de mode s’y jugent à la cohérence, jamais aux mensurations.'),
  r('Q32', 'Casino d’arcade', 4, 12, 7, '#ffcf60', '#6a2f3e', 'game:MG12', 'Une table de cartes et des boutons de culotte.', 'Jetons fictifs, adresse réelle. Rien ici ne s’achète avec de l’argent.'),
  r('Q33', 'Jardin', 4, 10, 9, '#fff2b0', '#4f7f4a', 'rest', 'Un pot de basilic, gardé par tour.', 'Un dôme, de la vraie terre et trois citronniers. Martha y fait classe aux volontaires de tout âge.'),
  r('Q34', 'Trophées', 4, 5, 6, '#ffd88a', '#5a4a34', 'trophies', 'Une étagère vide, déjà époussetée.', 'Tout ce qu’on a rapporté, et les noms de ceux qui l’ont rapporté.'),
  r('Q35', 'Cinéma', 4, 10, 8, '#ffb08a', '#5e2732', 'festivals', 'Un drap tendu et un projecteur à manivelle.', 'Les festivals s’y rejouent toute l’année. Le pop-corn est rationné, les fins heureuses non.'),
  r('Q36', 'Réacteur secret', 5, 14, 16, '#8fe6ff', '#2a3a44', 'reactor', 'Une trappe soudée. Le sol est tiède.', 'Le réacteur d’Aeternum, encore tiède. C’est ici que se prendra la dernière décision.')
];
export const room = id => ROOMS.find(x => x.id === id);
