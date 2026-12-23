// Morgan — rejouer sans se croire coupable du dernier concert.
export default {
  love: ['G17', 'G03', 'G21'], like: ['G05', 'G10', 'G20', 'G23'],
  thanks: { love: "Oh la vache ! Tu veux me faire fondre ? Moi ? C'est moi qui fais fondre les gens, d'habitude !", like: "Ça, ça se fête. Tout se fête, tu me diras. Viens là que je te serre !", meh: "Ha ! C'est… ça brûle bien, non ? Je plaisante. Je le garde. Loin du feu." },
  haunts: ['Q29', 'Q30', 'Q02', 'Q16', 'Q17', 'Q15'],
  home: { style: 'rock', text: "Des caisses de tournée en guise de meubles, encore étiquetées « fragile ». Quatre tabourets autour d'une batterie muette. Il y a un extincteur sur chaque mur, et ils sont tous décorés.", wall: '#6a3a30', floor: '#3b2722', accent: '#ff7a2f' },
  decor: [["Caisse « Fragile »", 400, "Elle sert de table. Elle n'est pas fragile. C'est une plaisanterie de tournée."], ["Guitare de Sol", 1200, "Cinq cordes. Elle ne la prête à personne ; elle la fait écouter."], ["Mur de billets", 500, "Tous les concerts, sauf un. Et puis, un jour, tous."], ["Cheminée de scène", 1500, "Six flammes réglables. Freya a posé une bassine dessous."], ["Rideau rouge", 700, "On ne le ferme jamais. On l'ouvre."]],
  events: `
# EVT071 Q02
* Une boule de feu traverse le garage à hauteur de lampe. Derrière, un rire énorme. Derrière le rire, Bruno, sans sourcils.
- PARFAIT ! Tu as vu la couronne ? Orange dehors, bleu dedans ! C'est de la dentelle, ça, madame !
Bruno: Je m'appelle Bruno.
- Bruno ! Tes sourcils repousseront plus beaux ! Je te le promets, j'ai de l'expérience !
* Une grande rousse en veste à franges vous attrape la main et la secoue comme pour en faire tomber des pièces.
- Morgan ! Pyrotechnie de concert ! Flammes, fusées, étincelles, et un magnifique dossier d'assurance ! C'est toi, la régulation ? Tu aimes la chaleur ?
? Elle a encore une allumette à la main. Allumée.
> oui | Montre-moi la dentelle. | Vous avez demandé à Morgan de vous montrer sa flamme bleue. Vos sourcils vont bien.
- Oh, toi, on va bien s'entendre ! Recule. Encore. Plie les genoux. Et maintenant, REGARDE !
* Une flamme se déploie comme une aile, bleue, silencieuse, et s'éteint à dix centimètres de votre nez.
> extincteur | L'extincteur est où ? | Vous avez demandé où était l'extincteur. Morgan vous a fait la bise, deux fois.
- Voilà ! VOILÀ quelqu'un de professionnel ! Là, là, là et sous ma veste. On ne joue pas avec le feu sans prévoir l'eau. Jamais.
* Pendant une seconde, elle ne rit plus du tout.
=
- J'ai réglé les plus grandes scènes du pays. J'ai fait pleurer des stades. Avec du gaz !
V: Et maintenant, tu fais quoi ?
- Des lance-flammes. Même public, en un peu moins poli.
Bruno: Est-ce qu'ils repoussent vraiment ?
- Ils repoussent TOUJOURS, Bruno. C'est ça qu'il faut croire, dans la vie.

# EVT072 Q29
* Le karaoké, volets fermés. Un tourne-disque posé sur une caisse de tournée. Morgan nettoie des vinyles avec le bas de sa chemise, un par un, comme on astique l'argenterie de famille.
- Assieds-toi, assieds-toi ! Celui-là, c'est notre premier. On l'a enregistré dans une boulangerie. On entend le four.
V: Vous étiez combien ?
- Quatre et moi. Sol à la guitare, Benji à la batterie, Tess à la basse, Orso qui criait. Et moi derrière, avec mes bidons. Ils disaient que j'étais le cinquième instrument.
* L'aiguille se pose. Ça grésille, ça démarre. Au bout de huit mesures, on entend effectivement un four.
? Il y a un disque qu'elle n'a pas sorti de sa pochette. Il est tout noir, sans titre.
> noir | Et celui-ci ? | Vous avez demandé ce qu'il y avait sur le disque noir : le dernier concert. Morgan ne l'a jamais écouté.
- Celui-là, c'est la dernière date. L'ingé son me l'a gravé. Je ne l'ai jamais mis. Il est très bien, là, dans son carton.
> four | Remets le passage avec le four. | Vous avez réécouté onze fois le passage avec le four. Il sonne au bon moment, une fois sur deux.
- Le four ! Tu as entendu, il tombe PILE sur le temps ! Benji disait que c'était le meilleur musicien du groupe !
* Le minuteur sonne au milieu du solo. Elle rit aux larmes. Une fois sur deux, avec elle, on ne sait pas lesquelles.
=
V: Ils te manquent.
- Tous les jours vers vingt et une heures. L'heure des balances.
- Un concert, tu sais ce que c'est ? C'est cinq mille personnes qui respirent en même temps. Après ça, le silence, c'est comme… avoir froid.
V: Tu as froid souvent ?
- Moi ? Jamais ! Je suis une chaudière ! Allez, face B !
* Elle garde sa veste toute la soirée, fermée jusqu'au col. Il fait vingt-cinq degrés.

# EVT073 Q29
* Karaoké rock. La règle est simple : on chante debout, on chante fort, et si le micro lâche, on continue. Morgan a inscrit tout le monde sans le dire à personne.
- Et maintenant, sur cette scène, pour la première fois… MARCUS !
Marcus: Je n'ai rien demandé.
- C'est ce qui rend la chose MAGNIFIQUE !
* Marcus chante une chanson de cheminot, d'une voix de basse, sans bouger un cil. À la fin, trois personnes pleurent et Bruno demande un rappel.
Marcus: Ça ira.
- À toi, Régul ! Tu connais les paroles ?
V: Pas du tout.
- PARFAIT !
? Le projecteur vous trouve. La musique démarre.
> hurler | Hurler n'importe quoi avec une conviction totale. | Vous avez hurlé trois minutes de charabia au karaoké. Morgan a fait les flammes avec un briquet.
- OUI ! ON NE COMPREND RIEN ! C'EST LA PLUS BELLE CHOSE QUE J'AIE ENTENDUE !
> duo | Tendre l'autre micro à Morgan. | Vous avez chanté en duo avec Morgan. Elle connaissait les paroles, et votre moitié aussi.
- Moi ? Ah non, moi, je suis derrière, moi. Je fais la lumière, moi. … Bon. UNE. Une seule !
* Elle chante. Elle a une voix immense. On se demande qui avait eu l'idée de la mettre derrière.
=
Roxanne: Tu chantes comme ça et tu nous as rien dit ?
- C'est… oh, ça va, c'est du karaoké ! C'est pas une vraie salle !
Roxanne: Compte les gens, Morgan.
* Elle compte. Son sourire tremble un peu. Ils sont quarante, dans vingt mètres carrés, porte ouverte. Elle vérifie la porte. Elle la vérifie deux fois.

# EVT074 Q26
* Aux sources, un tuyau d'eau chaude a cédé, puis gelé, puis recédé. D'un côté, Morgan et un chalumeau. De l'autre, Freya et un canon à froid. Entre les deux, un plombier du nom de Viktor qui a cessé de croire en Dieu.
- On CHAUFFE, on soude, on rentre dîner !
Freya: On gèle. On coupe. On pose un manchon.
- Toi, tu gèlerais ta soupe !
Freya: Je l'ai déjà fait. Elle se garde.
* Viktor s'assoit sur sa caisse. L'eau lui monte aux chevilles.
? On vous demande de trancher. La fissure siffle entre le feu et la glace.
> feu | Chauffe un côté. Gèle l'autre. En même temps. | Vous avez fait souder un tuyau par le feu et la glace. Ça tient. Personne ne sait pourquoi.
Freya: Le métal va hurler.
- Alors on chante plus fort que lui ! À trois !
* Le tuyau hurle, blanchit, se referme. On n'a jamais vu une soudure pareille. Viktor l'a signée.
> bain | Laissez le plombier travailler, et allez dans l'eau. | Vous avez envoyé Morgan et Freya au bain pendant que Viktor réparait. Tout le monde a été plus efficace.
- Dans l'eau ? Mais il y a une urgence !
Viktor: L'urgence, c'est vous deux.
Freya: … Il a raison. Viens, volcan.
=
Freya: Tu fais du bruit pour que personne ne te demande si tu vas bien.
- Et toi, tu n'en fais pas pour la même raison !
Freya: Oui.
- … Ah, tu m'énerves. Ah, je t'adore. Pousse-toi, tu refroidis le bassin.
* Elles finissent dans la source, épaule contre épaule, à regarder monter la vapeur. Freya lui a posé une serviette froide sur la tête. Morgan s'est tue neuf minutes.

# EVT075 Q30
* Le nightclub, chaises retournées sur les tables. Morgan est sur la scène vide, assise au bord, les jambes dans le noir. Le disque sans titre est à côté d'elle.
- On avait reçu l'alerte à dix-neuf heures. « Rassemblements déconseillés. » Déconseillés. La salle était pleine. Ils étaient venus de partout.
- Le directeur m'a demandé : est-ce que la technique est prête ? J'ai dit oui. J'ai dit OUI, Régul. J'aurais pu dire que j'avais une fuite de gaz.
V: Et ils ont joué.
- Mieux que jamais. À la neuvième chanson, les portes du fond ont cédé.
* Elle tourne une allumette entre ses doigts sans la craquer.
- J'ai pris les lance-flammes de scène et j'ai tenu la sortie. Onze minutes. Il en est sorti quatre mille six cents. Le groupe est resté jouer pour que les gens ne paniquent pas.
? L'allumette casse. Elle regarde les deux morceaux.
> combien | Quatre mille six cents. Dis-le encore. | Vous avez fait répéter le chiffre à Morgan : quatre mille six cents. Elle ne l'avait jamais dit deux fois.
- Quatre mille six cents.
V: Encore.
- Quatre mille six… c'est beaucoup, hein ? Dit comme ça. C'est vraiment beaucoup de gens.
> jouer | Ils jouaient quoi, à la fin ? | Vous savez ce que jouait le groupe à la fin : la chanson du four.
- La chanson du four. La première. Sol a changé les paroles, il chantait : « à gauche, à gauche, doucement, y'a une porte à gauche ». Sur l'air du refrain.
V: Et les gens ont tourné à gauche.
- … Ils ont tourné à gauche.
=
- J'aurais dû faire annuler. C'est moi qui les ai allumés. C'est moi qui avais le bouton.
V: C'est toi aussi qui avais la porte.
- Tu dis ça comme si ça s'annulait.
V: Non. Je dis que tu as toujours raconté la moitié.
* Elle ne pleure pas : elle fume, littéralement, un peu de vapeur au-dessus de sa veste. Puis elle prend le disque et vous le donne. « Garde-le. Pas longtemps. »

# EVT076 M010
* La raffinerie brûle depuis la première semaine. Au milieu, l'ancien dépôt de tournée, avec leurs caisses. Morgan regarde l'incendie comme une cousine infréquentable.
- Bonjour, ma belle. On est de la même famille, tu vas être sage.
Akira: Le couloir B sera impraticable dans six minutes. Le C aussi. Le A l'est depuis lundi.
- Alors on prendra la scène !
* Elle marche dans le feu comme dans un décor. Elle sait où il va aller avant lui. Au fond, une caisse longue, fumante, étiquetée FRAGILE.
- La guitare de Sol. C'était une blague, « fragile ». Il la jetait dans le camion. Il disait qu'elle aimait ça.
? Le plafond gémit. Derrière la caisse, une deuxième, plus petite : BENJI, BAGUETTES. Vous avez deux bras chacun, et trois minutes.
> tout | Tu prends la guitare, je prends les baguettes. | Vous avez sauvé les baguettes de Benji. Elles sont un peu roussies. Il aurait aimé.
- Les baguettes ! Oh, tu es un amour ! Baisse la tête ! PLUS BAS !
> ouvrir | Éteins-moi ce mur. Pour une fois, éteins. | Vous avez vu Morgan éteindre un mur de flammes. Elle avait un extincteur sous sa veste.
- Moi ? ÉTEINDRE ? … Ah, bon sang. Oui. Tourne-toi, ça me gêne.
* L'extincteur sort de sa veste. En quatre secondes, il n'y a plus de mur. En dix, vous avez les deux caisses.
=
Akira: Couloir D. Il n'existait pas ce matin. Il existe. Courez.
- On court, on court ! Viens, Sol !
V: Tu parles à la guitare ?
- Elena parle bien aux essieux !
* Dans le wagon, elle ouvre la caisse. Une corde a fondu. Il en reste cinq. Elle en pince une, juste une, et le son traverse tout le monde.
- Elle est encore accordée. L'idiote. Elle a attendu tout ce temps dans un four et elle est encore ACCORDÉE.

# EVT077 Q14
* Elle vous ouvre avant que vous ayez frappé. « J'ai senti la porte refroidir. » L'appartement est une loge : ampoules, caisses, rideau rouge. Un grand cercle de quatre tabourets vides autour d'une batterie.
- Assieds-toi où tu veux ! Sauf… sauf là. Et là. Non, attends, c'est idiot. Assieds-toi où tu veux.
* Aucun des tabourets n'a de poussière. Sur la batterie, il y en a.
V: Tu les nettoies tous les jours ?
- Le matin. Je leur fais le café, aussi. Un seul ! Je ne suis pas folle ! Je le bois. Mais je le fais chez eux.
[75=jouer] - Tu te souviens, la porte à gauche ? J'ai mis leur photo à gauche. Comme ça, je sais par où sortir.
[75=combien] - J'ai écrit le chiffre sur le miroir. Quatre mille six cents. Au rouge à lèvres. Je le lis en me coiffant.
? Il y a la guitare à cinq cordes contre le mur, et le disque noir sous votre bras. Vous l'aviez apporté pour le rendre.
> disque | On l'écoute ? Ensemble. | Vous avez écouté le dernier concert avec Morgan. À la fin, on entend distinctement quatre mille personnes tourner à gauche.
- Maintenant ? … Non. … Oui. Tiens-moi la main, et si je dis stop, tu n'arrêtes pas.
* Neuf chansons. Puis la porte. Puis Sol qui chante « à gauche ». Et sous la musique, un bruit immense, régulier : des pas. Des milliers de pas qui sortent.
> tabouret | S'asseoir à la batterie. | Vous avez fait un roulement affreux sur la batterie de Benji. Il y avait un nuage de poussière et Morgan riait.
* Vous vous asseyez. Vous tapez. C'est affreux. Un nuage de poussière s'élève dans la lumière des ampoules.
- OH ! C'est… c'est la pire chose que cette batterie ait jamais… REFAIS-LE !
=
V: Vous étiez assis comme ça, en répétition ?
- En rond. Toujours en rond. Personne devant, personne derrière.
- Je croyais que si je la laissais comme ça, ils étaient encore un peu en répétition. En pause café.
V: Et maintenant ?
- Maintenant, je crois que ça fait trop longtemps qu'on fait la pause.
* Elle prend un chiffon. À deux, vous nettoyez les cymbales. Quand la dernière brille, elle y voit son visage tout déformé et lui tire la langue.

# EVT078 Q30
* Elysium veut un concert. Un vrai, avec des billets. Sept cents places, des portes, un plan. Morgan a dessiné le plan elle-même. Il y a plus de sorties que de rangées.
Roxanne: Neuf issues de secours.
- Dix. J'en ai fait percer une ce matin.
Roxanne: C'était un mur porteur ?
- C'était un mur. Maintenant, c'est une issue.
Luna: Morgan ? On est à moins dix. Elena demande si la technique est prête.
* C'est la phrase. La même. Elle reste la bouche ouverte, la main au-dessus du panneau. La salle gronde, pleine, vivante.
? Vous voyez la panique lui monter dans les épaules. Vous êtes à un mètre.
> sorties | On fait le tour des sorties. À pied. Tous les deux. | Vous avez fait le tour des dix issues avec Morgan, au pas de course, avant le concert.
- Une. Ouverte. Deux. Ouverte. … Neuf. Ouverte. Dix. Elle est moche, mais elle est ouverte.
V: Alors ?
- La technique est prête.
> verite | Tu as le droit de dire non. | Vous avez dit à Morgan qu'elle avait le droit de tout annuler. Elle ne l'a pas fait. Mais elle pouvait.
- Je peux annuler ?
V: Un mot, et tout le monde rentre avec un sandwich.
* Elle ferme les yeux. On ne lui avait jamais tendu ce bouton-là.
- … Non. La technique est prête.
=
* Noir. Puis dix flammes, douces, dorées, juste au-dessus des dix portes. On ne voit qu'elles. Tout le monde sait où est la sortie. Alors tout le monde peut danser.
Luna: Bonsoir, Elysium ! Ce soir, on joue avec les portes OUVERTES !
- Tu as entendu, Sol ? Portes ouvertes. Oh, mets-moi du bleu dedans. Mets-moi du BLEU !

# EVT079 Q01
* Le quai, après la fête, une braise dans un bidon. Morgan a ôté sa veste. C'est la première fois. Sur ses épaules, des cicatrices de brûlure en forme de franges.
- C'est la porte. Elle était en métal. Je m'appuyais dessus. Je n'ai rien senti avant le lendemain.
V: Tu as froid ?
- Non. C'est ce que je voulais te montrer. Je n'ai pas froid.
@ami
- J'ai toujours chauffé les autres. C'est un métier. Personne ne demande à une chaudière si elle est bien. Toi, tu m'as demandé où était l'extincteur.
? Elle pousse vers vous l'autre moitié d'une couverture.
> chaudiere | Alors, la chaudière. Elle est bien ? | Vous avez demandé à la chaudière si elle allait bien. Elle a dit que oui, et c'était vrai.
- Elle est bien. Elle est… oh, la vache. Elle est vraiment bien.
> groupe | Il te manque un batteur. Je tape très mal. | Vous tenez la batterie de remplacement de Morgan. C'est toujours aussi faux. Le poste est à vie.
- Tu es la pire chose qui soit arrivée au rythme !
V: J'ai le poste ?
- À VIE !
=
V: Tu veux remettre ta veste ?
- Non. Je la laisse là. Elle a assez servi.
- Tu sais quoi ? La famille, c'est ceux qui restent ranger après. Il y a toujours cinq mille personnes pour la fête. Et trois pour les câbles.
V: Je prends les câbles.
- Je sais. C'est pour ça que je t'aime, andouille. Comme un groupe. Comme une tournée qui finit jamais.
* Elle vous ébouriffe avec une main large comme une cymbale. La braise fait un petit bruit. Quelque part au-dessus, un train passe, et vous tapez le rythme, tous les deux, en retard.
@romance
- J'ai allumé des milliers de trucs dans ma vie. Avec un bouton, avec un plan, avec un casque. Et là, je brûle, et je n'ai pas de plan.
* Elle rit. Puis elle arrête de rire et le laisse là, le silence, sans rien mettre dessus.
- Je suis amoureuse de toi. Je le dis pas fort. Tu as remarqué ? Je peux le dire pas fort.
? Elle a baissé la voix pour la première fois de sa carrière.
> fort | Dis-le fort, maintenant. | Morgan a crié qu'elle vous aimait. Marcus a répondu au micro : « Bien reçu, quai deux. »
- JE T'AIME !
Marcus: Bien reçu, quai deux.
- Oh non. OH NON. Ha ! Tant pis ! TANT MIEUX !
> bas | Moi aussi. Tout bas. | Vous avez répondu tout bas à Morgan. Elle a dit que c'était le plus gros son de sa vie.
- Tout bas. … Tu te rends compte, cinq mille watts, des stades, et c'est ça, le truc qui m'a décoiffée.
> non~ | Je t'adore, Morgan. Mais je ne ressens pas la même chose. | Vous avez dit non à Morgan, tout bas. Elle a répondu à voix normale, ce qui n'arrive jamais.
- D'accord. … Tu vois, je ne crie pas. Je pourrais. Je n'en ai pas envie.
V: Tu as froid, maintenant ?
- Non ! C'est ça qui est fou. J'ai mis le feu, il n'y a rien qui a brûlé, et j'ai toujours chaud. Toi, tu m'as dit la vérité, et tu es encore là, dans mes cendres.
V: Je peux rester ?
- Tu DOIS rester. J'ai un paquet de saucisses et une braise parfaite. On ne gâche pas une braise pour un chagrin, c'est la règle numéro un.
* La première saucisse tombe dans le feu. La deuxième aussi. À la troisième, vous riez ensemble, fort, et Marcus répond au micro qu'il a bien reçu.
=
- Conditions ! Tu me dis si je brûle trop. Je dis toujours où sont les sorties. Et on ne se couche jamais sur une engueulade sans bouffer d'abord.
V: Et si c'est toi qui as besoin d'eau ?
- … Alors j'appelle. Promis. J'appelle.
[adulte] * Vous passez un doigt sur une cicatrice, après avoir demandé, et elle a dit oui. Elle vous embrasse comme on ouvre une vanne. La braise s'éteint toute seule. Il n'y a plus rien à rallumer.
[sobre] * Vous passez un doigt sur une cicatrice, après avoir demandé, et elle a dit oui. Elle vous serre contre elle comme on ferme une vanne : d'un coup, à fond. La braise s'éteint toute seule. Il n'y a plus rien à rallumer.

# EVT080 Q30
* Une affiche sur chaque porte : LES PHÉNIX, première date. En dessous, les noms. Roxanne, guitare. Luna, voix. Un certain Marcus, basse. Et, tout en haut : MORGAN, CHANT.
Roxanne: Chant. C'est écrit. C'est imprimé. Tu peux pas brûler toutes les affiches.
- J'ai essayé ! Il y en a TROP !
* Derrière le rideau, elle a posé quatre tabourets sur le côté de la scène. Les baguettes de Benji sont sur l'un d'eux.
Luna: La salle est pleine, Morgan. Les dix portes sont ouvertes. J'ai vérifié deux fois.
- T'es un ange. Vérifie trois.
Roxanne: Moi j'ai vérifié Morgan. Elle est là. C'est le principal.
@ami
? Trente secondes. Elle vous attrape par le col.
> gauche | Si ça tourne mal, c'est la porte de gauche. | Avant d'entrer en scène, vous avez rappelé à Morgan où était la porte de gauche.
- La porte de gauche. … Oh, espèce de… Tu vas me faire entrer en pleurant !
> feu | Et qui fait le feu, si tu chantes ? | Vous avez fait les flammes pendant que Morgan chantait. Elles étaient un peu de travers.
- Toi.
V: Moi ?
- Bleu dedans, orange dehors. Tu plies les genoux. Et tu regardes l'extincteur AVANT.
=
* Elle entre. Elle dit bonsoir. Elle a oublié le micro : on l'a entendue quand même jusqu'au réacteur.
- La première chanson s'appelle « Le Four ». Elle est pour quatre personnes et quatre mille six cents.
Roxanne: Et un, et deux…
- J'ai cru longtemps que j'avais tenu une porte pendant que tout brûlait. Ce soir, je vais vous dire : on l'a OUVERTE !
* Au milieu du solo, dans la cuisine de la cantine, un minuteur oublié sonne. Pile sur le temps. Morgan lève les bras au ciel. Benji avait raison : c'était le meilleur du groupe.
@romance
? Trente secondes. Elle n'attrape pas votre col. Elle prend votre main et la pose sur son cœur. Ça cogne en quatre temps.
> tempo | C'est le bon tempo. Garde-le. | Vous avez donné le tempo de la première date : c'était celui du cœur de Morgan.
- Quatre temps ! Roxanne ! C'est LÀ, le tempo ! Écoute !
Roxanne: Je vais pas mettre l'oreille là, merci.
> retour | Je serai au premier rang. | Vous étiez au premier rang. Vous avez eu très chaud.
- Premier rang, tu vas avoir chaud !
V: C'est toujours toi qui dis ça.
- Et j'ai toujours raison !
=
* Elle chante. Elle a le cou nu, les épaules nues, les cicatrices en pleine lumière. Personne ne regarde ailleurs. À la dernière note, sept cents personnes respirent en même temps.
- Tu les entends ? TU LES ENTENDS ?
V: Tu n'as plus froid.
- Je n'ai plus froid.
* Tard, dans la loge aux caisses, il y a cinq tabourets. Elle ouvre le rideau rouge, au lieu de le fermer. Derrière, il y a juste une fenêtre peinte et deux verres.
[adulte] - Le rappel, c'est privé.
[adulte] * Elle vérifie l'extincteur, par principe. Puis elle souffle les bougies, une à une, et garde la dernière pour vous.
[sobre] - Le rappel, c'est privé. C'est toi, moi, et une assiette de frites.
[sobre] * Elle vérifie l'extincteur, par principe. Elle vous rejoue le concert entier à voix basse, avec les doigts, sur le bord de la table. À l'aube, elle souffle la dernière bougie et vous met à la porte en vous embrassant sur le front.
`,
  talks: `
Bruno a un sourcil ! Un ! Le gauche ! On a trinqué ! | Et le droit ? => Le droit réfléchit. | À ta santé, Bruno. => Il va pleurer si tu lui dis. Dis-lui !
Tu sais comment on reconnaît une bonne flamme ? Elle ne fait pas de bruit. | Comme toi, donc. => HA ! … Attends. C'est une insulte ou un compliment ? | Et une mauvaise ? => Elle crépite. Elle s'inquiète. Faut lui parler.
J'ai fait cuire des œufs au lance-flammes. | Ils étaient bons ? => Le premier, on ne l'a pas retrouvé. Le deuxième, SUBLIME. | Pourquoi ? => Parce que la cuisine était occupée ! Et parce que je pouvais !
Freya m'a laissé un mot : « Tu as oublié ton manteau. » Le manteau était plié. | C'est gentil. => C'est du Freya. Traduit, ça fait une déclaration de trois pages. | Réponds-lui. => J'ai mis un thermos devant sa porte. Traduit, ça fait la même chose, en plus fort.
Les gens, quand ils ont peur, ils courent vers la porte par où ils sont entrés. Toujours. Même si elle brûle. | Que faut-il faire ? => En allumer une autre. Très fort. Et chanter dans la bonne direction. | Tu y penses souvent ? => Chaque fois que j'entre quelque part. Ici, il y en a trois. J'aime bien ici.
Yuki m'a demandé de faire un feu « qui ne se remarque pas ». | Impossible. => J'ai réussi ! Une braise ! Elle a dit : « Joli. » J'ai rougi ! MOI ! | C'était beau ? => C'était grand comme un ongle. Et on l'a regardé une heure.
J'ai ressorti mon casque de scène. Il y avait un papier dedans. De Tess. | Il disait quoi ? => « Penser à acheter du lait. » C'est rien. C'est le plus beau papier du monde. | Tu l'as gardé ? => J'ai acheté du lait. Des mois de retard. Il était temps.
Ce matin, j'ai chanté sous la douche. Toute la canalisation a repris le refrain. | Jusqu'où ? => Jusqu'à l'infirmerie ! Rebecca a fait les chœurs ! | J'ai entendu. => ET TU N'AS PAS CHANTÉ ?
`
};
