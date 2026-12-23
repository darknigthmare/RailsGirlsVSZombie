// Relie chaque réplique des scènes d'Elysium à sa version anglaise (src/data/elysium/en/). Les deux arbres se parcourent ensemble :
// même suite d'étapes, mêmes choix, mêmes branches. Un écart se signale par un texte absent, que tests/ui-anglais et tests/elysium-scenes-anglais refusent.
import { parse, talks, plain } from '../../../data/elysium/format.js';
import { CAST, EPILOGUES, DUOS } from '../../../data/elysium/index.js';
import Ashley from '../../../data/elysium/en/ashley.js'; import Raven from '../../../data/elysium/en/raven.js'; import Akira from '../../../data/elysium/en/akira.js'; import Victoria from '../../../data/elysium/en/victoria.js';
import Elena from '../../../data/elysium/en/elena.js'; import Jillian from '../../../data/elysium/en/jillian.js'; import Nyx from '../../../data/elysium/en/nyx.js'; import Morgan from '../../../data/elysium/en/morgan.js';
import Rebecca from '../../../data/elysium/en/rebecca.js'; import Sasha from '../../../data/elysium/en/sasha.js'; import Luna from '../../../data/elysium/en/luna.js'; import Scarlet from '../../../data/elysium/en/scarlet.js';
import Mei from '../../../data/elysium/en/mei.js'; import Freya from '../../../data/elysium/en/freya.js'; import Carmen from '../../../data/elysium/en/carmen.js'; import Iris from '../../../data/elysium/en/iris.js';
import Bianca from '../../../data/elysium/en/bianca.js'; import Yuki from '../../../data/elysium/en/yuki.js'; import Roxanne from '../../../data/elysium/en/roxanne.js'; import Aurora from '../../../data/elysium/en/aurora.js';
import DUO_TEXT from '../../../data/elysium/en/duos.js';

export const SPOKEN = { Ashley, Raven, Akira, Victoria, Elena, Jillian, Nyx, Morgan, Rebecca, Sasha, Luna, Scarlet, Mei, Freya, Carmen, Iris, Bianca, Yuki, Roxanne, Aurora };
export { DUO_TEXT };
function pair(put, id, fr, en, path) {
  fr.forEach((s, i) => {
    const t = en?.[i], at = `${path}${i}`; if (s.text !== undefined) put('scènes', id, at, s, 'text', t?.text);
    if (s.options) { put('scènes', id, `${at}?`, s, 'ask', t?.ask); s.options.forEach((o, j) => { const q = t?.options?.[j]; for (const k of ['label', 'memory']) put('scènes', id, `${at}.${o.key}.${k}`, o, k, q?.[k]); pair(put, id, o.steps, q?.steps, `${at}.${o.key}.`); }); }
    if (s.route) pair(put, id, s.steps, t?.steps, `${at}.${s.route}.`);
  });
}
export function bindScenes(put) {
  const later = Object.fromEntries(Object.values(EPILOGUES).map(e => [e.hero, e]));
  for (const [name, r] of Object.entries(SPOKEN)) {
    const events = parse(r.events, name, plain); CAST[name].events.forEach((e, i) => pair(put, e.id, e.steps, events[i]?.id === e.id ? events[i].steps : null, ''));
    pair(put, later[name].id, later[name].steps, parse(r.epilogue, name, plain)[0]?.steps, '');
    const list = talks(r.talks, name, plain); CAST[name].talks.forEach((t, i) => { const e = list[i]; put('discussions', t.id, 'open', t, 'open', e?.open); t.replies.forEach((q, j) => { for (const k of ['label', 'text']) put('discussions', t.id, `${j}.${k}`, q, k, e?.replies[j]?.[k]); }); });
  }
  const list = parse(DUO_TEXT, '', plain); DUOS.forEach((d, i) => pair(put, d.id, d.steps, list[i]?.id === d.id ? list[i].steps : null, ''));
}
