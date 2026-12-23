// Ciel : atmosphère, trois couches de nuages, étoiles, lune, aurore, éclairs et lueur Genesis.
// Les nuages sont tracés dans une texture panoramique, relue par le dôme, l'éclairage et les reflets : coût amorti. Étoiles, lune et éclairs sont dessinés
// par le dôme lui-même, au pixel près, derrière les nuages (l'alpha du panorama garde leur transparence).
import * as T from 'three';
import { NOISE } from './glsl.js';

const DIR = 'float az=(vUv.x-.5)*6.2831853,el=vUv.y*vUv.y*1.5707963;vec3 d=vec3(sin(az)*cos(el),sin(el),-cos(az)*cos(el));';
const pano = /* glsl */`
precision highp float; varying vec2 vUv;
uniform float uTime,uCover,uDense,uFlash,uHole,uGenesis,uGenesisSize,uNight,uLow,uVeil,uAurora,uCity,uRoom; uniform vec3 uSun,uSunColor,uZenith,uHorizon,uFlashDir,uHoleDir,uGenesisDir,uRoomUp,uRoomSide,uRoomDown,uCityColor; uniform vec2 uDrift; uniform int uSteps;
${NOISE}
float density(vec3 p,float h){
  vec3 q=p*.00042+vec3(uDrift.x,0.,uDrift.y);
  float base=fbm3(q*1.7);
  float shape=smoothstep(1.-uCover,1.-uCover+.34,base+.17)*smoothstep(0.,.18,h)*smoothstep(1.,.45,h);
  if(shape<.01)return 0.;
  float detail=fbm3(q*8.+vec3(0.,uTime*.02,0.));
  return max(0.,shape-detail*.42*(1.-shape*.6))*uDense;
}
// Rideaux de l'aurore : bandes étroites qui ondulent, vertes en bas, roses en haut.
vec3 aurora(vec3 d){
  vec3 s=vec3(0.);if(d.y<.04)return s;
  for(int i=0;i<14;i++){float k=float(i)/13.,t=(5.+k*4.5)/(d.y+.12);vec2 p=d.xz*t*.16+vec2(uTime*.006,0.);
    float w=n2(p*1.3+vec2(0.,uTime*.02))*2.2,r=abs(fract(p.x*.55+w*.5+p.y*.12)-.5);float band=smoothstep(.16,.0,r)*(.35+.65*n2(vec2(p.x*9.+w*3.,uTime*.15)));
    s+=mix(vec3(.12,1.,.5),vec3(.95,.22,.5),k*k)*band*(1.-k*.75);}
  return s/14.*smoothstep(.04,.3,d.y);
}
void main(){
  ${DIR}
  float up=max(d.y,0.),sd=max(dot(d,uSun),0.);
  // Pièce fermée : un simple dégradé éclaire la scène.
  vec3 room=mix(uRoomSide,uRoomUp,smoothstep(.1,.8,up));if(uRoom>.999){gl_FragColor=vec4(room,0.);return;}
  vec3 sky=mix(uHorizon,uZenith,pow(up,.42));
  sky+=uSunColor*(pow(sd,6.)*.28+pow(sd,48.)*.7)*(1.-up*.5)*(1.-uNight*.55);
  sky+=uCityColor*uCity*exp(-up*7.)*(.6+.4*n2(vec2(az*3.,1.)));
  sky+=aurora(d)*uAurora*2.6;
  float trans=1.;vec3 glow=vec3(0.);
  float gen=uGenesis*exp(-pow(length(d.xz-uGenesisDir.xz*.8)/max(uGenesisSize,.05),2.)*2.);
  if(d.y>.012){
    // 1. Voile haut : cirrus étirés par le vent.
    vec2 c=d.xz/(d.y+.16);float cir=fbm2(vec2(c.x*.8+c.y*.5,c.y*3.2-c.x*1.4)+uDrift*3.+fbm2(c*1.3)*.7);
    float veil=smoothstep(.42,.85,cir)*uVeil*smoothstep(.02,.25,d.y);
    // 2. Nuages moyens, en volume, entre 900 et 2300 m.
    float t0=900./d.y,t1=min(2300./d.y,t0+14000.),dt=(t1-t0)/float(uSteps),t=t0+dt*h21(gl_FragCoord.xy);
    float phase=mix(.55,2.4,pow(sd,8.));
    for(int i=0;i<64;i++){
      if(i>=uSteps||trans<.03)break;
      vec3 p=d*t;float h=(p.y-900.)/1400.;
      float r=distance(p.xz,uHoleDir.xz*1500.);
      float cut=mix(1.,smoothstep(uHole*1500.,uHole*1500.+500.,r),step(.001,uHole));
      float rim=uHole>.001?exp(-pow((r-uHole*1500.-300.)/260.,2.)):0.;
      float dn=density(p,h)*cut;
      if(dn>.004){
        float sh=0.;for(int j=1;j<=3;j++){vec3 l=p+uSun*float(j)*170.;sh+=density(l,(l.y-900.)/1400.);}
        float beer=exp(-sh*1.5)*(1.-exp(-dn*6.))*1.5;
        vec3 li=uSunColor*beer*phase+mix(uHorizon,uZenith,h)*(.55+.5*h);
        li+=uCityColor*uCity*(1.-h)*.55;
        li+=uFlash*vec3(.75,.85,1.35)*3.5*exp(-distance(p.xz,uFlashDir.xz*3500.)/900.);
        li+=vec3(.42,.16,.95)*gen*(1.-h)*2.6;
        li+=vec3(1.,.72,.92)*rim*3.;
        float a=1.-exp(-dn*dt*.0052);
        glow+=trans*a*li;trans*=1.-a;
      }
      t+=dt;
    }
    vec3 vc=mix(uHorizon,uZenith,.35)*.9+uSunColor*(.18+.5*pow(sd,4.));
    sky=mix(sky,vc,veil*.55);trans*=1.-veil*.6;
    sky=sky*(trans/max(1.-veil*.6,.05))+glow;
    // 3. Plafond bas : lambeaux sombres et rapides, éclairés d'en dessous par la ville.
    if(uLow>.01){vec2 q=d.xz/(d.y+.09);float n=fbm2(q*1.5+uDrift*26.);float hl=length(d.xz*380./max(d.y,.05)-uHoleDir.xz*600.);float open=mix(1.,smoothstep(uHole*420.,uHole*420.+260.,hl),step(.001,uHole));
      float low=smoothstep(.72-uLow*.5,.95-uLow*.35,n+.12)*open;vec3 lc=mix(uHorizon,uZenith,.5)*(.42+.35*n)+uCityColor*uCity*.35+uFlash*vec3(.5,.6,.95)*1.5*exp(-distance(d.xz,uFlashDir.xz)*2.2)+vec3(.42,.16,.95)*gen*.9+uSunColor*pow(sd,5.)*.12;
      sky=mix(sky,lc,low*.88);trans*=1.-low*.96;}
  }
  float fade=smoothstep(.012,.10,d.y);
  vec3 col=mix(uHorizon*1.05+uSunColor*pow(sd,5.)*.22+uCityColor*uCity*.8+vec3(.42,.16,.95)*gen*.25,sky,smoothstep(-.02,.10,d.y));
  gl_FragColor=vec4(mix(col,room,uRoom),trans*fade*(1.-uRoom));
}`;

export const SKIES = {
  // Heure : du crépuscule (jour 1) à l'aube (jour 10). moon : l'astre qui éclaire est la lune.
  dusk: { sun: [0.32, 0.13, -1], sunColor: [2.6, 1.02, 0.66], zenith: [0.075, 0.075, 0.2], horizon: [0.62, 0.23, 0.33], night: 0.25 },
  blue: { sun: [-0.4, 0.3, -1], sunColor: [0.72, 0.82, 1.35], zenith: [0.02, 0.032, 0.09], horizon: [0.12, 0.13, 0.27], night: 0.8 },
  deep: { sun: [-0.22, 0.42, -1], sunColor: [0.62, 0.78, 1.3], zenith: [0.01, 0.018, 0.055], horizon: [0.065, 0.085, 0.18], night: 1 },
  dawn: { sun: [0.1, 0.11, -1], sunColor: [2.5, 1.25, 0.95], zenith: [0.1, 0.13, 0.28], horizon: [0.62, 0.34, 0.38], night: 0.1 },
  // Palettes des autres cartes.
  noon: { sun: [0.35, 0.75, -1], sunColor: [3, 2.7, 2.3], zenith: [0.1, 0.2, 0.5], horizon: [0.62, 0.68, 0.78], night: 0 },
  grey: { sun: [-0.25, 0.2, -1], sunColor: [1.35, 1.3, 1.3], zenith: [0.13, 0.16, 0.22], horizon: [0.42, 0.44, 0.5], night: 0.05 },
  storm: { sun: [-0.3, 0.4, -1], sunColor: [0.5, 0.62, 0.95], zenith: [0.016, 0.022, 0.045], horizon: [0.07, 0.085, 0.13], night: 0.7 },
  moon: { sun: [0.05, 0.34, -1], sunColor: [0.85, 0.98, 1.5], zenith: [0.012, 0.02, 0.06], horizon: [0.08, 0.1, 0.2], night: 1 },
  polar: { sun: [-0.35, 0.16, -1], sunColor: [0.7, 0.95, 1.25], zenith: [0.012, 0.03, 0.07], horizon: [0.1, 0.17, 0.26], night: 1 },
  desert: { sun: [0.25, 0.55, -1], sunColor: [3.3, 2.6, 1.7], zenith: [0.16, 0.24, 0.42], horizon: [0.85, 0.62, 0.38], night: 0 },
  ember: { sun: [0.3, 0.16, -1], sunColor: [2.6, 0.95, 0.3], zenith: [0.07, 0.045, 0.045], horizon: [0.62, 0.22, 0.07], night: 0.3 }
};
export const HOURS = [[1, 'dusk'], [3.5, 'blue'], [6, 'deep'], [8.5, 'blue'], [10, 'dawn']];
// day peut être fractionnaire : l'astre avance pendant la journée. hours : [[jour, nom de palette ou palette], ...].
export function skyFor(day, hours = HOURS) {
  const stops = hours.length > 1 ? hours : [hours[0], [hours[0][0] + 1, hours[0][1]]], pal = p => (typeof p === 'string' ? SKIES[p] : p);
  let i = 0; while (i < stops.length - 2 && day > stops[i + 1][0]) i++;
  const [d0, na] = stops[i], [d1, nb] = stops[i + 1], a = pal(na), b = pal(nb), t = Math.min(1, Math.max(0, (day - d0) / (d1 - d0)));
  const mix = k => [0, 1, 2].map(j => a[k][j] + (b[k][j] - a[k][j]) * t);
  return { sun: mix('sun'), sunColor: mix('sunColor'), zenith: mix('zenith'), horizon: mix('horizon'), night: a.night + (b.night - a.night) * t };
}

const DOME_HEAD = /* glsl */`uniform sampler2D map;uniform float uTime,uNight,uMilky,uFlash,uPhase,uMoonOn,uCurtain,uWall,uWallTop;uniform vec3 uMoonDir,uMoonColor,uFlashDir,uWallColor,uHorizon,uSunColor,uSun;uniform vec2 uWallDir;uniform vec4 uHaze;varying vec3 vD;${NOISE}
vec4 skyAt(vec3 d){float u=atan(d.x,-d.z)/6.2831853+.5,e=asin(clamp(d.y,0.,1.))/1.5707963;return textureGrad(map,vec2(u,sqrt(e)),vec2(0.),vec2(0.));}
vec3 stars(vec3 d){
  // Deux échelles d'étoiles posées sur un cube, plus la Voie lactée quand la ville s'éteint.
  vec3 s=vec3(0.),a=abs(d);vec2 q=a.y>a.x&&a.y>a.z?d.xz/a.y:a.x>a.z?d.zy/a.x+7.:d.xy/a.z+13.;
  for(int i=0;i<2;i++){float k=i==0?46.:120.;vec2 c=floor(q*k),f=fract(q*k)-.5;float h=h21(c+float(i)*31.);if(h>(i==0?.965:.93)){vec2 o=(vec2(h21(c+3.),h21(c+9.))-.5)*.6;float b=h21(c+5.);
    s+=mix(vec3(.75,.85,1.15),vec3(1.15,.92,.75),h21(c+12.))*smoothstep(.13,.0,length(f-o))*(.25+b*b*1.6)*(.75+.25*sin(uTime*(2.+b*4.)+h*900.))*(i==0?1.:.4);}}
  float band=dot(d,normalize(vec3(.62,.38,.55)));float mw=exp(-band*band*26.)*(.35+.9*fbm3(d*5.))*(1.-.75*smoothstep(.5,.72,fbm3(d*7.+4.))*exp(-band*band*160.));
  return s*(1.+uMilky*1.2)+vec3(.28,.32,.46)*mw*uMilky*.55;
}
vec4 moon(vec3 d){
  float c=dot(d,uMoonDir);if(c<.98||uMoonOn<.01)return vec4(0.);vec3 r=normalize(cross(vec3(0.,1.,0.),uMoonDir)),u=cross(uMoonDir,r);vec2 p=vec2(dot(d,r),dot(d,u))/.034;float l=length(p);
  vec3 n=vec3(p,sqrt(max(0.,1.-l*l)));float lit=smoothstep(-.08,.22,dot(n,normalize(vec3(sin(uPhase),.12,cos(uPhase)))));
  float sea=smoothstep(.42,.62,fbm2(p*1.7+4.)),cr=fbm2(p*6.);float disk=smoothstep(1.,.965,l);
  return vec4(uMoonColor*((.12+1.*lit)*(1.05-.42*sea+.25*(cr-.5))*disk*2.2+exp(-max(l-1.,0.)*1.5)*.10*(1.-disk)),disk);
}
// Éclair : trait brisé qui descend du nuage frappé.
float bolt(vec3 d){float az=atan(d.x,-d.z)-atan(uFlashDir.x,-uFlashDir.z),e=d.y;if(e<.0||e>.42)return 0.;float s=floor(uTime*.7)*7.;float x=az+(n2(vec2(e*16.+s,s))-.5)*.16+(n2(vec2(e*60.+s,s+3.))-.5)*.04;
  float b=.0016/(abs(x)+.0008);float x2=x-max(0.,.24-e)*(.5+.4*sin(s));b+=step(e,.24)*.0006/(abs(x2+(n2(vec2(e*50.,s+9.))-.5)*.05)+.0009);return b*smoothstep(.42,.36,e)*step(.2,uFlash);}
vec3 dome(vec3 d){
  vec4 p=skyAt(d);vec4 m=moon(d);vec3 c=p.rgb;
  if(p.a>.01){c+=(stars(d)*uNight*smoothstep(.02,.3,d.y)*(1.-m.a)+m.rgb)*p.a;}
  c+=uSunColor*smoothstep(.9992,.9997,dot(d,uSun))*12.*p.a*(1.-uMoonOn);
  c+=bolt(d)*uFlash*vec3(.7,.82,1.3)*1.6;
  float az=atan(d.x,-d.z);
  // Rideaux de pluie ou de neige au loin.
  if(uCurtain>.01){float r=fbm2(vec2(az*7.+d.y*1.4+uTime*.012,uTime*.02))*n2(vec2(az*70.+d.y*22.,d.y*3.+uTime*.7));c=mix(c,uHorizon*.75+c*.2,uCurtain*smoothstep(.34,.02,d.y)*smoothstep(.12,.42,r)*.85);}
  // Mur qui avance : crête bourgeonnante, volutes et ombre au pied.
  if(uWall>.001){float k=dot(normalize(d.xz+1e-5),uWallDir),h=uWallTop*smoothstep(-.35,.55,k);float n=fbm2(vec2(az*4.,d.y*9.-uTime*.05)+fbm2(vec2(az*9.+uTime*.03,d.y*14.))*.8);float top=h*(.62+.75*n);float a=smoothstep(top,top-.05-h*.12,d.y)*uWall;
    vec3 w=uWallColor*(.45+1.05*n)*(.55+.6*smoothstep(0.,max(h,.01),d.y))+uSunColor*.05*pow(max(dot(d,uSun),0.),3.);c=mix(c,w,a);}
  // La brume épaisse avale aussi le ciel.
  return mix(c,uHaze.rgb,1.-exp(-uHaze.a/(max(d.y,0.)+.05)));
}`;

export class Sky {
  constructor(renderer, quality) {
    this.renderer = renderer;
    const [w, h, steps, every] = [[640, 200, 16, 5], [1024, 320, 24, 3], [1600, 480, 36, 2]][quality];
    this.every = every; this.frame = 0;
    this.target = new T.WebGLRenderTarget(w, h, { type: T.HalfFloatType, wrapS: T.RepeatWrapping, depthBuffer: false });
    const v = (x = 0, y = 0, z = 0) => ({ value: new T.Vector3(x, y, z) }), f = (n = 0) => ({ value: n });
    this.uniforms = {
      uTime: f(), uCover: f(0.5), uDense: f(1), uFlash: f(), uHole: f(), uGenesis: f(0.15), uGenesisSize: f(0.8), uNight: f(), uLow: f(), uVeil: f(0.3), uAurora: f(), uCity: f(0), uRoom: f(0), uDrift: { value: new T.Vector2() },
      uSun: v(), uSunColor: v(), uZenith: v(), uHorizon: v(), uCityColor: v(0.3, 0.16, 0.12), uFlashDir: v(0.2, 0, -0.9), uHoleDir: v(0, 0, -1), uGenesisDir: v(0.5, 0, -0.85), uRoomUp: v(), uRoomSide: v(), uRoomDown: v(), uSteps: { value: steps },
      // Dôme seulement.
      uMilky: f(), uPhase: f(0.8), uMoonOn: f(), uMoonDir: v(0, 0.4, -1), uMoonColor: v(0.8, 0.9, 1.2), uCurtain: f(), uWall: f(), uWallTop: f(0.1), uWallColor: v(0.4, 0.25, 0.12), uWallDir: { value: new T.Vector2(0, -1) }, uHaze: { value: new T.Vector4(0, 0, 0, 0) }
    };
    this.cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.quad = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ uniforms: this.uniforms, vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: pano, depthTest: false, depthWrite: false, blending: T.NoBlending }));
    this.stage = new T.Scene(); this.stage.add(this.quad);
    const map = { value: this.target.texture };
    this.dome = new T.Mesh(new T.SphereGeometry(400, 48, 24), new T.ShaderMaterial({
      uniforms: { ...this.uniforms, map }, side: T.BackSide, depthWrite: false, fog: false, blending: T.NoBlending,
      vertexShader: 'varying vec3 vD;void main(){vD=position;vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',
      fragmentShader: `${DOME_HEAD}void main(){gl_FragColor=vec4(dome(normalize(vD)),0.);}`
    }));
    this.dome.frustumCulled = false; this.dome.renderOrder = -10;
    this.pmrem = new T.PMREMGenerator(renderer);
    this.envScene = new T.Scene();
    this.envDome = new T.Mesh(new T.SphereGeometry(50, 32, 16), new T.ShaderMaterial({
      uniforms: { map }, side: T.BackSide, depthWrite: false,
      vertexShader: 'varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: 'uniform sampler2D map;varying vec3 vD;void main(){vec3 d=normalize(vD);float u=atan(d.x,-d.z)/6.2831853+.5,e=asin(clamp(d.y,0.,1.))/1.5707963;gl_FragColor=vec4(textureGrad(map,vec2(u,sqrt(e)),vec2(0.),vec2(0.)).rgb,1.);}'
    }));
    this.envScene.add(this.envDome);
    // Le sol sombre évite que l'environnement éclaire par en dessous. Sa couleur suit la carte (map.sky.floor).
    this.floor = new T.Mesh(new T.CircleGeometry(49, 24), new T.MeshBasicMaterial({ color: 0x0b0b10 })); this.floor.rotation.x = -Math.PI / 2; this.floor.position.y = -1; this.envScene.add(this.floor);
  }
  set(s) {
    const u = this.uniforms; for (const [k, n] of [['sun', 'uSun'], ['sunColor', 'uSunColor'], ['zenith', 'uZenith'], ['horizon', 'uHorizon']]) u[n].value.fromArray(s[k]);
    u.uSun.value.normalize(); u.uNight.value = s.night; u.uMoonOn.value = Math.min(1, Math.max(0, (s.night - 0.5) * 4)); u.uMoonDir.value.copy(u.uSun.value); u.uMoonColor.value.copy(u.uSunColor.value);
  }
  render(force) {
    if (!force && this.frame++ % this.every) return;
    const old = this.renderer.getRenderTarget();
    this.renderer.setRenderTarget(this.target); this.renderer.render(this.stage, this.cam); this.renderer.setRenderTarget(old);
  }
  environment() {
    const next = this.pmrem.fromScene(this.envScene, 0.02, 0.1, 100);
    this.env?.dispose(); this.env = next;
    return next.texture;
  }
}
