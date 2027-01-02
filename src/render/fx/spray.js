// Projections : gouttes, brume, grains, éclats, braises, sang, flocons, copeaux, verre, étincelles. Chaque grain est lancé une fois par le processeur, puis suivi entièrement par la carte graphique, en un seul appel.
// Sert deux fois : aux surfaces d'eau (water.js) et aux effets (fx.js). emit(genre, x, y, z, vx, vy, vz, options) ; le plafond dépend de la qualité.
import * as T from 'three';
import { G, FOG } from '../env.js';
import { NOISE } from '../glsl.js';
import { LIGHTS, lit } from './particles.js';
import { near, deep, AIR, SOFT } from './near.js';

export const DROP = { drop: 0, mist: 1, grain: 2, chip: 3, ember: 4, blood: 5, flake: 6, sheet: 7, splinter: 8, shard: 9, spark: 10 };
// [gravité, frottement de l'air, prise au vent, se pose au sol]
const NATURE = [[9.8, 0.5, 0.35, 1], [-0.15, 1.6, 0.8, 0], [9, 2.2, 0.35, 1], [10, 0.9, 0.05, 1], [-0.6, 0.8, 1.3, 0], [10.5, 0.7, 0.12, 1], [2.2, 2.4, 1, 1], [7, 1.1, 0.1, 1], [8.5, 1.1, 0.12, 1], [9.8, 0.5, 0.03, 1], [9.8, 0.5, 0.02, 1]];
const BOUNCE = [0, 0, 0.12, 0.32, 0, 0, 0, 0, 0.24, 0.34, 0.5]; // part de la vitesse rendue par le sol, une seule fois
export const CAP = [420, 1400, 2600], SPLAT = 0.24; // grains vivants par qualité ; durée de l'éclaboussure au sol
// Instant où un grain lancé de y à la vitesse vy touche le sol ; Infinity s'il s'éteint avant.
export function landing(y, vy, g, drag, floor, life) {
  const at = t => y + vy * (drag > 0.01 ? (1 - Math.exp(-t * drag)) / drag : t) - 0.5 * g * t * t - floor; if (at(life) > 0) return Infinity; let a = 0, b = life; for (let i = 0; i < 16; i++) { const m = (a + b) / 2; if (at(m) > 0) a = m; else b = m; } return b;
}
const V = `attribute vec4 aA,aB,aC,aD,aE;uniform float uTime,uPix,uLively;uniform vec3 uSunDir;uniform vec4 uLp[${LIGHTS}];uniform vec3 uLc[${LIGHTS}];varying vec2 q;varying vec4 c;varying vec3 w,vL;varying vec4 k;varying vec3 g;const float BO[11]=float[11](${BOUNCE.map(v => v.toFixed(2)).join(',')});${AIR}
void main(){float t=uTime-aA.w,l=t/aB.w,K=aD.x;q=position.xy*2.;c=vec4(aC.rgb,0.);k=vec4(K,0.,l,0.);w=vL=g=vec3(0.);gl_Position=vec4(2.,2.,2.,1.);if(t<0.||l>1.)return;
float th=min(t,aE.y),post=t-th,ex=exp(-th*aD.z),e=aD.z>.01?(1.-ex)/aD.z:th;vec3 wind=vec3(aE.z,0.,aE.w),p=aA.xyz+aB.xyz*e+wind*(th-e),v=aB.xyz*ex+wind*(1.-ex);p.y-=.5*aD.y*th*th;v.y-=aD.y*th;
float seed=fract(sin(dot(aA.xyz,vec3(12.9,78.2,37.7)))*43758.5);k.w=seed;bool mist=abs(K-1.)<.5,wet=K<.5||abs(K-5.)<.5||abs(K-7.)<.5,down=post>0.;
// Ce qui est dur rebondit une fois, puis reste posé.
float bo=BO[int(K+.5)],fly=th;if(down&&bo>0.){float up=max(-v.y,0.)*bo,t2=min(post,2.*up/max(aD.y,.1));p+=vec3(v.x*.5*t2,up*t2-.5*aD.y*t2*t2,v.z*.5*t2);v=vec3(v.x*.5,up-aD.y*t2,v.z*.5);fly+=t2;down=post>t2+.001;}
if(abs(K-6.)<.5&&!down){float sw=fly*3.+seed*40.;p+=vec3(sin(sw),0.,cos(sw*.8))*.09*smoothstep(0.,.6,fly);}
vec3 r=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]),u=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]),toC=cameraPosition-p;float far=length(toC),s=aC.w*(mist?1.+l*3.2:abs(K-7.)<.5?1.+l*2.:1.-l*.35)*(1.+clamp(far-6.,0.,34.)*(mist?.055:.06)),a=aD.w*(mist?smoothstep(0.,.15,l)*(1.-l):1.-l*l*l);
if(mist&&aD.y>.01&&aE.x>-90.)p.y=max(p.y,aE.x+s*.3);
float fl=1.;if(down&&wet){float n=post/${SPLAT};if(n>1.)return;r=vec3(1.,0.,0.);u=vec3(0.,0.,-1.);p.y=aE.x+.015;s*=1.3+n*2.2;a*=(1.-n)*.8;k.y=1.;}
else if(!mist){float pull=(K<.5||abs(K-5.)<.5?.2:abs(K-7.)<.5?.14:abs(K-4.)<.5?.1:K>9.5?1.1:0.)*uLively;float sp=down?0.:length(v);if(pull>0.&&sp>.4){vec3 d=v/sp;vec3 x=cross(d,toC);if(dot(x,x)>1e-6)r=normalize(x);u=d*min(1.+sp*pull,K>9.5?11.:5.);}
else{float an=seed*6.28+fly*(4.+seed*14.)*uLively;vec3 r0=r;r=cos(an)*r+sin(an)*u;u=cos(an)*u-sin(an)*r0;
// Culbute : la pièce se présente de face puis de chant.
if(K>2.5&&(K<3.5||K>5.5)){float tu=abs(cos(seed*17.+fly*(5.+seed*11.)*uLively));fl=tu;u*=K>7.5&&K<8.5?max(.11+.07*tu,far*uPix*1.7/max(s,1e-4)):down?.8:.3+.7*tu;}}}
// Jamais plus fin qu'un point de l'image : la goutte garde sa présence en perdant de l'opacité.
if(!mist){float px=far*uPix*2.4;if(s<px){a*=max(.45,s/px);s=px;}}
w=p+(r*position.x+u*position.y)*s;for(int i=0;i<${LIGHTS};i++){float d=length(uLp[i].xyz-p);vL+=uLc[i]/(1.+d*d*.35)*smoothstep(uLp[i].w,uLp[i].w*.3,d);}vL+=airLight(p);
// Une goutte ou une brume à contre-jour s'allume.
float back=max(dot(normalize(-toC),normalize(uSunDir+1e-4)),0.);k.z=mist||wet?pow(back,6.):fl;vec3 S=normalize(uSunDir+1e-4);g=vec3(dot(normalize(r),S),dot(normalize(u),S),dot(normalize(toC),S));
gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);vec4 mid=projectionMatrix*viewMatrix*vec4(p,1.);a*=smoothstep(.35,mist?2.6:1.2,far)*clearAim(mid,mist?.6:.9);c.a=a;}`;
const F = `varying vec2 q;varying vec4 c;varying vec3 w,vL,g;varying vec4 k;${NOISE}${FOG}${SOFT}
// Contour de caillou : jamais deux fois le même. Modelé : la face tournée vers le soleil ou la lune est claire, l'autre sombre.
float lump(float r,float s){float t=atan(q.y,q.x);return smoothstep(.0,-.16,r-.70-.17*sin(t*2.+s*41.)-.10*sin(t*3.+s*97.)-.05*sin(t*7.+s*23.));}
void main(){float r=length(q),K=k.x,a,m=1.;bool soft=K<1.5||abs(K-5.)<.5||abs(K-7.)<.5;float shape=soft?1.:.5+.75*clamp(.45+dot(q,g.xy)*.8+g.z*.25,0.,1.);
vec3 light=uFogTint*2.6+uFogSun*(.4+(soft?k.z*2.2:1.1*max(shape-.6,0.)))+.03+uFlashLight*.6+vL,col=c.rgb*light*shape;if(!soft){float h=fract(k.w*7.31);col*=(.6+.75*fract(k.w*3.17))*vec3(1.08-.16*h,1.,.92+.16*h);}
if(k.y>.5){a=K>6.5?smoothstep(1.,.3,r):smoothstep(.3,.05,abs(r-.7))+smoothstep(.4,.1,r)*.4;}
else if(K<.5){a=smoothstep(1.,.2,r);col=col*(.75+.5*smoothstep(-.6,.8,q.y))+smoothstep(.55,.0,length(q-vec2(-.2,.3)))*(light*.9+.04);}
else if(K<1.5){float n=fbm2(q*1.7+w.xz+k.w*17.),h=fbm2(q*4.3-k.w*9.);a=smoothstep(1.,.15,r+n*1.05-.42)*(.35+1.1*h)*contact(.45);col*=.72+.55*n+.25*q.y;}
else if(K<2.5){a=lump(r,k.w);}
else if(K<3.5){a=lump(r,k.w);col*=.7+.65*step(0.,q.x*sin(k.w*50.)+q.y*cos(k.w*50.));}
else if(K<4.5){a=smoothstep(1.,.0,r);col=c.rgb*(1.+2.*smoothstep(.4,.0,r));m=0.;}
else if(K<5.5){a=smoothstep(1.,.6,r);col+=smoothstep(.35,.1,length(q-vec2(-.25,.35)))*.12*(uFogSun+vL+.15);}
else if(K<6.5){a=lump(r*1.05,k.w)*(.55+.45*smoothstep(.95,.3,r));}
else if(K>9.5){float e=abs(q.x);a=smoothstep(1.,.2,e)*smoothstep(1.,.75,q.y)*smoothstep(-1.,.6,q.y);col=c.rgb*(.5+2.2*smoothstep(.6,.0,e)*smoothstep(-.4,.9,q.y));m=0.;}
else if(K>8.5){vec2 t=vec2(abs(q.x)*1.5+.35*sin(k.w*60.)*q.x,q.y);float e=max(t.x*.8+t.y*.55,-t.y)-.62;a=smoothstep(.05,-.05,e)*(.45+.4*step(0.,q.x)+.5*smoothstep(-.16,-.02,e));float gl=pow(k.z,14.);col=c.rgb*(light*(.5+.6*step(0.,q.x))+gl*(uFogSun*3.+uFogTint*3.+vL*2.+.35));a=max(a,smoothstep(.05,-.05,e)*gl);}
else if(K>7.5){float y=q.y*1.3+.55*(q.x*q.x-.4)*(k.w>.5?1.:-1.);a=smoothstep(1.,.72,abs(y))*smoothstep(1.,.86,abs(q.x)+.1*sin(k.w*70.+q.y*4.));col*=.72+.5*step(0.,y)+.18*sin(q.y*8.+k.w*20.);}
else{float n=fbm2(vec2(q.x*2.6,q.y*1.1)+k.w*31.),h=fbm2(vec2(q.x*5.,q.y*2.4)-k.w*17.);a=smoothstep(.62,.42,r*.62+n*.55)*smoothstep(.2,.42,h+.32*(1.-r))*contact(.2);col+=smoothstep(.5,.75,n)*.08*(uFogSun+vL+.12);}
a*=c.a;if(a<.004)discard;if(m>.5)gl_FragColor=vec4(airFog(col,w,cameraPosition)*a,a);else gl_FragColor=vec4(min(col,vec3(6.))*a*exp(-distance(w,cameraPosition)*uFog*.7),0.);}`;

export class Spray {
  constructor(parent, max, order = 8) {
    this.max = max; this.next = 0; this.last = -1; this.lively = { value: 1 }; this.dead = new Float64Array(max).fill(-1); this.rank = new Uint8Array(max); const g = new T.InstancedBufferGeometry().copy(new T.PlaneGeometry(1, 1)); this.arr = [];
    for (const n of ['aA', 'aB', 'aC', 'aD', 'aE']) { const a = new T.InstancedBufferAttribute(new Float32Array(max * 4), 4); a.setUsage(T.DynamicDrawUsage); g.setAttribute(n, a); this.arr.push(a); } this.arr[0].array.fill(-999); g.instanceCount = max; this.lo = max; this.hi = -1;
    const m = this.mesh = new T.Mesh(g, new T.ShaderMaterial({ uniforms: { ...G, ...lit, ...near, uLively: this.lively }, vertexShader: V, fragmentShader: F, transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor }));
    // onBeforeRender : la carte a déjà reçu les places changées.
    m.name = 'projections'; m.frustumCulled = false; m.renderOrder = order; m.visible = false; m.onBeforeRender = (r, scene, camera) => { this.lo = this.max; this.hi = -1; deep(r, scene, camera, m.material); }; parent.add(m);
  }
  // Une place libre parmi les huit suivantes ; sinon le décor renonce et un impact remplace le plus ancien décor trouvé. pr : comme les autres particules, 0 signal à 4 décor.
  slot(pr) { const now = G.uTime.value; for (let i = 0; i < 8; i++) { const j = (this.next + i) % this.max; if (this.dead[j] <= now || this.dead[j] > now + 60) return j; } if (pr > 2) return -1; for (let i = 0; i < 8; i++) { const j = (this.next + i) % this.max; if (this.rank[j] > pr) return j; } return pr < 2 ? this.next % this.max : -1; }
  // o : { size, life, color, a, g, drag, w prise au vent, floor, pr }
  emit(kind, x, y, z, vx, vy, vz, o = {}) {
    const k = DROP[kind] ?? 0, n = NATURE[k], pr = o.pr ?? 3, i = this.slot(pr); if (i < 0) return false; this.next = (i + 1) % this.max; const life = o.life ?? 0.8, g = o.g ?? n[0], drag = o.drag ?? n[1], wind = (o.w ?? n[2]) * 2.6, floor = o.floor ?? 0, now = G.uTime.value, c = o.color ?? [0.8, 0.9, 0.95]; if (y <= floor) y = floor + 0.015;
    const down = n[3] && floor > -90 ? landing(y, vy, g, drag, floor, life) : Infinity, [A, B, C, D, E] = this.arr; A.setXYZW(i, x, y, z, now); B.setXYZW(i, vx, vy, vz, life); C.setXYZW(i, c[0], c[1], c[2], o.size ?? 0.05); D.setXYZW(i, k, g, drag, o.a ?? 0.85); E.setXYZW(i, floor, Math.min(down, 999), G.uWind.value.x * wind, G.uWind.value.y * wind);
    this.dead[i] = now + life; this.rank[i] = pr; this.last = Math.max(this.last > now + 60 ? -1 : this.last, now + life); this.lo = Math.min(this.lo, i); this.hi = Math.max(this.hi, i); return true;
  }
  get count() { const now = G.uTime.value; let n = 0; for (const d of this.dead) if (d > now && d <= now + 60) n++; return n; }
  // À appeler une fois par image : n'envoie que les places changées depuis le dernier dessin.
  update() { this.mesh.visible = !this.off && this.last > G.uTime.value; if (this.hi < 0) return; for (const a of this.arr) { a.clearUpdateRanges(); a.addUpdateRange(this.lo * 4, (this.hi - this.lo + 1) * 4); a.needsUpdate = true; } }
  clear() { this.arr[0].array.fill(-999); this.arr[0].clearUpdateRanges(); this.arr[0].needsUpdate = true; this.dead.fill(-1); this.last = -1; this.next = 0; this.lo = this.max; this.hi = -1; this.mesh.visible = false; }
  dispose() { this.mesh.removeFromParent(); this.mesh.geometry.dispose(); this.mesh.material.dispose(); }
}
