// « La suite » (A6) : une scène par héroïne après ses dix événements, en deux versions de même poids, amitié et romance. Elle se souvient des choix faits.
// Même format que les événements (voir format.js). [adulte] : seulement avec l'option « Contenu adulte » ; [sobre] : seulement sans elle.
export const TITLES = { Ashley: 'The Thirty-Second', Raven: 'Off Duty', Akira: 'Uptime', Victoria: 'At Ease', Elena: 'Spare Parts', Jillian: 'Plain Sight', Nyx: 'October', Morgan: 'Low Flame', Rebecca: 'Thursday', Sasha: 'Rest Day', Luna: 'Offstage', Scarlet: 'Third Column', Mei: 'In Progress', Freya: 'Thaw', Carmen: 'Parked', Iris: 'And Then', Bianca: 'Taxiing', Yuki: 'A Fourth Silence', Roxanne: 'B-Side', Aurora: 'Preference' };
export const EPILOGUES = `
# EPI01 Q17
* Un dimanche. Ashley a convoqué une cérémonie officielle sur le canapé du salon. Il y a un drap, un tambour en casserole, et trente et une mascottes assises en rang.
- Régul, assieds-toi. Non, pas là, c'est la place du renard. Là. Le jury est au complet, on peut commencer.
V: On me juge pour quoi ?
@ami
- Pour bonne conduite. Depuis Pink Promise, tu as frappé vingt fois à ma porte les jours où j'avais une mine affreuse. J'ai compté. C'est Raven qui m'a appris.
[10=lire] - Et tu as lu Odile à voix haute. Le lapin s'en souvient encore.
[10=ecouter] - Et tu m'as écoutée lire Odile sans m'aider. C'était la bonne façon d'aider.
* Elle tire le drap. Dessous, il y a une mascotte neuve, cousue de travers, avec un casque de régulateur et deux tasses minuscules.
? La trente-deuxième. Elle porte une étiquette : « Régul. Ne rembourrer que d'un côté. »
> nommer | Elle a mon nez. C'est honteux. | La trente-deuxième mascotte d'Ashley vous ressemble. Surtout le nez.
- C'est ton MEILLEUR profil ! J'ai recommencé trois fois, à chaque fois tu avais l'air de Bruno.
V: Et elle surveille quoi ?
- Mes mauvais jours. Elle a une tasse pour toi, une tasse pour moi. Quand ça ne va pas, je la mets devant ta porte.
> place | Elle s'assoit où ? | La trente-deuxième mascotte s'est assise entre le renard et le lapin. Le renard s'est poussé.
- Entre Paul et Odile. Paul n'aime pas les nouveaux, il va falloir qu'il se pousse. … Oh. Il s'est poussé.
V: C'est toi qui l'as poussé.
- Il était D'ACCORD.
=
- Tu sais que l'étagère avait une place de trop, depuis le début ? Je disais que c'était une erreur de mesure. Je t'attendais, en fait. Je ne savais juste pas la taille.
V: Et maintenant, l'étagère est pleine.
- Alors on va en construire une autre. Une GRANDE. J'ai déjà volé les planches.
@romance
- Pour effraction. Tu as débarqué dans mon silence avec tes chaussures, et tu y es encore. La sentence est à vie.
[9=oui] - Pièce à conviction numéro un : tu as dit « moi aussi » entre deux rangs de tomates. Il y a des témoins. Des tomates.
[9=main] - Pièce à conviction numéro un : une main pleine de terre. Je ne l'ai pas lavée avant le lendemain. C'était dégoûtant. C'était parfait.
* Elle tire le drap. Dessous, il y a une brosse à dents rose et un double de clé, posés sur un coussin de velours.
? Trente et une paires d'yeux en bouton attendent votre plaidoirie.
> coupable | Je plaide coupable. | Vous avez plaidé coupable devant trente et une mascottes. Peine : une brosse à dents rose, à vie.
- Alors voilà ta moitié d'étagère. Elle fait onze centimètres. J'ai mesuré, j'ai pleuré un peu, j'ai remis le lapin.
V: Onze centimètres, c'est immense.
- C'est ce que je me suis dit ! C'est la première fois que je fais de la place à quelqu'un qui ne rentre pas dans un sac.
> negocier | Je demande un tiroir en plus. | Vous avez obtenu d'Ashley une moitié d'étagère, un tiroir, et le côté gauche du silence.
- Un TIROIR ? Tu sais ce qu'il y a dans mes tiroirs ? Rien ! C'est tout le problème ! … Prends-en deux.
V: Je mettrai quoi, dans le deuxième ?
- Tes mauvaises blagues. Je veux les avoir sous la main.
=
* Le jury se retire pour délibérer. C'est-à-dire qu'elle retourne les mascottes une par une, face au mur, avec beaucoup de soin.
V: Pourquoi tu les retournes ?
- Parce que je vais te demander si je peux t'embrasser, et que Paul est très sensible.
V: Tu peux. Demande quand même la prochaine fois.
- Je demanderai toutes les fois. C'est la moitié du plaisir. Tu devrais voir ta tête quand tu dis oui.
[adulte] * Elle vous embrasse sans blague, longtemps, puis elle rit quand même, tout contre vous, parce que c'est elle. Elle compte jusqu'à trente et un pour vérifier que personne ne regarde. Elle perd le compte vers douze et tend la main vers la lampe.
[sobre] * Elle vous vole un baiser sur la joue et compte les mascottes pour vérifier que personne n'a vu. Elle perd le compte vers douze, recommence, s'endort contre votre épaule vers vingt. Vous finissez de compter à sa place, à voix basse.

# EPI02 Q15
* Vingt-trois heures. La cantine est vide. Raven entre sans plastron, sans casque et sans raison apparente. Elle reste debout trois secondes, puis constate qu'elle peut s'asseoir.
- J'ai demandé une permission.
V: À qui ?
- À moi. J'ai refusé deux fois. À la troisième, j'ai cédé.
@ami
- Douze heures. Ashley garde la porte. Elle a promis de ne rien peindre. Elle a déjà peint quelque chose, je l'ai senti.
[19=derriere] - Vous marchez devant, une fois sur trois. Ce soir, c'est la troisième. Alors je vous suis.
[19=bruit] - J'ai entendu vos clés depuis l'escalier. J'ai su que tout allait bien. Ça marche encore.
* Elle pose sur la table un objet plat, enveloppé dans un torchon. C'est une plaque de métal, neuve. Il y a votre nom dessus.
? Elle la fait glisser vers vous d'un doigt, comme une carte à jouer.
> porter | La passer autour du cou. | Vous portez une plaque d'identité gravée par Raven. Elle a vérifié deux fois l'orthographe et une fois la chaîne.
- Ce n'est pas pour qu'on vous retrouve. C'est pour que vous sachiez qui vous cherche.
V: Il y en a combien, maintenant, sur ton mur ?
- Six au mur. Vingt sur des gens vivants. Je préfère nettement les vingt.
> rendre | Et la tienne ? Elle est où ? | Raven a sorti sa plaque de sous son col et vous l'a laissée tenir. Elle était tiède.
- … Sur moi. Sous le reste. Voilà.
V: Elle est chaude.
- C'est le but.
=
- J'ai huit heures devant moi et je n'ai rien prévu. C'est très inconfortable. Que font les gens ?
V: Ils mangent une tartine et ils disent du mal de leurs collègues.
- Je n'ai pas de mal à en dire. … Ashley met du sucre dans le café des autres.
V: Voilà. C'est très bien. Continue.
- Morgan siffle dans la douche. Faux. Pendant onze minutes. … C'est agréable, une permission.
@romance
- Huit heures. J'ai prévenu Ashley. Elle a crié si fort que le quai nord a cru à une alerte.
[19=reponse] - Demi-sucre. J'en ai pris deux tasses. Je ne vais pas les compter.
[19=approcher] - Tu m'avais demandé la permission, dans la salle des trophées. J'y pense plus souvent que je ne le mets dans les rapports.
* Elle a les cheveux détachés. Vous ne saviez pas qu'ils étaient aussi longs. Elle vous laisse regarder, sans bouger, comme on tient une position difficile.
? Elle a posé sa main au milieu de la table. Paume vers le haut. C'est un ordre de bataille complet.
> main | La prendre, et ne rien dire. | Vous avez tenu la main de Raven pendant dix minutes sans un mot. Elle a dit que c'était la conversation la plus claire de l'année.
- Dix minutes.
V: Tu as compté.
- J'ai essayé d'arrêter à quatre. Je n'ai pas voulu.
> cheveux | Tu es belle, comme ça. | Vous avez dit à Raven qu'elle était belle. Elle a cherché à qui vous parliez.
- … Il n'y a personne derrière moi.
V: Non. C'est à toi que je parle.
- Reçu. Répète. Plus lentement. Je veux être sûre du message.
=
- Je voudrais faire une chose. Je ne sais pas l'annoncer sans que ça ressemble à un assaut.
V: Annonce-la comme un assaut.
- Je me lève. Je contourne la table par la gauche. Je t'embrasse. Tu peux donner l'ordre de repli à tout moment.
V: Aucun repli.
[adulte] * Elle exécute le plan, dans l'ordre, sauf la fin, qui dure bien plus longtemps que prévu. Dans le couloir des résidences, elle marche à côté de vous, du côté de la porte par habitude, puis elle change de côté. Sa chambre est au bout. Elle vous demande : « Oui ? » Vous dites oui. Elle pousse le verrou d'un doigt, et ne vérifie qu'une fois.
[sobre] * Elle exécute le plan, dans l'ordre, sauf la fin : son courage la lâche à dix centimètres, et elle pose son front contre le vôtre. « Position intermédiaire », dit-elle. Vous la tenez jusqu'à la relève. Elle finit les deux cafés froids en souriant.

# EPI03 Q05
* La salle de commandement, trois heures du matin. Sur le grand écran, le nombre des lecteurs a six chiffres. Akira est assise en dessous, dos à lui, en train de rater une crêpe sur un réchaud.
- Ne regarde pas l'écran. Regarde ÇA. Elle est ronde ! Enfin, elle est ovale. Elle est topologiquement ronde.
V: Tu dors, des fois ?
@ami
- Six heures par nuit ! Depuis dix-neuf jours. J'ai un graphique. Rebecca l'a mis sur la porte de l'infirmerie, à côté des dessins d'enfants.
[29=bug] - Je plante moins souvent. Et quand je plante, je redémarre avec quelqu'un dans la pièce. Ça va plus vite.
[29=canal] - Notre canal a reçu quatre cents messages. Trois cent quatre-vingts parlent de brownie.
* Elle vous tend un badge en plastique. Votre photo est de travers. En dessous, elle a écrit : « Administrateur. »
? C'est le niveau d'accès le plus haut. Elle ne l'avait jamais donné à personne.
> accepter | Tu sais que je ne sais même pas m'en servir ? | Vous avez tous les droits sur les machines d'Akira. Vous ne savez pas vous en servir. C'est pour ça.
- C'est exactement le profil recherché. Quelqu'un qui peut tout éteindre, et qui ne saura pas comment. Sécurité maximale.
V: Et si je m'en sers mal ?
- On réparera. Ensemble. C'est dans les conditions d'utilisation, page un.
> eteindre | Il sert à éteindre l'écran, ce badge ? | Premier geste d'administrateur : vous avez éteint l'écran d'Akira. Elle a crié, puis elle a mieux dormi.
- Tu n'oserais p… OH.
* L'écran s'éteint. On entend le réchaud, la ventilation, et une crêpe qui brûle très paisiblement.
V: Tu entends ? Rien ne clignote.
- C'est silencieux. … C'est bien, en fait. Laisse-le comme ça.
=
- Avant, je gardais tout seule parce que je pensais que les gens étaient le maillon faible. J'avais l'équation à l'envers.
V: Elle dit quoi, à l'endroit ?
- Que c'est la chaîne qui est faible. Les gens, c'est ce qui la rattrape. Passe-moi la confiture. Non, l'autre. Celle qui est piratée.
@romance
- Je dors beaucoup mieux depuis que quelqu'un vole la couverture. C'est contre-intuitif. J'ai écrit un article. Il n'est relu que par toi.
[29=ligne] - « Même ligne, même résultat. » Je l'ai mis en fond d'écran. En tout petit. Onze pixels.
[29=version] - Au fait, j'ai retrouvé la version neuf. Le haïku. Tu ne le liras jamais. Il est sous ton oreiller.
* La crêpe est ratée. Elle la regarde avec tendresse, la coupe en deux, et vous donne la moitié la moins noire.
? Elle a de la farine sur la joue et un sourire qu'elle ne sait manifestement pas qu'elle fait.
> farine | Je peux enlever ça ? | Vous avez enlevé la farine de la joue d'Akira, avec son accord. Il a fallu plusieurs essais. Elle en remettait.
- Autorisation accordée. … Tu en as oublié. Là. Et là. Non, là, il n'y en a pas, mais vérifie.
V: Tu triches.
- J'optimise.
> haiku | Un indice, pour le haïku ? | Le haïku d'Akira parle d'un ventilateur, d'une nuque et d'un lundi. Vous n'avez pas ri. Elle a été très fière.
- Il y a un ventilateur dedans. Et ta nuque. Et ça se passe un lundi. C'est tout ce que tu auras.
V: Ma nuque ?
- C'est la partie de toi que je vois quand tu lis. Je la connais très bien. C'est un sujet majeur.
=
- Question. Elle est fermée. Réponse par oui ou par non. Est-ce que tu veux qu'on rentre, là, maintenant, avant la prochaine crêpe ?
V: Oui.
- Tu n'as même pas laissé le temps de charger.
V: Et toi ? Même question.
- Oui. Oui, en majuscules. Voilà, le trafic est symétrique.
[adulte] * Elle vous embrasse avec un goût de confiture piratée. Elle coupe le réchaud, l'écran, la lampe, le réseau de l'étage. Dans le couloir, son poignet clignote encore, une seule fois. Elle retire le bracelet et le laisse sur la poignée, dehors. « Hors ligne », dit-elle. Et la porte se ferme.
[sobre] * Elle coupe le réchaud, l'écran, la lampe. Vous rentrez par le chemin le plus long, une moitié de crêpe chacun. Devant sa porte, elle vous embrasse sur la joue, très vite, et disparaît. Dix secondes après, votre badge s'allume : « Bien arrivée. Et toi ? » Vous êtes encore devant.

# EPI04 Q06
* La salle tactique, un dimanche matin. Les pions sont alignés dans leur boîte. Sur la table lumineuse, là où il y avait la ville, Victoria a posé deux tasses, un pot de confiture et le journal de Marcus.
- Vous êtes en retard de quatre minutes. Je n'ai rien dit. Notez que je n'ai rien dit.
V: Vous venez de le dire.
@ami
- Je progresse par paliers. La semaine dernière, j'aurais envoyé une patrouille.
[39=carnet] - Le carnet est rangé. Règle un. J'ai tout de même noté mentalement ce que vous avez dit jeudi. C'était faux.
[39=thejeudi] - Nous nous sommes disputés jeudi. Vous étiez là vendredi. J'avais laissé la bouilloire tiède.
* Elle ouvre une enveloppe avec un couteau à beurre. Dedans, une feuille. Quatre lignes. Elle vous la tend sans la tenir trop longtemps.
? « Demande de congé. Motif : aucun. Durée : une journée. » Il manque une signature.
> signer | Signer. Avec la plume. | Vous avez signé le premier congé de Victoria. Motif : aucun. C'était le plus beau motif du dossier.
- Accordé, donc. Par l'autorité compétente. Que vais-je en faire ?
V: Rien. C'est le principe.
- Rien. … Est-ce que cela se prépare ?
> durer | Une journée, c'est court. Barrer, et mettre deux. | Vous avez corrigé « une journée » en « deux ». Victoria a contresigné la rature, avec la date.
- Deux ! C'est de l'insubordination.
V: Vous m'avez interdit de vous obéir.
- C'est exact. Je suis prise à mon propre règlement. C'est un excellent règlement.
=
- J'ai commandé pendant douze ans. On me saluait. Personne ne m'a jamais demandé si je préférais la fraise ou l'abricot.
V: Fraise ou abricot ?
- Je n'en sais rien. C'est affreux. … Donnez-moi les deux. Nous allons mener une enquête.
* L'enquête dure jusqu'à midi. Le rapport tient sur une serviette : « Abricot. À l'unanimité moins Bruno. »
@romance
- Tu vois ? « Je viens de le dire. » Le « tu », en revanche, je l'ai réussi. Tu as entendu ? Deux fois.
[39=meche] - Et je me suis coiffée exprès de travers. Pour la mèche. Je te préviens afin que tu fasses ton devoir.
[39=conclusion] - J'ai relu mes trois parties. Elles étaient superflues. Il ne fallait garder que la conclusion.
* Elle porte votre pull. Il lui va mal. Elle le porte comme un uniforme de gala, avec une épingle au col pour que cela ait l'air volontaire.
? Le journal est ouvert à la page des horaires. Elle ne lit pas du tout.
> pull | C'est mon pull. | Victoria a réquisitionné votre pull. Le reçu est en trois exemplaires. Vous ne le reverrez pas.
- Il est réquisitionné. Tu recevras un reçu.
V: Il te va mieux qu'à moi.
- C'est faux, et je te prie de continuer.
> pion | Prendre un pion. Le poser à côté du sien. | Il y a deux pions côte à côte sur la carte de Victoria. Ils ne défendent rien. Ils déjeunent.
- Quelle est leur mission ?
V: Le petit déjeuner.
- Position intenable. Trop de miettes. Je maintiens l'ordre.
=
- J'ai une requête. Elle n'est pas dans le protocole. J'aimerais que la matinée soit… moins publique.
V: Est-ce que c'est un ordre ?
- C'est exactement l'inverse. C'est une question. Est-ce que tu veux rentrer avec moi ?
V: Oui. Et tu me redemandes devant la porte.
- Deux confirmations. Tu aurais fait un excellent officier.
[adulte] * Devant la porte, elle redemande. Vous redites oui. Elle vous embrasse avant que vous ayez fini le mot, ce qui est une faute de discipline caractérisée. L'épingle du col tombe quelque part. Personne ne la cherche. De l'autre côté du bois, une voix très droite dit : « Le journal peut attendre », et le verrou tourne.
[sobre] * Devant la porte, elle redemande. Vous redites oui. Elle prépare un second petit déjeuner, meilleur que le premier, et le sert sur le tapis de l'état-major. À quatorze heures, vous dormez serrés, dans les miettes, sous le journal des trains. Elle n'a posté aucune garde.

# EPI05 Q02
* Le garage, tôt. Elena est couchée sous le premier wagon. On ne voit que ses bottes. L'une d'elles bat la mesure.
- Tu tombes bien ! Passe-moi la clé de douze. Non. Celle de dix. Non, en fait, passe-moi ta main, je suis coincée.
@ami
V: Tu es coincée depuis combien de temps ?
- Je sais pas. Il faisait nuit. Mais je n'ai pas travaillé toute la nuit ! J'ai dormi dessous. Très bien. Il fait bon, il ronfle un peu.
[49=lis] - Tu te souviens de la lettre à Martin ? Je l'ai mise dans le châssis. Entre deux tôles. Elle voyage.
[49=entretien] - C'est l'heure de ma révision, d'ailleurs. Tu as le gâteau ? Tu as OUBLIÉ le gâteau ? … Ah. Il est là. J'ai eu peur.
* Elle sort, noire jusqu'aux oreilles, et ouvre une boîte étiquetée « Pièces de rechange, Régul ».
? Il y a dedans une paire de gants à votre taille, une tasse, et une clé qui n'ouvre rien que vous connaissiez.
> cle | Elle ouvre quoi, cette clé ? | La clé qu'Elena vous a donnée démarre tout ce qu'elle a construit. Le wagon, le manège, le grille-pain.
- Tout. C'est un passe. J'ai refait toutes les serrures pour que ça marche avec la même. Ça m'a pris un mois. C'est pas raisonnable.
V: Pourquoi moi ?
- Parce que si un jour je suis trop fatiguée pour démarrer, il faut bien que quelqu'un le fasse. Et que je n'ai plus envie que ce soit moi à chaque fois.
> gants | Enfiler les gants. | Vous avez des gants à votre taille au garage d'Elena, pendus au crochet juste à côté des siens.
- Ils sont neufs. Je les ai salis un peu, exprès. Des gants propres, ça fait visiteur.
V: Et moi, je ne suis plus de la visite ?
- Toi, tu fais partie des pièces d'origine.
=
- Tu sais, quand je répare un truc, je garde toujours la vieille pièce. Pour me rappeler que ça a cassé, et que c'est reparti. J'ai une boîte pour moi, maintenant.
V: Il y a quoi, dedans ?
- Un réveil. Cassé. Je l'ai pas réparé. Je l'ai même un peu aidé.
@romance
V: Coincée comment ?
- Mes cheveux. Dans le boulon. Je suis très digne, là-dessous. Viens voir. Enfin, viens m'aider. Enfin, viens.
[49=ecouter] - Tu entends ? Ça recogne. Tu es à deux mètres. Il faudrait vraiment que quelqu'un étudie la portée.
[49=pareil] - J'ai fait tomber la clé de dix en t'entendant arriver. Je te jure que c'était pas exprès. Celle de douze, oui.
* Vous vous glissez dessous. Il y a juste la place pour deux, à condition d'aimer ça. La lampe-baladeuse balance au-dessus de vos nez.
? Son visage est à vingt centimètres. Il y a une étoile de cambouis sur son front.
> boulon | Libérer les cheveux. Très lentement. | Vous avez libéré Elena du boulon numéro sept. Vous avez pris votre temps. Elle a refusé de se plaindre.
- Tu pourrais aller plus vite.
V: Je pourrais.
- … Va pas plus vite.
> bruit | C'est quel bruit, ça ? | Sous le wagon, Elena vous a appris trois bruits : la pompe, le ressort, et le silence juste avant qu'elle vous embrasse.
- Ça, c'est la pompe. Ça, c'est le ressort de gauche. Et ça… ça, c'est rien. C'est moi qui respire plus.
V: Respire, Elena.
- Je suis occupée !
=
- Je pue l'huile. Je préfère te prévenir avant de te demander un truc.
V: Demande.
- Je peux t'embrasser ? Ici ? C'est pas romantique, il y a une fuite. Mais c'est chez moi, en fait. C'est l'endroit le plus chez moi du monde.
V: Oui. Et la fuite ne me dérange pas.
[adulte] * Elle vous embrasse, et la baladeuse prend un coup de coude et s'éteint. La clé de dix tombe. Personne ne la ramasse. Un peu plus tard, elle dit qu'il y a une vraie douche, un vrai lit, et un palan pour y monter à deux. Vous dites que vous avez toujours voulu essayer le palan. Le garage se vide de ses rires, marche après marche, jusqu'à une porte.
[sobre] * Elle vous embrasse le bout du nez. Vous y gagnez une étoile de cambouis, la même qu'elle. Quand Bruno arrive avec les croissants, il voit quatre bottes dépasser de sous le wagon, qui battent la mesure, et repart sur la pointe des pieds en chercher deux de plus.

# EPI06 Q19
* Le dressing, un mardi. Jillian est devant le miroir honnête. Elle ne se déguise pas. C'est ce qui rend la scène étrange : elle a essayé quatre vestes, et les quatre sont à elle.
- Je ne sais pas laquelle me ressemble.
V: Laquelle avez-vous choisie en premier ?
@ami
- La grise. Puis je me suis dit qu'on ne la remarquerait pas. Puis je me suis demandé pour qui je disais cela.
[59=ecrire] - Le dossier que vous gardez dit que j'aime les mardis. Nous sommes mardi. J'ai voulu vérifier.
[59=secret] - J'ai toujours votre secret. Il est très bien rangé. Il m'arrive de lui rendre visite.
* Elle tire une cinquième veste. Rouge. L'étiquette y est encore.
? Elle la tient à bout de bras, comme on tient quelque chose qui pourrait partir tout seul.
> rouge | Avec celle-là, on vous verra depuis le quai. | Jillian a acheté une veste rouge. On la voit depuis le quai. C'était le but.
- Oui.
V: C'est un problème ?
- C'était un problème pendant onze ans. Ce matin, c'est une couleur.
> grise | La grise vous va très bien. Et je vous remarque quand même. | Vous avez dit à Jillian que vous la remarquiez même en gris. Elle a acheté la grise, et brodé son nom dedans.
- Même en gris ?
V: Surtout en gris. Vous levez un sourcil avant de parler.
- … Il faudra que je travaille ce sourcil. Non. Que je le garde.
=
- J'ai autre chose à vous montrer. C'est idiot. Ne riez pas.
* Elle sort une carte de bibliothèque. Neuve, à son nom. Vrai nom, vraie photo, sourire presque visible.
- Scarlet a tamponné sans faire de commentaire. Elle a seulement dit : « Enfin. » J'ai emprunté trois romans. Je dois les rendre le douze. On m'attend, le douze. Quelque part. Sous mon nom.
V: Et si vous êtes en retard ?
- Je paierai l'amende. J'en rêve.
@romance
- Celle que vous n'avez pas encore vue. Je voulais votre visage quand vous la verriez. Je l'ai. Merci.
[59=voir] - Vous m'avez dit que vous n'aviez pas envie de regarder ailleurs. Je vérifie de temps en temps. C'est toujours vrai. C'est déconcertant.
[59=compter] - Un.
[59=compter] V: Deux.
* La veste est rouge. Elle l'enlève, la pose sur votre bras, et reste en chemise, les manches roulées, l'air de quelqu'un qui a retiré tous ses noms.
? Dans le miroir, vous êtes deux. Elle regarde votre reflet, pas le sien.
> col | Remettre son col, si elle permet. | Vous avez remis le col de Jillian. Elle ne tolérait personne à moins d'un mètre. Vous étiez à zéro.
- Vous permettez-vous souvent ce genre de chose ?
V: Seulement quand on me dit oui.
- Je n'ai pas dit oui. … J'ai penché la tête. Vous avez bien lu.
> nom | Bonsoir, Jillian. | Vous avez dit bonsoir à Jillian dans le miroir. Elle a répondu avec la voix qu'elle n'utilise pour aucune couverture.
- Bonsoir. C'est la vraie, celle-ci. La voix. Je l'avais un peu perdue. Elle est plus basse que je ne pensais.
V: Je la reconnais.
- Oui. C'est ce qui est dangereux, chez vous.
=
- On m'a appris à entrer dans une pièce, à séduire quelqu'un et à ressortir avec ses clés. C'était un métier. Je n'ai rien envie de voler, ce soir. Alors je ne sais plus très bien par quoi commencer.
V: Commencez par demander.
- Est-ce que je peux rester chez vous ? Jusqu'au matin. Avec mon vrai manteau dans votre entrée.
V: Oui. Laissez-le bien en vue.
[adulte] * Elle vous embrasse sans se presser, avec la précision de quelqu'un qui ne tire jamais au hasard. Plus tard, il y a une veste rouge sur votre patère. N'importe qui, dans le couloir, pourrait la voir et savoir. Elle l'a accrochée elle-même. Puis elle a fermé la porte, de l'intérieur, et elle a posé son étui dehors.
[sobre] * Il y a une veste rouge sur votre patère. N'importe qui, dans le couloir, pourrait la voir et savoir. Elle l'a accrochée elle-même. Vous jouez aux échecs jusqu'à deux heures. Elle s'endort au milieu d'un coup gagnant, sans avoir vérifié les issues, et vous n'osez plus bouger la tour.

# EPI07 Q01
* Le quai, au pied du mur nord. Il fait doux. Nyx est en haut de l'échelle avec un pot de peinture. Sur le mur, à côté de la fresque, elle a tracé une grille. Trente et une cases.
- Bouge pas ! Regarde pas ! … Bon, regarde. C'est octobre.
@ami
V: On n'est pas en octobre.
- Nan. Mais y'en aura un. J'ai demandé à Iris. Elle a dit « c'est très probable » avec sa tête de quand c'est vraiment probable.
[69=page] - Page trente et un, tu captes ? T'imagines ? J'ai dû racheter un carnet.
[69=fille] - « Tu restes toi. » C'est toi qui l'as dit. J'l'ai tagué dans les chiottes du labo. C'est un hommage.
* Elle descend, vous colle un pinceau dans la main. Il y a déjà des choses dans les cases : un concert, un barbecue, « dormir », « embêter Victoria ».
? Il reste un grand carré blanc, le dix-sept.
> anniv | C'est quand, ton anniversaire ? | Le dix-sept octobre est l'anniversaire de Nyx. Elle venait de le choisir. Vous avez peint le gâteau.
- J'sais pas. J'l'ai jamais su. … Le dix-sept. Ça sonne bien. T'es témoin.
V: Le dix-sept. Je peins un gâteau ?
- Tu peins une CATHÉDRALE en gâteau.
> rien | Écrire : « rien de prévu ». | Le dix-sept octobre, sur le mur de Nyx, il est écrit « rien de prévu ». Elle a dit que c'était le luxe absolu.
- Rien de prévu. … La classe. Un jour où y'a rien. Les riches, ils ont ça.
V: On fera quoi, ce jour-là ?
- On s'ennuiera. Ensemble. J'ai jamais eu l'temps d'm'ennuyer.
=
- Avant, j'faisais des trucs qui tiennent pas. Des bombes sur des murs qui allaient tomber. C'était cohérent. Là, j'ai mis trois couches d'apprêt.
V: Pour que ça dure ?
- Pour que ça DURE. J'me reconnais plus. J'ai même lu la notice.
@romance
V: Tu as peint quoi, dans la case du premier ?
- Toi. En pyjama. C'est ressemblant. C'est même un peu cruel.
[69=avant] - Tu l'avais dit avant d'ouvrir le carnet. Tu te rends compte ? T'as misé sans voir les cartes. C'est complètement débile. J't'adore.
[69=embrasser] - Tu te souviens, réglisse ? J'en ai racheté. J'dis ça, j'dis rien.
* Elle descend de l'échelle, saute les trois derniers barreaux et atterrit contre vous. Elle a de la peinture verte jusque dans les cils.
? Elle ne recule pas. Elle attend de voir si vous, vous reculez.
> vert | Je vais avoir du vert partout. | Vous avez eu du vert partout. Une main entière, dans le dos. Nyx a refusé qu'on lave la veste.
- C'est le concept. Tourne-toi. … Voilà. Ma main. Dans ton dos. Signé. T'es une œuvre, maintenant.
V: Ça part au lavage ?
- T'as pas INTÉRÊT à laver ça.
> octobre | On met quoi, en novembre ? | Nyx a commencé novembre. Puis décembre. Il a fallu demander un deuxième mur à Victoria.
- Novembre ? T'es malade. Faut un autre mur. … Attends. Tu serais là, en novembre ?
V: Oui.
- … J'vais demander le mur d'en face. J'm'en fous, j'prends TOUTE la gare.
=
- Bon. J'ai un truc à te demander et j'veux pas faire la maligne. J'peux ? J'veux dire. J'ai envie de t'embrasser, mais genre, en vrai, longtemps. T'as l'droit de dire « plus tard ».
V: Maintenant, c'est bien.
- J'ai d'la peinture sur la bouche.
V: J'avais remarqué.
[adulte] * Vous aurez du vert sur la bouche jusqu'à jeudi. Elle rit contre vous, elle recommence, elle vous tire par la manche vers le Terrier en marchant à reculons. Le hamac craque, tient bon. Elle souffle la lampe, et dans le noir on ne voit plus que deux bras qui brillent à peine, et une main verte, très bas, qui tire le rideau.
[sobre] * Elle vous plante un baiser vert sur la joue, avec le bruit. Puis elle remonte à l'échelle, peint un cœur dans la case du jour, le trouve ringard, le transforme en crâne, le regarde, et remet le cœur par-dessus. Vous tenez l'échelle jusqu'à la nuit.

# EPI08 Q16
* La cuisine, après le service. Morgan est devant le petit réchaud, celui qui ne monte pas. Elle surveille une casserole de lait avec le sérieux d'une artificière.
- Chut. Ne lui fais pas peur. C'est du lait. Ça a l'air gentil, et ça explose dès que tu tournes le dos.
@ami
V: Tu as peur d'une casserole ?
- J'ai du RESPECT pour une casserole. Benji disait que le chocolat, c'est le seul feu qui demande de la patience. Je lui avais ri au nez. Pardon, Benji.
[79=chaudiere] - La chaudière te passe le bonjour. Je lui parle le matin. Elle va bien. C'est idiot, mais ça me fait partir la journée du bon pied.
[79=groupe] - Et toi, tu as répété ? On joue vendredi. Tu joues toujours aussi mal ? Dis-moi que tu joues toujours aussi mal.
* Elle baisse la flamme. Elle la baisse encore. C'est une toute petite couronne bleue, et elle la regarde comme un feu d'artifice.
? Il y a trois tasses sur la table. Vous êtes deux.
> troisieme | La troisième, elle est pour qui ? | Morgan met toujours une tasse de plus. Pour qui passera. Ce soir-là, c'est Gabriel qui est passé.
- Pour qui passe. On en faisait toujours une de trop, en tournée. Il y avait toujours quelqu'un.
V: Et si personne ne vient ?
- Alors tu en bois deux. Mais il vient toujours quelqu'un, tu verras. C'est l'odeur.
> remuer | Je remue ? | Vous avez remué le chocolat de Morgan pendant onze minutes. Rien n'a explosé. Elle a applaudi quand même.
- Doucement. En huit. Voilà. Tu sens ? C'est lent. C'est ATROCEMENT lent.
V: Tu tiens le coup ?
- Je transpire. Continue.
=
- J'ai passé ma vie à faire grand. Grand feu, grand bruit, grande sortie. Et là, tu vois, je pourrais regarder cette flammèche toute la nuit.
V: Elle ne fait aucun bruit.
- Si. Écoute bien. Elle fait « pff ». C'est ma nouvelle chanson préférée.
@romance
V: Tu m'as réveillé pour du lait ?
- Je t'ai réveillé pour DEUX tasses de lait. Et parce que ta place était vide. Enfin non, la mienne était vide, je me suis levée. Bref. Je m'ennuyais de toi à quatre mètres.
[79=fort] - Tu m'avais fait crier « je t'aime » sur le quai. Marcus me répond encore « bien reçu » quand je le croise. Tous les matins.
[79=bas] - Tu te souviens ? « Moi aussi », tout bas. J'ai essayé de le mettre en musique. Ça ne marche pas avec une batterie.
* Elle porte un vieux t-shirt de tournée trop grand, un jogging troué et des chaussettes dépareillées. Les cicatrices sont là, sur les bras, dans la lumière du réchaud. Elle ne tire plus sur ses manches.
? Elle goûte à la cuillère, réfléchit, et vous la tend.
> gouter | Goûter. | Le chocolat de Morgan est très bon, un peu brûlé, avec du piment. C'est aussi, dit-elle, un bon résumé d'elle.
- Alors ? Trop chaud ?
V: C'est parfait. Ça brûle un peu.
- C'est la marque de la maison.
> cicatrice | Poser un baiser sur son poignet, si elle veut. | Vous avez embrassé une cicatrice de Morgan, au poignet. Elle a dit oui avant, et rien du tout après, pendant très longtemps.
- … Vas-y.
* Vous y posez les lèvres. Le lait déborde. Elle ne tourne même pas la tête.
- Laisse. C'est qu'un peu de lait. C'est la première fois de ma vie que je laisse déborder un truc.
=
- Tu sais ce que j'aime, avec toi ? Je n'ai pas besoin de monter le son. Je peux juste dire : j'ai envie de toi près de moi, là, tout de suite. Et tu peux dire : je dors, Morgan, fiche-moi la paix.
V: Je ne dors plus.
- Donc c'est oui ?
V: C'est oui. Éteins le gaz d'abord.
[adulte] * Elle éteint le gaz. Elle vérifie qu'elle a éteint le gaz. Elle vérifie l'extincteur, le minuteur, la porte de gauche. Puis elle vous soulève à moitié du sol, et vous embrasse au goût de chocolat, et vous remontez l'escalier à tâtons en vous cognant à tous les murs. Là-haut, une seule bougie. Elle vous la tend. C'est vous qui soufflez.
[sobre] * Elle éteint le gaz. Elle vérifie qu'elle a éteint le gaz. Puis elle vous enveloppe avec elle dans une couverture de survie, sur le carrelage, dos au four encore tiède, et vous finissez les deux tasses en chuchotant. Au matin, Olivia vous trouve là, en plein sommeil, et met simplement une troisième tasse.

# EPI09 Q33
* Jeudi. Sur la porte de l'infirmerie, le mot est toujours là : « Le jeudi, on ne sauve personne. » Rebecca est à quatre pattes dans les fraises, et elle perd contre une limace.
- Je ne la tue pas ! Je la déplace. Ça fait trois fois. Elle revient. Je crois qu'elle m'aime bien.
@ami
V: Et Alice ?
- Alice a posé une attelle, un plâtre et un ultimatum. Elle m'a dit : « Si vous passez cette porte, je vous mets un thermomètre. » Je suis si fière d'elle.
[89=rien] - Tu n'as mal nulle part ? Tu viens juste… pour venir ? Je ne m'habituerai jamais. Continue.
[89=jaune] - Il a pris, ton citron ! Regarde. Il a fait UN citron. Il est horrible. Il est magnifique.
* Elle s'assoit sur ses talons. Il y a de la terre sur le bandeau blanc. Elle ne l'enlève pas.
? Elle cueille une fraise, une seule, minuscule, et ne sait pas quoi en faire.
> manger | C'est toi qui la manges. | Rebecca a mangé la première fraise du troisième étage. Toute seule. Elle a pleuré, puis elle en a cherché une autre.
- Moi ? Mais il n'y en a qu'une.
V: Justement.
- … Elle est tiède. Oh, elle est bonne. Je ne vais pas la partager. C'est affreux, comme sensation. J'adore.
> moitie | On la coupe en deux. | Vous avez coupé en deux une fraise d'un centimètre, avec un bistouri, Rebecca et vous. Opération réussie.
- Bistouri. Merci. Pince. Merci. … Voilà. Deux patients, stables.
V: Santé.
- Santé ! C'est la première fois que je le dis sans vérifier la tienne.
=
- Avant, je rêvais de la sonnette. Toutes les nuits. Hier, j'ai rêvé que je ratais un train.
V: C'est mieux ?
- C'est MERVEILLEUX. C'est un cauchemar de gens normaux ! J'avais oublié ma valise ! Personne ne mourait !
@romance
V: Je t'ai apporté un chapeau.
- Il est affreux. Mets-le-moi. … Tu m'embrasses, ou tu attends que la limace s'en aille ?
[89=pouls] - Quatre-vingt-seize. Et toi ? Donne. … Cent quatre. Tu as couru, ou c'est moi ? Dis que c'est moi.
[89=oui] - Tu ne m'as toujours rien demandé en échange. J'ai une liste de propositions, au cas où. Elle fait deux pages.
* Elle s'allonge entre deux rangs, dans la terre chaude, le chapeau sur les yeux. Le col de sa blouse est de travers. C'est la première fois que vous la voyez ne rien faire avec tout le corps.
? Elle tapote le sol, à côté d'elle, du plat de la main.
> allonger | S'allonger là. | Vous avez passé une heure à plat dos dans les fraises, Rebecca et vous. Diagnostic : terre partout.
- Écoute. Tu entends ?
V: Non.
- Moi non plus. Personne n'appelle. C'est le plus beau bruit du monde.
> fraise | Lui apporter une fraise, à la bouche. | Vous avez nourri Rebecca d'une fraise. Elle a déclaré que c'était un soin de catégorie un, à renouveler.
- Je sais manger toute seule.
V: Tu veux que j'arrête ?
- Je n'ai absolument pas dit ça.
=
- J'ai soigné des centaines de corps. Je les connais par cœur. Et le mien, je le conduisais comme une ambulance. C'est toi qui m'as appris que c'était aussi… un endroit où l'on est bien.
V: Tu es bien, là ?
- Très. Et je crois que je voudrais t'embrasser. Et ensuite, on verra. … Tu peux dire non, tu sais, il y a aussi les tomates à arroser.
[adulte] V: Les tomates attendront.
[sobre] V: On peut faire les deux.
[adulte] * Elle rit, elle rougit jusqu'au bandeau, elle vous embrasse avec un goût de fraise volée. Vous remontez l'allée main dans la main, en semant de la terre. Sur sa porte, elle retourne l'écriteau. Il n'y a plus écrit « Nous sommes là ». Il y a écrit « Jeudi ». Tout l'étage comprend. La serrure fait un tout petit bruit de coffret qu'on referme.
[sobre] * Elle rit, elle rougit jusqu'au bandeau, et vous embrasse sur la tempe, à l'endroit où l'on prend le pouls. Vous arrosez les tomates ensemble. Vous vous arrosez ensemble. La limace assiste à tout, et ne fait aucun commentaire.

# EPI10 Q27
* La salle de fitness, sept heures. Sur le tableau des programmes, à la ligne « Sasha », il y a un seul mot, souligné trois fois : REPOS. Elle est assise dessous et ne tient pas en place.
- J'me repose. J'me repose TRÈS FORT. Ça fait douze minutes. C'est un record.
@ami
V: Tu trembles du genou.
- C'est le genou qui veut courir ! Moi, j'suis d'accord avec le tableau ! C'est lui l'individualiste !
[99=lire] - T'as ton numéro 7 ? Le poste existe, hein, j'l'ai fait ajouter au règlement. « Celui qui regarde si la capitaine dort. »
[99=epaule] - Et ton épaule ? Elle est dispo ? J'ai arrêté de baver. Enfin, moins.
* Elle fouille sous le banc et sort une boîte à chaussures. Dedans, cinq petites clés, avec un numéro sur chacune.
? Les clés des cinq casiers. Elle les a gardées à son cou pendant deux ans.
> prendre | Tu veux que je les garde ? | Vous gardez les clés des cinq casiers de Sasha. Elle dit qu'elle a le cou plus léger, et le service plus long.
- Ouais. Juste… garde-les. Pas pour toujours. Si, un peu pour toujours. J'veux plus dormir avec.
V: Je les range où ?
- Là où tu verras le soleil le matin. Elles aimaient bien le matin. Sauf Dasha.
> ouvrir | On les laisse dans les serrures, tout simplement. | Les cinq casiers restent ouverts, clés dessus. L'équipe s'en sert. Quelqu'un a mis des biscuits dans le 3.
- Dans les… Mais n'importe qui pourra ouvrir !
V: Oui.
- … N'importe qui pourra ouvrir. Ah ouais. C'est pour ça, les casiers. J'avais oublié.
=
- Tu sais c'que j'fais, maintenant, quand j'me réveille à cinq heures ? J'écoute si quelqu'un ronfle. Et y'a toujours quelqu'un. Et j'me rendors !
V: C'est toute une équipe qui ronfle.
- C'est la MEILLEURE équipe. Bon. Treize minutes. J'peux faire une pompe ? Une seule ? Une de repos ?
@romance
V: Tu t'ennuies ?
- J'm'ennuyais. T'es là. J'm'ennuie plus. C'est mécanique.
[99=jai] - Dis-le. Allez. Dis-le une fois, et j'te laisse tranquille. « J'ai. » … Oh, ça marche ENCORE.
[99=laisse] - J'l'ai écrit, tu sais, dans le règlement : « balle entre deux : un point chacun. » L'arbitre a pleuré. C'était moi, l'arbitre.
* Elle s'étire. Longuement. Elle vous surveille du coin de l'œil pour vérifier que vous regardez, et fait semblant de rien avec une discrétion d'hélicoptère.
? Vous regardiez. Elle le sait. Elle est ravie.
> muscles | C'est pour l'entraînement, ou c'est pour moi ? | Sasha s'étirait pour vous. Elle a nié, puis avoué, puis recommencé plus lentement.
- Pour l'entraînement ! … Non. C'est pour toi. Ça marchait ?
V: Beaucoup.
- J'LE SAVAIS ! Attends, j'refais, t'étais dans l'mauvais angle.
> epaules | Tes épaules sont bloquées. Je peux ? | Vous avez massé les épaules de Sasha. Elle a fait un bruit de baleine heureuse. L'étage a cru à une panne.
- Ouais. OUAIS. Là. Oh. … Oh, c'est de la TRICHE, ça.
V: Trop fort ?
- Jamais. Continue, et j'te donne la coupe. J'te donne toutes les coupes.
=
- J'ai du mal à rester immobile. Mais y'a un endroit où j'y arrive bien. C'est quand t'as la tête sur mon ventre et que j'ose plus bouger. C'est le meilleur gainage du monde.
V: On peut essayer maintenant.
- Ici ? Y'a Thomas qui arrive à la demie. … Chez moi ? J'demande proprement, hein. Temps mort possible, tout ça.
V: Pas de temps mort. Chez toi.
[adulte] * Elle vous porte. Elle a demandé, vous avez dit oui, et elle vous porte sur trois étages sans être essoufflée, ce qui est franchement prétentieux. Elle passe sous le filet, vous embrasse, rit, se cogne au panneau de score. Il affichait zéro partout. Il affiche un partout. Personne ne remet le compteur, et la lampe de gymnase s'éteint à son rythme, deux minutes, en retard sur tout le monde.
[sobre] * Elle vous porte. Elle a demandé, vous avez dit oui, et elle vous porte sur trois étages, pour rien, pour le plaisir. Sur son tapis, vous posez la tête sur son ventre. Elle ne bouge plus. Une minute. Dix. Quand Luna vient la chercher pour le footing, Sasha dort. Personne n'ose toucher au tableau : REPOS.

# EPI11 Q29
* Le karaoké, à l'heure où il est fermé. Le micro est débranché, posé sur un tabouret. Luna est couchée sur l'estrade, à plat dos, les bras en croix.
- Je n'ai rien à faire. Je suis allongée sur une scène et je n'ai RIEN à faire. C'est complètement illégal.
@ami
V: Tu veux que je t'allume un projecteur ?
- Surtout pas ! Viens t'allonger. Le plafond est très bien, d'ici. Il ne demande pas d'autographe.
[109=premiere] - Ton nom est au générique, au fait. Yann l'a écrit au feutre. Avec une faute. On a gardé la faute.
[109=rire] - Tu te souviens, quand je te l'ai racontée au lieu de la chanter ? J'écris toujours comme ça, maintenant. Je raconte d'abord. À n'importe qui. À Filou.
* Elle vous passe un carnet. La première page est remplie, la deuxième aussi. Il y en a onze.
? Onze chansons. Il n'y a pas un seul « amour » dedans, elle a vérifié. Sauf une fois. C'est à propos de la soupe.
> lire | Lire la troisième à voix haute. Mal. | Vous avez lu une chanson de Luna sans aucun talent. Elle a dit que c'était enfin la preuve que les paroles tenaient.
V: « Le quai sent le pain. Personne ne m'attend. Je suis à l'heure. »
- Oh, tu lis TELLEMENT mal ! C'est génial ! Si ça tient avec toi, ça tient avec tout le monde !
V: Je prends ça comme un compliment.
> titre | Il manque un titre, sur celle-là. | L'une des chansons de Luna s'appelle « Régul fait la vaisselle ». C'est un tube au niveau moins trois.
- Je n'en ai pas trouvé. Dis un truc. Vite. Sans réfléchir.
V: J'ai de la vaisselle à faire.
- « Régul fait la vaisselle ». VENDU. C'est un tube. C'est un énorme tube.
=
- On m'a appris à sourire avant de parler. Tu as remarqué que je ne le fais plus ? Je parle, et des fois, ça sourit après. Des fois non. Ça dépend de la journée.
V: Et aujourd'hui ?
- Aujourd'hui, ça dépend de la vaisselle.
@romance
V: Il y a de la place à côté de toi ?
- Il y a de la place à GAUCHE. Je te garde la gauche depuis une heure. J'ai chassé Filou.
[109=chante] - Tu m'avais dit « c'est oui, à la chanson et au reste ». J'ai commencé par la chanson. Je suis toujours en train de découvrir le reste.
[109=sandwich] - J'ai refait LE sandwich, à midi. Avec les cornichons. J'ai comparé. Tu gagnes. De peu, mais tu gagnes.
* Vos têtes se touchent, tournées dans des sens opposés. Elle chantonne sans s'en rendre compte. C'est de là-haut, sûrement, une très jolie photo. Il n'y a personne pour la prendre.
? Elle lève une main vers le plafond. Vous levez la vôtre.
> doigts | Mêler vos doigts aux siens. | Vous avez passé, à plat dos sur la scène du karaoké, les doigts mêlés à ceux de Luna, un album entier. Il n'y avait pas de musique.
- Tu as les mains froides.
V: J'ai le trac.
- TOI ? Devant une salle vide ? … Oh. C'est adorable. C'est mon trac. Je te le prête.
> demander | Elle dit quoi, celle que tu chantes ? | Luna chantonnait une chanson sur vous. Les paroles étaient indécentes, d'après elle. Il y était question de vos avant-bras.
- Rien ! Elle dit… Bon. Elle parle de tes avant-bras. Quand tu fais la vaisselle. Ne me regarde pas.
V: De mes avant-bras.
- Il y a DEUX COUPLETS.
=
- J'ai joué quarante-deux scènes de baiser, avec un angle, une lumière et un monsieur qui disait « coupez ». Je n'ai jamais su comment ça se terminait.
V: Personne ne dira « coupez ».
- C'est ça qui est vertigineux. … Dis-moi oui. J'aime bien l'entendre avant. Ça me fait comme une intro.
V: Oui.
[adulte] * Il n'y a pas d'angle, pas de lumière, et vos nez se cognent. Elle dit « on la refait ». Vous la refaites. À la quatrième prise, personne ne compte plus. Plus tard, le rideau rose de sa chambre se ferme, un peu de travers. On entend encore, derrière, une voix qui rit et qui cherche une rime à « avant-bras ». Puis on ne l'entend plus.
[sobre] * Elle vous embrasse sur la joue, à l'envers, et se trompe de joue. Elle dit « on la refait », puis elle éclate de rire et n'y arrive plus du tout. Vous restez là, à regarder le plafond comme un ciel, jusqu'à ce que Roxanne vienne allumer la salle et la rallume aussitôt en sens inverse.

# EPI12 Q18
* La bibliothèque, un soir de pluie. On entend l'eau courir dans les tuyaux. Scarlet a ouvert le registre des comptes sur le pupitre, à la troisième colonne, celle dont elle ne parle pas.
- Asseyez-vous. Je vous préviens, c'est un aveu comptable. C'est le pire des genres.
@ami
V: À gauche ce qui est dû, à droite ce qui est rendu. Et la troisième ?
- Ce qui a été donné. Je n'avais pas de colonne pour cela. Il m'a fallu trente-quatre ans pour constater qu'elle manquait.
[119=rose] - Première ligne : « Une boutonnière, un soir, pour une rose coupée trop court. » C'est vous. C'est indiscutable.
[119=compte] - Première ligne : « Une soirée sans registre. » C'est vous. J'ai dû l'inscrire après coup, naturellement. C'était là tout l'enjeu.
* La colonne est longue. Une chaise. Une pomme de terre. Quelqu'un qui tient la porte. Elle a une très belle écriture.
? Elle vous tend la plume. La ligne suivante est vide.
> ecrire | Écrire : « Des romans affreux. Prêtés sans condition. » | Dans le registre de Scarlet, troisième colonne, il y a votre écriture : « Des romans affreux. Prêtés sans condition. »
- « Affreux » est un peu fort.
V: Le vicomte meurt étouffé par une perle.
- C'est un symbole ! … C'est affreux. Laissez.
> fermer | Et si on ne tenait plus cette colonne-là ? | Scarlet a cessé de tenir la troisième colonne. Il y avait trop de lignes, et elle ratait le dîner.
- Ne plus la tenir ? Mais comment saura-t-on ?
V: On ne saura pas. On dînera.
- C'est d'un laisser-aller épouvantable. … Qu'y a-t-il, ce soir ?
=
- J'ai cru toute ma vie que l'on m'invitait pour ma conversation. Hier, je n'ai pas dit un mot de tout le repas. J'avais mal à la gorge. On m'a gardé une place quand même.
V: Et on vous a resservi de la soupe.
- Deux fois. Sans que je fasse le moindre trait d'esprit. J'en suis restée muette. Enfin. Je l'étais déjà.
@romance
V: Vous avez rempli la troisième colonne.
- Je l'ai remplie de vous. C'est devenu tout à fait illisible. On dirait le journal d'une héroïne de gare.
[119=main] - Et je n'ai toujours pas remis ces gants. Ils sont dans un tiroir. Ils boudent.
[119=banal] - Pour mémoire, mes symptômes s'aggravent. J'ai souri à un horaire de trains. Marcus m'a vue.
* La pluie redouble. Elle ferme le registre, s'approche de la fenêtre peinte et défait, d'une main distraite, la première épingle de son chignon. Une seule. Elle la pose devant vous, sur le pupitre.
? Il y en a huit autres. Elle a l'air de trouver que c'est une excellente soirée pour compter.
> epingle | Puis-je vous aider pour la deuxième ? | Le chignon de Scarlet tient par neuf épingles. Vous les avez comptées ensemble, en prenant votre temps.
- Vous pouvez. Doucement. C'est une architecture.
V: Et la troisième ?
- N'allez pas si vite. Ce serait bâclé.
> roman | Dans vos romans, il se passe quoi, maintenant ? | Vous avez demandé à Scarlet ce qui arrivait ensuite dans les mauvais romans. Elle vous a lu la page. Elle l'a lue très bien.
- Il pleut. On a renvoyé le cocher. Elle dit une phrase admirable, et il n'écoute pas.
V: Dites-moi la phrase.
- Je l'ai oubliée. Vous me regardiez.
=
- J'ai une exigence. Je veux qu'on me demande, à chaque fois. On a beaucoup disposé de moi, dans ma famille. C'était très élégant. Ce n'était jamais une question.
V: Voulez-vous que je reste, ce soir ?
- Oui. Voilà. Que c'est simple. Et vous, le voulez-vous ?
V: Oui.
[adulte] * Elle vous embrasse contre les « Mauvais romans », et trois volumes tombent, ouverts aux bonnes pages. Il reste quatre épingles. Elle vous en laisse deux et garde les autres pour l'escalier. Sa porte est en chêne, elle grince depuis un siècle. Ce soir, elle se ferme sans un mot, avec une complicité de vieux domestique.
[sobre] * La neuvième épingle posée, ses cheveux tombent, et elle rit d'elle-même, une main sur les yeux. Elle vous fait la lecture, la tête sur vos genoux, jusqu'à ce que la pluie cesse. Le vicomte s'étouffe à minuit. Vous y allez chacun de votre larme, sans la moindre tenue.

# EPI13 Q10
* Le laboratoire de robotique, rideaux tirés. Numéro 91 porte un nœud papillon en papier. Mei est assise par terre, au milieu d'un cercle de drones, et tient une bougie.
- C'est l'anniversaire de Numéro 91. J'ai choisi la date au hasard. Il est très ému. Enfin, il chauffe.
@ami
V: Il a quel âge ?
- Quatre ans. En heures de vol. Il a demandé un gâteau qu'il ne peut pas manger. Il dit que ça le fera se sentir « inclus ».
[129=appuyer] - Ta boîte marche toujours ? J'ai appuyé hier à trois heures. Tu as répondu à trois heures et une minute. Tu devrais dormir.
[129=elena] - Il y a quarante boîtes, maintenant. La carte ressemble à un ciel. On voit qui pense à qui. C'est assez indiscret.
* Elle vous fait une place dans le cercle, entre le drone de sol et une petite machine qui n'a pas encore de nom.
? La petite machine vous regarde. Elle n'a qu'un œil et une hélice trop grande.
> adopter | Bonjour. Moi, c'est Régul. | Le drone 122 s'appelle Bonjour. C'est le premier mot qu'il a entendu. C'est vous qui l'avez dit.
- Elle a enregistré « Bonjour » comme nom. C'est trop tard. C'est dans la mémoire morte.
V: Bonjour, Bonjour.
- Elle adore. Elle a tourné sur elle-même. Je n'ai pas programmé ça non plus.
> souffler | Aider Numéro 91 à souffler sa bougie. | Numéro 91 a soufflé sa bougie avec ses hélices. Il a aussi soufflé le gâteau, les plans et vos sourcils.
* Il se place, vise, met les gaz. La bougie s'éteint. Le gâteau traverse la pièce.
- Vœu exaucé. Il voulait voler en groupe.
V: Avec le gâteau ?
- Le gâteau fait partie du groupe.
=
- J'ai une nouvelle hypothèse. Avant, je croyais que je comprenais les machines parce que je n'étais pas douée avec les gens. En fait, c'est pareil. Il faut écouter le bruit qu'elles font quand ça ne va pas.
V: Et moi, quand ça ne va pas, je fais quel bruit ?
- Tu ranges des stylos. Je l'ai noté. Quand je t'entends ranger, j'apporte du thé.
@romance
V: Et moi, j'ai un nœud papillon ?
- Oui. Il est là. Je l'ai fait à ta taille. J'ai estimé ton tour de cou de mémoire. J'ai une très bonne mémoire de ton cou.
[129=entends] - Tu te rappelles, « à celle de toutes les machines » ? J'ai refait le test ce matin. Résultat stable.
[129=lumiere] - Ta boîte est restée allumée huit heures, cette nuit. Tu dormais dessus. J'ai laissé la mienne contre ma joue.
* Elle vous le noue. Elle est très près, très concentrée, le bout de la langue entre les dents. Ses doigts sentent le métal et la mandarine.
? Elle a fini. Elle ne recule pas. Elle vérifie le nœud une quatrième fois.
> verifier | Il est droit, là ? | Mei a vérifié votre nœud papillon sept fois. À la huitième, elle a reconnu que le nœud n'était pas le sujet.
- Oui. Il était droit à la première. C'est moi qui… je cherche des prétextes. Je ne suis pas très bonne en prétextes.
V: Tu peux juste rester là.
- Oh. C'est plus efficace.
> mandarine | Tu sens la mandarine. | Vous avez dit à Mei qu'elle sentait la mandarine. Elle a planté un mandarinier. Elle prend les données très au sérieux.
- C'est un problème ?
V: C'est le contraire d'un problème.
- Alors je note : mandarine, corrélation positive. Je vais en manger d'autres. Beaucoup d'autres.
=
- Je voudrais te demander quelque chose. J'ai préparé trois formulations. La première est technique, la deuxième est timide, la troisième est très directe.
V: La troisième.
[adulte] - J'aimerais que tu restes chez moi cette nuit. Et ne pas dormir tout de suite. … Voilà. J'ai chaud aux oreilles.
[sobre] - J'aimerais que tu restes. Ici. Contre moi. Jusqu'à demain. … Voilà. J'ai chaud aux oreilles.
V: Oui. Avec des mots : oui.
[adulte] * Elle vous embrasse, attentive, puis beaucoup moins attentive, puis plus du tout. Elle demande aux drones de fermer les yeux. Ils n'en ont qu'un ; ils le ferment. Dans le couloir, elle vous tient par le nœud papillon. Numéro 91 reste dehors avec le gâteau et accroche à la poignée une pancarte qu'il a, de toute évidence, préparée depuis longtemps : « EN COURS ».
[sobre] * Elle vous embrasse sur le nœud papillon, ce qui n'est pas du tout l'endroit prévu, et décide que c'est un bon début. Vous vous endormez sous les plans, dans le cercle. Au matin, dix drones se sont posés sur vous, ailes repliées. Personne ne bouge. On ne réveille pas des gens qui dorment si bien.

# EPI14 Q24
* L'ancienne citerne, à l'aube. L'eau est à deux degrés. Freya flotte sur le dos, au milieu, les yeux fermés. Elle a l'air de quelqu'un qui prend un bain de soleil.
- Elle est bonne.
V: Elle est à DEUX degrés.
@ami
- Oui. Elle est tiède. L'hiver s'en va.
[139=bol] - Ton bol est sur l'étagère. J'ai mis ton nom dessous. On ne le voit pas. Il est là.
[139=poste] - Le poste de veille n'a rien signalé cette nuit. Je le sais. J'ai dormi pendant ton quart. En entier.
* Elle nage jusqu'au bord et pose sur la margelle un galet noir, plat, traversé d'un trait blanc.
? Chez elle, dit-elle, on en donne un quand la glace a tenu. Et un quand elle est partie.
> garder | Celui-là, c'est lequel des deux ? | Freya vous a donné le galet de la débâcle. Il est noir, avec un trait blanc. Il tient dans une poche, et il pèse un hiver.
- Le second. J'ai porté le premier dix-sept ans. Il est au fond de la citerne, maintenant.
V: Tu l'as jeté ?
- Je l'ai posé. On ne jette pas un hiver. On le pose.
> eau | Enlever ses chaussures. Mettre un pied dans l'eau. | Vous avez mis un pied dans une eau à deux degrés, par amitié. Freya a ri. On l'a entendue jusqu'aux cuisines.
* Vous criez. C'est un très beau cri, aigu, sincère. Freya en rit jusqu'à boire la tasse.
- Ha ! Encore. L'autre pied. Pour l'équilibre.
V: Je te déteste.
- C'est la règle. On déteste la première fois. La deuxième, on apporte le café.
=
- Un garçon a appelé, hier. Celui de la mer. Il a sept ans, il a un chien. Il voulait savoir si j'étais une dame ou un phare.
V: Tu as répondu quoi ?
- J'ai dit : « Les deux. » Il a dit : « D'accord. » C'est un garçon très sensé.
@romance
- Viens.
V: Jamais de la vie.
[139=recu] - Reçu. À vous. … Tu vois, je sais aussi être drôle. Ça prend du temps.
[139=glace] - Je ferai la moitié du chemin. Je me suis entraînée. Trente secondes, maintenant, au lieu de quatre minutes.
* Elle vient au bord, pose ses avant-bras croisés sur la pierre, et vous regarde d'en bas. Ses cheveux fument dans l'air froid. Elle a des gouttes sur les cils, et une façon de ne rien dire qui prend toute la place.
? Elle a une serviette à portée de main. C'est la vôtre. Elle l'avait prévue.
> serviette | Tenir la serviette ouverte. | Vous avez attendu Freya au bord de l'eau avec une serviette. Elle l'a refermée sur vous deux. Tout le monde a fini trempé.
- Tourne la tête. … Non. Tu peux regarder. Je suis en maillot, je ne suis pas un secret.
* Elle entre dans la serviette et la referme sur vous deux. Elle est glacée. Dix secondes après, c'est vous qui avez froid.
> pied | Un orteil. Un seul. Pour toi. | Vous avez mis un orteil dans une eau à deux degrés, par amour. Freya a jugé la preuve suffisante.
- C'est très courageux.
V: Je ne le sens plus.
- C'est normal. C'est le pied qui aime le mieux.
=
- J'ai une chaleur, à l'intérieur. Je croyais que c'était pour tenir, seule, quand il fait froid. Je crois maintenant que c'était pour en donner.
V: Tu m'en donnes ?
- Si tu veux. Tout ce que tu veux. Et rien, si tu ne veux pas. Je demande une fois, je n'insiste jamais.
V: Je veux.
[adulte] * Elle vous embrasse, et c'est l'inverse de l'eau. Chez elle, le poêle ronfle. Elle étend la couverture trop grande, celle de l'erreur de compte, et il se trouve que le compte est bon. Elle vous regarde longtemps, avec cette gravité qu'elle garde pour les choses qui durent. Dehors, la glace craque et s'en va. Elle ferme les volets sur le fjord.
[sobre] * Elle vous frotte les mains entre les siennes jusqu'à ce que vous sentiez de nouveau vos doigts, puis elle continue, parce que rien ne presse. Chez elle, le poêle ronfle. La couverture trop grande fait exactement la bonne taille. Elle raconte le phare, le garçon et le chien, et vous vous endormez avant le chien.

# EPI15 Q01
* Le quai, onze heures. Le camion de Carmen est là. Il est là depuis quatre jours. Il y a une plante sur le tableau de bord, et un chat sous le châssis.
- N'y touche pas ! C'est une expérience ! Je mesure combien de temps il faut pour que quelque chose pousse sur un véhicule !
@ami
V: Quatre jours sans bouger. Tu es malade ?
- C'est ce que Bianca a demandé ! Elle m'a pris la température ! AVEC LE DOS DE LA MAIN ! C'était très tendre, ne lui dis surtout pas que je te l'ai dit.
[149=mercredi] - Et c'est mercredi ! Tu réalises ? Un mercredi où je suis déjà là ! Tu peux faire le dîner à l'heure que tu veux !
[149=gronder] - Tu n'as plus rien à me reprocher. C'est angoissant. Gronde-moi pour quelque chose. Allez. La plante, elle est mal arrosée.
* Mateo passe avec une caisse. Il embrasse sa sœur sur le crâne, comme on tamponne un passeport, et repart.
? Elle déplie une carte sur le capot. C'est la première fois qu'il n'y a pas de route dessus.
> plan | C'est le plan de quoi ? | Carmen a dessiné la carte du dépôt, avec tous les gens à la place des villes. Vous êtes un carrefour.
- D'ici ! J'ai mis les gens ! Regarde. Bruno, relief important. Victoria, péage. Toi, tu es le grand carrefour, là. On passe toujours par toi.
V: Et toi, tu es où ?
- … J'ai oublié de me mettre. Attends. Là. Je suis LÀ.
> chat | Et le chat, il s'appelle comment ? | Le chat du camion s'appelle Parking. Il n'a jamais roulé. Carmen le respecte énormément.
- Parking ! Il dort dessous depuis lundi ! Si je démarre, je le réveille. Donc je ne démarre pas. C'est lui, le patron.
V: Tu restes pour un chat ?
- Je reste à cause d'un chat. C'est complètement différent. Ça laisse de la dignité.
=
- Je repars vendredi. Las Peñas a besoin de pneus. Et je ne me sauve pas, tu entends ? J'y vais. C'est la première fois que je sens la différence.
V: C'est quoi, la différence ?
- Quand on se sauve, on ne regarde pas dans le rétro. J'ai fait régler le rétro.
@romance
V: Tu comptes rester garée ?
- Je teste ! Il paraît qu'il y a des gens qui se réveillent deux fois de suite au même endroit ! J'en suis à quatre ! C'est FOU, il y a une fissure au plafond, je la connais maintenant !
[149=arret] - Tu m'as dit « à l'arrêt ». Je l'ai fait graver sur le porte-clés. Regarde. C'est en espagnol, c'est plus chaud.
[149=fil] - Le fil tient toujours. Tu t'es encore pris les pieds dedans, ce matin. J'ai ri dans l'oreiller.
* Elle est assise sur le capot, jambes ballantes, les bottes défaites. Elle vous attrape par la manche, d'un doigt, pour vous garer juste devant elle. « Là. Frein à main. »
? Le stationnement est parfait. Elle regarde votre bouche avec l'air de lire une carte.
> itineraire | Vous cherchez votre route, madame ? | Vous avez demandé son itinéraire à Carmen. Elle a proposé de faire un détour. Le détour a duré l'après-midi.
- Tout à fait ! Je cherche le chemin le plus LONG. On m'a dit qu'il fallait passer par ici.
V: Par ici ?
- Et par là. Et je crois qu'on va se perdre. Quel dommage.
> frein | Et le frein à main, il tient ? | Le frein à main de Carmen tient très bien. Elle l'a serré elle-même. C'est vous qui avez glissé.
- Il tient, il tient ! C'est moi qui glisse !
V: Tu veux que je te retienne ?
- Je veux que tu me retiennes jusqu'à VENDREDI !
=
- J'ai eu des gens, dans des villes. Je leur disais des choses superbes, et le matin j'avais déjà fait le plein. Je ne veux pas te dire des choses superbes. Je veux que tu me voies chercher mes chaussettes.
V: Je veux voir ça.
- Alors on monte ? Je te le demande sérieusement. Si tu préfères un café, je fais un café. Il sera bon. Je ne serai pas vexée. Je serai un PEU vexée.
V: On monte. Le café, demain matin.
[adulte] * Elle vous embrasse comme on prend un virage qu'on connaît par cœur : vite, bien, en souriant. « Demain MATIN », répète-t-elle dans l'escalier, trois fois, à trois étages différents. Les clés font « cling » sur leur clou. Les bottes font deux bruits sur le plancher. Le reste ne regarde que le chat, et le chat dort sous le camion.
[sobre] * Elle vous embrasse le front, le nez, et rate la suite parce que Mateo repasse avec une caisse. « Je n'ai RIEN vu ! » crie-t-il, ravi. Elle lui jette une botte. Le soir, elle cherche ses chaussettes pendant dix minutes, à voix haute, avec commentaire. Vous l'aidez. Vous en portez une.

# EPI16 Q12
* Le bureau de la recherche. Sur le tableau noir, au lieu d'une courbe, il y a une grenouille de deux mètres. Iris est debout sur une chaise et lui ajoute des sourcils.
- C'est pour le cours de onze heures. L'élève de sept ans pose de meilleures questions que mes anciens collègues. Il a demandé si les virus s'ennuient.
@ami
V: Et ils s'ennuient ?
- J'ai répondu que je ne savais pas. Devant trente personnes. Et j'ai trouvé cela extraordinairement agréable.
[159=donner] - Les cinq clés de l'armoire sont toujours chez cinq personnes différentes. Je dors sur mes deux oreilles. C'est nouveau, d'en avoir deux.
[159=pain] - J'ai mis du pain dans mon tiroir. À cause de vous. Le tiroir « réactifs » est désormais très convivial.
* Elle descend de sa chaise. Elle a une tache de craie sur le nez, et une boîte sous le bras. Celle qui portait l'étiquette : « Et après. »
? La boîte est vide. Elle vous la montre comme on montre un résultat.
> remplir | On met quoi dedans ? | La boîte « Et après » d'Iris contient un ticket de cantine, une grenouille en papier et deux noyaux. C'est un protocole ouvert.
- Je l'ignore. J'ai pensé que vous auriez une suggestion.
V: Un ticket de cantine. Celui de mardi.
- Celui où Nyx a mis du sel dans mon thé ? … Oui. C'est une pièce tout à fait représentative.
> etiquette | Changer l'étiquette. | L'étiquette « Et après » dit maintenant « Pendant ». Iris l'a recopiée elle-même. Elle a trouvé la correction pertinente.
- Qu'écririez-vous ?
V: « Pendant ».
- « Pendant. » … C'est une rectification mineure, et elle change tout. Je vous mets en premier auteur.
=
- J'ai une demande. J'ai promis d'aller à la piscine, dimanche, avec Rebecca et sa limace. Je ne sais pas nager. Je ne l'ai écrit dans aucun dossier.
V: Vous voulez que je vienne ?
- S'il vous plaît. J'aimerais avoir peur d'une chose ordinaire, en bonne compagnie.
@romance
V: Vous avez de la craie sur le nez.
- Je sais. Je l'ai laissée. J'espérais que quelqu'un le remarquerait. C'est une expérience un peu honteuse.
[159=etiquette] - La boîte à votre nom est toujours sur mon bureau. Je ne l'étudie pas. Je la regarde, simplement.
[159=tete] - J'ai retrouvé la date du ficus. Un neuf mars. Il a fait trois feuilles depuis. Je ne crois pas aux coïncidences, mais je les note.
* Elle ferme la porte du bureau, ce qu'elle ne fait jamais, et s'y adosse. Ses lunettes ont glissé. Elle vous regarde par-dessus, et ce regard-là n'est pas homologué.
? Elle tient encore la craie, comme un petit bouclier.
> craie | Enlever la craie, du bout du doigt. Avec votre accord. | Vous avez retiré la craie du nez d'Iris. Elle a demandé une seconde mesure, par rigueur.
- Vous l'avez. … La main était très légère. Il faudrait reproduire.
V: Combien de fois ?
- Onze. C'est mon nombre habituel.
> lunettes | Vous me voyez mieux, sans ? | Sans lunettes, Iris voit net à vingt centimètres. Vous vous êtes mis à vingt centimètres.
- À vingt centimètres, oui. Au-delà, vous êtes une très belle tache.
V: Et là ?
- Là, je vous vois. Je vous vois… extrêmement bien.
=
- Je relis notre protocole. Consentement éclairé, renouvelable. Il me semble qu'il est temps de le renouveler. À voix haute. Je trouve que c'est la plus belle partie.
V: Je renouvelle.
- Moi également. Pour ce soir, et sous réserve de ce soir. J'aimerais que vous m'embrassiez, et que nous ne notions rien.
V: Rien du tout ?
[adulte] * « Rien du tout », dit-elle, et elle vous embrasse la première, avec la hardiesse des gens prudents. La craie roule sous un meuble. Bien plus tard, dans la chambre où plus rien n'est étiqueté, elle dit votre nom, une fois, sans le classer. Le lit a, pour la première fois, les plis d'un lit où l'on vit. La lampe reste allumée un moment. Puis non.
[sobre] * « Rien du tout », dit-elle. Vos fronts se touchent. Elle ferme les yeux et ne calcule pas la durée. À onze heures, trente élèves trouvent leur professeure un peu décoiffée devant une grenouille à sourcils. « La question du jour, annonce-t-elle, est : à quoi reconnaît-on qu'on va bien ? » Elle vous regarde. Elle a déjà la réponse.

# EPI17 Q04
* Le stand de tir, transformé en piste. Des balises de couleur, une ligne blanche tracée à la craie. Bianca marche dessus, un pied devant l'autre, une valise à chaque main.
- Exercice de roulage ! On oublie toujours le roulage. Tout le monde rêve du décollage. Moi, je m'entraîne à rentrer au hangar.
@ami
V: Et les valises ?
- Vides. C'est pour le lest. Non. Je mens. Je les ramène à Amara. Je n'en ai plus besoin de deux. Je n'en ai plus besoin d'une.
[169=ailier] - Position ? Trois heures. Je n'ai même pas regardé. Je savais que tu y étais.
[169=appel] - On a appelé mon vol, cette nuit. En rêve. J'ai regardé le panneau. J'ai dit : « Je prends le suivant. » Et je me suis rendormie.
* Elle s'arrête au bout de la ligne blanche. Elle pose les deux valises bien parallèles, et en sort, tout de même, une petite chose.
? Un insigne d'aile, cousu main. Un seul côté. L'autre est déjà sur son blouson.
> coudre | C'est pour quelle épaule ? | Vous portez l'aile droite de l'insigne de Bianca. Elle porte la gauche. Il faut être deux pour que ça vole.
- La droite. Moi, j'ai la gauche. Seul, ça ne vole pas, un insigne. J'ai vérifié, c'est de l'aérodynamique.
V: Alors on vole à deux.
- On ROULE à deux. C'est plus rare. Voler, c'est facile.
> valise | Et si on mettait des choses dedans, avant de la rendre ? | Les valises de Bianca sont revenues à Amara remplies de rideaux. Pour les gens qui viennent d'arriver.
- Dedans ? Quoi, dedans ?
V: Des rideaux. Pour ceux qui arrivent.
- … Une valise pour rester. Tu viens de casser un truc dans ma tête. Un truc qui avait besoin d'être cassé.
=
- Le gamin qui avait peur du vide m'a demandé comment on fait pour ne plus avoir peur. Je lui ai dit qu'on ne fait pas. On prévient la tour, et la tour répond.
V: Il a dit quoi ?
- Il a dit : « C'est qui, ma tour ? » J'ai dit : « Choisis bien. » J'ai pensé à toi. C'est tout. Fin de transmission.
@romance
V: On peut embarquer ?
- Présentez votre titre de transport. … C'est quoi, ça ? Un biscuit ? C'est validé. Montez.
[169=cap] - Cap toujours confirmé, au fait. Je redemande tous les matins. Tu réponds en dormant. C'est la meilleure tour du monde.
[169=collision] - Collision toujours en cours. Dégâts constatés : j'ai un coussin préféré. J'en ai UN. C'est ta faute.
* Elle lâche les valises, vous prend par les deux mains et recule le long de la ligne blanche sans regarder où elle va. Elle vous regarde, vous. Sa combinaison est ouverte au col, et elle a mis du parfum. Trois gouttes.
? « Personnel de bord à passager : nous traversons une zone de turbulences. » Elle rougit déjà.
> ceinture | J'attache ma ceinture ? | Bianca a exigé une ceinture. Elle l'a bouclée elle-même. C'étaient ses bras.
- Inutile. J'ai mieux. … Voilà. Bras croisés dans le dos. C'est le modèle de sécurité le plus récent.
V: Il est très serré.
- C'est réglementaire. C'est moi qui ai écrit le règlement. Ce matin.
> turbulences | C'est moi, les turbulences ? | Vous êtes officiellement un phénomène météorologique dans le carnet de vol de Bianca. Intensité : forte.
- Affirmatif. Intensité forte. Visibilité nulle dès que tu souris.
V: Tu as des instruments pour ça.
- Ils sont TOUS dans le rouge.
=
- Freins ?
V: Aucun. Et toi ?
- Un seul. J'aime tellement ça que j'ai peur d'aller trop vite. Alors on fait le tour de piste. On y va au ralenti. Et si tu veux que je me gare, tu dis « hangar ».
V: Et si je veux que tu continues ?
[adulte] * « Tu dis "Bianca". » Vous dites « Bianca ». Elle vous embrasse au bout de la ligne blanche, et la ligne blanche continue dans le couloir, dans l'escalier, jusqu'à une cabine au lit déplié. Elle éteint les consignes une par une, sans quitter vos yeux. « Mesdames et messieurs », commence-t-elle. Vous l'embrassez au milieu de l'annonce. Le reste du vol se déroule sans commentaire.
[sobre] * « Tu dis "Bianca". » Vous dites « Bianca ». Elle vous fait tourner, une fois, deux fois, au ralenti, sur la musique d'une radio qui n'est pas allumée. À la fin du tour de piste, elle se gare contre vous, moteur coupé, la joue sur votre épaule. Il n'y a pas de meilleur hangar. Elle le note dans le registre, à la case « arrivée ».

# EPI18 Q33
* Le jardin, à la rosée. Yuki est agenouillée devant la charnière de la petite porte et l'huile avec une plume. Elle ne se retourne pas. Elle a posé une deuxième plume à côté d'elle.
- Vous êtes en avance. Moi aussi. Le jardin n'a pas eu le temps de se coiffer.
@ami
V: Vous m'attendiez ?
- J'espérais. C'est moins confortable, et c'est mieux.
[179=demander] - Vous avez frappé, cette nuit. Trois coups, pas trop réguliers. J'ai répondu, et chacun s'est rendormi de son côté. C'était une excellente conversation.
[179=cuillere] - La cuillère était de travers, ce matin. J'ai compris : « Reste un peu. » Alors je suis restée. J'ai fait trois fois le tour du jardin.
* Vous huilez la charnière à deux. La porte ne grince plus. Elle l'ouvre, la referme, l'ouvre encore, avec le plaisir discret d'une collectionneuse.
? Elle sort un petit paquet de sa manche. Un bol réparé à l'or. Il était bleu. C'était le vôtre.
> reparer | Je croyais l'avoir jeté. | Yuki a réparé à l'or le bol que vous aviez jeté. On ne voit que ça. Le thé y est meilleur.
- Vous l'aviez jeté. J'ai fouillé les poubelles. Ne le dites à personne, j'ai une réputation.
V: Il était en combien de morceaux ?
- Onze. Il a été très patient avec moi.
> servir | Y verser le thé. Pour elle. | Vous avez servi le thé à Yuki dans votre bol réparé. Elle a bu en dernier, pour une fois, et elle a repris du thé.
- C'est à moi de servir.
V: Pas aujourd'hui.
- … C'est étrange, de recevoir. Il faut trouver quoi faire de ses mains. Voilà. On les met autour.
=
- J'ai cherché longtemps ce que je ferais quand il n'y aurait plus rien à garder. Je croyais que la réponse serait triste.
V: Et la réponse ?
- Des charnières. Des bols. Des gens qui frappent. Il y a, en réalité, beaucoup trop de travail.
@romance
V: Tu as dormi ?
- Vous m'avez dit « tu ». C'est la troisième fois. Je les compte. Je n'ose pas encore. Laissez-moi tourner autour.
[179=trembler] - Mes mains tremblent toujours, quand vous arrivez. J'ai cessé de les cacher. Regardez. C'est presque joli.
[179=bruit] - Mon cœur continue de faire ce bruit. La voisine a demandé si je bricolais.
* Elle a laissé ses cheveux dénoués sur le kimono de travail. La rosée s'y est posée. Quand vous vous agenouillez près d'elle, votre genou touche le sien, et aucun des deux ne s'excuse.
? Elle trempe la plume dans l'huile, et trace, très doucement, une ligne sur le dos de votre main.
> ligne | Qu'est-ce que tu écris ? | Yuki a écrit un mot sur votre main, avec une plume et un peu d'huile. Elle a refusé de le traduire. Vous avez trouvé tout seul.
- Un mot. Je ne vous le traduirai pas. On le comprend très bien en le recevant.
V: Encore. Pour être sûr.
- … Vous apprenez avec application.
> autre | Tendre l'autre main. | Vous avez tendu l'autre main à Yuki. Elle a posé la plume, et s'est servie de ses lèvres.
- Celle-ci aussi ?
V: Ce serait injuste, autrement.
* Elle regarde la plume. Elle la repose. Elle se penche, et le mot, cette fois, est écrit par un baiser.
=
[adulte] - On m'a enseigné que le désir est une impatience. Je crois que l'on m'a mal renseignée. Je pourrais vous regarder encore une heure, en avoir envie tout du long, et n'être pressée de rien.
[sobre] - On m'a enseigné que le cœur est une impatience. Je crois que l'on m'a mal renseignée. Je pourrais vous regarder encore une heure, et n'être pressée de rien.
V: Je peux te demander si tu veux rentrer ?
- Vous pouvez. Je répondrai lentement. … Oui.
- Tu vois. Je l'ai dit. « Tu. » Il attendait derrière la porte.
[adulte] * Elle se relève et vous donne la main. Les pieds nus laissent deux lignes dans la rosée, qui se touchent de plus en plus souvent. La porte tourne sans un bruit, sur ses gonds de quatre cents ans. Elle pose la plume sur le support vide, celui du sabre, et vous embrasse dans la lumière du papier. Puis l'ombre de sa main trouve la lampe.
[sobre] * Elle se relève et vous donne la main. Les pieds nus laissent deux lignes dans la rosée, qui se touchent de plus en plus souvent. Sur le seuil, elle vous embrasse la paume, là où était le mot, et referme vos doigts dessus. « Gardez-le, dit-elle. Je repasserai le lire. » Puis elle part la première. Elle se retourne deux fois.

# EPI19 Q30
* Le nightclub, à midi. Lumière de service, chaises retournées. Roxanne est à plat ventre sur la piste, la joue contre le sol, un tournevis entre les dents.
- Bouge pas. … Marche. … Arrête. Voilà. T'es en si bémol. T'as changé d'chaussures.
@ami
V: Tu m'entends par terre ?
- J't'entends MIEUX par terre. L'oreille, elle fait c'qu'elle veut. Le plancher, il ment jamais.
[189=casque] - J'ai ton casque. J'l'ai réparé. L'oreille droite, elle grésillait. C'est la TIENNE, l'oreille droite, prends-en soin.
[189=ensemble] - Luna a signé la moitié d'l'album. Y'a des gens qu'ont acheté l'disque pour l'regarder.
* Elle s'assoit, tape trois fois du poing. Le sol s'allume : rouge, bleu, rouge. Elle recommence, une main sur vos côtes pour vous faire battre la mesure.
? « J'monte une école, dit-elle. Pour ceux qui entendent plus. Ou pas bien. Ou qui croient qu'c'est foutu. »
> eleve | Inscris-moi. | Vous avez ouvert le registre de l'école de Roxanne : numéro un. Première leçon : se taire et poser les mains sur l'enceinte.
- T'entends très bien, toi !
V: Je croyais. Avant toi, je n'écoutais que d'un côté.
- … Ouais. OK. J't'inscris. Cours à midi. T'arrives en retard, tu portes l'ampli.
> nom | Elle s'appelle comment, ton école ? | L'école de Roxanne s'appelle « Plus fort ». Il y a onze élèves et un seul règlement : personne ne s'excuse de faire répéter.
- « Plus fort. » Parce que c'est c'qu'on dit tout l'temps. Et qu'on a honte. J'veux qu'ce soit écrit en GROS, au-dessus d'la porte.
V: Plus gros.
- PLUS GROS ! Exactement ! T'as compris l'programme !
=
- J'ai cru qu'j'étais finie, tu sais. La moitié du son, c'est la moitié d'moi. En fait, l'autre moitié, elle était chez les gens. Fallait juste aller d'mander.
V: Et maintenant ?
- Maintenant j'suis en STÉRÉO, t'entends ? J'suis en stéréo avec toute la gare.
@romance
V: Tu m'attendais au plancher ?
- J'te sentais v'nir depuis l'escalier. Y'a trois cents personnes, ici. Y'a qu'toi qui m'fais ça dans les côtes.
[189=encore] - Tu m'fais plus répéter, tu sais. Alors j'répète toute seule. J't'aime. J't'aime. … T'as rien d'mandé, j'sais.
[189=gauche] - T'es à gauche ? T'es toujours à gauche. J'ai plus b'soin d'tourner la tête. C'est dingue, le luxe.
* Elle monte le caisson, tout doucement. On n'entend presque rien. Mais le sol se met à vibrer, bas, lent, comme un gros chat. Elle vous attire au milieu de la piste par les deux revers.
? « Danse avec moi. J'danse comme un frigo. J'te préviens. »
> danser | Je danse comme le frigo d'à côté. | Vous avez dansé avec Roxanne à midi, sur une musique que personne d'autre n'entendait. Deux frigos. En ré.
- J'le savais. J'l'ai SU au premier rendez-vous. Quelqu'un qui danse comme un meuble, j'me suis dit : c'est pour toi, ça, Roxanne.
V: On va marcher sur nos pieds.
- J'ai des coquées. Vas-y.
> paume | Poser votre main dans son dos. Taper le tempo. | Vous avez donné le tempo à Roxanne, du bout des doigts, entre les omoplates. Elle a dit que c'était la meilleure ligne de basse de sa vie.
* Un, deux, trois, quatre. Vous tapez du bout des doigts. Elle ferme les yeux. Tout son corps suit, un peu en retard, puis pile.
V: Trop vite ?
- Touche à rien. Garde l'tempo. Ouais. Juste là. J'pourrais écrire un album là-d'sus.
=
- Y'a un truc qu'j'aime trop avec toi. C'est qu'j'ai pas b'soin d'entendre. J'te sens parler, quand t'es contre moi. J'sens quand tu ris avant qu'tu ries.
V: Je dis quoi, là ?
- … Là, tu dis oui. J'crois. J'veux l'entendre quand même. À gauche.
V: Oui.
[adulte] * Elle vous embrasse en plein sur le temps fort. Le caisson bat sous vos pieds, et personne ne va le couper. Elle vous emmène par la petite porte, celle des artistes, en marchant à reculons, une main sur votre sternum pour ne pas perdre la mesure. Chez elle, elle branche le lit. « C'est pas une métaphore », dit-elle. Le panneau rouge s'allume : ENREGISTREMENT EN COURS. La porte est capitonnée.
[sobre] * Elle vous embrasse l'oreille gauche, avec un bruit énorme, exprès, et se tord de rire. Le caisson bat sous vos pieds jusqu'à l'ouverture. Quand les premiers clients arrivent, vous dansez encore, comme deux frigos, sans musique. Personne ne pose de question. Mia retire ses chaussures et vous rejoint.

# EPI20 Q18
* La bibliothèque, un matin quelconque. Aurora est assise dans une flaque de lumière, un livre ouvert à l'envers sur les genoux. Elle ne lit pas. Elle regarde la poussière.
- Elle ne va nulle part. J'ai suivi un grain pendant neuf minutes. C'était un très bon grain.
@ami
V: Tu as fini de choisir, pour aujourd'hui ?
- Presque. Il me reste une question. Je l'ai gardée pour vous. Je voulais que ce soit vous qui n'ayez pas la réponse.
[199=main] - J'ai encore le galet. Il est froid la plupart du temps. Je le réchauffe moi-même, maintenant. J'ai appris où est la chaleur.
[199=attendre] - Vous m'aviez dit que rien n'obligeait à savoir. J'ai fait graver la phrase. Mentalement. C'est moins cher.
? « Est-ce que je suis en train de devenir quelqu'un, demande-t-elle, ou est-ce que j'ai déjà fini, et que c'est cela ? »
> cela | Je crois que c'est cela. | Aurora vous a demandé si elle avait fini de devenir quelqu'un. Vous avez dit : « Je crois que c'est cela. » Elle a trouvé que c'était spacieux.
- Cela. Un livre à l'envers, de la poussière, et vous.
V: C'est décevant ?
- C'est spacieux. Je m'attendais à une porte. C'est une pièce.
> personne | Personne n'a fini. Même Victoria. | Vous avez révélé à Aurora que personne n'avait fini de devenir quelqu'un. Elle est allée le dire à Victoria, avec ménagement.
- Personne ? Vous le saviez tous ? Et vous ne me l'aviez pas dit ?
V: On pensait que ça se voyait.
- Je vais prévenir Victoria. Doucement. Elle a une réunion.
=
- J'ai pris un abonnement, ici. Scarlet m'a demandé mon métier. J'ai répondu : « En cours. » Elle a écrit : « Lectrice. » C'est le premier titre que l'on me donne et que je n'ai pas envie de vérifier.
V: Il te va bien.
- Il gratte un peu. Comme un vrai vêtement. Asseyez-vous. Il y a un autre grain, là, qui a beaucoup de potentiel.
@romance
V: Je peux m'asseoir dans ta lumière ?
- Il y a exactement la place. J'avais mesuré, ce matin, avant de savoir pourquoi je mesurais.
[199=main] - Donne-moi ta main. Je ne prends pas la température. Je prends la main.
[199=attendre] - Le sablier est toujours couché. Je l'ai épousseté. Il a l'air heureux. Je sais que c'est du verre.
* Le livre glisse. Elle appuie son épaule contre la vôtre, et tous ses joints passent à l'or, puis à un rose qu'aucune documentation ne mentionne. Elle s'en aperçoit. Elle ne corrige pas.
? « J'ai une liste de sensations sans nom, dit-elle. Celle-ci est la numéro quarante. Veux-tu m'aider à la nommer ? »
> decrire | Décris-la-moi. | La sensation numéro quarante d'Aurora s'appelle « quand tu tournes la page ». Il n'existe pas de terme plus court.
- Elle commence quand tu respires. Elle monte quand tu tournes la page. Elle fait un peu mal, et je ne voudrais surtout pas qu'on la répare.
V: On l'appelle comme ça ?
- « Quand tu tournes la page. » Oui. C'est long. J'ai le temps.
> pareil | Je crois que j'ai la même. | Vous avez la même sensation qu'Aurora, la numéro quarante. Elle a été rassurée : elle craignait un défaut de fabrication.
- La même ? Au même endroit ?
V: Là. Un peu à gauche.
- Alors ce n'est pas un défaut de fabrication. Ou nous avons le même fabricant. C'est une idée très vaste.
=
- J'ai une préférence. Elle est nouvelle. J'aimerais que tu m'embrasses, et ensuite j'aimerais décider de la suite au fur et à mesure. À deux. Est-ce que cela te convient ?
V: Ça me convient. Et si tu changes d'avis ?
- Je le dirai. J'adore changer d'avis. C'est ce que je fais de mieux. Et toi, tu le diras aussi.
V: Promis.
[adulte] * Une étincelle, minuscule. Elle rit. Elle recommence. Elle ne change pas d'avis. Vous remontez vers la chambre blanche, où il y a maintenant beaucoup plus de dix choses, et elle s'arrête sur le seuil pour vous redemander, parce qu'elle aime la question. Vous dites oui. Elle aussi. Le rideau de laine gratte en se fermant. Tout ce qui brille encore, derrière, c'est elle.
[sobre] * Vous l'embrassez sur le front. Une étincelle, minuscule. Elle déclare que c'est la numéro quarante et un, et qu'elle a déjà un nom : « encore ». Le soleil de la verrière se déplace. Vous vous déplacez avec lui, à petits pas de chaise, toute la matinée, sans jamais quitter la lumière.
`;
