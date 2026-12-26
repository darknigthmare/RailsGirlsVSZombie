// Celles qui marquent, brûlent et contaminent : Nyx, Morgan, Scarlet, Carmen, Luna.
import { K, ahead, aimFoe, aimPoint, burst, dash, every, gap, ignite, isMain, local, moving, onBeat, shove, signaturePower, skillPower, strike, targetable, threat } from '../cards/tools.js';
const toxic = from => !!from?.hostile && (from.element === 'Corrosion' || /toxic|acid|spore|gas/.test(from.kind ?? ''));
const contaminate = (s, f, dps, seconds, jumps) => { if (f.hp > 0) f.toxin = { dps, left: seconds, jumps }; };
const mark = (s, f, seconds) => { f.crimson = s.time + seconds; s.emit('mark', { foe: f, kind: 'crimson', seconds }); };
const crimson = (s, f) => (f?.crimson ?? 0) > s.time;
// Second rappel de Luna seule : l'active revient dès qu'elle s'achève.
const again = s => { const k = K(s); if (k.again > 0 && s.active.cooldown > 0 && s.active.left <= 0) { k.again--; s.active.cooldown = 0; s.emit('encore', { hero: s.hero }); } };
export default {
  Nyx: {
    passive: { on: {
      pilotHit: (s, c) => { if (toxic(c.from)) c.value = 0; },
      step: (s, { dt }) => { if (every(s, 'toxin', 0.25, dt)) for (const f of targetable(s)) if (f.toxin?.left > 0) { f.toxin.left -= 0.25; f.marks.Corrosion = Math.max(f.marks.Corrosion ?? 0, 0.5); if (f.plate > 0) f.plate = Math.max(0, f.plate - f.toxin.dps * 0.25); s.hurt(f, f.toxin.dps * 0.25 * (f.boss && !f.open ? 0.4 : 1), { source: 'tick', element: 'Corrosion' }); } },
      kill: (s, c) => { const t = c.foe.toxin; if (!t || t.jumps <= 0) return; s.emit('burst', { x: c.foe.x, z: c.foe.z, r: 4, element: 'Corrosion', kind: 'spores' }); for (const f of targetable(s)) if (f !== c.foe && gap(f, c.foe) < 4 + f.r && !f.toxin) contaminate(s, f, t.dps, 4, t.jumps - 1); }
    } },
    active: { start: (s, input) => { const f = aimFoe(s, input); if (!f) return; s.emit('mark', { foe: f, kind: 'acid', seconds: 6 }); contaminate(s, f, 38 * skillPower(s), 6, 2); } },
    // La nappe glisse vers le point visé.
    signature: { seconds: 8, start: (s, input) => { const p = aimPoint(s, input); K(s).kiss = s.zone({ kind: 'kiss', x: p.x, z: p.z, r: 3.6, life: s.signature, dps: 75 * signaturePower(s), slow: 0.2, element: 'Corrosion', source: 'signature' }); }, step: (s, dt, input) => { const o = K(s).kiss, p = aimPoint(s, input); if (!o) return; const l = Math.hypot(p.x - o.x, p.z - o.z); if (l > 0.1) { o.x += (p.x - o.x) / l * Math.min(l, 9 * dt); o.z += (p.z - o.z) / l * Math.min(l, 9 * dt); } } },
    defense: { damage: 380, text: 'gantelet qui laisse un nuage corrosif', use: (s, f, p) => s.zone({ kind: 'toxic', x: f.x, z: f.z, r: 2.6, life: 4, dps: 40 * p, element: 'Corrosion', source: 'defend' }) }
  },
  Morgan: {
    passive: { on: { kill: (s, c) => { if (c.foe.burn) for (const f of targetable(s)) if (f !== c.foe && gap(f, c.foe) < 2 + f.r && !f.burn) ignite(s, f, 26, 3); } } },
    active: { start: (s, input) => {
      const p = local(s, aimPoint(s, input)), angle = Math.atan2(p.side, p.front), length = 20, half = 0.42, w = s.pilot; s.emit('cone', { x: w.x, z: w.z, yaw: w.yaw - angle, length, angle: half, element: 'Feu' });
      for (const f of targetable(s)) { const q = local(s, f), l = Math.hypot(q.front, q.side), off = Math.atan2(q.side, q.front) - angle; if (l > length + f.r || Math.abs(off) > half + f.r / Math.max(1, l)) continue; strike(s, f, 185 * skillPower(s), { source: 'skill' }); if (f.hp > 0) { ignite(s, f, 90 * skillPower(s), 4); shove(s, f, w, 3); } }
    } },
    // Le mur barre toute la largeur, entre la horde et le réseau.
    signature: { seconds: 7, start: s => { const p = ahead(s, 15.5); K(s).inferno = { ...p, yaw: s.pilot.yaw }; s.emit('wall', { ...p, yaw: s.pilot.yaw, width: 34, seconds: s.signature, element: 'Feu' }); }, step: (s, dt) => {
      if (!every(s, 'fireline', 0.25, dt)) return; const w = K(s).inferno; if (!w) return;
      for (const f of targetable(s)) { const dx = f.x - w.x, dz = f.z - w.z, depth = -dx * Math.sin(w.yaw) - dz * Math.cos(w.yaw); if (Math.abs(depth) > 1.8 + f.r) continue; s.hurt(f, 34 * signaturePower(s) * (f.boss && !f.open ? 0.4 : 1), { source: 'tick', element: 'Feu' }); if (f.hp > 0) { ignite(s, f, 30 * signaturePower(s), 4); s.slow(f, 0.35, 0.5); } }
    } },
    defense: { damage: 400, text: 'gant incendiaire, embrase autour', use: (s, f, p) => burst(s, f, 3, 50 * p, { source: 'defend', push: 1.5, element: 'Feu', each: o => ignite(s, o, 30, 4) }) }
  },
  Scarlet: {
    passive: { stats: { credits: (s, c) => (crimson(s, c?.foe) ? 0.25 : 0), damage: (s, c) => (crimson(s, c?.foe) ? 0.25 : 0) },
      // La dette se transmet : une cible morte cède sa marque et le temps qui reste.
      on: { kill: (s, c) => { const left = (c.foe.crimson ?? 0) - s.time; if (left <= 0.2) return; const f = targetable(s).filter(o => o !== c.foe && !crimson(s, o)).sort((a, b) => gap(a, c.foe) - gap(b, c.foe))[0]; if (f && gap(f, c.foe) < 4) mark(s, f, left); } } },
    active: { seconds: 6, start: (s, input) => { const f = aimFoe(s, input); if (f) mark(s, f, s.active.left * skillPower(s)); } },
    // Pour toute sa corrosion, tirs compris : ni résistance, ni immunité. La brume ronge aussi les plaques.
    signature: { seconds: 8, effect: { stats: { ignoreResist: (s, c) => (c?.element === 'Corrosion' ? 1 : 0) } }, start: s => s.emit('rain', { seconds: s.signature, element: 'Corrosion', kind: 'crimson' }), step: (s, dt) => { if (every(s, 'curse', 0.5, dt)) for (const f of targetable(s)) { f.marks.Corrosion = 4; if (f.plate > 0) f.plate = Math.max(0, f.plate - 12); s.hurt(f, 6 * signaturePower(s) * (f.boss && !f.open ? 0.6 : 1), { source: 'tick', element: 'Corrosion' }); } } },
    defense: { damage: 520, text: 'fente qui transperce et marque', use: (s, f) => { mark(s, f, 6); for (const o of s.inRadius(f.x, f.z, 3)) if (o !== f) { strike(s, o, 160, { source: 'defend' }); if (o.hp > 0) mark(s, o, 4); } } }
  },
  Carmen: {
    passive: { stats: { damage: (s, c) => (moving(s) && (!c || isMain(c)) ? 0.12 : 0) } },
    active: { start: (s, input) => {
      const p = s.pilot, danger = s.waves?.find(w => !w.done)?.side ?? (s.boss?.state === 'raise' ? s.boss.side : 0), way = Math.sign(input?.move || (danger ? -danger : 0) || p.v || (p.x > 0 ? -1 : 1)); dash(s, way, 8, 0.6);
      // Le sillage bouscule ce qui s'approchait du réseau.
      const f = threat(s); if (f) burst(s, f, 3, 180 * skillPower(s), { source: 'skill', push: 2.5, kind: 'wake' }); s.buff('H015-W', 3, { id: 'H015-W', stats: { damage: 0.5 } });
    } },
    signature: { seconds: 8, effect: { stats: { railSpeed: 1, noHeat: s => (moving(s) ? 1 : 0), damage: s => (moving(s) ? 1 * signaturePower(s) : 0), evade: s => (moving(s) ? 0.5 : 0) } } },
    defense: { damage: 350, text: 'bâton d’explorateur, balayage qui repousse', use: (s, f, p) => burst(s, s.pilot, 4, 70 * p, { source: 'defend', push: 3, kind: 'sweep' }) }
  },
  Luna: {
    // s.groove : 0 à 1. Tirer sur le temps le fait monter, tirer à côté le fait redescendre.
    passive: { stats: { damage: (s, c) => (!c || isMain(c) ? 0.12 * (s.groove ?? 0) : 0) }, on: { shot: s => { s.groove = Math.max(0, Math.min(1, (s.groove ?? 0) + (onBeat(s) ? 0.09 : -0.035) * Math.min(1, s.interval / 0.11))); }, step: (s, { dt }) => { again(s); if (!s.gun.firing) s.groove = Math.max(0, (s.groove ?? 0) - dt * 0.08); } } },
    active: { seconds: 6, effect: { stats: { damage: s => 0.25 * skillPower(s), energy: 0.4 } }, step: s => { s.comboTime = Math.max(s.comboTime, 1); s.groove = 1; } },
    // Relance l'active des deux pilotes ; seule, la sienne deux fois : la seconde dès que la première s'achève, même après la signature.
    signature: { seconds: 12, start: s => { const mate = s.mate?.(); K(s).encore = { wave: 0 }; K(s).again = mate ? 0 : 1; s.active.cooldown = 0; if (mate) mate.active.cooldown = 0; s.emit('encore', { hero: s.partner ?? s.hero }); }, effect: { stats: { damage: 0.15, energy: -0.3 } }, step: (s, dt) => {
      again(s); const e = K(s).encore; s.comboTime = Math.max(s.comboTime, 1); s.groove = 1; if ((e.wave -= dt) > 0) return; e.wave = 4; const f = threat(s); if (f) burst(s, f, 6, 95 * signaturePower(s), { element: 'Sonique', source: 'signature', push: 2, stun: 1, kind: 'sonic' });
    } },
    defense: { damage: 300, use: (s, f, p) => burst(s, s.pilot, 6, 70 * p, { element: 'Sonique', source: 'defend', push: 4, stun: 1.2 }) }
  }
};
