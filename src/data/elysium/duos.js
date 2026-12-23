// Conversations à deux. On les surprend au passage : dix duos de combat (deux scènes chacun, la seconde après le palier A3 des deux) et dix liens de la page 04.
// Même format que les événements. « V: » est rare : ici, on écoute surtout.
import { parse } from './format.js';
export const DUO_TEXT = `
# DU01-1 Q17
Ashley: Tu sais ce que c'est, ton problème ? Tu ne ris jamais par politesse.
Raven: Ce n'est pas un problème.
Ashley: Tout le monde rit par politesse ! Bruno rit par politesse ! Le chat rit par politesse !
Raven: Tes blagues de mardi étaient mauvaises.
Ashley: … Et celles de mercredi ?
Raven: Une était bonne.
Ashley: LAQUELLE ?
? Raven a bu une gorgée de café, très lentement. Ashley vous prend à témoin des deux mains.
> dire | C'était celle du poteau. | Vous avez trahi Raven : la bonne blague de mercredi, c'était celle du poteau.
Raven: Vous n'aviez pas à le dire.
Ashley: LE POTEAU ! Je le savais ! Je vais la refaire !
> taire | Je n'ai rien vu. | Vous avez gardé le secret de Raven sur la blague de mercredi. Ashley enquête toujours.
Raven: Merci.
Ashley: Une coalition ! Contre moi ! C'est la plus belle soirée de ma vie !
=
Raven: Le jour où tu ne diras plus rien, je m'inquiéterai.
Ashley: … C'est gentil, ça.
Raven: C'est une procédure.
# DU01-2 Q04
Raven: Tu ne tires pas, ce soir.
Ashley: Je t'attends. On tire en croisé, tu prends la gauche, je prends les compliments.
Raven: Tu couvres mon angle mort depuis trois semaines.
Ashley: Ah, tu as remarqué.
Raven: Je remarque quand il n'y a plus de trou.
Ashley: Chez toi, c'est pratiquement une déclaration.
* Raven recharge. Une cartouche rose traîne au fond de la boîte. Elle la met dans le chargeur, au milieu des autres, sans rien dire.
Ashley: Tu viens de mettre une balle rose.
Raven: Elle était dans la boîte.
Ashley: Je l'avais mise dans TA boîte.
Raven: Je sais.
# DU02-1 Q10
Akira: Ton temps de réponse vient de passer à 0,8 seconde. Ça va ?
Aurora: J'hésitais.
Akira: Sur quoi ?
Aurora: Sur rien. J'ai voulu voir ce que cela faisait.
Akira: Et ?
Aurora: C'est très inefficace. On regarde les murs. Je recommande.
Akira: J'ai construit des machines toute ma vie pour qu'elles n'hésitent jamais.
Aurora: Et vous ?
Akira: Moi, j'ai hésité une fois. Trois mois.
? Aurora incline la tête. Sa main avance vers celle d'Akira et s'arrête à deux centimètres.
> deux | Deux centimètres, c'est une question. | Vous avez traduit deux centimètres d'Aurora à Akira. Elle les a franchis.
Akira: Ah. … Oui. Je n'avais pas parsé.
Aurora: C'était en langage naturel.
> laisser | Ne rien dire. | Vous avez laissé deux centimètres entre Akira et Aurora. Elles les ont réglés seules, en quarante secondes.
* Quarante secondes. Un petit bruit de céramique. Personne ne commente.
=
Aurora: Ta main est à 34 degrés.
Akira: J'ai froid aux doigts. Ne le mets pas dans un log.
Aurora: Je le mets dans moi. C'est différent.
# DU02-2 Q12
Aurora: Une partie ? J'ai promis de ne pas m'excuser, cette fois.
Akira: La dernière fois, tu t'es excusée à chaque pion.
Aurora: C'était de l'intimidation.
Akira: … Tu te MOQUES de moi.
Aurora: J'apprends d'une experte. Tour en C7.
Akira: Attends. Ce coup est mauvais. Tu l'as fait exprès ?
Aurora: Je voulais voir ce que tu ferais si tu pouvais gagner.
Akira: Je le refuse. Rejoue.
Aurora: C'est exactement ce que j'avais parié. Avec Filou. Trois jetons.
Akira: Vous m'avez mise en COTE ?
# DU03-1 Q06
Victoria: Votre plan de vol comporte une rature.
Bianca: C'est une boucle.
Victoria: À quoi sert-elle ?
Bianca: À rien. Elle est jolie. On passe au-dessus du parc.
Victoria: Le parc n'est pas un objectif.
Bianca: Non. Il y a des balançoires. Je veux que quelqu'un sache qu'elles sont encore debout.
* Victoria pose le tampon. Puis elle le reprend, et trace elle-même, au crayon, une seconde boucle, plus petite.
Victoria: Il y avait aussi un kiosque.
Bianca: … Vous alliez au parc, vous ?
Victoria: Le dimanche. J'avais une robe. N'en parlez à personne.
? Bianca a une joie terrible dans les yeux. Elle vous supplie du regard.
> robe | De quelle couleur, la robe ? | La robe du dimanche de Victoria était jaune. Trois personnes le savent.
Victoria: Jaune. … Sortez. Tout le monde. Non. Restez, Bianca, il faut signer.
> plan | Le plan est approuvé, donc ? | Vous avez fait approuver un plan de vol à deux boucles.
Victoria: Avec ses deux boucles. Oui.
=
Bianca: Affirmatif, Colonel.
Victoria: Affirmatif, Capitaine. … Vous m'avez appelée par mon grade.
Bianca: C'est sorti tout seul. Il y a du vent.
# DU03-2 Q05
Bianca: Vous dormez au commandement, maintenant ?
Victoria: Je veille.
Bianca: Vous aviez les yeux fermés et vous ronfliez en morse.
Victoria: Je ne ronfle pas.
Bianca: Vous avez dit « stop » deux fois.
Victoria: … Qu'ai-je dit d'autre ?
Bianca: Mon nom. Vous m'avez dit de ne pas tirer.
* La carte luit doucement. Le quartier endormi est marqué d'une punaise blanche. Il y en a deux, maintenant : une pour l'ordre, une pour le refus.
Victoria: Cette fois-là, c'est moi qui l'ai dit la première.
Bianca: Alors, on progresse. Tenez, une couverture. C'est un ordre.
Victoria: Vous n'avez pas autorité.
Bianca: Contestez-le par écrit.
# DU04-1 Q03
Elena: Dis-lui bonjour.
Mei: Bonjour… vérin.
Elena: Avec son nom.
Mei: Il a un NOM ? Tu ne me l'avais pas dit ! Je viens de lui parler comme à un inconnu !
Elena: C'est Norbert.
Mei: Bonjour, Norbert. Je suis désolée. Est-ce que Norbert m'en veut ?
Elena: Il fuit un peu. Mais il fuyait avant.
? Norbert laisse tomber une goutte d'huile, exactement entre les deux. Elles vous regardent, dans l'attente d'un diagnostic.
> pleure | Il est ému. | Vous avez diagnostiqué l'émotion chez un vérin. Mei l'a noté dans le carnet d'entretien.
Mei: ÉMU ! C'est l'explication la plus simple !
> joint | Il faut changer le joint. | Vous avez recommandé de changer le joint de Norbert. Elena l'a trouvé un peu brutal.
Elena: Devant lui ? Tu pourrais lui parler d'abord.
=
Mei: Tu sais, avec toi, je ne me sens jamais bête de parler aux choses.
Elena: Avec toi, elles répondent.
Mei: Seulement 91. Et il est impoli.
# DU04-2 Q10
Mei: J'ai fait une erreur. Volontairement. Regarde.
Elena: Tu as laissé un boulon de trop.
Mei: Oui ! Il ne sert à rien ! C'est pour toi. Tu as toujours un boulon dans la poche.
Elena: … J'en ai quarante, dans la poche.
Mei: Celui-là, il ne vient d'aucune machine. Il n'a rien à réparer. Il est juste là.
* Elena regarde le boulon. Elle renifle. Elle cherche un chiffon, n'en trouve pas, prend sa manche.
Elena: Il lui faut un nom.
Mei: Je sais. J'ai essayé. Je n'arrête pas de penser « Elena ».
Elena: C'est déjà pris.
Mei: Alors « Elena 2 ». Elle est fiable. Elle ne partira pas.
Elena: Moi non plus, tu sais.
Mei: Oui. C'est pour ça que je l'ai fait deux fois.
# DU05-1 Q28
* La cible. Yuki lance. Jillian lance. Personne ne parle depuis quarante minutes. Mia vous fait signe de ne pas respirer trop fort.
Jillian: …
Yuki: …
* Une fléchette se plante à un cheveu d'une autre. Jillian hausse un sourcil. Yuki baisse les yeux, modeste. C'est, à l'échelle de la salle, un fou rire.
Mia: Elles viennent de se raconter quoi, là ?
? Les deux femmes se tournent vers vous. Il semble qu'on vous demande une traduction.
> traduire | « Vous avez bougé le coude. — C'était pour vous laisser une chance. » | Vous avez traduit un silence de Jillian et Yuki. Elles ont confirmé, d'un signe de tête, à un mot près.
Yuki: « Un espoir. » Pas « une chance ».
Jillian: Nuance importante.
> silence | … | Vous avez répondu dans leur langue. Vous avez désormais une chaise, le mardi.
Jillian: Bien dit.
Yuki: Oui. Je n'aurais pas osé.
=
Mia: Mais c'est QUOI, ce club ?
Jillian: Mardi. Vingt heures.
Yuki: Il y a du chocolat.
# DU05-2 Q15
Yuki: J'ai rêvé que je faisais du bruit.
Jillian: Quel genre ?
Yuki: Je tombais dans un escalier. Avec un plateau. Toutes les tasses.
Jillian: C'est affreux.
Yuki: J'étais très heureuse.
* Jillian considère longuement sa tasse. Elle la pousse du doigt. Vers le bord. Encore. Elle tombe. Le bruit est immense.
Yuki: … Vous l'avez fait exprès.
Jillian: Je suis une professionnelle. Rien ne me tombe des mains.
Yuki: Je vais la réparer. Avec de l'or.
Jillian: Je sais. J'ai choisi la plus laide.
# DU06-1 Q17
Nyx: Ton rideau, il touche mon côté.
Scarlet: Votre squelette regarde mon fauteuil.
Nyx: Il est amoureux.
Scarlet: Il a du goût. Qu'il se tienne, néanmoins.
Nyx: Tu sais que t'as un grand-père qu'a payé la cuve sous mon lit ?
Scarlet: Je sais. J'ai retrouvé la facture. Page quarante. Je peux vous dire combien je vous dois, au centime.
? Le salon s'est vidé avec tact. Le squelette et le velours se regardent.
> facture | Montrez-la-lui. | Scarlet a montré la facture à Nyx. Nyx a dessiné un chat dessus. Elle est au mur, moitié velours, moitié bombe.
Nyx: … Douze mille ? J'coûtais que douze mille ? Vexant. File-moi un feutre.
> patate | Elle paie déjà. En pommes de terre. | Vous avez rappelé la corvée de patates. La dette de Scarlet est désormais comptée en kilos.
Scarlet: Quarante kilos à ce jour.
Nyx: T'épluches comme une duchesse. T'enlèves la moitié. On va jamais s'en sortir.
=
Scarlet: Je ne vous demande pas de m'aimer.
Nyx: Ben c'est bête, j'avais commencé. Pousse ton rideau.
# DU06-2 Q19
Scarlet: Tenez-vous droite.
Nyx: J'suis DROITE. C'est mon dos qu'est de travers.
Scarlet: Cette robe a trois cents boutons. Ne respirez pas avant le centième.
Nyx: Pourquoi j'fais ça, déjà ?
Scarlet: Parce que vous avez dit, je cite : « J'parie que t'es pas cap de me rendre chic. »
Nyx: Et alors ?
* Scarlet la tourne vers le miroir. La crête, le velours, le vert, le rouge. Nyx reste sans voix. C'est la première fois qu'on entend ce silence-là.
Scarlet: Alors je suis cap.
Nyx: … J'ai l'air d'une reine qu'a mangé une autre reine.
Scarlet: C'est précisément la coupe.
# DU07-1 Q26
Morgan: L'eau est froide !
Freya: Elle est à quarante.
Morgan: C'est ce que je dis ! À quarante, on n'est même pas CUIT !
Freya: Je suis de l'autre côté. À quatre.
Morgan: Quatre quoi ?
Freya: Degrés.
Morgan: Et entre les deux, il y a quoi ?
Freya: Un muret.
? Elles se tournent vers vous d'un même mouvement. Le muret a exactement la largeur d'une personne.
> muret | S'asseoir sur le muret. Un pied de chaque côté. | Vous avez mis un pied dans chaque bassin, entre Morgan et Freya. Votre corps n'a pas compris. Votre cœur, si.
Morgan: Alors ? ALORS ?
Freya: Ça respire. Je crois.
> ouvrir | Et si on ouvrait la vanne entre les deux ? | Vous avez ouvert la vanne. Le bassin du milieu est à vingt-deux degrés. On l'appelle « l'Ambassade ».
Freya: Vingt-deux.
Morgan: C'est… tiède. C'est HORRIBLE. J'y reste cinq minutes.
=
Freya: Tu parles moins, dans l'eau.
Morgan: J'ai chaud partout. J'ai rien à prouver.
Freya: Bien.
# DU07-2 Q02
Freya: Tu as mal dormi.
Morgan: Comment tu le sais ?
Freya: Tu n'as pas chanté sous la douche.
Morgan: Tu écoutes ma DOUCHE ?
Freya: Tout l'étage écoute ta douche.
* Morgan rit, puis plus du tout. Elle tourne un briquet éteint entre ses doigts.
Morgan: J'ai rêvé de la salle. De la porte.
Freya: Combien en sont sortis ?
Morgan: … Trois mille deux cents.
Freya: Répète.
Morgan: Trois mille deux cents.
Freya: Voilà. Demain, je te le redemanderai.
# DU08-1 Q27
Rebecca: Cette épaule. Montre.
Sasha: Elle va super bien !
Rebecca: Lève le bras.
Sasha: Il est levé !
Rebecca: C'est l'autre.
Sasha: … C'est celui que je préfère.
? Rebecca a ses mains d'infirmière et son regard de grande sœur. Sasha cherche une sortie. Vous êtes devant.
> bloquer | Rester devant la porte. | Vous avez bloqué la porte de la salle de sport. Sasha appelle cela « un contre illégal ».
Sasha: C'est une OBSTRUCTION !
Rebecca: C'est un remplacement. Assieds-toi.
> jouer | Rebecca, prenez son poste ce soir. | Rebecca a joué attaquante pendant que Sasha glaçait son épaule. Elle a marqué. Elle s'est excusée auprès du ballon.
Rebecca: Moi ? Au filet ?
Sasha: OH OUI. OH OUI ! Je te coache !
=
Sasha: Tu fais ça avec tout le monde. Et toi, qui regarde tes épaules ?
Rebecca: Les miennes vont très bien.
Sasha: Lève le bras.
Rebecca: …
Sasha: C'est l'autre.
# DU08-2 Q15
Sasha: J'ai préparé ton assiette.
Rebecca: Je n'ai pas le temps, j'ai trois…
Sasha: TEMPS MORT !
* Toute la cantine se fige. Sasha a fait le geste, les deux mains en T. On ne discute pas un temps mort.
Rebecca: On ne peut pas siffler un temps mort à une infirmière.
Sasha: C'est écrit. J'ai fait changer le règlement. Marcus a signé.
Rebecca: Combien de temps ?
Sasha: Une purée.
Rebecca: … C'est très bon. C'est toi qui l'as faite ?
Sasha: J'ai crié sur les patates jusqu'à ce qu'elles cèdent.
# DU09-1 Q30
Roxanne: Tu respires avant le refrain.
Luna: On m'a appris à le cacher !
Roxanne: Ben le cache plus. C'est là qu'on sait que c'est toi.
Luna: Mais c'est moche !
Roxanne: C'est humain ! C'est le meilleur moment du morceau ! J'attends que ça !
* Luna essaie. Elle prend une grande inspiration, au micro, presque un sanglot. La note qui suit a le double de sa taille.
Luna: … Oh.
? Roxanne se penche, l'oreille gauche en avant, pour vous demander si c'était aussi bien que ça en avait l'air.
> signe | Lever les deux poings : « plus fort ». | Vous avez signé « plus fort » à Roxanne et Luna. Elles l'ont pris au mot. Le bar s'en souvient.
Roxanne: T'AS VU CE QUE RÉGUL A SIGNÉ ?
Luna: ENCORE !
> frisson | Montrer son bras. La chair de poule. | Vous avez montré votre chair de poule. Roxanne a dit que c'était la seule critique qui comptait.
Roxanne: Ça, c'est une critique. Encadre ton bras.
=
Luna: Demain, je t'apprends à chuchoter dans un micro.
Roxanne: QUOI ?
Luna: Voilà. Ce sera long.
# DU09-2 Q29
Luna: J'ai écrit un couplet. Il n'est pas pour les fans. Il n'est pour personne.
Roxanne: Vas-y. À gauche.
Luna: Je peux le faire avec les mains ? J'ai honte, avec la voix.
* Ses mains bougent. Petit. Rapide. Roxanne suit, les sourcils froncés, les lèvres qui forment les mots. À la fin, elle reste longtemps sans rien dire.
Luna: C'est nul ?
Roxanne: J'ai pas de guitare assez petite pour ça.
Luna: C'est… un compliment ?
Roxanne: C'est une insulte à mes guitares. J'vais en fabriquer une.
Luna: Pour moi ?
Roxanne: Pour ça. Pour ce que t'as fait avec les doigts, là, à la fin. La virgule.
# DU10-1 Q33
Carmen: Et ça, c'est quoi ?
Iris: Une fougère.
Carmen: Elle va où ?
Iris: … Elle ne va nulle part. C'est une fougère.
Carmen: Tout va quelque part ! Regarde, elle penche ! Elle a une idée !
Iris: Elle suit la lumière. À raison de deux millimètres par jour.
Carmen: Elle ROULE, quoi ! Lentement !
? Iris a retiré ses lunettes, les a essuyées, remises. Elle regarde la fougère. Elle a l'air de quelqu'un à qui l'on vient de présenter une vieille connaissance.
> carte | Il faudrait lui faire une carte. | Carmen et Iris tiennent la carte routière d'une fougère. Elle a fait quatre centimètres. Elle a pris un virage.
Carmen: UNE CARTE ! Donne un crayon !
Iris: L'échelle serait… Oui. Oui, c'est faisable.
> nom | Et elle arrive quand ? | La fougère de Carmen et Iris arrivera à la fenêtre dans deux ans. Elles ont pris date.
Iris: À la fenêtre ? Dans deux ans. Et trois semaines.
Carmen: Je serai là ! Je note ! Jamais noté un truc aussi loin !
=
Iris: Vous dites toujours « loin » comme si c'était bien.
Carmen: Et vous, vous dites toujours « ici » comme si c'était une punition !
Iris: … C'est exact. C'est très désagréablement exact.
# DU10-2 Q01
Carmen: Allez, monte ! C'est juste un tour de quai !
Iris: Je préfère marcher. La dernière fois que j'ai accepté un véhicule, c'était celui d'Aeternum.
Carmen: Celui-là, il a quatre roues et un canard dans le klaxon.
Iris: Un canard.
* Coin. L'écho s'en va très loin dans le tunnel et revient, un peu vexé. Iris met une main devant sa bouche.
Carmen: Tu as RI !
Iris: J'ai expiré.
Carmen: Monte. Je roule à deux millimètres par jour. Promis.
Iris: … Vous avez une carte ?
Carmen: J'ai une route !
Iris: Ce n'est pas ce que j'ai… Bon. Poussez-vous.
# LI01 Q27
Sasha: Luna ! T'as fait onze pompes !
Luna: J'en ai fait trois. Et huit fois j'ai pensé très fort à en faire.
Sasha: Ça compte pour l'intention !
Luna: Tu dis ça à tout le monde ?
Sasha: Non. Freya, je lui dis d'arrêter.
Luna: Pourquoi tu m'as prise dans l'équipe ? Je rate toutes les balles.
Sasha: Parce que quand tu rates, t'applaudis l'autre. J'ai jamais vu ça. On joue mieux quand t'es là.
Luna: … Je peux avoir un maillot ?
Sasha: Il est déjà brodé. Numéro 7. J'attendais que tu demandes.
# LI02 Q11
Iris: J'ai rapporté l'assiette. Lavée.
Rebecca: C'était du gratin. On ne lave pas une assiette à gratin à la blouse.
Iris: J'ai utilisé un bécher.
Rebecca: … Posez-la là.
Iris: Il y avait du romarin. Vous avez mis du romarin.
Rebecca: J'en mets toujours.
Iris: Pas à la cantine. J'ai comparé.
* Rebecca range des compresses déjà rangées. Elle a les oreilles roses.
Rebecca: Mardi, c'est des lentilles. Vous aimez ?
Iris: Je n'en ai aucune idée. Je n'y ai jamais fait attention.
Rebecca: Alors venez, et faites attention.
# LI03 Q18
Raven: Ce livre. Il n'est pas étiqueté.
Scarlet: Non. J'ignorais où vous le rangeriez.
Raven: C'est la liste de l'escouade.
Scarlet: Je l'ai fait relier. Le cuir est synthétique. Le papier, non. J'ai laissé des pages blanches.
Raven: Pour quoi faire ?
Scarlet: Pour ce que vous voudrez bien écrire. Sinon, elles sont blanches. C'est aussi une façon de lire.
* Raven feuillette. À la page d'Ortega, il y a un marque-page : un carton de rations, découpé en forme d'aile.
Raven: Il en gardait. Des cartons. Comment avez-vous su ?
Scarlet: Vous l'avez dit. Le deuxième mardi. À voix très basse.
Raven: … Je le range chez moi. Je vous le rapporterai.
Scarlet: Il n'y a pas de date de retour.
# LI04 Q15
Yuki: Votre bol.
Freya: Tu l'as réparé.
Yuki: Il y a de l'or.
Freya: Il était plus simple avant.
Yuki: Oui.
Freya: … Il est mieux.
* Elles boivent. La vapeur monte. À la table d'à côté, on se dispute à propos d'une chaussette.
Freya: J'ai cassé celui de Morgan. Exprès. Elle aime ce qui brille.
Yuki: Cela fait trois bols, cette semaine.
Freya: Il y a beaucoup de monde qui aime l'or.
Yuki: Je vais avoir besoin de plus d'or.
Freya: J'ai une médaille.
# LI05 Q09
Iris: Il me faudrait une goutte de sang. Vous pouvez dire non.
Nyx: Tu dis ça à chaque fois.
Iris: Je le dirai à chaque fois.
Nyx: Et si j'dis non ?
Iris: Je range l'aiguille, et nous prenons un café.
Nyx: Non.
* Iris range l'aiguille. Elle sort deux tasses. Elle verse. Nyx la regarde faire, l'air de chercher où est l'entourloupe.
Nyx: … T'as vraiment rangé.
Iris: Oui.
Nyx: Bon ben vas-y, prends-la, ta goutte. Après le café. J'voulais juste voir.
Iris: J'avais envisagé cette possibilité. Elle me convenait aussi. Les deux me convenaient.
# LI06 Q02
Bianca: Pression des pneus.
Carmen: Il y en a !
Bianca: Combien ?
Carmen: Quatre pneus !
Bianca: De la PRESSION, Carmen.
Carmen: Ah ! … Assez pour que j'en aie, moi. Tiens, regarde. Deux virgule un. Partout. J'ai vérifié ce matin. Toute seule. Sans toi.
Bianca: Tu as vérifié.
Carmen: Devant le miroir, j'ai dit « Merci, Tom ». Je me suis sentie idiote.
Bianca: …
Carmen: Quoi ? J'ai fait une bêtise ? Bianca ?
Bianca: Négatif. J'ai du sable dans l'œil. Continue. L'huile.
# LI07 Q06
Akira: Vous avez rangé mes données par ordre alphabétique.
Victoria: Elles étaient éparses.
Akira: Elles étaient triées par gravité.
Victoria: Le mot « apocalypse » vient donc désormais avant « budget ». J'y vois une certaine justesse.
Akira: … C'est une blague ?
Victoria: C'est une observation. Elle peut être amusante.
Akira: Vous en faites depuis combien de temps ?
Victoria: Depuis jeudi. Votre collègue Aurora m'entraîne.
Akira: Je ne survivrai pas à cette équipe.
Victoria: « Équipe » vient juste avant « espoir ». Je n'ai rien changé, à cet endroit-là.
# LI08 Q03
Morgan: Dis, ta guitare, là. T'as mis une corde qui vient de MON camion ?
Roxanne: QUOI ?
Morgan: À gauche, pardon. MA corde !
Roxanne: Ah. Ouais. Elle traînait. Elle sonnait triste. J'l'ai mise au milieu des autres.
Morgan: C'était une corde de Tess.
* Roxanne pose la guitare. Elle pose aussi la main dessus, pour qu'elle se taise.
Roxanne: J'l'enlève.
Morgan: Non. Joue.
Roxanne: T'es sûre ?
Morgan: Elle aurait détesté ton son. Elle te l'aurait dit tous les soirs. Joue.
* Un accord. Cinq cordes neuves, une vieille. On n'entend qu'elle.
Morgan: Voilà. Elle râle déjà.
# LI09 Q08
Dimitri: Un pistolet miniature, un foulard, une dent en or. Le lot. Quarante jetons.
Jillian: Le foulard est à moi.
Dimitri: Il est « comme » à vous.
Jillian: Il a une brûlure de cigarette et une adresse à Lisbonne.
Dimitri: … Trente-neuf.
Mirage: La dent est à moi. Je l'ai perdue en étant duc.
Jillian: Tu n'étais pas duc. Tu étais dentiste.
Mirage: C'était le même soir.
Dimitri: Vous savez quoi ? Je vous rends tout. J'ai peur.
Jillian: Non, non. Le commerce doit vivre. Je l'achète.
Mirage: Elle achète son propre foulard. Voilà pourquoi je la respecte.
# LI10 Q31
Lola: Et la révérence, un peu plus bas, mademoiselle Ashley.
Ashley: Si je vais plus bas, je ne remonte pas ! J'ai une jupe à responsabilités !
Elena: Moi, j'ai mis des poches. Regarde. J'ai huit tournevis.
Lola: Une hôtesse n'a pas de tournevis, Elena.
Elena: La table quatre est bancale.
* Elena s'accroupit, disparaît sous la nappe. Deux petits tours de vis. La table quatre s'arrête de danser. Les clients applaudissent.
Lola: … Je retire. Une hôtesse a des tournevis.
Ashley: Et moi ? J'ai quoi, moi ?
Lola: Vous, vous avez l'entrée. Allez, sonnez. Tout le monde vous attend.
Ashley: Tout le monde ? … Vraiment tout le monde ?
Elena: Ben oui. On n'a pas commencé.
`;
const HEADS = { DU: null, LI01: ['Sasha', 'Luna'], LI02: ['Iris', 'Rebecca'], LI03: ['Raven', 'Scarlet'], LI04: ['Yuki', 'Freya'], LI05: ['Nyx', 'Iris'], LI06: ['Carmen', 'Bianca'], LI07: ['Akira', 'Victoria'], LI08: ['Morgan', 'Roxanne'], LI09: ['Jillian'], LI10: ['Ashley', 'Elena'] };
// pairs : les duos de la bible, { DU01: { pair, name } }.
export const duoScenes = pairs => parse(DUO_TEXT, '').map(({ hero, ...s }) => { const [d, part] = s.id.split('-'); return { ...s, duo: pairs[d] ? d : null, pair: pairs[d]?.pair ?? HEADS[d], level: part === '2' ? 3 : pairs[d] ? 1 : 2, title: pairs[d]?.name ?? HEADS[d].join(' et ') }; });
