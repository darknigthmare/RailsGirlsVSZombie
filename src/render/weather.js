// Tout ce qui tombe ou vole : pluie et éclaboussures, neige, cendre, braises, sable, poussière. Une seule boîte de particules suit la caméra, calculée sur la carte graphique.
// atmosphere.js donne les quantités et le vent ; rien n'est décidé ici.
import * as T from 'three';
import { G, FOG } from './env.js';

const SHELTER = 'uniform vec4 uRoof[3];uniform vec3 uRoofY;float shelter(vec3 w){float s=0.;for(int i=0;i<3;i++){vec4 r=uRoof[i];s=max(s,step(r.x,w.x)*step(w.x,r.z)*step(r.y,w.z)*step(w.z,r.w)*step(w.y,uRoofY[i]));}return s;}';
// Position dans la boîte qui suit la caméra, sans saut : uMove est la distance déjà parcourue par le vent et la chute.
const WRAP = 'uniform vec3 uMove,uBox,uAhead;vec3 wrap(vec3 seed,float k){vec3 b=seed*uBox+uMove*k,o=cameraPosition+uAhead-uBox*.5;return o+mod(b-o,uBox);}';

export class Precipitation {
  constructor(scene, quality) {
    this.scene = scene; this.meshes = []; this.move = { rain: new T.Vector3(), flake: new T.Vector3(), sand: new T.Vector3(), mote: new T.Vector3() };
    this.light = { value: new T.Color(0.5, 0.5, 0.6) }; this.ahead = { value: new T.Vector3() }; this.dust = { value: 0 }; this.blow = { value: 0 }; this.ground = { value: 0 };
    const make = (name, count, box, uniforms, vs, fs, additive, order) => {
      const g = new T.InstancedBufferGeometry().copy(new T.PlaneGeometry(1, 1)), seed = new Float32Array(count * 4); for (let i = 0; i < seed.length; i++) seed[i] = Math.random();
      g.setAttribute('aSeed', new T.InstancedBufferAttribute(seed, 4)); g.instanceCount = count;
      const m = new T.Mesh(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: additive ? T.AdditiveBlending : T.NormalBlending, uniforms: { ...G, uMove: { value: this.move[name] ?? this.move.flake }, uBox: { value: new T.Vector3(...box) }, uAhead: this.ahead, uLit: this.light, ...uniforms }, vertexShader: `attribute vec4 aSeed;uniform float uTime;uniform vec3 uWind;varying vec2 q;varying float a;varying vec3 w;varying float k;${SHELTER}${WRAP}${vs}`, fragmentShader: `varying vec2 q;varying float a,k;varying vec3 w;uniform vec3 uLit;uniform float uTime;${FOG}${fs}` }));
      m.frustumCulled = false; m.renderOrder = order; m.visible = false; scene.add(m); this.meshes.push(m); return m;
    };
    const n = (a, b, c) => [a, b, c][quality];
    this.rain = make('rain', n(1300, 3200, 6000), [26, 15, 26], {}, /* glsl */`uniform float uRain;
      void main(){vec3 p=wrap(aSeed.xyz,1.+aSeed.w*.4);vec3 dir=normalize(vec3(uWind.x*.12,-1.,uWind.y*.12)),r=normalize(cross(dir,cameraPosition-p));float l=length(cameraPosition-p);
      q=position.xy;w=p;k=aSeed.w;a=step(aSeed.w,uRain*1.02)*(1.-shelter(p))*step(.03,p.y)*smoothstep(1.,2.6,l)*(.5+.5*uRain);p+=r*position.x*.017*(1.+l*.06)-dir*position.y*(.45+.5*uRain);
      gl_Position=a>0.?projectionMatrix*viewMatrix*vec4(p,1.):vec4(0.,0.,9.,1.);}`, 'void main(){float f=smoothstep(.5,.1,abs(q.x))*smoothstep(.5,.0,abs(q.y));gl_FragColor=vec4(uLit*f*a*(.95+k*.5)*(1.+uFlashLight*4.),1.);}', true, 7);
    this.splash = make('rain', n(260, 700, 1500), [26, 1, 26], { uGround: this.ground }, /* glsl */`uniform float uRain,uGround;
      void main(){float t=fract(uTime*2.6+aSeed.w*7.),cell=floor(uTime*2.6+aSeed.w*7.);vec3 s=vec3(fract(aSeed.x+cell*.618),0.,fract(aSeed.z+cell*.414));vec3 o=cameraPosition+uAhead*.7-uBox*.5,p=o+mod(s*uBox-o,uBox);p.y=uGround+.01;
      q=position.xy*2.;k=t;w=p;a=step(aSeed.y,uRain)*(1.-shelter(p+vec3(0.,.1,0.)))*(1.-t);float l=length(cameraPosition-p);a*=smoothstep(26.,9.,l);
      vec3 r=normalize(cross(vec3(0.,1.,0.),cameraPosition-p));p+=r*position.x*(.05+.16*t)+vec3(0.,(position.y+.5)*(.05+.13*t),0.);gl_Position=a>0.?projectionMatrix*viewMatrix*vec4(p,1.):vec4(0.,0.,9.,1.);}`,
      'void main(){float crown=abs(q.x)-(.25+.5*(q.y*.5+.5));float f=smoothstep(.22,.0,abs(crown))*smoothstep(1.,-.6,q.y)*.8+smoothstep(.16,.0,length(q-vec2(0.,-1.+k*2.4*(1.-k*.6))));gl_FragColor=vec4(uLit*f*a*.9,1.);}', true, 6);
    this.flakes = make('flake', n(1500, 3600, 7000), [22, 11, 22], { uBlow: this.blow }, /* glsl */`uniform float uSnowFall,uAshFall,uBlow;
      void main(){float ash=step(uSnowFall,uAshFall),amt=max(uSnowFall,uAshFall);vec3 p=wrap(aSeed.xyz,.75+aSeed.w*.6);float ph=aSeed.w*40.+uTime*(1.2+aSeed.x);p.x+=sin(ph)*.28*(1.-uBlow*.7);p.z+=cos(ph*.8)*.28*(1.-uBlow*.7);
      q=position.xy*2.;k=ash;w=p;float l=length(cameraPosition-p);a=step(aSeed.w,amt)*(1.-shelter(p))*step(.02,p.y)*smoothstep(.5,1.8,l)*smoothstep(14.,9.,l);
      vec3 v=vec3(uWind.x*3.2,-1.4,uWind.y*3.2);vec3 dir=normalize(v),r=normalize(cross(dir,cameraPosition-p)),u=dir;float size=mix(.02+.028*aSeed.y,.03+.04*aSeed.y*aSeed.y,ash)*(1.+l*.035),st=1.+uBlow*7.;
      float tw=ash*(aSeed.z*6.+uTime*(1.+aSeed.x*2.));vec2 c=vec2(position.x*cos(tw)-position.y*sin(tw)*.6,position.x*sin(tw)+position.y*cos(tw)*.6);p+=(r*c.x/sqrt(st*.6+.4)+u*c.y*st)*size*2.;
      gl_Position=a>0.?projectionMatrix*viewMatrix*vec4(p,1.):vec4(0.,0.,9.,1.);}`,
      'void main(){float r=length(q);float f=k>.5?smoothstep(1.,.7,abs(q.x)*.9+abs(q.y)*.7+.25*sin(q.x*7.+q.y*5.)):smoothstep(1.,.15,r);vec3 c=k>.5?uLit*vec3(.8,.74,.72)+.03:uLit*vec3(1.7,1.8,1.95)+.12;gl_FragColor=vec4(airFog(c,w,cameraPosition),f*a*(k>.5?.85:.9));}', false, 7);
    this.sand = make('sand', n(700, 1700, 3400), [30, 9, 30], {}, /* glsl */`uniform float uSandFall;
      void main(){vec3 p=wrap(aSeed.xyz,.8+aSeed.w*.5);p.y=cameraPosition.y-3.+aSeed.y*8.+sin(uTime*2.+aSeed.w*50.)*.3;vec3 dir=normalize(vec3(uWind.x,.03*sin(aSeed.w*90.),uWind.y)+1e-4),r=normalize(cross(dir,cameraPosition-p));float l=length(cameraPosition-p);
      q=position.xy*2.;k=aSeed.x;w=p;a=step(aSeed.w,uSandFall)*(1.-shelter(p))*step(.02,p.y)*smoothstep(.7,2.4,l);p+=r*position.x*.014*(1.+l*.05)+dir*position.y*(.35+.6*aSeed.z);gl_Position=a>0.?projectionMatrix*viewMatrix*vec4(p,1.):vec4(0.,0.,9.,1.);}`,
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
  }
  // dt : secondes ; dir : regard de la caméra (les particules se concentrent devant elle).
  update(dt, dir) {
    const w = G.uWind.value, v = this.move, wrap = o => { for (const k of ['x', 'y', 'z']) if (Math.abs(o[k]) > 5e4) o[k] = 0; };
    this.ahead.value.copy(dir).multiplyScalar(11); this.ahead.value.y = 3;
    v.rain.x += w.x * 2.4 * dt; v.rain.z += w.y * 2.4 * dt; v.rain.y -= 19 * dt; v.flake.x += w.x * 3.4 * dt; v.flake.z += w.y * 3.4 * dt; v.flake.y -= (1.15 + this.blow.value * 1.6) * dt;
    v.sand.x += w.x * 6.5 * dt; v.sand.z += w.y * 6.5 * dt; v.mote.x += w.x * 0.8 * dt; v.mote.z += w.y * 0.8 * dt; v.mote.y += (G.uEmber.value > 0.05 ? 0.7 : 0.05) * dt; Object.values(v).forEach(wrap);
    this.rain.visible = this.splash.visible = G.uRain.value > 0.01; this.flakes.visible = Math.max(G.uSnowFall.value, G.uAshFall.value) > 0.01; this.sand.visible = G.uSandFall.value > 0.01;
    this.sheets.visible = this.sand.visible || (G.uSnowFall.value > 0.05 && w.length() > 1.4); this.motes.visible = this.dust.value > 0.02 || G.uEmber.value > 0.01;
  }
  dispose() { for (const m of this.meshes) { this.scene.remove(m); m.geometry.dispose(); m.material.dispose(); } }
}
