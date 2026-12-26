// Natures de tir des armes alternatives. Même contrat que fire.js : (s, aim, w, shot) => { end, hit, ... }.
// POUR LE RENDU — suites : 'alt' { kind, x, y, z ou foe, to?, list?, r?, n?, weapon }. Objets posés : s.planted (mines, cristaux, mur, avion), retirés avec leur zone.
//   'fire' porte en plus : band (W101, bande de couleur), charging + inhale (W108 aspire), power (force du coup), beat (W111 sur le temps), heals (W109, uid du générateur), streak (W110).
import { norm } from '../core.js';
import { BPM } from '../cards/tools.js';
import { FIRE, carry, cone, fade, lob, ray, send, shown } from './fire.js';
import { aimPoint, along, blast, breakPlate, chain, closest, interceptAt, lay, later, mem, middle, muzzle, near, stagger, towards, turn } from './tools.js';

const src = shot => shot.source ?? 'main', main = shot => src(shot) === 'main', part = (w, k) => ({ ...w, damage: w.damage * k });
const alt = (s, kind, w, more) => s.emit('alt', { kind, weapon: w.id, ...more }), point = o => ({ x: o.x, y: o.y ?? 0.1, z: o.z });
export const ammo = (s, n, w = s.base) => { s.gun.ammo = Math.min(s.magazine, s.gun.ammo + n); s.gun.heat = Math.max(0, s.gun.heat - w.heat * n); };
const scored = (s, shot) => { if (main(shot)) s.stats.hits++; };
const onBeat = s => { const b = 60 / (s.config.bpm ?? BPM), off = s.time % b; return Math.min(off, b - off) < 0.11; };
// Objet posé, dessiné tant que vit la zone qui le porte.
export function plant(s, zone, more = {}) { const o = { uid: zone.uid, x: zone.x, y: 0.1, z: zone.z, vx: 0, vy: 0, vz: 0, kind: zone.kind, weapon: null, zone, ...more }; (s.planted ??= []).push(o); zone.body = o; return o; }

// Point d'impact différé : le sol, ou la pièce du boss que l'on visait, qui le suit.
function anchor(s, aim, far) {
  const to = aimPoint(s, aim, far), seen = shown(s, aim), m = { x: to.x, y: Math.max(0.1, to.y), z: to.z };
  if (seen?.zone === 'prop') m.prop = seen.foe; else if (seen) Object.assign(m, { foe: seen.foe, zone: seen.zone, part: seen.part, dx: to.x - seen.foe.x, dz: to.z - seen.foe.z }); else m.y = s.grand ? to.y : 0.1; return m;
}
const settle = m => { if (m.foe?.hp > 0) { m.x = m.foe.x + m.dx; m.z = m.foe.z + m.dz; } return m; };
// Frappe à un point : la pièce tenue reçoit le coup entier, le souffle prend les autres. skip : corps déjà servi par un autre impact de la même salve.
function strikeAt(s, m, w, shot, { k = 1, r = w.radius, kind = w.visual.shape, knock = 1, skip = null } = {}) {
  settle(m); const damage = w.damage * (shot.power ?? 1) * k, held = m.foe?.hp > 0 && !m.foe.untouchable ? m.foe : null, foes = [];
  if (held) { foes.push(held); s.damage(held, m.zone, 1, { x: m.x, y: m.y, z: m.z }, { x: 0, y: -1, z: 0 }, 12, { damage, source: src(shot), element: w.element, part: m.part, weapon: w }); }
  if (m.prop && s.props.includes(m.prop) && Math.hypot(m.prop.x - m.x, m.prop.z - m.z) >= r + m.prop.r) s.hitProp(m.prop, damage);
  const b = blast(s, { x: m.x, y: m.y, z: m.z, r, damage, element: w.element, source: src(shot), kind, knock, falloff: w.falloffArea ?? 0.5, weapon: w, direct: held ?? skip });
  foes.push(...b.foes.filter(f => f !== held && f !== skip)); return { foes, kills: foes.filter(f => f.hp <= 0) };
}
// Une salve : plusieurs frappes, un seul décompte. done(kills, foes).
const salvo = (n, done) => { const all = { left: n, kills: 0, foes: 0 }; return r => { all.kills += r.kills.length; all.foes += r.foes.length; if (--all.left <= 0) done(all); }; };

export const ALT_FIRE = {
  // W101 : une balle ordinaire ; la dixième repart vers la tête la plus proche.
  showtime(s, aim, w, shot) {
    const m = mem(s, shot), struck = s.trace(aim.o, aim.d)?.foe, r = FIRE.bullet(s, aim, w, shot); m.band = (m.band ?? 0) + 1; r.band = Math.floor(m.band / 10) % 5;
    if (m.band % w.every || !r.hit) return r; const f = closest(near(s, r.end.x, r.end.z, w.bounceR, struck), r.end.x, r.end.z); if (!f) return r;
    const to = { x: f.x, y: (f.y ?? 0) + (f.crawl ? 0.35 : f.h - f.head), z: f.z }; alt(s, 'bounce', w, { ...point(r.end), to }); r.bounced = to;
    s.damage(f, 'head', 1, to, towards(r.end, to), 8, { damage: w.damage * (shot.power ?? 1) * 1.5, source: main(shot) ? 'ricochet' : 'secondary', weapon: w }); if (w.spot && f.hp > 0) { f.traced = 5; s.slow(f, 0.4, 2); } return r;
  },
  // W102 : le carreau cloue, puis rentre à travers la cible et tout ce qui est sur sa route.
  recall(s, aim, w, shot) {
    const home = (s, p) => { if (p.called) return; p.called = true; const f = p.stuckTo, from = { x: p.x, y: Math.max(0.2, p.y), z: p.z }, off = f && { x: p.x - f.x, z: p.z - f.z };
      later(s, w.delay, () => {
        if (f?.hp > 0) { from.x = f.x + off.x; from.z = f.z + off.z; } const to = muzzle(s, shot), d = towards(from, to), L = Math.hypot(to.x - from.x, to.y - from.y, to.z - from.z), damage = w.damage * (shot.power ?? 1) * w.back; let kills = 0;
        const hit = (q, zone, at, part) => { s.damage(q, zone, 1, at, d, 12, { damage, source: src(shot), element: w.element, part, weapon: w }); if (q.hp <= 0) kills++; };
        if (p.prop && s.props.includes(p.prop)) s.hitProp(p.prop, damage); if (f?.hp > 0 && !f.untouchable) hit(f, p.zone, { ...from }, p.part);
        for (const q of [...s.foes]) { if (q === f || q.hp <= 0 || q.untouchable) continue; const m = middle(q), t = (m.x - from.x) * d.x + (m.y - from.y) * d.y + (m.z - from.z) * d.z; if (t < 0 || t > L) continue; const c = along(from, d, t);
          if (Math.hypot(c.x - m.x, c.z - m.z) < q.r + 0.35 && Math.abs(c.y - m.y) < q.h * 0.55) hit(q, 'torso', c); }
        alt(s, 'recall', w, { ...from, to: point(to) }); if (kills && w.refund && main(shot)) ammo(s, 1, w);
      }); };
    return send(s, aim, w, shot, { blast: 0, pierce: 1, onEnd: home, step: (s, p) => { if (p.pierce === 0) { p.prop = p.struck.at(-1); p.pierce = 1; p.vx = p.vy = p.vz = 0; p.life = p.t; } },
      onHit: (s, p, f, h) => { p.stuckTo = f; p.zone = h.zone; p.part = h.part; s.damage(f, h.zone, 1, point(p), norm({ x: p.vx, y: p.vy, z: p.vz }), p.t * 20, { damage: p.damage, source: p.source, element: p.element, part: h.part, weapon: w });
        scored(s, shot); stagger(s, f, w.pin, 0.8); alt(s, 'pin', w, point(p)); home(s, p); p.dead = true; s.emit('impact', { projectile: p }); return true; } });
  },
  // W103 : un drone par tir ; il suit le réticule, pique, prend du recul et repique.
  swarm(s, aim, w, shot) {
    const r = send(s, aim, w, shot, { blast: 0, count: 0, rest: 0, onEnd: () => {}, step(s, p, dt) {
      if (p.rest > 0 && (p.rest -= dt) <= 0) { p.struck = []; alt(s, 'relaunch', w, { ...point(p), to: p.goal?.hp > 0 ? middle(p.goal) : undefined }); }
      // Face à un boss, l'essaim ne pique que ce qu'on lui a montré : ni otage, ni passant. Gâchette relâchée, il attend.
      if ((p.sworn || p.source === 'main') && s.phase === 'boss' && !(p.rest > 0)) { const free = p.source === 'main', calm = free && !s.gun.pulled; if (free && s.aimPoint?.foe && s.aimPoint.foe !== p.goal) { p.goal = s.aimPoint.foe; p.mark = null; } p.struck = s.foes.filter(f => calm || f !== p.goal); }
      const free = p.source === 'main' ? s.aimPoint : null, to = p.mark && p.goal?.hp > 0 && !p.mark.off ? s.local(p.goal, p.mark.x, p.mark.y, p.mark.z) : p.goal?.hp > 0 && !p.goal.untouchable ? middle(p.goal) : free; if (!(p.goal?.hp > 0)) { p.goal = closest(near(s, free?.x ?? p.x, free?.z ?? p.z, 4), p.x, p.z); p.mark = null; }
      if (to && !(p.rest > 0.12)) head(p, to, Math.min(1, w.homing * dt)); if (p.y < 0.35) p.vy = Math.abs(p.vy) + 1;
    }, onHit(s, p, f, h) {
      s.damage(f, h.zone, 1, point(p), norm({ x: p.vx, y: p.vy, z: p.vz }), 12, { damage: p.damage, source: p.source, element: p.element, part: h.part, weapon: w }); if (!p.count) scored(s, shot); p.goal = f; if (f.boss || f.annexe) p.mark = h.part ?? null;
      if (++p.count >= w.stings) { p.dead = true; s.emit('impact', { projectile: p }); if (main(shot) && w.dock) s.gun.heat = Math.max(0, s.gun.heat - w.dock); return true; }
      const v = Math.hypot(p.vx, p.vy, p.vz), a = s.combatRandom() * 1.4 - 0.7, d = turn({ x: -p.vx / v, y: 0, z: -p.vz / v }, a); p.vx = d.x * v; p.vy = v * 0.35; p.vz = d.z * v; p.rest = 0.3; return true;
    } });
    const seen = s.phase === 'boss' ? shown(s, aim) : null; r.projectile.goal = shot.source === 'secondary' ? shot.target : seen && seen.zone !== 'prop' ? seen.foe : null; if (r.projectile.goal && seen) { r.projectile.sworn = true; r.projectile.mark = seen.part ?? null; } return r;
  },
  // W104 : chaque tir pose un repère ; au troisième, ou gâchette relâchée, la batterie répond d'un bloc.
  battery(s, aim, w, shot) {
    const m = mem(s, shot), a = anchor(s, aim, 45), list = m.battery ??= []; a.shot = shot; a.zone0 = lay(s, { kind: 'royalMark', x: a.x, z: a.z, r: w.radius, life: 2.6, slow: w.decree ?? 0 }, 9); list.push(a); m.batteryAt = s.time;
    if (list.length >= w.marks) volley(s, w, m); return { end: point(a), hit: false, launched: true, marks: list.length };
  },
  // W105 : le rivet reste planté ; assez de rivets, et tout saute.
  rivet(s, aim, w, shot) {
    const h = s.trace(aim.o, aim.d), prop = h?.zone === 'prop', r = FIRE.bullet(s, aim, prop ? w : part(w, w.share), shot), f = !prop && r.hit && h?.foe?.hp > 0 ? h.foe : null; if (!f) return r;
    f.rivets = (f.rivets ?? 0) + 1; if (w.bolted) s.slow(f, Math.min(0.6, 0.15 * f.rivets), 1.5); if (f.rivets < w.stack) { alt(s, 'rivetStack', w, { ...point(r.end), n: f.rivets }); return r; }
    f.rivets = 0; const shed = w.scrap && f.plate > 0; if (shed) { f.plate -= w.scrap; if (f.plate <= 0) { f.plate = 0.01; breakPlate(s, f, r.end); } }
    const m = { ...point(r.end), foe: f, zone: h.zone === 'head' ? 'torso' : h.zone, part: h.part, dx: r.end.x - f.x, dz: r.end.z - f.z }; strikeAt(s, m, w, shot, { k: w.burst, r: w.burstR, kind: 'rivet' }); alt(s, 'rivetBurst', w, { ...point(r.end), r: w.burstR }); r.burst = true; return r;
  },
  // W107 : jet en cloche. Les gouttes nourrissent une flaque qui ronge les plaques.
  spray(s, aim, w, shot) { return lob(s, aim, w, shot, { over: (s, p) => puddle(s, p, w) }); },
  // W108 : trois temps d'aspiration, un temps de souffle.
  backdraft(s, aim, w, shot) {
    const m = mem(s, shot), from = muzzle(s, shot); if (s.time - (m.draftAt ?? -9) > 1) m.draft = m.fuel = 0; m.draftAt = s.time; m.draft = (m.draft ?? 0) + 1; m.fuel ??= 0;
    if (m.draft < w.cycle) {
      const d = towards(from, { ...aimPoint(s, aim, w.range), y: from.y }), list = []; for (const f of near(s, from.x + d.x * w.range * 0.55, from.z + d.z * w.range * 0.55, w.range * 0.6)) {
        if (w.vacuum && !f.boss && !f.heavy) s.push(f, -d.x * 0.35, -d.z * 0.35); if (!f.burn) continue; const n = f.boss ? 3 : 1; m.fuel = Math.min(w.fuelMax, m.fuel + n); f.burn = null; list.push(middle(f)); if (main(shot) && w.chill) s.gun.heat = Math.max(0, s.gun.heat - w.chill); }
      for (const z of s.zones) if (z.element === 'Feu' && !z.hostile && Math.hypot(z.x - from.x, z.z - from.z) < w.range) { m.fuel = Math.min(w.fuelMax, m.fuel + 0.5); list.push({ x: z.x, y: 0.2, z: z.z }); }
      if (w.vacuum) for (let i = 1; i < 5; i++) interceptAt(s, from.x + d.x * i * 3, from.y, from.z + d.z * i * 3, 2.2); if (list.length) alt(s, 'inhale', w, { ...from, list });
      return { end: along(from, d, w.range), hit: false, charging: m.draft / w.cycle, inhale: true, fuel: m.fuel };
    }
    const k = w.cycle * (1 + m.fuel * w.fuelEach), power = 1 + m.fuel / w.fuelMax, r = cone(s, aim, w, shot, { k }); m.draft = m.fuel = 0; for (const f of near(s, from.x, from.z, w.range * 0.6)) if (r.hit && !f.heavy) s.push(f, r.dir.x * 0.4, r.dir.z * 0.4); return { ...r, power };
  },
  // W109 : le rayon s'accroche à ce qu'il touche ; sur un générateur, il soigne.
  lifeline(s, aim, w, shot) {
    const m = mem(s, shot), from = muzzle(s, shot), h = s.trace(aim.o, aim.d), a = aimPoint(s, aim, 60); if (!h || h.zone === 'prop' && h.foe.wall) { const g = closest(s.gens.filter(g => g.hp > 0), a.x, a.z);
      if (g && Math.hypot(g.x - a.x, g.z - a.z) < 1.6) { m.cling = null; const was = g.hp; s.healGen(g, w.heal * s.interval); if (g.hp > was && s.time - (m.graft ?? -9) > 0.5) { m.graft = s.time; alt(s, 'graft', w, { ...point(g), y: 1 }); } return { end: { x: g.x, y: 1, z: g.z }, hit: true, heals: g.uid, width: 0.1 }; } }
    if (h && h.zone === 'prop') return { ...FIRE.beam(s, aim, w, shot) };
    let f = h?.foe ?? null; if (!f && m.cling?.hp > 0 && !m.cling.untouchable && s.foes.includes(m.cling)) { const q = middle(m.cling), l = Math.hypot(q.x - aim.o.x, q.y - aim.o.y, q.z - aim.o.z); if (l < w.reach && ((q.x - aim.o.x) * aim.d.x + (q.y - aim.o.y) * aim.d.y + (q.z - aim.o.z) * aim.d.z) / l > Math.cos(w.cling)) f = m.cling; }
    if (f !== m.cling || s.time - (m.clungAt ?? -9) > 0.4) m.clung = 0; m.cling = f; m.clungAt = s.time; m.clung += s.interval; if (!f) return FIRE.beam(s, aim, w, shot);
    const end = h ? along(aim.o, aim.d, h.t) : middle(f); s.damage(f, h?.zone ?? 'torso', 1, end, aim.d, Math.hypot(end.x - from.x, end.z - from.z), { damage: w.damage * (shot.power ?? 1), source: src(shot), element: w.element, part: h?.part, weapon: w });
    if (w.tourniquet) s.slow(f, 0.45, 0.6); if (w.jolt && m.clung >= 2) { m.clung = 0; chain(s, from, f, { damage: w.damage / w.interval * w.jolt, jumps: 1, range: 6, source: src(shot), weapon: w, kind: 'défibrillateur', at: h }); stagger(s, f, 0.6, 1); }
    return { end, hit: true, width: 0.1, cling: true };
  },
  // W110 : chaque coup porté sans casser le rythme grossit l'arc.
  fist(s, aim, w, shot) {
    const m = mem(s, shot); if (s.time - (m.punchAt ?? -9) > s.interval * w.rest) m.streak = 0; m.punchAt = s.time; const n = Math.min(w.streakMax, m.streak ?? 0), big = w.knockout && ((m.streak ?? 0) + 1) % 10 === 0, power = (w.floor + n * w.grow) * (big ? w.knockout : 1);
    const r = FIRE.arc(s, aim, { ...w, jumps: Math.min(4, Math.floor(n / 3)) }, { ...shot, power: (shot.power ?? 1) * power }); if (!r.hit) { m.streak = 0; return { ...r, power }; }
    m.streak = (m.streak ?? 0) + 1; if (n && n % 3 === 0 || big) alt(s, 'beat', w, { ...point(r.end), n: big ? 6 : Math.ceil(n / 2) }); return { ...r, power: big ? 3 : 0.8 + n * 0.14, streak: m.streak };
  },
  // W111 : trois ondes en éventail ; plus fortes sur le temps.
  fan(s, aim, w, shot) {
    const strong = onBeat(s), k = strong ? 1 + w.onBeat : 1, out = [0, -1, 1].map(i => cone(s, aim, w, shot, { aside: i * w.spreadFan, k, props: !i || s.phase !== 'boss' })), r = out[0], from = muzzle(s, shot); for (const o of out) s.emit('wave', { from, dir: o.dir, reach: o.reach, angle: o.angle, element: w.element, beat: strong });
    if (strong) { alt(s, 'onBeat', w, from); if (w.crowd) for (const f of near(s, from.x, from.z, w.range)) { const l = Math.hypot(f.x - from.x, f.z - from.z) || 1; if (((f.x - from.x) * r.dir.x + (f.z - from.z) * r.dir.z) / l < 0.8) continue; s.push(f, r.dir.x * 0.6, r.dir.z * 0.6); s.slow(f, 0.4, 1); } }
    return { ...r, ends: out.map(o => o.end), hit: out.some(o => o.hit), targets: out.reduce((n, o) => n + o.targets, 0), beat: strong, strong };
  },
  // W112 : la première balle sème des épines, la suivante sur une marque les fait toutes fleurir.
  thorn(s, aim, w, shot) {
    const h = s.trace(aim.o, aim.d), prop = h?.zone === 'prop', f = !prop ? h?.foe : null, marked = f?.thorn && s.foes.includes(f), r = FIRE.bullet(s, aim, prop ? w : part(w, w.share), shot); if (!f || !r.hit) return r;
    const sow = q => { q.thorn = { zone: q === f ? h.zone : 'torso', part: q === f ? h.part : null }; if (w.briar) s.slow(q, 0.35, 3); alt(s, 'thorn', w, q === f ? point(r.end) : middle(q)); };
    if (!marked) { if (f.hp > 0) sow(f); const q = closest(near(s, r.end.x, r.end.z, 3.5, f).filter(q => !q.thorn), r.end.x, r.end.z); if (q) sow(q); return r; }
    const all = s.foes.filter(q => q.thorn && !q.untouchable).slice(0, 14); let kills = 0; alt(s, 'bloom', w, { ...point(r.end), list: all.filter(q => q !== f).slice(0, 8).map(middle) });
    all.forEach(q => { const t = q.thorn; q.thorn = null; if (q.hp <= 0) return; const p = middle(q); kills += strikeAt(s, { ...p, foe: q, zone: t.zone === 'head' ? 'torso' : t.zone, part: t.part, dx: 0, dz: 0 }, w, shot, { k: w.bloom, r: w.bloomR, kind: 'éclosion', knock: 0.4 }).kills.length; });
    if (kills && w.nectar && main(shot)) ammo(s, 1, w); return { ...r, bloom: all.length };
  },
  // W113 : une ligne en travers du chemin ; la première touchée appelle les autres, dans l'ordre.
  mines(s, aim, w, shot) {
    const a = anchor(s, aim, 45), from = muzzle(s, shot), d = towards(from, { ...a, y: from.y }), side = { x: -d.z, z: d.x }, T = Math.min(0.6, 0.2 + Math.hypot(a.x - from.x, a.z - from.z) / 60), line = { list: [], lit: false };
    const mid = (w.count - 1) / 2, tally = salvo(w.count, all => { if (all.foes) scored(s, shot); });
    later(s, T, () => { settle(a);
      for (let i = 0; i < w.count; i++) {
        const k = (i - mid) * w.gap, m = { ...a, x: a.x + side.x * k, z: a.z + side.z * k, dx: (a.dx ?? 0) + side.x * k, dz: (a.dz ?? 0) + side.z * k }, inner = Math.abs(i - mid) < 1; if (!inner) { m.foe = null; m.prop = null; }
        const zone = lay(s, { kind: 'railMine', x: m.x, z: m.z, r: 0.9, life: w.life, order: i, line, step: (s, o) => { if (line.lit || o.t < 0.12) return; if (a.foe?.hp > 0 || a.prop || near(s, o.x, o.z, 0.8).length) light(i); } }, 24); line.list.push({ m, zone, inner }); plant(s, zone, { y: s.grand ? m.y : 0.08 });
        zone.onEnd = () => { if (line.lit || line.gone) return; line.gone = true; if (w.recallLine && main(shot)) ammo(s, 1, w); }; } });
    const light = first => { line.lit = true; const seq = first > mid ? [...line.list].reverse() : line.list, held = a.foe?.hp > 0 ? a.foe : null; seq.forEach(({ m, zone, inner }, i) => { later(s, i * 0.09, () => { zone.life = zone.t; const next = seq[i + 1]?.zone; alt(s, 'fuse', w, { x: zone.x, y: 0.15, z: zone.z, to: next && { x: next.x, y: 0.15, z: next.z } });
      tally(strikeAt(s, m, w, shot, { k: w.share, kind: 'mine', skip: inner ? null : held })); }); }); };
    return { end: point(a), hit: false, launched: true };
  },
  // W114 : la lance traverse, fait demi-tour et rentre par le même chemin.
  spear(s, aim, w, shot) {
    const from = muzzle(s, shot), reach = s.grand ? 90 : w.range, hurt = (s, p, f, h, k = 1) => s.damage(f, h.zone, 1, point(p), norm({ x: p.vx, y: p.vy, z: p.vz }), 12, { damage: p.damage * k, source: p.source, element: p.element, part: h.part, weapon: w });
    const back = (s, p) => { if (p.back) return; p.back = true; p.g = 0; p.struck = []; p.vx = -p.vx; p.vy = -p.vy; p.vz = -p.vz; if (!s.grand) p.y = Math.max(p.y, 0.3); p.gone = p.t; alt(s, 'lanceTurn', w, point(p)); };
    return send(s, aim, w, shot, { blast: 0, pierce: 1, bounce: 9, life: 6, onEnd: () => {}, onHit(s, p, f, h) {
      const was = (p.zones ??= new Map()).get(f); if (was) h = was; else p.zones.set(f, h); // le retour frappe là où l'aller a frappé
      if (!p.hits) { p.hits = 1; scored(s, shot); } hurt(s, p, f, h, p.back ? w.back : 1); if ((f.boss || f.annexe) && !p.back) { back(s, p); p.struck = [f]; later(s, 0.14, () => { if (f.hp > 0 && !f.untouchable) hurt(s, p, f, h, w.back); }); } return true;
    }, step(s, p, dt) {
      if (p.pierce === 0) { p.pierce = 99; const o = p.struck.at(-1); if (!p.back) { back(s, p); p.struck = [o]; if (o && !o.wall) later(s, 0.14, () => { if (s.props.includes(o)) s.hitProp(o, p.damage * w.back); }); } }
      const home = p.source === 'main' ? muzzle(s, shot) : from; if (w.rime && (p.trail = (p.trail ?? 0) - dt) <= 0) { p.trail = 0.1; lay(s, { kind: 'frost', x: p.x, z: p.z, r: 1.2, life: 2.5, slow: 0.45, element: 'Glace', dps: 6 }, 14); }
      if (!p.back) { if (Math.hypot(p.x - from.x, p.z - from.z) > reach || p.y < 0.25 && !s.grand || p.vy < 0 && s.grand && p.y < s.map.floor(p.x, p.z) + 0.06) back(s, p); return; }
      const l = Math.hypot(home.x - p.x, home.y - p.y, home.z - p.z); if (l < 1.4) { p.dead = true; if (w.caught && main(shot)) s.gun.heat = Math.max(0, s.gun.heat - w.caught); return; } const d = towards(p, home); p.vx = d.x * w.speed; p.vy = d.y * w.speed; p.vz = d.z * w.speed;
    } });
  },
  // W115 : le nuage file, puis s'attarde sur le point visé et mord plusieurs fois.
  cloud(s, aim, w, shot) {
    const from = muzzle(s, shot), a = anchor(s, aim, 45), far = Math.hypot(a.x - from.x, a.z - from.z), most = s.phase === 'boss' || s.grand ? 90 : carry(s, w.range), L = Math.min(far, most), soft = fade(s, w.range + w.cloudR, L), d = towards(from, { ...a, y: from.y }), bit = new Map(), damage = w.damage * (shot.power ?? 1) * w.share * soft; let next = 0.12, prop = false;
    const y = s.grand ? a.y : 0.9; lay(s, { kind: 'sandstorm', x: from.x + d.x * 2, z: from.z + d.z * 2, r: w.cloudR, life: w.life, slow: w.mire, step(s, o) {
      const k = 1 - Math.exp(-6 * o.t); o.x = from.x + d.x * L * k; o.z = from.z + d.z * L * k; if (w.mirage) interceptAt(s, o.x, 1.2, o.z, o.r + 0.8); if (o.t < next) return; next += 0.17; if (k > 0.8) s.grand?.burst(o.x, o.z, o.r, damage, 0.5, src(shot));
      if (!prop && k > 0.7) { prop = true; for (const q of [...s.props]) if (Math.hypot(q.x - o.x, q.z - o.z) < o.r + q.r) s.hitProp(q, w.damage * (shot.power ?? 1)); if (a.prop && s.props.includes(a.prop) && Math.hypot(a.prop.x - o.x, a.prop.z - o.z) >= o.r + a.prop.r) s.hitProp(a.prop, w.damage * (shot.power ?? 1)); }
      for (const f of near(s, o.x, o.z, o.r)) { const n = bit.get(f) ?? 0; if (n >= w.bites || (f.y ?? 0) > 3.2 && !s.grand) continue; if (!n && !bit.size) scored(s, shot); bit.set(f, n + 1); const held = f === a.foe; s.damage(f, held ? a.zone : 'torso', 1, held ? { ...middle(f), y: a.y } : middle(f), d, far, { damage, source: src(shot), element: w.element, part: held ? a.part : null, area: true, weapon: w });
        if (soft === 1) s.push(f, d.x * w.shove, d.z * w.shove); if (n === 0) alt(s, 'buffet', w, middle(f)); if (w.blinds && !f.boss && !(f.dazzled > 0)) { f.dazzled = 3; f.blind = 1.2; } }
    } }, 12); return { end: { x: from.x + d.x * L, y, z: from.z + d.z * L }, hit: false, launched: true };
  },
  // W116 : une seringue par tir ; la fiche compte les doses par espèce.
  dart(s, aim, w, shot) { return send(s, aim, w, shot, { blast: 0, life: 2 }); },
  // W117 : la ligne suit le regard ; l'avion passe et la mitraille.
  airstrike(s, aim, w, shot) {
    const a = anchor(s, aim, 45), from = muzzle(s, shot), d = towards(from, { ...a, y: from.y }), mid = (w.bombs - 1) / 2, spot = i => ({ x: a.x + d.x * (i - mid) * w.gap, y: a.y, z: a.z + d.z * (i - mid) * w.gap }), run = (wait, k, flip) => {
      const tally = salvo(w.bombs, all => { if (all.foes && !flip) scored(s, shot); if (w.drop && all.kills >= 4 && main(shot)) { s.earn(30); s.emit('mint', { x: a.x, z: a.z, credits: 30 }); } });
      later(s, wait - 0.15, () => { settle(a); const p = spot(flip ? w.bombs - 1 : 0), q = spot(flip ? 0 : w.bombs - 1), v = 46, dir = flip ? -1 : 1, z = lay(s, { kind: 'scoutPlane', x: p.x - d.x * 14 * dir, z: p.z - d.z * 14 * dir, r: 0, life: 1.1, step: (s, o, dt) => { o.x += d.x * v * dir * dt; o.z += d.z * v * dir * dt; o.body.x = o.x; o.body.z = o.z; } }, 4); plant(s, z, { y: a.y + 7, vx: d.x * v * dir, vz: d.z * v * dir }); alt(s, 'strafe', w, { ...p, to: q }); });
      for (let j = 0; j < w.bombs; j++) { const i = flip ? w.bombs - 1 - j : j; later(s, wait + j * w.pace, () => { settle(a); const center = i === mid, held = a.foe?.hp > 0 ? a.foe : null, m = center ? a : spot(i); tally(strikeAt(s, m, w, shot, { k: k * w.share * (center && (held || a.prop) ? 2.3 : 1), kind: 'rafale', knock: w.low ? 3 : 1, skip: center ? null : held })); }); } };
    alt(s, 'strafeMark', w, { ...spot(0), to: spot(w.bombs - 1), seconds: w.delay + 0.4 }); run(w.delay, 1, false); if (w.second) run(w.delay + 0.9, w.second, true); return { end: point(a), hit: false, launched: true };
  },
  // W118 : l'éventail part large, puis chaque lame pivote vers le point visé.
  blades(s, aim, w, shot) {
    const a = anchor(s, aim, 40), to = aimPoint(s, aim, 40), foe = shot.target ?? to.foe ?? null, mine = w.mirror ? near(s, to.x, to.z, 8).sort((p, q) => Math.hypot(p.x - to.x, p.z - to.z) - Math.hypot(q.x - to.x, q.z - to.z)) : null, volley = { left: w.pellets, hits: 0 }, share = 1 / Math.min(5, w.pellets); let r;
    const done = (s, p) => { if (p.counted) return; p.counted = true; if (p.count) volley.hits++; else if (w.silk && main(shot)) { const m = mem(s, shot); m.silk = (m.silk ?? 0) + 1; if (m.silk >= 5) { m.silk = 0; ammo(s, 1, w); } } if (--volley.left <= 0 && volley.hits) scored(s, shot); };
    for (let i = 0; i < w.pellets; i++) {
      const goal = mine?.length && s.phase !== 'boss' ? mine[i % mine.length] : foe, mark = goal && goal === a.foe ? a : null;
      r = send(s, { o: aim.o, d: aim.d }, w, { ...shot, power: (shot.power ?? 1) * share }, { to: { ...to }, blast: 0, through: 0, onEnd: done, step(s, p, dt) {
        if (p.t < w.pivot) return; if (!p.turned) { p.turned = true; if (i === 0) alt(s, 'pivot', w, { ...point(p), to: point(to) }); } const q = mark && goal.hp > 0 ? { x: goal.x + a.dx, y: a.y, z: goal.z + a.dz } : goal?.hp > 0 && !goal.untouchable ? { ...middle(goal), y: to.foe === goal ? to.y : middle(goal).y } : to;
        if (Math.hypot(q.x - p.x, q.z - p.z) > 0.6) head(p, q, Math.min(1, w.homing * dt)); }, onHit(s, p, f, h) { p.count = 1; s.damage(f, h.zone, 1, point(p), norm({ x: p.vx, y: p.vy, z: p.vz }), 12, { damage: p.damage, source: p.source, element: p.element, part: h.part, weapon: w }); done(s, p); p.dead = true; s.emit('impact', { projectile: p }); return true; } });
      const p = r.projectile, d = turn({ x: p.vx, y: p.vy, z: p.vz }, (i - (w.pellets - 1) / 2) * w.open); p.vx = d.x; p.vy = d.y; p.vz = d.z;
    } return r;
  },
  // W119 : un mur large qui avance droit devant et traverse tout, une fois chacun.
  soundwall(s, aim, w, shot) {
    const from = muzzle(s, shot), a = anchor(s, aim, 45), far = s.phase === 'boss' ? 36 : s.grand ? 90 : w.range, speed = w.speed * (s.phase === 'boss' ? 2.2 : 1), pass = (o0, d, k, reach, again) => {
      const seen = new Set(), z = lay(s, { kind: 'soundWall', x: o0.x, z: o0.z, r: w.wide, life: reach / speed, yaw: Math.atan2(d.x, d.z), step(s, o, dt) {
        o.x += d.x * speed * dt; o.z += d.z * speed * dt; o.body.x = o.x; o.body.z = o.z; const inside = (q, r) => { const dx = q.x - o.x, dz = q.z - o.z; return Math.abs(dx * d.x + dz * d.z) < 0.7 + r && Math.abs(dx * d.z - dz * d.x) < w.wide + r; };
        if (w.gate) for (const q of s.shotsInFlight) if (!q.dead && inside(q, 0.4)) interceptAt(s, q.x, q.y, q.z, 0.3); if (s.grand && (o.burst = (o.burst ?? 0) - dt) <= 0) { o.burst = 0.3; s.grand.burst(o.x, o.z, w.wide, w.damage * k * 0.6, 0.5, src(shot)); }
        for (const q of [...s.props]) if (!seen.has(q) && inside(q, q.r)) { seen.add(q); s.hitProp(q, w.damage * (shot.power ?? 1) * k); }
        for (const f of [...s.foes]) { if (seen.has(f) || f.hp <= 0 || f.untouchable || (f.y ?? 0) > 6 && !s.grand || !inside(f, f.r)) continue; if (!seen.size && !again) scored(s, shot); seen.add(f); const held = f === a.foe; s.damage(f, held ? a.zone : 'torso', 1, held ? { ...middle(f), y: a.y } : middle(f), d, 12, {
          damage: w.damage * (shot.power ?? 1) * k, source: src(shot), element: w.element, part: held ? a.part : null, area: true, weapon: w }); s.push(f, d.x * w.shove, d.z * w.shove); alt(s, 'slam', w, { ...middle(f), r: 1.4 }); }
      } }, 6); plant(s, z, { y: s.grand ? a.y + 1 : 1.3, vx: d.x * speed, vz: d.z * speed }); z.onEnd = (s, o) => { if (w.returns && !again) pass(o, { x: -d.x, y: 0, z: -d.z }, w.returns, reach, true); }; };
    const d = towards(from, { ...a, y: from.y }); pass({ x: from.x + d.x, z: from.z + d.z }, d, 1, far, false); s.emit('wave', { from, dir: d, reach: 6, angle: 0.5, element: w.element }); return { end: along(from, d, Math.min(far, 12)), hit: false, launched: true, dir: d };
  },
  // W120 : le rayon sème des cristaux ; chacun en renvoie un éclat vers l'infecté le plus proche.
  prism(s, aim, w, shot) {
    const m = mem(s, shot), h = s.trace(aim.o, aim.d), prop = h?.zone === 'prop', r = ray(s, aim, part(w, prop ? 1 : w.share), shot), own = m.crystals = (m.crystals ?? []).filter(o => o.t < o.life && s.zones.includes(o)); r.ends = [r.end]; r.arcs = [];
    if (r.hit && s.time - (m.planted ?? -9) > w.plantEvery) { m.planted = s.time; const f = h?.foe?.boss || h?.foe?.annexe ? h.foe : null, side = own.length % 2 ? 1 : -1, x = r.end.x + side * (f ? f.r + 1 : 1.1), z = r.end.z + 1; if (own.length >= w.crystals) own.shift().life = 0;
      const o = lay(s, { kind: 'prismCrystal', x, z, r: 0.4, life: w.crystalLife }, 12); own.push(o); plant(s, o, { y: s.grand ? r.end.y : 0.1 }); alt(s, 'plant', w, { x, y: 0.1, z }); }
    for (const o of own) { const main0 = !prop && h?.foe?.hp > 0 && Math.hypot(h.foe.x - o.x, h.foe.z - o.z) < w.shardR + h.foe.r ? h.foe : null, f = closest(near(s, o.x, o.z, w.shardR, main0), o.x, o.z) ?? main0; if (!f || s.phase === 'boss' && !main0) continue; const q = s.phase === 'boss' ? main0 : f, held = q === h?.foe, to = held ? r.end : middle(q), at = { x: o.x, y: 0.5, z: o.z };
      s.damage(q, held ? h.zone : 'torso', 1, to, towards(at, to), 8, { damage: w.damage * (shot.power ?? 1) * w.shard, source: src(shot), weapon: w, part: held ? h.part : null }); if (w.refract) s.slow(q, 0.4, 0.8); r.ends.push(to); r.arcs.push({ a: at, b: to }); if (s.time - (o.shown ?? -9) > 0.2) { o.shown = s.time; alt(s, 'split', w, { x: o.x, y: 0.1, z: o.z, list: [point(to)] }); } }
    return r;
  }
};

function head(p, to, k) { const v = Math.hypot(p.vx, p.vy, p.vz) || 1, n = towards(p, to), m = norm({ x: p.vx / v + n.x * k, y: p.vy / v + n.y * k, z: p.vz / v + n.z * k }); p.vx = m.x * v; p.vy = m.y * v; p.vz = m.z * v; }
// La batterie répond : une salve, dans l'ordre des repères.
export function volley(s, w, m) {
  const list = m.battery ?? []; if (!list.length) return; m.battery = []; const crown = w.crown && list.length >= w.marks, shot = list[0].shot, tally = salvo(list.length + (crown ? 1 : 0), all => { if (all.foes) for (let i = 0; i < list.length; i++) scored(s, shot); if (w.budget && all.kills >= 3 && main(shot)) ammo(s, 1, w); });
  const drop = (a, k, wait) => { settle(a); s.emit('lob', { x: a.x, z: a.z, r: w.radius, seconds: wait, element: w.element }); later(s, wait, () => { tally(strikeAt(s, a, w, a.shot ?? shot, { k, kind: 'salve' })); alt(s, 'salute', w, { x: a.x, y: a.y, z: a.z, r: w.radius }); if (a.zone0) a.zone0.life = a.zone0.t; }); };
  const wait = s.phase === 'boss' ? 0.12 : 0.45, step = s.phase === 'boss' ? 0.05 : 0.1; list.forEach((a, i) => drop(a, 1, wait + i * step)); // pièces mobiles, fenêtres courtes : la batterie répond plus vite à un boss
  if (crown) { const last = list.at(-1), n = list.length; drop(last.foe || last.prop ? { ...last, zone0: null } : { x: list.reduce((t, a) => t + a.x, 0) / n, y: last.y, z: list.reduce((t, a) => t + a.z, 0) / n, shot }, w.crown, wait + n * step + step); }
}
function puddle(s, p, w) {
  const o = s.zones.find(z => z.kind === 'acidPool' && z.owner === p.source && Math.hypot(z.x - p.x, z.z - p.z) < 1.3); if (o) { o.life = Math.max(o.life, o.t + 2.6); return; }
  lay(s, { kind: 'acidPool', owner: p.source, x: p.x, z: p.z, r: w.poolR, life: 2.6, dps: w.poolDps, slow: w.mire ?? 0, element: 'Corrosion', step(s, o, dt) { for (const f of near(s, o.x, o.z, o.r)) { if (!(f.plate > 0)) continue; f.plate -= w.etch * dt; if (s.time - (f.etched ?? -9) > 0.8) { f.etched = s.time; alt(s, 'etch', w, middle(f)); } if (f.plate <= 0) { f.plate = 0.01; breakPlate(s, f); } } } }, 5);
}
// Suivi permanent, quelle que soit l'arme : la batterie part quand la gâchette se relâche ; un objet posé disparaît avec sa zone.
export function tend(s) { const m = s.gun.mem; if (m?.battery?.length && s.base.kind === 'battery' && !s.gun.firing && s.time - m.batteryAt > 0.3) volley(s, s.base, m); if (s.planted?.length) s.planted = s.planted.filter(o => o.zone.t < o.zone.life && s.zones.includes(o.zone)); }

