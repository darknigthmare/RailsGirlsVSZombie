// Poids du corps : inertie de la tête, du buste et des bras, balancement des greffes, recul à l'endroit touché. Ajouté après la pose, jamais mémorisé par elle.
// Un ressort par os suivi : [angle x, vitesse x, angle z, vitesse z].
const SPRINGS = {
  spine: [120, 13, 0.018, 0.5], chest: [110, 11, 0.022, 0.6], neck: [80, 9, 0.03, 0.8], head: [70, 7.5, 0.05, 1], headL: [60, 6, 0.06, 1], headR: [64, 6, 0.06, 1], armL: [46, 5.5, 0.07, 0.8], armR: [50, 5.5, 0.07, 0.8], foreL: [38, 4.6, 0.09, 0.7], foreR: [40, 4.6, 0.09, 0.7], handL: [60, 5, 0.1, 0.5], handR: [60, 5, 0.1, 0.5], lowL: [40, 5, 0.08, 0.7], lowR: [42, 5, 0.08, 0.7],
  legFL: [140, 14, 0, 0.3], legFR: [140, 14, 0, 0.3], legL: [150, 15, 0, 0.35], legR: [150, 15, 0, 0.35], wingL: [90, 9, 0.02, 0.6], wingR: [90, 9, 0.02, 0.6], jaw: [160, 9, 0.02, 0.5]
};
const clamp = (v, m) => (v > m ? m : v < -m ? -m : v), ZONE = { head: 'head', helmet: 'head', helm: 'head', arm: 'armL', leg: 'legL', torso: 'chest', plate: 'chest', belly: 'spine' };

// Coup reçu : d = direction du tir ; zone et p (point touché) sont facultatifs.
export function strike(e, d, zone, p, k = 1) {
  const f = e.foe, c = Math.cos(f.heading ?? 0), s = Math.sin(f.heading ?? 0), dx = d?.x ?? 0, dz = d?.z ?? -1, n = Math.hypot(dx, dz) || 1, fwd = (dx * s + dz * c) / n, lat = (dx * c - dz * s) / n, big = k / Math.max(1, (e.size ?? 1) * (1 + (e.S?.gait.heavy ?? 0) * 1.6));
  let bone = ZONE[zone] ?? 'chest'; const side = p ? (p.x - f.x) * c - (p.z - f.z) * s : (Math.random() - 0.5) * 0.4;
  if (p && !zone) { const y = (p.y - (f.y ?? 0)) / (f.h || 1.8); bone = y > 0.86 ? 'head' : y > 0.5 ? 'chest' : 'legL'; } if (bone === 'chest' && Math.abs(side) > 0.17 * (e.size ?? 1)) bone = 'armL'; if (/^(arm|leg)L$/.test(bone) && side > 0) bone = bone.replace('L', 'R');
  if (!e.b[bone]) bone = e.b.chest ? 'chest' : e.rootName; const q = e.springs ??= {}, hit = (n2, a) => { if (!e.b[n2]) return; const v = q[n2] ??= [0, 0, 0, 0]; v[1] += fwd * a * big; v[3] -= lat * a * big; };
  // L'endroit touché part le premier, le reste suit.
  hit(bone, bone === 'head' ? 11 : /arm/.test(bone) ? 13 : 7); if (bone !== 'chest') hit('chest', 2.4); hit('spine', 2); if (bone !== 'head') hit('head', -4.5); e.twist = clamp((e.twist ?? 0) + side * fwd * -2.2 * big, 0.5); if (/leg/.test(bone)) e.buckle = Math.min(1, (e.buckle ?? 0) + 0.7 * big);
}
export function weight(e, dt) {
  const f = e.foe, b = e.b, q = e.springs ??= {}; if (dt <= 0 || dt > 0.2) return; const c = Math.cos(f.heading ?? 0), s = Math.sin(f.heading ?? 0), ax = clamp((e.vx - (e.pvx ?? e.vx)) / dt, 14), az = clamp((e.vz - (e.pvz ?? e.vz)) / dt, 14), root = e.list[0], y = root.position.y * (e.size ?? 1) + (f.y ?? 0), vy = (y - (e.py ?? y)) / dt, ay = clamp((vy - (e.pvy ?? vy)) / dt, 26), turn = clamp(((f.heading ?? 0) - (e.ph ?? f.heading ?? 0)) / dt, 6);
  e.pvx = e.vx; e.pvz = e.vz; e.py = y; e.pvy = vy; e.ph = f.heading ?? 0; const fwd = ax * s + az * c, lat = ax * c - az * s, n = Math.min(4, Math.ceil(dt / 0.012)), h = dt / n; if (f.stun > 0 && !f.boss) return;
  for (const k in SPRINGS) {
    const o = b[k]; if (!o) continue; const [K, C, g, m] = SPRINGS[k], v = q[k] ??= [0, 0, 0, 0], sag = k === 'head' || k === 'jaw' ? -ay * g * 0.9 : ay * g * 0.45, fx = -fwd * g * 6 - sag * 8, fz = lat * g * 6 + turn * g * 9;
    for (let i = 0; i < n; i++) { v[1] += (fx - K * v[0] - C * v[1]) * h; v[0] = clamp(v[0] + v[1] * h, m); v[3] += (fz - K * v[2] - C * v[3]) * h; v[2] = clamp(v[2] + v[3] * h, m); }
    o.rotation.x += v[0]; o.rotation.z += v[2];
  }
  // Torsion du buste et genou qui cède.
  if (e.twist) { if (b.chest) b.chest.rotation.y += e.twist; e.twist *= Math.exp(-dt * 7); if (Math.abs(e.twist) < 0.002) e.twist = 0; }
  if (e.buckle) { const u = e.buckle * 0.22; root.position.y -= u * 0.45; for (const k of ['L', 'R']) { if (b['leg' + k]) b['leg' + k].rotation.x -= u * 1.3; if (b['shin' + k]) b['shin' + k].rotation.x += u * 2.4; } e.buckle *= Math.exp(-dt * 6); if (e.buckle < 0.01) e.buckle = 0; }
}
