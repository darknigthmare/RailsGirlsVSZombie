// MODE011 à deux humaines (config.second) : la deuxième pilote joue avec les mêmes règles que la première, arme, compétence, signature, garde et abordages compris.
// Principe : tout ce qui appartient à une pilote (OWN) vit dans son siège. Pendant son tour, ces valeurs prennent la place de celles de la partie, puis reviennent.
// config.second : { hero, weapon, evolution, platform, armor, secondaries, support, copy }. Commandes : input.input2, mêmes champs que input. Sans elles, l'IA de coop.js prend la main.
// s.viewer (0 ou 1) dit seulement quel écran regarde : il change la forme des événements, jamais les règles.
import { Effects, clamp, dist } from '../core.js';
import { cardEffects } from '../cards.js';

export const OWN = ['pilot', 'gun', 'base', 'kit', 'hero', 'weapon', 'evolution', 'platform', 'armor', 'armorHp', 'energy', 'active', 'signature', 'duo', 'duoUsed', 'duoLeft', 'partner', 'invaders', 'jam', 'guardTime', 'streak', 'timed', 'fx', 'secondaries', 'wanted', 'energyBudget', 'support', 'supportState',
  'aimRay', 'aimPoint', 'precise', 'delayed', 'hull', 'railJam', 'stowed', 'swapped', 'swapWait', 'tool', 'groove', 'focus', 'focusLeft', 'bondDays', 'ghost', 'copying', 'dash', 'flight', 'flights', 'config', 'k'];
// Effets de toute l'équipe, recopiés d'un siège à l'autre, et effets propres à la deuxième pilote.
const TEAM = ['generators', 'map', 'mode', 'weather', 'event', 'cards', 'tech', 'supply'], MINE = ['hero', 'tuning', 'weapon', 'platform', 'armor', 'support', 'timed', 'tool'];
// Ce que sa présence apporte au réseau commun.
const GIVEN = ['charge', 'genDamage', 'credits', 'foeSpeed', 'foeDamage', 'outage', 'warning', 'lure'], HEARD = ['dayStart', 'dayEnd', 'income', 'genHit', 'genDown', 'bossStart', 'build'];
// Événements qui ne parlent que de la pilote qui les provoque.
export const PERSONAL = new Set(['fire', 'reload', 'reloaded', 'overheat', 'cooled', 'skill', 'signature', 'pilotHit', 'switch', 'guard', 'board', 'defend', 'tool', 'copy', 'order', 'secondaryFire', 'swap', 'dash', 'shield', 'groove', 'armor']);
export const DOWN = 12, GAP = 2.6;

export class Seat {
  constructor(s, gear) {
    const t = s.map.tracks[0], c = s.config; Object.assign(this, { s, uid: s.nextId++, index: 0, down: 0, human: true, stats: { shots: 0, hits: 0, kills: 0 }, wait: 0, team: {} });
    this.own = Object.fromEntries(OWN.map(k => [k, undefined])); const u = t.min + (t.max - t.min) * 0.75;
    Object.assign(this.own, { pilot: { track: 0, u, v: 0, x: 0, y: 0, z: 0, yaw: 0, hp: 100, max: 100, still: 0, travelled: 0 }, fx: new Effects(s), energy: 0, duo: 0, duoUsed: false, duoLeft: 0, partner: null, invaders: [], timed: [], streak: 0, guardTime: 0, evolution: null,
      config: { ...c, hero: gear.hero, weapon: gear.weapon, partner: null, support: gear.support ?? null, copy: gear.copy ?? null, profile: gear.profile, secondWeapon: null, secondEvolution: null, livery: undefined } });
    this.sync(); this.run(() => { s.setLoadout(gear.hero, gear.weapon, { evolution: gear.evolution ?? null, platform: gear.platform ?? 'T001', armor: gear.armor ?? null, secondaries: gear.secondaries ?? [], support: gear.support ?? null }); s.place(); this.tell('setup'); });
  }
  get x() { return this.own.pilot.x; } get y() { return this.own.pilot.y; } get z() { return this.own.pilot.z; } get yaw() { return this.own.pilot.yaw; } get u() { return this.own.pilot.u; } get v() { return this.own.pilot.v; } get track() { return this.own.pilot.track; }
  get gun() { return this.own.gun; } get base() { return this.own.base; } get hero() { return this.own.hero; } get weapon() { return this.own.weapon; } get platform() { return this.own.platform; } get secondaries() { return this.own.secondaries; } get hp() { return this.own.pilot.hp; } get max() { return this.own.pilot.max; }
  // Joue fn à la place de cette pilote. Imbriqué, il ne fait rien de plus.
  run(fn) {
    const { s, own } = this; if (s.seat === 1) return fn(); const host = this.host = {}; for (const k of OWN) { host[k] = s[k]; s[k] = own[k]; } s.seat = 1;
    try { return fn(); } finally { for (const k of OWN) { own[k] = s[k]; s[k] = host[k]; } s.seat = 0; }
  }
  // Hors de son tour, seules ses propres règles écoutent : les cartes et la météo ont déjà parlé pour l'équipe.
  tell(hook, ctx = {}) { for (const n of MINE) for (const e of this.fx(n)) e.on?.[hook]?.(this.s, ctx, e.rank ?? 1); return ctx; }
  fx(n) { return (this.s.seat === 1 ? this.s.fx : this.own.fx).groups.get(n) ?? []; }
  sync() { const fx = this.own.fx; for (const n of TEAM) { const g = this.s.fx.groups.get(n); if (g && g !== this.team[n]) { this.team[n] = g; fx.set(n, g); } } }
  // Un achat fait depuis ce siège profite à l'équipe : ses cartes et technologies repartent vers l'autre.
  share() { const { s, own } = this; s.fx.set('cards', cardEffects(s.cards)); own.fx.set('cards', cardEffects(s.cards)); this.team.cards = s.fx.groups.get('cards'); for (const n of ['tech', 'supply']) { const g = own.fx.groups.get(n); if (g && g !== this.team[n]) { s.fx.set(n, g); this.team[n] = s.fx.groups.get(n); } } }
  // Aide apportée au réseau : règle posée dans les effets de la première pilote.
  help() {
    const keys = GIVEN.filter(k => MINE.some(n => this.fx(n).some(e => e.stats?.[k] !== undefined))), sum = (k, ctx) => this.run(() => { let n = 0; for (const g of MINE) for (const e of this.fx(g)) { const v = e.stats?.[k]; if (v !== undefined) n += typeof v === 'number' ? v * (e.rank ?? 1) : v(this.s, ctx, e.rank ?? 1) || 0; } return n; });
    this.s.fx.set('second', [{ id: 'second', stats: Object.fromEntries(keys.map(k => [k, (s, ctx) => (s.seat === 1 ? 0 : sum(k, ctx))])), on: Object.fromEntries(HEARD.map(k => [k, (s, ctx) => { if (s.seat !== 1) this.run(() => this.tell(k, ctx)); }])) }]);
  }
  apart() { const { s } = this, p = s.pilot, t = s.track, o = s.lead.pilot; if (o.track !== p.track || Math.abs(o.u - p.u) >= GAP) return; const side = p.u >= o.u ? 1 : -1, room = side > 0 ? t.max - o.u : o.u - t.min, to = o.u + (t.loop || room >= GAP ? side : -side) * GAP; p.u = t.loop ? to : clamp(to, t.min, t.max); p.v = 0; s.place(); }
  // Le tour complet de la deuxième pilote. Même ordre que Siege.step.
  turn(dt, input) {
    if (input.aim) this.aim = input.aim; this.firing = !!(input.fire && input.aim); this.sync(); const { s } = this, before = { shots: s.stats.shots, hits: s.stats.hits, kills: s.stats.kills };
    this.run(() => {
      if (this.down > 0) { if ((this.down -= dt) <= 0) rise(s, this); input = {}; }
      s.stepPilot(dt, input); this.apart(); s.stepGun(dt, input); s.stepSkills(dt, input); if (!s.fighting) return; s.stepGuard(dt, input);
      if (input.fire && input.aim && !s.guarding) { s.gun.firing += dt; s.fire(input.aim); } else s.gun.firing = 0; if (!s.fighting) return;
      if (s.timed.length) { for (const b of s.timed) b.left -= dt; if (s.timed.some(b => b.left <= 0)) { s.timed = s.timed.filter(b => b.left > 0); s.fx.set('timed', s.timed.map(b => b.effect)); } }
      s.stepSecondariesOf(dt, input); s.stepBoard(dt, input); this.tell('step', { dt, input });
    });
    for (const k in before) this.stats[k] += s.stats[k] - before[k];
  }
  rest() { this.down = 0; this.run(() => { s_reset(this.s); }); this.help(); }
}
const s_reset = s => { s.pilot.hp = s.pilot.max; Object.assign(s.gun, { ammo: s.magazine, heat: 0, reload: 0, locked: false }); s.invaders = []; s.jam = 0; };
const rise = (s, o) => { o.down = 0; s.pilot.hp = s.pilot.max * 0.5; s.emit('seatUp', { wing: o, hero: s.hero, me: s.seat === s.viewer }); };

// Installe la deuxième place. stepSecondaries vient de l'appelant, pour garder ce fichier sans boucle d'imports.
export function seats(s, gear, stepSecondaries) {
  const base = Object.getPrototypeOf(s), lead = s.lead = { index: -1, down: 0, uid: s.nextId++, get pilot() { return s.seat === 1 ? this.held : s.pilot; } }; s.seat = 0; s.viewer ??= 0; s.stepSecondariesOf = (dt, input) => stepSecondaries(s, dt, input);
  // La première pilote, vue par l'autre : mêmes champs qu'une tourelle d'équipière.
  for (const k of ['x', 'y', 'z', 'yaw', 'u', 'v', 'track', 'hp', 'max']) Object.defineProperty(lead, k, { get: () => lead.pilot[k] }); for (const k of ['gun', 'base', 'hero', 'weapon', 'platform', 'secondaries']) Object.defineProperty(lead, k, { get: () => s[k] });
  const hide = (k, value) => Object.defineProperty(s, k, { value, enumerable: false, configurable: true, writable: true }), now = () => (s.seat === 1 ? s.second ?? lead : lead);
  hide('emit', (type, detail = {}) => {
    if (PERSONAL.has(type) && s.seat !== s.viewer) { const wing = now(); if (type === 'fire') base.emit.call(s, 'wingFire', { ...detail, wing }); else if (type === 'reload') base.emit.call(s, 'wingReload', { wing }); else if (type === 'skill' || type === 'signature') base.emit.call(s, 'mateSkill', { wing, name: detail.name, hero: s.hero, great: type === 'signature' }); return; }
    base.emit.call(s, type, detail);
  });
  hide('hurtPilot', (value, from) => { if (!(now().down > 0)) base.hurtPilot.call(s, value, from); });
  // Une tourelle à terre se relève seule. Deux à terre en même temps, et le siège est perdu.
  hide('lose', reason => { const me = now(), other = me === lead ? s.second : lead; if (reason === 'pilote' && !(other.down > 0)) { me.down = DOWN; for (const i of s.invaders) i.foe.aboard = false; s.invaders = []; s.emit('seatDown', { wing: me, hero: s.hero, seconds: DOWN, me: s.seat === s.viewer }); return; } base.lose.call(s, reason); });
  hide('board', f => { const w = s.second, near = s.seat === 1 || lead.down > 0 || (!(w.down > 0) && dist(w, f) < dist(lead, f)); return near && s.seat !== 1 ? w.run(() => base.board.call(s, f)) : base.board.call(s, f); });
  hide('launch', p => base.launch.call(s, { seat: s.seat, ...p }));
  hide('stepProjectiles', dt => { const all = s.projectiles, mine = all.filter(p => p.seat === 1); s.projectiles = all.filter(p => p.seat !== 1); base.stepProjectiles.call(s, dt); const rest = s.projectiles; if (!mine.length) return; s.projectiles = mine; s.second.run(() => base.stepProjectiles.call(s, dt)); s.projectiles = rest.concat(s.projectiles); });
  hide('fireSuper', () => { const ok = base.fireSuper.call(s); if (ok !== false) s.superSeat = s.seat; return ok; });
  hide('stepSuper', (dt, input) => { const two = s.input2 ?? {}; if (s.phase === 'judgment') s.second.run(() => { s.stepPilot(dt, two); s.second.apart(); }); base.stepSuper.call(s, dt, s.superSeat === 1 && s.phase !== 'judgment' && two.ground ? { ...input, ground: two.ground } : input); });
  hide('step', (dt, input) => { if (input.aim) lead.aim = input.aim; lead.firing = !!(input.fire && input.aim); s.input2 = input.input2 ?? null; if (lead.down > 0 && s.fighting) { if ((lead.down -= dt) <= 0) rise(s, lead); input = { input2: input.input2 }; } base.step.call(s, dt, input); });
  // Ce que tient l'autre pilote, vu du siège en cours.
  hide('mate', () => (s.seat === 1 ? s.second.host : s.second.own));
  // Chaque danger annoncé se juge pour les deux pilotes (src/sim/bosses/kit.js).
  hide('eachSeat', fn => { fn(); s.second.run(fn); });
  // Action de menu faite depuis un siège.
  hide('seatAct', (seat, fn) => { if (seat !== 1) return fn(); const r = s.second.run(fn); s.second.share(); return r; });
  // L'ordre des groupes fixe l'ordre des additions : on les ouvre tous d'avance, pour qu'un aperçu de boutique sur un seul écran ne change rien.
  const open = fx => { for (const n of ['cards', 'tech', 'supply', 'tool', 'timed']) if (!fx.groups.has(n)) fx.set(n, []); }; open(s.fx);
  s.second = new Seat(s, gear); open(s.second.own.fx); const run = s.second.run.bind(s.second); s.second.run = fn => { if (s.seat !== 1) lead.held = s.pilot; return run(fn); }; s.second.help(); return s.second;
}
// La partie telle que la voit la deuxième joueuse : mêmes noms, ses propres valeurs. Lecture pour l'écran ; toute action passe par seatAct.
export function seatView(s) {
  const v = Object.create(s), own = s.second.own; for (const k of OWN) Object.defineProperty(v, k, { get: () => own[k], set: x => { own[k] = x; }, configurable: true });
  for (const k of ['forecast', 'genCharge']) v[k] = (...a) => s[k](...a); for (const k of ['dailyCharge', 'canLaunch']) Object.defineProperty(v, k, { get: () => s[k] });
  // Champs simples remplacés à chaque pas : lus et écrits sur la partie elle-même.
  for (const k of ['events', 'offers', 'stalls', 'credits', 'projectiles', 'stats', 'ledger', 'nextId']) Object.defineProperty(v, k, { get: () => s[k], set: x => { s[k] = x; }, configurable: true });
  Object.defineProperty(v, 'wings', { get: () => [s.lead, ...s.wings.slice(1)] }); v.drain = () => s.drain(); v.view = 1; v.source = s; return v;
}
