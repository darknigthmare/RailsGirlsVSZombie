// Squelette, cinématique inverse des bras et des jambes, chaînes souples des cheveux.
import * as T from 'three';
import { JOINTS, NAMES, ARMDIR, FINGERS, HALF } from './body.js';
import { Guard } from './garde.js';

const v = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), D = Math.PI / 180, _e = new T.Euler(), _m = new T.Matrix4();
export const quat = (x = 0, y = 0, z = 0) => new T.Quaternion().setFromEuler(_e.set(x * D, y * D, z * D, 'YXZ'));
const basis = (y, z) => { const a = y.clone().normalize(), c = z.clone().addScaledVector(a, -z.dot(a)); if (c.lengthSq() < 1e-8) c.set(0.01, 0, 1); c.normalize(); return new T.Quaternion().setFromRotationMatrix(_m.makeBasis(v().crossVectors(a, c), a, c)); };
const HANDS = { // flexions [index, majeur, annulaire, petit], pouce, écartement
  souple: [[8, 12, 16, 20], 4], plat: [[-14, -14, -14, -14], -6], poing: [[88, 92, 92, 92], 40], prise: [[62, 66, 70, 74], 30], pointe: [[-10, 82, 88, 90], 36], V: [[-12, -12, 86, 88], 42], pouce: [[84, 88, 88, 88], -26], griffe: [[34, 38, 42, 46], 14], gracieux: [[-8, 14, 20, 10], 6], pistolet: [[-8, 78, 84, 88], -24], rock: [[-12, 84, 88, -10], 38], coeur: [[44, 62, 74, 80], 34], etale: [[-12, -10, -10, -8], -22, 9], ok: [[46, 4, -4, -10], 26]
};
const DROP = 8; // degrés
export class Rig {
  constructor(fit) {
    this.S = fit.S; this.fit = fit; this.b = {}; this.rest = {}; this.list = [];
    for (const n of NAMES) { const b = this.b[n] = new T.Bone(); b.name = n; const o = fit.joints[n], p = JOINTS[n][0], q = p ? fit.joints[p] : [0, 0, 0]; b.position.set(o[0] - q[0], o[1] - q[1], o[2] - q[2]); this.rest[n] = v(...o); if (p) this.b[p].add(b); this.list.push(b); }
    this.root = this.b.hips; const J = fit.joints, d = (a, b) => Math.hypot(J[a][0] - J[b][0], J[a][1] - J[b][1], J[a][2] - J[b][2]);
    this.len = { up: d('armL', 'foreL'), fo: d('foreL', 'handL'), th: d('legL', 'shinL'), sh: d('shinL', 'footL') }; this.hip = J.hips[1]; this.cur = {}; this.flex = new T.Vector4(); for (const n of NAMES) this.cur[n] = new T.Quaternion(); this.off = v(); this.goal = {}; this.goalOff = v(); this.out = {}; for (const n of NAMES) this.out[n] = new T.Quaternion(); this.guard = new Guard(this);
  }
  // pose : { h: hauteur du bassin (1 debout), at: [x, z], hips/spine/chest/neck/head: degrés, R/L: main, RF/LF: pied }. Écrit dans out des rotations locales.
  solve(p, heel, out, off) {
    const S = this.S, R = this.rest, W = {}, P = {}, id = n => new T.Quaternion(), sole = heel.lift;
    const put = (n, q) => { const par = JOINTS[n][0]; W[n] = par ? W[par].clone().multiply(q) : q.clone(); P[n] = par ? v().subVectors(R[n], R[par]).applyQuaternion(W[par]).add(P[par]) : null; out[n] = q.clone(); };
    const hipY = p.sit !== undefined ? p.sit * S : this.hip * (p.h ?? 0.985) + sole; off.set((p.at?.[0] ?? 0) * S, hipY - R.hips.y, (p.at?.[1] ?? 0) * S);
    W.hips = quat(...(p.hips ?? [])); P.hips = R.hips.clone().add(off); out.hips = W.hips.clone();
    put('spine', quat(...(p.spine ?? []))); put('chest', quat(...(p.chest ?? []))); put('neck', quat(...(p.neck ?? (p.head ?? []).map(x => x * 0.35)))); put('head', quat(...(p.neck ? p.head ?? [] : (p.head ?? []).map(x => x * 0.65))));
    for (const [n, s] of [['R', -1], ['L', 1]]) {
      put('bust' + n, id());
      // Bras : cible du poignet dans un repère (h bassin, c buste, k tête, w sol), coude orienté par un pôle.
      const a = p[n] ?? {}, fr = a.in ?? 'c', F = { h: ['hips', R.hips], c: ['chest', R.chest], k: ['head', R.head] }[fr], loc = (x, scale = S) => v(x[0] * s * scale, x[1] * scale, x[2] * scale), dirW = x => { const d = v(x[0] * s, x[1], x[2]).normalize(); return F ? d.applyQuaternion(W[F[0]]) : d; };
      const at = a.at ?? [0.235, -0.36, 0.03], target = F ? loc(at).applyQuaternion(W[F[0]]).add(P[F[0]]) : a.world ? v(...a.world) : loc(at), pole = dirW(a.pole ?? [0.55, -0.25, -0.8]);
      let q = id(), sh; for (let i = 0; i < 2; i++) { put('clav' + n, q); sh = v().subVectors(R['arm' + n], R['clav' + n]).applyQuaternion(W['clav' + n]).add(P['clav' + n]); if (i) break; const d = v().subVectors(target, sh).applyQuaternion(W.chest.clone().invert()).normalize(), up = Math.max(0, d.y + 0.25), fw = Math.max(0, d.z), inn = Math.max(0, -d.x * s); q = quat(0, -s * (fw * 10 + inn * 12), s * (up * 24 + Math.max(0, up - 0.55) * 22 - DROP * Math.max(0, 1 - up * 2.5))); /* bras bas : l'épaule tombe */ }
      (this.reach ??= {})[n] = sh.distanceTo(target) / (this.len.up + this.len.fo); const ik = this.limb(sh, target, pole, this.len.up, this.len.fo); const rd = v(ARMDIR[0] * s, ARMDIR[1], 0), rb = basis(rd, v(0, 0, 1)), wu = basis(ik.u, ik.bend).multiply(rb.clone().invert()), wf0 = basis(ik.f, ik.bend).multiply(rb.clone().invert());
      let wh = wf0; if (a.f || a.p) { const f = a.f ? dirW(a.f) : ik.f.clone(), palm = a.p ? dirW(a.p) : v(-s, 0, 0); wh = basis(f, palm).multiply(basis(rd, v(-0.75 * s, -0.66, 0)).invert()); } else if (a.wrist) wh = wf0.clone().multiply(quat(...a.wrist.map((x, i) => (i ? x * s : x))));
      // La torsion se répartit entre l'avant-bras et le poignet.
      const rel = wf0.clone().invert().multiply(wh), ax = rd, dp = rel.x * ax.x + rel.y * ax.y + rel.z * ax.z, tw = new T.Quaternion(ax.x * dp, ax.y * dp, ax.z * dp, rel.w); if (tw.lengthSq() < 1e-6) tw.identity(); else tw.normalize(); if (tw.w < 0) tw.set(-tw.x, -tw.y, -tw.z, -tw.w); const half = id().slerp(tw, 0.55), wf = wf0.clone().multiply(half);
      const set = (m, q2) => { const par = JOINTS[m][0]; put(m, W[par].clone().invert().multiply(q2)); }; set('arm' + n, wu); set('fore' + n, wf); set('hand' + n, wh);
      const H = HANDS[a.hand ?? 'souple'], axis = v(0, 0, -s); FINGERS.forEach((f, i) => { const g = H[0][i] * D, sp = (H[2] ?? 0) * (1.5 - i) * D * s; const nx = v(0.75 * s, 0.66, 0); out[f.n + 'A' + n] = new T.Quaternion().setFromAxisAngle(nx, -sp).multiply(new T.Quaternion().setFromAxisAngle(axis, g * 0.86)); out[f.n + 'B' + n] = new T.Quaternion().setFromAxisAngle(axis, g * (g > 0 ? 1.06 : 0.6)); out[f.n + 'C' + n] = new T.Quaternion().setFromAxisAngle(axis, g * (g > 0 ? 0.62 : 0.2)); });
      const th = H[1] * D, tx = v(0.55 * s, 0.35, -0.75 * 1).normalize(); out['pouceA' + n] = new T.Quaternion().setFromAxisAngle(tx, -th * 0.7 * s); out['pouceB' + n] = new T.Quaternion().setFromAxisAngle(v(0.7 * s, 0.6, 0.1).normalize(), th * 0.9 * s);
      // Jambe : cheville visée dans le repère du sol, genou vers l'avant.
      const g = p[n + 'F'] ?? {}, pt = g.at ?? [0.075, 0, 0], yaw = g.yaw ?? 8, pitch = (g.pitch ?? 0), hp = v().subVectors(R['leg' + n], R.hips).applyQuaternion(W.hips).add(P.hips), fq = quat(0, s * yaw, 0).multiply(quat(pitch, 0, (g.roll ?? 0) * s)), ankle = v(pt[0] * s * S, pt[1] * S + (g.free ? 0 : heel.ankle), pt[2] * S);
      if (g.in === 'h') ankle.copy(v(pt[0] * s * S, pt[1] * S, pt[2] * S).applyQuaternion(W.hips).add(P.hips)); else if (pitch && !g.free) { const ball = v(0, -heel.ankle, 0.1 * S), r = ball.clone().applyQuaternion(quat(0, s * yaw, 0)), r2 = ball.applyQuaternion(fq); ankle.add(r).sub(r2); }
      const kp = v(...(g.knee ?? [0.14, 0, 1]).map((x, i) => (i ? x : x * s))).normalize(), lk = this.limb(hp, ankle, kp, this.len.th, this.len.sh), ld = v(0, -1, 0), lb = basis(ld, v(0, 0, -1)).invert();
      set('leg' + n, basis(lk.u, lk.bend).multiply(lb)); set('shin' + n, basis(lk.f, lk.bend).multiply(lb)); set('foot' + n, fq.multiply(quat(heel.pitch, 0, 0))); out['toe' + n] = quat(-heel.pitch - Math.max(0, pitch) * (g.free ? 0 : 0.8), 0, 0);
      for (const [h, k] of HALF) out[h + n] = id().slerp(out[k + n], 0.5);
    }
    return out;
  }
  limb(a, t, pole, l1, l2) {
    const d = v().subVectors(t, a); let L = d.length(); const max = (l1 + l2) * 0.9985; if (L > max) L = max; if (L < Math.abs(l1 - l2) + 0.03) L = Math.abs(l1 - l2) + 0.03; d.normalize();
    const c = Math.min(1, Math.max(-1, (l1 * l1 + L * L - l2 * l2) / (2 * l1 * L))), s = Math.sqrt(1 - c * c), p = pole.clone().addScaledVector(d, -pole.dot(d)); if (p.lengthSq() < 1e-6) p.set(0, 0, 1); p.normalize();
    const u = d.clone().multiplyScalar(c).addScaledVector(p, s), f = d.clone().multiplyScalar(L).addScaledVector(u, -l1).normalize(); return { u, f, bend: p.multiplyScalar(-1) };
  }
  aim(pose, heel) { this.solve(pose, heel, this.goal, this.goalOff); }
  // Entre deux étapes d'un geste : jambes et buste d'abord, bras ensuite, mains en dernier. Les parts peuvent dépasser 1 : c'est l'élan.
  mix(m, heel) {
    this.solve(m.a, heel, this.goal, this.goalOff); if (m.same) return; const o = (this.other ??= {}), off = (this.otherOff ??= v()); this.solve(m.b, heel, o, off); this.goalOff.lerp(off, m.body);
    for (const n of NAMES) { const g = this.goal[n], q = o[n]; if (!g || !q) continue; g.slerp(q, /^(arm|fore|clav)/.test(n) ? m.arm : /^(hips|spine|chest|neck|head|bust|leg|shin|foot|toe)/.test(n) ? m.body : m.hand); }
  }
  // k : part rattrapée vers la pose visée. La garde passe en dernier : aucune main ne traverse le corps, même entre deux poses.
  step(k) { for (const n of NAMES) { const q = this.goal[n]; if (q) this.cur[n].slerp(q, k); this.out[n].copy(this.cur[n]); } this.off.lerp(this.goalOff, k); this.guard.apply(this.out, this.off); for (const n of NAMES) this.b[n].quaternion.copy(this.out[n]); this.b.hips.position.copy(this.rest.hips).add(this.off); const f = n => Math.min(1, 1.15 * Math.sqrt(Math.max(0, 1 - this.out[n].w ** 2))); this.flex.set(f('foreR'), f('foreL'), f('shinR'), f('shinL')); /* coudes puis genoux : les plis se creusent quand ils plient */ }
}

// Chaînes : quatre maillons par mèche porteuse, ressort amorti, longueur bornée, repoussées hors du buste.
export class Strands {
  constructor(chains, uniform) { this.chains = chains; this.u = uniform; this.state = chains.map(() => null); this.q = new T.Quaternion(); this.a = v(); this.c = v(); }
  step(dt, head, chest, scale, { wind = 0, gust = 0, time = 0, amount = 1, stick = 0 }) {
    const o = this.a.setFromMatrixPosition(head.matrixWorld), hq = head.getWorldQuaternion(new T.Quaternion()), up = chest.getWorldQuaternion(new T.Quaternion()), f = v(0, 0, 1).applyQuaternion(up), yaw = new T.Quaternion().setFromAxisAngle(v(0, 1, 0), Math.atan2(f.x, f.z)), inv = hq.clone().invert(), back = up.clone().invert(), cc = this.c.setFromMatrixPosition(chest.matrixWorld), jump = this.last && this.last.distanceTo(o) > 0.5; this.last = o.clone();
    const n = Math.max(1, Math.ceil(dt / 0.017)), h = dt / n;
    this.chains.forEach((ch, i) => {
      const w = v(), rest = ch.rest, short = rest[0][1] - rest[rest.length - 1][1] < 0.3; /* mi-longs : la matière les pose sur l'épaule (drape.js), un recul ici y ferait une marche */ let st = this.state[i];
      const goal = k => v(...rest[k]).multiplyScalar(scale).applyQuaternion(hq).add(o); if (!st || jump) st = this.state[i] = rest.map((_, k) => ({ p: goal(k), v: v() }));
      const soft = ch.soft ?? 1;
      for (let s = 0; s < n; s++) {
        st[0].p.copy(goal(0));
        for (let k = 1; k < rest.length; k++) {
          const d = v(rest[k][0] - rest[k - 1][0], rest[k][1] - rest[k - 1][1], rest[k][2] - rest[k - 1][2]).multiplyScalar(scale), L = d.length(), free = Math.min(1, (0.25 + 0.28 * k) * soft), t = d.clone().applyQuaternion(hq).lerp(d.clone().applyQuaternion(yaw), free).setLength(L).add(st[k - 1].p), e = st[k];
          w.set(Math.sin(time * 1.3 + i + k * 0.7) * 0.5 + 0.8, 0.1 * Math.sin(time * 2.1 + k), Math.cos(time * 0.9 + i * 2) * 0.5).multiplyScalar((wind + gust) * 5 * amount * (1 - 0.6 * stick)); const K = (150 - 26 * k) / (0.6 + 0.4 * soft);
          e.v.addScaledVector(v().subVectors(t, e.p), K * h).addScaledVector(w, h).multiplyScalar(Math.exp(-(6.5 + 5 * stick) * h)); if (e.v.length() > 5) e.v.setLength(5); e.p.addScaledVector(e.v, h);
          const r = v().subVectors(e.p, st[k - 1].p); if (r.lengthSq() > 1e-9) e.p.copy(st[k - 1].p).add(r.setLength(L)); if (amount < 0.05) { e.p.copy(t); e.v.set(0, 0, 0); }
          // Buste : ellipsoïde penché avec le dos, qui repousse les mèches. Une mèche qui tombe derrière ressort toujours derrière, jamais à travers le buste.
          const q = v().subVectors(e.p, cc).applyQuaternion(back).multiplyScalar(1 / scale), rear = rest[k][2] < -0.03 && Math.abs(rest[k][0]) < 0.1, a = q.x / 0.155, b = (q.y - 0.02) / 0.25, c = q.z / (rear ? 0.138 : q.z > 0 ? 0.135 : 0.118), m = a * a + b * b + c * c, side = a * a + b * b;
          if (short) continue; if (rear) { if (side < 1) { const z = -0.138 * Math.sqrt(1 - side); if (q.z > z) { q.z = z; e.p.copy(q.multiplyScalar(scale).applyQuaternion(up).add(cc)); } } } else if (m < 1 && m > 1e-4) { const g = 1 / Math.sqrt(m); q.x *= 1 + (g - 1) * 0.6; q.z *= 1 + (g - 1); e.p.copy(q.multiplyScalar(scale).applyQuaternion(up).add(cc)); }
        }
      }
      for (let k = 1; k < rest.length; k++) { const q = v().subVectors(st[k].p, o).applyQuaternion(inv).multiplyScalar(1 / scale), u = this.u.value[i * 4 + k - 1]; u.set(q.x - rest[k][0], q.y - rest[k][1], q.z - rest[k][2]); // Une mèche nouée derrière la tête ne passe jamais devant le visage ; près de l'attache, elle suit le crâne et garde son lien.
        const near = [0, 0.035, 0.24, 0.5][k] ?? 1.2, ahead = rest[0][2] < -0.02 ? Math.max(0.03, 0.055 * k) : 1.2, side = rest[0][2] < -0.02 ? 0.1 * k : 1.2; let held = false; if (u.z > ahead) { u.z = ahead; held = true; } if (Math.abs(u.x) > side) { u.x = Math.sign(u.x) * side; held = true; } if (u.length() > near) { u.setLength(near); held = true; }
        if (held) { const e = st[k]; e.p.set(rest[k][0] + u.x, rest[k][1] + u.y, rest[k][2] + u.z).multiplyScalar(scale).applyQuaternion(hq).add(o); e.v.multiplyScalar(0.6); }
      }
    });
  }
}
