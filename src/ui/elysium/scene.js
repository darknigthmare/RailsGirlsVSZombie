// Le dépôt en volume : salles, gens, caméra. Ne connaît ni les règles ni les menus ; hub.js lui dit quoi montrer.
import * as T from 'three';
import { levelFor, standard } from '../look.js';
import { drawn } from '../../meta/form.js';
import { Lens } from './lens.js';
import { G } from '../../render/env.js';
import { Pilot } from '../../render/pilot.js';
import { ROOMS, CAST } from '../../data/elysium/index.js';
import { PLAN, FLOORS, METRO, BOTTOM, WIDTH, SHAFT, H, D, roomAt } from './plans.js';
import { lightSet, SHARED } from './matter.js';
import { makeSky, makeRock, makeFrames } from './outside.js';
import { Foundry } from './foundry.js';
import { Volume, PIXELS } from './volume.js';
import { Figure, HERO_LOOKS, ARCHETYPES, lookOf, clearFigures } from './figures.js';
import { FLAT } from './flats.js';
import { grows } from './growth.js';
import { dresses } from './fetes.js';
import { SET_W } from './sets.js';
import { Contact } from './shade.js';
import { Mirror } from '../decor/mirror.js';

const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), size2 = new T.Vector2(), v3 = new T.Vector3(), m4 = new T.Matrix4(), FAR = 400;
const STRUNG = 'Q01 Q05 Q13 Q14 Q15 Q17 Q18 Q20 Q24 Q28 Q30 Q31 Q33 Q35'.split(' ');   // salles où l'on passe : guirlandes d'ampoules pendant un festival
const FIRST = ['Q01', 'Q05', 'Q15', 'Q17', 'Q28', 'Q04', 'Q02', 'Q13'], SPARE = 'Q01 Q15 Q21 Q17 Q23 Q33 Q28 Q14 Q30 Q27 Q24 Q22 Q21 Q29 Q20 Q26 Q34 Q23 Q15 Q13 Q19 Q25 Q08 Q15 Q11 Q27 Q32 Q16 Q31 Q35 Q01 Q30 Q33 Q24 Q22 Q02 Q30 Q18 Q04 Q29'.split(' ');
const EMPTY = 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==', ORIGIN = v => ({ x: v.plan.x, y: v.plan.y });

export class Depot {
  constructor(app) {
    this.app = app; const q = this.quality = Math.min(app.quality ?? 1, 1), s = this.scene = new T.Scene(); s.background = new T.Color(0.008, 0.008, 0.014);
    this.camera = new T.PerspectiveCamera(26, innerWidth / innerHeight, 0.3, 700); this.time = 0; this.foundry = new Foundry();
    this.saved = ['uWet', 'uFog', 'uRain'].filter(k => G[k]).map(k => [G[k], G[k].value]); this.tints = ['uFogTint', 'uFogSun', 'uSunDir'].filter(k => G[k]?.value.clone).map(k => [G[k], G[k].value.clone()]);
    G.uWet.value = 0; if (G.uRain) G.uRain.value = 0; G.uFog.value = 0.0004; G.uFogTint.value.set(0.06, 0.04, 0.05); G.uFogSun?.value.set(0, 0, 0);
    this.lens = new Lens(app.renderer, s, this.camera, q);
    this.sky = makeSky(); this.rock = makeRock(); this.frames = makeFrames(); // Fond sombre du bâtiment : une salle encore en préparation reste une pièce éteinte, pas un trou sur le ciel.
    // Sous terre il déborde largement, caché par la roche, pour fermer aussi le tunnel sur les écrans très larges.
    const slab = (w, y0, y1) => [-w / 2, y0, 0, w / 2, y0, 0, w / 2, y1, 0, -w / 2, y0, 0, w / 2, y1, 0, -w / 2, y1, 0], hole = new T.BufferGeometry(); hole.setAttribute('position', new T.Float32BufferAttribute([...slab(WIDTH + 1.6, -0.5, H - 0.2), ...slab(260, BOTTOM + 0.2, -0.5)], 3)); const dark = new T.Mesh(hole, new T.MeshBasicMaterial({ color: 0x08070b })); dark.position.z = -D / 2 - 0.35; this.hull = { mesh: dark, dispose() { dark.removeFromParent(); dark.geometry.dispose(); dark.material.dispose(); } }; s.add(this.sky.mesh, this.rock.mesh, this.frames.mesh, dark); this.sky.set(0, 1);
    this.key = new T.SpotLight(0xffffff, 0, 12, 0.6, 0.7, 1.4); this.back = new T.SpotLight(0xffffff, 0, 12, 0.8, 0.8, 1.4); this.fill = new T.HemisphereLight(0xffffff, 0x554444, 0); s.add(this.key, this.key.target, this.back, this.back.target, this.fill);
    this.rooms = {}; for (const d of ROOMS) this.rooms[d.id] = new Volume(s, PLAN[d.id], d.hue);
    this.contact = new Contact(s); this.none = new T.DataTexture(new Uint8Array(4), 1, 1); this.none.needsUpdate = true; SHARED.tMir.value = this.none; SHARED.uFine.value = q ? 1 : 0; if (q) { this.pool = new Mirror(new T.Plane(new T.Vector3(0, 1, 0), 0), 1); this.pool.owner = { visible: true }; }
    this.extras = []; this.actors = new Map(); this.faces = new Map(); this.waiting = []; this.live = []; this.guests = { heroes: [], people: [], crowd: 0 }; this.cam = { x: 0, y: -15, h: 46, z: 0 }; this.aim = { ...this.cam }; this.drift = { x: 0, y: 0 }; this.hover = null; this.slot = 0; this.tick = 0;
    this.outside(); this.resize(); this.overview(true);
  }
  extra(id, x, y, w = 12) { const v = new Volume(this.scene, { x, y, w }); this.extras.push(v); this.foundry.ask({ key: 'x:' + id, kind: 'extra', id }).then(d => { if (!this.gone) v.fill(d); }); return v; }
  outside() {
    const sx = -WIDTH / 2 + SHAFT / 2; this.extra('roof', 0, H + 0.02, 46); for (let i = 0; i < 8; i++) this.extra('shaft', sx, H - 4.3 * (i + 1), SHAFT);
    this.cabin = this.extra('cabin', sx, 0, 1.7); this.lift = { y: 0, to: 0, wait: 2 }; for (let i = 0; i < 12; i++) this.extra('metro', -66 + i * 12, METRO); this.train = [0, 1, 2, 3].map(() => this.extra('train', FAR, METRO)); this.trainX = -90;
  }

  // Applique l'état de la partie : salles ouvertes, gens présents, heure.
  populate({ open, slot, heroes, people, crowd, age = 0, fete = null }) {
    this.slot = slot; if (!this.started) this.sky.set(slot, 1); const rank = d => (FIRST.indexOf(d.id) + 100) % 100;
    for (const d of [...ROOMS].sort((a, b) => rank(a) - rank(b))) {
      const v = this.rooms[d.id], is = open(d.id), old = is && grows(d.id) ? age : null, party = is && dresses(fete, d.id) ? fete : null, key = `${d.id}:${is ? 1 : 0}${old ?? ''}${party ?? ''}`; if (v.key === key) continue; v.key = key; v.on = 0; v.isOpen = is;
      this.foundry.ask({ key, kind: 'room', id: d.id, open: is, age: old, fete: party, seed: Number(d.id.slice(1)) }).then(data => { if (!this.gone && v.key === key) { v.fill(data); if (this.away) v.group.visible = false; else this.seat(); } });
    }
    this.guests = { heroes, people, crowd }; const here = new Set([...heroes, ...people].map(h => h.name));
    for (const name of [...this.actors.keys()]) if (!here.has(name) && !name.startsWith('civil')) this.drop(name); this.started = true; if (!this.away) this.seat(true);
  }
  drop(name) { this.actors.get(name)?.fig.dispose(); this.actors.delete(name); }
  lookFor(name) {
    if (HERO_LOOKS[name]) return HERO_LOOKS[name]; if (name.startsWith('civil')) return ARCHETYPES[Number(name.slice(5)) % 100]; const p = this.guests.people.find(q => q.name === name);
    return lookOf(p ?? { name, age: 40, look: { height: 1.74, build: 1, hair: 'court', tint: '#4a3a2e', skin: '#d9a27c', top: '#5a6470', legs: '#2f3440', prop: null } });
  }
  figure(name) { let a = this.actors.get(name); if (!a) { a = { name, fig: new Figure(name, this.lookFor(name), lightSet()) }; this.scene.add(a.fig.mesh); this.actors.set(name, a); } return a; }
  // Distribue les places de chaque salle : héroïnes d'abord, puis habitants, puis civils.
  seat(all) {
    const taken = {}, take = (id, want) => {
      const v = this.rooms[id]; if (!v?.ready) return null; const s = v.spots, set = taken[id] ??= new Set(); let i = want ? s.findIndex((q, j) => q.pose === want && !set.has(j)) : -1; if (i < 0) i = s.findIndex((q, j) => q.star > 1 && !set.has(j)); if (i < 0) i = s.findIndex((q, j) => q.star && !set.has(j));
      if (i < 0) i = s.findIndex((_, j) => !set.has(j)); if (i < 0) return null; set.add(i); return s[i];
    };
    const put = (name, id, pose) => { const s = take(id, pose), old = this.actors.get(name); if (!s) { if (old) { old.spot = null; old.fig.mesh.visible = false; } return; } const a = this.figure(name); if (a.room === id && a.spot === s && !all) return; a.room = id; a.spot = s; a.fig.mesh.visible = true; a.fig.place(ORIGIN(this.rooms[id]), s, this.rooms[id].lights, id); };
    for (const h of this.guests.heroes) put(h.name, h.room, h.pose); for (const p of this.guests.people) put(p.name, p.at);
    const spare = SPARE.filter(id => this.rooms[id].isOpen), n = spare.length ? Math.min(this.quality ? 40 : 18, Math.round(this.guests.crowd / 9)) : 0, keep = new Set();
    for (let i = 0; i < n; i++) { const name = 'civil' + (i * 7 + this.slot * 13) % 100; keep.add(name); put(name, spare[i % spare.length]); } for (const k of [...this.actors.keys()]) if (k.startsWith('civil') && !keep.has(k)) this.drop(k);
  }

  // Guirlandes d'ampoules tendues dans les salles communes et sur le toit, aux couleurs du festival.
  festival(colors) {
    if (this.lights) { this.lights.removeFromParent(); this.lights.geometry.dispose(); this.lights.material.dispose(); this.lights.dispose(); this.lights = null; } if (!colors) return; const at = [], hue = colors.map(c => new T.Color(c).multiplyScalar(1.9));
    const string = (x0, x1, y, z, n, sag) => { for (let i = 0; i <= n; i++) { const u = i / n; at.push([x0 + (x1 - x0) * u, y - sag * Math.abs(Math.sin(u * Math.PI * 3)), z]); } };
    for (const id of STRUNG) { const p = PLAN[id]; if (!this.rooms[id].isOpen) continue; string(p.left + 0.1, p.right - 0.1, p.y + 3.3, 2.7, Math.round(p.w * 3), 0.42); string(p.left + 0.1, p.right - 0.1, p.y + 3.35, -0.6, Math.round(p.w * 2.4), 0.3); } string(-22, 22, H + 3.2, 2.9, 110, 0.7);
    const g = new T.SphereGeometry(0.055, 7, 5), m = this.lights = new T.InstancedMesh(g, new T.MeshBasicMaterial(), at.length), q = new T.Matrix4(); at.forEach((p, i) => { m.setMatrixAt(i, q.makeTranslation(...p)); m.setColorAt(i, hue[i % hue.length]); }); m.frustumCulled = false; m.visible = !this.away; this.scene.add(m);
  }

  // --- Caméra ---------------------------------------------------------------------------------------------
  view(x, y, h, snap) { this.aim = { x, y, h, z: 0 }; if (snap) this.cam = { ...this.aim }; }
  overview(snap) { this.view(0, -15.4, this.full, snap); }
  // side : part de l'écran prise par un panneau, à droite.
  room(id, side = 0) { const p = PLAN[id], a = this.camera.aspect, h = Math.max(4.9, (p.w + 0.6) / (a * (1 - side))); this.view(p.x + h * a * side / 2, p.y + 1.72, h); this.above(h); }
  // Écran étroit : le panneau tient le bas, la pièce se cadre au-dessus.
  above(h) { if (innerWidth <= 760) this.aim.y -= h * 0.3; }
  pan(dx, dy) { const k = this.cam.h / innerHeight; this.aim.x = clamp(this.aim.x - dx * k, -24, 24); this.aim.y = clamp(this.aim.y + dy * k, -35, 5); }
  zoom(f, px = innerWidth / 2, py = innerHeight / 2) { const h = clamp(this.aim.h * f, 4.6, this.full), p = this.at(px, py), k = 1 - h / this.aim.h; this.aim.x += (p.x - this.aim.x) * k; this.aim.y += (p.y - this.aim.y) * k; this.aim.h = h; if (h > this.full * 0.97) this.overview(); }
  // Point du plan de coupe sous un pixel.
  at(px, py) { const c = this.camera.position, v = v3.set(px / innerWidth * 2 - 1, 1 - py / innerHeight * 2, 0.5).unproject(this.camera).sub(c), t = (D / 2 - c.z) / v.z; return { x: c.x + v.x * t, y: c.y + v.y * t }; }
  pick(px, py) {
    if (this.away || this.scenery) return {}; let best = null, near = 1;
    if (this.cam.h < 15) for (const [name, a] of this.actors) { if (!a.fig.mesh.visible || name.startsWith('civil')) continue; v3.copy(a.fig.mesh.position); v3.y += (a.spot?.pose === 'sit' ? 0.55 : 0.95) * a.fig.scale; const p = this.project(v3), k = innerHeight / this.cam.h, d = Math.hypot((p.x - px) / (0.42 * k), (p.y - py) / (0.95 * k)); if (d < near) { near = d; best = name; } }
    const p = this.at(px, py); return { name: best, room: roomAt(p.x, p.y) };
  }
  project(v) { v.project(this.camera); return { x: (v.x + 1) / 2 * innerWidth, y: (1 - v.y) / 2 * innerHeight }; }
  pin(name) { const a = this.actors.get(name); if (!a?.fig.mesh.visible || !a.spot) return null; v3.copy(a.fig.mesh.position); v3.y += (a.spot.pose === 'sit' ? 1.42 : 1.9) * a.fig.scale; return this.project(v3); }

  // Bavardages d'ambiance : qui parle se tourne vers l'autre et fait un geste ; null fait taire tout le monde.
  chat(name, to, gesture) {
    for (const a of this.actors.values()) if (a.chatting && a.name !== name) { a.fig.talking = false; if (a.name !== to) { a.chatting = false; a.fig.face(null); } } const a = this.actors.get(name), b = this.actors.get(to); if (!a?.spot) return;
    a.chatting = true; a.fig.talking = true; if (gesture) a.fig.gesture(gesture, 3); if (b?.spot && b.room === a.room) { b.chatting = true; a.fig.face(b.spot.x); b.fig.face(a.spot.x); }
  }
  // Quelqu'un d'anonyme dans cette salle, pour prêter sa voix au dépôt.
  someone(room, n) { const l = [...this.actors.values()].filter(a => a.room === room && a.spot && a.name.startsWith('civil')); return l.length ? l[n % l.length].name : null; }

  // --- Lieux à part : appartement ou carte --------------------------------------------------------------------
  async visit(kind, id, data, key = '') {
    this.leave(true); const w = kind === 'flat' ? FLAT.w : SET_W, v = new Volume(this.scene, { x: FAR, y: 0, w }, kind === 'flat' ? CAST[data.name].home.wall : '#8a7f7a'); v.on = 1; this.away = { v, kind }; this.show(false);
    const d = await this.foundry.ask({ key: `${kind}:${id}:${key}`, kind, id, data, seed: 5, now: true }); if (this.gone || this.away?.v !== v) return false; v.fill(d);
    this.view(FAR, 1.72, kind === 'flat' ? Math.max(4.5, 8.4 / this.camera.aspect) : 4.9, true); return true;
  }
  show(on) { for (const v of [...Object.values(this.rooms), ...this.extras]) v.group.visible = on; for (const o of [this.sky, this.rock, this.frames, this.hull]) o.mesh.visible = on; for (const a of this.actors.values()) a.fig.mesh.visible = on && !!a.spot; if (this.lights) this.lights.visible = on; }
  leave(keep) { if (!this.away) return; this.unstage(); for (const f of this.away.guests ?? []) f.dispose(); this.away.v.dispose(); this.away = null; if (!keep) { this.show(true); this.seat(true); } }
  guest(name, i = 0) { const v = this.away?.v; if (!v?.ready) return; const s = v.spots.filter(q => q.pose === 'stand'), spot = (s.length ? s : v.spots)[i]; if (!spot) return; const f = new Figure(name, this.lookFor(name), v.lights); f.place(ORIGIN(v), spot, v.lights); v.group.parent.add(f.mesh); (this.away.guests ??= []).push(f); }

  // --- Tête-à-tête ------------------------------------------------------------------------------------------------
  // cast : trois personnes au plus. where : salle, ou rien pour le lieu visité.
  async stage(cast, where) {
    this.unstage(); const v = where ? this.rooms[where] : this.away?.v; if (!v) return; const turn = this.turn = {}; while (!v.ready && !this.gone) await new Promise(r => setTimeout(r, 60)); if (this.gone || this.turn !== turn) return; v.on = v.want = 1;
    const n = cast.length, free = this.front(v, n), gap = n > 2 ? 0.66 : 0.78; this.scenery = { v, cast: [] }; for (const f of this.away?.guests ?? []) f.mesh.visible = false;
    if (where) for (const a of this.actors.values()) if (cast.includes(a.name) || (a.room === where && a.spot && Math.abs(a.spot.x - free) < 1.6 && a.spot.z > 0.2)) a.fig.mesh.visible = false;
    cast.forEach((name, i) => {
      const off = i - (n - 1) / 2, spot = { x: free + off * gap, y: 0, z: 1.75 - (n > 2 && !off ? 0.35 : 0), ry: n > 1 ? -Math.sign(off) * 0.42 : 0.12, pose: 'stand' }, one = { name, spot, pilot: this.real(name) };
      if (one.pilot) { one.pilot.root.position.set(v.plan.x + spot.x, v.plan.y, spot.z); one.pilot.root.rotation.y = spot.ry + Math.PI; } else { const lit = this.portraitLight(v, free); one.fig = new Figure(name, this.lookFor(name), lit, true); one.fig.place(ORIGIN(v), spot, lit); this.scene.add(one.fig.mesh); } this.scenery.cast.push(one);
    });
    const px = v.plan.x + free, h = Math.max(n > 2 ? 2.1 : n > 1 ? 1.8 : 1.5, (n > 2 ? 1.9 : n > 1 ? 1.55 : 0.8) / this.camera.aspect), top = Math.max(...cast.map(c => this.lookFor(c).height ?? 1.7)); this.aim = { x: px, y: v.plan.y + top - h * 0.36, h, z: 1.75 }; this.cam = { ...this.aim, h: h * 1.35, y: this.aim.y + 0.1 };
    const tint = new T.Color(...(v.lamps[0]?.color ?? [1, 0.9, 0.8])).lerp(new T.Color(1, 0.93, 0.88), 0.55); this.key.color.copy(tint); this.fill.color.copy(tint); this.back.color.set(CAST[cast[0]]?.home.accent ?? '#ffb0d0').lerp(new T.Color(1, 0.8, 0.9), 0.3);
    this.key.position.set(px - 1.5, v.plan.y + 2.9, 4.6); this.key.target.position.set(px, v.plan.y + 1.2, 1.7); this.back.position.set(px + 1.6, v.plan.y + 2.6, -0.6); this.back.target.position.set(px, v.plan.y + 1.35, 1.7); this.key.intensity = 11; this.back.intensity = 13; this.fill.intensity = 0.42;
  }
  // Une lampe douce devant les visages, à la place de la plus faible de la salle : elle ne touche que les figurines du tête-à-tête.
  portraitLight(v, x) { const { uL, uLC } = v.lights, c = new T.Color(...(v.lamps[0]?.color ?? [1, 0.9, 0.8])).lerp(new T.Color(1, 0.9, 0.8), 0.55); return { ...v.lights, uL: { value: [uL.value[0], uL.value[1], new T.Vector4(x - 1.7, 2.5, 3.2, 2.1)] }, uLC: { value: [uLC.value[0], uLC.value[1], c] } }; }
  // Une place dégagée, vers l'avant, loin des murs.
  front(v, n) { const w = v.plan.w / 2 - 0.7 - n * 0.4, s = v.spots.filter(q => q.pose === 'stand' && Math.abs(q.x) < w).sort((a, b) => b.z - a.z)[0]; return s?.x ?? 0; }
  // La vraie pilote quand le module sait la construire ; sinon null, et la figurine prend sa place.
  real(name) {
    if (!HERO_LOOKS[name] || !Pilot.prototype.expression || this.live.length > 2) return null; let p = null; const h = this.app.profile?.data.heroes[name] ?? {};
    try { p = new Pilot(this.scene); p.motion = this.app.options?.motion ?? 1; p.dress(name, h.costume ?? 'Tactical', { hair: h.hair ?? undefined, look: drawn(h.form) ?? undefined, level: levelFor(this.app.options, h.costume ?? standard(name)), colors: h.colors ?? undefined }); this.live.push(p); return p; } catch (e) { console.warn('Pilote indisponible, figurine à la place :', name, e); p?.root?.removeFromParent(); try { p?.dispose?.(); } catch { /* rien de plus à libérer */ } return null; }
  }
  // Les lèvres suivent la réplique, le temps qu'on la lirait à voix haute.
  say(name, face, blush, text) {
    const s = this.scenery; if (!s) return; for (const c of s.cast) { const on = c.name === name; if (c.fig) { c.fig.talking = on; c.fig.pose = on ? 'talk' : c.fig.look.rest ?? 'stand'; if (on) c.fig.tone = blush ? 1 : 0; } else if (!on) c.pilot.talk?.(0); else { c.pilot.talk?.(text ? Math.min(12, Math.max(1.3, text.length * 0.062)) : 2.4, text); if (face) c.pilot.expression(face); } }
    const c = s.cast.find(q => q.name === name); if (c && s.cast.length > 1) this.aim.x = s.v.plan.x + s.cast.reduce((t, q) => t + q.spot.x, 0) / s.cast.length * 0.7 + c.spot.x * 0.3;
  }
  unstage() {
    this.turn = null; const s = this.scenery; if (!s) return; for (const c of s.cast) { c.fig?.dispose(); if (c.pilot) { c.pilot.root.removeFromParent(); c.pilot.dispose?.(); } } this.live = []; this.scenery = null; this.key.intensity = this.back.intensity = this.fill.intensity = 0;
    for (const a of this.actors.values()) a.fig.mesh.visible = !this.away && !!a.spot; for (const f of this.away?.guests ?? []) f.mesh.visible = true;
  }

  // --- Image ----------------------------------------------------------------------------------------------------------
  update(dt) {
    const t = this.time += dt, o = this.app.options ?? {}, calm = o.motion ?? 1; SHARED.uTime.value = t % 1000; SHARED.uBeat.value = Math.pow(Math.max(0, Math.sin(t * Math.PI * 2)), 6); SHARED.uCalm.value = o.flash === false || calm < 0.5 ? 1 : 0; G.uTime.value = t; this.sky.set(this.slot, Math.min(1, dt * 0.6));
    const c = this.cam, a = this.aim, k = 1 - Math.exp(-dt * (this.scenery ? 2.6 : 4.4)), cam = this.camera, talk = this.scenery ? 1 : 0; for (const q of ['x', 'y', 'z']) c[q] += (a[q] - c[q]) * k; c.h *= Math.pow(a.h / c.h, k);
    const dist = c.h / 2 / Math.tan(cam.fov * Math.PI / 360), sx = this.drift.x * c.h * (talk ? 0.16 : 0.05) + Math.sin(t * 0.31) * c.h * 0.006 * calm, sy = this.drift.y * c.h * 0.04 + Math.sin(t * 0.23) * c.h * 0.004 * calm, z = talk ? c.z : D / 2;
    cam.position.set(c.x + sx, c.y - sy + c.h * (talk ? 0.05 : 0.03), z + dist); cam.lookAt(c.x + sx * 0.15, c.y, talk ? z : z - 1.5 * Math.min(1, 6 / c.h)); cam.updateMatrixWorld();
    const top = c.y + c.h * 0.6 + 1, low = c.y - c.h * 0.6 - 4, near = c.h < 24; this.tick++;
    if (this.away) { this.away.v.update(dt, t); for (const f of this.away.guests ?? []) f.update(dt, t); } else {
      for (const [id, v] of Object.entries(this.rooms)) { const p = v.lights.uPick; p.value += ((this.hover === id && !talk ? 1 : 0) - p.value) * Math.min(1, dt * 10); v.update(dt, t); } for (const e of this.extras) e.update(dt, t); this.traffic(dt);
      let i = 0; for (const q of this.actors.values()) { i++; const y = q.fig.mesh.position.y; if (!q.fig.mesh.visible || y > top || y < low || (!near && (this.tick + i) % 3)) continue; q.fig.alive(near ? dt : dt * 3, calm < 0.5); q.fig.update(near ? dt : dt * 3, t); }
    }
    if (talk) for (const q of this.scenery.cast) { q.fig?.update(dt, t, this.drift.x * 0.25 - q.spot.ry * 0.5); if (q.pilot) { q.pilot.look?.(cam.position); q.pilot.update(dt, t, { idle: true, wind: 0.05, velocity: 0, aimX: 0, aimY: 0 }); } }
  }
  traffic(dt) {
    const l = this.lift; l.wait -= dt; if (l.wait <= 0) { const d = l.to - l.y; if (Math.abs(d) < 0.02) { l.wait = 3 + Math.random() * 5; l.to = FLOORS[Math.floor(Math.random() * 7)]; } else l.y += Math.sign(d) * Math.min(dt * 2.2, Math.abs(d)); } this.cabin.group.position.y = l.y;
    this.trainX += dt * 17; if (this.trainX > 190) this.trainX = -130; this.train.forEach((v, j) => { v.group.position.x = this.trainX - j * 8.4; });
  }
  // Ombre de contact de tous ceux qu'on voit.
  ground() {
    const c = this.contact, o = this.cam, far = o.h > 24; c.begin(); const put = (f, spot, v) => { const l = v.lights.uL.value[0]; if (f.mesh.visible && spot) c.add(v.plan.x + spot.x + (spot.pose === 'sit' ? Math.sin(spot.ry) * 0.3 : 0), v.plan.y + (spot.pose === 'sit' ? Math.max(0, spot.y - 0.5) : spot.y), spot.z + (spot.pose === 'sit' ? Math.cos(spot.ry) * 0.3 : 0), { x: v.plan.x + l.x, y: v.plan.y + l.y, z: l.z }, spot.pose === 'sit', f.scale); };
    if (this.away) for (const f of this.away.guests ?? []) put(f, f.spot, this.away.v); else if (!far) for (const a of this.actors.values()) if (a.spot && Math.abs(this.rooms[a.room].plan.y - o.y) < o.h) put(a.fig, a.spot, this.rooms[a.room]); if (this.scenery) for (const q of this.scenery.cast) if (q.fig) put(q.fig, q.spot, this.scenery.v); c.end();
  }
  // Une seule salle se reflète : celle que la caméra regarde. Le reste disparaît le temps de la vue retournée.
  reflect() {
    const c = this.cam, id = this.away ? null : roomAt(c.x, c.y), v = this.away?.v ?? this.rooms[id]; if (this.wet && this.wet !== v) this.wet.lights.uMirK.value = 0; this.wet = null; if (!this.pool || !v?.ready || c.h > (v.far = Math.max(9.5, v.plan.w / this.camera.aspect + 2))) return; this.wet = v;
    const hid = [], keep = new Set([v.group]); for (const a of this.actors.values()) if (a.room === id && !this.away) keep.add(a.fig.mesh); for (const f of this.away?.guests ?? []) keep.add(f.mesh); for (const q of this.scenery?.cast ?? []) if (q.fig) keep.add(q.fig.mesh);
    for (const o of this.scene.children) if (o.visible && !o.isLight && !keep.has(o)) { o.visible = false; hid.push(o); } SHARED.tMir.value = this.none; v.lights.uMirK.value = 0; const fine = SHARED.uFine.value; SHARED.uFine.value = 0;
    this.pool.plane.constant = -(v.plan.y + 0.012); this.pool.render(this.app.renderer, this.scene, this.camera); for (const o of hid) o.visible = true; SHARED.uFine.value = fine; SHARED.tMir.value = this.pool.target.texture; SHARED.uMir.value.copy(this.pool.matrix); v.lights.uMirK.value = Math.min(1, (v.far - c.h) / 1.5);
  }
  render() { if (this.waiting.length) this.develop(); this.ground(); this.reflect(); const hid = this.away ? [] : this.cull(), few = this.cam.h > 24 && !this.away ? this.coarse() : []; this.lens.render(this.time, !!this.live.length, this.key.target.position); for (const o of hid) o.visible = true; for (const g of few) g.setDrawRange(0, Infinity); }
  // Vue d'ensemble : sans les pièces plus petites qu'un pixel.
  coarse() { const l = new Set(); for (const v of [...Object.values(this.rooms), ...this.extras]) if (v.mesh) l.add(v.mesh.geometry); for (const a of this.actors.values()) l.add(a.fig.mesh.geometry); for (const g of l) if (g.userData.core) g.setDrawRange(0, g.userData.core); return l; }
  // Les salles hors du cadre, leur brume et leurs habitants ne coûtent rien.
  cull() {
    const f = this.frustum ??= new T.Frustum(), b = this.cullBox ??= new T.Box3(), hid = [], off = o => { if (o.visible) { o.visible = false; hid.push(o); } }; f.setFromProjectionMatrix(m4.multiplyMatrices(this.camera.projectionMatrix, this.camera.matrixWorldInverse.copy(this.camera.matrixWorld).invert()));
    const out = {}; for (const [id, v] of Object.entries(this.rooms)) { const p = v.plan; b.min.set(p.x - p.w / 2 - 0.4, p.y - 0.4, -D / 2 - 0.4); b.max.set(p.x + p.w / 2 + 0.4, p.y + H + 0.4, D / 2 + 1); if (out[id] = !f.intersectsBox(b)) off(v.group); }
    for (const a of this.actors.values()) if (out[a.room]) off(a.fig.mesh); return hid;
  }
  resize() { this.app.renderer.getDrawingBufferSize(size2); const a = this.camera.aspect = innerWidth / innerHeight; this.camera.updateProjectionMatrix(); PIXELS.value = size2.y / (2 * Math.tan(this.camera.fov * Math.PI / 360)); this.lens.resize(size2.x, size2.y); this.full = Math.max(51, 50 / a); }

  // Portrait d'une figurine, rendu une fois puis gardé en image.
  // Les visages se préparent un par image : ouvrir une longue liste ne fige rien. L'attente est une image vide qui porte le nom.
  portrait(name) { const got = this.faces.get(name); if (got) return got; if (!this.waiting.includes(name)) this.waiting.push(name); return `${EMPTY}#${encodeURIComponent(name)}`; }
  develop() { const name = this.waiting.shift(); if (!name) return; const old = `${EMPTY}#${encodeURIComponent(name)}`, url = this.shoot(name); for (const i of document.querySelectorAll('#ely img')) if (i.getAttribute('src') === old) i.src = url; }
  shoot(name, px = 144) {
    if (this.faces.has(name)) return this.faces.get(name); const r = this.app.renderer, sc = new T.Scene(), L = lightSet(), accent = CAST[name]?.home.accent ?? '#8fb0d0'; L.uL.value[0].set(-0.9, 2.3, 1.5, 0.95); L.uLC.value[0].setRGB(1, 0.9, 0.82); L.uL.value[1].set(1.2, 1.9, -0.8, 1.3); L.uLC.value[1].set(accent); L.uAmb.value.setRGB(0.07, 0.06, 0.07); L.uWall.value.setRGB(0.4, 0.3, 0.36);
    const f = new Figure(name, this.lookFor(name), L, true); f.place({ x: 0, y: 0 }, { x: 0, y: 0, z: 0, ry: 0.32, pose: 'stand' }, L); f.update(0.1, 2, -0.3); sc.background = new T.Color(accent).multiplyScalar(0.12); sc.add(f.mesh);
    const cam = new T.PerspectiveCamera(20, 1, 0.1, 10), y = 1.52 * f.scale; cam.position.set(0, y + 0.02, 1.32 * f.scale); cam.lookAt(0, y, 0); const rt = new T.WebGLRenderTarget(px, px, { samples: 4 }), old = r.getRenderTarget(), buf = new Uint8Array(px * px * 4);
    r.setRenderTarget(rt); r.clear(); r.render(sc, cam); r.readRenderTargetPixels(rt, 0, 0, px, px, buf); r.setRenderTarget(old); rt.dispose(); f.dispose();
    const cv = document.createElement('canvas'), g = cv.getContext('2d'); cv.width = cv.height = px; const im = g.createImageData(px, px), curve = v => 255 * Math.pow(Math.min(1, v / 255 * 1.25), 1 / 2.2);
    for (let yy = 0; yy < px; yy++) for (let xx = 0; xx < px; xx++) { const s = ((px - 1 - yy) * px + xx) * 4, d = (yy * px + xx) * 4; for (let q = 0; q < 3; q++) im.data[d + q] = curve(buf[s + q]); im.data[d + 3] = 255; } g.putImageData(im, 0, 0); const url = cv.toDataURL('image/webp', 0.9); this.faces.set(name, url); return url;
  }
  dispose() {
    this.gone = true; this.festival(null); for (const f of this.away?.guests ?? []) f.dispose(); this.unstage(); this.away?.v.dispose(); this.foundry.dispose(); for (const v of [...Object.values(this.rooms), ...this.extras]) v.dispose(); for (const n of [...this.actors.keys()]) this.drop(n); clearFigures();
    for (const o of [this.sky, this.rock, this.frames, this.hull]) o.dispose(); this.contact.dispose(); this.pool?.dispose(); this.none.dispose(); SHARED.tMir.value = null; this.key.shadow.map?.dispose(); this.lens.dispose(); for (const [u, v] of this.saved) u.value = v; for (const [u, v] of this.tints) u.value.copy(v);
  }
}
