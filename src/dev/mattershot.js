// Planches de démonstration des matières et des outils de forme. Vues :
//   view=balls&names=skin,steel   une sphère et un cube par matière (sans names : page=0, 1, 2…)   view=bake&names=brick   le motif cuit, brut (hauteur, pente, ton, masque)
//   view=wall&names=brick,tile    murs et sols vus de biais   view=tools   formes dures   view=cloth   tissus et ruines   view=marks   décalcomanies
//   view=foe | machine | block    avant / après   view=joints   volume des articulations   view=lods   trois niveaux de détail
// Réglages : q (qualité), wet, rain, snow, ash, sand, frost, gore, day, fov, dist, yaw, cy, ly.
import * as T from 'three';
import { G } from '../render/env.js';
import { Sky, skyFor } from '../render/sky.js';
import { Post } from '../render/post.js';
import * as M from '../render/matter/index.js';
import { TEX } from '../render/matter/bake.js';
import { mattersDemo } from './matterdemo.js';

export default async function run(q) {
  const num = (k, d) => (q.has(k) ? Number(q.get(k)) : d), Q = num('q', 2), view = q.get('view') ?? 'balls', names = q.get('names')?.split(',');
  const renderer = new T.WebGLRenderer({ antialias: false }); renderer.toneMapping = T.NoToneMapping; renderer.outputColorSpace = T.LinearSRGBColorSpace; renderer.setSize(innerWidth, innerHeight); renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap; document.body.append(renderer.domElement);
  const scene = new T.Scene(), camera = new T.PerspectiveCamera(num('fov', 32), innerWidth / innerHeight, 0.05, 300), sky = new Sky(renderer, 0); sky.set(skyFor(num('day', 2))); sky.uniforms.uCover.value = 0.5; sky.uniforms.uDense.value = 1; scene.add(sky.dome); sky.render(true); scene.environment = sky.environment(); scene.environmentIntensity = 1.25;
  const sun = new T.DirectionalLight(0xffe2c4, 2.4), fill = new T.DirectionalLight(0xa9b8ff, 0.7); sun.position.set(-7, 9, 8); fill.position.set(8, 5, 6); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.01; Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 1, far: 40 }); scene.add(sun, fill, new T.HemisphereLight(0x9fb0e8, 0x4a3a44, 0.55));
  G.uFog.value = 0.001; G.uCloud.value = 0; for (const [k, u, d] of [['wet', 'uWet', 0], ['rain', 'uRain', 0], ['snow', 'uSnow', 0], ['ash', 'uAsh', 0], ['sand', 'uSand', 0], ['frost', 'uFrost', 0], ['damage', 'uDamage', 0]]) G[u].value = num(k, d); M.matterGore(num('gore', 3)); G.uTime.value = num('t', 3);
  const t0 = performance.now(); M.matterInit(renderer, Q); const bench = { cuisson: performance.now() - t0 }, stage = { scene, camera, renderer, num, names, Q, view, sun, bench }; await mattersDemo(stage); const t1 = performance.now(); M.matterUpdate(G.uTime.value); renderer.compile(scene, camera); bench.programmes = performance.now() - t1;
  if (view === 'bake') bakeView(renderer, names ?? Object.keys(M.PATTERNS).slice(0, 6));
  else { const post = new Post(renderer, scene, camera, 0); post.render(1 / 30, 1, G.uSunDir.value, 0); const gl = renderer.getContext(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); } // attend la fin du calcul : la capture n'a plus qu'à copier l'image
  if (q.has('bench')) { const gl = renderer.getContext(), px = new Uint8Array(4), f = () => { renderer.setRenderTarget(null); renderer.render(scene, camera); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); }; f(); const t = performance.now(); for (let i = 0; i < 4; i++) f(); bench.image = (performance.now() - t) / 4; }
  console.info(JSON.stringify({ ...bench, cuits: M.bakery.layers, Mo: M.bakery.bytes / 1048576 })); window.info = [renderer.info.render.calls, renderer.info.render.triangles, 'programmes', renderer.info.programs.length, ...Object.entries({ ...bench, Mo: M.bakery.bytes / 1048576 }).map(([k, v]) => `${k}=${v.toFixed(0)}`)]; window.done = true;
}
function bakeView(renderer, list) {
  const scene = new T.Scene(), cam = new T.OrthographicCamera(0, 16, 9, 0, -1, 1), s = Math.min(16 / list.length, 9 / 4);
  list.forEach((n, i) => { for (let k = 0; k < 4; k++) { const m = new T.ShaderMaterial({ uniforms: { ...TEX, l: { value: M.bakery.names.indexOf(n) }, k: { value: k } }, vertexShader: 'varying vec2 q;void main(){q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'precision highp sampler2DArray;uniform highp sampler2DArray tHgt,tMsk;uniform float l;uniform int k;varying vec2 q;void main(){vec2 u=q*1.5;vec4 a=texture(tHgt,vec3(u,l)),b=texture(tMsk,vec3(u,l));vec3 c=k==0?vec3(a.z):k==1?vec3(a.xy,.8):k==2?vec3(b.y,b.y,b.y):vec3(b.z,b.x,b.w);gl_FragColor=vec4(pow(c,vec3(k==1?1.:1.6)),1.);}' }), o = new T.Mesh(new T.PlaneGeometry(s * 0.98, s * 0.98), m); o.position.set((i + 0.5) * s, 9 - (k + 0.5) * s, 0); scene.add(o); } });
  renderer.setRenderTarget(null); renderer.render(scene, cam);
}
