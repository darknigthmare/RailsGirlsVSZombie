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
- **Tempo**, pour Luna et les règles qui comptent les temps : au-dessus du réticule, deux traits glissent l'un vers l'autre et se rejoignent sur le temps. Tant qu'ils touchent le repère central, le tir compte ; une ligne dessous montre le bonus acquis. Rien ne clignote, avec ou sans « réduire les flashs ».
- **Générateurs** : une pastille par générateur, dans leur ordre réel de gauche à droite.
- **Alertes** : flèche sur le bord, forme propre à chaque type. Aucune étiquette ne recouvre un message ni une autre étiquette : elle s'écarte, ou se cache et laisse sa flèche. Un danger reste toujours visible.
- **Annonces des cartes** (panne, vanne, façade, marée, verrou…) : titre et détail au centre. Un danger porte un symbole et un titre rouge ; une information reste blanche. Un repère montre l'endroit, sauf si la carte trace déjà sa zone rouge. Un danger coupe le message en cours après une seconde ; une information attend son tour. Un avis ordinaire ou un objectif attend aussi, si le danger est affiché depuis moins d'une seconde. Une seule annonce peut attendre, et la même ne revient pas avant 6 s (danger) ou 14 s (information). Affichage réduit : pas de détail pour les informations. Minimal : seulement les dangers. Ce qui attend le lendemain se lit à la boutique, avec la météo.
- **Modules de tourelle**, à la boutique : la valeur actuelle puis la suivante, avec l'arme en main et les cartes prises (« Dégâts par tir : 34 → 38,1 », « Chaleur évacuée par seconde : 18 → 20,7 »). Le nombre de balles pour un Walker ne s'affiche que s'il change.
- Trois densités : complète, réduite, minimale.

## Les écrans de la slice

| Écran | Ce qu'on doit y faire en moins de 10 s |
|---|---|
| Titre | Lancer une partie |
| Réglages initiaux | Choisir gore et tenue, langue, sous-titres |
| Contenu adulte | Comprendre l'option, confirmer ses 18 ans ou continuer sans |
| Sélection | Pilote, arme, crise, avec aperçu 3D |
| Construction | Poser, tourner, valider |
| Combat | — |
| Bilan | Comprendre ce qui a coûté cher |
| Carte gratuite | Comparer trois effets |
| Boutique | Réparer d'un bouton, puis dépenser |
| Pause | Reprendre, options, abandonner |
| Résultat | Savoir pourquoi, rejouer |
| Dressing | Essayer sans charger |

**Construction** : choisir un générateur, puis un emplacement libre. Le plan montre l'emprise à l'échelle, la portée et la façade ; la fiche dit pourquoi un emplacement est refusé. `R` ou « Tourner » fait pivoter, « Valider » ou un second clic construit ([D90](17-decisions.md)).

### Inventaire

Le jeu compte 55 écrans distincts, et une quarantaine d'onglets à l'intérieur. Le chiffre de 60 de la V0.8 est abandonné ([D94](17-decisions.md)).

| Groupe | Nombre | Identifiants |
|---|---:|---|
| Démarrage et système | 7 | `first`, `adult`, `title`, `menu`, `save`, `options`, `pause` |
| Missions | 8 | `campaign`, `briefing`, `dialogue`, `ending`, `modes`, `loadout`, `result`, `coop` |
| Partie | 5 | combat (interface de tir), `report`, `card`, `shop`, `deck` |
| Collections et style | 9 | `codex`, `garage`, `showcase`, `records`, `market`, `wardrobe`, `creator`, `photo`, `keepsake` |
| Elysium | 26 | la visite, et 25 panneaux : chambres, rencontres, albums, boutiques, services, dossiers, mini-jeux |

### La vitrine des objets spéciaux

Trois onglets : armes alternatives, skins d'armes, tenues Legends. Tout se regarde en entier avant d'être gagné ([D160](17-decisions.md)).

- **La fiche** dit comment obtenir l'objet, dans les mots du catalogue, avec le compte quand il y en a un (affinité, niveau, maîtrise, défis gagnés). Si aucune condition n'est fixée, elle le dit.
- **Arme alternative** : l'héroïne à qui elle appartient, ses trois évolutions, et l'arme d'origine sur les trois mêmes barres, avec l'écart écrit ([D161](17-decisions.md)). Un bouton montre l'arme d'origine à la place.
- **Skin d'arme** : aperçu sur la tourelle, qui tourne seule, avec l'arme de son choix. Il prend la place de la peinture.
- **Tenue Legends** : l'héroïne tourne sur elle-même. Une version unique, couverte, quel que soit le style choisi.
- **Filtres** : tout, à gagner, gagnés. Le garage et le dressing ont aussi « Spécial » et « À gagner » ([D162](17-decisions.md)).
- **Annonce** : une ligne au résultat du siège, ou un message bref au menu, une seule fois. La fiche garde la marque « Nouveau » jusqu'à ce qu'on l'ouvre ([D163](17-decisions.md)).

Tant qu'une héroïne n'est pas cousue, l'écran montre une silhouette et « Préparation de… » : jamais une autre héroïne à sa place ([D164](17-decisions.md)).

### La boutique

La décision centrale du jeu y est écrite en clair :

> **Charge : 42 %. À ce rythme : 91 % au jour 10. Il manque 9 %.**

Cette ligne se met à jour au survol de chaque générateur. Elle évite au joueur de découvrir au jour 10 qu'il avait perdu au jour 4.

## Tutoriel

Pas de mode à part : le jour 1 enseigne tout, en contexte et sans pause. Viser (premier Walker), recharger (premier chargeur vide), glisser (un Walker hors d'angle), réparer (premier bilan), construire (la phrase de charge apparaît). Chaque aide ne s'affiche qu'une fois et disparaît quand l'action est faite. Les deux dernières se donnent à la boutique. Couper puis rallumer les aides les remontre toutes.

## Thèmes d'interface

Pink Apocalypse (par défaut), Military Tactical, Gothic Nightmare, Cyber Infection. Seules les couleurs et les ornements changent.

| Thème | Ornements |
|---|---|
| Pink Apocalypse | Rail rose sous les titres, boutons au coin coupé |
| Military Tactical | Équerres d'angle, hachures de pochoir, boutons à bande pleine |
| Gothic Nightmare | Cartes en ogive, losanges, filet central |
| Cyber Infection | Panneaux biseautés, trame de points, segments |

## Accessibilité

| Besoin | Réglage |
|---|---|
| Vue | Texte 100–200 %, contraste élevé, contours d'ennemis colorables, réticule personnalisable |
| Couleurs | Formes et symboles partout, trois palettes |
| Ouïe | Sous-titres avec nom et direction, légendes des 80 cris d'infectés, des 30 boss, du réseau et de la météo, radar visuel des sons, son mono, mode nuit ([D119](17-decisions.md)) |
| Motricité | Remappage total, maintien ou bascule, tir automatique, assistance de visée 0–100 %, jeu à une main |
| Mouvement | Secousses 0–100 %, champ de vision 40–80°, mouvements réduits, flou coupé |
| Photosensibilité | Flashs réduits, avertissement au démarrage |
| Cognition | Vitesse de jeu 70–100 % en solo, objectifs et charge rappelés en pause |
| Contenu | Gore et tenue séparés, phobies : insectes et rats remplacés par des formes simplifiées |

### Contenu adulte

- Une seule question, au premier lancement, après les réglages. « Continuer sans » y répond, et elle ne revient pas.
- L'interrupteur est dans Options, page Contenu. L'activer ouvre la page de confirmation ; le bouton « Activer » reste gris tant que la case « J'ai 18 ans ou plus » n'est pas cochée. Le couper ne demande rien et rhabille tout de suite.
- La page dit aussi ce qui ne change jamais : ni nudité, ni acte sexuel, ni lien avec la violence, ni effet sur le score.
- « Remettre cette page à zéro » coupe l'option. Une sauvegarde importée ne l'active jamais : elle vit dans les réglages de l'appareil.
- Une tenue montrée couverte porte la mention « Version couverte » au dressing, en boutique, au butin et dans le studio.

Règle complète : [page 10](10-costumes-glamour.md#contenu-adulte).

Aucun réglage de confort ne réduit les récompenses. La vitesse réduite et l'assistance forte séparent seulement les classements.

## Écrans tactiles

Concerne la version web sur mobile et, plus tard, la Switch 2 en mode portable. Zones de pouce de 52 px au minimum, réglables. Tir automatique par défaut. En portrait, le jeu demande de tourner l'appareil. Aucun panneau ne recouvre le champ de tir pendant le combat : un cercle de 15 % de la hauteur reste libre autour du viseur ([D232](17-decisions.md)). « Arme » et « Esquive » n'apparaissent que si l'équipement les donne : plateforme, arme achetée ou carte ([D188](17-decisions.md)).

Intégré dans une autre page, le jeu peut se voir refuser les téléchargements. La photo s'affiche alors en grand, à enregistrer par appui long ou clic droit, et la sauvegarde s'exporte et s'importe aussi en texte.

## Langues

Français et anglais au lancement, japonais ensuite. Textes par clés, 30 % de place en plus prévue. Les noms de cartes, armes et costumes restent en anglais dans toutes les langues ; leurs descriptions sont traduites.
