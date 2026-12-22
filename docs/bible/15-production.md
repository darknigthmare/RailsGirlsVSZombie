# 15 — Production

## Où en est le jeu

Constat sur le commit `0a8b462`, le 22 décembre 2026 : lecture du code, build, une journée jouée dans Chromium par script, mesures hors navigateur. `npm run build` passe. Avant cette bible, le dépôt ne contenait aucun test.

| Système | Voulu | Dans le prototype | Statut |
|---|---|---|---|
| Rail, visée, tir | [03](03-combat.md) | Déplacement, tir, chaleur, recharge | prototype |
| Trois armes | Rôles distincts | Trois modèles procéduraux, valeurs à recaler | prototype |
| Quatre infectés | Comportements propres | Présents, formes en boîtes | prototype |
| Générateurs | 5 types, placement libre | 1 type, position imposée | prototype partiel |
| Charge | Voir plus bas | Linéaire, trop généreuse | à refaire |
| Horde | Budget, rythme, formations, graine | Apparition au hasard, sans graine | à refaire |
| Boutique | Cartes, verrou, garanties | 4 améliorations, renouvellement | prototype partiel |
| Judgment | Tir guidé de 4 s | Bouton qui fait apparaître le boss | à faire |
| Executioner | Trois phases | Une boîte de 35 PV sans attaque propre | à faire |
| Pilotes | Kits complets | Ashley et Raven, apparence seulement | placeholder |
| Tenues | 4 costumes modélisés | 6 styles procéduraux | placeholder |
| Gore, mouvements réduits | Réglages séparés | Présents, le second est mémorisé | prototype |
| Audio | Bus, couches | Un oscillateur | placeholder |
| Tactile | [13](13-interface-accessibilite.md) | Rail, recharge, pause | prototype |
| Sauvegarde | Partie et profil | Dernier résultat et préférences | à faire |
| Tests | Simulation déterministe | Aucun sur le code du jeu | à faire |

### Ce qu'il faut corriger en premier

1. **Des tirs plantent en silence.** Le rayon peut toucher un bras ou une jambe, alors que le code cherche le corps parent : exception, balle perdue, image sautée. Mesuré sur 0,6 à 1,8 % des tirs qui touchent. (`src/main.js`, fonction `fire`)
2. **Le boss meurt en 2,3 s à la Minigun**, 4 s à la Cryo, 7,5 s à la M60, tir continu sans rater.
3. **La charge est gagnée d'avance.** 2,5 % par générateur et par jour : 100 % au jour 8 avec le réseau de départ. Construire ne sert à rien, et le joueur attend le jour 10.
4. **« Puissance +0,25 » ne fait souvent rien.** Un Walker a 2 PV : il faut quatre achats pour passer de deux balles à une.
5. **La M60 surchauffe après 33 balles sur 60**, soit 3,6 s de tir. Elle devrait être l'arme qui pardonne.
6. **Réparer ressuscite** un générateur détruit pour 100 crédits.
7. **Le panneau de texte recouvre le champ de tir** sur petit écran, et les menus de tenue restent affichés en combat.
8. **La version affichée** dans `package.json` (0.60.0) est en retard sur l'historique (V0.67).

## La slice

> Une partie complète de Classic Siege à M001, avec Ashley ou Raven, qu'on a envie de relancer.

**Contenu**, au niveau visuel de la 1.0 : 2 pilotes, 3 armes, 4 infectés, 5 types de générateur, 1 carte, 1 boss, 40 cartes roguelite, 4 costumes, Crises 0 à II.

**Critère de réussite** : sur dix testeurs qui ne connaissent pas le projet, sept relancent une partie sans qu'on le leur demande, et huit expliquent correctement pourquoi ils ont perdu.

## Lots

Chaque lot se termine par quelque chose qui tourne. Deux risques passent en premier, en parallèle : *est-ce amusant ?* sur le laboratoire web, *est-ce au niveau AAA ?* sur Unreal.

| Lot | Où | Livrable | Terminé quand |
|---|---|---|---|
| L0 Assainir | Web | Corrections 1 à 8, tests de base | `npm test` et le build passent en CI |
| L1 Preuve visuelle | Unreal | Une rue, une minute : Ashley, M60, 30 infectés, crachin | Les cinq critères de la [page 19](19-rendu-next-gen.md#la-preuve--une-rue-une-minute) |
| L2 Tension | Web | Chiffres de `classic-siege.json`, horde à budget, charge, crises | Taux de victoire du laboratoire à ±15 points de la simulation |
| L3 Noyau et ressenti | Unreal | `SiegeSim` en C++, impacts, membres, recul, sons | Une partie se rejoue à l'identique sans rendu ; dix minutes de tir plaisent *sans* objectif |
| L4 Décisions | Unreal | Placement, 5 générateurs, 40 cartes, verrou, prévision de charge | Deux joueurs font des parties visiblement différentes |
| L5 Final | Unreal | Judgment qui troue les nuages, Executioner en trois phases | Aucune mort jugée injuste sur dix essais |
| L6 Pilotes | Unreal | Ashley et Raven : modèles, tissus, cheveux, kits, 60 répliques chacune | Au niveau de L1, reconnaissables en silhouette |
| L7 Carte et météo | Unreal | Dead Downtown complet, dix journées de ciel, états météo de M001 | Tient le budget de performance sous chaque état |
| L8 Confort | Unreal | Sauvegarde, options, accessibilité, manette, quatre niveaux graphiques | Reprise sans perte ni doublon |
| L9 Test public | Unreal | Dix testeurs, corrections | Critère de réussite atteint |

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
| Le tir n'est pas assez bon | Fatal | L0 et L2 sur le laboratoire, puis L3 avant la production de contenu |
| Le catalogue complet dépasse les moyens réunis | Fatal | Coût mesuré à L1 puis à L9, vagues livrables séparément, aucune promesse de date avant |
| Le rendu AAA n'est pas atteint | Fatal | L1 en premier : une minute prouvée avant toute production |
| Pilotes stylisées et monde réaliste ne se mélangent pas | Fort | Premier essai du lot L1, sous quatre éclairages |
| La météo cache les menaces | Fort | Test de repérage du Spitter sous chaque état |
| La horde paraît maigre : 25 à 30 infectés à l'écran au pic en Crise I | Fort | Tester des Walkers à demi-PV en double nombre, à menace égale |
| Trop proche de *TurretGirls* | Fort | Identité propre : réseau, Genesis, dix jours, ton. Relecture juridique avant toute vente |
| Refus d'une boutique | Fort | Règle glamour stricte, déclaration honnête du contenu, vérifier les règles de chaque plateforme |
| Noms proches de marques : *Dead Space Station*, noms d'armes réelles | Moyen | Renommer avant annonce, voir [D21](17-decisions.md) |
| Assets générés à la provenance floue | Moyen | Manifeste obligatoire |
| Équilibrage théorique faux | Moyen | L2 compare laboratoire et modèle, L3 compare Unreal et laboratoire |

## Définition de « terminé »

Ça marche dans le jeu, c'est testé, c'est lisible à la manette et à la souris, ça tient le budget de performance, c'est au niveau visuel de L1, ça respecte les réglages de gore, tenue et mouvement, la provenance est notée, le statut de la fiche est à jour. Sinon, c'est « en cours ».
