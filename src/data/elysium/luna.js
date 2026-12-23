// Luna — sa voix ne sait pas que vendre.
export default {
  love: ['G22', 'G06', 'G16'], like: ['G24', 'G10', 'G11', 'G17'],
  thanks: { love: "C'est pour moi ? Sans contrat ? Sans photo ? Attends, je veux m'en souvenir exactement.", like: "Oh, c'est doux ! Tu veux que je le signe ? Pardon. Réflexe.", meh: "Merci, je suis très touchée ! … C'est ma voix de scène, ça. La vraie dit : « c'est quoi ? »" },
  haunts: ['Q29', 'Q30', 'Q23', 'Q17', 'Q19', 'Q21'],
  home: { style: 'scène', text: "Une petite estrade, un rideau rose, un miroir sans ampoules. Sur le mur, douze affiches retournées. Au dos, elle écrit des paroles.", wall: '#94707c', floor: '#6e4c48', accent: '#ff7fc0' },
  decor: [["Piano de poche", 900, "Vingt-cinq touches, dont une muette. Elle la joue quand même."], ["Rideau d'étoiles", 700, "Cousu avec Hana, à partir de trois robes de scène qu'elle ne remettra pas."], ["Micro débranché", 400, "Pour dire les choses importantes."], ["Canapé de coulisses", 1100, "On y attend ensemble. C'est mieux que la scène, parfois."], ["Affiche à l'endroit", 300, "La seule. C'est elle qui l'a dessinée."]],
  events: `
# EVT101 Q01
* On a annoncé un convoi de réfugiés. Quand la porte s'ouvre, une jeune femme en veste de scène descend, sourire éclatant, main levée. Le quai la reconnaît. Un long silence.
- Bonsoir Elysium ! Je suis Luna, et je suis ravie de… d'être… là.
* Personne n'applaudit. Au fond, un homme se retourne et s'en va. Son sourire tient une seconde de trop, comme une affiche après l'orage.
Marcus: Bienvenue, mademoiselle. On va vous trouver un lit.
- Merci. C'est… Pardon. D'habitude, on me dit où me mettre.
V: Ici, c'est où vous voulez.
- Ah. D'accord. Et où est-ce que les gens veulent que je veuille ?
? Elle a gardé la main levée. Elle s'en aperçoit, et ne sait plus comment la redescendre.
> main | Lui serrer la main levée. | Vous avez serré la main levée de Luna. Ça lui a donné une raison de la redescendre.
- Oh ! Oui. Bonjour. Ça sert à ça, aussi. Bonjour. Luna. Pour de vrai.
> valise | Prendre sa valise, sans rien dire. | Vous avez porté la valise de Luna. Elle était pleine de cahiers.
- Elle est lourde, pardon. Ce ne sont pas des robes. Tout le monde croit que ce sont des robes. Ce sont des cahiers.
=
- L'homme qui est parti… il sait qui je suis.
V: Tout le monde sait qui tu es.
- Non. Lui, il sait. La dernière tournée, il y avait un message entre les chansons. « Restez chez vous. » C'était ma voix.
* Le micro du quai est allumé, tout près d'elle. Elle s'en écarte d'un pas, comme d'un chien qui a déjà mordu.
- Je peux rester quand même ?

# EVT102 Q30
* Derrière le rideau du nightclub. On lui a demandé une chanson, une seule, pour l'anniversaire de Bruno. Luna est accroupie entre deux enceintes et respire dans un sac en papier.
- Je vais très bien. C'est ma préparation. C'est très connu. C'est la méthode du sac.
V: Tu as rempli des stades.
- Il y avait une oreillette ! Quelqu'un me disait quand sourire ! « Souris, avance, souris, respire. » Là, il n'y a personne dans mon oreille, et je ne sais plus à quel moment on respire !
Roxanne: Alors, la star, ça vient ? Bruno a soufflé ses bougies deux fois.
- Dis-lui que je suis souffrante. Dis-lui que je suis morte.
Roxanne: Il va pleurer.
? Le sac en papier se gonfle et se dégonfle. L'oreillette pend à son cou, éteinte.
> oreille | Mettre l'autre bout de l'oreillette. « Respire. » | Vous avez soufflé « respire » dans l'oreillette de Luna. Elle a chanté pour Bruno. Vous n'avez rien dit d'autre.
V: Respire.
- … Et après ?
V: Après, je ne sais pas. C'est toi qui chantes.
- Oh. … Oh, c'est terrifiant. D'accord.
> rideau | Chante d'ici. Derrière le rideau. | Luna a chanté l'anniversaire de Bruno cachée derrière le rideau. Il a dit que c'était un ange. Il le croit encore.
- Sans qu'on me voie ?
V: Juste la voix.
- On ne m'a jamais demandé juste la voix.
=
* Elle chante. Ce n'est pas la voix des affiches. Elle est plus basse, un peu cassée au milieu. La salle s'est tue. Pas par politesse.
Roxanne: … Ah, d'accord. Elle sait chanter, cette peste.
- Tu as entendu ? J'ai raté la troisième phrase.
Roxanne: C'est celle-là qui était bien.
* Elle rougit, remercie, tend la main pour qu'on lui rende son sac. Bruno, de l'autre côté du rideau, demande si l'ange prend les commandes.

# EVT103 Q30
* La piste lumineuse, à deux. Rythme et reflets. Elle connaît chaque pas de chaque chorégraphie jamais inventée et vous attend au tournant avec une patience d'ange.
- Gauche, gauche, droite, tour, et là on fait un cœur avec les doigts. Non, c'est… laisse, on ne fait pas le cœur.
V: Pourquoi on ne fait pas le cœur ?
- Parce que c'est dans le contrat. « Un cœur toutes les trente-deux mesures. » J'en ai fait onze mille. J'ai calculé un soir.
* La musique s'arrête entre deux morceaux. Il y a un blanc. Elle le regarde comme on regarde une porte entrouverte.
? Le morceau suivant est une vieille chanson à elle. Le cœur tombe pile au refrain.
> grimace | Au moment du cœur, faire une grimace. | Au refrain, Luna et vous faites une grimace. C'est la nouvelle chorégraphie officielle.
* Vous tirez la langue. Elle s'arrête net. Puis elle louche.
- On a le DROIT ?
V: Toutes les trente-deux mesures.
> rien | Au moment du cœur, ne rien faire. Juste danser. | Vous avez dansé sur le refrain sans faire le cœur. Luna a pleuré un peu, en rythme.
* Trente-deux mesures. Ses mains montent toutes seules, puis redescendent. Elle danse. C'est tout.
- C'est tellement plus long, un refrain, quand on est dedans.
=
V: Tu comptais les cœurs ?
- Il fallait bien compter quelque chose.
- J'ai commencé il y a longtemps, tu sais. À vingt-trois ans, je ne sais pas ce que j'aime comme musique. Je sais ce qui marche.
V: Et là, tout de suite ?
- Là, j'aimerais quelque chose de lent. Que personne n'achèterait.
* Vous mettez quelque chose de lent. Elle danse les yeux fermés. Elle se trompe de pied et, au lieu de s'excuser, elle continue du mauvais.

# EVT104 Q29
* Duel au karaoké. D'un côté, Roxanne, veste cloutée, ampli au maximum. De l'autre, Luna, couettes roses, un petit pupitre et des feutres de couleur.
Roxanne: Règle : la salle vote. La plus forte gagne.
- La plus forte, ou la plus juste ?
Roxanne: C'est pareil.
- C'est TELLEMENT pas pareil !
* Roxanne chante. Les verres se déplacent. Quand elle a fini, elle penche la tête, du côté gauche, pour écouter la salle. Luna regarde ce mouvement. Elle pose ses feutres.
- Tu n'entends pas à droite.
Roxanne: J'entends très bien.
- Tu tournes la tête. Les basses, tu les prends avec le pied. J'ai travaillé avec des ingénieurs du son toute ma vie. Tu n'entends pas à droite.
* Le silence gèle sur place. La salle étudie le plafond.
? Roxanne a les mâchoires serrées. Luna n'a pas baissé les yeux.
> continuer | Luna, à toi. Chante. | Au duel, Luna a chanté en se plaçant à gauche de Roxanne. Personne n'a voté.
* Luna prend le micro. Puis elle traverse la scène et se met de l'autre côté. À gauche de Roxanne. Tout près. Elle chante à moitié moins fort.
Roxanne: … J'ai entendu les paroles.
- C'était le but.
> pause | Pause. Je paie ma tournée. | Vous avez offert une tournée au milieu du duel. Luna et Roxanne ont parlé une heure, elle à gauche, elle à droite.
* La salle se rue au bar avec un soulagement sonore. Elles restent sur scène, assises sur l'ampli.
Roxanne: Tu le dis à personne.
- Je ne dis que ce qu'on me demande de dire. C'est mon problème, justement.
=
Roxanne: T'as une vraie voix. T'es énervante. On dirait que tu demandes la permission à chaque note.
- Et toi, on dirait que tu les engueules.
Roxanne: Ouais. … Match nul ?
- Match nul. Tu veux m'apprendre à engueuler ?
* Une semaine plus tard, Luna emprunte à Scarlet un livre sur la langue des signes. Elle le cache sous un magazine. Le magazine est à l'envers.

# EVT105 Q23
* Le studio photo. Un écran, un projecteur, un enregistrement de sa dernière tournée. Elle a mis le son à zéro. On la voit chanter, rire, faire un cœur, dire trois mots face caméra.
- C'est là. Regarde les lèvres. « Restez chez vous. » On m'avait donné la feuille en coulisses. Je n'ai pas lu. Je lis toujours, d'habitude. J'étais fatiguée.
- J'ai demandé : c'est quoi ? On m'a dit : la météo.
* Sur l'écran, des milliers de lumières s'agitent. Elle les a figées. Elle s'approche et touche l'image, une lumière à la fois.
- Ils m'ont écoutée. C'est ça, le pire. Pour une fois, on m'a vraiment écoutée.
? Le film repart, muet. À chaque passage, elle dit les trois mots en silence, en même temps qu'elle-même.
> son | Remettre le son. Une fois. Avec elle. | Vous avez remis le son avec Luna. Une fois. Elle a entendu sa propre voix, et elle ne l'a pas reconnue.
* « Restez chez vous ! » dit la voix, joyeuse, ravissante, comme on vend un yaourt.
- Ce n'est pas moi. Ce n'est même pas ma voix. C'est… une voix qui portait mon nom.
> eteindre | Éteindre le projecteur. | Vous avez éteint le projecteur. Luna a parlé dans le noir pendant une heure.
* Noir. Sa voix, sans l'image, est un peu rauque.
- C'est mieux. Dans le noir, je ne souris pas. Tu ne peux pas le voir, mais je ne souris pas du tout.
=
V: Tu veux que je reste ?
- Oui. Je crois que je n'ai jamais posé la question à quelqu'un qui pouvait dire non.
- L'homme, sur le quai, le premier soir. Il s'appelle Yann. Sa fille avait mon affiche. Je voudrais lui parler. Je ne sais pas ce qu'on dit.
V: Peut-être rien de chanté.
- Alors je n'ai rien.
V: Tu as des cahiers.
* Elle serre contre elle le plus abîmé. Sur la couverture, au feutre, une date : la semaine de son premier contrat. Personne ne l'a jamais lu.

# EVT106 M015
* Le village sans murs, la petite radio communale. Avant le contrat, avant tout, elle avait enregistré ici une chanson avec une guitare prêtée. La bande a peut-être survécu.
- C'est dans le placard. Troisième étagère. Monsieur Faure rangeait par ordre d'envie, pas par ordre alphabétique.
Yuki: Il y a du brouillard. Et quelque chose qui y marche. Prenez moins de temps que vous n'en voulez.
* La bande est là. Une boîte à biscuits, une étiquette : « LUNA (la petite de la poste). Belle voix. Triste. À revoir. »
- « Triste. » Il avait écrit triste ! Et le mois d'après, on m'a dit : « On va enlever le triste. »
? Dehors, la cloche d'alerte est tombée. Les gens du village n'ont pas entendu Yuki. Et l'émetteur, dans le coin, a encore un voyant vert.
> antenne | Le micro marche. Préviens-les. | Luna a prévenu tout un village au micro, avec sa vraie voix. Cette fois, ils sont sortis à temps.
- Moi ? Au MICRO ? Pour dire aux gens ce qu'ils doivent… Non. Non, je ne peux pas.
V: Dis-leur la vérité. Rien d'autre.
- … Ici Luna. Ce n'est pas la météo. Sortez. Sortez tous, maintenant, vers le wagon. S'il vous plaît, croyez-moi. Je suis là, moi aussi.
> porte | On y va de porte en porte. Avec moi. | Vous avez frappé à dix-neuf portes avec Luna. Elle disait son prénom à chaque fois.
* Dix-neuf portes. À chacune, elle dit : « Bonjour, je m'appelle Luna, il faut venir. » À la onzième, elle ne s'excuse plus.
- Il en reste combien ?
V: Huit.
- Alors on COURT ! Sasha ne doit jamais le savoir !
=
Yuki: Tout le monde est à bord. Je n'ai eu à dégainer que deux fois. C'était une très belle diction.
- Ils m'ont écoutée.
Yuki: Oui.
- Ils m'ont écoutée et ils sont VIVANTS.
* Elle serre la boîte à biscuits. Elle rit, elle pleure, et sa voix se casse exactement là où Monsieur Faure avait écrit « triste ».

# EVT107 Q14
* Un rideau rose, une petite estrade, et au mur, douze affiches retournées. Sur l'envers, tout blanc, des paroles, des ratures, des taches de thé.
- C'est du très beau papier. Ils ne regardaient pas à la dépense. Fais attention, la septième n'est pas sèche.
V: Tu écris au dos de toi-même.
- … Oh. Je vais te la voler, celle-là. Je peux ? Je la mets sur la huit.
* Sur l'estrade, il y a un micro. Le fil ne va nulle part. Elle s'assoit au pied, pas dessus.
- C'est Mei qui m'a fait la boîte à musique. Celle-ci, tu vois, elle joue seulement si on est deux dans la pièce. Elle a mis un capteur. Elle a dit : « Pour que tu n'aies pas à demander. »
? Le micro débranché vous attend, un peu de travers.
> micro | S'asseoir près d'elle, et dire quelque chose au micro mort. | Vous avez dit une chose vraie dans le micro débranché de Luna. Elle ne l'a pas répétée. Elle a rougi.
* Vous le dites. Ça ne va nulle part. Ça va jusqu'à elle.
- C'est ça, le principe. On dit la chose et personne ne la vend. À moi.
> septieme | Lis-moi la septième. | Vous êtes la première personne à avoir entendu la septième affiche. Elle parlait d'une valise.
- Elle n'est pas finie. Elle est maladroite. Elle dit : « J'avais des robes dans la tête et des cahiers dans la valise. »
V: Elle est belle.
- Elle ne marchera jamais. … C'est ce que je préfère chez elle.
=
V: Les autres affiches, tu les gardes ?
- Il m'en reste cinq. Après, il faudra que je devienne quelqu'un d'autre au dos.
- Yann est venu. Le monsieur du quai. Il a lu la quatre. Il n'a rien dit. Il a demandé un crayon, et il a corrigé un mot.
V: Lequel ?
- J'avais écrit « désolée ». Il a mis « là ».
* La boîte à musique tourne. Elle appuie sa tête contre le mur, sous la quatrième affiche. On peut lire la phrase, maintenant. « Je suis là. »

# EVT108 Q35
* Starlight Show, au cinéma. Une soirée à la bougie, sans amplis : la consigne est de Luna. Roxanne a apporté une guitare sèche et une moue.
Roxanne: Une guitare en bois. Sans prise. On dirait un meuble.
- Tu verras, on entend les doigts.
Roxanne: MOI, j'entendrai pas les doigts.
- Si. Assieds-toi là. Mets ta main sur la caisse. Non, à plat.
* Luna chante. Et, en même temps, ses mains se mettent à parler. Des signes lents, un peu maladroits, chaque mot posé dans l'air. Roxanne ne bouge plus.
Roxanne: … Depuis quand tu sais faire ça ?
- Trois mois. Scarlet me fait réciter. Je mélange « étoile » et « fromage ».
? Au deuxième couplet, elle hésite. Un signe lui échappe. La salle entière la regarde.
> fromage | Faire « fromage » depuis le premier rang. | Vous avez signé « fromage » du premier rang. Toute la salle a chanté qu'il y avait des fromages dans le ciel.
* Vous faites « fromage ». Elle éclate de rire en pleine note. Le public le refait. Quarante personnes chantent un ciel plein de fromages.
Roxanne: Arrêtez. C'est ridicule. Refaites-le.
> attendre | Attendre avec elle. Le blanc est beau. | Vous avez laissé un blanc au milieu de la chanson de Luna. C'était la plus belle mesure.
* Quatre secondes de blanc. Personne ne tousse. Puis sa main retrouve « étoile », et tout le ciel revient.
- Pardon. Je n'ai pas l'habitude du silence. Il est grand.
=
Roxanne: Tu me l'as faite à gauche ET en gestes. J'ai tout eu. J'ai tout eu, Luna, même les virgules.
- J'ai fait des virgules ?
Roxanne: T'as les virgules dans les épaules.
* À la fin, personne n'applaudit. Toutes les mains se lèvent et tournent dans la lumière des bougies, comme des feuilles : c'est comme ça qu'on applaudit pour celles qui n'entendent pas. Elle leur avait appris en secret.

# EVT109 Q30
* Deux heures du matin, la salle vide. Elle vous a demandé de venir « pour un essai de voix ». Il n'y a ni micro, ni piano. Il y a deux chaises, sur la scène, face à face.
- Je n'ai jamais chanté pour une seule personne. Je crois que je ne l'ai jamais fait parce qu'on ne peut pas tricher. Il n'y a pas de derniers rangs.
V: Je peux me mettre au fond.
- Non. S'il te plaît. Là.
@ami
- J'ai écrit une chanson. Elle ne parle pas d'amour, tout le monde va être déçu. Elle parle de quelqu'un qui porte ta valise sans demander ce qu'il y a dedans.
? Elle ferme les yeux. Les rouvre. Elle a oublié la première phrase.
> premiere | « J'avais des robes dans la tête… » | Vous avez soufflé la première phrase de sa chanson à Luna. Votre nom est au générique.
- « … et des cahiers dans la valise. » Oui. Oui ! Tu la savais ?
V: Tu la chantes sous la douche.
- Elle est SECRÈTE !
> rire | Tu peux aussi me la raconter. | Luna vous a raconté sa chanson au lieu de la chanter. Elle s'est mise à la chanter au milieu, sans s'en apercevoir.
- Te la raconter ? Alors, c'est quelqu'un qui arrive quelque part, et personne n'applaudit, et…
* Au milieu d'une phrase, la voix monte. Elle ne s'en est pas aperçue. Vous ne dites rien.
=
- Quand on est une idole, on a des millions de gens. Je crois que je n'avais jamais eu une amie. Un ami. Quelqu'un. On dit comment ?
V: Quelqu'un, c'est bien.
- Alors voilà, tu es mon quelqu'un. Ce n'est pas une métaphore, ne le mets pas sur un tee-shirt.
V: Je ferai broder.
* Elle fait un cœur avec les doigts. Elle regarde ses mains, étonnée. « Celui-là, il n'était pas dans le contrat », dit-elle.
@romance
- J'ai chanté quarante-deux chansons d'amour. On me disait : pense à quelqu'un. Je n'avais personne, alors je pensais à un sandwich.
V: À un sandwich ?
- Il était très bon ! … Et là, j'en ai écrit une. Et ce n'est pas un sandwich. C'est toi. Voilà. Elle est à toi. Rien ne t'oblige à l'aimer. Ni la chanson, ni…
? Elle a les deux mains sous les cuisses, pour qu'elles ne fassent pas de bêtises.
> chante | Chante-la-moi. | Luna vous a chanté la seule chanson d'amour qu'elle ait écrite. Il n'en existe pas d'enregistrement.
* Elle chante. C'est court, un peu bancal, et la voix se casse au milieu. Quand elle a fini, il n'y a pas de derniers rangs où regarder.
V: C'est oui. À la chanson. Et au reste.
> sandwich | C'est mieux qu'un sandwich ? | Vous avez demandé à Luna si vous étiez mieux qu'un sandwich. Elle a répondu : « D'un cheveu. »
- D'un cheveu. Il y avait des cornichons.
V: Je peux concurrencer des cornichons.
- … C'est un oui ? C'est un oui avec des cornichons ?
V: C'est un oui.
> non~ | Elle est belle, ta chanson. Garde-la pour quelqu'un qui dira oui. | Luna vous a offert une chanson, et vous la lui avez rendue. Elle a changé une seule rime.
- … D'accord. C'est la première fois qu'on me dit non sans m'envoyer d'avocat.
V: Tu fais ta voix d'affiche ?
- Non. Écoute bien. C'est la vraie. Elle tremble un peu, là, au milieu. Mais elle tient la note.
V: Elle la tient très bien.
- Je vais la garder. Les chansons tristes, ça se vend… non. Je ne la vendrai pas. Je vais la chanter le mardi, pour moi, avec des cornichons.
* Elle sort un carnet, barre un mot, en écrit un autre au-dessus. Puis elle se pousse, pour que vous ayez de la place sur l'estrade.
- « Toi » rimait avec « moi ». J'ai mis « toit ». C'est mieux. On habite dessous, quand même.
=
- J'ai des conditions. Personne ne décide pour nous. Ni toi pour moi, ni moi pour te faire plaisir. Et si je prends ma voix d'affiche, tu m'arrêtes.
V: Comment ?
- Fais « fromage ».
[adulte] * Elle se penche. Elle s'arrête à deux centimètres. « Je respire à quel moment ? » demande-t-elle. Vous dites : « Quand tu veux. » Elle vous embrasse, et oublie complètement de respirer.
[sobre] * Elle se penche. Elle s'arrête à deux centimètres. « Je respire à quel moment ? » demande-t-elle. Vous dites : « Maintenant. » Elle respire, et pose son front contre le vôtre. Il n'y a pas de projecteur. Il y a une veilleuse.

# EVT110 Q05
* La grande antenne du commandement. Elysium émet ce soir sur toutes les fréquences encore vivantes. Il faut une voix. Marcus a proposé la sienne. Tout le monde a regardé Luna.
- La dernière fois que j'ai parlé à tout le monde en même temps, des gens sont morts.
Marcus: La dernière fois, on vous avait donné la feuille.
Roxanne: Et là, y'a pas de feuille. Y'a moi, avec un meuble en bois.
* Yann est là, près de la porte. Il ne dit rien. Il tient l'affiche numéro quatre, roulée sous le bras.
@ami
? Le voyant rouge s'allume dans dix secondes. Elle vous cherche des yeux.
> respire | Lever la main : « Respire. » | Avant le grand direct, vous avez rappelé à Luna de respirer. Elle l'a dit à l'antenne.
* Vous levez la main. Elle hoche la tête. Le voyant s'allume.
- Bonsoir. On vient de me dire de respirer. Je vous le conseille aussi. Respirez.
> fromage | Faire « fromage », tout doucement. | Luna a commencé le grand direct par un fou rire. Des gens ont répondu de quatre villes.
* Elle éclate de rire à l'instant précis où le voyant s'allume. Des milliers de radios, dans la nuit, entendent d'abord quelqu'un rire.
- Pardon ! Pardon. Bonsoir. C'est quelqu'un qui m'a parlé de fromage.
=
- Je m'appelle Luna. Un jour, je vous ai dit de rester chez vous. C'était faux. Je ne savais pas. J'aurais dû lire la feuille. Ce soir, il n'y a pas de feuille.
- Cette chanson, je l'ai écrite moi-même. Elle dit où nous sommes. Elle dit qu'il y a de la soupe. Elle dit : si vous pouvez, venez.
* Elle chante. Triste, un peu. Belle. À revoir. Au troisième couplet, un voyant s'allume sur la carte. Puis deux. Puis onze.
Yann: … Elle aurait aimé celle-là. Ma fille.
- Je peux… vous me direz son nom ? Pour la prochaine ?
Yann: Élodie. Avec un accent. Elle y tenait.
* Le lendemain, un premier convoi arrive. Le quai la reconnaît. Et cette fois, sur le quai, c'est elle qui porte les valises.
@romance
? Le voyant rouge dans dix secondes. Elle vous tient la main, sous la table, là où aucune caméra n'a jamais regardé.
> tenir | Garder sa main pendant tout le direct. | Vous avez tenu la main de Luna sous la table pendant tout le direct. Elle signait de l'autre.
- Ne lâche pas.
V: Tu as besoin des deux pour signer.
- Je ferai avec une. Roxanne me comprendra. Elle comprend toujours.
> lacher | Lâche-la. Tu en auras besoin. Je reste là. | Luna a chanté et signé à deux mains, devant tout le pays. Vous étiez à un mètre. Elle le savait.
- Et si je tombe ?
V: Tu continues du mauvais pied.
- … J'adore le mauvais pied.
=
- Bonsoir. C'est Luna. Il n'y a pas de feuille, ce soir. Cette chanson, je l'ai écrite moi-même. Elle dit : venez. Il y a de la lumière.
Roxanne: Les virgules, dans les épaules.
- Je sais !
* La carte s'allume, point par point, comme des téléphones dans un stade. Elle ne sourit pas. Elle est radieuse. Ce n'est pas du tout pareil.
* Très tard, derrière le rideau d'étoiles, la boîte à musique tourne : vous êtes deux dans la pièce.
- J'ai fini la septième. Je l'ai mise à l'endroit. Tu veux l'entendre ?
V: Au micro débranché.
- Non. À l'oreille.
[adulte] * Elle vous la chante à l'oreille, tout bas, avec les virgules. Elle ne termine pas le dernier couplet. La boîte à musique, délicate, s'arrête d'elle-même.
[sobre] * Elle vous la chante tout bas, avec les virgules. Au dernier couplet, elle bâille. La boîte à musique, délicate, s'arrête d'elle-même. Vous éteignez la veilleuse en partant, et elle fredonne la fin à travers la porte.
`,
  talks: `
Je peux te poser une question idiote ? C'est quoi, ta chanson préférée ? | Celle que tu fredonnes. => Je fredonne ? Quand ? Oh non. Laquelle ? | Je n'y connais rien. => Oh, tant mieux ! Tu vas tout découvrir ! J'ai deux cents heures devant nous.
Sasha veut que je coure trois tours. J'ai proposé de les chanter. | Elle a accepté ? => Elle a dit : « En courant. » Elle est diabolique. | Cours-en un. => J'en ai fait un demi. J'ai salué au virage. L'habitude.
Quelqu'un m'a demandé un autographe. J'ai signé « Luna ». Et j'ai réfléchi une heure à ce que ça voulait dire. | Et ? => C'est court. C'est joli. Ça me va, finalement. Je le garde. | Il était content ? => Il voulait que je signe un bon de livraison.
J'ai appris « pomme de terre » en signes. C'est très utile. C'est faux, mais c'est très beau. | Montre. => Voilà. Avec le poignet. On dirait que je console un caillou. | Et Roxanne ? => Elle m'a répondu : « purée ». On a un dialogue !
Avant, on choisissait ma couleur de cheveux par sondage. | Et le rose ? => 61 %. … Mais je l'aime ! Pour de vrai ! J'ai revoté toute seule. Unanimité. | Tu changerais ? => Peut-être un jour. Un mardi. Sans prévenir personne. Quel luxe.
Il y a une dame, à la cantine, qui m'a dit : « Vous chantiez mieux avant. » | Ça t'a blessée ? => J'ai cru. Et puis je lui ai dit : « Non, madame. » Poliment ! J'ai dit NON ! | Elle a tort. => Elle a le droit. C'est ça qui est nouveau. Elle a le droit et je dors quand même.
Quand tu m'écoutes, tu penches un peu la tête. Comme les gens qui lisent. | C'est mal ? => Non. On m'a beaucoup regardée. Lue, jamais. | Tu écris petit. => Il faudra t'approcher, alors.
J'ai écrit trois lignes ce matin, et je les ai trouvées bien. Sans demander à personne. | Lis-les-moi. => Non. … Ha ! Tu as vu ? J'ai dit non ! Demain. | Bravo. => Merci ! C'est ma première critique favorable !
`
};
