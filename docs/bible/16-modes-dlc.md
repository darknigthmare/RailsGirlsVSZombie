# 16 — Modes et DLC

Les 24 modes font partie de la 1.0. Les 16 DLC viennent après. Rien de cette page n'entre en production avant la porte L9.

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

### Grand Siège, une taille et non un mode

Sur la fiche de carte, « Taille » vaut Normale ou Grand Siège. Le Grand Siège n'a pas d'identifiant : c'est une autre version de la même carte, avec les règles du mode choisi. La tourelle roule en hauteur (rempart, viaduc, barrage, toit, falaise) et tire vers le bas sur une foule bien plus nombreuse, visible de loin. La taille normale reste celle par défaut et aucun de ses chiffres ne change. Les records sont tenus à part.

Trois règles propres à la hauteur, chacune annoncée par un message, un repère et un son :

1. **La pile.** Au pied d'un bastion, les infectés s'entassent. Assez nombreux, ils atteignent le chemin de ronde. Tuer ceux du bas fait retomber la pile.
2. **La porte.** À partir du jour 2, une part de la foule vise la porte au pied du mur. Tombée, elle ouvre l'escalier : ils arrivent derrière le parapet.
3. **Les échelles**, ou monte-charges selon la carte. Elles se dressent entre deux bastions et se détruisent au tir.

La foule lointaine est simplifiée mais vraie : un tir qui la touche compte. Les nombres sont dans `src/sim/grand/` ; ils sont à confirmer (D80).

**Décor des modes.** Chaque mode, sauf Classic Siege, pose sur la carte un objet dont les voyants suivent la partie ([D113](17-decisions.md)) : `src/render/maps/stage/modes.js`, vérifié par `tests/maps-stage.test.mjs`. Aucun décor de DLC n'est commencé ([D114](17-decisions.md)).

Classements séparés par mode, crise et version des règles. Sandbox et Laboratoire ne donnent aucune récompense permanente. Aucune récompense de défi n'est exclusive dans le temps.

**État** : les 24 modes se jouent de bout en bout avec leurs règles propres ; chacun est mené à une fin par le robot dans `tests/world-play.test.mjs` et `tests/world-play2.test.mjs`. Les défis du jour et de la semaine tirent leur graine de la date en temps universel (D123).

## DLC

**État** : aucun n'est commencé. Ils viennent après la 1.0 (D26) ; le jeu ne contient que leurs fiches.

Seize extensions. Les budgets viennent de la V0.13 et sont vérifiés à la somme. Colonnes : héroïnes / cartes / armes / infectés / boss / tenues.

| ID | Extension | Budget | La mécanique qui la justifie | Héroïnes candidates |
|---|---|---|---|---|
| DLC001 | Medieval Plague | 3/5/15/20/5/40 | Remparts et portes : on reconstruit le décor en combat | Isolde, Morgana, Astrid, Eleanor |
| DLC002 | Cyber Infection | 3/6/20/25/6/50 | Pirater un infecté plutôt que l'abattre | Nova, Kira, Vesper, Electra |
| DLC003 | Undead War | 3/6/20/20/6/40 | Le front avance et recule d'une partie à l'autre | Helena, Katya, Diana, Valerie |
| DLC004 | Dead Orbit | 4/8/25/30/8/60 | Gravité variable, sas à ouvrir sur le vide | Selene, Astra, Lyra, Andromeda |
| DLC005 | Tokyo Outbreak | 4/8/15/25/7/60 | Rails verticaux sur façades | Reika, Ayame, Natsuki, Kaede |
| DLC006 | Dead Paradise | 3/6/15/20/6/80 | Marée qui découvre et noie le terrain | Marina, Coral, Isla, Summer |
| DLC007 | Dead Paradise Summer | 0/0/0/0/0/0 | Volley, piscine, photo. Partage les 80 tenues de DLC006, 40/40 | — |
| DLC008 | Gothic Temptation | 2/4/10/15/4/40 | Bal masqué : trouver l'infecté parmi les invités | À nommer |
| DLC009 | Neon Dolls | 2/3/8/10/3/50 | Combat entièrement au rythme | À nommer |
| DLC010 | Maid Apocalypse | 2/3/10/10/3/40 | Servir et défendre un café en même temps | À nommer |
| DLC011 | Bunny Casino | 2/3/10/10/3/50 | Règles tirées aux cartes chaque jour, jetons fictifs | À nommer |
| DLC012 | Wild West Undead | 3/5/15/20/5/40 | Le train entier est la plateforme | Cassidy, Dakota, Belle |
| DLC013 | Kaiju Apocalypse | 3/5/20/15/10/30 | Tourelles géantes, ville destructible | Titania, Rhea, Athena |
| DLC014 | Hell Invasion | 4/6/20/30/8/60 | Portails qui se déplacent | Lilith, Morrigan, Seraphina, Inferna |
| DLC015 | Jurassic Infection | 3/6/15/25/8/40 | Troupeaux à détourner | Jade, Amber, Sierra |
| DLC016 | Frozen Extinction | 3/5/15/20/5/40 | La chaleur des armes tient les gens en vie | Ingrid, Sigrid, Eira |
| | **Total** | **44/79/233/295/87/720** | | |

**Règles** : chaque extension est jouable après le tutoriel, ne remplace rien du jeu de base, ne dépend jamais d'un pack glamour. La désinstaller garde les déblocages. Les héroïnes candidates sont adultes et suivent la même règle glamour.

**Canon** : Cyber Infection, Dead Orbit et Frozen Extinction peuvent suivre la campagne. Les autres sont des mondes parallèles.

**Ordre conseillé** : Medieval, Cyber et Orbit d'abord, car leurs mécaniques sont les plus différentes. Un DLC qui n'apporte que des tenues et des noms ne se fait pas.
