// Code d'invitation et code de réponse : ce que WebRTC doit savoir de l'autre page, en une ligne à copier. Aucun service ne le transporte, les joueuses se l'envoient elles-mêmes.
// Le texte SDP du navigateur n'est jamais transmis : on n'en garde que des valeurs contrôlées, et l'autre page le reconstruit à partir d'un modèle fixe.
const PREFIX = 'DS1', ICE = /^[A-Za-z0-9+/]+$/, UUID = /^([0-9a-f]{8})-([0-9a-f]{4})-([0-9a-f]{4})-([0-9a-f]{4})-([0-9a-f]{12})\.local$/i, MAX = 8;
export const KINDS = { offer: 1, answer: 2 };
const ip4 = a => { const m = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(a), v = m?.slice(1).map(Number); return v?.every(n => n < 256) ? v : null; };
function ip6(a) { if (!/^[0-9a-f:]+$/i.test(a) || !a.includes(':')) return null; const [l, r, more] = a.split('::'); if (more !== undefined) return null; const cut = s => (s ? s.split(':') : []), x = cut(l), y = r === undefined ? [] : cut(r), gap = 8 - x.length - y.length; if (r === undefined ? gap !== 0 : gap < 1) return null; const all = [...x, ...Array(gap).fill('0'), ...y]; if (!all.every(h => /^[0-9a-f]{1,4}$/i.test(h))) return null; return all.flatMap(h => { const n = parseInt(h, 16); return [n >> 8, n & 255]; }); }
const hex = b => [...b].map(n => n.toString(16).padStart(2, '0')).join(''), bytes = s => s.match(/../g).map(h => parseInt(h, 16));
const sum = b => { let a = 1, c = 0; for (const n of b) { a = (a + n) % 65521; c = (c + a) % 65521; } return (a ^ c) & 0xffff; };
// Lit un SDP produit par le navigateur local. Rend { kind, ufrag, pwd, print, list: [{ type, address, port, wide }] }.
export function readSdp(kind, sdp) {
  const get = r => r.exec(sdp)?.[1], ufrag = get(/^a=ice-ufrag:(\S+)/m), pwd = get(/^a=ice-pwd:(\S+)/m), print = get(/^a=fingerprint:sha-256 ([0-9A-F:]{95})/mi)?.replace(/:/g, ''); if (!ufrag || !pwd || !print) return null; const list = [];
  for (const [, proto, address, port, type] of sdp.matchAll(/^a=candidate:\S+ 1 (\S+) \d+ (\S+) (\d+) typ (\S+)/gm)) { if (!/^udp$/i.test(proto) || !['host', 'srflx'].includes(type) || list.length >= MAX || list.some(c => c.address === address && c.port === +port)) continue; const four = ip4(address), six = four ? null : ip6(address), local = UUID.test(address); if (four || six || local) list.push({ type: four ? 1 : six ? 2 : 3, address, port: +port, wide: type === 'srflx' }); }
  return { kind, ufrag, pwd, print: print.toLowerCase(), list };
}
export function pack({ kind, ufrag, pwd, print, list }) {
  const word = s => [s.length, ...[...s].map(c => c.charCodeAt(0))], b = [KINDS[kind], ...word(ufrag), ...word(pwd), ...bytes(print), list.length]; for (const c of list) b.push(c.type | (c.wide ? 8 : 0), ...(c.type === 1 ? ip4(c.address) : c.type === 2 ? ip6(c.address) : bytes(c.address.slice(0, 36).replace(/-/g, ''))), c.port >> 8, c.port & 255); const s = sum(b); b.push(s >> 8, s & 255);
  return `${PREFIX}-${btoa(String.fromCharCode(...b)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')}`;
}
// Relit un code collé. Rend { ok, ... } ou { ok: false, why } : 'empty', 'form', 'broken' (abîmé), 'kind' (l'autre sorte de code).
export function unpack(text, kind) {
  const t = String(text ?? '').replace(/\s+/g, ''); if (!t) return { ok: false, why: 'empty' }; const m = /^DS1-([A-Za-z0-9_-]{40,1200})$/.exec(t); if (!m) return { ok: false, why: 'form' }; let b; try { b = Uint8Array.from(atob(m[1].replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)); } catch { return { ok: false, why: 'broken' }; }
  const n = b.length, bad = { ok: false, why: 'broken' }; if (n < 60 || sum(b.subarray(0, n - 2)) !== (b[n - 2] << 8 | b[n - 1])) return bad; let at = 0; const take = k => { const v = b.subarray(at, at + k); at += k; if (at > n - 2) throw new Error('court'); return v; }, word = () => String.fromCharCode(...take(take(1)[0]));
  try {
    const k = take(1)[0], ufrag = word(), pwd = word(), print = hex(take(32)), count = take(1)[0], list = []; if (!ICE.test(ufrag) || !ICE.test(pwd) || ufrag.length < 4 || ufrag.length > 64 || pwd.length < 22 || pwd.length > 128 || count > MAX || !Object.values(KINDS).includes(k)) return bad;
    for (let i = 0; i < count; i++) { const h = take(1)[0], type = h & 7, a = take(type === 1 ? 4 : 16), p = take(2), port = p[0] << 8 | p[1]; if (type < 1 || type > 3 || h > 11 || !port) return bad; const x = hex(a); list.push({ type, wide: !!(h & 8), port, address: type === 1 ? [...a].join('.') : type === 2 ? x.match(/.{4}/g).map(q => q.replace(/^0{1,3}/, '')).join(':') : `${x.slice(0, 8)}-${x.slice(8, 12)}-${x.slice(12, 16)}-${x.slice(16, 20)}-${x.slice(20)}.local` }); }
    if (at !== n - 2) return bad; if (k !== KINDS[kind]) return { ok: false, why: 'kind' }; return { ok: true, kind, ufrag, pwd, print, list };
  } catch { return bad; }
}
export function writeSdp({ kind, ufrag, pwd, print, list }) {
  return ['v=0', 'o=- 1 2 IN IP4 127.0.0.1', 's=-', 't=0 0', 'a=group:BUNDLE 0', 'm=application 9 UDP/DTLS/SCTP webrtc-datachannel', 'c=IN IP4 0.0.0.0', ...list.map((c, i) => `a=candidate:${i + 1} 1 udp ${c.wide ? 1677721855 - i : 2113937151 - i} ${c.address} ${c.port} typ ${c.wide ? 'srflx raddr 0.0.0.0 rport 0' : 'host'}`), 'a=end-of-candidates', `a=ice-ufrag:${ufrag}`, `a=ice-pwd:${pwd}`, `a=fingerprint:sha-256 ${print.toUpperCase().match(/../g).join(':')}`, `a=setup:${kind === 'offer' ? 'actpass' : 'active'}`, 'a=mid:0', 'a=sctp-port:5000', 'a=max-message-size:262144', ''].join('\r\n');
}
// Adresse d'un serveur d'aide saisi par la joueuse. Vide par défaut : le jeu n'en appelle aucun de lui-même.
export const helperOf = v => { const t = String(v ?? '').trim(); return /^stuns?:[a-z0-9.-]{1,120}(:\d{1,5})?$/i.test(t) ? t : null; };
