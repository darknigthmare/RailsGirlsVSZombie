// Ashley — apprendre à se taire.
export default {
  love: ['G06', 'G23', 'G10'], like: ['G11', 'G03', 'G22', 'G20'],
  thanks: { love: "Oh. Oh non. Je vais faire un bruit ridicule. Voilà, c'est fait. Merci, Régul.", like: "Pour moi ? Tu sais que j'ai une réputation d'insensible à tenir. Bon. Raté.", meh: "C'est gentil ! C'est… très gentil. Je vais lui trouver un endroit. Un endroit loin." },
  haunts: ['Q28', 'Q17', 'Q04', 'Q19', 'Q15', 'Q14'],
  home: { style: 'rose militaire', text: "Un lit au carré, une malle kaki, rien aux murs. Tout le rose est dehors, sur le palier : ici, elle range son silence.", wall: '#8d7f86', floor: '#4a4340', accent: '#ff8fc0' },
  decor: [["Trente et un crochets", 400, "Une étagère à mascottes, avec une place de plus que prévu."], ["Néon « Souriez »", 750, "Récupéré du salon d'armement. Une lettre sur deux, les bons jours."], ["Couverture de survie rose", 300, "Dorée d'un côté, rose de l'autre. Elle a choisi son côté."], ["Miroir de loge", 900, "Douze ampoules, une fêlure, aucune photo coincée dans le cadre. Pas encore."], ["Tapis de tir recyclé", 500, "Il a vu plus de douilles qu'un armurier. Il est très doux."]],
  events: `
# EVT001 Q01
* Le quai sent le café brûlé et la bâche mouillée. Une blonde en blouson rose monte sur une caisse, deux doigts en porte-voix.
- Mesdames, messieurs et Régul, bienvenue au Grand Hôtel Elysium ! Six étages sous terre, vue imprenable sur le mur.
V: Régul ?
- Le régulateur, la régulation, la voix qui dit aux trains où aller. Marcus t'a déjà imprimé un badge. Il est moche, tu vas l'adorer.
- À votre gauche, la suite nuptiale : c'est une bâche. À votre droite, le spa : c'est une fuite.
Marcus: Ashley. Le convoi de quatorze heures attend que tu descendes de sa caisse.
- Et voici le directeur de l'établissement. Il est charmé, ça se voit à ce qu'il ne bouge pas.
? Elle vous tend un gobelet comme une coupe de champagne.
> palace | Je prends la suite nuptiale. Avec petit déjeuner. | Vous avez joué le jeu du palace dès le premier soir.
- Excellent choix. Le petit déjeuner est un biscuit. Le biscuit est sous scellés. On négociera.
- Tu sais, la plupart des gens me demandent où sont les sorties. Tu es la première personne à demander le menu.
> sorties | Montre-moi plutôt les sorties. | Vous avez demandé les sorties avant le menu.
- Trois. La voie nord, l'échelle de service, et celle dont je ne parle à personne parce que je dors devant.
- Tiens. Une question sérieuse. Attention, on pourrait bien s'entendre.
=
* Un train passe quelque part derrière le mur. Elle s'arrête une seconde de trop, puis reprend plus fort.
- Bref ! Visite terminée, pourboires acceptés, réclamations au fond du tunnel.
V: Et toi, tu dors où, dans ce palace ?
- Moi ? Partout où il y a du bruit. Allez, viens, je te montre la cafetière. C'est notre monument historique.

# EVT002 Q17
* Sur le canapé du salon, une armée de petites mascottes en tissu est alignée par rang de taille. Il y en a trente.
- Avant que tu dises quoi que ce soit : oui, elles ont des grades. Le lapin est commandant. Il l'a mérité.
V: Tu les as trouvées où ?
- Au salon d'armement. Chaque stand en donnait une aux visiteurs. Moi je posais à côté des mitrailleuses, elles posaient à côté de moi.
- Regarde l'étiquette du canard. « Monsieur Delmas ». Elle, c'est « la dame au parapluie ». Lui, « les jumeaux du parking », ils ont dû partager.
V: Ce sont des gens.
- Trente visiteurs sont sortis de ce hall. J'ai compté à la porte. Je ne connaissais pas tous les noms, alors j'ai fait avec ce que j'avais.
? Elle vous tend le lapin commandant. Il lui manque une oreille.
> recoudre | On lui recoud l'oreille ? J'ai du fil. | Vous avez recousu l'oreille du lapin commandant, à l'envers.
- Tu couds, toi ? Attends, c'est à l'envers. Non, laisse. Maintenant il écoute derrière lui, c'est stratégique.
- La dame au lapin s'appelait Odile. Elle m'a demandé si le rose était ma vraie couleur. En pleine alerte.
> histoire | Raconte-moi le lapin. | Vous savez que le lapin commandant s'appelle Odile.
- C'était Odile. Soixante-dix ans, des talons, et elle a porté quelqu'un sur son dos jusqu'au parking. Donc : commandant.
- Je n'ai jamais raconté ça à personne. Enfin si, au canard. Il est discret.
=
- Trente, Régul. C'est un joli chiffre, non ? Rond. Facile à dire.
* Au fond du sac, il y a une trente et unième bosse. Elle referme la fermeture avant que vous posiez la question.
- Et maintenant, inspection ! Celui qui a le nez de travers est de corvée de patates.

# EVT003 Q28
* Une borne de course sur deux fonctionne. Ashley est assise sur celle qui fonctionne.
- Règle du jeu : trois manches, le perdant porte les sacs de Bruno pendant une semaine. Je suis d'une honnêteté bouleversante, tu verras.
V: Pourquoi tu dis ça avant de commencer ?
- Pour rien. Oh, regarde, un train !
* Il n'y a pas de train. Il y a en revanche son genou, posé sur votre pédale de frein.
V: Ashley. Ton genou.
- Quel genou ? J'en ai plusieurs.
Mia: Elle a aussi débranché ta manette et dessiné une flèche sur l'écran pour cacher le virage. Je dis ça, je tiens les comptes.
- Mia, tu es virée. De mon cœur.
? Dernière manche. Elle surveille votre main du coin de l'œil.
> triche | Souffler sur ses jetons, bousculer son siège, tricher encore plus mal qu'elle. | Vous avez triché tous les deux. Mia a annulé la partie.
- C'est MON siège ! C'est MON coup du siège ! Mia, arbitre ! On me fait subir ma propre méthode !
Mia: Match nul par indignité. Les sacs, c'est cinquante-cinquante.
> honnete | Débrancher la triche. Une vraie course, sans genou. | Vous avez demandé une course honnête, et vous l'avez perdue de peu.
- Une vraie ? Mais si je gagne en vrai, il faudra que je sois contente en vrai. C'est beaucoup de pression.
Mia: Victoire d'Ashley, onze centièmes. À la régulière. Je vais encadrer le ticket.
=
- Au salon, on me disait de perdre contre les clients. Avec le sourire. Il paraît que ça vend mieux.
V: Ici, personne n'achète.
- C'est vrai. Alors la prochaine fois je te démolis, Régul. Avec mes deux genoux à leur place.

# EVT004 Q04
* Le stand de tir est anormalement calme. Raven recharge. Ashley commente.
- Et voici la favorite, Raven, dix-neuf cibles sur vingt, zéro mot sur mille. Le public retient son souffle, surtout elle.
Raven: Vous parlez toujours en tirant ?
- C'est ma technique. L'ennemi veut connaître la fin de la phrase.
Raven: Dix-neuf. À vous.
* Ashley tire vingt fois. Dix-neuf tôles tombent. La vingtième balance, hésite, reste debout.
- Ah non. Non. Elle a bougé. Elle a eu un petit mouvement de recul très personnel.
Raven: Égalité.
? Les deux se tournent vers vous. C'est rarement bon signe.
> departage | Une dernière cible, pour les départager. | Vous avez demandé une manche de plus. Elles ont tiré ensemble.
Raven: Ensemble, alors. À trois.
- Elle a dit plus de quatre mots ! Quelqu'un note l'heure ! Pardon. Trois.
* Deux coups, un seul bruit. La cible a deux trous et aucune gagnante.
> egalite | Dix-neuf partout. Rangez vos affaires. | Vous avez déclaré l'égalité. Raven a gardé la tôle.
Raven: Bonne décision.
- Trahison ! J'avais préparé un discours ! Il y avait des remerciements !
=
Raven: Votre dernier tir. Vous avez arrêté de parler juste avant.
- Et je l'ai raté. Tu vois ? Le silence, ça ne me réussit pas.
Raven: Non. Vous l'avez raté parce que vous avez eu peur de le réussir.
* Elle s'en va, son fusil sur l'épaule. Ashley cherche une réplique, ouvre la bouche, la referme.
- … Elle ne rit jamais. C'est reposant, en fait. Ne le répète pas.

# EVT005 Q13
* Une heure du matin. Le dortoir ronfle à trois voix. Ashley est assise par terre, le sac de mascottes entre les genoux.
- Je t'ai réveillé le parquet ? Désolée. J'inspectais les troupes.
* Elle a sorti la trente et unième. Un renard gris, une étiquette vierge autour du cou.
[2=recoudre] - Tu as recousu l'oreille du commandant à l'envers, tu te souviens ? Depuis, je me dis que tu peux bien voir celui-là.
[2=histoire] - Tu m'as demandé l'histoire du lapin. Tu ne m'as pas demandé pourquoi le sac était encore lourd. Je l'ai remarqué.
V: Il n'a pas de nom.
- Il était devant moi dans la file. Veste grise. Il avait gagné le renard au stand d'à côté, il ne savait pas quoi en faire, il me l'a mis dans les mains.
- Je lui ai fait une blague. Une bonne ! Il a ri. Il s'est arrêté pour rire, Régul. Deux secondes.
- Trente personnes sont passées par cette porte. Lui, il était en train de rire à ma blague.
? Elle tourne l'étiquette vide entre ses doigts. Pour une fois, elle n'attend pas d'applaudissements.
> rester | Ne rien dire. S'asseoir à côté d'elle. | Vous n'avez rien dit, et vous avez tenu jusqu'au premier train.
* Vous restez. Le radiateur claque. Un train passe, loin.
- C'est la première fois que quelqu'un me laisse finir de me taire.
> parler | Il riait. C'est la dernière chose qu'il a faite, et c'était toi. | Vous lui avez dit que l'homme au renard avait ri. Elle y pense encore.
- C'est affreux, ce que tu viens de dire. C'est affreux et je crois que c'est gentil.
- Je vais le garder pour les nuits où il n'y a pas de bruit.
=
- Je parle tout le temps parce que si je m'arrête, je l'entends rire. Voilà. C'est tout le secret. C'est nul, comme secret.
V: Ce n'est pas nul.
- Bon. Au lit, renard. Demain, je te cherche un nom. Ou je t'en laisse sans. On verra lequel fait le moins mal.

# EVT006 M003
* Le hall du salon d'armement existe encore, dans la grande galerie du Dead Mall. Les affiches montrent Ashley, trois mètres de haut, souriant à une mitrailleuse.
- Je suis plus grande que dans mon souvenir. Et j'ai de meilleures dents.
V: Le wagon tient la galerie. Tu as dix minutes.
- Stand quarante-deux. C'est là. Ne regarde pas l'affiche, elle te suit des yeux, ils ont payé quelqu'un pour ça.
* Sous une table renversée : un registre des entrées, gonflé d'humidité. Des noms, des heures, des signatures.
- Ils faisaient signer tout le monde, à cause des armes. Tout le monde, Régul. Même les vestes grises.
Elena: Ici le wagon. Ça bouge du côté des escalators. Je ne veux presser personne, mais je presse un peu.
? La page du dernier jour colle aux autres. Il faudrait du temps pour la détacher, ou l'emporter comme elle est.
> page | Prends la page. Seulement elle, et doucement. | Vous avez décollé la bonne page, sous le nez de la horde.
- Doucement, doucement… Je n'ai jamais rien fait doucement. Voilà. Quatorze heures six. « Paul Verdier. »
- Paul. Il avait une tête à s'appeler Paul. Oh, zut. Zut, zut. Donne-moi une seconde.
> registre | Prends tout le registre. On trouvera au chaud. | Vous avez emporté tout le registre. Elle y a trouvé Paul Verdier, à la lampe.
- Il pèse le poids d'un âne mort ! Très bien. On les ramène tous, alors. Les trente et l'autre.
* Dans le wagon, à la lampe, son doigt descend la colonne et s'arrête. « Verdier, Paul. 14 h 06. »
- Bonjour, Paul.
=
Elena: Vous êtes à bord ? Dites-moi que vous êtes à bord.
- On est à bord. Démarre. Et Elena… ne mets pas la radio tout de suite.
* Le wagon quitte la galerie. Elle ne fait aucune blague pendant deux stations. Vous comptez.
- Je t'entends compter, Régul.

# EVT007 Q14
* Sur le palier, on ne peut pas se tromper : fanions roses, casque à paillettes, un écriteau « Paradis, essuyez vos pieds ». Elle garde la main sur la poignée.
- Alors, avant d'entrer, sache que la décoratrice a eu un petit souci de budget.
* La chambre est vide. Un lit au carré, une malle militaire, un clou au mur sans rien dessus.
V: Tout le rose est dehors.
- Tout le rose est dehors. C'est la vitrine. Les gens frappent, je sors, ils voient du rose, ils repartent contents.
- Personne n'est entré avant. Enfin, Raven. Elle a regardé le lit, elle a dit « bon pli », et elle est partie. J'ai failli pleurer.
V: Et quand la porte est fermée ?
- Je m'assois là et j'attends qu'on refrappe. C'est très efficace, comme organisation. C'est horriblement triste, dit comme ça.
? Elle a sorti le renard et le tient devant le clou, sans se décider.
> clou | Accroche-le. Paul a le droit à un mur. | Paul le renard est accroché dans la chambre d'Ashley. C'est le premier objet au mur.
- Il penche. Non, laisse, il écoute. Voilà. C'est la première chose à moi, ici. C'est un renard qui n'est pas à moi.
> rose | Et si on rentrait un seul truc rose ? Un seul. | Vous avez rentré ensemble le fanion rose. Le renard dort dessous.
- Un seul. Le fanion moche. Celui que j'ai vraiment choisi, pas celui qui fait rire.
- Voilà. Le renard dessous. On dirait une chambre où quelqu'un habite. C'est très gênant.
=
- Bon. Tu veux t'asseoir ? J'ai un lit et un sol. Le sol est mieux noté.
V: Le sol, alors.
- Attention, je préviens : je n'ai rien préparé de drôle.
V: Tant mieux.
* Elle s'assoit en face de vous. La porte reste ouverte. Pour une fois, c'est elle qui n'a pas envie qu'on frappe.

# EVT008 Q24
* Summer Paradise bat son plein autour de la citerne : lampions, musique, Dimitri qui vend des glaçons au prix de l'or. Ashley porte un paréo et trois brochettes.
- Régul ! Tu es en retard, j'ai déjà mangé ta part, c'était pour te protéger.
Sasha: Ashley ! Il manque une joueuse au volley !
- Plus tard ! Je suis en mission diplomatique avec une brochette !
* Vous trouvez une place au bord de l'eau. Les lampions tremblent dedans. Quelqu'un joue de la guitare, pas très bien, et personne ne s'en plaint.
* Elle ne dit rien. Une minute. Trois. Elle a les pieds dans l'eau et regarde les autres rire.
? Dix minutes. C'est un record, et elle ne s'en est pas rendu compte.
> dire | Tu sais que tu n'as rien dit depuis dix minutes ? | Vous lui avez fait remarquer ses dix minutes de silence. Elle a tenu à les fêter.
- Quoi ? Non. Impossible. J'aurais remarqué, j'étais là.
- Dix ? DIX ? Et il ne s'est rien passé ? Le plafond est toujours… oui. D'accord. Attends, je veux un certificat.
> garder | Garder ça pour vous et lui passer une brochette. | Vous avez laissé passer ses dix minutes de silence sans rien dire. Elle les a découvertes seule.
- Merci. Tiens, la musique s'est arrêtée. Depuis longtemps ?
- Attends. Je n'ai pas… Régul. Je n'ai pas parlé. Et je ne me suis pas ennuyée. Et je n'ai entendu personne rire. Enfin si, eux. Les vrais.
=
- C'était comment ? De l'extérieur ?
V: Tranquille.
- Tranquille. Moi. Fais graver ça, mets-le à côté de la cafetière.
Raven: On vous attend au volley. J'ai compté. Il manque une personne.
- Elle a compté, Régul ! Elle nous a comptés ! Bon, je redeviens bruyante, préparez-vous.
* Elle court vers le filet. À mi-chemin elle se retourne et vous fait un petit signe, sans un mot. C'est le plus gros mensonge qu'elle ait cessé de dire.

# EVT009 Q33
* Le jardin est fermé à cette heure-ci. Ashley a la clé, dit-elle. Elle a surtout un tournevis.
- J'ai répété ce que je voulais te dire. J'avais mis des blagues tous les six mots. Je les ai enlevées une par une. Il reste une phrase et demie.
V: Je t'écoute.
- Je donne des trucs aux gens. Je les fais rire, je les fais sortir, je les fais courir. Et je ne demande jamais rien, parce que si on me répond non, je n'ai plus de blague derrière.
@ami
- Alors voilà. Je voudrais que tu sois la personne chez qui je peux débarquer sans être drôle.
- Pas un public. Quelqu'un. Du genre qui dit « tu as une mine affreuse » et qui sort deux tasses.
? Elle a dit la phrase et demie. Elle a l'air d'avoir couru.
> tasses | Tu as une mine affreuse. Assieds-toi, je sors les tasses. | Vous avez promis deux tasses et zéro public.
- Oh, le démarrage parfait ! Aucune hésitation ! C'est vexant, et c'est exactement ce que je voulais.
> cle | Prends ma clé. Tu entres sans frapper. | Ashley a votre clé. Elle s'en sert surtout pour déposer des biscuits.
- Une vraie clé ? Pas un tournevis ? Je vais la mettre au cou du lapin commandant. Il montera la garde.
=
- Et toi aussi, hein. Tu as le droit de venir sans avoir de plan. J'ai un sol très bien noté.
V: Promis.
- Promis. Voilà. Pink Promise. On devrait cracher dans nos mains, mais il y a des semis.
* Elle plante une fourchette dans un pot en guise de drapeau. Personne n'a rien dit de drôle depuis un moment, et c'est une très bonne soirée.
@romance
- Voilà. Je crois que je suis amoureuse de toi, et ce n'est pas une blague, j'ai vérifié, il n'y a pas de chute.
* Elle regarde ses mains. Elle a de la terre sous un ongle et ne trouve rien à en dire.
- Tu peux répondre non. J'ai prévu une sortie. C'est la porte. Je l'ai démontée, donc c'est vraiment facile.
? Elle attend. En silence. Elle a appris.
> oui | Moi aussi. Et je ne ris pas. | Vous lui avez dit « moi aussi » entre deux rangs de tomates.
- Ah. Ah bon. Attends, je n'ai rien préparé pour ce cas-là. J'ai trois pages pour « non ». Rien pour « oui ».
> main | Prendre sa main, terre comprise. | Vous avez répondu en lui prenant la main. Elle avait de la terre partout.
- C'est oui ? C'est un oui avec de la terre dessus ? Dis-le quand même, une fois, que je l'aie avec le son.
V: C'est oui.
> non~ | Pas comme ça, Ashley. Mais je suis là, et je reste. | Vous avez dit non à Ashley, sans blague. Elle a remonté la porte, et elle est revenue s'asseoir.
- Ah. D'accord. Attends. J'avais trois pages pour ce cas-là, justement. … Je n'en ai plus besoin d'aucune, en fait.
V: Tu veux que je sorte par la porte démontée ?
- Surtout pas ! C'est moi qui l'ai démontée, c'est moi qui m'enfuis. Et je ne m'enfuis pas. Tu as vu ? Je suis toujours là. Record personnel.
V: Ça ne change rien aux deux tasses du matin.
- Ça ne change rien aux deux tasses. Ça pique un peu. Demain ça piquera moins. Passe-moi le tournevis, on a un gond à remettre.
* Vous remettez la porte à deux. Elle est droite, pour une fois. Ashley la regarde, la penche exprès d'un centimètre, et déclare que maintenant, oui.
=
- Conditions ! J'ai des conditions. On se le dit si ça ne va plus. On ne fait pas semblant. Et tu ne ris à mes blagues que si elles sont bonnes.
V: Ça va faire beaucoup de silences.
- Je sais. C'est bien, maintenant, les silences.
[adulte] * Elle vous embrasse au milieu d'un mot. Plus tard, en remontant, elle remet la porte du jardin sur ses gonds. De travers. Vous fermez derrière vous.
[sobre] * Elle pose son front contre votre épaule, une seconde, deux, et ne dit rien de drôle. Plus tard, en remontant, elle remet la porte du jardin sur ses gonds. De travers. Vous vous dites bonne nuit trois fois, dans trois couloirs différents.

# EVT010 Q17
* Un sac postal est arrivé avec le convoi du matin. Martha l'a posé sur le canapé, au milieu des mascottes, sans un mot de plus.
Martha: C'est pour toi, Ashley. On a retrouvé leurs adresses. Enfin, leurs nouvelles adresses.
- Pour moi ? Je ne reçois jamais rien. Les factures ont disparu avec le reste.
* Il y a vingt-six enveloppes. Sur la première, une écriture penchée : « À la jeune femme en rose, stand 42. De la part d'Odile. »
- « Vous m'avez demandé de courir. Je n'avais pas couru depuis 1998. Je cours tous les matins, depuis. »
- C'est le lapin. Régul, c'est le lapin qui m'écrit.
@ami
? Elle vous tend le paquet. Ses mains font du bruit avec le papier.
> lire | Lire à voix haute, à tour de rôle. | Vous avez lu les lettres à deux voix, jusqu'au canard.
V: « Les jumeaux du parking vont bien. Ils vous dessinent toujours trop grande. »
- Ils ont vu l'affiche, c'est pour ça ! Encore. Une autre. Fais la voix du monsieur au canard.
> ecouter | Lis, toi. J'écoute. | Elle a lu les lettres. Vous avez écouté. C'était à elle.
- « Ma femme a gardé votre blague sur les tromblons. Elle la raconte mal. » Évidemment qu'elle la raconte mal, tout est dans le rythme !
- Il n'y a pas de lettre pour le renard. Je sais. J'ai cherché quand même.
=
- Tu sais ce que je n'ai pas fait, là ? De blague. Depuis la troisième lettre.
V: J'ai remarqué.
- Tu remarques toujours. C'est pour ça que je te garde. Tiens, prends Odile. Le lapin. Tu en as besoin sur ton pupitre, il te faut un commandant.
V: Et Paul ?
- Paul reste avec moi. On a des choses à ne pas se dire.
* Sur le quai, le micro grésille. Ashley annonce le train du soir à la place de Marcus. Elle le fait sobrement. Presque. « Et souriez : on vous attend. »
@romance
* Elle lit la première, puis la deuxième, puis elle se cale contre votre épaule et vous passe la troisième, parce que l'encre bouge.
? Vingt-six vies, sur vos genoux.
> voix | Lire pour elle, jusqu'à la dernière. | Vous lui avez lu les vingt-six lettres, sa tête sur votre épaule.
V: « P.S. Mon mari demande si le rose était votre vraie couleur. »
- Réponds-lui que oui. Réponds que je ne le savais pas encore.
> ensemble | Celle-là, on la lit ensemble. | Vous avez lu la dernière lettre d'une seule voix, sans la finir.
- « Vous aviez l'air d'avoir si peur, et vous nous avez fait rire quand même. » … Ils avaient vu. Ils avaient tous vu.
V: Et ils ont couru avec toi.
=
- Pendant longtemps j'ai cru qu'on m'aimait bien parce que j'étais drôle. Que si je m'arrêtais, la salle se viderait.
V: La salle est toujours là.
- Je vois ça. Elle a même enlevé ses chaussures.
[adulte] - Reste ce soir. Pas pour rire. Juste reste.
[adulte] * Trente et une mascottes montent la garde devant la porte. Elle éteint la lampe elle-même. De l'autre côté, on n'entend rien, et c'est exactement ce qu'elle voulait.
[sobre] - Reste encore un peu. Pas pour rire. Juste un peu.
[sobre] * Trente et une mascottes montent la garde. Vous restez jusqu'à ce qu'elle s'endorme assise, une lettre à la main. Vous posez la couverture rose, côté rose, et vous sortez sans faire de bruit. Le lendemain, il y a deux tasses devant votre porte.
`,
  talks: `
Si tu étais une mascotte, tu serais quoi ? Attention, c'est noté. | Un hérisson. => Piquant dehors, moelleux dedans. Classique. Approuvé. | Je refuse d'être rembourré. => Trop tard. Je t'ai déjà trouvé un chapeau.
Bruno m'a interdit le garage. J'ai juste mis des autocollants. | Combien ? => Quatre cents. Il y avait une promotion. | Où exactement ? => Sur Bruno, surtout.
On m'a payée pour sourire à une mitrailleuse pendant huit heures. La mitrailleuse, elle, avait des pauses. | Tu détestais ça ? => Pas tout. J'aimais bien les pieds en compote à la fin, ça voulait dire que c'était fini. | Et maintenant ? => Maintenant c'est moi qui la fais travailler.
Marcus lit les noms des trains le matin. Tu as remarqué qu'il baisse la voix pour le 7 h 12 ? | Pourquoi celui-là ? => Il ne l'a jamais dit. Moi, je me tais à 7 h 12. C'est mon cadeau. | Je n'avais pas remarqué. => Personne. C'est pour ça que je te le dis.
Raven m'a prêté sa pierre à aiguiser. C'est une demande en amitié, dans sa langue ? | Clairement. => Je n'ai rien à aiguiser. J'ai aiguisé une cuillère. Elle a hoché la tête. | Demande-lui. => Et gâcher le mystère ? Jamais.
J'ai testé un truc : cinq minutes sans parler, dans l'ascenseur. | Et alors ? => L'ascenseur a trois étages. J'ai fait six allers-retours. | L'ascenseur marche ? => Non. C'est ça, le plus beau.
Tu crois qu'on peut être sérieuse en rose ? | Le rose, c'est sérieux. => Répète-le au conseil. Avec cette tête-là. | Demande à la horde. => Elle n'a pas répondu. Elle n'a plus répondu, d'ailleurs.
Hier quelqu'un m'a demandé conseil. À moi. Un vrai conseil, sans gag au bout. | Tu as répondu quoi ? => La vérité. C'est sorti tout seul, je n'ai rien pu faire. | Ça t'a plu ? => Beaucoup. J'ai eu mal au ventre pendant une heure.
`
};
