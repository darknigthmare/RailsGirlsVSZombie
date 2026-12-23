// Armes secondaires automatiques. s.secondaries = [{ weapon, order }].
export function setupSecondaries(s, list) { s.secondaries = list.map(o => ({ order: 'Focus', cooldown: 0, ...o })); }
export function stepSecondaries() {}
