// Petit format de scénario, lisible à l'œil nu, transformé en étapes jouables.
//
//   # EVT001 Q01              identifiant et lieu (salle Q.. ou carte M..)
//   * narration               - réplique de l'héroïne      Raven: réplique d'une autre personne      V: réplique du joueur
//   ? question                > cle | ce que dit le joueur | souvenir gardé       = fin du choix
//   @ami / @romance / @       étapes réservées à une branche, puis retour au tronc commun
//   [3=cle] réplique          seulement si le choix de l'événement 3 de la même héroïne était « cle » ([3!cle] : s'il était autre)
//
// Une clé suivie de « ! » marque un choix qui la blesse : il est annoncé et retire de l'affinité.
export const typo = s => s.trim().replace(/'/g, '’').replace(/ ([?!;:»])/g, '\u202f$1').replace(/« /g, '«\u202f').replace(/\.\.\./g, '…');

const line = (raw, self) => {
  const c = raw.match(/^\[(\d+)([=!])([a-z]+)\]\s*/); let when = null; if (c) { when = { event: Number(c[1]), not: c[2] === '!', key: c[3] }; raw = raw.slice(c[0].length); }
  const step = raw[0] === '*' ? { text: typo(raw.slice(1)) } : raw[0] === '-' ? { who: self, text: typo(raw.slice(1)) } : (() => { const i = raw.indexOf(':'); if (i < 1 || i > 24) throw new Error(`Ligne illisible (${self}) : ${raw}`); const n = raw.slice(0, i).trim(); return { who: n === 'V' ? 'Vous' : n, text: typo(raw.slice(i + 1)) }; })();
  if (when) step.when = when; return step;
};

export function parse(text, self) {
  const events = []; let e = null, target = null, branch = null, choice = null;
  for (const raw of text.split('\n').map(s => s.trim()).filter(Boolean)) {
    if (raw[0] === '#') { const [, id, place] = raw.match(/^#\s*(\S+)\s+(\S+)/); e = { id, hero: self, place, steps: [] }; events.push(e); target = e.steps; branch = null; choice = null; continue; }
    if (raw[0] === '@') { branch = raw.slice(1).trim(); choice = null; if (branch) { target = []; e.steps.push({ route: branch, steps: target }); } else target = e.steps; continue; }
    if (raw[0] === '?') { choice = { ask: typo(raw.slice(1)), options: [] }; target.push(choice); choice.back = target; continue; }
    if (raw[0] === '>') { const [k, label, memory] = raw.slice(1).split('|'), hurt = k.trim().endsWith('!'); const o = { key: k.trim().replace('!', ''), label: typo(label), memory: typo(memory ?? ''), steps: [] }; if (hurt) o.hurt = true; choice.options.push(o); target = o.steps; continue; }
    if (raw[0] === '=') { target = choice.back; delete choice.back; choice = null; continue; }
    target.push(line(raw, self));
  }
  return events;
}

// Discussion courte : « réplique | réponse A => suite | réponse B => suite ».
export const talks = (text, self) => text.split('\n').map(s => s.trim()).filter(Boolean).map((raw, i) => { const [open, ...r] = raw.split('|'); return { id: `${self}-${i + 1}`, who: self, open: typo(open), replies: r.map(x => { const [a, b] = x.split('=>'); return { label: typo(a), text: typo(b) }; }) }; });

// Déroule un événement pour une branche et des choix donnés ; sert aux tests, au compte des répliques et à l'album.
export function walk(event, { route = 'ami', memories = {}, pick = () => 0 } = {}) {
  const out = [], base = Number(event.id.slice(3)), go = steps => { for (const s of steps) {
    if (s.when) { const m = memories[s.when.event]; if (!m || (m === s.when.key) === s.when.not) continue; }
    if (s.route) { if (s.route === route) go(s.steps); } else if (s.options) { const o = s.options[pick(s, base)]; out.push({ who: 'Vous', text: o.label, choice: o.key }); go(o.steps); } else out.push(s);
  } };
  go(event.steps); return out;
}
