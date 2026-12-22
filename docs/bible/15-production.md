# 15 — Production

## Où en est le jeu

Version 0.70, le 22 décembre 2026. Vérifié par `npm test` (parties complètes simulées), par une partie jouée au clavier, à la souris et au tactile dans Chromium, et par captures des scènes clés. **Pas encore jouée par des testeurs, ni mesurée sur une vraie carte graphique.**

| Système | Dans le jeu | Statut |
|---|---|---|
| Rail, visée, tir, chaleur, recharge | Complet, zones de dégâts et membres | tested |
| Trois armes | M60, Minigun, Cryo, chiffres de la bible | tested |
| Quatre infectés | Corps organiques, démarches, blindage, crachat | tested |
| Générateurs | 5 types ; l'emplacement est choisi par le jeu | prototype partiel |
| Charge et prévision | Règles de la bible, phrase affichée en boutique | tested |
| Horde | Budget, formations, graine | tested |
| Boutique | 15 cartes sur 40, 2 modules, renouvellement, réparation. Pas de verrou | prototype partiel |
| Judgment | Tir guidé, nuages percés, sol vitrifié | prototype |
| Executioner | Trois phases, attaques annoncées | tested |
| Pilotes | Kits d'Ashley et Raven actifs ; modèles faits par le code, sans expressions ni voix | placeholder |
| Tenues | 6 styles, portables en combat ; pas encore à trouver en jeu | placeholder |
| Météo | MET01 à MET06, visuelle : sans effet sur les règles | prototype |
| Gore, mouvements, flashs, météo réduits | Réglages séparés et mémorisés | prototype |
| Audio | Armes, horde, tonnerre, musique en couches, tous synthétisés | prototype |
| Tactile, manette | Tactile vérifié ; manette codée, jamais essayée | prototype |
| Sauvegarde | Réglages et dernier résultat. Pas de reprise de partie | à faire |

Les huit défauts relevés sur l'ancien prototype (tirs perdus, boss trop court, charge gagnée d'avance, etc.) ont disparu avec sa réécriture.

## La slice

> Une partie complète de Classic Siege à M001, avec Ashley ou Raven, qu'on a envie de relancer.

**Contenu**, au niveau visuel de la 1.0 : 2 pilotes, 3 armes, 4 infectés, 5 types de générateur, 1 carte, 1 boss, 40 cartes roguelite, 4 costumes, Crises 0 à II.

**Critère de réussite** : sur dix testeurs qui ne connaissent pas le projet, sept relancent une partie sans qu'on le leur demande, et huit expliquent correctement pourquoi ils ont perdu.

## Lots

Chaque lot se termine par quelque chose qui tourne dans le navigateur.

| Lot | Livrable | Terminé quand |
|---|---|---|
| L0 Assainir | Règles séparées, tests, vérification automatique | Fait en 0.70 |
| L1 Preuve visuelle | Une rue, une minute : Ashley, M60, 30 infectés, crachin | Première version en 0.70. Reste à juger par vous et à mesurer sur un vrai PC |
| L2 Tension | Équilibrage confronté à de vrais joueurs | Taux de victoire à ±15 points de la simulation |
| L3 Ressenti | Impacts, recul, sons, corps qui tombent | Dix minutes de tir plaisent *sans* objectif |
| L4 Décisions | Placement libre, 40 cartes, verrou | Deux joueurs font des parties visiblement différentes |
| L5 Final | Judgment et Executioner au niveau voulu | Aucune mort jugée injuste sur dix essais |
| L6 Pilotes | Modèles sculptés d'Ashley et Raven, expressions, voix | Reconnaissables en silhouette, belles en gros plan |
| L7 Carte et météo | Dead Downtown complet, météo qui compte | Fluide sous chaque état |
| L8 Confort | Reprise de partie, options, accessibilité, manette | Reprise sans perte ni doublon |
| L9 Test public | Dix testeurs, corrections | Critère de réussite atteint |
| LU Unreal | Portage, quand le web aura prouvé le jeu | Une partie rejouée à l'identique dans les deux versions |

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
