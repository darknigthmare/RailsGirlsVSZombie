# 03 — Combat

## Commandes

| Action | Clavier/souris | Manette | Tactile |
|---|---|---|---|
| Rail gauche/droite | Q/D ou A/D, flèches | Stick gauche | Boutons bas gauche |
| Viser | Souris | Stick droit | Glisser à droite |
| Tirer | Clic gauche | Gâchette droite | Tir auto en visant, ou bouton |
| Tir précis (zoom 1,4×) | Clic droit | Gâchette gauche | Double appui |
| Recharger | R | X | Bouton |
| Compétence active | E | Bumper droit | Bouton |
| Défense personnelle | V | B | Bouton contextuel |
| Signature | X | Les deux sticks | Bouton |
| Frein | Espace | Bumper gauche | Relâcher |
| Pause | Échap | Start | Bouton |

Tout est remappable. Aucune action n'exige de marteler une touche.

## Caméra et rail

- **CAM001 Classic Rear**, par défaut : champ vertical 55°, recul 3,8 m, hauteur 1,9 m. La pilote occupe le tiers bas de l'image et ne masque jamais le réticule.
- Alternatives : CAM002 proche (50°), CAM003 tactique large (70°, 5,5 m), CAM004/005 épaule, CAM006 première personne (65°).
- Vitesse du Rail Defender : 6 m/s, atteinte en 0,25 s, arrêt en 0,2 s. Course : 28 m.
- **La secousse ne dévie jamais le tir.** Le recul se vit sur cinq couches séparées : mécanique, plateforme, pilote, caméra, son.

**Visée** : rayon du réticule vers la scène, puis contrôle de la ligne depuis le canon. Si un obstacle gêne, le réticule se barre. Tout ce qui se voit comme un mur plein et cache un infecté jusqu'à la tête (1,6 m et plus) arrête les tirs : béton, bunkers, conteneurs, camions, wagons, mausolées, gros troncs, rochers. Voitures, murets, grillages, barbelés, toiles et poteaux minces les laissent passer (D245). Les membres comptent comme des touches valides.

## Modèle de tir

```
dégâts = base × (1 + modules) × (1 + cartes) × zone × élément × (1 − résistance)
```

| Zone | Effet |
|---|---|
| Tête | ×2 |
| Torse | ×1 |
| Bras | ×0,8, arrachable à 35 % des PV : l'attaque perd la moitié de ses dégâts |
| Jambe | ×0,8, arrachable à 35 % des PV : passage en rampant, vitesse ×0,4 |
| Point faible | ×2,5, affiché par une pulsation lumineuse |
| Plaque | Absorbe 70 % jusqu'à rupture |

**Plafonds** : critique 75 %, cadence +150 %, recharge −70 %, résistance 80 %, remises 40 %.

### Chaleur

Échelle 0–100, refroidissement 18/s. À 100, **surchauffe** : tir bloqué jusqu'à 35. Le son du canon monte d'un demi-ton tous les 20 points : on entend la surchauffe avant de la voir.

**Recharge parfaite** : une fenêtre de 0,2 s au milieu de la recharge la termine aussitôt. La manquer ne pénalise pas.

### Les trois armes de la slice

| Arme | Dégâts | Cadence | Chargeur | Recharge | Chaleur/tir | Tir continu avant surchauffe | Rôle |
|---|---:|---:|---:|---:|---:|---|---|
| W001 M60 Classic | 34 | 9,1/s | 100 | 1,8 s | 3 | 10,8 s | Régulière, pardonne tout |
| W009 Minigun Classic | 22 | 15,4/s | 200 | 2,4 s | 2,4 | 5,3 s | Rafales, nettoie les Runners |
| W017 Cryo Cannon | 95 | 2,9/s | 24 | 1,6 s | 8 | Vide son chargeur avant | Ralentit de 40 % pendant 1,5 s, givre une zone de 1,5 m |

Repères : un Walker (100 PV) tombe en 3 balles de M60 au torse, ou 2 dans la tête. Une Brute (600 PV) demande 2 s de M60 au torse.

## Ressenti

Chaque tir réussi doit produire, dans cet ordre et en moins de 100 ms : marque sur le réticule, réaction du corps, son d'impact, giclure.

| Événement | Réponse |
|---|---|
| Touche | Croix blanche, 60 ms |
| Tête | Croix rose (losange ambre pour un point faible), « clac » aigu, recul du buste |
| Mort | Croix pleine, micro-pause de 20 ms, crédit qui s'envole vers le compteur |
| Brute abattue | Micro-pause de 60 ms, sol qui tremble, poussière |
| Surchauffe | Sifflement, vapeur, canon rougi, réticule barré |
| Générateur critique | Sirène courte directionnelle, bord d'écran orienté |

Micro-pauses et secousses se règlent de 0 à 100 %.

**Combo** : une élimination toutes les 2,5 s l'entretient. À 10, 25, 50 et 100, la musique gagne une couche : percussions, arpège aigu, cuivres, puis chœur scandé. Elles se retirent une par temps quand il se rompt ([D195](17-decisions.md)). Le combo nourrit la jauge de signature, pas les crédits, pour ne pas punir les joueurs prudents.

## Éléments

Huit éléments : feu, glace, électricité, corrosion, plasma, gravité, sonique, Genesis. Un impact marque la cible 4 s. Un second élément déclenche une réaction, avec 2 s de recharge par cible.

| ID | Paire | Réaction | Effet |
|---|---|---|---|
| SYN001 | Feu + Glace | Choc thermique | +35 % de dégâts au prochain impact |
| SYN002 | Feu + Électricité | Surcharge thermique | Explosion de 2 m |
| SYN003 | Feu + Corrosion | Fragilisation | Plaques −50 % |
| SYN004 | Feu + Plasma | Éruption énergétique | Brûlure ×2 pendant 3 s |
| SYN005 | Feu + Gravité | Concentration thermique | Regroupe et embrase |
| SYN006 | Feu + Sonique | Onde incandescente | Cône de feu repoussant |
| SYN007 | Feu + Genesis | Inhibition biologique | Régénération coupée 6 s |
| SYN008 | Glace + Électricité | Cristaux conducteurs | L'arc saute à une cible gelée |
| SYN009 | Glace + Corrosion | Fragilité cristalline | Membres détachables à 50 % des PV |
| SYN010 | Glace + Plasma | Rupture énergétique | Éclats sur 3 m |
| SYN011 | Glace + Gravité | Stase gravitationnelle | Immobilise 1,5 s |
| SYN012 | Glace + Sonique | Résonance cristalline | Brise les cibles gelées sous 15 % des PV |
| SYN013 | Glace + Genesis | Suspension biologique | Retarde une mutation de 5 s |
| SYN014 | Électricité + Corrosion | Ionisation | Désactive implants et boucliers 3 s |
| SYN015 | Électricité + Plasma | Surcharge ionique | Rend 5 % de chaleur |
| SYN016 | Électricité + Gravité | Tempête gravitationnelle | Zone de 3 m, 2 s |
| SYN017 | Électricité + Sonique | Résonance électrique | Interrompt cris et invocations |
| SYN018 | Électricité + Genesis | Perturbation biologique | La cible erre 2 s |
| SYN019 | Corrosion + Plasma | Désintégration | Pas de cadavre, rien à dévorer |
| SYN020 | Corrosion + Gravité | Concentration corrosive | Flaque de 3 s |
| SYN021 | Corrosion + Sonique | Rupture de protection | Arrache une plaque |
| SYN022 | Corrosion + Genesis | Inhibition régénérative | Soins reçus −80 % |
| SYN023 | Plasma + Gravité | Singularité lumineuse | Attraction, puis explosion |
| SYN024 | Plasma + Sonique | Pulsation ionique | Repousse de 4 m |
| SYN025 | Plasma + Genesis | Purification | +35 % contre les mutants |
| SYN026 | Gravité + Sonique | Onde de compression | Plaque au sol 1 s |
| SYN027 | Gravité + Genesis | Stase organique | Fige un boss 0,5 s, une fois par phase |
| SYN028 | Sonique + Genesis | Désynchronisation | Coupe la coordination d'une meute |

Plafonds : +35 % de dégâts, −60 % de vitesse, une seule propagation. Une réaction n'en déclenche jamais une autre.

## Armes simultanées

Un emplacement principal, deux secondaires, un support. Budget de 100 points d'énergie : principal 40, secondaire 20 chacun, support 15, réserve 5. Les plateformes légères (T003, T004, T010, T012, T013, T016) n'ont qu'un secondaire.

Une secondaire automatique inflige 25 % de ses dégâts nominaux et suit une consigne : *Focus* (ma cible), *Guardian* (près des générateurs), *Crowd* (groupes), *Elite*, *Interceptor* (projectiles et volants), *Manual*. L'arme principale doit rester la source de plus de 60 % des dégâts.

### Le support

Un petit module posé derrière la tourelle, au choix, pour 15 points d'énergie. Il aide un peu, tout le temps, et ne remplace jamais un achat. Cerberus (T018) n'en porte pas. Une alimentation abîmée l'affaiblit, comme les secondaires.

| Support | Effet | Quand le prendre |
|---|---|---|
| Bras de réparation | Rend 0,35 point par seconde au générateur le plus abîmé. Ne relève jamais un générateur détruit, et reste inerte là où la réparation est interdite | On perd du réseau petit à petit |
| Échangeur thermique | L'arme principale refroidit 10 % plus vite | Arme qui chauffe |
| Bouclier d'appoint | Toutes les 15 s, un bouclier de 6 points pour la plateforme. Il ne s'accumule pas | Boss, tireurs, agrippes |

Valeurs choisies par cette édition ([D64](17-decisions.md)).

## Défense personnelle

Un infecté qui atteint la plateforme grimpe dessus. Alerte d'au moins 1,2 s avec direction, puis le joueur presse **V** pour riposter, ou maintient pour se protéger. Retour au tir en moins de 0,8 s. Deux envahisseurs au maximum. Échec : la plateforme perd 15 % de blindage et le tir est coupé 1,5 s.

**Se protéger** : après un quart de seconde de V maintenu, les dégâts reçus par la plateforme tombent de moitié et une agrippe arrivée à son terme est repoussée sans dégât. L'arme principale se tait tant que la garde dure ; les secondaires et le déplacement continuent ([D67](17-decisions.md)).

Agrippe : Walker, Runner. Bond : Leaper. Escalade : Climber. Collision : Brute, Juggernaut. Entrave : Tendril. Brouillage : Cyber Infected, Reactor Ghoul.

L'outil de chaque pilote figure sur sa [fiche](04-heroines.md). Aucune agrippe n'a de mise en scène suggestive.

## Super-armes

La super-arme est l'objectif du Classic Siege. Dans les autres modes, elle se recharge en continu : 2 points par seconde et par générateur debout, tir à 100. En assaut final, le réseau est coupé : elle se nourrit alors des dégâts portés au boss, une charge pleine pour 60 % de sa vie ([D205](17-decisions.md)).

| ID | Nom | Durée | Effet | Ce qu'on retient |
|---|---|---:|---|---|
| SW01 | Judgment | 4 s | Rayon orbital guidé | Le blanc, puis le silence |
| SW02 | Ragnarok | 8 s | Barrage d'artillerie de zone | Le sol qui se soulève en vagues |
| SW03 | Absolute Zero | 12 s | Gèle toute la carte | On tire dans des statues |
| SW04 | Thunder God | 8 s | Arcs de cible en cible | La horde devient le conducteur |
| SW05 | Solar Flare | 15 s | Zone brûlante durable | Un mur de lumière |
| SW06 | Black Hole | 10 s | Attire et broie | Les cris qui se courbent |
| SW07 | Purifier | 6 s | Annule mutations et régénération | Le vert devient cendre |
| SW08 | Iron Rain | 6 s | Barres de tungstène, perce les plaques | Un battement de tambour par impact |
| SW09 | Dead Silence | 12 s | Interrompt tout, coupe le son du monde | Seule la respiration de la pilote |
| SW10 | Last Hope | 10 s | Final de campagne et Sandbox | Voir [page 08](08-monde-campagne.md) |

Trois variantes chacune (puissance, contrôle, soutien), une seule par partie. Immunité des boss au contrôle total : ils ralentissent, ils ne s'arrêtent pas. Un tir interrompu par une déconnexion ou un crash rend sa charge.

## Duos

Débloqués à l'affinité A3 des deux pilotes, ou par une mission dédiée pour qui ignore l'affinité : celle de l'une ou de l'autre, gagnée avec les deux à bord. Une utilisation par partie. L'écran d'équipement montre ce qu'il manque. Un duo ouvert le reste ; Sandbox, Laboratoire et défis les ouvrent tous ([D190](17-decisions.md)).

| ID | Duo | Attaque | Effet |
|---|---|---|---|
| DU01 | Ashley + Raven | Pink & Black Carnage | Tir croisé, 6 s, chaque mort prolonge de 0,2 s |
| DU02 | Akira + Aurora | Cyber Goddess Protocol | Armes sans chaleur, 8 s |
| DU03 | Victoria + Bianca | Royal Skyfall | Trois frappes désignées au réticule |
| DU04 | Elena + Mei | Mechanical Maid Legion | Drones réparateurs, 15 s |
| DU05 | Jillian + Yuki | Silent Execution | Temps ralenti, cinq cibles marquées |
| DU06 | Nyx + Scarlet | Crimson Toxicity | Brume corrosive qui suit la horde |
| DU07 | Morgan + Freya | Fire & Ice | Choc thermique sur toute la ligne |
| DU08 | Rebecca + Sasha | Guardian Reactor | Bouclier de réseau, 10 s |
| DU09 | Luna + Roxanne | Apocalypse Concert | Interruption en rythme, bonus au tempo |
| DU10 | Carmen + Iris | Genesis Expedition | Révèle les points faibles, crédits ×1,5 |
