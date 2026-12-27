// Effets : une seule boîte à outils pour les tirs, les impacts, les zones, les explosions et la pluie. Les recettes vivent dans fx/.
// Priorités (page 12) : 0 signal, 1 impact, 2 tir, 3 ambiance, 4 décor. Options : gore 0 à 3 (réduit, standard, gore, extrême), calm (flashs réduits), motion.
import * as T from 'three';
import { G } from './env.js';
import { Particles } from './fx/particles.js';
import { Spray, CAP } from './fx/spray.js';
import { near, lightFrom, free } from './fx/near.js';
import { Lines } from './fx/lines.js';
import { Debris } from './fx/debris.js';
import { Decals } from './fx/decals.js';
import { Holes } from './fx/holes.js';
import { Areas, zoneStyle, GLYPH } from './fx/areas.js';
import { Volumes } from './fx/volumes.js';
import { Lights } from './fx/lights.js';
import { BLAST, NAMED } from './fx/blasts.js';
import { SURFACE, GROUND, bodyOf, jet, propMatter } from './fx/impacts.js';
import { facade } from './fx/facades.js';
import { SHOT, FLYING, flyingKind, impact, disposeShots } from './fx/shots.js';
import { elementOf, weaponStyle } from './fx/styles.js';

const rnd = a => (Math.random() - 0.5) * 2 * a, len = d => Math.hypot(d.x, d.y ?? 0, d.z) || 1;
export class Fx {
  constructor(scene, quality = 1) {
    this.scene = scene; this.quality = quality; this.scale = [0.5, 1, 1.5][quality]; this.level = 1; this.calm = false; this.wind = 0.6; this.map = 'M001'; this.time = 0; this.quiet = false;
    this.particles = new Particles(scene, quality); this.soft = this.particles.soft; this.hot = this.particles.hot; this.spray = new Spray(scene, CAP[quality], 8); this.lines = new Lines(scene, quality); this.debris = new Debris(scene, quality); this.decals = new Decals(scene, quality); this.holes = new Holes(scene, quality); this.areas = new Areas(scene, quality); this.volumes = new Volumes(scene); this.lights = new Lights(scene, quality);
    // fx.light(x, y, z, couleur, puissance, rayon, secondes) : seul point d'entrée des lumières brèves. fx.lights.list les garde pour la lumière globale.
    this.light = (x, y, z, color, power, radius, seconds) => this.lights.add(x, y, z, color, power * (this.calm ? 0.55 : 1), radius, seconds); Object.assign(this.light, { intensity: 0, position: new T.Vector3(), color: new T.Color() }); this.boom = this.lights.brightest;
    this.timers = []; this.streamers = []; this.flying = new Map(); this.models = {}; this.held = {}; this.heats = []; this.spears = [];
    // Pluie : rideaux de gouttes autour de la caméra, entièrement sur GPU.
    const n = [900, 2200, 4200][quality], rg = new T.InstancedBufferGeometry().copy(new T.PlaneGeometry(1, 1)), seed = new Float32Array(n * 4); for (let i = 0; i < n * 4; i++) seed[i] = Math.random(); rg.setAttribute('aSeed', new T.InstancedBufferAttribute(seed, 4)); rg.instanceCount = n;
    this.rain = new T.Mesh(rg, new T.ShaderMaterial({ uniforms: { ...G, uWind: { value: 0.6 } }, transparent: true, depthWrite: false, blending: T.AdditiveBlending, vertexShader: 'attribute vec4 aSeed;uniform float uTime,uWind;varying float a;varying vec2 q;void main(){vec3 box=vec3(34.,17.,34.);vec3 b=aSeed.xyz*box;b.y-=uTime*(17.+aSeed.w*7.);b.x+=uTime*uWind*2.;vec3 o=cameraPosition-vec3(box.x*.5,5.,box.z*.88);vec3 p=o+mod(b-o,box);vec3 dir=normalize(vec3(uWind*.11,-1.,0.));vec3 r=normalize(cross(dir,cameraPosition-p));p+=r*position.x*.011+dir*position.y*(.5+aSeed.w*.45);q=uv;a=smoothstep(.4,3.,distance(p,cameraPosition))*smoothstep(26.,8.,distance(p,cameraPosition));gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}', fragmentShader: 'varying float a;varying vec2 q;uniform float uRain,uFlashLight;uniform vec3 uFogTint,uFogSun;void main(){float e=sin(q.y*3.14)*sin(q.x*3.14);gl_FragColor=vec4((uFogTint*1.1+uFogSun*.22+.05+uFlashLight*.5)*e*a*uRain*.5,1.);}' })); this.rain.frustumCulled = false; this.rain.renderOrder = 10; scene.add(this.rain);
    this.hidden = [this.rain, this.decals.mesh, this.areas.mesh, this.soft.mesh, this.spray.mesh, this.holes.mesh];
  }
  // Violence visible : accepte aussi l'ancien réglage oui ou non.
  set gore(v) { this.level = v === true ? 1 : v === false ? 0 : Math.max(0, Math.min(3, Number(v) || 0)); }
  get gore() { return this.level; }
  set goreLevel(v) { this.gore = v; }
  // Hauteur du sol. Une carte à étages peut fournir la sienne avec fx.height = (x, z, y) => hauteur.
  floor(x, z, y = 0) { if (this.height) return this.height(x, z, y) ?? 0; return this.map === 'M001' && Math.abs(x) > 13.6 ? 0.2 : 0; }
  get surface() { return G.uSnow?.value > 0.5 ? 'snow' : G.uAsh?.value > 0.55 ? 'ash' : G.uSand?.value > 0.55 ? 'sand' : G.uWet.value > 0.85 && GROUND[this.map] !== 'snow' ? 'water' : GROUND[this.map] ?? 'concrete'; }

  // Densité des projections : qualité, moitié moins en mouvement réduit.
  get busy() { return this.scale * (this.quiet ? 0.45 : 1); }
  // Sous un toit, rien ne vient du ciel.
  sheltered(x, y, z) { for (let i = 0; i < 3; i++) { const r = G.uRoof.value[i]; if (x > r.x && x < r.z && z > r.y && z < r.w && y < G.uRoofY.value.getComponent(i)) return true; } return false; }
  // Zone de visée gardée nette (x, y de −1 à 1), brume éclairée de l'image précédente, mouvement réduit.
  sight(x, y, aspect, volume, quiet = false) { near.uAim.value.set(x, y, 0.3, aspect); lightFrom(volume); this.quiet = quiet; this.spray.lively.value = quiet ? 0.35 : 1; }
  aimless() { near.uAim.value.z = 0; }
  jet(name, p, d = null, force = 1, pr = 1) { return jet(this, name, p, d, force, pr); }

  // Briques.
  add(kind, x, y, z, o) { return this.particles.add(kind, x, y, z, o); }
  p(layer, kind, x, y, z, o) { return this.add(kind, x, y, z, o); }
  after(seconds, run) { this.timers.push({ t: seconds, run }); }
  flash(x, y, z, r, c) { const k = this.calm ? 0.3 : 1; this.add('glow', x, y, z, { life: 0.12, s0: r * 1.6, s1: r * 2.1, r: c[0], gr: c[1], b: c[2], a: 0.85 * k, in: 99, pr: 1 }); this.add('flash', x, y, z, { life: 0.08, s0: r * 1.3, s1: r * 1.7, r: c[0], gr: c[1], b: c[2], a: k, in: 99, pr: 1 }); }
  sparks(x, y, z, n = 8, v = 6, dir, color = [3, 1.7, 0.6]) { const y0 = this.floor(x, z, y); for (let i = 0; i < n * this.scale; i++) this.add('spark', x, y, z, { vx: rnd(v) - (dir?.x ?? 0) * v * 0.6, vy: Math.random() * v * 0.9, vz: rnd(v) - (dir?.z ?? 0) * v * 0.6, g: 13, drag: 0.8, life: 0.25 + Math.random() * 0.5, s0: 0.05, s1: 0.02, stretch: 0.55, r: color[0], gr: color[1], b: color[2], pr: 1, y0 }); }
  smoke(x, y, z, a = 0.4, size = 1, tone = 0.09, pr = 3) { this.add('smoke', x, y, z, { vx: rnd(0.3), vy: 0.9 + Math.random() * 0.7, vz: rnd(0.3), w: 0.9, drag: 0.5, life: 2 + Math.random() * 1.6, s0: 0.5 * size, s1: 2.6 * size, a: a * 0.75, r: tone, gr: tone, b: tone * 1.05, in: 5, pr, turn: rnd(0.3), y0: y > 2.5 ? -9 : 0 }); }
  mist(x, y, z, c = [0.45, 0.6, 0.7], a = 0.35, size = 1) { this.add('smoke', x, y, z, { vx: rnd(0.5), vy: 0.15 + Math.random() * 0.3, vz: rnd(0.5), w: 0.35, drag: 0.8, life: 1.4 + Math.random(), s0: 0.5 * size, s1: 1.9 * size, a, r: c[0], gr: c[1], b: c[2], in: 6, pr: 3, turn: rnd(0.4), y0: -9 }); }
  dust(x, z, n = 10, size = 1, y = this.floor(x, z)) { const snow = this.surface === 'snow', c = snow ? [0.6, 0.66, 0.74] : this.surface === 'sand' ? [0.42, 0.3, 0.19] : [0.24, 0.2, 0.18]; for (let i = 0; i < n * this.scale; i++) { const a = Math.random() * 6.28, v = 1.5 + Math.random() * 3.5; this.add('smoke', x, y + 0.25, z, { vx: Math.cos(a) * v, vy: 0.4 + Math.random(), vz: Math.sin(a) * v, w: 0.4, drag: 2.2, life: 1.4 + Math.random(), s0: 0.6 * size, s1: 2.8 * size, a: 0.4, r: c[0], gr: c[1], b: c[2], in: 9, pr: 3, y0: y }); } }
  fire(x, y, z, s = 1) { this.add('ball', x + rnd(0.3 * s), y, z + rnd(0.25 * s), { vx: rnd(0.25), vy: 1.3 + Math.random() * 1.1, vz: rnd(0.25), w: 0.4, life: 0.55 + Math.random() * 0.4, s0: 0.6 * s, s1: 0.95 * s, a: 0.8, in: 8, pr: 3, turn: rnd(1.5), y0: y - 0.5 }); if (Math.random() < 0.3) this.add('spark', x + rnd(0.3), y + 0.3, z + rnd(0.3), { vx: rnd(0.8), vy: 2 + Math.random() * 1.5, vz: rnd(0.8), w: 0.8, life: 0.9, s0: 0.035, s1: 0.01, r: 3, gr: 1.1, b: 0.2, pr: 4, flick: true }); }
  plus(x, y, z, c = [0.7, 2.6, 1.1]) { this.add('plus', x, y, z, { vy: 0.9, life: 0.9, s0: 0.15, s1: 0.1, rot: 0, r: c[0], gr: c[1], b: c[2], pr: 2 }); }
  // Gerbe d'un même genre. more : surcharge des champs ; vx, vy et vz y décalent la vitesse.
  burstOf(kind, x, y, z, n, v, c = [1, 1, 1], more = {}) { const { vx = 0, vy = 0, vz = 0, ...rest } = more, y0 = this.floor(x, z, y); for (let i = 0; i < n * this.scale; i++) this.add(kind, x, y, z, { vx: rnd(v) + vx, vy: Math.random() * v + vy, vz: rnd(v) + vz, drag: 1.4, life: 1, s0: 0.16, s1: 0.1, r: c[0], gr: c[1], b: c[2], pr: 2, turn: rnd(3), y0, ...rest, ...(kind === 'heart' || kind === 'note' || kind === 'plus' ? { rot: rnd(0.3), turn: 0 } : {}) }); }
  // Particules aspirées en spirale vers un point.
  vortex(x, y, z, r, n, c, life = 0.6) { const pull = { x, y, z, f: r * 5 / life / life * 0.3, spin: r * 8, end: 0.15 }; for (let i = 0; i < n * this.scale; i++) { const a = Math.random() * 6.28, l = r * (0.6 + Math.random() * 0.4); this.add('glow', x + Math.cos(a) * l, y + rnd(r * 0.4), z + Math.sin(a) * l, { vx: -Math.sin(a) * r, vz: Math.cos(a) * r, life: life * (0.8 + Math.random() * 0.5), s0: 0.16, s1: 0.04, stretch: 0.2, r: c[0], gr: c[1], b: c[2], pull, pr: 2, y0: -9 }); } }
  // Souffle conique : n fronts courbes qui avancent.
  cone(at, d, reach, half, c, n = 3) { const yaw = Math.atan2(d.x, d.z); for (let i = 0; i < n; i++) this.after(i * 0.045, () => { for (let k = -3; k <= 3; k++) { const a = yaw + half * k / 3, a2 = yaw + half * (k + 1) / 3; if (k < 3) for (const q of [0.2, 0.45, 0.72, 1]) this.after(q * 0.2, () => this.lines.add({ kind: 'trail', a: { x: at.x + Math.sin(a) * reach * q, y: at.y + (d.y ?? 0) * reach * q, z: at.z + Math.cos(a) * reach * q }, b: { x: at.x + Math.sin(a2) * reach * q, y: at.y + (d.y ?? 0) * reach * q, z: at.z + Math.cos(a2) * reach * q }, color: c, w: 0.16 + q * 0.3, life: 0.16, alpha: 0.55 * (1 - q * 0.6) })); } }); }
  bolt(a, b, c = [1.3, 2.1, 3.6], { life = 0.18, w = 0.08, pr = 1 } = {}) { return this.lines.add({ kind: 'arc', a, b, color: c, w, life, pr }); }
  // Morceau en feu ou fumant qui retombe en laissant une traînée.
  streamer(x, y, z, vx, vy, vz, life = 0.8, kind = 'smoke') { if (this.streamers.length < 40) this.streamers.push({ x, y, z, vx, vy, vz, life, kind, t: 0, n: 0 }); }
  ring(x, z, radius, color, life = 0.7, h = 1.4, y = this.floor(x, z)) { this.volumes.show({ kind: 'shock', x, y, z, r: 0.1, r1: radius, h, h1: h * 0.6, color, life }); }
  decal(kind, x, y, z, size, color, alpha) { this.decals.add(kind, x, y, z, size, color, alpha); }
  // Trace d'impact, seulement si le point touche le sol.
  mark(p, kind, size, color, alpha = 0.85) { const f = this.floor(p.x, p.z, p.y); if (Math.abs(p.y - f) < 0.12) this.decals.add(kind, p.x, f, p.z, size, color, alpha); }
  stain(x, z, s, color = [0.055, 0.0025, 0.0035], a = 0.93, y = this.floor(x, z)) { if (!this.level && color[0] > color[1] * 3) return; this.decals.add(color[0] > color[1] * 3 ? 'blood' : color[2] > 0.3 ? 'frost' : color[1] > color[0] * 1.5 ? 'acid' : 'soot', x, y, z, s, color, a); }

  // Chair. Au niveau réduit, une poussière claire remplace le sang ; aux niveaux 2 et 3, il y en a davantage et il reste plus longtemps.
  drip(p) { if (this.level) this.add('blood', p.x, p.y, p.z, { g: 9, life: 0.8, s0: 0.1, s1: 0.06, r: 0.13, gr: 0.004, b: 0.006, pr: 3, y0: this.floor(p.x, p.z, p.y), stain: q => Math.random() < 0.4 && this.stain(q.x, q.z, 0.3 + Math.random() * 0.4) }); }
  blood(p, d = { x: 0, z: 0 }, n = 10, force = 1, c = [0.17, 0.005, 0.008]) {
    if (!this.level) { this.sparks(p.x, p.y, p.z, 4, 3, d, [2, 1.4, 1.2]); jet(this, 'pale', p, d, 0.5); this.mist(p.x, p.y, p.z, [0.4, 0.34, 0.32], 0.3, 0.4); return; } const m = [0, 1, 1.7, 2.4][this.level], y0 = this.floor(p.x, p.z, p.y);
    for (let i = 0; i < n * this.scale * m; i++) { const back = Math.random() < 0.7 ? 1 : -0.6, v = (2 + Math.random() * 4.5) * force; this.add('blood', p.x, p.y, p.z, { vx: d.x * v * back + rnd(1.3 * force), vy: Math.random() * 2.8 * force, vz: d.z * v * back + rnd(1.3 * force), g: 11, drag: 0.5, life: 1.3, s0: 0.05 + Math.random() * 0.11, s1: 0.05, stretch: 0.13, r: c[0], gr: c[1], b: c[2], pr: 1, y0, stain: q => Math.random() < 0.22 + this.level * 0.08 && this.stain(q.x, q.z, 0.25 + Math.random() * 0.6, c.map(k => k * 0.33), 0.93, y0) }); }
    for (let i = 0; i < 2; i++) this.add('smoke', p.x, p.y, p.z, { vx: d.x * 1.6 + rnd(0.5), vy: rnd(0.4), vz: d.z * 1.6, drag: 2, life: 0.4 + Math.random() * 0.25, s0: 0.15, s1: 0.75 * force, a: 0.5, r: c[0], gr: c[1] + 0.002, b: c[2] + 0.002, pr: 1, y0: -9 }); if (this.level > 2 && n > 12) this.debris.burst('rock', p.x, p.y, p.z, 4, 4 * force, 0.08, 0x4a0c0e, d, y0);
    this.gush(p, d, n, force * (0.7 + m * 0.3), c, y0);
  }
  // Gerbe : fines gouttelettes dans l'axe du tir, nappe déchirée, retour plus court vers le tireur, puis traînée couchée au sol dans la même direction. Jamais au niveau réduit.
  gush(p, d, n, force, c, y0) {
    if (!this.level) return; const l = Math.hypot(d.x, d.z), ax = l > 0.01 ? d.x / l : 0, az = l > 0.01 ? d.z / l : 0, big = Math.min(2, n / 9), few = this.busy * [0, 0.7, 1.1, 1.6][this.level], send = (kind, k, o, v, spread, up) => { for (k *= big * few; k > 0; k--) { if (Math.random() > k) break; const s = v * (0.3 + Math.random() * 0.7) * force, r = Math.random(); this.spray.emit(kind, p.x + rnd(0.05), p.y + rnd(0.06), p.z + rnd(0.05), ax * s + rnd(spread), up * (r - 0.25) * force, az * s + rnd(spread), { color: c.map(v => v * (kind === 'blood' ? 0.5 : 0.3)), floor: y0, pr: 1, ...o, size: o.size * (kind === 'blood' ? 0.7 + Math.random() ** 2 * 2.2 : 0.5 + Math.random()) }); } };
    send('blood', 20, { size: 0.019, a: 0.95, life: 1.3 }, 6.2, 0.8, 2.4); send('blood', 6, { size: 0.016, a: 0.9, life: 1 }, -2.4, 0.9, 2); send('sheet', 2.4, { size: 0.15, a: 0.85, life: 0.42 }, 3.6, 0.4, 1.4); send('mist', 2, { size: 0.12, a: 0.34, life: 0.5, drag: 3 }, 3, 0.4, 0.8);
    if (l > 0.01 && Math.random() < 0.1 + 0.13 * this.level * big) { const far = 0.7 + Math.random() * 0.9 * force, x = p.x + ax * far, z = p.z + az * far, s = 1 + Math.random() * 0.9; this.after(0.32, () => this.decals.add('gerbe', x, this.floor(x, z, p.y), z, s, c.map(k => k * 0.36), 0.92, Math.atan2(az, ax))); }
  }
  ice(p, n = 10) { const y0 = this.floor(p.x, p.z, p.y); for (let i = 0; i < n * this.scale; i++) this.add('ice', p.x, p.y, p.z, { vx: rnd(3.5), vy: Math.random() * 3.4, vz: rnd(3.5), g: 8, life: 0.5 + Math.random() * 0.5, s0: 0.09 + Math.random() * 0.07, s1: 0.04, r: 0.5, gr: 1.1, b: 1.7, pr: 1, y0 }); this.mist(p.x, p.y, p.z, [0.4, 0.56, 0.7], 0.3, 0.7); }

  // Point du décor sur le trajet d'une balle qui n'a rien touché. place : { game, bays }, posé par src/game/spray.js. Le Grand Siège a son propre terrain : ses murs répondent déjà par le sol.
  wall(at, end) { if (this.height) return null; const x = end.x - at.x, y = end.y - at.y, z = end.z - at.z, l = Math.hypot(x, y, z); return l < 1 ? null : facade(this.map, at, { x: x / l, y: y / l, z: z / l }, l + (end.ground ? -0.3 : 0), this.place); }
  // Tir complet : bouche, trajet, impact. o : { end, hit, foe, prop, launched, power, form, eject, key }.
  shoot(at, end, weapon, o = {}) {
    this.struck = null; if (!o.launched && !o.foe) { if (end.solid) o = { ...o, matter: o.matter ?? end.matter }; else if (end.prop) o = { ...o, matter: o.matter ?? propMatter({ kind: end.prop }) }; else if (end.miss && !o.prop) { const w = this.wall(at, end); if (w) { end = { ...w, solid: true }; o = { ...o, matter: w.matter }; this.struck = w; } }
      if (o.pellets) { let n = 0; o = { ...o, pellets: o.pellets.map(p => { const w = p.solid ? p : p.miss ? this.wall(at, p) : null; if (w && n++ < 3) jet(this, w.matter, w, { x: -w.n.x, z: -w.n.z }, 0.4); if (w) this.holes.add(w, null, w.matter, 0.75); return w ?? p; }) }; } }
    const st = weaponStyle(weapon, o.kind, o.element, o.form), skin = o.tint ? null : this.skins?.[weapon], color = o.tint ?? skin?.tracer ?? st.color, dx = end.x - at.x, dy = end.y - at.y, dz = end.z - at.z, l = Math.hypot(dx, dy, dz) || 1, d = o.d ?? { x: dx / l, y: dy / l, z: dz / l }; (SHOT[st.shape] ?? SHOT.balle)(this, at, end, st, { ...o, d, color, key: o.key ?? 'main' });
    // Skin d'arme : la gerbe de bouche et la douille suivent sa couleur.
    if (skin && o.eject && Math.random() < 0.6) this.burstOf(skin.spark, at.x, at.y, at.z, 2, 1.5, skin.tracer, { life: 0.5, s0: 0.13, s1: 0.05, vx: d.x * 5, vy: 0.4, vz: d.z * 5 });
    if (o.eject && st.shell && !o.eject.none) this.debris.casing(st.shell, o.eject.at, o.eject.right, skin && st.shell !== 'cell' ? skin.casing : st.shell === 'hull' ? st.shellColor : st.shell === 'cell' ? color.map(v => v * 0.7) : 0xffffff);
    if (!o.launched && !o.foe && !end.miss?.sky && (end.ground || o.prop || end.prop || end.solid)) impact(this, end, d, o.matter ?? (end.ground ? this.surface : 'concrete'), st, color); return st;
  }
  // Projectile arrivé : p.on dit ce qui l'a arrêté (mur, objet, sol), rien pour une cible ou une fin de vol. Une explosion garde sa propre gerbe ; contre un mur, elle arrache aussi la matière.
  land(p, weapon, element) {
    const on = p.on, m = on?.solid ? on.matter : on?.prop ? propMatter({ kind: on.prop }) : on?.ground ? this.surface : null, l = Math.hypot(p.vx ?? 0, p.vy ?? 0, p.vz ?? 0) || 1, d = { x: (p.vx ?? 0) / l, y: (p.vy ?? 0) / l, z: (p.vz ?? 0) / l }, at = { x: p.x, y: p.y, z: p.z, n: on?.n, prop: on?.prop };
    if (p.radius > 0) { if (on?.solid) { jet(this, m, at, d, 1.8); this.holes.add(at, d, m, 2.2); } return; } const st = weaponStyle(weapon, null, element); impact(this, at, d, m ?? 'none', st, st.color);
  }
  muzzle(at, end, weapon, signature) { return this.shoot(at, end, weapon, { tint: signature ? [4.2, 1, 2.4] : undefined }); }
  // Impact sur un infecté ; plate : blindage touché.
  hit(p, d, foe, weapon, { plate = false, head = false, element, form } = {}) { const st = weaponStyle(weapon, null, element, form), body = plate ? 'armor' : bodyOf(foe), col = st.color; if (body === 'flesh') this.blood(p, d, head ? 14 : 7, 1, foe?.blood); else (SURFACE[body] ?? SURFACE.metal)(this, p, d, 1); if (st.shape !== 'balle') impact(this, p, d, 'none', st, col); }
  ground(p, d, cryo) { impact(this, p, d, this.surface, weaponStyle(cryo ? 'W017' : 'W001'), [3, 1.7, 0.6]); }

  // Explosion par étapes. s : ancien réglage de taille ; o : { r rayon, element, kind }.
  explosion(x, y, z, s = 1, o = {}) { const r = o.r ?? 3 * s, floor = this.floor(x, z, y), at = { x, y: Math.max(y ?? 0.5, floor + 0.2), z, r, floor }; (NAMED[o.kind] ?? BLAST[elementOf(o.element).key] ?? BLAST.kinetic)(this, at); this.heat(x, at.y + 0.6, z, r * 0.9, 0.8); }
  burst(e) { this.explosion(e.x, e.y ?? 0.8, e.z, 1, { ...e, r: Math.min(12, e.r) }); if (e.r > 12) this.ring(e.x, e.z, e.r, elementOf(e.element).color.map(v => v * 0.55), 1, 2); }
  // Chaleur qui trouble l'air ; l'image finale lit fx.heats : { x, y, z, r, k }.
  heat(x, y, z, r, seconds, k = 1) { if (this.heats.length < 12) this.heats.push({ x, y, z, r, k, t: 0, seconds }); }
  spit(s) { FLYING.acid.trail(this, s); }
  splash(p, kind = 'acid') { const c = kind === 'brood' || kind === 'flesh' ? [0.3, 0.02, 0.03] : [0.4, 0.78, 0.05], f = this.floor(p.x, p.z, p.y); for (let i = 0; i < 16 * this.scale; i++) this.add('goo', p.x, p.y, p.z, { vx: rnd(3), vy: 1 + Math.random() * 3, vz: rnd(3), g: 10, life: 0.8, s0: 0.17, s1: 0.06, r: c[0], gr: c[1], b: c[2], pr: 1, y0: f }); this.mist(p.x, p.y, p.z, [0.18, 0.28, 0.06], 0.35, 0.8); this.light(p.x, p.y, p.z, [0.6, 1, 0.15], 45, 8, 0.25); this.decal('acid', p.x, f, p.z + 0.3, 1.6, [0.13, 0.27, 0.02], 0.8); }

  // Projectiles en vol : un modèle par objet de la simulation, repris d'une réserve. Un tir ennemi (lists.foe) porte en plus un anneau et une traînée orange : le danger se lit de loin. Appelé à chaque image avec toutes les listes.
  fly(lists, dt) {
    for (const v of this.flying.values()) v.seen = false; for (const list of lists) for (const p of list ?? []) {
      if (p.dead || p.x === undefined) continue; let v = this.flying.get(p); if (!v) { const kind = flyingKind(p), def = FLYING[kind], pool = this.models[kind] ??= [], group = pool.pop() ?? def.make(); this.scene.add(group); v = { kind, def, group, px: p.x, py: p.y, pz: p.z, wait: 0, t: Math.random() * 6 }; this.flying.set(p, v); }
      v.seen = true; v.t += dt; const { group, def } = v, dx = p.x - v.px, dy = p.y - v.py, dz = p.z - v.pz, l = Math.hypot(dx, dy, dz); group.position.set(p.x, p.y, p.z); if (l > 1e-4) group.lookAt(p.x - dx, p.y - dy, p.z - dz); if (l > 1e-4) group.rotateY(0); if (def.tumble) group.children[0].rotation.x = v.t * def.tumble; if (def.spin) group.rotateZ(v.t * def.spin); const s = (def.size ?? 1) * (p.size && !def.foe ? Math.min(2.2, 0.6 + p.size) : 1) * (1 + (def.pulse ?? 0) * Math.sin(v.t * 18)); group.scale.setScalar(s);
      const c = p.color?.length ? p.color : elementOf(p.element).color; if (def.light) this.light(p.x, p.y, p.z, Array.isArray(def.light) ? def.light : c, 45, 9, 0.1); if (dt && (v.wait -= dt) < 0) { v.wait = 0.028; const inv = dt > 0 ? 1 / dt : 0; def.trail?.(this, p, { x: dx * inv, y: dy * inv, z: dz * inv }, c); if (def.foe || p.hostile || list === lists.foe) { this.add('halo', p.x, p.y, p.z, { life: 0.07, s0: 0.85, s1: 0.7, r: 2.2, gr: 0.7, b: 0.2, pr: 0 }); this.lines.add({ kind: 'trail', a: { x: p.x - dx * 6, y: p.y - dy * 6, z: p.z - dz * 6 }, b: { x: p.x, y: p.y, z: p.z }, color: [1.6, 0.5, 0.15], w: 0.1, life: 0.16 }); } } v.px = p.x; v.py = p.y; v.pz = p.z;
    }
    for (const [p, v] of this.flying) if (!v.seen) { v.group.removeFromParent(); this.models[v.kind].push(v.group); this.flying.delete(p); }
  }
  // Barre de tungstène plantée : tombe en un éclair, reste quatre secondes, puis s'enfonce.
  spear(x, z, y = this.floor(x, z)) { const g = (this.models.rod ??= []).pop() ?? FLYING.rod.make(); g.rotation.set(Math.PI / 2 * -1 + rnd(0.12), 0, rnd(0.12)); g.scale.setScalar(1); g.position.set(x, y + 1.4, z); this.scene.add(g); this.spears.push({ g, y: y + 1.4, t: 0 }); if (this.spears.length > 16) this.spears[0].t = Math.max(this.spears[0].t, 4); }
  // Zones et dangers annoncés, à appeler à chaque image.
  zones(list, dt) {
    for (const z of list ?? []) {
      const s = zoneStyle(z.kind, z.element), y = z.y ?? this.floor(z.x, z.z), left = z.life ?? 9, a = Math.min(1, left * 1.6) * Math.min(1, 0.25 + (z.t ?? 1) * 4), r = z.r ?? 2; if (z.rail) this.along(z.rail, (x, zz, yaw, l, yy) => this.areas.put(x, yy + 0.05, zz, l, 1.3, yaw, s.pattern, z.hostile && s.name === 'plain' ? [2, 0.4, 0.2] : s.color, a, 0, 0, 0, z.uid ?? 0), y); else this.areas.put(z.x, y + 0.045, z.z, z.w ? z.w / 2 : r, z.d ? z.d / 2 : r, z.yaw ?? 0, s.pattern, z.hostile && s.name === 'plain' ? [2, 0.4, 0.2] : s.color, a, 0, 0, 0, z.uid ?? 0); if (!dt) continue;
      const n = dt * r * this.scale, at = () => { const q = Math.random() * 6.28, l = Math.sqrt(Math.random()) * r; return [z.x + Math.cos(q) * l, z.z + Math.sin(q) * l]; }; ZONE_AIR[s.name]?.(this, z, y, n, at, r, dt);
    }
  }
  // Tronçon de voie { track, u0, u1 } : une bande droite, ou plusieurs qui suivent la courbe. put(x, z, angle, demi-longueur, hauteur).
  along(rail, put, y = 0) {
    const t = this.tracks?.[rail.track ?? 0], w = rail.u1 - rail.u0; if (!t) { put((rail.u0 + rail.u1) / 2, 0, 0, w / 2, y); return; } const wrap = u => (t.loop ? t.min + ((u - t.min) % (t.max - t.min) + (t.max - t.min)) % (t.max - t.min) : Math.max(t.min, Math.min(t.max, u))), ends = [t.at(wrap(rail.u0)), t.at(wrap(rail.u1))];
    const bent = t.loop || Math.abs((ends[0].yaw ?? 0) - (ends[1].yaw ?? 0)) > 0.05 || Math.abs((ends[0].z ?? 0) - (ends[1].z ?? 0)) > 0.3, n = bent ? Math.min(10, Math.ceil(w / 2)) : 1; for (let i = 0; i < n; i++) { const m = t.at(wrap(rail.u0 + w * (i + 0.5) / n)); put(m.x, m.z ?? 0, m.yaw ?? 0, w / n / 2 * (n > 1 ? 1.04 : 1), m.y ?? 0); }
  }
  telegraphs(list) {
    for (const t of list ?? []) {
      const q = Math.min(1, (t.t ?? 0) / (t.seconds || 1)), k = GLYPH[t.kind] ?? 0, c = t.friendly ? [0.4, 1.8, 2.2] : [2.8, 0.42, 0.14], y = t.y ?? this.floor(t.x ?? 0, t.z ?? 0), put = (x, z, sx, sz, yaw, kind, angle = 0) => this.areas.put(x, y + 0.07, z, sx, sz, yaw, kind, c, 1, q, k, angle, t.uid ?? 0);
      for (const m of t.marks ?? []) this.areas.put(m.x, this.floor(m.x, m.z) + 0.07, m.z, 2.1, 2.1, 0, 100, c, 1, q, k, 0, t.uid ?? 0);
      if (t.rail) { this.along(t.rail, (x, z, yaw, l, yy) => this.areas.put(x, yy + 0.07, z, l, 1.35, yaw, 101, c, 1, q, k, 0, t.uid ?? 0), y); continue; }
      if (t.a && t.b) { const dx = t.b.x - t.a.x, dz = t.b.z - t.a.z, l = Math.hypot(dx, dz); put((t.a.x + t.b.x) / 2, (t.a.z + t.b.z) / 2, l / 2, (t.width ?? 1.2) / 2, Math.atan2(-dz, dx), 101); } else if (t.angle && (t.reach ?? t.length ?? t.r)) { const l = t.reach ?? t.length ?? t.r; put(t.x, t.z, l, l, (t.yaw ?? 0) + (t.yawOffset ?? 0), 102, t.angle); }
      else if (t.w || t.d || t.half) put(t.x, t.z, (t.w ?? (t.half ?? 1.2) * 2) / 2, (t.d ?? 2.6) / 2, t.yaw ?? 0, 101); else if (t.side && !t.r) put(t.side * 7.6, t.z ?? 0, 7, 1.35, 0, 101); else put(t.x, t.z, t.r ?? 2, t.r ?? 2, 0, 100);
    }
  }

  update(dt, t, storm = 0) {
    this.time = t; this.wind = 0.5 + 0.35 * Math.sin(t * 0.37) + storm * (1.5 + Math.sin(t * 0.9)); const ru = this.rain.material.uniforms.uWind; ru.value += (this.wind - ru.value) * Math.min(1, dt); this.rain.visible = G.uRain.value > 0.01;
    for (let i = 0; i < this.timers.length; i++) { const o = this.timers[i]; if ((o.t -= dt) <= 0) { this.timers.splice(i--, 1); o.run(); } }
    let n = 0; for (const s of this.streamers) { s.t += dt; if (s.t > s.life) continue; s.vy -= 10 * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.z += s.vz * dt; if (s.y < 0.05) { s.y = 0.05; s.vy = Math.abs(s.vy) * 0.3; s.vx *= 0.5; s.vz *= 0.5; } if ((s.n -= dt) < 0 && dt) { s.n = 0.035; const k = 1 - s.t / s.life; if (s.kind === 'fire') this.add('ball', s.x, s.y, s.z, { life: 0.4, s0: 0.35 * k + 0.1, s1: 0.2, in: 40, pr: 2, y0: -9 }); this.add('smoke', s.x, s.y, s.z, { vy: 0.4, w: 0.6, life: 1.1, s0: 0.12, s1: 0.7, a: 0.35 * k, r: 0.12, gr: 0.11, b: 0.11, pr: 3, y0: -9 }); } this.streamers[n++] = s; } this.streamers.length = n;
    n = 0; for (const s of this.spears) { s.t += dt; if (s.t > 5) { s.g.removeFromParent(); this.models.rod.push(s.g); continue; } s.g.position.y = s.y + Math.max(0, 0.07 - s.t) * 400 - Math.max(0, s.t - 4) * 4; this.spears[n++] = s; } this.spears.length = n;
    n = 0; for (const h of this.heats) if ((h.t += dt) < h.seconds) this.heats[n++] = h; this.heats.length = n;
    this.lights.update(dt); const top = this.boom; this.light.intensity = top.intensity; this.light.position.copy(top.position); this.light.color.copy(top.color); this.particles.update(dt, this.wind); this.spray.update(); this.holes.update(dt); this.lines.update(dt); this.debris.update(dt); this.volumes.update(dt); this.areas.end(dt); this.areas.begin();
  }
  clear() { this.particles.clear(); this.spray.clear(); this.lines.clear(); this.debris.clear(); this.decals.clear(); this.holes.clear(); this.areas.clear(); this.volumes.clear(); this.lights.clear(); this.timers.length = this.streamers.length = this.heats.length = 0; for (const s of this.spears) { s.g.removeFromParent(); this.models.rod.push(s.g); } this.spears.length = 0; this.held = {}; for (const [p, v] of this.flying) { v.group.removeFromParent(); this.models[v.kind].push(v.group); this.flying.delete(p); } G.uScorch.value.set(0, 0, 0, 0); }
  dispose() { this.clear(); free(); for (const o of [this.particles, this.spray, this.lines, this.debris, this.decals, this.holes, this.areas, this.volumes, this.lights]) o.dispose(); for (const l of Object.values(this.models)) for (const g of l) g.traverse(m => m.geometry?.dispose()); disposeShots(); this.rain.removeFromParent(); this.rain.geometry.dispose(); this.rain.material.dispose(); }
}
// Ce qui flotte au-dessus de chaque zone. n : nombre moyen de particules à créer ; at() : point au hasard dedans.
const some = (n, f) => { for (; n > 0; n--) if (Math.random() < n) f(); };
const ZONE_AIR = {
  fire: (fx, z, y, n, at, r) => { some(n * 9, () => { const [a, b] = at(); fx.fire(a, y + 0.25, b, 0.9 + Math.random() * 0.5); }); some(n * 1.6, () => { const [a, b] = at(); fx.smoke(a, y + 1.3, b, 0.45, 0.9, 0.035, 4); }); fx.light(z.x, y + 1.1, z.z, [1, 0.48, 0.16], 55 + r * 14, 9 + r * 2, 0.2); if (Math.random() < 0.04) fx.heat(z.x, y + 1.2, z.z, r, 0.7, 0.7); },
  acid: (fx, z, y, n, at) => { some(n * 5, () => { const [a, b] = at(); fx.add('goo', a, y + 0.05, b, { vy: 0.9 + Math.random(), g: 3.4, life: 0.6, s0: 0.05, s1: 0.13, r: 0.42, gr: 0.8, b: 0.06, pr: 3 }); }); some(n * 1.6, () => { const [a, b] = at(); fx.mist(a, y + 0.3, b, [0.16, 0.26, 0.05], 0.25, 0.7); }); },
  frost: (fx, z, y, n, at) => { some(n * 3, () => { const [a, b] = at(); fx.mist(a, y + 0.15, b, [0.42, 0.56, 0.68], 0.22, 0.8); }); some(n * 5, () => { const [a, b] = at(); fx.add('snow', a, y + 1.6, b, { vx: rnd(0.8), vy: -0.6, vz: rnd(0.8), w: 0.6, life: 1.6, s0: 0.05, s1: 0.03, r: 0.8, gr: 0.95, b: 1.1, pr: 4 }); }); },
  electric: (fx, z, y, n, at, r) => { some(n * 4, () => { const [a, b] = at(), [c, d] = at(); fx.bolt({ x: a, y: y + 0.1, z: b }, { x: c, y: y + 0.2 + Math.random() * 1.6, z: d }, [1.3, 2.1, 3.7], { life: 0.12, w: 0.04, pr: 2 }); }); some(n * 4, () => { const [a, b] = at(); fx.sparks(a, y + 0.1, b, 2, 3, null, [1.2, 2.1, 3.8]); }); if (Math.random() < 0.3) fx.light(z.x, y + 1, z.z, [0.5, 0.7, 1], 70, 8 + r * 2, 0.12); },
  gravity: (fx, z, y, n, at, r) => { some(n * 4, () => fx.vortex(z.x, y + 0.9, z.z, r, 2, [0.8, 1.2, 2], 0.7)); some(n * 1.2, () => { const [a, b] = at(); fx.debris.one('rock', { x: a, y: y + 0.2, z: b, vx: (z.x - a) * 1.2, vy: 4, vz: (z.z - b) * 1.2, s: 0.08, color: 0x66625e, life: 1.1, y0: y }); }); fx.volumes.keep('z' + z.uid, { type: 'shell', kind: 'gravity', x: z.x, y: y + 0.9, z: z.z, r: Math.min(1, r * 0.3), a: 0.9 }); },
  toxic: (fx, z, y, n, at) => some(n * 4, () => { const [a, b] = at(); fx.mist(a, y + 0.4 + Math.random() * 0.6, b, [0.17, 0.25, 0.05], 0.34, 1.3); }), crimson: (fx, z, y, n, at) => some(n * 4, () => { const [a, b] = at(); fx.mist(a, y + 0.4 + Math.random() * 0.6, b, [0.36, 0.02, 0.05], 0.36, 1.4); }),
  smoke: (fx, z, y, n, at) => some(n * 7, () => { const [a, b] = at(); fx.smoke(a, y + 0.6, b, 0.6, 1.4, 0.2); }), water: (fx, z, y, n, at) => some(n * 2, () => { const [a, b] = at(); fx.ring(a, b, 0.5, [0.25, 0.35, 0.45], 0.7, 0.04, y); }),
  spores: (fx, z, y, n, at) => some(n * 5, () => { const [a, b] = at(); fx.add('glow', a, y + 0.2, b, { vx: rnd(0.3), vy: 0.5, vz: rnd(0.3), w: 0.3, life: 2.2, s0: 0.05, s1: 0.09, r: 1.9, gr: 1.4, b: 0.4, pr: 3, flick: true }); }), genesis: (fx, z, y, n, at) => some(n * 4, () => { const [a, b] = at(); fx.add('cell', a, y + 0.3, b, { vy: 0.6, life: 1.7, s0: 0.12, s1: 0.32, r: 1.2, gr: 0.6, b: 2.4, a: 0.5, pr: 3 }); }),
  heal: (fx, z, y, n, at) => some(n * 3, () => { const [a, b] = at(); fx.plus(a, y + 0.3, b); }), sand: (fx, z, y, n, at) => some(n * 4, () => { const [a, b] = at(); fx.add('sand', a, y + 0.2, b, { vx: rnd(1.5), vy: 0.7, vz: rnd(1.5), w: 1.4, life: 1.2, s0: 0.3, s1: 1.4, a: 0.3, r: 0.45, gr: 0.32, b: 0.2, pr: 3 }); }),
  crack: (fx, z, y, n, at) => some(n * 1.5, () => { const [a, b] = at(); fx.dust(a, b, 1, 0.5, y); }), light: (fx, z, y, n, at, r) => { fx.volumes.keep('z' + z.uid, { kind: 'light', x: z.x, y, z: z.z, r: r * 0.92, h: 6, color: [1.3, 0.95, 0.5], a: 0.5 }); some(n * 5, () => { const [a, b] = at(); fx.add('glow', a, y, b, { vy: 2.4, life: 1.1, s0: 0.1, s1: 0.02, r: 3, gr: 2.2, b: 1, pr: 3 }); }); fx.light(z.x, y + 1.5, z.z, [1, 0.85, 0.55], 90, 10 + r * 2, 0.2); if (Math.random() < 0.05) fx.heat(z.x, y + 1.4, z.z, r, 0.6); },
  plasma: (fx, z, y, n, at) => some(n * 6, () => { const [a, b] = at(); fx.add('glow', a, y + 0.1, b, { vy: 1.4, life: 0.8, s0: 0.22, s1: 0.04, r: 3, gr: 1, b: 2, pr: 3 }); }), petal: (fx, z, y, n, at) => some(n * 5, () => { const [a, b] = at(); fx.add('petal', a, y + 2.4, b, { vx: rnd(0.6), vy: -0.7, vz: rnd(0.6), w: 0.5, life: 2.4, s0: 0.11, s1: 0.1, r: 0.95, gr: 0.5, b: 0.66, turn: 1.5, pr: 3 }); }),
  mine: () => {}, royal: (fx, z, y, n, at, r) => fx.volumes.keep('z' + z.uid, { kind: 'spiral', x: z.x, y, z: z.z, r: r * 0.9, h: 3, color: [1.6, 1.1, 0.35], a: 0.35 }), kiss: (fx, z, y, n, at) => { some(n * 4, () => { const [a, b] = at(); fx.mist(a, y + 0.3, b, [0.17, 0.27, 0.05], 0.32, 1.1); }); some(n * 1.6, () => { const [a, b] = at(); fx.add('heart', a, y + 0.3, b, { vy: 0.9, life: 1.3, s0: 0.14, s1: 0.3, rot: rnd(0.3), r: 0.9, gr: 2, b: 0.25, pr: 3 }); }); },
  dark: (fx, z, y, n, at, r) => { fx.volumes.keep('h' + z.uid, { type: 'hole', x: z.x, y: y + 1, z: z.z, r: Math.min(0.8, r * 0.18) }); fx.volumes.keep('d' + z.uid, { kind: 'disk', x: z.x, y: y + 1, z: z.z, r: Math.min(4, r * 0.75), h: 1, color: [0.6, 0.9, 1.9], tilt: [0.22, 0, 0.12] }); some(n * 5, () => fx.vortex(z.x, y + 1, z.z, r, 2, [2.2, 1.3, 0.5], 0.8)); }, rail: (fx, z, y, n, at) => some(n * 5, () => { const [a] = at(); fx.fire(a, y + 0.2, z.z + (Math.random() < 0.5 ? -0.72 : 0.72), 0.6); }), web: () => {}, plain: () => {}
};
