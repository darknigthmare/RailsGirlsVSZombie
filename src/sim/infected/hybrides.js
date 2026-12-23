// F — Hybrides : plusieurs corps, plusieurs règles à lire.
import { set, go, gap, goalOf, inReach, strike, allies, summon, whole, elite, leave, nearest, acted, interrupt } from './kit.js';
import citadins from './citadins.js';
import mutants from './mutants.js';
import elementaires from './elementaires.js';

// Traits que l'Hybrid emprunte. Chacun garde son signal d'origine.
export const TRAITS = { Screamer: { acts: citadins.Z008.acts, hit: citadins.Z008.hit }, Leaper: { acts: mutants.Z025.acts, states: mutants.Z025.states },
  Regenerator: { tick: mutants.Z028.tick }, Burning: { tick: elementaires.Z041.tick }, Electric: { acts: elementaires.Z044.acts }, Toxic: { tick: elementaires.Z043.tick,
  death: elementaires.Z043.death } };

export default {
  Z051: { hit(s, f, c) { if (c.element === 'Électricité') { c.value *= 1.7; interrupt(s, f); } }, acts: { jam: { seconds: 1, wait: 8, first: 1.5, when: (s, f) => gap(f, s.pilot) < 18,
    go(s, f) { s.hudJam = 2; s.emit('hudJam', { foe: f, seconds: 2 }); } } } },
  // Le porteur meurt, l'armature continue. Seule la pile dorsale l'éteint pour de bon.
  Z052: {
    spawn(s, f) { f.heavy = true; }, acts: { stomp: { seconds: 1, wait: 3.5, first: 0.8, when: inReach, go(s, f) { if (inReach(s, f)) strike(s, f, goalOf(s, f), f.dps * 2.5);
      s.emit('slam', { x: f.x, z: f.z }); } } },
    hit(s, f, c) { if (f.husk && c.part?.id !== 'battery') c.value *= 0.4; if (c.element === 'Électricité') c.value *= 1.4; },
    death(s, f, c) { if (f.husk || !whole(f, 'battery')) return; f.husk = true; f.hp = f.max * 0.4; f.speed *= 0.75; f.crawl = false; f.lie = 1.2; set(f, 'husk'); c.cancel = true;
      s.emit('husk', { foe: f }); },
    broke(s, f, p, c) { if (p.id === 'battery') { f.husk = true; c.value = f.hp + 1; } }
  },
  // Quatre bras, deux cibles. Chaque bras arraché retire un quart de sa force ; à deux bras, il n'a plus qu'une cible.
  Z053: {
    spawn(s, f) { f.arms = 4; }, broke(s, f, p) { if (!/^(arm|low)/.test(p.id)) return; f.arms--; f.dps *= f.arms ? f.arms / (f.arms + 1) : 0.2; },
    tick(s, f, dt) { f.second = null; if (!f.attack || f.arms < 3) return; f.second = nearest(s.targets().filter(g => g !== f.target && gap(g, f) < 7), f);
      if (f.second) strike(s, f, f.second, f.dps * 0.7 * dt); }
  },
  // Tant qu'une tête reste, le corps tient. Les deux tombées, il s'effondre.
  Z054: {
    spawn(s, f) { f.heads = 2; }, broke(s, f, p, c) { if (!p.id.startsWith('head')) return; f.heads--; if (!f.heads) c.value = f.hp + 1; else { s.stun(f, 0.8); f.speed *= 1.25; } },
    death(s, f, c) { if (f.heads < 2) return; f.heads = 1; for (const p of f.parts) if (p.id === (c.part?.id === 'headR' ? 'headR' : 'headL')) p.off = p.gone = true; f.hp = f.max * 0.45;
      f.lie = 0.7; set(f, 'rise'); c.cancel = true; s.emit('limb', { foe: f, limb: 'headL', p: c.p, d: c.d }); }
  },
  // Galope en biais et change d'axe toutes les 1,4 s. Le froid lui ôte ce tour.
  Z055: {
    walk(s, f, dt) { const g = goalOf(s, f), l = gap(g, f); if (inReach(s, f)) return false; if (f.slow > 0 || l < 5) { go(s, f, g, dt); return true; } if ((f.next = (f.next ?? 0) - dt) <= 0) {
      f.next = 1.4; f.veer = -(f.veer ?? f.side); acted(s, f, 'swerve'); } const k = f.veer * 0.8; f.state = 'gallop'; go(s, f, { x: g.x + (g.z - f.z) * k, z: g.z - (g.x - f.x) * k }, dt, 1.25);
      return true; }
  },
  // Absorbe un voisin toutes les quatre secondes : +100 PV, cinq au plus. Le crédit du voisin passe sur lui, une seule fois.
  Z056: {
    spawn(s, f) { f.heavy = true; f.eaten = 0; },
    acts: { absorb: { seconds: 0.9, wait: 4, first: 2, move: true, when: (s, f) => f.eaten < 5 && !!prey(s, f, 2.6), go(s, f) { const o = prey(s, f, 3.2); if (!o) return;
      const paid = o.free ? 0 : o.cost; leave(s, o, { absorbed: true, silent: true }); f.eaten++; f.hp += 100; f.max += 100; f.cost += paid; f.bulk = 1 + f.eaten * 0.06; } } }
  },
  // Trois silhouettes identiques. Les fausses ne saignent pas et s'éteignent avec la vraie.
  Z057: {
    spawn(s, f) { if (f.decoy || f.raised || f.caller) return; f.copies = []; for (const k of [-1, 1]) {
      const o = summon(s, f, 'Z057', f.x + k * 1.4, f.z - 0.3, 2, { decoy: true, hp: 150, seed: f.seed, y: f.y }); if (o) { o.cost = 0; o.speed = f.speed; f.copies.push(o);
      } } if (f.copies.length && s.hordeRandom() < 0.66) { const o = f.copies[s.hordeRandom() < 0.5 ? 0 : f.copies.length - 1], x = f.x; f.x = o.x; o.x = x; } },
    hit(s, f, c) { if (!f.decoy) return; f.hp -= c.value * 0.6; s.emit('decoy', { foe: f, p: c.p }); c.value = 0; c.silent = true; if (f.hp <= 0) leave(s, f, { silent: true, decoy: true }); },
      death(s, f) { for (const o of f.copies ?? []) leave(s, o, { silent: true, decoy: true }); },
    tick(s, f) { if (f.decoy) f.dps = 1; }
  },
  // Son cordon le lie à un voisin : chaque coup se partage. Coupé, les deux vacillent.
  Z058: {
    tick(s, f) { if (!whole(f, 'cord')) return; if (f.link && (f.link.hp <= 0 || !s.foes.includes(f.link) || gap(f.link, f) > 12)) { if (f.link.bond === f) f.link.bond = null; f.link = null;
      } if (!f.link) { const o = nearest(allies(s, f, 9).filter(a => !a.bond && a.id !== 'Z058' && !a.decoy), f); if (o) { f.link = o; o.bond = f; s.emit('link', { foe: f, other: o }); } } },
    hit(s, f, c) { if (f.link && c.part?.id !== 'cord') { const half = c.value * 0.5; c.value = half; s.hurt(f.link, half, { source: 'link' }); } }, broke(s, f) { const o = f.link;
      f.link = null; s.stun(f, 1.5); if (o) { o.bond = null; s.stun(o, 1.5); } }, death(s, f) { if (f.link) f.link.bond = null; }
  },
  // Deux traits tirés de familles différentes, annoncés dès l'entrée par deux signes.
  Z059: { spawn(s, f) { const names = Object.keys(TRAITS), a = Math.floor(s.hordeRandom() * names.length), b = (a + 1 + Math.floor(s.hordeRandom() * (names.length - 1))) % names.length;
    f.traits = [names[a], names[b]]; f.mix = f.traits.map(n => TRAITS[n]); f.cloud = f.traits.includes('Toxic') ? 2.6 : 0; s.emit('traits', { foe: f, traits: f.traits }); } },
  // Toutes les trois secondes, il s'adapte à ce qui lui a fait le plus mal. Changer d'élément le prend de court.
  Z060: {
    spawn(s, f) { f.heavy = true; f.taken = {}; f.adapted = null; },
    acts: { adapt: { seconds: 0.8, wait: 3, first: 3, move: true, state: 'walk', when: (s, f) => worst(f) !== undefined && worst(f) !== f.adapted, go(s, f) { f.adapted = worst(f); f.taken = {};
      s.emit('adapt', { foe: f, element: f.adapted }); } }, crush: { seconds: 1, wait: 4, first: 1, when: inReach, go(s, f) { if (inReach(s, f)) strike(s, f, goalOf(s, f), f.dps * 2.6);
      s.emit('slam', { x: f.x, z: f.z }); } } },
    hit(s, f, c) { const e = c.element ?? 'Balles'; f.taken[e] = (f.taken[e] ?? 0) + c.value; if (e === f.adapted) c.value *= 0.3; }
  }
};
const worst = f => Object.entries(f.taken).sort((a, b) => b[1] - a[1])[0]?.[0];
const prey = (s, f, r) => nearest(allies(s, f, r).filter(o => !elite(o) && o.id !== 'Z056' && !o.decoy && !o.larva && o.max < 500 && !o.aboard), f);
