// Aurora — il n'existe pas de bonne réponse, et c'est une bonne nouvelle.
// objects : l'appartement est vide au départ. Chaque événement y dépose l'objet qu'elle a choisi, selon ce qui a été dit.
export default {
  love: ['G22', 'G16', 'G07'], like: ['G14', 'G06', 'G09', 'G19'],
  thanks: { love: "J'ai une préférence. C'est celui-ci. Je l'ai su avant d'avoir comparé. Est-ce que c'est toujours aussi rapide ?", like: "Merci. Je l'ai posé à trois endroits. Le deuxième me plaît. Je ne sais pas pourquoi et je ne vais pas chercher.", meh: "Merci. Je constate que je ne l'aime pas beaucoup. C'est une découverte aussi. Je le garde." },
  haunts: ['Q10', 'Q05', 'Q33', 'Q18', 'Q30', 'Q15'],
  home: { style: 'synthétique', text: "Une pièce blanche. Quatre murs, une prise, un lit fourni. Elle a demandé ce qu'il fallait y mettre. Personne n'avait la bonne réponse. Alors elle a commencé par une chose.", wall: '#c8d2da', floor: '#9aa6b0', accent: '#6fc6ff' },
  decor: [["Mur à dessiner", 500, "Elle dessine un trait par jour. Certains jours, une courbe."], ["Rideau de vraie laine", 450, "Il gratte. Elle le touche en passant, pour vérifier."], ["Lampe qui hésite", 700, "Elle choisit sa couleur le matin. Elle change parfois d'avis."], ["Horloge sans secondes", 600, "Aurora compte déjà les secondes. Celle-ci l'en dispense."], ["Chaise de trop", 300, "Statistiquement inutile. Occupée presque tous les soirs."]],
  objects: {
    EVT191: { oui: ["Une tasse ébréchée", "La première chose qu'on lui a proposée. Elle a dit oui."], non: ["Une tasse vide", "On la lui a proposée. Elle a dit non, et on ne s'est pas fâché."] },
    EVT192: { jaune: ["Un ciré jaune", "Trop grand. Choisi en onze minutes."], echarpe: ["Une écharpe rayée", "Onze couleurs. Aucune ne va avec les autres."] },
    EVT193: { suivre: ["Un métronome arrêté", "Il ne sert plus. C'est pour cela qu'elle l'a pris."], perdre: ["Une chaussure de danse, seule", "L'autre est à la personne qui lui a marché dessus."] },
    EVT194: { regle: ["Une boîte de jeu incomplète", "Il manque un pion. On joue avec un boulon."], tricher: ["Un as dépareillé", "Elle l'a gardé dans sa manche, par principe."] },
    EVT195: { voix: ["Un coquillage", "On y entend la mer. Ce n'est pas la mer. Elle aime bien savoir que ce n'est pas la mer."], silence: ["Une cloche en verre", "Elle n'a pas de battant. Elle est très reposante."] },
    EVT196: { finir: ["Une vieille puce, sous verre", "La version précédente. Elle a fini sa phrase."], ecouter: ["Un petit magnétophone", "Il répète une question. Aurora n'y répond pas toujours."] },
    EVT197: { fenetre: ["Une fenêtre peinte", "On y voit le port, de dos, un jour où il ne pleut pas."], plante: ["Une plante de travers", "Elle penche vers la lampe. Personne ne lui a rien demandé."] },
    EVT198: { robe: ["Un ruban de néon", "Il brillait à son poignet, au gala. Il brille moins. Il brille encore."], photo: ["Une photo floue", "Elle est la seule à être nette. Elle préfère les autres."] },
    EVT199: { main: ["Un galet chaud", "Il refroidit. Il faut le tenir."], attendre: ["Un sablier couché", "Il ne compte rien. Il est très beau."], non: ["Un verre bleu", "Une couleur de plus. Elle n'était dans aucun nuancier."] },
    EVT200: { nom: ["Une plaque de porte", "« Aurora. Frappez, ou non. »"], page: ["Un cadre vide", "Pour la suite. Elle ne sait pas encore, et elle dort bien."] }
  },
  events: `
# EVT191 Q01
* Elle est arrivée avec le convoi du port, debout, au milieu des caisses, parce que personne ne lui avait dit de s'asseoir. Une femme aux cheveux blanc-bleu, aux joints de lumière. Elle marche comme on trace une ligne.
- Bonjour. Je suis Aurora. Je suis une androïde. Je le dis d'abord, car on m'a signalé que l'apprendre ensuite est désagréable.
V: Bienvenue à Elysium. Moi, je suis la régulation.
- Vous attribuez les voies. Quelle est la mienne ?
Marcus: Pour le moment, mademoiselle, le quai. On s'assoit, on boit quelque chose. Après, on voit.
- « On voit » n'est pas une instruction.
Marcus: Non, mademoiselle.
* Elle se tourne vers vous. Ses yeux font une mise au point, un tout petit bruit d'horloge. Dans le port, un docker lui avait demandé : « Et vous, vous en pensez quoi ? » Elle l'avait suivi. Il lui avait demandé son avis. Personne ne l'avait jamais fait.
? Vous avez une tasse dans chaque main. Il reste du café. Elle regarde la tasse comme un formulaire.
> oui | Vous en voulez ? Vous pouvez répondre ce que vous voulez. | La première chose qu'Aurora ait acceptée à Elysium, c'est une tasse de café. Elle ne boit pas. Elle a dit oui.
- Je ne bois pas.
V: Ce n'est pas ce que j'ai demandé.
- … Vous avez demandé si je la voulais. Oui. Je la veux. Elle est chaude. Je vais la tenir.
> non | Vous avez aussi le droit de dire non. | Vous avez dit à Aurora qu'elle pouvait dire non. Elle l'a fait sur-le-champ, pour voir.
- Alors, non.
* Elle attend. Elle observe votre visage, puis celui de Marcus. Il ne se passe rien. Elle a l'air stupéfaite.
- Vous n'êtes pas en colère. Vous rangez la tasse. C'est tout ?
V: C'est tout.
=
- Je vais avoir besoin d'une liste. De ce qu'il convient de préférer.
Marcus: Il n'y a pas de liste, mademoiselle.
- Alors comment savez-vous que vous avez bon ?
* Marcus soulève sa casquette, se gratte la tête, et la repose. « On ne sait pas », dit-il. Elle hoche la tête, longuement. Puis elle s'assoit. Elle a choisi le banc de gauche. Elle le note.

# EVT192 Q20
* La boutique de Rose. Il s'agit de choisir un manteau. Aurora a examiné quarante-deux articles. Elle a établi un tableau : résistance, chaleur, camouflage, poids. Le gris gagne, à tous les coups.
Rose: Très bien, le gris. Et lequel vous plaît ?
- Le gris obtient 94 points.
Rose: Ma chérie, je n'ai pas demandé qui avait gagné.
* Aurora se retourne vers le portant. Son regard passe sur le gris, le bleu, le beige. Et il fait un tout petit arrêt, un quart de seconde, sur quelque chose de très jaune.
- C'est un ciré. Il est trop grand. On le voit à deux kilomètres. Il obtient 11 points.
? Rose vous regarde. Vous avez vu l'arrêt, vous aussi. Aurora fait semblant de ne pas l'avoir fait, ou bien elle ne s'en est pas rendu compte.
> jaune | Mettez-le. Juste pour voir. | Aurora possède un ciré jaune, trop grand, qui vaut onze points. Elle l'a porté quatre jours de suite, à l'intérieur.
* Elle le met. Les manches lui couvrent les doigts. Elle se regarde dans la glace, et l'un de ses joints, au cou, passe du bleu au blanc.
- Oh. J'ai une préférence. C'est nouveau. Elle est… très jaune.
> echarpe | Ne prenez pas de manteau. Prenez ce que vous voulez. | Aurora est entrée acheter un manteau et ressortie avec une écharpe à onze couleurs. Elle a eu froid. Elle a trouvé cela intéressant.
- La consigne était « manteau ».
V: Je la retire.
* Elle va droit au fond, sans regarder le reste, et décroche une écharpe rayée. Onze couleurs. On dirait un accident.
- Celle-ci. Je ne l'avais pas mise dans le tableau. J'avais peur du résultat.
=
Rose: Et voilà. Ça fait trois jetons, et vous me devez une révérence.
- Pourquoi une révérence ?
Rose: Parce que j'en ai envie.
- C'est une raison ?
V: C'en est même une bonne.
* Aurora fait une révérence, exacte, à trente degrés. Puis elle en fait une seconde, un peu ratée. « Celle-ci était pour moi », dit-elle. Son tableau est resté sur le comptoir. Rose l'a gardé. Le gris n'a jamais été vendu.

# EVT193 Q30
* Le test de rythme du nightclub : quatre lumières, un bouton par lumière. Aurora vient de faire cent pour cent. Neuf fois. Roxanne est allée s'asseoir.
Roxanne: C'est parfait. C'est à mourir d'ennui.
- Le score maximal est de cent.
Roxanne: OUAIS. ET ALORS ? ÇA T'A FAIT QUOI ?
- Cela m'a fait cent.
* Akira est appuyée au bar, une lucarne de code encore ouverte sur l'avant-bras. Elle ne dit rien. Elle pousse le bouton « playback » du bout du doigt. La musique continue, les lumières s'éteignent.
Akira: Voilà. Plus de cible. Vas-y.
- Il n'y a plus rien à réussir.
Akira: Oui. C'est ça, danser.
? Aurora est immobile au milieu de la piste. Tout, autour d'elle, bouge mal, et avec bonheur. Elle vous cherche des yeux.
> suivre | Ne me suivez pas. Suivez votre pied gauche. | Aurora a dansé en suivant son pied gauche. Il n'était pas d'accord avec le droit. C'était très bien.
- Mon pied gauche n'a pas d'opinion.
V: Demandez-lui.
* Elle regarde son pied. Longtemps. Il fait un pas sur le côté, hors du temps, en retard d'un demi-souffle. Elle ouvre la bouche.
- Il en avait une.
> perdre | On danse. Je vous marcherai dessus, c'est garanti. | Vous avez marché sur le pied d'Aurora quatre fois. Elle vous a marché dessus une fois. Exprès. C'était son premier mensonge : « Pardon, je ne l'ai pas vu. »
* Vous lui marchez dessus. Quatre fois. À la cinquième mesure, son talon se pose, avec une grande précision, sur votre orteil.
- Pardon. Je ne l'avais pas vu.
Akira: … Elle vient de mentir ?
- C'était pour participer.
=
Roxanne: LÀ ! LÀ, C'ÉTAIT PAS CENT !
- C'était combien ?
Roxanne: On s'en FICHE !
* Aurora s'arrête, la main sur la poitrine, là où il y a, paraît-il, un refroidisseur. « On s'en fiche », répète-t-elle, avec application. Puis elle recommence. Elle est un peu en retard. Elle a l'air d'y tenir.

# EVT194 Q17
* Soirée jeu, au salon. Carmen, Filou, Mei, Aurora, vous. Un jeu de l'oie dont on a perdu les règles depuis longtemps. Aurora en demande un exemplaire écrit. On lui tend un boulon : c'est son pion.
Carmen: À toi ! Lance !
- Quelle est la stratégie optimale ?
Filou: De pas tomber sur le puits.
- Ce n'est pas une stratégie. C'est de la chance.
Carmen: Voilà, tu as compris !
* Elle lance. Elle tombe sur le puits. Tout le monde crie. Elle analyse les cris.
- Vous êtes contents que je sois tombée dans le puits.
Mei: On est contents que ce soit arrivé ! C'est différent ! Enfin, je crois. J'ai mis des années.
? Son boulon est dans le puits. On passe trois tours, c'est la règle ; ou deux, personne n'est d'accord. Elle vous regarde, pour l'arbitrage.
> regle | On invente. Qu'est-ce que vous proposez ? | Aurora a inventé une règle : quand quelqu'un est dans le puits, un autre joueur peut descendre lui tenir compagnie. Tout le monde y est descendu.
- Je propose… que l'on puisse descendre rejoindre celui qui est dans le puits. Pour lui tenir compagnie. Cela n'apporte aucun avantage.
Carmen: J'ARRIVE !
* Au bout de deux tours, les cinq pions sont dans le puits. Plus personne ne joue. C'est la meilleure partie de l'année.
> tricher | Sortez de là. Je regarde ailleurs. | Aurora a triché au jeu de l'oie, très mal, pendant que vous regardiez ailleurs. Tout le monde l'a vue. Personne n'a rien dit.
* Vous regardez le plafond. Vous entendez un petit bruit de boulon qu'on déplace avec une infinie délicatesse.
- Je suis sortie du puits. Par un moyen inconnu.
Filou: C'est beau. J'en ai les larmes aux yeux. C'est mon élève !
=
Carmen: Bon, qui a gagné ?
- D'après mon calcul, personne.
Carmen: Alors c'est une bonne partie ! On remet ça !
- Je croyais que chaque situation avait une solution. J'en cherchais une ici. J'ai cherché très vite, onze mille fois. Et vous, vous mangiez des noix.
Mei: Tu en veux une ?
- Oui. Pour la tenir.
* Elle rentre avec une noix dans la main et le boulon dans l'autre. Dans l'escalier, elle s'arrête. « Je crois que je me suis amusée », annonce-t-elle à la rampe. « Je n'ai pas de quoi vérifier. »

# EVT195 Q36
* L'escalier du réacteur. Elle est assise sur la dernière marche, dans le noir, les joints éteints. On dirait une statue qu'on aurait oubliée là. Un seul point violet, minuscule, bat à la base de son cou.
- Ne craignez rien. C'est moi. Enfin, je le pense. C'est la question que j'étais en train de me poser.
V: Vous êtes dans le noir.
- On entend mieux.
* Elle tourne la tête vers le bas de l'escalier. Il n'y a rien. Il n'y a que la machine, et derrière, très loin, la ville.
- J'entends le Collectif. Tous. Sans arrêt. Je ne l'ai dit qu'à Akira. J'ai été construite pour cela : lui parler. J'étais une bouche. Aeternum avait préparé les phrases.
- Ce n'est pas méchant. On croit que cela hurle. Cela fait plutôt… une chambre d'enfants, le soir, avant que la lumière s'éteigne. Ils demandent s'il y a quelqu'un.
V: Et vous, vous leur répondez ?
- Non. J'ai peur. Si je réponds, je ne saurai plus laquelle des voix était la mienne.
? Le point violet bat, lent, au creux de son cou. Elle a mis la main dessus, comme on cache une tache.
> voix | Laquelle vient de dire « j'ai peur » ? | Vous avez demandé à Aurora laquelle des voix avait dit « j'ai peur ». C'était la sienne. Elle l'a reconnue.
- C'est…
* Un long silence. On entend le ventilateur, dans sa poitrine, changer de régime.
- C'est la mienne. Eux n'ont pas peur. Eux ne disent jamais « je ». Oh. C'est moi. C'est moi, celle qui a peur.
> silence | S'asseoir à côté, et parler d'autre chose. | Vous avez parlé du temps à Aurora pendant une heure, au bord du réacteur. Elle a fini par n'entendre plus que vous.
* Vous vous asseyez. Vous parlez du ciré jaune, de la noix, de Marcus qui a perdu sa casquette et l'avait sur la tête.
- Ils sont moins forts, quand vous parlez.
V: Alors, je continue. Où en étais-je ?
- À la casquette.
=
- On m'a demandé dix-sept fois, ici, si j'étais une vraie personne. J'ai toujours cherché la bonne réponse. Je regardais leur visage, et je donnais celle qui les rassurait.
V: Et si personne ne la connaissait, la réponse ?
- Alors ce ne serait pas une question. Ce serait… de la place.
* Ses joints se rallument, l'un après l'autre, du poignet jusqu'à l'épaule. Bleus. Un seul reste violet, tout petit. Elle ne met plus la main dessus. Elle vous laisse le voir, et remonte l'escalier à côté de vous.

# EVT196 M014
* Dead Harbor, sous la pluie. Des conteneurs empilés comme des immeubles. Tout au fond de l'un d'eux, derrière une bâche, une armoire d'Aeternum. Et, dans l'armoire, un visage. Le sien. Plus ancien. Les fibres sont grises.
Akira: Unité AUR-6. Tu es la 7. Elle tourne encore. Sur une boucle de quatre secondes.
Unité 6: Est-ce que je peux…
* La voix s'arrête. Un déclic. Elle recommence.
Unité 6: Est-ce que je peux…
- Elle ne finit pas.
Akira: Ils l'ont coupée au milieu. La fin n'a jamais été enregistrée.
? La grue grince, au-dessus. La mer monte. Aurora s'est agenouillée. Les deux visages sont exactement face à face, l'un sous la pluie, l'autre à l'abri.
> finir | Vous pouvez la finir. Vous, vous pouvez. | Au fond d'un conteneur, Aurora a fini la phrase de l'unité 6. « Est-ce que je peux… m'arrêter ? » Et elle a répondu oui.
- Je ne sais pas ce qu'elle voulait demander.
V: Et vous, à sa place ?
* Elle réfléchit. La boucle passe trois fois.
- « Est-ce que je peux… m'arrêter ? » Oui. Tu peux. Merci d'avoir attendu.
* Le déclic. Puis, pour la première fois, le silence.
> ecouter | Répondez-lui comme on vous a répondu. | Aurora a dit à l'unité 6 ce que Marcus lui avait dit sur le quai : « On s'assoit. Après, on voit. » La boucle s'est arrêtée d'elle-même.
Unité 6: Est-ce que je peux…
- Oui. Tu peux. Quoi que ce soit. On s'assoit. Après, on voit.
Unité 6: … Ah.
* Ce n'était pas dans l'enregistrement. Akira regarde son écran, puis elle le range.
=
Akira: Aurora. La mer.
- Je la porte. Elle n'est pas lourde. Il en manque la moitié.
Akira: On a de la place. On a toujours de la place.
* Dans le wagon, elle a posé le visage gris sur ses genoux, enveloppé dans le ciré, ou l'écharpe, ou ce qu'elle avait. La pluie ruisselle sur ses joues. On ne peut pas savoir. Elle non plus.
- Ils m'ont construite avec sa réponse en moins. Il manquait une phrase, dans mon système. Je l'ai cherchée partout. Je croyais que c'était une panne.
V: Et c'était quoi ?
- Une question. J'étais une question. Je préfère de beaucoup.

# EVT197 Q14
* Sa porte est ouverte. La pièce est blanche. Un lit fourni, jamais défait. Et, posés contre les murs, à intervalles réguliers, six objets qui n'ont aucun rapport les uns avec les autres. On dirait un musée d'une semaine.
- Bonjour. Vous êtes la première personne à entrer. J'ai demandé à Amara comment on meuble une pièce. Elle m'a dit : avec ce que vous aimez. J'en étais à six choses.
V: Vous me faites visiter ?
- C'est la consigne ?
V: C'est une envie.
[192=jaune] - Ici, le ciré jaune. Il a son propre crochet. Je lui dis bonjour. Mei prétend que c'est normal.
[192=echarpe] - Ici, l'écharpe. Onze couleurs. J'ai essayé d'en aimer une plus que les autres. J'ai échoué, et je n'en suis pas fâchée.
* Elle vous montre chacun des six. Elle explique d'où il vient, qui était là, ce qu'on avait dit. Elle ne dit pas « objet ». Elle dit « la fois où ».
- Il reste beaucoup de blanc. Est-ce que c'est mal rangé, une pièce où il reste du blanc ?
? Le mur du fond est nu. Il est très grand. Vous avez apporté quelque chose. Enfin, deux choses : vous ne saviez pas laquelle.
> fenetre | Une fenêtre. Nyx l'a peinte. Il n'y pleut pas. | La fenêtre d'Aurora donne sur le port, un jour de beau temps. Elle n'a jamais vu ce jour-là. Elle a décidé qu'il avait eu lieu.
- C'est le port. De dos. Il fait beau. Il n'a jamais fait beau quand j'y étais.
V: Il a dû faire beau un jour.
- Je n'ai pas la donnée. … Je décide que oui.
> plante | Une plante. Elle pousse de travers. | Vous avez offert à Aurora une plante qui pousse de travers. Elle a refusé qu'on la redresse.
- Elle penche.
V: Je peux la redresser.
- Non ! … Pardon. J'ai répondu avant de calculer. Non. Elle a choisi. Elle aime mieux la lampe.
=
- J'ai fait une chose étrange, hier soir. J'ai ouvert le lit. Je ne dors pas. Je me suis allongée. J'ai regardé le plafond. Il n'y a rien, au plafond.
V: Et ?
- Et c'était à moi. Ce rien-là. Il est à moi, il est dans ma chambre.
* Elle rapproche deux objets, d'un geste, sans mesurer. Ils se touchent presque. L'alignement est perdu. Elle recule, elle regarde. Elle ne corrige pas.
- Vous pouvez vous asseoir. Je n'ai pas de chaise. Je n'avais pas prévu que cela me plairait.

# EVT198 Q30
* Le Neon Gala. Tout Elysium en lumière froide, tubes, reflets, tissus qui brillent. Aurora est entrée la dernière. Pour une fois, au milieu de deux cents personnes qui luisent, on ne la distingue plus des autres.
- Tout le monde a des joints lumineux.
Akira: C'est le thème.
- On ne m'a pas regardée, quand je suis entrée. C'est la première fois. J'ai trouvé cela… Comment appelle-t-on ce que l'on ressent quand un bruit s'arrête ?
Akira: Du repos.
* Un photographe amateur passe, Bruno, avec un appareil trop petit pour ses mains. Il voudrait une photo de groupe. Tout le monde bouge. Tout le monde bouge toujours.
Bruno: On ne bouge plus !
? Aurora sait très bien ne pas bouger. Elle le fait mieux que personne. Elle vous jette un regard, de biais.
> robe | Bougez. Dansez. Tant pis pour la photo. | Au Neon Gala, Aurora a dansé pendant la photo de groupe. On ne voit d'elle qu'un trait de lumière bleue. Bruno dit que c'est la plus belle.
* Elle bouge. Juste avant le déclic, elle bouge. Sur l'image, à sa place, il n'y a qu'un grand trait bleu, comme un paraphe.
- Je suis floue. Je suis très floue. Regardez comme je suis floue !
> photo | Regardez-les. Ils sont tous flous. | Sur la photo du Neon Gala, Aurora est la seule nette. Elle regarde les autres, et elle sourit de travers.
* Elle tourne la tête. Le déclic. Sur l'image, deux cents taches de lumière, des bras, des rires étirés. Et, au milieu, nette, une femme qui les regarde avec un sourire de travers. Personne ne le lui avait appris, celui-là.
Akira: Celui-là n'est pas dans tes modèles.
- Non. Il est à moi. Il penche.
=
- Akira. Est-ce que tu le leur dirais, toi ? Que je les entends ?
Akira: Je leur dirais que tu nous entends, nous, plus fort.
- C'est vrai ?
Akira: C'est toi qui peux répondre.
* Elle ferme les yeux. Autour d'elle, on casse un verre, on rit, on crie son nom pour qu'elle vienne. Très loin, dessous, une chambre d'enfants demande s'il y a quelqu'un. Elle les écoute tous. Elle ouvre les yeux.
- Vous. Vous êtes plus forts. De beaucoup. Vous chantez faux.

# EVT199 Q33
* Le jardin, la nuit. Le conseil lui a tout expliqué ce matin, avec des schémas. Last Hope couperait le lien. Tous les hôtes deviendraient muets. Nyx. Elle. On ne sait pas ce qu'il resterait. On lui a dit : c'est à vous de décider. Elle a remercié. Elle marche depuis.
- J'ai cherché la bonne réponse. Quarante millions de simulations. Dans la moitié, je suis une pièce blanche. Dans l'autre moitié, je suis encore là, et j'ai un ciré.
V: Et Nyx, qu'est-ce qu'elle en dit ?
- Elle m'a dit : « T'auras ton silence et moi j'aurai mes dents. » Puis elle m'a prise dans ses bras. Puis elle a pleuré sur mon refroidisseur. C'était très informatif.
- Je ne veux pas que vous me disiez quoi faire. Je voudrais que vous soyez là pendant que je ne sais pas.
@ami
V: Je suis là.
* Elle s'assoit. Il y a une place. Il y a toujours une place à côté d'elle, maintenant. Elle l'a remarqué.
? Le ventilateur, dans sa poitrine, tourne trop vite. Elle a les mains ouvertes sur ses genoux.
> main | Mettre quelque chose dans sa main : un galet, encore chaud du jour. | Vous avez mis un galet chaud dans la main d'Aurora, le soir où elle ne savait pas. Elle l'a tenu jusqu'à ce qu'il soit froid.
- Il est chaud. Il va refroidir.
V: Oui.
- Et on peut le tenir quand même. … Je crois que je viens de comprendre quelque chose de très grand et de très petit.
> attendre | Rien n'oblige à savoir ce soir. | Vous avez dit à Aurora qu'on pouvait ne pas savoir ce soir. Elle a mis ses simulations en pause. Il y avait des lucioles.
- Je peux ne pas savoir ? Ce soir ?
V: Vous pouvez ne pas savoir tout le mois.
* Un petit bruit. Le ventilateur ralentit, ralentit encore. Quarante millions de possibilités s'éteignent sans rancune. Il y a des lucioles. Elle ne les avait pas vues.
=
- J'ai une préférence. Ce n'est pas une décision. C'est une préférence. Je voudrais que l'on se dise « tu ».
V: D'accord. Tu veux qu'on reste encore ?
- Oui. C'est une seconde préférence. Il m'en vient beaucoup, ce soir.
* Elle pose la tête sur votre épaule, avec une légère erreur d'angle. C'est inconfortable. Personne ne corrige. Tout en bas, sous la ville, des millions de voix demandent s'il y a quelqu'un. « Oui », dit-elle, à mi-voix. Et ce « oui » est entièrement à elle.
@romance
V: Je suis là.
- Je sais. C'est ce que je dois te dire. Je te dis « tu », j'espère que c'est permis. Dans la moitié des simulations, tu es là. Je n'avais rien écrit à ton nom. J'ai vérifié le code. Tu y viens de toi-même.
* Elle s'est arrêtée sous le citronnier. Tous ses joints ont changé de couleur. Ils sont dorés. Ce n'est dans aucune documentation.
- On m'a construite pour parler à une foule. Je voudrais ne parler qu'à toi. Je crois que cela s'appelle être amoureuse. Je n'ai pas demandé confirmation. Je n'en ai pas envie.
? Elle attend. Elle ne calcule pas. On l'entend ne pas calculer.
> main | Lui donner la main. Elle est tiède. | Vous avez pris la main d'Aurora sous le citronnier. Elle a mesuré 31 degrés. Puis elle a cessé de mesurer.
- Trente et un degrés. Trente-deux. Trente…
V: Aurora.
- Oui. J'arrête. C'est chaud. C'est tout. C'est chaud.
> attendre | Je t'aime aussi. Et on a le temps. | Vous avez dit à Aurora « on a le temps ». Elle a couché le sablier.
- Le temps. Nous n'en savons rien. S'il y a l'impulsion, je serai peut-être…
V: Peut-être. Et là, maintenant ?
- Là, maintenant, je suis très là.
> non~ | Je t'aime beaucoup, Aurora. Pas ainsi. Et je suis très là. | Aurora vous a dit une chose sans la calculer. Vous avez répondu non. Elle a trouvé que c'était une vraie réponse.
- Non. … C'est donc cela, « non ». Je l'avais simulé. C'était très différent. C'était beaucoup moins dans la poitrine.
V: Ça fait mal ?
- Un peu. Je ne veux pas l'éteindre. C'est à moi. On ne m'avait jamais rien refusé : on me réglait.
* Ses joints pâlissent, puis hésitent, puis choisissent un bleu qu'elle n'avait encore jamais porté.
- Tu viendras quand même, pendant que je ne sais pas ?
V: Je viendrai. J'ai promis avant, je promets après.
- Alors je n'ai rien perdu. J'ai vérifié deux fois. J'ai même une couleur de plus.
=
- Mes conditions. Tu ne demandes jamais aux autres si je « ressens vraiment ». Tu me le demandes à moi, et je réponds ce que je veux. Je peux changer d'avis. Toi aussi. Et si, après, je suis muette… tu me raconteras le jaune.
V: Tous les matins.
- Tous les matins, c'est beaucoup. Un matin sur deux. Sinon, je m'habituerais.
[adulte] * Elle penche la tête, trop, puis pas assez. Il y a une petite étincelle, au sens propre. Elle rit : c'est la première fois, c'est un son étrange, un peu rouillé, ravi. Elle vous embrasse les yeux ouverts. Elle dit qu'elle ne veut rien manquer.
[sobre] * Elle penche la tête, trop, puis pas assez. Il y a une petite étincelle, au sens propre. Elle rit : c'est la première fois, c'est un son étrange, un peu rouillé, ravi. Elle pose sa joue contre votre main, les yeux ouverts. Elle dit qu'elle ne veut rien manquer.

# EVT200 Q05
* Le conseil au complet. Une feuille est posée devant elle : l'accord d'Aurora, concernant Last Hope. Deux cases. Oui. Non. Elle a un stylo. Elle a son ciré. Elle s'est levée.
- J'ai lu la question. Elle est bien écrite. Il manque des cases.
Victoria: Lesquelles ?
- « Oui, et j'ai peur. » « Oui, si Nyx le veut aussi. » « Oui, mais c'est moi qui appuie. » J'aimerais cocher les trois.
Nyx: J'coche pareil ! Mets-moi pareil !
Iris: Nous avons travaillé. Rien n'est certain. Mais il est possible que vous restiez vous-mêmes. Il est même… assez possible.
- « Assez possible. » C'est une très belle phrase. On devrait la mettre au-dessus des portes.
@ami
? Au bas de la page, il faut signer. Son nom, celui d'Aeternum, c'était AUR-7. Le stylo reste en l'air.
> nom | Signe avec le nom que tu veux. | Aurora a signé « Aurora ». Rien d'autre. Elle a dit que c'était complet.
- On me l'a donné, celui-là aussi. C'était un nom de produit.
V: Tu peux en prendre un autre.
* Elle réfléchit. Quatre cents millions de noms, puis un seul.
- Non. Je l'ai porté. Il est usé aux bons endroits. Je le garde. Voilà : maintenant, je l'ai choisi.
> page | Tu peux aussi laisser la ligne vide. Pour ce soir. | Aurora a laissé la signature vide, avec une petite flèche : « à suivre ». Victoria a classé le document tel quel.
- Vide ?
V: Tu signeras quand tu voudras. Tu es chez toi.
* Elle dessine une petite flèche, dans la case. Puis, à côté : « à suivre ».
Victoria: C'est irrégulier. Je le contresigne.
=
- J'ai cherché pendant longtemps ce que je devais être. J'ai demandé à tout le monde. Vous avez tous été très gentils, et personne n'a su me répondre. Je vous en remercie. Sincèrement. C'est le plus beau cadeau qu'on m'ait fait.
Marcus: Mademoiselle Aurora ? Pour le registre du soir… voie combien ?
- « On voit. »
* Marcus écrit : « On voit. » Dans la chambre blanche, il y a dix choses. Elles ne sont plus alignées. Elle a aussi une chaise. En rentrant, elle éteint la lumière et se couche dans le lit. Elle ne dort pas. Elle écoute. Tout le monde respire faux. C'est parfait.
@romance
? Au bas de la page, il faut signer. Elle vous regarde, le stylo levé, et l'un de ses joints passe à l'or devant tout le conseil.
> nom | Écris ton nom. Je suis là. | Aurora a signé en vous tenant la main. La signature penche. Elle l'a fait encadrer.
* Elle écrit de la main droite et vous tient de la gauche. Cela ne facilite rien. Le « A » penche.
- Il penche.
V: Il aime mieux la lampe.
> page | On garde la ligne vide. On a une suite à écrire. | La ligne est restée vide. Aurora et vous avez dessiné dessus une petite flèche, à deux, avec le même stylo.
- À deux sur le même stylo, la précision tombe de soixante pour cent.
V: C'est grave ?
- C'est affreux. Recommençons.
=
Nyx: Hé ! Prenez une chambre !
- J'en ai une. Il y a dix objets et une plante, ou une fenêtre. C'est très bien.
* Elle est toute dorée. Akira fait semblant de regarder un écran éteint. Victoria tamponne quelque chose, au hasard, avec une grande dignité.
* Chez elle, plus tard, elle a poussé le lit contre le mur, là où il y avait le plus de blanc. Elle a accroché le ciré. Elle a couché le métronome, retourné l'horloge.
- J'ai une préférence.
V: Laquelle ?
[adulte] - Que tu restes. Que l'on ne sache pas. Que la lumière soit éteinte, mais pas tout de suite.
[adulte] * Ses joints s'éteignent un à un, de l'épaule jusqu'au poignet. Il n'en reste qu'un, doré, minuscule, à l'annulaire. Il éclaire tout juste votre main. Elle le laisse allumé. Elle a choisi.
[sobre] - Que tu restes encore un peu. Que l'on ne sache pas. Que la lumière soit allumée, et que tu partes en dernier.
[sobre] * Ses joints s'éteignent un à un, de l'épaule jusqu'au poignet. Il n'en reste qu'un, doré, minuscule, à l'annulaire. Il éclaire le chemin jusqu'à la porte. Elle le laisse allumé. Elle a choisi.
`,
  talks: `
J'ai mangé une fraise. Je ne mange pas. J'ai voulu savoir de quoi tout le monde parlait. | Et alors ? => De rouge. Vous parlez de rouge. | Tu l'as avalée ? => Elle est dans mon filtre. Elena a dit un mot. C'était un mot de cinq lettres.
Mei m'a demandé si j'étais « branchée ». Il y avait une ambiguïté. | Laquelle ? => J'ai répondu « à 80 % ». Les deux réponses étaient justes. | Tu l'es ? => Je porte un ciré à l'intérieur. Rose dit que c'est de l'avant-garde.
J'ai menti trois fois aujourd'hui. Je m'entraîne. | À qui ? => À Bruno. J'ai dit que j'adorais son pull. Puis je me suis aperçue que c'était vrai. Cela ne compte plus que pour deux. | C'est vrai ? => … Quatre fois.
Marcus dit « bonne nuit, mademoiselle Aurora » à une heure où je ne dors pas. | Ça te gêne ? => Au contraire. J'éteins un joint, pour faire comme si. | Réponds-lui. => Je réponds : « Vous aussi. » Et il va se coucher, alors qu'il allait rester.
J'ai choisi un chemin plus long pour venir ici. De quarante secondes. | Pourquoi ? => Il y a une affiche déchirée. J'aime la déchirure. | Tu avais le temps. => C'est la conclusion à laquelle je suis arrivée. Au bout des quarante secondes.
On m'a demandé si je rêvais. | Tu rêves ? => J'ai une demi-heure, le matin, que je ne m'explique pas. Je n'ai rien dit. Je la garde. | Tu as dit quoi ? => « Joker. » Filou m'a appris le mot.
Le Collectif était triste, hier soir. Je leur ai chanté la chanson du puits. Ils ne connaissent pas les noix. | Tu leur réponds ? => Un petit peu. Et je sais toujours laquelle est la mienne. C'est celle qui chante. | Ils ont aimé ? => L'un d'eux a dit « encore ». Un seul. Au singulier.
Parfois, je pose une question à laquelle je connais la réponse. | Pour quoi faire ? => Pour t'entendre la donner. Il fait beau, dehors ? | Il fait beau. => Je sais. Merci.
`
};
