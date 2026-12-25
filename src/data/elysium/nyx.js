// Nyx — l'attachement n'est pas une perte de temps.
export default {
  love: ['G03', 'G12', 'G21'], like: ['G23', 'G17', 'G06', 'G10'],
  thanks: { love: "La vache. Non, attends, c'est trop beau, y'a pas de mot. J'vais en inventer un. … Merci. C'est lui.", like: "Ha ! T'as vu ça et t'as pensé à moi ? T'as des problèmes. J'adore.", meh: "C'est mignon. J'vais le peindre en vert, il aura l'air vivant." },
  haunts: ['Q30', 'Q28', 'Q01', 'Q33', 'Q09', 'Q15'],
  home: { style: 'punk', text: "Un ancien local de pompage. Elle a refusé la vraie chambre. Les murs changent toutes les semaines, le hamac jamais.", wall: '#3a3048', floor: '#2a2430', accent: '#9be23c' },
  decor: [["Mur du mois", 350, "Une fresque par mois. Le mois dernier est toujours dessous."], ["Ampli sans grille", 700, "On y pose les verres. Ils se déplacent tout seuls."], ["Rideau de masques", 500, "Quarante masques à gaz. Les filtres sont garnis de fleurs."], ["Vraie armoire", 800, "Elle a râlé pendant qu'on la montait. Elle a rangé trois choses dedans."], ["Calendrier", 250, "Le premier de sa vie. Il y a des croix après aujourd'hui."]],
  events: `
# EVT061 Q01
* Le mur du quai était gris hier. Ce matin, il y a un squelette de trois mètres qui boit un cocktail vert. Au pied du mur, une crête violette, trois bombes de peinture et des rangers.
- Salut ! T'es de la sécu ? Si t'es de la sécu, c'est pas moi. Sinon, c'est moi et j'suis géniale.
V: Je suis la régulation.
- La quoi ? Les trains ? Ah ouais. C'est toi qui causes dans les tuyaux. J'dormais dans un tuyau. T'as une belle voix, dans le zinc.
Marcus: Il y avait un horaire, sur ce mur.
- Y'a toujours un horaire ! Regarde bien ses côtes, papy.
* Les côtes du squelette, à y regarder de près, sont des colonnes de chiffres. Tous les trains de la journée y sont.
Marcus: … C'est plus lisible qu'avant.
? Elle tend une bombe de peinture, embout vers vous.
> signer | Prendre la bombe et ajouter quelque chose. | Vous avez ajouté un petit parapluie dans le cocktail du squelette. Il y est toujours.
- Un parasol ! T'as mis un PARASOL dans son verre ! Ok. Ok, toi, t'es dans l'équipe.
> demander | Il boit quoi ? | Vous savez ce que boit le squelette du quai : « ce que je respirais au petit déj' ».
- Du liquide de refroidissement d'Aeternum. J'vivais au-dessus d'une cuve. J'croyais que l'usine était vide. C'est ce que je respirais au p'tit déj'.
=
- Deux ans là-dedans. J'devrais être morte, ou bizarre. J'suis que bizarre. Les docs appellent ça « résistante ».
V: Et toi, tu appelles ça comment ?
- Du rab.
* Elle remonte son masque, vous fait un clin d'œil, et s'en va en sifflant. Le squelette lève son verre au 9 h 14, qui, pour une fois, est à l'heure.

# EVT062 Q19
* Le dressing sent la colle et la laque. Nyx a assis Rose sur un tabouret. Rose ! Et Rose se laisse faire, les yeux fermés, avec la dignité d'une reine qu'on couronne au chalumeau.
Rose: Une mèche. Nous avions dit une mèche.
- J'ai dit UNE mèche, j'ai pas dit laquelle. Bouge pas.
V: Je peux revenir plus tard.
- Toi, tu t'assois. T'as une tête de papier peint. On va te trouver un truc.
Rose: Laissez-vous faire. Elle a un œil. Il est dans un drôle d'endroit, mais elle en a un.
? Elle brandit deux choses : un pinceau vert acide, et une épingle à nourrice.
> vert | Le vert. Allons-y franchement. | Vous avez porté une mèche verte pendant neuf jours. Marcus n'a fait aucun commentaire, très fort.
- FRANCHEMENT. T'as entendu, Rose ? C'est comme ça qu'on commande !
Rose: Mon Dieu. … Non, attendez. Mon Dieu, ça marche.
> epingle | L'épingle. Quelque part où ça compte. | Une épingle à nourrice de Nyx est piquée sous votre col. Elle a dit que ça tenait les gens ensemble.
- Sous le col, alors. Personne la voit. Toi, tu sais. C'est ça, le punk, en vrai. Le reste, c'est du gel.
Rose: C'est exactement ce que je dis des doublures.
=
- Tu sais pourquoi j'fais ça ? Dans l'usine, y'avait pas de miroir. J'me peignais sur les murs. Pour vérifier que j'étais là.
V: Et tu l'étais ?
- Énorme. Trois mètres. J'me ratais jamais les cheveux.
* Rose ouvre les yeux. Il y a une mèche violette dans son chignon parfait. Elle se regarde longtemps. Puis elle commande la même pour jeudi.

# EVT063 Q28
* On entend l'émeute depuis l'escalier. Nyx a mis en marche les six bornes en même temps et organisé un tournoi dont elle change les règles à voix haute.
- Nouvelle manche ! Interdit d'utiliser les pouces ! Ceux qui ont encore un score perdent !
Mia: C'est ma salle, Nyx ! Il y a des RÈGLES !
- Ouais, et là y'en a plein ! T'es servie !
* Trente personnes jouent, hurlent, trichent. Un garde âgé pleure de rire sur une borne de moto. Personne n'a l'air de se souvenir qu'il existe un dehors.
? Mia vous supplie du regard. Nyx vous lance un jeton, qui tourne en l'air.
> face | Pile, on range. Face, on continue. | Vous avez joué la soirée à pile ou face. Le jeton était truqué. Vous vous en doutiez.
- Face ! Toujours face ! C'est moi qui l'ai fait, y'a deux faces !
Mia: Elle a DEUX FACES sur son jeton. Je démissionne. Demain. Là, c'est mon tour sur la moto.
> regles | D'accord, mais j'ajoute une règle. | Votre règle, à l'arcade : on ne finit pas tant que tout le monde n'a pas gagné une fois.
V: On n'arrête pas tant que chacun n'a pas gagné une fois.
- … C'est la règle la plus vicieuse que j'aie entendue. On va y passer la nuit !
Mia: Je vais chercher des sandwichs.
=
- Avant, les fêtes, c'était pour oublier. Là, c'est bête, mais j'essaie plutôt de retenir. Les têtes.
V: Pourquoi ?
- Pour rien ! Pour la fresque ! J'en suis à vingt-neuf têtes. La tienne est vachement dure à dessiner.
V: Merci ?
- De rien ! Allez, bouge, c'est ton tour, et enlève tes pouces !
* Au matin, sur le côté de la borne trois, il y a trente petites têtes à la bombe violette. La vôtre a la mauvaise couleur de cheveux et l'air heureux.

# EVT064 Q17
* Le salon est coupé en deux par une ligne de craie. D'un côté, Scarlet, un roman et un rideau de velours. De l'autre, Nyx, une bombe de vert et une idée.
Scarlet: Ce rideau a cent quarante ans.
- Justement. Il s'emmerde.
Scarlet: Vous comptez « l'améliorer » avec un produit qui dissout le métal.
- Un peu de caractère, quoi. Toi, ta famille a dissous une ville.
* Le feu crépite dans un silence remarquable. Scarlet marque sa page. Lentement.
Scarlet: C'est exact. Cela dit, nous l'avons fait en silence, et jamais sur du velours.
? Elles se tournent vers vous d'un même mouvement. Le rideau aussi, dirait-on.
> doublure | La doublure. Personne ne la voit, et elle s'ennuie aussi. | La doublure du rideau de Scarlet cache une fresque de Nyx. On la montre aux invités de confiance.
- La doublure ? … Oh, c'est vicelard. C'est magnifique.
Scarlet: Un scandale au verso. Voilà enfin une proposition qui a de l'éducation.
> deux | La moitié de Nyx, la moitié de Scarlet. | Le rideau du salon est moitié velours, moitié Nyx. C'est affreux. Tout le monde s'y attache.
Scarlet: Le couper ? En deux ?
- J'coupe, tu couds ?
Scarlet: … Je n'ai pas cousu depuis le pensionnat. Donnez-moi ce fil avant que vous ne commettiez l'irréparable.
=
- T'as pas pleurniché, quand j'ai dit pour la ville.
Scarlet: On ne pleurniche pas devant un créancier.
- J'suis pas ta créancière. J'suis juste celle qui respirait en dessous.
Scarlet: C'est la définition exacte, ma chère.
* Elle lui tend son étui à aiguilles. Nyx y choisit la plus grosse. À minuit, elles se disputent encore, sur la même moitié du canapé.

# EVT065 Q33
* Le jardin, la nuit. Elle s'est couchée entre deux rangs de salades et regarde le dôme. Elle a enlevé ses gants. Sur ses avant-bras, sous la peau, de fines lignes violettes pulsent doucement.
- Ça s'allume quand j'suis crevée. C'est joli, hein ? J'pourrais faire enseigne.
V: Ça te fait mal ?
- Non. Ça, c'est la bonne nouvelle. La mauvaise, c'est qu'Iris a un carnet avec ma courbe dedans, et qu'elle fait une tête quand elle le ferme.
V: Tu lui as demandé ?
- J'lui ai demandé la couleur du carnet. Il est vert.
? Elle rit. Ça s'éteint tout seul. Les lignes, elles, continuent.
> savoir | Tu veux que je demande à ta place ? | Vous avez proposé de demander à Iris. Nyx a dit non, puis « pas encore », puis merci.
- Non. … Pas encore. Si tu sais, ta tête va changer. Et y'a que deux-trois têtes ici que j'regarde vraiment.
V: Ma tête ne changera pas.
- Menteuse, ta tête. Mais merci.
> blague | Ne rien demander. S'allonger dans les salades. | Vous avez regardé le dôme avec Nyx, dans les salades, sans poser la question.
- Tu demandes rien.
V: Non.
- Tout le monde la pose. Avec les sourcils. T'as les sourcils vachement tranquilles.
=
- J'ai squatté une rue, avant l'usine. Rue des Tanneurs. On était douze. On se disait : on s'attache pas, demain on bouge. Demain y'a plus eu de rue.
- J'connais même pas leurs vrais noms. C'est ça qu'on gagne, à pas s'attacher. On a rien à graver.
V: Tu as leurs têtes.
- … Ouais. J'ai leurs têtes.
* Dans le noir, elle les dessine du doigt sur le dôme, une par une. Les lignes violettes éclairent juste assez pour voir où elle en est.

# EVT066 M009
* Sous l'usine, les égouts rejoignent la vieille cuve. L'eau est tiède et d'un vert que la nature n'a pas demandé. Nyx respire à fond, ravie.
- Aaah, la maison ! Garde ton masque. Moi, j'prends l'air.
V: On cherche combien de personnes ?
- Trois. Quelqu'un tape sur les tuyaux depuis hier. Trois coups, un silence. C'est le code des Tanneurs. Y'a que les Tanneurs pour faire ça.
* Trois coups. Un silence. Elle s'arrête de plaisanter si brusquement que l'eau semble l'entendre.
Iris: Nyx, votre exposition dépasse le seuil. Vous devez remonter dans quatre minutes.
- J'ai dit que j'voulais pas savoir les chiffres, doc !
Iris: Alors je vais le dire autrement. Je vous en prie.
? Trois coups. Plus loin, à gauche. La vanne est lourde, et Nyx seule peut passer dans la nappe.
> seule | Vas-y. Je tiens la vanne. | Vous avez tenu la vanne pendant que Nyx traversait la nappe. Vos bras s'en souviennent.
- Si j'mets plus de cinq minutes…
V: Tu en mettras quatre.
- J'en mettrai quatre.
> relais | On fait la chaîne. Tu ne restes dedans qu'une minute. | Vous avez forcé Nyx à faire des relais d'une minute dans la nappe. Iris vous a serré la main.
- Une minute ? J'ai habité DEUX ANS là-dedans !
V: Justement. Tu as déjà payé le loyer.
- … Ok. Une minute. Compte fort.
=
* Ils sont trois dans la salle des pompes. L'un d'eux a une cicatrice en forme d'éclair. Il la regarde comme une apparition.
Filou: … Trois Mètres ? C'est toi ?
- Filou ! Espèce de… t'es vivant, espèce de…
* Elle ne finit pas. Elle lui met un coup de poing dans l'épaule, puis le serre si fort que son masque craque.
- C'est quoi, ton vrai nom ? Tout de suite. J'le note.

# EVT067 Q14
* On lui a donné la chambre onze, avec moquette. Elle a mis un mannequin dedans, avec une crête, et s'est installée au bout du couloir, dans un vieux local de pompage.
- Bienvenue au Terrier ! Essuie pas tes pieds, ça ferait bizarre au sol.
* Un hamac, un ampli, des murs entièrement peints. En s'approchant, on voit qu'ils l'ont été plusieurs fois : sous la peinture, il y a encore de la peinture.
V: Pourquoi tu n'as pas pris la chambre ?
- Une chambre, c'est un truc qu'on vide, après. T'as vu comment ils font ? Une boîte en carton. J'laisserai pas une boîte. J'laisserai un mur. Bonne chance pour le plier.
[61=signer] * Dans un coin, un petit squelette tient un parasol. Il est daté du jour de votre rencontre.
? Elle a dit « après » comme on dit « jeudi ». Le hamac se balance.
> boite | Et si, moi, je voulais une boîte ? | Nyx vous prépare une boîte. Elle n'a pas dit quand vous l'ouvrirez, elle dit que ça peut prendre soixante ans.
- Tu veux une… Une boîte de moi ? Avec quoi dedans ?
V: Je ne sais pas. Mets ce que tu veux. Prends ton temps. Beaucoup.
- … J'pourrais mettre soixante ans à la remplir, pour t'embêter.
> couche | Laisse-moi une place sur le mur. | Il y a une place à votre nom sur le mur du Terrier. Nyx repeint autour.
- Où ?
V: En dessous. Pour que tu sois obligée de repasser dessus.
- J'repasserai pas dessus. J'ferai le tour. Voilà, t'as un trou à ton nom. C'est le truc le plus sérieux que j'aie jamais fait.
=
- Iris est passée. Elle a apporté un filtre d'air et une plante. J'lui ai dit : la plante va clamser, ici. Elle a répondu : « Pas forcément. » Avec un drôle de sourire.
V: Et la plante ?
- Elle fait des fleurs, cette idiote.
* La plante est dans un masque à gaz suspendu au plafond. Elle a trois fleurs, insolentes, violettes comme ses cheveux.

# EVT068 Q30
* Neon Underground : la fête sous la fête. Nyx a ouvert la trappe du nightclub et descendu une sono dans le collecteur. On danse les pieds dans deux centimètres d'eau phosphorescente.
- Bienvenue EN DESSOUS ! Règle un : y'a pas de règle un !
Roxanne: L'écho est monstrueux, ici ! C'est dégueulasse ! C'est parfait !
Filou: Trois Mètres ! Y'a un type en uniforme qui demande si on a une autorisation !
- Danse avec lui !
* Victoria, puisque c'est elle, danse avec Filou. Très bien, et avec un air de procès-verbal.
? Nyx vous attrape par les deux poignets. Dans l'eau, les lignes de ses bras se voient à peine. Tout brille, ici.
> danser | Danser jusqu'à ce que les piles meurent. | Vous avez dansé sous le nightclub jusqu'à la mort de la dernière pile, puis encore un peu.
- Les piles sont mortes !
V: Et alors ?
- ET ALORS RIEN ! On tape des pieds !
> bras | Tes bras brillent moins que le reste, ce soir. | Vous avez fait remarquer à Nyx qu'ici, tout le monde brillait comme elle. C'était calculé.
- Ouais. J'l'ai fait exprès. Une soirée où tout le monde brille. Comme ça, j'suis normale. C'est nul ?
V: C'est la plus belle triche de l'année.
=
* Quatre heures du matin. Il ne reste que des flaques et Filou endormi sur un caisson. Elle essore son tee-shirt à la main, assise au bord de la trappe.
- J'me suis dit un truc, là. J'me suis dit : « Faudra refaire ça l'an prochain. »
V: Et ?
- Et rien. J'dis jamais « l'an prochain », moi. C'est sorti tout seul. Quelqu'un a dû mettre un truc dans l'eau.

# EVT069 Q09
* Le laboratoire, lumière basse. Iris a posé le carnet vert sur la table et l'a laissé fermé. Puis elle est sortie. Nyx tourne autour depuis dix minutes.
- Bon. J'vais savoir. J'ai décidé. Reste là, tu bouges pas, tu fais meuble.
- Avant : l'arme, là, Last Hope. Ça coupe le lien de tout ce qui porte du Genesis. Et moi j'en porte. Donc le jour où vous appuyez, y'a peut-être un bout de moi qui s'éteint. Ou tout. Ou que dalle.
V: Personne n'appuiera sans toi.
- J'sais. C'est ça qui me fout la trouille. C'est à moi de dire.
@ami
- J'ai passé ma vie à pas m'attacher. J'ai été super forte. Et là, j'ai une plante, un Filou, une emmerdeuse en velours, et toi. J'suis foutue.
? Elle pose la main sur le carnet, sans l'ouvrir. Ses lignes pulsent vite.
> page | On ouvre ensemble. Page par page. | Vous avez ouvert le carnet vert avec Nyx. La courbe descend. Doucement, mais elle descend.
- Un, deux… attends. Ça descend, ça ? C'est bien quand ça descend ?
V: C'est écrit : « La patiente s'améliore. Ne pas le lui dire trop fort. »
- « La patiente. » J'vais la tuer. J'vais l'embrasser et j'vais la tuer.
> fille | Quoi qu'il y ait dedans, tu restes toi. | Vous avez dit à Nyx qu'elle restait elle, quoi qu'il y ait dans le carnet. Elle l'a ouvert après.
- C'est débile, comme phrase. Redis-la.
V: Tu restes toi.
- … Ça descend. Regarde. La courbe. Elle DESCEND. Oh la vache.
=
- Donc j'ai peut-être du temps. Plein. C'est la cata. J'ai rien prévu, moi, pour du temps.
V: On prévoira. À plusieurs.
- Ouais. Potes ? Genre pour de vrai ? Avec anniversaires et tout ?
V: Avec anniversaires et tout.
* Elle crache dans sa main, vous la tend, se ravise, l'essuie sur sa veste et vous serre dans ses bras à la place.
@romance
- Et y'a un autre truc à moi de dire. C'est que j'suis dingue de toi. Voilà. J'le balance avant d'ouvrir, comme ça t'as pas à me ménager à cause de la page douze.
* Elle n'a pas ri. Elle attend la suite avec le menton levé, comme on attend un seau d'eau.
? Le carnet est toujours fermé. Elle a tenu à ce qu'il le soit.
> avant | Moi aussi. Et je le dis avant, moi aussi. | Vous avez dit à Nyx que vous l'aimiez avant d'ouvrir le carnet. L'ordre comptait.
- Avant. T'as dit avant. … Répète un peu pour voir ?
V: Moi aussi. Page douze ou pas.
> embrasser+ | Je peux t'embrasser, avant la page douze ? | Vous avez demandé un baiser à Nyx avant la page douze. Il avait un goût de réglisse.
- … Ouais. Ouais, j'crois que c'est médicalement recommandé.
* C'est doux, presque prudent. Une femme qui défonce les portes, et qui frappe avant d'entrer.
> serrer- | Lui prendre les deux mains, carnet compris. | Vous avez pris les mains de Nyx par-dessus la page douze. Elle a serré la première, et le plus fort.
- T'as les mains moites.
V: C'est les tiennes.
- … Ouais. C'est les miennes. Lâche pas, hein.
> non~ | T'es une des personnes que je préfère au monde. Mais pas de cette manière. | Vous avez dit non à Nyx avant la page douze. Elle a dit que l'ordre était bon.
- Outch. … Attends, je vérifie. Non, ça va. J'ai encore toutes mes dents.
V: Tu voulais qu'on te ménage pas.
- Ouais, ben c'est réussi ! T'as pas fait les yeux, au moins. C'est le principal. J'supporte tout sauf les yeux.
V: Et pour la page douze ?
- Pour la page douze, tu bouges pas d'ici. C'était pas une condition, le reste. Un pote, ça tient aussi le carnet.
- Allez. On ouvre. Un, deux… Attends. Ça descend, ça ?
* Ça descend. Elle regarde la courbe, puis vous. Elle vous met un coup de poing dans l'épaule, assez fort, et ne retire pas sa main.
=
- Conditions ! Pas de pitié. Jamais. Et si j'fais une blague sur ma mort, tu ris ou tu m'engueules, mais tu fais pas les yeux.
V: Pas les yeux. Promis.
- Bon. On ouvre. Un, deux… Attends. Ça descend, ça ?
[adulte] * Ça descend. Elle regarde la courbe, puis vous, puis la courbe. Elle éteint la lampe du labo : ses bras brillent à peine. « Viens, dit-elle. J'ai du temps à perdre, maintenant. Avec toi. »
[sobre] * Ça descend. Elle regarde la courbe, puis vous, puis la courbe. Elle éteint la lampe du labo : ses bras brillent à peine. « Viens, dit-elle. On monte sur le toit. J'ai du temps à perdre, maintenant. » Elle ne lâche pas votre manche de toute la nuit.

# EVT070 Q01
* Le grand mur nord, trente mètres de béton gris. Nyx a demandé des échelles, quarante seaux et tout le monde.
- Révolution ! Mode d'emploi : chacun peint sa tête. Grandeur nature. Et dessous, son VRAI nom. Pas de blaze, pas de grade.
Victoria: Et ceux qui ne savent pas dessiner ?
- Ils font un rond. Un rond avec un nom, c'est déjà quelqu'un.
* Ils viennent tous. Raven peint sept silhouettes. Jillian hésite, puis écrit « Jillian ». Filou écrit « Bertrand » et menace quiconque rira.
Raven: Il me faut six places de plus.
- Prends-en sept, j'sais compter.
@ami
? Elle a gardé une place au centre. Elle est vide. Elle a un rouleau dans chaque main.
> elle | C'est la tienne. Vas-y. | Nyx s'est peinte à taille réelle, pour la première fois. Un mètre soixante-neuf.
- J'me suis toujours faite de trois mètres. Pour qu'on me voie. … Un mètre soixante-neuf. Regarde. C'est tout petit. C'est moi.
> tour | Je tiens l'échelle. Et je peins tes bottes. | Vous avez peint les bottes de Nyx sur le mur nord. Elles sont trop grandes. Elle refuse qu'on les corrige.
- T'as fait des palmes !
V: C'est du mouvement.
- C'est des PALMES. Touche plus à rien. J'les garde.
=
- J'ai dit ma réponse au conseil. Pour Last Hope. S'il faut couper, on coupe. J'suis d'accord. Mais c'est moi qui choisis le moment, et vous êtes tous là. Tous.
V: Tu as peur ?
- À mort. Ha. … Ouais, j'ai peur. C'est nouveau. Avant, j'avais rien à perdre. Vous êtes pénibles, tous.
* Sous son portrait, elle écrit son vrai nom. Vous êtes la seule personne à le lire à voix haute. Elle le raye, puis le réécrit, plus gros. Dessous, elle ajoute : « À suivre. »
@romance
? Elle a gardé deux places, au centre. Côte à côte. Elle fait semblant que c'est une erreur de mesure.
> cote | Il y a une erreur de mesure. Je la prends. | Vous êtes peints côte à côte sur le mur nord. Les épaules se touchent.
- J'mesure comme un pied.
V: Heureusement.
> main | Peindre votre main dans la sienne. | Sur le mur nord, votre main tient celle de Nyx. Elle a dit que c'était ringard, puis elle a mis du vernis.
- Main dans la main ? C'est d'un RINGARD. … Attends, bouge pas, j'te fais des ongles.
=
- J'ai répondu au conseil. S'il faut couper le lien, on coupe. Et si j'm'éteins un peu, ben… tu m'as en couleur.
V: Et si tu ne t'éteins pas ?
- Alors t'es dans de beaux draps. J'ai commencé un calendrier. J'ai mis des trucs dessus. Des trucs en OCTOBRE.
[adulte] * Au Terrier, le hamac est fait pour une personne. Il en porte très bien deux. Au plafond, la plante a fait une quatrième fleur.
[sobre] * Au Terrier, le hamac est fait pour une personne. Vous prenez le fauteuil crevé. Au plafond, la plante a fait une quatrième fleur.
- J'veux rester. Voilà. C'est mon truc le plus punk.
[adulte] * Elle souffle sur la lampe. On ne voit plus que ses bras, à peine, comme une ville au loin. Puis elle tire le rideau.
[sobre] * Vous parlez jusqu'à ce que la lampe s'épuise. On ne voit plus que ses bras, à peine, comme une ville au loin. Elle s'endort au milieu d'une insulte. Vous tirez le rideau en partant.
`,
  talks: `
Tu sais que si tu lèches le mur du collecteur, t'as la langue qui picote ? | Tu as LÉCHÉ le mur ? => Deux ans sans télé. On s'occupe. | Quel goût ? => Citron. Un citron qui t'en veut.
J'ai appris « patience » à Filou. Aux cartes, hein. Pas le concept. | Il triche ? => À la patience ! Tout seul ! C'est un artiste. | Et toi, la patience ? => J'attends que ça passe. Ah, zut, c'est ça, en fait.
Freya m'a donné un pull. En laine. À moi. | Il te va ? => J'ai fait des trous. Elle a rien dit. Elle a recousu les trous. En vert. | Il gratte ? => De ouf. J'le quitte plus.
Le doc Weiss dit que j'suis « un cas fascinant ». | Tu as répondu quoi ? => Que lui, il était un cas normal, et qu'il avait l'air plus triste que moi. | Et Iris, elle dit quoi ? => Elle dit « bonjour, Nyx ». J'préfère.
C'est marrant, les gens ici rangent leurs godasses par paires. | Toi non ? => Les miennes, elles se détestent. Faut les laisser vivre. | C'est l'usage. => Ouais. J'ai essayé hier. C'était presque joli. J'ai flippé.
T'as déjà eu un chez-toi que t'as aimé ? Genre à en être malade ? | Oui. Celui-ci. => … C'est de la triche, ça. | Parle-moi du tien. => Un hamac, une plante, vingt casse-pieds. J'suis malade, là. J'crois que c'est ça.
J'ai pris rendez-vous. Dans trois mois. Chez Rebecca. Pour un truc de dents. | C'est bien. => TROIS MOIS, Régul. J'ai rendez-vous dans le futur ! | Tu iras ? => J'ai mis un rappel. Sur le mur. Il fait deux mètres.
Tu crois qu'on peut manquer à quelqu'un pendant qu'on est encore là ? | Oui, le mardi. => C'est précis, dis donc. Et flippant. J'viens mardi, alors. | Tu me manques là. => J'suis à trente centimètres, andouille. … Viens, vingt.
`
};
