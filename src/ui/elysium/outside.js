// Ce qui entoure les salles : le ciel et la ville morte, la roche en coupe, le toit, l'ascenseur et le métro.
import * as T from 'three';
import { NOISE } from '../../render/glsl.js';
import { M } from './mold.js';
import { PLAN, FLOORS, METRO, WIDTH, SHAFT, H, D } from './plans.js';
import { SHARED } from './matter.js';
const { paint, wood, metal, iron, brass, cloth, concrete, glow, soft, brick, gloss, earth, plank, leaf } = M;

// Moment de la soirée : bas du ciel, haut du ciel, force de la nuit.
const SKY = [
  [[0.95, 0.34, 0.36], [0.20, 0.10, 0.30], 0.25], [[0.36, 0.17, 0.36], [0.045, 0.045, 0.16], 0.6],
  [[0.12, 0.10, 0.24], [0.014, 0.018, 0.06], 1], [[0.05, 0.07, 0.15], [0.006, 0.010, 0.035], 0.9]
].map(([a, b, n]) => [new T.Vector3(...a), new T.Vector3(...b), n]);
export function makeSky() {
  const m = new T.ShaderMaterial({
    depthWrite: false, uniforms: { uTime: SHARED.uTime, uLow: { value: new T.Vector3() }, uHigh: { value: new T.Vector3() }, uNight: { value: 0.3 }, uFall: { value: 0 } },
    vertexShader: 'varying vec3 vP;void main(){vP=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}',
    fragmentShader: `varying vec3 vP;uniform float uTime,uNight,uFall;uniform vec3 uLow,uHigh;${NOISE}
  void main(){
    vec2 p=vP.xy;float h=clamp((p.y+2.)/44.,0.,1.);vec3 c=mix(uLow,uHigh,pow(h,.42));
    float cl=fbm2(p*vec2(.035,.09)+vec2(uTime*.006,0.)),cl2=fbm2(p*vec2(.07,.16)-vec2(uTime*.009,3.)),dens=smoothstep(.44,.78,cl*.7+cl2*.35);
    vec2 mp=p-vec2(17.,20.);float md=length(mp),moon=smoothstep(2.05,1.98,md),mt=.75+.35*fbm2(mp*1.3);
    vec2 g=floor(p*2.6);float st=step(.982,h21(g))*smoothstep(.45,.1,length(fract(p*2.6)-.5))*(.5+.5*sin(uTime*2.+h21(g+3.)*60.));
    c+=st*uNight*(1.-dens)*vec3(.8,.85,1.)*smoothstep(.1,.5,h);
    c+=moon*mt*vec3(1.3,1.22,1.05)*uNight;c+=exp(-md*.16)*vec3(.16,.17,.24)*uNight;
    vec3 cc=mix(uLow*.85+.02,uHigh*2.2+uLow*.35,h);cc+=exp(-md*.12)*vec3(.22,.22,.30)*uNight*(.3+cl2);c=mix(c,cc,dens*.75);
    for(int i=0;i<4;i++){float f=float(i),w=5.4-f*1.05,x=p.x/w+f*37.3,id=floor(x),fx=fract(x);
      float hb=(2.2+9.*pow(h11(id*1.7+f*9.),2.))*(1.34-f*.2)+2.,broken=.8*step(.62,h11(id+f*3.))*(n2(vec2(p.x*2.2,f))*1.6);
      float edge=step(.05,fx)*step(fx,.95-.25*step(hb*.72,p.y)),b=edge*step(p.y,hb-broken);
      if(h11(id*3.1+f)>.7)b=max(b,step(abs(fx-.5),.012)*step(p.y,hb+3.2));
      vec3 bc=mix(uLow*.42+uHigh*.5,vec3(.018,.014,.026),.25+f*.23);
      vec2 wq=vec2(p.x*(1.5+.25*f),p.y*1.35),wi=floor(wq),wf=fract(wq);
      float lit=step(.955-.02*f,h21(wi+f*17.))*step(.22,wf.x)*step(wf.x,.72)*step(.25,wf.y)*step(wf.y,.75);
      vec3 lamp=mix(vec3(1.,.62,.25),vec3(.5,.8,1.),step(.86,h21(wi*3.)));
      bc+=lit*lamp*(.5+.35*uNight)*(1.-.12*f);bc+=uLow*.13*exp(-max(p.y,0.)*.28);c=mix(c,bc,b);}
    float mist=exp(-max(p.y+.4,0.)*.32)*(.35+.4*fbm2(p*vec2(.12,.3)+vec2(uTime*.02,0.)));c=mix(c,uLow*.55+uHigh*.4,clamp(mist,0.,.8));
    if(uFall>.01){vec2 r=p*vec2(5.,.42);r.y+=uTime*7.;r.x+=p.y*.35;float d=step(.93,h21(floor(r)))*smoothstep(.2,0.,abs(fract(r.x)-.5));c+=d*.10*uFall*vec3(.7,.8,1.);}
    gl_FragColor=vec4(c,1.);}`
  });
  const mesh = new T.Mesh(new T.PlaneGeometry(300, 150), m), u = m.uniforms;
  mesh.position.set(0, 26, -46); mesh.renderOrder = -5; mesh.frustumCulled = false;
  return {
    mesh, rain(v) { u.uFall.value = v; }, dispose() { mesh.geometry.dispose(); m.dispose(); },
    set(slot, k = 1) { const s = SKY[slot]; u.uLow.value.lerp(s[0], k); u.uHigh.value.lerp(s[1], k); u.uNight.value += (s[2] - u.uNight.value) * k; }
  };
}

function quadMesh(quads, mat, extra) {
  const P0 = [], K = [], E = [], I = [], Z = D / 2 + extra;
  for (const [x0, x1, y0, y1, k = 0] of quads) { const a = P0.length / 3; P0.push(x0, y0, Z, x1, y0, Z, x1, y1, Z, x0, y1, Z); K.push(k, k, k, k); E.push(0, y1 - y0, 0, y1 - y0, y1 - y0, 0, y1 - y0, 0); I.push(a, a + 1, a + 2, a, a + 2, a + 3); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P0, 3)); g.setAttribute('aK', new T.Float32BufferAttribute(K, 1)); g.setAttribute('aE', new T.Float32BufferAttribute(E, 2)); g.setIndex(I);
  const mesh = new T.Mesh(g, mat); mesh.frustumCulled = false; return { mesh, dispose() { g.dispose(); mat.dispose(); } };
}
// La terre vue en coupe : strates, pierres, racines, et la lumière des salles qui déborde.
export function makeRock() {
  const quads = [], add = (x0, x1, y0, y1, k) => { if (x1 - x0 > 0.001 && y1 - y0 > 0.001) quads.push([x0, x1, y0, y1, k]); };
  const L = -140, R = 140, half = WIDTH / 2, x0 = -half + SHAFT;
  const bands = FLOORS.map((y, i) => ({ y0: y, y1: y + H, list: Object.values(PLAN).filter(p => p.row === i), shaft: i < 7 }));
  bands.push({ y0: METRO, y1: METRO + 2.7, metro: true }); bands.sort((a, b) => b.y1 - a.y1);
  let top = 0;
  for (const b of bands) {
    if (b.y0 >= 0) { let x = x0; for (const p of b.list) { add(x, p.left, 0, H, 1); x = p.right; } add(x, half, 0, H, 1); add(-half - 0.3, -half, 0, H + 0.3, 1); continue; }
    add(L, -half, b.y1, top, 0); add(x0, half, b.y1, top, 2); add(half, R, b.y1, top, 0); if (!b.shaft && !b.metro) add(-half, x0, b.y1, top, 2); top = b.y0; if (b.metro) continue;
    const a = b.list[0].left - 0.34, z = b.list.at(-1).right + 0.34; let x = b.shaft ? x0 : a; add(L, b.shaft ? -half : a, b.y0, b.y1, 0);
    for (const p of b.list) { add(x, p.left, b.y0, b.y1, 1); x = p.right; } add(x, z, b.y0, b.y1, 1); add(z, R, b.y0, b.y1, 0);
  }
  add(L, R, -90, top, 0);
  const m = new T.ShaderMaterial({
    side: T.DoubleSide, uniforms: { uTime: SHARED.uTime },
    vertexShader: 'attribute float aK;attribute vec2 aE;varying vec3 vP;varying float vK;varying vec2 vE;void main(){vP=position;vK=aK;vE=aE;gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec3 vP;varying float vK;varying vec2 vE;uniform float uTime;${NOISE}
    float hgt(vec2 p){float s=fbm2(vec2(p.x*.22,p.y*.9+fbm2(p*.16)*3.)),st=n2(p*1.25+4.);return s+smoothstep(.74,.95,st)*.32;}
    float coul(vec2 p){float v=abs(fract(p.x/2.4)-.5)*2.4,b=abs(fract(p.y*3.3)-.5);return fbm2(p*5.)*.020+n2(p*31.)*.004+n2(vec2(p.x*1.3,p.y*24.))*.006-.022*smoothstep(.03,.0,v)-.006*smoothstep(.06,.0,b)-.010*smoothstep(.86,.93,n2(p*13.7));}
    void main(){vec2 p=vP.xy;float d=max(abs(p.x)-23.,0.),dep=clamp(-p.y/38.,0.,1.);vec3 c;
      if(vK>.5){float px=length(fwidth(p)),h=coul(p),e=max(.012,px);vec3 n=normalize(vec3(h-coul(p+vec2(e,0.)),h-coul(p+vec2(0.,e)),e*1.5));
        c=vec3(.046,.043,.045)*(.62+.42*fbm2(p*1.7)+.22*n2(p*.31));c*=.86+.24*h21(floor(vec2(p.x/2.4,vK*3.+floor(p.y/4.5))));
        vec2 hole=vec2(abs(fract(p.x/2.4)-.5)*2.4,min(vE.x,vE.y)-.22);c*=1.-.6*smoothstep(.032+px,.018,length(hole-vec2(.75,0.)));
        c*=1.-.45*smoothstep(.62,.95,n2(vec2(p.x*2.3,p.y*.12)))*exp(-vE.y*.8);c=mix(c,vec3(.085,.036,.018),.5*smoothstep(.80,.95,n2(vec2(p.x*1.1+7.,p.y*.08)))*exp(-vE.y*1.1));
        c=mix(c,vec3(.022,.036,.020),.6*smoothstep(.50,.78,fbm2(p*vec2(1.1,2.3)+9.))*exp(-vE.x*2.2));
        float li=.35+1.05*max(dot(n,normalize(vec3(-.35,.62,.70))),0.);vec3 warm=vec3(1.,.72,.42);c*=li;
        // Conduites posées en façade : cuivre et tôle verte, colliers, ombre portée, voyants.
        if(vK>1.5&&vE.x+vE.y>.9){float mid=(vE.y-vE.x)*.5;for(int i=0;i<2;i++){float f=float(i),r=.085-.03*f,y=(mid-.13+.27*f)/r;c*=1.-.55*smoothstep(1.9,.7,abs(y-.75));
          if(abs(y)<1.){float z=sqrt(1.-y*y),col=smoothstep(.055+px,.05,abs(fract(p.x/2.3+f*.4)-.5)*2.3);vec3 t=mix(vec3(.17,.075,.036),vec3(.032,.070,.058),f)*(.7+.6*n2(p*vec2(2.,9.)));t=mix(t,vec3(.085,.083,.08),col);
            float sp=pow(max(-y*.62+z*.70,0.),26.);t*=.16+1.1*max(-y*.62+z*.62,0.);t+=sp*vec3(.75,.62,.48)*(.5+.5*n2(p*vec2(3.,1.)));c=mix(t,c,smoothstep(1.-px/r,1.,abs(y)));}}
          vec2 q=vec2((fract(p.x/9.2+.21)-.5)*9.2,mid+.02);float d2=max(abs(q.x)-.20,abs(q.y)-.17);c=mix(vec3(.050,.058,.062)*(.8+.5*smoothstep(-.06,0.,d2)),c,smoothstep(0.,px+.004,d2));float id=floor(p.x/9.2+.21);
          float led=smoothstep(.022+px,.012,length(q-vec2(-.1,.08))),on=step(.35,fract(uTime*.35+h11(id)*7.));c+=led*mix(vec3(.05,.9,.35),vec3(1.,.55,.08),step(.6,h11(id+3.)))*(.35+1.1*on);}
        // Les salles éclairent le chant de la dalle.
        c+=c*warm*(1.5*exp(-vE.x*5.)+2.1*exp(-vE.y*4.));c*=smoothstep(0.,.05,vE.x)*.35+.65;}
      else{float s=hgt(p),hx=hgt(p+vec2(.06,0.)),hy=hgt(p+vec2(0.,.06));vec3 n=normalize(vec3(s-hx,s-hy,.17)),l=normalize(vec3(-sign(p.x),.35,.75));float li=max(dot(n,l),0.);
        vec3 base=mix(vec3(.17,.115,.080),vec3(.085,.080,.10),dep);float band=n2(vec2(p.x*.05,p.y*.55));base=mix(base,base*vec3(1.5,1.1,.75),smoothstep(.55,.75,band));c=base*(.25+1.1*s)*(.35+li*1.1);
        float root=smoothstep(.035,.0,abs(n2(vec2(p.x*.9+n2(p*.8)*1.5,p.y*.22))-.5))*smoothstep(-7.,-.2,p.y);c=mix(c,vec3(.16,.10,.06)*(.5+li),root*.8);
        float turf=smoothstep(-.55,-.05,p.y+.25*n2(vec2(p.x*3.,1.)));c=mix(c,vec3(.05,.075,.045)*(1.+li),turf);
        float ore=step(.992,h21(floor(p*7.)))*step(.62,n2(p*.35));c+=ore*vec3(.35,.8,.9)*.3*(.5+.5*sin(uTime+p.x));
        c*=.20+1.25*exp(-d*.16);c+=vec3(.05,.028,.016)*exp(-d*.5)*s;}
      gl_FragColor=vec4(c,1.);}`
  });
  return quadMesh(quads, m, 0.01);
}
// Liserés du cadre des salles, un seul maillage.
export function makeFrames() {
  const b = [], t = 0.035;
  for (const p of Object.values(PLAN)) b.push([p.left - t, p.right + t, p.y - t, p.y], [p.left - t, p.right + t, p.y + H, p.y + H + t], [p.left - t, p.left, p.y, p.y + H], [p.right, p.right + t, p.y, p.y + H]);
  return quadMesh(b, new T.MeshBasicMaterial({ color: new T.Color(0.30, 0.19, 0.13) }), 0.03);
}

const LETTERS = {
  E: [[[0.4, 1], [0, 1], [0, 0], [0.4, 0]], [[0, 0.5], [0.34, 0.5]]], L: [[[0, 1], [0, 0], [0.4, 0]]], Y: [[[0, 1], [0.22, 0.5], [0.44, 1]], [[0.22, 0.5], [0.22, 0]]],
  S: [[[0.4, 0.9], [0.2, 1], [0.02, 0.8], [0.2, 0.52], [0.4, 0.25], [0.2, 0], [0, 0.12]]], I: [[[0.1, 1], [0.1, 0]]],
  U: [[[0, 1], [0, 0.2], [0.2, 0], [0.4, 0.2], [0.4, 1]]], M: [[[0, 0], [0, 1], [0.25, 0.4], [0.5, 1], [0.5, 0]]]
};
export const EXTRAS = {
  // Toit d'un dépôt qu'on croirait abandonné, sans l'enseigne.
  roof(m) {
    const W = WIDTH; m.box(W + 1.0, 0.3, D + 0.6, 0, 0.15, 0, '#4a464a', concrete); m.box(W + 1.2, 0.12, 0.2, 0, 0.36, D / 2 + 0.2, '#6a5a50', metal);
    for (let i = 0; i < 9; i++) m.box(0.08, 1.0, 0.08, -W / 2 + 1.4 + i * 5.2, 0.8, -2.6, '#4a4448', iron);
    for (const [x, s] of [[-17, 1], [-11.5, 0.8], [9.4, 1.1], [15, 0.9]]) { m.box(1.8 * s, 0.9 * s, 1.4, x, 0.3 + 0.45 * s, -1, '#6a6e72', metal); for (let i = 0; i < 5; i++) m.box(1.5 * s, 0.05, 0.03, x, 0.45 + i * 0.14 * s, -0.28, '#2a2c30', paint); m.rod(0.32 * s, 0.1, x, 0.36 + 0.9 * s, -1, '#2a2c30', metal); }
    m.rod(1.1, 1.7, 19.5, 2.2, -1.2, '#7a4a32', plank, { seg: 24 }); m.rod(1.25, 0.6, 19.5, 3.3, -1.2, '#4a3a34', metal, { top: 0.05, seg: 24 });
    for (const a of [-0.7, 0.7]) for (const b of [-0.7, 0.7]) m.rod(0.06, 1.1, 19.5 + a, 0.85, -1.2 + b, '#4a4448', iron);
    m.rod(0.07, 7, -20.5, 3.8, -1.5, '#7a7c82', metal); for (let i = 0; i < 6; i++) m.box(1.5 - i * 0.2, 0.035, 0.035, -20.5, 3.6 + i * 0.6, -1.5, '#7a7c82', metal);
    m.ball(0.09, -20.5, 7.35, -1.5, '#ff4038', glow); m.lathe([[0.001, 0], [0.5, 0.1], [0.85, 0.34]], 12.4, 1.3, -0.8, '#b8bcc0', metal, { rx: 1.0, rz: -0.5 }); m.rod(0.05, 1, 12.4, 0.8, -0.9, '#7a7c82', metal);
    let x = -5.9; for (const c of 'ELYSIUM') { for (const l of LETTERS[c]) { m.tube(l.map(q => [x + q[0] * 1.5, 0.75 + q[1] * 1.7, 0.3]), 0.075, '#ff6fa0', glow, { sides: 7, glow: 5 }); m.tube(l.map(q => [x + q[0] * 1.5, 0.75 + q[1] * 1.7, 0.2]), 0.1, '#3a2a34', metal, { sides: 6 }); } x += (c === 'I' ? 0.75 : 1.15) * 1.45; }
    for (const y of [0.62, 2.6]) m.box(12.6, 0.07, 0.07, 0, y, 0.12, '#4a4448', iron); for (let i = 0; i < 9; i++) m.rod(0.035, 2.4, -6 + i * 1.5, 1.4, 0.08, '#4a4448', iron);
    for (let i = 0; i < 26; i++) m.ball(0.3 + 0.3 * m.rnd(), -22 + 44 * m.rnd(), 0.3, -2.4 + 4 * m.rnd(), '#3f5a38', leaf, { sy: 0.5, seg: 7 });
    m.lamp(0, 1.7, 1.4, '#ff8fb0', 16, 2.5); m.lamp(-15, 4, 3, '#ff9a90', 14, 1); m.lamp(16, 4.5, 3, '#a8a0e0', 16, 1);
  },
  shaft(m) {
    const w = SHAFT - 0.1, h = 4.4; m.sheet(w, h, 'back', 0, h / 2, -2.4, '#4a4644', brick, 0.3); for (const [s, x] of [['left', -w / 2], ['right', w / 2]]) m.sheet(5.4, h, s, x, h / 2, 0.2, '#4a4644', brick, 0.4);
    for (const x of [-0.95, 0.95]) m.box(0.09, h, 0.09, x, h / 2, -1.6, '#7a7c82', metal); for (const x of [-0.12, 0.12]) m.rod(0.016, h, x, h / 2, -0.4, '#2a2a2e', metal);
    for (let i = 0; i < 10; i++) m.rod(0.018, 0.4, 0.95, 0.2 + i * 0.44, 1.6, '#b08a3a', metal, { rz: Math.PI / 2 }); for (const s of [0.75, 1.15]) m.box(0.035, h, 0.035, s, h / 2, 1.6, '#b08a3a', metal);
    m.box(0.16, 0.24, 0.1, -0.95, 2.7, -2.2, '#ffb060', glow, { glow: 2 }); m.lamp(-0.8, 2.6, -1.6, '#ffb060', 2.6, 0.2);
  },
  cabin(m) {
    const w = 1.7, h = 2.6; m.box(w, 0.1, 1.9, 0, 0.05, 0, '#5a4a3a', plank); m.box(w, 0.12, 1.9, 0, h, 0, '#6a5a48', brass); m.box(w, h, 0.05, 0, h / 2, -0.95, '#7a3a48', wood);
    for (const s of [-1, 1]) { m.box(0.05, h, 1.9, s * w / 2, h / 2, 0, '#7a3a48', wood); for (const z of [-0.9, 0.95]) m.box(0.08, h, 0.08, s * (w / 2 - 0.02), h / 2, z, '#c9a24a', brass); }
    m.box(w, 0.05, 0.05, 0, 1.0, 0.95, '#c9a24a', brass); m.ball(0.12, 0, h - 0.14, 0, '#ffe0a8', glow, { sy: 0.5 }); m.rod(0.03, 0.4, 0, h + 0.25, -0.4, '#2a2a2e', metal); m.lamp(0, h - 0.35, 0.2, '#ffe0a8', 3.4, 0.2);
  },
  metro(m) {
    const w = 12, h = 2.7; m.sheet(w, D, 'floor', 0, 0, 0, '#4a4440', earth, 0.4); m.sheet(w, h, 'back', 0, h / 2, -2.2, '#56504c', brick, 0.35); m.sheet(w, D, 'ceil', 0, h, 0, '#3a3634', concrete, 0.6);
    for (let i = 0; i < 4; i++) m.box(0.3, h, 0.3, -4.5 + i * 3, h / 2, -2.1, '#6a5f58', concrete); for (const z of [-0.6, 0.75]) m.box(w, 0.13, 0.09, 0, 0.16, z, '#a0a4aa', metal);
    for (let i = 0; i < 15; i++) m.box(0.24, 0.1, 2.1, -5.6 + i * 0.8, 0.06, 0.07, '#4a382c', wood); for (const y of [1.9, 2.1, 2.3]) m.rod(0.03, w, 0, y, -2.0, y > 2.2 ? '#b0563a' : '#2a2a2e', cloth, { rz: Math.PI / 2 });
    for (const x of [-3, 3]) { m.box(0.5, 0.12, 0.12, x, 2.45, -1.9, '#ffb870', glow, { glow: 2 }); m.lamp(x, 2.3, -1.4, '#ffb870', 3.4, 0.3); } m.box(1.4, 0.34, 0.04, 0, 1.5, -2.16, '#1e3a5a', gloss); m.box(1.2, 0.06, 0.01, 0, 1.52, -2.13, '#f0ece0', paint);
  },
  train(m) {
    const l = 8; m.box(l, 1.7, 1.75, 0, 1.25, 0, '#8a3446', gloss, { bevel: 0.16 }); m.box(l - 0.1, 0.12, 1.8, 0, 0.72, 0, '#e8d8b8', gloss); m.box(l + 0.3, 0.2, 1.3, 0, 0.36, 0, '#2a2a30', iron);
    for (let i = 0; i < 6; i++) { const x = -3.1 + i * 1.24, car = i % 3 === 2; m.box(0.92, 0.66, 0.03, x, 1.5, 0.875, car ? '#ffe8c0' : '#ffd090', soft, { glow: 1.3 }); if (!car) { m.ball(0.11, x - 0.1 + 0.2 * m.rnd(), 1.44, 0.9, '#2a2028', paint, { sz: 0.1 }); m.box(0.34, 0.2, 0.01, x - 0.02, 1.27, 0.9, '#2a2028', paint, { bevel: 0.004 }); } }
    for (const x of [-2.9, -2.1, 2.1, 2.9]) for (const z of [-0.6, 0.75]) m.rod(0.26, 0.09, x, 0.3, z, '#6a6c72', metal, { rx: Math.PI / 2 }); m.box(l - 1, 0.1, 0.9, 0, 2.14, 0, '#4a4448', metal); m.lamp(0, 2.3, 2, '#ffd0a0', 2.4, 1);
  }
};
