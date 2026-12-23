// Ce que le sol et l'air gardent d'un coup : ondes, arcs, plaque de glace et sang dans les flaques, racines Genesis sous le bitume, traces dans la neige, lampes mortes, souffle dans la pluie.
// Uniquement de l'image : aucune règle ici. src/game/earth.js décide quand ; ground.js, weather.js, env.js et la grille de lampes lisent ces uniformes.
import * as T from 'three';
import { G } from './env.js';

export const SPOTS = 12, WAVE = 1, SHOCK = 2, CRYO = 3, BLOOD = 4, ROOTS = 5;
const vecs = n => Array.from({ length: n }, () => new T.Vector4());
// Priorité et durée par genre. Une place prise par un genre plus fort n'est jamais reprise par un plus faible.
const KINDS = { [WAVE]: [0, 1.1], [BLOOD]: [1, 26], [CRYO]: [2, 11], [SHOCK]: [3, 0.7], [ROOTS]: [4, 9] };

// --- Flaques et racines -------------------------------------------------------------------------------------------
// uSpot : x, z, rayon, genre. uSpotT : âge en secondes, part de vie écoulée, force, graine.
export const SOIL = { uSpot: { value: vecs(SPOTS) }, uSpotT: { value: vecs(SPOTS) }, uSpots: { value: 0 } };
export class Soil {
  constructor(max = SPOTS) { this.max = Math.min(max, SPOTS); this.list = []; }
  // life : durée forcée ; Infinity garde la marque jusqu'à remove().
  add(kind, x, z, r, force = 1, life = KINDS[kind][1]) {
    const p = KINDS[kind][0], s = { kind, x, z, r, force, life, t: 0, p, seed: (x * 12.9 + z * 78.2) % 1 };
    // Même genre au même endroit : la marque repart au lieu de s'empiler.
    const twin = kind !== WAVE && this.list.find(o => o.kind === kind && Math.hypot(o.x - x, o.z - z) < Math.max(r, o.r) * 0.4); if (twin) { twin.t = Math.min(twin.t, kind === BLOOD ? 2 : 0.3); twin.r = Math.min(Math.max(twin.r, r) * (kind === BLOOD ? 1.06 : 1), 5); twin.force = Math.max(twin.force, force); return twin; }
    if (this.list.length >= this.max) { let worst = -1; this.list.forEach((o, i) => { if (o.p <= p && o.life !== Infinity && (worst < 0 || o.p < this.list[worst].p || (o.p === this.list[worst].p && o.t / o.life > this.list[worst].t / this.list[worst].life))) worst = i; }); if (worst < 0) return null; this.list.splice(worst, 1); }
    this.list.push(s); return s;
  }
  remove(s) { const i = this.list.indexOf(s); if (i >= 0) this.list.splice(i, 1); }
  update(dt) {
    let n = 0; for (const s of this.list) { s.t += dt; if (s.t < s.life) this.list[n++] = s; } this.list.length = n; SOIL.uSpots.value = n;
    for (let i = 0; i < n; i++) { const s = this.list[i]; SOIL.uSpot.value[i].set(s.x, s.z, s.r, s.kind); SOIL.uSpotT.value[i].set(s.t, s.life === Infinity ? 0 : s.t / s.life, s.force, s.seed); }
  }
  clear() { this.list.length = 0; SOIL.uSpots.value = 0; }
}
// À placer dans la couleur du sol, une fois gPud connu. Ne touche que l'eau des flaques, sauf les racines, qui courent sous le bitume.
export const SPOT_PARS = /* glsl */`uniform vec4 uSpot[${SPOTS}],uSpotT[${SPOTS}];uniform float uSpots;uniform vec2 uBeat;vec3 gArc=vec3(0.);float gIce=0.,gDye=0.;
// Distance à une crête du bruit : la même largeur partout, jamais de pâté là où le bruit est plat.
float crest(vec2 p){float a=n2(p),x=n2(p+vec2(.08,0.))-a,y=n2(p+vec2(0.,.08))-a;return abs(a-.5)/max(length(vec2(x,y))*12.5,.4);}`;
export const SPOT_COLOR = /* glsl */`
        if(uSpots>.5){for(int i=0;i<${SPOTS};i++){if(float(i)>=uSpots)break;vec4 s=uSpot[i],b=uSpotT[i];vec2 e=vW.xz-s.xy;float l=length(e);if(l>s.z)continue;float rim=1.-smoothstep(s.z*.55,s.z,l);
          if(s.w<4.5){if(gPud<.02)continue;
            if(s.w<1.5){float q=l-b.x*3.4;gRip+=e/max(l,.05)*sin(q*15.)*exp(-q*q*5.)*(1.-b.y)*b.z*rim*gPud;}
            else if(s.w<2.5){vec2 p=vW.xz*1.7+vec2(fbm2(vW.xz*3.1+floor(uTime*17.)*3.7),fbm2(vW.xz*2.7-floor(uTime*17.)*5.1))*1.5;float v=crest(p),w=max(.055,fwidth(v)*.7);gArc+=(vec3(1.1,2.2,4.4)*smoothstep(w,0.,v)+vec3(.05,.12,.3))*rim*gPud*b.z*pow(1.-b.y,1.4);}
            else if(s.w<3.5){float grow=smoothstep(0.,.5,b.x)*(1.-smoothstep(.72,1.,b.y)),f=l/s.z+(fbm2(vW.xz*4.+b.w*9.)-.5)*.55;gIce=max(gIce,smoothstep(grow,grow-.16,f)*gPud*min(b.z,1.));}
            else{float f=l/(s.z*(.45+.55*smoothstep(0.,9.,b.x)))+(fbm2(vW.xz*2.6+vec2(uTime*.05,b.w*7.))-.5)*.9,k=smoothstep(1.,.25,f)*(1.-smoothstep(.45,1.,b.y))*min(b.z,1.)*step(.01,uGore);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.24,.008,.012),k*gPud*.95);gDye=max(gDye,k*gPud);gRip*=1.-.3*k;}
          }else{ // Racines : des veines larges au pied, fines au bout, soulèvent le bitume. Une onde part du centre à chaque temps.
            vec2 p=vW.xz*.52+b.w*17.;p+=(vec2(n2(p*2.3),n2(p*2.3+7.7))-.5)*.75;float reach=min(1.,b.x*.45)*(1.-smoothstep(.8,1.,b.y)),k=l/s.z,v=min(crest(p),crest(p*1.9+4.)*.62),w=.075*(1.-k*.75),px=fwidth(v);float line=smoothstep(w+px,w*.25,v)*smoothstep(reach,reach-.18,k)*rim;
            float beat=pow(.5+.5*cos(6.2832*(uBeat.x-k*.8)),5.);gDetail+=line*1.4;diffuseColor.rgb*=1.-.6*line;gArc+=vec3(.62,.17,1.5)*line*(.22+uBeat.y*beat*1.5)*b.z;}
        }
        if(gIce>.01){float c=smoothstep(.05,.0,abs(fbm2(vW.xz*2.4+3.)-.5));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.42,.55,.64)*(.7+.5*n2(vW.xz*8.))+c*.25,gIce*.85);gDetail+=gIce*(c*.6+n2(vW.xz*13.)*.25);gRip*=1.-gIce;gPud*=1.-.72*gIce;}}
`;
// La même formule de flaque que ground.js, pour savoir où faire monter la vapeur ou naître une ride.
const fr = v => v - Math.floor(v), h21 = (x, y) => { let a = fr(x * 0.1031), b = fr(y * 0.1031), c = a; const d = a * (b + 33.33) + b * (c + 33.33) + c * (a + 33.33); a += d; b += d; c += d; return fr((a + b) * c); };
const n2 = (x, y) => { const i = Math.floor(x), j = Math.floor(y); let u = x - i, v = y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); const a = h21(i, j), b = h21(i + 1, j), c = h21(i, j + 1), d = h21(i + 1, j + 1); return (a + (b - a) * u) + ((c + (d - c) * u) - (a + (b - a) * u)) * v; };
const fbm2 = (x, y) => { let a = 0.5, s = 0; for (let i = 0; i < 5; i++) { s += a * n2(x, y); [x, y] = [1.6 * x - 1.2 * y, 1.2 * x + 1.6 * y]; a *= 0.5; } return s; };
const step = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export function puddleAt(x, z, wet = G.uWet.value, room = 1) {
  if (wet < 0.03) return 0; for (let i = 0; i < 3; i++) { const r = G.uRoof.value[i]; if (x > r.x && x < r.z && z > r.y && z < r.w) return 0; }
  return step(0.6 - 0.3 * wet, 0.66 - 0.26 * wet, fbm2(x * 0.17 + 9, z * 0.17 + 9) * 0.75 + fbm2(x * 0.11 + 2, z * 0.11 + 2) * 0.25) * step(0.02, 0.2, wet) * room;
}

// --- Traces dans la neige, le sable et la cendre -----------------------------------------------------------------
const SIDE = 256, SPAN = 64, MID = -18, prints = new Uint8Array(SIDE * SIDE), sheet = new T.DataTexture(prints, SIDE, SIDE, T.RedFormat, T.UnsignedByteType);
sheet.minFilter = sheet.magFilter = T.LinearFilter; sheet.unpackAlignment = 1; sheet.needsUpdate = true;
export const TREAD = { tTread: { value: sheet }, uTread: { value: new T.Vector4(0, MID, SPAN, 0) } };
export class Tread {
  constructor() { this.wait = 0; this.fade = 0; this.dirty = false; this.used = false; }
  // Un pas : r en mètres. Un corps tombé ou une explosion en laisse un plus grand.
  press(x, z, r = 0.16, k = 1) {
    const s = SIDE / SPAN, u = (x / SPAN + 0.5) * SIDE - 0.5, v = ((z - MID) / SPAN + 0.5) * SIDE - 0.5, w = Math.max(0.75, r * s); if (u < 2 || v < 2 || u > SIDE - 3 || v > SIDE - 3) return;
    for (let j = Math.floor(v - w); j <= Math.ceil(v + w); j++) for (let i = Math.floor(u - w); i <= Math.ceil(u + w); i++) { if (i < 0 || j < 0 || i >= SIDE || j >= SIDE) continue; const d = Math.hypot(i - u, j - v) / (w + 0.5), q = Math.max(0, 1 - d * d) * 255 * k, at = i + j * SIDE; if (q > prints[at]) prints[at] = q; } this.dirty = this.used = true;
  }
  // fall : ce qui tombe en ce moment recouvre les pas en une demi-minute. cover : épaisseur au sol.
  update(dt, cover, fall) {
    TREAD.uTread.value.w = cover > 0.2 && this.used ? 1 : 0; if (!this.used) return; if (cover < 0.05) { this.clear(); return; }
    this.fade += dt * (2 + 9 * fall); if (this.fade > 4) { const n = Math.floor(this.fade); this.fade -= n; let any = false; for (let i = 0; i < prints.length; i++) if (prints[i]) { prints[i] = Math.max(0, prints[i] - n); any = true; } this.used = any; this.dirty = true; }
    if (this.dirty && (this.wait -= dt) <= 0) { this.wait = 0.16; this.dirty = false; sheet.needsUpdate = true; }
  }
  clear() { prints.fill(0); this.used = this.dirty = false; sheet.needsUpdate = true; TREAD.uTread.value.w = 0; }
  at(x, z) { return prints[Math.round((x / SPAN + 0.5) * SIDE - 0.5) + Math.round(((z - MID) / SPAN + 0.5) * SIDE - 0.5) * SIDE] ?? 0; }
}
export const TREAD_PARS = 'uniform sampler2D tTread;uniform vec4 uTread;';
export const TREAD_COLOR = /* glsl */`
        if(uTread.w>.5&&gCov>.02){vec2 tu=(vW.xz-uTread.xy+(vec2(n2(vW.xz*6.),n2(vW.xz*6.+9.))-.5)*.16)/uTread.z+.5;if(max(abs(tu.x-.5),abs(tu.y-.5))<.49){float td=smoothstep(.12,.62,textureLod(tTread,tu,0.).r)*min(1.,gCov*1.4);
          diffuseColor.rgb*=mix(vec3(1.),vec3(.20,.24,.34),td);gDetail-=td*2.6;}}`;

// --- Lampes mortes --------------------------------------------------------------------------------------------------
// Tout ce qui brille dans le rayon d'une entrée s'éteint : lampe éclatée (petit rayon) ou coin de rue d'un générateur mort (grand rayon).
export const DARKS = 12, DARK = { uDark: { value: vecs(DARKS) }, uDarks: { value: 0 } };
export class Dark {
  constructor() { this.list = []; this.version = 0; this.clear(); }
  // y à null : toute la hauteur.
  put(key, x, y, z, r, goal = 1) { let d = this.list.find(o => o.key === key); if (!d) { if (this.list.length >= DARKS) { const i = this.list.findIndex(o => String(o.key).startsWith('lampe')); if (i < 0) return null; this.list.splice(i, 1); } d = { key, x, y, z, r, k: 0 }; this.list.push(d); } d.goal = goal; return d; }
  drop(prefix) { this.list = this.list.filter(d => !String(d.key).startsWith(prefix)); this.version++; this.write(); }
  update(dt, t, calm) {
    let moved = false; for (const d of this.list) { if (d.k === d.goal) continue; const was = d.k; d.k += Math.sign(d.goal - d.k) * dt / 0.9; if ((d.goal - d.k) * Math.sign(d.goal - was) <= 0) d.k = d.goal; d.now = d.k === d.goal || calm ? d.k : d.k > 0.12 && Math.sin(t * 47) * Math.sin(t * 29) > 0.1 ? 0.25 : Math.min(1, d.k * 2); moved = true; }
    if (this.list.some(d => d.goal === 0 && d.k === 0)) { this.list = this.list.filter(d => d.goal || d.k); moved = true; } if (moved) { this.version++; this.write(); } return moved;
  }
  write() { DARK.uDarks.value = this.list.length; this.list.forEach((d, i) => DARK.uDark.value[i].set(d.x, d.z, d.r, d.now ?? d.k)); }
  clear() { this.list.length = 0; this.version++; DARK.uDarks.value = 0; }
}
export const dark = new Dark();
// Part de lumière qui reste en un point, 0 à 1.
export function lit(x, y, z) { let k = 1; for (const d of dark.list) { const v = d.now ?? d.k; if (v && Math.hypot(x - d.x, z - d.z, d.y === null ? 0 : y - d.y) < d.r) k = Math.min(k, 1 - v); } return k; }
// Même chose dans la matière lumineuse d'une ampoule ou d'un tube : toutes les lampes d'une rue partagent un seul maillage.
export function dims(m) {
  const hook = m.onBeforeCompile = s => {
    Object.assign(s.uniforms, DARK); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vDk;').replace('#include <project_vertex>', `#include <project_vertex>
      {vec4 q=vec4(transformed,1.);
      #ifdef USE_BATCHING
      q=batchingMatrix*q;
      #endif
      #ifdef USE_INSTANCING
      q=instanceMatrix*q;
      #endif
      vDk=(modelMatrix*q).xz;}`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec2 vDk;uniform vec4 uDark[${DARKS}];uniform float uDarks;`).replace('#include <color_fragment>', `#include <color_fragment>
      for(int i=0;i<${DARKS};i++){if(float(i)>=uDarks)break;if(distance(vDk,uDark[i].xy)<uDark[i].z)diffuseColor.rgb*=1.-uDark[i].w*.985;}`);
  };
  m.customProgramCacheKey = () => 'lampe'; m.userData.hook = hook; return m;
}

// --- Souffle -----------------------------------------------------------------------------------------------------------
// Une explosion pousse la pluie, la neige, le sable et la brume : coquille vide au centre, gouttes serrées au bord.
export const PUSH = { uPush: { value: vecs(3) }, uPushK: { value: Array.from({ length: 3 }, () => new T.Vector2()) } };
const winds = [];
export function blast(x, y, z, r) { winds.push({ x, y, z, r, t: 0 }); if (winds.length > 3) winds.shift(); }
export function blow(dt) { let n = 0; for (const b of winds) if ((b.t += dt) < 1) winds[n++] = b; winds.length = n; for (let i = 0; i < 3; i++) { const b = winds[i], k = PUSH.uPushK.value[i]; if (!b) { k.set(0, 0); continue; } PUSH.uPush.value[i].set(b.x, b.y, b.z, b.r); k.set(b.r * 2.6 * (1 - Math.exp(-b.t * 5.5)), (1 - b.t) ** 1.5); } }
export const hush = () => { winds.length = 0; blow(0); };
export const PUSH_GLSL = 'uniform vec4 uPush[3];uniform vec2 uPushK[3];void shove(inout vec3 p,inout float a){for(int i=0;i<3;i++){float s=uPushK[i].y,R=uPushK[i].x;if(s<.01)continue;vec3 d=p-uPush[i].xyz;float l=length(d),g=exp(-pow((l-R)*1.1,2.));p+=d/max(l,.1)*g*s*2.;a*=(1.+g*s*6.)*mix(1.,smoothstep(R*.5,R,l),s);}}';

// Temps de la musique : x phase en temps, y force. Sans musique, un cœur lent.
export function pulse(beat, t, calm) { const v = uBeat.value; v.x = beat ? beat.beat : t * 1.1; v.y = calm ? 0.35 : beat ? 1 : 0.7; }
export const uBeat = G.uBeat;
