// Tout ce qui tombe ou vole : pluie en trois couches (gouttes proches, voiles à mi-distance, rideaux lointains dans sky/heavens.js), éclaboussures, gouttes au bord des toits, grêle,
// neige, cendre, braises, sable, poussière et nappes de brume. Une seule boîte de particules suit la caméra, calculée sur la carte graphique.
// atmosphere.js donne les quantités et le vent ; rien n'est décidé ici.
import * as T from 'three';
import { G, FOG } from './env.js';
import { PUSH, PUSH_GLSL } from './soil.js';

const SHELTER = 'uniform vec4 uRoof[3];uniform vec3 uRoofY;float shelter(vec3 w){float s=0.;for(int i=0;i<3;i++){vec4 r=uRoof[i];s=max(s,step(r.x,w.x)*step(w.x,r.z)*step(r.y,w.z)*step(w.z,r.w)*step(w.y,uRoofY[i]));}return s;}';
// Position dans la boîte qui suit la caméra, sans saut : uMove est la distance déjà parcourue par le vent et la chute.
const WRAP = 'uniform vec3 uMove,uBox,uAhead;vec3 wrap(vec3 seed,float k){vec3 b=seed*uBox+uMove*k,o=cameraPosition+uAhead-uBox*.5;return o+mod(b-o,uBox);}';

export class Precipitation {
  constructor(scene, quality) {
    this.scene = scene; this.meshes = []; this.move = { rain: new T.Vector3(), flake: new T.Vector3(), sand: new T.Vector3(), mote: new T.Vector3() };
    this.light = { value: new T.Color(0.5, 0.5, 0.6) }; this.ahead = { value: new T.Vector3() }; this.dust = { value: 0 }; this.blow = { value: 0 }; this.bare = { value: 0 }; this.ground = { value: 0 }; this.hail = { value: 0 }; this.mist = { value: 0 }; this.drip = { value: 0 }; this.edge = { value: Array.from({ length: 8 }, () => new T.Vector4()) }; this.edgeY = { value: new Float32Array(8) }; this.edgeN = { value: 0 };
    const make = (name, count, box, uniforms, vs, fs, additive, order) => {
      const g = new T.InstancedBufferGeometry().copy(new T.PlaneGeometry(1, 1)), seed = new Float32Array(count * 4); for (let i = 0; i < seed.length; i++) seed[i] = Math.random();
      g.setAttribute('aSeed', new T.InstancedBufferAttribute(seed, 4)); g.instanceCount = count;
      const m = new T.Mesh(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: additive ? T.AdditiveBlending : T.NormalBlending, uniforms: { ...G, ...PUSH, uMove: { value: this.move[name] ?? this.move.flake }, uBox: { value: new T.Vector3(...box) }, uAhead: this.ahead, uLit: this.light, ...uniforms }, vertexShader: `attribute vec4 aSeed;uniform float uTime;uniform vec3 uWind;varying vec2 q;varying float a;varying vec3 w;varying float k;${SHELTER}${WRAP}${PUSH_GLSL}${vs}`, fragmentShader: `varying vec2 q;varying float a,k;varying vec3 w;uniform vec3 uLit;uniform float uTime;${FOG}${fs}` }));
      m.frustumCulled = false; m.renderOrder = order; m.visible = false; scene.add(m); this.meshes.push(m); return m;
    };
    const n = (a, b, c) => [a, b, c][quality];
    // Chaque filet couvre au moins un point et demi de l'écran : plus fin, il disparaît entre deux points. Le plan suit +dir : retourné, il montrait son dos à la caméra et la pluie ne se dessinait jamais.
    this.rain = make('rain', n(1300, 3200, 6000), [26, 15, 26], {}, /* glsl */`uniform float uRain;
      void main(){vec3 p=wrap(aSeed.xyz,1.+aSeed.w*.4);vec3 dir=normalize(vec3(uWind.x*.12,-1.,uWind.y*.12)),r=normalize(cross(dir,cameraPosition-p));float l=length(cameraPosition-p);
      q=position.xy;w=p;k=aSeed.w;a=step(aSeed.w,sqrt(uRain)*1.02)*(1.-shelter(p))*step(.03,p.y)*smoothstep(1.,2.6,l)*mix(1.5,1.,smoothstep(.2,1.,uRain));float wide=.017*(1.+l*.06),px=l/(projectionMatrix[1][1]*420.);a*=min(1.,wide/px+.25);shove(p,a);p+=r*position.x*max(wide,px)+dir*position.y*(.45+.5*uRain);
      gl_Position=a>0.?projectionMatrix*viewMatrix*vec4(p,1.):vec4(0.,0.,9.,1.);}`, 'void main(){float f=smoothstep(.5,.1,abs(q.x))*smoothstep(.5,.0,abs(q.y));gl_FragColor=vec4(uLit*f*a*(.95+k*.5)*(1.+uFlashLight*4.),1.);}', true, 7);
    // Une part des gouttes frappe les toits et le bord des auvents : la couronne naît à leur hauteur, et retombe côté vide.
    this.splash = make('rain', n(320, 900, 1900), [26, 1, 26], { uGround: this.ground, uEdge: { value: this.edge.value }, uEdgeY: { value: this.edgeY.value }, uEdgeN: this.edgeN }, /* glsl */`uniform float uRain,uGround,uEdgeY[8],uEdgeN;uniform vec4 uEdge[8];
      void main(){float t=fract(uTime*2.6+aSeed.w*7.),cell=floor(uTime*2.6+aSeed.w*7.);vec3 s=vec3(fract(aSeed.x+cell*.618),0.,fract(aSeed.z+cell*.414));vec3 o=cameraPosition+uAhead*.7-uBox*.5,p=o+mod(s*uBox-o,uBox);p.y=uGround+.01;float pick=fract(aSeed.w*91.7),high=0.;
      if(uEdgeN>.5&&pick<.24){int i=int(min(uEdgeN-1.,floor(fract(aSeed.x*17.3+cell*.618)*uEdgeN)));vec4 e=uEdge[i];float h=fract(aSeed.z*7.+cell*.414);p=vec3(mix(e.x,e.z,h),uEdgeY[i]+.02,mix(e.y,e.w,h));high=1.;}
      else for(int i=0;i<3;i++){vec4 r=uRoof[i];if(p.x>r.x&&p.x<r.z&&p.z>r.y&&p.z<r.w&&uRoofY[i]<40.){p.y=uRoofY[i]+.02;high=1.;}}
      q=position.xy*2.;k=t;w=p;a=step(aSeed.y,uRain)*(high>.5?1.4:1.-shelter(p+vec3(0.,.1,0.)))*(1.-t);float l=length(cameraPosition-p);a*=smoothstep(26.,9.,l);shove(p,a);
      vec3 r=normalize(cross(vec3(0.,1.,0.),cameraPosition-p));p+=r*position.x*(.05+.16*t)*(1.+high*.5)+vec3(uWind.x*.06*t,(position.y+.5)*(.05+.13*t)*(1.+high*.7),uWind.y*.06*t);gl_Position=a>0.?projectionMatrix*viewMatrix*vec4(p,1.):vec4(0.,0.,9.,1.);}`,
      'void main(){float crown=abs(q.x)-(.25+.5*(q.y*.5+.5));float f=smoothstep(.22,.0,abs(crown))*smoothstep(1.,-.6,q.y)*.8+smoothstep(.16,.0,length(q-vec2(0.,-1.+k*2.4*(1.-k*.6))));gl_FragColor=vec4(uLit*f*a*.9,1.);}', true, 6);
    this.flakes = make('flake', n(1500, 3600, 7000), [22, 11, 22], { uBlow: this.blow, uBare: this.bare }, /* glsl */`uniform float uSnowFall,uAshFall,uBlow,uBare;varying float q0;
      void main(){float ash=step(uSnowFall,uAshFall),amt=max(uSnowFall,uAshFall);vec3 p=wrap(aSeed.xyz,.75+aSeed.w*.6);float ph=aSeed.w*40.+uTime*(1.2+aSeed.x);p.x+=sin(ph)*.28*(1.-uBlow*.7);p.z+=cos(ph*.8)*.28*(1.-uBlow*.7);
      q=position.xy*2.;k=ash;w=p;q0=aSeed.w*53.+aSeed.x*17.;float l=length(cameraPosition-p);a=step(aSeed.w,amt)*(1.-shelter(p)*(1.-uBare))*step(.02,p.y)*smoothstep(.5,1.8,l)*smoothstep(14.,9.,l);shove(p,a);
      vec3 v=vec3(uWind.x*3.2,-1.4,uWind.y*3.2);vec3 dir=normalize(v),r=normalize(cross(dir,cameraPosition-p)),u=dir;float size=mix(.02+.028*aSeed.y,.03+.04*aSeed.y*aSeed.y,ash)*(1.+l*.035)*(1.+uBare*.9),st=1.+uBlow*7.;
      float tw=ash*(aSeed.z*6.+uTime*(1.+aSeed.x*2.));vec2 c=vec2(position.x*cos(tw)-position.y*sin(tw)*.6,position.x*sin(tw)+position.y*cos(tw)*.6);p+=(r*c.x/(.55+.45*st)+u*c.y*st)*size*2.;
      gl_Position=a>0.?projectionMatrix*viewMatrix*vec4(p,1.):vec4(0.,0.,9.,1.);}`,
      // Neige : grain doux. Cendre : écaille mince et sombre, au contour ébréché, dont un seul bord rougeoie encore.
      `uniform float uBare;varying float q0;void main(){float r=length(q),f;vec3 c;if(k>.5){float t=atan(q.y,q.x),e=.66+.16*sin(t*2.+q0)+.09*sin(t*5.+q0*3.7),s=max(fwidth(r)*1.4,.10);f=smoothstep(e+s,e-s,r);c=uLit*mix(vec3(.52,.50,.50),vec3(.86,.82,.80),smoothstep(-.7,.7,q.x*.6+q.y*.8))*(1.+uBare*.9)+.012+uBare*.14;c+=vec3(1.5,.34,.05)*step(.86,fract(q0*7.31))*smoothstep(e-.45,e,r)*smoothstep(-.1,.7,q.x);}else{f=smoothstep(1.,.15,r);c=uLit*vec3(1.7,1.8,1.95)+.12;}gl_FragColor=vec4(airFog(c,w,cameraPosition),f*a*(k>.5?.8:.9));}`, false, 7);
    this.sand = make('sand', n(700, 1700, 3400), [30, 9, 30], {}, /* glsl */`uniform float uSandFall;
      void main(){vec3 p=wrap(aSeed.xyz,.8+aSeed.w*.5);p.y=cameraPosition.y-3.+aSeed.y*8.+sin(uTime*2.+aSeed.w*50.)*.3;vec3 dir=normalize(vec3(uWind.x,.03*sin(aSeed.w*90.),uWind.y)+1e-4),r=normalize(cross(dir,cameraPosition-p));float l=length(cameraPosition-p);
      q=position.xy*2.;k=aSeed.x;w=p;a=step(aSeed.w,uSandFall)*(1.-shelter(p))*step(.02,p.y)*smoothstep(.7,2.4,l);shove(p,a);p+=r*position.x*.014*(1.+l*.05)+dir*position.y*(.35+.6*aSeed.z);gl_Position=a>0.?projectionMatrix*viewMatrix*vec4(p,1.):vec4(0.,0.,9.,1.);}`,
      'void main(){float f=smoothstep(1.,.0,abs(q.x))*smoothstep(1.,.0,abs(q.y));gl_FragColor=vec4(airFog(uFrontTint*(1.2+k),w,cameraPosition),f*a*.6);}', false, 7);
    // Nappes emportées par le vent : le blanc latéral du blizzard, les voiles du sable.
    this.sheets = make('sand', n(12, 20, 30), [46, 6, 40], {}, /* glsl */`uniform float uSandFall,uSnowFall;
      void main(){vec3 p=wrap(aSeed.xyz,.35+aSeed.w*.35);p.y=.4+aSeed.y*4.5;q=position.xy*2.;k=aSeed.w;w=p;float l=length(cameraPosition-p);float gust=smoothstep(1.4,3.2,length(uWind.xy));a=max(uSandFall,uSnowFall*gust)*(1.-shelter(p))*smoothstep(3.,8.,l);
      vec3 r=normalize(cross(vec3(0.,1.,0.),cameraPosition-p));p+=r*position.x*(11.+6.*aSeed.x)+vec3(0.,position.y*(3.2+2.*aSeed.z),0.);gl_Position=a>.005?projectionMatrix*viewMatrix*vec4(p,1.):vec4(0.,0.,9.,1.);}`,
      'uniform float uSandFall;void main(){vec2 s=vec2(q.x*2.4+k*30.,q.y*2.6+k*17.);float n=fogN(s)*.6+fogN(s*2.3+uTime*.6)*.4;float f=smoothstep(1.,.1,length(q*vec2(.95,1.)))*smoothstep(.3,.75,n);vec3 c=mix(uLit*1.05,uFrontTint*1.5,step(.02,uSandFall));gl_FragColor=vec4(airFog(c,w,cameraPosition),f*a*.34);}', false, 6);
    // Poussière dans les rayons par temps clair, braises sous la cendre.
    this.motes = make('mote', n(220, 520, 900), [20, 9, 20], { uDust: this.dust }, /* glsl */`uniform float uDust,uEmber;
      void main(){float em=step(aSeed.w,uEmber*.6);vec3 p=wrap(aSeed.xyz,.5+aSeed.w);float ph=uTime*(.5+aSeed.x)+aSeed.w*50.;p+=vec3(sin(ph),sin(ph*1.7)*.6,cos(ph*.8))*(.22+.5*em);q=position.xy*2.;k=em;w=p;float l=length(cameraPosition-p);
      a=max(em*(.5+.5*sin(uTime*9.+aSeed.z*60.)),uDust*(.25+.75*pow(max(dot(normalize(p-cameraPosition),normalize(uAhead+vec3(0.,.001,0.))),0.),3.)))*smoothstep(.5,1.6,l)*smoothstep(12.,7.,l);
      vec3 r=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]),u=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]);p+=(r*position.x+u*position.y)*mix(.022,.05,em)*(1.+aSeed.y);gl_Position=a>.004?projectionMatrix*viewMatrix*vec4(p,1.):vec4(0.,0.,9.,1.);}`,
      'void main(){float f=smoothstep(1.,.0,length(q));gl_FragColor=vec4((k>.5?vec3(5.,1.35,.22):uLit*.7)*f*f*a,1.);}', true, 7);
    // Voiles de pluie à mi-distance : de grands pans rayés, de 14 à 60 m, qui passent devant les façades et se tordent dans les rafales.
    this.veil = make('rain', n(8, 16, 26), [110, 1, 110], {}, /* glsl */`uniform float uRain;
      void main(){float r=13.+46.*pow((aSeed.w+.02),.8),an=aSeed.x*6.2831853+floor(aSeed.y*3.);vec3 c=vec3(cameraPosition.x+sin(an)*r,0.,cameraPosition.z+cos(an)*r);q=vec2(position.x,position.y+.5);k=aSeed.w;w=c;float gust=.45+.55*sin(uTime*(.35+aSeed.z*.4)+aSeed.x*40.);
      a=smoothstep(.25,1.,uRain)*(.35+.65*gust*uWind.z+.3)*(1.-shelter(c+vec3(0.,2.,0.)));vec3 f=normalize(cross(vec3(0.,1.,0.),cameraPosition-c));vec3 p=c+f*position.x*(12.+r*.55)+vec3(uWind.x*.12,0.,uWind.y*.12)*-(position.y)*16.+vec3(0.,(position.y+.5)*(12.+r*.2),0.);w=p;gl_Position=a>.01?projectionMatrix*viewMatrix*vec4(p,1.):vec4(0.,0.,9.,1.);}`,
      `void main(){vec2 s=vec2(q.x*(70.+k*60.),q.y*(7.+k*4.)+uTime*(9.-k*3.));float n=fogN(s)*.5+fogN(vec2(s.x*2.3+9.,s.y*1.6+uTime*2.))*.5,g=fogN(vec2(q.x*5.+k*31.,q.y*1.5+uTime*.4));float f=smoothstep(.50,.95,n)*(.25+g)*smoothstep(.5,.12,abs(q.x))*smoothstep(0.,.10,q.y)*smoothstep(1.,.45,q.y)+.10*smoothstep(.5,.1,abs(q.x))*smoothstep(.0,.2,q.y)*smoothstep(1.,.3,q.y);gl_FragColor=vec4(uLit*f*a*.15*(1.+uFlashLight*3.),1.);}`, true, 6);
    // Gouttes qui se détachent des auvents et des toits, pendant et après la pluie : elles grossissent, tombent, éclatent.
    this.drops = make('mote', n(50, 130, 260), [1, 1, 1], { uDrip: this.drip, uEdge: { value: this.edge.value }, uEdgeY: { value: this.edgeY.value }, uEdgeN: this.edgeN, uGround: this.ground }, /* glsl */`uniform vec4 uEdge[8];uniform float uEdgeY[8],uEdgeN,uDrip,uGround;
      void main(){float per=1.1+aSeed.y*1.6,t=uTime/per+aSeed.z,cell=floor(t),u=fract(t)*per,rnd=fract(aSeed.x*17.3+cell*.618),h=fract(aSeed.w*7.+cell*.414);int i=int(min(uEdgeN-1.,floor(rnd*uEdgeN)));vec4 e=uEdge[i];float top=uEdgeY[i]-uGround,fall=sqrt(max(top,0.)/4.9),hang=.35,y=u<hang?0.:4.9*(u-hang)*(u-hang);
      // Les points de goutte sont fixes : un bord mouillé goutte toujours aux mêmes endroits.
      float at=(floor(h*23.)+.5)/23.;vec3 p=vec3(mix(e.x,e.z,at),uGround+top-y,mix(e.y,e.w,at));p.xz+=uWind.xy*.02*y;q=position.xy*2.;w=p;float land=step(top,y);k=land;float after=(u-hang-fall)*5.;a=step(.5,uEdgeN)*step(aSeed.y*.9,uDrip)*step(after,1.);float l=length(cameraPosition-p);a*=smoothstep(34.,12.,l)*smoothstep(.6,1.2,l);
      vec3 r=normalize(cross(vec3(0.,1.,0.),cameraPosition-p));float speed=min(1.,y*.5);if(land>.5){p.y=uGround+.01;p+=r*position.x*(.05+.22*after)+vec3(0.,(position.y+.5)*(.05+.10*after),0.);a*=1.-after;}else p+=r*position.x*(.012+.010*min(u/hang,1.))+vec3(0.,position.y*(.022+.26*speed),0.);gl_Position=a>.003?projectionMatrix*viewMatrix*vec4(p,1.):vec4(0.,0.,9.,1.);}`,
      'void main(){float f=k>.5?smoothstep(.3,.0,abs(abs(q.x)-(.35+.4*(q.y*.5+.5))))*smoothstep(1.,-.8,q.y):smoothstep(1.,.1,length(q));gl_FragColor=vec4(uLit*f*a*1.7*(1.+uFlashLight*3.),1.);}', true, 6);
    // Grêle fine des rafales d'orage : elle tombe droit, rebondit une fois et roule.
    this.pellets = make('rain', n(120, 320, 640), [18, 1, 18], { uHail: this.hail, uGround: this.ground }, /* glsl */`uniform float uHail,uGround;
      void main(){float per=.75+aSeed.w*.35,t=uTime/per+aSeed.y*9.,cell=floor(t),u=fract(t);vec3 o=cameraPosition+uAhead*.6-uBox*.5,s=vec3(fract(aSeed.x+cell*.618),0.,fract(aSeed.z+cell*.755)),p=o+mod(s*uBox-o,uBox);float v=u<.38?(1.-u/.38)*7.:0.;float b=(u-.38)/.62;if(b>0.)v=max(0.,1.5*b*(1.-b*1.55)*(.35+aSeed.w*.5));
      p.y=uGround+.012+v;float sp=max(b,0.);p.xz+=(vec2(aSeed.x,aSeed.z)-.5)*sp*.7+uWind.xy*(u<.38?-(1.-u/.38)*.8:sp*.12);q=position.xy*2.;w=p;k=step(u,.38);float l=length(cameraPosition-p);a=step(aSeed.w,uHail)*(1.-shelter(p+vec3(0.,.1,0.)))*smoothstep(1.,.8,u)*smoothstep(16.,7.,l)*smoothstep(.7,1.5,l);
      vec3 r=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]);p+=r*position.x*.017+vec3(0.,position.y*(k>.5?.16:.017),0.);gl_Position=a>.003?projectionMatrix*viewMatrix*vec4(p,1.):vec4(0.,0.,9.,1.);}`,
      'void main(){float f=k>.5?smoothstep(1.,.2,abs(q.x))*smoothstep(1.,.0,abs(q.y))*.5:smoothstep(1.,.55,length(q));vec3 c=uLit*(1.5+.9*smoothstep(-.6,.8,q.y))+.05;gl_FragColor=vec4(airFog(c,w,cameraPosition),f*a*.85);}', false, 7);
    // Nappes de brume au ras du sol : longues, basses, poussées par le vent. Le pied et le sommet sont fondus : aucune coupe visible avec le sol.
    this.banks = make('sand', n(10, 20, 34), [90, 1, 76], { uMist: this.mist, uGround: this.ground }, /* glsl */`uniform float uMist,uGround;
      void main(){vec3 p=wrap(aSeed.xyz,.055+aSeed.w*.05);q=position.xy*2.;k=aSeed.w;p.y=uGround;w=p;float l=length(cameraPosition-p);a=uMist*(1.-shelter(p+vec3(0.,1.,0.)))*smoothstep(4.,13.,l)*smoothstep(44.,28.,l);vec3 r=normalize(cross(vec3(0.,1.,0.),cameraPosition-p));p+=r*position.x*(15.+13.*aSeed.x)+vec3(0.,(position.y+.46)*(1.5+2.3*aSeed.z),0.);w=p;gl_Position=a>.004?projectionMatrix*viewMatrix*vec4(p,1.):vec4(0.,0.,9.,1.);}`,
      `void main(){vec2 s=vec2(q.x*2.6+k*41.-uTime*.05,q.y*1.3+k*23.+uTime*.03);float n=fogN(s)*.5+fogN(s*2.4+fogN(s)*1.5)*.32+fogN(s*5.3-uTime*.08)*.18;float f=smoothstep(1.,.15,abs(q.x))*smoothstep(-1.,-.35,q.y)*smoothstep(1.,-.35,q.y)*smoothstep(.30,.72,n);vec3 v=normalize(w-cameraPosition),c=mix(uFogTint,airColor(v),uAirMix*.7)*1.35+uFogSun*pow(max(dot(v,uSunDir),0.),4.)*.8+uFlashLight*.25;gl_FragColor=vec4(airFog(c,w,cameraPosition),f*a*.34);}`, false, 5);
  }
  // Bords qui gouttent : [x0, z0, x1, z1, hauteur], huit au plus.
  edges(list) { if (this.list === list) return; this.list = list; const m = Math.min(8, list.length); this.edgeN.value = m; for (let i = 0; i < m; i++) { const e = list[i]; this.edge.value[i].set(e[0], e[1], e[2], e[3]); this.edgeY.value[i] = e[4]; } }
  // dt : secondes ; dir : regard de la caméra (les particules se concentrent devant elle).
  update(dt, dir) {
    const w = G.uWind.value, v = this.move, wrap = o => { for (const k of ['x', 'y', 'z']) if (Math.abs(o[k]) > 5e4) o[k] = 0; };
    this.ahead.value.copy(dir).multiplyScalar(11); this.ahead.value.y = 3;
    v.rain.x += w.x * 2.4 * dt; v.rain.z += w.y * 2.4 * dt; v.rain.y -= 19 * dt; v.flake.x += w.x * 3.4 * dt; v.flake.z += w.y * 3.4 * dt; v.flake.y -= (1.15 + this.blow.value * 1.6) * dt;
    v.sand.x += w.x * 6.5 * dt; v.sand.z += w.y * 6.5 * dt; v.mote.x += w.x * 0.8 * dt; v.mote.z += w.y * 0.8 * dt; v.mote.y += (G.uEmber.value > 0.05 ? 0.7 : 0.05) * dt; Object.values(v).forEach(wrap);
    this.rain.visible = this.splash.visible = G.uRain.value > 0.01; this.flakes.visible = Math.max(G.uSnowFall.value, G.uAshFall.value) > 0.01; this.sand.visible = G.uSandFall.value > 0.01;
    this.veil.visible = G.uRain.value > 0.3; this.drops.visible = this.drip.value > 0.05 && this.edgeN.value > 0; this.pellets.visible = this.hail.value > 0.03; this.banks.visible = this.mist.value > 0.02;
    this.sheets.visible = this.sand.visible || (G.uSnowFall.value > 0.05 && w.length() > 1.4); this.motes.visible = this.dust.value > 0.02 || G.uEmber.value > 0.01;
  }
  dispose() { for (const m of this.meshes) { this.scene.remove(m); m.geometry.dispose(); m.material.dispose(); } }
}
