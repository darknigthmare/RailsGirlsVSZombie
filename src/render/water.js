// Eau. Trois échelles de vagues : houle de Gerstner (géométrie), spectre de petites vagues (texture animée, filtrée au loin), rides vivantes (simulation autour du joueur).
// La scène déjà dessinée, avec sa profondeur, est relue à travers la surface : réfraction, absorption et écume de contact suivent la vraie distance dans l'eau.
// S'y ajoutent reflet plan de rugosité variable, lumière dans les crêtes, scintillement, écume qui dérive, sillages, pluie, caustiques, sang, givre, arcs et glace fissurée.
// Carte du rivage (profondeur et distance au bord, relevées une fois) : la houle s'éteint sur les hauts-fonds, les rouleaux avancent vers la plage, la rive garde la trace de la dernière vague.
// new Water({ parent, root, renderer, quality, kind, y, size, x, z, depth, bed, flow, share }) puis update(t, dt), reflect(camera, hidden), splash(x, z, force, kind), wade(corps), float(objet, options), height(x, z), level, dispose(). Règles pures : water-rules.js.
import * as T from 'three';
import { G, FOG } from './env.js';
import { NOISE, CAUSTIC } from './glsl.js';
import { LENS, due } from './stream/layers.js';
import { KEEP, WAKE, coverFor, heightAt, openAt, rainDrops, shoreDistance, spectrum, trains, wakeStep, waterLook } from './water-rules.js';

// waves : [amplitude, longueur, raideur, angle, vitesse]. deep : couleur diffusée par la masse. absorb : extinction par mètre. rough : agitation fine.
export const KINDS = {
  sea: { waves: [[0.34, 19, 0.75, 0.3, 1], [0.2, 11, 0.8, -0.35, 1.1], [0.12, 6.3, 0.85, 0.9, 1.2], [0.07, 3.7, 0.8, -0.9, 1.25], [0.035, 2.1, 0.7, 0.15, 1.3], [0.02, 1.3, 0.6, 1.7, 1.4]], deep: [0.013, 0.047, 0.055], bed: [0.1, 0.11, 0.09], absorb: [0.62, 0.3, 0.27], foam: 1, rough: 0.16, flow: [0.25, 0.1], shore: 0.5, tiles: [13, 3.1], wind: 0.2, spread: 0.55, roll: [1, 6.5], chop: 1 },
  sewer: { waves: [[0.022, 3.1, 0.5, 1.5, 1], [0.014, 1.7, 0.5, 1.2, 1.2], [0.008, 0.9, 0.5, 2, 1.3], [0.012, 5.2, 0.4, 0.4, 0.8]], deep: [0.022, 0.05, 0.02], bed: [0.12, 0.13, 0.08], absorb: [0.95, 0.6, 1.15], foam: 0.55, rough: 0.075, flow: [0, 0.75], shore: 0.16, tiles: [5.2, 1.4], wind: 0, spread: 0.7, roll: [0.3, 1.1], chop: 0.8 },
  river: { waves: [[0.03, 3.6, 0.5, 0.2, 1], [0.018, 2, 0.6, -0.3, 1.2], [0.01, 1.1, 0.6, 0.6, 1.3]], deep: [0.008, 0.026, 0.03], bed: [0.12, 0.1, 0.075], absorb: [1.05, 0.62, 0.6], foam: 0.7, rough: 0.1, flow: [0.9, 0.1], shore: 0.3, tiles: [5.6, 1.5], wind: 0.2, spread: 0.6, roll: [0.3, 0.9], chop: 0.9 },
  marsh: { waves: [[0.01, 2.6, 0.3, 0.2, 0.7], [0.006, 1.3, 0.3, 1.9, 0.8]], deep: [0.016, 0.026, 0.014], bed: [0.07, 0.06, 0.035], absorb: [1.3, 0.9, 1.6], foam: 0.12, rough: 0.03, flow: [0.05, 0.02], shore: 0.12, tiles: [6, 1.7], wind: 0.6, spread: 1, roll: [0.06, 1], chop: 0.5 },
  black: { waves: [[0.035, 5, 0.5, 0.5, 0.8], [0.02, 2.7, 0.5, -0.6, 1], [0.01, 1.2, 0.5, 1.4, 1.2]], deep: [0.003, 0.009, 0.014], bed: [0.02, 0.025, 0.03], absorb: [1.6, 1.2, 1], foam: 0.3, rough: 0.06, flow: [0.1, 0.05], shore: 0.2, tiles: [7, 1.9], wind: 0.5, spread: 0.8, roll: [0.4, 3], chop: 0.7 },
  ice: { waves: [], deep: [0.012, 0.055, 0.075], bed: [0, 0, 0], absorb: [0.9, 0.4, 0.3], foam: 0, rough: 0.012, flow: [0, 0], shore: 0, tiles: [6, 1.7], wind: 0.5, spread: 1, chop: 0.6 }
};
const STAINS = 8, PLATES = 6, ARCS = 4, HOLES = 5, HITS = 8, BODIES = 12;
export { CAUSTIC };

const f = v => Number(v).toFixed(4), vec = a => `vec3(${a.map(f).join(',')})`;
function waveCode(waves) {
  const list = trains(waves).map(o => ({ ...o, k: f(o.k), q: o.q, d: `vec2(${f(o.dx)},${f(o.dz)})`, w: f(o.w) }));
  // Position déplacée, puis normale et pincement de crête (1 = à plat, bas = la vague se brise).
const keep = w => `(1.-smoothstep(${f(KEEP[0])},${f(KEEP[1])},grain*${f(w.k / 6.2831853)}))*amp`, tall = Math.max(0.02, waves.reduce((t, w) => t + w[0], 0));
  // open : ce qu'il reste de houle selon le fond et la rive (openAt). grain : taille de la maille ou du pixel, efface les ondes trop courtes (keepAt).
  return `uniform sampler2D tShore;uniform vec4 uBox;vec2 shoreAt(vec2 p){return texture2D(tShore,(p-uBox.xy)*uBox.zw).rg;}
  float openAt(vec2 m){return .1+.9*smoothstep(0.,1.,max(m.x/${f(3 * tall)},m.y/${f(30 * tall)}));}
  vec3 swell(vec2 p,float amp,float grain){vec3 o=vec3(0.);float h,a;${list.map(w => `h=${w.k}*dot(${w.d},p)-uTime*${w.w};a=${f(w.a)}*${keep(w)};o+=vec3(${w.d}*${f(w.q)}*cos(h),sin(h)).xzy*a;`).join('')}return o;}
  vec4 slope(vec2 p,float amp,float grain){vec3 n=vec3(0.,1.,0.);float j=1.,h,a;${list.map(w => `h=${w.k}*dot(${w.d},p)-uTime*${w.w};a=${f(w.k * w.a)}*${keep(w)};n.xz-=${w.d}*a*cos(h);n.y-=${f(w.q)}*a*sin(h);j-=${f(w.q)}*a*sin(h);`).join('')}return vec4(normalize(n),j);}`;
}

// Passes plein écran : petites vagues, motif d'écume, rides et écume vivantes.
const screen = new T.Mesh(new T.PlaneGeometry(2, 2)), screenScene = new T.Scene().add(screen), screenCam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); screen.frustumCulled = false;
const FULL = 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
const pass = (uniforms, fragmentShader) => new T.ShaderMaterial({ uniforms, vertexShader: FULL, fragmentShader: `varying vec2 vUv;${fragmentShader}`, depthTest: false, depthWrite: false, blending: T.NoBlending });
const target = (n, o = {}) => new T.WebGLRenderTarget(n, n, { type: T.HalfFloatType, depthBuffer: false, wrapS: T.RepeatWrapping, wrapT: T.RepeatWrapping, ...o });
const MIPS = { generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter, anisotropy: 4 };
const CELL = /* glsl */`float cellAt(vec2 p,float n){vec2 i=floor(p),q=fract(p);float a=8.,b=8.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),c=n>0.?mod(i+g,n):i+g,o=vec2(h21(c),h21(c+37.)),r=g+o-q;float l=dot(r,r);if(l<a){b=a;a=l;}else if(l<b)b=l;}return sqrt(b)-sqrt(a);}`;

export class Water {
  constructor({ parent, root = parent, renderer, quality = 1, kind = 'sea', y = 0, size = [120, 120], x = 0, z = 0, seg, depth = '3.', bed = '', flow, share = null, soft = false, tint, swell = 1, damp = y, area = 56 }) {
    const k = this.kind = KINDS[kind], ice = kind === 'ice', span = [320, 576, 1024][quality];
    this.name = kind; this.scene = parent; this.root = root; this.renderer = renderer; this.quality = quality; this.share = share; this.level = y; this.high = damp; this.gore = true; this.swell = swell; this.extra = []; this.time = 0; this.trains = trains(k.waves); this.weather = null; this.floating = []; this.wakes = []; this.drops = [];
    if (!share) { this.mirror = new T.WebGLRenderTarget(span, Math.round(span * 0.5625), { type: T.HalfFloatType, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter }); this.mirrorCam = new T.PerspectiveCamera(); this.mirrorMatrix = new T.Matrix4(); }
    const v4 = n => Array.from({ length: n }, () => new T.Vector4(0, 0, 0, 0)), [w, d] = size, sx = seg ?? [70, 120, 180][quality], sz = Math.max(2, Math.round(sx * Math.min(1.6, d / w)));
    const TALL = Math.max(0.02, k.waves.reduce((n, o) => n + o[0], 0)), SHORE = this.shoreN = [96, 144, 192][quality]; this.tall = TALL;
    const u = this.u = {
      ...G, tMirror: { value: share ? share.mirror.texture : this.mirror.texture }, uMirror: { value: share ? share.mirrorMatrix : this.mirrorMatrix }, uMips: { value: Math.log2(span) - 3 }, uSwell: { value: swell }, uLevel: { value: y }, uHigh: { value: damp }, uShot: { value: new T.Color(0, 0, 0) }, uCaus: { value: 0.35 },
      uDeep: { value: new T.Vector3(...(tint ?? k.deep)) }, uFlow: { value: new T.Vector2(...(flow ?? k.flow)) }, uAdvect: { value: new T.Vector2() }, uFoam: { value: k.foam }, uSnow: { value: 0.35 }, uGlint: { value: 0.5 }, uReflect: { value: 1 },
      tShore: { value: null }, uBox: { value: new T.Vector4(x - w / 2, z - d / 2, 1 / w, 1 / d) }, tChop: { value: null }, tLace: { value: null }, tLive: { value: null }, uLive: { value: new T.Vector3(x, z, area) }, uTexel: { value: 0.01 }, tScene: { value: null }, tDepth: { value: null }, uSeen: { value: 0 }, uView: { value: new T.Vector2(1, 1) }, uInvVP: { value: new T.Matrix4() },
      uStain: { value: v4(STAINS) }, uPlate: { value: v4(PLATES) }, uArc: { value: v4(ARCS) }, uHole: { value: v4(HOLES) }
    };
    // Ce que les murs ajoutent à leur matière : trace d'humidité, ligne d'algues et caustiques. Voir wet().
    this.wallUniforms = { uLevel: u.uLevel, uHigh: u.uHigh, uCaus: u.uCaus, uShot: u.uShot, tShore: u.tShore, uBox: u.uBox };
    this.makeShore(depth, w, d); this.makeChop(k, quality); if (!ice) this.makeLive(k, depth, quality, area);
    const geo = new T.PlaneGeometry(w, d, ice ? 1 : sx, ice ? 1 : sz).rotateX(-Math.PI / 2);
    // Mailles serrées près du joueur, larges au loin.
    if (!ice) { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const a = p.getX(i) / w * 2, b = p.getZ(i) / d * 2; p.setX(i, Math.sign(a) * Math.abs(a) ** 1.35 * w / 2); p.setZ(i, Math.sign(b) * Math.abs(b) ** 1.35 * d / 2); } }
    const [A, B] = k.tiles, material = this.material = new T.ShaderMaterial({
      uniforms: u, transparent: true, blending: T.NoBlending, depthWrite: true, defines: { ICE: ice ? 1 : 0, SOFT: soft ? 1 : 0 },
      vertexShader: `uniform float uTime,uSwell;varying vec3 vW;varying vec2 vB;${waveCode(k.waves)}void main(){vec4 w=modelMatrix*vec4(position,1.);vB=w.xz;float far=smoothstep(170.,70.,distance(w.xz,cameraPosition.xz));w.xyz+=swell(vB,uSwell*far*openAt(shoreAt(vB)),distance(w.xz,cameraPosition.xz)*.02);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
      fragmentShader: /* glsl */`
      varying vec3 vW;varying vec2 vB;uniform sampler2D tMirror,tChop,tLace,tLive,tScene;uniform highp sampler2D tDepth;uniform mat4 uMirror,uInvVP;uniform float uTime,uRain,uWet,uSwell,uMips,uFoam,uLevel,uCaus,uSnow,uGlint,uReflect,uSeen,uTexel;uniform vec3 uDeep,uShot,uLive;uniform vec2 uFlow,uAdvect,uView;
      uniform vec4 uStain[${STAINS}],uPlate[${PLATES}],uArc[${ARCS}],uHole[${HOLES}];
      ${NOISE}${FOG}${CAUSTIC}${CELL}${waveCode(k.waves)}
      float cell(vec2 p){return cellAt(p,0.);}
      vec2 rings(vec2 p,float s){vec2 r=vec2(0.);for(int i=0;i<2;i++){vec2 q=p*s+float(i)*17.3,c=floor(q),e=fract(q)-.5;float h=h21(c+float(i)*31.),t=fract(uTime*1.3+h),on=step(h21(c+floor(uTime*1.3+h)*7.),.35+.6*uRain);vec2 o=(vec2(h,fract(h*57.))-.5)*.5,dd=e-o;float l=length(dd),w=sin((l-t*.45)*46.)*smoothstep(.07,.0,abs(l-t*.45))*(1.-t);r+=dd/max(l,.01)*w*on;}return r;}
      float depthAt(vec2 p){return ${depth};}
      vec3 bedAt(vec2 p){vec3 c=${vec(k.bed)}*(.45+1.1*fbm2(p*1.7));float g=smoothstep(.52,.6,n2(p*3.1));c=mix(c,c*1.7,g*.5);${bed}return c;}
      vec3 worldAt(vec2 uv){vec4 h=uInvVP*vec4(uv*2.-1.,texture2D(tDepth,uv).r*2.-1.,1.);return h.xyz/h.w;}
      void main(){
        vec2 q=vB-uAdvect;vec3 v=cameraPosition-vW;float dist=length(v);v/=dist;float dep=depthAt(vB)+uLevel${ice ? '' : '+(vW.y-uLevel)*.6'};
        #if SOFT
        if(dep<=.0)discard;
        #endif
        vec2 sh=shoreAt(vB);float calm=openAt(sh);vec4 sl=slope(vB,uSwell*smoothstep(170.,70.,dist)*calm,max(length(dFdx(vB)),length(dFdy(vB)))*2.);vec3 n=sl.xyz;vec2 bump=vec2(0.);float froz=0.,foam=0.,open=1.;
        #if ICE
        open=0.;float rim=0.;for(int i=0;i<${HOLES};i++){vec4 h=uHole[i];if(h.z>0.){float e=h.z+(n2(normalize(vB-h.xy+.001)*2.7+h.xy)-.5)*h.z*.55,l=distance(vB,h.xy);open=max(open,smoothstep(.04,-.04,l-e)*h.w);rim=max(rim,smoothstep(.55,.0,abs(l-e-.12))*h.w);}}
        #endif
        // Petites vagues. Au loin la texture se lisse d'elle-même ; ce que la normale perd devient de la rugosité : ni bruit ni scintillement.
        vec2 q2=mat2(.86,.51,-.51,.86)*q;float px=max(length(dFdx(q)),length(dFdy(q))),lost=smoothstep(${f(B * 0.03)},${f(A * 0.5)},px);
        vec2 wide=texture2D(tChop,q/${f(A)}).xy*.6+(mat2(.86,-.51,.51,.86)*texture2D(tChop,q2/${f(A * 3.3)}).xy)*.75,fine=texture2D(tChop,q/${f(B)}).zw*.55+texture2D(tChop,(q2+uAdvect*.3)/${f(B * 0.37)}).zw*.3;
        float gust=.7+.6*n2(vB*.045-uAdvect*.12),power=${f(k.rough)}*(1.+uRain*.5)*gust*mix(1.,4.,float(ICE)*open);bump+=(wide+fine)*power*1.35;
        bump+=uRain*open*(rings(vB,1.5)+rings(vB+5.,2.7))*smoothstep(28.,3.,dist)*.8;
        #if !ICE
        // Rouleaux : ils suivent la forme de la rive, se dressent sur le haut-fond et arrivent blancs au bord.
        {float sd=max(sh.y,0.),ph=sd*${f(6.2832 / (k.roll?.[1] ?? 1))}+uTime*${f(Math.sqrt(9.81 * 6.2832 / (k.roll?.[1] ?? 1)) * 0.35)}+n2(vB*${f(0.7 / (k.roll?.[1] ?? 1))})*4.,env=exp(-sd*${f(1 / ((k.roll?.[1] ?? 1) * 0.9))})*smoothstep(${f(TALL * 5)},${f(TALL * 1.5)},dep)*step(.001,sh.y)*${f(k.roll?.[0] ?? 0)}*uSwell;
          if(env>.01){vec2 e=1.5/uBox.zw/${SHORE}.,gr=vec2(shoreAt(vB+vec2(e.x,0.)).y-shoreAt(vB-vec2(e.x,0.)).y,shoreAt(vB+vec2(0.,e.y)).y-shoreAt(vB-vec2(0.,e.y)).y);float pk=pow(.5+.5*sin(ph),7.);bump+=gr/max(length(gr),.01)*pk*cos(ph)*env*1.1;foam+=pk*env*(.5+.9*n2(vB*2.3+uTime*.2));}}
        // Rides et écume vivantes : tout ce qui marche, tombe, nage ou se brise.
        vec2 lv=(vW.xz-uLive.xy)/uLive.z+.5,le=abs(lv-.5);float inside=smoothstep(.5,.44,max(le.x,le.y));vec4 live=texture2D(tLive,lv)*inside;
        {float e=uTexel,hx=texture2D(tLive,lv+vec2(e,0.)).r-texture2D(tLive,lv-vec2(e,0.)).r,hy=texture2D(tLive,lv+vec2(0.,e)).r-texture2D(tLive,lv-vec2(0.,e)).r;bump+=vec2(hx,hy)*inside/(2.*e*uLive.z);}foam+=live.b;
        #endif
        for(int i=0;i<${PLATES};i++){vec4 b=uPlate[i];if(b.w>0.){float l=distance(vB,b.xy)+(fbm2(vB*2.4)-.5)*.9;froz=max(froz,smoothstep(b.z,b.z-.12,l)*b.w);}}
        bump*=1.-froz*.9;n=normalize(n+vec3(-bump.x,0.,-bump.y));if(dot(n,v)<.02)n=normalize(n+v*(.04-dot(n,v)));
        float rough=clamp(.035+lost*power*1.1+uRain*.05,.03,.45),nv=max(dot(n,v),0.),fres=.02+.98*pow(1.-nv,5.)*(1.-rough*.9);
        vec3 amb=uFogTint*1.35+uFogSun*.16+vec3(.012,.014,.016)+uFlashLight*vec3(.25,.28,.4),sunny=uFogSun*max(uSunDir.y+.12,0.)*1.5;
        // Reflet plan : flou selon la rugosité, étiré vers le bas comme sur une vraie surface agitée.
        vec4 mp=uMirror*vec4(vW.x,uLevel,vW.z,1.);vec2 uv=mp.xy/mp.w+n.xz*vec2(.55,.75)*mix(.30,.1,smoothstep(8.,60.,dist));float lod=${ice ? '.3+uMips*.4*smoothstep(3.,70.,dist)' : '.15+uMips*clamp(rough*1.5,.0,.62)'};
        vec2 st=vec2(0.,rough*.16);vec3 refl=textureLod(tMirror,clamp(uv,.002,.998),lod).rgb*.5+textureLod(tMirror,clamp(uv+st,.002,.998),lod).rgb*.25+textureLod(tMirror,clamp(uv-st,.002,.998),lod).rgb*.25;
        // Ce qu'il y a sous la surface : la scène déjà dessinée, sinon le fond calculé.
        vec3 rd=refract(-v,n,.752);float path=max(dep,.0)/max(.25,-rd.y);vec2 hit=vW.xz+rd.xz*path;float under=max(dep,0.),touch=0.;vec3 behind=vec3(0.);float real=0.;
        #if !ICE
        if(uSeen>.5){vec2 su=gl_FragCoord.xy/uView;vec3 w0=worldAt(su);float gap=distance(vW,w0);touch=smoothstep(.55,.04,gap)*step(w0.y,vW.y+.3);
          vec2 so=clamp(su+n.xz*vec2(-.9,.9)*clamp(gap*.12,0.,.16)/(1.+dist*.06),.002,.998);vec3 w1=worldAt(so);if(w1.y>vW.y+.02||distance(cameraPosition,w1)<dist-.05){so=su;w1=w0;}
          float p1=distance(vW,w1);if(p1<path*1.6+.4){real=1.;path=p1;hit=w1.xz;under=max(vW.y-w1.y,0.);behind=min(texture2D(tScene,so).rgb,vec3(6.));}}
        #endif
        vec3 deep=uDeep,below,seen=vec3(0.);
        for(int i=0;i<${STAINS};i++){vec4 s=uStain[i];if(s.w>0.){float l=distance(vB,s.xy)+(fbm2(q*1.8+s.xy)-.5)*s.z*1.1;float a=smoothstep(s.z,s.z*.15,l)*s.w;deep=mix(deep,vec3(.09,.004,.005),a);foam*=1.-a*.5;}}
        #if ICE
        // Glace : fissures à trois profondeurs, bulles prises, masse bleue sur eau noire.
        vec3 r2=refract(-v,vec3(0.,1.,0.),.76);float veins=0.;vec3 mass=vec3(0.);
        for(int i=0;i<4;i++){float z0=.03+float(i)*.17;vec2 p=vW.xz+r2.xz/-r2.y*z0;p+=(fbm2(p*.7)-.5)*1.3;float s=.28+.16*float(i),c=cell(p*s+float(i)*9.),w=smoothstep(.022*(1.+float(i)*.8),.0,c);float haze=smoothstep(.15,.0,c)*.22;float a=exp(-float(i)*.55);veins+=(w*(.5+.7*n2(p*3.))+haze)*a;
          vec2 bq=p*(3.+float(i)),bi=floor(bq);float bb=step(.93,h21(bi))*smoothstep(.22,.12,length(fract(bq)-.5));mass+=bb*a*.22;}
        float cloud=fbm2(vW.xz*.22+r2.xz*.8);mass+=mix(uDeep*.5,vec3(.10,.27,.33),smoothstep(.42,.75,cloud))*.8;
        below=(mass+veins*vec3(.55,.75,.82)*.55)*(amb*2.2+sunny*.5+.02);
        vec3 black=vec3(.003,.007,.011)*(1.+amb*4.);below=mix(below,black,open);
        float drift=fbm2(vW.xz*.35+vec2(uTime*.02,0.)),snow=smoothstep(.62-.42*uSnow,.70-.34*uSnow,fbm2(vW.xz*.16+3.)*.7+drift*.35)*(1.-open);
        snow=max(snow,rim*(1.-open)*.9);
        #else
        float ca=caustic(hit*.9+n.xz,uTime*.9)*exp(-under*.55);vec3 light=ca*(sunny*4.+amb*3.+uShot*.2)*uCaus*3.;
        vec3 tr=exp(-${vec(k.absorb)}*path);seen=mix(bedAt(hit)*(amb*2.+sunny+light),behind*(1.+ca*uCaus*2.2)+bedAt(hit)*light*.35,real)*tr;
        below=deep*(amb*7.+sunny*3.+uShot*.35)*(1.-tr);
        // Contre-jour : la lumière traverse les crêtes et les colore de l'intérieur.
        float lift=smoothstep(-.12,.55,vW.y-uLevel),back=pow(max(dot(v,-normalize(uSunDir+n*.35)),0.),3.),facing=pow(clamp(dot(-uSunDir.xz,v.xz)*.5+.5,0.,1.),2.);
        below+=deep*uFogSun*(2.6*back+1.1*facing*(1.-nv))*lift*(1.+2.*smoothstep(.9,.5,sl.w));
        float shore=smoothstep(${f(k.shore)}*(1.1+.4*sin(uTime*.7+vB.x*.6)),.0,dep),crest=smoothstep(.74,.42,sl.w)*smoothstep(.05,.35,vW.y-uLevel);
        foam+=(shore*.8+crest*1.2+touch*(.55+.25*sin(uTime*1.7+vB.x*2.+vB.y)))*uFoam;
        #endif
        float fr=clamp(fres*uReflect+${ice ? '.03' : '.0'},0.,1.)*(1.-froz*.8),clear=1.-fr;vec3 col=below*clear+refl*fr;
        // Astre : lobe large qui s'élargit avec la rugosité, plus des éclats brefs sur les facettes proches. Rien sous un ciel bouché.
        vec3 hv=normalize(v+uSunDir);float nh=max(dot(n,hv),0.),a2=pow(max(rough*rough,.0016),1.),dn=nh*nh*(a2-1.)+1.,ggx=a2/(3.1416*dn*dn),fs=.02+.98*pow(1.-max(dot(v,hv),0.),5.);
        float spec=min(ggx*fs*.25/max(nv,.12),14.)*step(0.,uSunDir.y+.05);col+=uFogSun*spec*(1.-froz)*(.12+.88*uGlint);
        {vec2 g=q*9.;vec2 gi=floor(g);float id=h21(gi),tw=pow(.5+.5*sin(uTime*(2.+5.*id)+id*50.),14.),lobe=pow(nh,60.)*smoothstep(.75,.98,id)*smoothstep(.42,.1,length(fract(g)-.5));col+=uFogSun*lobe*tw*9.*uGlint*smoothstep(.09,.02,px)*(1.-froz);}
        #if ICE
        col=mix(col,vec3(.80,.87,.95)*(amb*2.1+sunny*2.2)*(.72+.4*drift),clamp(snow,0.,1.));
        #endif
        if(foam>.01){vec2 fq=q+bump*.35;vec3 la=texture2D(tLace,fq*.21).rgb,lb=texture2D(tLace,fq*.67+.3).rgb;float ft=la.r*.6+lb.g*.5;foam=clamp(foam,0.,1.6);float fa=clamp(smoothstep(1.-foam,1.45-foam*.5,ft+foam*.3),0.,1.)*.92;fa=max(fa,smoothstep(.0,1.2,foam)*.16);
          col=mix(col,vec3(.72,.76,.74)*(.75+.35*lb.b)*(amb*3.+sunny*1.5+uShot*.12),fa);clear*=1.-fa;}
        if(froz>.01){float c=cell(vB*1.6),e=smoothstep(.05,.0,c);col=mix(col,(vec3(.42,.62,.72)*(.6+.5*fbm2(vB*3.))+e*.5)*(amb*2.6+sunny+.03),froz*.88);clear*=1.-froz*.88;}
        for(int i=0;i<${ARCS};i++){vec4 a=uArc[i];if(a.w>0.){float l=distance(vB,a.xy);if(l<a.z){vec2 p=vB*1.1+floor(uTime*22.)*3.7;float w=abs(fbm2(p)-.47),w2=abs(fbm2(p*2.3+9.)-.47);float s=(smoothstep(.022,.0,w)+smoothstep(.02,.0,w2)*.6)*smoothstep(a.z,a.z*.35,l)*a.w;col+=vec3(.7,1.7,3.4)*s*2.2+vec3(.06,.18,.4)*a.w*smoothstep(a.z,.0,l);}}}
        // Le fond relu a déjà traversé la brume : on ne la compte pas deux fois.
        col=airFog(min(col+seen*clear*(1.-real),vec3(6.)),vW,cameraPosition)+seen*clear*real;gl_FragColor=vec4(max(col,vec3(0.)),1.);
      }`
    });
    this.mesh = new T.Mesh(geo, material); this.mesh.position.set(x, y, z); this.mesh.frustumCulled = false; this.mesh.renderOrder = -20; this.mesh.userData.water = true; root.add(this.mesh);
    if (!ice) this.mesh.onBeforeRender = (r, scene, camera) => this.grab(r, scene, camera);
    this.next = { uStain: 0, uPlate: 0, uArc: 0 }; this.makeSpray([260, 600, 1100][quality]);
  }
  run(material, to) { const r = this.renderer, old = r.getRenderTarget(), auto = r.shadowMap.autoUpdate, clear = r.autoClear; r.shadowMap.autoUpdate = false; r.autoClear = false; screen.material = material; r.setRenderTarget(to); r.render(screenScene, screenCam); r.setRenderTarget(old); r.shadowMap.autoUpdate = auto; r.autoClear = clear; }

  // Relevé du fond : une passe, relue une seule fois. La distance au bord se recalcule quand le niveau change.
  makeShore(depth, w, d) {
    const n = this.shoreN, to = new T.WebGLRenderTarget(n, n, { depthBuffer: false, minFilter: T.NearestFilter, magFilter: T.NearestFilter }), px = new Uint8Array(n * n * 4), b = this.u.uBox;
    const m = pass({ uTime: G.uTime, uLevel: this.u.uLevel, uBox: b }, `uniform float uTime,uLevel;uniform vec4 uBox;${NOISE}float depthAt(vec2 p){return ${depth};}void main(){float v=clamp((depthAt(uBox.xy+vUv/uBox.zw)+uLevel+4.)/16.,0.,.9999)*255.;gl_FragColor=vec4(floor(v)/255.,fract(v),0.,1.);}`);
    this.run(m, to); this.renderer.readRenderTargetPixels?.(to, 0, 0, n, n, px); m.dispose(); to.dispose();
    this.bed = new Float32Array(n * n); for (let i = 0; i < n * n; i++) this.bed[i] = px[i * 4 + 3] ? (px[i * 4] + px[i * 4 + 1] / 255) / 255 * 16 - 4 : 8;
    this.bedLevel = this.level; this.cells = [w / n, d / n]; this.shore = new Float32Array(n * n); this.shoreTex = new T.DataTexture(new Uint16Array(n * n * 4), n, n, T.RGBAFormat, T.HalfFloatType); this.shoreTex.minFilter = this.shoreTex.magFilter = T.LinearFilter; this.u.tShore.value = this.shoreTex; this.mapShore();
  }
  mapShore() {
    const n = this.shoreN, rise = this.level - this.bedLevel, px = this.shoreTex.image.data, half = T.DataUtils.toHalfFloat; shoreDistance(this.bed, n, n, ...this.cells, rise, this.shore); this.shoreLevel = this.level; this.shoreAge = 0;
    for (let i = 0; i < n * n; i++) { px[i * 4] = half(this.bed[i] + rise); px[i * 4 + 1] = half(Math.max(-60, Math.min(60, this.shore[i]))); } this.shoreTex.needsUpdate = true;
  }
  // Profondeur et distance au bord sous (x, z), lues dans la même carte que le shader.
  shoreAt(x, z, out = {}) {
    const n = this.shoreN, b = this.u.uBox.value, u = Math.min(n - 1.001, Math.max(0, (x - b.x) * b.z * n - 0.5)), v = Math.min(n - 1.001, Math.max(0, (z - b.y) * b.w * n - 0.5)), i = Math.floor(u), j = Math.floor(v), a = u - i, c = v - j, o = j * n + i;
    const mix = m => (m[o] * (1 - a) + m[o + 1] * a) * (1 - c) + (m[o + n] * (1 - a) + m[o + n + 1] * a) * c; out.depth = mix(this.bed) + this.level - this.bedLevel; out.shore = mix(this.shore); return out;
  }

  // Petites vagues : deux spectres dans une texture sans couture (rg : large, ba : fin). Le motif d'écume est tiré une seule fois.
  makeChop(k, quality) {
    const [A, B] = k.tiles, wide = spectrum({ size: A, count: [12, 18, 24][quality], wind: k.wind, spread: k.spread, kmax: 11, speed: k.chop, seed: 3 }), fine = spectrum({ size: B, count: [10, 16, 22][quality], wind: k.wind + 0.4, spread: k.spread * 1.3, kmin: 2, kmax: 15, speed: k.chop * 0.9, seed: 8 });
    const sum = (list, to) => list.map(o => `h=dot(p,vec2(${f(o.kx)},${f(o.kz)}))-uTime*${f(o.w)}+${f(o.phase)};${to}+=vec2(${f(o.kx / Math.hypot(o.kx, o.kz))},${f(o.kz / Math.hypot(o.kx, o.kz))})*cos(h)*exp(sin(h)*.7-.12)*${f(o.slope)};`).join('');
    this.chop = target([128, 256, 256][quality], MIPS); this.chopPass = pass({ uTime: G.uTime }, `uniform float uTime;void main(){vec2 p=vUv*6.2831853,a=vec2(0.),b=a;float h;${sum(wide, 'a')}${sum(fine, 'b')}gl_FragColor=vec4(a,b);}`); this.u.tChop.value = this.chop.texture;
    this.lace = target(512, { ...MIPS, type: T.UnsignedByteType }); const m = pass({}, `${NOISE}${CELL}void main(){vec2 p=vUv+.012*vec2(sin(vUv.y*37.699),sin(vUv.x*31.416+1.));float a=smoothstep(.2,.0,cellAt(p*8.,8.)),b=smoothstep(.24,.0,cellAt(p*19.+.3,19.)),c=smoothstep(.3,.0,cellAt(p*46.,46.));gl_FragColor=vec4(a*.7+b*.35,b*.6+c*.45,c*.5+h21(floor(p*256.))*.5,1.);}`);
    this.run(m, this.lace); m.dispose(); this.u.tLace.value = this.lace.texture;
  }
  // Rides vivantes autour de la caméra. r : hauteur, g : hauteur d'avant, b : écume, emportée par le courant et qui s'efface lentement.
  makeLive(k, depth, quality, area) {
    const n = this.liveN = [176, 288, 448][quality], v4 = m => Array.from({ length: m }, () => new T.Vector4()); this.live = [target(n, { wrapS: T.ClampToEdgeWrapping, wrapT: T.ClampToEdgeWrapping }), target(n, { wrapS: T.ClampToEdgeWrapping, wrapT: T.ClampToEdgeWrapping })]; this.u.uTexel.value = 1 / n; this.hits = []; this.lag = 0;
    const speed = Math.min(0.5, (1.5 / 60 / (area / n)) ** 2);
    const m = this.livePass = pass({ uTime: G.uTime, tLive: { value: null }, uLive: this.u.uLive, uFrom: { value: new T.Vector2() }, uFlow: this.u.uFlow, uSwell: this.u.uSwell, tShore: this.u.tShore, uBox: this.u.uBox, uLevel: this.u.uLevel, uFoam: this.u.uFoam, uHit: { value: v4(HITS) }, uBody: { value: v4(BODIES) }, uWake: { value: v4(WAKE.cap) }, uWakeV: { value: v4(WAKE.cap) } }, /* glsl */`
      uniform sampler2D tLive;uniform vec3 uLive;uniform vec2 uFrom,uFlow;uniform float uTime,uSwell,uLevel,uFoam;uniform vec4 uHit[${HITS}],uBody[${BODIES}],uWake[${WAKE.cap}],uWakeV[${WAKE.cap}];${NOISE}${waveCode(k.waves)}
      float depthAt(vec2 p){return ${depth};}
      void main(){vec2 p=(vUv-.5)*uLive.z+uLive.xy,c=(p-uFrom)/uLive.z+.5;float e=${f(1 / n)};if(max(abs(c.x-.5),abs(c.y-.5))>.5){gl_FragColor=vec4(0.);return;}
        vec4 s=texture2D(tLive,c);float a=texture2D(tLive,c+vec2(e,0.)).r,b=texture2D(tLive,c-vec2(e,0.)).r,d=texture2D(tLive,c+vec2(0.,e)).r,g=texture2D(tLive,c-vec2(0.,e)).r,lap=a+b+d+g-4.*s.r;
        float h=(2.*s.r-s.g+lap*${f(speed)})*.988+lap*.01,dep=depthAt(p)+uLevel;
        // L'écume suit le courant, se défait, et renaît sur les crêtes, les rives et derrière les corps.
        vec2 back=c-(uFlow/60.+vec2(n2(p*.4+uTime*.2)-.5,n2(p*.4+9.-uTime*.2)-.5)*.006)/uLive.z;float fo=texture2D(tLive,back).b*.9915-.0006;
        float am=uSwell*openAt(shoreAt(p)),j=slope(p,am,0.).w,y=swell(p,am,0.).y;fo+=(smoothstep(.74,.44,j)*smoothstep(.05,.35,y)*.075+smoothstep(${f(k.shore * 1.3)},.0,dep)*.012)*uFoam*(.4+1.2*n2(p*1.3+uTime*.3));
        for(int i=0;i<${HITS};i++){vec4 q=uHit[i];if(q.w!=0.){float l=distance(p,q.xy);h-=q.w*exp(-l*l/(q.z*q.z))*.16;fo+=abs(q.w)*exp(-l*l/(q.z*q.z*2.))*.55;}}
        for(int i=0;i<${BODIES};i++){vec4 q=uBody[i];if(q.z>0.){float l=distance(p,q.xy);h-=q.w*exp(-l*l/(q.z*q.z))*.012*sin(uTime*7.+float(i)*2.);fo+=smoothstep(q.z+.3,q.z,l)*(.012+.03*q.w);}}
        // Bras du sillage : voir wakeArms() dans water-rules.js.
        for(int i=0;i<${WAKE.cap};i++){vec4 q=uWake[i],w=uWakeV[i];if(w.x>0.){float open=q.z*.6+q.w*w.x*${f(WAKE.spread)},life=1.-q.w/${f(WAKE.life)};vec2 nn=vec2(cos(w.y),-sin(w.y));for(int o=-1;o<=1;o+=2){float l=distance(p,q.xy+nn*open*float(o)),r=.16+.22*q.z;float k2=exp(-l*l/(r*r))*life;h+=k2*.0075*min(w.x,3.);fo+=k2*.02*min(w.x,3.);}float l=distance(p,q.xy);fo+=exp(-l*l/(q.z*q.z))*life*life*.012*min(w.x,3.);}}
        float wet=smoothstep(.0,.12,dep);gl_FragColor=vec4(clamp(h,-.5,.5)*wet,s.r*wet,clamp(fo,0.,1.25)*step(-.05,dep),1.);}`);
    this.u.tLive.value = this.live[0].texture; this.at = new T.Vector2(this.u.uLive.value.x, this.u.uLive.value.y); this.liveClear = true;
  }
  stepLive(t, dt) {
    if (!this.live) return; const u = this.livePass.uniforms, L = this.u.uLive.value, cell = L.z / this.liveN, r = this.renderer;
    if (this.liveClear) { const old = r.getRenderTarget(), a = r.getClearAlpha(), c = r.getClearColor(new T.Color()); r.setClearColor(0, 0); for (const o of this.live) { r.setRenderTarget(o); r.clear(); } r.setRenderTarget(old); r.setClearColor(c, a); this.liveClear = false; }
    this.lag = Math.min(this.lag + dt, 3 / 60); let first = true;
    while (this.lag >= 1 / 61) {
      this.lag -= 1 / 60; u.uFrom.value.set(L.x, L.y); if (first && this.eye) { L.x = Math.round(this.eye.x / cell) * cell; L.y = Math.round(this.eye.z / cell) * cell; } first = false;
      for (let i = 0; i < HITS; i++) { const h = this.hits.shift(); if (h) u.uHit.value[i].set(h[0], h[1], h[2], h[3]); else u.uHit.value[i].w = 0; }
      while (this.wakes.length && t - this.wakes[0].t > WAKE.life) this.wakes.shift();
      for (let i = 0; i < WAKE.cap; i++) { const w = this.wakes[i]; if (w) { u.uWake.value[i].set(w.x, w.z, w.r, Math.max(0, t - w.t)); u.uWakeV.value[i].set(w.v, w.a, 0, 0); } else u.uWakeV.value[i].x = 0; }
      const [a, b] = this.live; u.tLive.value = a.texture; this.run(this.livePass, b); this.live = [b, a]; this.u.tLive.value = b.texture;
    }
  }
  // Copie de l'image et de la profondeur déjà dessinées, sans refaire la scène. Sans cible hors écran, l'eau garde le fond calculé.
  grab(r, scene, camera) {
    const u = this.u, src = r.getRenderTarget(); u.uSeen.value = 0; this.material.uniformsNeedUpdate = true; if (!src || scene.overrideMaterial || this.noGrab || src.width < 200 || src.stencilBuffer || src.isWebGLCubeRenderTarget || src.depth > 1) return;
    const depthType = src.depthTexture?.type ?? T.UnsignedIntType, type = src.texture.type; if (this.copy && (this.copy.width !== src.width || this.copy.height !== src.height || this.copy.texture.type !== type || this.copy.depthTexture.type !== depthType)) { this.copy.dispose(); this.copy.depthTexture.dispose(); this.copy = null; }
    if (!this.copy) { const depthTexture = new T.DepthTexture(src.width, src.height, depthType); this.copy = new T.WebGLRenderTarget(src.width, src.height, { type, depthTexture }); r.initRenderTarget(this.copy); this.fresh = true; }
    const gl = r.getContext(), P = r.properties, a = P.get(src), from = a.__webglMultisampledFramebuffer ?? a.__webglFramebuffer, to = P.get(this.copy).__webglFramebuffer; if (!(from instanceof WebGLFramebuffer) || !(to instanceof WebGLFramebuffer)) return; if (this.fresh) while (gl.getError());
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, from); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, to); gl.blitFramebuffer(0, 0, src.width, src.height, 0, 0, src.width, src.height, gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT, gl.NEAREST); gl.bindFramebuffer(gl.READ_FRAMEBUFFER, from); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, from);
    if (this.fresh) { this.fresh = false; if (gl.getError()) { this.noGrab = true; return; } }
    u.tScene.value = this.copy.texture; u.tDepth.value = this.copy.depthTexture; u.uSeen.value = 1; u.uView.value.set(src.width, src.height); u.uInvVP.value.multiplyMatrices(camera.matrixWorld, camera.projectionMatrixInverse);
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
    })); this.spray.frustumCulled = false; this.spray.renderOrder = 8; this.root.add(this.spray); if (this.share) (this.share.sharers ??= []).push(this.mesh, this.spray);
  }
  drop(x, y, z, vx, vy, vz, { life = 0.8, size = 0.06, color = [0.8, 0.9, 0.95], mist = 0, g = 9.8, drag = 0.4, a = 0.85 } = {}) {
    const i = this.sprayN++ % this.max, s = this.attr; s.aA.setXYZW(i, x, y, z, G.uTime.value); s.aB.setXYZW(i, vx, vy, vz, life); s.aC.setXYZW(i, ...color, size); s.aD.setXYZW(i, mist, g, drag, a);
    this.dirty ??= [i, i]; if (i < this.dirty[1]) this.dirty = [0, this.max - 1]; else this.dirty[1] = i;
  }
  // Choc sur la surface : creux qui se referme en ronds et tache d'écume.
  hit(x, z, r = 0.3, force = 1) { if (this.live && this.hits.length < 48) this.hits.push([x, z, Math.max(r, 0.2), Math.min(force, 2.4)]); }
  mark(name, x, z, a, b) { const list = this.u[name].value, v = list[this.next[name]++ % list.length]; v.set(x, z, a, b); return v; }

  // Réponses : bullet, body, spray (embruns), shock, cryo, fire, blood.
  splash(x, z, force = 1, kind = 'bullet') {
    const y = this.height(x, z), r = Math.random, d = (n, v, up, o) => { for (let i = 0; i < n; i++) { const a = r() * 6.28, s = v * (0.3 + 0.7 * r()); this.drop(x + Math.cos(a) * 0.08 * force, y + 0.03, z + Math.sin(a) * 0.08 * force, Math.cos(a) * s, up * (0.45 + 0.55 * r()), Math.sin(a) * s, { life: 0.35 + up * 0.18, ...o, size: (o?.size ?? 0.05) * (0.5 + r()) }); } };
    if (kind === 'blood') { this.mark('uStain', x, z, 0.5 * force, this.gore ? 0.95 : 0); if (this.gore) d(6 * force, 1.4, 2, { color: [0.3, 0.012, 0.015] }); return; }
    if (kind === 'shock') { this.mark('uArc', x, z, 3.2 * force, 1); d(8, 2.2, 2.4, { color: [0.9, 1.6, 3] }); return; }
    if (kind === 'cryo') { this.mark('uPlate', x, z, 1.1 * force, 1); d(5, 0.8, 0.5, { mist: 1, g: 0, size: 0.8, a: 0.3, life: 2, drag: 1.2 }); return; }
    if (kind === 'fire') { d(Math.min(9, 5 * force), 0.6, 1.6, { mist: 1, g: -0.4, size: 0.75, a: 0.38, life: 2.2, drag: 0.8, color: [1, 1, 1] }); this.hit(x, z, 0.4, 0.4 * force); return; }
    if (kind === 'spray') { d(14 * force, 1.6 * force, 4.2 * force, { size: 0.075, color: [1, 1.05, 1.05] }); d(5 * force, 0.8, 1.6 * force, { mist: 1, g: 1.4, size: 1.1, a: 0.3, life: 1.6, drag: 0.9 }); this.hit(x, z, 0.6 * force, 0.7 * force); return; }
    this.hit(x, z, kind === 'body' ? 0.55 * force : 0.24, kind === 'body' ? 1.5 * force : 0.8 * force);
    if (kind === 'body') { d(26 * force, 1.9 * force, 3.6 * force, { size: 0.085 }); d(5, 0.9, 1.1, { mist: 1, g: 1, size: 0.9, a: 0.3, life: 1.1 }); } else { d(7 * force, 0.55, 3.4 * force, { size: 0.045 }); d(2, 0.2, 1.2, { mist: 1, g: 1, size: 0.35, a: 0.3, life: 0.6 }); }
  }
  // Corps dans l'eau : rides et écume autour des jambes, sillage en V derrière eux. Un corps qui disparaît fait une vague.
  wade(bodies = []) {
    if (!this.live) return; const list = this.livePass.uniforms.uBody.value, seen = this.seen ??= new Map(), t = G.uTime.value, stamp = this.stamp = (this.stamp ?? 0) + 1; let n = 0;
    for (const b of bodies) {
      if ((b.y ?? 0) > this.level + 0.2 || b.off) continue; let s = seen.get(b); if (!s) seen.set(b, s = { x: b.x, z: b.z }); s.x = b.x; s.z = b.z; s.r = b.r ?? 0.35; s.stamp = stamp; wakeStep(this.wakes, s, t);
      if (n < BODIES) list[n++].set(b.x, b.z, s.r + 0.08, Math.min(1, b.attack ? 0.3 : b.speed ?? 0.4));
    }
    for (; n < BODIES; n++) list[n].z = 0;
    for (const [b, s] of seen) if (s.stamp !== stamp) { seen.delete(b); if (b.hp <= 0) { this.splash(s.x, s.z, Math.min(1.8, 0.8 + (b.h ?? 1.8) * 0.15), 'body'); this.splash(s.x, s.z, 1.6, 'blood'); } }
  }
  // Hauteur de la surface au-dessus de (x, z), houle comprise.
  height(x, z) { const s = this.shoreAt(x, z, this.probe ??= {}); return this.level + heightAt(this.trains, x, z, G.uTime.value, this.swell * openAt(s.depth, s.shore, this.tall)); }
  // Objet flottant : il monte, tangue et tourne avec la houle. draft : enfoncement ; size : [longueur, largeur] ; keep : part du roulis suivie ; on(objet) → false : au sec.
  float(object, { x = object.position.x, z = object.position.z, yaw = object.rotation.y, draft = 0, size = [1, 1], keep = 0.8, turn = 0.15, on } = {}) { object.rotation.order = 'YXZ'; const o = { object, x, z, yaw, draft, size, keep, turn, on, r: Math.random() * 6 }; this.floating.push(o); return o; }
  stepFloats(t) {
    for (const o of this.floating) {
      if (o.on && !o.on(o)) continue; const a = o.yaw + Math.sin(t * 0.17 + o.r) * o.turn, c = Math.cos(a), s = Math.sin(a), [l, w] = o.size, H = (dx, dz) => this.height(o.x + c * dx + s * dz, o.z - s * dx + c * dz);
      const e = H(l / 2, 0), b = H(-l / 2, 0), g = H(0, w / 2), h = H(0, -w / 2), calm = Math.sin(t * 1.1 + o.r) * 0.02; o.object.position.set(o.x, (e + b + g + h) / 4 - o.draft + calm, o.z); o.object.rotation.set(-Math.atan2(g - h, w) * o.keep + calm, a, Math.atan2(e - b, l) * o.keep + calm * 0.8);
    }
  }
  // Une goutte sur dix lève une petite couronne près de la caméra ; les autres ne laissent que leur rond.
  stepRain(t, dt) {
    const n = G.uRain.value, e = this.eye; if (n < 0.05 || !e || !this.live) return; const slot = 0.7;
    for (const d of rainDrops(t, e.x - 9, e.z - 11, e.x + 9, e.z + 7, n, [2.6, 1.9, 1.4][this.quality], slot, this.drops)) if (d.k * slot < dt && (this.inside?.(d.x, d.z) ?? true)) { this.hits.length < HITS && this.hits.push([d.x, d.z, 0.16, 0.12]); for (let i = 0; i < 3; i++) this.drop(d.x, this.height(d.x, d.z) + 0.02, d.z, (Math.random() - 0.5) * 0.7, 0.8 + Math.random() * 0.8, (Math.random() - 0.5) * 0.7, { life: 0.26, size: 0.022, a: 0.6 }); }
  }
  update(t, dt = 0) {
    this.shine();
    const u = this.u, m = this.mesh; this.shoreAge += dt; if (Math.abs(this.level - this.shoreLevel) > 0.03 && this.shoreAge > 0.25) this.mapShore(); m.position.y = u.uLevel.value = this.level; this.high = Math.max(this.level + 0.04, this.high - dt * 0.035); u.uHigh.value = this.high;
    const look = waterLook(this.cover ?? coverFor(this.weather), G.uSunDir.value.y); u.uGlint.value += (look.glint - u.uGlint.value) * Math.min(1, dt || 1); u.uReflect.value = look.reflect;
    u.uAdvect.value.addScaledVector(u.uFlow.value, dt); u.uSwell.value = this.swell; u.uShot.value.multiplyScalar(Math.exp(-dt * 11));
    for (const s of u.uStain.value) if (s.w > 0) { s.x += u.uFlow.value.x * dt * 0.7; s.y += u.uFlow.value.y * dt * 0.7; s.z += dt * 0.32; s.w = Math.max(0, s.w - dt * 0.055); }
    for (const p of u.uPlate.value) if (p.w > 0) p.w = Math.max(0, p.w - dt * (p.w > 0.6 ? 0.05 : 0.4)); for (const a of u.uArc.value) if (a.w > 0) a.w = Math.max(0, a.w - dt * 1.7);
    this.stepRain(t, dt); this.stepFloats(t); this.run(this.chopPass, this.chop); this.stepLive(t, dt);
    if (this.dirty) { const [a, b] = this.dirty; for (const s of Object.values(this.attr)) { s.clearUpdateRanges(); s.addUpdateRange(a * 4, (b - a + 1) * 4); s.needsUpdate = true; } this.dirty = null; }
  }
  // Un tir éclaire l'eau et ce qu'elle renvoie sur les murs.
  flash(r = 1, g = 0.6, b = 0.25) { const c = this.u.uShot.value; c.r = Math.max(c.r, r); c.g = Math.max(c.g, g); c.b = Math.max(c.b, b); }
  // Matière d'un mur touché par l'eau : à passer dans le second argument de pbr().
  wet(detail = {}, { algae = 0.8, caustics = 1 } = {}) {
    return {
      ...detail, uniforms: { ...detail.uniforms, ...this.wallUniforms }, key: `${detail.key ?? ''}wet${algae}${caustics}`, pars: `uniform float uLevel,uHigh,uCaus;uniform vec3 uShot;uniform sampler2D tShore;uniform vec4 uBox;${CAUSTIC}${detail.pars ?? ''}`, caustics: false,
      color: `${detail.color ?? ''}{float dn=fbm2(vec2(vW.x+vW.z,vW.y*.6)*1.4)*.4,run=n2(vec2((vW.x+vW.z)*5.,vW.y*.5))*.55*step(uLevel+.1,uHigh);float dp=smoothstep(uHigh+.22+run*.4,uHigh-.02,vW.y-dn*.35);gWet=max(gWet,dp*.98);
        // Sols en pente douce : vase claire sous l'eau, et bande sombre laissée par la dernière vague.
        vec2 bx=(vW.xz-uBox.xy)*uBox.zw;if(vWN.y>.6&&min(bx.x,bx.y)>0.&&max(bx.x,bx.y)<1.){float sd=texture2D(tShore,bx).g,un=uLevel-vW.y,reach=${f(Math.max(0.35, this.tall * 2.4))};
          float si=dot(diffuseColor.rgb,vec3(.35,.5,.15));diffuseColor.rgb=mix(diffuseColor.rgb,si*vec3(1.25,1.1,.82)+vec3(.012,.01,.005),.6*smoothstep(.04,.5,un));
          float sw=reach*(.55+.35*sin(uTime*.75+vW.x*.3)+.5*n2(vW.xz*.8));gWet=max(gWet,smoothstep(sw+.3,sw-.2,-sd)*step(uLevel-.05,vW.y)*smoothstep(reach,.0,vW.y-uLevel)*.95);}
        float al=smoothstep(1.5,.0,abs(vW.y-uLevel-.15)+dn)*${f(algae)};diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.045,.075,.022)*(.5+gDetail),al*.75);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.5,1.45,1.2)+.02,smoothstep(.07,.0,abs(vW.y-dn*.2-uHigh-.12))*.5);}`,
      emissive: `${detail.emissive ?? ''}{vec3 an=abs(normalize(vWN));vec2 cp=an.y>.6?vW.xz:an.x>an.z?vW.zy:vW.xy;float h=max(vW.y-uLevel,0.),cc=causticNet(cp*.8,uTime*.8)*exp(-h*.13)*(vWN.y>.6?.25:1.)*step(uLevel-.4,vW.y);gLitBy+=(diffuseColor.rgb+.03)*cc*(uFogTint*4.+uFogSun*1.2+uShot*1.6)*uCaus*uCausK.z*${f(caustics * 4)};totalEmissiveRadiance+=diffuseColor.rgb*uShot*.12*exp(-h*.08);}`
    };
  }

  // Seconde vue, symétrique par rapport à la surface. Avec share, le sol voisin fournit déjà ce reflet.
  reflect(camera, hidden = []) {
    this.eye = (this.eye ?? new T.Vector3()).setFromMatrixPosition(camera.matrixWorld).addScaledVector(camera.getWorldDirection(new T.Vector3()), 14);
    if (this.share || !this.mesh.visible || !due(this)) return;
    const c = this.mirrorCam, r = this.renderer, L = this.level; camera.updateMatrixWorld(); const p = new T.Vector3().setFromMatrixPosition(camera.matrixWorld), d = camera.getWorldDirection(new T.Vector3()); if (p.y < L) return;
    c.position.set(p.x, 2 * L - p.y, p.z); c.up.set(0, 1, 0); c.lookAt(p.x + d.x, 2 * L - p.y - d.y, p.z + d.z); c.projectionMatrix.copy(camera.projectionMatrix); c.updateMatrixWorld(); c.matrixWorldInverse.copy(c.matrixWorld).invert();
    const plane = new T.Plane(new T.Vector3(0, 1, 0), -L + 0.02).applyMatrix4(c.matrixWorldInverse), v = new T.Vector4(plane.normal.x, plane.normal.y, plane.normal.z, plane.constant), e = c.projectionMatrix.elements;
    const s = new T.Vector4((Math.sign(v.x) + e[8]) / e[0], (Math.sign(v.y) + e[9]) / e[5], -1, (1 + e[10]) / e[14]); v.multiplyScalar(2 / v.dot(s)); e[2] = v.x; e[6] = v.y; e[10] = v.z + 1; e[14] = v.w; c.projectionMatrixInverse.copy(c.projectionMatrix).invert();
    this.mirrorMatrix.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(camera.projectionMatrix).multiply(c.matrixWorldInverse);
    const old = r.getRenderTarget(), auto = r.shadowMap.autoUpdate, off = [...hidden, ...this.extra, this.mesh, this.spray], need = r.shadowMap.needsUpdate, vis = off.map(h => h.visible); off.forEach(h => { h.visible = false; }); r.shadowMap.autoUpdate = r.shadowMap.needsUpdate = false; c.layers.mask = LENS.mirror;
    r.setRenderTarget(this.mirror); r.clear(); r.render(this.scene, c); r.setRenderTarget(old); r.shadowMap.autoUpdate = auto; r.shadowMap.needsUpdate = need; off.forEach((h, i) => { h.visible = vis[i]; });
  }
  // Annonce à toutes les matières où se trouve l'eau : murs et plafonds proches en reçoivent le reflet mouvant. Une eau à la fois, la dernière mise à jour.
  shine() { const b = this.u.uBox.value, k = G.uCausK.value; if (this.name === 'ice') return; G.uCausAt.value.set(b.x + 0.5 / b.z, b.y + 0.5 / b.w, 0.5 / b.z, 0.5 / b.w); k.set(this.level, this.u.uCaus.value, k.z); this.shining = true; }
  dispose() {
    if (this.shining) G.uCausK.value.y = 0;
    for (const o of [this.mirror, this.chop, this.shoreTex, this.lace, this.copy, this.copy?.depthTexture, ...(this.live ?? []), this.chopPass, this.livePass, this.mesh.geometry, this.material, this.spray.geometry, this.spray.material]) o?.dispose(); this.root.remove(this.mesh, this.spray);
  }
}
