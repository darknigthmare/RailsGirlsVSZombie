// U151–U175 — Économie.
import { data } from '../core.js';
import { K, daily, elite, once, rewarded, seen } from './tools.js';
import { addDrone } from '../drones.js';
const gain = (s, credits, kind) => { s.credits += Math.round(credits); s.emit('jackpot', { credits: Math.round(credits), kind }); };
export default {
  U151: { needs: s => daily(s), stats: { credits: 0.08 } },
  U152: { needs: s => rewarded(s), stats: { scrap: 0.15 } },
  U153: { needs: s => daily(s), stats: { credits: (s, c, r) => (c?.foe && s.combatRandom() < 0.05 * r ? 2 : 0) } },
  U154: { stats: { shopPrice: -0.08 } },
  U155: { needs: s => s.rules.repair, stats: { repairPrice: -0.12 } },
  U156: { stats: { supplyPrice: -0.25 } },
  U157: { needs: s => s.rules.build },
  U158: { needs: s => daily(s), on: { cardTaken: (s, c) => { if (c.id === 'U158' && !s.drones.some(d => d.card === 'U158')) addDrone(s, 'harvest', { card: 'U158' }); } } },
  U159: { on: { cardTaken: (s, c) => { if (c.id === 'U159') gain(s, 120, 'cache'); } } },
  U160: { stats: { stalls: 1 } },
  U161: { stats: { rerollPrice: (s, c, r) => free(s.rerolls, r) } },
  U162: { stats: { rarity: 1 } },
  U163: { stats: { cardChoices: 1 } },
  U164: { needs: s => daily(s), on: { income: (s, c, r) => { c.credits += 30 * r; } } },
  U165: { needs: s => !!s.mode.bossDead, stats: { bossReward: 0.5 }, on: { bossKill: (s, c, r) => gain(s, 250 * r, 'boss') } },
  U166: { on: { kill: (s, c, r) => { if (s.combo >= 50 && once(s, 'U166')) gain(s, 60 * r, 'combo'); } } },
  U167: { needs: s => seen(s, 'chest') || seen(s, 'elite') || s.rank('U172') > 0 || s.rules.events && !s.rules.calendar, on: { step: s => { for (const p of [...s.props]) if (/chest|cache|crate|supply|loot/.test(p.kind ?? '') && !p.keep) { p.seenAt ??= s.time; if (s.time - p.seenAt > 1) s.hitProp(p, 1e6); } } } },
  U168: { needs: s => daily(s), on: { income: (s, c) => { if (s.credits < 100) c.credits += 150; } } },
  U169: {},
  U170: { needs: s => rewarded(s), stats: { craft: -0.1 } },
  U171: { needs: s => rewarded(s), stats: { samples: 0.15 } },
  U172: { on: { dayStart: s => {
    const b = s.map.bounds, x = (s.lootRandom() * 2 - 1) * b.x * 0.8, z = b.near + (b.far - b.near) * (0.2 + 0.5 * s.lootRandom());
    s.addProp({ id: 'cache', kind: 'cache', x, y: 0.4, z, r: 0.6, hp: 1, label: 'Caisse cachée', on: (g, p) => { gain(g, 80, 'cache'); if (g.lootRandom() < 0.1) g.dropChest(p.x, p.z, 'caisse'); } });
  } } },
  U173: { needs: s => daily(s), on: { income: (s, c) => { c.credits += Math.min(150, Math.floor(s.credits * 0.08)); } } },
  U174: { on: { cardTaken: (s, c) => { if (c.id === 'U174') s.prestige = 3; } } },
  U175: { needs: s => seen(s, 'elite') || s.rules.events && !s.rules.calendar, on: { kill: (s, c) => { if (!elite(c.foe) || s.lootRandom() >= 0.1) return; gain(s, 500, 'jackpot'); if (s.fusions?.includes('F08')) s.bonusCards = (s.bonusCards ?? 0) + 1; } } }
};
// Le prix repart de 50 après les renouvellements gratuits.
function free(done, offered) { if (done < offered) return -1; const price = n => Math.min(data.reroll.cap, data.reroll.base + data.reroll.step * n); return price(done - offered) / price(done) - 1; }
