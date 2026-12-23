// Le Grand Siège à l'écran et à l'oreille : morts au loin, marée, pile, échelles, porte. Les règles sont dans src/sim/grand.
const DUST = [0.24, 0.2, 0.18], AMBER = [2.8, 1.6, 0.4], RED = [2.8, 0.4, 0.15];
const rnd = a => (Math.random() - 0.5) * 2 * a, say = (a, name, p, o) => a.sound.play(name, p.x, { z: p.z, ...o });

// Hauteur du sol pour les effets : plaine, fruit du mur, chemin de ronde. Rien d'autre que le Grand Siège ne la remplace.
export function footing(a) { const m = a.game.grand && a.game.map; if (m) { if (a.fx.height?.map !== m) { a.fx.height = (x, z) => m.floor(x, z); a.fx.height.map = m; } } else if (a.fx.height?.map) a.fx.height = null; }

const KIND = {
  maree(a, e) { say(a, 'boss:B001:approach', e, { gain: 0.35 }); a.bump(0.25); for (let i = 0; i < 9; i++) a.fx.dust(e.x + rnd(16), e.z + rnd(5), 5, 3, 0); },
  pile(a, e) { say(a, 'slam', e, { gain: 0.8 }); a.bump(0.2); a.fx.dust(e.x, e.z, 16, 1.8, e.y ?? 0); },
  franchit(a, e) { say(a, 'breach', e); a.fx.dust(e.x, e.z, 10, 1, e.y); a.fx.ring(e.x, e.z, 3, RED, 0.5, 0.8, e.y); },
  echelle(a, e) { say(a, 'thump', e); for (let i = 1; i < 4; i++) a.fx.after(i * 0.5, () => say(a, 'steam', e, { gain: 0.4 })); a.fx.ring(e.x, e.z, 4, AMBER, 0.8, 1, 0); },
  coupee(a, e) { say(a, 'boom', e, { gain: 0.8 }); a.bump(0.3); a.fx.debris.burst('metal', e.x, (e.y ?? 0) * 0.6 + 1, e.z, 14, 6, 0.3, 0x5a4630); a.fx.sparks(e.x, (e.y ?? 0) * 0.6 + 1, e.z, 16, 7); a.fx.after(1.3, () => { a.fx.dust(e.x, e.z - 6, 22, 2, 0); say(a, 'slam', e); a.bump(0.35); }); },
  porte(a, e) { say(a, 'slam', e); a.bump(0.5); a.fx.dust(e.x, e.z, 22, 1.8, 0); a.fx.debris.burst('metal', e.x, 2, e.z, 14, 7, 0.3, 0x44474c); },
  escalier(a, e) { say(a, 'breach', e, { gain: 0.8 }); a.fx.dust(e.x, e.z, 6, 0.8, e.y); a.fx.ring(e.x, e.z, 2.4, RED, 0.5, 0.6, e.y); }
};
export const GRAND = {
  // Un corps de la foule lointaine tombe : du sang et de la poussière assez gros pour se lire à cent mètres.
  farDeath(a, e) {
    const f = e.foe, n = (a.eventCount.farDeath = (a.eventCount.farDeath ?? 0) + 1); a.ui.mark('kill'); if (n > 6) return; const p = e.p ?? { x: f.x, y: f.h * 0.6, z: f.z }, near = Math.max(1, Math.hypot(p.x - a.camera.position.x, p.z - a.camera.position.z) / 45);
    if (a.fx.level) a.fx.blood(p, e.dir ?? { x: 0, z: -1 }, 8, Math.min(2.6, near)); a.fx.dust(f.x, f.z, 3, 0.7 * near, 0); if (n < 3) say(a, 'foe:' + f.id + ':death', p, { gain: 0.5 });
  },
  grand(a, e) { KIND[e.kind]?.(a, { y: 0, ...e }); }
};
