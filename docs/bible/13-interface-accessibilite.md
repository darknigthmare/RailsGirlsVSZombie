# 13 — Interface et accessibilité

## Principe

L'écran appartient à la horde. L'interface se tient sur les bords, et tout ce qui concerne la seconde en cours est **à moins de 80 pixels du réticule**.

```
┌──────────────────────────────────────────────────────────────┐
│ JOUR 6 · 0:42                CHARGE ▓▓▓▓▓▓▓░░░ 63 %   1 240 CR│
│                                                              │
│                                                              │
│  ◄ alerte                     ( ◎ )                          │
│                              ▂▂ chaleur                      │
│                              74/100                          │
│                                                              │
│ ▣100 ▣82 ▣100 ▣34! ▣100                      [E] 6 s  [X] 80 %│
└──────────────────────────────────────────────────────────────┘
```

- **Réticule** : anneau de chaleur autour, munitions dessous.
- **Générateurs** : une pastille par générateur, dans leur ordre réel de gauche à droite.
- **Alertes** : flèche sur le bord, forme propre à chaque type.
- Trois densités : complète, réduite, minimale.

## Les écrans de la slice

| Écran | Ce qu'on doit y faire en moins de 10 s |
|---|---|
| Titre | Lancer une partie |
| Réglages initiaux | Choisir gore et tenue, langue, sous-titres |
| Sélection | Pilote, arme, crise, avec aperçu 3D |
| Construction | Poser, tourner, valider |
| Combat | — |
| Bilan | Comprendre ce qui a coûté cher |
| Carte gratuite | Comparer trois effets |
| Boutique | Réparer d'un bouton, puis dépenser |
| Pause | Reprendre, options, abandonner |
| Résultat | Savoir pourquoi, rejouer |
| Dressing | Essayer sans charger |

Au complet : 60 écrans. Démarrage 5, missions 8, combat 6, héroïnes 8, garage 6, économie 6, QG 8, collections 6, système 7.

### La boutique

La décision centrale du jeu y est écrite en clair :

> **Charge : 42 %. À ce rythme : 91 % au jour 10. Il manque 9 %.**

Cette ligne se met à jour au survol de chaque générateur. Elle évite au joueur de découvrir au jour 10 qu'il avait perdu au jour 4.

## Tutoriel

Pas de mode à part : le jour 1 enseigne tout, en contexte et sans pause. Viser (premier Walker), recharger (premier chargeur vide), glisser (un Walker hors d'angle), réparer (premier bilan), construire (la phrase de charge apparaît). Chaque aide ne s'affiche qu'une fois et disparaît quand l'action est faite.

## Thèmes d'interface

Pink Apocalypse (par défaut), Military Tactical, Gothic Nightmare, Cyber Infection. Seules les couleurs et les ornements changent.

## Accessibilité

| Besoin | Réglage |
|---|---|
| Vue | Texte 100–200 %, contraste élevé, contours d'ennemis colorables, réticule personnalisable |
| Couleurs | Formes et symboles partout, trois palettes |
| Ouïe | Sous-titres avec nom et direction, radar visuel des sons |
| Motricité | Remappage total, maintien ou bascule, tir automatique, assistance de visée 0–100 %, jeu à une main |
| Mouvement | Secousses 0–100 %, champ de vision 40–80°, mouvements réduits, flou coupé |
| Photosensibilité | Flashs réduits, avertissement au démarrage |
| Cognition | Vitesse de jeu 70–100 % en solo, objectifs rappelés en pause |
| Contenu | Gore et tenue séparés, phobies : insectes et rats remplacés par des formes simplifiées |

Aucun réglage de confort ne réduit les récompenses. La vitesse réduite et l'assistance forte séparent seulement les classements.

## Écrans tactiles

Concerne la version web sur mobile et, plus tard, la Switch 2 en mode portable. Zones de pouce de 52 px au minimum, réglables. Tir automatique par défaut. En portrait, le jeu demande de tourner l'appareil. Aucun panneau ne recouvre le champ de tir pendant le combat.

## Langues

Français et anglais au lancement, japonais ensuite. Textes par clés, 30 % de place en plus prévue. Les noms de cartes, armes et costumes restent en anglais dans toutes les langues ; leurs descriptions sont traduites.
