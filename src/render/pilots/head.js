// Tête adulte tournée anneau par anneau (profil, mâchoire, nez, lèvres), et visage dessiné au pixel : yeux, cils, sourcils, bouche.
import { curve, smooth, NECK } from './body.js';
const g = x => Math.exp(-x * x);
// y avant, z avant, demi-largeur, z arrière, relevé de l'anneau vers la nuque (dessine la mâchoire et l'arrondi de l'occiput).
const ROWS = curve([
  [0, 1.43, 0.0195, 0.0385, -0.058, 0], [0.05, 1.448, 0.0232, 0.0376, -0.0525, 0.002], [0.09, 1.4585, 0.0290, 0.0370, -0.0512, 0.014], [0.12, 1.4640, 0.0420, 0.0500, -0.055, 0.032], [0.145, 1.4665, 0.0545, 0.0565, -0.058, 0.044], [0.17, 1.4690, 0.0628, 0.0612, -0.062, 0.05],
  [0.2, 1.473, 0.0678, 0.0650, -0.067, 0.053], [0.24, 1.481, 0.0696, 0.0672, -0.073, 0.054], [0.28, 1.4895, 0.0706, 0.0685, -0.080, 0.054], [0.33, 1.5, 0.0730, 0.0705, -0.087, 0.0525], [0.38, 1.511, 0.0757, 0.0730, -0.093, 0.0495], [0.44, 1.525, 0.0786, 0.0752, -0.0985, 0.0445],
  [0.5, 1.54, 0.0814, 0.0768, -0.102, 0.0375], [0.56, 1.556, 0.0832, 0.0778, -0.1045, 0.0275], [0.62, 1.573, 0.0845, 0.0782, -0.106, 0.016], [0.68, 1.592, 0.0865, 0.0785, -0.107, 0.0065], [0.74, 1.612, 0.0875, 0.0782, -0.1065, 0], [0.8, 1.633, 0.0855, 0.0762, -0.1035, 0], [0.86, 1.655, 0.0785, 0.0705, -0.0955, 0],
  [0.91, 1.673, 0.0655, 0.0605, -0.081, 0], [0.95, 1.686, 0.0485, 0.047, -0.0615, 0], [0.98, 1.6945, 0.0285, 0.0285, -0.038, 0], [1, 1.6985, 0.0005, 0.0005, -0.0012, 0]], 400);
const R0 = 88, C0 = 108, ROW = t => (t < 0.1 ? t * 1.2 : t < 0.8 ? 0.12 + (t - 0.1) * 0.8 : 0.68 + (t - 0.8) * 1.6); // anneaux serrés sur le visage, larges sous les cheveux
// Demi-largeur du bas du visage de référence, par hauteur : sert à retailler mâchoire et menton sans toucher au crâne.
const OLD = curve([[1.45, 0.0382], [1.46, 0.0385], [1.465, 0.0393], [1.47, 0.0438], [1.48, 0.048], [1.49, 0.0563], [1.5, 0.0640], [1.51, 0.0678], [1.52, 0.0699], [1.53, 0.0723], [1.54, 0.0743], [1.55, 0.0759], [1.56, 0.0771], [1.575, 0.0780], [1.6, 0.0785]], 120);
const cuts = new Map();
// Silhouette voulue, partout bombée (jamais de corde entre pommette et menton) : pommettes, angle de mâchoire (hauteur et largeur), menton. Toutes les valeurs par défaut valent 1.
function outline(l) {
  const k = JSON.stringify([l.cheek, l.jaw, l.square, l.chinW]); let c = cuts.get(k); if (c) return c; const apart = (x = 1, m, n) => Math.min(1.15, Math.max(0.86, m + (x - m) * n)), { square = 0, chinW = 1 } = l, jaw = apart(l.jaw, 0.95, 1.35), cheek = apart(l.cheek, 1.02, 1.3); // écarts à la moyenne accentués
  const cw = chinW > 1 ? 1 + (chinW - 1) * 0.4 : 1 + (chinW - 1) * 0.75; // le menton varie, sans jamais finir en pointe ni en bloc
  if (cuts.size >= 40) cuts.delete(cuts.keys().next().value); // les curseurs du créateur en demandent sans fin : la plus ancienne part
  cuts.set(k, c = curve([[1.448, 0.0382], [1.462, 0.0126 * cw], [1.4675, 0.0184 * cw], [1.474, (0.0245 + square * 0.0018) * (cw + jaw) / 2], [1.484, (0.0330 + square * 0.0034) * jaw], [1.496, (0.0434 + square * 0.0036) * jaw], [1.51, (0.0562 + square * 0.0024) * (jaw * 0.85 + cheek * 0.15)], [1.526, 0.0666 * (jaw * 0.5 + cheek * 0.5)], [1.543, 0.0731 * (1 + (cheek - 1) * 0.8)], [1.56, 0.0757 * (1 + (cheek - 1) * 0.7)], [1.585, 0.0757 * (1 + (cheek - 1) * 0.3)], [1.625, 0.0782]], 160)); return c;
}
// Point de la tête : v = anneau 0..1, a = angle depuis l'avant. ref reçoit la hauteur d'origine, où le visage est dessiné.
export function headPoint(v, a, look = {}, out = [], ref) {
  const y0 = ROWS(v, 0), zf = ROWS(v, 1), zb = ROWS(v, 3), back = (1 - Math.cos(a)) / 2, w = ROWS(v, 2), zc = v < 0.12 ? -0.012 : -0.008 * smooth(1, 0.8, v), s = Math.sin(a), c = Math.cos(a), nf = c > 0 ? 2.16 - 0.24 * smooth(0.55, 0.3, v) * (1 - (look.square ?? 0) * 0.5) : 2.06, k = Math.pow(Math.pow(Math.abs(s), nf) + Math.pow(Math.abs(c), nf), -1 / nf);
  let x = w * s * k, z = zc + (c > 0 ? zf - zc : zc - zb) * c * k, y = y0 + ROWS(v, 4) * back;
  if (v < 0.09) { const t = smooth(0.02, 0.09, v), n = NECK(y), q = n[3] + (c > 0 ? n[1] : n[2]) * c, X = n[0] * s, r = 0.985 - 0.12 * smooth(1.456, 1.438, y) /* le bas de la tête rentre franchement sous la peau du buste : deux surfaces presque confondues se perçaient en taches */; x = X * r * (1 - t) + x * t; z = (n[3] + (q - n[3]) * r) * (1 - t) + z * t; }
  if (y < 1.53) x *= 1 - 0.16 * smooth(1.462, 1.486, y) * smooth(1.535, 1.492, y) * smooth(-0.005, -0.03, z); // le cou s'affine sous l'oreille
  if (y < 1.625) { const f = smooth(0.085, 0.13, v) * smooth(-0.075, -0.02, z); x *= 1 + (outline(look)(y) / OLD(y) - 1) * f; }
  if (z > 0.012 && v > 0.12) {
    // Écarts à la moyenne accentués : c'est le modelé, plus que le dessin, qui fait reconnaître un visage.
    const { nose: n0 = 1, noseY = 0, noseW: w0 = 1, bridge: b0 = 1, tipUp = 0, lips: l0 = 1, chin = 1, hollow = 0, mouthY = 0.0035, brow = 1, bone = 1, hump = 0, deep = 1, cleft = 0 } = look, wide = x => 1 + (x - 1) * 1.3, nose = wide(n0), noseW = Math.max(0.62, wide(w0)), bridge = Math.max(0.3, wide(b0)), lips = Math.max(0.6, wide(l0));
    const ax = Math.abs(x), f = smooth(0.012, 0.05, z), ny = y - noseY, my = y - mouthY;
    let d = 0.0056 * g(x / (0.0080 * (0.7 + 0.3 * noseW))) * smooth(1.529, 1.547, ny) * smooth(1.592, 1.562, y) * nose * bridge; d += 0.0028 * hump * g(x / 0.0066) * g((ny - 1.5555) / 0.0085); // arête douce, bosse ou creux
    const ty = 1.5315 + tipUp * 0.002; d += (0.0116 + tipUp * 0.001) * nose * g(x / (0.0070 * noseW)) * (ny > ty ? g((ny - ty) / 0.0128) : g((ny - ty) / (0.0062 - tipUp * 0.001))); d += 0.0019 * g((ax - 0.0082 * noseW) / 0.0042) * g((ny - 1.5278) / 0.0050); // petite pointe, ailes discrètes
    d -= 0.0008 * g((ax - 0.0160 * noseW) / 0.005) * g((ny - 1.529) / 0.010); // sillon de l'aile
    // Orbite creusée autour du globe, globe bombé, arcade ; creux entre les yeux : le front et le nez ne font plus une seule ligne.
    d -= 0.0052 * deep * g((ax - 0.033) / 0.0225) * g((y - 1.575) / 0.0150) + 0.0030 * deep * g((ax - 0.0115) / 0.008) * g((y - 1.578) / 0.010) + 0.0026 * g(x / 0.010) * g((y - 1.5805) / 0.0090); d += 0.0034 * g((ax - 0.0335) / 0.0135) * g((y - 1.5725) / 0.0090) + 0.0034 * brow * (0.6 + 0.4 * deep) * g((ax - 0.034) / 0.026) * g((y - 1.5965) / 0.0090);
    d += 0.0026 * bone * g((ax - 0.044) / 0.022) * g((y - 1.546 - (ax - 0.044) * 0.3) / 0.020) + (0.0016 - 0.0016 * hollow) * g((ax - 0.036) / 0.022) * g((y - 1.521) / 0.025); // pommette, joue pleine ; « hollow » l'aplatit sans la creuser
    // Lèvres : deux bourrelets étroits, un sillon, l'arc du philtrum, le creux sous la lèvre.
    d += 0.0010 * g(x / 0.024) * g((my - 1.502) / 0.015) + 0.0042 * lips * g(x / 0.0170) * g((my - 1.5066) / 0.0037) * (1 - 0.14 * g(x / 0.0028)) + 0.0046 * lips * g(x / 0.0140) * g((my - 1.4968) / 0.0046) - 0.0026 * g(x / 0.0155) * g((my - 1.5018) / 0.0015) - 0.0010 * g(x / 0.0033) * g((my - 1.5148) / 0.005) - 0.0026 * g(x / 0.0150) * g((my - 1.4880) / 0.0046) - 0.0010 * g((ax - 0.0215) / 0.004) * g((my - 1.5015) / 0.006);
    d += 0.0040 * chin * g(x / (0.0140 * (look.chinW ?? 1))) * g((y - 1.4755) / 0.0085) - 0.0018 * cleft * g(x / 0.0022) * g((y - 1.4745) / 0.006); z += d * f;
  }
  if (ref) ref[0] = y; const L = (look.len ?? 1) * 0.965; { const q = smooth(0.05, 0.115, v); if (y < 1.503) y += (1.503 - y) * 0.15 * q; /* menton court */ if (y < 1.56) y = 1.56 + (y - 1.56) * (1 + (L - 1) * q); } out[0] = x; out[1] = y; out[2] = z; return out;
}
const AN = u => { const t = u * 2 - 1; return Math.PI * (0.62 * t + 0.38 * t * t * t * (0.6 + 0.4 * t * t)); };
export function headGeometry(look) {
  const W = C0 + 1, pos = new Float32Array((R0 + 1) * W * 3), ref = [], idx = [], p = [], y = []; // ref : hauteur de dessin, anneau, oreille
  for (let i = 0; i <= R0; i++) { const v = ROW(i / R0); for (let j = 0; j <= C0; j++) { headPoint(v, AN(j / C0), look, p, y); pos.set(p, (i * W + j) * 3); ref.push(y[0], v, 0, 0); } }
  for (let i = 0; i < R0; i++) for (let j = 0; j < C0; j++) { const a = i * W + j, b = a + W; idx.push(a, a + 1, b, a + 1, b + 1, b); }
  const nor = normals(pos, idx); for (let i = 0; i <= R0; i++) { const a = i * W * 3, b = (i * W + C0) * 3; for (let k = 0; k < 3; k++) nor[a + k] = nor[b + k] = (nor[a + k] + nor[b + k]) / 2; }
  // Oreilles : pavillon, hélix creusé, lobe.
  const P = Array.from(pos), N = Array.from(nor);
  for (const s of [-1, 1]) {
    const o = P.length / 3, A = 22, B = 9, q = [];
    for (let i = 0; i <= B; i++) for (let j = 0; j < A; j++) { const r = i / B, t = j / A * 6.2832, ca = Math.cos(t), sa = Math.sin(t), rim = [0, 0.1, 0.25, 0.45, 0.62, 0.78, 0.92, 1.0, 0.97, 0.84][i], h = [0.0035, 0.0035, 0.004, 0.0055, 0.0072, 0.0108, 0.0125, 0.0105, 0.0055, 0.001][i] * (ca < -0.2 && i > 4 ? 0.65 : 1), wy = 0.0265 * (look.ears ?? 1), wz = 0.0145 * (sa < 0 ? 0.72 + 0.28 * (1 + sa) : 1.02);
      const ey = 1.556 + sa * rim * wy; q.push([s * (0.0772 * Math.min(1, outline(look)(ey) / OLD(ey)) + h - 0.0045 + 0.006 * smooth(-0.4, 1, -ca) * rim), ey, -0.0125 - ca * rim * wz * -1 * -1 - sa * rim * 0.005]); }
    const f = []; for (let i = 0; i <= B; i++) for (let j = 0; j < A; j++) ref.push(q[i * A + j][1], 0.6, i / B, j / A); for (let i = 0; i < B; i++) for (let j = 0; j < A; j++) { const a = i * A + j, b = i * A + (j + 1) % A, c = a + A, d = b + A; if (s < 0) f.push(a, b, c, b, d, c); else f.push(a, c, b, b, c, d); }
    const n = normals(q.flat(), f); let out = 0; for (let j = 0; j < 40; j++) out += n[j * 3] * s; if (out < 0) { for (let i = 0; i < f.length; i += 3) { const a = f[i]; f[i] = f[i + 1]; f[i + 1] = a; } for (let i = 0; i < n.length; i++) n[i] *= -1; }
    P.push(...q.flat()); N.push(...n); for (const k of f) idx.push(k + o);
  }
  return { pos: new Float32Array(P), nor: new Float32Array(N), idx: new Uint32Array(idx), ref: new Float32Array(ref) };
}
export function normals(pos, idx) {
  const n = new Float32Array(pos.length);
  for (let i = 0; i < idx.length; i += 3) { const a = idx[i] * 3, b = idx[i + 1] * 3, c = idx[i + 2] * 3, x1 = pos[b] - pos[a], y1 = pos[b + 1] - pos[a + 1], z1 = pos[b + 2] - pos[a + 2], x2 = pos[c] - pos[a], y2 = pos[c + 1] - pos[a + 1], z2 = pos[c + 2] - pos[a + 2], X = y1 * z2 - z1 * y2, Y = z1 * x2 - x1 * z2, Z = x1 * y2 - y1 * x2; for (const k of [a, b, c]) { n[k] += X; n[k + 1] += Y; n[k + 2] += Z; } }
  for (let i = 0; i < n.length; i += 3) { const l = Math.hypot(n[i], n[i + 1], n[i + 2]) || 1; n[i] /= l; n[i + 1] /= l; n[i + 2] /= l; }
  return n;
}
// Rayon réel de la tête rapporté à l'ellipsoïde, par direction (pas de 6°) : la chevelure ne descend jamais sous la peau.
const DA = 31, DE = 27; let bump;
const real = (az, el) => {
  if (!bump) {
    bump = new Float32Array(DA * DE); const p = [];
    for (let i = 8; i <= R0 * 2; i++) for (let j = 0; j <= C0; j++) { headPoint(i / R0 / 2, j / C0 * Math.PI, {}, p); const x = p[0] / 0.0795, y0 = p[1] - 1.584, y = y0 / (y0 > 0 ? 0.1165 : 0.1), z0 = p[2] + 0.004, z = z0 / (z0 > 0 ? 0.0935 : 0.1025), u = Math.hypot(x, y, z), n = Math.round(Math.atan2(Math.abs(x), z) * 9.5493), m = Math.round((Math.asin(y / u) * 57.2958 + 66) / 6); if (m >= 0 && m < DE) bump[m * DA + n] = Math.max(bump[m * DA + n], u); }
    for (let m = 1; m < DE; m++) for (let n = 0; n < DA; n++) if (!bump[m * DA + n]) bump[m * DA + n] = bump[(m - 1) * DA + n];
  }
  const f = Math.min(DE - 1.001, Math.max(0, (el + 66) / 6)), h = Math.min(DA - 1.001, Math.abs(((az + 540) % 360 + 360) % 360 - 180) / 6), m = f | 0, n = h | 0, a = h - n, b = f - m, q = m * DA + n;
  return (bump[q] * (1 - a) + bump[q + 1] * a) * (1 - b) + (bump[q + DA] * (1 - a) + bump[q + DA + 1] * a) * b;
};
// Surface de la chevelure : même forme que le crâne, sans le visage, gonflée.
export function skull(az, el, lift = 0) {
  const a = az * Math.PI / 180, e = el * Math.PI / 180, ce = Math.cos(e), se = Math.sin(e), fz = Math.cos(a) > 0 ? 0.0935 : 0.1025, x = 0.0795 * ce * Math.sin(a), y = (se > 0 ? 0.1165 : 0.1) * se, z = fz * ce * Math.cos(a) - 0.004, w = Math.max(smooth(50, 66, Math.abs(((az + 540) % 360 + 360) % 360 - 180)), smooth(14, 22, el));
  let k = 1 + (lift + 0.004 * smooth(0.002, 0.01, lift) * (0.6 + Math.max(0, se))) / 0.095; if (w > 0) k += w * Math.max(0, real(az, el) + Math.max(0.0016, lift * 0.55) / 0.095 - k);
  return [x * k, 1.584 + y * k, z * k];
}

// ————— Visage —————
// uE[0..1] : par œil (droite, gauche) ouverture, plissement du bas, courbure souriante, taille de pupille.
// uE[2] regard x,y, rougeur, larmes ; uE[3..4] sourcils : hauteur, inclinaison, courbure, froncement ; uE[5] bouche : ouverture, largeur, sourire, moue ; uE[6] : asymétrie, dents, langue, tremblement.
// uTrait[0] : pli de paupière (distance), paupière lourde, cils du bas, maturité ; [1] nez : hauteur, largeur, arête, retroussé ; [2] bouche : hauteur, arc de Cupidon, coins, lèvre du bas ; [3] sourcils : arche, chute, garniture ; creux des joues.
export const FACE = /* glsl */`
uniform mat4 modelMatrix;varying vec3 vW;uniform vec4 uE[7];uniform vec4 uEye[4];uniform vec4 uTrait[4];uniform vec3 uIris,uIris2,uLash,uBrow,uLip,uShade;uniform vec4 uMake;
float aa(float d){float w=max(fwidth(d),1e-4);return clamp(.5-d/w,0.,1.);}
float soft(float d,float r){return smoothstep(r,-r,d);}
float seg(vec2 p,vec2 a,vec2 b,float r0,float r1){vec2 q=p-a,e=b-a;float h=clamp(dot(q,e)/dot(e,e),0.,1.);return length(q-e*h)-mix(r0,r1,h);}
// Trait courbe effilé aux deux bouts.
float arcs(vec2 p,vec2 a,vec2 m,vec2 b,float r){vec2 k=2.*m-.5*(a+b);float d=1e3;vec2 o=a;for(int i=1;i<=6;i++){float t=float(i)/6.;vec2 q=mix(mix(a,k,t),mix(k,b,t),t);d=min(d,seg(p,o,q,r*(.15+3.4*(t-.1667)*(1.1667-t)),r*(.15+3.4*t*(1.-t))));o=q;}return d;}
void drawEye(inout vec3 c,inout float lit,vec2 p,float side,vec3 skinC){
  int k=side<0.?0:1;vec4 E=uE[k],R0=uTrait[0];float open=clamp(E.x,0.,1.25),sq=E.y,arc=E.z;
  vec2 q=vec2(p.x*side-uEye[0].x,p.y-uEye[0].y);float ta=uEye[0].z;q=mat2(cos(ta),-sin(ta),sin(ta),cos(ta))*q;
  float W=uEye[0].w,t=q.x/W;float it=clamp(t,-1.,1.),e1=1.-it*it;
  float pk=uEye[1].z,tt=it-pk*e1;
  // La paupière du haut suit un peu le regard : l'œil paraît vivant.
  float hood=R0.y*max(0.,it+.35)*e1,dome=pow(max(0.,1.-pow(abs(tt),2.3)),.62)-hood*.22,gaze=1.+uE[2].y*.09;
  float up=uEye[1].x*gaze*dome+it*.9,lo=-uEye[1].y*pow(max(0.,1.-pow(abs(it-.12),2.8)),.8)*(1.-.75*sq)+it*.9+sq*2.2*e1;
  float closeY=mix(-uEye[1].y*.55*e1,uEye[1].x*.55*e1,arc)+it*.9;
  up=mix(closeY,up,open);lo=mix(min(lo,closeY),lo,smoothstep(0.,.35,open));if(open<.05)lo=closeY;
  float inside=max(q.y-up,lo-q.y);inside=max(inside,abs(q.x)-W);
  // Orbite, ombre à paupière, pli : la paupière a un volume.
  float lidTop=mix(closeY,uEye[1].x*dome+it*.9,max(open,.35)),lidY=q.y-up,fd=uEye[1].w*1.38+.5+R0.x*.62+.4*it+(1.-open)*1.2;
  c*=mix(vec3(1.),vec3(.90,.80,.79),exp(-pow(length((q-vec2(-W*.95,3.))/vec2(8.,9.)),2.))*.8);
  float lid=step(up,q.y+.4)*smoothstep(1.3,.8,abs(t));
  c=mix(c,c*vec3(.92,.78,.77),lid*smoothstep(fd+.5,fd-.9,lidY)*.50);c+=lid*.075*exp(-pow((lidY-fd*.74)/(fd*.20+.3),2.)-pow((t-.05)/.55,2.))*vec3(1.,.93,.90);
  float sh=(1.-smoothstep(0.,6.5,lidY))*lid*smoothstep(-1.4,.6,t);c=mix(c,uShade,sh*uMake.x);
  float fold=abs(q.y-(lidTop+fd));float fk=smoothstep(-1.,-.25,t)*smoothstep(1.12,.55,t);c=mix(c,c*vec3(.56,.36,.36),(1.-smoothstep(.12,.30+.62*fk,fold))*.80*fk*step(.9,R0.x));c=mix(c,c*vec3(.86,.70,.69),smoothstep(3.4,0.,q.y-(lidTop+fd))*step(lidTop+fd,q.y)*.40*fk);
  // Cerne léger et poche : l'âge se lit sans vieillir le trait.
  float bag=lo-2.6-R0.w*1.2+1.2*it*it;c=mix(c,c*vec3(.84,.70,.68),(1.-smoothstep(.2,1.5+R0.w,abs(q.y-bag)))*(.03+.13*R0.w)*smoothstep(1.,-.5,t)*smoothstep(-1.15,-.7,t));
  vec3 lidC=c; // pli, fard et cernes : gardés tout autour de l'œil ouvert
  if(open>.04){
    vec2 gz=uE[2].xy*vec2(side*5.2,3.6);vec2 ic=vec2(uEye[2].z,uEye[1].x*.5-uEye[1].y*.5+1.1)+gz-vec2(0.,arc);
    vec3 white=vec3(1.20,1.17,1.18);white*=mix(vec3(1.),vec3(.88,.86,.92),smoothstep(.3,1.,abs(t)));white=mix(white,vec3(.90,.74,.74),smoothstep(.80,1.,abs(t))*.8);white*=1.-.20*smoothstep(.35,1.,length((q-ic)/vec2(W,W*.62)));white=mix(white,vec3(.50,.44,.57),smoothstep(-7.,-1.,lidY)*.95);
    vec2 r=(q-ic)/vec2(uEye[2].x,uEye[2].y);float R=length(r);
    // Cornée bombée : l'iris est au fond, il glisse quand on tourne autour du visage ; le reflet, lui, suit la lumière.
    vec3 vh=normalize((cameraPosition-vW)*mat3(modelMatrix)),lh=normalize(uSunDir*mat3(modelMatrix));vec2 par=clamp(vh.xy/max(vh.z,.4),-.8,.8)*vec2(side,1.);vec2 rf=r;r+=par*.17*(1.-R*R*.75);float an=atan(r.y,r.x),Ri=length(r);
    vec2 gl=vec2(-.30,.34)+clamp(lh.xy*step(0.,lh.z),-.6,.6)*vec2(.16,.12);gl.x*=side;
    // Iris : couronne claire autour de la pupille, fibres, cerne limbique, moitié haute dans l'ombre de la paupière.
    float fib=.5+.5*sin(an*31.+sin(an*9.+1.7)*2.4),fb2=.5+.5*sin(an*13.+4.*R);
    vec3 ir=mix(uIris2*1.12,uIris,smoothstep(-.80,.35,r.y));ir*=.86+.34*fib*smoothstep(.3,.55,R)*smoothstep(1.,.75,R)+.12*fb2;
    ir=mix(ir,uIris2*1.05,.45*smoothstep(.62,.40,R)*(.55+.45*fib));ir=mix(ir,uIris*.20,smoothstep(-.10,.80,r.y)*.86);ir=mix(ir,uIris*.10,smoothstep(.76,.95,R));ir*=.80+.34*smoothstep(.95,.35,Ri)*(.6+.4*sin(an*47.+fb2*3.));
    ir+=uIris2*.8*exp(-pow((length(r-vec2(0.,.12))-.66)/.17,2.))*smoothstep(-.05,-.65,r.y)*(1.+.5*clamp(-lh.x*r.x*2.,-1.,1.));
    float pu=.30*E.w;ir=mix(ir,vec3(.018,.010,.026)+uIris*.04,1.-smoothstep(pu-.02,pu+.07,length(r*vec2(1.12,1.))));
    c=mix(white,ir,aa((R-1.)*uEye[2].x));
    c=mix(c,vec3(2.3),aa((length((rf-gl)*vec2(1.,.82))-.225)*uEye[2].x));c=mix(c,vec3(1.7),aa((length((rf+gl*1.25)*vec2(1.,1.2))-.12)*uEye[2].x)*.8);
    c+=uIris2*.10*smoothstep(.95,.2,length(rf-vec2(.1*side,-.35)))*step(R,1.);
    c=mix(c,vec3(1.1),uE[2].w*aa((abs(q.y-lo-.9)-.7))*.7);
    // Bord humide de la paupière du bas et coin interne.
    c=mix(c,vec3(.98,.80,.78),aa(q.y-lo-.75)*.75);c=mix(c,vec3(.88,.58,.57),aa(length((q-vec2(-W*.93,it*.9+.1))/vec2(1.6,1.1))-1.)*.8);
    c*=mix(vec3(1.),vec3(.60,.52,.66),smoothstep(-4.4,-2.2,lidY)*.62); // la paupière et les cils portent leur ombre sur le globe
    c=mix(lidC,c,aa(inside));lit=mix(lit,1.,aa(inside)*.72);
  }
  // Cils : ligne pleine et effilée, relevée au coin, trois pointes fines. Fondus en un seul trait à distance.
  float px=fwidth(q.x),th=mix(1.0,uEye[1].w*1.22,smoothstep(-1.,.35,t))*smoothstep(-1.10,-.70,t)*mix(1.,.8,arc);
  #define LID(u) mix(closeL+(u)*.9,uEye[1].x*gaze*(pow(max(0.,1.-pow(abs((u)-pk*(1.-(u)*(u))),2.3)),.62)-R0.y*.22*max(0.,(u)+.35)*(1.-(u)*(u)))+(u)*.9,open)
  float closeL=(closeY-it*.9)/max(e1,.02)*.25,ly=q.y-up;float lash=min(max(abs(ly-th*.30)-th*.70,(abs(t+.06)-.86)*W),max(abs(ly-.1)-.55,(abs(t-.85)-.14)*W));
  // Coin : le trait de la paupière file d'un seul geste vers la tempe, puis s'effile.
  {float wy=LID(.80);lash=min(lash,arcs(q,vec2(W*.58,LID(.58)+th*.30),vec2(W*.94,wy+1.0),vec2(W*1.25,wy+1.9+uEye[1].w*.45),1.25+uEye[1].w*.24));}
  lash-=px*.25;float fine=1.-smoothstep(.55,1.3,px);
  for(int i=0;i<3;i++){float u=.34+.20*float(i),b=LID(u)+th*.45;lash=min(lash,arcs(q,vec2(W*u,b),vec2(W*(u+.10),b+1.7),vec2(W*(u+.26),b+2.5+.5*float(i)),.62)+(1.-fine)*2.);}
  c=mix(c,uLash,aa(lash));lit=mix(lit,1.,aa(lash)*.5);
  float low=max(abs(q.y-lo+.1)-mix(.08,.40+.25*R0.z,smoothstep(-.2,.9,t)),max(-t-.15,t-1.02));c=mix(c,mix(uLash,skinC*.5,.45-.3*R0.z),aa(low)*.85*step(.06,open));
  if(R0.z>.3)for(int i=0;i<3;i++){float u=.30+.22*float(i),b=mix(closeY,-uEye[1].y*pow(max(0.,1.-pow(abs(u-.12),2.8)),.8)*(1.-.75*sq)+u*.9,open);c=mix(c,uLash,aa(seg(q,vec2(W*u,b),vec2(W*(u+.09),b-2.1),.34,.05))*.8*fine*step(.06,open));}
  // Sourcil : masse effilée, poils couchés vers l'extérieur sur les bords.
  vec4 B=uE[3+k],S=uTrait[3];float bx=(p.x*side-uEye[3].x)/uEye[3].y,by=uEye[0].y+uEye[3].z+3.8+B.x*3.9+uEye[3].w*.9*bx+B.y*bx*-4.3+1.1*bx+(1.-pow(abs(bx-.24-.16*S.x),2.)*mix(.55,1.,smoothstep(-.2,.3,bx)))*(1.2+S.x*1.6+B.z*2.2)-B.w*2.5*smoothstep(.15,-1.,bx)-S.y*2.6*pow(max(0.,bx-.25),2.);
  float bt=uMake.w*mix(1.60,.22,smoothstep(-.45,1.05,bx))*smoothstep(-1.16,-.66,bx+B.w*.06),hairs=sin((p.x*side+(p.y-by)*(1.1-.5*bx))*2.6)*.5+.5;
  float brow=max(abs(p.y-by)-bt-fwidth(p.y)*.2,abs(bx)-1.05);c=mix(c,mix(uBrow*.80,skinC,.26*(1.-S.z)),soft(brow+hairs*.16*fine,max(.42,px*.6))*mix(.84,.97,S.z)*mix(.55,1.,smoothstep(-1.05,-.35,bx)));
}
vec3 face(vec3 o,vec3 skinC,inout float lit){
  vec3 c=skinC;vec2 p=vec2(o.x,o.y-1.5)*1000.;float ax=abs(p.x);vec4 N=uTrait[1],Q=uTrait[2];
  // Carnation : front clair, joues et nez chauds, tempes et mâchoire plus froides, creux sous la pommette.
  c*=mix(vec3(1.),vec3(.975,.945,.945),smoothstep(30.,-34.,p.y)*.8);c*=1.+.03*exp(-pow(length((p-vec2(0.,98.))/vec2(38.,20.)),2.));
  c*=mix(vec3(1.),vec3(.90,.79,.77),exp(-pow(length((vec2(ax,p.y)-vec2(52.,14.)-vec2(1.,1.4)*0.)*mat2(.80,.6,-.6,.80)/vec2(25.,13.)),2.))*(.04+.09*uTrait[3].w));
  // Ombre du menton sur le cou : la mâchoire se détache, puis tout rejoint la teinte du buste.
  c*=mix(vec3(1.),vec3(.70,.52,.53),smoothstep(-34.,-41.,p.y-ax*ax*.004)*smoothstep(-50.,-40.,p.y)*.85);
  c*=1.+.035*exp(-pow(length((vec2(ax,p.y)-vec2(46.,49.))/vec2(18.,11.)),2.));
  float bl=exp(-pow(length((vec2(ax,p.y)-vec2(45.,38.))/vec2(18.,14.)),2.));c=mix(c,c*vec3(1.05,.78,.78),bl*(.22+uMake.y*.8+uE[2].z*.9));c=mix(c,c*vec3(1.03,.84,.82),exp(-pow(length((p-vec2(0.,N.x+2.))/vec2(9.,7.)),2.))*(.35+uE[2].z*.4));
  if(uE[2].z>.45){float hs=max(abs(fract((ax*.8+p.y*.45)*.32)-.5)-.12,length((vec2(ax,p.y)-vec2(44.,42.))/vec2(9.,4.))*3.-3.);c=mix(c,vec3(.80,.26,.30),aa(hs)*.4*(uE[2].z-.4));}
  // Maturité : pli du nez à la bouche, à peine posé.
  {float nl=arcs(vec2(ax,p.y),vec2(13.,N.x-1.),vec2(21.,14.),vec2(24.5,3.),1.);c=mix(c,c*vec3(.84,.70,.68),smoothstep(2.6,-1.4,nl)*(.14*uTrait[0].w+.12*max(0.,uE[5].z-.3)));}
  // Modelé de face : ombres larges et rosées, posées sous la pommette, au flanc du nez, dans le coin de l'œil et sous la lèvre. Aucune n'a de bord.
  {vec2 a=vec2(ax,p.y);vec3 rose=vec3(.90,.70,.69);float k=.60*exp(-pow(length((a-vec2(57.,20.))*mat2(.83,-.56,.56,.83)/vec2(26.,11.)),2.));k=max(k,.55*smoothstep(50.,76.,ax)*smoothstep(-20.,10.,p.y));
    k+=.50*exp(-pow((ax-N.y*7.4-1.5)/3.6,2.))*smoothstep(N.x-6.,N.x+2.,p.y)*smoothstep(66.,40.,p.y)*(.6+.4*N.z);k+=.42*exp(-pow(length((a-vec2(12.5,79.))/vec2(8.,11.)),2.));c*=mix(vec3(1.),rose,min(k,.9));c*=1.+.05*exp(-pow(length((a-vec2(38.,46.))/vec2(15.,9.)),2.));}
  // Nez discret : une lueur sur l'arête, la pointe qui brille, une ombre courte dessous, deux narines à peine posées.
  float nw=6.2*N.y,ny=N.x-3.6;{float hl=seg(p,vec2(-.5,N.x+6.),vec2(-.5,64.),1.5,.8);c+=.040*smoothstep(3.2,-1.6,hl)*smoothstep(62.,46.,p.y)*(.45+.55*N.z)*vec3(1.,.95,.92);}
  float loin=smoothstep(.45,1.5,fwidth(p.x));/* au buste, la même ombre s'élargit : le nez reste lisible */c=mix(c,c*vec3(.78,.54,.53),exp(-pow(length((p-vec2(0.,ny-.9))/(vec2(nw*1.05,2.1+N.w*.6)+loin*vec2(1.,1.4))),2.))*mix(.62,.95,loin));
  {float al=arcs(vec2(ax,p.y),vec2(nw*1.38,ny+3.9),vec2(nw*1.72,ny+1.3),vec2(nw*1.26,ny-.7),.60);c=mix(c,c*vec3(.72,.50,.49),soft(al,.8)*.22);}
  c=mix(c,c*vec3(.46,.26,.26),soft(length((vec2(ax,p.y)-vec2(nw*.66,ny-.2-(ax-nw*.66)*.22))/vec2(nw*.36,.62+N.w*.3))-1.,.6)*.52);c+=mix(.15,.20,loin)*soft(length((p-vec2(-.9,N.x+2.9))*vec2(1.,.82))-1.35-loin*.5,1.1)*vec3(1.,.95,.92);
  {float fr=max(0.,max(uE[3].w,uE[4].w)-.35);c=mix(c,c*vec3(.74,.55,.54),soft(abs(ax-3.2+.05*(p.y-84.))-.35,.5)*smoothstep(9.,3.,abs(p.y-86.))*fr*.9);}
  drawEye(c,lit,p,p.x<0.?-1.:1.,c);
  // Larme : une goutte claire qui glisse sous l'œil.
  if(uE[2].w>.5){float td=seg(vec2(ax,p.y),vec2(uEye[0].x+4.,uEye[0].y-uEye[1].y-1.),vec2(uEye[0].x+6.,30.),.9,2.1);c=mix(c,c*vec3(.90,.95,1.06)+.10,soft(td,.4)*.75);c+=.35*soft(length(vec2(ax,p.y)-vec2(uEye[0].x+5.2,31.))-.8,.4);}
  // Bouche.
  vec4 M=uE[5],X=uE[6];float w=16.6*(1.+M.y*.26)*uMake.z,mx=p.x/w,m1=clamp(mx,-1.,1.),e=1.-m1*m1;float sm=(M.z*(M.z<0.?1.35:1.)+(.27+.34*Q.z)*clamp(1.+2.2*M.z,0.,1.)+X.x*m1*.9);
  c*=mix(vec3(1.),vec3(.90,.80,.79),exp(-pow(p.x/2.4,2.)-pow((p.y-Q.x-11.)/3.2,2.))*.28);
  float bow=exp(-pow(m1/.15,2.)),mid=Q.x+sm*2.7*(m1*m1-.35)+Q.z*1.5*m1*m1-.38*bow+.34*exp(-pow((abs(m1)-.34)/.2,2.))+sin(mx*22.+uTime*30.)*X.w*.25;float op=M.x*13.5;
  float upIn=mid+op*.24*pow(e,.6),loIn=mid-op*.80*pow(e,.55);
  float bowU=uEye[2].w*1.62*(1.+M.w*.45)*(pow(e,.80)*.68+.40*exp(-pow((abs(m1)-.24)/.23,2.))-.20*Q.y*bow)*(1.-max(0.,sm)*.18),fullL=uEye[2].w*2.34*Q.w*(1.+M.w*.45)*(pow(e,.78)*.72+.32*exp(-pow(m1/.42,2.)))*(1.-max(0.,sm)*.2);
  float uTop=upIn+bowU,lBot=loIn-fullL;
  if(abs(mx)<1.02){
    float lips=max(p.y-uTop,lBot-p.y),u=clamp((p.y-loIn+fullL)/max(fullL,.1),0.,1.),v=clamp((p.y-upIn)/max(bowU,.1),0.,1.);
    // Volume : lèvre du haut dans l'ombre, lèvre du bas bombée, une lumière large et un éclat ; le bord fond dans la peau.
    vec3 lc=p.y>mid?mix(uLip*.58,uLip*.92,smoothstep(0.,.9,v)):mix(uLip*.70,uLip*1.08+.025,smoothstep(0.,.55,u)*smoothstep(1.06,.62,u));lc*=1.-.05*sin(p.x*2.1+sin(p.y))*smoothstep(1.2,.4,fwidth(p.x));
    if(p.y<loIn){lc+=vec3(.17,.14,.14)*exp(-pow((u-.52)/.27,2.)-pow(m1/.50,2.));lc+=.30*exp(-pow((u-.60)/.12,2.)-pow((m1+.16)/.20,2.));}else lc+=.09*exp(-pow((v-.80)/.2,2.)-pow((abs(m1)-.2)/.2,2.));
    lc=mix(lc,c*mix(vec3(1.),uLip,.55),smoothstep(-1.5,.2,lips)*.50);c=mix(c,lc,soft(lips,max(.60,fwidth(p.y)*.6))*mix(.70,.98,smoothstep(1.,.5,abs(m1))));
    float hole=max(p.y-upIn,loIn-p.y);if(op>.35){vec3 inC=vec3(.13,.03,.045);inC=mix(inC,vec3(.70,.24,.27),aa(length((p-vec2(0.,loIn+.4))/vec2(w*.62,max(op*.36,.4)))-1.)*X.z);float te=max(p.y-upIn,upIn-op*.24-1.3-p.y);vec3 ivory=vec3(.93,.90,.89)*mix(.72,1.,smoothstep(.9,.35,abs(mx)));inC=mix(inC,ivory,aa(max(te,abs(mx)-.86))*min(1.,X.y));if(X.y>1.4){inC=mix(ivory,vec3(.55,.36,.38),aa(abs(p.y-mid+op*.2)-.22));}c=mix(c,inC,aa(hole));}
    float line=abs(p.y-mix(mid,upIn,step(.35,op)))-mix(.42,.10,abs(m1))-.14*bow;c=mix(c,uLip*.22,soft(max(line,abs(mx)-1.),max(.28,fwidth(p.y)*.5))*(op>.35?.5:.9));
  }
  float cx=length(vec2(abs(mx)-1.01,(p.y-mid)/w*1.2))*w-.62-max(0.,abs(sm))*.4;c=mix(c,c*vec3(.60,.38,.39),soft(cx,.7)*.55);
  // Sous la lèvre, puis le menton qui reprend la lumière.
  c=mix(c,c*vec3(.80,.60,.59),exp(-pow((p.y-lBot+3.0)/2.5,2.)-pow(p.x/10.,2.))*.72);c*=1.+.045*exp(-pow(length((p-vec2(0.,-23.))/vec2(11.,6.)),2.));
  return c;
}`;
