// Gabarits de touche partagés avec le rendu : ce qui se voit est ce qui se touche.
//
//   h      hauteur totale (m)         r     rayon du torse, sert aussi à la bousculade
//   head   rayon de la tête           kind  'humanoid' 'quad' 'bird' 'bug' 'swarm' 'reptile' 'blob'
//
// Humanoïde : tête, torse, bras et jambes se déduisent de h, r et head.
//   weak   points faibles ajoutés (×2,5) : { id, zone: 'weak', x, y, z, r, hp? }
// Autre corps : parts, des sphères { id, zone, x, y, z, r, hp? } qui remplacent les cylindres. zone : head, torso, leg, arm, weak, plate.
//
// Repère local : z vers l'avant du corps (heading), x vers sa gauche écran, y depuis le sol.
// hp : fraction des PV du corps qu'encaisse cette partie avant de casser. Cassée, elle passe `off: true` sur l'infecté et la partie émet
//   'limb' { foe, limb: id, p, d }. `off` posé d'avance = point faible fermé au départ, ouvert pendant une attaque (gueule, ventre).
// Chaque infecté reçoit sa copie de parts et weak ; ce fichier n'est jamais modifié en jeu.
import { bible } from './core.js';
import * as bosses from './bosses/shapes.js';

const man = (h, r, head, more) => ({ h, r, head, kind: 'humanoid', ...more });
const weak = (id, x, y, z, r, more) => ({ id, zone: 'weak', x, y, z, r, ...more });
const part = (id, zone, x, y, z, r, more) => ({ id, zone, x, y, z, r, ...more });
// Quatre pattes : tronc en trois sphères, cou, tête, museau, pattes. w = demi-écart des pattes, l = demi-longueur du tronc.
const quad = ({ h, r, l, w = r * 0.7, head, y = h * 0.68, hz = l + r + head * 0.6, hy = h - head, legHp, more = [], ...rest }) => ({
  h, r, head, kind: 'quad', ...rest,
  parts: [
    part('head', 'head', 0, hy, hz, head), part('snout', 'head', 0, hy - head * 0.35, hz + head * 0.95, head * 0.62), part('neck', 'torso', 0, (hy + y) / 2, l + r * 0.5, r * 0.62),
    part('chest', 'torso', 0, y, l, r), part('body', 'torso', 0, y, 0, r * 0.94), part('rump', 'torso', 0, y, -l, r * 0.9),
    ...[['legFL', 1, 1], ['legFR', -1, 1], ['legBL', 1, -1], ['legBR', -1, -1]].flatMap(([id, x, z]) => [part(id, 'leg', x * w, y * 0.52, z * l, r * 0.36, legHp && { hp: legHp }),
      part(id, 'leg', x * w, y * 0.16, z * l, r * 0.3, legHp && { hp: legHp })]), ...more
  ]
});
const bird = (h, r, span) => ({ h, r, head: r * 0.62, kind: 'bird', span, parts: [part('head', 'head', 0, h * 0.62, r * 1.5, r * 0.62), part('body', 'torso', 0, h * 0.5, 0, r),
  part('wingL', 'arm', span * 0.3, h * 0.55, 0, r * 0.7), part('wingR', 'arm', -span * 0.3, h * 0.55, 0, r * 0.7)] });
// Nappe : une grappe de petites sphères au ras du sol. La nappe fond avec ses PV (voir f.count).
const RATS = [[0, 0.5], [0.42, 0.25], [-0.42, 0.25], [0.62, -0.25], [-0.62, -0.25], [0.2, -0.15], [-0.2, -0.15], [0.3, -0.62], [-0.3, -0.62]];

const S = {
  // A — Citadins
  Z001: man(1.78, 0.27, 0.15), Z002: man(1.66, 0.23, 0.145), Z003: man(1.7, 0.26, 0.15, { low: true }), Z004: man(1.82, 0.3, 0.15), Z005: man(1.75, 0.25, 0.145),
  Z006: man(1.68, 0.24, 0.15), Z007: man(1.7, 0.23, 0.14), Z008: man(1.84, 0.23, 0.17, { weak: [weak('throat', 0, 1.47, 0.14, 0.11)] }), Z009: man(1.72, 0.4, 0.17), Z010: man(1.74, 0.26, 0.15),
  // B — Uniformes
  Z011: man(1.82, 0.29, 0.15), Z012: man(1.86, 0.35, 0.16, { shieldSize: [0.62, 1.15] }), Z013: man(1.84, 0.33, 0.16), Z014: man(1.88, 0.3, 0.155), Z015: man(1.86, 0.36, 0.17),
    Z016: man(1.8, 0.32, 0.165), Z017: man(1.77, 0.25, 0.15, { weak: [weak('vial', -0.36, 1.15, 0.22, 0.1)] }),
  Z018: man(1.84, 0.36, 0.17, { weak: [weak('bottle', 0.2, 1.52, -0.24, 0.17, { hp: 0.2 })] }), Z019: man(1.76, 0.26, 0.15),
    Z020: man(1.85, 0.36, 0.155, { weak: [weak('chain', 0.42, 0.72, 0.16, 0.13, { hp: 0.25 })] }),
  // C — Mutants
  Z021: man(2.65, 0.62, 0.2, { weak: [weak('back', 0, 1.7, -0.5, 0.3)] }), Z022: man(1.86, 0.36, 0.16, { weak: [weak('goitre', 0, 1.5, 0.19, 0.15)] }), Z023: man(1.8, 0.56, 0.15),
    Z024: man(2.1, 0.5, 0.17),
  Z025: man(1.6, 0.25, 0.14), Z026: man(2.05, 0.34, 0.15, { weak: [weak('tendril', -0.5, 1.25, 0.35, 0.18, { hp: 0.25 })] }),
    Z027: man(1.95, 0.42, 0.15, { weak: [weak('seam', 0, 1.2, 0.36, 0.13)] }), Z028: man(2.0, 0.38, 0.16), Z029: man(1.8, 0.42, 0.16), Z030: man(1.79, 0.28, 0.15, { mask: 'crate' }),
  // D — Faune
  Z031: quad({ h: 0.86, r: 0.19, l: 0.3, head: 0.13 }), Z032: quad({ h: 1.12, r: 0.24, l: 0.42, head: 0.16 }),
  Z033: { h: 0.3, r: 0.8, head: 0.08, kind: 'swarm', count: 20, parts: RATS.map(([x, z], i) => part('rats' + i, 'torso', x, 0.12, z, 0.23)) },
  Z034: bird(0.42, 0.16, 1.1), Z035: bird(0.36, 0.15, 1.3),
  Z036: quad({ h: 1.3, r: 0.42, l: 0.5, head: 0.24, hy: 0.78, y: 0.82 }), Z037: quad({ h: 1.75, r: 0.6, l: 0.68, head: 0.28, y: 1.1, more: [weak('belly', 0, 1.15, 1.05, 0.36, { off: true })] }),
  Z038: quad({ h: 2.15, r: 0.4, l: 0.72, head: 0.2, y: 1.35, w: 0.24, hz: 1.45, legHp: 0.22 }),
  Z039: { h: 0.72, r: 0.6, head: 0.24, kind: 'reptile', parts: [part('head', 'head', 0, 0.4, 1.35, 0.26), part('snout', 'plate', 0, 0.34, 1.8, 0.2),
    weak('maw', 0, 0.34, 1.62, 0.27, { off: true }), part('neck', 'torso', 0, 0.4, 0.85, 0.34), part('body', 'torso', 0, 0.42, 0.25, 0.42), part('rump', 'torso', 0, 0.4, -0.45, 0.38),
    part('tail', 'leg', 0, 0.3, -1.1, 0.25), part('tip', 'leg', 0, 0.22, -1.65, 0.17),
    ...[1, -1].flatMap(k => [part('legF' + (k > 0 ? 'L' : 'R'), 'leg', k * 0.5, 0.2, 0.7, 0.16), part('legB' + (k > 0 ? 'L' : 'R'), 'leg', k * 0.5, 0.2, -0.5, 0.16)])] },
  Z040: { h: 0.72, r: 0.45, head: 0.17, kind: 'bug', parts: [part('head', 'head', 0, 0.42, 0.5, 0.17), part('body', 'torso', 0, 0.42, 0.15, 0.24), part('abdomen', 'torso', 0, 0.5, -0.35, 0.33),
    ...[1, -1].flatMap(k => [0.35, 0.05, -0.25].map((z, i) => part((k > 0 ? 'legL' : 'legR') + i, 'leg', k * 0.45, 0.25, z, 0.11)))] },
  // E — Élémentaires
  Z041: man(1.8, 0.28, 0.15), Z042: man(1.88, 0.38, 0.17), Z043: man(1.78, 0.36, 0.16), Z044: man(1.86, 0.28, 0.15), Z045: man(2.0, 0.36, 0.17), Z046: man(1.76, 0.29, 0.14),
    Z047: man(1.9, 0.4, 0.21), Z048: man(1.8, 0.29, 0.15, { weak: [weak('parasite', 0.12, 1.5, -0.2, 0.16)] }), Z049: man(2.0, 0.45, 0.17), Z050: man(1.7, 0.26, 0.17),
  // F — Hybrides
  Z051: man(1.86, 0.32, 0.155), Z052: man(2.3, 0.44, 0.16, { weak: [weak('battery', 0.3, 1.95, -0.32, 0.17, { hp: 0.22 })] }),
  Z053: { h: 2.05, r: 0.36, head: 0.16, kind: 'humanoid', parts: [part('head', 'head', 0, 1.88, 0.08, 0.19), part('chest', 'torso', 0, 1.45, 0, 0.35), part('belly', 'torso', 0, 1.08, 0, 0.3),
    ...[1, -1].flatMap(k => { const n = k > 0 ? 'L' : 'R'; return [part('arm' + n, 'arm', k * 0.5, 1.5, 0.05, 0.15, { hp: 0.16 }),
    part('arm' + n, 'arm', k * 0.62, 1.2, 0.18, 0.13, { hp: 0.16 }), part('low' + n, 'arm', k * 0.45, 1.12, 0.12, 0.13, { hp: 0.16 }),
    part('low' + n, 'arm', k * 0.54, 0.85, 0.28, 0.12, { hp: 0.16 }), part('leg' + n, 'leg', k * 0.17, 0.65, 0, 0.17), part('leg' + n, 'leg', k * 0.18, 0.25, 0, 0.15)]; })] },
  Z054: { h: 1.95, r: 0.38, head: 0.15, kind: 'humanoid', parts: [part('headL', 'head', 0.22, 1.76, 0.06, 0.18, { hp: 0.4 }), part('headR', 'head', -0.22, 1.76, 0.06, 0.18, { hp: 0.4 }),
    part('chest', 'torso', 0, 1.35, 0, 0.37), part('belly', 'torso', 0, 0.98, 0, 0.31),
    ...[1, -1].flatMap(k => { const n = k > 0 ? 'L' : 'R'; return [part('arm' + n, 'arm', k * 0.48, 1.35, 0.03, 0.14), part('arm' + n, 'arm', k * 0.56, 1.02, 0.14, 0.13),
    part('leg' + n, 'leg', k * 0.17, 0.6, 0, 0.17), part('leg' + n, 'leg', k * 0.18, 0.22, 0, 0.15)]; })] },
  Z055: quad({ h: 1.25, r: 0.25, l: 0.45, head: 0.16, w: 0.3 }),
  Z056: { h: 2.1, r: 0.85, head: 0.17, kind: 'blob', parts: [part('core', 'torso', 0, 0.85, 0, 0.7), part('lump0', 'torso', 0.5, 0.75, 0.1, 0.5), part('lump1', 'torso', -0.52, 0.7, 0, 0.5),
    part('lump2', 'torso', 0.1, 1.45, -0.05, 0.42), part('head0', 'head', 0.05, 1.9, 0.12, 0.2), part('head1', 'head', 0.55, 1.35, 0.3, 0.19), part('head2', 'head', -0.5, 1.28, 0.34, 0.19),
    part('armL', 'arm', 0.95, 0.9, 0.25, 0.17), part('armR', 'arm', -0.95, 0.85, 0.25, 0.17), part('legL', 'leg', 0.4, 0.22, 0.1, 0.24), part('legR', 'leg', -0.4, 0.22, 0.1, 0.24)] },
  Z057: man(1.76, 0.25, 0.145), Z058: man(1.84, 0.32, 0.15, { weak: [weak('cord', 0, 1.12, 0.32, 0.14, { hp: 0.2 })] }), Z059: man(2.05, 0.4, 0.16), Z060: man(2.35, 0.46, 0.18),
  // G — Milieux
  Z061: man(1.78, 0.29, 0.15), Z062: man(1.8, 0.22, 0.145), Z063: man(1.9, 0.27, 0.15), Z064: man(1.75, 0.26, 0.14), Z065: man(1.75, 0.38, 0.16), Z066: man(2.0, 0.24, 0.15),
    Z067: man(1.92, 0.34, 0.17), Z068: man(1.76, 0.24, 0.15), Z069: man(1.85, 0.42, 0.17), Z070: man(2.0, 0.34, 0.16, { weak: [weak('heart', 0, 1.35, 0.26, 0.14)] }),
  // H — Élites
  Z071: man(2.15, 0.4, 0.17), Z072: man(2.3, 0.48, 0.17), Z073: man(2.1, 0.38, 0.165, { weak: [weak('raised', 0.4, 2.2, 0.1, 0.2, { off: true })] }),
    Z074: man(2.6, 0.66, 0.18, { shieldSize: [1.3, 2] }), Z075: man(2.45, 0.55, 0.18), Z076: man(2.0, 0.28, 0.15), Z077: man(2.9, 0.78, 0.21, { weak: [weak('back', 0, 1.9, -0.65, 0.36)] }),
    Z078: man(4.4, 1.05, 0.34, { weak: [weak('core', 0, 2.7, 0.85, 0.36)] }),
  Z079: { h: 2.6, r: 1.15, head: 0.22, kind: 'blob', parts: [part('head', 'head', 0, 2.3, 0.75, 0.25), part('chest', 'torso', 0, 1.75, 0.45, 0.48), part('belly', 'torso', 0, 1.05, -0.1, 0.95),
    part('rear', 'torso', 0, 0.95, -1.05, 0.8), weak('pouch0', 0.5, 0.85, 0.72, 0.27, { hp: 0.12 }), weak('pouch1', -0.5, 0.85, 0.72, 0.27, { hp: 0.12 }),
    weak('pouch2', 0, 0.62, 0.86, 0.27, { hp: 0.12 }), part('armL', 'arm', 0.62, 1.55, 0.8, 0.18), part('armR', 'arm', -0.62, 1.55, 0.8, 0.18), part('legL', 'leg', 0.95, 0.4, 0.1, 0.26),
    part('legR', 'leg', -0.95, 0.4, 0.1, 0.26)] },
  Z080: man(3.3, 0.62, 0.24, { weak: [weak('crown', 0, 3.38, 0, 0.38, { hp: 0.2 })] })
};
// Un identifiant inconnu reçoit un corps générique au lieu de faire planter le rendu.
// Boss (Butcher garde son gabarit de référence) et annexes de boss, sous l'identifiant 'X_' + nom.
for (const [id, b] of Object.entries(bosses.BOSS_SHAPES ?? {})) if (id !== 'B001') S[id] = b;
for (const [id, a] of Object.entries(bosses.ANNEXES ?? {})) S['X_' + id] = a;
export const SHAPES = new Proxy(S, { get: (o, id) => o[id] ?? (id[0] === 'B' ? { h: id === 'B001' ? 3.6 : 3.4, r: 0.8, head: 0.3 } : man(1.78, 0.27, 0.15)), has: () => true });
export const FOE_IDS = Object.keys(bible.infected);

// États que la simulation écrit sur un infecté pour l'animation : f.state, f.t (secondes dans l'état), f.act { kind, left, seconds } pendant un signal.
//   walk        marche, court, ou frappe si f.attack     windup      prépare l'attaque f.act.kind ; se fige sauf si f.act.move
//   leap        en l'air, vers sa cible                  burrow      sous terre, y < 0, un sillon le trahit
//   fly         vole à l'altitude y                      dive        pique
//   climb       grimpe une façade ou la plateforme       cling       accroché à un mur, y > 0
//   perch       immobile en hauteur                      descend     descend d'un arbre ou d'un plafond
//   sleep       faux cadavre au sol                      rise        sort du sol ou se relève
//   disguise    déguisé (f.mask : 'crate' ou 'ally')     swim        dans l'eau, y < 0, un remous le trahit
//   charge      ligne droite, tête baissée               gallop      galop en ligne
//   stuck       sonné ou épuisé, à découvert             brace       s'abrite derrière sa plaque
//   eat         dévore un corps                          drink       boit la charge d'un générateur
//   bind        tient le rail ou la plateforme           still       figé par la lumière
//   blink       avance dans le noir                      sand        dissous en sable, intouchable
//   spin        fonce de côté, esquive                   husk        l'armature se redresse sans son porteur (ensuite f.husk)
//   fallen      pattes brisées, se traîne                sway        hésite sur place
//   bite        gueule ouverte, mord à 0,7 s            gape        gueule fermée, souffle entre deux morsures
// Pendant qu'un mourant ou un relevé reprend pied, f.lie > 0 (secondes restantes) et f.state vaut 'rise' ou 'husk'.
// Autres champs lus par l'image : f.y, f.hidden, f.fade (0 visible, 1 invisible), f.scale (corps agrandi ou réduit, 1 par défaut), f.shield (bouclier frontal restant),
//   f.plate, f.helmet, f.shell (carapace restante), f.husk (armature sans porteur), f.bulk (épaississement), f.count (rats debout), f.backward (avance à reculons), f.link (autre infecté lié), f.cloud (rayon du nuage),
//   f.blink (0 à 1, clignotement), f.host (porte un parasite), f.larva (parasite nu), f.decoy (copie sans sang), f.raised (relevé), f.traits (deux familles de l'Hybrid),
//   f.adapted (élément auquel le Prototype résiste), f.ward (protégé par un Guardian), f.mutated (Lab Specimen transformé), f.lit (figé par la lumière), f.parts[i].off, f.weak[i].off.
