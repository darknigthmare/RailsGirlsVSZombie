// Tenue composée : une tenue de départ, des emplacements pris à d'autres tenues, des matières changées. Aucun modèle ici : seulement le texte des recettes, que outfit.js coud comme les trois cents.
// L'identifiant « T1.… » contient toute la composition. Il se range, se compare et se transmet donc comme « C001 », et un identifiant refusé par check() n'habille jamais personne.
import { bible } from '../../sim/core.js';
import { RECIPES } from '../../data/costumes.js';
import { MATURE, MATURE_ONLY } from '../../data/mature.js';
import { CLOTH, COVERAGE, HEART } from './couverture.js';

// Les 24 emplacements du chapitre 10, dans son ordre. L'ordre fait partie des codes déjà partagés : ne rien déplacer.
export const SLOTS = 'tete cheveux lunettes masque oreilles collier sousHaut haut veste torse epauleG epauleD brasG brasD gants ceinture sousBas bas jupe cuisses jambes chaussures dos deco'.split(' ');
// Les quatorze matières de l'atelier de couture (outfit.js les lit ici). Même remarque.
export const FABRICS = 'coton denim cuir latex vinyle satin dentelle maille tactique composite metal holo velours fourrure'.split(' ');
// Où va chaque pièce. Une pièce à plusieurs emplacements les occupe tous : on la prend ou on la laisse en entier.
const WHERE = {
  tete: 'casquette beret calot casque couronne chapeau bandeau bonnet coiffe voile aureole cornes antennes', cheveux: 'ruban fleur', lunettes: 'lunettes visiere', masque: 'masquette masqueCou', oreilles: 'oreilles boucles audio microcasque', collier: 'ras papillon cravate jabot collier col foulard',
  sousHaut: 'soutif', haut: 'top chemise corset', veste: 'veste manteau kimono peignoir', torse: 'plastron ventre gilet harnais bretelles echarpe', 'epauleG epauleD': 'epaulettes epaulieres ballons', 'brasG brasD': 'manches poignets bracelets gantelets cables', brasG: 'brassard', gants: 'gants', ceinture: 'ceinture noeud chaines fourreau canne casqueHanche',
  sousBas: 'culotte portejarretelles', bas: 'pantalon short leggings', jupe: 'jupe traine tablier pans', cuisses: 'bas collants cuissards holster jarretiere sangles', jambes: 'jambieres genouilleres jambarts', chaussures: 'bottes escarpins sandales baskets geta',
  dos: 'cape capelet ailes sac reacteur lames etui hache guitare', deco: 'medailles fourragere embleme roses guirlande neon bandes briquet drone joints', 'haut bas': 'combi', 'haut sousBas': 'body', 'sousHaut sousBas': 'sous'
};
const PLACE = Object.fromEntries(Object.entries(WHERE).flatMap(([s, kinds]) => kinds.split(' ').map(k => [k, s.split(' ')]))), RANK = Object.fromEntries('sous soutif culotte bas collants body top chemise corset combi leggings short pantalon veste manteau kimono peignoir jupe traine portejarretelles gilet plastron ventre harnais bretelles echarpe epaulettes epaulieres ballons'.split(' ').map((k, i) => [k, i]));
export const kinds = Object.keys(PLACE);

const WORDS = new Set([...FABRICS, ...'P S B M F E k n w h g peau lumiere uni tartan rayures pois camo etoiles damier circuit fleurs ecailles chevrons matelasse coeurs vagues flammes losanges rayuresH degrade hexa plumes petales arcenciel leopard eclairs notes neige croix os braises veines constellation courant givre brasier nacre gravure'.split(' ')]), CLOTHS = new Set([...FABRICS, 'peau', 'lumiere']);
// Une pièce écrite : son genre, ses emplacements, les niveaux où elle se porte, et sa coupe sans couleur ni matière (clé de la table de couverture).
export function read(text) {
  const w = text.trim().split(/\s+/), kind = w[0], on = w.find(x => x[0] === '@')?.slice(1) ?? '0123', side = kind === 'epaulieres' ? (w.includes('gauche') ? 'G' : w.includes('droite') ? 'D' : '') : '';
  return { kind, text: w.join(' '), on, at: kind === 'brassard' && w.includes('droit') ? ['brasD'] : side ? ['epaule' + side] : PLACE[kind], fend: kind === 'epaulieres' && !side, cut: [kind, ...w.slice(1).filter(x => x[0] !== '@' && !WORDS.has(x)).sort()].join(' ') };
}
export const SOURCES = Object.fromEntries(RECIPES.trim().split('\n').map(l => { const [id, colors, recipe] = l.split('|'); return [id, { id, colors: colors.trim().split(/\s+/).map(h => parseInt(h, 16)), pieces: recipe.split('+').map(read) }]; }));
const IDS = Object.keys(SOURCES), holds = new Map();
// Pièces d'une tenue dans un emplacement.
export function piecesAt(id, slot) { const k = id + slot; let l = holds.get(k); if (!l) holds.set(k, l = SOURCES[id]?.pieces.filter(a => a.at.includes(slot)) ?? []); return l; }

// --- Ce qui se porte ensemble ----------------------------------------------------------------------------
// Dans une même zone du corps, deux genres de pièces vont ensemble si une des trois cents tenues les associe déjà au même niveau, ou si la paire a été regardée en image et ajoutée à SEEN. Sinon ils se traversent, et la combinaison est refusée.
const ZONES = ['chemise corset body gilet plastron ventre harnais bretelles echarpe veste manteau kimono peignoir epaulettes epaulieres ballons cape capelet ailes sac reacteur lames top combi', 'manteau peignoir kimono combi pantalon short leggings jupe traine tablier pans cuissards holster jambieres genouilleres jambarts', 'veste manteau kimono peignoir chemise ballons manches gantelets brassard epaulieres poignets cables', 'casquette beret calot casque couronne chapeau bandeau bonnet coiffe voile aureole cornes antennes oreilles audio visiere lunettes masquette ruban fleur', 'papillon cravate jabot col foulard'].map(z => new Set(z.split(' ')));
export const SEEN = 'top+echarpe combi+echarpe chemise+echarpe bretelles+chemise lunettes+ruban lunettes+fleur lunettes+oreilles lunettes+aureole lunettes+coiffe lunettes+couronne lunettes+bandeau masquette+ruban masquette+fleur masquette+couronne masquette+bandeau masquette+oreilles short+genouilleres pantalon+cuissards leggings+cuissards leggings+genouilleres short+cuissards'.split(' ');
const pair = (a, b) => (a < b ? `${a}+${b}` : `${b}+${a}`), together = (a, b) => [...a.on].some(l => b.on.includes(l)), worn = new Set(SEEN.map(p => pair(...p.split('+'))));
for (const s of Object.values(SOURCES)) for (const a of s.pieces) for (const b of s.pieces) if (a !== b && together(a, b)) worn.add(pair(a.kind, b.kind));
// Regardées en image et refusées, bien qu'une tenue d'origine les associe avec une coupe faite pour : la plaque ou les poches passent au travers de l'étoffe d'une autre.
export const TORN = 'jupe+cuissards jupe+pantalon pantalon+jambarts chemise+veste combi+kimono kimono+pantalon manteau+pantalon manteau+plastron bonnet+ruban'.split(' '); for (const p of TORN) worn.delete(pair(...p.split('+')));
export const near = (a, b) => ZONES.some(z => z.has(a) && z.has(b)); // même zone du corps
export const goes = (a, b) => a === b || worn.has(pair(a, b)) || !near(a, b);
// Le tableau du chapitre 10 : pour chaque genre, ceux de sa zone qu'il refuse.
export const refusals = () => Object.fromEntries([...new Set(ZONES.flatMap(z => [...z]))].map(a => [a, kinds.filter(b => !goes(a, b))]));

// --- Ce qui est couvert ----------------------------------------------------------------------------------
// Six zones de douze points du corps : buste, ventre, dos, bassin, cuisses, jambes. La table dit, pour chaque coupe et chaque niveau, quels points sont sous l'étoffe ; elle vient des vrais patrons (tools/data/couverture.mjs).
export const COVERING = ['sousHaut', 'haut', 'veste', 'torse', 'sousBas', 'bas', 'jupe']; // l'étoffe qui habille : c'est elle qui dit si une tenue composée relève du contenu adulte
const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_', table = new Map(COVERAGE.trim().split('\n').filter(l => l).map(l => { const [cut, ...m] = l.split('#')[0].split('|'), v = m.map(s => Array.from({ length: 6 }, (_, z) => B64.indexOf(s[z * 2]) * 64 + B64.indexOf(s[z * 2 + 1]))); return [cut, [v[0], v[1] ?? v[0], v[2] ?? v[1] ?? v[0]]]; }));
const bits = n => { let c = 0; while (n) { n &= n - 1; c++; } return c; };
export function coverage(pieces, level) { const m = [0, 0, 0, 0, 0, 0]; for (const a of pieces) { const v = a.on.includes(String(level)) && !a.text.includes('resille') && table.get(a.cut)?.[level - 1]; if (v) for (let z = 0; z < 6; z++) m[z] |= v[z]; } return m.map(bits); }
// Pointe du buste et entrejambe : une étoffe assemblée couvre au moins tous les points que chacune des tenues existantes couvre à ce niveau. Sans body ni soutien-gorge choisi, la sous-couche ajoutée d'office s'en charge.
const hearts = HEART.trim().split('\n').map(s => Array.from(s, c => B64.indexOf(c))), tight = new Map(COVERAGE.trim().split('\n').filter(l => l.includes('#')).map(l => { const [a, b] = l.split('#'), k = b.split(','); return [a.split('|')[0], [0, 1, 2].map(i => hearts[Number(k[Math.min(i, k.length - 1)]) - 1])]; })), HELD = ['body', 'soutif'];
const heart = (pieces, level) => { const on = pieces.filter(a => a.on.includes(String(level))); if (!on.some(a => HELD.includes(a.kind))) return null; const m = hearts[0].map(() => 0); for (const a of on) tight.get(a.cut)?.[level - 1]?.forEach((n, i) => { m[i] |= n; }); return m; }; let cores;
const coreOf = level => (cores ??= [1, 2, 3].map(l => IDS.map(id => heart(SOURCES[id].pieces, l)).filter(m => m).reduce((a, m) => a.map((n, i) => n & m[i]), hearts[0].map(() => 63))))[level - 1];
export const adult = id => MATURE.includes(bible.costumes[id]?.collection) || MATURE_ONLY.includes(id);
const less = (a, b) => a.every((n, i) => n <= b[i]); let floors; // les tenues existantes les moins couvrantes, à chaque niveau, ordinaires puis adultes
export const floorsOf = (mature, level) => (floors ??= [false, true].map(m => [1, 2, 3].map(l => { const all = IDS.filter(id => m || !adult(id)).map(id => coverage(SOURCES[id].pieces, l)); return all.filter((a, i) => !all.some((b, j) => less(b, a) && (!less(a, b) || j < i))); })))[mature ? 1 : 0][level - 1];

// --- Une composition -------------------------------------------------------------------------------------
// { base, swaps: { emplacement: tenue ou null (rien) }, mats: { emplacement: matière } }
const HARD = new Set('plastron ventre epaulieres gantelets cuissards jambarts genouilleres casque visiere reacteur lames couronne cornes antennes aureole'.split(' ')), RIGID = ['cuir', 'composite', 'metal', 'holo'], SOFT = FABRICS.filter(f => !['dentelle', 'composite', 'metal', 'fourrure'].includes(f));
const TRIM = { dentelle: ['collier', 'gants', 'brasG', 'brasD', 'tete'], fourrure: ['collier', 'gants', 'dos', 'tete'] }, FIXED = ['cheveux', 'lunettes', 'masque', 'oreilles', 'sousHaut', 'sousBas', 'deco']; // la sous-couche garde son étoffe opaque
const takes = (a, slot, f) => (HARD.has(a.kind) ? RIGID.includes(f) : SOFT.includes(f) || !!TRIM[f]?.includes(slot));
export const sourceAt = (c, slot) => (Object.hasOwn(c.swaps, slot) ? c.swaps[slot] : c.base);
export const held = (c, slot) => { const s = sourceAt(c, slot); return s ? piecesAt(s, slot) : []; };
export const fabricsFor = (c, slot) => (FIXED.includes(slot) ? [] : FABRICS.filter(f => held(c, slot).some(a => takes(a, slot, f))));
const sewn = new Map(CLOTH.trim().split('\n').map(l => l.split('|')));
// La matière portée : choisie à l'atelier, sinon écrite dans la recette, sinon celle que la pièce reçoit d'office.
export const fabricAt = (c, slot) => c.mats[slot] ?? held(c, slot).map(a => a.text.split(' ').find(x => FABRICS.includes(x)) ?? sewn.get(a.cut) ?? sewn.get(a.kind)).find(f => f) ?? null;
// Les matières à montrer : celles qu'on peut choisir, plus celle de la tenue quand elle lui est propre (un corset de métal, un bas de dentelle), pour que la matière portée soit toujours marquée et qu'on puisse y revenir.
export const fabricsShown = (c, slot) => { const l = fabricsFor(c, slot), own = fabricAt({ ...c, mats: {} }, slot); return l.length && own && !l.includes(own) ? [own, ...l] : l; };
const TORSO = new Set('veste manteau combi gilet kimono chemise sous peignoir plastron corset body'.split(' ')), LEGS = new Set('pantalon jupe short leggings combi manteau kimono sous peignoir tablier'.split(' ')), strip = text => /\bcourt\b/.test(text) && Number(text.match(/\blow=([\d.]+)/)?.[1] ?? 0) >= 1.1; // un bandeau n'est pas un haut
const tidy = c => {
  const swaps = {}, mats = {}; for (const s of SLOTS) { if (Object.hasOwn(c.swaps, s)) { const from = c.swaps[s] && piecesAt(c.swaps[s], s).length ? c.swaps[s] : null; if (from !== c.base && (from || piecesAt(c.base, s).length)) swaps[s] = from; } if (c.mats[s]) mats[s] = c.mats[s]; }
  return { base: c.base, swaps, mats };
};
const redye = (a, f) => { const w = a.text.split(' '), i = w.findIndex((x, k) => k && CLOTHS.has(x)); if (i > 0) w[i] = f; else w.splice(1, 0, f); return { ...a, text: w.join(' ') }; };
// Toutes les pièces, chacune une fois ; une paire d'épaulières se sépare.
export function gather(c) {
  const out = [], done = new Set(), mixed = Object.keys(c.swaps).length > 0;
  for (const slot of SLOTS) { const from = sourceAt(c, slot); if (!from) continue; for (let a of piecesAt(from, slot)) {
    const was = SOURCES[from].pieces.indexOf(a), k = `${from}|${was}`, other = slot === 'epauleG' ? 'epauleD' : 'epauleG'; if (a.fend && sourceAt(c, other) !== from) a = { ...a, at: [slot], text: `${a.text} ${slot === 'epauleG' ? 'gauche' : 'droite'}` }; else if (done.has(k)) continue; done.add(k);
    const f = a.at.map(s => c.mats[s]).find(m => m); out.push({ ...(f && takes(a, slot, f) ? redye(a, f) : a), from, was });
  } }
  return out.sort((a, b) => (mixed ? (RANK[a.kind] ?? 99) - (RANK[b.kind] ?? 99) : a.was - b.was));
}
export const sourcesIn = c => [...new Set([c.base, ...Object.values(c.swaps).filter(Boolean)])];
export const grown = c => COVERING.some(s => { const from = sourceAt(c, s); return !!from && adult(from) && piecesAt(from, s).length > 0; });
// Une composition se porte-t-elle ? null, ou { why } : 'base', 'split' (pièce coupée en deux), 'shoes', 'clash' (a, b), 'bare' (zone), 'fabric' (slot).
export function check(c) {
  if (!SOURCES[c?.base] || !Object.entries(c.swaps).every(([s, id]) => SLOTS.includes(s) && (id === null || SOURCES[id]))) return { why: 'base' };
  for (const s of SLOTS) { const from = sourceAt(c, s); if (from) for (const a of piecesAt(from, s)) if (!a.fend && a.at.some(o => sourceAt(c, o) !== from)) return { why: 'split', a: a.kind }; }
  if (!held(c, 'chaussures').length && piecesAt(c.base, 'chaussures').length) return { why: 'shoes' };
  for (const [s, f] of Object.entries(c.mats)) if (!fabricsFor(c, s).includes(f)) return { why: 'fabric', slot: s };
  if (!Object.keys(c.swaps).length) return null; const all = gather(c);
  for (let i = 0; i < all.length; i++) for (let j = 0; j < i; j++) if (all[i].from !== all[j].from && together(all[i], all[j]) && !goes(all[i].kind, all[j].kind)) return { why: 'clash', a: all[j].kind, b: all[i].kind };
  // Hors contenu adulte, un vrai vêtement en bas à tous les niveaux et un vrai haut au niveau Glamour : des collants sous un haut court ne font pas une tenue (même lecture que tests/ui-adulte.test.mjs).
  if (!grown(c)) for (const l of [1, 2, 3]) { const on = all.filter(x => x.on.includes(String(l))); if (!on.some(x => LEGS.has(x.kind))) return { why: 'bare', zone: 3, level: l }; if (l === 1 && !on.some(x => TORSO.has(x.kind) || x.kind === 'top' && !strip(x.text))) return { why: 'bare', zone: 0, level: l }; }
  for (const l of [1, 2, 3]) { const h = heart(all, l); if (h && coreOf(l).some((n, i) => n & ~h[i])) return { why: 'bare', zone: 0, level: l }; }
  // Jamais moins couvrante, zone par zone, qu'une au moins des tenues existantes de même classe, au même niveau.
  const m = grown(c); for (const l of [1, 2, 3]) { const v = coverage(all, l), f = floorsOf(m, l); if (f.some(e => less(e, v))) continue; const gap = e => e.reduce((n, x, z) => n + Math.max(0, x - v[z]), 0), near = f.reduce((a, b) => (gap(b) < gap(a) ? b : a)).map((n, z) => n - v[z]); return { why: 'bare', zone: near.indexOf(Math.max(...near)), level: l }; }
  return null;
}
// Poser ou retirer une pièce. Une pièce d'un seul tenant (combinaison, body) entraîne ses autres emplacements ; ceux qu'elle libère viennent de la même tenue. Rend { c, also, no }.
export function swap(c, slot, from) {
  const set = new Set([slot]); for (let n = 0; n !== set.size;) { n = set.size; for (const s of [...set]) for (const a of [...held(c, s), ...(from ? piecesAt(from, s) : [])]) if (!a.fend) for (const o of a.at) set.add(o); }
  const swaps = { ...c.swaps }, mats = { ...c.mats }; for (const s of set) { swaps[s] = from; delete mats[s]; } const next = tidy({ base: c.base, swaps, mats }); return { c: next, also: [...set].filter(s => s !== slot && (held(c, s).length || held(next, s).length)), no: check(next) };
}
export function dye(c, slot, f) { const mats = { ...c.mats }, twins = new Set([slot, ...held(c, slot).flatMap(a => (a.fend ? [slot] : a.at))]); for (const s of twins) delete mats[s]; if (f) mats[slot] = f; const next = tidy({ ...c, mats }); return { c: next, also: [], no: check(next) }; }

// --- Identifiant -----------------------------------------------------------------------------------------
// T1. puis, en base 64 d'adresse : tenue de départ (2 octets), nombre d'emplacements changés (1), emplacement et tenue (3 chacun, 65535 : rien), emplacement et matière (2 chacun).
const HEAD = 'T1.', NONE = 0xffff, CODE = /^T1\.[\w-]{4,180}$/;
export const isComposed = id => typeof id === 'string' && id.startsWith(HEAD);
const num = id => Number(id.slice(1)), named = n => `C${String(n).padStart(3, '0')}`, two = v => [v >> 8, v & 255];
export const toText = b => btoa(String.fromCharCode(...b)).replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', ''), toBytes = s => [...atob(s.replaceAll('-', '+').replaceAll('_', '/'))].map(c => c.charCodeAt(0));
export function idOf(c) {
  const d = tidy(c), s = SLOTS.filter(k => Object.hasOwn(d.swaps, k)), m = SLOTS.filter(k => d.mats[k]); if (!s.length && !m.length) return d.base;
  return HEAD + toText([...two(num(d.base)), s.length, ...s.flatMap(k => [SLOTS.indexOf(k), ...two(d.swaps[k] ? num(d.swaps[k]) : NONE)]), ...m.flatMap(k => [SLOTS.indexOf(k), FABRICS.indexOf(d.mats[k])])]);
}
export function open(id) {
  if (Object.hasOwn(SOURCES, id ?? '')) return { base: id, swaps: {}, mats: {} }; if (!isComposed(id) || !CODE.test(id)) return null; let b; try { b = toBytes(id.slice(HEAD.length)); } catch { return null; }
  const c = { base: named(b[0] * 256 + b[1]), swaps: {}, mats: {} }, n = b[2]; let i = 3; for (let k = 0; k < n; k++, i += 3) { const s = SLOTS[b[i]], v = b[i + 1] * 256 + b[i + 2]; if (!s || Number.isNaN(v)) return null; c.swaps[s] = v === NONE ? null : named(v); } for (; i < b.length; i += 2) { const s = SLOTS[b[i]], f = FABRICS[b[i + 1]]; if (!s || !f) return null; c.mats[s] = f; }
  return SOURCES[c.base] && Object.values(c.swaps).every(v => v === null || SOURCES[v]) && idOf(c) === id ? c : null; // un seul écrit par composition
}
const made = new Map();
// Fiche d'une tenue composée, lue comme celle d'une des trois cents, ou null si elle est inconnue ou refusée.
export function composed(id) {
  if (!isComposed(id)) return null; if (made.has(id)) return made.get(id); const c = open(id), ok = !!c && !check(c), base = ok && bible.costumes[c.base]; if (made.size > 300) made.clear();
  const out = ok ? { id, composed: true, base: c.base, name: base.name, collection: base.collection, colors: SOURCES[c.base].colors, recipe: gather(c).map(a => a.text).join(' + '), sources: sourcesIn(c), adult: grown(c) } : null; made.set(id, out); return out;
}
