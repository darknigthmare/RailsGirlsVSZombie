// Image finale : HDR, occlusion ambiante, rayons, profondeur de champ (portrait seulement), halo, étalonnage, pluie et givre sur l'objectif, lissage des arêtes.
import * as T from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { GTAOPass } from 'three/examples/jsm/postprocessing/GTAOPass.js';
import { NOISE } from './glsl.js';

const vertexShader = 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
export class Post {
  constructor(renderer, scene, camera, quality) {
    this.camera = camera; const size = renderer.getDrawingBufferSize(new T.Vector2());
    const target = new T.WebGLRenderTarget(size.x, size.y, { type: T.HalfFloatType, samples: [2, 4, 4][quality] });
    this.composer = new EffectComposer(renderer, target); this.composer.setPixelRatio(1); this.composer.setSize(size.x, size.y);
    this.composer.addPass(new RenderPass(scene, camera));
    if (quality === 2) { this.ao = new GTAOPass(scene, camera, size.x, size.y); this.ao.blendIntensity = 0.85; this.ao.updateGtaoMaterial({ radius: 0.55, distanceExponent: 1.4, thickness: 1, scale: 1.1, samples: 12 }); this.composer.addPass(this.ao); }
    this.rays = new ShaderPass({ uniforms: { tDiffuse: { value: null }, uSun: { value: new T.Vector2(0.5, 0.7) }, uAmt: { value: 0.4 }, uTime: { value: 0 } }, vertexShader, fragmentShader: `varying vec2 vUv;uniform sampler2D tDiffuse;uniform vec2 uSun;uniform float uAmt,uTime;${NOISE}void main(){vec4 c=texture2D(tDiffuse,vUv);if(uAmt>.001){vec2 d=(uSun-vUv)/float(N)*.86;vec2 p=vUv+d*fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))));vec3 s=vec3(0.);float w=1.;for(int i=0;i<N;i++){vec4 t=texture2D(tDiffuse,p);s+=min(t.rgb,vec3(3.))*clamp(1.-t.a,0.,1.)*w;w*=.955;p+=d;}c.rgb+=s*uAmt/float(N)*1.5;}gl_FragColor=c;}` }); this.rays.material.defines = { N: [12, 22, 36][quality] }; this.composer.addPass(this.rays);
    // Profondeur de champ : seulement quand la caméra le demande (portrait). La profondeur est redessinée à demi-taille, à ce moment-là uniquement.
    this.focus = null; this.depth = new T.WebGLRenderTarget(size.x >> 1, size.y >> 1); this.depthMat = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, side: T.DoubleSide }); this.scene = scene; this.hidden = [];
    this.dof = new ShaderPass({ uniforms: { tDiffuse: { value: null }, tDepth: { value: null }, uNear: { value: 0.1 }, uFar: { value: 500 }, uAt: { value: 4 }, uAmt: { value: 1 }, uAspect: { value: 1.7 } }, vertexShader, fragmentShader: `#include <packing>
      varying vec2 vUv;uniform sampler2D tDiffuse,tDepth;uniform float uNear,uFar,uAt,uAmt,uAspect;
      float zAt(vec2 p){return -perspectiveDepthToViewZ(unpackRGBAToDepth(texture2D(tDepth,p)),uNear,uFar);}
      float coc(float z){return clamp((abs(z-uAt)-.55)/max(z,.3)*1.5,0.,1.)*uAmt;}
      void main(){float z=zAt(vUv),c=coc(z);vec4 base=texture2D(tDiffuse,vUv);vec3 s=base.rgb;float n=1.,a=6.28*fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))));
        for(int i=0;i<18;i++){float r=sqrt((float(i)+.5)/18.);a+=2.3999;vec2 p=vUv+vec2(cos(a)/uAspect,sin(a))*r*.017;float q=zAt(p),k=coc(q);float w=q<z?k:c;w=smoothstep(r-.25,r+.05,w);s+=min(texture2D(tDiffuse,p).rgb,vec3(5.))*w;n+=w;}
        gl_FragColor=vec4(s/n,base.a);}` }); this.dof.enabled = false; this.dof.uniforms.tDepth.value = this.depth.texture; this.composer.addPass(this.dof);
    this.bloom = new UnrealBloomPass(new T.Vector2(size.x / 2, size.y / 2), 0.42, 0.62, 0.95); this.composer.addPass(this.bloom);
    this.grade = new ShaderPass({
      uniforms: { tDiffuse: { value: null }, uTime: { value: 0 }, uExposure: { value: 1.12 }, uLens: { value: 0 }, uHurt: { value: 0 }, uWhite: { value: 0 }, uAspect: { value: 1.7 }, uTexel: { value: new T.Vector2() }, uFocus: { value: 0 }, uHeat: { value: 0 }, uFrost: { value: 0 }, uShadowTint: { value: new T.Vector3(0.93, 0.98, 1.1) }, uLightTint: { value: new T.Vector3(1.05, 1, 0.95) }, uSat: { value: 1.12 } }, vertexShader,
      fragmentShader: `varying vec2 vUv;uniform sampler2D tDiffuse;uniform float uTime,uExposure,uLens,uHurt,uWhite,uAspect,uFocus,uHeat,uFrost,uSat;uniform vec2 uTexel;uniform vec3 uShadowTint,uLightTint;${NOISE}
      float lum(vec3 v){float l=dot(v,vec3(.2126,.7152,.0722));return l/(1.+l);}
      vec3 aces(vec3 v){v=mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777)*v;vec3 a=v*(v+.0245786)-.000090537,b=v*(.983729*v+.4329510)+.238081;return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*(a/b),0.,1.);}
      vec2 drops(vec2 uv,float s,float sp){vec2 g=uv*vec2(uAspect,1.)*s;float col=floor(g.x);g.y+=uTime*sp*(.4+h11(col)*.8);vec2 id=floor(g),f=fract(g)-.5;float r=h21(id);if(r<.80)return vec2(0.);vec2 o=(vec2(h21(id+3.),h21(id+7.))-.5)*.5;vec2 d=f-o;float R=.08+.20*h21(id+11.);float l=length(d*vec2(1.,.8));return l<R?-d*(1.-l/R)*.55/s*3.:vec2(0.);}
      void main(){vec2 uv=vUv,c=uv-.5;if(uLens>.01)uv+=(drops(uv,9.,.05)+drops(uv+3.7,17.,.02))*uLens;
      if(uHeat>.01){vec2 h=uv-vec2(.5,.36);uv+=vec2(n2(uv*42.+uTime*vec2(1.,-6.))-.5,0.)*.006*uHeat*smoothstep(.2,.0,length(h*vec2(uAspect,.8)));}
      float ice=0.;if(uFrost>.01){float e=length(c*vec2(1.,.9))*1.42;float fe=fbm2(uv*vec2(uAspect,1.)*7.)*.6+abs(fbm2(uv*vec2(uAspect,1.)*19.)-.5)*1.5;ice=smoothstep(1.5-uFrost*.42,1.85-uFrost*.38,e+fe*.62);uv+=(vec2(n2(uv*60.),n2(uv*60.+9.))-.5)*.03*ice;}
      float ca=.0016*dot(c,c)*4.+uHurt*.005;vec3 v=vec3(texture2D(tDiffuse,uv-c*ca).r,texture2D(tDiffuse,uv).g,texture2D(tDiffuse,uv+c*ca).b);
      vec3 E=texture2D(tDiffuse,uv+vec2(uTexel.x,0.)).rgb,O=texture2D(tDiffuse,uv-vec2(uTexel.x,0.)).rgb,N=texture2D(tDiffuse,uv+vec2(0.,uTexel.y)).rgb,S=texture2D(tDiffuse,uv-vec2(0.,uTexel.y)).rgb,bl=(E+O+N+S)*.25;
      // Lissage : les points isolés trop vifs rentrent dans le rang, les arêtes se fondent dans le sens du trait.
      v=min(v,max(max(E,O),max(N,S))*1.6+.06);vec4 L=vec4(lum(E),lum(O),lum(N),lum(S));float m=lum(v),lo=min(m,min(min(L.x,L.y),min(L.z,L.w))),hi=max(m,max(max(L.x,L.y),max(L.z,L.w)));
      if(hi-lo>max(.04,hi*.14)){vec2 g=vec2(L.z-L.w,L.y-L.x);g=normalize(g+1e-5)*uTexel;vec3 sm=(texture2D(tDiffuse,uv+g*.8).rgb+texture2D(tDiffuse,uv-g*.8).rgb)*.5;float k=smoothstep(.05,.35,(hi-lo)/max(hi,.05))*.6;v=mix(v,sm,k);bl=mix(bl,v,k);}
      v=max(vec3(0.),v+clamp(v-bl,-.12,.12)*.45);
      v*=uExposure;v=aces(v*1.05);float l=dot(v,vec3(.2126,.7152,.0722));v=mix(vec3(l),v,uSat);v=mix(v,v*uShadowTint,smoothstep(.45,.0,l)*.6);v=mix(v,v*uLightTint,smoothstep(.4,1.,l)*.6);
      float vg=1.-smoothstep(.28,.95,length(c*vec2(1.,.86))*1.25)*.62;v*=vg;v=mix(v,vec3(.66,.76,.88)*(.45+.4*l+.25*fbm2(uv*40.)),ice*.8);v=mix(v,vec3(.42,.02,.03),uHurt*smoothstep(.22,.75,length(c)));v=mix(v,vec3(1.,.95,.98),uWhite);
      v=mix(v*12.92,1.055*pow(max(v,1e-5),vec3(1./2.4))-.055,step(.0031308,v));v+=(h21(gl_FragCoord.xy+fract(uTime)*917.)-.5)*.022;gl_FragColor=vec4(v,1.);}`
    }); this.composer.addPass(this.grade); this.resize(size.x, size.y);
  }
  resize(w, h) { this.composer.setSize(w, h); this.depth.setSize(w >> 1, h >> 1); this.dof.uniforms.uAspect.value = w / h; this.grade.uniforms.uAspect.value = w / h; this.grade.uniforms.uTexel.value.set(1 / w, 1 / h); }
  // focus : { at: distance en mètres, amount: 0 à 1 }, ou null. hidden : effets à ne pas compter dans la profondeur.
  focusPass() {
    const f = this.focus, on = this.dof.enabled = !!f && f.amount > 0.01; if (!on) return; const { renderer } = this.composer, u = this.dof.uniforms, s = this.scene, vis = this.hidden.map(o => o.visible), old = renderer.getRenderTarget(), auto = renderer.shadowMap.autoUpdate, c = renderer.getClearColor(new T.Color()), a = renderer.getClearAlpha();
    u.uAt.value = f.at; u.uAmt.value = f.amount; u.uNear.value = this.camera.near; u.uFar.value = this.camera.far; this.hidden.forEach(o => { o.visible = false; }); s.traverse(o => { if (o.visible && o.material?.transparent) { o.visible = false; this.hidden.push(o); vis.push(true); } });
    s.overrideMaterial = this.depthMat; renderer.shadowMap.autoUpdate = false; renderer.setRenderTarget(this.depth); renderer.setClearColor(0xffffff, 1); renderer.clear(); renderer.render(s, this.camera); renderer.setClearColor(c, a);
    s.overrideMaterial = null; renderer.shadowMap.autoUpdate = auto; renderer.setRenderTarget(old); this.hidden.forEach((o, i) => { o.visible = vis[i]; }); this.hidden = [];
  }
  render(dt, t, sunDir, rays) {
    const p = sunDir.clone().multiplyScalar(200).add(this.camera.position).project(this.camera), u = this.rays.uniforms; u.uSun.value.set(p.x * 0.5 + 0.5, p.y * 0.5 + 0.5); u.uAmt.value = p.z < 1 ? rays * Math.max(0, 1 - Math.max(0, Math.hypot(p.x, p.y) - 0.9)) : 0; u.uTime.value = t; this.grade.uniforms.uTime.value = t % 1000; this.focusPass(); this.composer.render(dt);
  }
}
