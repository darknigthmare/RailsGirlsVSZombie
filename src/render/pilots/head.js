// Tête adulte tournée anneau par anneau (profil, mâchoire, nez, lèvres), et visage dessiné au pixel : yeux, cils, sourcils, bouche.
import { curve, smooth, NECK } from './body.js';
const g = x => Math.exp(-x * x);
// y avant, z avant, demi-largeur, z arrière, relevé de l'anneau vers la nuque (dessine la mâchoire).
const ROWS = curve([
  [0, 1.43, 0.0195, 0.0415, -0.059, 0], [0.05, 1.448, 0.0235, 0.0385, -0.053, 0.002], [0.09, 1.4585, 0.029, 0.0385, -0.052, 0.014], [0.12, 1.4625, 0.0355, 0.0465, -0.055, 0.034], [0.145, 1.4648, 0.0445, 0.050, -0.058, 0.052], [0.17, 1.4675, 0.0510, 0.0545, -0.062, 0.062],
  [0.2, 1.473, 0.0560, 0.0595, -0.067, 0.062], [0.24, 1.481, 0.0610, 0.0640, -0.073, 0.056], [0.28, 1.4895, 0.0655, 0.0675, -0.080, 0.048], [0.33, 1.5, 0.0702, 0.0705, -0.087, 0.039], [0.38, 1.511, 0.0742, 0.0730, -0.093, 0.030], [0.44, 1.525, 0.0783, 0.0752, -0.0985, 0.020],
  [0.5, 1.54, 0.0835, 0.0768, -0.102, 0.011], [0.56, 1.556, 0.0850, 0.0778, -0.1045, 0.004], [0.62, 1.573, 0.0858, 0.0782, -0.106, 0], [0.68, 1.592, 0.0870, 0.0785, -0.107, 0], [0.74, 1.612, 0.0875, 0.0782, -0.1065, 0], [0.8, 1.633, 0.0855, 0.0762, -0.1035, 0], [0.86, 1.655, 0.0785, 0.0705, -0.0955, 0],
  [0.91, 1.673, 0.0655, 0.0605, -0.081, 0], [0.95, 1.686, 0.0485, 0.047, -0.0615, 0], [0.98, 1.6945, 0.0285, 0.0285, -0.038, 0], [1, 1.6985, 0.0005, 0.0005, -0.0012, 0]], 400);
const R0 = 84, C0 = 112;
// Point de la tête : v = anneau 0..1, a = angle depuis l'avant.
export function headPoint(v, a, look = {}, out = []) {
  const jaw = look.jaw ?? 1, chin = look.chin ?? 1, cheek = look.cheek ?? 1, y0 = ROWS(v, 0), low = smooth(0.5, 0.2, v) * smooth(0.06, 0.14, v), zf = ROWS(v, 1), zb = ROWS(v, 3), back = (1 - Math.cos(a)) / 2;
  const w = ROWS(v, 2) * (1 + (jaw - 1) * low + (cheek - 1) * g((v - 0.55) / 0.16)), zc = v < 0.12 ? -0.012 : -0.008 * smooth(1, 0.8, v), s = Math.sin(a), c = Math.cos(a), nf = c > 0 ? 2.25 : 2.06, k = Math.pow(Math.pow(Math.abs(s), nf) + Math.pow(Math.abs(c), nf), -1 / nf);
  let x = w * s * k, z = zc + (c > 0 ? zf - zc : zc - zb) * c * k, y = y0 + ROWS(v, 4) * back * (jaw < 1 ? 1 : 1);
  if (v < 0.09) { const t = smooth(0.02, 0.09, v), n = NECK(y), q = n[3] + (c > 0 ? n[1] : n[2]) * c, X = n[0] * s; x = X * 0.985 * (1 - t) + x * t; z = q * 0.985 * (1 - t) + z * t; }
  if (z > 0.02 && v > 0.12) {
    const ax = Math.abs(x), nose = look.nose ?? 1, f = smooth(0.02, 0.06, z);
    let d = 0.0052 * g(x / 0.0068) * smooth(1.531, 1.548, y) * smooth(1.592, 1.566, y) * nose; // arête
    d += 0.0148 * nose * g(x / (0.0072 + (y < 1.53 ? 0.0012 : 0))) * (y > 1.5305 ? g((y - 1.5305) / 0.0165) : g((y - 1.5305) / 0.0068)); d += 0.0032 * g((ax - 0.0088) / 0.0042) * g((y - 1.5262) / 0.0052); // pointe, ailes
    d -= 0.0052 * g((ax - 0.033) / 0.0205) * g((y - 1.574) / 0.0135); d += 0.0022 * g((ax - 0.036) / 0.024) * g((y - 1.599) / 0.008); d += 0.0016 * g((ax - 0.043) / 0.017) * g((y - 1.545) / 0.013);
    const lip = look.lips ?? 1; d += 0.0040 * lip * g(x / 0.0165) * g((y - 1.5058) / 0.0036) + 0.0044 * lip * g(x / 0.0135) * g((y - 1.4972) / 0.0044) - 0.0022 * g(x / 0.019) * g((y - 1.5018) / 0.0014) - 0.0016 * g(x / 0.004) * g((y - 1.5148) / 0.005) - 0.0018 * g(x / 0.02) * g((y - 1.4885) / 0.0045);
    d += 0.0032 * chin * g(x / 0.017) * g((y - 1.4745) / 0.0095); z += d * f;
  }
  out[0] = x; out[1] = y; out[2] = z; return out;
}
const AN = u => { const t = u * 2 - 1; return Math.PI * (0.62 * t + 0.38 * t * t * t * (0.6 + 0.4 * t * t)); };
export function headGeometry(look) {
  const W = C0 + 1, pos = new Float32Array((R0 + 1) * W * 3), idx = [], p = [];
  for (let i = 0; i <= R0; i++) for (let j = 0; j <= C0; j++) { headPoint(i / R0, AN(j / C0), look, p); pos.set(p, (i * W + j) * 3); }
  for (let i = 0; i < R0; i++) for (let j = 0; j < C0; j++) { const a = i * W + j, b = a + W; idx.push(a, a + 1, b, a + 1, b + 1, b); }
  const nor = normals(pos, idx); for (let i = 0; i <= R0; i++) { const a = i * W * 3, b = (i * W + C0) * 3; for (let k = 0; k < 3; k++) nor[a + k] = nor[b + k] = (nor[a + k] + nor[b + k]) / 2; }
  // Oreilles : pavillon, hélix creusé, lobe.
  const P = Array.from(pos), N = Array.from(nor);
  for (const s of [-1, 1]) {
    const o = P.length / 3, A = 22, B = 9, q = [];
    for (let i = 0; i <= B; i++) for (let j = 0; j < A; j++) { const r = i / B, t = j / A * 6.2832, ca = Math.cos(t), sa = Math.sin(t), rim = [0, 0.1, 0.25, 0.45, 0.62, 0.78, 0.92, 1.0, 0.97, 0.84][i], h = [0.0035, 0.0035, 0.004, 0.0055, 0.0072, 0.0108, 0.0125, 0.0105, 0.0055, 0.001][i] * (ca < -0.2 && i > 4 ? 0.65 : 1), wy = 0.0265 * (look.ears ?? 1), wz = 0.0145 * (sa < 0 ? 0.72 + 0.28 * (1 + sa) : 1.02);
      q.push([s * (0.0772 + h - 0.0045 + 0.006 * smooth(-0.4, 1, -ca) * rim), 1.556 + sa * rim * wy, -0.0125 - ca * rim * wz * -1 * -1 - sa * rim * 0.005]); }
    const f = []; for (let i = 0; i < B; i++) for (let j = 0; j < A; j++) { const a = i * A + j, b = i * A + (j + 1) % A, c = a + A, d = b + A; if (s < 0) f.push(a, b, c, b, d, c); else f.push(a, c, b, b, c, d); }
    const n = normals(q.flat(), f); let out = 0; for (let j = 0; j < 40; j++) out += n[j * 3] * s; if (out < 0) { for (let i = 0; i < f.length; i += 3) { const a = f[i]; f[i] = f[i + 1]; f[i + 1] = a; } for (let i = 0; i < n.length; i++) n[i] *= -1; }
    P.push(...q.flat()); N.push(...n); for (const k of f) idx.push(k + o);
  }
  return { pos: new Float32Array(P), nor: new Float32Array(N), idx: new Uint32Array(idx) };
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
  const a = az * Math.PI / 180, e = el * Math.PI / 180, ce = Math.cos(e), se = Math.sin(e), fz = Math.cos(a) > 0 ? 0.0935 : 0.1025, x = 0.0795 * ce * Math.sin(a), y = (se > 0 ? 0.1165 : 0.1) * se, z = fz * ce * Math.cos(a) - 0.004, w = Math.max(smooth(50, 66, Math.abs(((az + 540) % 360 + 360) % 360 - 180)), smooth(34, 42, el));
  let k = 1 + (lift + 0.004 * smooth(0.002, 0.01, lift) * (0.6 + Math.max(0, se))) / 0.095; if (w > 0) k += w * Math.max(0, real(az, el) + Math.max(0.0016, lift * 0.55) / 0.095 - k);
  return [x * k, 1.584 + y * k, z * k];
}

// ————— Visage —————
// uE[0..1] : par œil (droite, gauche) ouverture, plissement du bas, courbure souriante, taille de pupille.
// uE[2] regard x,y, rougeur, larmes ; uE[3..4] sourcils : hauteur, inclinaison, courbure, froncement ; uE[5] bouche : ouverture, largeur, sourire, moue ; uE[6] : asymétrie, dents, langue, tremblement.
export const FACE = /* glsl */`
uniform vec4 uE[7];uniform vec4 uEye[4];uniform vec3 uIris,uIris2,uLash,uBrow,uLip,uShade;uniform vec4 uMake;
float aa(float d){float w=max(fwidth(d),1e-4);return clamp(.5-d/w,0.,1.);}
float seg(vec2 p,vec2 a,vec2 b,float r0,float r1){vec2 q=p-a,e=b-a;float h=clamp(dot(q,e)/dot(e,e),0.,1.);return length(q-e*h)-mix(r0,r1,h);}
void drawEye(inout vec3 c,inout float lit,vec2 p,float side,vec3 skinC){
  int k=side<0.?0:1;vec4 E=uE[k];float open=clamp(E.x,0.,1.25),sq=E.y,arc=E.z;
  vec2 q=vec2(p.x*side-uEye[0].x,p.y-uEye[0].y);float ta=uEye[0].z;q=mat2(cos(ta),-sin(ta),sin(ta),cos(ta))*q;
  float W=uEye[0].w,t=q.x/W;float it=clamp(t,-1.,1.);
  float pk=uEye[1].z,tt=it-pk*(1.-it*it);
  float dome=pow(max(0.,1.-pow(abs(tt),2.3)),.62);
  float up=uEye[1].x*dome+it*.9,lo=-uEye[1].y*pow(max(0.,1.-pow(abs(it-.12),2.8)),.8)*(1.-.75*sq)+it*.9+sq*2.2*(1.-it*it);
  float closeY=mix(-uEye[1].y*.55*(1.-it*it),uEye[1].x*.55*(1.-it*it),arc)+it*.9;
  up=mix(closeY,up,open);lo=mix(min(lo,closeY),lo,smoothstep(0.,.35,open));if(open<.05)lo=closeY;
  float inside=max(q.y-up,lo-q.y);inside=max(inside,abs(q.x)-W);
  // Ombre à paupière et pli.
  float lidTop=mix(closeY,uEye[1].x*dome+it*.9,max(open,.35));
  float sh=(1.-smoothstep(0.,6.5,q.y-up))*step(up,q.y+.4)*smoothstep(1.25,.75,abs(t))*smoothstep(-1.4,.6,t);
  c=mix(c,uShade,sh*uMake.x);
  float fold=abs(q.y-(lidTop+2.5+.5*it+(1.-open)*1.2));c=mix(c,c*vec3(.62,.44,.44),(1.-smoothstep(.0,.75,fold))*.75*smoothstep(1.,.72,abs(t+.02)));
  if(open>.04){
    vec2 gz=uE[2].xy*vec2(side*5.2,3.6);vec2 ic=vec2(uEye[2].z,uEye[1].x*.5-uEye[1].y*.5+.4)+gz*vec2(1.,1.)-vec2(0.,arc*1.);
    vec3 white=mix(vec3(.96,.94,.96),vec3(.70,.66,.76),smoothstep(-.5,3.6,q.y-(up-4.2)));white=mix(white,vec3(.86,.74,.76),smoothstep(.72,1.,abs(t)));
    vec2 r=(q-ic)/vec2(uEye[2].x,uEye[2].y);float R=length(r),an=atan(r.y,r.x);
    vec3 ir=mix(uIris2,uIris,smoothstep(-.75,.55,r.y));ir*=1.+.22*sin(an*23.+sin(an*7.)*2.)*smoothstep(.25,.5,R)*smoothstep(1.,.7,R);
    ir=mix(ir,uIris*.22,smoothstep(.1,.95,r.y)*.85);ir=mix(ir,uIris*.16,smoothstep(.80,.93,R));
    ir+=uIris2*.75*smoothstep(.34,.0,abs(length(r-vec2(0.,.10))-.66))*smoothstep(-.05,-.6,r.y);
    float pu=.34*E.w;ir=mix(ir,vec3(.02,.012,.03)+uIris*.05,1.-smoothstep(pu,pu+.10,length(r*vec2(1.12,1.))));
    c=mix(white,ir,aa((R-1.)*uEye[2].x));
    c=mix(c,vec3(1.35),aa((length((r-vec2(-.33*side,.40))*vec2(1.,.85))-.235)*uEye[2].x));c=mix(c,vec3(1.2),aa((length(r-vec2(.36*side,-.42))-.115)*uEye[2].x)*.9);
    c=mix(c,vec3(1.1),uE[2].w*aa((abs(q.y-lo-.9)-.7))*.7);
    c=mix(skinC,c,aa(inside));lit=mix(lit,1.,aa(inside)*.72);
  }
  // Cils : trait épais au-dessus, effilé, relevé au coin extérieur, quelques pointes.
  float th=mix(.75,uEye[1].w,smoothstep(-1.,.55,t))*smoothstep(-1.12,-.8,t)*mix(1.,.8,arc);
  float wing=smoothstep(.55,1.2,t);float ly=q.y-up-wing*wing*1.7;float lash=max(abs(ly-th*.35)-th*.75*(1.-smoothstep(1.02,1.32,t)),(abs(t-.1)-1.06)*W);
  lash=min(lash,seg(q,vec2(W*.86,up*.0+uEye[1].x*.18*open+.9),vec2(W*1.22,uEye[1].x*.42*max(open,.35)+2.6),1.15,.15));
  float px=fwidth(q.x);lash-=px*.3;lash=min(lash,seg(q,vec2(W*.62,mix(closeY,uEye[1].x*.72,open)+.6),vec2(W*.92,uEye[1].x*mix(.5,1.02,open)+2.4),1.,.12));lash=min(lash,seg(q,vec2(W*.98,.8*open),vec2(W*1.24,uEye[1].x*.08+.9),.8,.12));
  c=mix(c,uLash,aa(lash));lit=mix(lit,1.,aa(lash)*.5);
  float low=max(abs(q.y-lo)-mix(.12,.42,smoothstep(-.2,.9,t)),max(-t-.15,t-1.02));c=mix(c,mix(uLash,skinC*.5,.35),aa(low)*.85*step(.06,open));
  // Sourcil.
  vec4 B=uE[3+k];float bx=(p.x*side-uEye[3].x)/uEye[3].y;float by=uEye[0].y+uEye[3].z+B.x*3.4+uEye[3].w*bx+B.y*bx*-3.2+(1.-bx*bx)*(1.5+B.z*2.2)-B.w*1.6*smoothstep(.1,-1.,bx);
  float bt=uMake.w*mix(1.25,.18,smoothstep(-.7,1.05,bx))*smoothstep(-1.12,-.9,bx+B.w*.06);float brow=max(abs(p.y-by)-bt-fwidth(p.y)*.25,abs(bx)-1.05);c=mix(c,uBrow,aa(brow)*.92);
}
vec3 face(vec3 o,vec3 skinC,inout float lit){
  vec3 c=skinC;vec2 p=vec2(o.x,o.y-1.5)*1000.;float ax=abs(p.x);
  // Joues, taches, grain de beauté.
  float bl=exp(-pow(length((vec2(ax,p.y)-vec2(43.,41.))/vec2(15.,8.5)),2.));c=mix(c,c*vec3(1.05,.70,.68),bl*(uMake.y+uE[2].z*.8));
  if(uE[2].z>.45){float hs=max(abs(fract((ax*.8+p.y*.45)*.32)-.5)-.12,length((vec2(ax,p.y)-vec2(44.,42.))/vec2(9.,4.))*3.-3.);c=mix(c,vec3(.80,.26,.30),aa(hs)*.4*(uE[2].z-.4));}
  // Nez : arête, pointe éclairée, dessous.
  float ns=max(length((p-vec2(0.,26.6))/vec2(6.6,2.3))-1.,p.y-27.6);c=mix(c,c*vec3(.78,.56,.55),clamp(-ns*1.6,0.,1.)*.85);{float nb=seg(p,vec2(6.4,30.5),vec2(3.6,43.),2.6,.6);c=mix(c,c*vec3(.86,.70,.69),smoothstep(1.2,-1.6,nb)*.55);}
  c=mix(c,c*vec3(.42,.26,.28),aa(length((vec2(ax,p.y)-vec2(4.6,26.3))*vec2(.62,1.5))-.95)*.75);c+=.10*aa((length((p-vec2(-1.2,33.2))*vec2(1.,.75))-1.7))*vec3(1.,.95,.9);
  drawEye(c,lit,p,p.x<0.?-1.:1.,c);
  // Bouche.
  vec4 M=uE[5],X=uE[6];float w=13.4*(1.+M.y*.32)*uMake.z,mx=p.x/w,m1=clamp(mx,-1.,1.),e=1.-m1*m1;float sm=(M.z+X.x*m1*.9);
  float mid=1.9+sm*2.6*(m1*m1-.35)-M.w*.0+sin(mx*22.+uTime*30.)*X.w*.25;float op=M.x*10.5;
  float upIn=mid+op*.24*pow(e,.6),loIn=mid-op*.80*pow(e,.55);
  float bowU=uEye[2].w*(1.+M.w*.45)*pow(e,.75)*(1.-.24*exp(-pow(m1/.13,2.)))*(1.-max(0.,sm)*.18),fullL=uEye[2].w*1.45*(1.+M.w*.45)*pow(e,.62)*(1.-max(0.,sm)*.2);
  float uTop=upIn+bowU,lBot=loIn-fullL;
  if(abs(mx)<1.02){
    float lips=max(p.y-uTop,lBot-p.y);vec3 lc=mix(uLip,uLip*.72,smoothstep(loIn,uTop,p.y)*.75);lc+=.26*exp(-pow((p.y-(loIn-fullL*.42))/.75,2.)-pow((m1+.16)/.30,2.));c=mix(c,lc,aa(lips));
    float hole=max(p.y-upIn,loIn-p.y);if(op>.35){vec3 inC=vec3(.16,.035,.05);inC=mix(inC,vec3(.72,.24,.27),aa(length((p-vec2(0.,loIn+.4))/vec2(w*.62,max(op*.36,.4)))-1.)*X.z);float te=max(p.y-upIn,upIn-op*.24-1.1-p.y);inC=mix(inC,vec3(.95,.92,.92),aa(max(te,abs(mx)-.86))*X.y);if(X.y>1.4)inC=mix(vec3(.95,.92,.92),vec3(.6,.4,.42),aa(abs(p.y-mid+op*.2)-.22));c=mix(c,inC,aa(hole));}
    float line=abs(p.y-mix(mid,upIn,step(.35,op)))-mix(.42,.18,abs(m1));c=mix(c,uLip*.28,aa(max(line,abs(mx)-1.))*(op>.35?.5:.92));
  }
  float cx=length(vec2(abs(mx)-1.02,(p.y-mid)/w*1.2))*w-.55-max(0.,abs(sm))*.35;c=mix(c,uLip*.3,aa(cx)*.7);
  float under=max(abs(p.y-(lBot-1.7))-.35,abs(p.x)-4.5);c=mix(c,c*vec3(.82,.64,.62),aa(under)*.65);
  return c;
}`;
