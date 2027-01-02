// Moteur de partie. Aucun rendu, aucune horloge : tout passe par step(dt, input). Le contenu vit dans les modules voisins (voir docs/architecture.md).
import { landed, walled } from './maps/murs.js';
import { data, bible, STEP, RAIL, SPAWN_Z, SLOTS, rng, clamp, dist, norm, hitCapsule, hitSphere, hitBox, inBox, Effects } from './core.js';
import { weaponStats, weaponEffects, FIRE } from './weapons.js';
import { applyElement, stepElements } from './elements.js';
import { setupSecondaries, setupSupport, stepSecondaries } from './secondaries.js';
import { PLATFORMS } from './platforms.js';
import { SUPERS } from './supers.js';
import { cardEffects, drawCards } from './cards.js';
import { HEROES, heroTuning } from './heroes.js';
import { DUOS, duoOf } from './duos.js';
import { GENERATORS, GENERATOR_EFFECTS, placement, upgradePrice, upgradeGen, sellPrice, sellGen } from './generators.js';
import { openShop, rerollStalls, lockStall, canReroll } from './shop.js';
import { ARMORS } from './armors.js';
import { SHAPES } from './shapes.js';
import { posture, partY, partZ, headY, headZ } from './posture.js';
import { INFECTED, BEHAVIOURS, MAX_FOES } from './infected.js';
import { MUTATIONS } from './mutations.js';
import { schedule } from './director.js';
import { BOSSES } from './bosses/index.js';
import { MAPS, roomy } from './maps/index.js';
import { paceOf } from './maps/pace.js';
import { MODES } from './modes/index.js';
import { WEATHER_EFFECTS, rollWeather, visibility, seen } from './weather.js';
import { DAY_EVENTS, rollDayEvent } from './dayevents.js';
import { Grand, grandMap, wantsGrand } from './grand/index.js';

export { data, bible, STEP, RAIL, SPAWN_Z, SLOTS, SHAPES, HEROES, rng };

// Corps couché : [distance à la tête en fraction de la taille, zone].
const LYING = [[0.17, 'torso'], [0.27, 'torso'], [0.37, 'torso'], [0.5, 'leg'], [0.62, 'leg'], [0.76, 'leg']];
const WALL = { wall: true, kind: 'mur' };
export class Siege {
  // config : { seed, hero, partner, weapon, evolution, secondaries, platform, armor, superweapon, crisis, map, mode, boss, perks (effets permanents), ...options du mode }
  constructor(config = {}) {
    const c = this.config = { seed: 1, hero: 'Ashley', weapon: 'W001', crisis: '0', map: 'M001', mode: 'MODE001', platform: 'T001', superweapon: 'SW01', secondaries: [], ...config };
    this.mode = MODES[c.mode] ?? MODES.MODE001; this.mode.prepare?.(c, config); const seed = c.seed;
    this.seed = seed; this.hordeRandom = rng(seed); this.shopRandom = rng(seed ^ 0x51ed27); this.weatherRandom = rng(seed ^ 0x9e3779); this.combatRandom = rng(seed ^ 0x2545f4); this.lootRandom = rng(seed ^ 0x1b873593);
    this.crisis = c.crisis; if (c.scale && !wantsGrand(c)) delete c.scale; this.map = c.scale ? grandMap(c.map) : c.walls === false ? roomy(MAPS[c.map] ?? MAPS.M001, c) : roomy(walled(MAPS[c.map] ?? MAPS.M001), c);
    this.rules = { days: data.days, threat: data.threat, density: data.density, crisis: (c.crisis === '0' && c.threat0) || data.crisis[c.crisis], chargeTarget: data.chargeTarget, startCredits: data.startCredits, gens: data.initialGenerators, dayBonus: data.dayBonus, intactBonus: data.intactGeneratorBonus, creditsPerThreat: data.creditsPerThreat, repair: true, build: true, freeCard: true, boss: c.boss ?? 'B001', enrage: data.boss.enrageSeconds, weather: false, events: false, ...this.mode.rules?.(c) };
    this.pace = paceOf(c, c.map); this.rules.creditsPerThreat /= this.pace;
    this.fx = new Effects(this); this.fx.set('perks', c.perks ?? []); // progression permanente, voir src/meta/economy.js
    if (c.scale) this.grand = new Grand(this);
    this.phase = 'construction'; this.day = 1; this.time = 0; this.dayTime = 0; this.nextId = 1; this.credits = this.rules.startCredits; this.charge = 0;
    this.modules = { power: 0, cooling: 0 }; this.cards = {}; this.offers = []; this.stalls = []; this.rerolls = 0;
    this.foes = []; this.allies = []; this.props = []; this.shotsInFlight = []; this.projectiles = []; this.planted = []; this.zones = []; this.telegraphs = []; this.drones = []; this.invaders = []; this.timed = []; this.found = []; this.events = []; this.waves = []; this.queue = [];
    this.stats = { shots: 0, hits: 0, heads: 0, kills: 0, limbs: 0, damage: 0, elites: 0, reactions: 0, bestCombo: 0, killsBy: {} };
    this.combo = 0; this.comboTime = 0; this.streak = 0; this.energy = 0; this.duo = 0; this.duoUsed = false; this.duoLeft = 0; this.superCharge = 0; this.super = null; this.signature = 0; this.active = { cooldown: 0, left: 0 };
    this.pilot = { track: 0, u: 0, v: 0, x: 0, y: 0, z: 0, yaw: 0, hp: 100, max: 100, still: 0, travelled: 0 };
    this.gens = this.rules.gens.map((id, i) => this.makeGen(id, i));
    this.fx.set('generators', GENERATOR_EFFECTS); this.fx.set('map', this.map.effects ?? []); this.fx.set('mode', this.mode.effects ?? []);
    this.setLoadout(c.hero, c.weapon, c);
    this.weather = this.pickWeather(1); this.nextWeather = this.pickWeather(2); this.dayEvent = null; this.nextEvent = null; this.applyDay();
    this.place(); this.props = this.map.props?.(this) ?? []; for (const p of this.props) this.dress(p);
    this.mode.setup?.(this); this.fx.run('setup');
  }

  // --- Événements lus par le rendu, le son et l'interface --------------------
  emit(type, detail = {}) { this.events.push({ type, ...detail }); }
  drain() { const e = this.events; this.events = []; return e; }

  // --- Équipement --------------------------------------------------------------
  setLoadout(hero, weapon, more = {}) {
    if (!['construction', 'shop'].includes(this.phase)) return;
    if (hero) this.hero = hero; if (weapon) { this.weapon = weapon; this.evolution = more.evolution ?? null; }
    for (const k of ['secondWeapon', 'secondEvolution', 'superVariant', 'profile', 'livery', 'support']) if (more[k] !== undefined) this.config[k] = more[k];
    if (more.platform) this.platform = more.platform; if (more.armor !== undefined) this.armor = more.armor; if (more.superweapon) this.superweapon = more.superweapon; if (more.partner !== undefined) this.partner = more.partner;
    this.base = this.fit(weaponStats(this.weapon, this.evolution, 1, this.config.arms)); this.kit = HEROES[this.hero];
    this.fx.set('hero', this.kit.effects); this.fx.set('tuning', heroTuning(this.hero)); this.fx.set('weapon', weaponEffects(this.weapon, this.evolution)); this.fx.set('platform', PLATFORMS[this.platform]?.effects ?? []); this.fx.set('armor', ARMORS[this.armor]?.effects ?? []); this.fx.set('cards', cardEffects(this.cards));
    setupSupport(this); if (more.secondaries ?? (more.support !== undefined && this.wanted)) setupSecondaries(this, more.secondaries ?? this.wanted); this.secondaries ??= [];
    this.gun = { ammo: this.magazine, heat: 0, reload: 0, reloadFull: 0, cooldown: 0, locked: false, spin: 0, firing: 0 };
    this.active = { cooldown: 0, left: 0 }; this.signature = 0;
  }
  // Une arme montée : à l'échelle du terrain, puis de la plateforme.
  fit(base) { if (this.grand) base = this.grand.tune(base); return PLATFORMS[this.platform]?.fit?.(base) ?? base; }
  // Effet temporaire, nommé : le relancer prolonge sa durée au lieu de l'empiler.
  buff(id, seconds, effect) { const old = this.timed.find(b => b.id === id); if (old) old.left = Math.max(old.left, seconds); else this.timed.push({ id, left: seconds, effect }); this.fx.set('timed', this.timed.map(b => b.effect)); }

  // --- Valeurs dérivées. Plafonds de la page 03 ---------------------------------
  sum(key, ctx) { return this.fx.sum(key, ctx); }
  rank(id) { return this.cards[id] ?? 0; }
  get cap() { return this.sum('caps'); }
  get magazine() { return Math.max(1, Math.round(this.base.magazine * (1 + this.sum('magazine')))); }
  get cooling() { return data.heat.coolingPerSecond * (1 + this.modules.cooling * data.modules.cooling.bonus) * Math.max(0.1, 1 + this.sum('cooling')); }
  get interval() { return this.base.interval / Math.max(0.2, 1 + Math.min(1.5 + this.cap, this.sum('fireRate'))); }
  get reloadTime() { return this.base.reload * Math.max(0.3 - this.cap, 1 + this.sum('reload')); }
  get heatPerShot() { return this.sum('noHeat') > 0 ? 0 : this.base.heat * Math.max(0, 1 + this.sum('heat')); }
  get railSpeed() { return (PLATFORMS[this.platform]?.speed ?? RAIL.speed) * Math.max(0.2, 1 + this.sum('railSpeed')); }
  get dailyCharge() { return this.gens.reduce((n, g) => n + this.genCharge(g) * g.hp / g.max, 0); }
  genCharge(g) { return Math.max(0, g.charge * (1 + this.sum('charge', { gen: g }))); }
  get lastDay() { return this.rules.days.length; }
  // Prévision affichée à la boutique : la phrase centrale du jeu.
  forecast(extra = 0) { return Math.min(this.rules.chargeTarget, this.charge + (this.gens.reduce((n, g) => n + (g.hp > 0 ? this.genCharge(g) : 0), 0) + extra) * (this.lastDay - this.day)); }

  // --- Lieux -----------------------------------------------------------------------
  get track() { return this.map.tracks[this.pilot.track]; }
  place() { const p = this.pilot, at = this.track.at(p.u); p.x = at.x; p.y = at.y ?? 0; p.z = at.z ?? 0; p.yaw = at.yaw ?? 0; }
  makeGen(id, slot) { const g = GENERATORS[id], at = this.map.slots[slot], gen = { uid: this.nextId++, gen: true, id, slot, x: at.x, y: at.y ?? 0, z: at.z, name: g.name, hp: g.hp, max: g.hp, charge: g.charge, off: 0, rank: 0, branch: null }; const more = 1 + this.sum('genHp', { gen }); gen.hp = gen.max = g.hp * more; return gen; }
  targets() { return this.gens.filter(g => g.hp > 0).concat(this.allies.filter(a => a.hp > 0)); }
  pickWeather(day) { return this.rules.forcedWeather?.(day, this) ?? rollWeather(this, day); }
  applyDay() { this.fx.set('weather', this.rules.weather ? [WEATHER_EFFECTS[this.weather]] : []); this.fx.set('event', DAY_EVENTS[this.dayEvent]?.effects ?? []); }

  // Portée de vue en mètres (99 par temps clair) et cibles réellement visibles : pour le rendu et les tirs automatiques.
  get visibility() { return visibility(this); }
  seen(f) { return seen(this, f); }

  // --- Journée ---------------------------------------------------------------------
  startDay() {
    if (this.phase !== 'construction' && this.phase !== 'shop') return;
    if (this.phase === 'shop') { this.day++; this.weather = this.nextWeather; this.dayEvent = this.nextEvent; if (this.day < this.lastDay) this.nextWeather = this.pickWeather(this.day + 1); }
    this.phase = 'combat'; this.dayTime = 0; this.left = this.rules.days[Math.min(this.day, this.lastDay) - 1]; this.applyDay();
    this.queue = schedule(this);
    Object.assign(this.gun, { ammo: this.magazine, heat: 0, reload: 0, locked: false }); this.earned = 0; this.dayKills = 0; this.lostToday = 0;
    this.emit('day', { day: this.day, weather: this.weather, event: this.dayEvent });
    this.grand?.start(); this.map.start?.(this); DAY_EVENTS[this.dayEvent]?.start?.(this); this.fx.run('dayStart');
  }
  clearField(dir = { x: 0, z: -1 }) { for (const f of this.foes) this.emit('death', { foe: f, silent: true, dir }); this.foes = []; this.shotsInFlight = []; this.projectiles = []; this.planted = []; this.zones = []; this.telegraphs = []; this.invaders = []; if (this.props.some(p => p.daily)) this.props = this.props.filter(p => !p.daily); this.grand?.clear(); }
  endDay() {
    // L'impulsion abat les survivants ; ils ne rapportent rien.
    this.emit('pulse'); this.clearField(); DAY_EVENTS[this.dayEvent]?.end?.(this); this.map.end?.(this);
    const r = this.rules, ctx = this.fx.run('income', { credits: r.dayBonus, gained: this.dailyCharge }), before = this.charge;
    this.charge = Math.min(r.chargeTarget, this.charge + ctx.gained); this.overflow = Math.max(0, before + ctx.gained - r.chargeTarget);
    const intact = this.gens.filter(g => g.hp >= g.max).length, income = Math.round(ctx.credits + intact * r.intactBonus);
    this.credits += income; this.report = { gained: ctx.gained, intact, kills: this.dayKills, income: this.earned + income };
    this.fx.run('dayEnd'); for (const g of this.gens) g.off = 0; this.pilot.hp = this.pilot.max;
    if (this.mode.dayOver?.(this)) return;
    if (this.day >= this.lastDay && this.charge < r.chargeTarget && !this.canLaunch) return this.lose('charge');
    this.openShop();
  }
  openShop() {
    this.phase = 'shop'; this.rerolls = 0; this.cardTaken = !this.rules.freeCard; this.offers = this.rules.freeCard ? drawCards(this, 3 + this.sum('cardChoices')) : [];
    this.nextEvent = this.rules.events ? rollDayEvent(this, this.day + 1) : null; openShop(this); this.emit('shop');
  }
  win() { if (this.phase === 'victory') return; this.clearField(); this.phase = 'victory'; this.mode.finish?.(this); this.emit('victory'); }
  lose(reason) { if (this.phase === 'defeat' || this.phase === 'victory') return; this.phase = 'defeat'; this.reason = reason; this.mode.finish?.(this); this.emit('defeat', { reason }); }

  // --- Boutique ----------------------------------------------------------------------
  pay(price) { if (this.credits < price) return false; this.credits -= price; return true; }
  earn(credits, ctx) { const v = Math.round(credits * (1 + this.sum('credits', ctx))); this.credits += v; this.earned = (this.earned ?? 0) + v; return v; }
  get rerollPrice() { return Math.max(0, Math.round(Math.min(data.reroll.cap, data.reroll.base + data.reroll.step * this.rerolls) * (1 + this.sum('rerollPrice')))); }
  // Renouvelle la carte gratuite tant qu'elle n'est pas prise, et les étals non verrouillés.
  reroll() { if (this.phase !== 'shop' || !canReroll(this) || !this.pay(this.rerollPrice)) return false; this.rerolls++; if (!this.cardTaken) this.offers = drawCards(this, 3 + this.sum('cardChoices')); rerollStalls(this); return true; }
  lockStall(id) { return lockStall(this, id); }
  addCard(id) { this.cards[id] = this.rank(id) + 1; this.fx.set('cards', cardEffects(this.cards)); this.gun.ammo = this.magazine; this.fx.run('cardTaken', { id }); this.emit('card', { id }); }
  takeCard(id) { if (this.phase !== 'shop' || this.cardTaken || !this.offers.some(c => c.id === id)) return false; this.addCard(id); this.cardTaken = true; return true; }
  modulePrice(kind) { const m = data.modules[kind]; return this.modules[kind] >= m.max ? null : m.price + m.step * this.modules[kind]; }
  buyModule(kind) { const price = this.modulePrice(kind); if (!this.canBuild || price === null || !this.pay(price)) return false; this.modules[kind]++; return true; }
  buyStall(id) { const o = this.stalls.find(i => i.id === id && !i.sold); if (this.phase !== 'shop' || !o || o.useful?.(this) === false || !this.pay(o.price)) return false; o.sold = true; o.buy(this); this.emit('buy', { offer: o }); return true; }
  get canBuild() { return this.phase === 'shop' || this.phase === 'construction'; }
  freeSlots() { return this.map.slots.map((_, i) => i).filter(i => !this.gens.some(g => g.slot === i && g.hp > 0)); }
  genPrice(id) { return GENERATORS[id] ? Math.round(GENERATORS[id].price * (1 + Math.max(-0.4 - this.cap, this.sum('shopPrice')))) : null; }
  build(id, slot = this.freeSlots()[0], turn = 0) {
    const price = this.genPrice(id);
    if (!this.canBuild || !this.rules.build || !price || !this.freeSlots().includes(slot) || !placement(this, id, slot, turn).ok || !this.pay(price)) return false;
    this.gens = this.gens.filter(g => g.slot !== slot); const gen = this.makeGen(id, slot); if (turn) Object.assign(gen, { turn: turn % 4, yaw: turn % 4 * Math.PI / 2 }); this.gens.push(gen); this.fx.run('build', { gen }); this.emit('build', { slot, gen }); return true;
  }
  // branch : 'production', 'resistance' ou 'utility'. Renvoient false ou null si l'action est refusée.
  upgradePrice(gen, branch) { return upgradePrice(this, gen, branch); }
  upgradeGen(gen, branch) { return upgradeGen(this, gen, branch); }
  sellPrice(gen) { return sellPrice(this, gen); }
  sellGen(gen) { return sellGen(this, gen); }
  // Jamais de résurrection : un générateur détruit se rachète.
  get repairRate() { return data.repairCostPerPoint * (1 + Math.max(-0.4 - this.cap, this.sum('repairPrice'))); }
  get repairCost() { return Math.ceil(this.gens.reduce((n, g) => n + (g.hp > 0 ? g.max - g.hp : 0), 0) * this.repairRate); }
  repair() {
    if (!this.canBuild || !this.rules.repair || this.credits <= 0) return false; const rate = this.repairRate;
    for (const g of [...this.gens].sort((a, b) => b.charge - a.charge)) { if (g.hp <= 0) continue; const points = Math.min(g.max - g.hp, this.credits / rate); g.hp += points; this.credits -= points * rate; }
    this.credits = Math.floor(this.credits + 1e-6); return true;
  }

  // --- Super-arme et assaut final -------------------------------------------------------
  get canLaunch() { return this.charge >= this.rules.chargeTarget - this.sum('launchEarly'); }
  launchJudgment() {
    if (this.phase !== 'shop' || !this.canLaunch) return false;
    this.phase = 'judgment'; this.judgment = 0; this.beam = { x: 0, z: this.grand ? -40 : -20 }; this.super = { id: this.superweapon, t: 0, final: true }; SUPERS[this.superweapon].start?.(this); this.emit('judgment', { id: this.superweapon }); return true;
  }
  // Hors Classic Siege, la super-arme se recharge en combat : 2 points par seconde et par générateur.
  fireSuper() { if (this.super || this.superCharge < 100) return false; this.superCharge = 0; this.beam = { x: 0, z: this.grand ? -40 : -20 }; this.super = { id: this.superweapon, t: 0 }; SUPERS[this.superweapon].start?.(this); this.emit('super', { id: this.superweapon }); return true; }
  stepSuper(dt, input) {
    const w = SUPERS[this.super.id], b = this.map.bounds; this.super.t += dt;
    if (input.ground) { this.beam.x += (clamp(input.ground.x, -b.x, b.x) - this.beam.x) * Math.min(1, dt * 3); this.beam.z += (clamp(input.ground.z, b.far, b.near) - this.beam.z) * Math.min(1, dt * 3); }
    w.step?.(this, dt, input); if (this.super.t >= w.seconds) { w.end?.(this); this.emit('superEnd', { id: this.super.id }); this.super = null; }
  }
  startBoss(id = this.rules.boss, more = {}) {
    const def = BOSSES[id], hp = (more.hp ?? this.rules.bossHp ?? def.hp ?? data.boss.hp) * this.rules.crisis ** 0.5; this.phase = 'boss';
    const b = { ...SHAPES[id], ...def.shape, uid: this.nextId++, id, name: def.name, boss: true, tags: ['boss'], x: 0, y: 0, z: -34, hp, max: hp, speed: 1, dps: 10, range: 2, cost: 0, state: 'enter', t: 0, stage: 0, open: false, slow: 0, slowBy: 0, stun: 0, heading: 0, seed: 0.5, side: 1, marks: {}, ...more.set };
    if (this.grand) { this.grand.scale(b); this.grand.boss(); } this.boss = b; this.bossTime = 0; this.foes.push(b); Object.assign(this.gun, { ammo: this.magazine, heat: 0 }); def.setup?.(this, b); this.emit('boss', { foe: b }); this.fx.run('bossStart', { foe: b }); return b;
  }

  // --- Infectés ------------------------------------------------------------------------
  // more : { y, mutation, free (ne rapporte rien), hp, ... } copié sur la fiche.
  spawn(id, x, z = SPAWN_Z, more = {}) {
    const d = INFECTED[id], hp = more.hp ?? d.hp, r = this.hordeRandom;
    const f = { uid: this.nextId++, id, name: d.name, tags: d.tags, x, y: 0, z, hp, max: hp, speed: d.speed * (0.9 + r() * 0.2), dps: d.dps, range: d.range, cost: d.cost, ...SHAPES[id], slow: 0, slowBy: 0, stun: 0, marks: {}, target: null, attack: false, armHp: hp * 0.35, legHp: hp * 0.35, crawl: false, lostArm: false, side: r() < 0.5 ? -1 : 1, heading: 0, seed: r(), age: 0, ...more, max: hp };
    this.grand?.dress(f, more); this.foes.push(f); BEHAVIOURS[id]?.spawn?.(this, f); this.grand?.born(f); if (f.mutation) MUTATIONS[f.mutation].apply(this, f); this.fx.run('spawn', { foe: f });
    this.emit('spawn', { foe: f }); if (f.cost >= 4) this.emit('warn', { kind: id, x, z, foe: f }); return f;
  }
  slow(f, amount, seconds) { f.slowBy = Math.max(f.slow > 0 ? f.slowBy : 0, Math.min(f.boss ? 0.15 : 0.6, amount)); f.slow = Math.max(f.slow, seconds); }
  stun(f, seconds) { if (f.boss || f.noStun) return; f.stun = Math.max(f.stun, seconds); this.emit('stun', { foe: f, seconds }); this.fx.run('stun', { foe: f, seconds }); }
  push(f, dx, dz) { if (f.boss || f.heavy) return; f.x += dx; f.z += dz; }
  inRadius(x, z, r) { return this.foes.filter(f => Math.hypot(f.x - x, f.z - z) <= r + f.r); }
  element(f, element, more = {}) { applyElement(this, f, element, more); }

  // --- Dégâts reçus par le camp -----------------------------------------------------------
  // Tir ennemi : cible = générateur, allié ou s.pilot. kind choisit l'image et le son ; onHit remplace les dégâts.
  shoot(f, target, { kind = 'acid', damage = 5, speed = 10, y = 1.5, arc = 2.2, onHit = null } = {}) { const s = { uid: this.nextId++, kind, x: f.x, y, z: f.z, x0: f.x, y0: y, z0: f.z, target, t: 0, life: Math.max(0.2, Math.hypot(target.x - f.x, target.z - f.z) / speed), damage, arc, from: f, onHit }; this.shotsInFlight.push(s); return s; }
  // Danger annoncé : { kind, x, z, r, side, seconds, run(s) }. Au moins 1 s pour un boss.
  telegraph(t) { t = { uid: this.nextId++, t: 0, ...t, seconds: (t.seconds ?? 1) + this.sum('warning') }; this.telegraphs.push(t); this.emit('telegraph', { ...t }); return t; }
  hurtTarget(o, value, from) { if (o === this.pilot) this.hurtPilot(value, from); else if (o.gen) this.hurtGen(o, value, from); else { o.hp = Math.max(0, o.hp - value); if (!o.hp) { this.emit('allyDown', { ally: o }); this.fx.run('allyDown', { ally: o }); } } }
  hurtGen(g, value, from) {
    if (g.hp <= 0) return; const c = this.fx.run('genHit', { gen: g, value: value * Math.max(0.2 - this.cap, 1 + this.sum('genDamage', { gen: g, from })), from }), before = g.hp / g.max;
    g.hp = Math.max(0, g.hp - Math.max(0, c.value)); const after = g.hp / g.max;
    if (before >= 0.25 && after < 0.25 && after > 0) this.emit('critical', { gen: g });
    if (!g.hp) { const k = this.fx.run('genDown', { gen: g, saved: false }); if (k.saved) return; this.lostToday = (this.lostToday ?? 0) + 1; this.emit('genDown', { gen: g }); }
  }
  healGen(g, value) { if (g.hp > 0) g.hp = Math.min(g.max, g.hp + value); }
  disableGen(g, seconds) { g.off = Math.max(g.off, seconds * Math.max(0.2, 1 + this.sum('outage'))); this.emit('genOff', { gen: g, seconds: g.off }); }
  hurtPilot(value, from) {
    const c = this.fx.run('pilotHit', { value: value * Math.max(0.2 - this.cap, 1 + this.sum('pilotDamage', { from })), from }); if (c.value <= 0) return;
    this.pilot.taken = (this.pilot.taken ?? 0) + c.value; this.pilot.hp = Math.max(0, this.pilot.hp - c.value); this.emit('pilotHit', { value: c.value });
    if (!this.pilot.hp && !this.fx.run('pilotDown', { saved: false }).saved) this.lose('pilote');
  }
  healPilot(value) { this.pilot.hp = Math.min(this.pilot.max, this.pilot.hp + value); }
  // Un infecté monte à bord : 1,2 s pour riposter (input.defend), deux au plus. Raven en garde ne craint rien.
  board(f) { if (this.invaders.length >= 2 || this.sum('noGrip') > 0) { this.push(f, 0, -4); return false; } f.aboard = true; const i = { foe: f, t: 0, limit: 1.2 + this.sum('boardTime') }; this.invaders.push(i); this.emit('board', { foe: f, seconds: i.limit }); return true; }
  // Garde : V maintenu (input.guard). Au bout d'un quart de seconde, la pilote s'abrite : dégâts reçus divisés par deux, aucune agrippe ne passe, mais son arme se tait.
  get guarding() { return this.guardTime >= 0.25; }
  stepGuard(dt, input) { const was = this.guarding; this.guardTime = input.guard ? (this.guardTime ?? 0) + dt : 0; if (this.guarding && !was) this.emit('guard', { target: this.pilot }); }
  stepBoard(dt, input) {
    this.jam = Math.max(0, (this.jam ?? 0) - dt);
    for (const i of [...this.invaders]) {
      i.t += dt; const f = i.foe, p = this.pilot; f.x = p.x + f.side * 1.1; f.z = p.z - 0.9; const done = () => { this.invaders = this.invaders.filter(o => o !== i); f.aboard = false; };
      if (!this.foes.includes(f)) done();
      else if (input.defend) { input.defend = false; done(); this.emit('defend', { foe: f, ok: true }); const c = this.fx.run('defend', { foe: f, damage: 400 }); if (c.damage > 0) this.hurt(f, c.damage, { zone: 'torso', source: 'defend' }); if (f.hp > 0) this.push(f, f.side * 3, -5); }
      else if (i.t >= i.limit && this.guarding) { done(); this.push(f, f.side * 3, -5); this.stun(f, 0.6); this.emit('defend', { foe: f, ok: true, guard: true }); }
      else if (i.t >= i.limit) { done(); this.hurtPilot(this.pilot.max * 0.15, f); this.jam = 1.5; this.push(f, f.side * 2, -3); this.emit('defend', { foe: f, ok: false }); }
    }
  }

  // --- Décor interactif -------------------------------------------------------------------
  // Prop : { id, kind, x, y, z, r, hp, label, on(s, prop) } — on() à la destruction. kind 'chest' se ramasse au tir.
  dress(p) { p.uid ??= this.nextId++; p.max ??= p.hp; p.y ??= 1; return p; }
  addProp(p) { this.props.push(this.dress(p)); this.emit('propIn', { prop: p }); return p; }
  hitProp(p, value) { if (p.wall) return; if (this.phase === 'boss') value *= this.base.duel ?? 1; if (p.hp <= 0) return; p.hp -= value; this.emit('propHit', { prop: p }); if (p.hp <= 0) { this.props = this.props.filter(o => o !== p); this.emit('prop', { prop: p }); p.on?.(this, p); } }
  // Coffre de garde-robe : visible, ramassé d'un tir, ouvert au bilan.
  dropChest(x, z, source) { this.addProp({ id: 'chest', kind: 'chest', x, y: 0.6, z, r: 0.7, hp: 1, label: 'Coffre de garde-robe', on: s => { s.found.push({ kind: 'costume', source, roll: s.lootRandom() }); s.emit('loot', { kind: 'costume', x, z }); } }); }

  // --- Tir --------------------------------------------------------------------------------
  // Repère local d'un corps : z vers l'avant (heading), x vers sa gauche écran.
  // f.rear : boss cabré contre un rempart (Grand Siège), l'avant levé de cet angle.
  local(f, x, y, z) { if (f.rear) { const a = Math.cos(f.rear), b = Math.sin(f.rear); [y, z] = [y * a + z * b, z * a - y * b]; } const c = Math.cos(f.heading), s = Math.sin(f.heading); return { x: f.x + x * c + z * s, y: (f.y ?? 0) + y, z: f.z - x * s + z * c }; }
  trace(o, d, ignore) {
    let best = null; const test = (t, foe, zone, part) => { if (t !== null && (!best || t < best.t)) best = { t, foe, zone, part }; };
    for (const f of this.foes) {
      if (ignore?.includes(f) || f.untouchable) continue; const y0 = f.y ?? 0;
      // La tête suit la posture (accroupi, couché, cabré…) ; debout, les gabarits de shapes.js sont repris tels quels.
      const q = posture(f), oy = q.y, oz = q.z;
      if (f.parts) { for (const p of f.parts) { if (p.off) continue; const w = this.local(f, p.x, partY(f, p, q), partZ(f, p, q)); test(hitSphere(o, d, w.x, w.y, w.z, p.r), f, p.zone, p); } continue; }
      const h = f.crawl ? f.h * 0.42 : f.h, c = Math.cos(f.heading), s = Math.sin(f.heading), hy = headY(f, q), hz = headZ(f, q);
      test(hitSphere(o, d, f.x + s * hz, y0 + hy, f.z + c * hz, f.head * 1.25), f, 'head');
      // Couché, le corps s'étend vers l'avant depuis la tête.
      if (q.lie > 0.5) { const b = Math.min(f.r * 0.62, f.h * 0.085); for (const [k, zone] of LYING) { const z = hz + k * f.h; test(hitSphere(o, d, f.x + s * z, y0 + b * 0.8, f.z + c * z, b), f, zone); } continue; }
      const waist = Math.max(h * 0.12, h * 0.48 + Math.min(0, oy) * 0.8), top = Math.max(waist, h - f.head * 2 + oy), x = f.x + s * oz * 0.5, z = f.z + c * oz * 0.5, drop = Math.min(0, oy) * 0.9;
      test(hitCapsule(o, d, x, y0 + waist, y0 + top, z, f.r), f, 'torso'); test(hitCapsule(o, d, f.x, y0, y0 + waist, f.z, f.r * 0.85), f, 'leg');
      if (!f.boss) for (const k of [-1, 1]) if (!(f.lostArm && k === f.side)) test(hitCapsule(o, d, x + k * f.r * 1.25 * c, y0 + Math.max(0.1, h * 0.45 + drop), y0 + Math.max(0.2, h * 0.8 + drop), z - k * f.r * 1.25 * s, f.r * 0.35), f, 'arm');
      // Points faibles d'un humanoïde : { zone: 'weak', x, y, z, r } ; plus ils sont hauts, plus ils suivent la tête.
      for (const p of f.weak ?? []) if (!p.off) { const k = Math.min(1, Math.max(0, p.y / h - 0.45) / 0.45), w = this.local(f, p.x, p.y + oy * k, p.z + oz * k), t = hitSphere(o, d, w.x, w.y, w.z, p.r); if (t !== null && (!best || t < best.t + 0.25)) best = { t: Math.min(t, best?.t ?? t), foe: f, zone: 'weak', part: p }; }
    }
    this.grand?.trace(o, d, test, ignore); if (this.grand && !best) this.grand.graze(o, d, test, ignore); for (const p of this.props) if (!ignore?.includes(p)) test(hitSphere(o, d, p.x, p.y, p.z, p.r), p, 'prop');
    // Ce qui est dessiné comme un mur plein arrête les balles : obstacles hauts (tall = [rayon, hauteur], box = boîte qui suit l'obstacle) et murs de la carte (maps/murs.js).
    // Ce qui se tient dans l'épaisseur d'un mur reste touchable : personne n'est à l'abri parce qu'il traverse un décor.
    if (!ignore?.includes(WALL)) { const w = this.wallHit(o, d, best?.foe); if (w) test(w.t, WALL, 'prop', w.wall); }
    return best;
  }
  // Premier mur sur le rayon : { t, wall }, ou null. who : la cible visée, qu'un mur qui la contient ne protège pas.
  wallAt(o, d, who = null) { return this.wallHit(o, d, who)?.t ?? null; }
  wallHit(o, d, who = null) {
    let best = null, wall = null; const see = (t, w) => { if (t !== null && t > 0.05 && (best === null || t < best)) { best = t; wall = w; } };
    for (const w of this.map.obstacles ?? []) { if (!(w.r > 0)) continue; if (w.tall) { const y = w.y ?? 0; see(hitCapsule(o, d, w.x, y, y + w.tall[1], w.z, w.tall[0]), w); } if (w.box) { const b = { ...w.box, x: w.x, z: w.z, y: w.y }; if (!(who && inBox(who, b))) see(hitBox(o, d, b), w); } }
    for (const w of this.map.walls ?? []) if (!(w.when && !w.when(this)) && !(who && inBox(who, w))) see(hitBox(o, d, w), w); return best === null ? null : { t: best, wall };
  }
  inWall(f) { return (this.map.walls ?? []).some(w => inBox(f, w)) || (this.map.obstacles ?? []).some(w => w.box && w.r > 0 && inBox(f, { ...w.box, x: w.x, z: w.z })); }
  // Un mur se dresse-t-il entre l'œil o et le point p ?
  covered(o, p) { const x = p.x - o.x, y = p.y - o.y, z = p.z - o.z, l = Math.hypot(x, y, z) || 1, t = this.wallAt(o, { x: x / l, y: y / l, z: z / l }, p); return t !== null && t < l; }
  scatter(d, degrees) { if (!degrees) return d; const a = this.combatRandom() * 6.283, k = Math.tan(degrees * Math.PI / 180) * Math.sqrt(this.combatRandom()), l = Math.hypot(d.x, d.z) || 1, rx = -d.z / l, rz = d.x / l; return norm({ x: d.x + rx * Math.cos(a) * k, y: d.y + Math.sin(a) * k, z: d.z + rz * Math.cos(a) * k }); }
  // Balle instantanée : traverse, ricoche, renvoie le point final pour le rendu.
  hitscan({ o, d }, w = this.base, { damage = w.damage, source = 'main', element = w.element, pierce = 0 } = {}) {
    const struck = [], main = source === 'main', depth = (w.pierce ?? 0) + pierce + (main ? this.sum('pierce') : 0), full = main && this.sum('fullPierce') > 0; let power = 1, end = null, hit = false;
    for (let i = 0; i <= depth; i++) {
      const h = this.trace(o, d, struck); if (!h || h.t > (w.reach ?? 90)) break; struck.push(h.foe); const p = { x: o.x + d.x * h.t, y: o.y + d.y * h.t, z: o.z + d.z * h.t }; end = p;
      if (h.zone === 'prop') { this.hitProp(h.foe, damage * power); hit ||= !h.foe.wall; end = landed(p, h); break; }
      hit = true; this.damage(h.foe, h.zone, power, p, d, h.t, { damage, source, element, part: h.part, weapon: w }); power *= full ? 1 : 0.6;
    }
    if (hit && main && this.sum('ricochet') > this.combatRandom()) { const next = this.foes.filter(f => !struck.includes(f) && Math.hypot(f.x - end.x, f.z - end.z) < 4 + f.r)[0]; if (next) { const p = { x: next.x, y: (next.y ?? 0) + next.h * 0.65, z: next.z }; this.emit('arc', { kind: 'ricochet', a: end, b: p }); this.damage(next, 'torso', power, p, d, 10, { damage, source: 'ricochet', element, weapon: w }); } }
    if (!end) { const ground = d.y < -1e-3 ? -o.y / d.y : Infinity, t = Math.min(ground, w.reach ?? 70); end = { x: o.x + d.x * t, y: Math.max(0, o.y + d.y * t), z: o.z + d.z * t, miss: true, ground: ground <= t }; }
    return { end, hit };
  }
  fire(aim) {
    const g = this.gun, w = this.base; if (g.ammo <= 0 || g.locked || g.reload > 0 || g.cooldown > 0 || this.jam > 0) return;
    const shot = this.fx.run('shot', { aim, ammo: 1, heat: this.heatPerShot, last: g.ammo === 1, extra: 0, power: 1 });
    g.ammo = Math.max(0, g.ammo - shot.ammo); g.cooldown += this.interval; g.heat += shot.heat; this.stats.shots++;
    if (g.heat >= data.heat.max) { g.heat = data.heat.max; g.locked = true; this.emit('overheat'); this.fx.run('overheat'); }
    for (let i = 0; i <= shot.extra; i++) {
      const spread = Math.max(0, (w.spread ?? 0) * (1 + this.sum('spread'))), a = { o: aim.o, d: this.scatter(aim.d, spread) };
      const r = FIRE[w.kind]?.(this, a, w, shot) ?? this.hitscan(a, w, { damage: w.damage * shot.power }); if (r.hit && !i) this.stats.hits++;
      this.emit('fire', { ...r, weapon: this.weapon, kind: w.kind });
    }
  }
  // Projectile du joueur : { x, y, z, vx, vy, vz, g, r, radius, damage, element, life, kind, homing, bounce, onHit(s, p, foe), onEnd(s, p) }.
  launch(p) { p = { uid: this.nextId++, g: 0, r: 0.2, radius: 0, life: 4, kind: 'shell', source: 'main', t: 0, struck: [], ...p }; this.projectiles.push(p); this.emit('launch', { projectile: p }); return p; }
  explode({ x, y = 0.5, z, r, damage, element = null, source = 'main', kind = 'explosion', knock = 1, falloff = 0.5 }) {
    const reach = r * (1 + this.sum('blast')); this.emit('explosion', { x, y, z, r: reach, element, kind });
    for (const f of this.inRadius(x, z, reach)) { if (f.untouchable || Math.abs((f.y ?? 0) + f.h / 2 - y) > reach + f.h / 2) continue; const l = Math.hypot(f.x - x, f.z - z), power = 1 - falloff * Math.min(1, l / reach), d = norm({ x: f.x - x, y: 0.3, z: f.z - z }); this.damage(f, 'torso', power, { x: f.x, y: (f.y ?? 0) + f.h * 0.5, z: f.z }, d, 12, { damage, source, element, area: true }); this.push(f, d.x * knock * power * 0.5, d.z * knock * power * 0.5); }
    this.grand?.burst(x, z, reach, damage, falloff, source); for (const p of [...this.props]) if (Math.hypot(p.x - x, p.z - z) < reach + p.r) this.hitProp(p, damage * (p.blast ?? 1));
  }
  // Zone au sol : { kind, x, z, r, life, dps, slow, pull, element, hostile, follow, step(s, zone, dt) }.
  zone(o) { o = { uid: this.nextId++, t: 0, dps: 0, slow: 0, pull: 0, tick: 0, source: 'zone', ...o }; this.zones.push(o); this.emit('zone', { zone: o }); return o; }
  damage(f, zone, power, p, d, distance, { damage = this.base.damage, source = 'main', element = null, part = null, area = false, weapon = null } = {}) {
    if (f.far) return this.grand.hit(f, zone, power, p, d, { damage, source }); if (f.hp <= 0) return 0; const c = { foe: f, zone, part, power, p, d, distance, source, element, area, weapon }, main = source === 'main' || source === 'ricochet';
    const zoneFactor = zone === 'head' ? data.headshotMultiplier * (1 + this.sum('headMult', c)) : zone === 'weak' ? 2.5 : zone === 'torso' || zone === 'plate' ? 1 : 0.8;
    c.critical = this.combatRandom() < Math.min(0.75 + this.cap, this.sum('crit', c));
    c.value = damage * power * (main ? 1 + this.modules.power * data.modules.power.bonus : 1) * Math.max(0, 1 + this.sum('damage', c)) * zoneFactor * (c.critical ? 2 + this.sum('critDamage', c) : 1);
    if (element) { const free = this.sum('ignoreResist', c) > 0, e = !free && f.immune?.includes(element) ? 0 : 1 + this.sum('elementDamage', c) - (free ? 0 : f.resist?.[element] ?? 0); c.value *= Math.max(0, e); }
    this.fx.run('hit', c); BEHAVIOURS[f.id]?.hit?.(this, f, c); if (f.mutation) MUTATIONS[f.mutation].hit?.(this, f, c); if (f.boss) BOSSES[f.id].hit?.(this, f, c);
    // Plaque : absorbe 70 % jusqu'à rupture ; platePierce en laisse passer une part, l'usure reste la même. f.plate en points, sur le torse ou une partie marquée 'plate'.
    if (f.plate > 0 && !(this.sum('ignorePlates') > 0) && (zone === 'plate' || zone === 'torso')) { const eaten = c.value * 0.7; f.plate -= eaten * (1 + this.sum('plateDamage', c)); c.value -= eaten * Math.max(0, 1 - this.sum('platePierce', c)); c.zone = 'plate'; if (f.plate <= 0) { f.plate = 0; this.emit('plateBreak', { foe: f, p }); } }
    if (f.boss && !f.open && !c.silent) c.value *= 0.4;
    if (element && c.value >= 0) this.element(f, element, { source, p, d, area });
    if (c.silent) return 0; return this.hurt(f, c.value, c);
  }
  // Retrait de points de vie, après tous les calculs. Utilisable seul pour les brûlures, zones et drones.
  hurt(f, value, c = {}) {
    if (f.far) return this.grand.hurt(f, value, c);
    if (f.hp <= 0 || f.untouchable) return 0; const { zone = 'torso', p = { x: f.x, y: (f.y ?? 0) + f.h * 0.6, z: f.z }, d = { x: 0, y: 0, z: -1 }, source = 'effect' } = c;
    f.hp -= value; f.hurtAt = this.time; this.stats.damage += value; if (zone === 'head' && !c.area) this.stats.heads++;
    if (source !== 'tick') this.emit('hit', { ...c, foe: f, zone, p, d, value, source });
    if (!f.boss && !f.parts && f.hp > 0 && zone !== 'torso') {
      const early = 1 + this.sum('limbs');
      if (zone === 'arm' && !f.lostArm && (f.armHp -= value * early) <= 0) { f.lostArm = true; f.dps *= 0.5; this.stats.limbs++; this.emit('limb', { foe: f, limb: 'arm', p, d }); this.fx.run('limb', { foe: f, limb: 'arm' }); }
      if (zone === 'leg' && !f.crawl && (f.legHp -= value * early) <= 0) { f.crawl = true; f.speed *= 0.4; this.stats.limbs++; this.emit('limb', { foe: f, limb: 'leg', p, d }); this.fx.run('limb', { foe: f, limb: 'leg' }); }
    }
    if (f.hp <= 0 || (!f.boss && !f.tags.includes('Élites') && f.hp < f.max * this.sum('execute'))) this.kill(f, zone, p, d, source); return value;
  }
  kill(f, zone, p, d, source = 'main') {
    if (!this.foes.includes(f)) return; f.hp = Math.min(0, f.hp); const c = { foe: f, zone, p, d, source, element: Object.keys(f.marks)[0], burn: !!f.burn };
    BEHAVIOURS[f.id]?.death?.(this, f, c); if (f.mutation) MUTATIONS[f.mutation].death?.(this, f, c); if (c.cancel) return;
    this.foes = this.foes.filter(o => o !== f);
    if (f.boss) { BOSSES[f.id].death?.(this, f); this.emit('death', { foe: f, zone, p, dir: d }); this.fx.run('bossKill', c); this.bossesDown = (this.bossesDown ?? 0) + 1; (this.slain ??= []).push(f.id); if (this.boss === f && !this.mode.bossDead?.(this, f)) this.win(); return; }
    this.stats.kills++; this.stats.killsBy[f.id] = (this.stats.killsBy[f.id] ?? 0) + 1; this.dayKills = (this.dayKills ?? 0) + 1; this.combo++; this.stats.bestCombo = Math.max(this.stats.bestCombo, this.combo); this.streak++; this.comboTime = 2.5 + this.sum('comboTime');
    this.energy = Math.min(100, this.energy + f.cost * 1.1 * (1 + this.sum('energy', c))); this.duo = Math.min(100, this.duo + f.cost * 0.4 * (1 + this.sum('duoGain')));
    const elite = f.tags.includes('Élites'); if (elite) { this.stats.elites++; if (this.lootRandom() < (f.id === 'Z078' ? 0.15 : 0.04)) this.dropChest(f.x, f.z, f.id === 'Z078' ? 'mini-boss' : 'élite'); }
    const credits = this.phase === 'combat' && !f.free ? this.earn(f.cost * this.rules.creditsPerThreat, c) : 0;
    this.fx.run('kill', c); this.emit('death', { foe: f, zone, p, dir: d, credits, burn: c.burn, element: c.element, source });
  }

  // --- Pas de temps ----------------------------------------------------------------------
  // input : { move, climb, fire, aim: { o, d }, precise, reload, skill, ultimate, defend, super, duo, swap, dash, ground: { x, z } }
  step(dt, input) {
    this.time += dt; const fighting = this.phase === 'combat' || this.phase === 'boss';
    if (!fighting && this.phase !== 'judgment') return;
    this.stepPilot(dt, input);
    if (this.phase === 'judgment') { this.judgment += dt; this.stepSuper(dt, input); if (!this.super) this.startBoss(); return; }
    this.stepGun(dt, input); this.stepSkills(dt, input); if (!this.fighting) return; const slow = dt * this.foeTime;
    this.stepGuard(dt, input);
    if (input.fire && input.aim && !this.guarding) { this.gun.firing += dt; this.fire(input.aim); } else this.gun.firing = 0;
    if (!this.fighting) return; if ((this.comboTime -= dt) <= 0) this.combo = 0;
    if (this.timed.length) { for (const b of this.timed) b.left -= dt; if (this.timed.some(b => b.left <= 0)) { this.timed = this.timed.filter(b => b.left > 0); this.fx.set('timed', this.timed.map(b => b.effect)); } }
    stepSecondaries(this, dt, input); this.stepProjectiles(dt); this.stepZones(dt); this.stepFoes(slow); this.stepShots(slow); this.stepBoard(dt, input); this.stepTelegraphs(slow); for (const g of this.gens) g.off = Math.max(0, g.off - dt);
    if (this.super) this.stepSuper(dt, input); this.fx.run('step', { dt, input }); this.map.step?.(this, dt, input); if (this.dayEvent) DAY_EVENTS[this.dayEvent]?.step?.(this, dt); this.mode.step?.(this, dt, input); if (!this.fighting) return; this.grand?.step(slow, dt);
    if (this.phase === 'boss') { const b = this.boss; this.bossTime += dt; if (b?.stasis > 0) b.stasis -= dt; else if (b && b.hp > 0) { b.t += slow; b.slow = Math.max(0, b.slow - dt); if (this.grand) this.grand.shift(b, () => BOSSES[b.id].step(this, b, slow), slow); else BOSSES[b.id].step(this, b, slow); } if (this.fighting && this.bossTime >= this.rules.enrage) this.lose('enrage'); return; }
    this.dayTime += dt; this.left -= dt; while (this.queue.length && this.queue[0].at <= this.dayTime && (this.config.gaps === false || this.foes.length < MAX_FOES)) { const { id, x, z, at, ...more } = this.queue.shift(); this.spawn(id, x, z, more); }
    if (this.rules.gens.length && this.gens.every(o => o.hp <= 0)) return this.lose('reseau');
    if (this.left <= 0) { this.left = 0; this.endDay(); }
  }
  // Ralenti : 1 en temps normal, 0,4 pour un temps ralenti à 40 %. La pilote garde sa vitesse.
  get foeTime() { return Math.max(0.2, 1 + this.sum('foeTime')); }
  get fighting() { return this.phase === 'combat' || this.phase === 'boss'; }
  stepPilot(dt, input) {
    const p = this.pilot, t = this.track, speed = this.railSpeed, want = (this.railJam > 0 ? 0 : clamp(input.move ?? 0, -1, 1)) * speed; this.railJam = Math.max(0, (this.railJam ?? 0) - dt);
    const rate = speed / (want ? RAIL.up / (1 + this.sum('railAccel')) : RAIL.down / (1 + this.sum('railBrake'))) * dt; p.v += clamp(want - p.v, -rate, rate); p.u += p.v * dt; p.travelled += Math.abs(p.v) * dt; p.still = Math.abs(p.v) < 0.1 ? p.still + dt : 0;
    if (t.loop) { const l = t.max - t.min; if (p.u > t.max) p.u -= l; if (p.u < t.min) p.u += l; } else if (p.u > t.max || p.u < t.min) { p.u = clamp(p.u, t.min, t.max); p.v = 0; }
    if (input.climb) { const l = this.map.links?.find(o => o.track === p.track && Math.abs(o.u - p.u) < 1.6 && (!o.dir || o.dir === input.climb)); if (l) { p.track = l.to; p.u = l.toU; p.v = 0; this.emit('switch', { track: p.track }); this.fx.run('switch'); } }
    this.place();
  }
  stepGun(dt, input) {
    const g = this.gun; g.cooldown = Math.max(input.fire ? -dt : 0, g.cooldown - dt); g.heat = Math.max(0, g.heat - this.cooling * dt);
    if (g.locked && g.heat <= data.heat.restartAt) { g.locked = false; this.emit('cooled'); this.fx.run('cooled'); }
    const done = perfect => { g.reload = 0; g.ammo = this.magazine; this.emit('reloaded', { perfect }); this.fx.run('reloaded', { perfect }); };
    if (g.reload > 0) {
      // Recharge parfaite : 0,2 s au milieu. La manquer ne coûte rien.
      const half = 0.1 * (1 + this.sum('perfectWindow')); if (input.reload && Math.abs(g.reload - g.reloadFull / 2) <= half) return done(true);
      if ((g.reload -= dt) <= 0) done(false);
    } else if ((input.reload && g.ammo < this.magazine) || g.ammo <= 0) { const c = this.fx.run('reload', { seconds: this.reloadTime, empty: g.ammo <= 0 }); this.streak = 0; if (c.seconds <= 0) return done(false); g.reload = g.reloadFull = c.seconds; this.emit('reload', { seconds: g.reload }); }
  }
  stepSkills(dt, input) {
    const { active: a, kit } = this; a.cooldown = Math.max(0, a.cooldown - dt); a.left = Math.max(0, a.left - dt); this.signature = Math.max(0, this.signature - dt); this.duoLeft = Math.max(0, this.duoLeft - dt);
    if (input.skill && a.cooldown <= 0) { const long = 1 + this.sum('skillDuration'); this.active = { cooldown: kit.active.cooldown * Math.max(0.3, 1 + this.sum('skillCooldown')), left: kit.active.seconds * long }; this.emit('skill', { name: kit.active.name }); kit.active.start?.(this, input); this.fx.run('skill', { input }); }
    if (input.ultimate && this.energy >= 100) { this.energy = 0; this.signature = kit.signature.seconds * (1 + this.sum('signatureDuration')); this.emit('signature', { name: kit.signature.name, hero: this.hero }); kit.signature.start?.(this, input); this.fx.run('signature', { input }); }
    if (this.active.left > 0) kit.active.step?.(this, dt, input); if (this.signature > 0) kit.signature.step?.(this, dt, input);
    const duo = duoOf(this); if (input.duo && duo && this.duo >= 100 && !this.duoUsed) { this.duoUsed = true; this.duo = 0; this.duoLeft = duo.seconds; this.buff(duo.id, duo.seconds, { id: duo.id, ...duo.effect }); duo.start?.(this, input); this.emit('duo', { id: duo.id, name: duo.name }); } if (this.duoLeft > 0) duo?.step?.(this, dt, input);
    if (this.rules.superCharge) {
      // En assaut final, le réseau est coupé : la super-arme se nourrit des dégâts portés au boss, une charge pour 60 % de sa vie (D205). low : ce qu'il regagne ne paie pas deux fois.
      const b = this.config.gaps !== false && this.phase === 'boss' && this.boss, k = this.rules.superCharge; let gain = 0; if (!b) gain = this.gens.filter(g => g.hp > 0 && !g.off).length * 2 * k * dt; else if (b.hp < (b.low ??= b.max)) { gain = (b.low - b.hp) / b.max / 0.6 * 1000 * k; b.low = b.hp; }
      this.superCharge = Math.min(100, this.superCharge + gain); if (input.super) this.fireSuper(); }
  }
  stepProjectiles(dt) {
    for (const p of this.projectiles) {
      p.t += dt; const x0 = p.x, y0 = p.y, z0 = p.z;
      if (p.homing && p.goal?.hp > 0) { const v = Math.hypot(p.vx, p.vy, p.vz), n = norm({ x: p.goal.x - p.x, y: (p.goal.y ?? 0) + p.goal.h * 0.5 - p.y, z: p.goal.z - p.z }), k = Math.min(1, p.homing * dt); const m = norm({ x: p.vx / v + n.x * k, y: p.vy / v + n.y * k, z: p.vz / v + n.z * k }); p.vx = m.x * v; p.vy = m.y * v; p.vz = m.z * v; }
      p.vy -= p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.step?.(this, p, dt);
      const l = Math.hypot(p.x - x0, p.y - y0, p.z - z0) || 1, h = this.trace({ x: x0, y: y0, z: z0 }, { x: (p.x - x0) / l, y: (p.y - y0) / l, z: (p.z - z0) / l }, p.struck);
      const near = h && h.t <= l + p.r ? h : (() => { const f = this.foes.find(o => !p.struck.includes(o) && !o.untouchable && !o.parts && Math.hypot(o.x - p.x, o.z - p.z) < o.r + p.r && p.y > (o.y ?? 0) && p.y < (o.y ?? 0) + o.h); return f && { foe: f, zone: 'torso' }; })();
      const end = () => { p.dead = true; if (p.radius) this.explode({ x: p.x, y: Math.max(0.1, p.y), z: p.z, r: p.radius, damage: p.damage, element: p.element, source: p.source, kind: p.kind }); p.onEnd?.(this, p); this.emit('impact', { projectile: p }); };
      if (near) { p.struck.push(near.foe); if (near.zone === 'prop') { p.on = landed({ x: p.x, y: p.y, z: p.z }, near); this.hitProp(near.foe, p.damage / (p.weapon?.whole ?? 1)); } else { if (p.onHit?.(this, p, near.foe, near)) continue; if (!p.radius) this.damage(near.foe, near.zone, 1, { x: p.x, y: p.y, z: p.z }, norm({ x: p.vx, y: p.vy, z: p.vz }), 12, { damage: p.damage, source: p.source, element: p.element, part: near.part }); } if (p.pierce > 0) { p.pierce--; p.on = null; } else { end(); continue; } }
      if (p.y <= 0.05 + (this.grand && p.vy < 0 ? this.map.floor(p.x, p.z) : 0)) { if (p.bounce > 0) { p.bounce--; p.y = Math.max(0.06, p.y); p.vy = Math.abs(p.vy) * 0.6; } else { p.y = Math.max(0.05, p.y); p.on = { ground: true }; end(); } } else if (p.t >= p.life) end();
    }
    this.projectiles = this.projectiles.filter(p => !p.dead);
  }
  stepZones(dt) {
    for (const o of this.zones) {
      o.t += dt; o.tick += dt; o.step?.(this, o, dt); const beat = o.tick >= 0.25;
      if (o.hostile) { if (beat && o.dps) for (const g of this.targets().concat(this.pilot)) if (Math.hypot(g.x - o.x, g.z - o.z) < o.r) this.hurtTarget(g, o.dps * o.tick, o); }
      else for (const f of this.inRadius(o.x, o.z, o.r)) { if ((f.y ?? 0) > (this.grand && !f.high ? this.map.H + 1 : 2.5) || f.untouchable) continue; if (o.slow) this.slow(f, o.slow, 0.3); if (o.pull && !f.boss && !f.heavy) { const l = Math.hypot(o.x - f.x, o.z - f.z) || 1; f.x += (o.x - f.x) / l * Math.min(l, o.pull * dt); f.z += (o.z - f.z) / l * Math.min(l, o.pull * dt); } if (beat && o.dps) { if (o.element) this.element(f, o.element, { source: o.source, area: true }); if (!f.immune?.includes(o.element)) this.hurt(f, o.dps * o.tick * (f.boss && !f.open ? 0.4 : 1), { source: 'tick', element: o.element }); } }
      if (beat) o.tick = 0;
    }
    if (this.zones.some(o => o.t >= o.life)) { for (const o of this.zones) if (o.t >= o.life) o.onEnd?.(this, o); this.zones = this.zones.filter(o => o.t < o.life); }
  }
  stepTelegraphs(dt) { for (const t of this.telegraphs) { t.t += dt; if (t.t >= t.seconds) { t.done = true; t.run?.(this, t); this.emit('telegraphEnd', { ...t }); } } this.telegraphs = this.telegraphs.filter(t => !t.done); }
  stepShots(dt) {
    for (const s of this.shotsInFlight) {
      s.t += dt / s.life; s.x = s.x0 + (s.target.x - s.x0) * s.t; s.z = s.z0 + (s.target.z - s.z0) * s.t; s.y = s.y0 + Math.sin(s.t * Math.PI) * s.arc - s.t * (s.y0 - 0.9 - (this.grand ? s.target.y ?? this.map.H : 0));
      if (s.t >= 1) { if (!(s.target === this.pilot && this.sum('evade') > this.combatRandom())) { if (s.onHit) s.onHit(this, s); else this.hurtTarget(s.target, s.damage, s.from); } this.emit('splash', { x: s.x, y: this.grand ? s.y : 0.9, z: s.z, kind: s.kind }); }
    }
    this.shotsInFlight = this.shotsInFlight.filter(s => s.t < 1 && !s.dead);
  }
  retarget(f) {
    const b = BEHAVIOURS[f.id]; let best = Infinity; f.target = null;
    for (const g of this.targets()) { const l = dist(g, f) * (g.gen ? b?.preferGen?.(g, f, this) ?? 1 : 1) * Math.max(0.1, 1 + this.sum('lure', { gen: g, foe: f })); if (l < best) { best = l; f.target = g; } }
  }
  // Avance commune, réutilisable par les comportements : renvoie true une fois à portée.
  walk(f, goal, dt, factor = 1) {
    const dx = goal.x - f.x, dz = goal.z - f.z, l = Math.hypot(dx, dz) || 1, turn = Math.atan2(dx, dz) - f.heading; f.heading += Math.atan2(Math.sin(turn), Math.cos(turn)) * Math.min(1, dt * 5);
    if (l <= f.range + 0.5) return true; const v = f.speed * factor * (f.slow > 0 ? 1 - f.slowBy : 1) * Math.max(0.2, 1 + this.sum('foeSpeed', { foe: f })); let vx = dx / l, vz = dz / l;
    for (const o of this.map.obstacles ?? []) { const ox = f.x - o.x, oz = f.z - o.z, d = Math.hypot(ox, oz), near = o.r + f.r + 0.6; if (d < near && d > 1e-3 && !f.y) { const s = ox * vz - oz * vx < 0 ? 1 : -1, k = (near - d) / 0.6; vx += ox / d * k + (s * oz / d) * 0.8; vz += oz / d * k - (s * ox / d) * 0.8; } }
    f.x += vx * v * dt; f.z += vz * v * dt; return false;
  }
  stepFoes(dt) {
    for (const f of [...this.foes]) {
      if (f.hp <= 0) continue; f.age += dt; stepElements(this, f, dt);
      if (f.burn) { f.burn.left -= dt; f.burn.tick = (f.burn.tick ?? 0) + dt; if (f.burn.tick >= 0.25) { this.hurt(f, f.burn.dps * (1 + this.sum('burn', { foe: f })) * f.burn.tick * (f.boss && !f.open ? 0.4 : 1), { source: 'tick', element: 'Feu' }); f.burn.tick = 0; } if (f.burn.left <= 0) f.burn = null; }
      if (f.hp <= 0 || f.boss) continue; f.slow = Math.max(0, f.slow - dt); if (f.stun > 0) { f.stun -= dt; continue; } if (f.aboard) continue;
      if (f.mutation) MUTATIONS[f.mutation].step?.(this, f, dt); if (!f.target || f.target.hp <= 0) this.retarget(f);
      const goal = f.target ?? this.pilot; f.attack = Math.hypot(goal.x - f.x, goal.z - f.z) <= f.range + 0.5;
      if ((!(f.silenced > 0) || BEHAVIOURS[f.id]?.hushed) && BEHAVIOURS[f.id]?.step?.(this, f, dt)) continue;
      f.attack = this.walk(f, goal, dt);
      if (!f.attack) {
        // Les corps se poussent, ils ne se traversent pas.
        for (const o of this.foes) if (o !== f && !o.boss && !o.y === !f.y) { const sx = f.x - o.x, sz = f.z - o.z, gap = f.r + o.r, s2 = sx * sx + sz * sz; if (s2 < gap * gap && s2 > 1e-6) { const s = Math.sqrt(s2), push = (gap - s) * Math.min(1, dt * 6); f.x += sx / s * push; f.z += sz / s * push; } }
      } else if (f.target) this.hurtTarget(f.target, f.dps * dt * Math.max(0.2, 1 + this.sum('foeDamage', { foe: f })), f);
      else if (!f.boarded && this.phase === 'combat') { f.boarded = this.board(f); }
    }
  }
}
