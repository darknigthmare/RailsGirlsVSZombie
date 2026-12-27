# 15 — Production

## Où en est le jeu

Version 0.83, le 27 décembre 2026. Toute la bible tourne dans le navigateur, entièrement faite par le code. Vérifié par `npm test` (parties, missions et duels de boss simulés jusqu'au bout), par des parties jouées dans Chromium au clavier, au tactile et à la manette simulée, et par des captures. **Pas encore jouée par des testeurs, ni mesurée sur une vraie carte graphique, ni écoutée.**

| Système | Dans le jeu | Statut |
|---|---|---|
| Rail, visée, tir, chaleur, recharge | Complet, zones de dégâts, membres, postures | tested |
| Arsenal | 60 armes classiques, 20 armes alternatives et 4 secrètes, 240 évolutions à silhouette propre, armes secondaires, 20 plateformes, supports, drones | tested |
| Skins et livrées | 340 peintures et livrées, plus 40 skins à relief à gagner. Apparence seule, sans effet en combat | prototype |
| Bestiaire | 80 infectés, mutations, élites, comportements propres | tested |
| Boss | 30 boss et Omega, phases, points faibles, arènes | tested |
| Événements de Classic Siege | Mineur au jour 5, majeur au jour 8, annoncés la veille | tested |
| Difficulté | Robot « régulier », M60, M001 : 40 victoires sur 40 en Crise 0, 28 sur 40 en Crise I. Visée du robot choisie, pas mesurée sur des joueurs | prototype |
| Générateurs | 12 types, placement libre, énergie, réparation | tested |
| Boutique et cartes | 200 cartes, fusions, armures, drones, modules, verrou, vente | tested |
| Super-armes | 10 super-armes et leurs variantes | tested |
| Pilotes | 20 kits, compétences, signatures, défenses, duos | tested |
| Modèles des pilotes | Corps, visages, 80 coiffures, expressions. Faits par le code, sans sculpture ni voix enregistrée | placeholder |
| Gestes des héroïnes | 28 gestes par héroïne, 60 expressions, lèvres accordées aux paroles, produits par le code | prototype |
| Tenues | 300 costumes, trois niveaux et version Tactical, à trouver en combat ou au QG | prototype |
| Collection Legends | 20 tenues modelées, une par héroïne, toujours couvertes, à gagner. | prototype |
| Créateur d'apparence | Trois modes, 66 réglages, 20 apparences gardées, code court à partager | prototype |
| Atelier de tenue | Composer une tenue pièce par pièce, matières et couleurs ; mélanges qui se traversent ou découvrent trop refusés. Quelques jupes encore à corriger | prototype |
| Vitrine | Armes alternatives, skins et Legends : aperçu, conditions, filtres, annonces. | prototype |
| Lieux | 20 cartes avec pièges, dégradation, trace des jours, arène par boss et météo propre ; sols, façades et véhicules refaits | prototype |
| Grand Siège | Version géante et en hauteur des 20 cartes, dans quatre modes : Classic Siege, Endless Survival, Night Siege, Daily Challenge. Crises III et IV réglées carte par carte : le bon robot gagne de 6 à 9 parties sur 10 en III et de 3 à 6 en IV, sur chacune des vingt cartes (D277). M008, corrigée d'un défaut de Z065 : 18 sur 20 en II, 13 en III, 7 en IV | prototype |
| Météo et heure | MET01 à MET10, effets sur les règles, cycle du jour | tested |
| Rendu | Relief, occlusion, bruit, ombres douces, lumière sous la peau, reflets, caustiques, brume, liseré, halo à toutes les qualités ; ombres étalées sous la limite d'affichage ; météo de M007 par région. Occlusion et bruit renforcés. Rayons du lieu à bord doux, lointains teintés par l'air, garde des couleurs de base ; budget Moyenne tenu sur les 20 cartes, Haute et Cinéma mesurées sur M001, M009 et M018 | prototype |
| Campagne et modes | 20 chapitres, 64 missions, cinq fins, 24 modes. À deux sur la même machine, ou à distance sans serveur ; le jeu à distance n'a jamais été essayé entre deux vrais appareils | tested |
| Elysium | QG visitable, 36 salles avec leur activité propre, 20 appartements, festivals dans onze salles, habitants détaillés en tête-à-tête avec quinze coupes de vêtement, 12 mini-jeux contrôlés, affinité, romances facultatives, mini-jeux, festivals, missions de faction, photo dans 30 décors | prototype |
| Progression | Niveaux, recherche, factions, archives, livrées, reprise de partie. Un seul fichier de sauvegarde, quatre copies de secours | tested |
| Audio | 80 armes, leurs suites, impacts par matière, douilles, horde, boss, météo, musique en couches qui monte aux combos 10, 25, 50 et 100, distance, hauteur et obstacles, écho calculé sur 41 espaces, vocalises, motifs des objets spéciaux, mixage du Grand Siège, modes nuit et mono. Tout est synthétisé et mesuré, jamais écouté par une personne | prototype |
| Répliques | 270 par héroïne et par langue, en texte avec un murmure synthétique. Aucune voix enregistrée | prototype |
| Options et accessibilité | Français et anglais, commandes à redéfinir, trois palettes de couleurs, gore, tenue, mouvement, texte | prototype |
| Tactile, manette | Tactile et manette simulés seulement, jamais essayés sur un vrai appareil | prototype |
| Équipement au combat | Modules, charges d'esquive, arme rangée, réserve du GEN10, boutons tactiles selon l'équipement. Décisions D188 à D192 à confirmer | prototype |
| Usure de la tenue | Cinq états, de la poussière à la plaque fendue, sans jamais découvrir la peau | prototype |
| Apparence à deux | Tenue, coiffure et skins de l'autre joueuse, transmis et vérifiés ; chacune garde son niveau de tenue | prototype |
| Centre de l'écran | Viseur toujours libre, alertes et textes sans recouvrement, mesurés dans 90 cas | tested |
| Boss à deux | Une cible de plus par équipière ; essayé seulement par des robots | prototype |

### Équilibre des héroïnes

Mesuré par `tools/balance/heroes.mjs force`, avec un tireur automatique et l'arme W001. Les vingt tiennent entre −6 % et +6 % de la force moyenne, à quelques points d'erreur près. La cible du [chapitre 4](04-heroines.md), ±5 points de victoires, se jugera avec de vrais joueurs. Pour Morgan, Raven, Elena, Bianca et Yuki, la mesure date de leur dernier réglage ; pour les autres, elle date de la passe précédente.

## La slice

> Une partie complète de Classic Siege à M001, avec Ashley ou Raven, qu'on a envie de relancer.

**Contenu**, au niveau visuel de la 1.0 : 2 pilotes, 3 armes, 4 infectés, 5 types de générateur, 1 carte, 1 boss, 40 cartes roguelite, 4 costumes, Crises 0 à II.

**Critère de réussite** : sur dix testeurs qui ne connaissent pas le projet, sept relancent une partie sans qu'on le leur demande, et huit expliquent correctement pourquoi ils ont perdu.

## Lots

Chaque lot se termine par quelque chose qui tourne dans le navigateur.

| Lot | Livrable | Terminé quand |
|---|---|---|
| L0 Assainir | Règles séparées, tests, vérification automatique | Fait en 0.70 |
| L1 Preuve visuelle | Une rue, une minute : Ashley, M60, 30 infectés, crachin | Troisième version en 0.83. Reste à juger par vous et à mesurer sur un vrai PC |
| L2 Tension | Équilibrage confronté à de vrais joueurs | Taux de victoire à ±15 points de la simulation |
| L3 Ressenti | Impacts, recul, sons, corps qui tombent | Dix minutes de tir plaisent *sans* objectif |
| L4 Décisions | Placement libre, 40 cartes, verrou | Deux joueurs font des parties visiblement différentes |
| L5 Final | Judgment et Executioner au niveau voulu | Aucune mort jugée injuste sur dix essais |
| L6 Pilotes | Modèles sculptés d'Ashley et Raven, expressions, voix | Reconnaissables en silhouette, belles en gros plan |
| L7 Carte et météo | Dead Downtown complet, météo qui compte | Fluide sous chaque état |
| L8 Confort | Reprise de partie, options, accessibilité, manette | Reprise sans perte ni doublon |
| L9 Test public | Dix testeurs, corrections | Critère de réussite atteint |
| LU Unreal | Portage, quand le web aura prouvé le jeu | Une partie rejouée à l'identique dans les deux versions |

En 0.83, le contenu des lots L4 à L8 et des vagues V1 à V4 existe dans une première version jouable. Ce qui manque est leur critère de fin : des joueurs, une vraie carte graphique, des modèles sculptés et des voix. Le chapitre dit donc « existe », pas « terminé ».

**Porte.** L9 règle l'*ordre*, pas le contenu : la première partie complète doit être excellente avant qu'on en produise vingt. Rien n'est retiré de la 1.0.

## Après la slice, jusqu'à la 1.0

| Vague | Contenu |
|---|---|
| V1 | Acte I, Elysium, pilotes H003 à H008, premières familles d'armes et d'infectés |
| V2 | Actes II et III, pilotes H009 à H014, plateformes, romances et amitiés |
| V3 | Actes IV et V, pilotes H015 à H020, cinq fins |
| V4 | 24 modes, coop, 300 costumes, 200 cartes au complet |
| V5 | Équilibrage, optimisation, localisation, certification consoles |

## Quantités

**La 1.0 contient tout le catalogue.** Aucune version réduite n'est prévue.

| Contenu | Slice | Version 1.0 |
|---|---:|---:|
| Héroïnes | 2 | 20 |
| Armes | 3 | 60 |
| Plateformes | 1 | 20 |
| Infectés | 4 | 80 |
| Boss | 1 | 30 |
| Cartes de jeu (lieux) | 1 | 20 |
| Cartes roguelite | 40 | 200 |
| Costumes | 4 | 300 |
| Modes | 1 | 24 |
| Clips d'animation | ~60 | 4 401 |

**Ce que cela implique.** Ce volume à cette qualité est un projet de grand studio : direction artistique, personnages, environnement, animation, effets, son, code, tests. Aucun budget ni délai n'est chiffré ici, car rien ne permet encore de le faire sérieusement. Le lot L1 donnera la première mesure utile : le coût réel d'une minute au niveau voulu.

## Risques

| Risque | Gravité | Réponse |
|---|---|---|
| Le tir n'est pas assez bon | Fatal | L2 et L3 avant la production de contenu |
| Le catalogue complet dépasse les moyens réunis | Fatal | Coût mesuré à L1 puis à L9, vagues livrables séparément, aucune promesse de date avant |
| Le rendu AAA n'est pas atteint | Fatal | L1 en premier : une minute prouvée avant toute production |
| Le navigateur ne suit pas sur un PC moyen | Fort | Mesure réelle dès L1, trois qualités, définition automatique |
| Pilotes stylisées et monde réaliste ne se mélangent pas | Fort | Premier essai du lot L1, sous quatre éclairages |
| La météo cache les menaces | Fort | Test de repérage du Spitter sous chaque état |
| La horde paraît maigre : 25 à 30 infectés à l'écran au pic en Crise I | Fort | Tester des Walkers à demi-PV en double nombre, à menace égale |
| Trop proche de *TurretGirls* | Fort | Identité propre : réseau, Genesis, dix jours, ton. Relecture juridique avant toute vente |
| Refus d'une boutique | Fort | Règle glamour stricte, déclaration honnête du contenu, vérifier les règles de chaque plateforme |
| Noms proches de marques : *Dead Space Station*, noms d'armes réelles | Moyen | Renommer avant annonce, voir [D21](17-decisions.md) |
| Assets générés à la provenance floue | Moyen | Manifeste obligatoire |
| Équilibrage théorique faux | Moyen | L2 compare les vrais joueurs au modèle |

## Définition de « terminé »

Ça marche dans le jeu, c'est testé, c'est lisible à la manette et à la souris, ça tient le budget de performance, c'est au niveau visuel de L1, ça respecte les réglages de gore, tenue et mouvement, la provenance est notée, le statut de la fiche est à jour. Sinon, c'est « en cours ».
