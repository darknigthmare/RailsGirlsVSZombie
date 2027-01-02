// Vie de l'horizon d'un Grand Siège : nappes de brume étagées, vols d'oiseaux, explosions lointaines, convoi qui passe et tour qui s'effondre.
// Décor pur : aucun effet sur les règles. Tout suit l'heure de la partie, donc la même graine montre la même chose. Au calme, ni éclair ni secousse.
import * as T from 'three';
import { FOG, G } from '../../env.js';
import { NOISE } from '../../glsl.js';
import { facade } from './pieces.js';
import { lamp } from './forms.js';

const inst = (base, attrs, n) => { const g = new T.InstancedBufferGeometry().copy(base); for (const [k, [a, s]] of Object.entries(attrs)) g.setAttribute(k, new T.InstancedBufferAttribute(new Float32Array(a), s)); g.instanceCount = n; return g; };
const blend = { transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor };
const sheet = (geometry, uniforms, vertexShader, fragmentShader, more = blend) => { const m = new T.Mesh(geometry, new T.ShaderMaterial({ ...more, uniforms: { ...G, ...uniforms }, vertexShader, fragmentShader })); m.frustumCulled = false; m.renderOrder = 5; return m; };
// convoi : camions, train, avion, helico ou rien ; chute : ce qui s'effondre ; oiseaux : nombre.
const LIFE = {
  M001: ['camions', 'tour', 60], M002: ['helico', 'tour', 50], M003: ['camions', 'tour', 50], M004: ['helico', 'tour', 70], M005: ['camions', 'tour', 80], M006: ['avion', 'mat', 40], M007: ['train', 'aiguille', 60], M008: ['train', null, 34], M009: [null, null, 40], M010: ['camions', 'cheminee', 40],
  M011: ['helico', 'cheminee', 60], M012: [null, null, 0], M013: ['camions', 'tour', 50], M014: ['camions', 'mat', 90], M015: ['helico', 'aiguille', 90], M016: ['helico', 'aiguille', 40], M017: ['helico', 'fleche', 120], M018: ['helico', 'aiguille', 40], M019: ['camions', 'aiguille', 60], M020: ['helico', 'tour', 80]
};
const ease = t => { const k = Math.min(1, Math.max(0, t)); return k * k * k; };

export class Vista {
  constructor(d) {
    const { m, R } = d, deep = m.grand.depth, W = m.grand.width, open = !d.sky.indoor, [ride, fall, birds] = LIFE[d.id] ?? LIFE.M001; this.d = d; this.calm = { value: 0 }; this.fallen = { value: -1 }; this.ride = ride; this.rides = []; this.day = 3 + Number(d.id.slice(1)) % 3;
    // Brume : quatre nappes couchées l'une derrière l'autre, qui glissent à des vitesses différentes.
    const veil = [[deep * 0.36, 8, 0.28], [deep * 0.56, 13, 0.42], [deep * 0.78, 20, 0.55], [deep + 10, 34, 0.7]]; if (d.quality > 0 || open) d.root.add(sheet(inst(new T.PlaneGeometry(1, 1).translate(0, 0.5, 0), { aVeil: [veil.flatMap(v => v), 3] }, veil.length), {},
      'attribute vec3 aVeil;varying vec2 q;varying vec3 v,w;void main(){q=position.xy;v=aVeil;w=vec3(position.x*560.,position.y*aVeil.y-.6,-aVeil.x);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',
      `varying vec2 q;varying vec3 v,w;uniform vec3 uFogTint,uFogSun;uniform float uTime,uNight;${NOISE}void main(){float n=fbm2(vec2(w.x*.02+uTime*.02*(1.+v.z)+v.x,w.y*.09-uTime*.01)),a=smoothstep(.28,.75,n+.24-q.y*.5)*smoothstep(0.,.07,q.y)*smoothstep(1.,.35,q.y)*v.z*smoothstep(.5,.34,abs(q.x));vec3 c=uFogTint*1.25+uFogSun*.12+.012;gl_FragColor=vec4(c*a,a);}`));
    // Explosions lointaines, et la poussière de la tour qui tombe (aux derniers rangs, sur l'horloge uFall).
    this.site = fall && [(Number(d.id.slice(1)) % 2 ? 1 : -1) * (26 + R() * 20), -(deep - 4)]; const blasts = open ? Array.from({ length: 7 }, (_, i) => [(i - 3) * 38 + R() * 20, 0, -(deep + 14 + R() * 60), 13 + R() * 14, R(), 0]) : []; if (this.site) for (let i = 0; i < 12; i++) blasts.push([this.site[0] + (i % 6 - 2.5) * 8, 0, this.site[1] + 4 + (i > 5 ? 12 : 0), 20 + R() * 14, R(), 1]);
    if (blasts.length) d.root.add(sheet(inst(new T.PlaneGeometry(1, 1), { aPos: [blasts.flatMap(b => b.slice(0, 4)), 4], aInfo: [blasts.flatMap(b => b.slice(4)), 2] }, blasts.length), { uCalm: this.calm, uFall: this.fallen },
      `attribute vec4 aPos;attribute vec2 aInfo;uniform float uTime,uFall;varying vec2 q;varying float age,kind,id;varying vec3 w;void main(){id=aInfo.x;kind=aInfo.y;float P=17.+id*31.;age=kind>.5?uFall-id*1.4:mod(uTime+id*97.,P);float live=step(0.,age)*step(age,kind>.5?16.:11.),k=kind>.5?1.-exp(-age*.7):1.-exp(-age*2.4);q=position.xy*2.;vec3 r=normalize(cross(vec3(0.,1.,0.),cameraPosition-aPos.xyz));float s=aPos.w*(.35+k*.9+age*.06)*live;w=aPos.xyz+vec3(0.,aPos.w*.4+age*(kind>.5?.5:1.6),0.)+r*position.x*s+vec3(0.,position.y*s,0.);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
      `varying vec2 q;varying float age,kind,id;varying vec3 w;uniform float uTime,uCalm;${NOISE}${FOG}void main(){float n=fbm2(q*1.8+id*9.+vec2(0.,-age*.18)),d=length(q)+(n-.5)*.9,a=smoothstep(.95,.35,d);float hot=(1.-kind)*exp(-age*1.7)*(1.-uCalm*.75);vec3 smoke=(kind>.5?vec3(.3,.26,.21):vec3(.05,.045,.045))*(.6+n)*(.35+.65*(1.-uNight))+uFogTint*.4;vec3 c=mix(smoke,vec3(7.,2.6,.5)*(.4+n),hot*smoothstep(1.,.2,d));a*=mix(1.,smoothstep(kind>.5?15.:11.,2.5,age)*.75,step(.4,age));c=airFog(c,w,cameraPosition);gl_FragColor=vec4(c*a,a*(1.-hot*.6));}`));
    if (birds) { const list = Array.from({ length: birds }, (_, i) => { const f = i % 4; return [(f - 1.5) * W * 0.55 + R() * 14, m.H + 4 + f * 5 + R() * 7 * (open ? 1 : 0.4), -(36 + f * 34 + R() * 16), R()]; }); const wing = new T.BufferGeometry(); wing.setAttribute('position', new T.Float32BufferAttribute([0, 0, -0.32, 0, 0, 0.32, 1, 0, 0.1, 0, 0, -0.32, -1, 0, 0.1, 0, 0, 0.32], 3));
      d.root.add(sheet(inst(wing, { aPos: [list.flat(), 4] }, birds), {}, 'attribute vec4 aPos;uniform float uTime;varying vec3 w;void main(){float s=aPos.w,a=uTime*(.16+s*.05)+s*6.28,r=9.+s*16.;vec3 c=aPos.xyz+vec3(sin(a)*r*1.7,sin(uTime*.4+s*9.)*2.,cos(a)*r);float y=-a+1.57;vec3 p=position;p.y=abs(p.x)*(.15+.75*sin(uTime*(7.+s*4.)+s*40.));p.xz=mat2(cos(y),-sin(y),sin(y),cos(y))*p.xz;w=c+p*.62;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}', `varying vec3 w;${FOG}void main(){gl_FragColor=vec4(airFog(vec3(.012,.012,.015),w,cameraPosition),1.);}`, { side: T.DoubleSide })); }
    if (ride) this.convoy(d, ride); if (fall) this.tower(d, fall);
  }
  convoy(d, kind) {
    const { M } = d, head = lamp(d, 0xfff0c0, 7), tail = lamp(d, 0xff2a18, 5), deep = d.m.grand.depth;
    if (kind === 'camions') { this.group = d.item(q => { for (let i = 0; i < 6; i++) { const x = -i * 13; q.box(M.olive, 7, 2.6, 2.6, x, 2.2, 0, 0, 0, 0, 0); q.box(M.dark, 2.2, 2.2, 2.4, x + 4.8, 1.6, 0, 0, 0, 0, 0); q.box(head, 0.2, 0.5, 2, x + 6, 1.2, 0, 0, 0, 0, 0); q.box(tail, 0.2, 0.3, 2, x - 3.6, 1.2, 0, 0, 0, 0, 0); } }, { at: [0, 0, -(deep + 3)] }); this.path = [260, 9, 46]; }
    if (kind === 'train') { this.group = d.item(q => { for (let i = 0; i < 7; i++) { q.box(i ? M.steel : M.red, 15, 3.6, 3.2, -i * 16, 3.6, 0, 0, 0, 0, 0); q.box(lamp(d, 0xffd9a0, 1.6), 13, 1, 3.24, -i * 16, 4.2, 0, 0, 0, 0, 0); } q.box(head, 0.2, 0.8, 2, 7.6, 3, 0, 0, 0, 0, 0); }, { at: [0, 0, -(deep + 4)] }); this.path = [d.sky.indoor ? 0 : 300, 17, 40]; if (d.sky.indoor) this.group.visible = false; }
    if (kind === 'helico') { this.group = d.item(q => { q.add(new T.SphereGeometry(1.7, 10, 7), M.dark, 0, 0, 0, 0, 0, 0, 1.7, 1, 1); q.rod(M.dark, 0.35, 6, -5, 0.4, 0, 0, 0, Math.PI / 2, 0.2, 7); q.box(M.dark, 0.9, 1.8, 0.2, -7.8, 1.2, 0, 0, 0, 0, 0); q.box(tail, 0.4, 0.4, 0.4, -7.6, 2.3, 0, 0, 0, 0, 0); q.box(head, 0.7, 0.4, 0.7, 1.4, -1.6, 0, 0, 0, 0, 0); q.box(M.dark, 0.3, 1, 0.3, 0, 2, 0, 0, 0, 0, 0); }, { at: [0, d.H + 26, -deep * 0.62] }); this.blades = d.item(q => { for (const a of [0, Math.PI / 2]) q.box(M.dark, 14, 0.06, 0.4, 0, 0, 0, 0, a, 0, 0); }); this.group.add(this.blades); this.blades.position.y = 2.5; const c = d.cone(0xdfeaff, 0, -1.8, 0, 46, 6, { top: 0.4, power: 0.5 }); this.group.add(c); this.path = [210, 15, 38]; }
    if (kind === 'avion') { this.group = d.item(q => { q.rod(M.cream, 2.4, 34, 0, 0, 0, 0, 0, Math.PI / 2, 2.4, 14); q.add(new T.ConeGeometry(2.4, 7, 12), M.cream, -20, 0.4, 0, 0, 0, Math.PI / 2); q.add(new T.SphereGeometry(2.4, 12, 8), M.cream, 17, 0, 0, 0, 0, 0, 1.6, 1, 1); q.box(M.steel, 6, 0.5, 36, -1, -0.6, 0, 0, 0, 0, 0); q.box(M.blue, 4.4, 7, 0.5, -19.6, 5, 0, 0, 0, 0.3, 0); q.box(head, 0.6, 0.6, 5, 5, -1.6, 0, 0, 0, 0, 0); for (const e of [-18, 18]) q.box(tail, 0.4, 0.4, 0.4, -1, -0.4, e, 0, 0, 0, 0); }, { at: [0, 30, -(deep + 20)] }); this.path = [320, 40, 52]; }
  }
  tower(d, kind) {
    const { M } = d, [x, z] = this.site, f = d.mats.face, r = d.mats.trim; this.fall = d.item(q => {
      if (kind === 'tour') { const w = facade(0x4b4741, { share: 0.12 }); q.box(w, 15, 54, 13, 0, 27, 0, 0, 0, 0, 0); q.box(M.dark, 15.6, 1, 13.6, 0, 54.2, 0, 0, 0, 0, 0); q.box(M.dark, 4, 5, 4, 3, 57, 0, 0, 0, 0, 0); q.box(lamp(d, 0xff2a18, 6), 0.7, 0.7, 0.7, 3, 60, 0, 0, 0, 0, 0); }
      if (kind === 'cheminee') { q.rod(r, 4.4, 58, 0, 29, 0, 0, 0, 0, 2.8, 18); for (const y of [44, 54]) q.rod(M.red, 3.4, 3, 0, y, 0, 0, 0, 0, 3.2, 18); q.box(lamp(d, 0xff2a18, 6), 1, 0.7, 1, 0, 58.6, 0, 0, 0, 0, 0); }
      if (kind === 'mat') { for (const [a, b] of [[-3, -3], [3, -3], [-3, 3], [3, 3]]) q.rod(M.steel, 0.4, 50, a * 0.6, 25, b * 0.6, b * 0.012, 0, -a * 0.012, 0.3, 6); for (let y = 3; y < 48; y += 5) { q.box(M.steel, 4.6, 0.3, 0.3, 0, y, -1.8, 0, 0, 0.7, 0); q.box(M.steel, 4.6, 0.3, 0.3, 0, y, 1.8, 0, 0, -0.7, 0); } q.box(M.yellow, 26, 1.6, 2, 6, 48, 0, 0, 0, 0, 0); q.box(lamp(d, 0xff2a18, 6), 0.8, 0.8, 0.8, 0, 51, 0, 0, 0, 0, 0); }
      if (kind === 'aiguille') for (const [y, s] of [[6, 9], [16, 7.6], [26, 6], [35, 4.6], [42, 3]]) q.add(new T.DodecahedronGeometry(1, 1), f, (y % 3) - 1, y, 0, 0, y, 0, s, 8, s * 0.9);
      if (kind === 'fleche') { q.box(f, 11, 26, 11, 0, 13, 0, 0, 0, 0, 0); q.add(new T.ConeGeometry(7.6, 26, 8), M.dark, 0, 39, 0); q.box(lamp(d, 0xffc878, 2), 2, 6, 11.2, 0, 17, 0, 0, 0, 0, 0); }
    }, { at: [x, 0, z] }); this.lean = x > 0 ? 1 : -1;
  }
  update(t, calm, dt, game) {
    this.calm.value = calm ? 1 : 0; const o = game?.grand, at = !o ? -1 : game.day > this.day ? 99 : game.day === this.day ? (game.dayTime ?? 0) - 14 : -1; this.fallen.value = at > 40 ? -1 : at;
    if (this.fall) { const k = ease(at / 4.4), late = at > 40; this.fall.rotation.z = -this.lean * k * 1.32; this.fall.rotation.x = -k * 0.2; this.fall.position.y = -k * 5 + (at > 0 && at < 4 && !calm ? Math.sin(t * 50) * 0.12 : 0); if (late) this.fall.rotation.z = -this.lean * 1.32; }
    if (this.group && this.path[0]) { const [L, v, every] = this.path, T0 = L * 2 / v + every, u = (t + 9) % T0, turn = Math.floor((t + 9) / T0) % 2 ? -1 : 1, x = -L + u * v; this.group.visible = x < L; this.group.position.x = x * turn; this.group.rotation.y = turn > 0 ? 0 : Math.PI; if (this.ride === 'helico') { this.group.position.y = this.d.H + 24 + Math.sin(t * 0.5) * 3; this.blades.rotation.y = t * 22; this.group.rotation.z = -0.12; } if (this.ride === 'avion') this.group.position.y = 26 + Math.max(0, x + 60) * 0.22; }
    const d = this.d; if (d.radar) d.radar.rotation.y = t * 0.7; if (d.sails) d.sails.rotation.z = t * 0.35; if (d.swing) d.swing.rotation.x = Math.sin(t * 0.5) * (calm ? 0.01 : 0.05);
  }
}
