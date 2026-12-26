// Coffre des sauvegardes : trois blocs dans un seul fichier (profil, partie en cours, options), et les copies de secours gardées dans le navigateur.
// Un fichier d'avant la 0.76, qui ne contient que le profil, est toujours accepté.
export const KEYS = { profile: 'dead-siege-profile', run: 'dead-siege-run', options: 'dead-siege-options' }, FORMAT = 'dead-siege', SCHEMA = 1, LARGEST = 12_000_000;
// Copies de secours, de la plus utile à la plus ancienne. « avant » : ce qui a été remplacé par un import ou un effacement.
export const COPIES = { avant: '-avant', precedente: '-precedente', illisible: '-illisible', recente: '-recente' };
const plain = v => !!v && typeof v === 'object' && !Array.isArray(v);
const get = k => { try { return localStorage.getItem(k); } catch { return null; } }, set = (k, v) => { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); return true; } catch { return false; } };
const parse = s => { try { return JSON.parse(s); } catch { return null; } };
export const looksRight = d => plain(d) && plain(d.heroes) && plain(d.resources);
export function works() { try { localStorage.setItem('dead-siege-essai', '1'); localStorage.removeItem('dead-siege-essai'); return true; } catch { return false; } }

// Une partie en cours se rejoue ordre par ordre : seuls les ordres connus du jeu passent.
export function runOk(r, version, orders) {
  return plain(r) && [].concat(version).includes(r.v) && plain(r.config) && typeof r.print === 'string' && Array.isArray(r.parts) && r.parts.every(p => typeof p === 'string' ? /^~?[A-Za-z0-9+/]*={0,2}$/.test(p) : Array.isArray(p) && p.length <= 8 && orders.includes(p[0]));
}
export function bundle({ profile, options = null, run = get(KEYS.run), at = null }) { return JSON.stringify({ format: FORMAT, schema: SCHEMA, at, profile: profile.data, run: parse(run ?? 'null'), options }); }
// Lit un fichier. Rend { profile, run, options, at } ou { why } : 'big', 'broken', 'other', 'newer'.
export function open(text, { version = Infinity } = {}) {
  if (typeof text !== 'string' || text.length > LARGEST) return { why: 'big' }; const d = parse(text); if (!plain(d)) return { why: 'broken' };
  const v = d.format === FORMAT ? d : { profile: d }; if (v.format && !(Number.isInteger(v.schema) && v.schema >= 1)) return { why: 'broken' }; if (v.schema > SCHEMA || v.profile?.version > version) return { why: 'newer' };
  if (!looksRight(v.profile)) return { why: 'other' }; return { profile: v.profile, run: plain(v.run) ? v.run : null, options: plain(v.options) ? v.options : null, at: typeof v.at === 'string' ? v.at.slice(0, 40) : null };
}

// --- Copies de secours ------------------------------------------------------------------------------
export const keep = (kind, text = get(KEYS.profile)) => !!text && set(KEYS.profile + COPIES[kind], text);
export const drop = kind => set(KEYS.profile + COPIES[kind], null);
export const copy = kind => get(KEYS.profile + COPIES[kind]);
// { kind, text, ok, runs, chapter } pour chaque copie présente. ok : elle peut être remise en place.
export function copies(version) { return Object.keys(COPIES).flatMap(kind => { const text = copy(kind); if (!text) return []; const o = open(text, { version }); return [{ kind, text, ok: !o.why, why: o.why ?? null, runs: o.profile?.stats?.runs ?? null, chapter: o.profile?.campaign?.chapter ?? null }]; }); }
export const putRun = run => set(KEYS.run, run ? JSON.stringify(run) : null);
