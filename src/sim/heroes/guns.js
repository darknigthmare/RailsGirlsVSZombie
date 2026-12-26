// Celles qui vivent au bout du canon : Ashley, Akira, Jillian, Yuki, Roxanne.
import { K, aimFoe, aimPoint, burst, elite, isMain, proc, signaturePower, skillPower, strike, targetable } from '../cards/tools.js';
import { addDrone } from '../drones.js';
export default {
  Ashley: {
    passive: { on: { reload: (s, c) => { if (s.streak >= 10) c.seconds *= 0.6; } } },
    active: { seconds: 2, effect: { stats: { noHeat: 1, fireRate: s => 0.7 * skillPower(s) } } },
    signature: { seconds: 6, effect: { stats: { fireRate: s => 0.6 * signaturePower(s), damage: 0.7, ricochet: 1 } } },
    defense: { damage: 420, use: (s, f, p) => burst(s, s.pilot, 3.5, 90 * p, { source: 'defend', push: 1.5, kind: 'sweep' }) }
  },
  Akira: {
    // Au-delà de 70 de chaleur, le canon crache du courant : 20 % de dégâts d'énergie en plus, quelle que soit l'arme.
    passive: { stats: { damage: (s, c) => (s.gun.heat > 70 && (!c || isMain(c)) ? 0.2 : 0) }, on: { hit: (s, c) => { if (isMain(c) && s.gun.heat > 70 && c.foe.marks) c.foe.marks.Électricité = 4; } } },
    active: { start: (s, input) => {
      const g = s.gun; g.heat = Math.max(0, g.heat - 50); if (g.locked && g.heat <= 60) { g.locked = false; s.emit('cooled'); s.fx.run('cooled'); }
      burst(s, aimPoint(s, input), 5, 80 * skillPower(s), { element: 'Électricité', source: 'skill', stun: 0.8, kind: 'pulse' });
    } },
    // Sans arme secondaire, deux tourelles néon prennent le relais.
    signature: { seconds: 8, effect: { stats: { secondaryPower: 3 } }, start: s => { if (!s.secondaries.length) for (let i = 0; i < 2; i++) addDrone(s, 'neon', { life: s.signature, power: 0.15 * signaturePower(s) }); } },
    defense: { damage: 350, text: 'décharge qui refroidit le canon', use: (s, f, p) => { s.gun.heat = Math.max(0, s.gun.heat - 25 * p); burst(s, f, 3, 60 * p, { element: 'Électricité', source: 'defend', stun: 1.5 }); } }
  },
  Jillian: {
    passive: { on: {
      step: (s, { dt }) => { const k = K(s); k.calm = s.gun.firing > 0 ? 0 : (k.calm ?? 0) + dt; if (k.calm >= 1 && !k.patient) { k.patient = true; s.emit('ready', { kind: 'patience' }); } },
      hit: (s, c) => { const k = K(s); if (!k.patient || c.source !== 'main') return; k.patient = false; if (!c.critical) { c.critical = true; c.value *= 2 + s.sum('critDamage', c); } }
    } },
    // En coop, pas de ralenti : la visée s'élargit (tirs qui ricochent).
    active: { seconds: 1.5, effect: { stats: { foeTime: s => (s.config.coop ? 0 : -0.6), crit: 0.35, ricochet: s => (s.config.coop ? 0.5 : 0) } }, start: s => { if (!s.config.coop) s.emit('slowmo', { seconds: s.active.left, scale: 0.4 }); } },
    signature: { seconds: 6, start: s => { K(s).perfect = { left: 6, wait: 0.3 }; }, step: (s, dt) => {
      const p = K(s).perfect; if (!p?.left || (p.wait -= dt) > 0) return; const f = targetable(s).reduce((a, o) => (!a || o.hp > a.hp ? o : a), null); if (!f) return; p.left--; p.wait = 0.9;
      s.emit('line', { a: { x: s.pilot.x, y: 1.6, z: s.pilot.z }, b: { x: f.x, y: (f.y ?? 0) + f.h * 0.7, z: f.z }, width: 0.1, element: null, kind: 'perfect' }); strike(s, f, 220 * signaturePower(s), { source: 'signature', zone: 'weak' });
    } },
    defense: { damage: 700, text: 'lame sèche, mortelle pour un infecté ordinaire', use: (s, f) => { if (!elite(f) && !f.boss) s.hurt(f, f.hp + 1, { source: 'defend' }); } }
  },
  Yuki: {
    // Les trois tirs de Shadow Focus pèsent assez lourd pour compter avec n'importe quelle arme.
    passive: { stats: { execute: 0.12, pierce: s => (K(s).piercing ? 8 : 0), fullPierce: s => (K(s).piercing ? 1 : 0), ignorePlates: s => (K(s).piercing ? 1 : 0) }, on: { shot: (s, c) => { const k = K(s); k.piercing = k.focusShots > 0; if (k.piercing) { k.focusShots--; c.power *= Math.max(1.35, 105 / s.base.damage) * skillPower(s); } } } },
    active: { start: s => { K(s).focusShots = 3; } },
    signature: { seconds: 3, start: s => { K(s).petals = { wait: 0 }; }, step: (s, dt) => {
      // La cadence suit le nombre : tous tombent avant la fin, un par un.
      const k = K(s).petals; if (!k || (k.wait -= dt) > 0) return; const weak = targetable(s).filter(f => !f.boss && f.hp < f.max * 0.35 * signaturePower(s)).sort((a, b) => a.hp - b.hp), pace = Math.min(0.22, Math.max(0, s.signature - 0.2) / Math.max(1, weak.length));
      if (weak.length) { do { const f = weak.shift(); k.wait += pace; s.emit('mark', { foe: f, kind: 'petal', seconds: 0.1 }); s.hurt(f, f.hp + 1, { source: 'signature' }); } while (k.wait <= 0 && weak.length); k.wait = Math.max(0, k.wait); return; }
      k.wait = 0.22;
      // Personne à faucher : la lame entame les plus solides.
      const f = aimFoe(s, null, 40); if (f) strike(s, f, 40 * signaturePower(s), { source: 'signature' });
    } },
    defense: { damage: 450, text: 'coupe un envahisseur affaibli en deux', use: (s, f) => { if (!f.boss && f.hp < f.max * 0.5) s.hurt(f, f.hp + 1, { source: 'defend' }); } }
  },
  Roxanne: {
    passive: { stats: { recoil: -0.3, damage: (s, c) => (s.gun.firing > 3 && (!c || isMain(c)) ? 0.1 : 0) } },
    active: { start: (s, input) => burst(s, aimPoint(s, input), 6, 70 * skillPower(s), { element: 'Sonique', source: 'skill', push: 5, stun: 0.9, kind: 'sonic' }) },
    signature: { seconds: 8, start: s => { K(s).tenth = 0; }, effect: { on: { shot: s => { K(s).tenth++; }, hit: (s, c) => { const k = K(s); if (isMain(c) && k.tenth >= 10) { k.tenth = 0; proc(s, () => burst(s, c.foe, 3.5, 85 * signaturePower(s), { element: 'Sonique', source: 'signature', push: 2, stun: 0.5, kind: 'sonic' })); } } } } },
    defense: { damage: 380, text: 'accord qui balaie toute la plateforme', use: (s, f, p) => burst(s, s.pilot, 6, 80 * p, { element: 'Sonique', source: 'defend', push: 4, stun: 1 }) }
  }
};
