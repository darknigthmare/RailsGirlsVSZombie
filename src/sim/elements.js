// Éléments et réactions. applyElement marque la cible 4 s et déclenche la réaction de la paire.
export function applyElement(s, f, element) { (f.marks ??= {})[element] = 4; if (element === 'Glace') s.slow(f, 0.4, 1.5); }
export function stepElements(s, f, dt) { for (const k in f.marks) if ((f.marks[k] -= dt) <= 0) delete f.marks[k]; }
