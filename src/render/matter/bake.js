// Cuisson des motifs sur la carte graphique : deux tableaux de textures partagés par toutes les matières.
//   tHgt = pente x, pente y, hauteur, énergie de la pente (sert à élargir les reflets au loin au lieu de scintiller)
//   tMsk = rugosité, ton, masque, creux       tMark = décalcomanies : opacité, relief, ton, matière à nu
// Une matière demande un motif par son nom ; il est cuit avant la première image qui s'en sert. Rien n'est lu ni téléchargé.
import * as T from 'three';
import { LIB, PATTERNS, MARKS } from './patterns.js';

const SIZE = [256, 512, 512, 1024], names = [], done = new Set(), blank = () => { const t = new T.DataArrayTexture(new Uint8Array([128, 128, 128, 0]), 1, 1, 1); t.needsUpdate = true; return t; };
export const TEX = { tHgt: { value: blank() }, tMsk: { value: blank() }, tMark: { value: blank() } };
export const bakery = { quality: 1, renderer: null, ms: 0, layers: 0, bytes: 0, names, version: 0 };
let hgt = null, msk = null, mark = null, scratch = null, room = 0;

const vertexShader = 'out vec2 q;void main(){q=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}', quad = new T.Mesh(new T.PlaneGeometry(2, 2)), eye = new T.Camera(); quad.frustumCulled = false;
// userData.giOff : la lumière globale n'ajoute pas ses tampons à la cuisson. Sans cela, un motif demandé en cours de partie (deuxième carte) ne compilait pas et restait vide.
const shader = (fragmentShader, uniforms = {}) => new T.ShaderMaterial({ userData: { giOff: true }, glslVersion: T.GLSL3, vertexShader, fragmentShader: `precision highp float;precision highp sampler2D;in vec2 q;out vec4 outC;${fragmentShader}`, uniforms, depthTest: false, depthWrite: false, blending: T.NoBlending });
const draw = (renderer, material, target, layer = 0) => { quad.material = material; renderer.setRenderTarget(target, layer); renderer.render(quad, eye); };
const array = (size, depth) => { const t = new T.WebGLArrayRenderTarget(size, size, depth, { depthBuffer: false, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter, magFilter: T.LinearFilter, wrapS: T.RepeatWrapping, wrapT: T.RepeatWrapping, anisotropy: bakery.quality > 1 ? 8 : bakery.quality ? 4 : 1 }); return t; };

// Rang du motif dans les tableaux. Un nom inconnu est une erreur de code, pas un cas à masquer.
export function layerOf(name) { if (!PATTERNS[name]) throw new Error(`motif inconnu : ${name}`); let i = names.indexOf(name); if (i < 0) i = names.push(name) - 1; return i; }
export const markOf = name => { const i = Object.keys(MARKS).indexOf(name); if (i < 0) throw new Error(`décalcomanie inconnue : ${name}`); return i; };

const derive = part => shader(`uniform sampler2D t;uniform float n,g;void main(){float e=1./n,h=texture(t,q).r;
  ${part ? `vec4 a=texture(t,q);float c=0.;for(int i=0;i<16;i++){float k=float(i),s=(1.5+k*k*.12)*e*n/256.,b=k*2.4;c+=max(0.,texture(t,q+vec2(cos(b),sin(b))*s).r-h);}outC=vec4(a.gba,clamp(c*.32,0.,1.));`
    : 'vec2 d=vec2(texture(t,q+vec2(e,0.)).r-texture(t,q-vec2(e,0.)).r,texture(t,q+vec2(0.,e)).r-texture(t,q-vec2(0.,e)).r)*n*.5/g;d=clamp(d,-1.,1.);outC=vec4(d*.5+.5,h,dot(d,d)*.5);'}}`, { t: { value: null }, n: { value: 0 }, g: { value: 1 } });

// Cuit ce qui manque. Appelé par matterInit(), puis tout seul si une matière nouvelle apparaît en cours de partie.
export function bakePending(renderer = bakery.renderer) {
  if (!renderer) return false; bakery.renderer = renderer; let todo = names.filter(n => !done.has(n)); if (!todo.length) return false;
  const start = performance.now(), q = bakery.quality, size = SIZE[q], old = [renderer.getRenderTarget(), renderer.getActiveCubeFace(), renderer.getActiveMipmapLevel()], shadow = renderer.shadowMap.autoUpdate, clear = renderer.autoClear; renderer.shadowMap.autoUpdate = false; renderer.autoClear = false;
  if (names.length > room) { hgt?.dispose(); msk?.dispose(); room = Math.ceil(names.length / 6) * 6; hgt = array(size, room); msk = array(size, room); TEX.tHgt.value = hgt.texture; TEX.tMsk.value = msk.texture; todo = names.slice(); }
  scratch ??= new T.WebGLRenderTarget(size, size, { type: T.HalfFloatType, depthBuffer: false, minFilter: T.NearestFilter, magFilter: T.NearestFilter, wrapS: T.RepeatWrapping, wrapT: T.RepeatWrapping });
  const slope = derive(0), mask = derive(1), spent = [slope, mask]; for (const m of spent) { m.uniforms.t.value = scratch.texture; m.uniforms.n.value = size; }
  todo.forEach((name, i) => {
    const p = PATTERNS[name], at = names.indexOf(name), last = i === todo.length - 1, m = shader(`${LIB}void main(){vec2 u=q;float h=0.,r=.5,t=.5,m=0.;${p.code}outC=vec4(clamp(h,0.,1.),clamp(vec3(r,t,m),0.,1.));}`);
    draw(renderer, m, scratch); hgt.texture.generateMipmaps = msk.texture.generateMipmaps = last; slope.uniforms.g.value = p.g; draw(renderer, slope, hgt, at); draw(renderer, mask, msk, at); spent.push(m); done.add(name);
  });
  if (q > 0 && !mark) {
    const list = Object.values(MARKS); mark = array(256, list.length * 2); mark.texture.wrapS = mark.texture.wrapT = T.ClampToEdgeWrapping; TEX.tMark.value = mark.texture;
    list.forEach((code, i) => { const m = shader(`${LIB}uniform float s;void main(){vec2 u=q*2.-1.;float a=0.,h=.5,t=.5,m=0.;${code}a*=smoothstep(1.,.97,max(abs(u.x),abs(u.y)));outC=clamp(vec4(a,h,t,m),0.,1.);}`, { s: { value: 0 } }); spent.push(m); for (let v = 0; v < 2; v++) { m.uniforms.s.value = 0.17 + v * 0.55; mark.texture.generateMipmaps = i === list.length - 1 && v === 1; draw(renderer, m, mark, i * 2 + v); } });
  }
  for (const m of spent) m.dispose(); renderer.setRenderTarget(...old); renderer.shadowMap.autoUpdate = shadow; renderer.autoClear = clear;
  bakery.ms += performance.now() - start; bakery.layers = names.length; bakery.bytes = Math.round((room * size * size * 8 + (mark ? mark.depth * 256 * 256 * 4 : 0)) * 4 / 3); bakery.version++; return true;
}
export function bakeryQuality(q) { q = Math.max(0, Math.min(3, Math.round(q))); if (q === bakery.quality) return; bakery.quality = q; releaseBakery(); }
export function releaseBakery() { for (const t of [hgt, msk, mark, scratch]) t?.dispose(); hgt = msk = mark = scratch = null; room = 0; done.clear(); for (const k of Object.keys(TEX)) TEX[k].value = blank(); }
