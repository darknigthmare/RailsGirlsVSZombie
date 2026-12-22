// Ashley et Raven : corps anime adulte sculpté, trois tons, contour, reflets de cheveux, tissus et cheveux souples.
import * as T from 'three';
import { sculpt, rig } from './sculpt.js';
import { G, FOG } from './env.js';
import { Kit } from './kit.js';

const ramp = new T.DataTexture(new Uint8Array([70, 70, 150, 255, 255, 255]), 6, 1, T.RedFormat); ramp.minFilter = ramp.magFilter = T.NearestFilter; ramp.needsUpdate = true;

export const LOOKS = {
  Ashley: { skin: 0xf0c4ab, hair: 0xe8c06a, tip: 0xff6fb0, eye: '#2f8f86', h: 1.0, lash: '#4a2a22' },
  Raven: { skin: 0xeccbbd, hair: 0x1c1b26, tip: 0x3a2140, eye: '#a3283f', h: 1.055, lash: '#0d0c12' }
};
// main, trim, jambes, bottes, gants : la même base couverte, déclinée par style.
export const OUTFITS = {
  Tactical: { Ashley: [0x6d7050, 0xd67fa6, 0x3c4034, 0x26231f, 0x2a2a2c], Raven: [0x24262d, 0x7a1f33, 0x1b1c22, 0x101116, 0x15161b], vest: 1, trousers: 1 },
  Glamour: { Ashley: [0xd4588f, 0xfff0f6, 0x2b2028, 0x3b1626, 0xfff0f6], Raven: [0x3a1024, 0xd9b26a, 0x17131b, 0x120d14, 0x1b1118], corset: 1, skirt: 0.3 },
  Cyber: { Ashley: [0x272b3c, 0x58e6ff, 0x1c2030, 0x11131c, 0x58e6ff], Raven: [0x16161f, 0xff2f63, 0x12121a, 0x0b0b10, 0xff2f63], lines: 1, trousers: 1 },
  Gothic: { Ashley: [0x2a1d2c, 0xc85a86, 0x1c161f, 0x140f16, 0x201822], Raven: [0x17141b, 0x9a2140, 0x141118, 0x0c0a0f, 0x151218], corset: 1, coat: 1, trousers: 1 },
  Maid: { Ashley: [0x23232c, 0xf6f2ee, 0x23202a, 0x18161c, 0xf6f2ee], Raven: [0x19181f, 0xf0ebea, 0x17151b, 0x0f0e12, 0xf0ebea], skirt: 0.36, apron: 1 },
  Summer: { Ashley: [0xff7fa9, 0xffe9a8, 0xf0c4ab, 0xf2ead8, 0xf0c4ab], Raven: [0x20222c, 0xb92b48, 0xeccbbd, 0x24222b, 0xeccbbd], bare: 1, skirt: 0.24, wrap: 1 }
};

// Les pièces de tenue sont résolues au pixel : bords francs et coutures dessinées, sans dépendre du maillage.
function partMap(parts) {
  const data = new Float32Array(parts.length * 12), c = new T.Color(); parts.forEach((p, i) => { c.set(p.color); data.set([...p.a, p.ra, ...p.b, p.rb, c.r, c.g, c.b, p.s ?? 1], i * 12); });
  const t = new T.DataTexture(data, 3, parts.length, T.RGBAFormat, T.FloatType); t.needsUpdate = true; return t;
}
const PARTS = `uniform sampler2D uParts;
vec3 cloth(vec3 p){float b1=9.,b2=9.;vec3 c1=vec3(0.),c2=vec3(0.);int n=textureSize(uParts,0).y;for(int i=0;i<n;i++){vec4 A=texelFetch(uParts,ivec2(0,i),0),B=texelFetch(uParts,ivec2(1,i),0),C=texelFetch(uParts,ivec2(2,i),0);vec3 q=p-A.xyz,b=B.xyz-A.xyz;float h=clamp(dot(q,b)/max(dot(b,b),1e-8),0.,1.);vec3 d=q-b*h;d.z/=C.w;float e=(length(d)-mix(A.w,B.w,h))*min(1.,C.w);
if(e<b1){if(distance(C.rgb,c1)>.004){b2=b1;c2=c1;}b1=e;c1=C.rgb;}else if(e<b2&&distance(C.rgb,c1)>.004){b2=e;c2=C.rgb;}}
float w=b2-b1,f=max(fwidth(w),1e-5);return mix(c1*.32,c1,smoothstep(.0011,.0011+f*1.5,w));}`;

function toon({ color = 0xffffff, vertexColors = false, face = null, parts = null, hair = false, emissive = 0, sway = null, side = T.FrontSide, gloss = 0 } = {}) {
  const m = new T.MeshToonMaterial({ color, vertexColors, gradientMap: ramp, side });
  if (emissive) m.emissive.set(emissive);
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, G, { uParts: { value: parts }, uFace: { value: face }, uSway: { value: sway } });
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nvarying vec3 vO,vW,vNo;varying vec2 vH;${sway ? 'uniform vec4 uSway;uniform float uTime;' : ''}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\nvO=position;vNo=normal;vH=uv;${sway ? `{float q=uv.y*uv.y;transformed.x+=uSway.x*q*.55+sin(uTime*2.1+position.x*9.+uv.y*3.)*.012*q*uSway.w;transformed.z+=uSway.z*q*.5+cos(uTime*1.7+position.x*13.)*.012*q*uSway.w;transformed.y+=(abs(uSway.x)*.22+uSway.y)*q;}` : ''}`)
      .replace('#include <project_vertex>', '#include <project_vertex>\nvW=(modelMatrix*vec4(transformed,1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vO,vW,vNo;varying vec2 vH;uniform sampler2D uFace;uniform float uWet;${FOG}${parts ? PARTS : ''}`)
      .replace('#include <color_fragment>', `#include <color_fragment>\n${parts ? 'diffuseColor.rgb=cloth(vO);' : ''}${face ? 'if(vNo.z>.12&&vO.y>1.5&&vO.y<1.75&&abs(vO.x)<.1){vec4 f=texture2D(uFace,vec2(vO.x/.2+.5,(vO.y-1.5)/.2));diffuseColor.rgb=mix(diffuseColor.rgb,pow(f.rgb,vec3(2.2)),f.a);}' : ''}`)
      .replace('#include <fog_fragment>', '')
      .replace('#include <opaque_fragment>', `
        vec3 V=normalize(vViewPosition);float ndv=max(dot(normal,V),0.);
        vec3 sunV=normalize((viewMatrix*vec4(uSunDir,0.)).xyz);
        float rim=smoothstep(.62,.80,1.-ndv)*(.35+.65*smoothstep(-.25,.35,dot(normal,sunV)));
        outgoingLight+=rim*(uFogSun*.62+uFogTint*.7)*(.3+diffuseColor.rgb*1.2);
        ${hair ? 'float band=smoothstep(.10,.0,abs(vH.y-.23-.05*sin(vH.x*38.)))+.55*smoothstep(.07,.0,abs(vH.y-.52-.05*sin(vH.x*38.+2.)));outgoingLight+=band*smoothstep(.2,.8,ndv)*(diffuseColor.rgb*.9+.12)*(length(uFogSun)*.4+.25);' : ''}
        ${gloss ? `{vec3 Hh=normalize(V+sunV);outgoingLight+=smoothstep(.80,.88,max(dot(normal,Hh),0.))*uFogSun*${gloss.toFixed(2)};}` : ''}
        outgoingLight=mix(outgoingLight,outgoingLight*outgoingLight*1.3+outgoingLight*.55,uWet*.2);
        #include <opaque_fragment>\ngl_FragColor.rgb=airFog(gl_FragColor.rgb,vW,cameraPosition);`);
  };
  m.customProgramCacheKey = () => ['toon', !!face, !!parts, hair, !!sway, gloss].join();
  return m;
}
function outline(width, sway) {
  const m = new T.MeshBasicMaterial({ color: 0x120a12, side: T.BackSide });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, G, { uSway: { value: sway } });
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${sway ? 'uniform vec4 uSway;uniform float uTime;' : ''}`)
      .replace('#include <begin_vertex>', `vec3 transformed=position+normal*${width.toFixed(4)};${sway ? 'float q=uv.y*uv.y;transformed.x+=uSway.x*q*.55+sin(uTime*2.1+position.x*9.+uv.y*3.)*.012*q*uSway.w;transformed.z+=uSway.z*q*.5+cos(uTime*1.7+position.x*13.)*.012*q*uSway.w;transformed.y+=(abs(uSway.x)*.22+uSway.y)*q;' : ''}`);
  };
  m.customProgramCacheKey = () => 'line' + width + !!sway; return m;
}

function faceTexture(look) {
  const c = document.createElement('canvas'); c.width = c.height = 1024; const x = c.getContext('2d'); x.clearRect(0, 0, 1024, 1024);
  const map = m => m * 5120; // 0,2 m → 1024 px
  for (const s of [-1, 1]) {
    const ex = 512 + s * map(0.0365), ey = 512 - map(0.008); x.save(); x.translate(ex, ey); x.scale(s * 1.2, 1.32);
    // Blanc, iris, paupières : yeux d'adulte, allongés.
    x.beginPath(); x.moveTo(-68, 14); x.quadraticCurveTo(-20, -52, 46, -40); x.quadraticCurveTo(82, -26, 86, -4); x.quadraticCurveTo(40, 40, -20, 36); x.closePath(); x.fillStyle = '#f6eff0'; x.fill(); x.save(); x.clip();
    const g = x.createRadialGradient(8, 12, 4, 8, -4, 48); g.addColorStop(0, '#dffaf4'); g.addColorStop(0.35, look.eye); g.addColorStop(1, '#120d14'); x.fillStyle = g; x.beginPath(); x.ellipse(8, -4, 35, 45, 0, 0, 7); x.fill();
    x.fillStyle = '#0b080c'; x.beginPath(); x.ellipse(8, -4, 14, 20, 0, 0, 7); x.fill(); x.fillStyle = 'rgba(20,8,20,.35)'; x.fillRect(-90, -60, 190, 34); x.fillStyle = '#fff'; x.beginPath(); x.ellipse(-5, -20, 10, 13, 0, 0, 7); x.ellipse(22, 14, 5, 6, 0, 0, 7); x.fill(); x.restore();
    x.strokeStyle = look.lash; x.lineCap = 'round'; x.lineWidth = 15; x.beginPath(); x.moveTo(-72, 14); x.quadraticCurveTo(-20, -56, 46, -44); x.quadraticCurveTo(84, -30, 104, -16); x.stroke(); x.lineWidth = 5; x.beginPath(); x.moveTo(-14, 38); x.quadraticCurveTo(44, 42, 84, 2); x.stroke(); x.globalAlpha = 0.5; x.beginPath(); x.moveTo(-50, -24); x.quadraticCurveTo(0, -76, 70, -58); x.stroke(); x.globalAlpha = 1;
    x.lineWidth = 11; x.beginPath(); x.moveTo(-62, -98); x.quadraticCurveTo(10, -128, 94, -92); x.stroke(); x.fillStyle = 'rgba(235,110,110,.16)'; x.beginPath(); x.ellipse(40, 92, 58, 26, 0, 0, 7); x.fill(); x.restore();
  }
  x.strokeStyle = 'rgba(150,60,60,.65)'; x.lineWidth = 6; x.lineCap = 'round'; x.beginPath(); x.moveTo(506, 742); x.quadraticCurveTo(516, 750, 528, 742); x.stroke();
  x.fillStyle = '#b8505c'; x.beginPath(); x.moveTo(456, 832); x.quadraticCurveTo(496, 814, 512, 822); x.quadraticCurveTo(528, 814, 568, 828); x.quadraticCurveTo(520, 868, 456, 832); x.fill(); x.strokeStyle = '#5c1f2a'; x.lineWidth = 5; x.beginPath(); x.moveTo(450, 831); x.quadraticCurveTo(514, 842, 574, 824); x.stroke();
  const t = new T.CanvasTexture(c); t.colorSpace = T.NoColorSpace; t.anisotropy = 8; return t;
}

const P = (bone, color, a, b, ra, rb = ra, k = 0.03, s = 1) => ({ bone, color, a, b, ra, rb, k, s });
function buildBody(look, style, colors) {
  const [main, trim, leg, boot, glove] = colors, skin = look.skin, top = style.bare ? main : main;
  const J = { hips: [null, 0, 0.93, 0], spine: ['hips', 0, 1.06, 0.005], chest: ['spine', 0, 1.22, 0.005], head: ['chest', 0, 1.47, -0.005] };
  const parts = [
    P('hips', style.trousers ? leg : main, [-0.062, 0.915, -0.012], [0.062, 0.915, -0.012], 0.106, 0.106, 0.07, 0.95), P('hips', style.trousers ? leg : main, [0, 0.98, 0], [0, 1.02, 0.002], 0.096, 0.085, 0.06, 0.82),
    P('spine', style.bare ? skin : top, [0, 1.06, 0.004], [0, 1.11, 0.006], 0.077, 0.08, 0.05, 0.8), P('chest', top, [-0.03, 1.2, 0.004], [0.03, 1.2, 0.004], 0.094, 0.094, 0.05, 0.84),
    P('chest', top, [-0.058, 1.265, 0.052], [-0.064, 1.255, 0.066], 0.062, 0.058, 0.045), P('chest', top, [0.058, 1.265, 0.052], [0.064, 1.255, 0.066], 0.062, 0.058, 0.045),
    P('chest', style.bare ? skin : top, [-0.12, 1.375, -0.006], [0.12, 1.375, -0.006], 0.044, 0.044, 0.06), P('chest', style.bare ? skin : top, [-0.05, 1.33, -0.02], [0.05, 1.33, -0.02], 0.07, 0.07, 0.05, 0.75),
    P('chest', skin, [0, 1.38, -0.014], [0, 1.47, -0.008], 0.042, 0.033, 0.035), P('head', skin, [0, 1.47, -0.008], [0, 1.54, -0.002], 0.033, 0.034, 0.02),
    P('head', skin, [0, 1.632, -0.012], [0, 1.65, -0.006], 0.09, 0.09, 0.03), P('head', skin, [0, 1.585, 0.026], [0, 1.547, 0.05], 0.062, 0.02, 0.05), P('head', skin, [0, 1.6, 0.082], [0, 1.588, 0.089], 0.006, 0.007, 0.012)
  ];
  for (const [n, s] of [['L', -1], ['R', 1]]) {
    const S = [s * 0.158, 1.372, -0.006], E = [s * 0.215, 1.12, -0.02], W = [s * 0.245, 0.89, 0.03];
    J['arm' + n] = ['chest', ...S]; J['fore' + n] = ['arm' + n, ...E]; J['hand' + n] = ['fore' + n, ...W]; J['leg' + n] = ['hips', s * 0.082, 0.9, 0]; J['shin' + n] = ['leg' + n, s * 0.092, 0.49, 0.008];
    const sleeve = style.bare ? skin : main;
    parts.push(P('arm' + n, sleeve, S, [s * 0.2, 1.2, -0.016], 0.046, 0.037, 0.025), P('arm' + n, style.vest || style.coat || style.lines ? sleeve : skin, [s * 0.202, 1.19, -0.016], E, 0.035, 0.032, 0.012),
      P('fore' + n, style.coat || style.lines ? sleeve : skin, E, [s * 0.236, 0.96, 0.016], 0.034, 0.026, 0.012), P('fore' + n, glove, [s * 0.234, 0.98, 0.012], W, 0.029, 0.026, 0.01), P('hand' + n, glove, W, [s * 0.248, 0.83, 0.042], 0.027, 0.03, 0.015, 0.7));
    for (let f = 0; f < 4; f++) parts.push(P('hand' + n, glove, [s * 0.248 + (f - 1.5) * 0.013, 0.82, 0.045], [s * 0.248 + (f - 1.5) * 0.014, 0.768, 0.066], 0.0095, 0.007, 0.006));
    parts.push(P('hand' + n, glove, [s * 0.222, 0.86, 0.045], [s * 0.208, 0.815, 0.068], 0.011, 0.008, 0.01));
    const lx = s * 0.082, kx = s * 0.092;
    parts.push(P('leg' + n, style.trousers ? leg : (style.bare ? skin : leg), [lx, 0.88, -0.004], [kx, 0.52, 0.01], 0.089, 0.053, 0.03), P('shin' + n, style.trousers || !style.bare ? leg : skin, [kx, 0.49, 0.008], [s * 0.094, 0.3, -0.012], 0.051, 0.05, 0.02),
      P('shin' + n, boot, [s * 0.094, 0.4, -0.006], [s * 0.095, 0.13, -0.008], 0.058, 0.042, 0.008), P('shin' + n, boot, [s * 0.095, 0.075, -0.03], [s * 0.1, 0.045, 0.12], 0.045, 0.032, 0.03), P('shin' + n, trim, [s * 0.094, 0.405, -0.006], [s * 0.094, 0.395, -0.006], 0.061, 0.061, 0.004));
    if (style.vest) parts.push(P('leg' + n, boot, [s * 0.15, 0.78, 0], [s * 0.15, 0.7, 0], 0.036, 0.034, 0.01), P('shin' + n, glove, [kx, 0.52, 0.045], [kx, 0.47, 0.045], 0.04, 0.036, 0.008));
    if (style.coat) parts.push(P('arm' + n, trim, [s * 0.165, 1.392, -0.006], [s * 0.185, 1.35, -0.008], 0.058, 0.055, 0.008));
  }
  if (style.vest) parts.push(P('chest', 0x2c2d2b, [-0.045, 1.2, -0.004], [0.045, 1.2, -0.004], 0.1, 0.1, 0.02, 0.9), P('chest', 0x2c2d2b, [-0.058, 1.262, 0.05], [-0.063, 1.252, 0.066], 0.066, 0.063, 0.03), P('chest', 0x2c2d2b, [0.058, 1.262, 0.05], [0.063, 1.252, 0.066], 0.066, 0.063, 0.03), P('chest', 0x2c2d2b, [-0.075, 1.31, 0.03], [-0.085, 1.39, -0.005], 0.03, 0.036, 0.01), P('chest', 0x2c2d2b, [0.075, 1.31, 0.03], [0.085, 1.39, -0.005], 0.03, 0.036, 0.01), P('chest', 0x2c2d2b, [-0.03, 1.2, -0.09], [0.03, 1.2, -0.09], 0.045, 0.045, 0.02), P('hips', 0x211d18, [-0.05, 1.0, 0], [0.05, 1.0, 0], 0.1, 0.1, 0.006, 0.9));
  if (style.corset) parts.push(P('spine', trim, [0, 1.03, 0.003], [0, 1.045, 0.003], 0.094, 0.09, 0.004, 0.85), P('spine', main, [0, 1.06, 0.004], [0, 1.15, 0.006], 0.084, 0.092, 0.02, 0.84));
  if (!style.trousers && !style.wrap) parts.push(P('hips', trim, [-0.01, 1.01, 0], [0.01, 1.01, 0], 0.095, 0.095, 0.006, 0.86));
  return { parts, J };
}

function lock(points, width, { flat = 0.45, seg = 18, tip = 0.04, twist = 0, full = 0.35 } = {}) {
  const curve = new T.CatmullRomCurve3(points.map(p => new T.Vector3(...p))), pos = [], nor = [], uv = [], idx = [], N = 7;
  const frames = curve.computeFrenetFrames(seg, false), ref = new T.Vector3(0, 0, 1);
  for (let i = 0; i <= seg; i++) {
    const t = i / seg, c = curve.getPointAt(t), tan = frames.tangents[i], side = new T.Vector3().crossVectors(tan, ref).normalize(), out = new T.Vector3().crossVectors(side, tan).normalize();
    if (twist) { side.applyAxisAngle(tan, twist * t); out.applyAxisAngle(tan, twist * t); }
    const w = width * (t < full ? 0.55 + 0.45 * Math.sin(t / full * Math.PI / 2) : tip + (1 - tip) * Math.cos((t - full) / (1 - full) * Math.PI / 2));
    for (let j = 0; j < N; j++) { const a = j / N * Math.PI * 2, cs = Math.cos(a), sn = Math.sin(a), p = c.clone().addScaledVector(side, cs * w).addScaledVector(out, sn * w * flat), n = side.clone().multiplyScalar(cs * flat).addScaledVector(out, sn).normalize(); pos.push(p.x, p.y, p.z); nor.push(n.x, n.y, n.z); uv.push(j / N + points[0][0] * 3, t); }
  }
  for (let i = 0; i < seg; i++) for (let j = 0; j < N; j++) { const a = i * N + j, b = i * N + (j + 1) % N; idx.push(a, a + N, b, b, a + N, b + N); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); return g;
}

function hairKit(hero) {
  const still = [], loose = [], r = Math.random; let seed = 5; const R = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const Y = 1.64;
  // Calotte : mèches plaquées du front vers l'arrière.
  for (let i = 0; i < 26; i++) {
    const a = (i / 25 - 0.5) * 2, x = Math.sin(a * 1.45) * 0.097, up = Math.cos(a * 1.45) * 0.1, back = hero === 'Ashley';
    still.push(lock([[x * 0.72, Y + up * 0.78 + 0.012, 0.062], [x * 1.0, Y + up + 0.014, 0.0], [x * 1.02, Y + up * 0.72 + 0.006, -0.075], back ? [x * 0.35, Y + 0.035 + up * 0.18, -0.118] : [x * 0.95, Y - 0.04, -0.105]], 0.021, { flat: 0.5, seg: 10, tip: 0.5 }));
  }
  if (hero !== 'Ashley') for (let i = 0; i < 13; i++) { const a = (i / 12 - 0.5) * 3.0; still.push(lock([[Math.sin(a) * 0.09, Y + 0.05, -Math.cos(a) * 0.09], [Math.sin(a) * 0.105, Y - 0.05, -Math.cos(a) * 0.105], [Math.sin(a) * 0.1, Y - 0.14, -Math.cos(a) * 0.09]], 0.03, { flat: 0.4, seg: 8, tip: 0.6 })); }
  else for (let i = 0; i < 11; i++) { const a = (i / 10 - 0.5) * 2.7; still.push(lock([[Math.sin(a) * 0.088, Y - 0.085, -Math.cos(a) * 0.078], [Math.sin(a) * 0.1, Y - 0.01, -Math.cos(a) * 0.1], [Math.sin(a) * 0.05, Y + 0.05, -0.118]], 0.022, { flat: 0.45, seg: 8, tip: 0.5 })); }
  // Frange et mèches de visage.
  for (const [x, l, s] of [[-0.066, 0.1, -0.02], [-0.042, 0.085, -0.012], [-0.018, 0.075, -0.012], [0.008, 0.07, 0.012], [0.032, 0.085, 0.016], [0.06, 0.1, 0.02]]) still.push(lock([[x * 0.6, Y + 0.098, 0.045], [x, Y + 0.075, 0.088], [x + s * 0.6, Y + 0.075 - l * 0.6, 0.103], [x + s * 1.6, Y + 0.075 - l, 0.094]], 0.018, { flat: 0.4, seg: 10 }));
  for (const s of [-1, 1]) loose.push(lock([[s * 0.07, Y + 0.07, 0.055], [s * 0.1, Y - 0.01, 0.055], [s * 0.103, Y - 0.12, 0.05], [s * 0.088, Y - (hero === 'Ashley' ? 0.2 : 0.3), 0.06]], 0.015, { flat: 0.45 }));
  if (hero === 'Ashley') {
    // Queue haute.
    for (let i = 0; i < 30; i++) { const a = i / 30 * 6.283, q = 0.3 + R() * 0.7, ox = Math.cos(a) * q, oz = Math.sin(a) * q, l = 0.56 + R() * 0.2; loose.push(lock([[ox * 0.018, Y + 0.068, -0.115 + oz * 0.018], [ox * 0.05, Y + 0.105 + oz * 0.02, -0.19 + oz * 0.035], [ox * 0.085, Y - 0.06, -0.26 + oz * 0.055], [ox * 0.095, Y - l * 0.62, -0.245 + oz * 0.06], [ox * 0.05 + (R() - 0.5) * 0.05, Y - l, -0.2 + oz * 0.05]], 0.022, { flat: 0.6, seg: 22, twist: (R() - 0.5) * 1.5 })); }
  } else for (let i = 0; i < 38; i++) { const a = (i / 37 - 0.5) * 2.7, row = i % 2, l = 0.72 + R() * 0.16, X = Math.sin(a), Z = -Math.cos(a); loose.push(lock([[X * 0.075, Y + 0.02, Z * 0.085], [X * 0.108, Y - 0.12, Z * 0.115 - 0.004], [X * 0.135, Y - 0.34, Z * 0.11 - 0.06 - row * 0.02], [X * 0.14 + (R() - 0.5) * 0.03, Y - 0.56, Z * 0.09 - 0.085 - row * 0.02], [X * 0.11 + (R() - 0.5) * 0.06, Y - l, -0.12 - row * 0.03]], 0.027, { flat: 0.45, seg: 22, twist: (R() - 0.5) * 0.8 })); }
  return { still, loose };
}
const merged = (list, material, line, swayable) => { const k = new Kit(); for (const g of list) k.add(g, material); const g = k.build(); const base = g.children[0]; const o = new T.Mesh(base.geometry, line); o.frustumCulled = base.frustumCulled = false; g.add(o); return g; };

function skirt(length, color, sway, { coat = false, wrap = false, apron } = {}) {
  const N = 96, M = 12, pos = [], uv = [], idx = [], a0 = coat ? 0.62 : 0, a1 = coat ? 6.283 - 0.62 : 6.283;
  for (let i = 0; i <= M; i++) for (let j = 0; j <= N; j++) {
    const t = i / M, a = a0 + (a1 - a0) * j / N, fold = Math.sin(a * (wrap ? 7 : 13)) * 0.02 * t, r = (coat ? 0.105 + t * 0.15 : 0.1 + Math.pow(t, 0.7) * (0.055 + length * 0.26)) + fold, l = length * (wrap ? 0.75 + 0.35 * Math.sin(a + 0.6) : 1);
    pos.push(Math.sin(a) * r, 1.0 - t * l + (coat ? 0 : fold * 0.3), Math.cos(a) * r * 0.92); uv.push(j / N, t);
  }
  for (let i = 0; i < M; i++) for (let j = 0; j < N; j++) { const a = i * (N + 1) + j; idx.push(a, a + N + 1, a + 1, a + 1, a + N + 1, a + N + 2); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  const m = new T.Mesh(g, toon({ color, sway, side: T.DoubleSide })); m.castShadow = true; m.frustumCulled = false; return m;
}

export class Pilot {
  constructor(scene) { this.root = new T.Group(); this.scene = scene; scene.add(this.root); this.sway = new T.Vector4(0, 0, 0, 1); this.cloth = new T.Vector4(0, 0, 0, 1); this.v = { x: 0, z: 0, cx: 0, cz: 0 }; this.motion = 1; this.lean = 0; this.kick = 0; this.cache = new Map(); }

  dress(hero, outfit) {
    const key = hero + outfit; if (this.key === key) return; this.key = key;
    if (this.model) this.root.remove(this.model.group);
    if (!this.cache.has(key)) this.cache.set(key, this.create(hero, outfit));
    this.model = this.cache.get(key); this.root.add(this.model.group);
  }
  create(hero, outfit) {
    const look = LOOKS[hero], style = OUTFITS[outfit], colors = style[hero], { parts, J } = buildBody(look, style, colors), names = Object.keys(J);
    const geometry = sculpt(parts, names, { cell: 0.0105 }); geometry.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(geometry.attributes.position.count * 2), 2));
    const r = rig(J), skeleton = new T.Skeleton(r.list), group = new T.Group();
    const mesh = new T.SkinnedMesh(geometry, toon({ parts: partMap(parts), face: faceTexture(look), gloss: ['Cyber', 'Glamour', 'Gothic'].includes(outfit) ? 0.5 : 0.16 })); mesh.add(r.root); mesh.bind(skeleton); mesh.castShadow = true; mesh.frustumCulled = false;
    const line = new T.SkinnedMesh(geometry, outline(0.0032)); line.bind(skeleton, mesh.bindMatrix); line.frustumCulled = false;
    group.add(mesh, line);
    const head = new T.Group(); head.position.set(0, -1.47, 0.005); r.bones.head.add(head);
    const hair = hairKit(hero), hm = toon({ color: look.hair, hair: true });
    const sm = toon({ color: look.hair, hair: true, sway: this.sway });
    const tip = new T.Color(look.tip), base = sm.onBeforeCompile; sm.onBeforeCompile = s => { base(s); s.fragmentShader = s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>\ndiffuseColor.rgb=mix(diffuseColor.rgb,vec3(${tip.r.toFixed(3)},${tip.g.toFixed(3)},${tip.b.toFixed(3)}),smoothstep(.55,.9,vH.y));`); }; sm.customProgramCacheKey = () => 'hair' + hero;
    head.add(merged(hair.still, hm, outline(0.0024)), merged(hair.loose, sm, outline(0.0024, this.sway)));
    const k = new Kit(), trim = toon({ color: colors[1], gloss: 0.4 }), dark = toon({ color: 0x1a181d, gloss: 0.5 }), lens = toon({ color: hero === 'Ashley' ? 0xff8fc0 : 0x7a1f33, gloss: 1.4 });
    if (hero === 'Ashley') { k.add(new T.TorusGeometry(0.03, 0.013, 8, 20), trim, 0, 1.708, -0.128, 0.5, 0, 0); for (const s of [-1, 1]) { k.add(new T.TorusGeometry(0.031, 0.0055, 8, 22), dark, s * 0.038, 1.722, 0.098, -0.6, s * 0.25, 0); k.add(new T.SphereGeometry(0.031, 14, 8), lens, s * 0.038, 1.722, 0.1, -0.6, s * 0.25, 0, 1, 1, 0.35); } k.add(new T.TorusGeometry(0.1015, 0.008, 6, 40), dark, 0, 1.695, -0.01, Math.PI / 2 - 0.25, 0, 0, 1, 1.05, 1.6); }
    if (outfit === 'Maid') { for (let i = -5; i <= 5; i++) k.add(new T.SphereGeometry(0.017, 8, 6), trim, i * 0.016, 1.748 - i * i * 0.0011, 0.03, 0, 0, 0, 1, 1.2, 0.5); }
    // Casque audio de tourelle : même objet pour toutes.
    for (const s of [-1, 1]) { k.rod(dark, 0.03, 0.025, s * 0.103, 1.625, -0.008, 0, 0, Math.PI / 2, 0.03, 18); k.rod(trim, 0.018, 0.03, s * 0.106, 1.625, -0.008, 0, 0, Math.PI / 2, 0.018, 14); }
    k.tube(dark, [[-0.105, 1.62, 0.01], [-0.085, 1.57, 0.075], [-0.05, 1.556, 0.092]], 0.004, 10);
    head.add(k.build());
    const hips = new T.Group(); hips.position.set(0, -0.93, 0); r.bones.hips.add(hips);
    if (style.skirt) hips.add(skirt(style.skirt, style.wrap ? colors[1] : colors[0], this.cloth, { wrap: style.wrap }));
    if (style.skirt && !style.wrap) hips.add(Object.assign(skirt(style.skirt + 0.025, colors[1], this.cloth), { renderOrder: 0 })), hips.children.at(-1).scale.set(0.95, 1, 0.95);
    if (style.coat) hips.add(skirt(0.72, colors[0], this.cloth, { coat: true }));
    const bow = new Kit();
    if (style.apron || outfit === 'Glamour') { for (const s of [-1, 1]) { bow.add(new T.SphereGeometry(0.06, 14, 8), trim, s * 0.062, 1.03, -0.105, 0, 0, s * 0.35, 1.05, 0.6, 0.35); bow.add(lock([[s * 0.012, 1.02, -0.11], [s * 0.035, 0.92, -0.15], [s * 0.05, 0.8, -0.17]], 0.022, { flat: 0.2, tip: 0.8 }), trim); } bow.add(new T.SphereGeometry(0.022, 10, 8), trim, 0, 1.03, -0.12); hips.add(bow.build()); }
    if (style.lines) { const spineGroup = new T.Group(); spineGroup.position.set(0, -1.22, -0.005); r.bones.chest.add(spineGroup); const l = new Kit(), gl = new T.MeshBasicMaterial({ color: new T.Color(colors[1]).multiplyScalar(4) }); l.tube(gl, [[0, 1.4, -0.088], [0, 1.3, -0.1], [0, 1.18, -0.092], [0, 1.08, -0.074]], 0.005, 12); for (const s of [-1, 1]) l.tube(gl, [[0, 1.35, -0.096], [s * 0.05, 1.31, -0.095], [s * 0.095, 1.24, -0.05]], 0.0035, 12); spineGroup.add(l.build()); }
    if (style.vest) { const g = new T.Group(); g.position.set(0, -1.22, -0.005); r.bones.chest.add(g); const l = new Kit(), pouch = toon({ color: 0x3f4038 }), strap = toon({ color: 0x1b1b1c }); for (const x of [-0.055, 0.055]) { l.box(strap, 0.024, 0.24, 0.012, x, 1.29, -0.118, 0.06); } for (const x of [-0.07, 0, 0.07]) l.box(pouch, 0.055, 0.075, 0.03, x, 1.145, 0.098 - Math.abs(x) * 0.28, 0, x * 5, 0, 0.008); l.box(trim, 0.045, 0.022, 0.006, -0.066, 1.292, 0.106, -0.42, -0.2, 0); l.box(pouch, 0.13, 0.1, 0.045, 0, 1.2, -0.142, 0, 0, 0, 0.012); l.box(trim, 0.05, 0.028, 0.006, 0, 1.31, -0.13); l.rod(strap, 0.006, 0.2, 0.075, 1.36, -0.13, 0.1, 0, 0, 0.003, 6); g.add(l.build()); }
    group.scale.setScalar(look.h); group.rotation.y = Math.PI;
    const b = r.bones; b.head.scale.setScalar(1.13); b.head.position.y -= 0.022; return { group, b, rest: b.hips.position.clone(), mesh };
  }

  // grip : positions monde des deux poignées de l'arme, pour que les mains y restent.
  update(dt, t, { velocity = 0, accel = 0, aimX = 0, aimY = 0, firing = false, wind = 0, idle = false } = {}) {
    if (!this.model) return; const m = this.motion, v = this.v, d = Math.min(dt, 0.033), b = this.model.b;
    const spring = (target, x, key, k, c) => { v[key] += (target - x) * k * d; v[key] *= Math.exp(-c * d); return x + v[key] * d; };
    const cl = (x, l) => Math.max(-l, Math.min(l, x));
    this.sway.x = cl(spring((velocity * 0.085 + wind * 0.12) * m, this.sway.x, 'x', 60, 5), 0.6) * (m ? 1 : 0); this.sway.z = cl(spring((firing ? -0.1 - 0.05 * Math.sin(t * 38) : -0.03) * m, this.sway.z, 'z', 60, 5), 0.4) * (m ? 1 : 0);
    this.cloth.x = cl(spring(velocity * 0.05 * m, this.cloth.x, 'cx', 70, 7), 0.3); this.cloth.z = cl(spring((firing ? -0.07 : 0) * m, this.cloth.z, 'cz', 70, 7), 0.25); this.sway.w = this.cloth.w = m * (0.6 + wind);
    this.lean += (cl(-velocity * 0.022, 0.16) * m - this.lean) * Math.min(1, d * 9); this.kick += ((firing ? 1 : 0) - this.kick) * Math.min(1, d * 14);
    const br = Math.sin(t * 1.9) * 0.012, shake = this.kick * Math.sin(t * 61) * 0.008 * m;
    if (idle) {
      b.hips.position.copy(this.model.rest); b.hips.rotation.set(0, 0.12, 0.055); b.spine.rotation.set(0.0, -0.04, -0.06); b.chest.rotation.set(br, -0.06, -0.03); b.head.rotation.set(0.03, 0.1 + Math.sin(t * 0.5) * 0.12, 0.06);
      b.armL.rotation.set(0.1, 0, 0.16); b.foreL.rotation.set(-0.15, 0, 0); b.armR.rotation.set(0.35, 0, 0.62); b.foreR.rotation.set(-0.2, 0.0, -1.75); b.handR.rotation.set(0, 0, -0.2); b.handL.rotation.set(0, 0, 0);
      b.legL.rotation.set(-0.12, 0, -0.1); b.shinL.rotation.x = 0.14; b.legR.rotation.set(0.02, 0, -0.01); b.shinR.rotation.x = 0.0; return;
    }
    b.hips.position.copy(this.model.rest); b.hips.position.y -= 0.035; b.hips.position.x = this.lean * 0.25; b.hips.rotation.set(0.12, aimX * 0.25, this.lean);
    b.spine.rotation.set(0.1 + br, aimX * 0.2, -this.lean * 0.6); b.chest.rotation.set(0.06 + shake + aimY * 0.2, aimX * 0.22, -this.lean * 0.5); b.head.rotation.set(-0.22 - aimY * 0.35 + shake, aimX * 0.4, -this.lean * 0.7);
    b.armL.rotation.set(-0.86 + shake, 0, 0.0); b.armR.rotation.set(-0.86 - shake, 0, 0.0); b.foreL.rotation.set(-0.62, 0.25, 0.28); b.foreR.rotation.set(-0.62, -0.25, -0.28); b.handL.rotation.set(-0.1, 0, 0); b.handR.rotation.set(-0.1, 0, 0);
    b.legL.rotation.set(-0.34, 0, -0.1); b.shinL.rotation.x = 0.36; b.legR.rotation.set(0.16, 0, 0.12); b.shinR.rotation.x = 0.12;
  }
}
