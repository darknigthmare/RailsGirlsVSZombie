// Cuit les sons hors du fil principal.
import { cook } from './bank.js';
self.onmessage = ({ data: key }) => { try { const { rate, channels } = cook(key); self.postMessage({ key, rate, channels }, channels.map(c => c.buffer)); } catch (error) { self.postMessage({ key, error: String(error) }); } };
