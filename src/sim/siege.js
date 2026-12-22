// Règles du Classic Siege. Aucun rendu, aucune horloge : tout passe par step(dt, input).
// Les chiffres viennent de la bible (docs/bible/data/classic-siege.json).
import data from '../../docs/bible/data/classic-siege.json' with { type: 'json' };
import { CARDS, RARITY } from './cards.js';

export { data };
export const STEP = 1 / 60;
export const RAIL = { half: 14, speed: 6, up: 0.25, down: 0.2 };
export const SPAWN_Z = -38;
export const SLOTS = [
  [-10, -9], [-5, -9], [0, -9], [5, -9], [10, -9], [-7.5, -14], [7.5, -14], [0, -5]
].map(([x, z]) => ({ x, z }));
export const HEROES = {
  Ashley: { active: { name: 'Quick Burst', cooldown: 12, seconds: 2 }, signature: { name: 'Pink Bullet Storm', seconds: 6 } },
  Raven: { active: { name: 'Heavy Guard', cooldown: 20, seconds: 4 }, signature: { name: 'Dark Reaper', seconds: 5 } }
};
export const SHAPES = {
  Z001: { h: 1.78, r: 0.27, head: 0.15 },
  Z002: { h: 1.66, r: 0.23, head: 0.145 },
  Z021: { h: 2.65, r: 0.62, head: 0.2 },
  Z022: { h: 1.86, r: 0.36, head: 0.16 },
  B001: { h: 3.6, r: 0.8, head: 0.3 }
};

export function rng(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

// Distance à laquelle un rayon passe au plus près d'un segment vertical ; null s'il le rate.
function hitCapsule(o, d, x, y0, y1, z, r) {
  // Cylindre vertical suffisant ici : le tir arrive presque à l'horizontale.
  const ox = o.x - x, oz = o.z - z;
  const a = d.x * d.x + d.z * d.z;
  if (a < 1e-9) return null;
  const b = ox * d.x + oz * d.z, c = ox * ox + oz * oz - r * r;
  const disc = b * b - a * c;
  if (disc < 0) return null;
  const t = (-b - Math.sqrt(disc)) / a;
  const y = o.y + d.y * t;
  return t > 0 && y >= y0 && y <= y1 ? t : null;
}
function hitSphere(o, d, x, y, z, r) {
  const ox = o.x - x, oy = o.y - y, oz = o.z - z;
  const b = ox * d.x + oy * d.y + oz * d.z, c = ox * ox + oy * oy + oz * oz - r * r;
  const disc = b * b - c;
  if (disc < 0) return null;
  const t = -b - Math.sqrt(disc);
  return t > 0 ? t : null;
}

export class Siege {
  constructor({ seed = 1, hero = 'Ashley', weapon = 'W001', crisis = '0' } = {}) {
    this.seed = seed;
    this.hordeRandom = rng(seed);
    this.shopRandom = rng(seed ^ 0x51ed27);
    this.weatherRandom = rng(seed ^ 0x9e3779);
    this.combatRandom = rng(seed ^ 0x2545f4);
    this.crisis = crisis;
    this.phase = 'construction';
    this.day = 1;
    this.credits = data.startCredits;
    this.charge = 0;
    this.gens = data.initialGenerators.map((id, i) => this.makeGen(id, i));
    this.foes = [];
    this.shotsInFlight = [];
    this.events = [];
    this.modules = { power: 0, cooling: 0 };
    this.cards = {};
    this.offers = [];
    this.rerolls = 0;
    this.pilot = { x: 0, v: 0, hp: 100, max: 100 };
    this.stats = { shots: 0, hits: 0, heads: 0, kills: 0, limbs: 0 };
    this.combo = 0;
    this.comboTime = 0;
    this.streak = 0; // éliminations sans rechargement, passif d'Ashley
    this.energy = 0;
    this.nextId = 1;
    this.time = 0;
    this.setLoadout(hero, weapon);
    this.weather = this.rollWeather(1);
    this.nextWeather = this.rollWeather(2);
  }

  emit(type, detail = {}) { this.events.push({ type, ...detail }); }
  drain() { const e = this.events; this.events = []; return e; }

  makeGen(id, slot) {
    const g = data.generators[id];
    return { id, slot, ...SLOTS[slot], name: g.name, hp: g.hp, max: g.hp, charge: g.charge };
  }

  setLoadout(hero, weapon) {
    if (!['construction', 'shop'].includes(this.phase)) return;
    if (hero) this.hero = hero;
    if (weapon) this.weapon = weapon;
    this.gun = { ammo: this.magazine, heat: 0, reload: 0, cooldown: 0, locked: false, spin: 0 };
    this.active = { cooldown: 0, left: 0 };
    this.signature = 0;
  }

  // --- Valeurs dérivées -------------------------------------------------
  get base() { return data.weapons[this.weapon]; }
  rank(id) { return this.cards[id] ?? 0; }
  get magazine() { return Math.round(data.weapons[this.weapon].magazine * (1 + 0.15 * this.rank('U028'))); }
  get cooling() { return data.heat.coolingPerSecond * (1 + this.modules.cooling * data.modules.cooling.bonus) * (1 + 0.12 * this.rank('U031')); }
  get interval() { return this.base.interval / ((1 + 0.06 * this.rank('U026')) * (this.signature > 0 && this.hero === 'Ashley' ? 1.6 : 1)); }
  get reloadTime() { return this.base.reload * (1 - Math.min(0.7, 0.1 * this.rank('U027'))); }
  get heatPerShot() { return this.active.left > 0 && this.hero === 'Ashley' ? 0 : this.base.heat * (1 - 0.06 * this.rank('U030')) * (this.rank('U025') ? 1.2 : 1); }
  damageFor(foe, zone, distance) {
    let cards = 1 + 0.08 * this.rank('U001') + 0.4 * this.rank('U025');
    if (foe.max > 500) cards += 0.12 * this.rank('U009');
    if (foe.hp === foe.max) cards += 0.2 * this.rank('U012');
    if (distance < 8) cards += 0.15 * this.rank('U019');
    if (distance > 20) cards += 0.15 * this.rank('U020');
    if (zone === 'head') cards += 0.1 * this.rank('U003');
    const zoneFactor = zone === 'head' ? data.headshotMultiplier : zone === 'torso' ? 1 : 0.8;
    const critical = this.combatRandom() < 0.05 * this.rank('U002');
    return { value: this.base.damage * (1 + this.modules.power * data.modules.power.bonus) * cards * zoneFactor * (critical ? 2 : 1), critical };
  }
  get dailyCharge() { return this.gens.reduce((s, g) => s + g.charge * g.hp / g.max, 0); }
  // Prévision affichée à la boutique : la phrase centrale du jeu.
  forecast(extra = 0) {
    const left = 10 - this.day;
    return Math.min(100, this.charge + (this.gens.reduce((s, g) => s + (g.hp > 0 ? g.charge : 0), 0) + extra) * left);
  }

  // --- Météo : la veille, elle est annoncée ------------------------------
  rollWeather(day) {
    if (day === 10) return 'MET05';
    if (day >= 5) {
      const r = this.weatherRandom();
      if (r < 0.3) return 'MET04';
      if (r < 0.52) return 'MET06';
    }
    return ['MET03', 'MET02', 'MET01'][Math.floor(this.weatherRandom() * 3)];
  }

  // --- Horde ---------------------------------------------------------------
  schedule() {
    const { hordeRandom: random, day } = this;
    const pool = Object.entries(data.infected).filter(([, z]) => z.fromDay <= day);
    const total = Math.floor(data.threat[day - 1] * data.density * data.crisis[this.crisis]);
    const list = [];
    let start = 0, carry = 0;
    data.rhythm.duration.forEach((share, i) => {
      const length = share * data.days[day - 1];
      let budget = total * data.rhythm.budget[i] + carry;
      while (budget >= 1) {
        const options = pool.filter(([, z]) => z.cost <= budget);
        let roll = random() * options.reduce((s, [, z]) => s + z.weight, 0);
        const [id, z] = options.find(([, o]) => (roll -= o.weight) < 0) ?? options[0];
        budget -= z.cost;
        // Trois bouches : l'avenue seule avant le jour 3, puis les rues est et ouest.
        const mouth = day < 3 ? 0 : Math.floor(random() * 3) - 1;
        list.push({ id, at: start + random() * length, x: mouth * 9 + (random() - 0.5) * (day < 3 ? 18 : 8) });
      }
      carry = budget;
      start += length;
    });
    return list.sort((a, b) => a.at - b.at);
  }

  spawn(id, x, z = SPAWN_Z) {
    const d = data.infected[id], shape = SHAPES[id];
    const foe = {
      uid: this.nextId++, id, x, z, hp: d.hp, max: d.hp, speed: d.speed * (0.9 + this.hordeRandom() * 0.2), dps: d.dps, range: d.range, cost: d.cost,
      ...shape, slow: 0, target: null, attack: false, spit: 1, armHp: d.hp * 0.35, legHp: d.hp * 0.35, crawl: false, lostArm: false,
      side: this.hordeRandom() < 0.5 ? -1 : 1, heading: 0, seed: this.hordeRandom()
    };
    this.foes.push(foe);
    this.emit('spawn', { foe });
    if (id === 'Z021' || id === 'Z022') this.emit('warn', { kind: id, x });
    return foe;
  }

  startDay() {
    if (this.phase !== 'construction' && this.phase !== 'shop') return;
    if (this.phase === 'shop') { this.day++; this.weather = this.nextWeather; if (this.day < 10) this.nextWeather = this.rollWeather(this.day + 1); }
    this.phase = 'combat';
    this.dayTime = 0;
    this.left = data.days[this.day - 1];
    this.queue = this.schedule();
    this.gun.ammo = this.magazine; this.gun.heat = 0; this.gun.reload = 0; this.gun.locked = false;
    this.earned = 0; this.dayKills = 0;
    this.emit('day', { day: this.day, weather: this.weather });
  }

  endDay() {
    // L'impulsion abat les survivants ; ils ne rapportent rien.
    this.emit('pulse');
    for (const f of this.foes) this.emit('death', { foe: f, silent: true, dir: { x: 0, z: -1 } });
    this.foes = []; this.shotsInFlight = [];
    const gained = this.dailyCharge;
    this.charge = Math.min(data.chargeTarget, this.charge + gained);
    const intact = this.gens.filter(g => g.hp === g.max).length;
    this.credits += data.dayBonus + intact * data.intactGeneratorBonus;
    this.report = { gained, intact, kills: this.dayKills, income: this.earned + data.dayBonus + intact * data.intactGeneratorBonus };
    for (const g of this.gens) if (g.hp > 0) {
      const helped = this.gens.some(o => o !== g && o.id === 'GEN06' && o.hp > 0 && Math.hypot(o.x - g.x, o.z - g.z) <= 6);
      if (helped) g.hp = Math.min(g.max, g.hp + g.max * 0.1);
    }
    this.pilot.hp = this.pilot.max;
    if (this.day === 10 && this.charge < data.chargeTarget) return this.lose('charge');
    this.phase = 'shop';
    this.rerolls = 0;
    this.drawCards();
    this.emit('shop');
  }

  lose(reason) { this.phase = 'defeat'; this.reason = reason; this.emit('defeat', { reason }); }

  // --- Boutique --------------------------------------------------------------
  drawCards() {
    const t = (this.day - 1) / 9;
    const pool = CARDS.filter(c => this.rank(c.id) < c.ranks);
    this.offers = [];
    while (this.offers.length < 3 && this.offers.length < pool.length) {
      const left = pool.filter(c => !this.offers.includes(c));
      const weight = c => RARITY[c.rarity][0] + (RARITY[c.rarity][1] - RARITY[c.rarity][0]) * t;
      let roll = this.shopRandom() * left.reduce((s, c) => s + weight(c), 0);
      this.offers.push(left.find(c => (roll -= weight(c)) < 0) ?? left[0]);
    }
    this.cardTaken = false;
  }
  get rerollPrice() { return Math.min(data.reroll.cap, data.reroll.base + data.reroll.step * this.rerolls); }
  reroll() {
    if (this.phase !== 'shop' || this.cardTaken || this.credits < this.rerollPrice) return false;
    this.credits -= this.rerollPrice; this.rerolls++; this.drawCards(); return true;
  }
  takeCard(id) {
    const card = this.offers.find(c => c.id === id);
    if (this.phase !== 'shop' || this.cardTaken || !card) return false;
    this.cards[id] = this.rank(id) + 1; this.cardTaken = true; this.gun.ammo = this.magazine; return true;
  }
  modulePrice(kind) { const m = data.modules[kind]; return this.modules[kind] >= m.max ? null : m.price + m.step * this.modules[kind]; }
  buyModule(kind) {
    const price = this.modulePrice(kind);
    if (!this.canBuild || price === null || this.credits < price) return false;
    this.credits -= price; this.modules[kind]++; return true;
  }
  get canBuild() { return this.phase === 'shop' || this.phase === 'construction'; }
  freeSlots() { return SLOTS.map((_, i) => i).filter(i => !this.gens.some(g => g.slot === i && g.hp > 0)); }
  build(id, slot = this.freeSlots()[0]) {
    const price = data.generators[id]?.price;
    if (!this.canBuild || !price || this.credits < price || !this.freeSlots().includes(slot)) return false;
    this.credits -= price;
    this.gens = this.gens.filter(g => g.slot !== slot);
    this.gens.push(this.makeGen(id, slot));
    this.emit('build', { slot });
    return true;
  }
  // Jamais de résurrection : un générateur détruit se rachète.
  get repairCost() { return Math.ceil(this.gens.reduce((s, g) => s + (g.hp > 0 ? g.max - g.hp : 0), 0) * data.repairCostPerPoint); }
  repair() {
    if (!this.canBuild || this.credits <= 0) return false;
    for (const g of [...this.gens].sort((a, b) => b.charge - a.charge)) {
      if (g.hp <= 0) continue;
      const points = Math.min(g.max - g.hp, this.credits / data.repairCostPerPoint);
      g.hp += points; this.credits -= points * data.repairCostPerPoint;
    }
    this.credits = Math.floor(this.credits + 1e-6);
    return true;
  }

  // --- Assaut final ------------------------------------------------------------
  launchJudgment() {
    if (this.phase !== 'shop' || this.charge < data.chargeTarget) return false;
    this.phase = 'judgment'; this.judgment = 0; this.beam = { x: 0, z: -20 };
    this.emit('judgment');
    return true;
  }
  startBoss() {
    this.phase = 'boss';
    const hp = data.boss.hp * data.crisis[this.crisis] ** 0.5;
    const b = { ...SHAPES.B001, uid: this.nextId++, id: 'B001', boss: true, x: 0, z: -34, hp, max: hp, state: 'enter', t: 0, stage: 0, open: false, shield: 0, slow: 0, heading: 0, seed: 0.5, blows: 0 };
    this.boss = b; this.bossTime = 0; this.waves = [];
    this.foes.push(b);
    this.gun.ammo = this.magazine; this.gun.heat = 0;
    this.emit('boss', { foe: b });
  }
  stepBoss(dt) {
    const b = this.boss, limits = [0.6, 0.25, 0];
    this.bossTime += dt; b.t += dt; b.slow = Math.max(0, b.slow - dt);
    const fraction = b.hp / b.max;
    if (b.stage < 2 && fraction <= limits[b.stage]) {
      b.stage++; b.state = 'roar'; b.t = 0; b.open = false; this.pilot.hp = Math.min(100, this.pilot.hp + 34);
      if (b.stage === 1) { b.shield = 3000; for (const x of [-6, -2, 2, 6]) this.spawn('Z001', x, -32); }
      this.emit('bossStage', { stage: b.stage });
    }
    const pace = (b.stage === 2 ? 1.5 : 1) * (b.slow > 0 ? 0.85 : 1);
    const set = s => { b.state = s; b.t = 0; b.open = s === 'stuck' || s === 'kneel'; this.emit('bossState', { state: s, side: b.side }); };
    const alive = this.gens.filter(g => g.hp > 0);
    if (b.state === 'enter') { b.z += 1.6 * dt; if (b.z >= -24) set('pick'); }
    else if (b.state === 'roar') { if (b.t > 1.8) set('pick'); }
    else if (b.state === 'pick') {
      b.blows = 0;
      b.goal = alive.length && this.hordeRandom() < 0.6 ? alive[Math.floor(this.hordeRandom() * alive.length)] : null;
      set(b.goal ? 'drag' : 'raise');
      b.side = this.pilot.x >= 0 ? 1 : -1;
    } else if (b.state === 'drag') { if (b.t > 1.5 / pace) set('charge'); }
    else if (b.state === 'charge') {
      const dx = b.goal.x - b.x, dz = b.goal.z - 1.8 - b.z, l = Math.hypot(dx, dz), move = 7 * pace * dt;
      b.heading = Math.atan2(dx, dz);
      if (l > move) { b.x += dx / l * move; b.z += dz / l * move; }
      else { this.hurtGen(b.goal, 70); this.emit('slam', { x: b.goal.x, z: b.goal.z }); set('stuck'); }
    } else if (b.state === 'stuck') { if (b.t > (b.stage === 2 ? 2.4 : 3)) set('back'); }
    else if (b.state === 'kneel') { if (b.t > 5) set('back'); }
    else if (b.state === 'back') { b.z -= 3 * dt; if (b.z < -20 || b.t > 3) set('pick'); }
    else if (b.state === 'raise') {
      // Le côté visé est annoncé au sol pendant toute l'armée du coup.
      if (b.t > 1.4 / pace) {
        this.emit('slam', { x: b.x, z: b.z + 2 });
        this.waves.push({ side: b.side, z: b.z + 2 });
        b.blows++; b.side = -b.side;
        if (b.stage === 2 && b.blows < 3) set('raise');
        else { set('stuck'); }
      }
    }
    if (b.state !== 'charge') b.heading += (Math.atan2(this.pilot.x - b.x, -b.z) - b.heading) * Math.min(1, dt * 4);
    for (const w of this.waves) {
      w.z += 16 * dt;
      if (!w.done && w.z >= -0.6) {
        w.done = true;
        if (Math.sign(this.pilot.x || 1) === w.side && Math.abs(this.pilot.x) > 0.6) this.hurtPilot(34);
        this.emit('waveEnd', { side: w.side });
      }
    }
    this.waves = this.waves.filter(w => !w.done);
    if (this.bossTime >= data.boss.enrageSeconds) this.lose('enrage');
  }
  hurtPilot(value) {
    if (this.active.left > 0 && this.hero === 'Raven') value *= 0.3;
    this.pilot.hp = Math.max(0, this.pilot.hp - value);
    this.emit('pilotHit', { value });
    if (!this.pilot.hp) this.lose('pilote');
  }
  hurtGen(g, value) {
    if (g.hp <= 0) return;
    const guarded = this.gens.some(o => o.id === 'GEN05' && o.hp > 0 && Math.hypot(o.x - g.x, o.z - g.z) <= 9);
    const before = g.hp / g.max;
    g.hp = Math.max(0, g.hp - value * (guarded ? 0.8 : 1) * (this.hero === 'Raven' && Math.hypot(this.pilot.x - g.x, g.z) < 9.5 && Math.abs(this.pilot.x - g.x) < 6 ? 0.85 : 1));
    const after = g.hp / g.max;
    if (before >= 0.25 && after < 0.25 && after > 0) this.emit('critical', { gen: g });
    if (g.hp === 0) { this.emit('genDown', { gen: g }); }
  }

  // --- Tir -----------------------------------------------------------------------
  trace(o, d, ignore) {
    let best = null;
    const test = (t, foe, zone) => { if (t !== null && (!best || t < best.t)) best = { t, foe, zone }; };
    for (const f of this.foes) {
      if (ignore?.includes(f)) continue;
      const h = f.crawl ? f.h * 0.42 : f.h, headZ = f.z + (f.crawl ? 0.7 : 0.08);
      test(hitSphere(o, d, f.x, h - f.head, headZ, f.head * 1.25), f, 'head');
      test(hitCapsule(o, d, f.x, h * 0.48, h - f.head * 2, f.z, f.r), f, 'torso');
      test(hitCapsule(o, d, f.x, 0, h * 0.48, f.z, f.r * 0.85), f, 'leg');
      if (!f.boss) for (const s of [-1, 1]) if (!(f.lostArm && s === f.side)) test(hitCapsule(o, d, f.x + s * f.r * 1.25, h * 0.45, h * 0.8, f.z + 0.1, f.r * 0.35), f, 'arm');
    }
    return best;
  }
  fire(aim) {
    const g = this.gun;
    if (g.ammo <= 0 || g.locked || g.reload > 0 || g.cooldown > 0) return;
    g.ammo--; g.cooldown += this.interval; g.heat += this.heatPerShot; this.stats.shots++;
    if (g.heat >= data.heat.max) { g.heat = data.heat.max; g.locked = true; this.emit('overheat'); }
    const { o, d } = aim, struck = [];
    let power = 1, end = null;
    // Dark Reaper : chaque tir traverse trois cibles.
    const reaper = this.signature > 0 && this.hero === 'Raven', depth = Math.max(this.rank('U006'), reaper ? 2 : 0);
    for (let i = 0; i <= depth; i++) {
      const hit = this.trace(o, d, struck);
      if (!hit) break;
      struck.push(hit.foe);
      const p = { x: o.x + d.x * hit.t, y: o.y + d.y * hit.t, z: o.z + d.z * hit.t };
      this.damage(hit.foe, hit.zone, power, p, d, hit.t);
      end = p; power *= reaper ? 1 : 0.6;
    }
    if (struck.length) this.stats.hits++;
    if (!end) {
      const ground = d.y < -1e-3 ? -o.y / d.y : Infinity, t = Math.min(ground, 70);
      end = { x: o.x + d.x * t, y: Math.max(0, o.y + d.y * t), z: o.z + d.z * t, miss: true, ground: ground < 70 };
    }
    this.emit('fire', { end, hit: struck.length > 0, weapon: this.weapon });
  }
  damage(f, zone, power, p, d, distance) {
    let { value, critical } = this.damageFor(f, zone, distance);
    value *= power;
    if (this.base.slow) f.slow = 1.5;
    if (f.boss) {
      if (f.shield > 0) {
        f.shield -= value;
        this.emit('hit', { foe: f, zone: 'plate', p, d, value });
        if (f.shield <= 0) { f.shield = 0; f.state = 'kneel'; f.t = 0; f.open = true; this.emit('bossState', { state: 'kneel' }); }
        return;
      }
      if (!f.open) value *= 0.4;
      else if (f.stage === 2 && zone === 'head') value *= 1.25;
    }
    f.hp -= value;
    if (zone === 'head') this.stats.heads++;
    this.emit('hit', { foe: f, zone, p, d, value, critical });
    if (!f.boss && f.hp > 0) {
      if (zone === 'arm' && !f.lostArm && (f.armHp -= value) <= 0) { f.lostArm = true; f.dps *= 0.5; this.stats.limbs++; this.emit('limb', { foe: f, limb: 'arm', p, d }); }
      if (zone === 'leg' && !f.crawl && (f.legHp -= value) <= 0) { f.crawl = true; f.speed *= 0.4; this.stats.limbs++; this.emit('limb', { foe: f, limb: 'leg', p, d }); }
    }
    if (f.hp <= 0 || (!f.boss && f.hp < f.max * 0.08 * this.rank('U011'))) this.kill(f, zone, p, d);
  }
  kill(f, zone, p, d) {
    this.foes = this.foes.filter(o => o !== f);
    if (f.boss) { this.phase = 'victory'; for (const o of this.foes) this.emit('death', { foe: o, dir: d, silent: true }); this.foes = []; this.emit('death', { foe: f, zone, p, dir: d }); this.emit('victory'); return; }
    this.stats.kills++; this.dayKills = (this.dayKills ?? 0) + 1;
    this.combo++; this.streak++; this.comboTime = 2.5;
    this.energy = Math.min(100, this.energy + f.cost * 1.1);
    const credits = f.cost * data.creditsPerThreat;
    if (this.phase === 'combat') { this.credits += credits; this.earned += credits; }
    this.emit('death', { foe: f, zone, p, dir: d, credits });
  }

  // --- Pas de temps ----------------------------------------------------------------
  step(dt, input) {
    this.time += dt;
    const fighting = this.phase === 'combat' || this.phase === 'boss';
    if (!fighting && this.phase !== 'judgment') return;
    const p = this.pilot, want = clamp(input.move ?? 0, -1, 1) * RAIL.speed;
    const rate = RAIL.speed / (want ? RAIL.up : RAIL.down) * dt;
    p.v += clamp(want - p.v, -rate, rate);
    p.x += p.v * dt;
    if (Math.abs(p.x) > RAIL.half) { p.x = Math.sign(p.x) * RAIL.half; p.v = 0; }

    if (this.phase === 'judgment') {
      this.judgment += dt;
      if (input.ground) { this.beam.x += (clamp(input.ground.x, -15, 15) - this.beam.x) * Math.min(1, dt * 3); this.beam.z += (clamp(input.ground.z, -40, -10) - this.beam.z) * Math.min(1, dt * 3); }
      if (this.judgment >= 4) this.startBoss();
      return;
    }

    const g = this.gun;
    g.cooldown = Math.max(input.fire ? -dt : 0, g.cooldown - dt);
    g.heat = Math.max(0, g.heat - this.cooling * dt);
    if (g.locked && g.heat <= data.heat.restartAt) { g.locked = false; this.emit('cooled'); }
    if (g.reload > 0) { g.reload -= dt; if (g.reload <= 0) { g.reload = 0; g.ammo = this.magazine; this.emit('reloaded'); } }
    else if ((input.reload && g.ammo < this.magazine) || g.ammo <= 0) { g.reload = this.reloadTime * (this.hero === 'Ashley' && this.streak >= 10 ? 0.6 : 1); this.streak = 0; this.emit('reload', { seconds: g.reload }); }
    this.active.cooldown = Math.max(0, this.active.cooldown - dt);
    this.active.left = Math.max(0, this.active.left - dt);
    this.signature = Math.max(0, this.signature - dt);
    if (input.skill && this.active.cooldown <= 0) { const a = HEROES[this.hero].active; this.active = { cooldown: a.cooldown, left: a.seconds }; this.emit('skill', { name: a.name }); }
    if (input.ultimate && this.energy >= 100) { this.energy = 0; this.signature = HEROES[this.hero].signature.seconds; this.emit('signature', { name: HEROES[this.hero].signature.name }); }
    if (input.fire && input.aim) this.fire(input.aim);
    if (this.phase === 'victory') return;
    if ((this.comboTime -= dt) <= 0) this.combo = 0;

    this.stepFoes(dt);
    if (this.phase === 'boss') this.stepBoss(dt);
    else if (this.phase === 'combat') {
      this.dayTime += dt; this.left -= dt;
      while (this.queue.length && this.queue[0].at <= this.dayTime) { const q = this.queue.shift(); this.spawn(q.id, q.x); }
      if (this.gens.every(o => o.hp <= 0)) return this.lose('reseau');
      if (this.left <= 0) { this.left = 0; this.endDay(); }
    }
  }

  stepFoes(dt) {
    for (const f of this.foes) {
      if (f.boss) continue;
      f.slow = Math.max(0, f.slow - dt);
      if (!f.target || f.target.hp <= 0) {
        let best = Infinity; f.target = null;
        for (const g of this.gens) if (g.hp > 0) {
          const l = Math.hypot(g.x - f.x, g.z - f.z) * (f.id === 'Z021' && g.id === 'GEN02' ? 0.4 : 1);
          if (l < best) { best = l; f.target = g; }
        }
      }
      const goal = f.target ?? { x: this.pilot.x, z: 0 };
      const dx = goal.x - f.x, dz = goal.z - f.z, l = Math.hypot(dx, dz) || 1;
      const turn = Math.atan2(dx, dz) - f.heading;
      f.heading += Math.atan2(Math.sin(turn), Math.cos(turn)) * Math.min(1, dt * 5);
      f.attack = l <= f.range + 0.5;
      if (!f.attack) {
        const v = f.speed * (f.slow > 0 ? 1 - this.base.slow : 1);
        f.x += dx / l * v * dt; f.z += dz / l * v * dt;
        // Les corps se poussent, ils ne se traversent pas.
        for (const o of this.foes) if (o !== f && !o.boss) {
          const sx = f.x - o.x, sz = f.z - o.z, gap = f.r + o.r, s2 = sx * sx + sz * sz;
          if (s2 < gap * gap && s2 > 1e-6) { const s = Math.sqrt(s2), push = (gap - s) * Math.min(1, dt * 6); f.x += sx / s * push; f.z += sz / s * push; }
        }
      } else if (f.target) {
        if (f.id === 'Z022') {
          if ((f.spit -= dt) <= 0) { f.spit = 2; this.shotsInFlight.push({ x: f.x, y: f.h * 0.85, z: f.z, x0: f.x, z0: f.z, target: f.target, t: 0, life: l / 10, damage: f.dps * 2 }); this.emit('spit', { foe: f }); }
        } else this.hurtGen(f.target, f.dps * dt);
      }
    }
    for (const s of this.shotsInFlight) {
      s.t += dt / s.life;
      s.x = s.x0 + (s.target.x - s.x0) * s.t; s.z = s.z0 + (s.target.z - s.z0) * s.t; s.y = 1.5 + Math.sin(s.t * Math.PI) * 2.2 - s.t * 0.6;
      if (s.t >= 1) { this.hurtGen(s.target, s.damage); this.emit('splash', { x: s.x, y: 0.9, z: s.z }); }
    }
    this.shotsInFlight = this.shotsInFlight.filter(s => s.t < 1);
  }
}
