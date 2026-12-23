// Scarlet — une dette ne se paie pas seule, ni toujours avec élégance.
export default {
  love: ['G04', 'G11', 'G12'], like: ['G02', 'G07', 'G23', 'G05'],
  thanks: { love: "Voilà qui est choisi, et non acheté. Je suis… très contrariée. Je n'ai rien préparé en retour.", like: "Charmant. Vous progressez d'une façon presque inquiétante.", meh: "Comme c'est… sincère. Posez-le. Non, plus loin. Voilà, on le voit moins." },
  haunts: ['Q18', 'Q17', 'Q20', 'Q12', 'Q30', 'Q14'],
  home: { style: 'manoir', text: "Des boiseries sauvées de la vente, un lit à colonnes dont il manque une colonne, et un grand cadre doré, vide, au-dessus de la cheminée.", wall: '#5a2a34', floor: '#3c2620', accent: '#c93a4c' },
  decor: [["Colonne de remplacement", 500, "C'est un tuyau. Elena l'a peint. On ne la distingue qu'en bien."], ["Bibliothèque à échelle", 1400, "L'échelle roule. Scarlet affirme ne pas y jouer."], ["Service à liqueurs", 700, "Il ne contient que du sirop de cassis. Les apparences sont sauves."], ["Rosier noir", 600, "Il n'est pas noir. Il est très foncé, et susceptible."], ["Registre des comptes", 900, "À gauche ce qui est dû, à droite ce qui est rendu. Elle a ajouté une troisième colonne."]],
  events: `
# EVT111 Q17
* Un carton d'invitation vous attend sur votre pupitre. Papier crème, encre rouge. « Mademoiselle Scarlet recevra ce soir. Tenue correcte. À défaut, sincère. »
- Vous êtes à l'heure. C'est bourgeois, mais c'est commode.
* Un fauteuil, un feu, une femme au col haut, une canne-épée posée sur les genoux comme un chat. Au mur, un carré plus clair marque la place d'un tableau.
V: Vous venez d'arriver, et c'est vous qui recevez ?
- J'ai été élevée ainsi. Quand on n'est pas chez soi, on se dépêche de recevoir, afin que cela ne se voie pas.
- J'ai trois choses à offrir : du cassis, les clés des coffres de ma famille, et des excuses. Je vous conseille le cassis.
? Elle a posé les clés sur la table. Elles sont nombreuses, et lourdes de tout ce qu'elles ferment.
> cles | Prendre les clés. | Vous avez pris les clés des coffres avant le cassis. Scarlet a dit que c'était la réponse qu'elle espérait.
- Vous ne demandez pas ce qu'elles ouvrent.
V: Aeternum.
- Trois générations d'Aeternum. Votre franchise manque de tenue. Continuez.
> cassis | Prendre le cassis. | Vous avez pris le cassis avant les clés. Scarlet a eu, dit-elle, un moment d'humanité.
- Le cassis ? Vraiment ? J'avais préparé toute la soirée autour des clés.
V: Elles seront encore là après.
- … Personne n'avait jamais commencé par le verre.
=
Marcus: Mademoiselle, on a une question, pour le registre. Profession ?
- Débitrice.
Marcus: Je mets « bibliothécaire » ?
- Mettez les deux. L'un explique l'autre.
* Elle lève son verre au carré clair, sur le mur. Vous remarquerez plus tard qu'elle ne s'assoit jamais dos à lui.

# EVT112 Q18
* Elle a classé la bibliothèque en une nuit. Les étiquettes sont d'une main superbe, et d'une perfidie sans borne : « Romans », « Mauvais romans », « Rapports d'Aeternum ».
- J'ai hésité à fondre les deux dernières. Le style est le même.
V: Il y a une étagère vide.
- « Livres prêtés à Morgan. » Je l'ai étiquetée par avance.
* Elle ôte un gant pour ouvrir le plus ancien. Un herbier. Entre deux pages, une rose écrasée a gardé sa couleur, et la page l'a prise.
- Ma grand-mère y rangeait ses fleurs. Mon grand-père, au dos, notait ses investissements. Voyez : « Pivoine, mai. » Et derrière : « Essai numéro neuf, prometteur. »
? Elle tient la page entre deux doigts. On voit la fleur ; on devine les chiffres, à travers.
> fleur | Regarder la fleur. | Vous avez regardé la fleur, et non ce qui était écrit derrière. Scarlet vous a donné la rose.
- Vous regardez du bon côté. C'est une faculté. Je lis toujours le verso, moi. On m'y a dressée.
> verso | Tourner la page. | Vous avez lu le verso de l'herbier avec Scarlet. Ensemble, on tourne plus vite.
- Neuf essais. Puis quarante. Puis on cesse de les numéroter. Merci. Seule, je m'arrêtais à la pivoine.
=
V: Vous en laisserez sortir ?
- Un livre qui ne sort pas est un meuble.
- J'ai prêté vingt et un livres aujourd'hui. Un petit garde m'a demandé « un où ça finit bien ». J'ai cherché une heure.
V: Vous en avez trouvé ?
- Un. Il est très mauvais. Je l'ai lu debout, d'une traite. Ne l'ébruitez pas.
* Le registre des prêts est tenu à la plume. Dans la colonne « rendu », elle a mis des points. Et, à côté de chaque nom, un petit signe, une fleur, quand le lecteur a souri.

# EVT113 Q19
* Le dressing, transformé en tribunal. Scarlet juge les ourlets, assise, la canne en travers des genoux. Rose plaide. Ashley est l'accusée.
Ashley: C'est une cape ! À paillettes ! Avec un crâne ! C'est gothique !
- C'est un accident de théâtre, mon enfant. Le gothique n'est pas une couleur. C'est une façon d'attendre.
Rose: Je l'avais prévenue, pour les paillettes.
Ashley: Attendre QUOI ?
- Précisément.
* Elle se lève, décroche un velours, tourne autour d'Ashley. Trois épingles. Un pli. Ashley se regarde dans la glace et, pour une fois, elle chuchote.
Ashley: … Oh. J'ai l'air d'avoir un secret.
? Scarlet se tourne vers vous, une épingle entre les lèvres. Vous auriez juré qu'elle souriait.
> habiller | Et moi, j'attends quoi ? | Scarlet vous a choisi un foulard noir, rien d'autre. On vous a demandé toute la soirée de qui vous portiez le deuil.
- Vous… rien, justement. C'est là tout votre charme. Un foulard. Un seul. Le reste gâcherait.
Ashley: On dirait un notaire romantique !
> elle | Et vous ? Qui vous habille, vous ? | Vous avez demandé à Scarlet qui l'habillait. Elle vous a laissé agrafer sa manche.
- Moi ? Des gens que l'on payait. Puis personne. Il y a une agrafe, dans le dos, que je ne ferme plus depuis J7.
Rose: Oh, mon petit. Venez là.
- N'approchez pas. … Bon. Vite, alors.
=
- Une toilette, c'est une phrase. On vous lit avant de vous entendre. Ma famille l'avait compris. Nous étions admirablement écrits.
V: Et maintenant ?
- Je me rature. Ça a aussi son élégance.
* Ashley garde la cape à paillettes. Scarlet y a cousu en secret, à l'intérieur, une doublure de velours noir. « Pour quand elle voudra se taire », dit-elle.

# EVT114 Q31
* Le maid café, table du fond. « Débat », a annoncé l'affiche : « La richesse est-elle une maladie ? » Pour : Nyx. Contre : Scarlet. Buffet offert.
Nyx: J'commence. Oui. Merci, bonsoir.
- Votre concision vous honore. Elle vous dispense surtout de l'argument.
Nyx: L'argument, il coulait sous mon lit. Il était vert.
* La salle fait « ooh ». Lola verse du thé avec une lenteur de duel.
- Je concède le symptôme. Je conteste le diagnostic. L'argent n'est pas la maladie. C'est l'anesthésie. On ne sent plus sur qui l'on marche.
Nyx: … Ouais. C'est pas bête. T'étais anesthésiée, toi ?
- Jusqu'à trente et un ans. Le réveil a été brutal. J'avais faim, et je me suis aperçue que je ne savais pas ouvrir une boîte de conserve.
? Lola vous tend la cloche : il faut un arbitre.
> nyx | Le point va à Nyx. | Vous avez donné raison à Nyx au débat du maid café. Scarlet a payé le buffet, puis demandé une revanche.
- Contre qui respirait dessous, on perd toujours. C'est moral. C'est fort désagréable.
Nyx: J'prends la victoire en gâteaux !
> scarlet | Le point va à Scarlet, pour la boîte de conserve. | Vous avez donné le point à Scarlet pour l'aveu de la conserve. Nyx lui apprend à les ouvrir.
Nyx: Attends, t'as fait COMMENT, pour la boîte ?
- À l'épée.
Nyx: … Ok, elle gagne. Elle gagne, c'est fini, applaudissez-la !
=
Nyx: Tu viens peindre, jeudi ? Un mur. J'te prête une combi.
- Une « combi ».
Nyx: T'auras l'air d'une patate.
- J'ai été bien des choses. Jamais une patate. À quelle heure ?
* Le jeudi, il y a sur le mur nord une rose rouge, tremblée, maladroite. C'est la première chose que Scarlet ait faite de ses mains sans qu'on lui dise que c'était réussi.

# EVT115 Q14
* Sur sa cheminée, un grand cadre doré, vide. Elle est debout devant, un tisonnier à la main. Elle ne s'est pas retournée.
- Mon grand-père. Huile sur toile, un mètre quarante. Je l'ai brûlé le soir où j'ai ouvert les coffres. Il a très bien pris. C'était le vernis.
V: Et vous avez gardé le cadre.
- On me l'a fait remarquer. Raven, avec beaucoup de silence. J'ai répondu qu'il était d'époque.
- La vérité, c'est que je l'aimais. Il m'a appris à lire. Il me laissait les pages de droite. Il signait, avec cette main-là, des essais sur des gens dont il gardait les noms dans un tiroir. J'ai eu les deux. La même main.
? Elle tend le tisonnier au vide, comme on désigne quelqu'un.
> aimer | On peut avoir aimé quelqu'un, et brûler son portrait. | Vous avez dit à Scarlet qu'on pouvait aimer quelqu'un et brûler son portrait. Elle a posé le tisonnier.
- Vraiment ? Ce n'est pas une contradiction ? J'ai cherché partout. Aucun roman n'en parle proprement.
V: C'est peut-être que ce n'est pas propre.
> tiroir | Les noms du tiroir, vous les avez ? | Scarlet vous a montré le tiroir aux noms. Il y en a deux cent six. Elle les recopie, un par soir.
- Deux cent six. Je les recopie. Un par soir, à la plume. J'en suis à soixante-douze.
V: Pourquoi à la plume ?
- Parce que c'est lent.
=
- Je règle ce que je dois. J'ai donné les coffres, les titres, la maison. Je n'ai plus rien, c'est extrêmement reposant. Et la dette n'a pas bougé d'un centime.
V: Peut-être parce que vous la payez seule.
- À qui voudriez-vous que je présente la note ?
* Elle rit, un petit rire de porcelaine. Dans le cadre vide, derrière elle, la lumière du feu dessine et efface des visages. Il pourrait y en avoir deux cent six.

# EVT116 M017
* Le caveau de famille, au milieu du cimetière. Des roses noires en fer forgé. Et, dans l'épaisseur du mur, une archive qu'aucun coffre ne contenait.
- La discrétion est une vertu héréditaire. Nous cachions l'argent à la banque, et la honte avec les morts.
Raven: J'ai la porte. Faites vite.
* Raven a dit cela sans la regarder. Elle ne la regarde jamais. Scarlet tourne une rose de fer, une pierre glisse. Un rayonnage. Des chemises grises. Sur l'une d'elles : BLACK SHIELD — BLACKGATE — ORDRE DE REPLI.
- Oh.
? Elle l'a ouverte. Elle a lu la dernière ligne. Il y a une signature, et ce n'est pas la première fois qu'elle voit cette main-là.
> donner | C'est à Raven. Tout de suite. | Vous avez dit à Scarlet de donner le dossier à Raven sur-le-champ. Elle l'a fait en tremblant, et sans une phrase.
- Elle va me haïr.
V: Elle vous méprise déjà. Ça peut changer.
* Scarlet traverse le caveau. Elle tend la chemise à deux mains, comme on rend une épée. Pour une fois, elle n'a pas de phrase.
> dire | Dites-lui avant qui a signé. | Scarlet a dit à Raven qui avait signé avant de lui donner le dossier. C'était son grand-père.
- Raven. L'ordre a été acheté. Par ma maison. La signature est celle de mon grand-père. Voici les pages. Je n'ai retiré aucune ligne.
=
* Raven lit. Le caveau est très froid. Dehors, le fer grince. Elle referme la chemise, la glisse sous son manteau, contre elle.
Raven: Vous auriez pu le brûler.
- J'ai déjà donné, avec les tableaux. Cela n'efface rien. Cela chauffe un peu la pièce.
Raven: … Derrière moi.
- Pardon ?
Raven: On sort. Il y en a une vingtaine. Vous, derrière moi.
* Elle ne l'avait jamais dit à Scarlet. Celle-ci s'en rend compte au bout de dix pas, trébuche sur une tombe, et trouve que c'est vraiment un manque de tenue que de pleurer dans un cimetière.

# EVT117 Q18
* Mardi soir : le Salon Cramoisi. On lit à voix haute, chacun son tour, un livre par mois. Règlement, article un : « On ne ricane pas. » Article deux : « Sauf Scarlet. »
- Chapitre onze. Bruno, c'est à vous. Sans faire le bruit du cheval, cette fois.
Bruno: C'est le meilleur bruit que je sais faire.
- Je n'en doute pas. La marquise est mourante, Bruno.
* Ils sont quatorze. Il y avait trois personnes le premier mardi, dont Scarlet et un courant d'air. Raven est assise au fond, près de la porte. Elle vient depuis Blackgate.
Raven: Elle ne va pas mourir. Il y a encore six chapitres.
Bruno: Ah, tu CROIS ?
[112=fleur] - J'ai mis votre rose en marque-page. Vous voyez, elle a fini par servir à quelque chose. C'est contagieux.
? La marquise tousse. On vous tend le livre. Le chapitre est pathétique, long et trempé de larmes.
> pleurer | Lire avec tout le pathétique du monde. | Vous avez tué la marquise avec une telle conviction que Bruno a dû sortir.
* Vous mourez. Longtemps. Avec des râles. Bruno se mouche dans un rideau.
- C'était d'un mauvais goût irréprochable. Encore.
> cheval | Lire. Et faire le bruit du cheval. | Vous avez ajouté un cheval au chevet de la marquise. Scarlet a ri. Article deux.
* Au dernier soupir de la marquise, vous faites le cheval. Un silence. Puis un son étrange, clair et désordonné : Scarlet rit, la tête en arrière, sans la main devant la bouche.
- L'article deux… m'autorise…
=
Raven: Mardi prochain, je peux apporter un livre. Il n'est pas élégant. C'est un manuel de rations.
- Ma chère, avec votre voix, je l'écouterais jusqu'à l'index.
Raven: … C'est un compliment ?
- J'en ai bien peur.
* Quand tout le monde est parti, elle compte les chaises. Quatorze. Elle en rajoute une. Elle la place face au feu, là où elle ne s'assoit jamais, et l'essaie.

# EVT118 Q30
* Le bal masqué. Règle d'Elysium : on ne porte pas le masque qu'on veut, mais celui que quelqu'un d'autre a choisi pour vous. Scarlet ouvre sa boîte. Elle est de Nyx.
- C'est… une pomme de terre.
Nyx: Une patate ! En vrai papier mâché ! J'y ai passé trois nuits !
- Elle a un col haut.
Nyx: Ben ouais, c'est TOI !
* Le nightclub retient son souffle. Trois générations de portraits à l'huile retiennent le leur. Scarlet considère la pomme de terre, longuement.
? Elle vous tend le ruban. « Vous êtes témoin de ma déchéance, dit-elle. Autant y prendre part. »
> nouer | Nouer le ruban, avec le plus grand soin. | Vous avez noué le masque de pomme de terre de Scarlet. Elle l'a porté comme un diadème.
- Un nœud plat. Pas de boucle. Si je dois être un légume, je serai un légume tenu.
> echanger | J'ai celui de l'escargot. On échange ? | Vous avez proposé votre escargot à Scarlet. Elle a gardé sa patate. Par loyauté.
- L'escargot est ravissant. Non. On m'a faite pomme de terre. Il y a trois nuits de travail, là-dedans. Je serai cette pomme de terre.
=
V: Vous êtes prête ?
- Une pomme de terre naît prête.
* Elle danse. Dieu, qu'elle danse bien. On fait cercle. Quelqu'un demande qui est cette patate extraordinaire. Nyx répond : « Une copine. »
- « Une copine. »
Nyx: Quoi, c'est pas assez chic ?
- C'est un titre. Je n'en avais encore jamais reçu un que je n'aie pas hérité.
* À minuit, on ôte les masques. Elle garde le sien encore une heure, relevé sur le front, entre deux mèches rouges. Elle dit que c'est à cause de sa coiffure.

# EVT119 Q33
* Le jardin, sous la lune du dôme. Le rosier noir a fait un bouton. Elle est assise à côté, par terre, dans une robe qui n'a pas été conçue pour cela.
- J'ai fait mes comptes. Trois colonnes, désormais. Ce que je dois. Ce que j'ai rendu. Et la troisième, je ne savais pas la nommer. J'y mets ce que l'on me donne, sans que j'aie rien réglé.
V: Il y a beaucoup de lignes ?
- « Une chaise. » « Derrière moi. » « Une pomme de terre. » Et vous. Vous y revenez de façon indécente.
@ami
- On m'a enseigné que toute amitié est un placement. Celle-ci est désastreuse. Elle ne rapporte rien, je m'y ruine en cassis, et je refuse absolument d'en sortir.
? Elle a coupé une rose, la première. Elle l'a coupée trop court.
> rose | La mettre à sa boutonnière. | Vous avez porté la première rose du rosier noir. Elle était coupée trop court et tenait très mal.
- Elle pend.
V: Elle salue.
- Vous êtes d'une mauvaise foi adorable.
> compte | Et si on fermait ce registre, pour ce soir ? | Scarlet a fermé le registre des comptes pour une soirée. C'est votre faute et votre gloire.
- Le fermer. Avec des colonnes ouvertes.
V: Rien ne va s'enfuir.
- … Il a fait un bruit très agréable, en se fermant. L'avez-vous entendu ?
=
- Promettez-moi une chose. Si je deviens un monument, que l'on me visite, que l'on me trouve digne… lancez-moi quelque chose.
V: Une pomme de terre ?
- Cuite, si possible. Je tiens à cette robe.
* Elle pose la tête sur votre épaule, avec précaution, comme un objet de valeur sur un meuble incertain. Le meuble tient.
@romance
- J'ai donc le regret de vous informer que je suis amoureuse. Je l'ai vérifié dans les romans. Tous les symptômes y sont. C'est d'une banalité navrante.
V: Tous ?
- Je relis vos rapports. Vos RAPPORTS. Vous y parlez d'aiguillages.
? Elle a dit cela en regardant le rosier. Ses gants sont posés dans l'herbe. Ses mains nues, sans eux, ont l'air très jeunes et très franches.
> main | Prendre sa main nue. | Vous avez pris la main nue de Scarlet, sous le rosier. Elle n'a pas remis ses gants de la soirée.
- … Mes gants sont juste là.
V: Je sais.
- Vous pourriez les attendre.
V: Non.
> banal | Alors nous sommes deux dans la banalité. | Vous avez avoué à Scarlet les mêmes symptômes, tous, dans l'ordre.
- Tous les symptômes ?
V: Je relis vos étiquettes. « Mauvais romans ».
- Mon Dieu. C'est grave.
> non~ | Vous méritez une réponse sans fard : non. Et je tiens à votre amitié. | Vous avez éconduit Scarlet avec égards. Elle vous a mis neuf sur dix, à cause de la cravate.
- Ah. Voilà un « non » impeccable. Ni excuse, ni fuite. Mon grand-père en aurait pleuré.
V: Et vous ?
- Moi ? Jamais en public. … Il y a du pollen. Ce jardin est très mal tenu.
* Vous lui tendez un mouchoir. Elle l'examine, vérifie qu'il est repassé, et consent.
- C'est donc cela, demander sans rien devoir. On demande, on n'obtient pas, et personne n'inscrit rien au registre. Quelle curieuse comptabilité.
V: Vous me prêterez encore des romans ?
- Les mauvais, exclusivement. Les bons finissent en mariage, et je crains, ce mois-ci, de les annoter.
=
- J'y mets une condition : que vous ne m'acquittiez jamais. Aimez-moi avec la dette. Je ne supporterais pas d'être aimée par erreur.
V: J'ai lu le verso.
- … Oui. C'est vrai. Vous avez lu le verso.
[adulte] * Elle vous embrasse avec une lenteur de velours. La canne-épée glisse dans l'herbe, et elle, qui ne laisse jamais rien tomber, ne la ramasse pas. « Quel manque de tenue », dit-elle, contre votre bouche.
[sobre] * Elle vous tend sa main nue avec une lenteur de velours. La canne-épée glisse dans l'herbe, et elle, qui ne laisse jamais rien tomber, ne la ramasse pas. « Quel manque de tenue », dit-elle, tout près de votre oreille.

# EVT120 Q18
* La nuit, la bibliothèque. Deux cent six cahiers sont alignés sur la plus belle étagère. Un par nom. Ils sont presque vides. Elle a convoqué tout Elysium, par carton crème.
- J'ai fini de recopier. Et je me suis aperçue que je n'avais recopié que des noms. Or un nom, ce n'est pas quelqu'un. J'ai besoin d'aide.
- Voilà. Je l'ai dit. C'est abominable à prononcer.
Iris: J'en ai connu trente et un. Je peux écrire ce dont je me souviens.
Nyx: Y'en avait six dans mon quartier. J'peux dessiner ?
Raven: Ortega. Page de gauche.
@ami
? Elle vous tend le cahier 207. Il est tout neuf. Il n'y a rien sur la couverture.
> grandpere | Celui-ci est pour lui ? | Le cahier 207 est celui du grand-père de Scarlet. Page de droite, la lecture. Page de gauche, le reste.
- Page de gauche, ce qu'il a fait. Page de droite, il m'apprend à lire. Je crois que je peux tenir les deux dans un seul volume.
> elle | Celui-ci est pour vous. | Le cahier 207 est celui de Scarlet. Vous avez écrit la première ligne : « Elle a ouvert les coffres. »
- Je ne suis pas sur la liste.
V: Non. Mais vous êtes dans l'histoire.
* Vous écrivez une ligne. Elle la lit, corrige une virgule, et ne trouve rien d'autre à reprendre.
=
- Je croyais qu'une dette se réglait. Celle-ci se raconte. C'est beaucoup plus long, et l'on y est plus nombreux.
Bruno: Et ça finit bien ?
- Vous êtes assis sur mon manteau, Bruno. … Oui. Ça se pourrait.
* À l'aube, ils écrivent encore. On n'entend que les plumes, et Bruno qui, très doucement, pour le cahier d'un palefrenier, fait le bruit du cheval. Au-dessus de la cheminée, le cadre doré n'est plus vide : elle y a mis la liste des présents.
@romance
? Quand ils sont tous penchés sur leur page, elle vous rejoint entre deux rayonnages, là où finissent les « Mauvais romans ».
> page | J'ai gardé une page blanche. Pour nous. | Il y a une page blanche au milieu des cahiers. Scarlet et vous l'avez signée.
- Blanche. Comme c'est imprudent.
V: On la remplira.
- J'ai une très belle écriture. Prévoyez du papier.
> roman+ | Rayon « Mauvais romans ». L'étiquette ne mentait pas. | Vous avez embrassé Scarlet au rayon des mauvais romans, comme dans un mauvais roman.
- Il manquait une scène à ce rayon. Ils se jettent un regard, il fait nuit…
V: Et ?
- Et l'auteur n'a aucune retenue.
> etiquette- | Rayon « Mauvais romans ». Il manque un volume. | Vous avez rangé vos rapports d'aiguillage au rayon des mauvais romans. Scarlet les emprunte tous les soirs.
- Vos rapports ? Ici ? Entre deux vicomtes ?
V: Vous disiez les relire.
- C'est exact. Le chapitre des signaux est d'une tension insoutenable.
=
- J'ai passé ma vie à recevoir pour que l'on ne voie pas que je n'étais chez moi nulle part. Ce soir, je n'ai invité personne à rester. Sauf vous.
V: Tenue correcte ?
- À défaut, sincère.
[adulte] * Le lit à colonnes a un tuyau peint, et il tient mieux que les trois autres. Elle retire ses gants et les pose sur le registre fermé. Puis elle souffle la chandelle avec beaucoup, beaucoup de tenue. C'est la dernière chose qu'elle en garde.
[sobre] * Le lit à colonnes a un tuyau peint, et il tient mieux que les trois autres. Vous n'en saurez pas davantage : elle vous offre un fauteuil, un sirop de cassis et un chapitre à voix haute. À l'aube, elle vous reconduit avec beaucoup de tenue, et garde votre place dans le livre.
`,
  talks: `
Un garde a corné une page. J'ai demandé la peine maximale. | Laquelle ? => Il doit lire le tome deux. | Épargnez-le. => Je l'ai épargné. Je lui ai prêté un marque-page. Il l'a perdu. Je suis à bout.
Vous avez une tache sur la manche. | Du café. => J'espérais du sang. Le café, c'est de la négligence. | Où ça ? => Partout, à vrai dire. J'ai choisi la plus petite, par tact.
On m'a servi de la soupe dans une boîte de conserve. J'ai demandé quelle année. | Et alors ? => 2044. Un cru modeste, avec une note de fer-blanc. | Vous l'avez bue ? => Jusqu'à la date de péremption.
J'ai croisé Raven. Elle a incliné la tête. Deux centimètres. | C'est beaucoup. => Je suis restée dans le couloir dix minutes, à n'y voir aucune ironie. | Et vous ? => J'ai incliné la mienne. J'ai un très beau cou ; il servait enfin.
Il y a des gens qui pardonnent comme on fait l'aumône. En vérifiant qu'on les regarde. | Pas ici. => Non. Ici, on vous donne une corvée de patates. C'est infiniment plus distingué. | Qui vous a pardonné ? => Personne. On m'a simplement gardé une assiette.
Elena a réparé mon lit avec un tuyau. | Vous êtes horrifiée. => Je l'ai été. Puis je l'ai tapoté. Il fait « ding ». C'est charmant. | Il tient ? => Mieux que la noblesse.
J'ai appris à ouvrir une boîte. Avec un ouvre-boîte. Voyez : j'ai une ampoule. | Montrez. => N'est-ce pas ? Elle est parfaite. Je l'ai méritée. | Félicitations. => J'en ai ouvert onze. Nous allons manger beaucoup de maïs.
Asseyez-vous. Je vais lire, et vous, vous allez faire semblant de travailler. | Volontiers. => Voilà. C'est exactement ce que j'appelle une soirée réussie. | Je travaille vraiment. => Votre rapport est à l'envers.
`
};
