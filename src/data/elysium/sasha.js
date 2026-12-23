// Sasha — être restée ne se mérite pas.
export default {
  love: ['G20', 'G24', 'G21'], like: ['G10', 'G15', 'G18', 'G06'],
  thanks: { love: "Oh, ça c'est un point gagnant ! En plein dans l'angle ! Je peux te porter ? Je te porte.", like: "Bien joué ! Tu progresses. On fera de toi quelqu'un.", meh: "Sympa ! Ça pèse combien ? Je vais m'entraîner avec." },
  haunts: ['Q27', 'Q24', 'Q15', 'Q02', 'Q11', 'Q33'],
  home: { style: 'fitness', text: "Une barre au plafond, un tapis, six casiers. Cinq sont fermés à clé, avec un numéro. Le sien n'a pas de porte.", wall: '#4d6a8c', floor: '#7a6a4a', accent: '#ffd84a' },
  decor: [["Filet récupéré", 500, "Il sépare le lit du reste. On vient la voir en passant dessous."], ["Panneau de score", 800, "Toujours à zéro partout. Elle dit que c'est le meilleur moment du match."], ["Banc de vestiaire", 350, "Six places. On s'y assoit enfin à plusieurs."], ["Mur d'escalade", 1200, "Il mène à un placard à biscuits. Pure motivation."], ["Lampe de gymnase", 600, "Elle met deux minutes à s'allumer. Il faut arriver en avance."]],
  events: `
# EVT091 Q27
* Il est six heures. Une blonde d'un mètre quatre-vingt-deux fait des pompes avec Marcus assis sur le dos. Marcus lit son journal.
- Soixante-huit ! Soixante-neuf ! Salut ! Tu dois être Régul ! Soixante-dix !
Marcus: Elle m'a demandé si j'étais libre cinq minutes. C'était à cinq heures.
- Sasha ! Capitaine ! Enfin, ancienne. Volley. Tu fais du sport ?
V: Je monte des escaliers.
- C'est parfait, on va commencer par les redescendre. Attrape !
* Un ballon vous arrive dans la poitrine à une vitesse déraisonnable.
? Vous l'avez attrapé. Avec le ventre, surtout.
> renvoyer | Le renvoyer. Fort. | Vous avez renvoyé son ballon à Sasha au premier essai. Il a cassé une lampe. Elle a hurlé de joie.
* Il passe à deux mètres d'elle et décapite une ampoule.
- MAGNIFIQUE ! Aucune technique ! Toute l'envie ! On peut travailler avec ça !
> souffle | Demander une minute. Pour respirer. | Vous avez demandé une minute à Sasha. Elle vous a appris à respirer. Ça sert encore.
- Bien sûr. Assieds-toi. Inspire quatre temps. Bloque. Souffle six. Voilà. La plupart des gens oublient de souffler.
Marcus: Moi, je souffle depuis cinq heures.
=
- Règle de la maison : chacun a un programme. Le tien, c'est trois étages, vingt ballons, et une sieste.
V: Une sieste ?
- C'est le muscle le plus négligé du pays ! Allez, équipe, on y va !
* Elle a dit « équipe ». Elle a regardé à sa droite, puis à sa gauche, une fraction de seconde, comme pour compter. Puis elle est partie en courant.

# EVT092 Q15
* La cantine, avant l'aube. Elle a posé six assiettes. Six fourchettes. Elle est toute seule, et elle prépare une omelette de la taille d'une roue de wagon.
- Petit-déj' des champions ! Assieds-toi ! Œufs, pain, œufs, et un fruit pour la conscience.
V: On attend du monde ?
- Hein ? Non. Ah, les assiettes. L'habitude. Je sais plus cuisiner pour moins de six.
* Elle rit. Elle en range quatre. Elle les range très lentement, en faisant attention qu'elles ne s'entrechoquent pas.
- La une, c'était Vika. Elle mangeait les blancs. La deux, Oksana, les jaunes. Tu vois l'intérêt de les asseoir côte à côte.
V: Et la quatre ?
- Dasha. Elle ne mangeait rien avant un match. Après, elle mangeait tout. Y compris le mien.
? Il reste deux assiettes et une omelette pour six.
> inviter | Aller chercher quatre personnes dans le couloir. | Vous avez ramené quatre inconnus au petit déjeuner de Sasha. Ils reviennent tous les matins.
* Vous revenez avec Viktor, Hana, un garde en pantoufles et Luna, qui dort encore à moitié.
- … T'as fait un six ! T'as fait un six pile ! Viktor, tu prends les jaunes !
> manger | Prendre sa fourchette et s'attaquer à la montagne. | Vous avez mangé la moitié d'une omelette pour six. Sasha a mangé l'autre. Aucun regret.
- Tu vas pas y arriver.
V: Regarde-moi.
- Balle de match ! Allez ! Allez, mâche !
=
- Tous les jours pareil : lever, footing, six assiettes. Je me dis que si je tiens la routine, l'équipe existe encore un peu. C'est bête.
V: C'est de l'entraînement.
- Pour quel match, tu crois ?
* Elle a posé la question sur un ton léger. Elle vous regarde quand même, le temps d'une bouchée, comme si vous aviez le calendrier.

# EVT093 Q24
* Le grand tournoi de plage d'Elysium. Du sable de fret, un filet recousu, un public en délire. Sasha vous a mis dans son équipe. Son équipe, c'est vous.
- Deux contre deux. En face, Bianca et Carmen. Elles sont rapides, elles sont fortes, et elles se détestent. C'est notre chance.
Carmen: On ne se déteste pas ! On se départage !
Bianca: Tour de contrôle : j'ai la balle, tu as tort.
* Sasha couvre le terrain entier. Elle plonge devant vous, derrière vous, une fois littéralement par-dessus vous. À douze partout, elle est en nage et vous n'avez pas touché un ballon.
? Balle de match. Le ballon monte. Il est pour vous. Elle est déjà en train de courir dessus.
> mienne | « J'AI ! » | Vous avez crié « j'ai ! » et Sasha s'est arrêtée. Le ballon est passé du bon côté, tout juste.
V: J'AI !
* Elle s'arrête net, à un mètre. C'est visiblement contre sa nature. Vous frappez. Le ballon touche le filet, réfléchit, et tombe chez elles.
- TU L'AVAIS ! TU L'AVAIS, ESPÈCE DE LÉGENDE !
> laisser | La laisser prendre. Elle en a besoin. | Vous avez laissé la balle de match à Sasha. Elle a gagné. Elle vous a demandé pardon après.
* Elle plonge, elle sauve, elle retombe sur le coude et marque. Le public explose. Elle se relève et, au lieu de lever les bras, elle vous regarde.
- J'ai pris ta balle.
V: On a gagné.
- J'ai pris TA balle. Pardon. Une capitaine ne fait pas ça.
=
V: Ton coude saigne.
- C'est du sable rouge.
Bianca: Match magnifique. Je demande un audit du sable.
- La revanche jeudi ! Et toi, mon équipe, tu viens là !
* Vous vous retrouvez à un mètre quatre-vingts du sol, sur ses épaules. De là-haut, on voit qu'elle a du sang au coude. Elle ne l'a dit à personne. À personne sauf, maintenant, à vous, parce que ça a taché votre genou.

# EVT094 Q36
* Concours d'énergie. Un vélo relié à une dynamo, une dynamo reliée à une ampoule, et Akira qui prend les mesures. Sasha pédale depuis quarante minutes.
- Combien ?
Akira: Quatre cent dix watts. C'est absurde. Tu alimentes un grille-pain, une lampe et ma mauvaise humeur.
- Quatre cent vingt, et tu me devras un café !
Akira: Ta fréquence cardiaque est déraisonnable.
- Elle a l'habitude !
* L'ampoule brille à faire mal. Les jambes de Sasha tremblent. Elle sourit toujours, mais son sourire est tout seul, le reste du visage est parti.
? Il y a un deuxième vélo, à côté. Il n'est branché à rien.
> pedaler | S'asseoir sur l'autre vélo et pédaler avec elle. | Vous avez pédalé à côté de Sasha sur un vélo qui n'éclairait rien. Elle a ralenti pour rester à votre hauteur.
Akira: Tu sais que le tien n'est pas raccordé ?
V: Je sais.
- … Tu vas à deux à l'heure.
V: Je t'attends.
* Elle ralentit. L'ampoule faiblit. Personne ne tombe dans le noir.
> debrancher | Débrancher l'ampoule. | Vous avez débranché l'ampoule de Sasha. Elle a pédalé dix secondes dans le noir avant de rire.
* Noir. On entend encore la chaîne tourner. Dix secondes.
- … T'as débranché ma lampe.
V: Le match est fini, capitaine.
Akira: Quatre cent dix-huit. Je dirai quatre cent vingt. Je te dois un café.
=
- Dans un avion, il y a un truc qui s'appelle le siège vide. Tu le vois pas, au sol. T'es avec ta cheville dans la glace, tu fais des petits signes au hublot.
Akira: Quel avion ?
- Aucun. Je délire. C'est les watts.
* Akira vous regarde. Elle a déjà trouvé le vol, l'heure, la liste des passagères. Elle éteint sa visière sans rien dire.

# EVT095 Q27
* La salle de fitness, lumières éteintes. Elle est assise sur le banc de vestiaire, un sac de sport ouvert à ses pieds. Il contient une cheville bandée d'avance, un maillot numéro 6 et un billet d'avion.
- Tu veux savoir le plus drôle ? C'était une entorse. Une toute petite. La kiné m'a dit : tu peux jouer, tu voleras avec un sac de glace.
- Et j'ai dit non. J'étais vexée. J'avais raté une finale. Je voulais bouder un jour de plus à l'hôtel. Un jour.
V: Et l'avion est parti.
- Terminal Zero, sept heures quarante. Cinq filles, un coach. J'ai fait coucou.
* Elle bande sa cheville, celle qui n'a plus rien, avec des gestes impeccables. Elle serre. Un peu trop.
- Depuis, je m'entraîne pour les six. Vika avait un meilleur saut. Je travaille le saut. Dasha lisait le jeu. J'apprends. Si je deviens assez bonne, ça voudra dire qu'il fallait bien qu'il en reste une.
? Elle a fini de bander. Elle vous regarde comme on regarde l'arbitre.
> hasard | Il ne fallait pas. C'est tombé sur toi. | Vous avez dit à Sasha qu'elle n'avait rien fait pour rester. Elle vous en a voulu une minute entière.
- C'est… Non. Non, t'as pas le droit de dire ça. Si c'est du hasard, alors ça sert à RIEN.
* Une minute passe. Elle défait la bande, tour après tour.
- Si c'est du hasard… je peux arrêter de courir après, alors ?
> filles | Elles t'auraient dit quoi, les cinq ? | Vous savez ce que les cinq auraient dit à Sasha. C'est surtout Dasha qui parlait, et pas poliment.
- Vika m'aurait dit de poser cette haltère. Oksana aurait mangé mon dessert. Dasha…
V: Dasha ?
- « T'es encore en train de bouder, capitaine ? » … Elle aurait dit exactement ça.
=
- Je sais pas perdre, Régul. J'ai jamais appris. On m'a appris à me relever. C'est pas pareil.
V: On peut rester par terre un moment.
- C'est autorisé ?
V: Je suis l'arbitre.
* Elle s'allonge sur le tapis, les bras en croix. Vous aussi. Une demi-heure. La lampe de gymnase s'éteint, puis se rallume toute seule. Personne ne se relève.

# EVT096 M007
* La sous-station du tunnel, juste sous Terminal Zero. Elle est venue chercher des bobines de transformateur. Au-dessus du quai de la navette, le tableau des vols s'est arrêté sur sept heures quarante.
- Les bobines sont au fond. Quatre. Deux chacun.
Bianca: J'ai la boîte noire du vol. Elle était dans la tour. Tu veux que je te dise ?
* Bianca a dit ça dans la radio, d'une voix que vous ne lui connaissiez pas. Sasha a déjà une bobine sur l'épaule. Elle s'arrête.
- C'est quoi, ton « tu veux » ?
Bianca: Ça veut dire que j'ai écouté. Et que ça se dit, ou que ça ne se dit pas. C'est toi, le commandant de bord.
? La bobine pèse cinquante kilos. Elle ne pense pas à la poser.
> poser | Pose la bobine d'abord. | Vous avez fait poser la bobine à Sasha avant qu'elle entende. Elle s'est assise dessus.
* Elle la pose. Elle s'assoit dessus. Elle a l'air très grande et très jeune capitaine.
- Vas-y.
> main | Prendre l'autre bout de la bobine. | Vous avez porté la bobine avec Sasha pendant que Bianca parlait. À deux, on tient mieux.
* Vous prenez l'autre poignée. La charge se partage d'un coup.
- Ok. … Vas-y, Bianca. On tient.
=
Bianca: Ils ont déjà coupé les moteurs une fois, à cause des oiseaux. Ils ont tenu quarante minutes. Le commandant de bord a été parfait. Et derrière, on les entend. Elles chantent.
- Elles chantent quoi ?
Bianca: Je ne sais pas. Un truc idiot. Avec des claquements de mains.
- … L'échauffement. C'est l'échauffement. Oh, les filles.
Bianca: Horde côté tunnel. Je vous donne trois minutes. J'aurais aimé pouvoir vous donner plus.
* Dans le wagon, Sasha ne parle pas. Et puis sa main se met à taper sur sa cuisse. Deux coups, un silence, trois coups. Vous attrapez le rythme au troisième passage.

# EVT097 Q14
* Un appartement-gymnase. Une barre, un tapis, une odeur de camphre. Contre le mur, six casiers de vestiaire. Cinq sont fermés, avec des cadenas neufs.
- Entre ! Enlève tes chaussures ! Non, garde-les, c'est mieux pour les appuis !
V: Ils viennent d'où, ces casiers ?
- Du vrai vestiaire. Bruno les a descendus. Il a pas demandé. Il les a juste mis dans l'ordre. Il est bien, Bruno.
* Vika, 1. Oksana, 2. Lena, 3. Dasha, 4. Jo, 5. Les cadenas sont numérotés. Les cinq clés sont autour de son cou.
- Je les ai jamais ouverts. Y'a peut-être rien. Y'a peut-être un sandwich du mois de la rupture. Dasha était capable de ça.
? Les clés font un petit bruit quand elle respire.
> ouvrir | Le 4. Pour le sandwich. | Vous avez ouvert le casier 4 avec Sasha. Il n'y avait pas de sandwich. Il y avait un petit mot insultant.
* Le cadenas saute. À l'intérieur, un tee-shirt, une crème solaire, et un papier scotché : « Si tu lis ça, Sasha, c'est que tu m'as encore piqué ma crème. Rends-la. »
- J'AI JAMAIS PIQUÉ SA… Si. Si, je l'ai piquée. Elle est dans mon sac. Depuis l'hôtel.
> laisser | On n'est pas obligés. On peut aussi s'asseoir devant. | Vous avez rendu visite à cinq casiers fermés, avec Sasha. Elle a présenté tout le monde.
- Ok. Alors, je te présente. Vika, elle parle pas le matin. Oksana, elle parle pour deux. Jo, c'était son premier voyage.
V: Bonjour, les filles.
- Elles t'aiment bien. Dasha fait semblant que non.
=
- Rebecca dit que mon casier devrait avoir une porte.
V: Et toi ?
- Je me disais : une porte, c'est pour ceux qui reviennent. Moi, je suis pas partie. J'ai pas à revenir.
V: Tu reviens tous les soirs, Sasha.
- … Bon sang. T'as raison. C'est moi qui rentre à la maison.
* Le lendemain, Bruno pose une porte. Elle est jaune. À l'intérieur, elle a collé un petit mot pour qui l'ouvrirait : « Ta crème est dans mon sac. »

# EVT098 Q33
* Les Jeux d'été d'Elysium : course en sac, lancer de botte, relais de l'œuf. Soixante participants de tous les âges, un seul règlement, écrit par Sasha, qui tient en deux mots : « Tout compte. »
Luna: Je ne cours pas. C'est dans mon contrat. J'ai un contrat.
- Je l'ai lu ! Il y a marqué « déplacements rapides en cas d'enthousiasme » !
Luna: C'est TOI qui l'as écrit !
- Et tu l'as signé, championne !
* Dernière épreuve : le relais. Six par équipe. Sasha compte ses troupes. Rebecca, Luna, Bruno, Hana, vous. Elle devrait courir la dernière. Elle regarde le témoin.
? Elle a couru toutes les dernières lignes droites de sa vie. Elle tend le témoin vers Luna, puis hésite.
> luna | Luna en dernière. Elle peut le faire. | Luna a couru la dernière ligne droite. Vous avez fini cinquièmes sur cinq. Sasha en parle comme d'un titre mondial.
Luna: QUOI ? Non. Non non non. J'ai des bottes !
- T'as des bottes, t'as du souffle, t'as une équipe. Et cinquante mètres. Vas-y, on est derrière !
* Elle court comme on chante faux : de tout son cœur. Elle arrive dernière, elle lève les bras, et tout le dôme hurle son nom.
> ensemble | Et si on finissait tous les six ? | Vous avez fini le relais à six, en vous tenant par le témoin. C'est désormais dans le règlement.
- Tous les six ? C'est pas un relais, ça, c'est une… c'est une ÉQUIPE.
Luna: Doucement ! Doucement, j'ai dit !
* Vous passez la ligne ensemble, en paquet, en vous marchant dessus. Le témoin casse en deux.
=
- Cinquièmes ! Cinquièmes sur cinq, les gars ! Vous vous rendez compte ?!
Rebecca: Tu es contente d'être cinquième ?
- Je suis contente d'être six !
* Le soir, elle dort sur un tas de sacs, une médaille en capsule de bière autour du cou. Elle a encore le bras autour de l'épaule de Luna, qui n'ose pas bouger et a mal aux deux jambes.

# EVT099 Q24
* La piscine, tard. Le filet est baissé. Elle est assise au bord du sable avec deux serviettes et un ballon qu'elle fait tourner, sans le lancer.
- J'ai pas couru, ce matin. Je me suis réveillée, j'ai regardé le plafond, et je me suis rendormie. JE ME SUIS RENDORMIE.
V: Et le monde ?
- Il a tenu ! C'est vexant ! Il a tenu sans mon footing !
@ami
- Bon. Une équipe, il y a des titulaires. Et y'a des gens, tu te demandes pas leur poste. Ils sont dans le bus. Tu sais que tu poses ta tête sur leur épaule, et que tu baves, et que ça va.
? Le ballon s'arrête de tourner. Il y a quelque chose d'écrit dessus, au feutre.
> lire | Lire ce qu'il y a sur le ballon. | Sasha a écrit votre nom sur le ballon, numéro 7. Il n'y a pas de numéro 7 au volley. Elle a créé le poste.
V: « Régul, 7. » Il n'y a pas de numéro 7, au volley.
- Y'en a un maintenant ! C'est le poste de… de quelqu'un sur qui on bave dans le bus.
> epaule | Montrer son épaule. | Vous avez prêté votre épaule à Sasha. Elle a tenu parole : elle a bavé.
- Quoi, là, maintenant ?
V: Le bus est à l'heure.
* Quatre secondes. Elle dort en quatre secondes. Et, oui, elle bave.
=
- Merci de m'avoir laissée perdre, des fois. Personne ose. Je fais un mètre quatre-vingt-deux.
V: Tu perds très bien, maintenant.
- C'est vrai, hein ? J'ai un super niveau, en défaite !
* Elle vous lance le ballon, doucement, en cloche. Vous le rattrapez. Vous continuez comme ça, sans compter, jusqu'à ce que quelqu'un vienne éteindre.
@romance
- Et y'a un autre truc qui m'a réveillée. Je pensais à toi. À six heures du mat', je pense à mes appuis, d'habitude. Là, c'était toi, avec ta tête quand t'as cassé l'ampoule.
* Elle est rouge jusqu'aux clavicules, et il y a beaucoup de chemin.
- J'suis nulle à ça. Je sais plonger, je sais sauter, je sais pas… Aide-moi. C'est une passe. Elle est pour toi. Dis « j'ai ».
? Le ballon monte. C'est une façon de parler. C'est la plus haute passe que vous ayez vue.
> jai | « J'ai. » | Sasha a fait la passe. Vous avez dit « j'ai ».
V: J'ai.
- … T'as ?
V: J'ai.
- ON M'A DIT « J'AI » ! Non, attends, plus bas, tout le monde dort. T'as.
> laisse | Et si on la laissait tomber entre nous deux ? | Vous avez laissé tomber la balle entre Sasha et vous. Elle a ri si fort qu'il a fallu s'asseoir.
- Entre nous ? Mais ça fait un point pour personne !
V: Ou un pour chacun.
- … C'est pas dans le règlement. J'vais l'écrire dans le règlement.
> non~ | Je te la renvoie, Sasha. Bien haut. Mais je joue dans ton équipe. | Sasha a fait la passe, et vous l'avez renvoyée. Elle dit que c'était un très beau geste technique.
- Oh. … Elle est passée au-dessus du filet, celle-là.
V: Ça va ?
- Attends, j'encaisse. Ouais. J'ai pris un smash de Dasha dans la figure, une fois, c'était pire. Enfin, c'était à peu près pareil.
V: Tu veux un temps mort ?
- J'veux bien. Cinq minutes. Mais tu restes sur le banc avec moi, hein, un temps mort, ça se passe pas chacun chez soi !
* Cinq minutes. Elle regarde l'eau. Vous regardez l'eau. À la sixième, elle vous lance le ballon sans prévenir, et vous le rattrapez.
- T'AS VU ? T'as dit « j'ai » avec les mains ! Allez, viens. On joue. L'équipe, elle a pas bougé.
=
- Mes conditions : tu me laisses pas courir pour deux. Si on se dispute, on rejoue le point, à froid. Et si un jour t'as plus envie, tu demandes un temps mort. On en a toujours.
V: Et toi, tu me dis quand tu as mal.
- Au coude, là. Depuis le tournoi. … C'est dingue, ça va mieux rien que de le dire.
[adulte] * Elle doit se pencher pour vous embrasser, ou vous, monter sur le bac à ballons. Vous faites un peu des deux. Le bac cède. Vous finissez dans le sable, et personne ne se relève.
[sobre] * Elle vous soulève pour vous asseoir à côté d'elle sur le bac à ballons. Le bac cède. Vous finissez dans le sable, épaule contre épaule, et personne ne se relève.

# EVT100 Q24
* Finale du championnat d'Elysium. Les Tonnerres contre tout le reste. Tribune pleine. Sur le banc de Sasha, il y a cinq places vides, avec cinq gourdes.
Bianca: Tour de contrôle : c'est la piste la plus bruyante de ma carrière.
- Les filles, écoutez-moi. Luna, Raven, Rebecca, Hana, Carmen. J'ai un plan. Il est risqué.
Raven: Vous êtes à l'attaque ?
- Non. Je suis sur le banc.
* On entend tomber une gourde.
Luna: Pardon ?! C'est la FINALE !
- Et vous êtes six… vous êtes cinq, avec Régul, ça fait six. Moi je suis capitaine. Une capitaine, ça sert à ce que l'équipe joue. J'ai mis un moment à comprendre.
@ami
? Elle vous tend le maillot. Le 6.
> mettre | L'enfiler. Il est immense. | Vous avez joué la finale avec le maillot 6 de Sasha. Il vous arrivait aux genoux.
- T'es superbe. T'as l'air d'une tente. Allez la tente !
> sept | Garder le 7. Le 6 reste avec elle. | Vous avez joué la finale avec le numéro 7. Le 6 de Sasha est resté au banc, sur ses épaules.
V: Moi, c'est le 7. Le 6, c'est toi.
- … Ouais. C'est moi, le 6. Allez, dégage, va gagner !
=
* Cinq sets. À quatorze partout, Raven sert, Rebecca défend, Luna court, elle COURT, et pose la dernière balle avec une grimace de martyre.
- OUIIII ! Balle de match ! Balle de MATCH !
Luna: J'ai gagné ? J'ai GAGNÉ ? En COURANT ?
* Sasha n'a pas touché un ballon. Elle est à genoux, sur le banc, au milieu des gourdes, et elle rit, et elle pleure, et elle tape dans ses mains. Deux coups, un silence, trois coups. Toute la salle reprend.
V: Alors, capitaine ? Tu l'as méritée, celle-là ?
- Non. Je l'ai juste VUE. C'est tellement mieux !
@romance
? Elle vous tend le maillot 6. À l'intérieur du col, elle a cousu votre prénom à côté du sien.
> col | L'enfiler, col contre la peau. | Le maillot 6 porte deux prénoms, à l'intérieur du col. Vous avez joué la finale avec.
- Ça gratte ? C'est moi qui ai cousu. J'ai des mains de volleyeuse.
V: C'est parfait. Ça gratte énormément.
> baiser+ | L'embrasser devant toute la tribune. Elle a dit oui des yeux. | Vous avez embrassé Sasha devant quatre cents personnes, avec son accord. Bianca a annoncé le décollage.
Bianca: Tour de contrôle à tout le monde : décollage confirmé, bras gauche, premier rang.
- J'ai les jambes en coton. C'est l'entraînement le plus dur de ma vie.
> paume- | Lui taper dans la main, et ne pas la lâcher. | Vous avez tapé dans la main de Sasha devant quatre cents personnes, et personne n'a récupéré la sienne avant le premier set.
Bianca: Tour de contrôle à tout le monde : arrimage confirmé, main gauche, premier rang.
- J'ai les jambes en coton. C'est l'échauffement le plus dur de ma vie.
=
* Cinq sets. Une dernière balle, que Luna pose en courant. Un hurlement. Et Sasha, sur le banc, qui n'a rien fait d'autre qu'y croire.
- On a gagné ! J'ai rien fait ! J'AI RIEN FAIT ET ON A GAGNÉ !
* Bien après, chez elle, les cinq casiers sont ouverts. Il y a des fleurs dans le 1, des photos dans le 2, la crème solaire dans le 4.
- Je leur ai parlé de toi. Dasha dit que t'as un service pourri.
V: Elle a raison.
- Elle dit aussi que je devrais arrêter de courir, et rentrer. Alors voilà. Je rentre.
[adulte] * Elle passe sous le filet, celui qui sépare le lit du reste, et le soulève pour vous. La lampe de gymnase met deux minutes à s'éteindre. Vous n'attendez pas.
[sobre] * Elle passe sous le filet, celui qui sépare le lit du reste, et vous fait coucou à travers les mailles. La lampe de gymnase met deux minutes à s'éteindre. C'est juste le temps qu'il faut pour se dire bonne nuit.
`,
  talks: `
Tu te tiens comme un point d'interrogation ! Redresse ! | Comme ça ? => Point d'exclamation ! Voilà ! C'est tout de suite un meilleur caractère ! | J'interroge, c'est mon travail. => Alors interroge avec les épaules en arrière !
Bruno a fait une pompe. Une. On a sorti le gâteau. | Une entière ? => Il est descendu. On travaille la remontée. | Il l'a mérité. => Tout le monde mérite du gâteau. C'est la base de ma méthode.
Luna s'est cachée pour ne pas courir. Dans le vestiaire. Dans MON casier. | Elle y est restée longtemps ? => Deux heures. À la fin, elle chantait. J'ai pas eu le cœur d'ouvrir. | C'est de la triche. => C'est du gainage, en fait. Deux heures debout ! Je suis fière.
Dans une équipe, la plus forte, c'est pas celle qui marque. C'est celle qui a mal vu la balle et qui y va quand même. | Tu parles de toi ? => Je parlais de Rebecca. Mais j'accepte. | Et celle qui rate ? => On lui tape dans la main ! Surtout elle !
Rebecca a dormi huit heures. HUIT. J'ai fait une affiche. | Elle l'a vue ? => Elle a corrigé une faute dessus. Elle l'a gardée. | Et toi, combien ? => Hé. C'est pas moi, le sujet. … Six. Bon, cinq.
Tu connais la règle des trois touches ? T'as pas le droit de garder la balle. Faut la donner. | C'est une belle règle. => J'ai mis dix ans à comprendre qu'elle parlait d'autre chose. | Et si personne ne la prend ? => Elle tombe. Et on recommence. C'est tout. C'est juste une balle !
J'ai mis cinq assiettes ce matin. Pas six. Cinq. Et j'ai rien senti. Et après j'ai senti. | Ça fait mal ? => Ouais. Mais c'était du bon mal. Du mal de lendemain de match. | Pourquoi cinq ? => Parce qu'on était cinq. Toi, Luna, Hana, Viktor et moi. C'est tout. On était cinq.
Je me suis ennuyée hier. Une heure. Sur une chaise. C'était incroyable. | Raconte. => Il s'est rien passé ! Rien ! C'est ça, l'histoire ! | Tu es malade ? => Je crois que je suis en vacances. C'est la même tête ?
`
};
