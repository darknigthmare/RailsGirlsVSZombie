// Seuils de tools/qa/perf.mjs et du panneau de développement. Appels, triangles et mémoire ne dépendent pas de la machine ; les temps, si : ils sont annoncés à part.
export const LIMITS = {
  calls: [700, 'appels de dessin par image, toutes passes comprises'], triangles: [6e6, 'triangles par image, toutes passes comprises'], textures: [160, 'textures en mémoire'], bytes: [900e6, 'mémoire graphique estimée, en octets'],
  compiled: [0, 'programmes compilés en plein combat'], leakGeometries: [6, 'géométries de plus après dix changements de carte'], leakTextures: [3, 'textures de plus après dix changements de carte'], leakHeap: [40e6, 'octets JavaScript de plus après dix changements de carte'], missing: [0, 'images où un bloc visible manquait sans volume simplifié']
};
// Mesures qui dépendent du processeur : signalées, jamais bloquantes sur une machine partagée. --strict les rend bloquantes.
export const TIMES = { cpu: [10, 'temps processeur médian par image, en ms'], cpuHigh: [16, 'temps processeur au 95e centile, en ms'], hitches: [2, 'à-coups de plus de 33 ms sur la séquence'] };
export function judge(report, strict = false) { const out = []; for (const [k, [max, label]] of Object.entries({ ...LIMITS, ...(strict ? TIMES : {}) })) { const v = report[k]; if (v === undefined || v === null) continue; if (!(v <= max)) out.push({ key: k, value: v, max, label }); } return out; }
export function percentile(list, p) { if (!list.length) return 0; const s = [...list].sort((a, b) => a - b); return s[Math.min(s.length - 1, Math.floor(s.length * p))]; }
// Budget moyen par image en combat, reflets et ombres compris, par niveau de qualité (0 basse à 3 ultra). Vérifié par tools/qa/budget.mjs.
export const BUDGET = [{ calls: 300, triangles: 1.2e6 }, { calls: 300, triangles: 1.2e6 }, { calls: 450, triangles: 2.2e6 }, { calls: 600, triangles: 4e6 }];
