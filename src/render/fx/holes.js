// Traces de balles sur ce qui ne bouge pas : murs pleins, façades, objets. Une forme par matière, posée selon la normale, en un seul appel ; les plus anciennes s'effacent en fondu.
// Moyenne et plus : chaque trace est projetée sur la surface réellement dessinée, lue dans la profondeur ; elle ne flotte donc jamais, et disparaît avec l'objet. Basse, sans profondeur lisible : une plaque à dix centimètres du mur, devant les lames et les moulures, et rien sur les objets.
import * as T from 'three';
import { G, FOG } from '../env.js';
import { NOISE } from '../glsl.js';
import { near, deep, AIR } from './near.js';

export const HOLES = [64, 160, 320]; // traces gardées par qualité
export const HOLE = { concrete: 0, tile: 0, asphalt: 0, bone: 0, brick: 1, glass: 2, ice: 2, metal: 3, machine: 3, armor: 3, wood: 4, sand: 4 };
const SIZE = [0.2, 0.23, 0.34, 0.19, 0.24], AHEAD = [0.18, 0.35], BEHIND = [0.35, 0.95]; // rayon par forme ; écart admis devant et derrière le point calculé, mur puis objet : assez pour un relief, trop peu pour un passant
const V = `attribute vec4 aAt,aN;attribute vec3 aK;uniform float uPix,uHead,uMax;uniform vec3 uDeep;varying vec3 w;flat varying vec3 vP,vN,vT,vU,vL;flat varying vec4 k;flat varying vec2 m;${AIR}
void main(){vec3 n=aN.xyz,p=aAt.xyz,c=cameraPosition-p;float far=length(c),s=aAt.w,age=uHead-aK.y,fade=smoothstep(uMax-1.,uMax*.8,age);
// À distance, la trace garde quelques points d'image, sans dépasser un peu plus de deux fois sa taille.
s*=clamp(far*uPix*7./s,1.,2.2);
vec3 u=abs(n.y)>.9?vec3(0.,0.,-1.):normalize(vec3(0.,1.,0.)-n*n.y),t=cross(u,n);vP=p;vN=n;vT=t;vU=u;k=vec4(aK.x,aK.z,s,fade);float back=aN.w;m=vec2(back,far*uPix/s);
vL=airLight(p+n*.25);
if(uDeep.z>.5){float d=dot(c/max(far,1e-3),n),R=s+back*sqrt(max(1.-d*d,0.));vec3 r=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]),v=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]);w=p+(r*position.x+v*position.y)*2.*R;}
else w=p+n*.1+(t*position.x+u*position.y)*2.*s;
gl_Position=fade<=0.||(uDeep.z<.5&&back>.5)||dot(c,n)<.05?vec4(2.,2.,2.,1.):projectionMatrix*viewMatrix*vec4(w,1.);}`;
// La couleur sort en deux parts : ce que la matière à vif ajoute, et ce qui reste du mur (alpha, au-dessus de 1 pour un éclat clair) : l'éclairage du mur est ainsi gardé.
const F = `varying vec3 w;flat varying vec3 vP,vN,vT,vU,vL;flat varying vec4 k;flat varying vec2 m;uniform highp sampler2D tDeep;uniform vec3 uDeep;${NOISE}${FOG}
void main(){vec3 P=w;float on=k.w;
if(uDeep.z>.5){float d=texelFetch(tDeep,ivec2(gl_FragCoord.xy),0).r,z=uDeep.x*uDeep.y/(uDeep.y-d*(uDeep.y-uDeep.x));P=cameraPosition+(w-cameraPosition)*z*gl_FragCoord.w;vec3 N=normalize(cross(dFdx(P),dFdy(P))+1e-9);float h=dot(P-vP,vN);on*=smoothstep(.3,.45,abs(dot(N,vN)))*step(-m.x,h)*step(h,m.x>.5?${AHEAD[1]}:${AHEAD[0]});}
vec2 q=vec2(dot(P-vP,vT),dot(P-vP,vU))/k.z;float K=k.x,sd=k.y,r=length(q),px=clamp(m.y*1.2,.012,.35);if(r>1.||on<=0.)discard;
vec3 S=normalize(uSunDir+1e-4);vec2 l=vec2(dot(S,vT),dot(S,vU))+vec2(0.,.55),dir=q/max(r,1e-3);float rel=dot(-dir,l),n=fbm2(q*2.3+sd*37.),an=atan(q.y,q.x),mul=1.;
vec3 L=(uFogTint*2.2+uFogSun*max(dot(vN,S),0.)*1.1+.02+uFlashLight*.6+vL)*.5,add=vec3(0.);float grit=n2(q*17.+sd*90.),fine=smoothstep(.3,.06,px),big=smoothstep(.08,.22,px); // big : vue de loin, le trou s'élargit et la matière à vif ressort
if(K<.5){float e=r*(1.45-n*1.1)+.07*sin(an*3.+sd*40.)+(grit-.5)*.1,chip=smoothstep(.7+px,.7-px,e),hole=smoothstep(.25+.1*big+px,.25+.1*big-px,e),bowl=smoothstep(.12,.7,e);
  float cr=smoothstep(.03+px*.5,.0,abs(fract(an*.955+sd*7.+n*.25)-.5)*r)*smoothstep(1.,.7,r)*(1.-chip);
  mul=mix(1.+.15*smoothstep(1.,.6,r),(1.25+.75*bowl)*(1.+.45*rel)*(.8+.4*grit),chip)*mix(1.,.08,hole)*(1.-cr*.6);add=L*vec3(.36,.345,.32)*chip*(1.-hole)*(.35+.65*bowl)*(.6+.5*rel)*(.7+.6*grit);}
else if(K<1.5){vec2 b=abs(q*vec2(.82,1.25));float e=mix(max(b.x,b.y),r,.45)*(1.4-n*.95)+(grit-.5)*.12,chip=smoothstep(.6+px,.6-px,e),hole=smoothstep(.2+.12*big+px,.2+.12*big-px,e),bowl=smoothstep(.1,.6,e),edge=smoothstep(.12+px,.01,abs(e-.62));
  mul=mix(1.,(.75+.5*bowl)*(1.+.5*rel),chip)*mix(1.,.1,hole)*(1.-edge*(1.-chip)*.45);add=L*mix(vec3(.42,.085,.04),vec3(.52,.17,.09),grit)*(chip*(1.-hole)*(.3+.7*bowl)*(.75+.6*rel)+smoothstep(.95,.6,r)*.05);}
else if(K<2.5){float A=an*1.7507+sd*9.+(n-.5)*.35,id=mod(floor(A),11.),f=fract(A)-.5+(h11(id+sd*50.)-.5)*.62,len=.35+.65*h11(id*3.1+sd*20.),ray=smoothstep(.011*(1.4-r)+px*.45,.0,abs(f)*r*.57)*smoothstep(len,len-.3,r)*(.45+.55*h11(id*7.3+sd));
  float g=fract(A)-.5,ring=0.;for(int i=0;i<2;i++){float o=float(i),at=(.24+.27*o)*(.8+.4*h11(id+o*9.+sd*31.));ring=max(ring,smoothstep(.012+px*.4,.0,abs(r*cos(g*.57)-at))*step(.35+.25*o,h11(id*1.7+o*5.+sd*11.)));}
  float hole=smoothstep(.075+px*.6,.075-px*.4,r+(grit-.5)*.05),milk=smoothstep(.3,.07,r+(n-.5)*.35)*.5,c=max(max(ray,ring*.6),milk);mul=mix(1.-.22*smoothstep(.9,.2,r),.6,c)*mix(1.,.06,hole);add=L*vec3(.8,.92,.98)*(.75+.8*max(rel,0.))*c*(1.-hole);}
else if(K<3.5){float c=cos(sd*6.28),s=sin(sd*6.28);vec2 v=vec2(c*q.x+s*q.y,c*q.y-s*q.x);float dish=smoothstep(.6,.25,r),rim=smoothstep(.15+px*.5,.0,abs(r-.47)),bare=smoothstep(.34+px*.6,.34-px*.6,r*(.75+n*.6)),dot_=smoothstep(.14+px*.5,.14-px*.5,r);
  float y=v.y+.05*sin(v.x*5.),line=smoothstep(.045+px*.6,.0,abs(y))*smoothstep(.1,.2,v.x)*smoothstep(1.,.6,v.x),under=smoothstep(.05,.0,abs(y+.09))*smoothstep(.1,.2,v.x)*smoothstep(1.,.6,v.x)*fine;
  mul=(1.+dish*rel*.9-rim*rel*.6)*mix(1.,.6,max(bare,line)*.6)*(1.-under*.5)*mix(1.,.06,dot_);add=L*vec3(.62,.64,.68)*(max(bare*(.55+.7*rel)*(.75+.5*grit),line*.8)+rim*max(-rel,0.)*.4)*(1.-dot_);}
else{float j=n2(vec2(q.x*9.,sd*30.+sign(q.y)*3.))-.5,t=abs(q.x),split=smoothstep(.1+px*.5,.01,abs(q.y+.05*sin(q.x*4.+sd*20.))*(1.-.3*big)+max(t-.4,0.)*.3),raw=smoothstep(.25+px*.6,.17,abs(q.y)+j*.26+max(t-.25,0.)*.38)*smoothstep(1.,.7,t);
  float g=.55+.8*n2(vec2(q.x*2.5,q.y*30.+sd*40.));mul=mix(1.,.8*g,raw)*mix(1.,.05,split)*(1.-.3*smoothstep(.5,.2,abs(q.y))*(1.-raw)*smoothstep(.9,.5,t));add=L*vec3(.5,.31,.15)*raw*g*(1.-split)*(.85+.3*sign(q.y)*-l.y);}
if(K<2.||K>3.5)add*=1.+.8*big;vec3 far=airFog(vec3(0.),P,cameraPosition),full=airFog(vec3(1.),P,cameraPosition);add*=max(full-far,0.);gl_FragColor=vec4(add*on,mix(1.,mul,on));}`;

export class Holes {
  constructor(parent, quality) {
    this.max = HOLES[quality] ?? HOLES[1]; this.n = 0; this.head = { value: 0 }; const g = this.g = new T.InstancedBufferGeometry().copy(new T.PlaneGeometry(1, 1)); this.arr = [['aAt', 4], ['aN', 4], ['aK', 3]].map(([n, k]) => { const a = new T.InstancedBufferAttribute(new Float32Array(this.max * k), k); g.setAttribute(n, a); return a; }); g.instanceCount = 0;
    const m = this.mesh = new T.Mesh(g, new T.ShaderMaterial({ uniforms: { ...G, ...near, uHead: this.head, uMax: { value: this.max } }, vertexShader: V, fragmentShader: F, transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.SrcAlphaFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor }));
    m.name = 'traces de balles'; m.frustumCulled = false; m.renderOrder = 1; m.visible = false; m.userData.mirror = false; m.onBeforeRender = (r, scene, camera) => { deep(r, scene, camera, m.material); m.material.depthTest = near.uDeep.value.z < 0.5; }; parent.add(m);
  }
  // p : point touché, avec sa normale au sol p.n pour un mur ; sans elle, un objet, marqué face au tir d. Rend faux si la matière ne garde rien.
  add(p, d, matter, s = 1) {
    const k = HOLE[matter]; if (k === undefined) return false; const wall = !!p.n; let x, y = 0, z; if (wall) { x = p.n.x; z = p.n.z; if (Math.hypot(x, z) < 0.5) y = 1; } else { if (!d) return false; x = -d.x; y = -(d.y ?? 0); z = -d.z; } const l = Math.hypot(x, y, z); if (!(l > 0.01)) return false;
    const i = this.n % this.max, [A, N, K] = this.arr; A.setXYZW(i, p.x, p.y, p.z, SIZE[k] * Math.min(2.2, Math.max(0.7, s))); N.setXYZW(i, x / l, y / l, z / l, BEHIND[wall ? 0 : 1]); K.setXYZ(i, k, this.n, Math.random()); this.n++; for (const a of this.arr) a.needsUpdate = true; this.g.instanceCount = Math.min(this.n, this.max); this.mesh.visible = !this.off; return true;
  }
  // Un objet détruit ou retiré emporte ses traces.
  free(p, r = 1) { const [A, N] = this.arr; let hit = false; for (let i = 0; i < this.g.instanceCount; i++) if (N.getW(i) > 0.5 && Math.hypot(A.getX(i) - p.x, A.getZ(i) - p.z) < r + 0.35) { A.setY(i, -99); hit = true; } if (hit) A.needsUpdate = true; }
  update(dt) { const h = this.head; h.value += (this.n - h.value) * Math.min(1, dt * 6); this.mesh.visible = !this.off && this.n > 0; }
  clear() { this.n = 0; this.head.value = 0; this.g.instanceCount = 0; this.mesh.visible = false; }
  dispose() { this.mesh.removeFromParent(); this.g.dispose(); this.mesh.material.dispose(); }
}
