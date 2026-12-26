// Étals du soir, en plus de la carte gratuite. Une offre : { id, kind, name, text, price, rarity, item, before, after, lines, locked, sold, buy(s), useful(s), preview(s) }.
// kind : 'weapon' 'secondary' 'drone' 'defense' 'armor' 'tech' 'supply' 'card' 'fusion'. preview(s) recalcule l'avant/après en direct.
// config : shopLevel (1 à 10), favorite (famille de cartes), campaignDone, arsenal (armes autorisées, sinon toutes).
import { bible, clamp, rng } from './core.js';
import { weaponStats } from './weapons.js';
import { setupSecondaries } from './secondaries.js';
import { ARMORS, wearArmor } from './armors.js';
import { DRONES, addDrone } from './drones.js';
import { stow } from './arms.js';
import { daily, mending } from './cards/tools.js';
import { FUSIONS, RARITIES, cardById, compare, describe, fusionReady, legendaries, pickCard, rollRarity, shotDamage, shotsToKill, takeFusion, useful, MAX_LEGENDARY } from './cards.js';
import { SUPPLIES, TECHS } from './cards/goods.js';

export const STALLS = [3, 3, 4, 4, 4, 5, 5, 5, 6, 6];
export const KINDS = { weapon: 'Arme principale', secondary: 'Arme secondaire', drone: 'Drone', defense: 'Défense personnelle', armor: 'Protection', tech: 'Technologie', supply: 'Ravitaillement', card: 'Carte supplémentaire', fusion: 'Fusion' };
const CARD_PRICE = { commune: 100, 'peu commune': 220, rare: 420, épique: 750, légendaire: 1200 };
const WEIGHT = { card: 3, supply: 2, weapon: 1.2, secondary: 1.2, drone: 1, defense: 1, armor: 1, tech: 1.2 }, LIGHT = ['T003', 'T004', 'T010', 'T012', 'T013', 'T016'];
export const shopLevel = s => clamp(Math.round(s.config.shopLevel ?? 1), 1, 10);
export const stallCount = s => STALLS[shopLevel(s) - 1] + s.sum('stalls');
export const lockLimit = s => 1 + s.rank('U169');
export const secondarySlots = s => (LIGHT.includes(s.platform) ? 1 : s.platform === 'T018' ? 3 : 2);
const round = v => Math.round(v / 10) * 10, tier = q => RARITIES[clamp(Math.floor(q * 5), 0, 4)];
const priced = (s, base, kind) => Math.max(10, round(base * (1 + Math.max(-0.4 - s.cap, s.sum('shopPrice') + (kind === 'supply' ? s.sum('supplyPrice') : 0)))));
const pick = (random, list) => list[Math.floor(random() * list.length)];
// Valeur d'une arme entre 0 et 1, d'après ses trois indices.
const worth = w => clamp((w.power * 0.6 + w.rate * 0.2 + w.control * 0.2 - 58) / 30, 0, 1);
const arsenal = s => Object.values(bible.weapons).filter(w => w.id !== s.weapon && w.id !== s.stowed?.weapon && !s.secondaries.some(o => o.weapon === w.id) && (s.config.arsenal ? s.config.arsenal.includes(w.id) : !w.alt) && (s.config.campaignDone || !/Omega/.test(w.name)));
const dps = w => Math.round(w.damage / w.interval);

const MAKE = {
  card(s, random, { rarity, taken = [] } = {}) {
    const c = pickCard(s, random, rarity ?? rollRarity(s, random), taken.concat(s.offers.map(o => o.id)), o => !rarity || o.rarity === rarity || rarity !== 'légendaire'); if (!c) return null;
    return { item: c.id, name: c.name, text: c.text, rarity: c.rarity, base: CARD_PRICE[c.rarity], useful: g => useful(g, cardById[c.id]), buy: g => g.addCard(c.id), preview: g => describe(c.id, g) };
  },
  weapon(s, random) {
    const w = pick(random, arsenal(s)); if (!w) return null; const base = s.fit(weaponStats(w.id));
    return { item: w.id, name: w.name, text: `${w.text}. Se range dans le râtelier : échangez-la en combat.`, rarity: tier(worth(w)), base: 500 + 2000 * worth(w), useful: g => g.weapon !== w.id && g.stowed?.weapon !== w.id, buy: g => stow(g, w.id),
      preview: g => { const old = g.base, now = g.stowed?.base ?? g.base, set = b => { g.base = b; }; set(now); const m = compare(g, () => set(base), () => set(old)), shots = b => { g.base = b; const n = shotsToKill(g), d = shotDamage(g); g.base = old; return `${bible.weapons[b.id].name}, ${n} coup${n > 1 ? 's' : ''} par Walker, ${Math.round(d / b.interval)} dégâts/s`; }; return { before: shots(now), after: shots(base), lines: m.lines }; } };
  },
  secondary(s, random) {
    if (s.secondaries.length >= secondarySlots(s)) return null; const w = pick(random, arsenal(s)); if (!w) return null; const base = weaponStats(w.id), power = Math.round(dps(base) * 0.25);
    return { item: w.id, name: w.name, text: `Tire seule sur votre cible : ${w.text.toLowerCase()}`, rarity: tier(worth(w)), base: 350 + 1450 * worth(w), useful: g => g.secondaries.length < secondarySlots(g) && !g.secondaries.some(o => o.weapon === w.id), buy: g => setupSecondaries(g, [...g.secondaries.map(({ weapon, order }) => ({ weapon, order })), { weapon: w.id }]),
      preview: g => ({ before: `${g.secondaries.length} arme secondaire`, after: `${g.secondaries.length + 1}, soit ${power} dégâts/s de plus : un Walker toutes les ${Math.max(0.1, 100 / power).toFixed(1).replace('.', ',')} s`, lines: [] }) };
  },
  drone(s, random) {
    const base = { ...(daily(s) && { harvest: 300 }), medical: 400, ...(mending(s) && { repair: 700 }), gun: 900 }, kind = pick(random, Object.keys(base)), own = g => g.drones.find(d => d.kind === kind && !d.card && !d.temporary), had = own(s), power = had?.power ?? 0; if (power >= 2) return null;
    return { item: kind, name: had ? `${DRONES[kind].name}, version II` : DRONES[kind].name, text: DRONES[kind].text, rarity: kind === 'gun' || had ? 'rare' : 'peu commune', base: base[kind] + (had ? 600 : 0), useful: g => (own(g)?.power ?? 0) < 2, buy: g => { const d = own(g); if (d) d.power++; else addDrone(g, kind); },
      preview: g => { const n = own(g)?.power ?? 0; return { before: n ? `Puissance ${n}` : 'Aucun', after: `Puissance ${n + 1} : ${DRONES[kind].text.toLowerCase()}`, lines: [] }; } };
  },
  defense(s, random) {
    const all = [['haste', 'Ressort trempé', 'recharge −20 %', 300], ['power', 'Tranchant neuf', 'puissance +40 %', 400], ['alert', 'Capteur de rail', 'alerte d’invasion +0,4 s', 200]].filter(([k]) => (s.tool?.[k] ?? 0) < 3); if (!all.length) return null; const [key, name, text, base] = pick(random, all), level = s.tool?.[key] ?? 0;
    return { item: key, name, text: `${s.kit.defense.name} : ${text}`, rarity: tier((level + 1) / 5), base: base * (1 + level * 0.75), useful: g => (g.tool?.[key] ?? 0) < 3, buy: g => { g.tool = { ...g.tool, [key]: (g.tool?.[key] ?? 0) + 1 }; g.fx.set('tool', [{ id: 'tool', stats: { boardTime: g.tool.alert ? 0.4 * g.tool.alert : 0 } }]); },
      preview: g => { const n = g.tool?.[key] ?? 0, show = v => (key === 'haste' ? `Recharge ${(g.kit.defense.cooldown * 0.8 ** v).toFixed(1).replace('.', ',')} s` : key === 'power' ? `Puissance ${100 + 40 * v} %` : `Alerte ${(1.2 + 0.4 * v).toFixed(1).replace('.', ',')} s`); return { before: show(n), after: show(n + 1), lines: [] }; } };
  },
  armor(s, random) {
    const now = ARMORS[s.armor], better = (g, a) => !ARMORS[g.armor] || (a.id !== g.armor && a.resist > ARMORS[g.armor].resist), a = pick(random, Object.values(ARMORS).filter(o => better(s, o))); if (!a) return null; const pc = v => `${Math.round(v * 100)} %`;
    const show = o => (o ? `${o.name} : résistance ${pc(o.resist)}, mobilité ${o.mobility > 0 ? '+' : ''}${pc(o.mobility)}, énergie ${o.energy}` : 'Aucune protection');
    return { item: a.id, name: a.name, text: `${a.text}. Invisible : la tenue ne change pas.`, rarity: tier((a.resist - 0.1) / 0.45), base: 150 + 650 * (a.resist - 0.1) / 0.4, useful: g => better(g, a), buy: g => wearArmor(g, a.id), preview: g => ({ before: show(ARMORS[g.armor] ?? now), after: show(a), lines: [] }) };
  },
  tech(s, random) {
    const t = pick(random, TECHS.filter(o => !s.techs?.includes(o.id) && (o.useful?.(s) ?? true))); if (!t) return null; const list = ids => ids.map(id => TECHS.find(o => o.id === id));
    return { item: t.id, name: t.name, text: t.text, rarity: t.rarity, base: t.price, useful: g => !g.techs?.includes(t.id) && (t.useful?.(g) ?? true), buy: g => { g.techs = [...(g.techs ?? []), t.id]; g.fx.set('tech', list(g.techs)); }, preview: g => { const m = compare(g, () => g.fx.set('tech', [...list(g.techs ?? []), t]), () => g.fx.set('tech', list(g.techs ?? []))); return { ...m, before: m.before || 'Non installée', after: m.after || t.text }; } };
  },
  supply(s, random) {
    const o = pick(random, SUPPLIES.filter(i => i.useful(s) && !s.supplies?.includes(i.id))); if (!o) return null;
    return { item: o.id, name: o.name, text: o.text, rarity: 'commune', base: o.price, useful: g => o.useful(g) && !g.supplies?.includes(o.id), buy: g => { if (o.now) o.now(g); else { g.supplies = [...(g.supplies ?? []), o.id]; g.fx.set('supply', g.supplies.map(id => SUPPLIES.find(i => i.id === id)).concat(CLEAR)); } }, preview: g => ({ before: o.before?.(g) ?? 'Demain sans', after: o.after?.(g) ?? o.text, lines: [] }) };
  }
};
// Le ravitaillement ne dure qu'une journée.
const CLEAR = { id: 'supply', on: { dayEnd: s => { s.supplies = []; s.fx.set('supply', []); } } };
const randomOf = s => (s.stallRandom ??= rng(s.seed ^ 0x2f6e2b1));
const finish = (s, kind, o) => { const offer = { id: `S${s.nextId++}`, kind, price: priced(s, o.base, kind), locked: false, sold: false, ...o }, p = o.preview(s); return Object.assign(offer, { before: p.before, after: p.after, lines: shopLevel(s) >= 8 ? p.lines : p.lines?.slice(0, 3) }); };
function fill(s) {
  const random = randomOf(s), count = stallCount(s); let tries = 0; const kinds = () => s.stalls.map(o => o.kind), cards = () => s.stalls.filter(o => o.kind === 'card').map(o => o.item), regular = () => s.stalls.filter(o => o.kind !== 'fusion' && !o.gift).length;
  const add = (kind, more) => { const o = MAKE[kind](s, random, more); if (o) s.stalls.push(finish(s, kind, o)); return !!o; };
  // Garanties des niveaux 7 et 10.
  const d = s.dry ??= { epic: 0, gold: 0 }, shown = r => s.offers.concat(s.stalls).some(o => o.rarity === r);
  if (shopLevel(s) >= 10 && d.gold >= 5 && !shown('légendaire') && legendaries(s) < MAX_LEGENDARY && regular() < count) add('card', { rarity: 'légendaire', taken: cards() });
  if (shopLevel(s) >= 7 && d.epic >= 3 && !shown('épique') && regular() < count) add('card', { rarity: 'épique', taken: cards() });
  while (regular() < count && tries++ < 60) {
    // Le dernier étal reste à la portée d'une petite bourse.
    const last = regular() === count - 1 && !s.stalls.some(o => o.price <= 400), open = Object.keys(WEIGHT).filter(k => (last ? ['supply', 'card'].includes(k) : true) && kinds().filter(o => o === k).length < (k === 'card' ? 2 : tries > 30 ? 2 : 1)); let n = random() * open.reduce((a, k) => a + WEIGHT[k], 0);
    const kind = open.find(k => (n -= WEIGHT[k]) < 0) ?? open[0]; if (!kind) break;
    const offer = MAKE[kind](s, random, { taken: cards(), rarity: last && kind === 'card' ? 'commune' : undefined }); if (offer && !s.stalls.some(o => o.kind === kind && o.item === offer.item)) s.stalls.push(finish(s, kind, offer));
  }
}
export function openShop(s) {
  s.stalls = (s.stalls ?? []).filter(o => o.locked && !o.sold && o.useful(s));
  for (const f of Object.values(FUSIONS)) if (fusionReady(s, f) && !s.stalls.some(o => o.item === f.id)) s.stalls.push(finish(s, 'fusion', { item: f.id, name: f.name, text: f.text, rarity: 'légendaire', base: 0, useful: g => fusionReady(g, f), buy: g => takeFusion(g, f.id), preview: () => ({ before: f.needs.map(id => bible.cards[id].name).join(' + '), after: f.text, lines: [] }) }));
  for (const o of s.stalls) if (o.kind === 'fusion') o.price = 0;
  // Golden Fortune : le jackpot de la veille ouvre une carte rare offerte.
  while (s.bonusCards > 0) { s.bonusCards--; const o = MAKE.card(s, randomOf(s), { rarity: 'rare', taken: s.stalls.filter(i => i.kind === 'card').map(i => i.item) }); if (o) s.stalls.push({ ...finish(s, 'card', o), price: 0, gift: true }); }
  fill(s); const seen = r => s.offers.concat(s.stalls).some(o => o.rarity === r && o.kind !== 'fusion'), d = s.dry; d.epic = seen('épique') ? 0 : d.epic + 1; d.gold = seen('légendaire') ? 0 : d.gold + 1;
}
export const canReroll = s => !s.cardTaken || s.stalls.some(o => !o.locked && o.kind !== 'fusion');
export function rerollStalls(s) { s.stalls = s.stalls.filter(o => o.locked || o.kind === 'fusion' || (o.gift && !o.sold)); fill(s); }
export function lockStall(s, id) { const o = s.stalls.find(i => i.id === id && !i.sold); if (s.phase !== 'shop' || !o || o.kind === 'fusion') return false; if (!o.locked && s.stalls.filter(i => i.locked).length >= lockLimit(s)) return false; o.locked = !o.locked; s.emit('lock', { id, locked: o.locked }); return true; }
export const affordable = s => s.stalls.filter(o => !o.sold && o.price <= s.credits && o.useful(s));
