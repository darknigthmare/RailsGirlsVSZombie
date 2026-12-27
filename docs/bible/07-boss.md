# 07 — Boss

## Contrat d'un boss

- **Trois phases** (quatre pour Omega), une nouvelle idée par phase, pas une nouvelle barre de vie.
- **Aucun dégât inévitable sans signal** d'au moins 1 s, sonore et visuel.
- **Une fenêtre d'ouverture** par cycle d'attaque : dégâts pleins. Hors fenêtre, 40 % des dégâts passent.
- **Le boss menace le réseau**, pas seulement la pilote. En assaut final, les générateurs sont coupés : ils deviennent des appâts qu'on peut sacrifier, et ne rechargent plus la super-arme ([D205](17-decisions.md)).
- **Coop** : plus d'objectifs simultanés, pas plus de PV au-delà de +40 % par joueur. Toutes les 17 s, un appendice de plus par équipière sort près d'un générateur ; abattu dans les 10 s, il ne frappe pas et le boss perd 0,6 % de ses PV ([D203, D222](17-decisions.md)).
- **Enrage** à 180 s : l'arène se referme, le joueur le voit venir dès 150 s.

PV cibles : 30 000 au chapitre 1, +3 000 par chapitre, Omega 100 000 répartis sur quatre phases. Les PV montent avec la racine carrée du multiplicateur de crise.

## B001 — Executioner *(slice)*

Bourreau de Blackgate enfermé avec ses condamnés, trois mètres de haut, cagoule fondue au visage, hache taillée dans une porte de cellule. **Il ne court pas après la pilote : il vient éteindre les générateurs, un par un.**

| Phase | PV | Attaques | Signal | Ouverture |
|---|---:|---|---|---|
| I. La sentence | 40 % | *Charge* vers un générateur. *Couperet* : onde au sol sur une moitié du rail | Traîne sa hache 1,5 s, étincelles | Hache coincée 3 s après la charge |
| II. Les barreaux | 35 % | Arrache une épave et s'en fait un bouclier. Appelle 4 Walkers enchaînés | Rugissement, bras gauche levé | Bouclier brisé (3 000 dégâts) : à genoux 5 s |
| III. La rage | 25 % | Cagoule arrachée, vitesse ×1,5, *Triple couperet* | Trois respirations, une par coup | Après le troisième coup, 4 s, visage exposé (×2,5) |

**Ce qu'il teste** : le déplacement (I), le choix de cible (II), le sang-froid (III).
**Mort** : il s'effondre en travers du rail, la hache reste plantée. **Récompenses** : tenue C233 *Black Ops*, livrée *Warden Black* ([D62](17-decisions.md)), trophée, entrée de codex.
**Durée simulée** : 66 à 118 s en Crise 0, 78 à 125 s en Crise I, selon le profil et l'arme.

## Les 29 autres

| ID | Boss | Arène | Phase I | Phase II | Phase III | Ce qu'il demande |
|---|---|---|---|---|---|---|
| B002 | Warden | M005 | Avance derrière un bouclier | Ouvre les cellules : renforts | Lâche le bouclier, frappe vite | Viser les pieds |
| B003 | Butcher | M003 | Poursuit le long du rail | Change d'étage par l'escalator | Lance ses crochets, attire la plateforme | Bouger sans cesse |
| B004 | General | M004 | Ordonne sans combattre | Blinde sa garde | Dirige l'artillerie sur le réseau | Tuer les officiers |
| B005 | Patient Zero | M002 | Imite un survivant | Appendices par les bouches d'aération | Cœur exposé, soigné par ses copies | Ne pas tirer trop tôt |
| B006 | Goliath | Alternative | Plaques, charge | Plaques tombées, il les lance | Rage, sol qui s'ouvre | Démonter dans l'ordre |
| B007 | Hydra | Alternative | Trois têtes | Toute tête coupée repousse sauf brûlée | Attaques simultanées | Feu |
| B008 | Split King | Alternative | Un corps | Quatre corps, PV communs | Fusion instable | Équilibrer les dégâts |
| B009 | Regenerator Prime | M018 | Se soigne au froid | Mute à chaque soin | Soin continu, noyau chaud | Couper les tuyaux de cryo |
| B010 | Flesh Titan | M010 | Frappe les passerelles | Dévore le décor | Remplit l'arène | Reculer utile |
| B011 | Cerberus | M015 | Trois chiens séparés | Meute coordonnée | Fusion en un | Les blesser ensemble |
| B012 | Plague Bear | M016 | Charges dans la brume | Se couvre d'écorce | Rage, brume levée | Écouter |
| B013 | Raven King | M006 | Vol, plumes | Essaim-écran | Plongeons, ailes brûlées | Anticiper l'ombre |
| B014 | Crocodile Alpha | M009 | Sous l'eau | Fait monter le niveau | Détruit les rails un par un | Vider le bassin |
| B015 | Brood Beast | Alternative | Protège ses œufs | Rejetons | Migre vers un générateur | Œufs ou mère |
| B016 | Mother | M017 | Nid dans la crypte | Chante : les morts se lèvent | Se referme sur son nid | Interrompre le chant |
| B017 | Parasite Queen | Alternative | Contrôle des hôtes | Cocons sur les générateurs | Prend une tourelle | Libérer sans détruire |
| B018 | Hive Heart | Alternative | Quatre nœuds | Pulsations en rythme | Cœur ouvert entre deux battements | Tirer au tempo |
| B019 | Flesh Tower | Alternative | Grandit | Appendices par étage | Penche, puis tombe | Choisir où elle tombe |
| B020 | Worm | M019 | Surgit selon les vibrations | Avale un rail | Zones mouvantes | S'arrêter |
| B021 | Iron Corpse | M007 | Locomotive infectée | Freins sabotés, wagons détachés | Corps sorti de la chaudière | Surchauffer |
| B022 | Lazarus | M012 | Meurt vite | Revient avec votre arme | Revient avec votre signature | Se battre contre soi |
| B023 | Cyber Tyrant | Alternative | Boucliers à code couleur | Drones | Pirate le HUD | Jouer sans interface |
| B024 | War Machine | M013 | Modules d'arme | Modules arrachés, réutilisables | Autonome, tire sur tout | Désarmer |
| B025 | Prototype X | Alternative | Observe | Copie la réponse la plus utilisée | Se spécialise | Changer d'habitude |
| B026 | Behemoth | Alternative | Approche au loin, 90 s | Chaque pas détruit un secteur | Au contact | Ralentir l'inévitable |
| B027 | Leviathan | M014 | Vagues | Attaque les quais | Émerge entre les grues | Laisser tomber les conteneurs |
| B028 | Colossus | M011 | Boit le réacteur | Perturbe la gravité | Surcharge | Doser l'énergie |
| B029 | Apocalypse | Alternative | La horde entière est le boss | Mute par vagues | Se rassemble | Vider l'écran |
| B030 | Omega | M020 | Nœuds aux quatre secteurs | Appendices, mémoire des boss vaincus | Noyau parlant, puis IV : Last Hope | Tout ce qu'on a appris |

**Stalker Prime** (M008) est une variante d'élite de Z076, pas un trente et unième boss : 12 000 PV, invisible, l'arène est noire. On le repère au battement de cœur et aux flaques.

**Behemoth, ses pas** : un pas rase tous les générateurs de son tiers de rail, annoncé 2,6 s avant ; un genou brisé l'annule. L'annonce compte ceux qui tombent vraiment ([D206](17-decisions.md)).

**Boss alternatifs** : ils servent aux missions secondaires, au Boss Rush et à la route secrète (Hive Heart, Prototype X, Parasite Queen).

**Ordre de production** : Executioner (humanoïde), Goliath (plaques), Hive Heart (fixe, rythmé), Omega (final). Ces quatre-là couvrent toute la technique.

## B030 — Omega

Le Collectif n'a pas de visage, alors il emprunte ceux qu'il connaît. En phase II, il rejoue une attaque de chaque boss que *ce* joueur a mis le plus de temps à battre. En phase III, il parle avec la voix d'Aurora. En phase IV, les armes ne servent plus : il faut protéger huit générateurs pendant que Last Hope monte à 100, avec les vingt pilotes à la radio, une par une.

## Boss Rush

Premier boss à 11 800 PV, puis +700 à chaque suivant : une arme de départ bien jouée doit pouvoir finir la série de cinq. Portée des armes courtes pendant l'assaut : D69. Patient Zero soigné deux fois par un tir trop pressé affiche un conseil : attendre qu'il se découvre.

Séries de 5, 10, 20 ou 30. Un entraînement par phase est ouvert dès la première rencontre finie face à un boss, perdue ou gagnée (D81). Une boutique tous les trois boss. Records locaux par taille de série et par crise : temps et générateurs sauvés (D212).

## État de l'apparence

| Sujet | État | Preuve |
|---|---|---|
| 30 corps de boss et Stalker Prime | fait | `render/bosses/B0xx.js`, `tests/bossbodies*` |
| Une entrée en scène par boss | fait | `render/bosses/entrances.js` |
| Changement visible à chaque phase | fait | lecture de `stage` ou des parties perdues dans chaque fiche |
| Une mort propre à chaque boss | fait | `die` ou état `dead` dans chaque fiche, vue aussi à gore 0 |
