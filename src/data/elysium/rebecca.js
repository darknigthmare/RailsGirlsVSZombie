// Rebecca — s'asseoir, et se laisser soigner.
export default {
  love: ['G24', 'G15', 'G07'], like: ['G02', 'G22', 'G05', 'G04'],
  thanks: { love: "Oh. C'est exactement… Attends, je m'assois. Voilà. Tu vois ? Je m'assois. Merci.", like: "Tu as pensé à toi, aussi, aujourd'hui ? Non ? Merci quand même. Mange quelque chose.", meh: "C'est adorable. Je vais trouver un patient à qui ça fera plaisir. Tu ne m'en veux pas ?" },
  haunts: ['Q11', 'Q33', 'Q16', 'Q15', 'Q09', 'Q25'],
  home: { style: 'floral', text: "Des fleurs séchées à chaque poutre, un lit toujours fait, et une chaise sur laquelle il y a toujours quelque chose. Le registre de Mercy est dans un tiroir qui ferme mal.", wall: '#8fa79a', floor: '#7a6552', accent: '#4fc4b8' },
  decor: [["Serre de fenêtre", 700, "Il n'y a pas de fenêtre. Les fleurs font comme si."], ["Fauteuil à bascule", 900, "Offert par Sasha, avec obligation d'usage."], ["Rideaux de lin", 400, "Ils viennent des draps de Mercy. On les a lavés très longtemps."], ["Armoire à tisanes", 550, "Trente-deux bocaux. L'un d'eux contient du chocolat, étiqueté « ortie »."], ["Réveil sans aiguilles", 300, "Cadeau de Luna, pour les jours de repos."]],
  events: `
# EVT081 Q11
* L'infirmerie est pleine. Une femme rousse, brassard blanc, fait quatre choses à la fois et vous examine du coin de l'œil pendant la cinquième.
- Assieds-toi. Tu es de la régulation, tu dors cinq heures, et tu as mal au genou gauche.
V: Je venais juste dire bonjour.
- Bonjour. Le genou. Monte le pantalon.
Alice: Elle est arrivée il y a deux heures. Elle a déjà réorganisé l'armoire. Je retrouve tout. C'est effrayant.
- Rebecca. Urgences de Mercy Hospital. Respire. Ça pince. Encore. Voilà, c'est fini, tu as été très bien.
? Elle a déjà un autre pansement à la main et cherche où le poser.
> toi | Et toi, tu dors combien d'heures ? | Vous avez demandé à Rebecca combien d'heures elle dormait. Elle a changé de sujet en quatre secondes.
- Moi ? Suffisamment. Alice, le lit trois a de la fièvre.
Alice: Le lit trois est vide, Rebecca.
- Alors il va mieux. Tant mieux.
> aider | Je peux aider ? | Votre premier travail à l'infirmerie : tenir une lampe. Rebecca a dit que vous la teniez bien.
- Tiens cette lampe. Plus haut. Ne regarde pas si tu n'aimes pas. Parle-lui, il s'appelle Joseph, il adore les trains.
* Vous parlez de trains à Joseph pendant vingt minutes. Il ne s'aperçoit pas qu'on lui a recousu la main.
=
- Tu reviendras me montrer ce genou jeudi.
V: Il va très bien, ce genou.
- Je sais. Jeudi quand même. J'aime revoir les gens debout.
* En sortant, vous remarquez la chaise près de son bureau. Elle est couverte de dossiers, d'écharpes, de bocaux. On devine qu'elle n'a jamais servi.

# EVT082 Q25
* Alice et Sasha ont tendu un piège. Il s'agit du spa, d'une serviette et d'un écriteau : « Contrôle sanitaire urgent ».
Sasha: Elle arrive. Tout le monde en place. Régul, tu fais le malade.
V: J'ai quoi ?
Sasha: Un truc relaxant.
- Où est le blessé ? Combien ? Écartez-vous, laissez-le resp… Il n'y a pas de blessé.
Sasha: Il y a toi ! Trente-six heures de service ! Assise !
- J'ai une tournée à dix-sept heures.
Sasha: Alice l'a faite à seize heures. Balle de match, Rebecca.
? Elle vous regarde, vous. Elle mesure la distance jusqu'à la porte.
> douleur | J'ai très mal. Il faut que quelqu'un reste assis avec moi. | Vous avez simulé une douleur assez grave pour que Rebecca s'assoie avec vous. Elle n'a pas été dupe. Elle s'est assise.
- Où ça ?
V: Partout. C'est vague. C'est très grave.
- Tu mens extrêmement mal. … Dix minutes. Pour ton « vague ».
> vingt | Juste vingt minutes. Je garde ta montre. | Vous avez gardé la montre de Rebecca pendant une heure dix. Vous lui avez dit vingt minutes.
- Vingt. Pas vingt et une.
V: Je te le dirai.
* Vous ne lui dites rien. Une heure plus tard, elle dort, la bouche un peu ouverte, avec Sasha en sentinelle.
=
- Quand je m'arrête, j'entends des sonnettes. Les sonnettes des chambres. Elles n'existent plus, ces sonnettes.
Sasha: Et là, tu en entends ?
- … Une. Très loin. C'est supportable.
* L'eau clapote. Sur l'écriteau du spa, quelqu'un a ajouté au crayon, sous « chut » : « ordonnance du Dr Rebecca, pour elle-même ». Elle fait semblant de ne pas l'avoir vu.

# EVT083 Q16
* La cuisine, un dimanche. Rebecca a promis une soupe pour soixante. Elle épluche avec la précision d'une chirurgienne et la cadence d'une mitrailleuse.
- Tu coupes en dés. Un centimètre. Pas deux. Deux, ça cuit mal, et quelqu'un aura mal au ventre à vingt-trois heures.
V: Tu prévois les maux de ventre ?
- Je prévois tout. C'est épuisant. Passe-moi le thym.
Morgan: Je peux goûter ? Il manque du FEU !
- Pose ce piment. Il y a des estomacs fragiles.
Morgan: C'est de la soupe, pas une anesthésie !
? Morgan tient le piment au-dessus de la marmite. Vous êtes la seule personne à portée.
> piment | Un petit bout. Vivons. | La soupe de Rebecca avait un petit bout de piment. Soixante personnes en ont redemandé, dont deux avec des larmes.
- Un petit bout. Un tout petit… Morgan, c'est la MOITIÉ !
Morgan: C'est un petit gros bout !
* Un silence. Rebecca goûte. Ses yeux se mouillent. Elle en reprend.
- … C'est très bon. C'est irresponsable. C'est très bon.
> thym | Le thym d'abord. Morgan aura un bol à part. | Vous avez protégé la soupe. Morgan a eu un bol à part, qu'on a dû refroidir à la lance.
Morgan: Un bol à part ! Un bol de championne ! Donnez-moi toute la botte !
- Merci. Tu gères très bien les urgences.
=
- À Mercy, j'ai tenu six jours avec des barres de céréales. Je me suis promis que si on sortait, je ferais une soupe pour tout le monde.
V: Et tu en as mangé, de celle-ci ?
- J'ai goûté.
V: Assise ?
* Elle ouvre la bouche. La referme. Vous posez un bol devant elle. Elle le mange debout, contre l'évier. Mais jusqu'au bout.

# EVT084 Q11
* Sasha est assise sur la table d'examen, furieuse. Elle a une entorse. Rebecca a prescrit trois semaines. Elle a aussi confisqué ses chaussures.
Sasha: Trois semaines ! C'est une cheville, pas un deuil !
- La dernière fois, tu as couru au bout de quatre jours.
Sasha: Et j'ai gagné !
- Et j'ai refait le bandage pendant que tu dormais, parce que tu avais du sang dans la chaussure.
* Sasha se tait. Rebecca range les chaussures dans l'armoire à pharmacie, sous clé, entre la morphine et les tisanes.
Sasha: C'est de la protection abusive. Je dépose plainte. Régul, je dépose plainte !
? Deux paires d'yeux. Et, dans l'armoire, deux chaussures jaunes.
> sasha | Dix jours. Et tu la laisses décider du onzième. | Vous avez négocié dix jours pour la cheville de Sasha. Le onzième, elle a marché. Elle a attendu la permission.
- Dix, c'est trop peu.
V: C'est son pied, Rebecca.
- … C'est son pied. Je le sais. Je le sais très bien. Dix.
> rebecca | Trois semaines. Mais Rebecca se repose aussi, trois semaines. | Vous avez mis Rebecca au même régime que Sasha. L'une boitait, l'autre bâillait.
Sasha: OH que oui. Vendu. Je signe.
- C'est du chantage médical.
Sasha: Tu es assise, là ? Non ? Je vois une infraction, arbitre !
=
- Je sais que j'en fais trop.
Sasha: Oui.
- C'est que le jour où je n'en fais pas assez…
Sasha: Je sais, Beck. Viens là. Attention à ma cheville.
* Elles restent comme ça un moment, le front de l'une dans l'épaule de l'autre. La clé de l'armoire dépasse de la poche de Rebecca. Sasha l'a vue. Elle ne la prend pas.

# EVT085 Q33
* Le jardin, à l'aube. Elle arrose à la petite cuillère, plante par plante. Elle murmure quelque chose à chacune. Il faut s'approcher pour comprendre que ce sont des prénoms.
- Hélène. Idriss. Le petit monsieur Paul. Nour. Ah. Je ne t'avais pas vu.
V: Je peux repartir.
- Non. Reste. Je n'ai pas fini. Il y en a trente et un.
* Vous attendez. Elle va jusqu'au bout du rang. La dernière est une menthe. « Capucine. »
- Le septième jour, l'ascenseur est tombé en panne. Il restait un escalier et une équipe. Le quatrième étage, ou le troisième. J'ai dit : le quatrième.
- Au troisième, ils ne savaient pas. Je leur avais dit que je revenais. Je dis toujours ça. « Je reviens tout de suite. »
? La petite cuillère est vide. Elle continue de la pencher.
> prenoms | Apprends-les-moi. | Vous connaissez les trente et un prénoms du troisième étage. Vous arrosez la rangée du fond.
- Tous ?
V: J'ai le temps. On commence par Hélène ?
- Hélène aimait les mots croisés. Elle trichait. … Tu prends la rangée du fond ?
> quatrieme | Et au quatrième, ils étaient combien ? | Vous avez demandé combien ils étaient au quatrième étage. Quarante-trois. Rebecca n'avait planté rien pour eux.
- Quarante-trois.
V: Et eux, tu les as plantés où ?
- … Nulle part. Ils sont vivants. On ne plante pas les… Oh. Je n'ai rien planté pour eux.
=
- Tout le monde me dit que j'ai fait le bon choix. Je ne veux pas qu'il soit bon. Je veux qu'il n'ait pas existé.
V: Je ne te dirai pas qu'il était bon.
- Merci. Tu veux bien tenir l'arrosoir ? J'ai mal au poignet. Ça fait une semaine.
* C'est la première fois qu'elle vous dit qu'elle a mal quelque part. Vous prenez l'arrosoir comme on prend une médaille.

# EVT086 M002
* Mercy Hospital, troisième étage. Les néons clignotent toujours. Elle a voulu venir pour la chambre froide : il reste des vaccins. C'est ce qui est écrit sur l'ordre de mission.
Alice: Rebecca, le groupe électrogène tient vingt minutes. La chambre froide est au rez-de-chaussée.
- Je sais où elle est. J'ai besoin de monter d'abord.
* Dans le couloir, les lits sont alignés. Sur chaque porte, un papier jauni, écrit de sa main : « Je reviens tout de suite. »
- J'en avais mis partout. Pour qu'ils ne s'inquiètent pas.
Alice: Dix-huit minutes. Je vous aime tous les deux, mais dix-huit.
? Elle est devant la première porte. Elle n'arrive ni à entrer, ni à partir.
> papiers | On décroche les papiers. Tous. Tu es revenue. | Vous avez décroché les trente et un papiers du troisième étage. Rebecca était revenue.
- Je suis… Oui. Je suis revenue. J'ai mis du temps. Pardon. Je suis revenue.
* Un par un, elle les décroche. Vous prenez l'autre côté du couloir. À la fin, il n'y a plus que des portes.
> fenetre | Ouvre une fenêtre. Laisse entrer de l'air. | Rebecca a ouvert les fenêtres du troisième étage. Il y avait du soleil, ce jour-là.
- C'est interdit, au troisième. Elles sont bloquées à dix centimètres.
V: Plus maintenant.
* Elle ouvre. Une, deux, toutes. Le vent traverse l'étage, et les papiers se décrochent tout seuls, comme des oiseaux.
=
Alice: Neuf minutes. Dites-moi que vous descendez. Avec les vaccins, s'il vous plaît, ce serait bien, les vaccins.
- On descend. Alice, fais de la place : il y en a deux cents.
* Dans le wagon, elle s'assoit. Elle ne range rien, ne vérifie rien. Elle a les papiers sur les genoux, bien empilés.
V: Tu trembles.
- C'est le wagon. … Non. C'est moi.
- Deux cents vaccins. Ça fait combien d'étages, à ton avis ?

# EVT087 Q14
* Des fleurs partout. Séchées, en bouquet, en couronne, la tête en bas. Ça sent le foin et la lavande. Elle vous fait entrer et cherche aussitôt quelque chose à vous donner.
- Tu as faim ? Tu as froid ? Il y a de la tisane. Il y a du miel. Tu as une petite mine. Ne bouge pas.
V: Rebecca. Je viens en visite.
- Oui. Oui, bien sûr. Et comment tu te sens ?
* Il y a une chaise. Elle est couverte de linge à repriser. C'est la même que celle de l'infirmerie, à croire qu'elle les collectionne.
- C'est le linge de la salle deux. Et là, les gants d'Elena. Et là… ça, je ne sais plus, mais quelqu'un en a besoin.
? L'autre siège de la pièce, c'est le lit. Il est fait au carré. Une pile de dossiers dort dessus.
> chaise | Débarrasser la chaise, et la lui montrer. | Il y a une chaise libre chez Rebecca. Elle s'y assoit tous les soirs, dix minutes, puis quinze.
- Qu'est-ce que tu fais ?
V: Un geste médical.
* Le linge par terre. La chaise, nue. Elle en fait le tour, comme si elle pouvait mordre. Puis elle s'assoit.
- Oh. Elle est confortable. Elle a toujours été confortable, tu crois ?
> tisane | C'est moi qui fais la tisane. | Vous avez fait une tisane à Rebecca. C'était du chocolat, étiqueté « ortie ».
- Tu ne sais pas où sont les…
V: Je lis les étiquettes. Ortie, camomille… Pourquoi l'ortie est-elle si noire ?
- Ne touche pas à l'ortie. … C'est du chocolat. Ne le dis à personne. Fais-en deux.
=
- J'ai rangé le registre de Mercy. Dans un tiroir. Il ferme mal. C'est aussi bien, je l'entends quand je passe.
V: Tu l'ouvres encore ?
- Une fois par semaine. Avant, c'était tous les soirs. Est-ce que c'est mal, si c'est moins ?
V: Non.
* Vous restez une heure. Elle ne vous a rien pansé, rien prescrit. Sur le pas de la porte, elle touche votre front du dos de la main. « Pas de fièvre, dit-elle. C'était pour dire au revoir. »

# EVT088 Q33
* Martha a accroché des lampes dans les citronniers. Une soirée au jardin, sans raison particulière. Rebecca a apporté une trousse de secours, un pull de rechange et des sandwichs pour douze.
Martha: Nous sommes quatre.
- On ne sait jamais.
Iris: Bonsoir. Je peux m'en aller, si vous préférez.
* Iris est restée près de la porte. Rebecca a les deux mains prises par le panier. C'est pratique, quand on refuse de serrer celle de quelqu'un.
- Il y a de la place. Et il y a douze sandwichs.
? Iris s'assoit tout au bout du banc. Entre elles deux, il y a votre place, et un silence haut de trois étages.
> milieu | S'asseoir au milieu et passer les sandwichs. | Vous avez passé les sandwichs entre Rebecca et Iris toute la soirée. C'était une forme de conversation.
- Dis-lui qu'il y a de la moutarde.
V: Il y a de la moutarde.
Iris: Dites-lui merci.
> bout | S'asseoir ailleurs. Laisser la place vide. | Vous avez laissé un vide entre Rebecca et Iris. À la fin de la soirée, il y avait un sandwich posé dessus.
* Le vide reste là, bien visible, sous les lampes. Au bout d'une heure, Rebecca y pose un sandwich.
- Il est au fromage. Vous ne mangez rien, à midi. Je l'ai remarqué. C'est agaçant.
Iris: … Merci.
=
Martha: Les citrons seront mûrs en mars.
- Je les imaginais plus gros.
Iris: J'ai sélectionné cette variété en 2039. Avant le reste. Je voulais qu'il y ait des citrons partout.
* Personne ne répond. Mais au moment de partir, c'est Rebecca qui tient la porte. Elle la tient trois secondes de plus. Iris passe. Leurs manches se touchent.

# EVT089 Q25
* Le spa, fermé pour elle, sur ordre du conseil. Rebecca est assise au bord du bassin, les pieds dans l'eau, sans montre ni brassard. Elle regarde ses mains vides comme des outils inconnus.
- C'est mon jour de repos. Le premier. J'ai demandé à le passer avec toi. Je ne savais pas quoi en faire toute seule.
- J'ai réfléchi, dans l'eau. On réfléchit bien. J'ai réfléchi que je connais le groupe sanguin de tout le monde ici, et que personne ne connaît ma couleur préférée.
V: C'est laquelle ?
- Le jaune. Je ne l'avais jamais dit. On ne me l'avait jamais demandé, et je n'avais jamais remarqué.
@ami
- J'aimerais une amitié où je n'ai pas besoin d'être utile. Est-ce que tu veux bien… ne rien avoir ? Jamais rien ? Juste venir ?
? Elle rit un peu. Elle est très sérieuse.
> rien | Je vais très bien. Je viens quand même. | Vous passez voir Rebecca sans avoir mal nulle part. Elle a mis deux semaines à s'y habituer.
- Même pas le genou ?
V: Même pas le genou.
- C'est merveilleux. C'est très déstabilisant.
> jaune | Demain, je t'apporte quelque chose de jaune. | Vous avez apporté un citron à Rebecca. Le premier. Il était minuscule et très jaune.
- Quoi ?
V: Tu verras. Il faudra que tu t'assoies pour l'ouvrir.
- Tu exploites mes faiblesses.
=
- Merci d'arriver sans blessure. Enfin, merci. Voilà. Je m'arrête à merci.
V: Tu as les pieds tout fripés.
- Oui ! C'est la preuve que je suis restée !
* Elle les sort de l'eau et les admire. Quelque part, une sonnette. Une vraie, celle de la cantine : le dîner. Elle ne sursaute pas.
@romance
- Et il y a une chose que j'ai diagnostiquée en premier et déclarée en dernier. Pouls rapide. Mains froides. Seulement quand tu entres dans la salle.
* Elle a pris son propre poignet, par habitude, et compte sans s'en rendre compte.
- J'ai cherché ce que je pouvais te donner. Comme toujours. Et puis je me suis dit que, pour une fois, j'allais demander. Est-ce que tu veux bien m'aimer ?
? Cent dix à la minute. Vous le voyez d'ici.
> pouls | Prendre son pouls. Puis lui donner le vôtre à prendre. | Vous avez échangé vos pouls, Rebecca et vous. Ils étaient aussi déraisonnables l'un que l'autre.
- Cent douze. Toi aussi ? Cent douze ! C'est épouvantable !
V: On devrait s'asseoir.
- On est déjà par terre.
> oui | Oui. Et tu n'as rien à faire en échange. | Vous avez dit oui à Rebecca, et rien à faire en échange. Elle a vérifié deux fois.
- Rien ? Tu veux dire, pas de… rien ?
V: Rien. Reste là. Les pieds dans l'eau.
- C'est le traitement le plus étrange qu'on m'ait prescrit.
> non~ | Je tiens à toi. Pas de cette façon. Et tu as bien fait de demander. | Rebecca a demandé quelque chose pour elle, et vous avez dit non. Elle a dit que demander, déjà, faisait du bien.
- … D'accord. Laisse-moi juste… Pouls en baisse. Mains tièdes. Je survis. C'est très surprenant.
V: Tu m'en veux ?
- De m'avoir répondu ? Non. J'ai passé ma vie à deviner ce que voulaient les gens. Toi, tu le dis. C'est reposant.
* Elle remue les pieds dans l'eau. Une vague minuscule vient jusqu'aux vôtres.
- Tu sais ce qui est étrange ? J'ai demandé, on m'a dit non, et je suis toujours là. Je vais peut-être recommencer. Pour d'autres choses. Du pain. Des vacances.
V: Commence par le pain.
- Avec du beurre, alors. Je DEMANDE du beurre !
=
- Mes conditions. Tu ne tombes pas malade pour me faire plaisir. Tu me dis quand je te soigne au lieu de t'écouter. Et le jeudi, on ne sauve personne.
V: Et si quelqu'un a besoin de toi, un jeudi ?
- Alice existe. J'ai appris ça cette semaine. Alice existe !
[adulte] * Elle vous embrasse, assise, les pieds dans l'eau, sans rien vérifier d'abord. Au bout du couloir, quelqu'un retourne l'écriteau du spa. « Chut. »
[sobre] * Elle pose la tête sur votre épaule, les pieds dans l'eau, sans rien vérifier d'abord. Au bout du couloir, quelqu'un retourne l'écriteau du spa. « Chut. »

# EVT090 Q11
* La nouvelle aile de l'infirmerie ouvre aujourd'hui. Quarante-trois lits. Rebecca a exigé le chiffre. Elle a aussi exigé deux ascenseurs, trois escaliers, et des volontaires dans chacun.
Marcus: Il faut un nom, pour la plaque.
- « Troisième étage. »
Marcus: C'est au sous-sol, Rebecca.
- Je sais.
* Iris est là, au fond, avec un carton : les traitements que Weiss et elle ont tirés de Genesis. Elle le pose par terre et recule, comme toujours.
@ami
? Rebecca regarde le carton. Puis Iris. Puis, très vite, vous.
> main | Prendre le ruban et laisser ses mains libres. | Vous avez pris le ruban des mains de Rebecca. Elle avait besoin de la droite pour Iris.
* Elle traverse la salle. Elle tend la main droite. Iris regarde cette main comme un résultat qu'elle n'attendait plus.
- Rebecca. Urgences de Mercy.
Iris: … Iris. Enchantée.
> ciseaux | Passer les ciseaux à Iris. | C'est Iris qui a coupé le ruban du « Troisième étage ». Rebecca lui tenait la main, parce qu'elle tremblait.
Iris: Je ne crois pas que ce soit à moi de…
- C'est à vous. Donnez-moi votre main. Vous tremblez. Voilà. Ensemble.
=
Alice: Le premier patient vient d'arriver ! C'est un ongle incarné !
- Parfait. Lit un. Alice, tu t'en occupes.
Alice: Moi ? Toute seule ?
- Je suis de repos. Je reviens… demain.
* Elle s'assoit sur la chaise, près de l'entrée. Celle qui est vide exprès. Dans le jardin, derrière la vitre, on a planté quarante-trois plants de fraises. Ils prennent beaucoup de place.
@romance
? Elle a le ruban dans une main. L'autre cherche la vôtre, sans regarder.
> ensemble | La lui donner. | Vous avez ouvert le « Troisième étage » main dans la main avec Rebecca. Iris a tenu les ciseaux.
- Iris. Venez. Il me manque une main pour les ciseaux. J'aimerais que ce soit la vôtre.
Iris: … Vous êtes sûre ?
- Non. Venez quand même.
> pousser | La diriger, doucement, vers Iris. | Vous avez poussé Rebecca vers Iris. Elles se sont serré la main dans un silence de bloc opératoire.
- Tu me pousses ?
V: Un petit peu.
* Trois pas. Une main tendue. Iris met un temps fou à la prendre.
Iris: Elle est froide. Pardon.
- La mienne aussi. C'est nerveux.
=
Alice: Un ongle incarné, lit un ! Je m'en occupe ! Partez ! Partez, tous !
* Vous partez. Elle ne se retourne qu'une fois. Chez elle, la chaise est libre, les dossiers sont chez Alice, et une couverture jaune couvre le lit défait.
- J'ai passé ma vie à guetter une sonnette. Tu sais ce que j'écoute, maintenant, quand je m'arrête ?
V: Quoi ?
- Toi qui te brosses les dents en faisant du bruit. C'est affreux. J'adore ça.
[adulte] * Elle accroche un papier à la porte, de sa plus belle écriture. Pas « je reviens tout de suite ». Juste : « Nous sommes là. » Et elle ferme.
[sobre] * Elle accroche un papier à la porte, de sa plus belle écriture. Pas « je reviens tout de suite ». Juste : « Je dors. » Elle vous souhaite bonne nuit sur le palier, deux fois, et la seconde, elle ferme.
`,
  talks: `
Ouvre la bouche. | Aaah ? => Rien. Je voulais juste voir si tu obéissais. C'est inquiétant. | Non. => Très bien. Bon réflexe. Méfie-toi toujours des gens en blanc.
Alice m'a caché ma blouse. | Elle a bien fait. => J'en ai une autre. Elle l'a cachée aussi. Je suis prise en charge par des professionnelles. | Je sais où elle est. => Ne me le dis pas. Enfin, pas avant lundi.
Tu as bu, aujourd'hui ? De l'eau. Le café n'est pas de l'eau. | Un verre. => Bien. Le deuxième est derrière toi. Je l'ai posé en arrivant. | Il y a de l'eau dans le café. => Et du fer dans les clous. Bois.
Sasha m'a inscrite à un cours d'étirements. J'ai entendu mes vertèbres dire bonjour. | Ça fait du bien ? => Ça fait mal. Puis ça fait du bien. C'est le contraire de tout ce que je connais. | Tu y retournes ? => Mardi. Elle a mis un « bravo » dans mon casier.
Quelqu'un a apporté des fleurs à l'infirmerie. Sans carte. | C'est qui ? => Raven. Elle les avait rangées par taille. | Tu les as mises où ? => Lit deux. Il ne reçoit jamais personne. Raven y va depuis tous les soirs.
Il y a des silences qui guérissent. Celui-ci est pas mal. | … => Oui. Exactement comme ça. | Lequel tu préfères ? => Celui juste après la fièvre.
J'ai perdu mon stéthoscope. Trois jours sans que je m'en aperçoive. | Tu le veux ? => Garde-le encore un peu. Je voudrais savoir jusqu'où je peux aller. | Félicitations. => C'est la première fois qu'on me félicite d'avoir perdu quelque chose.
Demande-moi comment je vais. | Comment vas-tu ? => Fatiguée. Contente. Un peu mal au dos. Tu te rends compte ? Une vraie réponse ! | Tu vas bien, ça se voit. => Ah bon ? À quoi ? Non, ne le dis pas. J'irai voir dans une glace.
`
};
