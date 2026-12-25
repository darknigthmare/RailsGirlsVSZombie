// Bianca — le sol n'est pas une salle d'attente.
export default {
  love: ['G18', 'G09', 'G20'], like: ['G01', 'G10', 'G08', 'G23'],
  thanks: { love: "Tour de contrôle, j'ai un voyant allumé côté cœur. Origine : toi. Merci. Terminé. Non, pas terminé. Merci.", like: "Reçu cinq sur cinq. C'est du bon matériel.", meh: "Charge utile acceptée. Utilité à déterminer. Merci quand même." },
  haunts: ['Q01', 'Q05', 'Q28', 'Q06', 'Q15', 'Q34'],
  home: { style: 'aviation', text: "Une moitié de cockpit, un hublot vissé dans le mur, un lit replié comme un parachute. Son sac de vol est prêt, près de la porte. Il l'est depuis le premier soir.", wall: '#7f93a8', floor: '#4e565f', accent: '#e8453c' },
  decor: [["Hublot peint", 400, "Nyx y change le ciel toutes les semaines. Il pleut rarement."], ["Siège éjectable", 1300, "Désamorcé. Elle dit que oui."], ["Tapis de piste", 550, "Avec le numéro : 09. On se pose dessus en rentrant."], ["Hélice au plafond", 900, "Elle tourne. Elle décoiffe. C'est voulu."], ["Patère à sac de vol", 200, "Pour l'accrocher. Vide."]],
  events: `
# EVT161 Q05
* « Mesdames et messieurs, ici votre commandante de bord. Nous volons actuellement à moins quarante mètres. La visibilité est nulle, le café aussi. » La voix sort du haut-parleur. Une femme en combinaison blanche tient le micro de Marcus.
Marcus: C'est mon micro.
- Il avait besoin d'exercice. Bianca. Pilote de chasse. Je cherche la régulation.
V: C'est moi.
- Parfait. Moi, j'étais dans le ciel, toi, tu t'occupes de ce qui reste. On va bien s'entendre. Où sont vos appareils ?
V: On n'en a pas.
* Elle hoche la tête, deux fois, comme on encaisse un tir. Son casque est sous son bras. Il est propre. Il y a une poussière, une seule, et elle l'essuie.
- Aucun. Rien qui vole. Un cerf-volant ?
? Elle a posé la question sur le ton de la plaisanterie. Elle attend la réponse avec beaucoup de sérieux.
> rail | On a une plateforme, la Valkyrie. Elle ne vole pas. Mais elle regarde en l'air. | Vous avez proposé la Valkyrie à Bianca. Elle a dit que ce n'était pas un avion, et elle a demandé où était l'échelle.
- Ce n'est pas un avion.
V: Non.
- Où est l'échelle ?
> cerf | On peut en fabriquer un. | Vous avez fabriqué un cerf-volant pour Bianca, dans un tunnel sans vent. Il a volé quatre secondes.
- Un cerf-volant.
V: J'ai du papier. Tu as de la ficelle ?
* Dans la gaine d'aération, il a volé quatre secondes. Elle a tenu le fil comme on tient une main.
=
Marcus: Je peux récupérer mon micro ?
- Affirmatif. Il manque de graves, celui-là. Comme son propriétaire n'en manque pas, ça s'équilibre.
* Elle signe le registre. À la ligne « durée du séjour », elle écrit : « Escale. » Elle souligne. Son sac de vol, elle le pose près de la sortie, fermé, à portée de main.

# EVT162 Q34
* La salle des trophées. Entre deux médailles, une étagère de maquettes. Chasseurs, biplans, un gros cargo pataud. Elle les tient par le ventre, jamais par les ailes, et peint des hublots grands comme des grains de riz.
- Chut. Phase critique. Je pose la vitre du navigateur.
V: Tu fais ça depuis longtemps ?
- Depuis que j'ai deux mains et pas d'avion. Celui-ci, c'est mon premier. Celui-là, c'est mon préféré. Le gros moche, au fond, c'est celui que j'ai aimé le plus tard.
* Le gros moche est un avion de ligne. Une de ses ailes est noire. Elle ne l'a pas repeinte. On voit que c'est exprès.
? Elle a trois pinceaux, deux loupes, et un siège libre à côté d'elle.
> moche | Et le gros moche, qu'est-ce qu'il a fait ? | Vous savez que le gros moche transportait deux cent quatorze personnes, et que Bianca les a toutes posées.
- Il a pris feu. Moteur droit, puis tout le reste. J'étais dedans par hasard, je rentrais de permission. Le commandant s'est évanoui. J'ai dit : je sais conduire.
V: Et tu savais ?
- Un avion de chasse. C'est comme savoir faire du vélo et se retrouver sur un éléphant. En feu. … Deux cent quatorze. Tous.
> peindre | Prendre un pinceau. | Vous avez peint un hublot de travers sur un biplan. Elle l'a baptisé « le hublot de Régul ». Il est occupé par un passager distrait.
* Vous peignez un hublot. Il est ovale. Et penché. Elle l'examine à la loupe, longuement.
- C'est une fenêtre pour quelqu'un qui dort sur sa main. On la garde.
=
V: Tu les fais toutes pareilles ? Avec autant de soin ?
- Un avion, on lui doit la vérité jusqu'aux rivets.
V: Et aux passagers ?
- Aux passagers, on dit que tout va bien. Et on se débrouille pour que ce soit vrai.
- Tu sais ce qui me manque ? Pas la vitesse. Tout le monde croit que c'est la vitesse. C'est le moment où ça ne touche plus. Les roues tournent encore, et il n'y a plus de sol.
V: Et ici ?
- Ici, ça touche. Tout le temps. C'est épuisant, de toucher.
* Elle repose le cargo, bien calé, le nez vers la porte. Toutes les maquettes ont le nez vers la porte.

# EVT163 Q28
* Le simulateur de l'arcade. Un baquet, un manche rafistolé, trois écrans. Elle l'a réglé elle-même. Il ne pardonne plus rien. Il y a une file d'attente de gens qui ont vomi.
- Suivant ! Régul ! Installe-toi. Casque. Sangle. Pas celle-là, celle-là, c'est la mienne.
V: C'est difficile ?
- C'est un simple atterrissage. De nuit. Vent de travers. Sans train.
Mia: Elle a enlevé le mode facile. Je l'ai cherché PARTOUT.
- Le mode facile, on l'a eu. C'était avant.
* L'écran s'allume. Une piste minuscule, des lumières, beaucoup de noir. Le manche tremble dans vos mains comme quelque chose de vivant.
? Vous êtes trop haut, trop vite, un peu à l'envers. Sa voix, dans votre casque, est étonnamment douce.
> ecouter | Faire exactement ce qu'elle dit. | Vous avez posé un avion virtuel sur le ventre, avec la voix de Bianca dans l'oreille. Personne n'a vomi.
- Regarde loin. Pas le sol. Le bout. Les mains suivent les yeux. Voilà. Coupe. Laisse-le descendre. Laisse… laisse-le se poser tout seul.
* Un choc, un long raclement. Les lumières s'arrêtent. Tout le monde est debout, dans la file.
> instinct | Remonter. Refaire un tour. | Vous avez remis les gaz au dernier moment. Bianca a dit que c'était la décision la plus difficile, et la meilleure.
V: Je remonte !
- Tu… Oui. OUI ! Remets les gaz ! C'est ça ! On a toujours le droit de remonter ! On n'apprend ça à personne !
=
- Tu vois, tout le monde veut poser à tout prix. On a peur d'avoir l'air de rater. Et on se plante à un mètre du bord, par politesse.
Mia: Et toi, tu as déjà remis les gaz ?
- Une fois. En vrai. On m'avait demandé de lâcher quelque chose. J'ai regardé en bas. Et je suis remontée.
* Elle tapote l'écran, à l'endroit du quartier endormi, sous la piste. Il n'y a rien d'écrit. Vous croyez savoir où c'était.

# EVT164 Q06
* On les entend depuis l'ascenseur. Deux voix, l'une coupante, l'autre sèche. Une porte claque, se rouvre, reclaque, plus correctement.
Victoria: Je vous ai demandé un plan de vol, pas une opinion !
- L'opinion est offerte avec le plan ! C'est une compagnie de qualité !
Victoria: Vous mettez en doute chacun de mes ordres !
- J'en ai mis UN en doute. Un. J'attends toujours qu'on en parle.
* Le silence tombe d'un coup, de très haut. Victoria prend sa casquette. Elle a un drôle de regard, plus surpris que furieux.
Victoria: … Je croyais que nous en avions parlé. Par écrit.
* Elle sort. Bianca reste devant la carte, un pion à la main.
- « Par écrit. » C'est ça, sa réponse. Par écrit. Ben voyons.
? Dans la poche de son sac de vol, il y a une enveloppe. Vous l'avez vue dix fois. Jamais ouverte. Elle sert de cale à son casque.
> enveloppe | Bianca. La cale de ton casque. Regarde qui l'a envoyée. | Vous avez montré à Bianca l'enveloppe qui calait son casque. C'étaient les excuses de Victoria. Elles avaient trois pages et des mois de retard.
- Quoi, la cale ? C'est une circulaire. C'est un truc d'intendance. C'est…
* Elle retourne l'enveloppe. L'écriture est si droite qu'on pourrait poser des rails dessus.
- Oh, non. Oh, je suis une ABRUTIE.
> demander | Demande-lui ce qu'elle a écrit. | Bianca a couru dans le couloir pour demander à Victoria ce qu'elle lui avait écrit. Victoria l'a récité. Par cœur.
- Lui DEMANDER ?
V: Avec la bouche.
* Elle part en courant. On entend, au bout du couloir, un silence, puis la voix de Victoria, lente, posée, qui récite trois pages qu'elle sait par cœur.
=
- « J'ai donné un ordre indigne, et vous avez eu le courage de ne pas l'exécuter. » Elle a écrit ça. À MOI. Et j'ai mis un casque dessus.
V: Tu fais quoi ?
- Rien. Tout de suite, je fais rien. J'ai passé des mois à être en colère contre un bout de papier plié. Il me faut une minute au sol.
* Le lendemain, elle dit bonjour à Victoria. La première. « Affirmatif », répond Victoria, beaucoup trop vite. L'enveloppe est vide, dans le sac. La lettre est ailleurs. Bianca ne dit pas où.

# EVT165 Q01
* Le bout du quai, là où l'on voit un bout de ciel. Elle est couchée sur le dos, le casque sous la nuque. Une étoile, une seule, traverse le trou. Elle attend la suivante.
- Attention au départ. Fermeture des portes.
V: Tu fais ça tous les soirs ?
- Quand c'est dégagé. C'est mon créneau. Onze minutes. Après, on n'a plus que le tunnel.
- Le jour du pont, j'avais deux bombes sous les ailes et un ordre dans les oreilles. J'ai regardé en bas. Il y avait un type, debout sur le toit de sa voiture, qui faisait des signes. Il croyait que je venais les aider.
V: Tu as remis les gaz.
- Oui. Et je suis rentrée, et l'artillerie l'a fait à ma place. Alors, tu vois, le type sur sa voiture, je n'ai rien changé pour lui. J'ai juste gardé les mains propres.
? L'étoile est sortie du trou. Il reste le noir. Elle ne bouge pas.
> signes | Il t'a vue remonter. C'est quelque chose. | Vous avez dit à Bianca que l'homme du pont l'avait vue refuser. Elle n'avait jamais pensé à ce qu'il avait vu, lui.
- Quoi ?
V: Le dernier avion qu'il a vu, il n'a pas tiré.
* Un très long silence. Une étoile entre dans le trou, le traverse et s'en va.
- … Je peux emporter ça ? Je le mets dans le sac.
> mains | Tes mains ne sont pas propres. Elles sont vides. C'est différent. | Vous avez dit à Bianca que ses mains étaient vides, pas propres. Elle a dit que c'était pire, puis que c'était mieux.
- Vides.
V: On peut remettre quelque chose dedans.
- C'est une façon de voir. C'est une façon… attends, laisse-moi voir ça sous un autre angle.
=
- Depuis, je suis au sol. On me dit : plus d'appareils. C'est vrai. Mais je vais te dire un truc que je n'ai dit à personne : le premier jour, ça m'a soulagée.
V: Et maintenant ?
- Maintenant, je vis dans une salle d'embarquement. J'ai mon sac. J'attends qu'on appelle mon vol, et je ne parle pas trop aux gens, parce que je vais bientôt partir.
* Elle rit, sec, sans tourner la tête. Vous vous couchez à côté. Le trou est grand comme une assiette. À deux, il faut se serrer. Le vol suivant est à onze heures quatre.

# EVT166 M006
* Terminal Zero, piste 09. Il reste un avion. Un vieux bimoteur d'épandage, jaune, oublié dans un hangar. Il reste aussi quarante réfugiés derrière la clôture, et une horde entre les deux.
- Régul. Je vais dire quelque chose de très peu professionnel. Il est MAGNIFIQUE.
Carmen: Il a un nid dans le moteur !
- Alors on évacue les poules d'abord !
* Elle tourne autour de lui, la main à plat sur la tôle. Elle vérifie tout. Freins, huile, gouvernes. Ses lèvres remuent : « Merci, Tom. » L'appareil peut porter douze personnes. Pas quarante.
Carmen: Quatre voyages ? Avec cette horde ? On n'aura jamais quatre voyages !
? Elle est dans le cockpit. Le moteur a pris. Devant elle, il y a la piste, longue, vide, et le ciel tout au bout. Elle pourrait. Elle vous regarde.
> piste | Tu roules. Tu ne décolles pas. Tu les tires. | Bianca a remorqué quarante personnes avec un avion, sur la piste 09, sans jamais décoller. Elle en parle comme de son meilleur vol.
- Rouler. Rouler SEULEMENT.
V: On accroche les chariots à bagages derrière. Un seul voyage. Quarante.
* Ses mains serrent le manche. Il n'y aurait qu'à tirer. Elle ne tire pas.
- … Tour de contrôle à tous les passagers. Aujourd'hui, nous volerons à zéro mètre. Attachez-vous.
> decoller | Décolle. Fais-leur lever la tête. | Bianca a volé onze minutes au-dessus de Terminal Zero. La horde a regardé en l'air. Quarante personnes ont traversé derrière elle.
- Tu me demandes de VOLER ?
V: Ils suivent le bruit. Emmène-les.
* Les roues quittent la piste. Dans la radio, on n'entend pas de mot. On entend quelqu'un respirer, comme après une très longue apnée. Et, en bas, mille têtes qui se lèvent, et une clôture qui s'ouvre.
=
Carmen: Quarante ! J'en ai QUARANTE ! Je les ai comptés deux fois ! Tu m'as contaminée !
- Quarante confirmés. Coupez tout. … J'éteins le moteur.
* Elle l'éteint elle-même. Le réservoir est à sec. L'avion jaune ne repartira plus. Elle lui pose un baiser sur le nez, et y laisse son foulard, noué à l'hélice.
- Merci, mon gros. Belle dernière. Allez, on rentre à la maison.
V: Tu as dit « à la maison ».
- J'ai dit « à la base ». C'est la friture. Il y a de la friture sur la ligne.

# EVT167 Q14
* La moitié d'un cockpit sort du mur. Au plafond, une hélice brasse l'air. Le hublot donne sur un ciel peint, signé Nyx, avec un petit squelette en parachute. Près de la porte : le sac de vol, fermé.
- Bienvenue à bord ! Issues de secours : la porte. Gilet de sauvetage : tu te débrouilles.
V: C'est impressionnant. On ne sait juste pas où s'asseoir.
- C'est une cabine. On n'est pas censé rester.
* Le lit est replié contre la cloison. Il n'y a ni tasse, ni livre, ni photo. Un seul cadre, posé face contre la tablette. Au dos : « B., voir page 2 ».
V: C'est la lettre ?
- La page deux. « Vous avez eu raison, et je ne vous l'ai pas dit assez tôt. » J'ai mis du verre dessus. Je la garde à l'envers. Elle me fait mal aux yeux.
? Le sac est entre la porte et vous. Vous avez failli marcher dessus. Tout le monde manque de marcher dessus.
> ouvrir | Qu'est-ce qu'il y a dedans, exactement ? | Le sac de vol de Bianca contenait une brosse à dents, trois cartes périmées, et le numéro de tout le monde à Elysium.
* Elle hésite, puis l'ouvre. Une brosse à dents. Des cartes périmées. Et un papier plié en huit, avec, à la main, toutes les fréquences d'Elysium. Toutes. Même celle de la cuisine.
- C'est… au cas où je serais loin. Pour pouvoir appeler. Oh. J'avais prévu de partir en appelant TOUT LE MONDE.
> deplacer | Je peux le pousser de cinquante centimètres ? | Vous avez déplacé de cinquante centimètres le sac de vol de Bianca. Elle a dit que ça changeait toute la pièce.
- Cinquante ? Vers où ?
V: Vers l'intérieur.
* Vous poussez. Il frotte. Il laisse, par terre, un rectangle propre. On voit exactement depuis quand il est là.
- C'est fou ce que ça dégage.
=
- J'ai dit « escale », en arrivant. Dans le registre. Tu sais combien de temps ça dure, au maximum, une escale ?
V: Combien ?
- Vingt-quatre heures. Après, ça s'appelle un séjour. Après, ça s'appelle… Marcus a le mot exact. Il me l'a mis dans la case hier. Au crayon.
* Vous regarderez le registre, plus tard. « Bianca. Durée : reste. » C'est l'écriture de Marcus. En dessous, à l'encre, quelqu'un a ajouté : « Affirmatif. »

# EVT168 Q30
* Le Bal des aviateurs. Des hélices en carton, des étoiles au plafond, et la règle de Bianca : « On ne marche pas. On plane. » Trois cents personnes, bras écartés, tournent en vrombissant dans le nightclub.
- Contrôle aérien à tous ! Luna, tu perds de l'altitude ! Bruno, ton train d'atterrissage est ouvert !
Bruno: C'est ma braguette ?
- C'EST TA BRAGUETTE !
Carmen: Je te défie. Trois tours. En piqué. Le premier qui heurte un pilier paie sa tournée.
- 41-40, Carmen. Tu ne supporterais pas l'égalité.
? Elle vous prend par la main et vous tire au milieu de la piste. Au plafond, sur un rail, il y a un harnais. Un seul câble, deux places. Elena a dit que c'était solide. Elle lui a demandé.
> voler | Mettre le harnais. | Vous avez volé avec Bianca au-dessus du bal, au bout d'un câble. Neuf mètres. Trois fois le tour de la salle.
* Le sol s'en va. Il n'y a plus que des étoiles en carton et des visages levés. Elle a votre main dans la sienne et elle ne regarde pas en l'air. Elle regarde en bas.
- Tu les vois ? Tu les vois tous ? D'habitude, je suis trop haut. D'habitude, on ne voit pas leurs TÊTES.
> guider | Je guide d'en bas. Vas-y, toi. | Vous avez fait la tour de contrôle du Bal des aviateurs. Bianca a volé neuf minutes et a demandé la permission de se poser.
* Elle monte. Vous prenez les deux bâtons lumineux. Elle tourne au-dessus de la foule, blanche et rouge, et rit dans le micro. Au neuvième tour, elle ralentit.
- Tour de contrôle, ici Bianca. Je demande l'autorisation de me poser.
V: Autorisation accordée. Piste 09. On t'attend.
=
- D'en haut, on voit un truc bizarre. Il y a un trou. Dans la foule. Un petit trou, rond, là où j'étais.
Carmen: C'est ta place, imbécile.
- Je n'avais jamais vu ma place. On ne voit jamais sa place, quand on y est.
* À la fin de la nuit, l'hélice en carton de la porte s'est décrochée. Elle la remet à l'endroit, la redresse, et la fixe. Pas au scotch. Avec des vis.

# EVT169 Q33
* Le dôme du jardin. Elena a débloqué trois panneaux. Pour la première fois, il y a du vrai ciel, au-dessus des citronniers. Clair, immense, sans un nuage. Elle a étendu une couverture dessous.
- Plafond et visibilité illimités. Vent nul. Aucun trafic. Et moi, je suis par terre. Et tu sais quoi ? Il ne m'appelle pas. Il est juste joli.
V: Et le sac ?
- Accroché. À la patère. Il est vide. C'est drôle, un sac vide, ça ne pèse rien, et j'ai eu du mal à le soulever.
@ami
- J'ai jamais eu d'ami au sol. J'avais des ailiers. Un ailier, c'est quelqu'un que tu ne regardes jamais, parce que tu sais où il est. Toi, tu es bien pire. Je sais où tu es, et je te regarde quand même.
? Elle a deux tasses et un thermos. Elle a rempli la vôtre la première, comme on remplit un réservoir.
> ailier | Présence à trois heures. Je ne bouge pas. | Vous êtes à trois heures de Bianca. C'est la position de l'ailier. Vous n'avez pas bougé.
V: Présence confirmée. À trois heures.
- Reçu. … Zut, j'ai vraiment regardé pour vérifier.
> appel | Et si un jour on appelle ton vol ? | Vous avez demandé à Bianca ce qu'elle ferait si on appelait son vol. Elle a demandé s'il y avait un retour.
- Je demanderai s'il y a un retour.
V: Et s'il n'y en a pas ?
- Alors ce n'est pas un vol, c'est une chute. Je laisse passer.
=
- Je te préviens, je suis nulle, comme amie. Je dis « négatif » aux gens qui pleurent.
V: Et ça marche ?
- Une fois sur deux ! Ils rient ! L'autre moitié, je leur apporte une couverture. J'apprends.
* Un oiseau traverse le ciel. Vous le suivez ensemble, du même mouvement de tête. Elle ne dit pas l'altitude. Elle la connaît, elle la garde pour elle. C'est un progrès.
@romance
- J'ai une annonce à passer. Le personnel de bord est nerveux. Le personnel de bord, c'est moi.
* Elle s'est redressée. Elle a remis son col en place, comme avant un briefing. Ça ne sert à rien, elle est pieds nus.
- Ici Bianca. Je signale une dérive. Lente, constante, vers toi. Je l'ai corrigée douze fois. Au bout d'un moment, il faut se demander si ce n'est pas le bon cap.
? Il y a, au-dessus de vous, assez de ciel pour s'y perdre. Elle ne le regarde pas.
> cap | Cap confirmé. Maintiens. | Vous avez confirmé le cap de Bianca. Elle l'a maintenu.
- … Confirmé. Confirmé ? Répète. C'est la procédure. Il faut répéter.
V: Cap confirmé, Bianca. Je t'aime. Maintiens.
> collision | On est en route de collision. | Vous avez signalé une route de collision. Bianca a refusé de l'éviter.
- Affirmatif. Tu veux faire un écart ?
V: Négatif.
- Moi non plus. Alors on fait quoi ?
V: On se rencontre.
> non~ | Négatif, Bianca. Mais je garde ton aile, toujours. | Vous avez répondu « négatif » à Bianca. Elle a remis les gaz proprement, sans rien accrocher.
- Reçu. Négatif. … Je remets les gaz. C'est prévu. C'est exactement pour ça qu'on garde du carburant.
V: Tu te poses quand même ?
- Laisse-moi faire un tour. … Voilà. Un petit. Ça secoue un peu, mais les ailes tiennent.
* Le ciel du dôme est toujours ouvert. Cette fois, elle le regarde, longtemps, et elle ne cherche pas la sortie.
V: Position ?
- Trois heures. À côté de toi. Je ne change pas de formation parce que j'ai pris un trou d'air.
- Et merci de ne pas avoir laissé la fréquence muette. J'ai connu ça. C'est pire que « négatif ». C'est mille fois pire.
=
- Consignes de sécurité. On vérifie avant. Toujours. On demande : « Freins ? » et l'autre répond, honnêtement. Et on a le droit de remettre les gaz. À n'importe quel moment. Même à un mètre du sol.
V: Freins ?
- Aucun. Pardon. Si. Un petit. J'ai peur.
V: Moi aussi.
- Alors on descend doucement.
[adulte] * Elle pose son front contre le vôtre. Elle descend, doucement, et c'est l'atterrissage le plus lent de sa carrière. Elle vous embrasse, et les roues touchent, et rien ne casse. Le ciel reste ouvert jusqu'au matin. Aucun de vous ne le voit fermer.
[sobre] * Elle pose son front contre le vôtre. Elle descend, doucement, et c'est l'atterrissage le plus lent de sa carrière. Les roues touchent, et rien ne casse. Le ciel reste ouvert jusqu'au matin. Vous le regardez fermer, main dans la main.

# EVT170 Q01
* Sept personnes en ligne sur le quai, plus ou moins au garde-à-vous : Filou, Luna, deux mécaniciens, une ancienne hôtesse, un garçon de vingt ans qui a peur du vide, et Victoria. Devant elles, trois drones géants et un planeur en toile.
- Escadrille Neuf. Bienvenue. On n'a pas d'avions. On a de la toile, du vent chaud au-dessus du réacteur, et Elena qui jure que ça ira.
Elena: Ça ira ! Je leur ai demandé !
Victoria: J'ai une question, capitaine. Qui donne les ordres ?
- Moi. Et vous avez le droit de les refuser. C'est la première leçon. C'est même la seule.
@ami
? Le garçon qui a peur du vide lève la main. Il voudrait remettre les gaz. Bianca se tourne vers vous, un sourcil levé.
> gaz | Il a raison. On a toujours le droit. | Le garçon qui avait peur du vide a renoncé trois fois. La quatrième, il a volé. Personne ne l'avait poussé.
- Excellent réflexe. Dix points. Va t'asseoir là, prends un café. Tu reviens quand tu veux. Ou jamais.
* Il va s'asseoir. Il regarde. Au bout d'une heure, il se relève tout seul.
> premiere | Et la première à voler, c'est qui ? | La première à voler de l'Escadrille Neuf, c'est Victoria. Bianca tenait le câble.
- Victoria.
Victoria: Pardon ?
- Vous n'avez jamais vu un quartier d'en haut. Je pense que ça vous intéressera.
=
* Le planeur prend l'air chaud, monte, s'incline. Toute l'équipe est en bas, le nez en l'air. Bianca tient la radio. Ses pieds sont sur le quai. Elle ne s'en est pas rendu compte.
- Regarde loin. Pas le sol. Le bout. Les mains suivent les yeux. Très bien. Tu les vois, en bas ?
Victoria: … Je les vois. Ils font des signes. Ils sont si petits, et on voit chacun d'eux.
- Oui. C'est ça que je voulais vous montrer.
V: Tu n'as pas envie d'y être, toi ?
- Ce soir, peut-être. Là, je regarde. Quelqu'un m'a dit que j'étais la tour.
@romance
? Le planeur a deux places. Elle y a peint des noms. Sur celle de devant : « B. ». Sur celle de derrière, il y a le vôtre.
> monter | Monter. | Vous avez volé avec Bianca, pour de vrai, dans un planeur en toile. Il n'y avait pas de bruit du tout.
- Freins ?
V: Il y en a ?
- Un. Il s'appelle le sol. Paré au départ ?
V: Au départ.
> attendre | Vole. Je serai la tour. | Bianca a volé seule, et vous étiez la tour. Elle a demandé l'autorisation de rentrer trois fois, pour le plaisir de l'entendre.
- Tu serais la tour ? Tour de contrôle, tu es la tour ?
V: Je suis la tour.
- … J'ai attendu ça toute ma vie. Je ne le savais pas.
=
* Le moment vient. Les roues tournent encore, et il n'y a plus de sol. Le silence, là-haut, est d'une douceur de draps propres. Elle voit la ville, les rails, une lampe rose, une lampe verte. Elle voit la porte.
- Tour de contrôle, ici Bianca. Je vois la maison. Ce n'est pas de la friture.
V: Reçu, Bianca. La maison te voit.
* Plus tard, dans la cabine, le lit est déplié. La page deux est accrochée à l'endroit. Sur la tablette, il y a une tasse, un livre, et une brosse à dents, sortie du sac pour de bon.
- Mesdames et messieurs, nous sommes arrivés à destination. Il est… on s'en fiche. Le personnel de bord vous remercie de votre patience.
[adulte] * Elle éteint les consignes lumineuses, l'une après l'autre. L'hélice du plafond ralentit, ralentit, et s'arrête. Dans le registre, la case « départ » est vide.
[sobre] * Elle éteint les consignes lumineuses, l'une après l'autre. L'hélice du plafond ralentit, ralentit, et s'arrête. Sur le palier, elle vous fait un salut réglementaire, puis elle revient en courant, pieds nus, vous en faire un vrai. Dans le registre, la case « départ » est vide.
`,
  talks: `
Tour de contrôle à Régul : tu as de la confiture sur le col. | Où ? => Trois heures. Un peu plus bas. Impact confirmé. | C'est une décoration. => Reçu. Vol de tartine, avec bravoure.
J'ai dit à Carmen que son camion avait besoin d'un plan de vol. | Elle l'a pris comment ? => Elle l'a mangé. Il était sur du papier de riz. J'avais anticipé. | C'est un camion. => C'est ce qu'elle dit aussi. Jusqu'à la première bosse.
Quarante mètres sous terre, et j'ai le mal de l'air. | Tu veux monter ? => Pas tout de suite. Reste un peu. Ça passe quand on discute. | Ouvre le hublot. => Il est peint. … Ha. Tu m'as eue. Ça va mieux.
Le problème, au sol, c'est qu'il n'y a pas de boîte noire. On se dispute, et après, personne ne sait qui a dit quoi. | Heureusement. => Affirmatif. J'en ai une dans mon placard. Elle suffit. | Je m'en souviens. => Alors je retire « tête de mule ». C'était dit à basse altitude.
On m'a demandé si je m'entraînais encore. J'ai fait un tonneau avec ma chaise. | Résultat ? => Chaise perdue. Pilote indemne. Dignité : portée disparue. | On t'a vue ? => Victoria. Elle a applaudi. Deux fois. C'était pire que tout.
Tom, mon mécano, disait : « Un avion, ça ne tombe pas. Ça s'use de tenir. » | Il avait raison. => Il avait toujours raison. C'était épuisant. Il me manque tous les matins, vers la pression d'huile. | Et les gens ? => … C'est de ça qu'il parlait, je crois. J'ai mis dix ans.
Hier, je me suis levée, et je n'ai pas regardé la météo. | Tout va bien ? => J'ai regardé ce qu'il y avait au petit déjeuner. C'est un renversement complet du tableau de bord. | Il faisait beau. => Je sais. On me l'a raconté. C'était bien aussi.
Je connais les phares de voiture, les phares de côte, les balises de piste. Et la lampe de ta fenêtre. | C'est une lampe. => C'est un repère. J'ai rentré deux fois à vue. | Elle reste allumée. => J'espérais que tu dises ça. Je n'osais pas en faire la demande par radio.
`
};
