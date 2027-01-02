// Règles des missions, écrites comme un effet ordinaire : elles marchent sur n'importe quelle carte et n'importe quel mode sans toucher au moteur.
// L'état lisible par l'interface est s.mission : { id, name, goal, kind, progress, need, line, saved, total }. Événements : 'objective', puis 'victory' ou 'defeat'.
import { STEP } from '../sim/core.js';

const spot = (s, i, n, far = 0.35) => { const b = s.map.bounds, w = b.x * 0.8; return { x: n > 1 ? -w + 2 * w * i / (n - 1) : 0, z: b.near + (b.far - b.near) * (far + 0.18 * ((i * 7) % 3) / 2) }; };
const say = (s, line, more) => { const m = s.mission; m.line = line; s.emit('objective', { mission: m.id, line, progress: m.progress, need: m.need, ...more }); };
const advance = (s, by = 1) => { const m = s.mission; m.progress += by; say(s, `${m.label} ${Math.min(m.progress, m.need)} / ${m.need}`); if (m.progress >= m.need) s.win(); };

const KINDS = {
  // Groupes de civils qui traversent le champ devant le rail. s.allies sert de cible à la horde.
  convoy: {
    setup(s, r, m) { Object.assign(m, { need: r.groups, total: r.groups * r.people, saved: 0, lost: 0, sent: 0 }); s.civilians = { saved: 0, total: m.total }; },
    step(s, r, m, dt) {
      const b = s.map.bounds, time = s.rules.days.reduce((n, d) => n + d, 0), every = time * 0.8 / r.groups; m.clock = (m.clock ?? 0) + dt;
      if (m.sent < r.groups && m.clock >= 4 + every * m.sent) { const side = m.sent % 2 ? 1 : -1; m.sent++; s.allies.push({ uid: s.nextId++, ally: true, kind: 'convoy', name: r.label, people: r.people, x: side * b.x, y: 0, z: b.near + 4, side: -side, r: 0.9, h: 1.8, hp: r.hp, max: r.hp }); s.emit('ally', { ally: s.allies.at(-1) }); }
      for (const a of [...s.allies]) if (a.kind === 'convoy') {
        if (a.hp <= 0) { s.allies = s.allies.filter(o => o !== a); m.lost++; say(s, `${r.label} : un groupe perdu`); continue; }
        a.x += a.side * b.x * 2 / Math.min(18, every) * dt;
        // Un groupe blessé perd des gens en route : l'arrivée compte la part encore debout.
        if (a.x * a.side >= b.x) { s.allies = s.allies.filter(o => o !== a); m.saved += Math.ceil(a.people * a.hp / a.max); s.civilians.saved = m.saved; m.progress++; say(s, `${m.saved} / ${m.total} à l’abri`); }
      }
      if (m.progress + m.lost >= r.groups) { if (m.saved >= m.total * r.quota) s.win(); else fail(s); }
    }
  },
  // Objets posés sur le champ : la zone doit rester vide d'infectés pour les charger.
  gather: {
    setup(s, r, m) { m.need = r.count; m.spots = Array.from({ length: r.count }, (_, i) => ({ ...spot(s, i, r.count, 0.12), t: 0 })); },
    step(s, r, m, dt) {
      const o = m.spots[m.progress]; if (!o) return; if (!o.on) { o.on = true; s.addProp({ id: 'objective', kind: 'objective', x: o.x, y: 0.5, z: o.z, r: 0.45, hp: 1e6, label: r.label }); }
      if (s.inRadius(o.x, o.z, 3).length) return; o.t += dt; m.part = o.t / r.hold;
      if (o.t >= r.hold) { s.props = s.props.filter(p => p.id !== 'objective'); m.part = 0; advance(s); }
    }
  },
  // Point à garder dans le réticule, sans tirer dessus. aim vient de l'entrée du joueur.
  scan: {
    setup(s, r, m) { m.need = r.count; m.spots = Array.from({ length: r.count }, (_, i) => ({ ...spot(s, (i * 3) % r.count, r.count, 0.3), y: 1.6, t: 0 })); m.shots = r.shots ?? null; },
    step(s, r, m, dt, input) {
      if (r.shots && s.stats.shots > r.shots) return fail(s); const o = m.spots[m.progress]; if (!o) return; if (!o.on) { o.on = true; s.addProp({ id: 'objective', kind: 'beacon', x: o.x, y: 1.6, z: o.z, r: 0.3, hp: 1e6, label: r.label }); }
      const aim = input?.aim; if (!aim || input.fire) return; const dx = o.x - aim.o.x, dy = o.y - aim.o.y, dz = o.z - aim.o.z, l = Math.hypot(dx, dy, dz) || 1;
      if ((dx * aim.d.x + dy * aim.d.y + dz * aim.d.z) / l < 0.9985) return; o.t += dt; m.part = o.t / r.hold;
      if (o.t >= r.hold) { s.props = s.props.filter(p => p.id !== 'objective'); m.part = 0; advance(s); }
    }
  },
  // Des infectés immobiles parmi la horde : les épargner. Ils se tiennent sur les côtés, jamais dans l'axe d'arrivée de la horde.
  docile: {
    setup(s, r, m) { m.need = r.max; m.max = true; },
    day(s, r) { for (let i = 0; i < r.count; i++) { const p = spot(s, i, r.count, 0.25), side = s.map.bounds.x * 0.55; s.spawn('Z010', (p.x < 0 ? -1 : 1) * Math.max(Math.abs(p.x), side), p.z, { docile: true, free: true, speed: 0, dps: 0, range: 0, noStun: true }); } },
    kill(s, r, m, c) { if (!c.foe.docile || c.source === 'allié') return; m.progress++; say(s, `${r.label} : ${m.progress} / ${r.max} tolérés`); if (m.progress > r.max) fail(s); },
    end: s => s.win()
  },
  hold: {
    setup(s, r, m) { m.need = r.keep; s.gens = Array.from({ length: Math.min(r.gens, s.map.slots.length) }, (_, i) => s.makeGen('GEN01', i)); if (r.genHp && !(r.late && s.config.gaps === false)) for (const g of s.gens) g.hp = g.max = g.max * r.genHp; },
    step(s, r, m) { const up = s.gens.filter(g => g.hp > 0).length; if (up !== m.progress) { m.progress = up; say(s, `${up} générateur${up > 1 ? 's' : ''} debout, ${r.keep} à garder`); } if (up < r.keep) fail(s); },
    end: s => s.win()
  },
  hunt: {
    setup(s, r, m) { m.need = r.count; },
    // Les espèces demandées viennent en plus de la horde normale.
    day(s, r) { const length = s.rules.days[Math.min(s.day, s.lastDay) - 1]; for (let i = 0; i < r.extra; i++) s.queue.push({ id: r.ids[i % r.ids.length], at: length * (0.05 + 0.75 * i / r.extra), ...s.map.mouth(s.hordeRandom, s.day) }); s.queue.sort((a, b) => a.at - b.at); },
    kill(s, r, m, c) { if (r.ids.includes(c.foe.id) || (r.family && c.foe.tags.includes(r.family))) advance(s); }
  },
  near: { setup(s, r, m) { m.need = r.count; }, kill(s, r, m, c) { if (Math.hypot(c.foe.x - s.pilot.x, c.foe.z - s.pilot.z) <= r.radius) advance(s); } },
  boss: { setup(s, r, m) { m.need = 1; s.rules.boss = r.boss; }, end(s, r) { s.clearField(); s.queue = []; s.startBoss(r.boss, { hp: s.rules.bossHp }); }, bossKill(s, r, m) { m.progress = 1; } },
  // Approche discrète (D204) : l'éclaireuse avance vers le nœud tant qu'il dort. Chaque tir fait du bruit, qui retombe seul ; à 100 le nœud s'éveille et le boss vient entier. Atteint endormi, il s'ouvre entamé.
  hush: {
    setup(s, r, m) { Object.assign(m, { need: 100, node: { ...spot(s, 0, 1, 0.42), y: 1 }, near: 0, noise: 0 }); s.rules.boss = r.boss; },
    day(s, r, m) { m.body = s.addProp({ id: 'noeud', kind: 'noeud', label: 'Nœud endormi : ne pas tirer', ...m.node, r: 1.6, hp: 1e9, big: 2, wake: 0 }); m.shots = s.stats.shots; m.hp = m.body.hp; },
    step(s, r, m, dt) {
      const shots = s.stats.shots - m.shots, hit = m.body.hp < m.hp; m.shots = s.stats.shots; m.hp = m.body.hp;
      m.noise = Math.min(100, Math.max(0, m.noise + shots * Math.min(9, 60 * s.interval * 0.32) + (hit ? 12 : 0) - 11 * dt)); if (m.noise < 70) m.near += dt * (1 - m.noise / 140) / r.seconds;
      m.progress = Math.round(m.noise); m.body.wake = m.noise / 100; m.line = `Approche ${Math.min(100, Math.floor(m.near * 100))} %, éveil du nœud ${m.progress} %`;
      if (m.noise >= 60 && !m.stir) { m.stir = true; s.emit('notice', { text: 'Le nœud frémit', sub: 'Cessez le feu', ...m.node }); } else if (m.noise < 30) m.stir = false;
      if (m.noise >= 100) rouse(s, r, m, false); else if (m.near >= 1) rouse(s, r, m, true);
    },
    end: (s, r, m) => rouse(s, r, m, false), bossKill(s, r, m) { m.progress = 1; }
  }
};
function rouse(s, r, m, calm) {
  s.props = s.props.filter(p => p !== m.body); s.emit(calm ? 'pointDone' : 'nodeWake', { node: m.node, point: m.node }); s.emit('notice', { text: calm ? 'Nœud atteint' : 'Le nœud s’éveille', sub: calm ? 'Il s’ouvre déjà entamé' : 'Hive Heart arrive entier' });
  Object.assign(m, { calm, need: 1, progress: 0, line: 'Vaincre Hive Heart' }); s.clearField(); s.queue = []; s.startBoss(r.boss, { hp: Math.round(s.rules.bossHp * (calm ? r.head : 1)) });
}
const fail = s => { s.mission.failed = true; s.lose('mission'); };

export function missionEffect(mission) {
  let r = mission.rule, k = KINDS[r.kind]; const live = s => s.fighting && s.phase !== 'boss';
  return { id: mission.id, on: {
    setup(s) {
      if (r.kind === 'hush' && s.config.gaps === false) { r = { kind: 'boss', boss: r.boss }; k = KINDS.boss; } // partie enregistrée avant D204
      const at = Math.max(1, Number(mission.map.slice(1))), days = mission.days;
      Object.assign(s.rules, { days: [45, 55, 65, 75].slice(0, days), threat: [12, 17, 22, 28].slice(0, days).map(v => v + Math.round(at * 0.5)), noCharge: true, chargeTarget: 9999, bossHp: 18000 + 700 * at });
      s.mission = { id: mission.id, name: mission.name, type: mission.type, goal: mission.goal, kind: r.kind, label: r.label ?? '', progress: 0, need: 1, part: 0, line: mission.goal }; k.setup?.(s, r, s.mission);
    },
    dayStart(s) { k.day?.(s, r, s.mission); },
    kill(s, c) { if (live(s)) k.kill?.(s, r, s.mission, c); },
    bossKill(s, c) { k.bossKill?.(s, r, s.mission, c); },
    step(s, { dt, input }) {
      if (!live(s)) return; k.step?.(s, r, s.mission, dt, input); if (!live(s)) return;
      // Dernière seconde du dernier jour : la mission se conclut avant le bilan ordinaire.
      if (s.day >= s.lastDay && s.left <= dt + STEP) { if (k.end) k.end(s, r, s.mission); else fail(s); }
    }
  } };
}
