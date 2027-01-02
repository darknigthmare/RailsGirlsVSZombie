// Pièces des grands décors : sols, façades, parements de mur et objets de plaine, tous répétés en série pour tenir le budget d'affichage.
// d : le GrandDecor ; les profondeurs se comptent depuis le pied du mur. Rien ici ne touche aux règles.
import * as T from 'three';
import { glow, pbr } from '../../env.js';
import { placed } from '../base.js';
import { carKit } from '../stuff.js';
import { jersey } from '../street.js';
import { pine, rock, skyline } from '../partsC.js';
import { CREST } from '../../../sim/grand/place.js';

const f = v => Number(v).toFixed(3), v3 = c => { const k = new T.Color(c); return `vec3(${f(k.r)},${f(k.g)},${f(k.b)})`; };

// --- Sols ------------------------------------------------------------------------------------------------------------
// a, b : couleurs du terrain ; road : couleur des voies d'approche de la fiche (null : aucune) ; slab : taille des dalles ; more : GLSL en plus (p, mid, fine, road).
export function plain(sheet, { a, b, road = null, half = 6.5, slab = 0, seam = 0x1a1a1a, paint = null, more = '', patch = 0.5 }) {
  return `vec2 p=vW.xz;big=fbm2(p*.03+6.);float mid=fbm2(p*.19+2.),fine=n2(p*6.),road=0.;diffuseColor.rgb=mix(${v3(a)},${v3(b)},smoothstep(${f(0.5 - patch * 0.3)},${f(0.5 + patch * 0.3)},big*.6+mid*.4+(fine-.5)*.16))*(.78+.4*fine);gDetail+=(fine-.5)*.6;
  ${slab ? `{vec2 q=p/${f(slab)},e=abs(fract(q)-.5);float w=clamp(.05/max(fwidth(q.x)+fwidth(q.y),1e-4),0.,1.),s=smoothstep(.484,.495,max(e.x,e.y))*w;diffuseColor.rgb*=.86+.28*h21(floor(q));diffuseColor.rgb=mix(diffuseColor.rgb,${v3(seam)},s*.7);gDetail-=s*.4;}` : ''}
  ${road === null ? '' : `${sheet.roads.map((x, i) => `road=max(road,smoothstep(${f(half + 0.5)},${f(half)},abs(p.x-(${f(x)})-sin(p.y*.022+${f(i * 2)})*2.4+(mid-.5)*1.6)));`).join('')}road*=step(p.y,-16.);diffuseColor.rgb=mix(diffuseColor.rgb,${v3(road)}*(.7+.5*mid+.2*fine),road);gDetail-=road*(fine-.5)*.4;`}
  ${paint === null ? '' : `{float l=0.;${sheet.roads.map((x, i) => `l=max(l,step(abs(p.x-(${f(x)})-sin(p.y*.022+${f(i * 2)})*2.4),.1)*step(.45,fract(p.y*.13)));`).join('')}diffuseColor.rgb=mix(diffuseColor.rgb,${v3(paint)},l*road*smoothstep(.3,.6,n2(p*1.7))*.8);}`}
  ${more}`;
}

// --- Façades lointaines : fenêtres dessinées dans la matière, quelques-unes allumées ---------------------------------------
export function facade(color = 0x4b4741, { lit = 0xffb45c, share = 0.06, power = 1.4, w = 3.2, h = 3.1, glass = 0x0b0d11 } = {}) {
  const key = `gf${[color, lit, share, power, w, h].join('_')}`; return pbr({ color, roughness: 0.86 }, { key, scale: 0.5, bump: 0.02, vary: 0.4, grime: 0.6, pars: 'float gLit=0.;',
    color: `{vec3 n=abs(normalize(vWN));if(n.y<.5){vec2 q=vec2(n.x>.7?vW.z:vW.x,vW.y)/vec2(${f(w)},${f(h)}),e=abs(fract(q)-.5),id=floor(q);float k=step(e.x,.27)*step(e.y,.3),r=h21(id+floor(vW.z*.02)*7.);diffuseColor.rgb=mix(diffuseColor.rgb*(.85+.3*h21(id*.31)),${v3(glass)},k*.92);gLit=k*step(1.-${f(share)},r);gDetail-=k*.3;}}`,
    emissive: `totalEmissiveRadiance+=gLit*${v3(lit)}*${f(power)};` });
}
// rows : [[profondeur, écart, hauteur min, hauteur max, largeur, épaisseur], ...]. Immeubles alignés, toits plats.
export function city(d, mat, rows, { reach = 240, roof = d.M.dark, gapAt = null } = {}) {
  const { k, R } = d; for (const [back, step, lo, hi, w, t] of rows) for (let x = -reach; x <= reach; x += step) { if (R() < 0.08 || gapAt?.(x, back)) continue; const h = lo + R() * R() * (hi - lo), ww = w * (0.75 + R() * 0.45), z = -back - R() * step, X = x + (R() - 0.5) * step * 0.3; k.box(mat, ww, h, t, X, h / 2, z, 0, (R() - 0.5) * 0.06, 0, 0.02); k.box(roof, ww + 0.5, 0.5, t + 0.5, X, h + 0.2, z, 0, 0, 0, 0); if (R() < 0.5) k.box(roof, ww * 0.3, 2.4, t * 0.3, X + ww * 0.2, h + 1.4, z, 0, 0, 0, 0); }
}
export const peaks = (d, color, h = 70, sharp = 7) => skyline(d, { r: 350, h, y: -3, color, cut: `.12+.55*fbm2(vec2(sin(a),cos(a))*${f(sharp * 0.9)}+9.)+.16*fbm2(vec2(sin(a),cos(a))*${f(sharp * 5)}+4.)` });
// Montagne : champ de hauteurs de w sur t mètres, crête découpée, posé en (x, z) et tourné de ry. Un seul maillage par versant.
export function range(d, mat, x, z, ry, w, t, h, seed = 1, y = -4) {
  const nx = 64, nz = 14, pos = [], N = (a, b) => { let v = 0, k = 1; for (let o = 0; o < 5; o++) { v += (1 - Math.abs(Math.sin(a * k * 0.021 + seed * 1.7 + o * 2.3 + Math.sin(b * k * 0.027 + o + seed) * 1.3)) ) / k; k *= 2.05; } return v / 1.9; }, P = (i, j) => { const u = i / nx, v = j / nz, a = (u - 0.5) * w, b = (v - 0.5) * t, bell = Math.sin(v * Math.PI) ** 1.15 * Math.min(1, Math.sin(u * Math.PI) * 2.4); return [a + N(b, a) * 9, bell * h * (0.35 + 0.75 * N(a, b) ** 1.5), b + N(a + 40, b) * 9]; }, g = Array.from({ length: nx + 1 }, (_, i) => Array.from({ length: nz + 1 }, (_, j) => P(i, j)));
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) pos.push(...g[i][j], ...g[i][j + 1], ...g[i + 1][j], ...g[i + 1][j], ...g[i][j + 1], ...g[i + 1][j + 1]); const q = new T.BufferGeometry(); q.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); q.computeVertexNormals(); placed(d.k, x, y, z, ry).add(q, mat);
}
export const towers = (d, color, h = 90) => skyline(d, { r: 350, h, y: -2, color, cut: '.14+.55*step(.42,h21(vec2(floor(a*36.),3.)))*h21(vec2(floor(a*36.),7.))+.05*h21(vec2(floor(a*150.),1.))' });

// --- Placement -----------------------------------------------------------------------------------------------------------
// n places tirées entre d0 et d1 mètres devant le pied, hors des voies et des citernes. [x, 0, z, ry, échelle]
export function spots(d, n, d0, d1, { half = d.m.grand.width + 14, road = 7, size = [0.85, 1.2], y = 0, ry = null } = {}) {
  const { m, R } = d, out = []; for (let t = 0; out.length < n && t < n * 12; t++) { const x = (R() - 0.5) * 2 * half, q = d0 + R() * (d1 - d0); if (m.grand.roads.some(r => Math.abs(r - x) < road) || m.grand.fuel.some(([fx, fd]) => Math.hypot(fx - x, fd - q) < 5) || Math.abs(x - m.grand.gate) < 6 && q < 26) continue; out.push([x, y, m.line(x) - m.foot - q, ry ?? R() * 6.28, size[0] + R() * (size[1] - size[0])]); } return out;
}
export const strew = (d, fill, n, d0, d1, o) => d.many(fill, spots(d, n, d0, d1, o), { cast: o?.cast ?? true });
// Voitures : berline, break, pick-up et carcasse mêlés dans le même lot. Près du mur, le vrai modèle ; au-delà de CLOSE mètres, cinq boîtes de même profil, sans ombre portée.
// Toutes les voitures d'un lot, couleurs comprises, tiennent dans deux groupes d'appels (batch, base.js).
const CLOSE = 46, KINDS = ['sedan', 'wagon', 'sedan', 'pickup'], CAB = { sedan: [2.2, 0.2], wagon: [3, 0.55], pickup: [1.6, -0.15] };
const distant = (q, M, paint, burnt, kind) => { const [w, x] = CAB[kind]; q.box(paint, 4.4, 0.62, 1.74, 0, 0.66, 0, 0, 0, 0, 0); q.box(M.dark, w, 0.46, 1.56, x, 1.18, 0, 0, 0, 0, 0); if (!burnt) q.box(paint, w * 0.7, 0.06, 1.5, x, 1.43, 0, 0, 0, 0, 0); if (kind === 'pickup') q.box(M.dark, 1.4, 0.06, 1.4, 1.4, 0.99, 0, 0, 0, 0, 0); for (const e of [-1.38, 1.38]) q.box(M.rubber, 0.66, 0.6, 1.8, e, 0.32, 0, 0, 0, 0, 0); if (!burnt) q.box(M.red, 0.05, 0.12, 1.5, 2.21, 0.76, 0, 0, 0, 0, 0); };
// list : [[x, 0, z, ry, échelle, matière], ...]
export function autos(d, list) {
  const { M, m } = d, near = ([x, , z]) => m.line(x) - m.foot - z < CLOSE, kind = i => KINDS[(i * 7 + (i >> 2)) % 4], all = list.map((o, i) => [o, kind(i), i]), close = all.filter(([o]) => near(o)), far = all.filter(([o]) => !near(o));
  if (close.length) d.batch(q => { for (const [[x, , z, ry, , paint], k, i] of close) { const burnt = paint === M.burnt; carKit(q, M, x, z, ry, paint, { burnt, kind: k, roll: burnt && i % 3 === 0 ? Math.PI : 0 }); } }, { cast: true });
  if (far.length) d.batch(q => { for (const [[x, , z, ry, , paint], k] of far) distant(placed(q, x, 0, z, ry), M, paint, paint === M.burnt, k); });
}
export function cars(d, n, d0, d1, o = {}) { const { M } = d, kinds = o.kinds ?? [M.blue, M.cream, M.red, M.burnt]; autos(d, kinds.flatMap(p => spots(d, Math.ceil(n / kinds.length), d0, d1, { road: 2, size: [1, 1], ...o }).map(a => [...a.slice(0, 5), p]))); }
export const blocks = (d, n, d0, d1) => strew(d, q => jersey(q, d.M.concrete), n, d0, d1, { road: 0, size: [1, 1.1] });
export function pines(d, n, d0, d1, { color = 0x1c2b1f, h = [9, 15], half, road = 8 } = {}) { const m = pbr({ color, roughness: 0.95 }, { scale: 2, bump: 0.02, vary: 0.8, cover: 1 }), list = spots(d, n, d0, d1, { half, road, size: h }); for (let v = 0; v < 2; v++) { const g = pine(d.R, 6, 7); d.many(q => { q.add(g, m); q.rod(d.M.wood, 0.014, 0.3, 0, 0.1, 0, 0, 0, 0, 0.018, 6); }, list.filter((_, i) => i % 2 === v)); } }
export function rocks(d, mat, n, d0, d1, { size = [0.6, 2.4], road = 6, half } = {}) { for (let v = 0; v < 2; v++) { const g = rock(d.R, 1, 1); strew(d, q => q.add(g, mat, 0, 0.25, 0), Math.ceil(n / 2), d0, d1, { size, road, half }); } }
export function poles(d, list, h = 13, lamp = d.M.lampOff, cast = true) { const { M } = d; d.many(q => { q.rod(M.dark, 0.13, h, 0, h / 2, 0, 0, 0, 0, 0.2, 8); q.box(M.dark, 3.4, 0.14, 0.14, 0, h, 0); for (const e of [-1.4, -0.5, 0.5, 1.4]) q.box(lamp, 0.6, 0.12, 0.4, e, h - 0.14, 0.12, 0.4); }, list.map(([x, q]) => d.at(x, d.m.foot + q)), { cast }); }
export function fire(d, list) { for (const [x, q, y, s] of list) { const p = d.at(x, d.m.foot + q, y); d.fires.push([...p, s], [p[0], y + s, p[2], s * 2.2, 1]); } }

// --- Parements du mur ------------------------------------------------------------------------------------------------------
// Place sur la face, à la hauteur y ; à passer à many() : la pièce est couchée le long du fruit.
export const face = (d, x, y, off = 0.06, ry = 0) => { const { m, H } = d, F = m.foot, t = 1 - y / H; return [x, y, m.line(x) - (CREST + (F - CREST) * t) - off, ry, 1, Math.atan2(F - CREST, H)]; };
export function along(d, step, { free = 5.4, from = -d.reachX, to = d.reachX } = {}) { const out = []; for (let x = from + step / 2; x < to; x += step) if (Math.abs(x - d.m.grand.gate) > free && !d.m.slots.some(o => Math.abs(o.x - x) < 3.5)) out.push(x); return out; }
// Arches murées d'un viaduc : une par bastion et au-delà ; briques en retrait, claveaux de pierre.
export function arches(d, { stone = d.M.concrete, fillM, w = 6.6, step = 9.5 } = {}) {
  const { H, m } = d, L = Math.hypot(m.foot - CREST, H), r = w / 2, h = L * 0.74 - r, s = new T.Shape(); s.moveTo(-r, 0); s.lineTo(r, 0); s.lineTo(r, h); s.absarc(0, h, r, 0, Math.PI); s.closePath(); const ring = new T.Shape(); ring.moveTo(-r - 0.6, 0); ring.lineTo(-r - 0.6, h); ring.absarc(0, h, r + 0.6, Math.PI, 0, true); ring.lineTo(r + 0.6, 0); ring.lineTo(r, 0); ring.lineTo(r, h); ring.absarc(0, h, r, 0, Math.PI); ring.lineTo(-r, 0); ring.closePath();
  const xs = m.slots.map(o => o.x + step / 2).concat(m.slots[0].x - step / 2).filter(x => Math.abs(x - m.grand.gate) > 6 && true); for (let i = 1; i < 7; i++) xs.push(m.half + 5 + i * step, -m.half - 5 - i * step);
  d.many(q => { q.add(new T.ShapeGeometry(s, 18), fillM, 0, -L / 2, 0.02, 0, Math.PI); q.add(new T.ExtrudeGeometry(ring, { depth: 0.55, bevelEnabled: false, curveSegments: 18 }), stone, 0, -L / 2, 0.1, 0, Math.PI); q.box(d.M.dark, 1.1, 1.5, 0.12, 0, -L / 2 + h * 0.7, -0.06, 0, 0, 0, 0); for (let i = -1; i < 2; i++) q.rod(d.M.rust, 0.04, 1.5, i * 0.34, -L / 2 + h * 0.7, -0.16, 0, 0, 0, 0.04, 5); }, xs.map(x => face(d, x, H / 2, 0.12)));
}
// Fenêtres d'immeuble sur la face : rangées, volets de tôle, quelques vitres encore allumées.
export function panes(d, { rows = 3, step = 4.2, frame = d.M.concrete, lit = null, w = 2, h = 1.8 } = {}) {
  const { H, R, M } = d, dark = [], on = [], shut = []; for (const x of along(d, step)) for (let r = 0; r < rows; r++) { const v = R(); (v < 0.08 && lit ? on : v < 0.4 ? shut : dark).push(face(d, x, H * (0.2 + 0.68 * r / Math.max(1, rows - 1) * 0.9), 0.1)); }
  const win = m => q => { q.box(frame, w + 0.5, 0.24, 0.4, 0, -h / 2 - 0.12, 0); q.box(frame, w + 0.3, 0.2, 0.3, 0, h / 2 + 0.1, 0); q.box(m, w, h, 0.1, 0, 0, 0.02, 0, 0, 0, 0); q.box(M.dark, 0.08, h, 0.12, 0, 0, -0.03, 0, 0, 0, 0); }; d.many(win(M.glass), dark, { cast: false }); d.many(win(M.rust), shut, { cast: false }); if (lit) d.many(win(lit), on, { cast: false });
}
export function ribs(d, mat, { step = 6.4, w = 0.9, t = 1 } = {}) { const L = Math.hypot(d.m.foot - CREST, d.H); d.many(q => q.box(mat, w, L, t, 0, 0, 0, 0, 0, 0, 0.05), along(d, step).map(x => face(d, x, d.H / 2 - 0.3, -0.05))); }
export function bands(d, mat, ys, t = 0.5) { const { m } = d, W = d.reachX, F = m.foot; for (const y of ys) { const q = CREST + (F - CREST) * (1 - y / d.H); d.strip(mat, [[q - 0.2, y + t], [q + 0.35, y + t], [q + 0.4, y], [q - 0.1, y - 0.12]], -W, W); } }

// --- Vie du chemin de ronde --------------------------------------------------------------------------------------------------
export function posts(d, lamp, { h = 7.6, back = (d.back ?? 9) - 0.9, color = 0xffc65c } = {}) { const { m, M, H } = d, list = m.slots.map(o => [o.x + 4.75, H, m.line(o.x + 4.75) + back]); d.many(q => { q.rod(M.dark, 0.07, h, 0, h / 2, 0, 0, 0, 0, 0.09, 8); q.box(M.dark, 0.12, 0.1, 1.5, 0, h, -0.7); q.box(lamp, 0.24, 0.07, 0.6, 0, h - 0.08, -1.2, 0, 0, 0, 0); }, list); for (const [x, y, z] of list.filter((_, i) => i % 2)) d.glowAt(color, 7, 9, x, y + h - 0.2, z - 1.2); }
export function stores(d) {
  const { m, M, H, R, s } = d; for (const o of m.slots) { const x = o.x + (R() - 0.5) * 3, q = placed(s, x, H, m.line(x) + 3.6 + R(), R() * 0.6); if (R() < 0.5) { q.box(M.olive, 1.3, 0.5, 0.7, 0, 0.25, 0); q.box(M.olive, 1.1, 0.4, 0.6, 0.1, 0.7, 0.05); q.box(M.hazard, 0.5, 0.06, 0.72, 0, 0.5, 0); } else { for (const e of [-0.4, 0.35]) q.rod(M.red, 0.29, 0.9, e, 0.45, e * 0.4, 0, 0, 0, 0.29, 14); q.box(M.cloth, 1.4, 0.3, 0.5, 0, 0.15, -0.9); } }
}
export function rail(d, back, mat = d.M.steel) { const { m, H, s } = d, W = d.reachX, n = 24; for (const y of [0.55, 1.05]) s.tube(mat, Array.from({ length: n + 1 }, (_, i) => { const x = -W + 2 * W * i / n; return [x, H + y, m.line(x) + back]; }), 0.035, 80); const at = []; for (let x = -W; x <= W; x += 3) at.push([x, H, m.line(x) + back]); d.many(q => q.rod(mat, 0.035, 1.05, 0, 0.52, 0, 0, 0, 0, 0.035, 5), at, { cast: false }); }
// Projecteurs aux deux bouts du mur, sur pylône.
export function beacons(d, { h = 9, color = 0xffe2a8, reach = 150 } = {}) { const { m, M, H } = d, x0 = m.half + 9; for (const e of [-1, 1]) { const q = placed(d.k, e * x0, H, m.line(e * x0) + 1); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) q.rod(M.steel, 0.09, h, a, h / 2, b, b * -0.05, 0, a * 0.05, 0.12, 6); for (let y = 1.5; y < h; y += 2) { q.box(M.steel, 2, 0.08, 0.08, 0, y, -0.9); q.box(M.steel, 0.08, 0.08, 2, 0.9, y, 0); q.box(M.steel, 0.07, 2.7, 0.07, 0, y, -0.92, 0, 0, 0.8); } q.box(M.dark, 3, 0.2, 3, 0, h, 0); d.searchlight(e * (x0 - 0.2), 0.6, H + h + 0.9, { color, reach, swing: 0.42, speed: 0.13, aim: -e * 0.3 }); } }

// --- Grande salle : murs latéraux, fond, charpente et verrières au-dessus de tout le terrain ------------------------------------
export function hall(d, { h = 46, wall, beam = d.M.dark, sky = null, columns = null, end = d.m.grand.depth + 26 } = {}) {
  const { k, m } = d, W = m.grand.width + 24, back = 40, mid = (back - end) / 2, len = end + back; for (const e of [-1, 1]) k.box(wall, 1.6, h, len, e * W, h / 2, mid, 0, 0, 0, 0); k.box(wall, W * 2, h, 1.6, 0, h / 2, -end, 0, 0, 0, 0); k.box(wall, W * 2, h, 1.6, 0, h / 2, back, 0, 0, 0, 0); k.box(wall, W * 2, 1, len, 0, h + 0.5, mid, 0, 0, 0, 0);
  const bays = []; for (let z = back - 8; z > -end; z -= 16) bays.push([0, h - 3, z]); d.many(q => { q.box(beam, W * 2, 0.7, 0.8, 0, 2.4, 0, 0, 0, 0, 0); q.box(beam, W * 2, 0.5, 0.6, 0, -1.6, 0, 0, 0, 0, 0); for (let i = 0; i < 24; i++) q.box(beam, 0.26, 4.9, 0.3, -W + (i + 0.5) * W / 12, 0.4, 0, 0, 0, i % 2 ? 0.7 : -0.7, 0); }, bays, { cast: false });
  if (sky) d.many(q => q.box(sky, W * 0.42, 0.1, 9, 0, 0, 0, 0, 0, 0, 0), bays.flatMap(([, , z]) => [-0.6, 0, 0.6].map(a => [a * W, h - 0.15, z - 8])), { cast: false });
  if (columns) { const at = []; for (let z = -m.foot - 24; z > -end + 10; z -= 24) for (const x of [-W * 0.62, -W * 0.22, W * 0.22, W * 0.62]) if (!m.grand.roads.some(r => Math.abs(r - x) < 6)) at.push([x, 0, z]); d.many(q => { q.rod(columns, 1.1, h - 4, 0, (h - 4) / 2, 0, 0, 0, 0, 1.3, 14); q.box(columns, 3.4, 1.2, 3.4, 0, 0.6, 0, 0, 0, 0, 0.1); q.box(columns, 4, 0.9, 4, 0, h - 4.4, 0, 0, 0, 0, 0.1); }, at); }
  return { W, end, h };
}
export { T, glow, pbr, placed };
