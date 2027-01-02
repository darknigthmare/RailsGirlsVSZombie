// Tenues : lit une recette, choisit la variante du niveau, garantit la sous-couche opaque, ajoute la signature de l'héroïne et rend l'atelier prêt à coudre.
import { bible } from '../../sim/core.js';
import { RECIPES } from '../../data/costumes.js';
import { LEGENDS } from '../../data/legends.js';
import { LEGENDE } from './legende.js';
import { ARMURE } from './armure.js';
import { Tailor } from './tailor.js';
import { PIECES, parse } from './pieces.js';
import { HEROES } from './heroes.js';
import { MAT, SLOT } from './shader.js';
import { FABRICS, composed, goes } from './compose.js';

export const LEVELS = ['Tactical', 'Glamour', 'Ecchi', 'Ecchi accentué'], COLOR_NAMES = ['primaire', 'secondaire', 'bordures', 'métal', 'motifs', 'émission'];
const MATTERS = FABRICS, WORDS = { latex: 'latex synthétique', tactique: 'textile tactique', metal: 'métal', holo: 'fibre holographique' };
const matters = recipe => MATTERS.filter(m => new RegExp(`\\b${m}\\b`).test(recipe)).map(m => WORDS[m] ?? m);
export const COSTUMES = Object.fromEntries(RECIPES.trim().split('\n').map(line => {
  const [id, colors, recipe] = line.split('|'), c = bible.costumes[id];
  return [id, { id, name: c.name, collection: c.collection, recipe, materials: matters(recipe), colors: colors.trim().split(/\s+/).map(h => parseInt(h, 16)) }];
}));
// Legends : hors du registre des 300, chacune réservée à son héroïne, toujours cousue en version unique.
for (const l of Object.values(LEGENDS)) l.materials = matters(l.recipe);
Object.assign(PIECES, LEGENDE, ARMURE);
const recipeOf = id => COSTUMES[id] ?? LEGENDS[id] ?? composed(id), legendary = (hero, costume) => Object.values(LEGENDS).find(l => (l.id === costume || l.name === costume) && l.hero === hero);
const byName = Object.fromEntries(Object.values(COSTUMES).map(c => [c.name, c.id])), signature = (hero, i) => byName[Object.values(bible.heroes).find(h => h.name === hero)?.outfits[i]] ?? 'C001';
// Anciens noms de tenue gardés comme raccourcis.
export const OUTFITS = { Tactical: { of: h => signature(h, 0), level: 0 }, Glamour: { of: h => signature(h, 1), level: 1 }, Cyber: { of: () => 'C081', level: 1 }, Gothic: { of: () => 'C101', level: 1 }, Maid: { of: () => 'C203', level: 1 }, Summer: { of: () => 'C131', level: 2 } };
export const resolve = (hero, costume, level) => { const g = legendary(hero, costume); if (g) return { id: g.id, level: 0 }; const a = OUTFITS[costume], id = a ? a.of(hero) : COSTUMES[costume] || composed(costume) ? costume : byName[costume] ?? signature(hero, 0), l = typeof level === 'number' ? level : LEVELS.indexOf(level); return { id, level: l >= 0 && l <= 3 ? l : a?.level ?? 2 }; };

// Version Tactical : combinaison couvrante sous la tenue, complétée selon la collection.
const COVER = {
  'Bikini Squad': 'sous F latex + ceinture n tactique poches basse + gants n latex mitaines', Monokini: 'sous S latex + ceinture n tactique poches basse + gants n latex', 'Glamour Lingerie': 'sous n maille + veste P satin fermee revers low=0.96 + pantalon n satin slim + bottes n cuir y=0.36 h=0.03',
  Nightwear: 'sous n maille + veste P maille fermee zip low=0.96 + pantalon P maille rentre + bottes n cuir y=0.3', 'Bunny Squadron': 'sous n latex + short n cuir + ceinture n tactique poches basse', 'Fitness Girls': 'sous n latex + ceinture n tactique basse sans', 'Combat Maid': 'sous n latex', 'Medical Glamour': 'sous S latex', 'Evening Elegance': 'sous n maille + manches n maille u0=0.1'
};
// Signature de chaque héroïne : pièces complètes, version légère, puis pièces de la tenue qui la remplacent.
const SIGN = {
  lunettesAviateur: ['lunettes M front aviateur', 'lunettes M front aviateur', ['lunettes', 'visiere', 'casque', 'oreilles', 'coiffe', 'couronne']], epauliereRaven: ['epaulieres n M metal n=3 droite + epaulieres n M metal n=1 gauche r=0.85', 'epaulieres n M metal n=1 droite r=0.8', ['epaulieres', 'epaulettes', 'ballons', 'cape', 'peignoir']],
  visiere: ['visiere E + cables E', 'cables E', ['visiere']], capeEpaule: ['cape P M velours gauche len=0.52 g=1', 'epaulettes M', ['cape', 'capelet', 'ailes', 'peignoir', 'manteau', 'epaulettes', 'epaulieres', 'kimono']], ceintureOutils: ['ceinture n outils basse off=0.026', 'collier M engrenage', ['ceinture', 'tablier', 'kimono', 'peignoir']],
  etuiFusil: ['etui n', 'boucles M losange', ['ailes', 'cape', 'sac', 'reacteur', 'lames', 'manteau', 'peignoir']], masqueGaz: ['masqueCou n E', 'ras n clous', ['masquette', 'foulard', 'col']], briquetScene: ['briquet M', 'briquet M', []], brassardMedical: ['brassard w B droit !croix off=0.022', 'boucles B !croix r=0.008', ['brassard', 'kimono', 'peignoir', 'epaulieres']],
  bandeauSport: ['bandeau w S', 'bandeau w S', ['bandeau', 'casque', 'casquette', 'chapeau', 'coiffe', 'couronne', 'beret', 'calot', 'bonnet', 'oreilles']], microCasque: ['microcasque w', 'microcasque w', ['audio', 'casque']], canneEpee: ['canne n', 'collier M goutte B', ['fourreau', 'manteau']], droneEpaule: ['drone S', 'drone S', ['epaulieres', 'ailes', 'cape', 'reacteur']],
  hacheDos: ['hache n', 'collier M losange', ['ailes', 'reacteur', 'sac', 'lames', 'peignoir']], foulard: ['foulard F triangle', 'bandeau S noue', ['foulard', 'col', 'cravate', 'jabot', 'papillon', 'bandeau', 'casque', 'chapeau', 'couronne']], lunettesFines: ['lunettes n fines', 'lunettes n fines', ['lunettes', 'visiere', 'masquette']],
  casqueBras: ['casqueHanche w S', 'collier M ailes', ['fourreau', 'peignoir', 'kimono']], fourreau: ['fourreau n B', 'fleur F r=0.026 n=1', ['fourreau']], guitareDos: ['guitare n', 'collier M note', ['ailes', 'reacteur', 'sac', 'lames', 'cape', 'peignoir', 'traine']], jointsLumineux: ['joints E', 'joints E', []]
};
const LIGHT = new Set(['Bikini Squad', 'Monokini', 'Glamour Lingerie', 'Nightwear', 'Evening Elegance', 'Bunny Squadron']);
const DEPTH = { coeur: 1.262, droit: 1.288, v: 1.3, plongeant: 1.2, licou: 1.3, carre: 1.305, bateau: 1.338 };

// Couleur de sous-combinaison : jamais un ton de chair, qui la ferait paraître transparente.
const fleshy = c => { const [r, g, b] = [16, 8, 0].map(k => c >> k & 255), M = Math.max(r, g, b), d = M - Math.min(r, g, b); return M > 215 && d < 45 || M > 70 && r === M && d / M < 0.62 && d / M > 0.08 && (g - b) / (d || 1) > -0.55; };
const CLOTH = new Set(['bas', 'collants', 'soutif', 'culotte', 'body', 'top', 'manches', 'leggings', 'corset', 'gilet', 'combi']);
const skinny = c => { const [r, g, b] = [16, 8, 0].map(k => c >> k & 255), d = r - Math.min(g, b); return r > 110 && r >= g && g >= b && d / r > 0.13 && d / r < 0.6 && (g - b) / (d || 1) < 0.85; };
const ORDER = n => (n === 'jupe' ? 0 : n === 'tablier' ? 2 : 1);
const plain = (colors, slot) => (slot < 6 && fleshy(colors[slot]) ? [1, 0, 2].find(i => !fleshy(colors[i])) ?? 7 : slot);

// Version Tactical : aucun sous-vêtement ne se lit par-dessus la combinaison. Soutien-gorge et bustier deviennent un haut plein, une jupe ouverte se ferme, et un body sans bas reçoit un vrai short.
const BOTTOMS = ['jupe', 'short', 'pantalon', 'leggings', 'combi', 'kimono'], far = (a, b) => [16, 8, 0].reduce((s, k) => s + Math.abs((a >> k & 255) - (b >> k & 255)), 0), BUSTIER = new Set(['coeur', 'droit', 'plongeant', 'licou', 'goutte']), NOIR = 0x1a1a20;
function covered(lines, c, has) {
  const tint = s => (s < 6 ? c.colors[s] : s === 8 ? 0xf2f2f2 : NOIR), body = lines.find(a => a.name === 'body');
  for (let i = lines.length - 1; i >= 0; i--) {
    const a = lines[i];
    if (a.name === 'soutif') { if (has('top') || body) lines.splice(i, 1); else lines[i] = { ...a, name: 'top', f: new Set([...a.f].filter(f => MATTERS.includes(f))), k: {} }; }
    else if (a.name === 'body') { const { d, neck = 'coeur', back, ...k } = a.k; lines[i] = { ...a, k: BUSTIER.has(neck) ? { ...k, neck: 'rond' } : a.k, f: c.collection === 'Bunny Squadron' ? a.f : new Set([...a.f].filter(f => f !== 'queue')) }; }
    else if (a.name === 'plastron' && a.f.has('galbe')) lines[i] = { ...a, f: new Set([...a.f].filter(f => f !== 'galbe')) };
    else if (a.name === 'jupe' && a.f.has('ouverte')) lines[i] = { ...a, f: new Set([...a.f].filter(f => f !== 'ouverte')) };
  }
  // Étoffe un peu tendue, ni métal ni nombril dessiné : le haut se lit comme un vêtement.
  lines.forEach((a, i) => { if (a.name === 'top' && !a.f.has('ample') || a.name === 'body') lines[i] = { ...a, mat: a.mat === MAT.metal ? MAT.satin : a.mat, k: { ...a.k, relax: 30 } }; });
  const over = body ?? lines.find(a => a.name === 'top');
  if (over && !BOTTOMS.some(has)) { const s = [1, 0, 2].find(k => !skinny(c.colors[k]) && !fleshy(c.colors[k]) && far(c.colors[k], tint(over.slot)) > 120); lines.push(...parse(`short ${['P', 'S', 'B'][s] ?? 'n'} tactique low=0.68${has('ceinture') ? ' sport' : ''}`)); }
  // Avec un short, l'ourlet descend à mi-cuisse et les sangles passent dessous.
  if (has('short')) for (let i = lines.length - 1; i >= 0; i--) {
    const a = lines[i], drop = f => new Set([...a.f].filter(n => n !== f));
    if (a.name === 'bas') lines[i] = { ...a, f: drop('noeuds') }; else if (a.name === 'harnais') lines[i] = { ...a, f: drop('croix') };
    else if (a.name === 'short') lines[i] = { ...a, k: { ...a.k, low: Math.min(a.k.low ?? 0.68, 0.7) } }; else if (a.name === 'sangles' && (a.k.y ?? 0.76) > 0.6) lines[i] = { ...a, k: { ...a.k, y: 0.645, n: Math.min(a.k.n ?? 2, 2) } };
  }
  // Sous un pantalon ou une veste fermée, rien des dessous ne ressort en relief.
  const shut = lines.some(a => a.name === 'veste' && a.f.has('fermee')), split = ['short', 'pantalon', 'leggings'].some(has);
  for (let i = lines.length - 1; i >= 0; i--) {
    const a = lines[i];
    if (split && (a.name === 'portejarretelles' || a.name === 'jarretiere') || shut && a.name === 'corset') lines.splice(i, 1);
    else if (split && a.name === 'bas' && a.f.has('noeuds')) lines[i] = { ...a, f: new Set([...a.f].filter(f => f !== 'noeuds')) };
    else if (split && a.name === 'veste' && a.f.has('queuedepie')) lines[i] = { ...a, f: new Set([...a.f].filter(f => f !== 'queuedepie')) };
  }
  // Jambes d'une combinaison courte : un bas opaque prend la suite.
  const suit = lines.find(a => a.name === 'combi'); if (suit?.k.low > 0.2 && !['bas', 'collants', 'leggings', 'pantalon', 'sous'].some(has)) lines.push(...parse('bas n latex nus'));
  // Une même teinte claire du cou aux pieds se lirait comme un corps nu : gants et bas changent alors de couleur.
  const cloth = over ?? suit, same = a => far(tint(a.slot ?? 0), tint(cloth.slot ?? 0)) < 70, low = lines.find(a => a.name === 'jupe' || a.name === 'short');
  if (cloth && far(tint(cloth.slot ?? 0), NOIR) > 170 && (!low || same(low) || low.mat === MAT.holo)) for (const n of ['bas', 'gants', 'collants']) { const i = lines.findIndex(a => a.name === n); if (i >= 0 && lines[i].slot !== undefined && same(lines[i])) lines[i] = { ...lines[i], slot: [1, 0, 2].find(k => !skinny(c.colors[k]) && !fleshy(c.colors[k]) && far(c.colors[k], tint(cloth.slot ?? 0)) > 150) ?? SLOT.noir }; }
  const sous = lines.findIndex(a => a.name === 'sous'); if (over && sous >= 0 && far(tint(over.slot), tint(lines[sous].slot)) < 90) lines[sous] = { ...lines[sous], slot: far(tint(over.slot), NOIR) > 90 ? SLOT.noir : [1, 2, 0].find(k => !skinny(c.colors[k]) && !fleshy(c.colors[k]) && far(c.colors[k], tint(over.slot)) > 120) ?? SLOT.noir };
}

// Liste des pièces portées pour une tenue, un niveau et une héroïne.
export function piecesOf(id, level, hero) {
  if (LEGENDS[id]) return [...parse(LEGENDS[id].recipe), ...parse('soutif n satin bandeau cache d=1.26 + culotte n satin c=0.35 b=0.75 dessous')].sort((a, b) => ORDER(a.name) + (a.name === 'cape') - ORDER(b.name) - (b.name === 'cape')); // la cape se pose en dernier, par-dessus les gardes
  const c = COSTUMES[id] ?? composed(id), lines = parse(c.recipe).filter(a => a.on.includes(String(level))), has = n => lines.some(a => a.name === n), extra = (text, unless = []) => { if (!unless.some(has)) lines.push(...parse(text)); };
  if (level === 0 && COVER[c.collection]) for (const b0 of parse(COVER[c.collection])) { const a = b0.name === 'sous' ? { ...b0, slot: plain(c.colors, b0.slot) } : b0, same = lines.some(b => b.name === a.name), shoes = a.name === 'bottes' && ['bottes', 'baskets', 'escarpins', 'sandales', 'geta'].some(has), over = a.name === 'ceinture' && has('jupe') || a.name === 'veste' && ['peignoir', 'manteau', 'kimono', 'chemise'].some(has) || a.name === 'pantalon' && ['jupe', 'combi', 'leggings'].some(has); if (!same && !shoes && !over && !(c.composed && lines.some(b => !goes(a.name, b.name)))) lines.push(a); }
  if (level === 0 && !has('sous') && !has('combi')) extra('sous n');
  if (level === 0) covered(lines, c, has);
  // Version Tactical : ni collants chair ni étoffe couleur de peau, la tenue doit se lire comme couverte au premier regard.
  if (level === 0) lines.forEach((a, i) => { if (!CLOTH.has(a.name)) return; if (a.slot === SLOT.skin) lines[i] = { ...a, slot: SLOT.noir }; else if (a.slot < 6 && skinny(c.colors[a.slot])) lines[i] = { ...a, slot: [0, 1, 2].find(k => !skinny(c.colors[k]) && !(['body', 'top'].includes(a.name) && lines.some(b => b !== a && ['jupe', 'short'].includes(b.name) && b.slot === k))) ?? SLOT.noir }; });
  if (!['bottes', 'baskets', 'escarpins', 'sandales', 'geta'].some(has)) extra('bottes n cuir y=0.3');
  // Sous-couche : toujours là, opaque, dessinée selon le décolleté.
  if (!has('soutif') && !has('body')) { const t = lines.find(a => a.name === 'corset' && !a.f.has('sous')) ?? lines.find(a => a.name === 'top') ?? lines.find(a => a.name === 'combi'), n = t?.k.neck ?? (t?.name === 'corset' ? 'coeur' : ''), d = t?.k.d ?? DEPTH[n] ?? 1.33; lines.push(...parse(`soutif B satin ${n === 'v' || n === 'plongeant' || n === 'licou' || has('chemise') || has('kimono') ? 'plongeant' : 'bandeau'} cache d=${Math.min(1.272, d - 0.014).toFixed(3)}`)); }
  if (!has('culotte') && !has('body')) lines.push(...parse('culotte B satin c=0.35 b=0.75'));
  // Une culotte ne se porte jamais par-dessus un legging, un collant opaque ou la combinaison : elle passe dessous, ou devient un vrai short en version Tactical.
  const tights = lines.find(a => a.name === 'collants'), dark = tights && tights.slot !== SLOT.skin && !(tights.slot < 6 && fleshy(c.colors[tights.slot]));
  if (has('leggings') || has('sous') || dark) lines.forEach((a, i) => {
    if (a.name !== 'culotte') return; const shown = level === 0 && c.recipe.includes('culotte') && !['jupe', 'short', 'pantalon', 'leggings', 'combi', 'kimono', 'peignoir'].some(has);
    lines[i] = shown ? { ...a, name: 'short', f: new Set(['sport']), k: {} } : { ...a, f: new Set([...a.f, 'dessous']) };
  });
  // Le volant du corset disparaît sous une traîne ou un tablier.
  if (has('traine') || has('tablier')) lines.forEach((a, i) => { if (a.name === 'corset' && a.f.has('volant')) lines[i] = { ...a, f: new Set([...a.f].filter(f => f !== 'volant')) }; });
  const s = SIGN[HEROES[hero]?.sig]; if (s) { const text = LIGHT.has(c.collection) ? s[1] : s[0], alt = s[2].some(has); if (!alt) lines.push(...parse(text)); else if (s[1] !== s[0] && !s[2].includes(parse(s[1])[0].name) && !has(parse(s[1])[0].name)) lines.push(...parse(s[1])); }
  // Un sac se porte par-dessus la cape.
  if (has('cape')) lines.forEach((a, i) => { if (a.name === 'sac') lines[i] = { ...a, k: { ...a.k, z: 0.078 } }; });
  // Tablier et cape se posent sur la jupe : elle se coud avant eux.
  return lines.sort((a, b) => ORDER(a.name) - ORDER(b.name));
}

const NAMES = { P: 0, S: 1, B: 2, M: 3, F: 4, E: 5, primary: 0, secondary: 1, trim: 2, border: 2, glow: 5, metal: 3, pattern: 4, emission: 5, ...Object.fromEntries(COLOR_NAMES.flatMap((n, i) => [[n, i], [n.normalize('NFD').replace(/[\u0300-\u036f]/g, ''), i]])), bordure: 2, motif: 4 };
const num = v => (typeof v === 'string' ? parseInt(v.replace('#', ''), 16) : v);
const apart = (c, skin) => { const a = [16, 8, 0].map(k => c >> k & 255), b = [16, 8, 0].map(k => skin >> k & 255), hue = (a[0] - a[2]) - (b[0] - b[2]), d = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); return d < 54 && Math.abs(hue) < 38 ? a.reduce((v, x, i) => v * 256 + Math.round(x * (a[2] > a[1] + 8 && a[0] > a[1] + 20 ? [0.8, 0.46, 0.56] : [0.58, 0.62, 0.72])[i]), 0) : c; };
// h : la fiche dessinée, retouche comprise ; le teint choisi au créateur vaut pour tout le corps, et l'étoffe s'en écarte.
export function palette(id, hero, colors, h = HEROES[hero]) {
  const p = recipeOf(id).colors.slice(); if (colors) for (const [k, v] of Array.isArray(colors) ? colors.entries() : Object.entries(colors)) { const i = typeof k === 'number' ? k : NAMES[k] ?? NAMES[k.toLowerCase()] ?? Number(k), n = num(v); if (i >= 0 && i < 6 && Number.isFinite(n)) p[i] = n; }
  // Une étoffe ne doit jamais passer pour de la peau : trop proche du teint, elle s'assombrit. Un rose reste rose : le violet est réservé à Genesis.
  for (const i of [0, 1, 2, 4]) p[i] = apart(p[i], h.skin);
  return [...p, h.skin, 0x1b191e, 0xf6f2ee, h.hair[0], h.nail, 0x5f7486];
}
// Ce que chaque pièce sait des autres avant la coupe : un col haut fermé cache le col de chemise, une ceinture choisie remplace celle du pantalon.
export const flagsOf = (list, level) => ({ pele: list.some(a => a.name === 'capelet'), high: list.some(a => (a.name === 'veste' || a.name === 'manteau') && a.f.has('haut') && !a.f.has('revers') && (level === 0 || a.f.has('fermee'))), puff: list.some(a => a.name === 'ballons' || a.name === 'manches' && a.f.has('bouffantes') && (a.k.u0 ?? 0.16) < 0.12), belt: list.some(a => a.name === 'ceinture' && !a.f.has('basse')) });
export function tailorFor(id, level, hero) {
  const t = new Tailor(), c = { level, hero, id }, list = piecesOf(id, level, hero); Object.assign(t.flags, flagsOf(list, level)); // un col haut fermé cache le col de chemise
  for (const a of list) { const f = PIECES[a.name]; if (!f) throw new Error(`Pièce inconnue : ${a.name} (${id})`); f(t, a, c); }
  return t;
}
export { MAT, SLOT, SIGN, LEGENDS };
