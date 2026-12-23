// Objectifs de terrain partagés par la campagne et les missions. Chaque tâche : { goal, done, text, start?(s), step?(s, dt, input), evening?(s) }.
import { INFECTED } from '../infected.js';
import { civils, convoy, facing, mark, notice, prop, dropProp, rnd, spot, stepConvoys, addAlly, removeAlly, sweepAllies, rescue } from './tools.js';
import { arrive } from './field.js';

const crowd = (s, o, r) => s.foes.some(f => !f.docile && Math.hypot(f.x - o.x, f.z - o.z) < r);

// Convois : trips[jour] = nombre de départs. L'objectif compte les personnes arrivées.
export const escort = (goal, trips, unit) => ({
  goal, done: 0, text: unit.text ?? 'Couvrir les convois', kind: 'escort',
  start(s) { const n = trips[Math.min(s.day, trips.length) - 1] ?? 0; this.due = Array.from({ length: n }, (_, i) => s.left * (0.1 + 0.6 * i / Math.max(1, n))); },
  step(s, dt) {
    while (this.due?.length && this.due[0] <= s.dayTime) { this.due.shift(); convoy(s, { ...unit, count: false }); }
    stepConvoys(s, dt); this.done = civils(s).saved; for (const a of s.allies) if (a.path) mark(s, 'garder', a, `${a.name} · ${Math.ceil(a.people * a.hp / a.max)}`);
  },
  evening(s) { arrive(s); this.done = civils(s).saved; }, setup(s) { civils(s).total += trips.reduce((n, v) => n + v, 0) * unit.people; }
});

// Objets ou abris à garder debout, remis en état chaque matin. On compte ceux qui tiennent encore à la fin de la partie.
export const guard = (goal, items, text) => ({
  goal, done: items.length, text, kind: 'guard', setup(s) { for (const i of items) if (i.people) civils(s).total += i.people; },
  start(s) { this.list ??= items.map(i => addAlly(s, { ...spot(s, i.u, i.v), ...i })); for (const a of this.list) if (a.hp > 0) a.hp = Math.min(a.max, a.hp + a.max * 0.35); this.count(s); },
  step(s) { sweepAllies(s); this.count(s); for (const a of this.list) if (a.hp > 0) mark(s, 'garder', a, `${a.name} · ${Math.ceil(a.hp / a.max * 100)} %`); },
  count() { this.done = this.list.filter(a => a.hp > 0).length; },
  // À la fin, ceux qui vivaient sous ces abris sont comptés sauvés.
  close(s) { for (const a of this.list ?? []) if (a.hp > 0) { const n = a.shared ? Math.ceil(a.people * a.hp / a.max) : a.people; if (n) rescue(s, n, a.people - n); removeAlly(s, a, true); } }
});

// Points à tenir un par un : la pilote se place en face, aucun infecté ne doit s'en approcher.
export const reach = (goal, seconds, text, label, { perDay = 1, clear = 3.2 } = {}) => ({
  goal, done: 0, text, kind: 'reach', start(s) { this.today = 0; this.wait = s.left * 0.15; },
  step(s, dt) {
    if (this.done >= goal || this.today >= perDay && s.day < s.lastDay) return; if ((this.wait -= dt) > 0) return;
    const p = this.point ??= { ...spot(s, [-0.6, 0.55, 0, 0.75, -0.3, 0.3, -0.8][this.done % 7], 0.1), y: 0, t: 0, label }; if (!p.told) { p.told = true; s.emit('point', { point: p }); notice(s, label, 'Placez-vous en face et tenez', { x: p.x, z: p.z }); }
    p.held = facing(s, p, 3); p.clear = !crowd(s, p, clear); if (p.held && p.clear) p.t += dt; mark(s, 'aller', p, `${label} · ${Math.floor(p.t / seconds * 100)} %`); this.progress = p.t / seconds;
    if (p.t >= seconds) { this.done++; this.today++; this.point = null; this.progress = 0; this.wait = 6; s.emit('pointDone', { point: p }); notice(s, `${label} · ${this.done} sur ${goal}`); }
  }
});

// Cibles de décor à détruire. each(s, p, dt) : ce qu'elles font tant qu'elles tiennent.
export const destroy = (goal, { hp, label, kind, v = 0.55, r = 1.2, y = 1.2, text, each, sights }) => ({
  goal, done: 0, text, kind: 'destroy', setup(s) { this.left = Array.from({ length: goal }, (_, i) => ({ hp, ...spot(s, goal > 1 ? -0.7 + 1.4 * i / (goal - 1) : 0, v + (i % 2) * 0.12) })); },
  start(s) { for (const o of this.left) if (o.hp > 0 && !s.props.includes(o.prop)) o.prop = prop(s, { id: kind, kind, label, x: o.x, z: o.z, y, r, hp: o.hp, max: hp, on: () => { o.hp = 0; this.done++; notice(s, `${label} · ${this.done} sur ${goal}`); } }); },
  step(s, dt) { const p = this.left.find(o => o.hp > 0 && (!sights || s.seen(o) || o.found)); for (const o of this.left) { if (o.hp <= 0) continue; if (sights && !o.found && s.seen(o)) { o.found = true; notice(s, label, 'Repéré', { x: o.x, z: o.z }); } o.hp = Math.max(1, o.prop.hp); each?.(s, o, dt); } if (p) mark(s, 'tirer', p.prop); },
  close(s) { for (const o of this.left) if (o.prop) dropProp(s, o.prop); }
});

// Récupération : un porteur part du réseau, charge l'objet et revient. S'il tombe, l'objet reste sur place.
export const fetch = (goal, label, { perDay = 1, hp = 130 } = {}) => ({
  goal, done: 0, text: `Rapporter : ${label}`, kind: 'fetch', start(s) { this.today = 0; this.wait = s.left * 0.12; this.runner = null; },
  step(s, dt) {
    if (this.done < goal && !this.runner && (this.today < perDay || s.day === s.lastDay) && (this.wait -= dt) <= 0) {
      this.item ??= { ...spot(s, (rnd(s) - 0.5) * 1.3, 0.36 + rnd(s) * 0.14), y: 0.4, label }; const home = spot(s, this.item.x > 0 ? 0.3 : -0.3, -0.05);
      this.runner = convoy(s, { kind: 'porteur', name: 'Porteuse', people: 0, count: false, hp, speed: 2.4, r: 0.5, path: [home, { x: this.item.x, z: this.item.z, halt: 5 }, home], onLeg: (_, o) => { if (o.leg === 2) { o.loaded = true; s.emit('pickup', { item: this.item }); } } }); s.emit('point', { point: this.item });
    }
    for (const o of stepConvoys(s, dt)) if (o === this.runner) { this.runner = null; this.wait = o.done === 'sauf' ? Math.max(8, s.rules.days[s.day - 1] * 0.3) : 5; if (o.done === 'sauf') { this.done++; this.today++; this.item = null; notice(s, `${label} · ${this.done} sur ${goal}`); } else notice(s, 'Porteuse à terre', 'L’objet est resté sur place'); }
    if (this.runner) mark(s, 'garder', this.runner, this.runner.loaded ? 'Elle revient' : 'Porteuse'); else if (this.item) mark(s, 'viser', this.item);
  },
  // Le soir, une porteuse encore dehors rentre avec ce qu'elle tient.
  evening(s) { if (this.runner) { if (this.runner.loaded) { this.done++; this.item = null; } removeAlly(s, this.runner, true); this.runner = null; } }
});

// Observation : garder la cible dans le réticule sans tirer. Des infectés paisibles errent, assez solides pour survivre à une balle perdue ; en abattre trop fait échouer.
export const observe = (goal, seconds, { docile = 7, tolerance = 3, perDay = 2 } = {}) => ({
  goal, done: 0, killed: 0, text: 'Observer sans abattre les paisibles', kind: 'observe',
  start(s) { this.calm = []; this.today = 0; this.wait = s.left * 0.12; for (let i = 0; i < docile; i++) { const at = spot(s, -0.85 + 1.7 * i / Math.max(1, docile - 1), 0.25 + rnd(s) * 0.4); this.calm.push(s.spawn(i % 2 ? 'Z004' : 'Z001', at.x, at.z, { docile: true, free: true, dps: 0, hp: INFECTED.Z001.hp * 3.5, speed: 0.5 })); } this.scan = null; },
  step(s, dt, input) {
    // Les paisibles marchent d'un point à l'autre et n'attaquent jamais.
    for (const f of this.calm) if (s.foes.includes(f)) { if (!f.walk || Math.hypot(f.walk.x - f.x, f.walk.z - f.z) < 2.5) f.walk = { ...spot(s, (rnd(s) - 0.5) * 1.7, 0.2 + rnd(s) * 0.45), hp: 1e9, max: 1e9, peace: true }; f.target = f.walk; f.attack = false; mark(s, 'épargner', f, 'Paisible'); }
    if (this.done >= goal || (this.today >= perDay && s.day < s.lastDay) || (this.wait -= dt) > 0) return; const live = this.calm.filter(f => s.foes.includes(f) && !f.scanned); if (!this.scan || !live.includes(this.scan)) { this.scan = live[0] ?? null; this.t = 0; } const f = this.scan; if (!f) return; mark(s, 'viser', f, `Observer · ${Math.floor((this.t ?? 0) / seconds * 100)} %`);
    const aim = input.aim; if (!aim || input.fire) return; const x = f.x - aim.o.x, y = (f.y ?? 0) + f.h * 0.65 - aim.o.y, z = f.z - aim.o.z, l = Math.hypot(x, y, z) || 1; if ((x * aim.d.x + y * aim.d.y + z * aim.d.z) / l < 0.9975) return;
    this.t += dt; this.progress = this.t / seconds; if (this.t >= seconds) { f.scanned = true; this.done++; this.today++; this.wait = s.rules.days[s.day - 1] * 0.7 / perDay; this.scan = null; this.progress = 0; s.emit('scan', { foe: f }); notice(s, `Observation · ${this.done} sur ${goal}`); }
  },
  kill(s, c) { if (!c.foe.docile || c.source === 'lightning' || c.source === 'map') return; this.killed++; notice(s, 'Infecté paisible abattu', `${this.killed} sur ${tolerance} tolérés`); if (this.killed > tolerance) s.lose('innocents'); }
});

// Nœud endormi : une sonde l'étudie tant que le bruit reste bas. perDay échantillons par jour au plus ; un retard se rattrape le lendemain. Chaque tir fait du bruit ; à 100, il se réveille.
export const study = (goal, seconds, { wakes = 3, perDay = goal } = {}) => ({
  goal, done: 0, noise: 0, wakes: 0, t: 0, text: 'Étudier le nœud sans le réveiller', kind: 'study',
  start(s) { this.node ??= { ...spot(s, 0, 0.35), y: 1, label: 'Nœud' }; if (!s.props.includes(this.body)) this.body = prop(s, { id: 'noeud', kind: 'noeud', label: 'Nœud endormi : ne pas tirer', ...this.node, r: 1, hp: 1e9 }); this.shots = s.stats.shots; this.hp = this.body.hp; },
  step(s, dt) {
    const shots = s.stats.shots - this.shots, hit = this.body.hp < this.hp; this.shots = s.stats.shots; this.hp = this.body.hp;
    this.noise = Math.min(100, Math.max(0, this.noise + shots * Math.min(9, 60 * s.interval * 0.32) + (hit ? 12 : 0) - 11 * dt)); mark(s, 'épargner', this.node, `Bruit ${Math.round(this.noise)} %`);
    if (this.noise >= 100) { this.noise = 25; this.wakes++; this.t = Math.max(0, this.t - seconds * 0.4); s.emit('nodeWake', { node: this.node }); notice(s, 'Le nœud s’éveille', `${this.wakes} sur ${wakes}`); for (let i = 0; i < 5; i++) s.spawn('Z002', this.node.x + (i - 2) * 1.6, this.node.z - 14, { free: true }); if (this.wakes >= wakes) return s.lose('reveil'); }
    if (this.done < goal && this.done < perDay * s.day && this.noise < 70) this.t += dt * (1 - this.noise / 140); this.progress = this.t / seconds; if (this.t >= seconds) { this.t = 0; this.done++; notice(s, `Échantillon · ${this.done} sur ${goal}`); }
  }, close(s) { if (this.body) dropProp(s, this.body); }
});

// Tâche simple pilotée par une fonction.
export const count = (goal, text, more) => ({ goal, done: 0, text, kind: 'count', ...more });

// Duel : un champion revient, blessé, tant qu'il n'est pas tombé.
export const duel = (id, name, hp) => ({
  goal: 1, done: 0, text: `Affronter ${name}`, kind: 'duel', hp, start(s) { this.foe = null; this.wait = 5; },
  step(s, dt) {
    if (this.done) return; if (this.foe) { if (s.foes.includes(this.foe)) { this.hp = this.foe.hp; mark(s, 'viser', this.foe, name); } else if (this.foe.hp <= 0) { this.done = 1; notice(s, name, 'C’est fini'); } return; }
    if ((this.wait -= dt) > 0) return; const m = s.map.mouth(s.hordeRandom, s.day); this.foe = s.spawn(id, m.x, m.z, { hp: this.hp, name, champion: true, y: m.y ?? 0 }); this.foe.max = hp; notice(s, name, 'Le voilà', { x: m.x, z: m.z });
  }
});
// Tâches l’une après l’autre, une étape par jour au plus.
export const sequence = list => ({
  goal: list.length, done: 0, kind: 'sequence', get text() { return list[Math.min(this.done, list.length - 1)].text; }, get now() { return list[this.done]; }, setup(s) { for (const t of list) t.setup?.(s); },
  start(s) { this.rest = false; this.now?.start?.(s); }, step(s, dt, input) { const t = this.now; if (!t || this.rest) return; t.step?.(s, dt, input); if (t.done >= t.goal) { t.close?.(s); this.done++; this.rest = true; if (this.now) notice(s, 'Demain', this.text); } this.progress = this.now?.done / (this.now?.goal ?? 1); }, evening(s) { this.now?.evening?.(s); }, kill(s, c) { this.now?.kill?.(s, c); }, close(s) { this.now?.close?.(s); }
});
