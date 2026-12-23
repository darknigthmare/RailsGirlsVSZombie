// Directeur de horde : transforme le budget du jour en apparitions datées. [{ id, at, x, z?, y?, mutation? }]
import { data } from './core.js';
export function schedule(s) {
  const { hordeRandom: random, day, rules } = s, pool = Object.entries(data.infected).filter(([, z]) => z.fromDay <= day).map(([id, z]) => ({ id, ...z }));
  const total = Math.floor(rules.threat[day - 1] * rules.density * rules.crisis), list = []; let start = 0, carry = 0;
  data.rhythm.duration.forEach((share, i) => {
    const length = share * rules.days[day - 1]; let budget = total * data.rhythm.budget[i] + carry;
    while (budget >= 1) {
      const options = pool.filter(z => z.cost <= budget); let roll = random() * options.reduce((n, z) => n + z.weight, 0);
      const z = options.find(o => (roll -= o.weight) < 0) ?? options[0]; budget -= z.cost;
      list.push({ id: z.id, at: start + random() * length, ...s.map.mouth(random, day) });
    }
    carry = budget; start += length;
  });
  return list.sort((a, b) => a.at - b.at);
}
