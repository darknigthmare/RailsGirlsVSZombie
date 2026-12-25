// Carmen — repartir avant qu'on puisse l'aider n'est pas de la liberté.
export default {
  love: ['G09', 'G21', 'G16'], like: ['G15', 'G01', 'G20', 'G08'],
  thanks: { love: "Non ! NON ! D'où tu sors ça ? Il a une histoire, ça se voit ! Monte, tu me la racontes en route !", like: "Ça se glisse dans une sacoche ! Parfait, tu me connais, j'aime ce qui voyage.", meh: "Oh, c'est… un peu grand pour la boîte à gants. Je lui trouverai un passager !" },
  haunts: ['Q02', 'Q01', 'Q15', 'Q08', 'Q05', 'Q24'],
  home: { style: 'voyage', text: "Un lit de camp, une valise ouverte jamais défaite, et des cartes du plancher au plafond. Un seul fil rouge traverse tout. Il s'arrête à mi-chemin.", wall: '#b98b5e', floor: '#8a5f3c', accent: '#3fc0b0' },
  decor: [["Commode", 700, "Une vraie, avec des tiroirs. Il a fallu trois semaines avant qu'elle y mette un foulard."], ["Banquette de rallye", 900, "Deux places. Le siège du copilote est intact."], ["Lanternes du désert", 450, "Neuf, chacune d'un marché différent. Elle a marchandé pour toutes."], ["Tableau à craie", 250, "« Carmen 41 — Bianca 40. » Bianca conteste le 41."], ["Clou à clés", 200, "Pour quand on rentre. Il est resté nu longtemps."]],
  events: `
# EVT141 M003
* La rampe de livraison du centre commercial. Un camion à trois roues fonce vers vous, klaxonne deux fois, dérape, et s'arrête à vingt centimètres de vos chaussures. Une portière tombe.
- Bonjour ! Elysium, c'est bien par là ? J'ai deux cents boîtes d'antibiotiques, un pneu crevé et onze infectés sur le toit ! On discute ou on roule ?
V: Qui êtes-vous ?
- Carmen ! La livraison ! Signe là ! Non, je plaisante, MONTE !
Elena: Il lui manque une ROUE !
- Elle est derrière, elle arrive !
* La roue passe effectivement à côté de vous, à bonne allure, et rebondit sur un infecté.
? Elle vous lance un casque, d'une main. De l'autre, elle démarre avec un tournevis.
> conduire | Je conduis. Toi, tu réponds aux onze. | Vous avez conduit le camion à trois roues de Carmen. Elle a trouvé que vous freiniez trop.
- Tu CONDUIS ? On ne m'a pas demandé ça depuis… d'accord ! Troisième, la première est décédée !
> copilote | Je prends la carte. À droite dans cent mètres. | Vous avez été copilote de Carmen dès la première minute. Elle a tourné à gauche.
V: À droite !
- À gauche ! Je connais une route !
V: Il n'y a PAS de route !
- Il y en a une MAINTENANT !
=
* Le camion s'arrête dans le tunnel, fumant, héroïque. Elle saute à terre, embrasse le capot, et compte les boîtes. Cent quatre-vingt-dix-neuf.
- J'en ai donné une à une dame, au feu rouge. Voilà ! Où est-ce que je dors ? Juste une nuit. Je repars demain.
Elena: Avec trois roues ?
- Deux, il m'en faut deux. Une nuit !
* C'était il y a longtemps. Le lendemain, elle avait retrouvé la quatrième roue. Elle est restée pour la remonter. Puis il a fallu tester. On ne l'a pas entendue défaire sa valise.

# EVT142 Q08
* Des caisses, une lampe, un gros carnet gonflé de billets, de sable et de pétales. Elle est couchée à plat ventre dessus comme on lit un livre d'images, une botte en l'air.
- Regarde ! Ça, c'est le col de Tirzit, y'a un berger qui répare les boîtes de vitesses avec du fil de fer. Ça, c'est une tache. C'est de la grenade. Le fruit !
V: Tu as noté tout ça ?
- Les routes ! Pas les villes, les gens s'en souviennent, des villes. Les ROUTES. Personne ne note jamais une route.
* Les pages défilent. Certaines sont cousues ensemble, au fil bleu. Elle les saute, d'un geste rapide, comme un nid-de-poule.
? Le carnet s'est ouvert tout seul à l'endroit de la couture. Elle a déjà le doigt sur la page d'après.
> couture | Et celles-ci ? | Vous avez vu les pages cousues du carnet de Carmen. Elle a dit : « C'est la route de la maison. »
- Celles-là ? Travaux. Déviation.
V: Carmen.
- … C'est la route de la maison. Elle est toujours en travaux. Tourne la page.
> grenade | Raconte-moi la grenade. | Vous connaissez l'histoire de la grenade. Elle comporte un âne, un douanier et un mariage annulé.
- Ah ! Alors, tu as un douanier. Tu as un âne. L'âne est amoureux. Pas du douanier ! Enfin, au début, non !
* L'histoire dure une heure. Il y a deux mariages, un seul a lieu. À la fin, vous avez mal aux côtes.
=
V: Et les villes, tu n'en notes aucune ?
- Une ville, c'est une route qui s'est endormie !
- Je connais une route pour tout, tu sais. Une route pour la mer, une route pour semer un hélicoptère, une route pour avoir faim au bon moment.
V: Et pour rester quelque part ?
- Ha ! Ce n'est pas une route, ça. C'est un parking.
* Elle rit, elle ferme le carnet. Une photo en a glissé. Un garçon de vingt ans, le même sourire, la même façon de plisser les yeux au soleil. Elle la ramasse avant vous.

# EVT143 Q02
* La grande course du rail. Deux draisines, un tunnel, et au mur, un tableau à la craie : Carmen 40, Bianca 40. On vend des sandwichs. On a pris des paris jusqu'à l'infirmerie.
Bianca: Vent nul. Rail sec. Adversaire bavarde.
- Je conduis, je parle, je gagne ! Et je mange ! Quelqu'un a pris mon sandwich ?
Bianca: Il est réquisitionné.
* Départ. Vous êtes sur la draisine de Carmen, à l'arrière. Elle prend le premier virage sur deux roues, le deuxième sur une, et le troisième sur un acte de foi.
? À l'embranchement : la voie officielle, longue. Ou un vieux raccord, noir, qui coupe. Elle vous crie : « COPILOTE ? »
> raccord | LE RACCORD ! | Vous avez choisi le raccord. Il n'y avait plus de rail sur quatre mètres. Vous avez gagné.
- OUI ! Voilà ! VOILÀ quelqu'un qui… il manque quatre mètres de rail.
V: QUOI ?
- ON SE PENCHE !
* Quatre mètres, en l'air, c'est long. Vous retombez du bon côté, par hasard et par conviction.
> officielle | La voie normale. Et on passe à la régulière. | Vous avez choisi la voie normale. Vous avez gagné d'une boucle de foulard. Bianca parle encore d'une illusion d'optique.
- La NORMALE ? Mais c'est… mais elle est derrière ! On est devant ! À la RÉGULIÈRE !
* Le foulard franchit la ligne une demi-seconde avant la draisine de Bianca.
=
V: On est vivants ?
- On est PREMIERS ! C'est presque pareil !
Bianca: 41-40. Je conteste.
- Tu contestes toujours !
Bianca: C'est comme ça qu'on sait que je reviendrai demain.
* Carmen a la craie à la main. Elle s'arrête. « Demain », répète-t-elle, comme si on lui avait dit un mot étranger, joli, dont elle n'était pas sûre du genre. Puis elle trace le quarante et unième bâton.

# EVT144 Q01
* Défi de pilotes : une seule voie, un seul convoi de médicaments, et deux femmes qui veulent le conduire. Bianca a une liste de vérifications. Carmen a déjà mis ses gants.
Bianca: Freins ?
- Il y en a !
Bianca: Combien ?
- Assez ! J'ai traversé trois guerres avec un camion de lait, Bianca !
Bianca: Et moi, j'ai posé un avion en feu parce que quelqu'un avait vérifié la jauge d'huile. Il s'appelait Tom. Freins ?
* Carmen ouvre la bouche. Il y a une personne, dans cette phrase, au passé. Elle retire un gant.
? Deux paires d'yeux sur vous. Un seul siège avant.
> deux | Bianca lit la liste. Carmen conduit. | Vous avez fait monter les deux. Le convoi est arrivé avec onze minutes d'avance et quarante vérifications.
Bianca: Pression d'huile.
- Bonne ! Enfin, je crois ! Attends, je regarde. … Elle était basse. Elle était vraiment basse.
Bianca: Merci, Tom.
> elena | On demande à la locomotive. Elena ? | Elena a écouté la locomotive. Elle a dit que la locomotive voulait dormir. Le convoi est parti le lendemain, et le pont, cette nuit-là, est tombé.
Elena: Elle dit qu'elle est fatiguée. Elle voudrait partir demain.
- DEMAIN ? Mais demain, c'est… il y a des gens qui attendent !
Bianca: S'il y a un accident, ils attendront plus longtemps.
=
- Toi, tu vérifies tout pour rentrer.
Bianca: Oui.
- Moi, je ne vérifie jamais rien. Si je m'arrête pour regarder, j'ai le temps de penser à où je vais.
Bianca: Et tu vas où ?
- Loin ! C'est très bien, loin ! Il y a de la place !
* Bianca range sa liste. Au dos, elle a noté un numéro de fréquence. « Si tu as une panne, dit-elle. N'importe laquelle. »

# EVT145 Q14
* La valise est fermée. Pour de bon. Elle est assise dessus, en manteau, à quatre heures du matin. Le fil rouge, sur la carte du mur, va jusqu'à une ville de la côte et s'arrête là.
- Ah. Tu ne dors pas. Bon. J'allais te laisser un mot. Il est là. Il est très bien. Il y a un dessin.
V: Tu vas où ?
- Quelqu'un a vu un garçon à Port-Sable. Grand. Avec les yeux de… Il s'appelle Mateo. C'est mon frère.
- C'est la neuvième fois qu'on le voit. Port-Sable, le col, l'hôpital de campagne. J'y vais. À chaque fois, il vient de partir. Ou il n'a jamais été là.
- La première fois, on s'était disputés. Il voulait venir dans le camion. J'ai dit : « Tu me ralentis. »
? Elle a les clés dans la main. Elles tintent. Dehors, un moteur tourne déjà.
> partir | Je viens. | Vous avez voulu partir avec Carmen, à quatre heures du matin, en chaussettes. C'est la première fois qu'elle a coupé le moteur.
- Tu quoi ?
V: Je viens. Je te ralentirai. Tu verras.
* Elle regarde vos chaussettes. Elle a les yeux pleins. Elle descend, et elle coupe le moteur.
> attendre | Attends qu'on puisse t'aider. Trois jours. | Carmen a accepté d'attendre trois jours. Echo a trouvé une vraie piste le deuxième.
- Trois JOURS ? Mais il sera…
V: Echo écoute toutes les radios de la côte. Bianca a des yeux. Tu y vas toujours seule, Carmen. Et tu arrives toujours après.
- … Personne ne m'avait jamais dit d'attendre. On me dit bonne route. Les gens sont tellement gentils.
=
- Tu sais pourquoi je pars vite ? Si je dis « aidez-moi », et qu'on ne le trouve pas, alors on aura vraiment cherché. Tant que je suis toute seule, je peux dire que je n'ai pas de chance.
V: Défais cette valise.
- Pas toute.
V: Une chaussette.
* Elle défait une chaussette. Elle la pose sur la commode qu'elle n'a pas encore. Elle reste par terre, toute seule, énormément présente.

# EVT146 M019
* Le désert. Un cairn, sur une piste que personne n'utilise. Dessous, une boîte à outils. Leur boîte à outils : enfants, ils y cachaient des messages. Echo avait dit : « Un garçon a laissé quelque chose, à Tirzit. »
- Il y a un code. Le cadenas. C'est… c'est l'anniversaire du chien.
Bianca: Vent de sable dans dix minutes. J'ai un visuel sur quelque chose sous la dune. Ça nage.
* Le cadenas s'ouvre. Une carte pliée, un sachet de graines, une lettre. Elle reconnaît l'écriture et tout son corps s'arrête. Ça ne lui va pas du tout.
- « Carmen. Si tu lis ça, c'est que tu es passée trop vite. J'étais à Port-Sable. Tu n'es restée qu'une heure. J'étais au marché. »
? Le sable se soulève, au loin, en un long pli. La lettre a deux pages.
> lire | Lis la suite. Bianca nous donnera les minutes. | Carmen a lu toute la lettre, debout, dans le vent. Bianca lui a gagné quatre minutes. C'était la plus longue halte de sa vie.
Bianca: Je vous fais du bruit à l'est. Prenez votre temps. Je ne le dirai pas deux fois.
- « Je t'attends à la vieille station de Las Peñas. J'y suis jusqu'au printemps. Arrête-toi. Cette fois, arrête-toi. »
> graines | On lit en roulant. Prends tout. Même les graines. | Vous avez lu la lettre de Mateo à voix haute, dans le wagon, pendant que Carmen conduisait. Elle a raté deux aiguillages.
V: « Je t'attends à Las Peñas. J'y suis jusqu'au printemps. Arrête-toi. Cette fois, arrête-toi. »
- Redis-le.
V: « Arrête-toi. »
* Elle rate l'aiguillage. Puis le suivant.
=
Bianca: Tour de contrôle à Carmen. C'est quel jour, déjà, le printemps ?
- Dans… dans onze semaines. Il est VIVANT. Il est vivant et il m'ATTEND, l'imbécile !
Bianca: Alors on y va ensemble. J'ai une liste de vérifications.
- Longue ?
Bianca: Très.
- … D'accord. Freins : il y en a DEUX. J'ai regardé.

# EVT147 Q14
* Du sol au plafond, des cartes. Le fil rouge ne s'arrête plus à la côte : il fait un détour, il monte, et il finit sur un petit clou, à un endroit marqué « Las Peñas (dimanche) ».
- Assieds-toi ! Le siège du copilote ! C'est le tien !
V: Tu as acheté une commode.
- C'est Amara. Elle me l'a livrée. Je lui ai dit : c'est trop grand pour un camion. Elle m'a répondu : « Oui. » Avec un air !
* La valise est posée dessus. Ouverte. À moitié vide. Dans le tiroir du haut, on aperçoit une chaussette, seule, à la place d'honneur.
[142=couture] - Tu sais, les pages cousues ? J'ai défait trois points. Hier. Il y a un dessin de lui. J'avais oublié qu'il dessinait des camions avec des ailes.
? Elle a les bras chargés de foulards et regarde le deuxième tiroir comme un précipice.
> ranger | On en met un. Le turquoise. | Le foulard turquoise de Carmen a un tiroir. Elle dit qu'il y est en vacances.
- Le turquoise. Il est solide, il a l'habitude.
* Elle le pose. Elle ferme le tiroir. Elle le rouvre, pour voir. Il est toujours là.
- Il a l'air bien.
> carte | Il manque une ville, sur cette carte. | Vous avez épinglé Elysium sur la carte de Carmen. Elle a mis un clou à clés juste en dessous.
- Laquelle ? J'ai TOUT !
V: Ici.
* Elle cherche. Elysium n'est nulle part. Il y a un trou, exactement là, usé : c'est l'endroit où elle s'appuie pour regarder les autres.
=
V: Tu y vas dimanche ?
- Dimanche. Ou l'autre dimanche. Un dimanche.
- J'ai peur que ça soit moche. De revenir. On rentre, et les gens ont changé les rideaux.
V: Et tu ferais quoi ?
- Je dirais : ils sont affreux, vos rideaux ! … Oh. Oui. C'est peut-être ça, rentrer. C'est avoir le droit de critiquer les rideaux.
* Au-dessus du lit de camp, il y a une craie et une ardoise neuve. Elle a écrit « Nuits passées ici ». Il y a quarante-sept bâtons. Elle en ajoute un, pour la nuit qui commence, d'avance.

# EVT148 Q24
* Festival du désert, au bord de la piscine, avec tout le sable du volley. Neuf lanternes, du thé brûlant, un âne en carton. Et des cartes au mur : chacun doit y planter une épingle, « là d'où il vient ».
- C'est ma fête ! On mange avec les doigts ! On marchande tout ! Même le sel ! Surtout le sel !
Dimitri: Je suis au paradis. Elle m'a eu de sept jetons sur mon propre tapis.
Mei: J'ai planté mon épingle dans une montagne. Il n'y a plus la montagne.
- Alors on la redessine ! Donne le crayon ! Elle était grande comment ?
* La carte se couvre d'épingles. Elle va de l'un à l'autre, elle sert, elle rit, elle présente les gens qui viennent du même fleuve. Il n'en manque qu'une. La sienne.
? L'épingle est dans sa poche. Elle a tourné trois fois autour de la carte.
> demander | Et la tienne ? | Vous avez demandé son épingle à Carmen. Elle l'a plantée au bord d'un champ de grenadiers.
- La mienne ? Oh, moi, je viens d'un peu partout…
V: Carmen.
- … Là. À côté du puits. Il y a un grenadier. Il y avait. Il y a un grenadier.
> guider | Tendre la main vers la carte, et attendre la sienne. | Vous avez planté l'épingle de Carmen à deux mains. Il a fallu chercher un peu : elle ne voulait pas regarder.
* Vous posez votre main sur le bord de la carte. La sienne vient se mettre dessus. Elle ferme les yeux, et elle guide, sans se tromper, jusqu'au village.
- C'est là. J'ai toujours su où c'était. C'est ça, le pire.
=
Dimitri: J'ai un ami qui a de la famille à deux kilomètres de ton épingle ! Je te vends l'adresse ! Je te la donne ! Je te la vends cher et je te la donne !
- Trois jetons et une danse !
Dimitri: Vendu !
Mei: J'ai fini la montagne. Je lui ai mis un petit drapeau.
* L'âne en carton finit dans la piscine. À l'aube, elle recompte les épingles : quatre cents. « Tu te rends compte, dit-elle, du nombre de routes qui arrivent ici ? » C'est la première fois qu'elle regarde une carte dans ce sens-là.

# EVT149 Q01
* Le bout du quai nord, là où le tunnel laisse voir un ovale de ciel. Le jour se lève. Elle est assise sur le capot du vieux camion. Quatre roues. Le moteur est froid.
- Je l'ai lavé. Je ne l'avais jamais lavé. Il est BLEU, tu savais ça ?
V: Tu pars à Las Peñas quand ?
- Dimanche. Avec Bianca, sa liste, et deux litres de café. Et je reviens mercredi. J'ai dit « je reviens », tu as entendu ? Avec un JOUR dedans !
@ami
- Je voulais te demander un truc. On ne m'a jamais attendue. On m'a dit bonne route, on m'a dit merci, on m'a dit au revoir. Est-ce que tu voudrais bien… m'attendre ? Mercredi ? Rien de compliqué. Juste être un peu là.
? Elle a sorti les clés du camion. Elle n'en a pas besoin. C'est pour avoir quelque chose dans les mains.
> mercredi | Mercredi, dix-huit heures. Je garde le dîner au chaud. | Vous avez attendu Carmen un mercredi. Elle est arrivée à dix-huit heures quatre. Elle s'est excusée des quatre.
- Au chaud ? Avec un couvercle ? Et tout ?
V: Avec une assiette retournée dessus.
- Oh, là, là. C'est ce que faisait ma mère. Une assiette retournée. Attends, j'ai du soleil dans l'œil.
> gronder | Si tu es en retard, je te passe un savon. | Vous avez promis à Carmen de lui passer un savon en cas de retard. Elle n'avait jamais été aussi contente.
- Un VRAI savon ? Avec les bras croisés ?
V: Au milieu du quai. Devant tout le monde.
- C'est la chose la plus gentille qu'on m'ait… Tu promets ?
=
- Tu es mon parking. Attends, c'est un compliment ! C'est l'endroit où on laisse le moteur s'arrêter !
V: Je le prends comme ça.
- C'est énorme, un bon parking. J'en ai cherché dans trois pays.
* Elle vous lance les clés. Pour les garder, dit-elle, jusqu'à dimanche. Elle n'a jamais donné ses clés. Elle regarde ses mains vides, puis l'horizon, puis vous. Elle respire.
@romance
- Et il y a un truc, sur la carte. J'ai tiré un deuxième fil. Il part d'où je suis, n'importe où. Et il revient. Toujours. Il est attaché à toi.
* Elle a parlé lentement. Carmen, lentement. Le ciel, dans l'ovale, passe du gris au rose.
- Je suis amoureuse de toi. À l'arrêt. Moteur coupé. J'ai vérifié à l'arrêt, exprès, parce qu'en roulant, tout est beau.
? Quatre roues au sol. Elle ne fait même pas tinter les clés.
> arret | Reste à l'arrêt encore une minute. | Vous avez tenu une minute de plus à l'arrêt, Carmen et vous. Puis dix. Puis le soleil était levé.
* Vous vous asseyez sur le capot, contre elle. Il n'y a rien à rattraper. Un oiseau entre dans le tunnel, se rend compte de son erreur, et reste quand même.
V: Moi aussi. À l'arrêt.
> fil | Ce fil, tu l'as attaché où ? | Il y a un fil rouge sur la carte de Carmen, attaché à votre porte. Vous avez vérifié le nœud.
- À ta porte. À la poignée. Tu t'es pris les pieds dedans, mardi.
V: C'était ÇA ?
- Je voulais voir s'il tenait ! Il tient !
V: Il tient. Et moi aussi, je t'aime.
> non~ | Je ne serai pas ce fil-là, Carmen. Mais je serai toujours à l'arrivée. | Vous avez dit non à Carmen, moteur coupé. Elle a rattaché le deuxième fil au tunnel nord, à la lampe.
- Ah ! … Ah. Bon. Bien. Route barrée. Ça arrive ! Ça arrive tout le temps, c'est pour ça qu'on a des cartes !
V: Carmen. À l'arrêt.
- Oui. À l'arrêt. Pardon. … Ça fait un trou. Un petit. J'ai roulé sur pire.
* Elle regarde les clés. Elle pourrait démarrer. Elle les pose sur le capot, entre vous deux.
- Tu vois ça ? J'aurais filé, avant. J'aurais fait trois cents bornes. Et là, j'ai juste envie d'un café, avec toi, et de râler sur Bianca.
V: Mercredi, je t'attends quand même.
- Avec l'assiette retournée ? Tu gardes l'ASSIETTE ? Alors il n'y a rien de perdu, il n'y a rien de perdu du tout !
=
- Conditions ! Je pars. Je partirai toujours un peu. Mais je dis où, je dis quand, et je dis avec qui. Et toi, tu as le droit de venir, et tu as le droit de ne pas venir, et tu as le droit d'en avoir marre et de le dire.
V: Et l'assiette retournée ?
- L'assiette retournée est OBLIGATOIRE.
[adulte] * Elle vous embrasse avec le goût du café et du sable, une main sur votre nuque, l'autre à plat sur le capot froid. Pour une fois, c'est elle qui arrive, et personne qui repart.
[sobre] * Elle vous serre fort, avec une odeur de café et de sable, une main dans votre dos, l'autre à plat sur le capot froid. Pour une fois, c'est elle qui arrive, et personne qui repart.

# EVT150 Q01
* Mercredi. Dix-huit heures. Vous êtes sur le quai avec une assiette retournée sur une autre. Il y a du monde. Il y a, bizarrement, tout le monde. Bianca, à la radio, ne dit rien, ce qui est suspect.
Marcus: Le bleu est annoncé. Voie deux.
Elena: Il a QUATRE roues ! Je les entends ! Il en a quatre !
* Le camion entre, propre, lent, au pas. Il s'arrête à la ligne. Les freins ne crient pas. Deux portières s'ouvrent.
Mateo: … C'est ça, ta maison ? C'est sous TERRE ?
- C'est provisoire ! Ça fait une éternité que c'est provisoire ! Ils sont affreux, les rideaux, tu vas voir !
@ami
? Mateo a son sourire, sa façon de plisser les yeux. Carmen vous le pousse dans les bras avant de vous dire bonjour.
> savon | Il est dix-huit heures ONZE, Carmen. | Vous avez passé un savon à Carmen, bras croisés, au milieu du quai. Elle pleurait de joie.
- Tu l'as FAIT ! Mateo, regarde, on m'engueule ! ON M'ENGUEULE !
Mateo: C'est comme ça que tu te fais des amis ?
- C'est les MEILLEURS !
> assiette | Tendre l'assiette retournée. Et en sortir une deuxième. | Vous aviez prévu deux assiettes retournées. Mateo a mangé les deux.
- Deux. Tu en avais prévu deux.
V: Une chance sur deux qu'il ait faim.
Mateo: J'ai faim depuis 2047.
=
Bianca: Je signale, pour l'histoire, que nous avons fait quarante vérifications et que le pneu avant gauche était effectivement mort.
- Elle m'a SAUVÉ LA VIE, elle est INSUPPORTABLE !
* Le soir, elle ouvre son carnet. Elle défait la dernière couture. Sur la page blanche, elle note : « Route de la maison : tout droit, tunnel nord, lampe allumée. État : excellent. » Puis elle prend une épingle et la plante là où il y avait un trou.
- Je connais une route pour tout. J'ai enfin la bonne pour rentrer.
@romance
? Mateo regarde sa sœur. Il vous regarde. Il regarde l'assiette. « Ah, dit-il. D'accord. C'est donc ça, le fil. »
> freiner | Elle a freiné, cette fois ? | Mateo vous a raconté que sa sœur avait freiné. Pour un coucher de soleil. Bianca a pris une photo, pour preuve.
Mateo: Elle s'est arrêtée. Pour un COUCHER DE SOLEIL. J'ai cru qu'elle était malade.
- J'avais quelqu'un à qui le raconter !
> baiser+ | L'accueillir comme on accueille quelqu'un qu'on attendait. | Vous avez embrassé Carmen à l'arrivée, sur le quai. L'assiette a survécu.
- Dix-huit heures onze.
V: Je sais. J'ai compté.
- Onze minutes ! Et tu m'as attendue ONZE MINUTES !
> bras- | Ouvrir les bras. Elle a encore de l'élan. | Vous avez reçu Carmen à l'arrivée, bras ouverts, à pleine vitesse. L'assiette a survécu de justesse.
- Dix-huit heures onze.
V: Je sais. J'ai compté chaque minute.
- Et tu n'as pas bougé ? Onze minutes, et tu n'as pas BOUGÉ ?
=
* On couche Mateo dans la chambre d'amis de Martha, avec trois couvertures et un chat. Chez elle, le clou à clés est nu. Elle ôte celles du camion de sa ceinture. Elle les accroche.
- Tu entends ? Le petit bruit. « Cling. » Je l'ai attendu toute ma vie, ce bruit-là, et je croyais que c'était un klaxon.
V: Tu repars quand ?
- Vendredi. Samedi. Un jour. Pas demain.
[adulte] * La valise est dans le couloir, vide, avec un écriteau : « À donner. » Elle éteint les neuf lanternes, l'une après l'autre. À la neuvième, elle cherche votre main dans le noir, et la trouve du premier coup. Elle connaît la route.
[sobre] * La valise est dans le couloir, vide, avec un écriteau : « À donner. » Elle éteint les neuf lanternes, l'une après l'autre, et vous raccompagne avec la dernière. Devant votre porte, elle vérifie le nœud du fil rouge. Il tient.
`,
  talks: `
J'ai trouvé un raccourci pour la cantine. | Il est plus court ? => Pas du tout ! Mais il y a une vue sur la chaudière ! | On passe par où ? => Par le toit. Mets des chaussures.
Tu sais dire « panne d'essence » en combien de langues ? | Une. => Il t'en faut cinq ! Et les gestes. Regarde. … Oui, les gens me donnent toujours à manger, après. | Trois. => Ah, on va pouvoir voyager !
Bianca a mis une ceinture de sécurité à ma chaise. | Tu l'as attachée ? => Pour lui faire plaisir. Et puis j'ai freiné. Avec la chaise. Elle avait raison, c'est rageant. | Elle tient à toi. => Elle l'a dit ? Elle l'a DIT ? Répète !
Une bonne route, c'est quand tu arrives en ayant oublié pourquoi t'étais pressée. | Et une mauvaise ? => Quand t'arrives à l'heure. | Tu es toujours pressée. => Oui. Je dois être sur une route moyenne.
J'ai vendu mon klaxon à Dimitri, et je l'ai racheté le double. | Pourquoi ? => J'ai mieux marchandé que moi-même. J'étais très en forme. | Il fait quel bruit ? => Un canard. Un canard qui a vécu.
Il y a un petit, à l'infirmerie. Il m'a demandé si la mer existait encore. | Tu as répondu quoi ? => Que je l'ai vue mardi, et qu'elle lui dit bonjour. J'irai vérifier pour de bon. | On l'y emmène. => … Oui. Oui ! Avec une DATE ! Tu mets la date !
J'ai défait un deuxième sac. J'ai retrouvé un savon, trois écrous, et une envie de pleurer. | Et tu l'as rangée où ? => Dans la commode. Troisième tiroir. Je sais où elle est, si j'en ai besoin. | Trois écrous ? => Pour Elena ! Elle les a appelés par leur prénom !
On m'a dit « à demain ». Une dame de la cuisine. Comme ça, sans réfléchir. « À demain, Carmen. » | Et tu as dit ? => « À demain ! » C'est sorti tout seul ! Et je suis venue ! | C'est la soupe du jeudi. => Non. Enfin, si, aussi. Mais surtout le « à demain ».
`
};
