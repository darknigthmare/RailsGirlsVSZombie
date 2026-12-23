// Mei — les machines ne remplacent pas la compagnie des gens.
export default {
  love: ['G14', 'G18', 'G08'], like: ['G19', 'G06', 'G22', 'G16'],
  thanks: { love: "Oh ! Il y a un compartiment. Et une autre pièce dans le compartiment. Tu… Je reviens. Non, je reste. Merci !", like: "C'est bien pensé. Numéro 91 approuve. Il a fait un tour sur lui-même.", meh: "Merci. Est-ce que je peux l'ouvrir pour voir ? … Il n'y a rien dedans. C'est intéressant aussi." },
  haunts: ['Q10', 'Q03', 'Q02', 'Q28', 'Q33', 'Q12'],
  home: { style: 'robotique', text: "Des perchoirs partout. Dix drones y dorment, ailes repliées. Quatre-vingt-dix petites plaques vertes couvrent un mur entier. Il y a un lit, quelque part dessous les plans.", wall: '#7fae9c', floor: '#5d6a62', accent: '#ffd84a' },
  decor: [["Perchoir numéro 101", 450, "Il n'y a pas de drone 101. Il y aura."], ["Lampe à bras articulé", 600, "Elle suit celle qui parle. Elle s'ennuie vite."], ["Aspirateur poète", 850, "Il laisse des haïkus dans la poussière. Ils sont involontaires."], ["Table à deux places", 700, "La deuxième a servi d'établi pendant un an."], ["Mur des quatre-vingt-dix", 300, "On a ajouté une plante sous chaque plaque. C'est Rebecca qui arrose."]],
  events: `
# EVT121 Q10
* Un petit drone vert menthe se pose sur votre épaule. Il vous examine avec un œil bleu, puis tousse. Il a un haut-parleur grand comme une pièce de monnaie.
- « Bonjour. Je suis Numéro 91. Mei va arriver. Elle est timide, mais il ne faut pas le dire. » … Oh non. Il l'a dit.
* Au bout du couloir, une femme au double chignon se tient à moitié derrière une porte, une télécommande contre la poitrine et des poches partout.
- Bonjour. Mei. Docteure en robotique. Je lui avais écrit un texte plus sobre.
V: Il se débrouille bien.
- Il improvise. C'est un problème de caractère. Il l'a pris du numéro 74.
? Numéro 91 incline la tête. Il attend manifestement quelque chose de vous.
> saluer | Bonjour, Numéro 91. Belle posture de vol. | Vous avez salué Numéro 91 avant de saluer Mei. Elle a trouvé que c'était dans le bon ordre.
* Le drone fait un tour complet sur lui-même, très vite, et heurte une lampe.
- Il est content ! Il ne fait ça que quand il est content ! Les gens s'adressent toujours à moi d'abord, c'est très vexant pour lui.
> mei | Et toi, tu es contente d'être là ? | Vous avez demandé à Mei si elle était contente. Numéro 91 a répondu pour elle.
- Moi ? Je suis… Le laboratoire est bien ventilé.
* « Oui », dit Numéro 91. Mei éteint le haut-parleur. Trop tard.
=
- J'en ai cent, en tout. Enfin. J'en ai fait cent. Il en reste dix.
V: Et les autres ?
- Ils sont allés là où des gens devaient aller. Numéro 1 est allé dans un puits. Numéro 40 dans un incendie. Ils y sont allés à la place.
* Elle a sorti un carnet. Il y a une ligne par drone, un nom, une date. L'écriture ne tremble nulle part. Il y a seulement, à certaines lignes, une goutte sèche.
- Voilà. Bienvenue. C'est moi qui dois dire ça, ou c'est toi ?

# EVT122 Q03
* Un robot haut comme un tabouret avance vers vous, un plateau sur la tête. Sur le plateau, une tasse. Il s'arrête, tourne deux fois sur lui-même, et la dépose dans un pot de fleurs.
- Presque ! C'était presque ça ! Mieux qu'hier ! Hier, il l'a donnée au mur.
V: C'est quoi ?
- Un ami. Enfin, un prototype d'ami. Fonction : tenir compagnie pendant qu'on travaille. J'ai vu que les gens font ça entre eux.
Elena: Mei, il a mis du café dans mes boulons.
- Il voulait participer !
* Le robot baisse son plateau. On jurerait qu'il est gêné. Mei s'accroupit pour être à sa hauteur et lui parle très bas, très vite.
- Ce n'est rien. Tu apprends. On recommence. Tu veux quoi, toi, comme nom ?
? Le robot tourne son œil vers vous. Il semble y avoir un vote.
> tabouret | Tabouret. | Le robot d'accompagnement s'appelle Tabouret. Il en est très fier et déteste qu'on s'assoie dessus.
- Tabouret ! C'est honnête. C'est sobre. Il aime ! Regarde, il a levé le plateau !
Elena: Je peux m'asseoir dessus ?
- NON !
> choisir | Demande-lui ce qu'il préfère. | Le robot a choisi son nom tout seul : « Tss ». C'est le bruit qu'il fait. Il répond aussi à « hé ».
* On lui montre des étiquettes. Il les fait toutes tomber, puis émet un petit jet d'air : « Tss. »
- … Tss. Il s'appelle Tss. Il a choisi. Personne ne choisit jamais son nom, tu te rends compte de la chance ?
=
Elena: Tu sais que tu pourrais aussi me demander, à moi. De te tenir compagnie.
- Mais tu travailles.
Elena: Ben oui. C'est exactement ça, l'idée.
* Mei cligne des yeux. Numéro 91 aussi. On voit la pensée traverser la pièce et se poser, avec précaution, sur l'épaule de la mauvaise personne : le robot.
- Oh. C'est beaucoup plus simple. Il y a moins de soudures.

# EVT123 Q28
* La pince de l'arcade. Quarante lots, une griffe, un bouton. Mei a démonté la machine du regard, puis pour de vrai, puis l'a remontée. Mia tient la porte du capot d'un air las.
Mia: Elle voulait vérifier qu'elle était honnête.
- Elle l'est. La pince serre à 4,2 newtons, chaque fois. Le cinquième essai est toujours gagnant. C'est la seule machine à pince honnête que j'aie rencontrée. Je lui ai dit merci.
V: Alors, on joue ?
- Oh. Non. Je sais comment elle marche, je gagnerais à chaque fois. Ça ne se fait pas entre collègues.
* Dans la vitre, au milieu des lots, une petite peluche de drone, verte, un peu écrasée, avec une aile décousue. Mei la regarde depuis le début.
? Elle a une main sur le jeton et l'autre qui la retient par la manche. Ce sont toutes les deux les siennes.
> jouer | J'essaie. Toi, tu dis juste « stop ». | Vous avez gagné le drone en peluche au troisième essai. Mei criait « stop » beaucoup trop tôt.
- Stop ! Non, avant ! C'était avant ! Pardon ! STOP !
* Au troisième essai, la griffe attrape l'aile décousue. Personne ne respire. La peluche tombe dans le bac.
> mal | Joue mal. Sans calculer. | Mei a joué quatre fois sans calculer. Elle a perdu quatre fois. Le cinquième essai était garanti, et elle a crié quand même.
- Sans calculer ? Mais on fait quoi de sa tête, pendant ce temps ?
V: On espère.
- C'est horriblement inefficace ! … Oh ! Oh, elle l'avait presque ! Encore !
=
- Il lui manque une aile. Je peux la recoudre. Ou… Elena dit qu'on peut aussi la laisser.
V: Et toi, tu préfères quoi ?
- Laissée. On voit mieux que c'est lui.
Mia: C'est quel numéro, celui-là ?
- Oh. Il n'a pas de moteur. Il ne partira nulle part. … Zéro. C'est Numéro 0.
* Elle le met dans la poche du haut, celle où elle ne range jamais d'outil, avec la tête qui dépasse. De toute la soirée, elle vérifie onze fois qu'il est toujours là.

# EVT124 Q03
* L'atelier d'Elena. Un pont roulant en panne, deux solutions, un drap tendu au milieu. Règlement du duel : « une heure, interdiction de regarder chez l'autre, Bruno distribue le goûter ».
Elena: Moi, je le soigne !
- Moi, je le remplace.
Bruno: Moi, j'ai fait des crêpes.
* Au bout de vingt minutes, on n'entend plus d'outils du côté de Mei. Elle est assise devant la vieille poulie. Elle a son module neuf sur les genoux, emballé. Elle n'a pas ouvert l'emballage.
- Régul ? Viens. Doucement. Regarde ça. Elle a été réparée avant. Il y a une soudure de 1974. Et une autre, de 1991. Et là, quelqu'un a gravé « désolé, Lulu ».
V: Elle s'appelle Lulu.
- Si je la remplace, je remplace cinquante ans de gens.
? Le module neuf est parfait. Vingt grammes plus léger. Il n'a pas de nom.
> elena | Passe sous le drap. Demande à Elena. | Mei a traversé le drap pendant le duel. Elle et Elena ont fini Lulu ensemble. Bruno a mangé les crêpes.
- C'est interdit.
V: C'est très interdit.
* Une minute plus tard, le drap se soulève. « Elena ? Tu fais comment, quand elles ont un prénom ? »
> ajouter | Mets le module à côté. Pas à la place. | Lulu tourne toujours, avec un module neuf posé à côté d'elle, pour les jours de fatigue.
- À côté ? En assistance. Elle porte, et lui, il aide quand elle est fatiguée. … C'est ce que Rebecca appelle « une équipe ». Je croyais que c'était une image.
Elena: Tu as TRICHÉ avec une ÉMOTION ! Je t'ai vue !
=
Elena: Alors ? Qui gagne ?
Bruno: Lulu.
- J'ai remplacé quatre-vingt-dix drones, tu sais. À chaque fois j'en construisais un autre, tout de suite, dans la nuit. Pour ne pas avoir un perchoir vide.
Elena: Et ça marchait ?
- Techniquement, oui.
* Elle grave quelque chose sur le flanc de la poulie, avec la pointe d'un tournevis, tout petit. On doit se pencher : « merci, Lulu. M. et E. »

# EVT125 Q10
* Le laboratoire, nuit. Dix drones endormis. Mei parle toute seule. En fait, non : elle parle à Numéro 91, qui ne répond pas. Son œil est éteint. Il est ouvert sur la table.
- C'est la batterie. Ce n'est que la batterie. Je l'ai commandée. Il dort. Il est juste éteint. Ce n'est pas pareil, éteint.
V: Depuis quand tu es là ?
- Quel jour on est ?
* Il y a trois tasses froides et aucune assiette. Elle a les cheveux défaits d'un côté.
- J'ai commencé à en faire parce qu'une coulée de boue avait pris une école de montagne. J'avais dix-neuf ans. Je regardais des gens creuser à la main. Ils y restaient. Je me suis dit : il faut que quelque chose y aille à leur place.
- Et après je leur ai donné des noms. C'était une erreur de conception. Quand une chose a un nom, on n'arrive plus à dire « ce n'était qu'une chose ».
? Elle n'a pas quitté Numéro 91 des yeux. Elle n'a pas l'air de savoir qu'il fait nuit.
> rester | Approcher une chaise, et attendre la batterie avec elle. | Vous avez veillé Numéro 91 avec Mei jusqu'à l'arrivée de la batterie. Elle s'est endormie sur votre manche.
- Tu devrais dormir, tu sais, tu…
V: Je tiens compagnie pendant qu'on travaille. C'est une fonction, il paraît.
- … C'est la meilleure. Je n'ai jamais réussi à la programmer.
> gens | Mei. Il y a des gens, dehors. Avec des noms, aussi. | Vous avez rappelé à Mei que les gens aussi avaient des noms. Cette nuit-là, elle en a appelé une : Elena.
- Je sais. C'est ça qui fait peur. Un drone, si je le perds, je peux dire que c'est moi qui l'ai mal fait.
V: Et une personne ?
- Une personne, je ne pourrai jamais dire que je saurais la refaire.
=
* À quatre heures, Elena arrive en pyjama, la batterie sous le bras et du pain dans la poche. Elle ne demande rien. Elle s'assoit de l'autre côté.
Elena: Pousse-toi. Tu trembles. Je tiens la pince.
- Merci d'être… en ligne.
* Clic. L'œil bleu s'allume. Numéro 91 regarde les trois visages au-dessus de lui, tousse, et dit : « Vous êtes nombreux. »

# EVT126 M013
* Iron Fortress, sous le mur d'enceinte. Un atelier effondré. Il y a des gens derrière : trois mécaniciens, et un drone qui émet encore, tout faible, depuis cent vingt jours.
- C'est Numéro 76. Je l'avais cru perdu. Il a trouvé un passage d'air et il est resté dedans. Il leur a fait de la lumière.
Iris: Le sas se referme dans sept minutes. Il y a de la place pour un passage. Pas pour deux.
* L'ouverture est haute comme une chaise. Mei a Numéro 91 dans les mains. C'est exactement pour cela qu'il a été fait. Elle ne le lâche pas.
- C'est simple. Il entre, il élargit, ils sortent. Il ne ressort pas. C'est… sa fonction. C'est la fonction. Je l'ai fait quatre-vingt-dix fois.
? Numéro 91 allume son œil. « D'accord », dit-il. Il a une toute petite voix.
> moi | On élargit nous-mêmes. À la main. | Vous avez creusé avec Mei, à la main, sous l'Iron Fortress. Vous n'avez perdu personne, pas même un drone.
- À la main ? Comme les gens de la montagne ?
V: On est deux. Et Iris tient le sas.
Iris: Je le tiens. Creusez.
> deux | Il entre, mais avec un câble. On le tire. | Numéro 91 est entré au bout d'un câble. Vous l'avez tous tiré. Il est revenu avec un éclat à l'aile et un avis sur tout.
- Un câble ? Ça le ralentit de quarante pour cent !
V: Et ça le ramène.
- … Je n'avais jamais mis de câble. En quatre-vingt-dix fois. Personne ne m'a dit de mettre un CÂBLE.
=
* Trois mécaniciens sortent en clignant des yeux. Le dernier porte contre lui un petit drone cabossé, vert menthe, une aile en moins. Numéro 76.
Iris: Le sas. Maintenant. Tous. Je vous en prie.
- Tous. Oui. TOUS !
* Dans le wagon, Mei a deux drones sur les genoux. Elle a sorti le carnet. Elle cherche la ligne 76. Il y a une date dessus. Elle la barre, très proprement, à la règle.
- Je n'avais jamais barré une date.

# EVT127 Q14
* On n'entre pas chez Mei, on est introduit. Numéro 91 annonce votre nom. Tabouret, ou Tss, ou quel que soit son nom, vous prend votre manteau et le donne au mur.
- Fais attention au plafond, ils dorment. Et au sol, il compose.
V: Il compose ?
- L'aspirateur. Regarde la poussière. « Miette sous le lit / je t'évite et je reviens / automne partout. » C'est un défaut de trajectoire. Je ne le corrige pas.
* Le mur du fond est couvert de petites plaques vertes. Quatre-vingt-dix. Sous chacune, un perchoir vide. L'une des plaques a été retournée : 76.
- C'est la chambre des robots. Moi, je dors… quelque part. Là. Sous les plans.
? Il y a une table. Elle est pour deux personnes. L'une des deux places est occupée par un étau.
> etau | Retirer l'étau. | Vous avez libéré une chaise chez Mei. L'étau dort désormais sur l'étagère, avec une couverture.
- Il tenait la place !
V: Il l'a très bien tenue. À moi.
- … Oh. Il attendait quelqu'un. Je croyais que je manquais juste d'établi.
> perchoir | On peut s'asseoir sous un perchoir vide ? | Vous avez dîné avec Mei sous le perchoir du numéro 40. Elle vous a raconté l'incendie, puis la blague qu'il savait faire.
- Celui du 40. Il aimait bien le bruit.
V: Raconte-le-moi.
- Il savait imiter la sonnette. Tout le monde allait ouvrir. Tout le temps. C'était insupportable. C'était… il me manque énormément.
=
- J'ai toujours pensé que j'aimais mieux les machines parce qu'elles sont fiables. Mais 74 mentait. 12 boudait. 91 dit tout à tout le monde. Elles ne sont pas fiables du tout.
V: Alors pourquoi ?
- Parce qu'elles ne partent pas sans que je le leur aie demandé.
* Numéro 91 se pose entre vous deux, sur la table. Il regarde l'un, l'autre. « Elle a fait du riz », annonce-t-il. « Pour deux. Elle a compté les grains. » Elle devient de la couleur d'une alarme.

# EVT128 Q02
* Le Festival mécanique : courses de robots, orchestre de compresseurs, concours du plus beau joint. Mei a organisé un spectacle. Elle s'est cachée dessous.
Carmen: Où est Mei ? On lance le spectacle dans deux minutes !
- Je suis sous la scène. C'est de là qu'on voit le mieux les câbles.
V: Tu ne montes pas ?
- Les drones montent. Les gens regardent les drones. C'est pour ça que je les ai faits petits et mignons. Ça détourne l'attention.
* Au-dessus de vos têtes, le public tape des pieds. De la poussière tombe entre les lattes. Dix drones sont alignés au bord de la trappe et la regardent, elle.
? Numéro 91 a l'œil qui clignote. Il ne décolle pas. Aucun ne décolle.
> cassent | Ils sont en panne ? | Les dix drones de Mei ont refusé de décoller sans elle. Ce n'était pas une panne.
- Non. Batteries pleines. Vent nul. Ils… Pourquoi ils ne… Numéro 91 ?
* « On attend Mei », dit-il.
- C'est une mutinerie. Je n'ai PAS programmé ça !
> porter | Tu montes, et moi, je tiens les câbles. | Vous avez tenu les câbles sous la scène pendant que Mei était dessus. Vous avez reçu beaucoup de poussière.
- Et s'ils s'emmêlent ?
V: Je parlerai doucement aux câbles. Elena m'a appris.
- … Le bleu est susceptible.
=
* Elle est au milieu de la scène, minuscule et debout, son manteau plein de poches. Les drones montent autour d'elle comme des lanternes et se mettent à tourner. Elle lève la main. Ils la suivent.
Carmen: Mesdames, messieurs : Docteure Mei !
- Ils sont dix. Il y en a eu cent. Je voudrais vous dire les noms.
* Elle dit les noms. Tous. Cela prend sept minutes. À chaque nom, dans la salle, quelqu'un allume une lampe. Ils avaient été sauvés, celui-là, celle-là, par le 12, par le 40, par le 63. Ils étaient venus exprès.
- … Oh. C'est VOUS.

# EVT129 Q33
* Le jardin, un banc. Numéro 91 est posé sur le dossier. Elle lui a demandé de fermer les yeux. Il triche.
- J'ai fait un appareil. C'est idiot. C'est deux boîtes. Si j'appuie sur l'une, l'autre s'allume. Ça ne transmet rien. Aucune information. Juste : « je suis là ».
- J'ai mis trois semaines à le simplifier. Au début, il y avait un écran.
@ami
- Il y en a une pour toi. Rien ne t'oblige à appuyer. C'est seulement si tu… C'est comme un drone, mais à l'envers : ça ne va nulle part, et quelqu'un sait que tu es là.
? Elle a déjà appuyé sur la sienne. La vôtre est allumée, dans votre main, vert menthe.
> appuyer | Appuyer. | Vous avez une boîte qui s'allume quand Mei pense à vous. Elle s'allume souvent vers trois heures du matin, accompagnée d'un plan.
* La sienne s'allume. Elle en a le souffle coupé, et la montre à Numéro 91.
- Ça marche ! C'est toi ! C'est toi, là, dans la boîte !
V: Je suis à côté de toi.
- Oui ! Et EN PLUS dans la boîte !
> elena | Il en faudrait une troisième. Pour Elena. | Mei a fabriqué une troisième boîte, pour Elena. Puis une pour Rebecca. Il y en a dix-neuf, à ce jour.
- Une troisième ? Mais il faut recalculer la fréquence, et… oh. Oui. Oh, elle va pleurer sur ses gants.
V: Et une pour Bruno.
- Il va s'asseoir dessus.
=
- Les gens, c'est un protocole très compliqué. On n'a pas la documentation.
V: Tu te débrouilles bien.
- C'est parce que je t'ai comme exemple. Tu es une très bonne documentation.
* Numéro 91 rouvre les yeux. « Elle voulait dire ami », précise-t-il. « Elle s'est entraînée sur moi. »
@romance
- Il y en a une pour toi. Et je dois te dire quelque chose qui n'entre pas dans la boîte. J'ai essayé. J'ai testé neuf couleurs de lumière. Il n'y en a aucune qui veuille dire exactement ça.
* Elle lisse son manteau. Toutes les poches sont vides : elle n'a rien pris avec elle, pour ne pas avoir où se cacher.
- Je préfère ta compagnie. À celle des machines. À celle de toutes les machines. C'est… une phrase très importante, pour moi. Je ne sais pas si elle s'entend bien.
? Numéro 91 a cessé de faire semblant de dormir.
> entends | Je l'ai entendue. C'est la plus belle qu'on m'ait dite. | Mei vous préfère à toutes les machines. Vous savez exactement ce que cela pèse.
- À toutes, tu sais. Même au tour à commande numérique.
V: Même à lui ?
- … Il est au courant. Il a bien réagi.
> lumiere | Appuyer sur la boîte. Longtemps. | Vous avez répondu à Mei par une lumière qui ne s'éteignait plus. Elle a compris au bout de quatre secondes.
* Sa boîte s'allume. Reste allumée. Elle compte tout bas. Une, deux, trois, quatre. Vous ne lâchez pas.
- Ça ne s'éteint pas. … Oh. OH. C'est un oui. C'est un signal continu, c'est un OUI !
> non~ | Je t'ai entendue. Je réponds avec des mots : non, pas comme ça. Mais je suis là. | Vous avez répondu à Mei avec des mots, comme elle le demandait. Elle a gardé les deux boîtes allumées.
- Merci. C'est très clair. Je n'ai pas besoin de chercher la panne.
* Elle sort un petit tournevis d'une manche, le regarde, le range. Ce n'est pas quelque chose qui se dévisse.
V: Tu es triste ?
- Oui. Je crois. C'est au milieu, là, un peu à gauche. Ça n'empêche rien de fonctionner.
V: Et les boîtes ?
- Elles disent « je suis là ». Ça reste vrai des deux côtés. J'ai vérifié : je n'ai rien à recâbler.
* Numéro 91 ouvre un œil, constate, et vient se poser sur votre genou à vous. Mei dit qu'il n'a pas été programmé pour ça.
=
- J'ai une liste de conditions. Elle est courte. Quand je suis dans la lune, tu tires sur ma manche. Tu ne te sacrifies pas. Jamais. Il faut un câble. Et si ça s'arrête, tu me le dis avec des mots, parce que les silences, je les prends pour des pannes.
V: Avec des mots. Et un câble.
- Est-ce que je peux… Il paraît qu'on demande. J'ai lu.
V: Oui.
[adulte] * Elle pose sa télécommande sur le banc, hors de portée. Elle vous embrasse avec beaucoup d'attention, comme une première mise sous tension. « Je le savais », dit Numéro 91. Elle l'éteint, sans se retourner, du bout du doigt.
[sobre] * Elle pose sa télécommande sur le banc, hors de portée. Elle vous prend dans ses bras avec beaucoup d'attention, comme une première mise sous tension. « Je le savais », dit Numéro 91. Elle l'éteint, sans se retourner, du bout du doigt.

# EVT130 Q10
* Le laboratoire a poussé ses murs. Il y a vingt établis, et derrière chacun, quelqu'un : une aide-soignante, un vieux docker, deux sœurs réfugiées, Filou. C'est la première classe de l'école de drones.
- Bonjour. Je suis Mei. Règle numéro un : on lui donne un nom. Règle numéro deux : on lui met un câble.
Elena: Et la trois ?
- La trois, c'est toi qui la dis.
Elena: Quand il casse, on lui demande pardon, et on le répare ENSEMBLE !
@ami
? Le premier drone de la classe s'allume, à la table du docker. Il est de travers. Son œil est vert. Elle vous fait signe de venir.
> nom | Demander son nom au docker. | Le premier drone de la classe s'appelle Jeannine. Le docker n'a pas voulu dire pourquoi. Tout le monde a compris.
V: Comment s'appelle-t-il ?
* « Jeannine », dit le docker. Il se mouche. Mei lui prend le bras, sans télécommande, sans intermédiaire.
- C'est un très bon nom. Elle volera longtemps.
> voler | Le laisser décoller sans rien toucher. | Le premier drone de la classe a décollé de travers et s'est posé sur l'épaule de Mei. Il ne s'est trompé de personne.
* Il monte, il penche, il hésite. Vingt personnes penchent la tête avec lui. Et il va se poser, comme au premier jour, sur une épaule : la sienne.
- Oh. Bonjour, toi.
=
Elena: Regarde-moi ça, il t'a reconnue !
- C'est statistiquement improbable. Je suis très émue.
- J'ai fait cent drones toute seule. Ce matin, il y en a vingt de plus, et je n'ai soudé rien du tout. J'ai juste parlé. Aux GENS.
V: C'était comment ?
- Fatigant. Je recommence demain.
* Sur le mur des plaques, elle a accroché le perchoir 101. Il n'est pas pour un drone. Dessus, il y a une petite boîte allumée, vert menthe, qui ne sert à rien d'autre qu'à dire : je suis là.
@romance
? Elle fait le tour des établis. À chaque passage, elle effleure votre main, comme on vérifie une connexion.
> fil | La retenir une seconde de plus, à chaque passage. | À la première classe de l'école de drones, la connexion entre Mei et vous n'a pas été interrompue une seule fois.
- Contact.
V: Contact.
- Signal excellent. Je continue. Je repasse dans quatre minutes.
> eleve | S'asseoir à un établi, comme élève. | Vous avez fabriqué un drone affreux à l'école de Mei. Il ne vole pas. Il est sur la table de nuit.
- Tu as monté l'hélice à l'envers.
V: Il préfère aller vers le bas.
- C'est… un drone de sol. C'est nouveau. Je l'adore.
=
* Le soir, on dégage le lit des plans. Il était plus grand qu'on ne croyait. Dix drones dorment au plafond, ailes repliées. Numéro 91 a demandé à être mis dans le couloir. Il a dit : « Par discrétion. »
- J'ai écrit une nouvelle ligne, dans le carnet. Il n'y a pas de numéro. Il y a ton nom. Et à la place de la date, j'ai mis un tiret.
V: C'est quoi, le tiret ?
- C'est « en cours ».
[adulte] * Elle pose les deux boîtes côte à côte sur la table de nuit. Elles s'allument, toutes les deux, alors que personne n'a appuyé. C'est peut-être un défaut. Elle ne le corrige pas.
[sobre] * Elle garde une boîte et vous met l'autre dans la main, pour le chemin. Elle s'allume avant le bout du couloir. C'est peut-être un défaut. Elle ne le corrige pas.
`,
  talks: `
Numéro 91 s'est disputé avec la porte automatique. | Qui a gagné ? => La porte. Elle a plus d'expérience. | À quel sujet ? => Une question de priorité. Il a déposé un recours.
J'ai oublié de manger. J'ai mis une alarme. J'ai oublié pourquoi elle sonnait. | Viens manger. => Oh ! C'était pour ça ! C'est très élégant, comme solution : tu es une alarme avec des jambes. | Et tu as fait quoi ? => Je l'ai réparée. Elle marchait. Maintenant elle sonne en majeur.
Tu sais qu'un drone n'a pas peur du noir ? Mais il vole plus près des murs. | Comme les gens. => Oui. J'ai cru longtemps que c'était un défaut de capteur. | Tu l'as corrigé ? => J'ai mis une petite lumière. Elle ne sert à rien. Il vole au milieu, maintenant.
Bruno m'a demandé un robot qui fait des crêpes. | C'est faisable ? => Très. Mais il aime les faire. Il voulait surtout que quelqu'un vienne voir. | Tu l'as fait ? => J'ai fait un robot qui dit « encore ». Il est ravi.
Elena dit bonjour aux boulons. Un par un. J'ai chronométré : onze minutes par jour. | C'est long. => Oui. Son taux de panne est deux fois plus bas que le mien. Je dis bonjour depuis lundi. | Tu devrais essayer. => J'ai commencé par les vis. C'est plus informel.
Akira dit que je personnifie les objets. | Et toi, tu en dis quoi ? => J'ai répondu qu'elle objectifiait les personnes. On a bien ri. Enfin, 91 a ri. | Elle insulte sa cafetière. => Exactement ! Avec son prénom complet !
J'ai déjeuné avec quatre personnes. En même temps. Il y avait trois conversations. | Tu as survécu ? => J'en ai suivi deux ! La troisième, je l'ai devinée au ton. | C'était bien ? => C'était bruyant et j'ai envie d'y retourner. C'est normal, comme symptôme ?
Si je tombais en panne, tu ferais quoi ? | Je resterais à côté. => … C'est la bonne réponse. Il n'y avait pas d'autre option correcte. Je suis contente. | J'appellerais Elena. => Bonne procédure. Et après, tu resterais à côté ?
`
};
