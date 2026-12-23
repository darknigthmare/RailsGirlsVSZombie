// Où se trouve la tête d'un infecté selon ce qu'il fait : la sphère de touche suit la posture, avec des hauteurs fixes par état, sans hasard ni horloge du rendu.
// Debout, rien ne change : les gabarits de shapes.js restent la référence. L'image (render/creatures/anim.js) lit la même table de signaux.
export const SIGNAL = {
  crouch: ['leap', 'mount', 'pounce', 'dash', 'ambush', 'emerge', 'surge', 'gallop'], scream: ['scream', 'howl', 'rustle', 'spawnlings', 'command', 'wake'], raise: ['order'], radio: ['radio'],
  over: ['baton', 'axe', 'maul', 'crush', 'smash', 'slam', 'uproot', 'rocks', 'bash'], stomp: ['stomp'], throw: ['vial'], spit: ['spit', 'spray', 'spores', 'web'], reach: ['bind', 'yank', 'revive', 'absorb', 'grab', 'latch', 'claw', 'rend', 'erupt'], glow: ['discharge', 'jam', 'adapt', 'mutate', 'fuse', 'reveal'], charge: ['charge']
};
export const KIND = Object.fromEntries(Object.entries(SIGNAL).flatMap(([k, l]) => l.map(n => [n, k])));

// Déplacement de la tête, en fraction de la taille : [hauteur, avancée]. Mesuré sur les corps dessinés ; tests/creatures-tetes.test.mjs tient l'accord.
// Un état se lit par son nom, un signal par sa famille (humanoïde) ou par son acte (autres corps).
const TABLE = {
  humanoid: {
    leap: [-0.18, 0.22], cling: [-0.24, 0.14], perch: [-0.29, 0.2], swim: [-0.36, 0.26], eat: [-0.6, 0.26], brace: [-0.216, 0.19], stuck: [-0.31, 0.23], charge: [-0.17, 0.16], disguise: [-0.35, 0.02],
    signal: { crouch: [-0.28, 0.09], scream: [-0.03, -0.18], over: [0, -0.17], throw: [0, -0.09], spit: [-0.06, -0.21], glow: [-0.07, 0.12], charge: [-0.16, 0.11], stomp: [0, -0.07], raise: [0, -0.05], reach: [0, -0.05], radio: [0, 0] }, act: { rustle: [0.1, -0.2] }
  },
  quad: { stuck: [-0.3, -0.1], charge: [-0.05, 0.05], fallen: [-0.3, 0], leap: [0, 0], act: { charge: [-0.36, -0.05], pounce: [-0.17, 0.03], surge: [-0.17, 0.03], maul: [0.667, -0.57], gallop: [0.458, -0.22] } },
  bird: { dive: [-0.34, 0] }, reptile: { act: { surge: [0.6, 0.12] } }, blob: { act: { absorb: [-0.03, -0.06], spawnlings: [-0.03, -0.09] } }
};
// États qui cachent le signal joué par-dessus.
const ALONE = new Set(['swim', 'sleep', 'disguise']), LIE = [0.165, -0.375], NONE = [0, 0], smooth = k => { k = Math.min(1, Math.max(0, k)); return k * k * (3 - 2 * k); };
const out = { y: 0, z: 0, lie: 0 };

// Posture d'un infecté : y et z en mètres, à ajouter à la tête debout ; lie de 0 (debout) à 1 (couché). Le même objet resservi à chaque appel.
export function posture(f) {
  out.y = out.z = out.lie = 0; const table = f.boss ? null : TABLE[f.kind], st = f.state; if (!table || !st || st === 'walk' && !f.act) return out;
  if (table === TABLE.humanoid) {
    // Couché, puis relevé : la tête va du sol à sa place.
    if (st === 'sleep') out.lie = 1; else if (st === 'rise') { const t = f.t ?? 0; out.lie = 1 - smooth(f.lie > 0 ? t / (t + f.lie) : t / (f.act?.seconds ?? 1.1)); }
    if (out.lie) { const h = f.crawl && st === 'rise' ? f.h * 0.42 : f.h; out.y = (LIE[0] * f.h - h + f.head) * out.lie; out.z = (LIE[1] * f.h - 0.08) * out.lie; return out; }
    if (f.crawl) return out;
  }
  const act = f.act, k = act ? smooth((1 - act.left / (act.seconds || 1)) * 1.6) : 0, a = table[st] ?? NONE, b = (!act || ALONE.has(st) ? null : table.act?.[act.kind] ?? table.signal?.[KIND[act.kind] ?? 'glow']) ?? NONE, w = st === 'disguise' && act?.kind === 'reveal' ? 1 - k : 1;
  out.y = (a[0] * w + b[0] * k) * f.h; out.z = (a[1] * w + b[1] * k) * f.h; return out;
}
// Part du déplacement de la tête que suit chaque morceau d'un corps en sphères.
const FOLLOW = { snout: 1, neck: 0.75, chest: 0.5, belly: 0.2, armL: 0.5, armR: 0.5, lowL: 0.35, lowR: 0.35 };
const part = (f, p) => (p.zone === 'head' ? 1 : f.state === 'fallen' && p.zone === 'torso' ? 1.1 : FOLLOW[p.id] ?? 0);
// Hauteur et avancée d'une sphère du corps dans la posture o. Dressé, une bête présente son ventre : il recule avec le buste sans monter.
export const partY = (f, p, o) => p.y + o.y * (p.zone === 'weak' ? 0 : part(f, p));
export const partZ = (f, p, o) => p.z + o.z * (p.zone === 'weak' ? (p.id === 'belly' ? 0.55 : 0) : part(f, p));
// Hauteur et avancée de la tête d'un corps sans sphères propres.
export const headY = (f, o) => (f.crawl && f.state !== 'sleep' ? f.h * 0.42 : f.h) - f.head + o.y;
export const headZ = (f, o) => (f.crawl && f.state !== 'sleep' ? 0.7 * (1 - o.lie) : 0.08) + o.z;
// Sphères de tête dans le repère du corps.
export function headSpheres(f) {
  const o = posture(f); if (f.parts) return f.parts.filter(p => p.zone === 'head' && !p.off && p.id !== 'snout').map(p => ({ id: p.id, x: p.x, y: p.y + o.y, z: p.z + o.z, r: p.r }));
  return [{ id: 'head', x: 0, y: headY(f, o), z: headZ(f, o), r: f.head * 1.25 }];
}
