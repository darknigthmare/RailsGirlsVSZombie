// Soixante expressions du studio : les vingt-quatre du modèle, et trente-six nuances mêlées ici à partir d'elles.
// Une nuance : [nom, anglais, visage de départ, visage ajouté, dosage, regard [x, y] ou rien, œil fermé 'g' ou 'd' ou rien].
import * as P from '../render/pilot.js';
const NUANCES = [
  ['Sourire en coin', 'Half smile', 'Neutre', 'Malice', 0.55], ['Sourire timide', 'Shy smile', 'Sourire', 'Gêne', 0.45, [0.3, -0.2]], ['Sourire fier', 'Proud smile', 'Sourire', 'Assurance', 0.6], ['Sourire fatigué', 'Tired smile', 'Sourire', 'Épuisement', 0.45], ['Sourire triste', 'Sad smile', 'Sourire', 'Tristesse', 0.4],
  ['Rire retenu', 'Stifled laugh', 'Sourire', 'Rire', 0.5], ['Rire franc', 'Open laugh', 'Joie', 'Rire', 0.5], ['Émerveillement', 'Wonder', 'Joie', 'Surprise', 0.55, [0, 0.4]], ['Bonne surprise', 'Pleasant surprise', 'Surprise', 'Sourire', 0.5], ['Soulagement', 'Relief', 'Calme', 'Sourire', 0.6],
  ['Espoir', 'Hope', 'Tendresse', 'Joie', 0.35, [0, 0.45]], ['Rêverie', 'Daydream', 'Calme', 'Tendresse', 0.7, [-0.45, 0.4]], ['Nostalgie', 'Nostalgia', 'Tendresse', 'Tristesse', 0.4, [0.4, -0.25]], ['Sérénité', 'Serenity', 'Neutre', 'Calme', 0.45], ['Complicité', 'Complicity', 'Tendresse', 'Malice', 0.5],
  ['Clin d’œil discret', 'Subtle wink', 'Assurance', 'Clin d’œil', 0.8], ['Clin d’œil inversé', 'Mirrored wink', 'Sourire', 'Malice', 0.4, null, 'd'], ['Taquinerie', 'Teasing', 'Malice', 'Moue', 0.35], ['Défi', 'Challenge', 'Assurance', 'Détermination', 0.5], ['Sang-froid', 'Composure', 'Neutre', 'Détermination', 0.45],
  ['Vigilance', 'Watchfulness', 'Concentration', 'Doute', 0.35, [0.55, 0]], ['Coup d’œil à gauche', 'Glance left', 'Neutre', 'Assurance', 0.3, [-0.6, 0]], ['Coup d’œil à droite', 'Glance right', 'Neutre', 'Assurance', 0.3, [0.6, 0]], ['Yeux levés', 'Eyes up', 'Neutre', 'Doute', 0.3, [0, 0.55]], ['Yeux baissés', 'Eyes down', 'Neutre', 'Calme', 0.25, [0, -0.5]],
  ['Réflexion', 'Reflection', 'Concentration', 'Neutre', 0.5, [0.45, 0.45]], ['Perplexité', 'Puzzlement', 'Doute', 'Surprise', 0.4], ['Incrédulité', 'Disbelief', 'Doute', 'Dédain', 0.5], ['Ironie', 'Irony', 'Dédain', 'Malice', 0.5], ['Ennui', 'Boredom', 'Dédain', 'Épuisement', 0.5],
  ['Agacement', 'Annoyance', 'Moue', 'Colère', 0.35], ['Bouderie', 'Sulk', 'Moue', 'Tristesse', 0.35, [-0.4, -0.15]], ['Colère froide', 'Cold anger', 'Détermination', 'Colère', 0.4], ['Inquiétude', 'Worry', 'Neutre', 'Peur', 0.45], ['Embarras souriant', 'Smiling embarrassment', 'Gêne', 'Rire', 0.35], ['Cri de victoire', 'Victory shout', 'Cri', 'Joie', 0.55]
];
export const ENGLISH = Object.fromEntries(NUANCES.map(([fr, en]) => [fr, en]));
const mix = (a, b, k) => (Array.isArray(a) ? a.map((v, i) => mix(v, b[i] ?? v, k)) : typeof a === 'number' ? a + ((typeof b === 'number' ? b : a) - a) * k : a);
const E = P.EXPRESSIONS;
if (E) for (const [name, , from, to, k, gaze, shut] of NUANCES) {
  const a = E[from], b = E[to]; if (!a || !b || E[name]) continue; const x = Object.fromEntries(Object.keys(a).map(q => [q, b[q] === undefined ? a[q] : mix(a[q], b[q], k)])); if (gaze) x.g = gaze; if (shut === 'd') x.o = [0, x.o[1]]; if (shut === 'g') x.o = [x.o[0], 0]; x.nuance = true; E[name] = x;
}
// Visages de douleur, de peur ou de larmes : la tenue y est toujours montrée en version couverte (page 1, glamour et violence séparés).
export const GRAVE = ['Douleur', 'Peur', 'Larmes', 'Inquiétude'];
export const grave = name => GRAVE.includes(name);
