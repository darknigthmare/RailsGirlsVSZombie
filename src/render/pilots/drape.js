// Cheveux posés sur l'étoffe. Une petite carte dit jusqu'où la tenue avance, devant et derrière, autour du buste ; la matière des cheveux repousse juste au-delà tout ce qui passerait dessous.
// Repère : articulation du buste, en mètres d'un corps de 1,70 m ; x de côté, y vers le haut. Une mèche garde donc sa place de côté et ne fait que passer devant ou derrière.
import { NAMES } from './body.js';

export const W = 32, H = 58, REACH = 0.3, UP = 0, BACK = -0.016; const X = 0.24, LOW = -0.6, TOP = 0.32, DEPTH = 0.014, SLOPE = 0.0085;
const PARTS = /^(chest|spine|hips|neck|bust|clav)/, step = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// Quatre nappes : dos puis devant, sans puis avec les capes et pièces dorsales qui se replient au poste de tir.
export function drapeMap(pos, mat, si, sw, J, S) {
  const max = [0, 1, 2, 3].map(() => new Float32Array(W * H)), use = NAMES.map(n => (PARTS.test(n) ? 1 : /^arm[LR]$/.test(n) ? 2 : 0)), n = pos.length / 3, out = new Uint8Array(W * H * 4);
  for (let i = 0; i < n; i++) {
    let b = 0; for (let k = 1; k < 4; k++) if (sw[i * 4 + k] > sw[i * 4 + b]) b = k; const kind = use[si[i * 4 + b]]; if (!kind) continue;
    const x = (pos[i * 3] - J[0]) / S, y = (pos[i * 3 + 1] - J[1]) / S, z = (pos[i * 3 + 2] - J[2]) / S - BACK, d = Math.abs(z); if (Math.abs(x) >= X || y <= LOW || y >= TOP || d > 0.285 || (kind === 2 && y < 0.05)) continue;
    const f = (mat[i * 4 + 3] + 0.01) % 1, loose = (f > 0.09 && f < 0.2) || f >= 0.5, c = (((y - LOW) / (TOP - LOW)) * H | 0) * W + ((x + X) / (2 * X) * W | 0), s = z > 0 ? 1 : 0; if (max[s + 2][c] < d) max[s + 2][c] = d; if (!loose && max[s][c] < d) max[s][c] = d;
  }
  max.forEach((m, k) => {
    const at = (b, x, y) => b[Math.min(H - 1, Math.max(0, y)) * W + Math.min(W - 1, Math.max(0, x))], a = m.slice(), wide = new Float32Array(W * H), near = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    // Un trou d'une case entre des cases pleines est un hasard du maillage ; puis un peu moins d’une case de marge et un lissage.
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const c = at(a, x, y), v = near.map(([i, j]) => at(a, x + i, y + j)), full = v.filter(Boolean); wide[y * W + x] = c ? c + 0.85 * (Math.max(c, ...v) - c) : full.length > 2 ? full.reduce((p, q) => p + q) / full.length : 0; }
    // La chevelure s'écarte avant de toucher l'épaule : pente douce vers le haut, jamais une marche.
    for (let y = 1; y < H; y++) for (let x = 0; x < W; x++) wide[y * W + x] = Math.max(wide[y * W + x], wide[(y - 1) * W + x] - SLOPE);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const s = at(wide, x, y) * 4 + (at(wide, x - 1, y) + at(wide, x + 1, y) + at(wide, x, y - 1) + at(wide, x, y + 1)) * 2 + at(wide, x - 1, y - 1) + at(wide, x + 1, y - 1) + at(wide, x - 1, y + 1) + at(wide, x + 1, y + 1); out[(y * W + x) * 4 + k] = Math.min(255, Math.round(s / 16 / REACH * 255)); }
  }); return out;
}
// Même calcul que DRAPE, pour les mesures et les tests. p : repère du buste ; front : la mèche passe devant ; fold : part repliée au poste ; rend le point posé.
export function laid(map, p, front, seed = 0.5, fold = 0) {
  if (Math.abs(p[0]) > X || p[1] < LOW || p[1] > TOP || Math.abs(p[2]) > REACH) return p;
  const x = (p[0] + X) / (2 * X) * W - 0.5, y = (p[1] - LOW) / (TOP - LOW) * H - 0.5, i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, k = front ? 1 : 0, c = (a, b) => { const o = (Math.min(H - 1, Math.max(0, b)) * W + Math.min(W - 1, Math.max(0, a))) * 4 + k; return (map[o] * fold + map[o + 2] * (1 - fold)) / 255 * REACH; };
  const e = (c(i, j) * (1 - f) + c(i + 1, j) * f) * (1 - g) + (c(i, j + 1) * (1 - f) + c(i + 1, j + 1) * f) * g, s = ((k ? p[2] : -p[2]) - e - 0.003 - 0.009 * seed) / DEPTH; if (s > 5) return p;
  const d = DEPTH * Math.log(1 + Math.exp(-s)) * step(0.005, 0.045, e) * step(LOW, LOW + 0.07, p[1]) * step(TOP, TOP - 0.13, p[1]) * step(X, X - 0.03, Math.abs(p[0])); return [p[0], p[1], p[2] + (k ? d : -d)];
}
// uBuste : du repère des cheveux à celui du buste. uFold.x : pièces repliées au poste. aSide : 1 devant, −1 derrière, une seule valeur par mèche (hair.js). seed : rang de la mèche, pour que deux mèches ne se confondent pas.
const F = x => x.toFixed(3);
export const DRAPE = /* glsl */`attribute float aSide;uniform sampler2D uDrape;uniform mat4 uBuste;uniform vec4 uFold;
vec3 drape(vec3 p,float seed,inout vec3 n){
  vec3 q=(uBuste*vec4(p,1.)).xyz;float f=aSide,a=q.z*f,b=abs(q.x);if(b>${F(X)}||q.y<${F(LOW)}||q.y>${F(TOP)}||abs(a)>${F(REACH)})return p;
  vec4 m=textureLod(uDrape,vec2(q.x/${F(2 * X)}+.5,(q.y-(${F(LOW)}))/${F(TOP - LOW)}),0.);vec2 m2=mix(m.zw,m.xy,uFold.x);float e=(f>0.?m2.y:m2.x)*${F(REACH)},s=(a-e-.003-.009*seed)/${F(DEPTH)};if(s>5.)return p;
  float k=${F(DEPTH)}*log(1.+exp(-s))*smoothstep(.005,.045,e)*smoothstep(${F(LOW)},${F(LOW + 0.07)},q.y)*(1.-smoothstep(${F(TOP - 0.13)},${F(TOP)},q.y))*(1.-smoothstep(${F(X - 0.03)},${F(X)},b));
  mat3 r=mat3(uBuste);float z=dot(r[0],r[0]);vec3 d=vec3(0.,0.,f)*r/z;n=normalize(n+d*sqrt(z)*min(1.,k*28.)*.35);return p+d*(k+.0022*min(1.,k*40.)*dot(normal,d)*sqrt(z)); /* le dessus d'une mèche plaquée reste au-dessus de son dessous */
}`;
