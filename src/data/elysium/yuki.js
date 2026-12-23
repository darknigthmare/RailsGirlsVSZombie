// Yuki — la maîtrise n'est pas l'absence de peur.
export default {
  love: ['G13', 'G12', 'G02'], like: ['G07', 'G22', 'G16', 'G05'],
  thanks: { love: "Vous avez regardé mes mains avant de choisir. Je les ai vues, tout à l'heure, trembler un peu. Merci.", like: "C'est un objet qui a été fait lentement. Cela s'entend.", meh: "Merci. Je lui trouverai un endroit calme. Il semble en avoir besoin." },
  haunts: ['Q15', 'Q28', 'Q04', 'Q26', 'Q33', 'Q18'],
  home: { style: 'japonais', text: "Des nattes, une table basse, une cloison de papier que la lampe traverse. Une lame repose sur son support. Elle est affûtée. Elle ne sert pas.", wall: '#d8cdb8', floor: '#9a8a62', accent: '#e8a0b4' },
  decor: [["Branche de cerisier", 500, "En papier. Une fleur de plus chaque semaine, pliée par quelqu'un d'autre."], ["Paravent de brume", 900, "Il montre une forêt. En s'approchant, on voit une file de gens."], ["Bol réparé à l'or", 600, "Cassé en quatre. Freya l'a fait tomber. Freya l'a recollé."], ["Lanterne de fenêtre", 350, "La même que celle du sentier de Blackwood."], ["Établi à genoux", 800, "Pour réparer. Les outils sont rangés par douceur."]],
  events: `
# EVT171 Q01
* Les lampes du quai se sont éteintes, une seconde. Quand elles se rallument, il y a quelqu'un à un mètre de vous. Queue haute, veste croisée, un fourreau à la hanche. Vous n'avez rien entendu. Marcus a renversé son café.
Marcus: Par où êtes-vous passée ?
- Par la porte.
Marcus: Elle grince !
- Plus maintenant. J'ai mis une goutte d'huile. Bonsoir. Je m'appelle Yuki.
* Elle s'incline, exactement ce qu'il faut. Dans ses bras, un paquet long, enveloppé de toile. Elle le tient comme on tient un enfant endormi.
? Elle attend. Ce silence-là n'est pas une gêne. C'est une chaise qu'elle vous avance.
> saluer | S'incliner à son tour, et se taire. | Vous avez répondu au premier salut de Yuki par un silence. Elle l'a trouvé bien coupé.
* Vous vous inclinez. Vous ne dites rien. On entend le 21 h 10, loin, puis plus rien du tout.
- C'est rare. D'ordinaire, on me demande combien j'en ai tué.
V: Vous voulez qu'on vous le demande ?
- Non. C'est pourquoi c'était agréable.
> paquet | C'est lourd, ce que vous portez ? | Vous avez demandé à Yuki si son paquet était lourd. Elle vous a répondu « oui », et ce n'était pas une question de poids.
- Huit cents grammes.
* Elle réfléchit.
- Oui. C'est lourd.
V: On peut le poser quelque part ?
- Bientôt. Merci de l'avoir proposé.
=
- J'étais restauratrice, dans un musée. Des lames de quatre cents ans. Mon métier était de les rendre parfaites, et de veiller à ce qu'elles ne coupent plus jamais rien.
V: Et puis les vitrines ont cédé.
- J'ai pris la plus solide. Pas la plus belle. La plus belle, je l'avais finie la veille. Elle est restée.
Marcus: Je… je vous inscris comment ?
- Au crayon.
* Vous vous retournez pour lui montrer l'escalier. Il n'y a plus personne. Sur le pupitre de Marcus, le café renversé a été essuyé, et la tasse, remise d'équerre.

# EVT172 Q15
* Une table basse, au fond de la cantine. Au milieu du vacarme de vingt heures, il y a là un cercle de calme, grand comme un tatami. On baisse la voix en passant sans savoir pourquoi.
- Asseyez-vous. Il n'y a pas de règle. Il y a des gestes. Vous pouvez en rater.
V: Beaucoup ?
- J'ai connu une dame qui les ratait tous, dans l'ordre, avec une grâce infinie. C'était mon professeur.
* L'eau, le bol, le fouet. Rien de pressé, rien de lent. Bruno, qui traversait avec une pile d'assiettes, s'est arrêté net. Il marche maintenant sur la pointe des pieds.
? Elle pose le bol devant vous. Il est tourné d'un quart. Il y a une ébréchure, face à vous.
> ebrechure | Pourquoi m'avoir donné le côté abîmé ? | Yuki vous a tendu le côté ébréché du bol. C'est le plus beau, dans son métier.
- Parce que c'est le côté où il lui est arrivé quelque chose. On le donne à qui l'on espère revoir.
> boire | Boire, de ce côté-là, sans rien demander. | Vous avez bu du côté ébréché sans poser de question. Yuki a rangé ce bol à part. Il est à vous.
* Vous buvez. L'ébréchure est douce : quelqu'un l'a polie, longtemps, pour qu'elle ne blesse pas.
- Vous l'avez trouvée. Elle m'a pris trois soirs.
=
Bruno: Je… je peux avoir du thé, moi aussi ? Sans casser le bol ?
- Vous pouvez même le casser. Je répare.
Bruno: C'est… c'est la chose la plus rassurante qu'on m'ait dite.
V: Vous dites cela à tout le monde ?
- À ceux qui ont peur de leurs mains. Je les reconnais.
* Bruno s'assoit, énorme et précautionneux. Il ne casse rien. Quand il repart, Yuki regarde ses propres mains, à plat sur ses genoux. Vous ne savez pas pourquoi vous l'avez remarqué.

# EVT173 Q28
* La cible, au fond de l'arcade. Ce n'est pas mardi, Jillian n'est pas là. Yuki s'entraîne seule, les yeux bandés d'un ruban indigo. Trois fléchettes. Trois impacts. Un seul bruit.
Mia: C'est pas humain.
- C'est surtout inutile. La cible ne bouge pas.
* Elle retire son bandeau. Elle vous tend trois fléchettes. La craie est déjà prête : votre nom, le sien, et une barre bien droite entre les deux.
- 301. Vous pouvez parler, si vous voulez. Avec Jillian, on ne parle pas. Avec vous, j'aimerais essayer.
V: Essayer de parler ?
- De rater, peut-être. Je ne sais pas encore.
? Elle a dit cela en posant le pied sur la ligne. La ligne est parfaitement propre.
> parler | Raconter n'importe quoi pendant qu'elle lance. | Vous avez raconté l'histoire de la chèvre du quai 4 pendant que Yuki lançait. Elle a mis une fléchette dans le mur.
V: Et là, la chèvre monte dans le wagon-restaurant…
- Elle avait un billet ?
V: Première classe.
* Toc. La fléchette est dans le mur. Une vraie, à dix centimètres. Mia met une main sur sa bouche.
- … Oh. C'est donc le bruit que ça fait.
> rater | On joue à qui vise le plus mal. | Avec Yuki, vous avez inventé le 301 à l'envers. Elle y est mauvaise. C'est-à-dire qu'elle n'arrive pas à rater.
- Volontairement ? Toucher à côté ?
V: Le plus loin possible de ce qu'on vise.
* Elle vise. Elle vise à côté. Elle met la fléchette exactement à l'endroit à côté qu'elle avait visé.
- C'est beaucoup plus difficile. Je n'ai aucune technique.
=
Mia: Tu viens de rire, là ?
- Il me semble. C'était bref.
V: On recommence jeudi ?
- Jeudi. J'apporterai mes fautes.
* Elle retire la fléchette du mur, passe le pouce sur le trou et sort de sa manche un petit pot d'enduit. Puis elle le range. Elle laisse le trou. Elle l'entoure à la craie, avec la date.

# EVT174 Q04
* Le stand de tir. Jillian à gauche, Yuki à droite. Entre elles, six bougies allumées, à dix mètres. Le défi : les éteindre sans toucher la mèche. La salle est pleine. On n'entend pas un souffle.
Jillian: Ladies first.
- Vous êtes une dame.
Jillian: Rarement avant dix-neuf heures.
* Jillian tire. Trois flammes se couchent et meurent, sans un éclat de cire. Yuki pose la main sur son arme. Elle la garde là. Une seconde. Deux. Quatre.
Jillian: Prenez votre temps.
- Oui.
* Jillian l'a dit très doucement. Elle regarde la main de Yuki. Vous aussi. Personne d'autre, dans la salle, ne sait ce que vous regardez.
? Les bougies attendent. Une goutte de cire descend, très lentement.
> bougie | Souffler la quatrième bougie. | Vous avez soufflé la quatrième bougie pendant le duel. Yuki a déclaré que le vent avait gagné.
* Vous traversez le stand et vous soufflez. La fumée monte. Il y a un silence scandalisé, puis un petit rire, à droite.
- Match interrompu par la météo.
Jillian: Je l'avais prévue.
> attendre | Attendre avec elle. | Yuki a attendu onze secondes avant de tirer au duel des bougies. Vous les avez attendues avec elle, sans bouger.
* Vous ne bougez pas. À la onzième seconde, elle respire. Trois flammes se couchent ensemble.
- Fini.
=
Jillian: Égalité.
- Vous avez vu.
Jillian: J'ai vu quelqu'un prendre onze secondes. C'est tout ce qu'il y aura dans mon rapport.
- Vous ne faites plus de rapports.
Jillian: Justement.
* Jillian ramasse les bougies et lui en tend une. « La prochaine fois, dit-elle, je tremblerai la première. Par politesse. » C'est la phrase la plus longue que vous l'ayez entendue adresser à Yuki.

# EVT175 Q14
* Trois heures du matin. Le bruit est régulier, humide, patient : une pierre, une lame. Sa porte est entrouverte. Elle est à genoux devant le support, les manches relevées.
- Entrez. Je vous ai entendu poser votre tasse, dans le couloir. Vous marchez comme quelqu'un qui hésite.
V: Vous faites ça chaque nuit ?
- Chaque nuit. Je l'affûte, et je la repose. Je ne me sers pas de celle-ci. Je me sers de l'autre, celle qui n'a pas de nom.
* La pierre s'arrête. La lampe est basse. Ses doigts tremblent, très finement, comme une corde qu'on vient de lâcher.
- Le jour où les vitrines ont cédé, nous étions quatre, au musée. Il y avait Haru, le gardien de nuit. Il m'a dit : prends-en une et passe devant. J'ai pris la plus solide. J'ai choisi. J'ai mis quatre secondes à choisir.
- Il a tenu la porte trois secondes.
? Elle n'a rien ajouté. Elle a remis ses mains sur ses genoux, l'une sur l'autre, pour que la première tienne la seconde.
> mains | Vos mains tremblent. | Vous avez dit à Yuki que ses mains tremblaient. Elle ne les a plus cachées devant vous.
- Tous les soirs. Le jour, elles attendent. On me dit « quel calme ». Je ne suis pas calme. Je suis terrifiée avec beaucoup de précision.
V: Ça ne s'est jamais vu.
- C'est bien le problème. Personne ne tient la porte à quelqu'un de calme.
> haru | Parlez-moi de Haru. | Haru sifflait dans les galeries vides et saluait les armures par leur nom. Vous le savez, maintenant.
- Il sifflait. Toujours le même air, faux. Il saluait les armures, à chaque ronde. « Bonsoir, monsieur le comte. » Je faisais semblant de ne pas entendre. Je trouvais cela peu professionnel.
V: Et maintenant ?
- Maintenant, je salue les armures.
=
- On croit que j'affûte cette lame pour m'en servir. C'est l'inverse. Tant qu'elle est prête, je n'ai pas besoin de savoir si, moi, je le suis.
V: Et si vous la posiez ? Une nuit ?
- Je ne saurais pas quoi faire de mes mains.
V: J'ai une tasse. Elle est chaude.
* Elle regarde la tasse. Elle la prend. À deux mains, parce qu'il en faut deux. Le thé tremble, fait des ronds, et puis, au bout d'un moment, n'en fait plus.

# EVT176 M016
* Blackwood Forest. De la brume jusqu'aux genoux, des lucioles violettes. Chaque nuit, des silhouettes traversent la clairière en file, sans un bruit. On les croyait mortes depuis longtemps. Yuki les a suivies.
- Regardez leurs pieds. Ils contournent les branches. Les morts ne contournent rien.
Freya: Ici le wagon. Je compte trente et une ombres. Je n'entends rien. C'est très bien fait.
* Ce ne sont pas des fantômes. Ce sont des gens d'un village, qui ont appris à se taire si bien qu'ils ne savent plus arrêter. La femme de tête a une lanterne éteinte. Elle voit Yuki. Elle pose un doigt sur sa bouche.
- Je sais. Moi aussi.
? La horde est de l'autre côté de la clairière. Il faut leur dire de courir vers le wagon. Il faut le leur dire sans un mot.
> lanterne | Allumer la lanterne. | Vous avez allumé la lanterne de Blackwood. Trente et une personnes se sont mises à courir. L'une d'elles a crié de joie.
- Cela fait trois mois qu'ils n'ont pas osé une lumière.
V: Cela fait trois mois qu'il n'y avait pas de train.
* La flamme prend. Les visages apparaissent, un par un. Ils sont si jeunes, si vieux, si ordinaires.
> main | Tendre la main à la première. Laisser la file se faire. | Vous avez pris la main de la première, et la file de Blackwood est venue derrière, main dans la main, jusqu'au wagon.
* Vous tendez la main. La femme la prend. Derrière elle, une autre main, puis une autre. Trente et une, comme une couture.
- Ne tirez pas. Marchez. Ils savent.
=
Freya: Ils arrivent sur vous. Vingt secondes.
* Yuki reste la dernière. Elle tient la porte du wagon. Elle a les deux mains dessus, et ses deux mains tremblent, et tout le monde peut le voir. Elle ne bouge pas. Quatre secondes. Cinq. Sept.
- Trente. Trente et un.
V: Yuki ! Montez !
- Je tiens encore un peu. C'est… Je crois que c'est ce qu'il faisait.
* Freya sort un bras du wagon, attrape la ceinture de sa veste et la tire à l'intérieur comme un seau d'un puits. La porte claque.
Freya: Fini.
- … C'est ma réplique.

# EVT177 Q14
* On laisse ses chaussures à la porte. La lumière traverse le papier et se pose par terre, en carrés. Sur le mur, un tronc peint, des branches, et pas une seule fleur. À côté, un panier de papier rose et une consigne : « Une par visite. »
- Je ne les plie pas moi-même. Les miennes sont parfaites. Elles sont ennuyeuses.
V: Combien de visites, jusqu'ici ?
- Celle-ci sera la première.
* Le support de la lame est à sa place. La lame aussi. Sur l'autre mur, un établi, de la laque, une boîte de poudre d'or. Un bol cassé attend dans un linge.
[172=ebrechure] - Votre bol est là. Du côté où il lui est arrivé quelque chose.
? Le papier est mince. Vous ne savez pas plier une fleur. Elle le sait, et cela lui fait visiblement plaisir.
> plier | Plier une fleur. Faire de son mieux. | La première fleur du cerisier de Yuki, c'est la vôtre. On dirait un petit chapeau. Elle est tout en haut.
- C'est… un chapeau ?
V: C'est une fleur qui a froid.
- Alors, il faut la mettre en haut. Il y fait meilleur.
> ensemble | Vous me montrez ? Et vous en ratez une exprès. | Yuki a plié une fleur en fermant les yeux. Elle est toute froissée. C'est sa préférée.
- Exprès.
V: Fermez les yeux. Pas de ruban, pas de triche.
* Elle plie sans regarder. Le papier se froisse. Elle ouvre un œil, puis l'autre.
- Elle est affreuse. Puis-je la garder ?
=
- J'ai toujours réparé des objets pour qu'ils aient l'air de n'avoir jamais été cassés. C'était ma spécialité. On ne voyait rien. On disait : quelle maîtrise.
V: Et la poudre d'or ?
- La poudre d'or, c'est pour qu'on le voie. Je n'avais jamais osé.
* Elle déplie le linge. Quatre morceaux. Elle vous en confie deux, à tenir, bien l'un contre l'autre, pendant que la laque prend. Cela dure une heure. Il ne faut pas bouger. Vous n'aviez pas remarqué que ce serait votre main contre la sienne.

# EVT178 Q24
* La fête des lanternes. Quatre cents lumières de papier, sur l'eau noire de la piscine. Sur chacune, un nom ou un vœu. Les gens parlent bas, et c'est leur propre idée. Yuki porte un yukata indigo. Elle a une lanterne vierge entre les mains.
Freya: J'ai écrit « Havørn ». C'est court. Il restait de la place. J'ai mis « et les autres ».
Jillian: La mienne est codée.
Freya: Qu'est-ce qu'elle dit ?
Jillian: « Merci. »
- La mienne est blanche. J'ai essayé trois pinceaux.
? Le pinceau est posé en travers de l'encrier. L'encre sèche doucement.
> ecrire | Vous savez déjà ce qu'il faut écrire. | Sur sa lanterne, Yuki a écrit : « Bonsoir, monsieur le gardien. » Vous étiez à côté.
- Oui. Mais s'il est écrit là, il s'en va.
V: Il s'en va éclairé.
* Elle écrit d'un seul trait, sans trembler ; et puis elle tremble. « Bonsoir, monsieur le gardien. »
> tenir | Tenir la lanterne pendant qu'elle écrit. | Vous teniez la lanterne de Haru pendant que Yuki écrivait. Il y a une goutte d'encre sur votre manche. Vous l'avez gardée.
* Vous la tenez. Le papier est tiède. Le pinceau descend, remonte, hésite. Une goutte d'encre tombe sur votre manche.
- Pardon. Je peux l'enlever.
V: Laissez. C'est un côté où il s'est passé quelque chose.
=
* La lanterne part. Elle hésite au milieu, tourne sur elle-même, et va se ranger contre celle de Freya. On entend, quelque part dans la foule, quelqu'un siffler. Faux.
- … Qui siffle ?
V: Bruno, je crois.
- C'est le même air.
Freya: C'est un air de tout le monde. Mon père le sifflait.
* Yuki reste debout longtemps. Et puis elle siffle, elle aussi, tout bas. Parfaitement juste, d'abord. Elle recommence. Un peu faux. C'est beaucoup mieux.

# EVT179 Q15
* La cantine, très tard. Une table basse, une lampe, deux bols. L'un d'eux a des veines d'or. Elle a renvoyé Bruno se coucher et servi le thé. Elle n'a pas encore parlé. Vous attendez : c'est elle qui vous l'a appris.
- J'ai deux sortes de silence. Celui où je suis bien. Et celui où je me cache. De l'extérieur, c'est le même. Je voudrais vous donner de quoi les distinguer.
@ami
- Quand je me cache, je range. Regardez la table.
* Tout est aligné. Les bols, la cuillère, votre manche.
V: Vous vous cachez, là.
- Oui. J'ai peur de vous demander quelque chose de simple.
? Elle déplace la cuillère. D'un millimètre. Puis elle la remet de travers, exprès.
> demander | Demandez. | Yuki vous a demandé de venir frapper à sa porte, les nuits où l'on entend la pierre. Vous venez.
- Quand vous entendrez la pierre, la nuit, frappez. C'est tout. Je n'ouvrirai peut-être pas. Frappez quand même.
V: Comment ?
- Trois coups. Pas trop réguliers.
> cuillere | Mettre la seconde cuillère de travers. | Entre Yuki et vous, une cuillère de travers veut dire : « Reste un peu. » Personne d'autre ne le sait.
* Vous mettez la vôtre de travers. Elle regarde les deux cuillères. On dirait qu'elles se parlent.
- C'est une langue. Nous venons d'inventer une langue.
V: Elle dit quoi ?
- « Reste un peu. »
=
- Jillian se tait parce qu'elle sait. Freya se tait parce qu'elle est bien. Moi, j'avais peur que vous croyiez que je n'avais rien à dire.
V: Et vous avez quelque chose à dire ?
- Oui. Je suis contente que vous soyez là. C'était cela. C'était tout. J'ai mis onze jours.
* Elle verse le thé. Le bol tremble. Elle ne le cache pas. L'or, dans les fêlures, prend la lampe et la renvoie au plafond, en petites rivières.
@romance
- Celui de ce soir est d'une troisième sorte. Je ne la connaissais pas. J'ai le cœur qui fait un bruit épouvantable. Je suis étonnée que l'on ne m'ait rien dit, à la table d'à côté.
V: Il n'y a personne, à la table d'à côté.
- C'est vrai. J'ai renvoyé tout le monde.
* Elle retire le fourreau de sa ceinture. Elle le pose derrière elle, assez loin pour ne plus pouvoir l'atteindre. C'est le geste le plus bruyant de toute la soirée.
- Je vous aime. Je ne sais pas le faire avec maîtrise.
? Entre vous, il y a une table basse, deux bols, et une vapeur très fine.
> trembler | Prendre ses mains, comme elles sont. | Vous avez pris les mains de Yuki alors qu'elles tremblaient. Les vôtres aussi. Cela s'est annulé.
- Elles tremblent.
V: Les miennes aussi.
- Oh. … Oh, c'est vrai. Que c'est agréable.
> bruit | Je n'entends que le mien. | Votre cœur et celui de Yuki faisaient trop de bruit pour la cantine. Vous avez fini la soirée sur la pointe des pieds.
- Le vôtre aussi ?
V: Depuis la chèvre du quai 4.
- C'était une très bonne chèvre.
> non~ | Je vous réponds sans l'adoucir : non. Et je voudrais garder nos silences. | Vous avez répondu à Yuki sans l'adoucir. Elle vous a resservi du thé, et il était parfait.
- Merci.
* Elle regarde la vapeur. Vous la laissez faire. Il y a une quatrième sorte de silence, et vous la découvrez ensemble.
- C'est net. J'ai demandé que l'on ne m'adoucisse rien, et vous l'avez fait avant même que je le demande. Vous êtes quelqu'un de très bien élevé.
V: Vous tremblez.
- Oui. Je ne le cache pas. C'est un progrès, je crois. Dans une minute, cela passera, et je vous proposerai un gâteau de riz.
* Une minute. Elle vous propose un gâteau de riz.
V: Votre fourreau est loin, derrière vous.
- Laissez-le là. Je n'en ai pas besoin pour être votre amie non plus.
=
- Je vous demande trois choses. De ne jamais me croire sur parole quand je dis que je suis calme. De me laisser partir la première, le matin, sans me retenir. Et si vous cessez de m'aimer, de me le dire sans l'adoucir. J'ai l'habitude des choses nettes.
V: Et moi, je peux demander quelque chose ?
- S'il vous plaît.
V: Laissez-moi tenir la porte, de temps en temps.
[adulte] * Elle ferme les yeux. Quand elle les rouvre, elle s'est penchée au-dessus de la table, et la distance n'existe plus. Elle vous embrasse comme elle verse l'eau : sans hâte, sans rien renverser. Et puis elle renverse un bol. Elle ne le ramasse pas.
[sobre] * Elle ferme les yeux. Quand elle les rouvre, elle a tendu les deux mains par-dessus la table, paumes ouvertes, sans hâte, sans rien renverser. Et puis elle renverse un bol. Elle ne le ramasse pas.

# EVT180 Q03
* Dans un coin de l'atelier d'Elena, une nouvelle table, basse, avec une lampe. L'enseigne est de sa main : « Réparations. On verra où c'était cassé. » Il y a déjà la queue jusqu'au garage.
Elena: Tu m'as pris six clients ! C'est MERVEILLEUX !
- Martha apporte une théière. Le docker, une pipe. Victoria a posé quelque chose et elle est partie très vite. C'est un petit soldat de plomb. Il lui manque un bras.
V: Et la lame ? Celle qui ne sert pas ?
* La lame est sur la table, nue, sur un linge blanc. La plus solide. Celle qu'elle affûtait chaque nuit. Elle a la main posée à plat dessus, et elle vous attendait pour commencer.
@ami
- J'ai voulu que la dernière chose que j'ai réparée serve. Je pensais : à trancher. Je n'avais pas assez d'imagination.
? Elena a allumé la forge. Il y a de quoi faire beaucoup de choses, avec huit cents grammes de bon acier.
> outils | Des outils. Pour réparer. | Avec sa lame de quatre cents ans, Yuki et Elena ont forgé onze outils. Le plus petit sert à la poudre d'or.
- Onze outils. Des ciseaux, des pinces, une spatule. Et une aiguille.
Elena: Je lui ai demandé la permission. Elle a dit oui. Je crois. Elle a fait « ting ».
> garder | La garder. Mais au mur, pour tout le monde. | La lame de Yuki est accrochée à la porte d'Elysium. Dessous, une plaque : « Haru. Il a tenu la porte. »
- Au-dessus de la porte nord. Avec une plaque.
V: Qui dirait quoi ?
- « Haru. Il a tenu la porte. »
=
* Le premier objet du premier client, c'est le soldat de plomb. Elle lui refait un bras. En or, tant pis. On ne verra que ça.
- Fini.
* Elle entend ce qu'elle vient de dire. Elle regarde la queue, la théière, la pipe, la chaise bancale de Filou.
- Non. Pardon. C'est exactement l'inverse.
Elena: Suivant !
V: Vous n'entendrez plus la pierre, la nuit.
- Vous frapperez quand même. Trois coups. Pas trop réguliers.
@romance
- J'aimerais que ce soit vous qui la donniez à Elena. Je l'ai tenue assez longtemps. Et je voudrais avoir les mains vides, pour une fois, quand quelque chose commence.
? Vous prenez la lame. Huit cents grammes. Elle avait raison, c'est lourd.
> donner | La donner, puis revenir prendre sa main. | Vous avez porté la lame de Yuki jusqu'à la forge. Elle a attendu les mains ouvertes, et vous avez fait demi-tour pour les remplir.
* Il y a sept pas jusqu'à la forge. Il y en a sept pour revenir. Elle les a comptés.
- C'était long.
V: Me voilà.
- Oui. Vous voilà.
> porter | Portons-la à deux. | Vous avez porté la lame à deux, Yuki et vous. Elle ne pesait plus que quatre cents grammes.
- À deux ? Il n'y a de place que pour une main.
V: Serrez-vous.
- … Quatre cents grammes chacun. C'est un tout autre objet.
=
Elena: On en fait quoi ? Dites-moi ! Des ciseaux ? Des pinces ?
- Une charnière.
Elena: Une… charnière ?
- Pour une porte. La mienne. Elle ferme mal, et désormais je préfère qu'elle s'ouvre.
* Le soir, la porte tourne sans un bruit. Sur le mur, le cerisier a quarante fleurs, dont un chapeau. Le support de la lame est vide. Elle y a posé vos deux cuillères, de travers.
- Je pars la première, demain matin.
V: Je sais. Je ne vous retiendrai pas.
- J'ai réfléchi à cette règle. Elle me paraît un peu stricte.
[adulte] * La lampe, derrière le papier, ne montre plus que deux ombres. Puis une main d'ombre la baisse, tout doucement. Elle ne tremble pas. Ou bien si, un peu, et c'est très bien.
[sobre] * La lampe, derrière le papier, montre deux ombres qui se saluent, très bas, un peu trop longtemps. Puis il n'y en a plus qu'une, et une main d'ombre qui baisse la flamme. Elle ne tremble pas. Ou bien si, un peu, et c'est très bien.
`,
  talks: `
La porte de la cantine grinçait en fa. Je l'ai réparée. Bruno est triste. | Pourquoi ? => Il s'annonçait. Je lui ai remis un petit fa. | En fa ? => Fa dièse, les jours de pluie.
Marcus sursaute quand j'arrive. J'ai mis un grelot. | Et ça marche ? => Il sursaute au grelot. | Enlève-le. => Oui. J'ai essayé de tousser. Il m'a envoyé Rebecca.
Un objet bien réparé ne dit pas merci. Il recommence, c'est tout. | C'est beau. => C'est une bouilloire. Mais oui. | Et les gens ? => Ils disent merci trop tôt. Il faudrait attendre qu'ils recommencent.
J'ai compté sept bruits dans ce silence. | Lesquels ? => Le train, l'eau, la lampe, Freya, et vos trois hésitations. | J'en entends deux. => C'est un bon début. Le troisième, c'est vous.
Sasha m'a proposé de crier. Pour me libérer. | Et alors ? => J'ai dit « ah ». Elle m'a félicitée. Elle a de l'indulgence. | Tu l'as fait ? => Très bas. Le mur m'a semblé surpris.
Une petite fille m'a demandé si mon sabre avait un nom. | Que lui avez-vous dit ? => Que non. Elle lui en a donné un. Il s'appelle désormais Patrick. | Il n'en a pas ? => Il en a un depuis ce matin. Je dois combattre avec Patrick.
Mes mains ont tremblé devant tout le monde, à table. J'ai renversé du sel. | Et qu'est-ce qui s'est passé ? => On m'a passé l'éponge. Je m'attendais à autre chose. Je ne sais pas quoi. | Ce n'est que du sel. => C'est exactement ce qu'a dit Freya. Avec moins de mots.
Restez. Je n'ai rien à dire. C'est la bonne sorte. | Comment le savoir ? => La cuillère. Regardez la cuillère. | Je reste. => Voilà. Écoutez. Il y a huit bruits, ce soir.
`
};
