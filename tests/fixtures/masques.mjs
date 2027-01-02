// Points couverts par une tenue entière, lus dans la table de couverture : réunion de ses pièces, niveau par niveau.
const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_', six = s => Array.from(s, c => B64.indexOf(c));
export function masks(COVERAGE, HEART, SOURCES) {
  const hearts = HEART.trim().split('\n').map(six), table = new Map(COVERAGE.trim().split('\n').map(l => { const [a, b] = l.split('#'), [cut, ...m] = a.split('|'), k = b?.split(','); return [cut, [0, 1, 2].map(i => [...six(m[Math.min(i, m.length - 1)]), ...(k && Number(k[Math.min(i, k.length - 1)]) ? hearts[Number(k[Math.min(i, k.length - 1)]) - 1] : hearts[0].map(() => 0))])]; }));
  return Object.fromEntries(Object.entries(SOURCES).map(([id, s]) => [id, [0, 1, 2].map(i => { const m = [...hearts[0].map(() => 0), ...Array(12).fill(0)]; for (const a of s.pieces) if (a.on.includes(String(i + 1)) && !a.text.includes('resille')) table.get(a.cut)?.[i].forEach((v, k) => { m[k] |= v; }); return m.map(v => B64[v]).join(''); })]));
}
export const lost = (before, now) => { const a = six(before), b = six(now); return a.flatMap((v, k) => [0, 1, 2, 3, 4, 5].filter(z => v >> z & 1 && !(b[k] >> z & 1)).map(z => k < 12 ? (k >> 1) * 12 + (k % 2 ? 0 : 6) + z : k * 6 + z)); };
