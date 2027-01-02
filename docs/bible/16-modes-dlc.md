# 16 — Modes et DLC

Les 24 modes font partie de la 1.0. Les 16 extensions (DLC) se construisent en parallèle depuis le 2 janvier 2027 ([D350](17-decisions.md)).

## Modes

Un mode est un fichier de règles, pas un nouveau moteur : cartes, ennemis, horloge, énergie, boutique, équipement, récompenses, graine, victoire et défaite.

| ID | Mode | L'idée | Victoire ou score | Vague |
|---|---|---|---|:-:|
| MODE001 | Classic Siege | Dix jours, un réseau, un tir | Judgment et boss | P0 |
| MODE002 | Story Campaign | 20 chapitres, 5 fins | Objectifs | P1 |
| MODE003 | Endless Survival | Combien de jours ? Boss tous les 10, mini-boss tous les 5 | Record | P1 |
| MODE004 | Randomized Roguelite | Pilote, arme et réseau tirés au sort | Boss | P2 |
| MODE005 | Boss Rush | 5, 10, 20 ou 30 à la suite | Dernier boss | P2 |
| MODE006 | Night Siege | On ne voit que ce qu'on éclaire | Tenir | P2 |
| MODE007 | Hardcore | Réparation interdite | Boss | P2 |
| MODE008 | Sandbox | Tout régler | Aucune | P1 |
| MODE009 | Daily Challenge | Même graine pour tous | Score | P3 |
| MODE010 | Weekly Challenge | Trois objectifs imposés | Score | P3 |
| MODE011 | Cooperative Siege | 2 à 4 tourelles, un seul réseau, deux joueuses au plus (D43, D120) | Boss collectif | P3 |
| MODE012 | Last Generator | Un seul, très gros | Tenir | P2 |
| MODE013 | Evacuation | Couvrir des convois | Quota de survivants | P2 |
| MODE014 | Mutation Storm | Une mutation de plus chaque jour | Tenir | P2 |
| MODE015 | Blackout | Rétablir le courant secteur par secteur | Tout rallumer | P2 |
| MODE016 | Rail Assault | On avance | Atteindre l'extraction | P2 |
| MODE017 | Superweapon Mayhem | Une super-arme toutes les 40 s | Score | P2 |
| MODE018 | Personal Defense | Ils sont déjà à bord | Survie chronométrée | P2 |
| MODE019 | Horde Laboratory | Banc d'essai, export JSON | Mesures | P1 |
| MODE020 | Turret Mastery | Épreuves par arme et plateforme | Médailles | P2 |
| MODE021 | Elite Hunt | Trois cibles, une horde pour les cacher | Cibles | P2 |
| MODE022 | Infection Outbreak | Contamination qui s'étend sur un plan | Stabiliser | P2 |
| MODE023 | Random Arsenal | Une arme différente chaque jour | Boss | P2 |
| MODE024 | Apocalypse Marathon | 30 jours, trois boss | Dernier boss | P2 |

Les deux défis datés se jouent à armes égales (D211, D224) : la date fixe la carte, la taille, la pilote, sa partenaire, l'arme, la plateforme et les contraintes. La boutique est au niveau 5 pour toutes, sans famille favorite, et le profil n'apporte rien. En Hardcore, Repair Nexus n'est pas en vente (D225).

### Grand Siège, une taille et non un mode

Sur la fiche de carte, « Taille » vaut Normale ou Grand Siège. Le Grand Siège n'a pas d'identifiant : c'est une autre version de la même carte, avec les règles du mode choisi. La tourelle roule en hauteur (rempart, viaduc, barrage, toit, falaise) et tire vers le bas sur une foule bien plus nombreuse, visible de loin. La taille normale reste celle par défaut et aucun de ses chiffres ne change. Les records sont tenus à part. Le choix existe en Classic Siege, en Endless Survival et en Night Siege ; en Daily Challenge, c'est la date qui la fixe (D211). La campagne et les missions gardent leur propre terrain.

Trois règles propres à la hauteur, chacune annoncée par un message, un repère et un son :

1. **La pile.** Sous une console, les infectés s'entassent. Assez nombreux, ils atteignent le générateur, puis le rail. Tuer ceux du bas fait retomber la pile.
2. **La porte.** À partir du jour 2, une part de la foule vise la porte au pied du mur. Tombée, elle ouvre l'escalier : ils arrivent derrière le parapet.
3. **Les échelles**, ou monte-charges selon la carte. Elles se dressent entre deux consoles et se détruisent au tir.

La foule lointaine est simplifiée mais vraie : un tir qui la touche compte. Aide à la visée : un tir qui passe à moins de 0,45 m d'un corps, sans rien toucher d'autre, compte au torse ; jamais sur un boss, jamais en taille normale. Au loin, les silhouettes sont jusqu'à 60 % plus grandes que nature, à l'image comme au tir. Une super-arme ouvre aussi une trouée dans la foule lointaine. Le boss est agrandi pour viser 3 m de plus que le mur, sans dépasser neuf fois sa taille ni quinze mètres vers l'avant : les boss longs ou bas, et beaucoup d'autres devant le mur de 32 m de M020, restent donc sous le parapet tant qu'ils ne sont pas dressés. Il se tient d'ordinaire à six mètres au moins du pied du mur, plus loin si les consoles cachaient sa tête ou son point faible. Toutes les 15 secondes, il s'approche, tend les bras et s'agrippe 7 secondes au parapet, tête à hauteur de la tourelle, sans venir à moins de neuf mètres du rail : un message l'annonce, la prise ne blesse personne et c'est le moment de viser. Tête derrière un bouclier levé, il attend de l'avoir baissé ; trop court pour le mur, il reste à distance ([D268](17-decisions.md)). Un boss long et bas se dresse contre le mur. Deux boss font exception, par conception : Raven King (B013) vole et ne s'agrippe jamais, son moment est le vol stationnaire, ailes ouvertes, ou l'atterrissage après un plongeon manqué ; Apocalypse (B029) est une horde sans corps pendant ses deux premières phases et ne s'agrippe que dans la troisième, une fois rassemblé. Les volants réels arrivent par petits vols de 3 à 5. Les coups venus de la plaine sont allégés pour la pilote et pour le réseau, et la charge gagne un peu ; la vie des infectés change aussi ([D269 et D276](17-decisions.md)) :

| Crise | Vie de la foule | Coups à la pilote | Coups au réseau | Charge | Crédits par mort |
|---|---|---|---|---|---|
| 0 | ×1,95 | −50 % | −43 % | +17 % | ×1 |
| I | ×1,42 | −55 % | −58 % | +14 % | ×0,55 |
| II | ×1,43 | −54,5 % | −58 % | +12 % | ×0,75 |
| III | ×1,45 | −53,5 % | −58 % | +7 % | ×1 |
| IV | ×1,9 | −41 % | −38 % | −8 % | ×1 |

La vie est haute en Crise 0 parce que la foule y est 40 % moins nombreuse. Chaque mort rapporte moins aux Crises I et II, où l'on tue davantage. Treize cartes ont une correction, `calm`, de ×0,4 (M008) à ×2,1 (M002) sur la vie en Crise 0. Au-dessus de 1, elle monte encore en Crise I, tombe à moitié en II et disparaît ensuite. Huit cartes plus exposées ne prennent qu'une part du durcissement des Crises I et II (`firm`). La Crise IV a ses propres corrections sur dix-huit cartes : la vie de la foule (`peak`, de ×0,55 sur M019 à ×2,95 sur M020) et la charge des générateurs (`surge`, jusqu'à +21 points sur M008). La Crise III a les siennes sur quatorze cartes : une foule plus résistante (jusqu'à ×3,85 sur M020) et une charge un peu plus lente (jusqu'à −13 points), sauf sur M008, allégée ([D277](17-decisions.md)). En Endless Survival, tout durcit de 20 % par jour après le jour 10. Sur M009, où les piliers cachent la foule, l'assaut est réduit d'un quart et chaque générateur charge plus vite (+15 points). Partout en Grand Siège, les drones sont grandis et portent un feu et un sillage, pour rester visibles de haut. Les nombres sont dans `src/sim/grand/` ; ils sont à confirmer (D80).

### Défis du jour et de la semaine

La date impose tout ce qui change une partie : graine, carte, taille, pilote, arme, plateforme et contraintes, à la Crise I. Le défi du jour a deux contraintes et se joue en Grand Siège environ un jour sur quatre. Le défi de la semaine a une contrainte, toujours en taille normale, et trois objectifs parmi dix. Ces objectifs sont écrits en toutes lettres sur la fiche du mode, en combat, en pause et au bilan, chacun avec son avancée et son état : en cours, tient, atteint ou manqué ([D210](17-decisions.md)). Un objectif jugé à la fin « tient » tant que la partie dure ; il n'est « atteint » qu'une fois la partie finie. Chaque objectif atteint vaut 3 000 points.

Les défis et Superweapon Mayhem se classent aux points, affichés au bilan. Boss Rush garde, pour chaque taille de série et chaque crise, le meilleur temps et le plus grand nombre de générateurs sauvés ([D212](17-decisions.md)).

**Décor des modes.** Chaque mode, sauf Classic Siege, pose sur la carte un objet dont les voyants suivent la partie ([D113](17-decisions.md)) : `src/render/maps/stage/modes.js`, vérifié par `tests/maps-stage.test.mjs`. Aucun décor de DLC n'est commencé ([D114](17-decisions.md)).

Classements séparés par mode, crise et version des règles. Sandbox et Laboratoire ne donnent aucune récompense permanente. Aucune récompense de défi n'est exclusive dans le temps.

**État** : les 24 modes se jouent de bout en bout avec leurs règles propres ; chacun est mené à une fin par le robot dans `tests/world-play.test.mjs` et `tests/world-play2.test.mjs`. Les défis du jour et de la semaine tirent leur graine de la date en temps universel (D123).

## DLC

**État** : production lancée le 2 janvier 2027 (D350). Chaque extension a sa fiche détaillée dans `dlc/`, puis passe par trois étapes : **noyau** (sa mécanique, une carte, une héroïne, un boss, de quoi faire une partie complète), **ensemble** (tout son budget), **finition**. Une extension n'apparaît dans le jeu qu'une fois son noyau jouable, avec son étape affichée. Toutes sont gratuites.

Seize extensions. Les budgets viennent de la V0.13 et sont vérifiés à la somme. Colonnes : héroïnes / cartes / armes / infectés / boss / tenues.

| ID | Extension | Budget | La mécanique qui la justifie | Héroïnes | Fiche |
|---|---|---|---|---|---|
| DLC001 | Medieval Plague | 3/5/15/20/5/40 | Remparts et portes : on reconstruit le décor en combat | Isolde, Astrid, Eleanor | [d01](dlc/d01.md) |
| DLC002 | Cyber Infection | 3/6/20/25/6/50 | Pirater un infecté plutôt que l'abattre | Nova, Vesper, Electra | [d02](dlc/d02.md) |
| DLC003 | Undead War | 3/6/20/20/6/40 | Le front avance et recule pendant la partie, et d'une partie à l'autre | Diana, Katya, Valerie | [d03](dlc/d03.md) |
| DLC004 | Dead Orbit | 4/8/25/30/8/60 | Gravité variable, sas à ouvrir sur le vide | Selene, Astra, Lyra, Andromeda | [d04](dlc/d04.md) |
| DLC005 | Tokyo Outbreak | 4/8/15/25/7/60 | Rails verticaux sur façades | Reika, Ayame, Natsuki, Kaede | [d05](dlc/d05.md) |
| DLC006 | Dead Paradise | 3/6/15/20/6/80 | Marée qui découvre et noie le terrain | Marina, Coral, Isla | [d06](dlc/d06.md) |
| DLC007 | Dead Paradise Summer | 0/0/0/0/0/0 | Volley, relais et photo, changés par la marée. Fait gagner 40 des 80 tenues de DLC006 | — | [d07](dlc/d07.md) |
| DLC008 | Gothic Temptation | 2/4/10/15/4/40 | Bal masqué : trouver l'infecté parmi les invités | Isaure, Valeska | [d08](dlc/d08.md) |
| DLC009 | Neon Dolls | 2/3/8/10/3/50 | Combat au rythme, avec une mesure enregistrée qui rejoue seule | Jun, Paloma | [d09](dlc/d09.md) |
| DLC010 | Maid Apocalypse | 2/3/10/10/3/40 | Servir et défendre un café en même temps | Philippa, Noor | [d10](dlc/d10.md) |
| DLC011 | Bunny Casino | 2/3/10/10/3/50 | On garde trois règles du jour sur cinq, la Maison joue les deux autres ; jamais de mise | Bérénice, Tamsin | [d11](dlc/d11.md) |
| DLC012 | Wild West Undead | 3/5/15/20/5/40 | Un train que l'on compose, accélère, freine et décroche | Cassidy, Dakota, Belle | [d12](dlc/d12.md) |
| DLC013 | Kaiju Apocalypse | 3/5/20/15/10/30 | Évacuer puis faire tomber les immeubles | Titania, Rhea, Athena | [d13](dlc/d13.md) |
| DLC014 | Hell Invasion | 4/6/20/30/8/60 | Portails qui marchent, et que l'on traverse au tir | Lilith, Morrigan, Seraphina, Inferna | [d14](dlc/d14.md) |
| DLC015 | Jurassic Infection | 3/6/15/25/8/40 | Troupeaux à détourner | Jade, Amber, Sierra | [d15](dlc/d15.md) |
| DLC016 | Frozen Extinction | 3/5/15/20/5/40 | La chaleur des armes tient les gens en vie | Ingrid, Sigrid, Eira | [d16](dlc/d16.md) |
| | **Total** | **44/79/233/295/87/720** | | | |

**Règles** : chaque extension est jouable après le tutoriel, ne remplace rien du jeu de base, ne dépend jamais d'un pack glamour. La désinstaller garde les déblocages. Une arme d'extension a une seule évolution (D360). Héroïnes, armes et tenues se jouent dans leur extension (D361). Les héroïnes sont adultes et suivent la même règle glamour.

**Canon** : Cyber Infection, Dead Orbit et Frozen Extinction peuvent suivre la campagne. Les autres sont des mondes parallèles. Frozen Extinction reste fermée après la fin *Omega Awakening*.

**Ordre conseillé** : Medieval, Cyber et Orbit d'abord, car leurs mécaniques sont les plus différentes. Un DLC qui n'apporte que des tenues et des noms ne se fait pas.
