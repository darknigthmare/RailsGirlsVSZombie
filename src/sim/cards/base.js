// Règles communes à toute la construction : boucliers, esquive, survol, révélation, drones, second canon, énergie. Sans équipement, ce bloc ne change rien.
import { bible } from '../core.js';
import { K, absorb, casting, dash, elite, every, flyer, mutant, targetable, typeOf } from './tools.js';
import { harvestBonus, restDrones, stepDrones } from '../drones.js';
import { stepStowed, swapWeapon } from '../arms.js';

// Budget d'énergie de la plateforme (page 03) : principale 40, secondaire 20, soutien 15, protection selon le profil.
export function powerLoad(s) {
  const escort = s.drones.some(d => !d.temporary), used = 40 + (s.secondaries?.length ?? 0) * 20 * Math.max(0.2, 1 + s.sum('secondaryCost')) + (escort ? 15 : 0) + (bible.armors[s.armor]?.energy ?? 0);
  return { used: Math.round(used), total: 100 + (s.platform === 'T006' ? 30 : 0) - (s.platform === 'T015' ? 15 : 0) };
}
// Surcharge du réseau de bord : 1 % de cadence perdue par point en trop.
const overload = s => { const p = powerLoad(s); return Math.max(0, p.used - p.total) / 100; };
export const dashSlots = s => (s.rank('U106') ? 1 + (s.rank('U107') ? 1 : 0) : 0);
export const FLIGHT = 6;
const REVEAL_PART = f => ({ id: 'scan', zone: 'weak', x: 0, y: f.h * 0.7, z: f.r * 0.8, r: 0.1, scan: true });

const fade = (s, o, dt) => { if (o.shield > 0 && (o.shieldLeft -= dt) <= 0) { o.shield = 0; s.emit('shieldDown', { target: o }); } };
// Menaces déjà croisées : elles ouvrent les cartes qui les contrent.
const look = (s, k) => { if (s.gens.some(g => g.off > 0)) k.seen.add('outage'); if (s.zones.some(o => o.hostile)) k.seen.add('hostile'); if (s.railJam > 0) k.seen.add('jam'); if (s.shotsInFlight.length) k.seen.add('shots'); if (s.props.some(p => p.kind === 'chest')) k.seen.add('chest'); };

export const BASE = {
  id: 'base', stats: {
    // Une arme qui disperse disperse davantage en roulant et en tir soutenu.
    spread: s => (s.base.spread ? 0.4 * Math.min(1, Math.abs(s.pilot.v) / s.railSpeed) * Math.max(0, 1 + s.sum('moveSpread')) + 0.4 * Math.min(1, s.gun.firing / 3) * Math.max(0, 1 + s.sum('recoil')) : 0),
    credits: harvestBonus, fireRate: s => -overload(s), cooling: s => -overload(s),
    damage: (s, c) => (c?.source === 'super' ? s.sum('superPower') : c?.source === 'secondary' && !c.full ? s.sum('secondaryPower') : 0),
    rerollPrice: s => (s.config.shopLevel >= 4 ? -0.2 : 0), noHeat: s => (s.flight > 0 ? 1 : 0), noGrip: s => (s.flight > 0 || s.ghost > s.time ? 1 : 0)
  },
  on: {
    dayStart: s => { const k = K(s); k.day = {}; k.hurtAt = -9; s.drones = s.drones.filter(d => !d.hero || d.hero === s.hero); s.revealUntil = Math.min(s.revealUntil ?? 0, s.time); for (const o of s.gens.concat(s.pilot)) o.shield = 0; s.dash = { charges: dashSlots(s), max: dashSlots(s), cooldown: 0 }; s.flights = s.rank('U125') ? 1 : 0; if (s.stowed) s.stowed.gun.ammo = s.stowed.base.magazine; },
    dayEnd: restDrones, bossStart: s => { K(s).day = {}; s.dash = { charges: dashSlots(s), max: dashSlots(s), cooldown: 0 }; s.flights = s.rank('U125') ? 1 : 0; },
    spawn: (s, c) => { const f = c.foe, k = K(s).seen; if (elite(f)) k.add('elite'); if (mutant(f)) k.add('mutant'); if (f.plate > 0) k.add('plate'); if (f.shield > 0) k.add('shield'); if (flyer(f)) k.add('flyer'); if (['Z008', 'Z022', 'Z025', 'Z036', 'Z077'].includes(f.id)) k.add('cast'); k.add(typeOf(f)); },
    stun: (s, c) => { const f = c.foe; if (!casting(f) || s.time - (f.interruptedAt ?? -9) < 1) return; f.interruptedAt = s.time; s.emit('interrupt', { foe: f }); s.fx.run('interrupt', { foe: f }); },
    genHit: (s, c) => { K(s).lastType = typeOf(c.from); absorb(s, c.gen, c); },
    pilotHit: (s, c) => { const k = K(s); if (s.ghost > s.time) c.value = 0; if (c.value > 0) { k.lastType = typeOf(c.from); k.hurtAt = s.time; } absorb(s, s.pilot, c); },
    kill: (s, c) => { const k = K(s); k.lastKill = { x: c.foe.x, z: c.foe.z, t: s.time }; s.samples = (s.samples ?? 0) + (elite(c.foe) || c.foe.mutation ? 1 + s.sum('samples') : 0); s.scrap = (s.scrap ?? 0) + c.foe.cost * (1 + s.sum('scrap')); },
    step: (s, { dt, input }) => {
      const k = K(s);
      for (const g of s.gens) fade(s, g, dt); fade(s, s.pilot, dt);
      if (every(s, 'look', 0.25, dt)) look(s, k);
      s.reveal = (s.revealUntil ?? 0) > s.time || s.rank('U022') > 0;
      if (s.reveal || k.revealed) { k.revealed = s.reveal; for (const f of targetable(s)) { if (f.parts || f.boss) continue; if (s.reveal && !f.scan && !f.weak?.some(p => !p.off)) f.weak = [...(f.weak ?? []), f.scan = REVEAL_PART(f)]; if (f.scan) { f.scan.off = !s.reveal; if (f.crawl) { f.scan.y = f.h * 0.3; f.scan.z = 0.5; } } } }
      stepDrones(s, dt); stepStowed(s, dt); if (input.swap) swapWeapon(s);
      if (s.focus && (s.focus.hp <= 0 || (s.focusLeft -= dt) <= 0)) s.focus = null;
      if (s.flight > 0) s.flight -= dt;
      const d = s.dash; if (d?.charges < d?.max && (d.cooldown -= dt) <= 0) { d.charges++; d.cooldown = 12 - 4 * (s.rank('U106') - 1); }
      if (input.dash && !(s.railJam > 0 && !s.rank('U109'))) {
        if (d?.charges > 0) { if (d.charges === d.max) d.cooldown = 12 - 4 * (s.rank('U106') - 1); d.charges--; dash(s, Math.sign(input.move || s.pilot.v || (s.pilot.u > 0 ? -1 : 1)), 4); }
        else if (s.flights > 0 && !(s.flight > 0)) { s.flights--; s.flight = FLIGHT * (1 + s.sum('supportTime')); s.emit('flight', { seconds: s.flight }); s.fx.run('dash'); }
      }
    },
    // Aiguillage : la plateforme met 0,6 s à repartir après un changement de voie.
    switch: s => { const p = s.pilot, at = s.track.at(p.u), level = Math.abs((at.y ?? 0) - p.y) > 1; s.railJam = Math.max(s.railJam ?? 0, level ? (s.rank('U116') ? 0.3 : 0.6) : s.rank('U105') ? 0 : 0.6); }
  }
};
