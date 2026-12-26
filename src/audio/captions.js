// Légendes des sons importants, pour qui n'entend pas ou joue sans le son. captionFor(nom) → { fr, en, kind, tone } ou null.
// kind : icône du radar ; tone : enemy, danger ou calm. Un son qui ne prévient de rien n'a pas de légende : trop de texte cacherait l'essentiel.
import { bible } from '../sim/core.js';
import { intent } from './bosses.js';
import { SAME } from './effects.js';

const table = text => Object.fromEntries(text.trim().split('\n').map(l => { const [id, fr, en] = l.split('|'); return [id, [fr, en]]; }));
// Signal de chaque infecté : ce qu'on entend avant l'attaque.
export const FOE = table(`Z001|râle grave|low groan
Z002|souffle haletant|panting breath
Z003|raclement au sol|scraping on the ground
Z004|gémissement traînant|dragging moan
Z005|cri bref, deux fois|short cry, twice
Z006|gargouillis épais|thick gurgle
Z007|ongles sur le métal|nails on metal
Z008|longue inspiration|long intake of breath
Z009|mastication|chewing
Z010|os qui craquent, réveil|bones cracking, waking up
Z011|radio de police|police radio
Z012|matraque sur bouclier|baton on shield
Z013|ordre aboyé|barked order
Z014|bip de visée|targeting beep
Z015|souffle sous masque, hache|masked breath, axe
Z016|coups sur un tuyau|banging on a pipe
Z017|fiole qui tinte|clinking vial
Z018|respirateur qui siffle|hissing respirator
Z019|moniteur qui s'emballe|racing heart monitor
Z020|chaînes tendues|chains pulled tight
Z021|pas très lourds, grondement|very heavy steps, growl
Z022|goitre qui gonfle|throat sac filling
Z023|ventre qui gargouille|belly rumbling
Z024|carapace qui racle|shell grinding
Z025|muscles qui se tendent|coiling to leap
Z026|tentacule qui se tend|tendril winding up
Z027|corps qui se fend|body splitting
Z028|chair qui se referme|flesh knitting
Z029|terre qui gronde|rumbling earth
Z030|voix humaine, puis fausse|human voice, then wrong
Z031|aboiements brisés|broken barking
Z032|hurlement de loup|wolf howl
Z033|couinements en nappe|swarm of squeaks
Z034|croassements|cawing
Z035|cliquetis d'écholocation|echolocation clicks
Z036|sabot qui gratte|hoof scraping
Z037|rugissement d'ours|bear roar
Z038|hennissement|neighing
Z039|bulles, puis grondement|bubbles, then a growl
Z040|bourdonnement|buzzing
Z041|flammes qui enflent|flames swelling
Z042|glace qui se fend|ice cracking
Z043|gaz qui fuit, toux|leaking gas, coughing
Z044|arcs électriques|electric arcs
Z045|compteur Geiger|Geiger counter
Z046|acide qui ronge|acid eating through
Z047|spores qui éclatent|bursting spores
Z048|parasite qui grouille|parasite squirming
Z049|cristal qui chante|singing crystal
Z050|bip de plus en plus rapide|beeping, faster and faster
Z051|parasites numériques|digital glitch
Z052|servomoteurs|servo motors
Z053|quatre bras qui fendent l'air|four arms swinging
Z054|deux voix à la fois|two voices at once
Z055|galop|galloping
Z056|voix mêlées|merged voices
Z057|même cri, trois fois|same cry, three times
Z058|deux notes qui se cherchent|two notes seeking each other
Z059|aboiement et machine|barking and machinery
Z060|impulsions qui montent|rising pulses
Z061|remous|churning water
Z062|sable qui file|running sand
Z063|souffle dans la neige|breath in the snow
Z064|feuilles, puis une branche|leaves, then a branch
Z065|pierres qui tombent|falling stones
Z066|néon qui claque, murmure|flickering light, whisper
Z067|cuve sous pression|tank under pressure
Z068|coups sous la terre|knocking underground
Z069|succion de vase|sucking mud
Z070|courant aspiré|power being drained
Z071|cri de ralliement|rallying cry
Z072|rage qui accélère|rage speeding up
Z073|clairon, ordre d'attaque|bugle, attack order
Z074|gong du bouclier|shield gong
Z075|métal qu'on traîne|metal dragging
Z076|battement de cœur|heartbeat
Z077|pas d'acier, vapeur|steel steps, steam
Z078|le sol tremble|the ground shakes
Z079|ponte|egg laying
Z080|chœur de la couronne|crown choir`);
// Marque de chaque boss, dite avant son attaque.
export const BOSS = table(`B001|hache traînée|axe dragging
B002|portes de cellule|cell doors
B003|crochets et chaînes|hooks and chains
B004|clairon|bugle
B005|voix qui supplie|pleading voice
B006|pas de géant|giant footsteps
B007|trois gorges|three throats
B008|chair qui se divise|flesh dividing
B009|glace qui se reforme|ice reforming
B010|festin|feasting
B011|trois aboiements|three barks
B012|écorce qui craque|bark cracking
B013|croassement, ailes|cawing, wings
B014|eau qui bout, grondement|boiling water, growl
B015|couvée qui s'agite|brood stirring
B016|chant de la crypte|crypt song
B017|bourdonnement de la reine|queen's buzzing
B018|battement du nid|hive heartbeat
B019|charpente qui plie|beams bending
B020|sol qui se creuse|ground hollowing
B021|sifflet de locomotive|locomotive whistle
B022|ligne plate, puis souffle|flatline, then a breath
B023|système piraté|hacked system
B024|tourelles qui pivotent|turrets turning
B025|note qui vous copie|note copying you
B026|un pas, très loin|one step, far off
B027|chant des profondeurs|song from the deep
B028|réacteur qui charge|reactor charging
B029|mille voix|a thousand voices
B030|chœur calme|calm choir`);
const ACT = { roar: ['rugissement', 'roar'], charge: ['il charge', 'charging'], slam: ['coup qui se prépare', 'heavy blow coming'], shoot: ['tir qui se prépare', 'shot coming'], call: ['appel de la horde', 'calling the horde'], shield: ['garde levée', 'guard up'], heal: ['il se soigne', 'healing'], dive: ['il plonge', 'diving'], leap: ['il prend son élan', 'about to leap'], stage: ['nouvelle phase', 'new phase'], open: ['il faiblit', 'weakened'], death: ['il s’effondre', 'collapsing'] };
const PLAIN = {
  critical: ['sirène du réseau', 'grid siren', 'gen', 'danger'], genDown: ['générateur détruit', 'generator destroyed', 'gen', 'danger'], genOff: ['générateur coupé', 'generator cut', 'gen', 'danger'], blackout: ['le réseau s’éteint', 'the grid dies', 'gen', 'danger'], board: ['agrippe sur la plateforme', 'grip on the platform', 'blast', 'danger'],
  telegraph: ['zone visée', 'area targeted', 'blast', 'danger'], warn: ['alerte', 'warning', 'blast', 'danger'], slam: ['impact lourd', 'heavy impact', 'blast', 'danger'], boom: ['explosion', 'explosion', 'blast', 'danger'], thunder: ['tonnerre', 'thunder', 'weather', 'calm'], thunderFar: ['tonnerre au loin', 'distant thunder', 'weather', 'calm'], lightning: ['foudre', 'lightning', 'weather', 'danger'],
  overheat: ['l’arme siffle : surchauffe', 'the gun hisses: overheated', 'blast', 'calm'], train: ['train qui approche', 'train approaching', 'weather', 'danger'], flood: ['l’eau monte', 'water rising', 'weather', 'danger'], bell: ['cloche', 'bell', 'weather', 'calm'], lock: ['sas verrouillé', 'airlock sealed', 'weather', 'calm'],
};
const pack = ([fr, en], kind, tone) => ({ fr, en, kind, tone });
// boss : celui de la partie, quand le nom du son ne le dit pas (« roar »).
export function captionFor(name, boss = null) {
  if (typeof name !== 'string') return null; let n = SAME[name] ?? name; if (boss && n !== name) n = n.replace('B001', boss); const [kind, id, act = ''] = n.split(':');
  if (kind === 'foe') return FOE[id] && /signal|warn|tell|wind|charge|prep|cast/.test(act) ? pack(FOE[id], id === 'Z021' ? 'brute' : id === 'Z022' ? 'spitter' : 'horde', bible.infected[id].cost >= 10 ? 'danger' : 'enemy') : null;
  if (kind === 'boss') { if (!BOSS[id]) return null; const i = intent(act || 'roar'); if (i === 'idle') return null; const [fr, en] = BOSS[id], w = ACT[i]; return pack(w ? [`${fr} : ${w[0]}`, `${en}: ${w[1]}`] : [fr, en], 'boss', ['open', 'death'].includes(i) ? 'enemy' : 'danger'); }
  const p = PLAIN[n] ?? PLAIN[name]; return p ? pack(p, p[2], p[3]) : null;
}
// Ce que la voix du navigateur prononce mal.
export const SPEECH_FIX = [[/…/g, ', '], [/[«»]/g, ''], [/’/g, "'"]];
