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

**Contenu** : 2 pilotes, 3 armes, 4 infectés, 5 types de générateur, 1 carte, 1 boss, 40 cartes roguelite, 4 costumes, Crises 0 à II.

**Critère de réussite** : sur dix testeurs qui ne connaissent pas le projet, sept relancent une partie sans qu'on le leur demande, et huit expliquent correctement pourquoi ils ont perdu.

## Lots

Chaque lot se termine par un jeu qui tourne. L'ordre part des risques : d'abord savoir si c'est amusant, ensuite l'habiller.

| Lot | Livrable | Terminé quand |
|---|---|---|
| L0 Assainir | Corrections 1 à 8, tests de base | `npm test` et le build passent en CI |
| L1 Noyau | `sim/` séparé, TypeScript, pas fixe, graine | Une partie entière se rejoue à l'identique sans navigateur |
| L2 Tension | Chiffres de `classic-siege.json`, horde à budget, charge, crises | Les taux de victoire du vrai moteur restent à ±15 points de la simulation |
| L3 Ressenti | Impacts, têtes, membres, recul, sons, micro-pauses | Dix minutes de tir plaisent *sans* objectif |
| L4 Décisions | Placement, 5 générateurs, 40 cartes, verrou, prévision de charge | Deux joueurs font des parties visiblement différentes |
| L5 Final | Judgment guidé, Executioner en trois phases | Aucune mort jugée injuste sur dix essais |
| L6 Pilotes | Ashley et Raven : modèles, kits, 60 répliques chacune | Reconnaissables en silhouette |
| L7 Carte | Dead Downtown modélisé, bus, néon | Tient le budget de performance |
| L8 Confort | Sauvegarde, options, accessibilité, manette | Reprise sans perte ni doublon |
| L9 Test public | Preview, dix testeurs, corrections | Critère de réussite atteint |

**Porte.** Tant que L9 n'est pas franchi, on ne produit ni QG, ni campagne, ni DLC. Cette bible les décrit pour que la slice ne les empêche pas.

Ensuite : acte I et Elysium réduit, puis bestiaire et arsenal par familles, actes II à V, modes, coop, DLC.

## Quantités

Les grands nombres de l'archive sont des plafonds de catalogue, pas des engagements.

| Contenu | Slice | Version 1.0 raisonnable | Catalogue |
|---|---:|---:|---:|
| Héroïnes | 2 | 8 | 20 |
| Armes | 3 | 20 | 60 |
| Plateformes | 1 | 6 | 20 |
| Infectés | 4 | 24 | 80 |
| Boss | 1 | 8 | 30 |
| Cartes de jeu (lieux) | 1 | 6 | 20 |
| Cartes roguelite | 40 | 120 | 200 |
| Costumes | 4 | 40 | 300 |
| Clips d'animation | ~60 | ~600 | 4 401 |

La colonne 1.0 est une recommandation de cette édition, à valider : elle correspond aux actes I et II, avec une fin intermédiaire.

## Risques

| Risque | Gravité | Réponse |
|---|---|---|
| Le tir n'est pas assez bon | Fatal | L3 avant tout habillage |
| Le catalogue avale l'équipe | Fatal | La porte L9 |
| La horde paraît maigre : 25 à 30 infectés à l'écran au pic en Crise I | Fort | Tester des Walkers à demi-PV en double nombre, à menace égale |
| Trop proche de *TurretGirls* | Fort | Identité propre : réseau, Genesis, dix jours, ton. Relecture juridique avant toute vente |
| Refus d'une boutique | Fort | Règle glamour stricte, déclaration honnête du contenu, vérifier les règles de chaque plateforme |
| Noms proches de marques : *Dead Space Station*, noms d'armes réelles | Moyen | Renommer avant annonce, voir [D21](17-decisions.md) |
| Assets générés à la provenance floue | Moyen | Manifeste obligatoire |
| Équilibrage théorique faux | Moyen | L2 compare moteur réel et modèle |

## Définition de « terminé »

Ça marche dans le jeu, c'est testé, c'est lisible à la manette et au tactile, ça respecte les réglages de gore, tenue et mouvement, la provenance est notée, le statut de la fiche est à jour. Sinon, c'est « en cours ».
