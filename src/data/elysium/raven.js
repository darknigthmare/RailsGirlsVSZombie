// Raven — accepter d'être comptée.
export default {
  love: ['G01', 'G13', 'G15'], like: ['G10', 'G04', 'G05', 'G16'],
  thanks: { love: "… C'est utile. Non. C'est plus que ça. Merci.", like: "Je le garde près de moi. C'est noté.", meh: "Je ne sais pas ce que c'est. Je le protégerai quand même." },
  haunts: ['Q04', 'Q06', 'Q15', 'Q01', 'Q07', 'Q34'],
  home: { style: 'gothique', text: "Six lits faits au carré, six plaques, un rideau de velours noir trouvé dans un théâtre. Elle dort dans le plus proche de la porte.", wall: '#3b3440', floor: '#26222a', accent: '#a3283f' },
  decor: [["Septième lit", 600, "Le sien. Elle a mis longtemps à l'admettre."], ["Rosace de fer", 1200, "Une rose forgée par Bruno, jour de grande émotion et de petite maladresse."], ["Service à café noir", 450, "Sept tasses. Elle insiste sur le nombre."], ["Chandelier de Blackgate", 900, "Tiré du mess. Il n'éclaire bien que la nuit."], ["Portrait de groupe", 1500, "Une photo de tout Elysium. Elle a compté : elle y est."]],
  events: `
# EVT011 Q01
* Elle attend au bout du quai, dos au mur, face aux deux entrées. Son manteau blindé a des trous qui n'ont pas été faits par des mites.
V: Raven ? On m'a dit que vous arrivez de Blackgate.
- Oui.
V: Vous étiez combien ?
- …
* Elle regarde la voie. Le silence dure assez longtemps pour devenir une réponse.
Marcus: On lui a proposé le dortoir, un repas et un médecin. Elle a demandé où étaient les points faibles du mur est.
? Elle tient son sac d'une main. Il paraît presque vide.
> mur | Le mur est a deux fissures. Je vous montre. | Le premier soir, vous avez inspecté le mur est avec Raven.
- D'accord.
* Elle pose la paume sur la fissure, longuement, comme on prend un pouls. Puis elle traîne une caisse devant et s'assoit dessus.
V: Vous comptez dormir là ?
> repas | Mangez d'abord. Le mur tiendra une heure. | Le premier soir, vous avez fait manger Raven avant le mur.
Marcus: Il reste de la soupe. C'est la troisième fois que je le dis.
* Elle mange debout, vite, sans quitter la porte des yeux. Puis elle lave le bol, et trois autres qui n'étaient pas à elle.
V: Personne ne vous a demandé ça.
=
- Derrière moi, ça tient.
V: C'est votre façon de dire bonsoir ?
Marcus: Je crois que c'est sa façon de dire bonjour. Laisse-lui la semaine.
* Trois phrases en tout, si l'on compte le « oui ». Au matin, la fissure était étayée, et quelqu'un avait balayé le quai.

# EVT012 Q15
* Cinq heures du matin. La cantine est vide, sauf une ombre et deux tasses. L'une des deux est devant votre place.
- Noir. Un demi-sucre. Vous ne le finissez jamais.
V: Je ne vous ai jamais dit comment je le prends.
- Non.
V: Vous m'observez ?
- J'observe tout le monde. Ashley met du sirop. Elena oublie le sien sur les moteurs. Marcus en prend un pour quelqu'un qui n'est plus là.
? Le café est exactement comme vous l'aimez. C'est presque inquiétant.
> demander | Et vous ? Vous le prenez comment ? | Vous avez demandé à Raven comment elle prend son café. Personne ne l'avait fait.
- …
- On ne me demande pas ça.
V: Je vous le demande.
- Noir. Avec du chocolat, quand il y en a. Il n'y en a pas.
> finir | Vider la tasse jusqu'au fond, demi-sucre compris. | Vous avez fini votre café pour la première fois. Raven l'a noté.
- Vous l'avez fini.
V: Il était bon.
- C'est une donnée nouvelle. Je m'adapterai.
=
- Dans une équipe, on sait ces choses-là. Le café. Le côté où on dort. Qui a froid.
V: C'est pour mieux les protéger ?
- C'est pour savoir à qui il manque.
* Elle se lève et rince sa tasse. Avant de sortir, elle déplace votre chaise de vingt centimètres, hors de l'axe de la porte.
- Mieux.

# EVT013 Q02
* Bruno a les bras au ciel. La tourelle neuve est arrivée. La grue, elle, est tombée en panne entre deux tasses de café.
Bruno: Deux cent quarante kilos ! On attend la pièce, ça ira à mardi.
- Non.
* Raven retire son manteau, le plie, le pose. Elle s'accroupit, prend l'affût à bras-le-corps et se lève.
Elena: Oh. Oh, attention à ses roulements ! À ceux de la tourelle, je veux dire. Et aux tiens ! Tu en as, toi aussi !
V: Raven, vous n'êtes pas obligée de la porter seule.
- Je l'ai.
* Ses bras tremblent. Il reste douze mètres. Personne n'ose toucher à rien.
? Elle ne demandera pas. C'est évident, et c'est bien le problème.
> aider | Prendre l'autre côté, sans discuter. | Vous avez pris l'autre bout de la tourelle. Raven a ralenti pour vous.
- Vous allez vous faire mal.
V: Vous aussi.
- … Trois pas. Pause. Trois pas. Suivez mon souffle.
> encourager | Appeler tout le monde. Cette tourelle a besoin de mains. | Tout le quai a porté la tourelle avec Raven. Ashley chantait faux.
Bruno: Vous avez entendu ? Elena, à gauche ! Marcus, posez ce micro !
- Il y a trop de monde.
V: Il y a juste ce qu'il faut.
=
* L'affût se pose sur le rail avec un bruit de cloche. Elena applaudit la tourelle, puis Raven.
- Avant, on était sept pour en porter une. Six maintenant suffiraient. Je m'étais dit qu'une aussi.
V: Et alors ?
- Une, c'est plus lourd.

# EVT014 Q07
* L'épaulière gauche de Raven est rose. Pas rosée. Rose. Avec une petite étoile.
Ashley: Je jure que j'ai fait ça avec beaucoup de respect.
- Je dormais.
Ashley: Avec beaucoup de respect et très vite.
V: C'est bien étalé, au moins.
Ashley: Deux couches ! Et un vernis ! Ça résiste au sang et à la mauvaise humeur, j'ai pensé à tout.
* Raven regarde l'épaulière. Elle regarde Ashley. Ashley cherche la porte.
- Vous avez une minute d'avance.
? Le chiffon et le solvant sont sur l'établi, à portée de main.
> solvant | Tendre le solvant à Raven. | Vous avez tendu le solvant. Raven l'a rebouché.
* Elle prend le flacon, le tourne, lit l'étiquette. Puis elle le rebouche.
- Ça abîme la peinture.
Ashley: Attends. Ça abîme LA PEINTURE ? Celle-là ? Ma peinture ?
> etoile | L'étoile est un peu de travers, non ? | Vous avez critiqué l'étoile. Raven l'a défendue.
- Non.
Ashley: Non ?
- Elle est droite. C'est l'épaule qui a pris un coup.
=
Ashley: Tu la gardes. Régul, elle la garde ! Je vais m'évanouir sur du matériel militaire !
- On me voit mieux de loin. C'est un avantage. Le tir vient sur moi.
Ashley: … C'est la raison la plus affreuse du monde de garder du rose.
- C'est une des raisons.
* Le soir, quelqu'un entend frotter dans l'armurerie. C'est Raven. Elle nettoie son armure, pièce par pièce, en contournant l'étoile.

# EVT015 Q06
* La table lumineuse affiche Blackgate, à plat, en bleu. Raven a éteint les autres lampes.
- Vous avez demandé combien on était. Le premier soir.
V: Vous n'avez pas répondu.
- Sept. Ici, la cour. Là, le bloc C. L'ordre était de tenir la porte jusqu'à l'extraction.
- On l'a tenue onze heures. À la douzième, la radio a dit : repli, chacun pour soi, le convoi est parti.
V: Qui a donné l'ordre ?
- Notre commandant. Il était dans le convoi.
* Son doigt suit le couloir du bloc C sur la carte. Il s'arrête à un endroit où il n'y a rien.
- Ils ont voulu courir. J'ai dit : derrière moi. J'ai avancé. Quand je me suis retournée…
? Elle ne finit pas. Elle a gardé les yeux sur la carte tout du long.
> noms | Dites-moi leurs noms. | Vous connaissez les six noms : Ortega, Lind, Bako, Sève, les deux Marek.
- Ortega. Lind. Bako. Sève. Les Marek, Jan et Tomas. Ils se disputaient les couvertures.
V: Ortega, Lind, Bako, Sève, Jan et Tomas Marek.
- … Personne ne les avait dits depuis. À part moi.
> faute | Ce n'est pas vous qui êtes partie avec le convoi. | Vous avez dit à Raven que le convoi n'était pas sa faute.
- Non. Moi, je suis restée. C'est la seule chose que je sais faire, et ça n'a pas suffi.
V: Ça a suffi pour que quelqu'un puisse le raconter.
- C'est un drôle de grade, témoin.
=
- Depuis, je n'ai plus reçu d'ordre. J'attends. Je me rends compte que je l'attends encore.
V: Je ne vous en donnerai pas.
- Je sais. C'est pour ça que je vous l'ai dit.
* Elle éteint la carte. Blackgate disparaît, puis revient une seconde dans vos yeux, en négatif.

# EVT016 M005
* La cour de Blackgate est telle qu'elle l'avait dite. La porte tient encore. Personne ne l'avait refermée.
- Six plaques. Pas une de moins. Vous restez derrière moi.
V: À côté.
- … À côté, alors.
Ashley: Le wagon couvre la cour ! Prenez votre temps, enfin non, mais faites comme si !
* Bloc C. Elle les trouve sans chercher. Elle s'agenouille cinq fois. À la sixième, elle reste à genoux.
- Il manque Tomas. Son lien est coupé. Il n'est pas là.
? Une porte de service, au fond, forcée de l'intérieur. Et, de l'autre côté du mur, la horde qui se rassemble.
> chercher | On cherche. Deux minutes. | Vous avez cherché Tomas Marek jusqu'à la grille de service. Sa plaque y était accrochée, exprès.
* Elle est à la grille, nouée au barreau avec un lacet. Une flèche gravée au couteau montre le tunnel.
- Il est sorti. Il a marché. Il l'a laissée pour qu'on sache.
Ashley: Régul ? C'est l'heure ! Il est très, très l'heure !
> rentrer | On rentre. Il l'aurait voulu. | Vous avez fait rentrer Raven avec cinq plaques. La sixième vous attendait à la grille, sur le chemin.
- Six. J'ai dit six.
V: Raven. Regardez la grille.
* Elle est là, nouée au barreau avec un lacet, sur le chemin du retour. Raven la décroche d'une main qui ne tremble pas.
=
Ashley: Tout le monde est là ? Dites-moi que tout le monde est là.
- Tout le monde est là.
* Dans le wagon, elle aligne les six plaques sur la banquette. Ashley s'assoit par terre, pour ne pas prendre leur place.
Ashley: Salut, les gars. Moi, c'est l'étoile rose.
- … Tomas vous aurait trouvée insupportable. Il aurait changé de place pour être à côté de vous.

# EVT017 Q14
* Minuit. Sa porte n'est pas verrouillée. À l'intérieur : du velours noir, des bougies, et six lits faits au carré.
- Entrez. Pas entre les lits.
* Sur chaque oreiller, une plaque. Au fond, près de la porte, une couverture pliée sur une chaise.
V: Vous dormez sur la chaise ?
- Il y a six lits.
V: Vous en avez demandé six à l'intendance ?
- J'ai demandé une chambre d'escouade. On ne m'a pas posé de question. Jusqu'à vous.
[15=noms] V: Bako, là. Lind. Ortega près du mur.
[15=noms] - Vous vous souvenez de l'ordre. … Oui. Ortega ronflait.
? Une goutte de cire tombe sur le drap de Sève. Elle la gratte de l'ongle avec un soin infini.
> septieme | Il manque un lit. Le vôtre. | Le lendemain, un septième lit est arrivé dans la chambre de Raven.
- Je n'en ai pas besoin.
V: Eux non plus, Raven.
* Ça pourrait la blesser. Elle s'assoit au bord de la chaise et réfléchit comme on désamorce.
- … Près de la porte, alors. Pas au milieu.
> veiller | Je prends la chaise. Dormez une heure. | Vous avez veillé sur la chaise pendant que Raven dormait une heure.
- C'est mon tour.
V: C'est toujours votre tour. Une heure.
* Elle s'allonge par terre, entre deux lits, botte contre botte. Elle dort en quatre secondes, comme quelqu'un à qui on l'a permis.
=
- Quand une équipe disparaît, on dit qu'elle a été rayée. Comme si quelqu'un avait tenu un crayon.
V: Et vous ?
- Moi, je refais les lits.
* À la bougie, son visage a dix ans de moins et cent ans de plus. Elle vous raccompagne jusqu'à la porte et reste derrière, sur le seuil, jusqu'à ce que vous ayez tourné.

# EVT018 Q30
* Le gala transforme le nightclub en salle de bal. Dimitri porte un nœud papillon. Et une femme en noir descend l'escalier sans armure, une main sur la rampe comme sur une ligne de vie.
Rose: Trois essayages. Elle a demandé où était la plaque dorsale. J'ai dit : il n'y en a pas, ma grande, c'est tout l'intérêt.
- J'ai froid aux épaules.
V: Vous êtes superbe.
- Je suis exposée sur quatre côtés.
* Les gens dansent. Elle s'est placée dos au pilier, face aux deux entrées. Habitude.
Ashley: RAVEN. Raven a des ÉPAULES. Tout le monde, venez voir, elle en a DEUX !
? Elle vous regarde. Elle pèse le pilier d'un côté, la piste de l'autre.
> danser | M'accordez-vous cette danse ? Je surveille la gauche. | Vous avez dansé avec Raven. Vous surveilliez la gauche, elle la droite.
- Je ne sais pas danser. Je sais tenir une position.
V: C'est la même chose, avec des violons.
* Elle compte les temps à voix basse, un, deux, trois, un, deux, trois. Au bout d'une minute, elle ne compte plus.
> pilier | Alors je tiens le pilier avec vous. | Vous avez passé le gala contre un pilier, avec Raven. C'était très gai.
- Vous manquez la fête.
V: Je suis à la fête. Elle est contre un pilier.
- … D'ici, on voit bien Ashley tomber. Regardez. Maintenant.
=
- Le dernier bal, Lind m'avait parié que je ne mettrais jamais de robe. Il me doit vingt crédits.
V: Il a une excuse pour ne pas payer.
* Elle rit. C'est bref, c'est grave, ça surprend tout le monde, elle la première.
- Ne le dites pas à Ashley.
Ashley: J'AI ENTENDU !

# EVT019 Q34
* La salle des trophées, tard. Elle époussette une étagère qui n'en a pas besoin.
- Je veux vous dire quelque chose. J'ai mis trois jours à trouver par où commencer.
V: Commencez par la fin.
- J'ai peur.
* Le mot reste là, dans l'air, avec la poussière. Elle a l'air étonnée qu'il soit si petit.
- Pas des morts. J'ai peur de me retourner et de ne plus vous voir. Ni vous, ni elles. J'y pense en marchant. J'y pense en mangeant.
@ami
- Alors j'avance devant. Comme ça, je n'ai pas à regarder.
? Elle a posé le chiffon. C'est la première fois que vous la voyez les mains vides.
> derriere | Et si, de temps en temps, c'était nous devant ? | Raven a promis de marcher derrière, une fois sur trois.
- Une fois sur cinq.
V: Une sur deux.
- Sur trois. C'est ma dernière offre. Et je porte les sacs.
> bruit | Je ferai du bruit en marchant. Vous n'aurez pas à vous retourner. | Vous avez promis à Raven de toujours faire du bruit derrière elle.
- Quel genre de bruit ?
V: Des clés. Une chanson. Des reproches.
- Des clés. Les clés, ça ira.
=
- Merci de ne pas avoir dit que je n'avais aucune raison.
V: Vous en avez six.
- Oui. Et une vingtaine de nouvelles. C'est beaucoup plus lourd, une équipe vivante. J'avais oublié.
V: Tutoie-moi, Raven.
- … Je vais essayer. Tu fais trop de bruit avec ta tasse, le matin. Voilà. C'est fait.
@romance
- Et quand j'y pense, c'est vous que je vois en premier. Avant la porte. Avant les issues. Ce n'est pas professionnel.
* Elle reste droite comme au rapport. Ses mains, elles, ne savent plus où se mettre.
- Je ne demande rien. Je signale une vulnérabilité. Vous pouvez la laisser au rapport et ne pas répondre.
? Elle vous laisse la porte. Elle s'est même écartée.
> reponse | Je vous vois aussi en premier. Depuis le café. | Vous avez dit à Raven que tout avait commencé avec le café.
- Le demi-sucre.
V: Le demi-sucre.
- J'avais envie que vous le finissiez. Je ne savais pas que c'était ça.
> approcher | S'approcher, et lui demander si l'on peut la prendre dans ses bras. | Vous avez demandé avant d'enlacer Raven. Elle a dit oui, et elle est restée.
- … Oui.
* Sans plaque dorsale, elle est chaude et beaucoup moins haute qu'on ne croit. Elle met un moment à fermer les bras. Puis elle ne les rouvre plus.
- On ne m'avait pas demandé la permission depuis longtemps.
> non~ | Je laisse cela au rapport. Mais je reste dans l'équipe. | Vous avez dit non à Raven. Elle a noté : « Répondu clairement. » C'est un compliment.
- Reçu.
* Elle hoche la tête une fois. Ses mains retrouvent leur place, dans le dos. Puis elle les en sort, exprès.
- Vous avez répondu. Vous n'avez pas tourné autour. J'apprécie. Vraiment.
V: Vous allez marcher devant, maintenant ?
- Non. J'ai dit une chose qui me faisait peur, et le plafond a tenu. Je marche à côté.
V: Le café, demain ?
- Demi-sucre. Vous le finirez. Ce sera un café. C'est déjà beaucoup.
* La minuterie éteint la salle. Elle rallume, reprend son chiffon, et vous en tend un deuxième.
=
- Une condition. Vous ne vous mettez jamais devant moi pour me sauver.
V: Vous non plus.
- C'est injuste.
V: C'est réciproque.
- … Accepté. Tu peux dire « tu », maintenant. Je crois que tu peux.
[adulte] * Elle vous embrasse comme elle fait tout : sans prévenir, sans reculer. La minuterie éteint la salle. Aucun de vous ne cherche l'interrupteur.
[sobre] * Elle vous prend la main comme elle fait tout : sans prévenir, sans reculer. La minuterie éteint la salle. Aucun de vous ne cherche l'interrupteur. Au bout d'un moment, elle dit : « Je vous raccompagne. » Et elle marche à côté.

# EVT020 Q05
* Vingt et une heures, rapport du soir. Marcus fait l'appel au micro. Raven est debout au fond, comme toujours, et bouge les lèvres en même temps que lui.
Marcus: Équipe de quai ?
Ashley: Ashley, présente, éblouissante !
Marcus: Atelier, garage, infirmerie, présents. Raven, votre compte ?
- Dix-neuf rentrées. Aucune blessée grave. Tout le monde est là.
* C'est la phrase habituelle. Marcus lève le stylo pour signer. Elle ne s'assoit pas.
- Correction.
@ami
- Vingt. Je me suis oubliée. Vingt, avec moi.
* Le stylo de Marcus reste en l'air. Ashley a mis ses deux mains sur sa bouche, et c'est, de mémoire d'Elysium, une première.
? Toute la salle s'efforce de regarder ailleurs, par délicatesse.
> repeter | Reçu, Raven. Vingt. | Vous avez répété le compte : vingt, avec Raven dedans.
- Vingt.
Marcus: Vingt. Je le mets au propre. À l'encre.
> asseoir | Pousser une chaise à côté de la vôtre. | Raven s'est assise au rapport du soir. La chaise porte maintenant une petite étoile.
- Je suis bien debout.
V: Je sais.
* Elle s'assoit. Dos à la porte. Vous êtes trois à le remarquer, et personne ne le dira jamais.
=
Ashley: Je peux parler ? J'explose. Je peux ? VINGT !
- Moins fort.
- Je garderai la porte de cette ville tant qu'elle aura une porte. Mais je rentrerai dîner.
V: C'est tout ce qu'on te demande.
- Je sais. C'est la première fois que c'est un ordre que je comprends.
* Plus tard, dans sa chambre, six plaques et un lit défait. Elle a dormi dedans. Il est plein de plis. Elle le laisse comme ça.
@romance
- Vingt et une, si je compte bien. Vous. Je n'avais jamais dit ce chiffre-là à voix haute. Et moi. Je me suis oubliée aussi.
Ashley: Elle a compté Régul ! C'est une déclaration ! C'est une déclaration administrative, mais c'en est une !
? Elle rougit à peine. Sur elle, on dirait un incendie.
> present | La régulation répond à l'appel. À côté de Raven. | Vous avez répondu à l'appel, à côté de Raven, devant tout le monde.
- Reçu.
Marcus: À côté de Raven. Je note l'emplacement exact ?
- Oui.
> main | Traverser la salle et se mettre dans le rang, contre son épaule. | Vous avez rejoint le rang, épaule contre épaule avec Raven.
- Tu n'es pas dans l'axe.
V: Je suis exactement là où je veux être.
- … C'est recevable.
=
[adulte] * Le couloir des résidences, après. Six plaques au mur, un grand lit défait, des bougies. Elle a poussé la chaise dehors.
[adulte] - Je n'ai plus besoin de veiller près de la porte. J'ai demandé à Ashley. Elle prend le premier tour. Elle a promis de se taire.
[adulte] V: Et tu l'as crue ?
[adulte] - Non. Au moins, on l'entendra.
[adulte] - Reste. Ce n'est pas un ordre. C'est mieux.
[adulte] * Dans le couloir, une voix chantonne faux. Raven sourit, compte jusqu'à deux, et ferme la porte.
[sobre] * Le couloir des résidences, après. Six plaques au mur, un grand lit défait, des bougies. Elle a laissé la chaise dehors, et une deuxième à côté.
[sobre] - Je n'ai plus besoin de veiller près de la porte. Mais j'aime bien ce couloir. Assieds-toi.
[sobre] V: On surveille quoi ?
[sobre] - Rien. C'est nouveau. Ça se fait très bien à deux.
[sobre] * Dans le couloir, une voix chantonne faux. Raven sourit, compte jusqu'à deux, et pose sa tête sur votre épaule. Quand elle rentre dormir, elle dit bonne nuit la première.
`,
  talks: `
Le mur est tient. J'ai regardé. | Deux fois cette nuit ? => Quatre. Il fait nuit longtemps. | Vous devriez dormir. => Le mur dort pour moi.
Ashley a laissé un biscuit sur mon casque. | C'est une offrande. => Je l'ai rendu. Elle en a mis deux. | Il fallait le manger. => Je l'ai mangé. Il était rose. Je n'ai pas posé de question.
Vous marchez vite, quand vous êtes en colère. | Et le reste du temps ? => Vous traînez le pied gauche. Faites voir ça à Rebecca. | Vous m'écoutez marcher ? => J'écoute tout le monde. Vous, je reconnais.
On m'a proposé une médaille. | Vous l'avez acceptée ? => J'ai demandé six exemplaires. Ils en ont trouvé six. | Pour quoi faire ? => Elle tient bien les rideaux.
J'ai appris un mot à un enfant de réfugiés. « Position ». Il l'a dit toute la journée. | Et lui, il t'a appris quoi ? => « Goûter. » C'est un mot solide. | Il a retenu la position ? => Sous la table. Bonne couverture. Bon choix.
Elena parle aux tourelles. Au début, je trouvais ça étrange. | Et maintenant ? => La mienne s'appelle Lind. Ne le dites pas. | C'est étrange. => Moins que de parler aux gens.
Il y a une chanson que Bako sifflait. J'ai retrouvé l'air ce matin. Pas la fin. | Siffle-la-moi. => … Non. Demain. Peut-être demain. | Roxanne saurait la finir. => Je ne suis pas sûre de vouloir qu'elle finisse.
Tout le monde est rentré. | Tu as compté qui, en dernier ? => Moi. C'est nouveau. Je m'habitue. | Alors assieds-toi. => D'accord.
`
};
