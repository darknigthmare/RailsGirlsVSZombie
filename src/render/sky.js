// Ciel : atmosphère, étoiles, lune et nuages volumétriques.
// Les nuages sont tracés dans une texture panoramique, puis relus par le dôme, l'éclairage et les reflets : coût amorti.
import * as T from 'three';
import { NOISE } from './glsl.js';

const pano = /* glsl */`
precision highp float; varying vec2 vUv;
uniform float uTime,uCover,uDense,uFlash,uHole,uGenesis,uNight; uniform vec3 uSun,uSunColor,uZenith,uHorizon,uFlashDir,uHoleDir; uniform int uSteps;
${NOISE}
float density(vec3 p,float h){
  vec3 q=p*.00042+vec3(uTime*.0045,0.,uTime*.012);
  float base=fbm3(q*1.7);
  float shape=smoothstep(1.-uCover,1.-uCover+.34,base+.17)*smoothstep(0.,.18,h)*smoothstep(1.,.45,h);
  if(shape<.01)return 0.;
  float detail=fbm3(q*8.+vec3(0.,uTime*.02,0.));
  return max(0.,shape-detail*.42*(1.-shape*.6))*uDense;
}
void main(){
  float az=(vUv.x-.5)*6.2831853,el=vUv.y*vUv.y*1.5707963;
  vec3 d=vec3(sin(az)*cos(el),sin(el),-cos(az)*cos(el));
  float up=max(d.y,0.),sd=max(dot(d,uSun),0.);
  vec3 sky=mix(uHorizon,uZenith,pow(up,.42));
  sky+=uSunColor*(pow(sd,6.)*.28+pow(sd,48.)*.7)*(1.-up*.5);
  sky+=uSunColor*smoothstep(.9993,.9997,sd)*14.;
  vec2 sp=vec2(az*90.,el*120.);float star=h21(floor(sp));vec2 sf=fract(sp)-.5;
  sky+=uNight*step(.988,star)*smoothstep(.16,.0,length(sf))*(.35+.65*sin(uTime*2.+star*900.)*.5+.4)*smoothstep(.06,.4,up);
  float hole=uHole*smoothstep(.0,.55,uHole)*0.+uHole;
  // Couche entre 900 et 2300 m.
  float trans=1.;vec3 glow=vec3(0.);
  if(d.y>.012){
    float t0=900./d.y,t1=min(2300./d.y,t0+14000.),dt=(t1-t0)/float(uSteps);
    float t=t0+dt*h21(gl_FragCoord.xy);
    float phase=mix(.55,2.4,pow(sd,8.));
    for(int i=0;i<64;i++){
      if(i>=uSteps||trans<.03)break;
      vec3 p=d*t;float h=(p.y-900.)/1400.;
      float r=distance(p.xz,uHoleDir.xz*1500.);
      float cut=mix(1.,smoothstep(hole*1500.,hole*1500.+500.,r),step(.001,hole));
      float rim=hole>.001?exp(-pow((r-hole*1500.-300.)/260.,2.)):0.;
      float dn=density(p,h)*cut;
      if(dn>.004){
        float sh=0.;for(int j=1;j<=3;j++){vec3 l=p+uSun*float(j)*170.;sh+=density(l,(l.y-900.)/1400.);}
        float beer=exp(-sh*1.5)*(1.-exp(-dn*6.))*1.5;
        vec3 li=uSunColor*beer*phase+mix(uHorizon,uZenith,h)*(.55+.5*h);
        li+=uFlash*vec3(.75,.85,1.35)*3.5*exp(-distance(p.xz,uFlashDir.xz*3500.)/900.);
        li+=vec3(.42,.16,.95)*uGenesis*(1.-h)*.9;
        li+=vec3(1.,.72,.92)*rim*3.;
        float a=1.-exp(-dn*dt*.0052);
        glow+=trans*a*li;trans*=1.-a;
      }
      t+=dt;
    }
  }
  float fade=smoothstep(.012,.14,d.y);
  vec3 col=mix(sky,sky*trans+glow,fade);
  col=mix(uHorizon*1.05+uSunColor*pow(sd,5.)*.22,col,smoothstep(-.02,.10,d.y));
  gl_FragColor=vec4(col,1.);
}`;

export const SKIES = {
  // Heure : du crépuscule (jour 1) à l'aube (jour 10).
  dusk: { sun: [0.32, 0.13, -1], sunColor: [2.6, 1.02, 0.66], zenith: [0.075, 0.075, 0.2], horizon: [0.62, 0.23, 0.33], night: 0.25 },
  blue: { sun: [-0.4, 0.3, -1], sunColor: [0.72, 0.82, 1.35], zenith: [0.02, 0.032, 0.09], horizon: [0.12, 0.13, 0.27], night: 0.8 },
  deep: { sun: [-0.22, 0.42, -1], sunColor: [0.62, 0.78, 1.3], zenith: [0.01, 0.018, 0.055], horizon: [0.065, 0.085, 0.18], night: 1 },
  dawn: { sun: [0.1, 0.11, -1], sunColor: [2.5, 1.25, 0.95], zenith: [0.1, 0.13, 0.28], horizon: [0.62, 0.34, 0.38], night: 0.1 }
};
export function skyFor(day) {
  const stops = [[1, 'dusk'], [3.5, 'blue'], [6, 'deep'], [8.5, 'blue'], [10, 'dawn']];
  let i = 0; while (i < stops.length - 2 && day > stops[i + 1][0]) i++;
  const [d0, a] = stops[i], [d1, b] = stops[i + 1], t = Math.min(1, Math.max(0, (day - d0) / (d1 - d0)));
  const mix = k => [0, 1, 2].map(j => SKIES[a][k][j] + (SKIES[b][k][j] - SKIES[a][k][j]) * t);
  return { sun: mix('sun'), sunColor: mix('sunColor'), zenith: mix('zenith'), horizon: mix('horizon'), night: SKIES[a].night + (SKIES[b].night - SKIES[a].night) * t };
}

export class Sky {
  constructor(renderer, quality) {
    this.renderer = renderer;
    const [w, h, steps, every] = [[640, 200, 16, 5], [1024, 320, 24, 3], [1600, 480, 36, 2]][quality];
    this.every = every; this.frame = 0;
    this.target = new T.WebGLRenderTarget(w, h, { type: T.HalfFloatType, wrapS: T.RepeatWrapping, depthBuffer: false });
    const v = () => new T.Vector3();
    this.uniforms = { uTime: { value: 0 }, uCover: { value: 0.5 }, uDense: { value: 1 }, uFlash: { value: 0 }, uHole: { value: 0 }, uGenesis: { value: 0.15 }, uNight: { value: 0 }, uSun: { value: v() }, uSunColor: { value: v() }, uZenith: { value: v() }, uHorizon: { value: v() }, uFlashDir: { value: new T.Vector3(0.2, 0, -0.9) }, uHoleDir: { value: new T.Vector3(0, 0, -1) }, uSteps: { value: steps } };
    this.cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.quad = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ uniforms: this.uniforms, vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: pano, depthTest: false, depthWrite: false }));
    this.stage = new T.Scene(); this.stage.add(this.quad);
    this.dome = new T.Mesh(new T.SphereGeometry(400, 48, 24), new T.ShaderMaterial({
      uniforms: { map: { value: this.target.texture } }, side: T.BackSide, depthWrite: false, fog: false,
      vertexShader: 'varying vec3 vD;void main(){vD=position;vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',
      fragmentShader: 'uniform sampler2D map;varying vec3 vD;void main(){vec3 d=normalize(vD);float u=atan(d.x,-d.z)/6.2831853+.5,e=asin(clamp(d.y,0.,1.))/1.5707963;gl_FragColor=vec4(textureGrad(map,vec2(u,sqrt(e)),vec2(0.),vec2(0.)).rgb,0.);}'
    }));
    this.dome.frustumCulled = false; this.dome.renderOrder = -10;
    this.pmrem = new T.PMREMGenerator(renderer);
    this.envScene = new T.Scene();
    this.envDome = new T.Mesh(new T.SphereGeometry(50, 32, 16), this.dome.material.clone());
    this.envDome.material.uniforms.map.value = this.target.texture;
    this.envDome.material.vertexShader = 'varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
    this.envScene.add(this.envDome);
    // Le sol sombre évite que l'environnement éclaire par en dessous.
    const floor = new T.Mesh(new T.CircleGeometry(49, 24), new T.MeshBasicMaterial({ color: 0x0b0b10 })); floor.rotation.x = -Math.PI / 2; floor.position.y = -1; this.envScene.add(floor);
  }
  set(s) { for (const [k, u] of [['sun', 'uSun'], ['sunColor', 'uSunColor'], ['zenith', 'uZenith'], ['horizon', 'uHorizon']]) this.uniforms[u].value.fromArray(s[k]); this.uniforms.uSun.value.normalize(); this.uniforms.uNight.value = s.night; }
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
