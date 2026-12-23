// La vie du dépôt quand on ne fait que regarder : ce que chacune marmonne, ce qu'elles se disent, ce que racontent les gens selon l'avancée de la campagne.
// SOLO  Nom | réplique | réplique…          PAIRS  A+B | A: … | B: …          PLACE  salle chapitre-chapitre | réplique | réplique…
import { typo as french } from './format.js';
const rows = t => t.split('\n').map(s => s.trim()).filter(Boolean).map(s => s.split('|').map(x => x.trim()));
export const read = ({ solo, pairs, place }, typo = s => s.trim()) => ({
  solo: Object.fromEntries(rows(solo).map(([n, ...l]) => [n, l.map(typo)])),
  pairs: rows(pairs).map(([p, ...l]) => ({ pair: p.split('+'), lines: l.map(x => { const i = x.indexOf(':'); return { who: x.slice(0, i).trim(), text: typo(x.slice(i + 1)) }; }) })),
  place: rows(place).map(([k, ...l]) => { const [, room, a, b] = k.match(/^(Q\d+) (\d+)-(\d+)$/); return { room, from: Number(a), to: Number(b), lines: l.map(typo) }; })
});
export const AMBIENT = read({
  solo: `
Ashley | Il manque du rose. Là. Et là. Et là. | Personne ne regarde ? Je redresse le cadre. De travers. | J'ai trois blagues d'avance. Il me faut un public. | Un quai sans fanion, c'est un trottoir.
Raven | Deux sorties. Une fenêtre. Un chat. | Ce verrou grince. Je m'en occupe. | Tout le monde est là. Je recompte. | Demi-sucre. Demi. Pas un.
Akira | Latence correcte. Ambiance correcte. Café : erreur 404. | Qui a débranché le routeur pour brancher une guirlande ? | Je ne dors pas. J'optimise les yeux fermés. | Onze pour cent d'humidité en trop. Je ne dis rien.
Victoria | Deux minutes de retard sur le service. Je n'ai rien dit. | Ce plan est accroché de travers. Je le sens d'ici. | Repos. Oui. C'est à moi que je parle. | Qui a dessiné une moustache sur mon organigramme ?
Elena | Ça siffle. C'est pas le tuyau, c'est le coude. | Ne touchez pas à cette vis, elle est amoureuse. | J'ai perdu ma clé de dix. Elle est dans mes cheveux. | Écoutez ce ronron. C'est de la musique, ça.
Jillian | On m'a saluée par mon nom. Trois fois, aujourd'hui. | Cette chaise a une très bonne vue sur la porte. Je prends l'autre. | Je n'écoute pas. J'entends, c'est différent. | Personne ne me suit. C'est agréable. Un peu vide.
Nyx | Ce mur est trop propre. Ça m'agresse. | J'ai pas faim. J'ai juste regardé ton assiette. | Mes bras ont clignoté. C'est bon signe. J'crois. | Qui m'a piqué ma bombe orange ?
Morgan | Ça manque de volume, ici. Et de saucisses. | Le chauffage fait un si. Je vais l'accorder. | J'ai promis de ne rien allumer avant vingt-deux heures. | Un, deux. Un, deux. Non, ce n'est pas un micro. C'est l'habitude.
Rebecca | Vous avez mangé ? Non, vraiment mangé ? | Je ne travaille pas. Je me promène avec une trousse. | Tiens-toi droit, toi, là-bas. Merci. | J'ai dormi six heures. Je voulais que ça se sache.
Sasha | Trois étages, vingt-deux secondes. Et j'ai dit bonjour à tout le monde ! | Qui veut faire des abdos ? Personne ? Je les fais pour vous. | Je m'étire. C'est du repos actif. | Cette rampe, elle est faite pour les tractions.
Luna | La la… Non. Trop triste. La la ? Voilà. | On m'a demandé un autographe. Sur une facture. J'adore cet endroit. | Je ne chante pas, je respire avec des notes. | Quelqu'un a une rime pour « aiguillage » ?
Scarlet | Ce napperon est une tragédie en trois actes. | J'ai rendu le livre. J'ai rendu le livre. Il fallait que je le dise deux fois. | On ne court pas dans une gare. On se hâte avec grâce. | Le thé est tiède. L'époque aussi.
Mei | Numéro 91 dit bonjour. Il dit aussi que vous boitez. | Cette porte fait un bruit triste. Je reviendrai avec de l'huile. | J'ai compté les boulons du plafond. Il en manque un. Il est dans ma poche. | Je suis bien, ici. Je le note.
Freya | Le vent tourne. Même ici, je le sens. | Il fait chaud. Vingt degrés. C'est trop. | La radio dit que tout va bien. Je l'écoute encore un peu. | Une soupe, c'est un feu qui se boit.
Carmen | Je ne fais que passer ! Enfin non. Je reste ! C'est bizarre à dire ! | Il y a un raccourci par le plafond, vous le saviez ? | J'ai garé en double file. Sur moi-même. | Quelqu'un va vers le nord ? Non ? Moi non plus !
Iris | J'ai oublié mon thé dans l'étuve. Encore. | Intéressant. Je me suis assise et personne ne s'est tu. | Je marche. On me l'a prescrit. | Trois personnes ont ri à la cantine. Échantillon faible, tendance encourageante.
Bianca | Plafond dégagé, vent nul, moral stable. | Je me gare ici cinq minutes. Moteur coupé. | On s'est posés à l'heure. Personne n'applaudit. Tant pis, j'applaudis. | Ce ventilateur a un pas d'hélice abominable.
Yuki | La lampe hésite. Laissons-la hésiter. | Quelqu'un a déplacé un caillou du jardin. Il est mieux là. | J'écoute la gare refroidir. | Une feuille est tombée. Nous étions deux à la voir.
Roxanne | Pose ta main sur l'mur. Là. T'as senti l'train ? | On m'a parlé à droite. J'ai répondu « oui ». J'espère que c'était oui. | C'est mou, c'silence. | Le frigo du deuxième, c'est l'meilleur bassiste d'la gare.
Aurora | J'ai choisi de m'asseoir là. Puis j'ai changé d'avis. C'était très bien. | Cette odeur n'a pas de nom. Je vais lui en donner un. | Je regarde des gens ne rien faire. C'est magnifique. | On m'a dit « à demain ». J'ai gardé la phrase.
`,
  pairs: `
Ashley+Raven | Ashley: Raven, dis quelque chose de drôle. | Raven: Vous avez de la peinture sur le nez. | Ashley: C'est drôle ? | Raven: Pour moi, oui.
Ashley+Raven | Raven: Ce fanion n'est pas réglementaire. | Ashley: Il est à ta taille ! | Raven: … Mettez-le plus haut.
Ashley+Luna | Ashley: On lance un concours de qui se tait le plus longtemps ? | Luna: D'accord ! | Ashley: Perdu ! | Luna: Toi aussi !
Ashley+Victoria | Victoria: Qui a commandé quarante mètres de ruban rose ? | Ashley: La sécurité. | Victoria: La sécurité, c'est moi. | Ashley: Alors, merci !
Raven+Freya | Freya: Il fait bon, à ne rien dire. | Raven: Oui. | Freya: On devrait recommencer demain.
Raven+Yuki | Yuki: Vous avez resserré la charnière. | Raven: Elle parlait trop. | Yuki: Elle me manque un peu.
Raven+Rebecca | Rebecca: Épaule gauche ? | Raven: Rien à signaler. | Rebecca: Raven. | Raven: … Un peu.
Akira+Elena | Elena: Il fait pas « bip », ton truc. | Akira: Il ne doit pas faire « bip ». | Elena: Ça me rassure pas du tout.
Akira+Mei | Mei: Ton serveur est triste. | Akira: C'est un serveur. | Mei: Il tourne à vide. On a tous connu ça.
Akira+Nyx | Nyx: C'est quoi l'mot d'passe du réseau ? | Akira: Celui que tu as tagué sur la porte. | Nyx: Ah ouais. Il est beau, hein ?
Akira+Iris | Iris: Vos données de sommeil sont incomplètes. | Akira: Elles sont surtout très courtes.
Victoria+Scarlet | Scarlet: Votre cravate est irréprochable. | Victoria: La vôtre aussi. | Scarlet: Nous sommes insupportables. | Victoria: Parfaitement.
Victoria+Jillian | Victoria: Depuis combien de temps êtes-vous derrière moi ? | Jillian: Depuis « irréprochable ».
Victoria+Nyx | Victoria: Est-ce vous, la moustache sur l'organigramme ? | Nyx: Laquelle ? Y'en a onze.
Victoria+Marcus | Marcus: Le huit heures est passé à huit heures. | Victoria: Enfin une bonne nouvelle. | Marcus: Il n'y a pas de huit heures. C'est pour le moral.
Elena+Morgan | Morgan: Je peux emprunter ton chalumeau ? | Elena: Pour quoi faire ? | Morgan: Une crème brûlée. | Elena: Alors oui. Avec une cuillère pour moi.
Elena+Bruno | Bruno: Passe-moi la clé de douze. | Elena: Passe-moi la clé de dix. | Bruno: On a échangé nos caisses, hein ? | Elena: Depuis mardi.
Elena+Carmen | Carmen: Elle fait un petit bruit, ma camionnette ! | Elena: Elle fait QUATRE bruits, ta camionnette. | Carmen: Mais tu les connais tous !
Jillian+Yuki | Yuki: Vous marchez sans bruit. | Jillian: Vous aussi. | Yuki: Nous allons finir par nous rentrer dedans.
Jillian+Scarlet | Scarlet: Vous trichez aux cartes. | Jillian: Je vous ai laissée commencer. | Scarlet: Certes. Mais avec élégance.
Nyx+Iris | Iris: Avez-vous pris votre dose de quatorze heures ? | Nyx: J'ai pris un biscuit. | Iris: … C'est un début. Et la dose ?
Nyx+Morgan | Nyx: On peut l'faire, l'truc avec les flammes ? | Morgan: Tu as l'extincteur ? | Nyx: J'ai un extincteur DÉCORÉ.
Nyx+Aurora | Aurora: Pourquoi écris-tu sur les murs ? | Nyx: Pour dire que j'suis passée. | Aurora: Est-ce que je peux être passée aussi ? | Nyx: Tiens. Prends l'bleu.
Morgan+Roxanne | Roxanne: PLUS FORT ! | Morgan: Je n'ai encore rien dit ! | Roxanne: J'm'échauffe !
Morgan+Freya | Morgan: Tu as froid ? | Freya: Jamais. | Morgan: Moi, j'ai toujours chaud. On devrait s'asseoir côte à côte. Pour l'équilibre.
Rebecca+Alice | Alice: Docteur, vous êtes en repos. | Rebecca: Je range juste les compresses. | Alice: Docteur. | Rebecca: Je pose les compresses.
Rebecca+Sasha | Rebecca: Fais-moi voir ce coude. | Sasha: Quel coude ? | Rebecca: Celui que tu caches. | Sasha: Ah, CE coude !
Sasha+Bianca | Sasha: On fait la course jusqu'à la cantine ? | Bianca: Affirmatif. À quelle altitude ? | Sasha: Au sol, Bianca !
Sasha+Freya | Sasha: Tu tiens combien de temps, dans l'eau froide ? | Freya: Jusqu'à ce que j'aie fini de penser. | Sasha: Ah. Moi, ce serait plutôt court.
Luna+Roxanne | Luna: Tu m'entends, de ce côté ? | Roxanne: Non. Mais tu chantes juste, ça s'voit.
Luna+Scarlet | Luna: Une rime pour « orage » ? | Scarlet: « Mariage ». Les deux abîment les chapeaux.
Luna+Hana | Hana: On coupe les pointes ? | Luna: Un centimètre. | Hana: Tu avais dit ça la dernière fois. | Luna: Et tu avais coupé UN CENTIMÈTRE. Je t'aime.
Scarlet+Carmen | Carmen: Je vous ramène quoi, de la côte ? | Scarlet: Un scandale et du citron. | Carmen: J'ai le citron !
Mei+Elena | Mei: Il a cligné. | Elena: Il a pas d'yeux. | Mei: Il a cligné quand même.
Mei+Aurora | Mei: Tu préfères être réparée ou écoutée ? | Aurora: Écoutée d'abord. | Mei: Moi aussi.
Freya+Carmen | Carmen: Je rentre mercredi ! | Freya: Tu l'as dit à la radio ? | Carmen: Je te le dis à TOI. | Freya: Reçu. Mercredi.
Carmen+Bianca | Bianca: Tu as vérifié la pression ? | Carmen: Toi, tu as vérifié la pression. | Bianca: … Deux fois. Bon voyage.
Iris+Aurora | Iris: Souhaitez-vous que j'éteigne ? | Aurora: Non. J'aime bien vous voir réfléchir. Ça fait de la lumière.
Yuki+Aurora | Aurora: Que regardons-nous ? | Yuki: La vapeur. | Aurora: Que fait-elle ? | Yuki: Elle s'en va. Et elle prend son temps.
Yuki+Ashley | Ashley: Je peux mettre une guirlande dans ton jardin ? | Yuki: Une. | Ashley: Une par arbre ? | Yuki: Une.
Roxanne+Raven | Roxanne: T'as une voix d'contrebasse, tu l'savais ? | Raven: Non. | Roxanne: Encore. Dis encore « non ».
Bianca+Mei | Bianca: Ton drone vole mieux que moi. | Mei: Il ne sait pas qu'il peut tomber. | Bianca: C'est ça, le secret, en fait.
`,
  place: `
Q01 1-5 | On dort où, ce soir ? | Le quai est froid, mais il est à nous. | On m'a donné une couverture et un numéro. | Écoutez. Rien ne gratte.
Q01 6-13 | Le convoi de quatorze heures a ramené du savon ! | Je sais où est ma couchette. C’est idiot, mais ça me rend heureux. | On a repeint le banc. Ne vous asseyez pas. Trop tard. | Ma sœur arrive jeudi. Jeudi !
Q01 14-20 | Avant, je venais ici prendre le train. Maintenant, j'y habite. | On demande un gardien de nuit. Il y a neuf volontaires. | Le panneau affiche « À l'heure ». Personne ne sait quoi, mais ça fait du bien. | J'ai laissé ma porte ouverte. Sans y penser.
Q13 1-7 | Chut. Il y en a qui dorment pour la première fois. | On a tiré les lits au sort. J'ai gagné le bruit du tuyau. | Tu ronfles. C'est rassurant.
Q13 8-20 | J'ai accroché une photo. Ça y est, je suis chez moi. | On échange deux oreillers contre une histoire. | Quelqu'un a cousu nos initiales sur les draps.
Q15 1-5 | De la soupe. Encore. Chaude, encore. | Il reste du pain ? Non, gardez-le. | On compte les assiettes. On est plus qu'hier. | Je n'avais pas mangé assis depuis des mois.
Q15 6-13 | Martha a trouvé du basilic. Du BASILIC. | On fait deux services, maintenant. | C'est ma place. Enfin, c'était ma place. Asseyez-vous. | Qui a mis du sucre dans le sel ?
Q15 14-20 | Trois services, et on râle sur la cuisson. On va bien. | Réservé pour un anniversaire, la grande table. | Je reprendrais bien de la tarte. On peut reprendre de la tarte ! | Le midi, il faut faire la queue. J'adore faire la queue.
Q17 1-8 | Ne parlons pas de dehors. Juste ce soir. | Ce fauteuil a un ressort. On s'y fait. | On a retrouvé un jeu de cartes. Il manque le roi. Tant mieux.
Q17 9-20 | C'est mon tour de choisir le disque. | On parlait de quoi, avant ? De rien. C'était bien, rien. | On se dispute pour la couleur des rideaux depuis une semaine. C'est merveilleux.
Q28 1-20 | Encore une partie. La dernière. La dernière des dernières. | Cette borne triche. J'en mettrais ma main au feu. | Mia dit que personne n'a battu son record. Mia a débranché la borne.
Q33 1-10 | Ça pousse. Regardez. Ça pousse vraiment. | Interdit de marcher sur les salades. | J'avais oublié l'odeur de la terre.
Q33 11-20 | On a récolté assez pour en donner. | Il y a des abeilles. Personne ne sait d'où elles viennent. | Je viens ici quand j'ai trop de bonnes nouvelles d'un coup.
Q30 1-20 | Je danse mal. C'est complet, on ne le voit pas. | Plus fort ! Non, moins fort ! Non, parfait ! | Quelqu'un a perdu une chaussure. Et n'est pas revenu la chercher.
Q35 1-20 | Chut, c'est le moment où il ne se passe rien. J'adore ce moment. | On connaît tous la fin. On pleure quand même. | Il reste du maïs soufflé ? Du vrai ?
Q11 1-20 | Vingt-quatre heures sans fièvre. On a applaudi. | Le docteur Rebecca m'a dit de rentrer dormir. J'ai répondu : vous d'abord. | On m'a posé des bandages à fleurs.
`
}, french);
