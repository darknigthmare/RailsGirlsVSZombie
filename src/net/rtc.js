// Liaison directe entre deux navigateurs, par WebRTC. Deux canaux : « jeu » sans garantie (les pertes sont comblées par le pas verrouillé) et « ordres », sûr et ordonné.
// iceServers est vide : le navigateur ne contacte personne. Un serveur d'aide n'est utilisé que si la joueuse en saisit un.
import { readSdp, writeSdp, pack, unpack } from './signal.js';

const GATHER = 5000, MAX_TELL = 16000;
export const available = () => typeof RTCPeerConnection === 'function';
const why = (code, cause) => Object.assign(new Error(code), { code, cause });
export class Rtc {
  constructor(helper = null) {
    if (!available()) throw why('missing'); try { this.pc = new RTCPeerConnection({ iceServers: helper ? [{ urls: helper }] : [] }); this.game = this.pc.createDataChannel('jeu', { negotiated: true, id: 1, ordered: false, maxRetransmits: 0 }); this.words = this.pc.createDataChannel('ordres', { negotiated: true, id: 2, ordered: true }); } catch (e) { throw why('blocked', e); }
    this.game.binaryType = this.words.binaryType = 'arraybuffer'; this.ready = new Promise(ok => { const open = () => { if (this.game.readyState === 'open' && this.words.readyState === 'open') ok(this); }; this.game.onopen = this.words.onopen = open; });
    this.game.onmessage = e => this.onpacket?.(e.data); this.words.onmessage = e => { let m = null; if (typeof e.data === 'string' && e.data.length <= MAX_TELL) try { m = JSON.parse(e.data); } catch { /* refusé plus loin */ } this.ontell?.(m); };
    const end = () => { if (!this.closed) { this.closed = true; this.onclose?.(); } }; this.game.onclose = this.words.onclose = end; this.pc.onconnectionstatechange = () => { this.onlink?.(this.pc.connectionState); if (['failed', 'closed'].includes(this.pc.connectionState)) end(); };
  }
  async gather(kind) {
    const pc = this.pc; if (pc.iceGatheringState !== 'complete') await new Promise(ok => { const t = setTimeout(ok, GATHER); pc.addEventListener('icegatheringstatechange', () => { if (pc.iceGatheringState === 'complete') { clearTimeout(t); ok(); } }); });
    const s = readSdp(kind, pc.localDescription.sdp); if (!s) throw why('blocked'); if (!s.list.length) throw why('noway'); this.known = s.list; return pack(s);
  }
  // Hôtesse : rend le code d'invitation, puis reçoit la réponse.
  async invite() { try { await this.pc.setLocalDescription(await this.pc.createOffer()); } catch (e) { throw why('blocked', e); } return this.gather('offer'); }
  async answer(text) { const c = unpack(text, 'answer'); if (!c.ok) throw why(c.why); try { await this.pc.setRemoteDescription({ type: 'answer', sdp: writeSdp(c) }); } catch (e) { throw why('broken', e); } }
  // Invitée : lit l'invitation, rend le code de réponse.
  async join(text) { const c = unpack(text, 'offer'); if (!c.ok) throw why(c.why); try { await this.pc.setRemoteDescription({ type: 'offer', sdp: writeSdp(c) }); await this.pc.setLocalDescription(await this.pc.createAnswer()); } catch (e) { throw why('broken', e); } return this.gather('answer'); }
  send(b) { if (this.game.readyState === 'open' && this.game.bufferedAmount < 65536) this.game.send(b); }
  tell(m) { if (this.words.readyState === 'open') this.words.send(JSON.stringify(m)); }
  close() { this.closed = true; this.pc.close(); }
}
