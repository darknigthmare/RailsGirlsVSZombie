// Jillian — la vérité sur un dossier ne dit pas qui l'on est.
export default {
  love: ['G04', 'G13', 'G10'], like: ['G01', 'G16', 'G02', 'G22'],
  thanks: { love: "Vous m'avez observée. Bien. C'est rare qu'on le fasse pour me faire plaisir.", like: "Pratique. Discret. Merci.", meh: "Je le garderai. Personne ne saura où. Moi non plus, peut-être." },
  haunts: ['Q04', 'Q18', 'Q32', 'Q12', 'Q35', 'Q14'],
  home: { style: 'minimaliste', text: "Un lit, une chaise, une fenêtre peinte en trompe-l'œil par quelqu'un d'autre. Son nom est sur la porte. Elle ne l'a jamais retiré.", wall: '#4a4c54', floor: '#2f3036', accent: '#c93a46' },
  decor: [["Une deuxième chaise", 250, "Elle n'a pas dit pour qui. Elle l'a tournée vers la première."], ["Cible en liège", 500, "Trois fléchettes, un seul trou."], ["Plante increvable", 300, "Elle disparaît parfois et revient mieux arrosée."], ["Rideau gris perle", 600, "Devant la fausse fenêtre. Elle l'ouvre le matin."], ["Cadre vide", 400, "Il l'est resté longtemps. Il attendait une photo où elle ne serait pas floue."]],
  events: `
# EVT051 Q18
* Vous êtes en train de lire un rapport dans la bibliothèque vide. Au bout de vingt minutes, quelqu'un tourne une page derrière vous.
V: Vous êtes là depuis longtemps ?
- Le chapitre deux.
* Une femme en noir, col montant, un étui long contre la chaise. Vous auriez juré que cette chaise était vide.
- Jillian. C'est le nom du mois. Il me plaît assez, je le garde un peu.
V: On m'avait annoncé une agente de Ghost Network. On ne m'avait pas dit quand.
- Mardi.
V: Nous sommes jeudi.
- J'ai regardé d'abord.
? Elle pose devant vous une clé. C'est celle de votre pupitre.
> cacher | Vous auriez pu la garder. | Vous avez fait remarquer à Jillian qu'elle aurait pu garder votre clé.
- Oui. C'est ce que je vous dis, en vous la rendant.
> changer | Qu'est-ce que je devrais changer ? | Vous avez demandé conseil à Jillian sur vos serrures. Le tiroir du bas ne grince plus.
- Le tiroir du bas. La troisième latte. Et cessez de vous parler à vous-même en lisant, on apprend tout.
=
- Je cherche quelqu'un. Celui qui a signé l'ordre d'effacer mon dossier. Je partirai quand j'aurai le nom.
V: Et en attendant, vous logez où ?
- Nulle part. J'ai l'habitude.
* Dans le couloir des résidences, il y a une porte avec une plaque neuve. Martha l'a fait poser ce matin : JILLIAN. Elle la lit deux fois. Elle passe le doigt sur le J. Elle ne dit rien, et elle entre.

# EVT052 Q04
* Dernière lampe du stand. Une seule cible, une seule balle posée debout sur le comptoir.
- Un.
* Le coup part. Un trou, au centre. Elle ne regarde pas le résultat. Elle démonte déjà le fusil.
V: Vous n'en tirez qu'une ?
- Une suffit, ou il fallait mieux regarder.
V: On m'a dit que vous comptez parfois jusqu'à deux.
- Jamais jusqu'à trois. À trois, on n'est plus en train de viser. On est en train d'insister.
? Elle vous laisse le banc, le fusil remonté, une balle.
> attendre | Prendre le temps. Tout le temps. Puis tirer. | Vous avez attendu quatre minutes avant de tirer. Jillian a dit que c'était le meilleur tir de la semaine.
* Une minute. Deux. Vous entendez la lampe, l'eau dans le mur, votre propre souffle. À quatre minutes, vous tirez.
- Huit centimètres à gauche. C'est le meilleur tir de la semaine.
V: Il est à côté.
- Il est voulu.
> rendre | Reposer la balle. Rien ne presse. | Vous avez reposé la balle sans tirer. Jillian l'a gardée dans sa poche.
- Vous ne tirez pas ?
V: Je n'ai rien contre cette cible.
- … C'est une réponse que je n'avais jamais entendue sur un stand.
=
- On m'a appris à regarder les gens comme ça. Distance, vent, point faible. J'ai du mal à m'arrêter.
V: Et moi, c'est quoi, mon point faible ?
- Vous laissez la porte ouverte.
* Elle range l'étui. Sur le seuil, elle hésite, et laisse la porte ouverte elle aussi. De quelques centimètres.

# EVT053 Q32
* Minuit au casino d'arcade. Deux silhouettes devant la cible, un tableau noir plein de chiffres. Pas un mot. Ça dure depuis des mois, selon Mia.
Mia: C'est Yuki et elle. Tous les mardis. J'ai essayé de mettre de la musique, elles m'ont regardée. J'ai enlevé la musique.
* Yuki lance. Trois impacts, doux comme des gouttes. Jillian incline la tête, d'un degré.
V: Qui gagne ?
Mia: Ça, on n'a jamais osé demander.
* Yuki s'écarte et vous tend trois fléchettes, à plat sur ses deux paumes. Jillian déplace sa chaise pour vous faire une place.
? Il semble que vous veniez de recevoir une invitation. La règle principale est évidente.
> silence | Jouer sans dire un mot. | Vous avez joué une partie entière avec Jillian et Yuki. Personne n'a parlé. C'était très bruyant, à l'intérieur.
* Vous jouez. Vous perdez, de beaucoup. Quand la dernière fléchette tombe par terre, Yuki la ramasse et vous la rend, comme si elle venait de gagner quelque chose.
Yuki: Mardi prochain.
- Mardi.
> parler | Quelqu'un veut un chocolat chaud ? | Vous avez rompu le silence du mardi pour un chocolat chaud. On vous l'a pardonné. Il était bon.
* Elles se tournent vers vous dans un même mouvement. Mia a disparu derrière une borne.
Yuki: … Avec de la cannelle.
- Deux.
=
- Vous savez pourquoi je joue avec elle ?
V: Parce qu'elle ne pose pas de questions.
- Parce qu'elle ne fait pas semblant de ne pas en avoir.
* Au tableau, sous les colonnes, on a effacé les totaux. Il n'y en a jamais eu. Elles notent seulement les dates.
Mia: Alors, qui gagne ?
- Oui.

# EVT054 Q06
* Un message est piqué sur la carte tactique avec une épingle à cheveux : « Tu vieillis, W. Trois patrouilles, toujours le même toit. » Pas de signature.
- C'est Mirage.
V: Une ennemie ?
- Une collègue. Elle m'a appris à disparaître. J'ai mieux appris qu'elle. Elle ne l'a pas aimé.
Echo: Elle est dans la base. Quelque part. Elle a parié que vous ne la trouveriez pas avant l'aube.
- Echo. Vous l'avez laissée entrer ?
Echo: Je l'ai trouvée distrayante.
? Quatre heures avant l'aube. Jillian vérifie ses gants. C'est la première fois que vous lui voyez une impatience.
> chasser | On la cherche. Par où commence-t-on ? | Vous avez traqué Mirage dans les conduits avec Jillian. Elle était dans votre bureau.
- Par l'endroit où elle voudrait être vue. Votre bureau.
* Mirage est dans votre chaise, les pieds sur votre pupitre. Elle mange votre biscuit.
Mirage: Deux heures dix. Tu as pris de la vitesse. C'est la compagnie ?
> ignorer | Et si on ne la cherchait pas ? | Vous avez convaincu Jillian d'ignorer Mirage. Elle est sortie de sa cachette, vexée, à quatre heures.
- L'ignorer. C'est cruel. C'est excellent.
* À quatre heures, une trappe s'ouvre au plafond de la cantine, au-dessus de vos deux cafés.
Mirage: Vous êtes vraiment en train de jouer aux cartes ? Je suis dans la VENTILATION, W. !
=
Mirage: Je t'ai connue avec trois noms. Tu n'en gardais aucun plus d'un mois. Et là, il paraît que tu as une porte.
- Une porte. Et une plaque.
Mirage: Avec quel nom ?
- Celui qui était dessus quand je suis arrivée.
* Mirage ne plaisante plus. Elle regarde Jillian longtemps, comme on regarde quelqu'un sur un quai. Puis elle s'en va par la porte, pour une fois.

# EVT055 Q12
* Akira a retrouvé un coffre numérique de Ghost Network. Trois dossiers. Trois visages. C'est le même, avec des coiffures différentes.
- Anna Reuter. Traductrice. Sophie Lang. Photographe. La troisième n'a pas de prénom. Ils ont dû manquer d'idées.
V: Laquelle est vraie ?
- J'espérais que vous me le diriez.
* Elle a posé les trois photos en ligne, à égale distance. Elle les regarde comme on choisit une carte.
- J'ai aimé la cuisine de Sophie. Je crois. Anna avait peur de l'eau. Moi, je nage bien. Est-ce que j'ai cessé d'avoir peur, ou est-ce qu'elle n'a jamais existé ?
? Elle attend une réponse, et sa voix n'est même plus un murmure.
> photos | Laquelle vous manque ? | Jillian vous a dit que Sophie lui manque. Sophie n'a peut-être jamais existé.
- Sophie. Elle riait en développant ses photos. J'ai un souvenir de lumière rouge. On me l'a peut-être mis là.
V: Il est à vous quand même.
- On peut posséder un souvenir volé ?
V: C'est vous qu'on a volée.
> quatre | Il en manque une. La quatrième. | Vous avez dit à Jillian qu'il manquait une photo : celle d'aujourd'hui.
- Laquelle ?
V: Celle qui joue aux fléchettes le mardi, et qui a une porte.
- Elle n'a pas de dossier.
V: C'est ce qui me plaît chez elle.
=
- Je suis venue pour un nom. Celui de l'homme qui a signé. Je croyais qu'il me dirait le mien, au passage.
V: Et s'il ne le connaît pas ?
- Alors j'aurai tué trois femmes pour rien. Quatre, avec moi.
* Elle retourne les photos, face contre table. Elle en laisse une à l'endroit, une seconde de plus : la lumière rouge.

# EVT056 M008
* L'Aorte, tronçon noir. Aucune lumière, sauf un voyant vert toutes les douze secondes : une balise de Ghost Network. Quelqu'un, là-bas, émet encore.
- Agent Vesper. Disparu avant J0. C'est lui qui a coupé les caméras. C'est lui qui a exécuté l'ordre me concernant.
V: Exécuté. Pas signé.
- Il me donnera le signataire. Restez derrière. Quand je dis « un », vous baissez la tête.
* Il est dans une guérite de signalisation. Vivant, très maigre. Il a allumé une bougie. Il n'a pas l'air surpris.
Vesper: W. Ils t'ont donné quel nom, cette fois ?
- Aucun. Je l'ai trouvé sur une porte. Qui a signé, Vesper ?
* Il pousse un papier vers elle, plié en quatre. Dehors, dans le noir, quelque chose gratte le rail.
? Le papier est là. Vesper tousse. Il ne peut pas marcher, et vous ne pouvez pas porter deux choses.
> homme | On le prend, lui. Le papier attendra. | Vous avez choisi de porter Vesper. Le papier a brûlé avec la bougie. Il connaissait le nom par cœur.
- Il ne le mérite pas.
V: Non. On le prend quand même.
* Elle regarde la bougie, le papier, l'homme. Elle dit « un », vous baissez la tête, elle tire, et elle le charge sur son épaule.
> lire | Lisez. Je surveille le rail. | Jillian a lu le papier. Puis elle a porté Vesper, seule, jusqu'au wagon.
* Elle déplie. Elle lit. Elle replie très lentement.
- C'est ma signature.
V: … Jillian ?
- C'est moi qui ai demandé l'effacement. Prenez-lui les pieds.
=
Vesper: Tu l'as demandé toi-même, W. Tu avais dit : « Je veux recommencer sans elles. »
- J'aurais dû m'en souvenir.
Vesper: C'était un peu l'idée.
* Dans le wagon, elle est assise en face de lui, les mains croisées. Au bout d'une heure, elle lui met sa veste sur les genoux. Elle compte : un. Deux. Et elle s'arrête là.

# EVT057 Q14
* « JILLIAN », dit la porte. À l'intérieur : un lit, une chaise, un mur blanc. Et, au mur, une fenêtre peinte. Une plage, un ciel gris, un phare de travers.
- Je ne l'ai pas peinte. C'est Nyx. Je suis rentrée un soir, elle était là. Elle a dit que ma chambre avait l'air d'attendre un interrogatoire.
V: Elle n'avait pas tort.
- Non. C'est pour ça que je ne l'ai pas tuée.
* Elle vous laisse la chaise. Elle s'assoit au bord du lit, et vous comprenez qu'aucun visiteur n'était prévu dans le plan.
- J'ai essayé d'acheter un objet. Rose m'a demandé : « Qu'est-ce que vous aimez ? » Je suis restée quatre minutes debout devant un vase.
? Elle regarde la fausse fenêtre comme si quelqu'un pouvait y passer.
> aimer | On fait la liste. Une chose que vous aimez. | La liste de ce que Jillian aime compte onze lignes. Vous avez écrit les deux premières.
- Le chocolat. Très noir. Le bruit de la chaudière. Les mardis.
V: Ça fait trois.
- Vous avez une façon déplaisante de compter plus loin que moi.
> phare | Pourquoi le phare est-il de travers ? | Le phare de travers clignote. Jillian lui a mis une vraie ampoule.
- J'ai posé la question à Nyx. Elle m'a répondu : « Pour que tu saches que c'est pas une vraie. »
- Je le trouve plus vrai comme ça. J'ai pensé à lui mettre une ampoule.
=
- Vous savez comment on s'y prend pour vivre quelque part ?
V: On revient le lendemain.
- C'est tout ?
V: C'est à peu près tout.
* Elle hoche la tête, comme pour une consigne de tir. Quand vous partez, elle ne ferme pas à clé. Vous l'entendez hésiter, puis retirer la clé de la serrure et la ranger dans un tiroir.

# EVT058 Q32
* Black Diamond, la grande soirée du casino. Rose a passé quatre jours sur la robe. Jillian la porte comme une couverture dont on ignore l'identité.
- On m'a regardée onze fois depuis l'escalier. J'ai trouvé trois sorties.
V: Vous êtes invitée, vous savez. Pas infiltrée.
- Quelle est la différence ?
V: Vous pouvez manger au buffet.
Dimitri: Un diamant de verre à qui gagne la partie finale ! Tout le monde triche, c'est prévu !
* La table compte six joueurs. Elle en a démasqué quatre avant même de s'asseoir. Elle vous les désigne du regard, poliment.
? On manque de partenaire. Elle attend de savoir quel rôle vous lui donnez.
> role | Ce soir, vous jouez qui ? | Vous avez demandé à Jillian qui elle jouait ce soir-là. Elle a répondu : « Personne. J'essaie. »
- Une veuve très riche. Une ancienne danseuse. Je peux faire l'accent.
V: Et vous ?
- … Moi, je joue mal aux cartes. Je n'ai jamais su bluffer avec mon propre visage.
> perdre | On va perdre. Exprès, et très gaiement. | Vous avez perdu quarante jetons avec Jillian. Elle a ri. On en parle encore.
- Perdre. Devant des témoins.
Dimitri: Quarante jetons ! Elle a misé quarante jetons sur une paire de deux !
* Un son bref, étouffé, très étrange. C'est Jillian. Elle vient de rire.
=
Dimitri: Et le diamant va à… Raven, qui n'a pas dit un mot depuis deux heures !
- C'était la bonne méthode. J'aurais dû y penser. C'est la mienne.
* Mia prend une photo de groupe. Par réflexe, Jillian tourne la tête au moment du flash. Puis elle dit : « Refaites-la. » Et elle regarde l'objectif.

# EVT059 Q18
* La bibliothèque, à la même table que le premier jour. Cette fois, elle s'est assise en face de vous, là où on peut la voir.
- Protocole de confiance. Il y en a un, à l'agence. Chacun donne une arme à l'autre. Un secret, en général.
- Voici le mien. C'est moi qui ai demandé à disparaître. J'ai fait ça à trois femmes. Je ne sais pas ce qu'elles avaient fait de mal.
@ami
V: Ce n'était peut-être pas une punition.
- Alors c'était une fuite. Je connais les deux, elles ont la même allure.
- Je voudrais que quelqu'un sache qui je suis. Au cas où j'oublierais encore. Ce serait vous. Si vous acceptez la charge.
? Elle a posé sur la table une feuille blanche et un crayon.
> ecrire | Écrire : « Jillian. Aime le chocolat noir et les mardis. » | Vous gardez le dossier de Jillian. Il tient sur une page et il est très flatteur.
- C'est un dossier très court.
V: Il va s'allonger.
- « Triche mal aux cartes. » Ça, vous pouvez l'enlever.
V: Non.
> secret | Donner un secret en échange. C'est le protocole. | Jillian connaît votre secret. Elle ne l'a dit à personne, pas même à vous.
* Vous le dites. Elle écoute sans bouger. À la fin, elle hoche la tête, comme si elle le rangeait dans un étui.
- Merci. Il est en sécurité. C'est la seule chose que je sache vraiment faire.
=
- Il y a une troisième étape au protocole. On ne l'utilise jamais. Elle s'appelle « contact ».
V: En quoi consiste-t-elle ?
* Elle vous serre dans ses bras. C'est rapide, précis, presque douloureux, et très visiblement répété devant un miroir.
- En ça. Un. … Deux.
@romance
- Je voudrais que quelqu'un me voie. Pas m'observe. J'ai fait ce métier, je connais la différence. Vous me voyez. Depuis le chapitre deux.
V: Jillian…
- Laissez-moi finir. Je tombe amoureuse très lentement, comme tout ce que je fais. Et je ne tire jamais au hasard.
? Elle ne détourne pas la tête. Ses mains sont à plat sur la table, ouvertes, vides.
> voir | Je vous vois. Je n'ai pas envie de regarder ailleurs. | Vous avez dit à Jillian que vous la voyiez. Elle n'a pas bougé.
- C'est très exposé, comme position.
V: Je sais. Je suis juste en face.
> compter | Un. | Vous avez dit « un ». Jillian a dit « deux ».
- … Deux.
* Le silence, après, est immense. Elle a l'air de quelqu'un au bord d'un plongeoir.
> non~ | Je vous vois. Comme une amie. Je ne veux pas vous mentir là-dessus. | Vous avez dit non à Jillian sans mentir. Elle a noté que c'était rare, et elle n'a pas disparu.
- … Bien.
* Elle regarde la porte. Une seconde. Vous regardez ailleurs, pour lui laisser le choix. Quand vous relevez les yeux, elle est toujours assise.
- J'aurais pu partir. Vous avez remarqué que je ne l'ai pas fait.
V: J'ai remarqué.
- On m'a dit beaucoup de choses fausses, avec beaucoup de douceur. Vous venez de faire l'inverse. Je préfère.
V: Mardi, les fléchettes ?
- Mardi. Je ne vous laisserai pas gagner. Cela, au moins, ne change pas.
* Elle pousse le chocolat noir au milieu de la table. Exactement au milieu.
=
- Je peux encore disparaître. Je veux que vous le sachiez. C'est une chose que je sais faire. Mes conditions tiennent en une phrase : je vous préviendrai avant.
V: Et la mienne : je laisserai la porte ouverte.
- C'est votre point faible.
V: C'est ma condition.
[adulte] * Elle contourne la table. Elle vous embrasse, une fois, s'écarte, vous regarde. Et là, très bas, elle dit le chiffre qu'elle ne dit jamais. « Trois. »
[sobre] * Elle contourne la table. Elle prend votre main, une fois, la lâche, vous regarde, la reprend. Et là, très bas, elle dit le chiffre qu'elle ne dit jamais. « Trois. »

# EVT060 Q05
* Echo a tenu parole. Le dossier complet de W. est sur la table. Quatre cents pages. Le vrai nom est à la première.
Echo: Personne ne l'a lu. Même moi. J'ai beaucoup souffert.
- Merci, Echo.
* Elle pose la main dessus. Elle attend quelque chose, une peur, un soulagement. Rien ne vient. Dehors, Marcus annonce le train du soir.
@ami
? Elle pousse le dossier vers vous. « Dites-moi, dit-elle. Vous, vous sauriez quoi en faire. »
> ouvrir | C'est à vous. Je reste pendant que vous lisez. | Jillian a lu la première page de son dossier. Elle a trouvé ça bien écrit.
* Elle lit la première page. Une seule. Elle referme.
- C'est un joli prénom. Il ne me va pas du tout.
> fermer | Vous avez déjà un dossier. Le mien. | Jillian a rendu son dossier à Echo sans l'ouvrir. Elle a gardé le vôtre.
- « Aime les mardis. »
V: Il fait deux pages, maintenant.
- C'est le seul où je sourie, sur la photo. … Echo, reprenez votre roman.
=
V: Vous ne voulez vraiment pas savoir ?
- Je sais déjà. C'est ça qui est curieux.
Echo: Quatre cents pages, W. ! Il y a un chapitre à Venise !
- Jillian.
Echo: Pardon ?
- Je m'appelle Jillian. C'est écrit sur ma porte.
* Le mardi suivant, il y a quatre chaises devant la cible. Yuki lance. Mirage perd. Vous servez le chocolat. Au mur de la chambre blanche, la photo du casino a trouvé son cadre. Elle est nette.
@romance
? Elle vous cherche des yeux par-dessus les quatre cents pages.
> bruler | La chaudière est juste en dessous. | Le dossier de W. a chauffé l'étage des résidences pendant onze minutes.
- La chaudière. J'aime son bruit.
Echo: Vous n'allez pas… Oh. Si. Vous allez.
> ranger | On peut aussi le ranger. Sur une étagère. Avec les romans. | Le dossier de W. est à la bibliothèque, rayon fiction. Scarlet l'a trouvé invraisemblable.
- Rayon fiction.
Echo: C'est… une insulte à quatre ans de travail.
- C'est là que je le lirai. Un jour de pluie.
=
- Je croyais que je partirais, ce jour-là. C'était le plan. Le nom, et la porte.
V: La porte est ouverte.
- Oui. C'est drôle. C'est exactement pour ça que je n'ai plus envie de la prendre.
* Dans la chambre blanche, il y a deux chaises. Le phare de travers clignote au mur. Elle pose son étui contre la cloison, loin du lit, pour la première fois.
- Quel nom voulez-vous dire, ce soir ?
V: Jillian.
- Encore.
[adulte] * Vous le redites. Elle éteint le phare. Vous n'êtes plus que deux dans le noir, et elle a cessé de compter.
[sobre] * Vous le redites. Vous restez face à face, sur les deux chaises, jusqu'à ce que le phare ait fait mille tours. Elle vous raccompagne sans faire un bruit, et frappe contre sa propre porte, de l'intérieur, pour dire bonne nuit.
`,
  talks: `
Vous avez changé de chemin pour venir. | Oui, exprès. => Pas mal. La prochaine fois, changez aussi de chaussures. | Vous me suivez ? => Non. Je vous croise avec méthode.
Echo m'a vendu une information. Elle était fausse. | Remboursée ? => Il me doit un dîner. L'information disait que nous l'aurions déjà eu. | Vous le saviez ? => J'ai payé pour savoir comment il ment. C'était instructif.
J'ai passé la matinée sur un toit. | Pour surveiller quoi ? => Rien. Il y avait du soleil. J'en ai conçu une certaine culpabilité. | Quel temps faisait-il ? => Visibilité douze kilomètres. … Doux. Il faisait doux.
Quelqu'un laisse des biscuits devant ma porte. | C'est Ashley. => Je sais. Je veux savoir pourquoi. | Vous les mangez ? => Je les fais analyser. Ensuite, oui.
Un rire, à la cantine, c'est cinq mètres de portée. Celui de Sasha, trente. | Et le vôtre ? => Je n'ai pas de données suffisantes. | Vous mesurez les rires ? => J'ai longtemps mesuré autre chose. Je préfère ça.
On m'a demandé mon anniversaire, pour le tableau de la cantine. | Et vous avez dit ? => Mardi. Ça a semblé les satisfaire. | Choisissez une date. => J'ai mis la date de la plaque sur ma porte.
Je sais où vous rangez le chocolat. | Servez-vous. => Je l'ai fait. J'ai laissé un mot. En clair. C'est un effort. | Évidemment. => Je n'ai pas touché au dernier carré. J'ai des principes.
J'ai dormi six heures. Sans arme à portée de main. | Comment c'était ? => Interminable. Je recommence ce soir. | L'arme était où ? => Dans l'armoire. Je me suis levée une fois pour lui dire bonsoir.
`
};
