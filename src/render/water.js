// Eau : houle de Gerstner, vrai reflet, fond vu par réfraction, écume, courant, caustiques, éclaboussures, sang, givre, arcs électriques et glace fissurée.
// new Water({ parent, root, renderer, quality, kind, y, size, x, z, depth, bed, flow, share }) puis update(t, dt), reflect(camera, hidden), splash(x, z, force, kind), wade(corps), level, dispose().
import * as T from 'three';
import { G, FOG } from './env.js';
import { NOISE } from './glsl.js';

// waves : [amplitude, longueur, raideur, angle, vitesse]. deep : couleur diffusée par la masse. absorb : extinction par mètre. rough : agitation fine.
export const KINDS = {
  sea: { waves: [[0.34, 19, 0.75, 0.3, 1], [0.2, 11, 0.8, -0.35, 1.1], [0.12, 6.3, 0.85, 0.9, 1.2], [0.07, 3.7, 0.8, -0.9, 1.25], [0.035, 2.1, 0.7, 0.15, 1.3], [0.02, 1.3, 0.6, 1.7, 1.4]], deep: [0.018, 0.075, 0.085], bed: [0.1, 0.11, 0.09], absorb: [0.62, 0.3, 0.27], foam: 1, rough: 0.16, flow: [0.25, 0.1], shore: 0.5 },
  sewer: { waves: [[0.022, 3.1, 0.5, 1.5, 1], [0.014, 1.7, 0.5, 1.2, 1.2], [0.008, 0.9, 0.5, 2, 1.3], [0.012, 5.2, 0.4, 0.4, 0.8]], deep: [0.022, 0.05, 0.02], bed: [0.12, 0.13, 0.08], absorb: [0.95, 0.6, 1.15], foam: 0.55, rough: 0.075, flow: [0, 0.75], shore: 0.16 },
  river: { waves: [[0.03, 3.6, 0.5, 0.2, 1], [0.018, 2, 0.6, -0.3, 1.2], [0.01, 1.1, 0.6, 0.6, 1.3]], deep: [0.008, 0.026, 0.03], bed: [0.12, 0.1, 0.075], absorb: [1.05, 0.62, 0.6], foam: 0.7, rough: 0.1, flow: [0.9, 0.1], shore: 0.3 },
  marsh: { waves: [[0.01, 2.6, 0.3, 0.2, 0.7], [0.006, 1.3, 0.3, 1.9, 0.8]], deep: [0.016, 0.026, 0.014], bed: [0.07, 0.06, 0.035], absorb: [1.3, 0.9, 1.6], foam: 0.12, rough: 0.03, flow: [0.05, 0.02], shore: 0.12 },
  black: { waves: [[0.035, 5, 0.5, 0.5, 0.8], [0.02, 2.7, 0.5, -0.6, 1], [0.01, 1.2, 0.5, 1.4, 1.2]], deep: [0.003, 0.009, 0.014], bed: [0.02, 0.025, 0.03], absorb: [1.6, 1.2, 1], foam: 0.3, rough: 0.06, flow: [0.1, 0.05], shore: 0.2 },
  ice: { waves: [], deep: [0.012, 0.055, 0.075], bed: [0, 0, 0], absorb: [0.9, 0.4, 0.3], foam: 0, rough: 0.012, flow: [0, 0], shore: 0 }
};
const DROPS = 12, BODIES = 12, STAINS = 8, PLATES = 6, ARCS = 4, HOLES = 5;

export const CAUSTIC = /* glsl */`
float caustic(vec2 p,float t){p=mod(p*1.15,6.28318)-250.;vec2 i=p;float c=1.,k=.0055;for(int n=0;n<4;n++){float s=t*(1.-3.5/float(n+2));i=p+vec2(cos(s-i.x)+sin(s+i.y),sin(s-i.y)+cos(s+i.x));c+=1./length(vec2(p.x/(sin(i.x+s)/k),p.y/(cos(i.y+s)/k)));}c=1.17-pow(c/4.,1.4);return min(pow(abs(c),8.),4.);}`;

const f = v => Number(v).toFixed(4), vec = a => `vec3(${a.map(f).join(',')})`;
function waveCode(waves) {
  const each = (a, l, q, ang, s) => { const k = 6.28318 / l; return { a: f(a), k: f(k), q: f(q / (k * Math.max(a, 0.001) * Math.max(1, waves.length)) * 0.8), d: `vec2(${f(Math.sin(ang))},${f(Math.cos(ang))})`, w: f(Math.sqrt(9.81 * k) * s * 0.62) }; }, list = waves.map(w => each(...w));
  // Position déplacée, puis normale et pincement de crête (1 = à plat, bas = la vague se brise).
  return `vec3 swell(vec2 p,float amp){vec3 o=vec3(0.);float h;${list.map(w => `h=${w.k}*dot(${w.d},p)-uTime*${w.w};o+=vec3(${w.d}*${w.q}*cos(h)*amp,sin(h)*amp).xzy*${w.a};`).join('')}return o;}
  vec4 slope(vec2 p,float amp){vec3 n=vec3(0.,1.,0.);float j=1.,h;${list.map(w => `h=${w.k}*dot(${w.d},p)-uTime*${w.w};n.xz-=${w.d}*${w.k}*${w.a}*amp*cos(h);n.y-=${w.q}*${w.k}*${w.a}*amp*sin(h);j-=${w.q}*${w.k}*${w.a}*amp*sin(h);`).join('')}return vec4(normalize(n),j);}`;
}

export class Water {
  constructor({ parent, root = parent, renderer, quality = 1, kind = 'sea', y = 0, size = [120, 120], x = 0, z = 0, seg, depth = '3.', bed = '', flow, share = null, soft = false, tint, swell = 1, damp = y }) {
    const k = this.kind = KINDS[kind], ice = kind === 'ice', span = [384, 640, 1024][quality];
    this.name = kind; this.scene = parent; this.root = root; this.renderer = renderer; this.share = share; this.level = y; this.high = damp; this.gore = true; this.swell = swell; this.extra = []; this.time = 0;
    if (!share) { this.mirror = new T.WebGLRenderTarget(span, Math.round(span * 0.5625), { type: T.HalfFloatType, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter }); this.mirrorCam = new T.PerspectiveCamera(); this.mirrorMatrix = new T.Matrix4(); }
    const v4 = n => Array.from({ length: n }, () => new T.Vector4(0, 0, 0, 0));
    const u = this.u = {
      ...G, tMirror: { value: share ? share.mirror.texture : this.mirror.texture }, uMirror: { value: share ? share.mirrorMatrix : this.mirrorMatrix }, uMips: { value: Math.log2(span) - 3 }, uSwell: { value: swell }, uLevel: { value: y }, uHigh: { value: damp }, uShot: { value: new T.Color(0, 0, 0) }, uCaus: { value: 0.35 },
      uDeep: { value: new T.Vector3(...(tint ?? k.deep)) }, uFlow: { value: new T.Vector2(...(flow ?? k.flow)) }, uAdvect: { value: new T.Vector2() }, uFoam: { value: k.foam }, uSnow: { value: 0.35 },
      uDrop: { value: v4(DROPS) }, uBody: { value: v4(BODIES) }, uStain: { value: v4(STAINS) }, uPlate: { value: v4(PLATES) }, uArc: { value: v4(ARCS) }, uHole: { value: v4(HOLES) }
    };
    // Ce que les murs ajoutent à leur matière : trace d'humidité, ligne d'algues et caustiques. Voir wet().
    this.wallUniforms = { uLevel: u.uLevel, uHigh: u.uHigh, uCaus: u.uCaus, uShot: u.uShot };
    const [w, d] = size, sx = seg ?? [70, 120, 180][quality], sz = Math.max(2, Math.round(sx * Math.min(1.6, d / w))), geo = new T.PlaneGeometry(w, d, ice ? 1 : sx, ice ? 1 : sz).rotateX(-Math.PI / 2);
    // Mailles serrées près du joueur, larges au loin.
    if (!ice) { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const a = p.getX(i) / w * 2, b = p.getZ(i) / d * 2; p.setX(i, Math.sign(a) * Math.abs(a) ** 1.35 * w / 2); p.setZ(i, Math.sign(b) * Math.abs(b) ** 1.35 * d / 2); } }
    const material = this.material = new T.ShaderMaterial({
      uniforms: u, transparent: soft, depthWrite: true, defines: { ICE: ice ? 1 : 0, SOFT: soft ? 1 : 0 },
      vertexShader: `uniform float uTime,uSwell;varying vec3 vW;varying vec2 vB;${waveCode(k.waves)}void main(){vec4 w=modelMatrix*vec4(position,1.);vB=w.xz;float far=smoothstep(150.,60.,distance(w.xz,cameraPosition.xz));w.xyz+=swell(vB,uSwell*far);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
      fragmentShader: /* glsl */`
      varying vec3 vW;varying vec2 vB;uniform sampler2D tMirror;uniform mat4 uMirror;uniform float uTime,uRain,uWet,uSwell,uMips,uFoam,uLevel,uCaus,uSnow;uniform vec3 uDeep,uShot;uniform vec2 uFlow,uAdvect;
      uniform vec4 uDrop[${DROPS}],uBody[${BODIES}],uStain[${STAINS}],uPlate[${PLATES}],uArc[${ARCS}],uHole[${HOLES}];
      ${NOISE}${FOG}${CAUSTIC}${waveCode(k.waves)}
      vec3 nd(vec2 p){vec2 i=floor(p),q=fract(p),s=q*q*(3.-2.*q),ds=6.*q*(1.-q);float a=h21(i),b=h21(i+vec2(1,0)),c=h21(i+vec2(0,1)),e=h21(i+1.);return vec3(a+(b-a)*s.x+(c-a)*s.y+(a-b-c+e)*s.x*s.y,ds*(vec2(b-a,c-a)+(a-b-c+e)*s.yx));}
      vec2 chop(vec2 p){vec2 g=vec2(0.);float a=1.,s=1.;mat2 m=mat2(.8,.6,-.6,.8);vec2 q=p;for(int i=0;i<4;i++){g+=a*nd(q+uTime*vec2(.35,.22)*(1.+float(i)*.4)).yz;q=m*q*2.1+5.3;a*=.62;}return g;}
      vec2 rings(vec2 p,float s){vec2 r=vec2(0.);for(int i=0;i<2;i++){vec2 q=p*s+float(i)*17.3,c=floor(q),e=fract(q)-.5;float h=h21(c+float(i)*31.),t=fract(uTime*1.3+h);vec2 o=(vec2(h,fract(h*57.))-.5)*.5,dd=e-o;float l=length(dd),w=sin((l-t*.45)*46.)*smoothstep(.07,.0,abs(l-t*.45))*(1.-t);r+=dd/max(l,.01)*w;}return r;}
      float cell(vec2 p){vec2 i=floor(p),q=fract(p);float a=8.,b=8.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),o=vec2(h21(i+g),h21(i+g+37.)),r=g+o-q;float l=dot(r,r);if(l<a){b=a;a=l;}else if(l<b)b=l;}return sqrt(b)-sqrt(a);}
      float froth(vec2 p){float a=smoothstep(.16,.0,cell(p*1.7+chop(p*.8)*.06)),b=smoothstep(.2,.0,cell(p*4.3));return a*.65+b*.45;}
      float depthAt(vec2 p){return ${depth};}
      vec3 bedAt(vec2 p){vec3 c=${vec(k.bed)}*(.45+1.1*fbm2(p*1.7));float g=smoothstep(.52,.6,n2(p*3.1));c=mix(c,c*1.7,g*.5);${bed}return c;}
      void main(){
        vec2 q=vB-uAdvect;vec3 v=cameraPosition-vW;float dist=length(v);v/=dist;float dep=depthAt(vB)+uLevel${ice ? '' : '+(vW.y-uLevel)*.6'};
        #if SOFT
        if(dep<=.0)discard;
        #endif
        float calm=smoothstep(90.,8.,dist);vec4 sl=slope(vB,uSwell);vec3 n=sl.xyz;vec2 bump=vec2(0.);float froz=0.,foam=0.,open=1.;
        #if ICE
        open=0.;float rim=0.;for(int i=0;i<${HOLES};i++){vec4 h=uHole[i];if(h.z>0.){float e=h.z+(n2(normalize(vB-h.xy+.001)*2.7+h.xy)-.5)*h.z*.55,l=distance(vB,h.xy);open=max(open,smoothstep(.04,-.04,l-e)*h.w);rim=max(rim,smoothstep(.55,.0,abs(l-e-.12))*h.w);}}
        #endif
        bump+=chop(q*${f(kind === 'sea' ? 0.55 : 1.15)})*${f(k.rough)}*(.35+.65*calm)*(1.+uRain*.5)*mix(1.,4.,float(ICE)*open);
        bump+=uRain*open*(rings(vB,1.5)+rings(vB+5.,2.7))*smoothstep(28.,3.,dist)*.8;
        for(int i=0;i<${DROPS};i++){vec4 d=uDrop[i];if(d.w>0.){vec2 e=vB-d.xy;float l=length(e),t=uTime-d.z,r=t*(1.1+.5*d.w),w=sin((l-r)*(13./(.6+.4*d.w)))*smoothstep(.55+.3*d.w,.0,abs(l-r))*exp(-t*1.5)*d.w;bump+=e/max(l,.05)*w*.55*open;foam+=smoothstep(.25*d.w,.0,abs(l-r*.8))*exp(-t*3.)*min(1.,d.w)*.7*open;}}
        for(int i=0;i<${BODIES};i++){vec4 b=uBody[i];if(b.z>0.){vec2 e=vB-b.xy;float l=length(e),w=sin(l*9.-uTime*7.)*smoothstep(b.z+1.5,b.z,l)*step(b.z*.5,l);bump+=e/max(l,.05)*w*.30*open;foam+=smoothstep(b.z+.32,b.z,l)*(.35+.65*b.w)*.55*open;}}
        for(int i=0;i<${PLATES};i++){vec4 b=uPlate[i];if(b.w>0.){float l=distance(vB,b.xy)+(fbm2(vB*2.4)-.5)*.9;froz=max(froz,smoothstep(b.z,b.z-.12,l)*b.w);}}
        bump*=1.-froz*.9;n=normalize(n+vec3(-bump.x,0.,-bump.y));
        float nv=max(dot(n,v),0.),fres=.02+.98*pow(1.-nv,5.);
        vec3 amb=uFogTint*1.35+uFogSun*.16+vec3(.012,.014,.016)+uFlashLight*vec3(.25,.28,.4),sunny=uFogSun*max(uSunDir.y+.12,0.)*1.5;
        vec4 mp=uMirror*vec4(vW.x,uLevel,vW.z,1.);vec2 uv=mp.xy/mp.w+n.xz*vec2(.55,.75)*mix(.30,.1,smoothstep(8.,60.,dist));
        vec3 refl=textureLod(tMirror,clamp(uv,.002,.998),mix(.2,uMips*.42,smoothstep(3.,70.,dist)*${ice ? '.4' : '1.'})).rgb;
        vec3 rd=refract(-v,n,.752);float path=max(dep,.0)/max(.25,-rd.y);vec2 hit=vW.xz+rd.xz*path;
        vec3 deep=uDeep,below;
        for(int i=0;i<${STAINS};i++){vec4 s=uStain[i];if(s.w>0.){float l=distance(vB,s.xy)+(fbm2(q*1.8+s.xy)-.5)*s.z*1.1;float a=smoothstep(s.z,s.z*.15,l)*s.w;deep=mix(deep,vec3(.09,.004,.005),a);foam*=1.-a*.5;}}
        #if ICE
        // Glace : fissures à trois profondeurs, bulles prises, masse bleue sur eau noire.
        vec3 r2=refract(-v,vec3(0.,1.,0.),.76);float veins=0.;vec3 mass=vec3(0.);
        for(int i=0;i<4;i++){float z0=.03+float(i)*.17;vec2 p=vW.xz+r2.xz/-r2.y*z0;p+=(fbm2(p*.7)-.5)*1.3;float s=.28+.16*float(i),c=cell(p*s+float(i)*9.),w=smoothstep(.022*(1.+float(i)*.8),.0,c);float haze=smoothstep(.15,.0,c)*.22;float a=exp(-float(i)*.55);veins+=(w*(.5+.7*n2(p*3.))+haze)*a;
          vec2 bq=p*(3.+float(i)),bi=floor(bq);float bb=step(.93,h21(bi))*smoothstep(.22,.12,length(fract(bq)-.5));mass+=bb*a*.22;}
        float cloud=fbm2(vW.xz*.22+r2.xz*.8);mass+=mix(uDeep*.5,vec3(.10,.27,.33),smoothstep(.42,.75,cloud))*.8;
        below=(mass+veins*vec3(.55,.75,.82)*.55)*(amb*2.2+sunny*.5+.02);
        vec3 black=vec3(.003,.007,.011)*(1.+amb*4.);below=mix(below,black,open);
        float gust=fbm2(vW.xz*.35+vec2(uTime*.02,0.)),snow=smoothstep(.62-.42*uSnow,.70-.34*uSnow,fbm2(vW.xz*.16+3.)*.7+gust*.35)*(1.-open);
        snow=max(snow,rim*(1.-open)*.9);
        #else
        float ca=caustic(hit*.9+n.xz,uTime*.9)*exp(-max(dep,0.)*.55);
        vec3 tr=exp(-${vec(k.absorb)}*path);below=bedAt(hit)*(amb*2.+sunny+ca*(sunny*4.+amb*3.+uShot*.2)*uCaus*3.)*tr+deep*(amb*7.+sunny*3.+uShot*.35)*(1.-tr);
        // Lumière qui traverse le haut des vagues.
        below+=deep*uFogSun*2.6*pow(max(dot(v,-normalize(uSunDir+n*.35)),0.),3.)*smoothstep(-.1,.5,vW.y-uLevel);
        float shore=smoothstep(${f(k.shore)}*(1.1+.4*sin(uTime*.7+vB.x*.6)),.0,dep),crest=smoothstep(.62,.22,sl.w)*smoothstep(.02,.3,vW.y-uLevel);
        foam+=(shore*.9+crest*1.5)*uFoam;
        #endif
        vec3 col=mix(below,refl,clamp(fres*${ice ? '1.' : '1.05'}+${ice ? '.03' : '.0'},0.,1.)*(1.-froz*.8));
        vec3 hv=reflect(-v,n);col+=uFogSun*(pow(max(dot(hv,uSunDir),0.),380.)*6.+pow(max(dot(hv,uSunDir),0.),40.)*.25)*(1.-froz);
        #if ICE
        col=mix(col,vec3(.80,.87,.95)*(amb*2.1+sunny*2.2)*(.72+.4*gust),clamp(snow,0.,1.));
        #endif
        if(foam>.01){float ft=froth(q*1.1);foam=clamp(foam,0.,1.6);float fa=clamp(smoothstep(1.-foam,1.5-foam*.5,ft+foam*.28),0.,1.)*.9;col=mix(col,vec3(.72,.76,.74)*(amb*3.+sunny*1.5+uShot*.12),fa);}
        if(froz>.01){float c=cell(vB*1.6),e=smoothstep(.05,.0,c);col=mix(col,(vec3(.42,.62,.72)*(.6+.5*fbm2(vB*3.))+e*.5)*(amb*2.6+sunny+.03),froz*.88);}
        for(int i=0;i<${ARCS};i++){vec4 a=uArc[i];if(a.w>0.){float l=distance(vB,a.xy);if(l<a.z){vec2 p=vB*1.1+floor(uTime*22.)*3.7;float w=abs(fbm2(p)-.47),w2=abs(fbm2(p*2.3+9.)-.47);float s=(smoothstep(.022,.0,w)+smoothstep(.02,.0,w2)*.6)*smoothstep(a.z,a.z*.35,l)*a.w;col+=vec3(.7,1.7,3.4)*s*2.2+vec3(.06,.18,.4)*a.w*smoothstep(a.z,.0,l);}}}
        gl_FragColor=vec4(airFog(min(col,vec3(6.)),vW,cameraPosition),${soft ? 'smoothstep(.0,.16,dep)' : '1.'});
      }`
    });
    this.mesh = new T.Mesh(geo, material); this.mesh.position.set(x, y, z); this.mesh.frustumCulled = false; this.mesh.renderOrder = soft ? 1 : 0; root.add(this.mesh);
    this.next = { uDrop: 0, uStain: 0, uPlate: 0, uArc: 0 }; this.makeSpray([260, 600, 1100][quality]);
  }

  // Gouttes, vapeur et embruns : lancés une fois, puis calculés entièrement par la carte graphique.
  makeSpray(max) {
    this.max = max; this.sprayN = 0; const g = new T.InstancedBufferGeometry().copy(new T.PlaneGeometry(1, 1)), a = this.attr = {};
    for (const n of ['aA', 'aB', 'aC', 'aD']) { a[n] = new T.InstancedBufferAttribute(new Float32Array(max * 4), 4); a[n].setUsage(T.DynamicDrawUsage); g.setAttribute(n, a[n]); } a.aA.array.fill(-999); g.instanceCount = max;
    this.spray = new T.Mesh(g, new T.ShaderMaterial({
      uniforms: { ...G, uLevel: this.u.uLevel }, transparent: true, depthWrite: false,
      vertexShader: `attribute vec4 aA,aB,aC,aD;uniform float uTime,uLevel;varying vec2 q;varying vec4 c;varying vec3 w;varying float k;void main(){float t=uTime-aA.w,l=t/aB.w;q=position.xy*2.;k=aD.x;c=vec4(aC.rgb,0.);if(t<0.||l>1.){gl_Position=vec4(2.,2.,2.,1.);return;}
        float dr=aD.z,e=dr>.01?(1.-exp(-t*dr))/dr:t;vec3 p=aA.xyz+aB.xyz*e;p.y-=.5*aD.y*t*t;vec3 vel=aB.xyz*exp(-t*dr)-vec3(0.,aD.y*t,0.);if(p.y<uLevel-.05&&aD.y>0.){gl_Position=vec4(2.,2.,2.,1.);return;}
        vec3 r=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]),u=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]);float s=aC.w*(k>.5?1.+l*3.2:1.-l*.35);if(k<.5){vec3 d=normalize(vel+1e-4);r=normalize(cross(d,cameraPosition-p)+1e-5);u=d*(1.+length(vel)*.22);}
        c.a=aD.w*(k>.5?smoothstep(0.,.15,l)*(1.-l):1.-l*l);w=p+(r*position.x+u*position.y)*s;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
      fragmentShader: `varying vec2 q;varying vec4 c;varying vec3 w;varying float k;${NOISE}${FOG}void main(){float r=length(q),a;vec3 col=c.rgb*(uFogTint*2.6+uFogSun*.4+.03+uFlashLight*.6);if(k<.5){a=smoothstep(1.,.2,r);col*=1.+1.5*smoothstep(.4,.0,length(q-vec2(-.2,.3)));}else a=smoothstep(1.,.1,r+fbm2(q*1.6+w.xz)*.7-.3);a*=c.a;if(a<.004)discard;gl_FragColor=vec4(airFog(col,w,cameraPosition),a);}`
    })); this.spray.frustumCulled = false; this.spray.renderOrder = 8; this.root.add(this.spray);
  }
  drop(x, y, z, vx, vy, vz, { life = 0.8, size = 0.06, color = [0.8, 0.9, 0.95], mist = 0, g = 9.8, drag = 0.4, a = 0.85 } = {}) {
    const i = this.sprayN++ % this.max, s = this.attr; s.aA.setXYZW(i, x, y, z, G.uTime.value); s.aB.setXYZW(i, vx, vy, vz, life); s.aC.setXYZW(i, ...color, size); s.aD.setXYZW(i, mist, g, drag, a);
    this.dirty ??= [i, i]; if (i < this.dirty[1]) this.dirty = [0, this.max - 1]; else this.dirty[1] = i;
  }
  mark(name, x, z, a, b) { const list = this.u[name].value, v = list[this.next[name]++ % list.length]; v.set(x, z, a, b); return v; }

  // Réponses : bullet, body, spray (embruns), shock, cryo, fire, blood.
  splash(x, z, force = 1, kind = 'bullet') {
    const t = G.uTime.value, y = this.level, r = Math.random, d = (n, v, up, o) => { for (let i = 0; i < n; i++) { const a = r() * 6.28, s = v * (0.3 + 0.7 * r()); this.drop(x + Math.cos(a) * 0.08 * force, y + 0.03, z + Math.sin(a) * 0.08 * force, Math.cos(a) * s, up * (0.45 + 0.55 * r()), Math.sin(a) * s, { life: 0.35 + up * 0.18, ...o, size: (o?.size ?? 0.05) * (0.5 + r()) }); } };
    if (kind === 'blood') { this.mark('uStain', x, z, 0.5 * force, this.gore ? 0.95 : 0); if (this.gore) d(6 * force, 1.4, 2, { color: [0.3, 0.012, 0.015] }); return; }
    if (kind === 'shock') { this.mark('uArc', x, z, 3.2 * force, 1); d(8, 2.2, 2.4, { color: [0.9, 1.6, 3] }); return; }
    if (kind === 'cryo') { this.mark('uPlate', x, z, 1.1 * force, 1); d(5, 0.8, 0.5, { mist: 1, g: 0, size: 0.8, a: 0.3, life: 2, drag: 1.2 }); return; }
    if (kind === 'fire') { d(Math.min(9, 5 * force), 0.6, 1.6, { mist: 1, g: -0.4, size: 0.75, a: 0.38, life: 2.2, drag: 0.8, color: [1, 1, 1] }); this.mark('uDrop', x, z, t, 0.6 * force); return; }
    if (kind === 'spray') { d(14 * force, 1.6 * force, 4.2 * force, { size: 0.075, color: [1, 1.05, 1.05] }); d(5 * force, 0.8, 1.6 * force, { mist: 1, g: 1.4, size: 1.1, a: 0.3, life: 1.6, drag: 0.9 }); return; }
    this.mark('uDrop', x, z, t, kind === 'body' ? 1.6 * force : 0.7 * force);
    if (kind === 'body') { d(26 * force, 1.9 * force, 3.6 * force, { size: 0.085 }); d(5, 0.9, 1.1, { mist: 1, g: 1, size: 0.9, a: 0.3, life: 1.1 }); } else { d(7 * force, 0.55, 3.4 * force, { size: 0.045 }); d(2, 0.2, 1.2, { mist: 1, g: 1, size: 0.35, a: 0.3, life: 0.6 }); }
  }
  // Corps dans l'eau : rides et écume autour des jambes. Un corps qui disparaît fait une vague.
  wade(bodies = []) {
    const list = this.u.uBody.value, seen = new Map(); let n = 0;
    for (const b of bodies) { if ((b.y ?? 0) > this.level + 0.2 || b.off) continue; seen.set(b, [b.x, b.z]); if (n < BODIES) list[n++].set(b.x, b.z, (b.r ?? 0.35) + 0.08, Math.min(1, b.attack ? 0.3 : b.speed ?? 0.4)); }
    for (; n < BODIES; n++) list[n].z = 0;
    for (const [b, p] of this.waders ?? []) if (!seen.has(b) && b.hp <= 0) { this.splash(...p, Math.min(1.8, 0.8 + (b.h ?? 1.8) * 0.15), 'body'); this.splash(p[0], p[1], 1.6, 'blood'); }
    this.waders = seen;
  }
  update(t, dt = 0) {
    const u = this.u, m = this.mesh; m.position.y = u.uLevel.value = this.level; this.high = Math.max(this.level + 0.04, this.high - dt * 0.035); u.uHigh.value = this.high;
    u.uAdvect.value.addScaledVector(u.uFlow.value, dt); u.uSwell.value = this.swell; u.uShot.value.multiplyScalar(Math.exp(-dt * 11));
    for (const s of u.uStain.value) if (s.w > 0) { s.x += u.uFlow.value.x * dt * 0.7; s.y += u.uFlow.value.y * dt * 0.7; s.z += dt * 0.32; s.w = Math.max(0, s.w - dt * 0.055); }
    for (const p of u.uPlate.value) if (p.w > 0) p.w = Math.max(0, p.w - dt * (p.w > 0.6 ? 0.05 : 0.4)); for (const a of u.uArc.value) if (a.w > 0) a.w = Math.max(0, a.w - dt * 1.7); for (const d of u.uDrop.value) if (t - d.z > 4) d.w = 0;
    if (this.dirty) { const [a, b] = this.dirty; for (const s of Object.values(this.attr)) { s.clearUpdateRanges(); s.addUpdateRange(a * 4, (b - a + 1) * 4); s.needsUpdate = true; } this.dirty = null; }
  }
  // Un tir éclaire l'eau et ce qu'elle renvoie sur les murs.
  flash(r = 1, g = 0.6, b = 0.25) { const c = this.u.uShot.value; c.r = Math.max(c.r, r); c.g = Math.max(c.g, g); c.b = Math.max(c.b, b); }
  // Matière d'un mur touché par l'eau : à passer dans le second argument de pbr().
  wet(detail = {}, { algae = 0.8, caustics = 1 } = {}) {
    return {
      ...detail, uniforms: { ...detail.uniforms, ...this.wallUniforms }, key: `${detail.key ?? ''}wet${algae}${caustics}`, pars: `uniform float uLevel,uHigh,uCaus;uniform vec3 uShot;${CAUSTIC}${detail.pars ?? ''}`,
      color: `${detail.color ?? ''}{float dn=fbm2(vec2(vW.x+vW.z,vW.y*.6)*1.4)*.4,run=n2(vec2((vW.x+vW.z)*5.,vW.y*.5))*.55*step(uLevel+.1,uHigh);float dp=smoothstep(uHigh+.22+run*.4,uHigh-.02,vW.y-dn*.35);gWet=max(gWet,dp*.98);
        float al=smoothstep(1.5,.0,abs(vW.y-uLevel-.15)+dn)*${f(algae)};diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.045,.075,.022)*(.5+gDetail),al*.75);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.5,1.45,1.2)+.02,smoothstep(.07,.0,abs(vW.y-dn*.2-uHigh-.12))*.5);}`,
      emissive: `${detail.emissive ?? ''}{vec3 an=abs(normalize(vWN));vec2 cp=an.y>.6?vW.xz:an.x>an.z?vW.zy:vW.xy;float h=max(vW.y-uLevel,0.),cc=caustic(cp*.55,uTime*.8)*exp(-h*.13)*(vWN.y>.6?.25:1.)*step(uLevel-.4,vW.y);totalEmissiveRadiance+=diffuseColor.rgb*cc*(uFogTint*2.2+uFogSun*.6+uShot*1.6)*uCaus*${f(caustics * 2.4)};totalEmissiveRadiance+=diffuseColor.rgb*uShot*.12*exp(-h*.08);}`
    };
  }

  // Seconde vue, symétrique par rapport à la surface. Avec share, le sol voisin fournit déjà ce reflet.
  reflect(camera, hidden = []) {
    if (this.share || !this.mesh.visible) return;
    const c = this.mirrorCam, r = this.renderer, L = this.level; camera.updateMatrixWorld(); const p = new T.Vector3().setFromMatrixPosition(camera.matrixWorld), d = camera.getWorldDirection(new T.Vector3()); if (p.y < L) return;
    c.position.set(p.x, 2 * L - p.y, p.z); c.up.set(0, 1, 0); c.lookAt(p.x + d.x, 2 * L - p.y - d.y, p.z + d.z); c.projectionMatrix.copy(camera.projectionMatrix); c.updateMatrixWorld(); c.matrixWorldInverse.copy(c.matrixWorld).invert();
    const plane = new T.Plane(new T.Vector3(0, 1, 0), -L + 0.02).applyMatrix4(c.matrixWorldInverse), v = new T.Vector4(plane.normal.x, plane.normal.y, plane.normal.z, plane.constant), e = c.projectionMatrix.elements;
    const s = new T.Vector4((Math.sign(v.x) + e[8]) / e[0], (Math.sign(v.y) + e[9]) / e[5], -1, (1 + e[10]) / e[14]); v.multiplyScalar(2 / v.dot(s)); e[2] = v.x; e[6] = v.y; e[10] = v.z + 1; e[14] = v.w; c.projectionMatrixInverse.copy(c.projectionMatrix).invert();
    this.mirrorMatrix.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(camera.projectionMatrix).multiply(c.matrixWorldInverse);
    const old = r.getRenderTarget(), auto = r.shadowMap.autoUpdate, off = [...hidden, ...this.extra, this.mesh, this.spray], vis = off.map(h => h.visible); off.forEach(h => { h.visible = false; }); r.shadowMap.autoUpdate = false;
    r.setRenderTarget(this.mirror); r.clear(); r.render(this.scene, c); r.setRenderTarget(old); r.shadowMap.autoUpdate = auto; off.forEach((h, i) => { h.visible = vis[i]; });
  }
  dispose() { this.mirror?.dispose(); this.mesh.geometry.dispose(); this.material.dispose(); this.spray.geometry.dispose(); this.spray.material.dispose(); this.root.remove(this.mesh, this.spray); }
}
