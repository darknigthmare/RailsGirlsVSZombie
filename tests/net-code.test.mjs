// Codes d'invitation : ce qui entre dans la connexion vient d'un modèle fixe et de valeurs contrôlées.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { readSdp, writeSdp, pack, unpack, helperOf } from '../src/net/signal.js';
import { chance } from './net-outils.mjs';

const print = Array.from({ length: 32 }, (_, i) => (i * 7 + 3).toString(16).padStart(2, '0').toUpperCase()).join(':'), sdp = ['v=0', 'a=ice-ufrag:aB3+', 'a=ice-pwd:abcdefghijklmnopqrstuvwx', 'a=fingerprint:sha-256 ' + print, 'a=candidate:1 1 udp 2113937151 192.168.1.20 50001 typ host generation 0', 'a=candidate:2 1 udp 2113937150 3f2b6c1e-1111-4222-8333-0123456789ab.local 50002 typ host', 'a=candidate:3 1 udp 2113937150 fe80::1:2 50003 typ host', 'a=candidate:4 1 tcp 1518280447 192.168.1.20 9 typ host tcptype active', 'a=candidate:5 1 udp 1677729535 203.0.113.7 6000 typ srflx raddr 0.0.0.0 rport 0', ''].join('\r\n');
test('un code fait l’aller-retour et tient en moins de 250 caractères', () => { const a = readSdp('offer', sdp), code = pack(a), b = unpack(` ${code.slice(0, 40)}\n${code.slice(40)} `, 'offer'); assert.equal(a.list.length, 4); assert.ok(code.length < 250, String(code.length)); assert.ok(b.ok); assert.equal(b.ufrag, 'aB3+'); assert.equal(b.print, a.print); assert.deepEqual(b.list.map(c => [c.type, c.port, c.wide]), [[1, 50001, false], [3, 50002, false], [2, 50003, false], [1, 6000, true]]); assert.equal(b.list[2].address, 'fe80:0:0:0:0:0:1:2'); const again = readSdp('offer', writeSdp(b)); assert.deepEqual(again.list.map(c => c.port), a.list.map(c => c.port)); assert.match(writeSdp(b), /setup:actpass/); });
test('code vide, abîmé, d’une autre sorte ou fabriqué : refus clair', () => {
  const code = pack(readSdp('offer', sdp)); assert.equal(unpack('', 'offer').why, 'empty'); assert.equal(unpack('bonjour', 'offer').why, 'form'); assert.equal(unpack('<img src=x onerror=1>', 'offer').why, 'form'); assert.equal(unpack(code, 'answer').why, 'kind'); assert.equal(unpack(code.slice(0, -5), 'offer').why, 'broken');
  const r = chance(3), A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'; for (let i = 0; i < 5000; i++) { const s = [...code]; for (let k = 0; k < 3; k++) s[4 + Math.floor(r() * (s.length - 4))] = A[Math.floor(r() * 64)]; const v = unpack(s.join(''), 'offer'); if (v.ok) assert.ok(!/[\r\n]a=(?!candidate|group|end|ice|finger|setup|mid|sctp|max)/.test(writeSdp(v))); } assert.equal(unpack('DS1-' + 'A'.repeat(5000), 'offer').why, 'form');
});
test('aucun serveur appelé de lui-même, et l’aide saisie est contrôlée', () => {
  assert.equal(helperOf(''), null); assert.equal(helperOf('https://exemple.test'), null); assert.equal(helperOf('stun:a b'), null); assert.equal(helperOf(' stun:aide.exemple.test:3478 '), 'stun:aide.exemple.test:3478');
  for (const f of readdirSync(new URL('../src/net', import.meta.url))) { const t = readFileSync(new URL('../src/net/' + f, import.meta.url), 'utf8'); assert.doesNotMatch(t, /https?:\/\/|wss?:\/\/|stun:[a-z0-9]+\.|fetch\(|XMLHttpRequest|WebSocket\(|innerHTML|eval\(|new Function/, f); }
});
