// Lecture des répliques par la voix du navigateur. Coupée par défaut. Seules les voix installées sur l'appareil servent : rien ne part sur le réseau, et sans voix locale on garde le murmure.
import { TIMBRE } from './voice.js';
import { SPEECH_FIX } from './captions.js';

const synth = () => globalThis.speechSynthesis ?? null;
export function localVoice(lang, list = synth()?.getVoices?.() ?? []) { return list.find(v => v.localService === true && v.lang?.toLowerCase().startsWith(lang)) ?? null; }
// Réglages d'une héroïne : hauteur bornée dans le registre adulte, débit d'après sa façon de parler.
export function manner(hero) { const [f, , , , pace] = TIMBRE[hero] ?? TIMBRE.H001; return { pitch: Math.max(0.75, Math.min(1.1, f / 210)), rate: Math.max(0.9, Math.min(1.25, pace / 5.8)) }; }
export const speakable = text => SPEECH_FIX.reduce((s, [a, b]) => s.replace(a, b), text);
// Rend true si la phrase part vraiment ; l'appelant se tait alors.
export function speak(hero, text, lang, volume) {
  const s = synth(), voice = localVoice(lang); if (!s || !voice || !globalThis.SpeechSynthesisUtterance || !(volume > 0)) return false;
  const u = new globalThis.SpeechSynthesisUtterance(speakable(text)); Object.assign(u, manner(hero), { voice, lang: voice.lang, volume: Math.min(1, volume) }); s.cancel(); s.speak(u); return true;
}
export function hushSpeech() { const s = synth(); if (s?.speaking || s?.pending) s.cancel(); }
