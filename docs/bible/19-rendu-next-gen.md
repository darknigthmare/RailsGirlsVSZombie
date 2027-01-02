# 19 — Rendu next-gen : lumière, ciel, météo, eau, effets

**L'ambition : un AAA moderne, ultra détaillé, qui tient la comparaison avec les sorties de sa génération.** Cette page dit ce que cela veut dire à l'écran, avec quoi on le fait, et comment on vérifie. L'essentiel tourne dans la version web 0.83 (tableau ci-dessous), au statut `prototype` ; le reste est au statut `specified`. Les chiffres sont des cibles, sauf ceux qui citent une source.

## Ce que « AAA » veut dire ici

1. **Aucune surface morte.** Tout réagit : le bitume se mouille, la tôle résonne, la vitre casse, la suie reste.
2. **Une seule lumière, vraie partout.** Un tir de Minigun éclaire la façade, la flaque, le visage de la pilote et la horde, dans la même image.
3. **Le monde a un temps.** Le ciel bouge, la pluie arrive de loin, l'eau monte. On *voit venir* la journée suivante.
4. **Le détail sert le regard.** Il se concentre sur la pilote, l'arme et la menace. Un décor magnifique qui cache un Spitter est un bug.
5. **La fluidité fait partie de la qualité.** 60 images/s en combat, pas de saccade. Une belle image à 40 est refusée.

## Ce qui tourne sur le web

| Besoin | Dans le navigateur, version 0.83 | Pas encore | Avec Unreal, plus tard |
|---|---|---|---|
| Lumière indirecte | Rebonds de lumière dans tout le décor, reflets d'ambiance, occlusion | Rebonds précis sur les petits objets | Lumen |
| Lumières | Tirs, néons, générateurs et explosions éclairent la scène ; ombres du soleil et des lampes proches | Des centaines de lampes à ombres | MegaLights |
| Ciel et nuages | Nuages en volume, ombres au sol, étoiles, lune, éclairs dans la masse, trou de Judgment, cycle du jour | Nuages fins en qualité basse | Volumetric Cloud |
| Brume | Nappes, rayons, volumes éclairés par les tirs | | Brouillard volumétrique |
| Eau | Mer, bassins, eau qui monte, flaques, vrais reflets, écume, ondes, sillages, caustiques ; flaques et bassins répondent aux balles, aux corps, aux pas, à l'électricité, au froid, au feu et au sang ; rigoles sous la pluie | Simulation complète de fluide | Water |
| Matières | Matières gravées par le code : usure, enduit tombé, coulures, relief des sols, humidité, neige, intérieurs derrière les vitres | Textures sculptées à la main | Nanite |
| Personnages | Peau, cheveux et tissus réalistes ou stylisés, visages animés, vêtements au vent | Modèles sculptés | Groom, Chaos Cloth |
| Effets | Tirs, éléments, 28 réactions, super-armes, gore réglable, destruction par étapes ; souffle visible dans la pluie, poussière de dix secondes, lampes qui éclatent, traces dans la neige, haleine, racines Genesis | Destruction libre | Niagara, Chaos |
| Image finale | HDR, reconstruction temporelle, flou réglable, étalonnage | | TSR |
| Fluidité | Quatre qualités, choisie au premier lancement puis adaptée, détail selon la distance, préparation en tâche de fond | Mesure sur de vraies cartes graphiques | |

## Lumière

- **Tout est dynamique.** Aucune lumière précalculée en combat : l'heure change, les murs tombent.
- **Le tir est une lampe.** Chaque arme a sa couleur, sa durée et sa portée lumineuses. M60 : ambre bref. Minigun : pulsation continue. Cryo : bleu froid qui s'attarde sur le givre.
- **Le générateur est un phare.** Menthe quand il va bien, ambre à 50 %, rouge haché sous 25 %. Quand il meurt, son coin de rue s'éteint vraiment. L'état du réseau se lit sans interface.
- **Exposition maîtrisée.** L'adaptation de l'œil reste dans une plage étroite en combat : jamais d'éblouissement qui cache une menace.
- **Contre-jour permanent.** Une source se trouve toujours derrière la horde. C'est elle qui découpe les silhouettes.

### Les techniques demandées

État du prototype web. « Toutes » veut dire Basse, Moyenne, Haute et Cinéma. La planche [avec et sans](images/techniques.jpg) montre les effets en Moyenne, même cadrage ; les lettres renvoient à ses vignettes. Les infectés bougent un peu d'une vignette à l'autre.

| Technique | Ce qui existe | Qualités | Preuve |
|---|---|---|---|
| Relief (normal maps) | Pentes cuites dans chaque matière, plus une ondulation de pose lisible à quinze mètres | Toutes | A |
| Occlusion ambiante | Creux cuits partout ; occlusion à l'écran à partir de la Moyenne | Toutes | B |
| Bruit procédural | Grain, usure, coulures et auréoles calculés, sans image externe | Toutes | C |
| Autres motifs (rugosité, creux, hauteur) | Cuits au chargement avec le relief ; l'eau de pluie suit les creux | Toutes | A et C |
| Ombres directionnelles douces | Basse : neuf points pesés. Ensuite : pénombre qui s'élargit avec la distance | Toutes | D |
| Diffusion sous la surface | Peau des infectés et des héroïnes (même morceau de calcul), feuillage | Toutes | E |
| Réflexion plane | Sol mouillé et eau, avec flou selon la rugosité | Toutes | F |
| Caustiques | Fond de l'eau, murs, piliers et plafonds proches | Toutes | G |
| Brume volumétrique | Basse : couches analytiques et cônes de lumière. Ensuite : volume éclairé | Toutes, volume dès la Moyenne | H |
| Liseré Fresnel | L'air éclairé derrière un objet revient sur son bord | Toutes | I |
| Courbe ACES | Au choix dans les réglages ; AgX par défaut (D130) | Toutes | J |
| Halo des surfaces émissives | Néons, yeux, cellules et traceurs d'abord (D131) | Toutes | K |
| Rayons (god rays) | Faisceaux propres au lieu : aube et crépuscule entre les immeubles (M001), rosace (M017), grille (M009), verrière (M003), fumées (M010), forêt et tunnel (M007). Coupés par la horde et le décor. Plus une passe d'écran autour de l'astre et la brume éclairée | Faisceaux dès la Moyenne ; Basse : passe d'écran et cônes de lampes | L, M, N |
| Diffusion dans l'air | Au-delà de trente mètres, l'air prend la couleur du ciel de l'heure et de la météo, bleu d'abord | Toutes, dehors | O |
| Albédo | Garde automatique : ni noir ni blanc impossibles, métaux à part. Plages de sept et vingt mètres, plus chaudes ou plus froides | Toutes | P |
| Cascades d'ombres | Trois ou quatre découpes alignées sur leurs points ; l'astre avance par pas d'un quart de degré pour que les bords ne fourmillent pas | Une découpe en Basse | D |
| Courbe filmique | AgX et ACES : noirs un peu ouverts ; ACES garde la teinte du rose et de l'ambre. Réglages, Image, « Rendu des couleurs » | Toutes | J |
| Instances GPU | Décor, équipages, herbes, débris et douilles réunis (chapitre 15). Restent seuls : l'héroïne, les infectés animés et les tronçons du train | Toutes | Mesure |
| Projections de particules | Eau, neige, sable, cendre, brique, terre, bois, verre, métal, sang : une gerbe par matière, un seul appel de dessin (D263) | Toutes, contact doux dès la Moyenne | [Planche](images/projections.jpg) |

Lisibilité constatée sur la planche : nette pour D à G et I à O ; modérée pour A, B et C ; faible pour H, sous la pluie, et pour P, visible surtout de jour et à l'échelle d'une place. L est volontairement douce, pour ne pas voiler la horde ; M porte la couleur des verres jusqu'au sol. Les rayons du lieu demandent la brume en volume : ils n'existent pas en Basse.

Réglages : `src/render/gi/quality.js` (`look`, `caustics`, `blobs`, `glow`, `tone`). Coût ajouté : aucune passe, un appel d'affichage pour les ombres de contact, quelques calculs par point. Aucun de ces effets ne clignote.

## Ciel et nuages volumétriques

Le ciel est un personnage : il annonce la suite.

- **Heure** : une partie va du crépuscule du jour 1 à l'aube du jour 10. Chaque journée avance d'un cran ; à l'intérieur d'une journée, le soleil ou la lune bouge réellement.
- **Nuages** : deux couches : un voile haut de cirrus et un champ en volume, dont le type glisse du stratus au cumulonimbus. Le plafond bas est un réglage de ce champ, pas une troisième couche. Sculptées par carte, poussées par le même vent que la fumée et les cheveux.
- **Ombres de nuages** sur la ville, rayons entre les immeubles, éclairs qui illuminent la masse *de l'intérieur*.
- **Judgment** perce le plafond : le rayon ouvre un trou circulaire, l'onde de choc repousse les nuages, et le ciel reste troué pendant le combat de boss.
- **Signature Genesis** : une lueur violette sous les nuages, plus large à chaque acte. Seule couleur interdite ailleurs.
- **Nuit** : étoiles, lune à la bonne phase, halo de la ville. Le réseau éteint révèle la Voie lactée. C'est beau, et c'est une défaite.

## Météo

Une météo est **un état de jeu complet** : ciel, lumière, matières, son, vent et règles. Elle est affichée à la boutique la veille. À apparence égale, effet égal : jamais de pluie « pour faire joli » à côté d'une pluie qui compte.

| ID | État | À l'image | Effet en jeu | GEN09, charge/jour |
|---|---|---|---|---:|
| MET01 | Ciel clair | Ombres nettes, poussière dans les rayons | Aucun. Active Solar Reserve | 3 |
| MET02 | Couvert | Plafond bas, lumière douce | Aucun | 1,5 |
| MET03 | Crachin | Bitume luisant, halos autour des néons | Aucun | 1 |
| MET04 | Pluie | Rideaux, ruissellement, flaques qui grandissent | Électricité +25 %, feu −25 % | 1 |
| MET05 | Orage | Pluie, rafales, éclairs dans les nuages | Pluie, plus un impact de foudre annoncé 2 s avant, dégâts à tous | 0,5 |
| MET06 | Brouillard | Nappes volumétriques trouées par les tirs | Visibilité à 20 m, silhouettes en contre-jour | 0,5 |
| MET07 | Neige | Accumulation, traces, souffle visible | Froid +15 %, refroidissement des armes +10 % | 1 |
| MET08 | Blizzard | Blanc latéral, givre sur l'écran | Neige, plus visibilité à 25 m et rail à dégeler | 0,5 |
| MET09 | Tempête de sable | Mur ocre visible une minute avant | Visibilité à 25 m, armes +10 % de chaleur | 0,5 |
| MET10 | Cendres et braises | Flocons gris, ciel orange | Feu +15 %, refroidissement −10 % | 0,5 |

- **Transitions** : 20 à 40 s, jamais instantanées ; une minute pour la tempête de sable (MET09), dont le mur doit se voir venir de loin. On voit le front arriver, le son le précède.
- **Mémoire** : l'eau, la neige et la cendre s'accumulent puis s'en vont. Les flaques du jour 5 sont encore là au jour 6.
- **Un seul chef d'orchestre** : un seul réglage de météo pilote ciel, vent, humidité, particules, son et règles depuis une fiche de données. Aucun effet ne lit la météo ailleurs.
- **Un état à la fois.** EVH01 et EVH05 *imposent* MET06 et MET04 ; leurs effets ne s'additionnent pas.
- **Équilibrage** : ces effets sont dans les règles et testés. Le Classic Siege de référence sur M001 n'a qu'un ciel sans effet, hors événements prévus ([D42](17-decisions.md)).

### Météo par carte

| Carte | États possibles | Le plan que tout le monde capture |
|---|---|---|
| M001 | MET01, 02, 03 ; 04 et 06 par événement | Le néon rose dans une flaque, coupé par une ombre |
| M002 | MET03, 04, 05, derrière les vitres | Un éclair révèle le couloir plein |
| M003 | MET01, 04, par la verrière | La verrière cède et la pluie entre |
| M004 | MET02, 04, 06 | Gyrophares bleus et rouges dans la brume |
| M005 | MET04, 05 | Les projecteurs découpent la pluie |
| M006 | MET02, 06, 07 | Un avion émerge du brouillard |
| M007 | MET07 en forêt, MET01 sur le viaduc, MET04 en ville ; le ciel change à la sortie du tunnel (D208) | Sortie de tunnel en pleine neige |
| M008 | Aucune ; vapeur et poussière | Une fusée rouge descend dans le noir |
| M009 | MET04 en surface, qui fait monter l'eau | Les tirs se reflètent sur la voûte |
| M010 | MET10 | La torchère éclaire toute la horde |
| M011 | MET02, 10 | La piscine Tcherenkov sous les passerelles |
| M012 | Aucune ; gaz et condensation | Une cuve violette respire |
| M013 | MET02, 04, 07 | Les batteries lourdes tirent dans les nuages |
| M014 | MET04, 05, 06 | Leviathan soulève le port |
| M015 | MET03, 06 | Les lampions s'éteignent un à un |
| M016 | MET01, 04, 06 | Les lucioles violettes dessinent une forme |
| M017 | MET01, 06 | La lune derrière le mausolée |
| M018 | MET07, 08 | L'aurore, puis le mur blanc |
| M019 | MET01, 09 | La tempête avale l'horizon |
| M020 | Tous, un par secteur | Le ciel entier devient violet, puis blanc |

## Eau ultra-réaliste

| Surface | Où | Exigences |
|---|---|---|
| Mer et port | M014 | Houle selon le vent, écume, embruns sur les quais, sillage de Leviathan, coques qui tanguent |
| Eau qui monte | M009 | Niveau dynamique, courant, débris flottants, traces sur les murs quand elle redescend |
| Rivière et marais | M016 | Courant, berges mouillées, brume au ras de l'eau |
| Glace et eau noire | M018 | Épaisseur visible, fissures, plongeon des infectés |
| Piscine et sources | Elysium | Caustiques, vapeur, vaguelettes autour des corps |
| Flaques et ruissellement | Toutes les cartes sous la pluie | Impacts de gouttes, reflets, ondes sous les pas, rigoles vers les caniveaux |

**Interactions obligatoires** : une balle fait une gerbe, un corps qui tombe fait une vague, l'électricité court à la surface, la Cryo la gèle en plaques, le feu produit de la vapeur, le sang s'y dilue. Ce dernier suit le réglage de gore.

**Matières mouillées** : la peau perle, le cuir brille, le coton s'assombrit et s'alourdit, les cheveux collent. Une tenue mouillée ne devient jamais transparente.

## Effets visuels

Chaque effet a trois temps : **annonce, impact, trace**. Un effet sans trace est inachevé.

| Famille | Ce qu'on doit voir |
|---|---|
| Tir | Flamme propre à l'arme, gaz, douilles physiques qui tintent, chaleur qui déforme l'air, canon rouge à 80 de chaleur |
| Impacts | Une réponse par matière : béton, métal, verre, bois, chair, eau, neige, os, armure |
| Chair | Plaies localisées, membres, éclaboussures orientées, corps qui s'accumulent. Quatre réglages de gore |
| Feu | Propagation, fumée éclairée de l'intérieur, braises emportées par le vent, surfaces calcinées |
| Cryo | Givre qui grimpe, brume lourde, statue qui éclate selon le point d'impact |
| Électricité | Arcs qui cherchent le métal et l'eau, lampes du décor qui sautent |
| Toxique | Nappes volumétriques qui épousent le sol, métal qui cloque |
| Explosion | Éclair, onde visible dans la pluie et la fumée, débris, poussière qui retombe pendant 10 s |
| Destruction | Façades, vitres, voitures, mobilier : trois états, transitions physiques |
| Judgment | Une seconde de silence, trou dans les nuages, colonne de lumière, sol vitrifié, cendres |
| Genesis | Racines violettes sous la peau et sous le bitume, qui pulsent au rythme de la musique. Sous le bitume : à chaque mutation, et en permanence à partir du jour 7 |

### Projections

Tout ce qui gicle passe par une seule nappe de grains, suivie par la carte graphique (`src/render/fx/spray.js`). L'eau des cartes utilise la même. Rien n'est une règle : ni dégât, ni score.

| Source | Ce qui part |
|---|---|
| Balle, projectile | La matière touchée, chacune avec sa silhouette : cône de poussière et colonne qui retombe (béton, terre, brique, avec leurs éclats), copeaux longs (bois), éclats à facettes (verre, glace), étincelles étirées qui rebondissent (métal), flocons légers (cendre), gouttes et nappe (eau), panache et flocons (neige), grains (sable). Ce qui couvre le sol part avec |
| Mur, objet, façade | Même réponse, dans la normale du mur ou vers la tireuse pour un objet, avec un son par matière. Un mur plein dit lui-même sa matière (`mat`, `src/sim/maps/murs.js`) ; une balle qui n'a rien touché cherche la façade dessinée (`src/render/fx/facades.js`) |
| Trace de balle | Ce qui reste sur le mur ou l'objet, posé selon la normale : trou entouré d'un éclat clair (béton), rouge à vif (brique), étoile de fissures (verre), bosse à rebord et rayure (métal), fente à lèvres claires (bois) |
| Judgment | Cendre qui descend autour du point brûlé pendant le rayon, puis quatre secondes de plus |
| Pas | Gouttes dans une flaque, neige, sable, cendre ou fine poussière ; cinq pas au plus par dixième de seconde |
| Chair | Fines gouttelettes dans l'axe du tir, nappe déchirée, puis traînée au sol couchée dans le même sens. Violence réduite : poussière claire seulement, aucune trace. Aucun effet sur les tenues |
| Mutation | Gerbe sombre en couronne, soumise au même réglage |
| Vent et eau | Crêtes arrachées et flocons d'écume (M014), poudrerie (M018 et toute carte enneigée ventée), vapeur (M010, M011), braises poussées par le vent (M010 et zones de feu), pluie qui gicle sur les auvents et les toits |

- **Dans l'image** : fondu au contact du décor, lumière du soleil, des tirs et des lampes, brume de la météo, étirement selon la vitesse, dérive au vent. Une goutte se pose au sol à l'instant calculé et s'y écrase ; un éclat ou une étincelle rebondit une fois. Contour, taille, rotation et teinte changent d'un grain à l'autre.
- **Plafond** : 420, 1 400 et 2 600 grains vivants en Basse, Moyenne et Haute. Plein, le décor renonce ; un impact passe toujours.
- **Traces de balles** (`src/render/fx/holes.js`, D275) : 64, 160 ou 320 gardées en Basse, Moyenne ou Haute, en un seul appel ; les plus anciennes s'effacent en fondu. Dès la Moyenne, chaque trace est projetée sur la surface réellement dessinée : elle suit le relief, ne flotte pas, et part avec un objet détruit. Rien sur les corps, les héroïnes ni leurs tenues. [Planche](images/traces.jpg) : au cadrage du jeu, puis de près.
- **Visée** : autour du viseur, ce qui flotte près de l'objectif s'efface à 88 %. Un tir soutenu au même endroit perd en densité au lieu d'empiler sa poussière.
- **Mouvement réduit** : moitié moins de grains, étirement presque nul, plus d'embruns arrachés aux crêtes. « Effets météo réduits » coupe les deux tiers des projections continues.
- **Coût** : un appel de dessin et au plus 2 800 triangles en Moyenne. Combat chargé (40 infectés et un boss, M001) : 243 appels et 1,03 M de triangles en moyenne, 283 appels et 1,15 M au pic, plus un appel quand des traces de balles existent. Les cascades d'ombre lointaines suivent l'astre chacune à son tour : refaites ensemble, elles montaient le pic à 1,32 M ; douilles et gravats ne portent ombre qu'en Haute et n'entrent plus dans les reflets. Environ 0,1 à 0,2 ms de calcul par image, sans carte graphique mesurée.
- **Première image** : le même budget vaut dès le lever du rideau, boutique comprise ([D290](17-decisions.md)). L'héroïne, la plateforme et les armes arrivent avec leurs niveaux de détail ; dans les ombres et les reflets, elles passent par des doublures légères. Contrôle : `node tools/qa/premiere.mjs --q 1 --scale grand,normal --maps M0xx --strict`.
- **Lisibilité constatée** sur la [planche](images/projections.jpg), au cadrage du jeu, trois balles par essai : béton, brique, bois, verre, métal, sable et neige se reconnaissent à leur silhouette ; la terre et la cendre restent plus douces, sur un sol de leur couleur ; les pas dans la neige restent discrets.
- **Limite** : en Basse, pas de profondeur lisible, donc pas de contact doux, et la lumière des lampes fixes n'est pas captée. Les façades sont des formes simples (boîtes, piliers, enceintes, tunnel), comparées au décor par `node tools/qa/facades.mjs` : arbres (M016), mobilier et décor mobile laissent passer la balle sans réponse ; en Basse, les objets ne gardent pas de trace, faute de surface lisible où la poser ; le Grand Siège garde la seule réponse de son sol et de ses murs de règle.

La priorité d'affichage et les limites de flash de la [page 12](12-direction-artistique-audio.md#effets) s'appliquent à tous.

## Personnages

- **Pilotes** : visage, peau, yeux et cheveux de cinématique, rendus en style anime premium. Trois tons nets, mais nourris par la vraie lumière de la scène : elles appartiennent au monde, elles ne sont pas collées dessus.
- **Cheveux** : mèches individuelles en gros plan, cartes en jeu, même vent que le ciel.
- **Tissus** : simulation sur jupes, manteaux, rubans et sangles ; les douze matières de la [page 10](10-costumes-glamour.md) ont chacune leur réponse à la lumière, à la pluie et à la poussière.
- **Visages** : 24 expressions, 15 visèmes, micro-mouvements, regard qui suit la menace.
- **Infectés** : vêtements en couches, peau translucide, plaies en relief, variantes de corps, de visage et de tenue. Jamais deux jumeaux dans le même plan proche.
- **Foule lointaine** : au-delà de la zone de jeu, jusqu'à 2 000 silhouettes animées sur GPU. Sur le web, elle grossit avec la qualité ; Dead Downtown (M001) atteint 2 000 au niveau le plus haut, et les cartes en intérieur ou à foule modelée en gardent moins. C'est du décor, hors de portée, et elles ne remplacent jamais un infecté actif.

## Son next-gen

Son spatial 3D, réverbération calculée selon la géométrie, occlusion par les murs, pluie qui change de timbre selon la surface touchée, tonnerre retardé par la distance. Règle inchangée : l'alerte perce tout.

Dans la version web, au statut `prototype` et sans aucune écoute humaine :

- **Distance** : plus loin veut dire plus faible, plus sourd, et davantage entendu par la salle.
- **Hauteur** : un volant s'éclaircit au-dessus de la pilote, la plaine du Grand Siège perd ses aigus en contrebas.
- **Obstacle** : un mur retient le son selon sa hauteur ; du haut d'un rempart, le bord cache ce qui est collé au pied.
- **Casque** : une tête modélisée rend le haut, le bas et l'arrière, pour douze voix au plus. Sur haut-parleurs, panoramique ([D196](17-decisions.md)).
- **Réverbération** : calculée sur la forme du lieu (dehors, cour, hall, tunnel), ses matières et ses ouvertures. L'écho glisse quand le rail change d'espace ([D197](17-decisions.md)).
- Pluie et impacts selon la surface, tonnerre retardé puis étouffé, front du lendemain audible quarante secondes avant la nuit.

## Budgets de la version Unreal

Le web a son propre objectif : 60 images/s à 1080p sur un PC de jeu moyen, à mesurer.

Epic donne pour Lumen 4 ms à 60 images/s et 8 ms à 30, à 1080p interne, sur console de génération actuelle. Le reste est notre répartition de départ, à remplacer par des mesures.

| Poste, console en mode 60 images/s | GPU (ms) |
|---|---:|
| Géométrie | 2,5 |
| Ombres | 1,8 |
| Lumières directes | 1,3 |
| Lumen | 4,0 |
| Ciel, nuages, brume | 1,0 |
| Eau et surfaces mouillées | 0,5 |
| Personnages et cheveux | 0,9 |
| Effets et transparences | 1,2 |
| Image finale et mise à l'échelle | 1,5 |
| Interface | 0,3 |
| **Total** | **15,0** |

Une image à 60/s dure 16,6 ms : il reste 1,6 ms de marge.

| Niveau | Machine | Cible | Ce qui change |
|---|---|---|---|
| Cinéma | PC haut de gamme | 4K reconstruit, 60 et plus | Ray tracing matériel, nuages et eau au maximum |
| Qualité | PS5, Xbox Series X | 30, au choix du joueur | Lumen niveau Epic, plus de foule |
| Performance | PS5, Xbox Series X, PC milieu de gamme | 60, par défaut | Lumen niveau High |
| Compact | Xbox Series S, Switch 2, PC portable de jeu | 60 visés, 30 au minimum | Lumen niveau Medium, foule et volumes réduits |

Quand le budget déborde, on réduit dans cet ordre : foule lointaine, nuages, eau, densité d'effets, ombres. Jamais les infectés, les signaux d'attaque ni la simulation.

## Confort

« Effets météo réduits » allège pluie, neige et brume à l'écran sans changer la règle de jeu, et un contour d'ennemi reste disponible par tous les temps. Éclairs soumis à « flashs réduits ». Gouttes et givre sur l'écran désactivables à part ([D202](17-decisions.md)). Aucun de ces réglages ne baisse les récompenses.

## La preuve : une rue, une minute

Avant de produire vingt cartes, on prouve la qualité sur **un seul plan jouable** : 60 secondes de Dead Downtown, Ashley, la M60, trente infectés, un crachin qui se lève, un générateur qui meurt.

C'est accepté quand :

1. dix personnes à qui l'on montre la séquence sans explication la situent parmi des jeux de grand studio ;
2. le 95ᵉ centile du temps d'image reste sous 16,6 ms sur un PC de jeu moyen ;
3. huit personnes sur dix repèrent le Spitter en moins d'une seconde, sous MET01, MET03 et MET06 ;
4. chaque asset a sa source et sa licence ; aucun placeholder à l'image ;
5. la scène reste lisible et belle en qualité légère.

Ce plan fixe la barre. **Tout ce qui sort ensuite doit être à son niveau, sinon ça ne sort pas.**

## Sources

- Epic, [Lumen, détails techniques](https://dev.epicgames.com/documentation/unreal-engine/lumen-technical-details-in-unreal-engine) et [performances](https://dev.epicgames.com/documentation/unreal-engine/lumen-performance-guide-for-unreal-engine) : plateformes, budgets, limites sur les maillages animés.
- Epic, [Volumetric Cloud](https://dev.epicgames.com/documentation/unreal-engine/volumetric-cloud-component-in-unreal-engine) : fonctionnement, plateformes, absence des reflets en ray tracing.
- Epic, [Water](https://dev.epicgames.com/documentation/unreal-engine/water-system-in-unreal-engine). La page n'indique pas de statut de maturité : à vérifier dans l'éditeur.
- Epic, [notes de version 5.9](https://dev.epicgames.com/documentation/unreal-engine/unreal-engine-5-9-release-notes) : web expérimental, sans Nanite, Virtual Shadow Maps ni ray tracing matériel. Lues en partie seulement.
