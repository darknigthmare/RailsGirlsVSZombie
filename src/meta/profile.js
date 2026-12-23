// Progression permanente, stockée dans le navigateur. Aucune donnée n'est envoyée.
import { bible } from '../sim/core.js';

const KEY = 'dead-siege-profile', VERSION = 1;
const hero = (name, unlocked) => ({ unlocked, level: 1, xp: 0, affinity: 0, route: null, events: {}, costume: null, hair: null, colors: null });
export const blank = () => ({
  version: VERSION, name: 'Pilote', created: null, resources: { R01: 500, R02: 0, R03: 0, R04: 0, R05: 0, R06: 10, R07: 0, R08: 0 },
  heroes: Object.fromEntries(Object.values(bible.heroes).map(h => [h.name, hero(h.name, ['Ashley', 'Raven'].includes(h.name))])),
  weapons: { W001: { level: 1, xp: 0, upgrade: 0, paint: null }, W009: { level: 1, xp: 0, upgrade: 0, paint: null }, W017: { level: 1, xp: 0, upgrade: 0, paint: null } },
  platforms: ['T001', 'T002'], supers: ['SW01'], costumes: ['C001', 'C002', 'C101', 'C186'], hair: [], armors: ['ARM01', 'ARM02'], shopLevel: 1,
  campaign: { chapter: 1, done: {}, missions: {}, archives: [], choices: {}, civilians: { saved: 0, total: 0 }, endings: [] }, factions: Object.fromEntries(Object.keys(bible.factions).map(f => [f, 0])),
  research: {}, records: {}, trophies: [], codex: { infected: {}, bosses: {} }, minigames: {}, evening: { count: 0, moments: 3 }, stats: { runs: 0, wins: 0, kills: 0, seconds: 0 }, history: []
});
let memory = null;
const storage = { get() { try { return localStorage.getItem(KEY); } catch { return memory; } }, set(v) { memory = v; try { localStorage.setItem(KEY, v); } catch { /* stockage indisponible : la partie reste en mémoire */ } } };
const merge = (base, data) => { for (const [k, v] of Object.entries(data ?? {})) base[k] = v && typeof v === 'object' && !Array.isArray(v) && base[k] && typeof base[k] === 'object' && !Array.isArray(base[k]) ? merge(base[k], v) : v; return base; };

export class Profile {
  constructor(data) { this.data = merge(blank(), data); }
  static load() { try { return new Profile(JSON.parse(storage.get() ?? '{}')); } catch { return new Profile(); } }
  save() { storage.set(JSON.stringify(this.data)); }
  export() { return JSON.stringify(this.data); }
  import(text) { const d = JSON.parse(text); if (!d || typeof d !== 'object' || !d.heroes || !d.resources) throw new Error('Sauvegarde illisible'); this.data = merge(blank(), d); this.save(); }
  reset() { this.data = blank(); this.save(); }
  // kind : heroes, weapons, platforms, supers, costumes, hair, armors.
  has(kind, id) { const c = this.data[kind]; return Array.isArray(c) ? c.includes(id) : kind === 'heroes' ? !!c[id]?.unlocked : !!c[id]; }
  unlock(kind, id) { if (this.has(kind, id)) return false; const c = this.data[kind]; if (Array.isArray(c)) c.push(id); else if (kind === 'heroes') c[id].unlocked = true; else c[id] = { level: 1, xp: 0, upgrade: 0, paint: null }; this.save(); return true; }
  canPay(cost) { return Object.entries(cost).every(([k, v]) => this.data.resources[k] >= v); }
  pay(cost) { if (!this.canPay(cost)) return false; for (const [k, v] of Object.entries(cost)) this.data.resources[k] -= v; this.save(); return true; }
  grant(gain) { for (const [k, v] of Object.entries(gain)) this.data.resources[k] += Math.round(v); this.save(); }
  affinityLevel(name) { const p = this.data.heroes[name].affinity; return bible.affinity.filter(a => p >= a.points).length - 1; }
  addAffinity(name, points) { const h = this.data.heroes[name]; h.affinity = Math.min(100, h.affinity + points); this.save(); return this.affinityLevel(name); }
  // Bilan d'une partie : renvoie { resources, xp, loot, unlocks, records } et enregistre tout.
  finish(game) { this.data.stats.runs++; if (game.phase === 'victory') this.data.stats.wins++; this.data.stats.kills += game.stats.kills; this.save(); return { resources: {}, xp: {}, loot: [], unlocks: [], records: [] }; }
}
