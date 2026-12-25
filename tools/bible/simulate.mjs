// Monte-Carlo du Classic Siege. Modèle simplifié (approche 1D, tireur = précision + temps d'acquisition).
// Sert à détecter une économie cassée, pas à remplacer des tests joueurs.
// Usage : node tools/bible/simulate.mjs [parties=300] [crise=I]
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const file = new URL('../../docs/bible/data/classic-siege.json', import.meta.url);
export const data = JSON.parse(readFileSync(file, 'utf8'));

export const profiles = {
  debutant: { accuracy: 0.42, head: 0.05, acquire: 0.55, heatDiscipline: 0.3, invest: 'late' },
  regulier: { accuracy: 0.58, head: 0.14, acquire: 0.38, heatDiscipline: 0.75, invest: 'balanced' },
  expert: { accuracy: 0.74, head: 0.28, acquire: 0.24, heatDiscipline: 1, invest: 'balanced' },
  expertSansConstruire: { accuracy: 0.74, head: 0.28, acquire: 0.24, heatDiscipline: 1, invest: 'never' }
};

export function rng(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function schedule(day, crisis, d, random) {
  const pool = Object.values(d.infected).filter(z => z.fromDay <= day);
  const total = Math.floor(d.threat[day - 1] * d.density * d.crisis[crisis]);
  const list = [];
  let start = 0, carry = 0;
  d.rhythm.duration.forEach((share, i) => {
    const length = share * d.days[day - 1];
    let budget = total * d.rhythm.budget[i] + carry;
    while (budget >= 1) {
      const options = pool.filter(z => z.cost <= budget);
      let roll = random() * options.reduce((s, z) => s + z.weight, 0);
      const z = options.find(o => (roll -= o.weight) < 0) ?? options[0];
      budget -= z.cost;
      list.push({ z, at: start + random() * length });
    }
    carry = budget;
    start += length;
  });
  return list.sort((a, b) => a.at - b.at);
}

function newGun(w) {
  return { ammo: w.magazine, heat: 0, reload: 0, cooldown: 0, locked: false };
}

// Renvoie true si un coup part pendant ce pas de temps.
function stepGun(gun, w, cooling, discipline, wants, dt, random) {
  gun.cooldown -= dt;
  gun.heat = Math.max(0, gun.heat - cooling * dt);
  if (gun.heat <= data.heat.restartAt) gun.locked = false;
  if (gun.reload > 0) {
    gun.reload -= dt;
    if (gun.reload <= 0) gun.ammo = w.magazine;
    return false;
  }
  if (gun.ammo <= 0) { gun.reload = w.reload; return false; }
  if (gun.heat > 92 && random() < discipline) return false;
  if (!wants || gun.locked || gun.cooldown > 0) return false;
  gun.ammo--;
  gun.cooldown = w.interval;
  gun.heat += w.heat;
  if (gun.heat >= data.heat.max) gun.locked = true;
  return true;
}

export function playRun({ profile, weapon = 'W001', crisis = 'I', seed = 1, d = data }) {
  const random = rng(seed);
  const p = profiles[profile];
  const w = d.weapons[weapon];
  const dt = 0.05;
  let credits = d.startCredits, charge = 0, power = 0, cool = 0, cards = 0;
  const make = id => ({ ...d.generators[id], id, max: d.generators[id].hp });
  let gens = d.initialGenerators.map(make);
  const trace = [];
  const mult = () => (1 + power * d.modules.power.bonus) * (1 + cards * d.freeCardPowerEquivalent);
  const cooling = () => d.heat.coolingPerSecond * (1 + cool * d.modules.cooling.bonus);

  for (let day = 1; day <= 10; day++) {
    const queue = schedule(day, crisis, d, random);
    const spawned = queue.length;
    const gun = newGun(w);
    let foes = [], target = null, acquire = 0, kills = 0, earned = 0, peak = 0;
    for (let t = 0; t < d.days[day - 1]; t += dt) {
      while (queue.length && queue[0].at <= t) {
        const { z } = queue.shift();
        foes.push({ z, hp: z.hp, x: d.approachMeters, slow: 0, gen: null });
      }
      peak = Math.max(peak, foes.length);
      if (!target || target.hp <= 0) {
        target = foes.reduce((a, f) => (!a || (f.x - f.z.range) / f.z.speed < (a.x - a.z.range) / a.z.speed ? f : a), null);
        acquire = p.acquire;
      }
      acquire -= dt;
      if (stepGun(gun, w, cooling(), p.heatDiscipline, target && acquire <= 0, dt, random)) {
        // Un tir raté sur la cible peut toucher la horde derrière elle.
        const hit = random() < p.accuracy ? target : random() < Math.min(0.3, foes.length * 0.01) ? foes[Math.floor(random() * foes.length)] : null;
        if (hit) {
          hit.hp -= w.damage * mult() * (random() < p.head ? d.headshotMultiplier : 1);
          if (w.slow) hit.slow = 1.5;
          if (hit.hp <= 0) { foes = foes.filter(f => f !== hit); kills++; earned += hit.z.cost * d.creditsPerThreat; }
        }
      }
      for (const f of foes) {
        f.slow -= dt;
        if (f.x > f.z.range) { f.x -= f.z.speed * (f.slow > 0 ? 1 - w.slow : 1) * dt; continue; }
        if (!f.gen || f.gen.hp <= 0) {
          const alive = gens.filter(g => g.hp > 0);
          if (!alive.length) return { win: false, reason: 'reseau', day, charge, trace };
          f.gen = alive[Math.floor(random() * alive.length)];
        }
        const guarded = gens.some(g => g.id === 'GEN05' && g.hp > 0) ? 0.8 : 1;
        f.gen.hp = Math.max(0, f.gen.hp - f.z.dps * guarded * dt);
      }
    }
    charge = Math.min(d.chargeTarget, charge + gens.reduce((s, g) => s + g.charge * g.hp / g.max, 0));
    credits += earned + d.dayBonus + gens.filter(g => g.hp === g.max).length * d.intactGeneratorBonus;
    trace.push({ day, spawned, kills, peak, charge, income: earned + d.dayBonus, alive: gens.filter(g => g.hp > 0).length });
    if (charge >= d.chargeTarget) break;
    if (day === 10) return { win: false, reason: 'charge', day, charge, trace };

    cards++;
    gens = gens.filter(g => g.hp > 0);
    for (const g of [...gens].sort((a, b) => b.charge - a.charge)) {
      const points = Math.min(g.max - g.hp, Math.floor(credits / d.repairCostPerPoint));
      g.hp += points; credits -= points * d.repairCostPerPoint;
    }
    const left = 10 - day;
    const needed = () => (d.chargeTarget - charge) / left - gens.reduce((s, g) => s + g.charge, 0) * 0.93;
    const buyGen = id => {
      if (credits < d.generators[id].price || gens.length >= d.generatorSlots) return false;
      credits -= d.generators[id].price; gens.push(make(id)); return true;
    };
    const buyModule = () => {
      const a = d.modules.power, b = d.modules.cooling;
      const pa = a.price + a.step * power, pb = b.price + b.step * cool;
      if (power < a.max && credits >= pa && (power <= cool * 2 || cool >= b.max)) { credits -= pa; power++; return true; }
      if (cool < b.max && credits >= pb) { credits -= pb; cool++; return true; }
      return false;
    };
    let saving = false;
    if (p.invest === 'balanced') {
      while (needed() > 0 && buyGen('GEN04'));
      saving = needed() > 0 && gens.length < d.generatorSlots;
    }
    if (p.invest === 'late' && day >= 3) {
      while (needed() > 0 && buyGen(random() < 0.6 ? 'GEN01' : 'GEN04'));
      saving = needed() > 0 && gens.length < d.generatorSlots && random() < 0.5;
    }
    if (!saving) buyModule();
  }

  // Assaut final : il faut vider les trois barres avant l'enrage.
  const gun = newGun(w);
  let hp = d.boss.hp * d.crisis[crisis] ** 0.5, seconds = 0;
  for (; hp > 0 && seconds < d.boss.enrageSeconds; seconds += dt) {
    if (stepGun(gun, w, cooling(), p.heatDiscipline, true, dt, random) && random() < Math.min(0.95, p.accuracy + 0.2))
      hp -= w.damage * mult() * (random() < p.head ? d.headshotMultiplier : 1) * (random() < d.boss.openRatio ? 1 : 0.4);
  }
  return { win: hp <= 0, reason: hp <= 0 ? 'victoire' : 'enrage', day: trace.length, charge, bossSeconds: seconds, trace };
}

export function campaign(options, runs = 200) {
  const results = Array.from({ length: runs }, (_, i) => playRun({ ...options, seed: 1000 + i }));
  const mean = list => list.reduce((a, b) => a + b, 0) / (list.length || 1);
  const wins = results.filter(r => r.win);
  return {
    winRate: wins.length / runs,
    reasons: results.reduce((o, r) => ({ ...o, [r.reason]: (o[r.reason] ?? 0) + 1 }), {}),
    chargeDay: mean(results.filter(r => r.charge >= 100).map(r => r.day)),
    bossSeconds: mean(wins.map(r => r.bossSeconds)),
    results
  };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const runs = Number(process.argv[2] ?? 200), crisis = process.argv[3] ?? 'I';
  console.log(`Crise ${crisis}, ${runs} parties par ligne`);
  for (const weapon of Object.keys(data.weapons)) for (const profile of Object.keys(profiles)) {
    const c = campaign({ profile, weapon, crisis }, runs);
    console.log(weapon, profile.padEnd(21), `${Math.round(c.winRate * 100)} %`.padStart(6), `charge J${c.chargeDay.toFixed(1)}`, `boss ${Math.round(c.bossSeconds)} s`, JSON.stringify(c.reasons));
  }
  const days = campaign({ profile: 'regulier', crisis }, runs).results;
  console.log('jour | infectés | tués | pic à l’écran | revenu | charge (profil régulier, M60)');
  for (let i = 0; i < 10; i++) {
    const t = days.map(r => r.trace[i]).filter(Boolean);
    if (t.length) console.log(i + 1, ...['spawned', 'kills', 'peak', 'income', 'charge'].map(k => Math.round(t.reduce((s, x) => s + x[k], 0) / t.length)));
  }
}
