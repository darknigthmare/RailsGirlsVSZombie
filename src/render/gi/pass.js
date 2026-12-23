// Passe plein écran minimale : un triangle, une matière brute, une cible.
import * as T from 'three';

const geometry = new T.BufferGeometry(); geometry.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)); geometry.setAttribute('uv', new T.BufferAttribute(new Float32Array([0, 0, 2, 0, 0, 2]), 2));
const scene = new T.Scene(), camera = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), mesh = new T.Mesh(geometry); mesh.frustumCulled = false; mesh.onBeforeRender = () => {}; scene.add(mesh); scene.matrixWorldAutoUpdate = false;
const HEAD = 'precision highp float;precision highp int;precision highp sampler2D;precision highp sampler3D;precision highp sampler2DArray;precision highp usampler2D;\n';

export function pass(uniforms, fragment, extra = {}) {
  const u = {}; for (const [k, v] of Object.entries(uniforms)) u[k] = v && typeof v === 'object' && 'value' in v ? v : { value: v };
  return new T.RawShaderMaterial({ glslVersion: T.GLSL3, uniforms: u, depthTest: false, depthWrite: false, blending: T.NoBlending, vertexShader: 'in vec3 position;in vec2 uv;out vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position,1.);}', fragmentShader: `${HEAD}in vec2 vUv;layout(location=0) out vec4 o;\n${fragment}`, ...extra });
}
export const counter = { passes: 0 };
export function draw(renderer, material, target, layer = 0) {
  const auto = renderer.autoClear, shadow = renderer.shadowMap.autoUpdate; renderer.autoClear = false; renderer.shadowMap.autoUpdate = false; mesh.material = material; counter.passes++; renderer.setRenderTarget(target, layer); renderer.render(scene, camera); renderer.autoClear = auto; renderer.shadowMap.autoUpdate = shadow;
}
export const rt = (w, h, o = {}) => new T.WebGLRenderTarget(Math.max(1, Math.round(w)), Math.max(1, Math.round(h)), { type: T.HalfFloatType, depthBuffer: false, minFilter: T.LinearFilter, magFilter: T.LinearFilter, ...o });
