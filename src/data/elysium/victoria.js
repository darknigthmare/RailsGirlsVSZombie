// Victoria — distinguer le pardon du relâchement.
export default {
  love: ['G02', 'G11', 'G07'], like: ['G04', 'G15', 'G22', 'G12'],
  thanks: { love: "Vous avez du goût, et vous avez pris la peine de vous en servir. Je suis touchée. Ne l'ébruitez pas.", like: "C'est une attention très correcte. Asseyez-vous donc.", meh: "L'intention est reçue. L'objet sera… affecté quelque part." },
  haunts: ['Q06', 'Q05', 'Q18', 'Q17', 'Q34', 'Q33'],
  home: { style: 'luxe', text: "Un lustre remonté pièce par pièce, un service à thé auquel il manque une tasse, une photo de pont retournée contre le mur. Les coussins sont alignés au millimètre.", wall: '#3a4668', floor: '#5b4634', accent: '#e8c36a' },
  decor: [["Fauteuil de réception", 1200, "Deux personnes peuvent s'y disputer confortablement."], ["Horloge de gare", 900, "Marcus la lui a cédée. Elle avance d'une minute. Elle aussi."], ["Tapis de l'état-major", 1500, "On y voit encore la trace d'une table et de plusieurs décisions."], ["Tasse manquante", 350, "Différente des autres. Elle la donne toujours aux invités qu'elle préfère."], ["Vitrine à décorations", 700, "Vide. C'est un choix, et elle l'explique volontiers."]],
  events: `
# EVT031 Q05
* Elle attend au garde-à-vous devant la carte, casquette sous le bras. Son uniforme a traversé trois incendies ; le pli du pantalon, aucun.
- Victoria, artillerie. Je viens du Precinct 13. J'y commandais la défense.
V: Bienvenue. Installez-vous.
- J'ai relevé, depuis l'escalier : deux sentinelles assises, une caisse de munitions servant de table basse, et un homme qui parle à un moteur.
Bruno: Il répond, madame.
- Je n'en doute pas. À qui dois-je remettre ce rapport ?
V: À moi. C'est la régulation, ici. On n'a pas vraiment de grades.
* Elle digère l'information comme une arête.
? Elle vous tend trois feuillets. L'écriture est si droite qu'on pourrait tirer des rails dessus.
> lire | Lire les trois feuillets, là, debout, jusqu'au bout. | Vous avez lu le premier rapport de Victoria en entier. Elle a chronométré.
- Quatre minutes. Vous avez lu. On ne lit plus les rapports, d'ordinaire ; on les pèse.
V: Le point sept est juste. On déplace la caisse ce soir.
> the | Le rapport d'abord, ou un thé d'abord ? | Vous avez proposé un thé à Victoria avant de parler service.
- Un thé. Vous avez du thé.
V: Du mauvais.
- Du thé mauvais est encore une institution. Je vous suis.
=
- Une dernière chose. Vous lirez dans mon dossier qu'il y a eu un pont. Je préfère que vous me le demandiez, plutôt qu'à d'autres.
V: Pas ce soir.
- Non. Pas ce soir. Merci.
* Le lendemain, les sentinelles sont debout. L'une d'elles a un coussin. Il porte, brodées, les initiales de Victoria.

# EVT032 Q17
* Dix-sept heures. Le salon a été, il n'y a pas d'autre mot, dressé. Une nappe, quatre tasses, une théière qui fuit avec distinction.
- Vous êtes à l'heure. Asseyez-vous. Il manque une tasse au service, aussi l'une est différente. Elle est pour vous.
V: Où est la vraie ?
- Sous un pont. J'ai emporté le service dans une couverture. C'est stupide, n'est-ce pas ? On sauve ce qui ne crie pas.
* Elle verse sans une goutte à côté. Puis la théière fuit, exactement sur la nappe.
Sasha: Il y a du thé ? Je peux tremper un biscuit protéiné ?
- Vous pouvez. Je détournerai les yeux.
? Sasha trempe. Le biscuit s'effondre. Un silence tragique s'installe.
> tremper | Tremper le vôtre aussi, par solidarité. | Vous avez trempé votre biscuit au thé de Victoria. Elle a fini par tremper le sien.
- Vous aussi. C'est donc une mutinerie.
* Elle regarde son propre biscuit. Regarde la porte. Et le trempe, deux secondes, comme on brûle un document.
- … C'est bien meilleur. C'est révoltant.
> etiquette | Expliquer à Sasha la théorie du petit doigt. | Victoria vous a enseigné la tenue de la tasse. Sasha s'est fait une crampe.
Sasha: Comme ça ? On muscle quoi, avec ça ?
- Le caractère.
Sasha: Ah ouais. Ça tire.
=
- Au Precinct, nous prenions le thé pendant les tirs. Les hommes croyaient que j'étais calme. En réalité, je n'entendais plus ma main trembler, à cause des tasses.
V: Elle tremble encore ?
- Regardez la nappe. Elle fuit très bien, cette théière. C'est une couverture admirable.

# EVT033 Q04
* Victoria a fait installer une cible à quatre cents mètres, au bout du tunnel nord. Elle a mis des gants blancs. Personne ne lui a demandé pourquoi.
- Une épreuve d'élégance. Un coup, un seul, debout, sans appui, et le dos droit.
Bianca: Et si on rate ?
- On rate le dos droit.
* Bianca tire. Touche. Elle a fait ça avec un chewing-gum.
Bianca: Tour de contrôle, je suis la tour.
- C'est exact. C'est affreux, mais c'est exact.
? C'est votre tour. Le fusil est plus lourd que prévu, et Victoria corrige déjà votre menton du regard.
> tenue | Tirer le dos droit, quitte à rater. | Vous avez raté la cible avec beaucoup de panache. Victoria a applaudi.
* La balle part. Quelque part, un tuyau proteste.
- Raté. Magnifique. Le menton était parfait. Je préfère cent fois ça à une victoire voûtée.
Bianca: Vous vous rendez compte que l'ennemi ne note pas le menton ?
> viser | S'accroupir, viser salement, toucher. | Vous avez touché la cible à quatre cents mètres, dans une posture de crapaud, selon Victoria.
- Vous avez plié les genoux. Vous avez… On dirait un crapaud qui prie.
V: Il a touché, le crapaud.
- Il a touché. Je le consigne. Avec un dessin.
=
* Puis elle retire un gant, se place, respire. Un coup. Au bout du tunnel, la tôle chante.
- On croit que la tenue sert à être regardée. Elle sert à tenir. Quand tout tombe, on tombe moins vite.
Bianca: … C'était un joli tir.
- Merci, lieutenant.
* C'est la première phrase polie qu'elles échangent en trois semaines. Vous rangez les armes sans bruit, pour ne pas l'effrayer.

# EVT034 Q06
* La maquette de la ville est couverte de pions. Victoria a préparé la défense du pont ferroviaire. Raven et Bianca regardent la même case en secouant la tête.
- L'artillerie ici, la plateforme lourde là. Repli interdit avant vingt minutes.
Raven: Vingt, c'est long.
- C'est le temps nécessaire.
Bianca: C'est ce que vous aviez dit la dernière fois.
* Le pion que tenait Victoria reste en l'air.
Bianca: Je dis juste que si quelqu'un en bas vous demande de reculer, il faudra écouter. Même si le plan est beau.
? Victoria se tourne vers vous. Un arbitrage. Elle n'en a jamais demandé.
> plan | Le plan est bon. Ajoutez un signal de repli, à leur main. | Vous avez ajouté au plan de Victoria un signal de repli que tout le monde peut donner.
- Un ordre qui remonte. Du bas vers le haut.
Raven: Je peux travailler avec ça.
- C'est contraire à tout ce que j'ai appris. Écrivez-le en rouge, que je m'y habitue.
> bianca | Bianca a raison. Dix minutes. | Vous avez donné raison à Bianca devant tout l'état-major. Victoria a changé les pions elle-même.
- Dix. Vous me désavouez devant mes officiers.
V: Je vous évite un autre pont.
* Le mot tombe. Elle encaisse, debout, sans ciller. Puis elle déplace le pion.
- … Dix minutes.
=
- J'ai été fière d'être obéie. Pendant des années, j'ai cru que c'était la même chose que d'avoir raison.
Bianca: Pour ce que ça vaut, je vous aurais suivie sur tout le reste.
- Vous auriez pu le dire.
Bianca: Vous auriez pu demander.

# EVT035 Q18
* La bibliothèque, tard. Elle a retourné la photo du pont. On y voit un matin clair, des voitures arrêtées, des gens debout près des portières.
- Vous n'avez jamais demandé. J'ai attendu. J'en ai conclu que c'était à moi de le faire.
V: Je vous écoute.
- Precinct 13, neuvième jour. La horde passait par le pont. Derrière nous, quatre mille personnes. Sur le pont, cent douze. Leurs voitures étaient bloquées.
- J'ai demandé à la chasse de frapper la pile nord. Le pilote a refusé. J'ai donc fait tirer mes pièces.
- Le pilote avait vu des enfants. Il me l'a dit. J'ai répondu : tir de réglage. C'est la dernière chose que cent douze personnes ont entendue, s'ils avaient la radio.
? Elle raconte sans baisser la voix. C'est sa façon de ne pas se protéger.
> quatremille | Quatre mille personnes, Victoria. | Vous avez rappelé les quatre mille à Victoria. Elle les connaissait déjà.
- Oui. On me les donne toujours, comme une monnaie. J'aimerais que quelqu'un me laisse les deux nombres, sans faire la soustraction.
V: Alors je garde les deux.
> pilote | Le pilote, c'était Bianca. | Vous avez compris que Bianca était le pilote du pont.
- C'était elle. Elle avait raison, et j'ai peut-être eu raison aussi. C'est insupportable. On ne sait pas où le ranger.
V: Vous le lui avez dit ?
- Par écrit. Trois pages. Elle ne m'en a jamais parlé. J'en ai déduit qu'elle les avait lues.
=
- L'enquête m'aurait innocentée. J'y comptais beaucoup. Il n'y a plus d'enquêteurs. Je suis donc condamnée à me juger moi-même, et je suis un tribunal épouvantable.
V: Vous acceptez les témoins ?
- … Restez encore un peu. Je crois que c'est ce que font les témoins.
* Elle ne retourne pas la photo. Au matin, elle y est encore, face à la pièce.

# EVT036 M004
* Le Precinct 13, sous ses gyrophares morts. Dans la salle radio, les bandes ont enregistré tout le siège. Celle du neuvième jour est dans la machine.
- Nous sommes venus pour les fréquences. Le reste est facultatif.
Martha: Pas pour moi.
* Martha a tenu à venir. Elle porte son manteau de classe. Elle s'est assise devant le magnétophone, les mains sur les genoux.
Martha: Ma sœur était sur le pont. Je ne vous l'ai pas dit. Je voulais d'abord voir comment vous marchiez dans un couloir.
* Victoria enlève sa casquette. C'est un tout petit bruit.
- Madame. Je…
? La phrase ne vient pas. Elle, qui a toujours un ordre prêt, vous cherche du regard.
> laisser | Ne rien souffler. Attendre avec elle. | Vous avez laissé à Victoria le temps de trouver ses mots devant Martha.
* Les gyrophares font un tour, deux tours.
- Je vous demande pardon. Pas pour la décision. Pour la voix que j'avais en la donnant.
> avancer | Lui prendre la casquette des mains. | Vous avez tenu la casquette de Victoria pendant qu'elle demandait pardon.
- Je vous demande pardon. J'ai donné cet ordre comme on commande un café. Elle méritait que ma voix tremble.
=
Martha: Elle s'appelait Louise. Elle enseignait la musique. Elle aurait détesté votre uniforme.
- Louise. Bien. Je le retiendrai.
Martha: Je ne vous pardonne pas. Je vous confie son prénom. C'est autre chose, et c'est plus lourd. Rentrons.
- Rentrons. Madame… merci de me l'avoir confié.
* Dans le wagon, la bande est restée dans la machine. Aucune des deux ne l'a prise. Victoria est assise très droite. Elle pleure de la même façon.

# EVT037 Q14
* Un lustre, un parquet ciré, des rideaux qui tombent juste. Au milieu, Victoria, en robe de chambre bleu nuit, une clé à molette à la main.
- Vous me surprenez en pleine manœuvre. Le lustre refuse d'obéir.
V: Vous le menacez depuis longtemps ?
- Quarante minutes. Elena prétend qu'il faut lui parler. J'ai essayé. Je l'ai convoqué.
* Le lustre clignote, comme pour s'excuser. Sur la cheminée, les coussins, les livres et les bougies sont à égale distance. La photo du pont a un cadre.
- J'ai fait mettre deux prénoms au dos. Il en manque cent dix. Martha m'aide. Nous y passons le jeudi.
? Elle vous tend un coussin. Il va manifestement quelque part de très précis.
> travers | Le poser de travers. Exprès. | Vous avez posé un coussin de travers chez Victoria. Il y est toujours.
* Elle fixe le coussin. Sa main avance. S'arrête. Une veine bat à sa tempe.
- Je peux vivre avec ça. Je suis une adulte. Je peux absolument vivre avec ça.
V: Vous respirez ?
- Non. Mais j'y viens.
> lustre | Laissez le lustre. Asseyez-vous dessous avec moi. | Vous avez pris le thé sous un lustre éteint. Victoria a trouvé ça convenable.
- Dans le noir ?
V: Il y a la bougie.
- Nous aurons l'air de conspirateurs. … C'est assez plaisant.
=
- J'ai vécu dans des casernes. Un appartement, c'est autre chose. Personne ne m'inspecte. J'ai mis une semaine à comprendre que c'était le but.
V: Et vous avez ciré le parquet quand même.
- Pour le plaisir ! J'ignorais que cela pouvait se faire pour le plaisir.
* Le lustre s'allume tout seul, d'un coup, splendide. Elle lui adresse un bref salut militaire.

# EVT038 Q30
* Gala d'Elysium. Trois cents invités, un orchestre de sept personnes et d'un ampli. Victoria a rédigé le protocole : quarante pages. Il est en lambeaux depuis vingt minutes.
- On danse sur les tables réservées au buffet. Le buffet est sur les genoux de Bruno. Dimitri vend des places assises.
V: Les gens ont l'air heureux.
- C'est ce qui rend la situation si difficile à sanctionner.
* Marcus lui a demandé d'ouvrir le bal. Elle regarde la piste comme une plaine à découvert.
Marcus: Il suffit de choisir quelqu'un, commandante.
? Son regard passe sur vous, puis sur Bianca, seule au bar avec un verre d'eau.
> bianca | Pousser Victoria du coude vers le bar. | Victoria a ouvert le bal avec Bianca. Personne n'a mené ; elles se sont disputées en rythme.
- Vous plaisantez.
Bianca: Elle vient m'inviter ou m'arrêter ?
- Lieutenant. M'accorderiez-vous… ne mâchez pas en me répondant.
Bianca: C'est moi qui mène.
- Certainement pas.
> vous | Lui offrir votre bras. | Vous avez ouvert le bal avec Victoria. Vous avez marché sur sa robe. Une fois.
- Vous connaissez la valse ?
V: J'en ai vu une.
- Alors suivez-moi, et si je m'arrête, faites comme si c'était écrit.
Bianca: Vingt crédits que l'un des deux tombe !
=
* Au milieu de la danse, le protocole glisse de sa manche. Quarante pages sur la piste, sous cent chaussures. Elle les regarde s'envoler.
- Tant pis.
V: Pardon ?
- J'ai dit « tant pis ». C'est la première fois. Je crois que je vais le redire.

# EVT039 Q33
* Elle a laissé l'uniforme. Une robe simple, un châle, et les cheveux détachés, qui n'ont pas l'habitude et ne savent pas où aller.
- Je vous prie d'excuser ma tenue. Je n'en ai pas.
V: Vous êtes en robe.
- C'est bien ce que je dis.
@ami
- J'ai eu des supérieurs. Des subordonnés. Quelques ennemis de qualité. En trente-quatre ans, je n'ai pas appris le mot qui va entre les deux.
- Je voulais vous demander comment cela se pratique. L'amitié. J'ai pris un carnet.
? Le carnet est bien là. Il y a déjà un titre, souligné deux fois.
> carnet | Règle un : on range le carnet. | La première règle de votre amitié avec Victoria est de ne pas prendre de notes.
- Et la règle deux ?
V: Il n'y en a pas.
- C'est vertigineux. Continuez.
> thejeudi | On se dispute, et on revient le lendemain. | Vous avez promis à Victoria de vous disputer et de revenir le lendemain.
- Sans sanction ?
V: Sans sanction.
- Alors j'ai un certain nombre de reproches à formuler sur votre façon de ranger les dossiers. Je les gardais par politesse.
=
- Je peux donc me tromper devant vous.
V: C'est même recommandé.
- Très bien. Je me suis trompée sur ces rosiers : je les ai taillés comme une haie. Et je crois que le pardon n'est pas ce que je pensais.
V: C'est quoi ?
- Rester à table. C'est tout bête. J'aurais voulu qu'on me l'enseigne avant la balistique.
@romance
- J'ai rédigé une déclaration. Trois parties, une conclusion. Je viens de constater que je l'ai laissée dans l'uniforme.
V: Alors sans notes.
- Sans notes. Je ne sais plus me passer de vous. C'est une faute tactique majeure, et je la commets les yeux ouverts.
? Elle se tient très droite. Une mèche lui barre le visage, et elle n'ose pas la remettre en place.
> meche | Lui demander la permission de remettre la mèche. | Vous avez remis une mèche en place, avec la permission de Victoria.
- Accordée.
* Vos doigts frôlent sa tempe. Elle ferme les yeux, une seconde de plus qu'il ne faut pour une mèche.
> conclusion | J'aimerais entendre la conclusion. | Vous avez demandé la conclusion de sa déclaration à Victoria. Elle tenait en trois mots.
- La conclusion… est que je vous aime. Les trois parties menaient toutes là. C'était très bien construit.
> non~ | Je vous réponds en face : pas de cette façon-là. Et je ne vous quitte pas. | Vous avez dit non à Victoria, en face. Elle a rangé la mèche elle-même et a maintenu le thé du jeudi.
- Je vous remercie. C'est clair, c'est poli, et c'est exactement ce que j'aurais exigé d'un officier.
* Elle remet la mèche en place toute seule. Il lui faut deux essais.
V: Vous regrettez de l'avoir dit ?
- Non. J'ai commis une faute tactique les yeux ouverts, et je constate que je suis encore debout. C'est très instructif. On devrait l'enseigner.
V: Le thé de jeudi tient toujours ?
- Le thé de jeudi est une institution. Il ne dépend pas de mes sentiments. Il dépend de la bouilloire.
- Asseyez-vous. Je vais vous lire la première partie. Elle parle de vos défauts. Elle est excellente, et il serait dommage de la perdre.
=
V: Et c'est réciproque.
- Ah. Très bien. Je n'avais pas prévu la suite du plan.
- Mes conditions : vous ne m'obéirez jamais. Et si un jour je deviens dure, vous me le direz en face, et vous resterez pour voir l'effet.
V: Accepté. Les miennes : tu me tutoies.
- N'exigez pas tout le même soir.
[adulte] * Elle vous embrasse avec une rigueur admirable, puis sans aucune rigueur. « Tu vois, dit-elle au bout d'un moment. J'y arrive. »
[sobre] * Elle vous offre son bras avec une rigueur admirable, puis elle s'y appuie sans aucune rigueur. « Tu vois, dit-elle au bout de trois allées. J'y arrive. »

# EVT040 Q05
* Le conseil veut un commandement unique avant l'opération Omega. Marcus a posé sa casquette de chef de gare sur la table et désigné Victoria du menton.
Marcus: Tout le monde a voté. Même le chat.
- C'est un honneur. J'ai donc une réponse. Non.
Bianca: Pardon ?
- Une chaîne de commandement digne, c'est une chaîne que l'on peut remonter. J'accepte la salle tactique. J'exige un conseil au-dessus, élu, avec des civils. Martha le présidera.
Martha: Vous me donnez le droit de vous interdire de tirer.
- C'est précisément ce que je vous donne.
@ami
? Martha vous regarde. Elle veut savoir ce qu'en dit la régulation.
> signer | Je signe. Et je demande à voir l'encre. | Vous avez signé la charte d'Elysium après Victoria, avec sa plume.
- Ma plume. Prenez-en soin, elle a servi à des choses moins jolies.
> louise | Sous quel nom, cette charte ? | La charte d'Elysium s'appelle la charte Louise.
- J'avais pensé… si Madame l'autorise. La charte Louise.
Martha: … Elle aurait corrigé l'orthographe.
- J'ai déjà corrigé l'orthographe.
=
Bianca: J'ai lu votre lettre, vous savez. Les trois pages. J'attendais que vous le disiez à voix haute.
- Je vous présente mes excuses, lieutenant. À voix haute.
Bianca: Capitaine. J'ai été promue ce matin. Par vous.
- Alors apprenez à lire vos affectations. Et venez dîner, tous les deux. Je ferai le thé. Il sera mauvais.
* Le soir, sur sa cheminée, la photo du pont a cent douze prénoms au dos. Le coussin est de travers. Elle n'y touche plus.
@romance
? Le conseil sort. Il ne reste que vous, la carte, et la casquette de Marcus.
> reine | Alors, comment fait-on quand la reine abdique ? | Vous avez demandé à Victoria ce que fait une reine qui abdique. Elle a répondu : elle dîne.
- Elle dîne. Elle met ses pieds sur une chaise. Elle a deux heures de retard partout et ne s'excuse pas.
> fier | Tu fais ma fierté. Voilà, c'est tout le rapport. | Vous avez dit votre fierté à Victoria. C'est le rapport le plus court qu'elle ait gardé.
- C'est un rapport bien mince. Je le classe avec les plus importants.
=
- Tu viens ?
V: Tu viens de me dire « tu ».
- Oui. Je m'y prépare depuis mardi. Ne me fais pas perdre le rythme.
* Chez elle, le lustre s'allume du premier coup. Elle retire ses gants, un doigt après l'autre, et les pose de travers sur la table. Exprès.
- Il y a deux tasses. Elles sont dépareillées. J'ai enfin compris que ça faisait une paire.
V: Et le protocole ?
[adulte] - Page quarante : « La suite n'est pas communiquée. »
[adulte] * Elle ferme la porte elle-même, sans claquer. C'est, de toute sa carrière, le seul ordre qu'elle n'ait pas eu besoin de donner.
[sobre] - Page quarante : « Les invités restent jusqu'à la fin du disque. » J'ai choisi un disque long.
[sobre] * À minuit, elle vous raccompagne jusqu'à la porte et la laisse entrouverte. C'est, de toute sa carrière, la seule porte qu'elle n'ait pas contrôlée deux fois.
`,
  talks: `
Quelqu'un a mis ses bottes sur la table tactique. J'ai une empreinte. | C'est Bianca. => Je le sais. Je veux qu'elle l'avoue avant dix-huit heures. | Donne-moi l'empreinte. => Pointure trente-neuf, talon usé à gauche. Je connais mes officiers.
Vous courbez le dos devant votre pupitre. | La chaise est basse. => Les trônes aussi. C'est la tête qui fait le reste. | Comme ça ? => Mieux. Vous avez l'air d'une décision.
On m'a demandé si l'artillerie était un art. | Et c'en est un ? => C'est un art où l'on n'invite jamais le public au premier rang. | Un métier ? => Un métier dont on aimerait qu'il disparaisse. Comme tous les plus sérieux.
J'ai appris à Ashley le salut réglementaire. | Et comment ça se passe ? => Elle a ajouté une pirouette. Je n'ai pas trouvé d'article qui l'interdise. | Elle le mérite. => Elle mérite un grade. Ne lui dites pas lequel j'ai en tête.
Le thé est imbuvable. J'en reprendrai. | Je m'en charge. => Trois minutes d'infusion. Pas quatre. À quatre, il se venge. | Il y a du café. => Nous sommes au bord de la fin du monde, pas au-delà.
Le jeudi, je lis des noms avec Martha. | Et les autres jours ? => Je les sais par cœur, les autres jours. | Je peux venir ? => … Oui. On manque de voix.
Bianca a dit bonjour. La première. J'ai répondu trop vite, je crois. | Tu as répondu quoi ? => « Affirmatif. » Je n'en suis pas fière. | C'est un début. => C'est ce que m'a dit la théière.
J'ai ri, tout à l'heure. En réunion. Je n'avais pas demandé la parole. | On t'a entendue du quai. => On me l'a rapporté. Trois fois. Avec des dates. | À quel sujet ? => Un pion est tombé. Je ne saurais l'expliquer mieux.
`
};
