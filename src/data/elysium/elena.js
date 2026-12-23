// Elena — s'accorder à soi ce qu'elle accorde aux moteurs.
export default {
  love: ['G08', 'G05', 'G24'], like: ['G15', 'G06', 'G21', 'G18'],
  thanks: { love: "Oh ! Oh, il faut que je m'essuie les mains. Attends. Non, ça va, je le prends avec les coudes. Merci !", like: "C'est pour moi, ou c'est pour réparer ? Pour moi ? Ah bon. Eh bien. Oh.", meh: "Ah, c'est… il y a sûrement une pièce utile dedans. Je le garde entier, promis. Pour l'instant." },
  haunts: ['Q03', 'Q02', 'Q01', 'Q16', 'Q15', 'Q36'],
  home: { style: 'atelier', text: "Un demi-wagon, avec les roues. Des plans sur papier d'emballage, un lit suspendu à un palan, et douze objets cassés qui attendent leur tour dans des boîtes étiquetées.", wall: '#7c6248', floor: '#55402e', accent: '#ff9a3c' },
  decor: [["Palan de chevet", 450, "Pour monter le lit, le petit déjeuner et, une fois, le chat."], ["Lampe-piston", 600, "Un piston de locomotive qui a pris sa retraite et une ampoule."], ["Mur d'outils", 900, "Chaque outil a son ombre peinte. L'ombre du marteau est vide depuis juin."], ["Fauteuil de conducteur", 1100, "Il se règle en onze positions. Dix sont confortables."], ["Sac en papier encadré", 300, "Le tout premier plan du wagon armé. Il sent encore le croissant."]],
  events: `
# EVT041 Q03
* Deux jambes dépassent de sous une tourelle. On entend une voix douce, pressante, presque tendre.
- Tiens bon, ma grande. Je sais, ça tire. C'est normal. Encore un quart de tour et c'est fini.
V: Bonjour ?
- Je parlais au moteur ! Enfin, bonjour aussi ! À toi ! Bonjour à toi !
* Un choc. Elle s'est redressée trop vite. Elle ressort avec une tresse pleine de copeaux, des gants deux fois trop grands et une main tendue, noire jusqu'au coude.
- Elena. C'est moi, les wagons. Enfin, ce n'est pas MOI, les wagons, je les ai juste… Tu as vu le premier ? Il est au bout du quai. Il est timide.
V: C'est toi qui as inventé les tourelles sur rail ?
- C'était sur un sac en papier. Il y avait un croissant dedans. J'ai eu l'idée pendant le croissant.
? La main est toujours tendue. Elle vient de voir dans quel état elle est.
> serrer | Serrer la main, graisse comprise. | Vous avez serré la main d'Elena. La trace est partie au bout de neuf jours.
- Oh ! Tu l'as fait. Les gens me donnent le coude, d'habitude. Ou un chiffon. Ça ne part pas, tu sais. Je suis tellement désolée. Bienvenue !
> moteur | Et elle, elle s'appelle comment ? | Vous avez demandé le nom de la tourelle avant celui des outils. Elle s'appelle Josette.
- Josette. Josette, voici la personne qui dit aux trains où aller. Fais bonne impression.
* La tourelle lâche un jet de vapeur.
- Elle t'aime bien.
=
- Si tu entends un bruit bizarre quelque part, n'importe où, tu viens me chercher. Même la nuit. Même si c'est toi qui le fais.
V: Même si c'est moi ?
- Surtout si c'est toi. Les gens, on les répare toujours trop tard. J'ai remarqué ça.

# EVT042 Q08
* La décharge de l'entrepôt a la hauteur d'une maison. Elena l'escalade avec une lampe entre les dents et un sac vide sur le dos.
- 'egarde ! Un al'erna'eur ! … Pardon. Regarde ! Un alternateur !
Dimitri: C'est de la ferraille. Je te la vends dix crédits.
- C'est de la ferraille ou c'est dix crédits ?
Dimitri: C'est de la ferraille à dix crédits.
* Elle sort des choses, les tourne sous la lampe, leur trouve une raison de vivre. Un grille-pain. Une aile de ventilateur. Une boîte à musique sans musique.
- Il ne lui manque qu'une dent, à celle-là. Une dent sur soixante. On ne jette pas quelqu'un pour une dent.
? Au sommet du tas, il ne reste de la place que pour une chose dans le sac.
> musique | La boîte à musique. | Vous avez sauvé la boîte à musique. Il lui manque une dent, et tout le monde attend la note.
- Oui ! On lui refait la dent ? Ou on la laisse ? On pourrait la laisser. Comme ça on saura toujours que c'est elle.
Dimitri: C'était douze crédits, celle-là.
> grillepain | Le grille-pain. J'ai faim. | Le grille-pain sauvé avec Elena fait désormais des toasts et, parfois, de la lumière.
- Tu es quelqu'un de concret, j'aime bien. Il va faire des toasts magnifiques. Et un peu de foudre, au début.
Dimitri: Je vends aussi le beurre.
=
- Ma mère disait que je ramenais tout à la maison. Les chats, les vis, un facteur, une fois. Il avait l'air perdu.
V: Et tu ne jettes jamais rien ?
- Jamais. Tu imagines, être presque bon, et qu'on te jette quand même ?
* Elle a dit ça en regardant ses gants. Ils sont trop grands. Vous n'avez pas encore demandé à qui ils étaient.

# EVT043 Q02
* Deux draisines à pédales, un tunnel désaffecté, un tableau de scores. Elena a gonflé la sienne avec un moteur de sèche-cheveux et une foi inébranlable.
- Trois tours. Interdiction de pousser. Interdiction de prier. Bruno arbitre.
Bruno: J'ai parié sur le sèche-cheveux.
Carmen: Je peux jouer ? J'ai déjà gagné, mais je peux jouer ?
* Le premier tour est à Carmen. Le deuxième aussi. Au troisième, la draisine d'Elena se met à fumer, et Elena se met à lui parler.
- Allez, ma belle, encore un virage, après je te repeins, je te repeins de la couleur que tu veux…
? Vous êtes juste derrière elle. La fumée vire au noir. La ligne est à quarante mètres.
> pousser | Pousser sa draisine avec la vôtre. | Vous avez poussé Elena jusqu'à la ligne. C'était interdit et c'était parfait.
Bruno: C'est interdit !
- Ça ne pousse pas, ça accompagne ! C'est de la compassion mécanique !
Carmen: Je suis arrivée depuis un moment. Je dis ça pour l'ambiance.
> arreter | Arrête-la, Elena. Elle a mal. | Elena a arrêté sa draisine à quarante mètres de l'arrivée. Elles ont fini à pied, toutes les deux.
- … Tu l'as entendue aussi ? Tu as raison. Tu as raison, pardon, pardon ma belle. On finit à pied.
* Elle la pousse à la main jusqu'à la ligne, et le public du tunnel, soit onze personnes et un chat, l'applaudit debout.
=
- Dernière. Mais entière. Moi, je compte comme ça.
Carmen: La prochaine fois, je te prête mon moteur. Tu me le rendras mieux.
- C'est exactement ce que je fais aux moteurs, oui.
V: Tu as mal au poignet ?
- Moi ? Non. Regarde plutôt son carburateur, le pauvre.
* Elle a une brûlure sur le poignet, sous le gant. Elle ne l'a pas dit. C'est la draisine qu'elle a soignée en premier.

# EVT044 Q10
* Un générateur au milieu de la pièce. À gauche, Elena et une clé. À droite, Mei et un catalogue de pièces neuves. Entre les deux, la tension d'un duel au soleil.
Mei: On remplace le bloc. Onze minutes.
- On le répare. Il a trente ans de service, on ne lui dit pas merci avec un tournevis !
Mei: Elena, il a une fissure.
- Moi aussi j'ai des fissures !
Mei: … Où ça ?
- C'est une façon de parler. Chronomètre !
? Elles vous collent un chronomètre dans la main, puis une pièce dans l'autre. On vous demande, apparemment, de choisir un camp.
> reparer | Passer la clé à Elena. | Vous avez aidé Elena à réparer. Quarante minutes, une fissure refermée, et un générateur qui ronronne plus bas.
- Là, sens. Pose la main. Il chauffe d'un côté. Il compense. Les blessés compensent toujours. On va lui apprendre à arrêter.
Mei: Dix-huit de plus que moi. Mais écoute-le… Il est plus grave. Il est mieux.
> remplacer | Passer le bloc neuf à Mei. | Vous avez aidé Mei à remplacer. Elena a gardé l'ancien bloc. Il lui sert de chaise.
Mei: Onze minutes. Personne n'a souffert.
- Et lui ? Lui, là, par terre ? … Je le prends. Il fera un tabouret. Il a le droit à une retraite.
Mei: Oh. C'est une bonne idée, une retraite. Je n'y avais jamais pensé.
=
Mei: Comment tu sais quand on ne peut plus réparer ?
- Je ne sais pas. J'attends qu'il me le dise. Personne ne me l'a encore dit.
Mei: Moi, quand je remplace, c'est pour ne pas regarder.
- Et moi, quand je répare, c'est pour ne pas m'arrêter.
* Elles restent toutes les deux assises devant le générateur, côte à côte. Il ronronne. On dirait qu'il fait semblant de ne pas avoir entendu.

# EVT045 Q03
* L'atelier, deux heures du matin. Elena répare un moteur qui marche. Elle le démonte, le remonte. La boîte à outils est ouverte, et ses mains sont nues pour la première fois.
V: Elena. Il fonctionne, ce moteur.
- Oui. Je vérifiais. Ça va, moi, va te coucher.
* Ses gants sont sur l'établi. À l'intérieur du poignet, un nom cousu : « MARTIN ».
- C'était mon chef de ligne. Il m'a tout appris. Au dernier jour de la ligne douze, un essieu a lâché. Je l'avais contrôlé la veille.
- J'avais noté : « à revoir demain ». Il y avait marqué demain. Il est parti avec le train, demain.
? Elle resserre un boulon déjà serré. La clé tremble un peu.
> demain | Tu l'as noté, Elena. Tu l'avais vu. | Vous savez ce qu'Elena avait noté la veille : « à revoir demain ».
- Je l'avais vu, et je suis allée dormir. J'étais fatiguée. Tu te rends compte ? J'étais juste fatiguée.
V: Si un moteur te disait ça, tu lui répondrais quoi ?
- Je lui dirais de refroidir. Je lui dirais… Oh, ce n'est pas du jeu.
> cle | Lui prendre doucement la clé des mains. | Vous avez pris la clé des mains d'Elena. Elle vous l'a laissée.
* Elle serre une seconde, puis elle lâche. Ses mains sont pleines de petites brûlures. Certaines ont plusieurs jours.
- Je sais. Je sais. Je répare d'abord les autres. C'est une question de priorité.
V: Et toi, tu passes quand ?
- … Demain. Oh, non. J'ai dit demain.
=
- Je demande pardon aux machines quand elles cassent, parce qu'elles, au moins, elles ne me répondent pas « ce n'est rien ».
V: Ce n'est pas rien. Et ce n'est pas toi.
- Tu peux le redire ? Moins vite ? Comme si j'étais vieille et que je faisais du bruit ?
* Vous le redites. Puis vous allez chercher la trousse de Rebecca. Elle s'endort au milieu du deuxième pansement, la joue sur le moteur qui marche.

# EVT046 M007
* La ligne douze, sous la ville. Le train est encore là, couché contre la paroi, comme un grand animal qui se serait endormi.
- Bonjour. C'est moi. Je suis en retard.
Sasha: J'ai trois cents mètres de tunnel propre et une horde qui s'échauffe. Tu as un quart d'heure, championne !
* Elle est venue chercher un compresseur, a-t-elle dit au briefing. Elle passe devant le compresseur sans le voir. Elle va à l'essieu.
- Regarde la cassure. Elle est ancienne. Elle est à l'INTÉRIEUR. Personne n'aurait pu… Je l'avais vue à l'oreille. J'avais entendu quelque chose. Personne d'autre n'avait rien entendu.
V: Tu l'avais entendue la première.
- Et j'ai écrit demain. Oui. Mais ce n'était pas un oubli. C'était un pressentiment.
? Dans la cabine, une casquette de chef de ligne. Et le compresseur, à l'autre bout de la rame. Le temps, lui, ne se répare pas.
> casquette | Va chercher la casquette. Je prends le compresseur. | Elena est revenue avec la casquette de Martin. Le compresseur, c'est vous qui l'avez porté.
- Il pèse soixante kilos !
V: Alors dépêche-toi de revenir m'aider.
> essieu | Prends un morceau de l'essieu. Pour l'avoir vu. | Un éclat de l'essieu de la ligne douze est posé sur l'établi d'Elena, bien en vue.
- Pour l'avoir vu. Oui. Comme ça, quand je me raconterai des histoires, il me dira la vraie.
Sasha: Le compresseur, vous comptez le prendre aussi, ou c'était une sortie culturelle ?
=
Sasha: On y va, on y va, on y va !
- Attends ! Une seconde !
* Elle pose sa main nue sur la tôle du train couché, bien à plat.
- Tu as très bien tenu, ma grande. Repose-toi. Je m'occupe de la suite.

# EVT047 Q14
* Sa chambre est la moitié arrière d'un wagon de 1961. L'autre moitié est « en convalescence ». Elle vous fait entrer par la porte de service, parce que la porte principale « boude ».
- Fais comme chez toi ! Assieds-toi ! Pas là, il est en observation. Là non plus. Lui, oui, lui il est guéri.
* Contre la cloison, douze boîtes. Sur chacune, une étiquette : « grille-pain, opération mardi », « radio, elle fait sa timide ». La douzième dit seulement « Elena ».
V: C'est quoi, la douzième ?
- Oh ! Celle-là, c'est rien. C'est des trucs à moi à réparer. Des trucs de… moi. Il y a les rendez-vous de Rebecca. Des chaussettes. Une lettre que je n'ai pas écrite.
V: Elle attend depuis quand ?
- C'est la première que j'ai remplie.
[42=musique] * La boîte à musique est sur l'étagère. Elle joue ses cinquante-neuf notes et saute la soixantième, comme on enjambe une flaque.
[42=grillepain] * Le grille-pain fait un éclair, puis un toast. Elle vous le tend sans se retourner.
? La boîte est entre vous deux. Elle la regarde comme on regarde le téléphone.
> ouvrir | On l'ouvre ensemble. Une chose, ce soir. | Vous avez ouvert la douzième boîte avec Elena. Vous avez commencé par les chaussettes.
- Une chose. Les chaussettes, alors. Je ne suis pas prête pour la lettre.
V: Les chaussettes, c'est très bien.
- C'est la première fois que quelqu'un vient m'aider sur ce modèle-là.
> avancer | La remettre en haut de la pile. Avant le grille-pain. | La boîte « Elena » est passée devant toutes les autres.
- Avant ? Mais le grille-pain est programmé pour mardi !
V: Il comprendra.
- … Il dit qu'il comprend. Il est mieux élevé que moi.
=
- Je dors sur le palan, là-haut. On entend les trains dans la chaîne. Quand un bogie a mal, je le sais avant Marcus.
V: Et quand c'est toi ?
- Ça grince. J'ai mis de l'huile. … Ah. Tu veux dire en vrai.
* Elle rit, elle s'essuie le nez, elle se met du cambouis sur la joue. Elle vous raccompagne par la porte principale. Elle ne boudait pas. Elle attendait juste qu'on la pousse.

# EVT048 Q02
* Défilé au garage. Rose a fourni les tissus, Elena les boulons. Le podium est un pont élévateur, ce qui rend les entrées spectaculaires et les sorties lentes.
Rose: Je veux du drapé ! Je veux de l'audace ! Je veux que quelqu'un arrête ce compresseur !
- C'est lui qui fait la musique !
* Sasha ouvre en robe de courroies. Bruno suit en gilet de joints toriques, et il est magnifique, et il le sait. La dernière tenue reste sur le mannequin.
Rose: Et celle-ci ? Qui porte celle-ci ?
- Ah. C'est la mienne. Enfin, c'est moi qui l'ai faite. Je ne la mets pas, moi. Je suis derrière.
* Une robe en toile de parachute orange, avec des coutures de laiton. Elle est superbe. Elle est exactement à sa taille.
? Le public tape du pied. Elena s'est déjà cachée derrière un pneu.
> pneu | S'accroupir derrière le pneu avec elle. | Vous avez rejoint Elena derrière le pneu. Elle est sortie de l'autre côté, en orange.
V: Belle vue, d'ici.
- Hein ? On voit surtout des chaussures.
V: Tu sais ce que tu dis d'une machine qu'on garde sous une bâche ?
- … Que c'est du gâchis. Oh, tu es vraiment pénible. Tiens-moi ma clé.
> annoncer | Annoncer au micro : « Et maintenant, l'ingénieure ! » | Vous avez annoncé Elena au micro. Il n'y avait plus moyen de reculer, et le pont montait.
V: Et maintenant, l'ingénieure en personne !
- NON ! Oh non ! Régul ! Je vais t'huiler les escaliers !
=
* Le pont monte. Elle est debout dessus, orange et laiton, une tache de graisse sur la clavicule, éblouie par ses propres projecteurs.
Rose: Voilà. Voilà. La fin du monde n'excuse pas l'ourlet, et ça, mesdames et messieurs, c'est un ourlet.
- On me voit ? Vous me voyez, là ?
V: On te voit très bien.
- C'est haut. C'est joli, vu d'en haut. Je crois que je vais rester un petit peu.

# EVT049 Q01
* Le premier wagon armé, au bout du quai. Elena a mis deux coussins sur l'affût et une couverture. Elle a aussi mis des chaussures propres, et elle les regarde comme des étrangères.
- C'est ici que ça a commencé. Le wagon. J'avais envie d'être là pour te dire un truc.
- J'ai écrit la lettre. Celle de la boîte. Elle était pour Martin. Elle disait : je suis allée dormir, et j'avais le droit.
V: C'est une belle lettre.
@ami
- Et après je me suis rendu compte que je voulais la lire à quelqu'un. Et que je savais à qui. Et que c'était facile. Rien n'est jamais facile du premier coup, d'habitude ça grippe !
? Elle tient la lettre dans ses mains nues. Les gants sont posés sur l'affût, bien à plat, l'un sur l'autre.
> lis | Lis-la-moi. | Elena vous a lu sa lettre à Martin, sur le premier wagon.
- D'accord. C'est court, tu verras.
- « Cher Martin. C'est Elena. Je suis allée dormir. » … Attends, je recommence, j'ai de la poussière dans la voix.
> entretien | Et je m'inscris pour l'entretien régulier. | Vous êtes responsable de l'entretien d'Elena. Révision toutes les semaines, avec gâteau.
- L'entretien ? De moi ? Toutes les semaines ? Il faut un carnet ! Il faut des tampons !
V: Il faut surtout un gâteau.
=
- Tu sais, un moteur, quand il a un bon mécano, il fait des bruits différents. Il se détend. Je suis en train de faire ce bruit-là. Ne te moque pas.
V: Je l'entends. Il est très beau.
- Merci. Merci d'être mon mécano. Moi, je suis le tien, tu sais ? Depuis Josette.
* Elle vous offre une vis. C'est la première du premier wagon. « Il peut s'en passer, dit-elle. Il a trouvé son équilibre. »
@romance
- Et après j'ai eu un autre truc à dire, et celui-là je ne pouvais pas l'écrire, parce que ça concerne quelqu'un qui est assis sur mon coussin.
* Elle rougit sous le cambouis. Il y en a toujours un peu. C'est peut-être un grain de beauté.
- Mon cœur fait un bruit bizarre. J'ai cherché. C'est quand tu descends l'escalier. Tu as un pas. Je le reconnais. Et ça cogne.
? Elle a dit « s'il te plaît », très bas, à personne en particulier. Peut-être au wagon.
> ecouter | Venir écouter le bruit bizarre, si elle veut bien. | Vous avez posé l'oreille contre le cœur d'Elena, avec sa permission. Rien à réparer.
- Oui. Oui, tu peux.
V: C'est régulier. C'est rapide. Rien à réparer.
- Rien ? Rien du tout ? Oh, c'est terrible. Je vais devoir le laisser comme ça.
> pareil | Chez moi, ça cogne à chaque clé qui tombe. | Vous avez avoué à Elena que votre cœur cogne quand une clé tombe.
- Oh. J'en fais tomber beaucoup.
V: J'ai remarqué.
- J'en faisais tomber exprès, des fois. Quand tu passais. … Voilà. C'est dit. Je n'ai plus aucun secret.
> non~ | Je crois que ça ne cogne pas pareil chez moi. Mais ton coussin est à côté du mien. | Vous avez dit non à Elena. Elle a gardé le bruit bizarre, et vous avez gardé le coussin.
- Ah. Bon. D'accord. C'est pas grave. Enfin si, c'est un peu grave, mais c'est grave comme une vis de trop, tu vois ? Ça roule quand même.
V: Tu veux que je m'en aille ?
- Non ! Non, reste là. J'ai fait des sandwichs. J'en ai fait pour deux, et ils sont pour deux amis aussi, les sandwichs. Ils s'en fichent.
* Elle mange le sien sans rien dire pendant une minute entière. Puis elle s'essuie les yeux avec le mauvais torchon et se met de l'huile partout.
- Je suis contente de l'avoir dit. J'avais peur que ça casse quelque chose. J'ai écouté : rien n'a cassé.
V: Je viens pour la révision, la semaine prochaine ?
- Avec le gâteau. C'est dans le contrat.
=
- Alors, conditions : si je répare tout sauf moi, tu me le dis. Et on ne jette rien. Même les disputes. On les répare.
V: Marché conclu.
- Et je garde le droit de dormir quand je suis fatiguée. C'est ma condition préférée. Elle est toute neuve.
[adulte] * Elle enlève un copeau de vos cheveux, l'examine, le met dans sa poche. Puis elle vous embrasse. Ça sent le savon et l'huile fine. Le wagon grince, content, et vous tirez la couverture sur vos épaules.
[sobre] * Elle enlève un copeau de vos cheveux, l'examine, le met dans sa poche. Puis elle se cale contre vous. Ça sent le savon et l'huile fine. Le wagon grince, content, et vous tirez la couverture sur vos genoux.

# EVT050 Q03
* L'atelier au grand complet. Au milieu, sous un drap, la machine sur laquelle Elena travaille depuis des semaines. Elle en a parlé à tout le monde. Personne n'a su dire ce que c'était.
Mei: Elle a refusé toutes mes pièces neuves.
Bruno: Elle a pris ma chaise.
- C'est la machine parfaite ! J'ai pris toutes les choses que quelqu'un avait jetées. Toutes. Il y a l'alternateur, le grille-pain de secours, la chaise de Bruno, pardon Bruno…
* Elle tire le drap. C'est un manège. Un petit manège de foire, avec des wagons à la place des chevaux. Il est bancal, il est superbe, il est de vingt-six couleurs différentes.
@ami
? Elle pose la main sur le levier. Elle hésite.
> demarrer | Et s'il cale ? | Vous avez demandé à Elena ce qu'elle ferait si le manège calait. Il a calé. Elle a ri.
- S'il cale, on pousse !
* Il cale. Bruno pousse. Mei pousse. Raven pousse, et il part beaucoup trop vite.
> monter | Monter dans le premier wagon. | Vous êtes la première personne à être montée dans le manège d'Elena. Vos genoux dépassaient.
- Tes genoux dépassent ! C'est fait pour… oh, et puis zut, tiens-toi bien !
* Il démarre avec un hoquet, puis avec une valse. Il manque une note. Tout le monde l'attend.
=
Mei: Il a une fissure dans l'axe.
- Oui. Je l'ai vue. Je la note : « à revoir demain ».
* Un silence. Elle a entendu ce qu'elle vient de dire. Elle regarde la fissure, elle regarde le manège qui tourne, les gens dedans.
- Et ce soir, je vais dormir. Parce que je suis fatiguée. Et que ça tiendra très bien jusqu'à demain.
V: C'est ça, la machine parfaite ?
- C'est moi, un peu. Bancale, et elle tourne. Je me suis pardonné un bout, en soudant.
* Au-dessus du levier, elle a vissé la casquette de Martin. Elle monte à bord en dernier. Vous poussez.
@romance
? Elle ne regarde pas la foule. Elle vous regarde, vous, avec le levier dans la main.
> ensemble | Mettre votre main sur la sienne. Ensemble. | Vous avez lancé le manège à deux mains, avec Elena.
- À trois ? Non, tout de suite. Si je compte, je vais pleurer.
* Le levier claque. La valse part, avec une note de moins et personne pour s'en plaindre.
> gants | Où sont tes gants ? | Elena a lancé le manège à mains nues. Les gants de Martin sont dans leur cadre.
- Dans un cadre. À côté du sac en papier. Ils étaient à lui, tu comprends. Celles-là sont à moi.
V: Elles vont très bien au levier.
=
- Tu sais ce qu'on dit d'une belle machine ? Qu'il ne faut plus y toucher. Moi, je dis le contraire. Je veux qu'on y touche tous les jours. Qu'on s'en occupe.
V: Tu parles du manège ?
- Pas du tout ! Enfin, au début, si.
* Tard, le garage est vide. Le manège tourne au ralenti, tout seul, avec deux passagers. Elle a la tête sur votre épaule et ne surveille aucun cadran.
V: Il y a une fissure dans l'axe, tu l'as vue ?
- Demain, je la répare. Ce soir, je suis occupée.
[adulte] * Elle tend le pied et, du bout de sa chaussure propre, coupe la lumière.
[sobre] * Elle tend le pied et, du bout de sa chaussure propre, coupe le moteur. Le manège s'arrête à la porte du garage. Vous la raccompagnez jusqu'au demi-wagon. Elle dit bonne nuit à vous, puis au manège, dans cet ordre.
`,
  talks: `
Tu as marché sur la troisième marche. Elle a grincé en do. D'habitude, c'est en ré. | C'est grave ? => C'est humide. Ou alors tu es triste. | J'ai mangé deux fois. => Ah ! Deux kilos ! C'est exactement ça, un do !
J'ai rêvé que le wagon me remerciait. Il disait « merci Elena ». J'ai pleuré dans mon rêve et je me suis réveillée le nez bouché. | Il te remercierait vraiment. => Oh, arrête. Continue. Arrête. | Il avait quelle voix ? => Celle de Bruno. C'est ça qui était troublant.
Mei m'a offert une pièce neuve. Neuve, Régul. Avec l'emballage. | Tu vas t'en servir ? => J'ai gardé l'emballage. La pièce, je la laisse prendre confiance. | Elle voulait te faire plaisir. => Je lui ai offert un vieux ressort. Elle l'a mis sur son bureau. On est quittes, je crois.
Tu connais la différence entre une panne et une fatigue ? | Laquelle ? => La panne, on la cherche. La fatigue, on l'écoute. | Dis-moi. => Une panne, ça s'arrête. Une fatigue, ça continue quand même. C'est pour ça que c'est pire.
Il y a un oiseau dans la gaine de ventilation. Je n'ai pas osé la réparer. | Il est bien, là. => Je lui ai mis un petit grillage. Du bon côté. | Et l'air ? => On respire un tout petit peu moins, et on a de la musique.
Rebecca m'a fait promettre de manger assise. | Et ? => Un pneu, ça compte comme une chaise ? | Je viens vérifier. => Prends du pain. Je dirai que c'est une inspection.
Je n'ai présenté mes excuses à personne aujourd'hui. À la perceuse, juste un regard. | C'est un progrès. => Elle l'a très bien pris. | La perceuse l'avait mérité ? => Elle m'a tiré les cheveux !
Hier j'ai laissé un boulon desserré. Exprès. Pour voir si j'arrivais à dormir. | Et alors ? => J'ai tenu jusqu'à quatre heures. C'est mon record. | Lequel ? => Ne t'inquiète pas. C'était sur ma table de nuit. Elle penche, mais avec du caractère.
`
};
