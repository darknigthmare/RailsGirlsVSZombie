// Bruits en volume calculés sur la carte graphique au démarrage : forme (Perlin-Worley) et détail (Worley fin), plus la carte météo. Tout se répète sans couture.
// Cibles sur 8 bits : elles existent sur tout appareil WebGL 2, avec ou sans rendu flottant.
import * as T from 'three';

export const HASH = /* glsl */`
vec3 h33(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}
float worley(vec3 p,float f){p*=f;vec3 i=floor(p),q=p-i;float d=1.;for(int z=-1;z<=1;z++)for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec3 g=vec3(x,y,z),r=g+h33(mod(i+g,f)+f*7.)-q;d=min(d,dot(r,r));}return 1.-sqrt(d);}
float perlin(vec3 p,float f){p*=f;vec3 i=floor(p),q=p-i,u=q*q*q*(q*(q*6.-15.)+10.);float s=0.;for(int k=0;k<8;k++){vec3 g=vec3(k&1,(k>>1)&1,(k>>2)&1),w=mix(1.-u,u,g);s+=w.x*w.y*w.z*dot(h33(mod(i+g,f)+f*3.)*2.-1.,q-g);}return s;}
float remap(float v,float a,float b,float c,float d){return c+clamp((v-a)/(b-a),0.,1.)*(d-c);}`;
const SHAPE = /* glsl */`void main(){vec3 p=vec3(gl_FragCoord.xy/uSize,uSlice);
  float per=.5+.95*(perlin(p,4.)+.5*perlin(p,8.)+.25*perlin(p,16.)+.12*perlin(p,32.));
  float a=worley(p,4.)*.625+worley(p,8.)*.25+worley(p,16.)*.125,b=worley(p,8.)*.625+worley(p,16.)*.25+worley(p,32.)*.125;
  float pw=remap(per,a*.0+(1.-a)*.72-.12,1.,0.,1.);gl_FragColor=vec4(clamp(pw*1.18,0.,1.),a,b,clamp(per,0.,1.));}`;
// Détail : bourgeons (r), filaments (g), poussière fine (b).
const DETAIL = /* glsl */`void main(){vec3 p=vec3(gl_FragCoord.xy/uSize,uSlice);float a=worley(p,2.),b=worley(p,4.),c=worley(p,8.);
  float w=.5+.9*(perlin(p,4.)+.5*perlin(p,8.));gl_FragColor=vec4(a*.625+b*.25+c*.125,clamp(1.-abs(w*2.-1.)*1.6,0.,1.),b*.6+c*.4,1.);}`;
// Carte météo : r nuages (répartition à peu près uniforme), g type, b amas, a voiles.
const WEATHER = /* glsl */`void main(){vec3 p=vec3(gl_FragCoord.xy/uSize,.37);
  float per=perlin(p,4.)+.5*perlin(p,8.)+.25*perlin(p,16.),cel=worley(p,7.)*.6+worley(p,14.)*.4;float r=smoothstep(-.42,.46,per*.75+(cel-.62)*.9);
  float g=smoothstep(-.4,.4,perlin(p+.31,3.)+.4*perlin(p,6.)),b=worley(p+.13,20.)*.6+worley(p,31.)*.4,a=.5+.8*(perlin(p+.7,5.)+.5*perlin(p,11.)+.25*perlin(p,23.));gl_FragColor=vec4(r,g,b,clamp(a,0.,1.));}`;

// Passe plein écran : un triangle, un programme.
const cam = new T.Camera(), tri = new T.BufferGeometry(); tri.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
export class Pass {
  constructor(renderer, fragment, uniforms = {}, defines = {}) {
    this.renderer = renderer; this.material = new T.ShaderMaterial({ uniforms, defines, vertexShader: 'varying vec2 vUv;void main(){vUv=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: fragment, depthTest: false, depthWrite: false, blending: T.NoBlending });
    this.mesh = new T.Mesh(tri, this.material); this.mesh.frustumCulled = false; this.scene = new T.Scene(); this.scene.matrixWorldAutoUpdate = false; this.scene.add(this.mesh); this.uniforms = this.material.uniforms;
  }
  render(target, layer = 0) { const r = this.renderer, old = r.getRenderTarget(), auto = r.autoClear, sh = r.shadowMap.autoUpdate; r.autoClear = false; r.shadowMap.autoUpdate = false; r.setRenderTarget(target, layer); r.render(this.scene, cam); r.setRenderTarget(old); r.autoClear = auto; r.shadowMap.autoUpdate = sh; }
  dispose() { this.material.dispose(); }
}
function volume(renderer, size, source) {
  const t = new T.WebGL3DRenderTarget(size, size, size, { depthBuffer: false, type: T.UnsignedByteType, minFilter: T.LinearMipmapLinearFilter, magFilter: T.LinearFilter, generateMipmaps: false, wrapS: T.RepeatWrapping, wrapT: T.RepeatWrapping }); t.texture.wrapR = T.RepeatWrapping;
  const p = new Pass(renderer, `precision highp float;uniform float uSize,uSlice;${HASH}${source}`, { uSize: { value: size }, uSlice: { value: 0 } });
  // Les réductions ne sont calculées qu'une fois, après la dernière tranche.
  for (let z = 0; z < size; z++) { p.uniforms.uSlice.value = (z + 0.5) / size; if (z === size - 1) t.texture.generateMipmaps = true; p.render(t, z); } t.texture.generateMipmaps = false; p.dispose(); return t;
}
export function makeNoise(renderer, quality) {
  const shape = volume(renderer, [64, 64, 96, 128][quality], SHAPE), detail = volume(renderer, 32, DETAIL), map = new T.WebGLRenderTarget(256, 256, { depthBuffer: false, wrapS: T.RepeatWrapping, wrapT: T.RepeatWrapping, minFilter: T.LinearMipmapLinearFilter, generateMipmaps: true });
  const p = new Pass(renderer, `precision highp float;uniform float uSize,uSlice;${HASH}${WEATHER}`, { uSize: { value: 256 }, uSlice: { value: 0 } }); p.render(map); p.dispose();
  return { shape, detail, map, dispose() { shape.dispose(); detail.dispose(); map.dispose(); } };
}
