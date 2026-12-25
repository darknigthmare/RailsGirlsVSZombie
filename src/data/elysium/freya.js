// Freya — la solitude n'est pas de la discipline.
export default {
  love: ['G02', 'G15', 'G13'], like: ['G05', 'G16', 'G10', 'G08'],
  thanks: { love: "… Asseyez-vous tous. Non. Toi. Assieds-toi. Il faut que je te fasse à manger.", like: "Bon objet. Il tiendra l'hiver.", meh: "Merci. Je ne sais pas à quoi ça sert. Ça tiendra compagnie à l'étagère." },
  haunts: ['Q26', 'Q15', 'Q01', 'Q18', 'Q05', 'Q04'],
  home: { style: 'nordique', text: "Du bois clair, des peaux synthétiques, un poêle qui ne s'éteint jamais. Sur la table, une radio à manivelle, une chaise, et un cahier dont les réponses sont toujours restées blanches.", wall: '#8b7a62', floor: '#6b5236', accent: '#9fd8f2' },
  decor: [["Banc de galère", 800, "Six rameurs. Elle l'a poncé pendant tout un hiver, seule, sans se demander pourquoi six."], ["Lampe-tempête", 350, "À la fenêtre peinte. Pour qui rentrerait tard."], ["Couverture à deux", 600, "Tricotée trop grande. Elle dit que c'est une erreur de compte."], ["Tête de proue", 1300, "Une dame de bois au menton cassé. On lui dit bonsoir."], ["Deuxième bol", 200, "En bois. Le sien a dix-sept ans. L'autre est neuf."]],
  events: `
# EVT131 Q01
* Le convoi du nord arrive couvert de givre. Une seule personne en descend. Un mètre quatre-vingt-cinq, des tresses, une hache au dos. Elle regarde le quai, les lampes, les gens. Elle ne bouge pas.
V: Freya ? Bienvenue à Elysium.
- Il y a du monde.
V: Quatre cents personnes.
- C'est beaucoup de réponses.
* Elle a un cahier sous le bras et une radio à manivelle en bandoulière. La radio grésille doucement. Personne n'y prête attention, sauf elle, sans arrêt, du coin de l'oreille.
Morgan: Ouh là, elle est GELÉE ! Viens par ici, ma grande, que je te dégèle !
- Non.
Morgan: Ah. Elle est gelée ET têtue. Je l'adore !
? Elle n'a pas franchi la ligne jaune du quai. On dirait qu'elle attend une autorisation.
> radio | La radio, vous la voulez près de vous ? | Vous avez trouvé une prise pour la radio de Freya avant de lui trouver un lit. Elle l'a noté dans son cahier.
- Oui. … Oui. Il y a deux mois que personne ne m'a demandé ce que je voulais. Il n'y avait personne.
> soupe | Il y a de la soupe. Elle est chaude. | Vous avez servi une soupe à Freya. Elle l'a laissée refroidir, par habitude, puis l'a finie en silence.
- Laquelle ?
V: Pois. Je crois.
- Bien. L'hiver commence toujours par les pois.
=
- J'ai tenu White Death. La station. Soixante-trois jours. J'appelais à sept heures et à dix-neuf heures.
V: Et on vous répondait ?
- Le vent. Il a une bonne élocution.
* À dix-neuf heures précises, elle s'assoit au bout du quai, tourne la manivelle et parle dans l'appareil. « Ici Freya. Tout va bien. À vous. » Elle attend dix minutes. Puis elle va se coucher.

# EVT132 Q15
* Trois tasses de bois. Yuki verse, Freya regarde l'eau tomber. Une feuille se déploie lentement au fond. On vous a fait une place, sans un mot, en décalant un bol.
Yuki: Thé d'hiver. Il a un goût de fumée et de patience.
- Il faut le boire quand on ne sent plus ses doigts.
V: Je les sens très bien.
- Attends.
* Vous attendez. Le silence n'est pas vide : on y entend la vapeur, un train, la respiration de Yuki. Au bout d'un moment, sans savoir pourquoi, vous avez envie de parler plus bas.
? La première gorgée est terrible. On dirait qu'on boit une cabane.
> grimace | Être honnête : c'est épouvantable. | Vous avez dit la vérité sur le thé d'hiver. Freya en a été très satisfaite.
V: C'est épouvantable.
- Oui.
Yuki: Oui.
- Il est bon à la quatrième fois. La première, il vérifie qui tu es.
> finir | Finir le bol. Sans un mot. | Vous avez fini votre premier bol de thé d'hiver. On vous a resservi. C'était le piège.
* Vous le videz. Elle vous regarde faire comme on regarde un petit bateau passer une grosse vague. Puis elle vous ressert.
- Tu reviendras.
=
Yuki: Freya ne m'a jamais dit pourquoi elle vient, le mercredi.
- Tu ne l'as jamais demandé.
Yuki: Non. Je pose une tasse.
- C'est pour ça que je viens.
* Quand vous vous levez, on ne vous dit pas au revoir. Mais le mercredi suivant, il y a quatre bols. Le quatrième, c'est pour le vent, dit Freya. « On ne sait jamais. »

# EVT133 Q26
* L'épreuve d'endurance. Un bassin glacé, un bassin brûlant, et le règlement affiché par Freya : « On entre. On reste. On sort quand on n'a plus rien à prouver. »
Sasha: Le record, c'est quoi ?
- Quarante minutes. Un phoque.
Sasha: Un PHOQUE ? On peut battre un phoque !
* Sasha saute. Sasha hurle. Sasha tient onze minutes, bleue, héroïque, en chantant l'hymne national. Puis Freya entre, comme on entre dans une cuisine, et s'assoit dans la glace.
? L'eau est noire. Un petit glaçon vous fait signe, dirait-on.
> entrer | Entrer. Et l'admettre tout de suite : c'est affreux. | Vous avez tenu quarante secondes dans l'eau glacée. Freya a parlé d'un excellent jugement.
V: C'est affreux ! C'est AFFREUX !
- Alors sors.
V: Et les quarante minutes ?
- Le phoque n'avait pas d'amis au sec. Sors. Tu as gagné.
> bord | Rester au bord, avec trois serviettes. | Vous avez tenu les serviettes. Freya vous a dit que sur un bateau, c'est la personne la plus importante.
- C'est bien. Il faut toujours quelqu'un au bord.
V: Je n'ai rien fait.
- Tu regardais. J'ai repêché cent quarante-deux personnes. Les autres, personne ne les regardait.
=
* Sasha ressort, enveloppée dans trois couvertures, claquant des dents. Freya est toujours dans l'eau. Elle ne grelotte pas. Elle n'a pas l'air de sentir quoi que ce soit.
Sasha: M-mais… tu… tu sors QUAND ?
- Quand on me le dira.
V: Freya. Sors.
- … Ah. D'accord.
* Elle sort aussitôt. Ses lèvres sont presque blanches. Elle semble étonnée que ce soit aussi simple.

# EVT134 Q02
* Le garage. Morgan a construit un four à pain au lance-flammes. Freya a construit une glacière. Les deux se partagent la même bouteille de gaz, et un sens très différent de la fête.
Morgan: Du pain chaud !
- Du poisson froid.
Morgan: MAIS QUI VEUT DU POISSON FROID À SIX HEURES DU MATIN ?
- Moi.
* La bouteille de gaz a givré d'un côté et rougi de l'autre. Bruno a posé un casque sur sa tête et un autre sur celle de sa cafetière.
? On vous tend simultanément une miche fumante et un hareng.
> tartine | Mettre l'un sur l'autre. | Vous avez inventé la tartine Feu et Glace. Elle est au menu de la cantine le vendredi.
Morgan: Il… l'a mis DESSUS.
- Fais voir.
* Elles mordent. Un silence extraordinaire. Le beurre fond, le poisson non.
- C'est bien.
Morgan: C'est… oh, la vache. C'est NOUS. C'est nous en tartine !
> dispute | Vous vous disputez, ou vous vous parlez ? | Vous avez demandé à Freya et Morgan si elles se disputaient ou si elles se parlaient. Elles ont répondu en même temps.
- On se parle.
Morgan: ON SE PARLE !
- Elle parle. Je réponds. Dans l'ordre, c'est une conversation.
=
Morgan: Le matin, si je l'entends pas râler, je monte voir. Une fois, elle avait juste bien dormi. J'ai eu une peur bleue.
- Elle a défoncé la porte.
Morgan: Elle était ouverte ! Je l'ai su après !
- Je ne ferme plus. C'est moins cher.
* Elle mange le quignon, celui que Morgan laisse toujours pour elle sans le dire. Elle n'en parle pas non plus. Dans le poêle du garage, le feu baisse, tranquille, à température exacte.

# EVT135 Q05
* Dix-neuf heures. Le commandement est désert. Elle a posé sa radio à manivelle à côté du grand émetteur, comme une barque près d'un cargo. Le cahier est ouvert.
- Assieds-toi. C'est l'heure.
- Ici Freya. Tout va bien. À vous.
* Rien. Le vent, peut-être. Elle note l'heure, puis, dans la colonne d'en face : un trait. Des pages, des pages de traits.
V: Tu appelles encore White Death ?
- Il y avait un cotre. Le Havørn. Sept personnes. Ils sont sortis au jour deux. J'ai dit : je garde la radio. Ils ont dit : on rappelle à sept heures.
- J'ai tenu l'horaire. C'était mon travail. On m'a dit que j'avais fait preuve d'une grande discipline.
? Elle tient le stylo au-dessus de la colonne. Le trait n'est pas encore tracé.
> repondre | Prendre l'autre micro. « Ici Elysium. On vous reçoit. » | Vous avez répondu à Freya par la radio, à un mètre d'elle. Le cahier porte ce jour-là un mot au lieu d'un trait.
V: Ici Elysium. On vous reçoit, Freya. À vous.
* Elle regarde l'appareil. Elle ne vous regarde pas. Ses épaules descendent d'un centimètre, puis de dix.
- … Reçu, Elysium. … Reçu.
> colonne | Tu attends qui, à dix-neuf heures ? Eux, ou quelqu'un ? | Vous avez demandé à Freya qui elle attendait. Elle a mis longtemps, et elle a dit : « Quelqu'un. »
- Eux.
* La radio grésille. Longtemps.
- … Quelqu'un. N'importe qui. Depuis le quatrième jour, j'aurais pris n'importe qui.
=
- J'ai appelé ça de la discipline. Parce que l'autre mot, on ne me l'avait pas appris. Il faut dire quoi ?
V: Solitude.
- C'est plus court. Ça pèse plus.
* Elle écrit le mot dans le cahier, au crayon, dans la marge. Elle le regarde comme on relève une position en mer. On sait enfin où l'on est. C'est loin. Mais on sait où.

# EVT136 M018
* White Death. La station, blanche sur blanc. À l'intérieur, son lit, fait. Son bol. Sur la vitre, deux mois de bâtons gravés à l'ongle.
- C'est plus petit.
Jillian: Signal radio à quatre kilomètres, dans la glace. Ancien. Il se répète toutes les douze heures.
* Freya s'est figée. Dans l'appareil, sous le vent, une voix d'homme, usée par le froid : « Havørn à White Death… à vous… Havørn à White Death… »
- C'est une balise. Automatique. Il l'a mise en boucle. Ils n'avaient plus de… Je n'entendais que le vent. Il y avait la montagne entre nous. Ils RÉPONDAIENT.
? La tempête monte. Quatre kilomètres aller. Elle a déjà la hache à la main.
> aller | On y va encordés. | Vous avez marché jusqu'au Havørn, au bout de la corde de Freya. Ils étaient quatre, dans la cale, vivants, avec un cahier plein.
- Encordés. Tu tombes, je tombe.
V: C'est le principe.
* Trois heures de blanc. Puis une coque, couchée. Elle frappe à la hache contre la tôle. Trois coups. De l'intérieur, on répond.
> appeler | Appelle. Monte sur le toit et appelle. | Freya a appelé depuis le toit de la station, et la montagne a cédé. Ils étaient quatre. Ils ont tiré une fusée.
- D'ici, ça ne passait pas.
V: Tu étais dedans. Cette fois, monte sur le toit.
* Elle monte. Elle tourne la manivelle. « Ici Freya. Tout va… Ici Freya. À vous. À VOUS. » Un long souffle. Et, très loin, rouge dans le blanc, une fusée.
=
Jillian: Le wagon peut avancer de deux kilomètres. Pas plus. Dites « un » quand vous les avez.
- Un. Deux. Trois. Quatre. Il en manque trois.
V: Je sais. Il y en a quatre.
- … Oui. Il y en a quatre.
* Le patron du Havørn a la barbe pleine de glace. Il ouvre son cahier devant elle. Deux colonnes. Dans la première, ses appels. Dans la seconde, tous les soirs à dix-neuf heures : « Entendu Freya. Elle va bien. »

# EVT137 Q14
* Ça sent la résine et le pain noir. Un poêle, un banc trop long, des couvertures. Une seule chaise. Freya vous regarde chercher où vous mettre et découvre visiblement le problème.
- Je n'ai qu'une chaise.
V: Il y a le banc.
- C'est un banc de nage. Pour ramer. … Oui. On peut aussi s'asseoir dessus.
* Sur la table, le cahier. À côté, l'autre, celui du Havørn. Elle les a posés tranche contre tranche. Les deux colonnes se répondent.
- Je lis une page de chaque, le soir. « Ici Freya. » « Entendu Freya. » Je le savais ce jour-là et je ne le savais pas.
? Le poêle ronronne. Elle vous a mis d'office une couverture sur les genoux. Elle fait trois mètres de large.
> histoire | Raconte-moi une tempête. Une bonne. | Freya vous a raconté une tempête. Elle a duré trois jours, l'histoire, trois heures.
- Une bonne tempête.
V: Il y en a ?
- Celle du 9 novembre. On a perdu le gouvernail et gagné un chat.
> couverture | Elle est pour deux, cette couverture. | Vous avez partagé la couverture à deux de Freya. Elle a dit que c'était une erreur de compte. Puis elle a dit que non.
- J'ai perdu le compte des mailles.
V: Pendant un mètre et demi ?
- … J'étais distraite. Pousse tes pieds.
=
- Ma mère laissait toujours une lampe à la fenêtre. Même quand tout le monde était rentré. Je lui ai demandé pourquoi. Elle m'a dit : « Pour ceux qu'on ne connaît pas encore. »
V: Tu en as une ?
- Je n'ai pas de fenêtre.
* Vous regardez le mur. Vous regardez Freya. Le lendemain, Nyx a peint un fjord entre deux poutres, avec une lune trop grosse. Freya a accroché la lampe-tempête devant. Elle brûle toute la nuit.

# EVT138 Q30
* Gala d'hiver. Du faux givre partout, un ours de papier, et Morgan en robe rouge qui fait fondre le décor en riant. Freya est venue en laine blanche, bronze aux poignets. Elle tient la porte. Depuis une heure.
Morgan: Elle tient la PORTE ! À son propre bal !
- Il y a des gens qui entrent.
Morgan: Il y a des gens qui DANSENT !
- Ils sont entrés par la porte.
? La porte se tient très bien toute seule. Freya, elle, a l'air moins sûre.
> chanter | Il paraît que tu chantes, en mer. | Freya a chanté au Gala d'hiver. C'était grave, lent, et l'ours de papier a eu l'air de pleurer.
- Qui l'a dit ?
V: Le patron du Havørn.
- Il parle trop. C'est une chanson pour ramer.
* Elle chante. Une voix de fond de cale. On ne danse plus : on se balance, trois cents personnes, comme une seule coque.
> porte | On échange. Je tiens la porte. | Vous avez tenu la porte du Gala d'hiver pendant que Freya dansait. Il est entré quarante-trois personnes et un courant d'air.
- Tu ne sais pas comment elle grince.
V: J'apprendrai.
* Elle vous montre. Elle s'éloigne de trois pas, revient vérifier, repart. Morgan l'attrape au vol et ne la rend plus.
=
Morgan: Tu as chaud ?
- Oui.
Morgan: TU AS CHAUD ? Toi ? Quelqu'un, notez-le !
- C'est supportable.
* À une heure, elle retourne à la porte. Elle l'ouvre en grand, et la cale avec sa hache pour qu'elle reste ouverte. Puis elle revient danser.

# EVT139 Q26
* Les sources, tard. La vapeur monte droit. Elle a posé la hache loin, contre le mur du fond, et la radio encore plus loin. Il est dix-neuf heures cinq.
V: Tu n'as pas appelé.
- Non. J'ai demandé au patron du Havørn de le faire. Il a dit : « Ici Freya tout va bien. » Il m'imite mal.
- J'ai deux phrases. Je les ai apprises. Si je m'arrête au milieu, c'est normal. C'est comme rompre la glace. Il y a un moment où ça ne bouge pas.
@ami
- La première : je n'ai plus envie d'être seule pour voir si j'en suis capable.
* La vapeur passe. Elle avait raison, il y a un moment où ça ne bouge pas.
- La seconde : tu es de l'équipage. On ne quitte pas l'équipage. On peut être en mer, on peut être loin, on peut être en colère. On est de l'équipage.
? Elle vous tend son bol. Le vieux. Celui de dix-sept ans.
> bol | Boire dans le vieux bol. | Vous avez bu dans le vieux bol de Freya. C'est ainsi qu'on entre dans l'équipage. Le reste, c'est la vaisselle.
- Voilà.
V: C'est tout ?
- Il faut le laver, maintenant.
> poste | Et quel est mon poste, à bord ? | Vous tenez le poste de veille dans l'équipage de Freya. Celui qui regarde.
- Tu es au bord. Tu regardes. Je t'ai dit que c'était la personne la plus importante.
V: Tu parlais des serviettes.
- Je parlais de toi. Il faisait froid. J'ai dit serviettes.
=
- L'hiver ne se presse pas. J'ai toujours dit ça. Je voulais dire : il faut attendre.
V: Et maintenant ?
- Maintenant je crois que ça veut dire : on a le temps.
* Elle vous pose une main sur la tête, lourde, chaude, ruisselante, comme on touche le bois d'un bateau avant de partir. Ou en rentrant.
@romance
- La première : quand tu descends sur le quai, je m'arrête d'écouter la radio.
* La vapeur passe. Le moment où ça ne bouge pas dure très longtemps. Vous ne poussez pas. Elle vous en est reconnaissante, cela se voit à ses mains.
- La seconde, c'est la même. En plus court. … Je t'aime.
? Elle a soufflé, après, comme on souffle après un effort de treuil.
> recu | Reçu, Freya. À vous. | Vous avez répondu « Reçu, Freya. À vous. » Elle a ri dans la vapeur, un grand rire grave que personne ne connaissait.
- C'est… oh. C'est très bien. « À vous. » Il faut que je réponde, alors.
V: C'est la procédure.
- Alors : oui. Tout va bien. Terminé. Non. Pas terminé.
> glace | Approcher un peu. Lui laisser la fin du chemin. | Vous avez fait la moitié du chemin dans l'eau chaude. Freya a fait l'autre. Il lui a fallu quatre minutes.
* Vous avancez. Vous vous arrêtez. L'eau s'apaise. Une minute, deux, quatre. Puis elle vient, d'un seul mouvement, comme une débâcle.
- J'étais lente.
V: Tu étais à l'heure.
> non~ | J'ai bien reçu, Freya. Je ne peux pas répondre la même chose. | Vous avez répondu non à Freya, clairement, sans quitter la fréquence. Elle dit qu'un canal ouvert suffit.
- Reçu.
* La vapeur passe. Elle ne se ferme pas. Elle respire, deux fois, comme on laisse filer un cordage.
- J'ai attendu dix-sept hivers une réponse. N'importe laquelle. Toi, tu réponds dans la minute. C'est… bien. Ça fait mal, et c'est bien.
V: Tu veux que je sorte de l'eau ?
- Non. L'eau n'y est pour rien. Reste. Elle est à quarante degrés, c'est trop chaud, on souffre ensemble.
V: On garde les règles ? On dit quand on part, on dit quand on rentre ?
- On les garde. C'étaient des règles d'équipage, avant. Je les avais juste mises au mauvais endroit.
=
- Mes règles. On dit quand on part. On dit quand on rentre. On ne promet pas l'heure. Et si l'un des deux gèle, l'autre ne crie pas. Il vient, il s'assoit.
V: Et on ramène du pain ?
- Et on ramène du pain. Tu apprends vite.
[adulte] * Son front contre le vôtre est brûlant. Elle vous embrasse sans hâte, avec la certitude tranquille des marées. Au bout du couloir, un vieux marin annonce à la radio, d'une voix de fausset, que tout va très bien pour elle.
[sobre] * Son front contre le vôtre est brûlant. Vous restez ainsi sans hâte, avec la certitude tranquille des marées. Au bout du couloir, un vieux marin annonce à la radio, d'une voix de fausset, que tout va très bien pour elle.

# EVT140 Q05
* Le conseil a voté : Elysium aura une balise. La Balise du Nord, tenue jour et nuit, pour tous ceux qui appellent. On a demandé à Freya d'en être la gardienne.
- Non.
Marcus: … Pardon ?
- Pas moi. Nous. J'ai fait un tableau. Vingt-quatre personnes. Une heure chacune. Personne ne veille seul, il y a toujours deux chaises.
Morgan: J'ai trois heures du matin ! J'ai demandé trois heures du matin !
@ami
? Elle vous tend le tableau. Il y a une case vide, à dix-neuf heures. À côté, son nom.
> case | Signer la case de dix-neuf heures. | Vous prenez le quart de dix-neuf heures avec Freya. Elle apporte le thé. Il est bon, depuis la quatrième fois.
- L'horaire te va ?
V: Je connais bien la voix, à dix-neuf heures.
> cahier | Et le cahier ? Qui tient la colonne de droite ? | Le cahier de la Balise a deux colonnes. La colonne de droite n'a jamais eu un seul trait.
- Celui qui répond. On écrit ce qu'on a répondu. Pas de traits.
V: Et s'il n'y a personne au bout ?
- On répond quand même. « Entendu. » Quelqu'un finira par lire.
=
* Dix-neuf heures. Le voyant s'allume. Une voix d'enfant, minuscule, quelque part au bord d'une mer : « Allô ? Il y a quelqu'un ? »
- Oui.
* Elle doit s'arrêter. Elle pose la main à plat sur la table. Morgan, derrière, ne fait aucun bruit, ce qui prouve que c'est grave.
- Oui, petit. Il y a quelqu'un. Il y a beaucoup de monde. Reste près de la radio. À toi.
V: Tu pleures.
- C'est la glace. Elle fond. C'est la saison.
@romance
? Elle vous tend le tableau. À dix-neuf heures, elle a écrit vos deux noms. Au crayon.
> encre | Repasser les deux noms à l'encre. | Vous avez écrit vos deux noms à l'encre, à dix-neuf heures, sur le tableau de la Balise.
- L'encre, ça ne s'efface pas.
V: Non.
- Bien. J'ai appuyé très peu, au crayon. Au cas où. … Il n'y a pas de cas où.
> chaises | Deux chaises. Rapprochées. | À dix-neuf heures, les deux chaises de la Balise sont l'une contre l'autre. Le règlement ne dit rien là-dessus.
- Le règlement dit deux chaises. Il ne dit pas l'écart.
Morgan: MOI JE LE DIS ! ZÉRO !
=
* Dix-neuf heures. Une petite voix, au bord d'une mer : « Il y a quelqu'un ? » Freya prend votre main, et répond.
- Oui, petit. Il y a quelqu'un. À toi.
* Le quart finit à vingt heures. Vous remontez par le quai. Il fait froid, et elle vous a mis son col de fourrure sans vous demander, puis elle vous a demandé.
- J'ai rangé la vieille radio. Celle à manivelle. Elle est sur l'étagère, près du bol. Elle a mérité.
V: Et si quelqu'un appelle dessus ?
- Il t'aura, toi. Tu as le sommeil léger. Moi, je compte dormir.
[adulte] * La lampe brûle devant le fjord. Elle ferme la porte, pour la première fois depuis des mois, et ajoute une bûche. L'hiver ne se presse pas. Vous non plus.
[sobre] * La lampe brûle devant le fjord. Elle ajoute une bûche, vous donne le deuxième bol, et tricote en face de vous jusqu'à ce que la soupe soit froide. L'hiver ne se presse pas. Vous non plus. Quand vous partez, elle dit l'heure, et vous dites la vôtre.
`,
  talks: `
Bon vent, aujourd'hui. | On est sous terre. => Oui. C'est pour ça qu'il est bon. | Tu l'entends ? => Dans la gaine C. Il dit « ouest ».
Morgan a chanté sous ma fenêtre. | Tu n'as pas de fenêtre. => Non. Elle avait apporté un cadre. | C'était bien ? => C'était fort. Je n'ai rien cassé. C'est bon signe.
Il y a sept nœuds utiles. Les autres, c'est pour s'occuper les mains. | Apprends-m'en un. => Celui-ci. Il tient tant qu'on tire. Il lâche dès qu'on arrête. C'est un nœud poli. | Tu en connais combien ? => Quarante. J'ai eu de longs hivers.
Un garde m'a demandé si la hache était décorative. | Et ? => Je lui ai coupé son pain avec. Il a trouvé ça décoratif. | Elle l'est un peu. => Un peu. J'ai mis un ruban à Noël. Le chat l'a pris.
J'ai compté mes mots, hier. Deux cents. C'est mon record. | Avec qui ? => Morgan. Il m'en a fallu cent quatre-vingts pour en placer vingt. | Tu es fatiguée ? => De la mâchoire. C'est une bonne fatigue.
En mer, si on voit une lumière, on la note. Même si on ne sait pas ce que c'est. Surtout si on ne sait pas. | Tu as noté quoi, hier ? => « Lumière rose, dix-huit heures, quai nord. Bruyante. Probablement Ashley. » | Et moi ? => Tu es en page de garde.
J'ai dormi sans la radio. J'ai entendu les autres respirer, dans le couloir. Vingt souffles. | Comment c'était ? => Comme un port. | Tu les as comptés ? => Non. J'ai dormi. C'est ce que je te dis.
Assieds-toi. Ne dis rien. Voilà. | … => Bien. C'était une très bonne conversation. | Pourquoi ? => Parce qu'à deux, ça compte. Seule, c'était juste du silence.
`
};
