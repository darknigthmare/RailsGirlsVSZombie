# 10 — Costumes et glamour

Cette page applique la [règle glamour et violence](01-vision.md#glamour-et-violence--la-règle). Toutes les tenues sont portées par des adultes, jamais explicites, jamais liées aux dégâts.

## Intention

Une tenue doit répondre à une question : *qui est-elle aujourd'hui ?* Raven en robe de gala n'est pas une Raven plus dévêtue, c'est une Raven qui a accepté une invitation. Un bon costume se reconnaît à la silhouette, garde un détail du personnage et raconte d'où il vient.

## Les quatre niveaux de tenue

| Niveau | Rendu | Exemple sur Ashley |
|---|---|---|
| Tactical | Couvert, équipé | Pink Recruit, gilet fermé |
| Glamour | Ajusté, élégant | Pin-up Bunny, collants, veste |
| Ecchi | Suggestif | Maillot Summer Pink |
| Ecchi accentué | Suggestif, physique secondaire plus ample | Même tenue, mouvements appuyés |

Le niveau choisit une **variante** de la même tenue. Au niveau Tactical, chaque costume du jeu possède une version couverte : personne n'est privé d'une collection par son réglage. La physique secondaire se règle à part (désactivée, réduite, normale) et suit l'option « mouvements réduits ».

### Contenu adulte

L'option « Contenu adulte » ([D65](17-decisions.md)) est coupée au départ. L'activer passe par une page qui dit ce que cela change et demande de confirmer ses 18 ans ; la couper se fait d'un geste, avec effet immédiat.

| | Coupé (par défaut) | Actif |
|---|---|---|
| Niveaux proposés | Tactical, Glamour | Les quatre |
| Bikini Squad, Monokini, Glamour Lingerie, Bunny Squadron, Nightwear | Version couverte, signalée sur la fiche | Selon le niveau choisi |
| 35 tenues d'autres collections, coupées comme un body, un maillot ou un bandeau (liste ci-dessous) | Version couverte, signalée sur la fiche | Selon le niveau choisi |
| Le reste des quatorze autres collections | Tactical ou Glamour | Selon le niveau choisi |
| Romances | Jusqu'à la complicité | Complètes, tendres, consenties, fondu au noir |

Une tenue couverte s'obtient, s'essaie et se porte comme les autres. L'option ne change ni les règles, ni le score, ni le gore, et n'autorise ni nudité, ni acte sexuel, ni transparence.

Dans le code, tout affichage d'une tenue passe par `levelFor(options, costumeId)` de `src/ui/look.js` ; `mature(costumeId)` dit si une tenue fait partie des cinq collections ou de la liste `MATURE_ONLY`. Aucun écran ne lit `options.level` pour habiller quelqu'un.

**Les 35 tenues de la liste.** Au niveau Glamour, soit rien ne couvre les jambes en dehors d'un body ou d'une culotte, soit le torse ne porte qu'un soutien-gorge ou un haut qui s'arrête sous la poitrine. Bas, collants et accessoires ne comptent pas ; une veste, une chemise ou un corset couvre le torse. `tests/ui-adulte.test.mjs` relit les 300 recettes et refuse un oubli comme une entrée en trop.

- Military Pin-up : C021, C024, C025, C029, C030, C031, C033, C038, C042, C044
- Special Forces : C056
- Wasteland Survivor : C062, C063, C066, C067, C075, C078
- Cyber Dolls : C082, C083, C086, C091, C093, C095, C098
- Gothic Nightmare et Punk Apocalypse : C108, C117
- Combat Maid et Bodysuit : C211, C212, C229
- Fitness Girls : C257, C259, C260, C262, C265
- Seasonal : C300

## 300 costumes, 19 collections

| Collection | IDs | Nb | Couleur et matière | Source principale |
|---|---|---:|---|---|
| Military Classic | C001–020 | 20 | Kaki, toile, laiton | Campagne |
| Military Pin-up | C021–045 | 25 | Années 40, satin, rivets | Boutique Rose |
| Special Forces | C046–060 | 15 | Noir mat, kevlar | Maîtrise |
| Wasteland Survivor | C061–080 | 20 | Cuir, denim, rouille | Récupération |
| Cyber Dolls | C081–100 | 20 | Vinyle, néon, chrome | Acte III |
| Gothic Nightmare | C101–115 | 15 | Dentelle, velours, noir | Boss |
| Punk Apocalypse | C116–130 | 15 | Tartan, chaînes, résille | Nyx, Morgan, Roxanne |
| Bikini Squad | C131–150 | 20 | Maillots, paréos | Piscine d'Elysium |
| Monokini | C151–160 | 10 | Une pièce, découpes | Festivals |
| Glamour Lingerie | C161–185 | 25 | Satin, soie, dentelle opaque | Boutique, butin de combat |
| Bunny Squadron | C186–200 | 15 | Velours, oreilles, nœuds | Défis d'arcade |
| Combat Maid | C201–215 | 15 | Tablier, métal, dentelle | Maid café |
| Medical Glamour | C216–225 | 10 | Blanc, turquoise | Missions médicales |
| Bodysuit | C226–245 | 20 | Néoprène, latex | Boss |
| Evening Elegance | C246–255 | 10 | Robes, bijoux | Galas |
| Fitness Girls | C256–265 | 10 | Maille, couleurs vives | Mini-jeux |
| Nightwear | C266–275 | 10 | Coton, peignoirs | Affinité A3, butin de combat |
| Powered Armor | C276–285 | 10 | Composite, lumière | Plateformes lourdes |
| Seasonal | C286–300 | 15 | Variable | Festivals, rejouables toute l'année |

Les 300 noms figurent en [annexe](18-annexe-catalogues.md). **Aucune collection n'est réservée au QG** : Glamour Lingerie et Nightwear se portent au combat comme les autres.

## Collection Legends : vingt tenues hors registre

Une tenue spéciale par héroïne, C301 à C320, **en plus** des 300 du registre ([D145](17-decisions.md)). Elle change la silhouette par l'armure, la cape, la coiffe et la lumière.

- **Apparence seule** : aucun bonus de combat, de crédits ou de score.
- **Gagnée en jouant**, jamais contre de l'argent réel, jamais tirée d'un coffre au hasard.
- **Réservée à son héroïne**, avec une seule version, couverte de la tête aux pieds : elle est identique quel que soit le niveau de tenue, et n'a donc pas de version glamour ([D146](17-decisions.md)).
- **Matière animée sobre** : veines, étoiles, courant, braise ou nacre changent sur plusieurs secondes, sans clignotement ([D147](17-decisions.md)).
- **Armure de plaques** : le plastron est une seule pièce à arête centrale, jamais moulée sur la poitrine, avec placard riveté, filets roulés, gravure et cuir dessous. Gantelets et jambières sont articulés de la même façon ([D146](17-decisions.md)).
- **Repliée au poste de tir** : dans la tourelle, cape raccourcie, ailes et disques rabattus, gardes de hanche resserrées sans découvrir la tenue ([D178](17-decisions.md)), lumières au moins divisées par deux ; tout se déploie de nouveau au salon et aux victoires ([D147](17-decisions.md)).
- **Rien ne flotte** : l'aile part du dos par un bras et des plumes de couverture, la gravure s'efface avec l'éloignement au lieu de tacher ([D178](17-decisions.md)).
- Les six couleurs restent modifiables. L'usure et la pluie s'y voient comme ailleurs.

| ID | Héroïne | Nom | Ce qu'on voit |
|---|---|---|---|
| C301 | Ashley | Dawn Ace | Armure d'as émaillée rose sur combinaison kaki, cuir brun, acier gravé et voilure de chrome repliée dans le dos. |
| C302 | Raven | Last Rampart | Acier noir en écailles, cape déchirée où couve une braise, couronne de lames. |
| C303 | Akira | Ghost Signal | Réseau de lumière cyan qui court sur une coque sombre, anneau brisé derrière les épaules. |
| C304 | Victoria | North Star Admiral | Grand manteau d'amirale bleu nuit, carte du ciel sous la cape, étoile d'or dans le dos. |
| C305 | Elena | Grand Forge | Plaques de laiton rivetées, tablier de cuir incandescent, grand rouage au dos. |
| C306 | Jillian | Crimson Silence | Long manteau noir fermé, col de lames, un seul fil rouge qui respire. |
| C307 | Nyx | Toxic Regent | Armure d'insecte violette, éclats d'acide aux épaules, crête de verre. |
| C308 | Morgan | Caldera | Roche sombre fendue de lave, cape de braises, coiffe en flammes de cuivre. |
| C309 | Rebecca | White Vigil | Voile blanc et turquoise, deux grandes ailes de plumes, lumière douce au plastron. |
| C310 | Sasha | Golden Bolt | Armure de sprinteuse or patiné sur bleu nuit, sangles de cuir, ailerons d'éclairs et courant sur la combinaison. |
| C311 | Luna | Starlight Finale | Robe de scène aux reflets de nacre, anneau de rampe et longue traîne étoilée. |
| C312 | Scarlet | Scarlet Thorn | Robe d'escrimeuse bordeaux, tricorne noir, col de pétales, ronces d'or sur corselet noir. |
| C313 | Mei | Clockwork Garden | Atelier en fleur : cuirasse de laiton gravé, émail jade, cuir brun, fleur rose et ailes de libellule en verre peint. |
| C314 | Freya | Rimebound | Glace taillée sur acier clair, bois de givre et lourde cape de fourrure. |
| C315 | Carmen | Sirocco | Voiles sable et terre cuite, soleil de bronze, turquoise au front. |
| C316 | Iris | Astrolabe | Manteau d'archiviste blanc et vert, col de pages, sphères célestes en rotation figée. |
| C317 | Bianca | Comet Run | Blanc de course et rouge aviation, longs ailerons, sillage lumineux sur les flancs. |
| C318 | Yuki | Ink Moon | Soie indigo, croissant de lune, étole flottante semée d'étoiles. |
| C319 | Roxanne | Chrome Thunder | Mur d'enceintes dans le dos, cuir noir et chrome, veines rouges au rythme lent. |
| C320 | Aurora | Plasma Heart | Coque de nacre ouverte sur un cœur de plasma, halo segmenté, étincelles en orbite. |

## Trouver des tenues en combat

Une horde a traversé des boutiques, des théâtres et des valises. On y retrouve des **coffres de garde-robe**.

| Source | Chance |
|---|---|
| Élite | 4 % |
| Mini-boss | 15 % |
| Boss, première victoire par pilote | Assurée |
| Caisse cachée ou ravitaillement tenu | 10 % |

- Le coffre est visible sur le champ de bataille et se ramasse d'un tir. Il s'ouvre au bilan, jamais au milieu de l'action.
- Toutes les collections peuvent en sortir, lingerie comprise. Une tenue déjà possédée est exclue du tirage ; quand il ne reste rien, le coffre donne des coupons glamour.
- Aucun bonus de combat, aucun achat en argent réel, et chaque tenue garde un autre moyen d'obtention.
- Au niveau Tactical, la version couverte s'affiche. Le contenu du coffre reste acquis.

Chances non testées, à régler en jeu.

## Gagner les tenues Legends

Une tenue Legends récompense un exploit avec son héroïne : la porter au niveau 20 et battre, avec elle, le boss qui lui répond ([D143](17-decisions.md)). Jamais en boutique, jamais dans un coffre, jamais portée par une autre.

| Tenue | Nom | Héroïne | Boss |
|---|---|---|---|
| C301 | Dawn Ace | Ashley | B001 Executioner |
| C302 | Last Rampart | Raven | B002 Warden |
| C303 | Ghost Signal | Akira | B028 Colossus |
| C304 | North Star Admiral | Victoria | B004 General |
| C305 | Grand Forge | Elena | B021 Iron Corpse |
| C306 | Crimson Silence | Jillian | B022 Lazarus |
| C307 | Toxic Regent | Nyx | B014 Crocodile Alpha |
| C308 | Caldera | Morgan | B007 Hydra |
| C309 | White Vigil | Rebecca | B005 Patient Zero |
| C310 | Golden Bolt | Sasha | B020 Worm |
| C311 | Starlight Finale | Luna | B018 Hive Heart |
| C312 | Scarlet Thorn | Scarlet | B016 Mother |
| C313 | Clockwork Garden | Mei | B024 War Machine |
| C314 | Rimebound | Freya | B012 Plague Bear |
| C315 | Sirocco | Carmen | B011 Cerberus |
| C316 | Astrolabe | Iris | B009 Regenerator Prime |
| C317 | Comet Run | Bianca | B013 Raven King |
| C318 | Ink Moon | Yuki | B003 Butcher |
| C319 | Chrome Thunder | Roxanne | B010 Flesh Titan |
| C320 | Plasma Heart | Aurora | B030 Omega |

## Signatures de la slice

Quatre costumes, deux par pilote.

| ID | Pilote | Nom | Description |
|---|---|---|---|
| C001 | Ashley | Pink Recruit | Blouson court rose et kaki, pantalon cargo, genouillères chromées |
| C186 | Ashley | Pin-up Bunny | Body rose à queue-de-pie, collants, oreilles pliables sous le casque |
| C002 | Raven | Dark Soldier | Manteau blindé, col haut, bottes à boucles |
| C101 | Raven | Gothic Lace | Corset noir sur chemise, jupe longue fendue, gants de dentelle |

Chaque héroïne a cinq signatures : standard, glamour, tactique, détente, prestige. Soit 100 des 300 costumes, à ne pas compter deux fois.

| ID | Standard | Glamour | Tactique | Détente | Prestige |
|---|---|---|---|---|---|
| H001 | Pink Recruit | Pin-up Bunny | Urban Assault | Summer Pink | Apocalypse Queen |
| H002 | Dark Soldier | Gothic Lace | Iron Raven | Midnight | Black Empress |
| H003 | Tech Operator | Neon Vinyl | Cyber Armor | Digital Casual | Neon Goddess |
| H004 | Officer | Royal Bunny | Commander Armor | Evening Dress | Iron Empress |
| H005 | Mechanic | Workshop Maid | Engineer Armor | Denim Casual | Mechanical Angel |
| H006 | Ghost Agent | Spy Glamour | Stealth Suit | Cocktail | Black Widow |
| H007 | Street Punk | Toxic Latex | Hazard Armor | Punk Casual | Toxic Queen |
| H008 | Rock Soldier | Hellfire Leather | Flame Armor | Rock Star | Inferno Queen |
| H009 | Medic | Glamour Nurse | Rescue Armor | Soft Casual | Medical Angel |
| H010 | Athlete | Fitness Glamour | Shock Armor | Sportswear | Thunder Goddess |
| H011 | Idol | Pop Bunny | Sonic Armor | Stage Casual | Superstar |
| H012 | Gothic Lady | Vampire Lace | Crimson Armor | Evening Gothic | Blood Empress |
| H013 | Rail Engineer | Tech Maid | Drone Armor | Workshop Casual | Cyber Empress |
| H014 | Valkyrie | Arctic Pin-up | Frost Armor | Winter Casual | Ice Goddess |
| H015 | Explorer | Desert Pin-up | Ranger | Beachwear | Desert Queen |
| H016 | Scientist | Lab Glamour | Bio Suit | Elegant Casual | Project Venus |
| H017 | Pilot | Race Queen | Flight Suit | Aviator Casual | Sky Empress |
| H018 | Kunoichi | Silk Kimono | Shadow Armor | Yukata | Shadow Blossom |
| H019 | Metal Girl | Rock Corset | Sonic Suit | Concert Outfit | Metal Queen |
| H020 | Android | Chrome Doll | Synthetic Armor | Digital Lounge | Omega Angel |

Sept noms de la V0.8 absents du registre C001–C300 et deux doublons sont ici remplacés par un costume proche du registre : voir [D19](17-decisions.md).

## Comment une tenue est construite

**24 emplacements** : tête, cheveux, lunettes, masque, oreilles, collier, sous-couche haute, haut, veste, torse, épaule gauche, épaule droite, bras gauche, bras droit, gants, ceinture, sous-couche basse, bas, jupe, cuisses, jambes, chaussures, dos, décoration.

**Sept couches** : L0 corps, L1 sous-couches, L2 vêtements, L3 vestes, L4 armures, L5 accessoires, L6 effets.

**Douze matières** : coton, denim, cuir, latex synthétique, vinyle, satin, dentelle, maille, textile tactique, composite, métal, fibre holographique.

**Six couleurs** modifiables : primaire, secondaire, bordures, métal, motifs, émission.

L1 est toujours présente et opaque. Aucune combinaison de pièces ne peut la retirer.

### Ce que le jeu sait faire

Les 300 tenues sont des recettes écrites : une ligne par tenue, ses six couleurs, puis ses pièces (`src/data/costumes.js`). Une couturière en code coupe chaque pièce sur le corps, sans modèle importé (`src/render/pilots`). Les six couleurs changent pour toutes. Quatorze matières existent : les douze ci-dessus, plus le velours et la fourrure. Chaque pièce porte la liste des niveaux où elle se voit ; la version Tactical ajoute une combinaison de dessous partout où l'étoffe manque.

Chaque genre de pièce a sa place parmi les 24 emplacements ([D179](17-decisions.md)) :

| Couche | Emplacements | Pièces |
|---|---|---|
| L1 | sous-couche haute, sous-couche basse | soutien-gorge, culotte, porte-jarretelles, combinaison de dessous (les deux). Le jeu complète toujours ce qui manque |
| L2 | haut, bas, jupe | haut, chemise, corset ; pantalon, short, leggings ; jupe, traîne, tablier, pans. La combinaison prend haut et bas ; le body prend haut et sous-couche basse |
| L3 | veste | veste, manteau, kimono, peignoir |
| L4 | torse, épaules, bras, cuisses, jambes | plastron, plaque de ventre, gilet, harnais, bretelles, écharpe ; épaulettes, épaulières, manches ballon ; gantelets, manches, poignets, bracelets, brassard, câbles ; cuissards, bas, collants, holster, jarretière, sangles ; jambarts, jambières, genouillères |
| L5 | tête, cheveux, lunettes, masque, oreilles, collier, gants, ceinture, chaussures, dos | coiffures de tête et bandeaux ; ruban, fleur ; lunettes, visière ; masque ; oreilles, boucles, casque audio ; cravate, foulard, col ; gants ; ceinture, chaînes, fourreau ; bottes, escarpins, sandales, baskets, geta ; cape, ailes, sac, réacteur, étui |
| L6 | décoration | médailles, fourragère, emblème, roses, guirlande, liserés lumineux, drone |

### Atelier de tenue

Un onglet du dressing ([D180](17-decisions.md)). On part d'une tenue, on touche un emplacement, on choisit parmi les pièces des tenues que l'on possède, puis une matière. L'aperçu suit chaque geste. Les couleurs se règlent dans leur onglet. Un bouton rend la tenue d'origine, un autre annule le dernier geste. Les tenues composées se rangent avec les 20 enregistrées, avec un nom si l'on veut, et se partagent par un code court « DT1. ». Le code ne dit ni l'héroïne ni la coiffure. Un code qui cite une tenue non possédée s'essaie sans se porter, et l'écran dit laquelle manque.

Une tenue Legends reste entière : ni départ, ni source de pièces.

**Garanties** ([D181](17-decisions.md)), vérifiées sur toutes les poses possibles d'une pièce qui habille, puis sur 3 000 compositions longues :

- la sous-couche est là, opaque, et sa matière ne se change pas ;
- aux niveaux Glamour, Ecchi et Ecchi accentué, une composition couvre au moins autant, zone par zone (buste, ventre, dos, bassin, cuisses, jambes), qu'une des 300 tenues au même niveau. Un haut assemblé couvre en plus chaque point serré du buste et de l'entrejambe que toutes les 300 couvrent ([D235](17-decisions.md)). Hors contenu adulte, il faut aussi un vrai haut au niveau Glamour et un vrai bas à tous les niveaux : des collants n'en sont pas un ;
- une pièce d'étoffe venue d'une tenue adulte rend la composition adulte : sans l'option, elle se montre en version Tactical. Des gants ou des oreilles n'y changent rien ;
- la version Tactical couvre toujours ;
- aucun effet sur la protection, le combat ou le score.

**Ce qui ne va pas ensemble** ([D182](17-decisions.md)). Deux pièces voisines venues de tenues différentes se portent ensemble si une des 300 tenues les associe déjà, ou si l'essai en image est bon. Sinon le jeu refuse, d'une phrase. Le tableau complet est calculé par `refusals()` dans `src/render/pilots/compose.js` ; en résumé :

| Pièce | Refuse notamment | Accepte |
|---|---|---|
| Veste | plastron, chemise, bretelles, gantelets, ailes, réacteur | gilet, corset, haut, cape |
| Manteau | gilet, plastron, épaulières, cape, sac, short, pantalon, tablier, jambarts | gantelets, combinaison, jupe |
| Jupe | pantalon, short, cuissards | jambarts, genouillères, bas |
| Pantalon | short, jupe, kimono, manteau, jambarts | cuissards, genouillères |
| Plastron | veste, manteau, chemise, corset, gilet, body | haut, combinaison, cape |
| Cape | manteau, chemise, harnais, réacteur | veste, plastron, épaulières |
| Coiffure de tête | toute autre coiffure de tête, le plus souvent la visière | lunettes, sauf béret, calot et voile |

Chaque paire permise entre deux tenues est cousue sur trois compositions au moins, debout et assise au poste, à chaque niveau où elle existe, puis les plus croisées sont regardées en image ([D236](17-decisions.md)). `node tools/qa/traversees.mjs paires` refait la mesure.

**Sur une jupe** ([D265](17-decisions.md)), tablier, traîne, pans, cape et manteau se posent sur l'étoffe et bougent avec elle. `node tools/qa/traversees.mjs jupes 1` mesure ce qui passe dessous, une pose sur sept. Sous l'étoffe posée, la jupe n'est plus dessinée, sauf sur trois centimètres le long des bords ([D267](17-decisions.md)). Restent visibles : quelques bords en pose au sol, en tailleur ou penchée.

La matière portée est toujours marquée, même quand la tenue ne la précise pas ; une matière propre à la tenue reste proposée pour y revenir ([D237](17-decisions.md)).

## Apparence et protection : deux inventaires

Le profil de protection est invisible et indépendant du costume. On peut porter un maillot avec l'armure la plus lourde.

| Profil | Résistance | Mobilité | Énergie |
|---|---:|---:|---:|
| ARM01 Lightweight | 10 % | +10 % | 0 |
| ARM02 Tactical | 25 % | 0 | 0 |
| ARM03 Heavy | 45 % | −15 % | 0 |
| ARM04 Thermal | 20 % | −5 % | 5 |
| ARM05 Cryogenic | 20 % | −5 % | 5 |
| ARM06 Chemical | 25 % | −5 % | 5 |
| ARM07 Electrical | 25 % | 0 | 10 |
| ARM08 Energy Shield | 35 % | 0 | 15 |
| ARM09 Adaptive | 30 % | +5 % | 10 |
| ARM10 Omega | 50 % | −5 % | 20 |

Protection effective = résistance × (0,25 + 0,75 × intégrité). Réparation : 2 crédits par point.

**Usure visuelle** : cinq états, de la poussière à la plaque fendue, selon les coups reçus et l'état de l'armure. Désactivable, remise à neuf gratuite hors mission. C'est une peinture : elle ne découvre jamais le corps, ne retire aucune pièce et ne dépend pas du niveau de tenue ([D201](17-decisions.md)).

## Dressing et studio photo

- Essayage immédiat, y compris des pièces verrouillées, dans la vraie pose de pilotage. Le décor est une loge, glace et ampoules comprises ([D157](17-decisions.md)).
- Filtres par collection, couleur, matière, niveau, source. Couleurs et matières se lisent dans la recette et les teintes de la tenue, pas dans son nom ; onze couleurs, Legends et tenues composées comprises ([D183](17-decisions.md)). Favoris, tenue aléatoire, 20 tenues enregistrées.
- Studio : caméra libre, focale, trois sources de lumière, 170 poses, 60 expressions ([D127](17-decisions.md)), 30 décors, 25 filtres, groupes jusqu'à quatre. Export PNG local. Chaque décor éclaire la scène à sa façon tant que la joueuse ne règle rien ([D155](17-decisions.md), [D157](17-decisions.md)).
- La pose de défaite n'est pas proposée. Avec un visage de douleur, de peur, de chagrin ou de larmes, la tenue est montrée en version couverte ([D92](17-decisions.md)).
- Une tenue gagnée s'essaie depuis l'écran de résultat.
- La caméra du studio évite les angles sous la jupe : butée basse à hauteur de genou.

## Contrôle qualité d'une tenue

1. Lisible en silhouette à 30 pixels.
2. Testée sur huit morphologies ; une incompatibilité déclarée est un résultat valide.
3. Assise, debout, recul, recharge, agrippe, sous la pluie et le vent : aucune traversée visible à la caméra de jeu.
4. Existe en version Tactical.
5. Aucun code enfantin ou scolaire.
6. Source et licence de chaque texture renseignées.
