// Les 80 morceaux : 20 cartes, 15 thèmes de boss, 10 pour Elysium, 5 menus, 30 pour le rythme. Chacun a sa tonalité, son tempo, sa mesure, ses timbres et son motif écrit à la main.
// Ligne : id | titre | bpm | tonalité (note MIDI de la basse) | gamme | accords (degrés, un par mesure) | motif sur deux mesures (degré/durée en pas, _ = silence) | pouls | basse | batterie | guitare | voix | cordes
//   pouls, basse, guitare : timbre:figure. Batterie : kit:rythme. Le nombre de pas par mesure vient du rythme (16, 12, 14 ou 20).
export const SCALES = { mineur: [0, 2, 3, 5, 7, 8, 10], dorien: [0, 2, 3, 5, 7, 9, 10], phrygien: [0, 1, 3, 5, 7, 8, 10], harmonique: [0, 2, 3, 5, 7, 8, 11], oriental: [0, 1, 4, 5, 7, 8, 10], locrien: [0, 1, 3, 5, 6, 8, 10], majeur: [0, 2, 4, 5, 7, 9, 11], lydien: [0, 2, 4, 6, 7, 9, 11], mixolydien: [0, 2, 4, 5, 7, 9, 10], hongrois: [0, 2, 3, 6, 7, 8, 11], hirajoshi: [0, 2, 3, 7, 8], blues: [0, 3, 5, 6, 7, 10], double: [0, 1, 4, 5, 7, 8, 11], tons: [0, 2, 4, 6, 8, 10], diminue: [0, 2, 3, 5, 6, 8, 9, 11], melodique: [0, 2, 3, 5, 7, 9, 11] };
// Rythmes : [grosse caisse, caisse claire, charley, percussion].
export const GROOVES = {
  marche: ['x...x...x...x...', '....x.......x...', '..x...x...x...x.', '..............x.'], route: ['x.....x.x.......', '....x.......x...', 'x.x.x.x.x.x.x.x.', '...x......x.....'], lourd: ['x.........x.....', '........x.......', 'x...x...x...x...', '....x......xx.x.'], galop: ['x.xxx.xxx.xxx.xx', '....x.......x...', 'x...x...x...x...', '................'],
  casse: ['x.....x...x.....', '....x..x.x..x...', 'x.x.x.x.x.x.x.x.', '..............xx'], jungle: ['x.x.......xx....', '....x..x.x..x..x', 'xxx.xxx.xxx.xxx.', '..x...........x.'], trap: ['x......x..x.....', '........x.......', 'x.xxx.x.xxxxx.xx', '....x.....x...x.'], tango: ['x.....x.x...x...', '......x.....x.x.', '....x.......x...', 'x.......x.x.....'],
  tribal: ['x..x..x...x.x...', '....x.......x..x', '..x...x...x...x.', 'x.xx..x.xx.x..x.'], tenu: ['x...............', '........x.......', '....x.......x...', '..........x.....'], disco: ['x...x...x...x...', '....x.......x...', 'x.xxx.xxx.xxx.xx', '......x.......x.'], pas: ['x...............', '................', '....x.......x...', '........x.......'],
  reggae: ['........x.......', '........x.......', '..x...x...x..xx.', '....x.......x...'], militaire: ['x.......x.......', 'x..xx.x.x..xx.xx', '....x.......x...', '................'], bossa: ['x..xx..xx..xx..x', '...x..x...x..x..', 'x.x.x.x.x.x.x.x.', '..x.......x.....'], blast: ['x.x.x.x.x.x.x.x.', '.x.x.x.x.x.x.x.x', 'x...x...x...x...', '............x...'], syncope: ['x..x......x..x..', '....x.......x...', '..x.x.x...x.x.x.', '.x.......x......'],
  valse: ['x...........', '....x...x...', '..x...x...x.', '..........x.'], sixhuit: ['x.....x..x..', '......x.....', 'x.x.x.x.x.x.', '...x.....x..'], roulis: ['x.....x.....', '............', '...x.....x..', '..........x.'], boiteux: ['x.....x...x...', '....x.......x.', 'x.x.x.x.x.x.x.', '.......x......'], sept: ['x...x..x..x...', '......x.....x.', 'x.x.x.x.x.x.x.', '...x.....x....'], cinq: ['x.......x...x.......', '....x.......x...x...', 'x.x.x.x.x.x.x.x.x.x.', '......x.......x.....'], cinqLent: ['x.........x.........', '..........x.........', '....x...x...x...x...', '................x.x.'],
};
// Figures : chiffre = degré ajouté à la fondamentale de l'accord, a–c = 10 à 12, . = silence, - = tenue.
export const FIGURES = {
  // basses
  croches: '0.0.0.0.0.0.0.0.', octave: '0.7.0.7.0.7.0.7.', galope: '0.00' + '0.00' + '0.00' + '0.00', ronde: '0---------------', blanche: '0-------4-------', contre: '..0...0...0...0.', marchante: '0---2---4---5---', syncopee: '0--0--7---0-4-0-', saccade: '0..0..0..7..0...', profonde: '0-----..0-....4-', funk: '0..0.7..0.4.7.6.', tangoB: '0-----4-0---4---', dub: '0-..0-2-........', roule: '0000000000000000', acidB: '0.07.0.30.7.0.45', pied: '0-....0-0-..4-..',
  // arpèges
  monte: '0.2.4.7.0.2.4.7.', descend: '7.4.2.0.7.4.2.0.', seize: '0247420702474207', trois: '0..2..4..7..4.2.', vague: '0.4.7.9.b.9.7.4.', goutte: '7.......4.....2.', sonar: '0...............', morse: '0.00..0.0000..0.', duo: '0.7.....2.9.....', sauts: '0...9...4...b...', perle: '..7.4...9.7.....', horloge: '7...7...4...7...', rafale: '0000....4444....', etoile: '0.9.4.b.2.7.4.9.', tremble: '0202020202020202', accords: '0...0.....0.....',
  // guitares
  tenue: '0---------------', chug: '0.00..0.00..0.0.', galopG: '0.000.000.000.00', contretemps: '....0-......0---', riff: '0--0--0-..3-2-0-', coups: '0-..........0-0-', deux: '0-------0-------', ska: '..0...0...0...0.', pique: '0..4..7..4..2...', mur: '0-----0-----0---', reponse: '........0-2-3-0-', hache: '0...0...0.0.0...', rouleau: '0.4.7.4.0.4.7.4.', vide: '................',
};
const RAW = `
M001|Néon rose, trottoir sud|112|40|mineur|0 0 2 -1 0 0 3 5|0/6 2/2 4/8 3/4 2/4 -1/8|saw8:monte|reese:croches|synth:marche|power:contretemps|aah|strings
M002|Code rouge, sixième jour|96|41|harmonique|0 0 5 4 0 3 5 4|4/3 4/3 5/2 4/8 _/4 2/4 1/4 0/4|bell:horloge|sub:ronde|industrial:lourd|clean:pique|ooh|tremolo
M003|Soldes fanés|118|43|majeur|0 5 3 4 0 5 1 4|4/2 5/2 4/4 2/8 1/2 2/2 4/4 -1/8|fmkey:perle|pick:octave|synth:disco|wah:ska|eeh|strings
M004|Fréquence de police|124|38|dorien|0 0 3 0 5 5 3 4|0/2 0/2 3/4 2/2 0/2 -2/4 0/12 _/4|pulse:morse|acid:saccade|break:casse|mute:chug|aah|stacc
M005|Six lits faits au carré|84|36|phrygien|0 1 0 6 0 1 5 1|0/8 1/8 0/6 -1/2 -3/8|tick:horloge|growl:blanche|industrial:lourd|power:mur|choir|cello
M006|Dernier appel, porte 9|104|45|lydien|0 1 0 1 5 4 0 1|7/4 6/4 4/8 3/4 4/2 2/2 1/8|harp:vague|sub:profonde|synth:route|clean:rouleau|ooh|strings
M007|Trois cents passagers|138|40|mineur|0 0 0 0 5 5 6 6|0/2 2/2 3/2 4/2 4/4 3/2 2/2 0/2 2/2 1/2 0/2 -1/4 0/4|stacc:roule|reese:galope|industrial:galop|mute:galopG|aah|brass
M008|Dans le noir, compter|66|35|locrien|0 0 1 0 0 0 4 1|0/12 _/4 3/10 1/6|musicbox:sonar|sub:pied|taiko:pas|scream:vide|mmh|cello
M009|Eaux hautes|92|42|blues|0 0 2 0 3 2 0 4|0/3 1/3 2/3 3/3 2/4 _/4 4/4 3/2 2/2 0/4|glass:goutte|upright:dub|trap:trap|wah:reponse|ooh|tremolo
M010|La torchère|146|38|oriental|0 1 0 1 3 1 0 6|4/2 3/2 2/2 1/2 0/8 1/2 2/2 3/2 1/2 0/8|saw8:rafale|acid:acidB|industrial:marche|power:riff|aah|brass
M011|Bleu Tcherenkov|108|47|tons|0 2 0 1 3 2 1 0|0/6 2/6 4/8 3/6 5/6|chip:etoile|fmbass:syncopee|glitch:syncope|clean:trois|eeh|pad
M012|Comme prévu|76|44|hongrois|0 0 4 0 5 4 3 0|2/4 3/4 2/4 0/4 6/10 5/6|piano:trois|sub:ronde|lofi:tenu|cello:tenue|ooh|strings
M013|Acier et sodium|128|36|phrygien|0 0 0 0 5 6 0 1|0/4 0/2 0/2 1/4 0/4 3/4 1/4 0/8|brass:hache|growl:croches|march:militaire|power:coups|choir|brass
M014|Les grues parlent|88|40|dorien|0 6 3 4 0 6 5 4|0/6 2/3 4/3 6/9 5/3|accordion:sixVagues|sub:sixRonde|taiko:roulis|clean:sixArp|aah|cello
M015|Un village sans murs|80|45|mineur|0 2 6 3 0 5 6 0|4/6 3/2 2/4 1/4 2/6 0/2 -1/8|musicbox:duo|upright:marchante|brush:tenu|clean:pique|mmh|flute
M016|La forêt pense|72|42|dorien|0 0 1 6 0 0 3 6|0/10 1/2 2/4 0/8 -2/8|harp:perle|sub:pied|taiko:tribal|cello:deux|ooh|flute
M017|Roses noires|90|38|harmonique|0 3 4 0 5 1 4 0|0/4 2/2 4/6 5/4 4/2 2/6|bell:sixArp|organ:sixCroche|rock:valse|power:sixCoup|choir|strings
M018|Personne ne répond|60|41|mineur|0 5 0 3 0 5 2 4|7/12 4/4 5/10 _/6|glass:sauts|sub:ronde|brush:pas|strings:tenue|aah|pad
M019|Soleil blanc|100|40|double|0 1 0 1 3 1 6 0|0/2 1/2 2/3 1/1 0/4 _/4 4/2 3/2 2/2 1/2 0/8|oud:morse|pick:tangoB|latin:tribal|oud:rouleau|eeh|stacc
M020|Tenir ensemble|132|38|mineur|0 5 2 6 3 0 5 4|0/6 2/6 4/4 3/12 _/4|saw8:seize|reese:croches|rock:route|power:mur|choir|strings
B01|La sentence|100|37|phrygien|0 0 1 0 0 0 6 1|0/4 _/4 0/2 1/2 0/4 -2/8 _/8|cello:hache|growl:pied|industrial:lourd|power:coups|choir|brass
B02|Cinq crochets|152|41|blues|0 0 3 0 4 3 0 0|0/2 2/2 3/1 2/1 0/2 5/4 4/4 3/2 2/2 0/4 _/8|pizz:monte|acid:acidB|rock:galop|mute:chug|hey|stacc
B03|Le chant de la crypte|78|45|harmonique|0 5 3 4 0 1 4 4|7/6 6/3 7/3 4/6 3/3 2/3|musicbox:sixVagues|organ:sixRonde|taiko:valse|strings:tenue|aah|tremolo
B04|Plaques et béton|116|35|locrien|0 0 0 1 0 0 4 1|0/2 0/2 1/2 0/2 4/4 3/4 0/2 0/2 1/2 3/2 0/8|brass:rafale|growl:saccade|industrial:tribal|power:hache|choir|brass
B05|Trois gueules|168|40|dorien|0 0 6 6 3 3 4 4|4/2 4/2 4/2 2/2 3/4 1/4 2/2 2/2 2/2 0/2 1/8|stacc:tremble|reese:roule|break:jungle|scream:riff|hey|stacc
B06|Encore ses copies|94|44|hongrois|0 1 0 1 3 4 0 1|3/3 2/3 3/3 5/3 4/4 _/4 2/3 1/3 0/6|piano:horloge|fmbass:syncopee|glitch:casse|clean:reponse|eeh|cello
B07|Ailes brûlées|140|47|mineur|0 6 5 6 0 2 5 4|7/2 6/2 7/2 9/2 8/4 6/4 4/6 5/2 3/8|saw8:descend|reese:octave|synth:disco|scream:deux|aah|strings
B08|Sous le rail|86|33|oriental|0 0 1 1 0 0 6 1|0/7 1/7 4/4 3/3 1/7|oud:septArp|growl:septCroche|taiko:boiteux|power:septCoup|mmh|cello
B09|Locomotive|126|38|mineur|0 0 3 3 5 5 4 4|0/2 0/2 0/2 0/2 2/4 0/4 3/2 3/2 3/2 3/2 4/8|brass:seize|pick:galope|industrial:galop|mute:galopG|hey|brass
B10|Votre arme, votre signature|120|42|melodique|0 3 4 0 5 1 4 0|0/4 4/4 3/4 6/4 5/4 2/4 1/4 0/4|fmkey:etoile|fmbass:funk|glitch:syncope|wah:contretemps|ooh|strings
B11|Code couleur|134|39|tons|0 1 2 1 0 3 4 1|0/1 2/1 4/2 5/4 _/4 4/1 2/1 0/2 1/8 3/8|chip:seize|acid:octave|glitch:trap|mute:chug|eeh|hoover
B12|Quatre-vingt-dix secondes|70|31|phrygien|0 0 0 0 1 1 0 0|0/16 1/8 0/8|bell:sonar|sub:profonde|taiko:pas|power:tenue|choir|tremolo
B13|Tirer au tempo|110|43|dorien|0 0 0 3 0 0 5 3|0/2 _/2 0/2 _/2 2/4 3/4 4/2 _/2 4/2 _/2 0/8|marimba:accords|sub:contre|latin:bossa|clean:ska|mmh|pizz
B14|La horde entière|160|36|diminue|0 1 2 3 0 1 4 3|0/1 1/1 2/1 3/1 4/4 6/4 5/4 7/8 _/8|tremolo:rafale|growl:roule|rock:blast|power:riff|choir|hoover
B15|Que plus personne ne soit seul|96|38|mineur|0 5 2 4 0 5 3 0|0/8 2/8 4/8 3/8|piano:vague|organ:blanche|synth:route|scream:reponse|choir|strings
E01|Le quai, les bâches, la cafetière|82|41|majeur|0 3 1 4 0 5 3 4|2/3 4/3 5/2 4/4 _/4 1/3 2/3 4/2 0/8|piano:perle|upright:marchante|lofi:route|clean:pique|mmh|flute
E02|Atelier d'Elena|106|38|mixolydien|0 6 3 0 0 6 4 4|4/2 4/2 2/2 3/2 4/8 5/2 4/2 3/2 1/2 0/8|marimba:trois|pick:funk|latin:syncope|twang:rouleau|ooh|accordion
E03|Salle tactique|94|43|dorien|0 3 0 4 5 3 0 4|0/4 2/2 3/2 4/8 6/4 4/4 3/8|pulse:horloge|fmbass:saccade|glitch:tenu|clean:contretemps|ooh|cello
E04|Infirmerie, trois heures|64|46|lydien|0 1 5 4 0 1 2 1|4/8 6/4 5/4 2/12 _/4|glass:goutte|sub:ronde|brush:pas|harp:rouleau|aah|pad
E05|Piscine, niveau moins quatre|98|40|majeur|0 1 3 4 0 2 3 4|4/3 5/3 4/3 2/3 1/4 _/2 2/3 4/3 7/4 5/4|marimba:monte|upright:tangoB|latin:bossa|clean:ska|eeh|flute
E06|Nightclub|124|45|mineur|0 5 2 6 0 5 3 4|4/3 4/3 2/2 _/2 4/3 5/3 4/3 2/3 0/2 _/2 -1/6|saw8:contre|acid:contre|synth:disco|wah:reponse|hey|hoover
E07|Bibliothèque sous la pluie|70|44|melodique|0 3 6 2 5 1 4 0|2/6 1/2 2/4 4/4 3/4 2/2 0/2|piano:sixArp|upright:sixCroche|brush:valse|cello:tenue|mmh|strings
E08|Arcade, borne trois|150|43|majeur|0 4 5 3 0 4 3 4|0/1 2/1 4/2 7/4 5/2 4/2 2/4 3/1 4/1 5/2 4/4 1/8|chip:seize|fmbass:octave|glitch:marche|chip:duo|eeh|pulse
E09|Jardin sous les lampes|76|42|hirajoshi|0 2 0 3 1 2 4 0|4/4 3/2 2/6 _/4 3/4 2/2 1/2 0/8|harp:perle|sub:blanche|taiko:tenu|oud:pique|ooh|flute
E10|Réacteur encore tiède|58|35|hongrois|0 0 1 0 0 0 5 4|0/10 3/6 2/12 _/4|bell:sauts|sub:profonde|trap:pas|scream:vide|choir|tremolo
N01|Dead Siege|90|38|mineur|0 5 2 3 0 5 3 4|0/8 2/8 4/8 3/8|saw8:monte|reese:ronde|synth:tenu|clean:rouleau|aah|strings
N02|Garde-robe|102|45|dorien|0 3 0 3 5 3 1 4|4/2 _/2 4/2 5/2 7/4 5/4 4/2 _/2 2/2 3/2 4/8|fmkey:accords|upright:funk|lofi:syncope|wah:ska|ooh|pizz
N03|Table des opérations|86|36|phrygien|0 1 0 6 5 1 0 0|0/4 1/2 0/2 3/8 2/4 1/4 0/8|pulse:morse|sub:pied|march:militaire|cello:deux|mmh|stacc
N04|Boutique de Rose|114|43|mixolydien|0 0 3 0 1 4 0 4|2/2 4/2 5/2 4/2 6/4 4/4 5/2 4/2 2/2 1/2 2/8|harp:etoile|pick:octave|brush:disco|twang:pique|eeh|accordion
N05|Aube, vingt silhouettes|74|40|majeur|0 4 5 3 0 4 1 4|4/6 5/2 7/8 6/4 5/4 4/8|piano:vague|sub:blanche|brush:tenu|clean:rouleau|aah|strings
R01|Pink Bullet Storm|128|41|mineur|0 5 2 6 0 5 3 4|4/2 4/2 5/2 4/2 2/4 0/4 4/2 4/2 5/2 7/2 6/8|saw8:etoile|reese:octave|synth:disco|power:contretemps|aah|strings
R02|Derrière moi|92|37|phrygien|0 1 0 5 0 1 6 0|0/6 0/2 1/4 -1/4 0/6 3/2 1/8|cello:hache|growl:pied|industrial:trap|power:mur|mmh|cello
R03|Correctif en cours|172|39|dorien|0 0 3 3 5 5 4 4|0/2 4/2 3/2 4/2 6/2 4/2 3/2 2/2 0/4 2/4 -1/8|chip:seize|acid:acidB|break:jungle|mute:chug|eeh|hoover
R04|Tir de réglage|116|43|harmonique|0 3 4 0 5 3 4 4|0/4 2/2 3/2 4/6 4/2 5/4 4/4 6/8|brass:morse|organ:blanche|march:militaire|clean:coups|choir|brass
R05|Tiens bon, ma grande|104|38|mixolydien|0 3 0 4 0 3 6 4|2/2 3/2 4/4 2/2 1/2 0/4 2/2 3/2 4/2 5/2 4/8|twang:monte|pick:marchante|rock:route|twang:pique|ooh|accordion
R06|Un. Deux.|88|47|hongrois|0 0 5 4 0 1 5 4|0/2 _/6 2/2 _/6 3/6 2/2 1/8|tick:horloge|upright:dub|lofi:tenu|clean:reponse|mmh|pizz
R07|Vaccinée à la rue|140|42|blues|0 0 3 0 4 3 0 4|0/3 2/3 3/2 4/4 3/2 2/2 0/6 5/2 4/8|acid:morse|growl:funk|trap:trap|wah:riff|hey|hoover
R08|Premier rang|156|40|mineur|0 6 5 6 0 6 3 4|4/4 3/2 2/2 4/4 7/4 6/4 5/2 4/2 2/8|saw8:rafale|reese:galope|rock:galop|power:riff|aah|brass
R09|Respire, vise, encore|72|45|majeur|0 5 1 4 2 5 3 4|4/6 2/2 5/8 4/4 1/4 2/8|piano:trois|sub:ronde|brush:tenu|harp:rouleau|ooh|strings
R10|Balle de match|130|43|majeur|0 4 5 3 0 4 3 3|4/2 4/2 4/2 5/2 7/8 5/2 5/2 4/2 2/2 4/8|brass:accords|fmbass:syncopee|synth:marche|mute:galopG|hey|brass
R11|Je l'ai écrite moi-même|118|46|majeur|0 4 5 2 3 0 3 4|2/2 4/2 6/4 5/2 4/2 2/4 3/2 2/2 1/4 4/8|fmkey:vague|pick:croches|synth:route|clean:contretemps|aah|strings
R12|Quel manque de tenue|108|41|harmonique|0 0 4 4 3 0 4 0|4/4 5/2 4/2 3/2 2/2 1/4 0/6 2/2 1/8|accordion:tangoA|upright:tangoB|latin:tango|oud:reponse|eeh|cello
R13|Numéro 91, à toi|144|44|lydien|0 1 4 0 2 1 5 4|0/1 2/1 4/2 6/2 4/2 7/4 _/4 6/1 4/1 2/2 3/4 4/8|chip:etoile|acid:octave|glitch:casse|chip:duo|ooh|pulse
R14|L'hiver ne se presse pas|80|38|dorien|0 6 0 3 4 6 0 0|0/6 2/3 3/3 4/6 2/3 0/3|harp:sixArp|sub:sixRonde|taiko:sixhuit|cello:tenue|choir|flute
R15|Je conduis, tu tires|164|45|oriental|0 1 0 1 3 1 0 6|0/2 1/2 2/2 3/2 4/4 5/2 4/2 3/2 2/2 1/2 2/2 0/8|oud:tremble|pick:galope|latin:tribal|twang:galopG|hey|brass
R16|J'en ai choisi le nom|84|43|hongrois|0 5 4 0 3 5 4 4|2/7 3/7 6/4 5/3 4/7|glass:septArp|sub:septCroche|glitch:sept|clean:septCoup|ooh|tremolo
R17|Je suis la tour|136|40|lydien|0 1 0 4 5 1 3 4|4/2 6/2 7/8 6/4 8/4 7/2 6/2 4/8|saw8:vague|reese:croches|synth:route|scream:deux|aah|hoover
R18|Fleur de cerisier|96|42|hirajoshi|0 3 1 2 0 3 4 0|0/2 1/2 2/4 3/2 2/2 1/4 4/6 3/2 2/8|harp:descend|upright:blanche|taiko:syncope|oud:trois|mmh|flute
R19|Plus fort|176|40|phrygien|0 0 1 1 0 0 5 6|0/2 0/1 0/1 3/2 0/2 1/2 0/2 -1/4 0/2 0/1 0/1 4/4 3/2 1/6|mute:galopG|growl:roule|rock:blast|power:riff|hey|scream
R20|J'ai une préférence|110|47|melodique|0 1 3 4 0 5 3 4|0/4 1/4 2/4 4/4 6/6 5/2 4/8|pulse:sauts|fmbass:profonde|glitch:route|clean:pique|aah|pad
R21|Summer Paradise|122|41|majeur|0 3 4 0 5 3 1 4|4/2 2/2 4/2 5/2 4/4 _/2 2/2 3/2 1/2 3/2 4/2 2/8|marimba:etoile|pick:contre|latin:disco|clean:ska|eeh|accordion
R22|Halloween Nightmare|132|44|diminue|0 2 0 2 3 2 0 5|0/2 2/2 3/2 5/2 6/4 5/4 7/2 6/2 5/2 3/2 2/8|musicbox:seize|organ:saccade|rock:casse|scream:contretemps|choir|theremin
R23|Christmas Siege|98|43|majeur|0 3 0 4 5 3 4 0|4/4 5/2 4/2 2/8 4/4 5/2 7/2 4/8|bell:monte|organ:marchante|march:marche|strings:deux|choir|bell
R24|Valentine Apocalypse|86|46|mineur|0 5 3 6 2 5 1 4|4/2 6/2 5/2 4/2 5/8 3/2 5/2 4/2 2/2 4/8|fmkey:perle|sub:dub|trap:trap|clean:reponse|ooh|strings
R25|Course à la craie|150|38|dorien|0 0 6 6 3 3 0 4|0/2 2/2 3/4 2/2 3/2 4/4 6/4 4/2 3/2 2/4 0/4|pulse:tremble|acid:funk|break:route|wah:chug|eeh|brass
R26|Cinq temps pour Yuki et Jillian|120|42|dorien|0 3 0 6 0 3 4 4|0/6 2/4 4/6 3/4 2/6 4/4 6/6 4/4|piano:cinqArp|upright:cinqCroche|brush:cinq|clean:cinqCoup|mmh|pizz
R27|Bal des archives|94|40|harmonique|0 4 0 3 1 4 5 4|4/4 3/2 4/2 7/4 6/4 4/4 2/4|musicbox:sixVagues|pick:sixCroche|march:valse|strings:sixCoup|aah|flute
R28|Zombie Arcade|160|36|blues|0 0 0 3 0 0 4 3|0/1 _/1 0/1 2/1 3/4 4/2 3/2 2/4 0/1 _/1 5/2 4/4 0/8|chip:morse|chip:octave|glitch:galop|chip:reponse|eeh|chip
R29|Dernier rappel|126|42|mineur|0 2 6 3 0 2 5 6|0/3 2/3 4/2 4/3 3/3 2/2 6/3 5/3 4/2 2/8|saw8:trois|reese:saccade|synth:syncope|power:mur|aah|strings
R30|La cinquième note|112|38|mineur|0 5 2 3 0 5 3 0|0/4 2/4 4/4 3/4 0/2 2/2 4/2 3/2 7/8|piano:etoile|reese:octave|rock:route|power:contretemps|choir|strings
`;
Object.assign(FIGURES, { sixArp: '0.2.4.7.4.2.', sixVagues: '0..4..7..4..', sixRonde: '0-----------', sixCroche: '0...4...7...', sixCoup: '....0-..0-..', septArp: '0.2.4.7.4.2.4.', septCroche: '0..0..0.4.0...', septCoup: '0-......0-0-..', cinqArp: '0.2.4.7.9.7.4.2.4.2.', cinqCroche: '0-----4-0-..7---4-..', cinqCoup: '....0-......0-..0-..', tangoA: '0.....7.4...2...' });
const parse = m => m.split(' ').map(t => { const [d, n] = t.split('/'); return [d === '_' ? null : Number(d), Number(n)]; }), KIND = { M: 'carte', B: 'boss', E: 'elysium', N: 'menu', R: 'rythme', F: 'fin', P: 'fete' };
const read = raw => Object.fromEntries(raw.trim().split('\n').map(line => { const [id, title, bpm, key, scale, chords, motif, pulse, bass, drums, guitar, voice, strings] = line.split('|'), two = s => s.split(':'), [kit, groove] = two(drums); return [id, { id, title, kind: KIND[id[0]], bpm: Number(bpm), key: Number(key), scale, chords: chords.split(' ').map(Number), motif: parse(motif), steps: GROOVES[groove][0].length, pulse: two(pulse), bass: two(bass), kit, groove, guitar: two(guitar), voice, strings }]; }));
export const TRACKS = read(RAW);
// Les cinq fins de campagne, hors des 80 morceaux : même écriture. La cinquième note du thème y sonne enfin, sauf dans Omega Awakening, où personne ne répond.
export const FINALES = read(`
F01|Personne ne répond à la radio|56|38|locrien|0 0 1 0 0 0 4 0|0/12 _/20|glass:goutte|upright:blanche|trap:pas|scream:vide|mmh|tremolo
F02|Des trains arrivent de partout|104|43|majeur|0 4 5 3 0 4 3 4|4/3 5/3 4/2 2/8 4/3 5/3 7/2 6/4 4/4|piano:vague|upright:marchante|lofi:route|clean:rouleau|aah|accordion
F03|Genesis soigne enfin quelqu'un|72|41|lydien|0 1 4 0 5 1 4 0|2/6 4/6 6/4 4/8 1/4 2/4|harp:perle|pick:blanche|brush:tenu|harp:rouleau|choir|flute
F04|Martha rallume une rue|92|45|majeur|0 3 0 4 5 3 4 0|0/4 2/4 4/6 5/2 4/4 2/4 3/4 4/4|bell:monte|pick:croches|march:route|twang:pique|aah|brass
F05|Une chaise vide, ou non|66|40|dorien|0 6 3 0 5 6 3 0|4/8 3/4 2/4 0/12 _/4|piano:trois|upright:ronde|taiko:tenu|cello:tenue|choir|strings
`);
const FIN = { omega: 'F01', elysium: 'F02', genesis: 'F03', humanity: 'F04', lasthope: 'F05' };
// Les quatre festivals d'Elysium, instruments choisis d'après decor.music (src/meta/economy.js).
export const FETES = read(`
P01|Parasols sur le quai|110|40|majeur|0 3 0 4 5 3 1 4|4/3 5/3 4/2 2/4 4/4 7/3 6/3 4/2 2/8|clean:perle|upright:contre|latin:bossa|clean:rouleau|ooh|accordion
P02|L'orgue de Martha a pris l'eau|94|38|diminue|0 2 0 3 0 5 3 2|0/3 2/3 3/6 5/3 3/3 2/6|organ:sixVagues|upright:sixRonde|taiko:valse|organ:sixCoup|choir|theremin
P03|Vingt et un cadeaux|88|43|majeur|0 3 0 4 5 3 4 0|4/6 5/3 4/3 2/12 _/8|bell:perle|upright:blanche|brush:tenu|choir:blanche|choir|bell
P04|Des tables pour deux|84|41|majeur|0 5 3 4 2 5 1 4|4/8 2/4 5/8 4/4|piano:sixCroche|upright:sixRonde|brush:valse|strings:sixCoup|aah|strings
`);
FETES.P02.sour = 24; // orgue désaccordé : une note sur deux tire vers le haut, l'autre vers le bas, en centièmes de demi-ton
const FETE = { FEST01: 'P01', FEST02: 'P02', FEST03: 'P03', FEST04: 'P04' };
export const trackOf = id => TRACKS[id] ?? FINALES[id] ?? FETES[id];
// La chanson d'une héroïne : R01 à R20, dans l'ordre H001 à H020.
export const songOf = hero => TRACKS['R' + String(hero ?? '').slice(2)] ?? null;

// Quel thème pour quel boss : deux boss parents partagent un thème, Omega a le sien.
export const BOSS_THEME = { B001: 'B01', B002: 'B01', B003: 'B02', B011: 'B05', B004: 'B04', B006: 'B04', B005: 'B06', B008: 'B06', B009: 'B03', B016: 'B03', B013: 'B07', B017: 'B07', B014: 'B08', B020: 'B08', B021: 'B09', B024: 'B09', B022: 'B10', B025: 'B10', B023: 'B11', B028: 'B11', B019: 'B12', B026: 'B12', B027: 'B12', B018: 'B13', B015: 'B13', B007: 'B05', B010: 'B14', B012: 'B02', B029: 'B14', B030: 'B15' };
// Salle d'Elysium → morceau.
const ROOMS = [['E01', [1, 13, 15, 16, 31]], ['E02', [2, 3, 8, 20]], ['E03', [4, 5, 6, 7]], ['E04', [9, 11]], ['E05', [24, 25, 26, 27]], ['E06', [29, 30, 32]], ['E07', [14, 17, 18, 34, 35]], ['E08', [10, 28]], ['E09', [33]], ['N02', [19, 21, 22, 23]], ['E10', [12, 36]]];
const ROOM = Object.fromEntries(ROOMS.flatMap(([t, l]) => l.map(n => ['Q' + String(n).padStart(2, '0'), t])));
const MENU = { title: 'N01', home: 'N01', menu: 'N01', wardrobe: 'N02', dressing: 'N02', creator: 'N02', campaign: 'N03', map: 'N03', briefing: 'N03', loadout: 'N03', photo: 'N02', shop: 'N04', market: 'N04', credits: 'N05', victory: 'N05', elysium: 'E01', hub: 'E01' };
export const trackFor = id => trackOf(id) ? id : FETE[id] ? FETE[id] : /^end:/.test(id) ? FIN[id.slice(4)] ?? null : TRACKS[String(id).replace(/^MUS[-_:]?/, '')] ? String(id).replace(/^MUS[-_:]?/, '') : BOSS_THEME[id] ?? ROOM[id] ?? MENU[id] ?? null;
