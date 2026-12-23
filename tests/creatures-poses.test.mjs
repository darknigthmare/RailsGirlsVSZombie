// Les 80 infectés dans tous les états, signaux, mutations et réglages.
import test from 'node:test';
import { ids, Horde, species, fx, finite, foe, sound, ROSTER, SHAPES, T, assert } from './creatures-outils.mjs';

const STATES = ['walk', 'windup', 'leap', 'burrow', 'fly', 'dive', 'climb', 'cling', 'perch', 'descend', 'sleep', 'rise', 'disguise', 'swim', 'charge', 'gallop', 'stuck', 'brace', 'eat', 'drink', 'bind', 'still', 'blink', 'sand', 'spin', 'husk', 'fallen', 'sway'];
const ACTS = ['mount', 'scream', 'wake', 'radio', 'baton', 'dash', 'axe', 'vial', 'revive', 'yank', 'leap', 'bind', 'erupt', 'reveal', 'pounce', 'bite', 'dive', 'latch', 'charge', 'maul', 'gallop', 'surge', 'web', 'discharge', 'spray', 'fuse', 'jam', 'stomp', 'absorb', 'adapt', 'crush', 'emerge', 'rustle', 'rocks', 'mutate', 'claw', 'grab', 'howl', 'smash', 'order', 'bash', 'rend', 'ambush', 'uproot', 'spawnlings', 'command', 'spores', 'spit'];
test('tous les états, signaux, mutations et réglages bougent chaque espèce sans erreur', () => {
  const h = new Horde(new T.Scene(), fx, 1); for (const id of ids) {
    const f = foe(id), e = h.spawn(f); h.update(0.016, 0.1); let t = 0.2; const run = o => { Object.assign(f, o); f.x += 0.02; h.update(0.033, t += 0.033); sound(e); };
    for (const state of STATES) run({ state, act: undefined, y: ['burrow', 'swim'].includes(state) ? -1 : 0 }); for (const kind of ACTS) run({ state: 'windup', y: 0, act: { kind, seconds: 0.8, left: 0.2 } });
    run({ state: 'walk', act: undefined, attack: true }); run({ crawl: true }); run({ crawl: false, lostArm: true, attack: false }); run({ stun: 1, slow: 1 }); run({ stun: 0, slow: 0, burn: 1 }); run({ burn: 0, hidden: true }); run({ hidden: false, fade: 0.5 });
    for (let i = 1; i <= 8; i++) run({ mutation: 'MUT0' + i }); h.flinch(f, { x: 1, z: -0.4 }, 'head', { x: 0.1, y: 1.6, z: 0.1 }); for (let i = 0; i < 6; i++) run({}); h.sever(f, 'arm', { x: 1, z: 0 }); h.clear();
  } h.dispose();
});
